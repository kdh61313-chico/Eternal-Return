# 캐릭터 모델 도구: 단면을 이어 면을 만들고(loft), 뼈 무게를 붙여 GLB로 쓴다.  좌표는 y가 위, +z가 앞, +x가 캐릭터의 왼쪽(단위 m)
import bpy, json, struct, math, os
LOD = int(os.environ.get('LOD', 0))
import numpy as np
V = lambda *a: np.array(a, float)
class Part:
    def __init__(s, v, f, mat, w, uv=None): s.v, s.f, s.mat, s.w, s.uv = np.array(v, float), f, mat if isinstance(mat, list) else [mat] * len(f), w, uv
def ring(c, rx, rz, n, e=2.0, a0=0.0, a1=2 * math.pi, closed=True, zf=None):
    """초타원 단면. e가 클수록 네모나다. zf는 앞쪽 반지름. 각도 0은 정면"""
    o = []
    for i in range(n):
        a = a0 + (a1 - a0) * (i / n if closed else i / (n - 1)); s, k = math.sin(a), math.cos(a); d = (abs(s) ** e + abs(k) ** e) ** (-1 / e)
        o.append([c[0] + s * d * rx, c[1], c[2] + k * d * (zf if zf is not None and k > 0 else rz)])
    return o
def skin(rings, closed=True, cap0=False, cap1=False):
    n = len(rings[0]); v = [p for r in rings for p in r]; f = []
    for j in range(len(rings) - 1):
        for i in range(n if closed else n - 1): k = (i + 1) % n; f.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
    if cap0: f.append(tuple(reversed(range(n))))
    if cap1: f.append(tuple((len(rings) - 1) * n + i for i in range(n)))
    return v, f
def outward(v, f):
    """닫힌 면이면 바깥을 보게 뒤집는다"""
    v = np.array(v); vol = 0
    for q in f:
        for i in range(1, len(q) - 1): vol += np.dot(v[q[0]], np.cross(v[q[i]], v[q[i + 1]]))
    return f if vol > 0 else [tuple(reversed(q)) for q in f]
def build(p, sub=1, solid=0.0, inner=None, bevel=0.0, sharp=0, offset=-1):
    """Blender 변형을 적용해 (정점, 삼각형, 재질) 을 돌려준다"""
    sub = max(0, sub - LOD); m = bpy.data.meshes.new('m'); m.from_pydata([tuple(x) for x in p.v], [], [tuple(q) for q in p.f]); mats = sorted(set(p.mat) | ({inner} if inner is not None else set()))
    for k in mats: m.materials.append(bpy.data.materials.new(str(k)))
    for q, k in zip(m.polygons, p.mat): q.material_index = mats.index(k)
    if p.uv is not None:
        l = m.uv_layers.new(name='u')
        for lp in m.loops: l.data[lp.index].uv = p.uv(p.v[lp.vertex_index])
    o = bpy.data.objects.new('o', m); bpy.context.scene.collection.objects.link(o)
    if solid: s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = solid; s.offset = offset; s.use_even_offset = False; s.use_rim = True; s.material_offset = (mats.index(inner) - mats.index(p.mat[0])) if inner is not None else 0; s.material_offset_rim = 0
    if bevel and not LOD: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = 0.6
    if sub: s = o.modifiers.new('d', 'SUBSURF'); s.levels = s.render_levels = sub
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = e.to_mesh(); q.calc_loop_triangles(); nv = np.array([v.co[:] for v in q.vertices]); vn = np.array([v.normal[:] for v in q.vertices])
    out = []; uvl = q.uv_layers[0].data if p.uv is not None and len(q.uv_layers) else None
    fn = [np.array(x.normal[:]) for x in q.polygons]; adj = [[] for _ in range(len(nv))]
    for x in q.polygons:
        for vi in x.vertices: adj[vi].append(x.index)
    cs = math.cos(math.radians(sharp)) if sharp else None
    for t in q.loop_triangles:
        for k in range(3):
            vi = t.vertices[k]; n = vn[vi]
            if cs is not None: me = fn[t.polygon_index]; n = sum((fn[a] * q.polygons[a].area for a in adj[vi] if np.dot(fn[a], me) > cs), np.zeros(3)); n = n / (np.linalg.norm(n) + 1e-9)
            u = uvl[t.loops[k]].uv[:] if uvl else (0, 0); out.append((nv[vi], n, vn[vi], mats[t.material_index], u))
    e.to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.meshes.remove(m); return out
class Model:
    def __init__(s, bones): s.bones = bones; s.names = [b[0] for b in bones]; s.rows = {}; s.idx = []; s.slot = False; s.part = 0
    def add(s, p, sm=0.0, **k):
        s.part += 1
        for v, n, sn, mat, u in build(p, **k):
            w = p.w(v) if callable(p.w) else {p.w: 1}; w = sorted(w.items(), key=lambda x: -x[1])[:4]; t = sum(x[1] for x in w); j = [s.names.index(x[0]) for x in w] + [0] * (4 - len(w)); q = [int(round(x[1] / t * 255)) for x in w] + [0] * (4 - len(w)); q[0] += 255 - sum(q)
            key = (tuple(np.round(v, 5)), tuple(np.round(n, 2)), mat, tuple(np.round(u, 4))); i = s.rows.get(key)
            if i is None: i = s.rows[key] = len(s.rows), (v.copy(), n, sn, mat, u, j, q, s.part)
            s.idx.append(i[0])
    def shade(s, R):
        """가까운 면에 가려지는 정도(0~1). 팔은 팔끼리, 나머지는 나머지끼리 본다. 서 있는 자세의 팔이 몸에 그늘을 남기지 않게 한다"""
        from mathutils.bvhtree import BVHTree
        arm = [s.names[r[5][0]][:3] in ('arm', 'for', 'han') for r in R]; P = [tuple(r[0]) for r in R]; T = np.array(s.idx).reshape(-1, 3); tr = [BVHTree.FromPolygons(P, [tuple(map(int, t)) for t in T if arm[t[0]] == g] or [(0, 0, 0)]) for g in (False, True)]
        D = []; N = 14
        for i in range(N): z = 1 - (i + .5) / N * .92; q = i * 2.39996; h = math.sqrt(1 - z * z); D.append((math.cos(q) * h, math.sin(q) * h, z))
        o = np.ones(len(R)); memo = {}
        for i, r in enumerate(R):
            n = r[1] / (np.linalg.norm(r[1]) + 1e-9); key = (tuple(np.round(r[0], 3)), tuple(np.round(n, 1)), arm[i])
            if key not in memo:
                a = np.cross(n, (0, 1, .02) if abs(n[1]) < .9 else (1, 0, 0)); a /= np.linalg.norm(a); b = np.cross(n, a); p = r[0] + n * .004; c = 0.0; m = 0.0
                for x, y, z in D:
                    h = tr[arm[i]].ray_cast(tuple(p), tuple(a * x + b * y + n * z), .11); m += z
                    if h[0] is not None: c += z * (1 - h[3] / .11) ** .6
                memo[key] = 1 - c / m
            o[i] = memo[key]
        return o
    def write(s, path, colors, kinds=None):
        """색의 알파에는 반짝임 + 2 x 재질(0 천, 1 머리카락, 2 가죽, 3 금속, 4 피부)을 넣는다"""
        R = [r[1] for r in s.rows.values()]; n = len(R); ao = s.shade(R) if kinds else np.ones(n)
        def tint(i):
            r = R[i]; k = kinds.get(r[3], 0) if kinds else 0; q = 1 - (1 - ao[i]) * (.42 if k == 4 else .72); y = r[0][1]; rd = math.sin(r[7] * 12.9898) * 43758.5453 % 1; f = 1.0
            if k == 1: f = (.93 + .15 * rd) * (.86 + .2 * ss(1.95, 1.62, y) if y > 1.5 else 1.06)
            elif k == 0: f = .97 + .06 * rd
            c = lin(colors[r[3]][0]); w = (1, 1, 1) if q > .999 else (q ** .82, q ** 1.08, q ** 1.0); return [min(1, x * f * z) for x, z in zip(c, w)]
        buf = b''; views = []; acc = []
        def put(a, ct, ty, norm=False, mm=False, target=34962):
            nonlocal buf
            while len(buf) % 4: buf += b'\0'
            views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': a.nbytes, **({'target': target} if target else {})}); buf += a.tobytes(); d = {'bufferView': len(views) - 1, 'componentType': ct, 'count': len(a), 'type': ty}
            if norm: d['normalized'] = True
            if mm: d['min'] = a.min(0).tolist(); d['max'] = a.max(0).tolist()
            acc.append(d); return len(acc) - 1
        n4 = lambda i: np.array([[*np.round(r[i] / (np.linalg.norm(r[i]) + 1e-9) * 127), 0] for r in R], np.int8)
        def lin(c): return [((x / 255 / 12.92) if x / 255 <= .04045 else ((x / 255 + .055) / 1.055) ** 2.4) for x in ((c >> 16) & 255, (c >> 8) & 255, c & 255)]
        at = {'POSITION': put(np.array([r[0] for r in R], np.float32), 5126, 'VEC3', mm=True), 'NORMAL': put(np.array([r[1] / (np.linalg.norm(r[1]) + 1e-9) for r in R], np.float32), 5126, 'VEC3'), '_SN': put(n4(2), 5120, 'VEC4', True),
              'COLOR_0': put(np.array([[*[round(q * 65535) for q in tint(i)], round((min(1.9, colors[r[3]][1]) + .04 + 2 * (kinds.get(r[3], 0) if kinds else 0)) * 6553 if kinds else colors[r[3]][1] * 6553)] for i, r in enumerate(R)], np.uint16), 5123, 'VEC4', True), 'TEXCOORD_0': put(np.array([(r[3], 0) if s.slot else r[4] for r in R], np.float32), 5126, 'VEC2'),
              'JOINTS_0': put(np.array([r[5] for r in R], np.uint8), 5121, 'VEC4'), 'WEIGHTS_0': put(np.array([r[6] for r in R], np.uint8), 5121, 'VEC4', True)}
        ix = put(np.array(s.idx, np.uint16 if n < 65536 else np.uint32), 5123 if n < 65536 else 5125, 'SCALAR', target=34963); nodes = []; pos = {b[0]: np.array(b[2], float) for b in s.bones}
        for nm, pa, p in s.bones: nodes.append({'name': nm, 'translation': (pos[nm] - (pos[pa] if pa else 0)).tolist(), **({'children': [s.names.index(c[0]) for c in s.bones if c[1] == nm]} if any(c[1] == nm for c in s.bones) else {})})
        ib = np.array([[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, *(-pos[b]), 1] for b in s.names], np.float32); nodes.append({'name': 'mesh', 'mesh': 0, 'skin': 0})
        g = {'asset': {'version': '2.0', 'generator': 'stillhour kit'}, 'scene': 0, 'scenes': [{'nodes': [0, len(nodes) - 1]}], 'nodes': nodes, 'meshes': [{'primitives': [{'attributes': at, 'indices': ix, 'material': 0}]}], 'materials': [{'pbrMetallicRoughness': {'metallicFactor': 0}}],
             'skins': [{'joints': list(range(len(s.names))), 'inverseBindMatrices': put(ib, 5126, 'MAT4', target=None), 'skeleton': 0}], 'accessors': acc, 'bufferViews': views}
        while len(buf) % 4: buf += b'\0'
        g['buffers'] = [{'byteLength': len(buf)}]; j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
        open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(buf)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(buf), 0x004E4942) + buf); print(path, 'verts', n, 'tris', len(s.idx) // 3, 'KB', (28 + len(j) + len(buf)) // 1024)
def ss(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def lathe(prof, n=20, c=(0, 0, 0), axis='y', mat=0, w='chest', e=2.0):
    """축을 돌려 만든 형태. prof는 (반지름, 높이, [재질])"""
    rs = [ring((0, q[1], 0), max(q[0], 1e-4), max(q[0], 1e-4), n, e) for q in prof]; v, f = skin(rs, True, True, True); m = []
    for j in range(len(prof) - 1): m += [prof[j][2] if len(prof[j]) > 2 else mat] * n
    m += [m[0], m[-1]]; v = np.array(v); f = outward(v, f)
    if axis == 'z': v = v[:, [0, 2, 1]] * V(1, -1, 1)
    if axis == 'x': v = v[:, [1, 0, 2]] * V(1, -1, 1)
    return Part(v + np.array(c), f, m, w)
def tube(pts, r, n=8, mat=0, w='chest', taper=None, flat=1.0, up=V(0, 0, 1), roll=None):
    """점을 따라가는 관. taper는 위치별 굵기 배율"""
    pts = [np.array(p, float) for p in pts]; rs = []
    for i, p in enumerate(pts):
        t = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]; t /= np.linalg.norm(t); a = np.cross(up, t); a /= np.linalg.norm(a) + 1e-9; b = np.cross(t, a); k = r * (taper[i] if taper else 1); rs.append([p + a * math.cos(q) * k + b * math.sin(q) * k * flat for q in (2 * math.pi * j / n for j in range(n))])
    v, f = skin(rs, True, True, True); return Part(v, outward(v, f), mat, w)
def boxp(c, s, mat, w, rot=None):
    v = np.array([[x, y, z] for x in (-.5, .5) for y in (-.5, .5) for z in (-.5, .5)]) * np.array(s); v = v @ rot.T if rot is not None else v; f = outward(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); return Part(v + np.array(c), f, mat, w)
def rot(ax, a):
    c, s = math.cos(a), math.sin(a); return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax], float)
