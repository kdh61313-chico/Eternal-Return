# 1.3의 여섯 명이 함께 쓰는 옷과 머리 도구. 모양과 색은 부르는 쪽에서 정한다
from body import *
Y = V(0, 1, 0)
hoop = lambda x, y, z, a, b, n=19: [(x + math.sin(q) * a, y, z + math.cos(q) * b) for q in np.linspace(0, 2 * pi, n)]
def colors(**k):
    N = dict(skin=SKIN, hair=HAIR, hair2=HAIR2, hair3=HAIR3, coat=COAT, coat2=COAT2, line=LINE, leath=LEATH, shirt=SHIRT, pant=PANT, boot=BOOT, brass=BRASS, glove=GLOVE, steel=STEEL, belt=BELT, sole=SOLE, red=RED, glow=GLOW, gold=GOLD, lace=LACE)
    return {N[n]: v for n, v in k.items()}
def arms(M, mat, edge, bottom=1.2, wide=.0, trim=None):
    """소매. bottom이 낮을수록 길고, wide만큼 끝이 벌어진다"""
    for s, k in (('L', 1), ('R', -1)):
        x = AX * k; aw = lambda p, s=s: {'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: ss(1.09, 1.23, p[1]) * (1 - ss(1.4, 1.5, p[1]) * .5), 'fore' + s: 1 - ss(1.09, 1.23, p[1])}
        R = [(1.495, .03, .042, -.05), (1.475, .058, .066, -.03), (1.435, .073, .078, -.008), (1.35, .071, .076, 0)] + [(y, .067 + wide * t, .072 + wide * t * 1.3, 0) for y, t in ((1.35 + (bottom - 1.35) * u, u ** 2) for u in (.35, .7, 1))]
        v, f = skin([ring((x + d * k, y, -.015 - (wide * .5 if y < 1.1 else 0)), a, b, 16, 2.1) for y, a, b, d in R], True, True, False); M.add(Part(v, outward(v, f), mat, aw), solid=.009, inner=edge)
        M.add(tube(hoop(x, bottom + .004, -.015 - (wide * .5 if bottom < 1.1 else 0), .068 + wide, .073 + wide * 1.3), .008, 6, trim if trim is not None else edge, aw, up=Y), sub=0)
def cuffs(M, mat, edge, gold, hi=1.08, lo=.965):
    for s, k in (('L', 1), ('R', -1)):
        x = AX * k; v, f = skin([ring((x, y, -.015), a, a * 1.06, 18) for y, a in [(hi + .01, .058), (hi, .069), ((hi + lo) / 2, .069), (lo, .062), (lo + .005, .052)]], True, True, True); M.add(Part(v, outward(v, f), mat, 'fore' + s), sub=1)
        for y, r in ((hi - .006, .0705), (lo + .008, .0635)): M.add(tube(hoop(x, y, -.015, r, r * 1.06), .005, 6, edge, 'fore' + s, up=Y), sub=0)
        for i in range(3): stud(M, (x + .069 * k, hi - .03 - i * .026, -.015), (k, 0, 0), 'fore' + s, gold, .008)
def boots(M, mat, edge, gold, top=.46, straps=3):
    for s, k in (('L', 1), ('R', -1)):
        x = LX * k; bw = lambda p, s=s: {'shin' + s: ss(.06, .13, p[1]) * (1 - ss(.45, .57, p[1])), 'leg' + s: ss(.45, .57, p[1]), 'foot' + s: 1 - ss(.06, .13, p[1])}
        v, f = skin([ring((x, y, z), a, b, 18, 2.2) for y, a, b, z in [(top - .005, .066, .072, 0), (top + .012, .079, .086, 0), (top - .05, .077, .084, -.001), (top - .062, .066, .073, -.001)]], True, True, True); M.add(Part(v, outward(v, f), mat, bw), sub=1); M.add(tube(hoop(x, top - .055, -.001, .077, .084), .005, 5, edge, bw, up=Y), sub=0)
        for i in range(straps): y = top - .115 - i * .075; r = .0675 - i * .003; M.add(tube(hoop(x, y, -.004, r, r * 1.12, 17), .009, 6, edge, bw, up=Y, flat=.5), sub=0); buckle(M, (x + (r + .003) * k, y, .004), bw, gold, (.026, .026, .008), rot('y', pi / 2 * k))
def collar(M, mat, edge, h=.075, open_=34):
    v, f = skin([ring((0, 1.49 + h * u, -.014 - .012 * u), .094 + .012 * u, .08 + .016 * u, 19, 2.1, *g(open_ + 14 * u), False) for u in (0, .5, .85, 1)], False); M.add(Part(v, [q[::-1] for q in f], [edge if i // 18 == 2 else mat for i in range(len(f))], lambda p: {'chest': .65, 'neck': .35}), solid=.012, inner=edge)
def scarf(M, mat, r=.028, y=1.525): M.add(loop([(math.sin(a) * .073, y - .012 * math.cos(a), math.cos(a) * .073 - .006) for a in np.linspace(0, 2 * pi, 19)[:-1]], r, r * .75, mat, 'neck'), sub=1)
def loop(P, rad, ver, mat, w, n=8):
    """이음매 없는 고리. rad는 바깥으로 두꺼운 정도, ver는 세로 폭"""
    P = [V(*p) for p in P]; L = len(P); c = np.mean(P, 0); rs = []
    for i, p in enumerate(P):
        t = P[(i + 1) % L] - P[i - 1]; t /= np.linalg.norm(t); o = np.cross(Y, t); o /= np.linalg.norm(o); o = o if np.dot(o, p - c) > 0 else -o; u = np.cross(t, o); u = u if u[1] > 0 else -u; rs.append([p + o * math.cos(q) * rad + u * math.sin(q) * ver for q in (2 * pi * j / n for j in range(n))])
    v, f = skin(rs + [rs[0]]); f = [tuple(k % (L * n) for k in q) for q in f]; return Part(np.array(v[:L * n]), outward(np.array(v[:L * n]) - c, f), mat, w)
def hug(M, y, tilt=0.0, h=.014, out=0.0, cz=-.004):
    """이미 만든 머리카락을 팽팽하게 감싸는 선. 각도(0은 정면)를 주면 그 자리의 점을 돌려준다"""
    P = [r[1][0] for r in M.rows.values() if r[1][3] in (HAIR, HAIR2, HAIR3)]; Q = []
    for p in P:
        d = math.hypot(p[0], p[2] - cz)
        if abs(p[1] - HB - y - tilt * (p[2] - cz)) < h and d > .05: Q.append((p[0], p[2] - cz))
    Q = sorted(set((round(a, 4), round(b, 4)) for a, b in Q)); cr2 = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); hull = []
    for S in (Q, Q[::-1]):
        s = []
        for p in S:
            while len(s) > 1 and cr2(s[-2], s[-1], p) <= 0: s.pop()
            s.append(p)
        hull += s[:-1]
    A = np.unwrap([math.atan2(a, b) for a, b in hull[::-1]])
    def at_(a, o=0.0):
        s, c = math.sin(a), math.cos(a); best = 0
        for i in range(len(hull)):
            (x0, z0), (x1, z1) = hull[i], hull[(i + 1) % len(hull)]; ex, ez = x1 - x0, z1 - z0; D = ex * c - ez * s
            if abs(D) < 1e-9: continue
            t = (x0 * ez - z0 * ex) / (s * ez - c * ex); best = max(best, t) if t > 0 and -1e-6 <= ((s * t - x0) * ex + (c * t - z0) * ez) / (ex * ex + ez * ez) <= 1 + 1e-6 else best
        r = best + out + o; return V(s * r, HB + y + tilt * c * r, c * r + cz)
    return at_
def band(M, y, mat, ver=.012, rad=.005, tilt=0.0, out=0.0, n=40, B=None, bone='head'):
    """머리에 꼭 맞는 띠"""
    B = B or hug(M, y, tilt, max(.012, ver)); M.add(loop([B(a, out + rad * .5) for a in np.linspace(0, 2 * pi, n + 1)[:-1]], rad, ver, mat, bone), sub=1); return B
def skull(y, a, out=0.0):
    """머리통 겉의 점. y는 턱에서 잰 높이"""
    k = [q[0] for q in HR]; hw, zf, zb = (np.interp(y, k, [q[i] for q in HR]) for i in (1, 2, 3)); s, c = math.sin(a), math.cos(a); d = (abs(s) ** 2.2 + abs(c) ** 2.2) ** (-1 / 2.2); return V(s * d * (hw + out), HB + y, c * d * ((zf if c > 0 else zb) + out) + .004)
def fluff(M, P, r, w, mats, seed=5, n=2, closed=False):
    """뭉툭한 털 뭉치를 겹친 털깃"""
    P = [V(*p) for p in P]; rd = random.Random(seed); mid = np.mean(P, 0); M.add(loop(P, r, r * .9, mats[0], w) if closed else tube(P, r, 8, mats[0], w, up=Y), sub=1); L = len(P)
    for i in range(0, L if closed else L - 1, 2 if LOD else 1):
        for j in range(n):
            q = P[(i + 1) % L]; p = P[i] + (q - P[i]) * rd.random(); o = p - mid; o[1] = 0; o /= np.linalg.norm(o) + 1e-9; e = [.8, -.35, .2][j % 3] + rd.uniform(-.25, .25); d = o * math.cos(e) + Y * math.sin(e); t = q - P[i]; t /= np.linalg.norm(t) + 1e-9; d2 = d * .75 + t * rd.uniform(-.5, .5) - Y * .25
            strand(M, [p - t * r * .7 + d * r * .3, p + d * r * .62, p + t * r * .75 + d * r * .8 + d2 * r * .45], r * .74, mats[(i + j) % len(mats)], w, flat=.7, tp=[.55, 1, 1.12, .8, .12], up=d)
def ears(M, mat, r=.01):
    """귓불에 붙는 귀걸이"""
    for k in (1, -1): stud(M, (.092 * k, HB + .078, -.004), (k, 0, .25), 'head', mat, r)
BANG = {
  'part': [([(-.03, .276, .05), (-.062, .25, .1), (-.088, .19, .1), (-.096, .12, .084)], .033), ([(-.02, .279, .05), (-.032, .256, .113), (-.05, .2, .119), (-.058, .148, .11)], .028), ([(-.012, .279, .05), (0, .258, .115), (-.012, .205, .122), (-.022, .152, .118)], .026), ([(0, .279, .05), (.03, .254, .112), (.03, .2, .12), (.012, .154, .117)], .028), ([(0, .277, .04), (.064, .245, .1), (.076, .185, .108), (.05, .13, .113)], .031)],
  'blunt': [([(x * .4, .28, .045), (x * .9, .25, .104 - abs(x) * .22), (x * 1.06, .19, .118 - abs(x) * .32), (x, .134, .119 - abs(x) * .38)], .0245) for x in (-.084, -.056, -.028, 0, .028, .056, .084)],
  'swept': [([(.035, .276, .045), (.01, .262, .108), (-.03, .215, .122), (-.066, .165, .108)], .03), ([(.04, .276, .045), (.03, .26, .11), (.0, .206, .124), (-.03, .148, .12)], .028), ([(.04, .274, .04), (.062, .245, .1), (.078, .19, .104), (.08, .135, .096)], .03), ([(.02, .278, .03), (-.035, .258, .095), (-.078, .205, .098), (-.098, .13, .078)], .031)],
  'spike': [([(.02, .274, .05), (.056, .25, .104), (.086, .2, .102), (.108, .15, .088)], .03), ([(0, .277, .05), (.018, .262, .116), (.034, .208, .124), (.05, .155, .118)], .026), ([(-.01, .277, .05), (-.02, .26, .116), (-.03, .2, .124), (-.012, .146, .121)], .026), ([(-.02, .274, .04), (-.062, .246, .1), (-.09, .195, .102), (-.092, .145, .094)], .029)]}
def hair(M, bang='part', back=.05, flick=0.0, seed=7, side=.03, tone=3, step=15, cap_=.03, w=.035):
    """앞머리와 뒷머리. back은 뒷머리 끝 높이, flick은 바깥으로 뻗치는 정도, side는 옆머리 길이"""
    head(M); cap(M, max(cap_, .012)); S = lambda pts, w, m=HAIR, b='head', **k: strand(M, [V(*p) for p in pts], w, m, b, **k)
    for i, (pts, wd) in enumerate(BANG[bang]):
        P = [(a, HB + b, c) for a, b, c in pts]; S(P, wd)
        if i % 2 == 0: S([(a * .97 + .004, b + .002, c + .005) for a, b, c in P], .011, HAIR3)
    for k in (1, -1):
        S([(.02 * k, HB + .27, .03), (.092 * k, HB + .224, .064), (.109 * k, HB + .13, .07), (.1 * k, HB + (.13 + side) / 2, .078), (.092 * k, HB + side, .08)], .03); S([(.03 * k, HB + .266, .01), (.1 * k, HB + .2, .045), (.112 * k, HB + .1, .05), (.104 * k, HB + side + .015, .055)], .029, HAIR2)
    for i, az in enumerate(range(80, 281, step)):
        a = math.radians(az); j = .1 * (1 if i % 2 else -1); e = back - (i % 3) * .012; mid = (back + .2) / 2 + .02
        P = [V(math.sin(a) * .04, HB + .278, math.cos(a) * .05), V(math.sin(a) * .1, HB + .205, math.cos(a) * .127), V(math.sin(a + j) * .109, HB + mid, math.cos(a + j) * .134), V(math.sin(a + j) * (.1 + flick), HB + e, math.cos(a + j) * (.125 + flick))]; S(P, w, HAIR if i % 3 else HAIR2)
        if i % tone == 1: S([q * V(1.04, 1, 1.04) for q in P], .012, HAIR3)
    fine(M, seed, n=18); return S
def tress(M, root, pts, w=.034, n=5, spread=.03, seed=1, bone=None):
    """묶은 머리 한 다발. 두 뼈를 따라 흔들린다"""
    rd = random.Random(seed); r = V(*root); y0, y1 = r[1], pts[-1][1]; hw = bone or (lambda p: (lambda u: {'h1': 1 - u, 'h2': u})(ss(y0 - .1, y0 - .24, 0) if False else min(1, max(0, (y0 - .06 - p[1]) / max(.05, (y0 - y1) * .55)))))
    for i in range(n):
        a = i * 2 * pi / n; o = V(math.cos(a) * spread, 0, math.sin(a) * spread); l = rd.uniform(.86, 1.02); P = [r] + [r + (V(*p) - r) * V(1, l, 1) + o * min(1, .5 + j * .3) for j, p in enumerate(pts)]; P[-1] = P[-1] - o * .7; strand(M, P, w, [HAIR, HAIR3, HAIR, HAIR2, HAIR][i % 5], hw)
def gear(M, c, r, n, mat, w, R=None, th=.012, hole=.35):
    c = V(*c); R = np.eye(3) if R is None else R; o = lathe([(r * hole, -th / 2), (r * .86, -th / 2), (r * .86, th / 2), (r * hole, th / 2), (r * hole, -th / 2)], 20, axis='z', mat=mat, w=w); o.v = o.v @ R.T + c; M.add(o, sub=0, sharp=40)
    for i in range(n): a = i * 2 * pi / n; q = R @ rot('z', a); M.add(boxp(c + q @ V(0, r * .93, 0), (r * .26, r * .24, th), mat, w, q), sub=0)
def save(M, n, C): headscale(M, .012); M.write(OUT + (n + ('_lo.glb' if LOD else '.glb')), C, KIND)
