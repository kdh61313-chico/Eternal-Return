# 3.1에서 더한 공용 파츠: 치마, 앞치마, 부푼 소매, 모자, 주머니, 멜빵. 색과 비율은 부르는 쪽에서 정한다
from wear import *
def skirt(M, rows, mat, edge, bands=(), waves=6, amp=.014, inner=None):
    """rows는 (높이, 반폭, 앞뒤)를 위에서 아래로. bands는 (높이, 색, 굵기)"""
    ys = [r[0] for r in rows][::-1]; A = lambda y, i: np.interp(y, ys, [r[i] for r in rows][::-1])
    for k in (1, -1):
        frill(M, [(y, a, b, -.004 - .02 * i / len(rows), (0, 180)) for i, (y, a, b) in enumerate(rows)], tw(k), mat, k, waves, amp, .008, inner if inner is not None else edge)
        for y, m, r in bands: M.add(tube([at(y, A(y, 1), A(y, 2), -.014, d * k, out=.017 + .006 * math.sin(d / 180 * waves * 2 * pi)) for d in np.linspace(2, 178, 31)], r, 5, m, tw(k), up=Y, flat=.5), sub=0)
def puff(M, mat, edge, lo=1.22, r=.092):
    for s, k in (('L', 1), ('R', -1)):
        aw = lambda p, s=s: {'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: 1 - ss(1.4, 1.5, p[1]) * .5}; h = 1.5 - lo; R = [(1.505, .05, .056), (1.48, r * .84, r * .9), (1.5 - h * .45, r, r * 1.07), (lo + h * .16, r * .96, r * 1.03), (lo, r * .8, r * .86), (lo - .012, r * .72, r * .78)]
        v, f = skin([ring((AX * k * (.95 if y > 1.46 else 1.01), y, -.013), a, b, 18, 2.1) for y, a, b in R], True, True, True); M.add(Part(v, outward(v, f), mat, aw), sub=1); M.add(tube(hoop(AX * k * 1.01, lo + .004, -.013, r * .79, r * .85), .009, 6, edge, 'arm' + s, up=Y), sub=0)
AW = lambda p: torso(p) if p[1] > 1.0 else {'hips': ss(.66, 1.0, p[1]), 'cfL': (1 - ss(.66, 1.0, p[1])) * .5, 'cfR': (1 - ss(.66, 1.0, p[1])) * .5}
def apron(M, rows, mat, edge, inner=None, n=11, stripe=None):
    """rows는 (높이, 반폭, 앞으로 나온 정도). 겉의 점을 돌려주는 함수를 준다"""
    Y0 = [r[0] for r in rows][::-1]; G = lambda y, u: V(u * np.interp(y, Y0, [r[1] for r in rows][::-1]), y, np.interp(y, Y0, [r[2] for r in rows][::-1]) - 1.5 * (u * np.interp(y, Y0, [r[1] for r in rows][::-1])) ** 2)
    ys = [r[0] for r in rows]; v = np.array([G(y, u) for y in ys for u in np.linspace(-1, 1, n)]); q = len(ys) - 1; ms = [stripe if stripe is not None and j % 3 == 1 else mat for i in range(q) for j in range(n - 1)]
    M.add(Part(v, [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1) for i in range(q) for j in range(n - 1)], ms, AW), solid=.013, inner=inner if inner is not None else edge)
    for k in (1, -1): M.add(tube([G(y, k * .95) + V(0, 0, .009) for y in np.linspace(ys[0], ys[-1], 15)], .006, 5, edge, AW), sub=0)
    for y in (ys[0] - .006, ys[-1] + .008): M.add(tube([G(y, u) + V(0, 0, .009) for u in np.linspace(-.95, .95, 13)], .006, 5, edge, AW), sub=0)
    return G
def pouch(M, c, mat, flap, knob, s=(.075, .085, .05), w='hips', yaw=0.0):
    c = V(*c); q = rot('y', yaw); M.add(boxp(c, s, mat, w, q), sub=0, bevel=.012, sharp=45); M.add(boxp(c + V(0, s[1] * .3, 0) + q @ V(0, 0, s[2] * .12), (s[0] * 1.08, s[1] * .46, s[2] * 1.06), flap, w, q), sub=0, bevel=.009, sharp=45); stud(M, c + V(0, s[1] * .16, 0) + q @ V(0, 0, s[2] * .64), q @ V(0, 0, 1), w, knob, .009)
def braces(M, mat, knob, x=.09, front=1.12, back=1.12, r=.014):
    for k in (1, -1): M.add(tube(cr([V(x * .85 * k, front, .148), V(x * k, 1.3, .168), V(x * 1.1 * k, 1.45, .135), V(x * 1.15 * k, 1.515, .02), V(x * k, 1.42, -.14), V(x * .5 * k, 1.26, -.165), V(-x * .5 * k, back, -.14)], 5), r, 6, mat, torso, flat=.35), sub=1); stud(M, (x * .87 * k, front + .03, .163), (0, 0, 1), torso, knob, .012)
def hat(M, prof, mat, inner, ribbon=None, c=(0, 0, 0), tilt=0.0, bone='head', oval=1.12, wave=0.0, sharp=0):
    """prof는 챙 끝에서 꼭대기까지 (반지름, 턱에서 잰 높이). 점을 옮기는 함수를 준다"""
    R = rot('x', tilt); c = V(*c); o = V(0, HB + prof[0][1], 0); T = lambda p: R @ (V(*p) - o) + o + c; n = 34; vs = [T(V(math.sin(a) * r, HB + y + wave * math.cos(a * 2) * (r / prof[0][0]) ** 3, math.cos(a) * r * oval - .008)) for r, y in prof for a in np.linspace(0, 2 * pi, n + 1)[:-1]]
    vs += [T(V(0, HB + prof[-1][1] + .004, -.008))]; L = len(prof); f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(L - 1) for j in range(n)] + [((L - 1) * n + j, (L - 1) * n + (j + 1) % n, L * n) for j in range(n)]; vs = np.array(vs); f = outward(vs - np.array([0, HB + .1, 0]), f); M.add(Part(vs, f, mat, bone), solid=.009, inner=inner, sharp=sharp)
    if ribbon: r, y, m, h = ribbon; M.add(loop([T(V(math.sin(a) * r, HB + y, math.cos(a) * r * oval - .008)) for a in np.linspace(0, 2 * pi, 33)[:-1]], .007, h, m, bone), sub=1)
    return T
def bow(M, c, w, mat, s=.05, knob=None, n=(0, 0, 1), tail=1.2):
    """납작하게 묶은 리본"""
    c, n = V(*c), V(*n); n = n / np.linalg.norm(n); u = np.cross(Y, n); u /= np.linalg.norm(u)
    for k in (1, -1):
        M.add(tube(cr([c, c + u * k * s * .8 + Y * s * .42 + n * s * .2, c + u * k * s * 1.25 + n * s * .1, c + u * k * s * .8 - Y * s * .3 + n * s * .12, c], 4), s * .2, 6, mat, w, up=n, flat=.4), sub=1)
        if tail: M.add(tube(cr([c, c + u * k * s * .4 - Y * s * tail * .6, c + u * k * s * .62 - Y * s * tail * 1.3], 4), s * .24, 5, mat, w, up=n, flat=.25, taper=list(np.linspace(.5, 1.15, 9))), sub=1)
    M.add(lathe([(0, -s * .22), (s * .2, -s * .12), (s * .2, s * .12), (0, s * .22)], 10, c + n * s * .06, mat=mat if knob is None else knob, w=w), sub=1)
def wheat(M, a, d, w, mat, l=.11, r=.011):
    """이삭 한 줄기"""
    a, d = V(*a), V(*d); d = d / np.linalg.norm(d); s = np.cross(d, V(.2, .1, 1)); s /= np.linalg.norm(s); M.add(tube([a, a + d * l], .0028, 4, mat, w), sub=0)
    for i in range(5):
        for k in (1, -1): p = a + d * l * (.42 + i * .13); M.add(tube([p, p + d * r * 1.3 + s * k * r * .8, p + d * r * 2.6 + s * k * r * .5], r * .5, 4, mat, w, taper=[.5, 1, .15]), sub=0)
def plait(M, pts, w, r, mats=(HAIR, HAIR3, HAIR, HAIR2), up=(0, 0, 1), end=.8):
    """세 가닥을 엮은 땋은 머리. 둥근 마디가 양쪽에서 번갈아 겹친다"""
    p = [V(*q) for q in pts]; d = [0.0]; [d.append(d[-1] + float(np.linalg.norm(p[i + 1] - p[i]))) for i in range(len(p) - 1)]; at_ = lambda s: V(*[np.interp(s, d, [q[j] for q in p]) for j in range(3)]); n = max(3, int(d[-1] / (r * .82))); up = V(*up)
    M.add(tube(p, r * .62, 7, mats[-1], w), sub=0)
    for i in range(n):
        s = d[-1] * (i + .2) / n; c = at_(s); t = at_(min(d[-1], s + .01)) - at_(max(0, s - .01)); t /= np.linalg.norm(t) + 1e-9; x = np.cross(t, up); x /= np.linalg.norm(x) + 1e-9; z = np.cross(x, t); k = 1 if i % 2 else -1; q = r * (1 - (1 - end) * i / n)
        M.add(tube([c + x * k * q * .95 - t * q * .75, c + x * k * q * .72 + z * q * .22 + t * q * .15, c + x * k * q * .1 + z * q * .3 + t * q * 1.05, c - x * k * q * .3 + t * q * 1.7], q * .72, 7, mats[i % len(mats)], w, up=z, taper=[.35, 1.05, .95, .2]), sub=1)
# ── 3.2에서 더한 장식 도구
def cape(M, rows, mat, edge, inner, w=yw, n=31, r=.0055):
    """어깨에 얹는 짧은 망토. rows는 (높이, 반폭, 앞뒤, 앞뒤 자리, 앞이 열린 각도)"""
    v, f = skin([ring((0, y, z), a, b, n, 2.2, *g(o), False) for y, a, b, z, o in rows], False); M.add(Part(v, [q[::-1] for q in f], mat, w), solid=.01, inner=inner); piping(M, rows, w, edge, r, out=.009)
def wave(M, y, a, b, z, d0, d1, mat, w, amp=.008, n=9, r=.0034, out=.014):
    """천 위에 수놓은 물결 한 줄"""
    M.add(tube([at(y + amp * math.sin(t * n * 2 * pi), a, b, z, d0 + (d1 - d0) * t, out=out) for t in np.linspace(0, 1, n * 6 + 1)], r, 4, mat, w, up=Y), sub=0)
def dots(M, y, a, b, z, D, mat, w, r=.008, out=.013):
    for d in D: q = math.radians(d); stud(M, at(y, a, b, z, d, out=out), (math.sin(q), 0, math.cos(q)), w, mat, r, .004)
def sleeve(M, y, mat, r=.078, th=.006, amp=0.0, n=7):
    """위팔을 두르는 띠. amp를 주면 물결친다"""
    for s, k in (('L', 1), ('R', -1)): M.add(tube([(AX * k * 1.01 + math.sin(t) * r, y + amp * math.sin(t * n), -.013 + math.cos(t) * r * 1.07) for t in np.linspace(0, 2 * pi, 43 if amp else 21)], th, 5, mat, 'arm' + s, up=Y, flat=.7), sub=0)
def epaulet(M, mat, edge, drop=.035, n=7):
    """어깨 장식과 늘어진 술"""
    for k in (1, -1):
        M.add(lathe([(0, .012), (.05, .009), (.062, 0), (.055, -.006), (0, -.004)], 18, (.2 * k, 1.482, -.012), mat=mat, w=yw), sub=1); M.add(tube(hoop(.2 * k, 1.482, -.012, .061, .061), .007, 6, edge, yw, up=Y), sub=0)
        if drop:
            for i in range(n): a = pi * i / (n - 1); p = V((.2 + math.sin(a) * .06) * k, 1.478, -.012 + math.cos(a) * .06); M.add(tube([p, p + V(.008 * k, -drop, 0)], .0085, 5, edge, yw, taper=[.8, 1.15]), sub=0)
def knees(M, mat, edge, y=.545, r=.05):
    """무릎받이"""
    for s, k in (('L', 1), ('R', -1)): w = lambda p, s=s: {'leg' + s: .5, 'shin' + s: .5}; c = V(LX * k, y, .066); q = lathe([(0, .022), (r * .6, .017), (r, 0), (0, -.004)], 16, axis='y', mat=mat, w=w); q.v = q.v @ rot('x', pi / 2).T * V(1, 1.2, 1) + c; M.add(q, sub=1); M.add(tube([c + V(math.sin(a) * r, math.cos(a) * r * 1.2, .002) for a in np.linspace(0, 2 * pi, 19)], .005, 5, edge, w, up=V(0, 0, 1)), sub=0); M.add(tube(hoop(LX * k, y, 0, .072, .078), .008, 5, edge, w, up=Y, flat=.7), sub=0)
def stripe(M, mat, r=.0045, y0=.98, y1=.52, side=1):
    """바지 옆선"""
    for s, k in (('L', 1), ('R', -1)): M.add(tube([V(LX * k + k * (.0765 - (y0 - y) * .03), y, 0) for y in np.linspace(y0 - .06, y1, 8)], r, 4, mat, 'leg' + s, flat=.5), sub=0)
