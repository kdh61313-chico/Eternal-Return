# 리브(등대지기)와 모란(재봉사). 실행: python duo.py <저장소 경로>
import sys, os, random; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from trim import *
OUT = sys.argv[1] + '/public/models/'; pi = math.pi
SKIN, HAIR, HAIR2, COAT, LINE, LEATH, SHIRT, PANT, BOOT, BRASS, GLOVE, STEEL, BELT, SOLE, COAT2, RED, GLOW, HAIR3, GOLD, LACE = range(20)
g = lambda d: (math.radians(d), math.radians(360 - d)); AX, LX = .188, .086
def bones(extra):
    B = [('root', None, (0, 0, 0)), ('hips', 'root', (0, .98, 0)), ('spine', 'hips', (0, 1.1, 0)), ('chest', 'spine', (0, 1.27, 0)), ('neck', 'chest', (0, 1.53, -.012)), ('head', 'neck', (0, 1.6, 0))]
    for s, k in (('L', 1), ('R', -1)):
        B += [('sh' + s, 'chest', (.045 * k, 1.475, -.01)), ('arm' + s, 'sh' + s, (AX * k, 1.455, -.015)), ('fore' + s, 'arm' + s, (AX * k, 1.165, -.015)), ('hand' + s, 'fore' + s, (AX * k, .9, -.015)), ('leg' + s, 'hips', (LX * k, .95, 0)), ('shin' + s, 'leg' + s, (LX * k, .51, .008)), ('foot' + s, 'shin' + s, (LX * k, .09, -.005)),
              ('cf' + s, 'hips', (.13 * k, 1.0, .09)), ('cg' + s, 'cf' + s, (.15 * k, .74, .13)), ('cb' + s, 'hips', (.08 * k, 1.0, -.12)), ('cd' + s, 'cb' + s, (.1 * k, .74, -.17))]
    return B + extra
torso = lambda p: (lambda y: {'hips': 1 - ss(1.0, 1.12, y), 'spine': ss(1.0, 1.12, y) * (1 - ss(1.18, 1.32, y)), 'chest': ss(1.18, 1.32, y) * (1 - ss(1.5, 1.56, y)), 'neck': ss(1.5, 1.56, y)})(p[1])
def common(M, sleeve, cuff, thigh, boot_top, heel, palm):
    """속몸통, 목, 다리, 신발, 팔, 손"""
    R = [(.88, .122, .1), (.95, .15, .115), (1.01, .143, .106), (1.09, .114, .088), (1.17, .121, .092), (1.28, .146, .118), (1.35, .15, .125), (1.42, .15, .108), (1.475, .11, .082), (1.515, .058, .054)]
    v, f = skin([ring((0, y, -.004), a, b, 16, 2.2) for y, a, b in R], True, True, False); f = outward(v, f); M.add(Part(v, f, [thigh if np.mean([v[i][1] for i in q]) < 1.03 else SHIRT for q in f], torso))
    v, f = skin([ring((0, y, z), a, b, 12) for y, a, b, z in [(1.47, .054, .052, -.012), (1.55, .044, .045, -.012), (1.63, .048, .05, -.008)]]); M.add(Part(v, outward(v, f), SKIN, lambda p: {'neck': 1 - ss(1.57, 1.63, p[1]), 'head': ss(1.57, 1.63, p[1])}))
    for s, k in (('L', 1), ('R', -1)):
        x = LX * k; lw = lambda p, s=s: {'hips': ss(.86, 1.0, p[1]) * .7, 'leg' + s: ss(.45, .57, p[1]) * (1 - ss(.86, 1.0, p[1]) * .7), 'shin' + s: 1 - ss(.45, .57, p[1])}
        v, f = skin([ring((x + dx * k, y, z), a, b, 12, 2.1) for y, a, b, z, dx in [(.97, .074, .096, -.008, -.008), (.87, .082, .096, -.004, 0), (.72, .072, .08, .004, .002), (.57, .055, .062, .008, 0), (.5, .053, .06, .011, 0), (.42, .054, .062, -.002, 0), (.3, .05, .058, -.008, 0), (.16, .038, .044, -.006, 0)]], True, True, True); M.add(Part(v, outward(v, f), thigh, lw))
        bw = lambda p, s=s: {'shin' + s: ss(.45, .55, 1 - ss(.45, .57, p[1])) if p[1] > .45 else ss(.06, .13, p[1]), 'leg' + s: ss(.45, .57, p[1]), 'foot' + s: 1 - ss(.06, .13, p[1]) if p[1] < .2 else 0}
        t = boot_top; prof = [(t, .066, .073, .001, .074), (t - .022, .068, .075, .001, .076)] + ([(.46, .06, .066, .004, .068)] if t > .5 else []) + [(min(.36, t - .05), .06, .069, -.004, .064), (.24, .052, .062, -.008, .056), (.15, .046, .058, -.008, .056), (.1, .047, .063, -.008, .1), (.062, .048, .064, -.006, .158), (.03, .05, .066, -.004, .168)]
        v, f = skin([ring((x, y, z), a, b, 12, 2.2, zf=zf) for y, a, b, z, zf in prof], True, True, True); fo = outward(v, f); M.add(Part(v, fo, [LEATH if np.mean([v[i][1] for i in q]) > t - .016 else BOOT for q in fo], bw))
        v, f = skin([ring((x, y, .004), .053, .07, 14, 2.3, zf=.178) for y in (.032, .0)], True, True, True); M.add(Part(v, outward(v, f), SOLE, 'foot' + s), sub=0, bevel=.005, sharp=40)
        if heel: M.add(boxp((x, .034, -.05), (.07, .068, .05), SOLE, 'foot' + s), sub=0, bevel=.006, sharp=40)
        M.add(tube([(x + math.sin(a) * .053, .135, -.006 + math.cos(a) * .062) for a in np.linspace(0, 2 * pi, 13)], .009, 5, BELT, bw), sub=0); M.add(boxp((x + .02 * k, .135, .056), (.024, .024, .012), BRASS, 'shin' + s), sub=0, bevel=.003, sharp=30)
        x = AX * k; aw = lambda p, s=s: {'chest': 0, 'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: ss(1.09, 1.23, p[1]) * (1 - ss(1.4, 1.5, p[1]) * .5), 'fore' + s: 1 - ss(1.09, 1.23, p[1])}
        v, f = skin([ring((x + d * k, y, -.015), a, b, 12, 2.1) for y, a, b, d in [(1.488, .026, .036, -.05), (1.468, .05, .058, -.03), (1.43, .063, .068, -.008), (1.35, .06, .065, 0), (1.25, .055, .06, 0), (1.165, .053, .058, 0), (1.08, .051, .055, 0), (1.0, .046, .05, 0), (.955, .045, .049, 0)]], True, True, True); M.add(Part(v, outward(v, f), sleeve, aw))
        v, f = skin([ring((x, y, -.015), a, a * 1.06, 14) for y, a in [(1.035, .049), (1.03, .061), (.965, .064), (.958, .05)]], True, True, True); M.add(Part(v, outward(v, f), cuff, 'fore' + s))
        for y in (.985, 1.012): M.add(lathe([(.009, 0), (.009, .004), (0, .007)], 8, (x + .03 * k, y, .045), 'z', BRASS, 'fore' + s), sub=0)
        v, f = skin([ring((x, y, -.015), a, b, 12, 2.2) for y, a, b in [(.975, .04, .044), (.93, .035, .042), (.895, .034, .042)]], True, True, True); M.add(Part(v, outward(v, f), palm, lambda p, s=s: {'fore' + s: ss(.88, .93, p[1]), 'hand' + s: 1 - ss(.88, .93, p[1])}))
        h = 'hand' + s; v, f = skin([ring((x + d * k, y, -.015), a, b, 10, 2.7) for y, a, b, d in [(.912, .028, .038, 0), (.88, .027, .044, .005), (.843, .024, .047, .01), (.818, .018, .043, .012)]], True, True, True); M.add(Part(v, outward(v, f), palm, h))
        for j in range(4): z = -.015 + (.034 - j * .0225); q = [1, 1.06, 1, .86][j]; M.add(tube([(x + .01 * k, .845, z), (x + .006 * k, .81, z), (x - .02 * k, .789, z), (x - .047 * k, .802, z), (x - .052 * k, .832, z)], .0125 * q, 7, palm, h, taper=[1, 1.06, 1.02, .95, .66]), sub=1)
        M.add(tube([(x - .01 * k, .885, .026), (x - .036 * k, .862, .038), (x - .052 * k, .834, .026), (x - .056 * k, .815, .01)], .0145, 7, palm, h, taper=[1, 1.05, 1, .7], up=V(1, 0, 0)), sub=1)
HB = 1.6
def head(M):
    HR = [(-.004, .008, .064, -.03), (.002, .022, .08, .0), (.013, .037, .086, .015), (.034, .054, .0895, .035), (.055, .0655, .09, .055), (.07, .0715, .0905, .067), (.085, .076, .091, .078), (.1, .0795, .0915, .087), (.12, .083, .0915, .096), (.14, .086, .093, .103), (.165, .0875, .093, .109), (.195, .087, .087, .11), (.225, .078, .072, .1), (.25, .058, .05, .077), (.266, .032, .026, .044), (.272, .01, .008, .014)]; rs = []
    for y, hw, zf, zb in HR:
        r = []
        for i in range(28):
            a = 2 * pi * i / 28; s, c = math.sin(a), math.cos(a); d = (abs(s) ** 2.2 + abs(c) ** 2.2) ** (-1 / 2.2); X, Z = s * d * hw, c * d * (zf if c > 0 else zb); Z += (c > 0) * (.014 * math.exp(-((X / .01) ** 2) - ((y - .076) / .014) ** 2) + .005 * math.exp(-((X / .008) ** 2) - ((y - .1) / .02) ** 2) - .0045 * math.exp(-(((abs(X) - .04) / .022) ** 2) - ((y - .122) / .016) ** 2) + .0035 * math.exp(-((X / .017) ** 2) - ((y - .044) / .011) ** 2)); r.append([X, HB + y, Z + .004])
        rs.append(r)
    v, f = skin(rs, True, True, True); M.add(Part(v, outward(v, f), SKIN, 'head', uv=lambda p: ((p[0] + .1) / .2 * .5, (p[1] - HB + .01) / .2 * .5) if p[2] > .02 else (0, 0)), sub=1)
    for k in (1, -1): q = Part(*skin([ring((0, y, 0), a, b, 8) for y, a, b in [(-.03, .004, .008), (-.016, .008, .016), (.01, .01, .022), (.026, .007, .016), (.032, .003, .006)]], True, True, True), SKIN, 'head'); q.f = outward(q.v, q.f); q.v = q.v @ rot('y', k * .35).T + V(k * .085, HB + .103, -.012); M.add(q)
def cap(M, back):
    """머리통을 덮는 머리카락. back은 뒷머리가 내려오는 높이"""
    v, f = skin([ring((0, HB + y, -.002), hw, zb, 24, 2.15, *g(d), False) for y, hw, zb, d in [(back, .07, .082, 104), (back + .035, .085, .098, 96), (.11, .0935, .11, 82), (.15, .097, .118, 64), (.185, .097, .121, 46)]], False); M.add(Part(v, [q[::-1] for q in f], HAIR2, 'head'), solid=.014, offset=0)
    v, f = skin([ring((0, HB + y, -.004), hw, zb, 20, 2.1, zf=zf) for y, hw, zf, zb in [(.172, .096, .097, .12), (.2, .1, .101, .126), (.232, .092, .09, .118), (.262, .067, .064, .09), (.281, .034, .03, .05), (.286, .004, .004, .006)]], True, True, True); M.add(Part(v, outward(v, f), HAIR, 'head'))
def strand(M, pts, w, mat=HAIR, bone='head', flat=.42, tp=None, up=None):
    pts = [V(*p) for p in pts]; n = len(pts); q = []
    for i in range(n - 1):
        a, b, c, d = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(n - 1, i + 2)]
        for t in (0, .5): q.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    q.append(pts[-1]); m = len(q); tp = tp or [min(1, .62 + i / m * 1.6) * (1 - max(0, i / (m - 1) - .45) / .55 * .94) for i in range(m)]; d = up if up is not None else (np.mean(q, 0) - V(0, HB + .12, -.01)); d = d / np.linalg.norm(d); M.add(tube(q, w, 6, mat, bone, taper=tp, flat=flat, up=d), sub=1)
def fine(M, seed, back=True, n=26):
    """머리통 위를 흐르는 가는 가닥. 결이 보이고 윤곽이 갈라진다"""
    rd = random.Random(seed)
    for i in range(n):
        az = math.radians(rd.uniform(70, 290) if back else rd.uniform(100, 260)); top = V(math.sin(az) * .03, HB + .283, math.cos(az) * .035 - .01); j = rd.uniform(-.08, .08); m = rd.choice([HAIR, HAIR3, HAIR])
        strand(M, [top, (math.sin(az + j * .4) * .096, HB + .222, math.cos(az + j * .4) * .124), (math.sin(az + j) * .106, HB + .135, math.cos(az + j) * .13), (math.sin(az + j * 1.4) * .098, HB + rd.uniform(.05, .085), math.cos(az + j * 1.4) * .115)], rd.uniform(.008, .015), m, flat=.4)
def headscale(M, dy=0):
    """눈에 잘 띄도록 머리를 조금 키우고 턱을 줄인다. 머리카락 뼈에 붙은 부분도 같이 옮긴다"""
    for key in list(M.rows):
        r = M.rows[key][1]; nm = M.names[r[5][0]]
        if nm in ('head', 'h1', 'h2') and (nm != 'head' or r[6][0] > 200):
            q = r[0]; y = q[1] - HB; y = y * (.8 if 0 < y < .1 else 1) - (.02 if y >= .1 else 0); q[:] = [q[0] * 1.12, HB - .006 + y * 1.12 + .012 - dy, q[2] * 1.1]
def tails(M, rows, mats, scale=1, edge=LINE, sides=(1, -1)):
    for k in sides:
        s = 'L' if k > 0 else 'R'
        def w(p):
            fr = ss(-.09, .07, p[2]); lo = 1 - ss(.62, .84, p[1]); h = ss(.9, 1.0, p[1]); return {'hips': h, 'cf' + s: (1 - h) * fr * (1 - lo), 'cg' + s: (1 - h) * fr * lo, 'cb' + s: (1 - h) * (1 - fr) * (1 - lo), 'cd' + s: (1 - h) * (1 - fr) * lo}
        v, f = skin([ring((0, y, z), a * k, b, 13, 2.2, math.radians(q[0]), math.radians(q[1]), False) for y, a, b, z, q in rows], False); f = f if k < 0 else [q[::-1] for q in f]; n = 12; L = len(rows) - 2; M.add(Part(v, f, [edge if i % n == 0 or i // n == L else mats for i in range(len(f))], w), solid=.012, inner=edge)
def shell(M, rows, mat, edge, w=torso, n=23, solid=.013, inner=None):
    v, f = skin([ring((0, y, z), a, b, n, 2.2, *g(d), False) for y, a, b, z, d in rows], False); M.add(Part(v, [q[::-1] for q in f], [edge if i % (n - 1) in (0, n - 2) else mat for i in range(len(f))], w), solid=solid, inner=inner if inner is not None else edge)
def belt(M, y, a, b, mat=BELT, w='hips'):
    v, f = skin([ring((0, y + dy, -.004), a + d, b + d, 20, 2.2) for dy, d in [(.022, -.006), (.024, .004), (-.024, .006), (-.027, -.004)]]); M.add(Part(v, outward(v, f), mat, w), sub=1); M.add(boxp((0, y, b + .003), (.062, .056, .018), BRASS, w), sub=0, bevel=.007, sharp=30); M.add(boxp((0, y, b + .013), (.032, .026, .012), mat, w), sub=0, bevel=.003, sharp=30)
yw = lambda p: (lambda x, s: {'chest': 1 - x, 'sh' + s: x * .3, 'arm' + s: x * .7})(ss(.1, .23, abs(p[0])), 'L' if p[0] > 0 else 'R')

# ═════ 리브: 긴 코트, 흰 목도리, 왼쪽 어깨의 등불, 한 갈래로 땋아 늘어뜨린 머리
M = Model(bones([('bell', 'shL', (.17, 1.56, -.05)), ('h1', 'head', (-.03, 1.63, -.13)), ('h2', 'h1', (-.04, 1.4, -.17))]))
C = {SKIN: (0xf6d0b2, .3), HAIR: (0xe2cfa4, .5), HAIR2: (0xb99c6c, .4), COAT: (0x15495a, 0), HAIR3: (0xf6ecc9, .7), GOLD: (0xb89458, .9), LACE: (0xf2f4f0, 0), LINE: (0xd4dcd8, 0), LEATH: (0x7a4e34, .5), SHIRT: (0xeaeeea, 0), PANT: (0xd9dcd8, 0), BOOT: (0x4a332a, .6), BRASS: (0xd8ac5c, 1), GLOVE: (0x3a2c28, .5), STEEL: (0x9fb0ba, 1), BELT: (0x5a3c2c, .5), SOLE: (0x1a1a1e, 0), COAT2: (0x0c2f3d, 0), RED: (0xc94a38, 0), GLOW: (0xffe48c, 0)}
common(M, COAT, LINE, PANT, .5, True, GLOVE)
shell(M, [(1.485, .1, .082, -.012, 24), (1.44, .165, .118, -.01, 13), (1.35, .17, .142, -.004, 6), (1.27, .16, .134, -.004, 4), (1.17, .136, .108, -.004, 3), (1.09, .13, .102, -.004, 3), (1.02, .16, .122, -.004, 5), (.975, .174, .132, -.004, 9)], COAT, COAT2)
tails(M, [(.99, .172, .13, -.004, (9, 178)), (.9, .194, .155, -.006, (12, 177)), (.76, .222, .184, -.01, (18, 174)), (.6, .25, .215, -.016, (25, 171)), (.44, .276, .246, -.022, (32, 168)), (.41, .28, .252, -.024, (34, 167))], COAT)
for y in (1.36, 1.28, 1.2, 1.12):  # 두 줄 단추
    for k in (1, -1): zz = .14 if y > 1.25 else .114; M.add(lathe([(.013, 0), (.013, .005), (.007, .009), (0, .01)], 10, (k * .046, y, zz * .955), 'z', BRASS, torso), sub=0, sharp=40)
for k in (1, -1): M.add(tube([(k * .03, 1.475, .085), (k * .075, 1.43, .124), (k * .07, 1.37, .15), (k * .022, 1.33, .148)], .024, 6, LINE, 'chest', taper=[.8, 1.15, .9, .2], flat=.32), sub=1)  # 옷깃
belt(M, 1.075, .135, .108, w=torso)
# 어깨 케이프와 견장
v, f = skin([ring((0, y, -.014), a, b, 25, 2.0, *g(d), False) for y, a, b, d in [(1.51, .085, .078, 56), (1.488, .155, .112, 56), (1.45, .23, .146, 58), (1.38, .262, .166, 62), (1.325, .272, .176, 66), (1.31, .274, .178, 67)]], False); M.add(Part(v, [q[::-1] for q in f], [LINE if i // 24 == 4 else COAT2 for i in range(len(f))], yw), solid=.011, inner=COAT)
# 목도리: 두 겹으로 감고 한쪽 끝은 등 뒤로
for y, r, w in ((1.53, .076, .03), (1.562, .068, .026)): M.add(tube([(math.sin(a) * r, y + math.cos(a) * -.012 + math.sin(a * 2) * .004, math.cos(a) * r * .98 - .004) for a in np.linspace(0, 2 * pi, 19)], w, 8, SHIRT, 'neck', up=V(0, 1, 0), flat=.8), sub=1)
strand(M, [(.05, 1.53, -.07), (.07, 1.48, -.15), (.075, 1.36, -.185), (.085, 1.2, -.19), (.09, 1.08, -.19)], .044, SHIRT, 'chest', .26, tp=[.7, .8, .9, 1, 1, 1, 1, 1, .95], up=V(0, 0, -1)); M.add(boxp((.0885, 1.115, -.191), (.09, .02, .025), RED, 'chest'), sub=0, bevel=.004, sharp=40)
# 어깨 등불: 받침, 유리, 지붕, 고리
M.add(tube([(.12, 1.47, -.05), (.16, 1.515, -.05), (.2, 1.5, -.05)], .016, 6, BRASS, 'shL', up=V(0, 0, 1)), sub=1); LC = (.185, 1.515, -.05)
M.add(lathe([(0, 0), (.044, 0), (.048, .008), (.04, .018), (0, .018)], 12, LC, mat=BRASS, w='bell'), sub=0, sharp=40); M.add(lathe([(0, .018), (.03, .018), (.034, .05), (.03, .082), (0, .082)], 12, LC, mat=GLOW, w='bell'), sub=1); M.add(lathe([(.04, .08), (.05, .086), (.03, .112), (.012, .126), (.012, .136), (0, .138)], 12, LC, mat=BRASS, w='bell'), sub=0, sharp=40)
for i in range(4): a = i * pi / 2 + .78; M.add(tube([(LC[0] + math.sin(a) * .038, LC[1] + y, LC[2] + math.cos(a) * .038) for y in (.014, .05, .084)], .0045, 5, BRASS, 'bell', up=V(1, 0, 0)), sub=0)
M.add(tube([(LC[0] + math.sin(a) * .017, LC[1] + .15 + math.cos(a) * .017, LC[2]) for a in np.linspace(0, 2 * pi, 13)], .004, 5, BRASS, 'bell'), sub=0)
# 허리의 망원경과 지도통
CR = [(1.485, .1, .082, -.012, 24), (1.44, .165, .118, -.01, 13), (1.35, .17, .142, -.004, 6), (1.27, .16, .134, -.004, 4), (1.17, .136, .108, -.004, 3), (1.09, .13, .102, -.004, 3), (1.02, .16, .122, -.004, 5)]
TR = [(.99, .172, .13, -.004, (9, 178)), (.9, .194, .155, -.006, (12, 177)), (.76, .222, .184, -.01, (18, 174)), (.6, .25, .215, -.016, (25, 171)), (.44, .276, .246, -.022, (32, 168))]
def tw(k):
    s = 'L' if k > 0 else 'R'
    def w(p): fr = ss(-.09, .07, p[2]); lo = 1 - ss(.62, .84, p[1]); h = ss(.9, 1.0, p[1]); return {'hips': h, 'cf' + s: (1 - h) * fr * (1 - lo), 'cg' + s: (1 - h) * fr * lo, 'cb' + s: (1 - h) * (1 - fr) * (1 - lo), 'cd' + s: (1 - h) * (1 - fr) * lo}
    return w
for k in (1, -1):
    piping(M, TR, tw(k), GOLD, .004, side=k, out=.006)
    M.add(tube([at(.505, .266, .234, -.02, d * k, out=.007) for d in np.linspace(36, 164, 18)], .0032, 5, GOLD, tw(k), up=V(0, 1, 0)), sub=0)  # 밑단 두 번째 줄
    for i, d in enumerate((48, 66, 84)):  # 앞자락의 파도 자수
        c = at(.545, .259, .225, -.018, d * k, out=.008); M.add(tube([c + V(math.cos(a) * .016, math.sin(a) * .016 - .002, 0) for a in np.linspace(pi, -.6, 9)], .003, 5, GOLD, tw(k)), sub=0)
    frill(M, [(.985, .15, .11, -.004, (24, 172)), (.86, .176, .138, -.008, (30, 172)), (.72, .202, .168, -.012, (36, 170))], tw(k), LACE, k, 8, .01, .005)  # 겉옷 안쪽의 짧은 주름 자락
    # 코트 옆주머니 덮개
    c = at(.87, .2, .162, -.006, 74 * k, out=.008); q = rot('y', 1.18 * k); M.add(boxp(c, (.105, .042, .014), COAT2, tw(k), q), sub=0, bevel=.006, sharp=40); M.add(boxp(c + V(0, -.02, 0) + q @ V(0, 0, .003), (.107, .006, .014), GOLD, tw(k), q), sub=0); stud(M, c + q @ V(0, -.004, .008), q @ V(0, 0, 1), tw(k), GOLD, .008)
# 뒤허리 띠와 단추, 등 중심의 주름
M.add(tube([at(1.075, .134, .106, -.004, d, out=.012) for d in np.linspace(118, 242, 11)], .018, 6, COAT2, torso, up=V(0, 1, 0), flat=.3), sub=1)
for d in (128, 150, 210, 232): q = at(1.075, .134, .106, -.004, d, out=.018); stud(M, q, (q[0], 0, q[2]), torso, GOLD, .011)
# 가슴을 가로지르는 가죽 끈과 탄 주머니
M.add(tube(cr([(.1, 1.485, .07), (.075, 1.42, .137), (.02, 1.32, .152), (-.05, 1.22, .13), (-.115, 1.12, .072), (-.128, 1.08, .0)], 3), .014, 6, LEATH, torso, flat=.32), sub=1)
for i, (x, y, z) in enumerate([(.052, 1.375, .152), (.026, 1.33, .158), (-.004, 1.29, .156), (-.03, 1.25, .147)]): q = rot('z', -.85); M.add(boxp((x, y, z), (.017, .044, .016), LEATH, torso, q), sub=0, bevel=.004, sharp=40); M.add(lathe([(0, 0), (.0065, 0), (.0065, .012), (.003, .019), (0, .02)], 8, V(x, y, z) + q @ V(0, .018, .002), mat=GOLD, w=torso), sub=0, sharp=40)
buckle(M, (-.088, 1.165, .106), torso, GOLD, (.036, .032, .009), rot('z', .85))
# 오른쪽 어깨 견장과 술, 가슴의 꼰 장식끈
for s, k in (('R', -1),):
    M.add(lathe([(0, .012), (.035, .012), (.047, .004), (.05, -.006), (.044, -.008)], 16, (k * .192, 1.522, -.014), mat=GOLD, w='sh' + s), sub=1)
    for i in range(12): a = math.radians(-20 + i * 20) if k > 0 else math.radians(200 - i * 20); c = V(k * .192 + math.cos(a) * .046, 1.515, -.014 + math.sin(a) * .046); M.add(tube([c, c + V(math.cos(a) * .012, -.022, math.sin(a) * .012), c + V(math.cos(a) * .014, -.05, math.sin(a) * .014)], .0052, 5, GOLD, 'sh' + s, taper=[1, 1.1, .8]), sub=0)
for d in (0, .022): cord(M, [(-.17, 1.515, .035), (-.12, 1.44 - d, .13 + d * .2), (-.07, 1.385 - d, .157), (-.035, 1.4 - d * .5, .154)], 'chest', GOLD, .0052)
tassel(M, (-.036, 1.392, .162), 'chest', GOLD, GOLD, .035, .009)
# 케이프 테두리 자수와 뒤의 별자리 단추
for y, a, b, o in ((1.338, .27, .174, .006), (1.36, .266, .171, .007)): M.add(tube([at(y, a, b, -.014, d, 2.0, o) for d in np.linspace(69, 291, 40)], .0032, 5, GOLD, yw, up=V(0, 1, 0)), sub=0)
for d in (150, 165, 180, 195, 210): q = at(1.405, .252, .16, -.014, d, 2.0, .007); stud(M, q, (q[0], .3, q[2]), yw, GOLD, .006)
# 목도리의 줄무늬와 닻 모양 브로치
for y in (1.165, 1.145): M.add(boxp((.0885, y, -.191), (.09, .006, .025), COAT2, 'chest'), sub=0)
for i in range(7): M.add(tube([(.05 + i * .0125, 1.085, -.19), (.049 + i * .0128, 1.05, -.192)], .0045, 5, SHIRT, 'chest'), sub=0)
bc = V(.0, 1.505, .102); M.add(lathe([(0, 0), (.021, 0), (.022, .004), (.016, .008), (0, .009)], 16, bc, 'z', GOLD, 'neck'), sub=0, sharp=40); M.add(lathe([(0, .008), (.012, .008), (.009, .014), (0, .016)], 12, bc, 'z', GLOW, 'neck'), sub=1)
# 소매: 세 줄 띠와 단추, 팔꿈치 덧댐
for s, k in (('L', 1), ('R', -1)):
    x = AX * k
    for y in (1.055, 1.07): M.add(tube([(x + math.sin(a) * .0515, y, -.015 + math.cos(a) * .0555) for a in np.linspace(0, 2 * pi, 17)], .004, 5, GOLD, 'fore' + s, up=V(0, 1, 0)), sub=0)
    M.add(lathe([(.062, 0), (.068, .004), (.066, .009), (.06, .008)], 16, (x, 1.03, -.015), mat=GOLD, w='fore' + s), sub=0)
    M.add(tube([(x + math.sin(a) * .037, .945, -.015 + math.cos(a) * .044) for a in np.linspace(0, 2 * pi, 13)], .006, 5, BELT, 'fore' + s, up=V(0, 1, 0)), sub=0); M.add(boxp((x + .034 * k, .872, -.015), (.008, .03, .05), LEATH, 'hand' + s), sub=0, bevel=.004, sharp=40)
    # 장화: 접힌 목, 앞 끈, 옆 버클
    x = LX * k; bw = lambda p, s=s: {'shin' + s: ss(.06, .13, p[1]) * (1 - ss(.45, .57, p[1])), 'leg' + s: ss(.45, .57, p[1]), 'foot' + s: 1 - ss(.06, .13, p[1])}
    v, f = skin([ring((x, y, z), a, b, 16, 2.2) for y, a, b, z in [(.505, .07, .077, .001), (.51, .078, .085, .001), (.455, .076, .083, .002), (.448, .068, .076, .002)]], True, True, True); M.add(Part(v, outward(v, f), LEATH, bw)); wrap_ = [(x + math.sin(a) * .079, .462, .002 + math.cos(a) * .086) for a in np.linspace(0, 2 * pi, 19)]; M.add(tube(wrap_, .0035, 5, GOLD, bw, up=V(0, 1, 0)), sub=0)
    for i in range(6): y = .4 - i * .042; zz = .072 - i * .0026; M.add(tube([(x - .02, y, zz - .004), (x, y - .018, zz + .005), (x + .02, y, zz - .004)], .0034, 5, LACE, bw), sub=0); stud(M, (x - .021, y, zz - .005), (-.3, 0, 1), bw, GOLD, .0045, .004); stud(M, (x + .021, y, zz - .005), (.3, 0, 1), bw, GOLD, .0045, .004)
    M.add(tube([(x + math.sin(a) * .06, .285, -.004 + math.cos(a) * .069) for a in np.linspace(0, 2 * pi, 15)], .009, 5, BELT, bw, up=V(0, 1, 0), flat=.6), sub=0); buckle(M, (x + .062 * k, .285, .004), 'shin' + s, GOLD, (.024, .024, .008), rot('y', pi / 2 * k))
# 허리의 사슬과 회중 나침반
chain(M, [(.06, 1.055, .105), (.1, 1.0, .115), (.145, .975, .085), (.165, 1.03, .04)], 'hips', GOLD); cc = V(.105, .965, .128); M.add(lathe([(0, 0), (.026, 0), (.028, .005), (.026, .011), (0, .012)], 18, cc, 'z', GOLD, 'hips'), sub=0, sharp=40); M.add(lathe([(0, .011), (.02, .011), (.019, .014), (0, .015)], 16, cc, 'z', LACE, 'hips'), sub=0); M.add(boxp(cc + V(0, 0, .0155), (.004, .03, .002), RED, 'hips', rot('z', .6)), sub=0)
q = rot('z', .3); M.add(boxp((-.168, .99, .02), (.05, .075, .08), LEATH, 'hips'), sub=0, bevel=.012, sharp=50); t = lathe([(.016, 0), (.02, .01), (.02, .07), (.026, .075), (.026, .14), (.03, .145), (.03, .16), (0, .16)], 12, mat=BRASS, w='hips'); t.v = t.v @ rot('z', .22).T + V(.175, .88, -.02); M.add(t, sub=0, sharp=40)
head(M); cap(M, .035)
S = lambda *a, **k: strand(M, *a, **k)
for x0, pts, w in [(.02, [(.02, .272, .055), (.05, .235, .1), (.073, .175, .098), (.083, .11, .078)], .03), (0, [(.012, .275, .055), (.012, .245, .104), (.032, .19, .112), (.048, .14, .104)], .026), (0, [(.004, .276, .055), (-.02, .246, .104), (-.022, .19, .113), (-.004, .146, .108)], .026), (0, [(-.006, .275, .05), (-.048, .238, .1), (-.066, .18, .1), (-.058, .135, .1)], .028), (0, [(-.02, .27, .03), (-.078, .225, .072), (-.096, .15, .066), (-.092, .07, .056)], .03), (0, [(.03, .268, .02), (.088, .215, .055), (.1, .13, .05), (.095, .04, .045), (.082, -.03, .04)], .03), (0, [(-.03, .262, .0), (-.092, .2, .03), (-.103, .1, .03), (-.094, .0, .03), (-.08, -.05, .035)], .028)]: S([(a, HB + b, c) for a, b, c in pts], w)
for az in range(100, 261, 23): a = math.radians(az); S([(math.sin(a) * .04, HB + .275, math.cos(a) * .05), (math.sin(a) * .098, HB + .21, math.cos(a) * .122), (math.sin(a) * .1, HB + .11, math.cos(a) * .122), (math.sin(a) * .07 - .015, HB + .035, math.cos(a) * .1 - .02)], .034)
hw2 = lambda p: {'h1': ss(1.33, 1.46, p[1]), 'h2': 1 - ss(1.33, 1.46, p[1])}
for i in range(8):  # 땋은 머리
    y = 1.63 - i * .062; r = .036 * (1 - i * .055); sx = .013 * (1 if i % 2 else -1); v, f = skin([ring((-.03 - i * .0035 + sx * (1 - abs(t)), y - t * .046, -.135 - .045 * math.sin(min(1, i / 5) * 1.5)), r * math.sqrt(max(.02, 1 - t * t)), r * .85 * math.sqrt(max(.02, 1 - t * t)), 10) for t in (-1, -.6, 0, .6, 1)], True, True, True); M.add(Part(v, outward(v, f), HAIR if i % 2 else HAIR, hw2))
M.add(tube([(-.055 + math.sin(a) * .024, 1.155, -.18 + math.cos(a) * .022) for a in np.linspace(0, 2 * pi, 13)], .011, 6, RED, 'h2', up=V(0, 1, 0)), sub=0)
for d in (-.018, 0, .018): S([(-.055 + d * .4, 1.16, -.18), (-.058 + d, 1.11, -.186), (-.06 + d * 1.2, 1.05, -.18), (-.06 + d * .5, .99, -.17)], .018, HAIR, 'h2')
fine(M, 5)
for k in (1, -1):  # 귀걸이: 작은 등불
    e = V(k * .092, HB + .068, .002); M.add(tube([e + V(0, .012, 0), e], .0018, 4, GOLD, 'head'), sub=0); M.add(lathe([(0, .004), (.007, .001), (.0055, -.004), (.0055, -.016), (.007, -.018), (0, -.021)], 8, e, mat=GOLD, w='head'), sub=0); M.add(lathe([(0, -.004), (.0062, -.005), (.0062, -.015), (0, -.016)], 8, e, mat=GLOW, w='head'), sub=0)
S([(.03, HB + .276, .045), (.075, HB + .24, .088), (.1, HB + .175, .083), (.104, HB + .1, .07), (.098, HB + .045, .066)], .016, HAIR3); S([(-.02, HB + .278, .05), (-.034, HB + .25, .107), (-.044, HB + .2, .116), (-.034, HB + .155, .114)], .013, HAIR3); S([(-.03, HB + .27, .02), (-.088, HB + .222, .06), (-.106, HB + .14, .058), (-.1, HB + .05, .056), (-.09, HB - .02, .058)], .014, HAIR3)
for i in range(5):  # 옆머리를 넘겨 땋은 띠
    a = math.radians(62 + i * 22); q0 = V(math.sin(a) * .107, HB + .205 - i * .012, math.cos(a) * .118); M.add(lathe([(0, -.022), (.013, -.012), (.0155, 0), (.012, .013), (0, .022)], 8, q0, 'z' if i in (0,) else 'y', HAIR3 if i % 2 else HAIR, 'head'), sub=1)
for k in (1, -1): strand(M, [(-.055, 1.165, -.205), (-.055 + k * .04, 1.19, -.212), (-.055 + k * .075, 1.165, -.21), (-.055 + k * .05, 1.14, -.21), (-.055, 1.158, -.206)], .02, RED, 'h2', .3, tp=[.5, .9, 1.1, 1.1, 1.1, 1, .8, .6, .4], up=V(0, 0, -1)); strand(M, [(-.055, 1.155, -.205), (-.055 + k * .025, 1.11, -.215), (-.055 + k * .035, 1.04, -.212)], .016, RED, 'h2', .25, tp=[.6, .9, 1, 1, .8], up=V(0, 0, -1))
for y, m in ((.17, RED), (.19, BRASS)): M.add(tube([(.074, HB + y, .1), (.098, HB + y + .004, .074), (.108, HB + y + .008, .04)], .0065, 6, m, 'head', taper=[.6, 1, .6], up=V(0, 1, 0)), sub=1)
headscale(M, .012); M.write(OUT + ('riv_lo.glb' if LOD else 'riv.glb'), C)

# ═════ 모란: 짧은 검정 재킷, 진홍 허리 장식, 옆구리 실타래, 바늘 꽂은 올림머리
M = Model(bones([('bell', 'hips', (.17, 1.0, .02)), ('h1', 'head', (.02, 1.82, -.13)), ('h2', 'h1', (.02, 1.56, -.2))]))
C = {SKIN: (0xf3c8a6, .3), HAIR: (0x2a2230, .7), HAIR2: (0x1d1722, .5), COAT: (0x25222b, 0), HAIR3: (0x54394f, .9), GOLD: (0xbc9458, .9), LACE: (0xefe4e2, 0), LINE: (0x9e1f42, 0), LEATH: (0x7a1a34, .4), SHIRT: (0xe9e2dc, 0), PANT: (0x35303c, .15), BOOT: (0x1f1b22, .8), BRASS: (0xe0b45a, 1), GLOVE: (0x8c1f3c, .4), STEEL: (0xd3dde4, 1), BELT: (0x4a2430, .5), SOLE: (0x121014, 0), COAT2: (0x322c3a, 0), RED: (0xd8315f, 0), GLOW: (0xf3a8bd, 0)}
common(M, COAT, LINE, PANT, .62, True, SKIN)
shell(M, [(1.49, .098, .08, -.012, 40), (1.44, .166, .118, -.01, 34), (1.36, .17, .144, -.004, 25), (1.28, .162, .137, -.004, 20), (1.2, .144, .116, -.004, 24), (1.175, .142, .112, -.004, 27)], COAT, LINE)
for k in (1, -1): M.add(tube([(k * .058, 1.49, .07), (k * .1, 1.43, .11), (k * .088, 1.35, .142), (k * .06, 1.28, .14)], .023, 6, LINE, 'chest', taper=[.7, 1.2, 1, .2], flat=.3), sub=1)
v, f = skin([ring((0, y, z), a, b, 17, 2.1, *g(d), False) for y, a, b, z, d in [(1.475, .092, .075, -.014, 46), (1.53, .08, .076, -.018, 52), (1.575, .088, .084, -.022, 60), (1.59, .092, .088, -.023, 62)]], False); M.add(Part(v, [q[::-1] for q in f], [LINE if i // 16 == 2 else COAT2 for i in range(len(f))], lambda p: {'chest': .6, 'neck': .4}), solid=.011, inner=LINE)
v, f = skin([ring((0, y, z), a, b, 14) for y, a, b, z in [(1.47, .062, .058, -.012), (1.52, .053, .053, -.013), (1.566, .051, .053, -.012), (1.57, .046, .048, -.012)]], True, False, True); M.add(Part(v, outward(v, f), COAT2, lambda p: {'chest': 1 - ss(1.47, 1.54, p[1]), 'neck': ss(1.47, 1.54, p[1])})); M.add(lathe([(0, -.01), (.011, -.004), (.011, .004), (0, .01)], 10, (0, 1.54, .044), mat=BRASS, w='neck'), sub=1)
for i in range(4): M.add(tube([(-.028, 1.4 - i * .055, .138 - i * .008), (0, 1.385 - i * .055, .146 - i * .009), (.028, 1.4 - i * .055, .138 - i * .008)], .005, 5, RED, torso), sub=0)  # 앞섶의 실 매듭
# 넓은 허리띠와 비대칭 진홍 자락
v, f = skin([ring((0, y, -.004), a, b, 20, 2.2) for y, a, b in [(1.135, .118, .092), (1.13, .126, .1), (1.07, .122, .097), (1.01, .154, .116), (1.004, .147, .11)]]); M.add(Part(v, outward(v, f), LEATH, torso), sub=1)
for y in (1.115, 1.03): M.add(tube([(math.sin(a) * (.127 if y > 1.1 else .147), y, -.004 + math.cos(a) * (.101 if y > 1.1 else .112)) for a in np.linspace(0, 2 * pi, 25)], .006, 5, BRASS, torso, up=V(0, 1, 0)), sub=0)
tails(M, [(1.01, .158, .118, -.004, (30, 178)), (.92, .19, .152, -.008, (36, 177)), (.8, .222, .185, -.014, (46, 174)), (.68, .248, .212, -.02, (58, 171)), (.57, .268, .236, -.026, (72, 168)), (.55, .27, .24, -.027, (74, 167))], LINE, edge=COAT, sides=(1,))
tails(M, [(1.01, .158, .118, -.004, (62, 178)), (.94, .182, .146, -.007, (68, 177)), (.86, .204, .168, -.011, (78, 174)), (.78, .222, .188, -.016, (92, 171)), (.72, .232, .2, -.019, (106, 168)), (.7, .234, .203, -.02, (108, 167))], LINE, edge=COAT, sides=(-1,))
for k in (1, -1):  # 뒤로 묶은 리본
    strand(M, [(0, 1.08, -.1), (k * .05, 1.12, -.15), (k * .115, 1.115, -.16), (k * .1, 1.06, -.15), (0, 1.07, -.11)], .034, RED, 'hips', .3, tp=[.5, .8, 1, 1.1, 1.1, 1.1, .9, .7, .5], up=V(0, 0, -1)); strand(M, [(0, 1.07, -.11), (k * .035, 1.0, -.16), (k * .05, .88, -.2), (k * .075, .76, -.23)], .032, RED, 'cbL' if k > 0 else 'cbR', .22, tp=[.6, .8, .9, 1, 1, 1.05, .6], up=V(0, 0, -1))
M.add(lathe([(0, .0), (.018, 0), (.02, .02), (.01, .03), (0, .03)], 10, (0, 1.085, -.128), 'z', BRASS, 'hips'), sub=0)
# 옆구리 실타래와 가위집
SP = (.182, .945, .03)
M.add(lathe([(0, -.056), (.042, -.056), (.042, -.046), (.02, -.044), (.02, .044), (.042, .046), (.042, .056), (0, .056)], 14, SP, mat=LEATH, w='bell'), sub=0, sharp=40); M.add(lathe([(.02, -.044), (.036, -.036), (.039, 0), (.036, .036), (.02, .044)], 14, SP, mat=RED, w='bell'), sub=1)
for i in range(5): M.add(tube([(SP[0] + math.sin(a) * .0385, SP[1] - .03 + i * .015 + a * .0012, SP[2] + math.cos(a) * .0385) for a in np.linspace(0, 2 * pi, 13)], .0035, 4, GLOW, 'bell', up=V(0, 1, 0)), sub=0)
M.add(tube([(.16, 1.03, .03), (.19, 1.03, .03), (.183, 1.0, .03)], .007, 5, BRASS, 'hips', up=V(0, 0, 1)), sub=0); M.add(tube([(.218, .935, .045), (.232, .86, .06), (.226, .78, .055), (.24, .71, .07)], .0045, 5, RED, 'cfL', up=V(1, 0, 0)), sub=0)
q = rot('z', -.18); M.add(boxp((-.172, .93, .01), (.03, .16, .07), COAT2, 'hips', q), sub=0, bevel=.01, sharp=50); M.add(boxp((-.186, 1.0, .01), (.036, .02, .076), BRASS, 'hips', q), sub=0, bevel=.004, sharp=40)
# 허벅지 끈과 바늘 세 개, 손목 바늘꽂이
M.add(tube([(-LX + math.sin(a) * .08, .8, math.cos(a) * .09) for a in np.linspace(0, 2 * pi, 17)], .012, 6, LEATH, 'legR', up=V(0, 1, 0), flat=.6), sub=0)
TR = {1: [(1.01, .158, .118, -.004, (30, 178)), (.92, .19, .152, -.008, (36, 177)), (.8, .222, .185, -.014, (46, 174)), (.68, .248, .212, -.02, (58, 171)), (.57, .268, .236, -.026, (72, 168))], -1: [(1.01, .158, .118, -.004, (62, 178)), (.94, .182, .146, -.007, (68, 177)), (.86, .204, .168, -.011, (78, 174)), (.78, .222, .188, -.016, (92, 171)), (.72, .232, .2, -.019, (106, 168))]}
for k in (1, -1):
    piping(M, TR[k], tw(k), GOLD, .004, side=k, out=.006)
    frill(M, [(1.0, .146, .108, -.004, (8 if k > 0 else 14, 176)), (.9, .172, .136, -.007, (10 if k > 0 else 20, 175)), (.8, .194, .16, -.011, (14 if k > 0 else 28, 173)), (.735, .206, .174, -.014, (16 if k > 0 else 34, 172))], tw(k), COAT2, k, 11, .012, .006, LACE)  # 안쪽 주름 치마
    frill(M, [(.752, .203, .171, -.0135, (15 if k > 0 else 33, 172)), (.712, .212, .18, -.015, (16 if k > 0 else 34, 172))], tw(k), LACE, k, 15, .008, .004)
# 큰 자락의 모란 자수
for (d, y, s) in ((92, .77, .036), (112, .68, .046), (134, .75, .03), (88, .865, .026)): c = at(y, .2 + (1.01 - y) * .15, .165 + (1.01 - y) * .165, -.012, d, out=.012); flower(M, c, (c[0], .05, c[2]), tw(1), GLOW, GOLD, s, 3, 6)
for a, b in (((.262, .73, .02), (.268, .8, -.01)), ((.27, .64, .0), (.275, .6, .04)), ((.262, .7, -.05), (.262, .64, -.09)), ((.225, .84, .045), (.235, .79, .06))): leafp(M, V(*a) + V(.012, 0, 0), V(*b) + V(.012, 0, 0), tw(1), GOLD, .011, (1, 0, .1))
# 허리: 뒤쪽 조임끈, 앞 장식 매듭, 줄자와 작은 가위
for i in range(4): y = 1.115 - i * .028; w0 = .118 + (.02 if y < 1.05 else 0); M.add(tube([(-.03, y, -w0 * .82 - .014), (0, y - .012, -w0 * .82 - .02), (.03, y, -w0 * .82 - .014)], .004, 5, GOLD, torso), sub=0)
flower(M, (.052, 1.072, .108), (.35, 0, 1), torso, RED, GOLD, .03, 3, 6); cord(M, [(.052, 1.06, .115), (.02, 1.0, .128), (-.04, .985, .125), (-.1, 1.04, .09)], 'hips', GOLD, .005); tassel(M, (.05, 1.02, .127), 'hips', RED, GOLD, .085, .012); tassel(M, (.068, 1.032, .12), 'hips', RED, GOLD, .06, .01)
tp = cr([(-.135, 1.02, .062), (-.15, .93, .085), (-.142, .85, .1), (-.156, .77, .108), (-.146, .7, .112)], 3); M.add(tube(tp, .012, 4, LACE, 'cfR', flat=.16, up=V(-.4, 0, 1)), sub=0)
for i in range(1, len(tp)): M.add(boxp(tp[i] + V(-.001, 0, .003), (.012 if i % 2 else .018, .0018, .003), COAT2, 'cfR'), sub=0)
chain(M, [(-.1, 1.035, .085), (-.05, .975, .125), (.01, 1.0, .125)], 'hips', GOLD, .0075, .0023)
# 재킷: 금 파이핑, 어깨 금속 골무, 가슴 자수, 등 자수
piping(M, [(1.49, .098, .08, -.012, 40), (1.44, .166, .118, -.01, 34), (1.36, .17, .144, -.004, 25), (1.28, .162, .137, -.004, 20), (1.2, .144, .116, -.004, 24)], torso, GOLD, .0042, out=.008)
M.add(tube([at(1.187, .143, .114, -.004, d, out=.007) for d in np.linspace(28, 332, 30)], .0042, 5, GOLD, torso, up=V(0, 1, 0)), sub=0)
flower(M, (.105, 1.355, .137), (.45, .05, 1), 'chest', RED, GOLD, .03, 3, 6); flower(M, (.128, 1.31, .115), (.7, 0, 1), 'chest', GLOW, GOLD, .02, 2, 5); leafp(M, (.085, 1.335, .147), (.07, 1.29, .147), 'chest', GOLD, .008)
flower(M, (0, 1.37, -.145), (0, .05, -1), 'chest', RED, GOLD, .052, 3, 7); [leafp(M, (k * .05, 1.37, -.146), (k * .1, 1.395, -.135), 'chest', GOLD, .012, (0, 0, -1)) for k in (1, -1)]; [leafp(M, (k * .04, 1.335, -.143), (k * .075, 1.29, -.132), 'chest', GOLD, .011, (0, 0, -1)) for k in (1, -1)]
for s, k in (('L', 1), ('R', -1)):
    x = AX * k; q = lathe([(.0, .03), (.03, .026), (.055, .012), (.071, -.012), (.077, -.04), (.072, -.042)], 18, mat=GOLD if k > 0 else COAT2, w=yw); q.v = q.v @ rot('z', -k * .5).T + V(k * .186, 1.468, -.014); M.add(q, sub=1)
    for i in range(3): q = tube([V(math.sin(a) * r_, h_, math.cos(a) * r_) @ rot('z', -k * .5).T + V(k * .186, 1.468, -.014) for a in np.linspace(0, 2 * pi, 19)], .0035, 5, LEATH if k > 0 else GOLD, yw, up=V(0, 1, 0)) if (r_ := (.045, .067, .078)[i], h_ := (.022, -.002, -.036)[i]) else None; M.add(q, sub=0)
    # 어깨 아래 트임 사이로 보이는 흰 소매와 끈
    for i in range(4): y = 1.36 - i * .045; M.add(tube([(x + k * .05, y, .02), (x + k * .062, y - .02, -.01), (x + k * .052, y, -.045)], .0038, 5, RED, 'arm' + s, up=V(1, 0, 0)), sub=0)
    frill(M, [(1.0, .05, .054, 0, (0, 360)), (.965, .062, .066, 0, (0, 360)), (.94, .07, .074, 0, (0, 360))], 'fore' + s, LACE, 1, 9, .008, .004) if False else None
    n = 28; R = [[(x + math.sin(2 * pi * i / n) * (a + am * math.sin(i * pi / 2)), y, -.015 + math.cos(2 * pi * i / n) * (a + am * math.sin(i * pi / 2)) * 1.05) for i in range(n)] for y, a, am in ((.975, .046, 0), (.95, .058, .004), (.93, .067, .009))]; v, f = skin(R); M.add(Part(v, f if k else f, LACE, 'fore' + s), solid=.004)  # 레이스 소맷단
    M.add(tube([(x + math.sin(a) * .063, 1.02, -.015 + math.cos(a) * .067) for a in np.linspace(0, 2 * pi, 17)], .0036, 5, GOLD, 'fore' + s, up=V(0, 1, 0)), sub=0)
    for j in (0, 2): z = -.015 + (.034 - j * .0225); M.add(lathe([(0, -.012), (.01, -.01), (.0135, .004), (.0142, .008), (.012, .008)], 8, (x - .052 * k, .83, z), mat=GOLD, w='hand' + s), sub=0)  # 골무
    # 긴 장화: 옆 레이스업, 무릎 장식
    x = LX * k; bw = lambda p, s=s: {'shin' + s: ss(.06, .13, p[1]) * (1 - ss(.45, .57, p[1])), 'leg' + s: ss(.45, .57, p[1]), 'foot' + s: 1 - ss(.06, .13, p[1])}
    M.add(tube([(x + math.sin(a) * .071, .622, .001 + math.cos(a) * .078) for a in np.linspace(0, 2 * pi, 19)], .005, 5, GOLD, bw, up=V(0, 1, 0)), sub=0); flower(M, (x + k * .066, .6, .03), (k, 0, .5), bw, RED, GOLD, .022, 2, 5)
    for i in range(8): y = .53 - i * .048; rx = .066 if y > .3 else .058; M.add(tube([(x + k * rx * .86, y, .034), (x + k * (rx + .004), y - .02, .012), (x + k * rx * .95, y, -.012)], .0036, 5, RED, bw, up=V(1, 0, 0)), sub=0)
    M.add(lathe([(0, 0), (.013, .002), (.016, .008), (.013, .014), (0, .016)], 10, (x, .1, .092), 'z', GOLD, 'foot' + s), sub=0)
# 귀걸이와 목의 리본
for k in (1, -1): e = V(k * .092, HB + .066, .0); M.add(lathe([(0, .008), (.006, .002), (0, -.004)], 8, e, mat=GOLD, w='head'), sub=0); M.add(tube([e, e + V(0, -.03, 0)], .002, 4, GOLD, 'head'), sub=0); M.add(lathe([(0, .012), (.007, 0), (.005, -.01), (0, -.014)], 8, e + V(0, -.036, 0), mat=RED, w='head'), sub=1)
for i in range(3): z = -.03 + i * .03; M.add(tube([(-.168, .74, z), (-.17, .8, z), (-.172, .865, z)], .0055, 6, STEEL, 'legR', taper=[.15, 1, 1], up=V(0, 0, 1)), sub=0); M.add(lathe([(0, -.009), (.009, -.004), (.009, .004), (0, .009)], 8, (-.172, .87, z), mat=RED, w='legR'), sub=1)
M.add(lathe([(.0, 0), (.032, 0), (.034, .012), (.022, .026), (0, .03)], 12, (AX, .985, .044), 'z', RED, 'foreL'), sub=1)
for a, b in ((.012, .01), (-.012, .004), (.002, -.013)): M.add(tube([(AX + a, .985 + b, .066), (AX + a * 1.6, .985 + b * 1.6, .098)], .0025, 5, STEEL, 'foreL', up=V(1, 0, 0)), sub=0); M.add(lathe([(0, -.006), (.006, 0), (0, .006)], 6, (AX + a * 1.6, .985 + b * 1.6, .1), mat=BRASS, w='foreL'), sub=0)
head(M); cap(M, .05)
for pts, w in [([(.0, .275, .05), (.03, .25, .103), (.064, .19, .107), (.078, .13, .092)], .03), ([(-.004, .276, .05), (-.012, .25, .108), (-.002, .2, .115), (.02, .152, .11)], .024), ([(-.006, .275, .05), (-.036, .247, .104), (-.04, .196, .112), (-.026, .148, .109)], .026), ([(-.012, .272, .04), (-.066, .235, .088), (-.08, .18, .092), (-.074, .128, .088)], .028), ([(.03, .265, .02), (.09, .21, .058), (.1, .12, .056), (.094, .02, .054), (.088, -.075, .062), (.08, -.15, .06)], .027), ([(-.03, .265, .02), (-.09, .21, .058), (-.1, .12, .056), (-.094, .02, .054), (-.088, -.075, .062), (-.08, -.15, .06)], .027)]: S([(a, HB + b, c) for a, b, c in pts], w)
fine(M, 9, n=22)
S([(.012, HB + .277, .045), (.045, HB + .248, .1), (.072, HB + .195, .104), (.084, HB + .145, .09)], .014, HAIR3); S([(-.03, HB + .268, .025), (-.086, HB + .215, .064), (-.106, HB + .13, .062), (-.1, HB + .03, .06), (-.094, HB - .07, .068), (-.086, HB - .13, .066)], .013, HAIR3); S([(.028, HB + .268, .025), (.086, HB + .215, .064), (.107, HB + .13, .062), (.101, HB + .03, .06), (.093, HB - .06, .068)], .012, HAIR3)
for az in range(80, 281, 25): a = math.radians(az); S([(math.sin(a) * .088, HB + .06, math.cos(a) * .1), (math.sin(a) * .104, HB + .14, math.cos(a) * .126), (math.sin(a) * .088, HB + .22, math.cos(a) * .12), (math.sin(a) * .02, HB + .262, -.105)], .036)  # 쓸어 올린 뒷머리
v, f = skin([ring((.0, HB + .255 + y, -.125 - y * .35), r, r * .92, 14) for y, r in [(-.058, .012), (-.045, .042), (-.018, .06), (.015, .062), (.044, .044), (.058, .01)]], True, True, True); M.add(Part(v, outward(v, f), HAIR, 'head')); M.add(tube([(math.sin(a) * .06, HB + .225, -.112 + math.cos(a) * .056) for a in np.linspace(0, 2 * pi, 17)], .011, 6, RED, 'head', up=V(0, 1, 0)), sub=0)
for k, m in ((1, RED), (-1, BRASS)): M.add(tube([(-k * .1, HB + .2, -.14), (0, HB + .262, -.135), (k * .135, HB + .345, -.128)], .0052, 6, STEEL, 'head', taper=[.2, 1, 1], up=V(0, 0, 1)), sub=0); M.add(lathe([(0, -.014), (.013, -.006), (.013, .006), (0, .014)], 10, (k * .138, HB + .347, -.128), mat=m, w='head'), sub=1)
hw3 = lambda p: {'h1': ss(1.5, 1.62, p[1]), 'h2': 1 - ss(1.5, 1.62, p[1])}
for d, l, m in ((-.03, .5, HAIR), (0, .62, HAIR), (.03, .54, HAIR), (.012, .46, LINE)): S([(d * .5, 1.845, -.165), (d, 1.8, -.215), (d * 1.4, 1.66, -.222), (d * 1.6, 1.845 - l * .75, -.2), (d * 1.1, 1.845 - l, -.205)], .032 if m == HAIR else .014, m, hw3, up=V(0, 0, -1))
flower(M, (.098, HB + .2, .03), (1, .25, .35), 'head', RED, GOLD, .038, 3, 6); flower(M, (.1, HB + .158, .002), (1, 0, .1), 'head', GLOW, GOLD, .024, 2, 5); tassel(M, (.108, HB + .13, .01), 'head', RED, GOLD, .075, .009)
for k in (1, -1): strand(M, [(0, HB + .23, -.17), (k * .045, HB + .262, -.18), (k * .1, HB + .25, -.175), (k * .085, HB + .205, -.172), (0, HB + .222, -.17)], .026, RED, 'head', .28, tp=[.5, .9, 1.1, 1.1, 1.1, 1, .8, .6, .4], up=V(0, 0, -1)); strand(M, [(0, HB + .222, -.17), (k * .03, HB + .15, -.2), (k * .05, HB + .02, -.215), (k * .06, HB - .09, -.21)], .02, RED, 'h1', .22, tp=[.6, .8, .9, 1, 1, 1, .7], up=V(0, 0, -1))
for i in range(0): a = i * 2 * pi / 5; M.add(lathe([(0, 0), (.012, .002), (.013, .008), (0, .012)], 8, (.098 + math.cos(a) * .0, HB + .175 + math.sin(a) * .017, .045 + math.cos(a) * .017), 'x', RED, 'head'), sub=1)
headscale(M, .022); M.write(OUT + ('moran_lo.glb' if LOD else 'moran.glb'), C)
