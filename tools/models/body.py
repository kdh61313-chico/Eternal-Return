# 리브, 모란, 이그나가 함께 쓰는 몸과 옷 도구
import sys, os, random; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from trim import *
OUT = sys.argv[1] + '/public/models/'; pi = math.pi
SKIN, HAIR, HAIR2, COAT, LINE, LEATH, SHIRT, PANT, BOOT, BRASS, GLOVE, STEEL, BELT, SOLE, COAT2, RED, GLOW, HAIR3, GOLD, LACE = range(20)
KIND = {HAIR: 1, HAIR2: 1, HAIR3: 1, SKIN: 4, LEATH: 2, BOOT: 2, GLOVE: 2, BELT: 2, BRASS: 3, STEEL: 3, GOLD: 3}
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

def tw(k):
    s = 'L' if k > 0 else 'R'
    def w(p): fr = ss(-.09, .07, p[2]); lo = 1 - ss(.62, .84, p[1]); h = ss(.9, 1.0, p[1]); return {'hips': h, 'cf' + s: (1 - h) * fr * (1 - lo), 'cg' + s: (1 - h) * fr * lo, 'cb' + s: (1 - h) * (1 - fr) * (1 - lo), 'cd' + s: (1 - h) * (1 - fr) * lo}
    return w
