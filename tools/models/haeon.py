# 도해온(종지기). 실행: python haeon.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *; from trim import *
OUT = sys.argv[1] + '/public/models/'
B = [('root', None, (0, 0, 0)), ('hips', 'root', (0, .98, 0)), ('spine', 'hips', (0, 1.1, 0)), ('chest', 'spine', (0, 1.27, 0)), ('neck', 'chest', (0, 1.53, -.012)), ('head', 'neck', (0, 1.6, 0)), ('bell', 'chest', (0, 1.44, -.19))]
for s, k in (('L', 1), ('R', -1)):
    B += [('sh' + s, 'chest', (.05 * k, 1.485, -.01)), ('arm' + s, 'sh' + s, (.225 * k, 1.47, -.015)), ('fore' + s, 'arm' + s, (.225 * k, 1.18, -.015)), ('hand' + s, 'fore' + s, (.225 * k, .915, -.015)), ('leg' + s, 'hips', (.1 * k, .95, 0)), ('shin' + s, 'leg' + s, (.1 * k, .51, .008)), ('foot' + s, 'shin' + s, (.1 * k, .09, -.005)),
          ('cf' + s, 'hips', (.15 * k, 1.0, .1)), ('cg' + s, 'cf' + s, (.17 * k, .74, .15)), ('cb' + s, 'hips', (.09 * k, 1.0, -.13)), ('cd' + s, 'cb' + s, (.11 * k, .74, -.19))]
M = Model(B)
SKIN, HAIR, HAIR2, COAT, LINE, LEATH, SHIRT, PANT, BOOT, BRASS, GLOVE, STEEL, BELT, SOLE, COAT2, RED, HAIR3, GOLD, ROPE = range(19)
KIND = {HAIR: 1, HAIR2: 1, HAIR3: 1, SKIN: 4, LEATH: 2, BOOT: 2, GLOVE: 2, BELT: 2, BRASS: 3, STEEL: 3, GOLD: 3}
C = {SKIN: (0xf0c09a, .3), HAIR: (0xd2d0cf, .4), HAIR2: (0x3a3634, .4), COAT: (0x2b3440, 0), LINE: (0x6e5038, 0), LEATH: (0x57402f, .4), SHIRT: (0xb9b4ac, 0), PANT: (0x2a2f38, 0), BOOT: (0x33292a, .6), BRASS: (0xa67c42, .9), GLOVE: (0x40342f, .5), STEEL: (0x8d9aa6, 1), BELT: (0x43302a, .5), SOLE: (0x15171b, 0), COAT2: (0x1e252f, 0), RED: (0x7e2a2c, 0), HAIR3: (0xf0eeec, .6), GOLD: (0xb08a50, .9), ROPE: (0xa88a5c, 0)}
torso = lambda p: (lambda y: {'hips': 1 - ss(1.0, 1.12, y), 'spine': ss(1.0, 1.12, y) * (1 - ss(1.18, 1.32, y)), 'chest': ss(1.18, 1.32, y) * (1 - ss(1.51, 1.57, y)), 'neck': ss(1.51, 1.57, y)})(p[1])
# ── 몸통과 셔츠
R = [(.88, .13, .10), (.95, .155, .115), (1.02, .15, .108), (1.09, .138, .1), (1.2, .162, .115), (1.33, .192, .132), (1.43, .19, .122), (1.49, .125, .09), (1.525, .07, .064)]
v, f = skin([ring((0, y, -.005), a, b, 16, 2.3) for y, a, b in R], True, True, False); f = outward(v, f); M.add(Part(v, f, [PANT if np.mean([v[i][1] for i in q]) < 1.0 else SHIRT for q in f], torso))
v, f = skin([ring((0, y, z), a, b, 12) for y, a, b, z in [(1.49, .068, .064, -.012), (1.56, .056, .056, -.012), (1.63, .058, .06, -.01)]]); M.add(Part(v, outward(v, f), SKIN, lambda p: {'neck': 1 - ss(1.57, 1.63, p[1]), 'head': ss(1.57, 1.63, p[1])}))
# 멜빵 두 줄과 넥타이처럼 늘어뜨린 종줄
for k in (1, -1): M.add(tube([(k * .085, 1.03, .108), (k * .09, 1.2, .121), (k * .098, 1.34, .137), (k * .092, 1.44, .124), (k * .08, 1.5, .08)], .017, 6, LEATH, torso, flat=.35), sub=1)
M.add(tube([(0, 1.5, .088), (.006, 1.42, .134), (.004, 1.32, .142), (0, 1.22, .13)], .02, 6, RED, torso, taper=[.7, .8, 1.15, 1.3], flat=.4), sub=1)
# ── 다리와 장화
for s, k in (('L', 1), ('R', -1)):
    x = .1 * k; lw = lambda p, s=s: {'hips': ss(.86, 1.0, p[1]) * .7, 'leg' + s: ss(.45, .57, p[1]) * (1 - ss(.86, 1.0, p[1]) * .7), 'shin' + s: 1 - ss(.45, .57, p[1])}
    v, f = skin([ring((x + dx * k, y, z), a, b, 12, 2.2) for y, a, b, z, dx in [(.96, .082, .1, -.005, -.01), (.86, .088, .1, -.003, 0), (.7, .078, .086, .004, .003), (.56, .064, .07, .008, .002), (.5, .062, .069, .012, 0), (.42, .064, .07, .002, 0), (.33, .062, .066, -.006, 0)]], True, True, True); M.add(Part(v, outward(v, f), PANT, lw))
    bw = lambda p, s=s: {'shin' + s: ss(.06, .13, p[1]), 'foot' + s: 1 - ss(.06, .13, p[1])}
    v, f = skin([ring((x, y, z), a, b, 12, 2.3, zf=zf) for y, a, b, z, zf in [(.4, .083, .086, -.004, .084), (.375, .085, .088, -.004, .086), (.36, .072, .077, -.004, .073), (.24, .064, .07, -.008, .062), (.15, .06, .068, -.008, .064), (.1, .06, .073, -.008, .108), (.062, .06, .076, -.006, .172), (.03, .062, .078, -.004, .182)]], True, True, True); M.add(Part(v, outward(v, f), [LEATH if np.mean([v[i][1] for i in q]) > .36 else BOOT for q in outward(v, f)], bw))
    v, f = skin([ring((x, y, .002), .067, .085, 14, 2.4, zf=.192) for y in (.034, .0)], True, True, True); M.add(Part(v, outward(v, f), SOLE, 'foot' + s), sub=0, bevel=.006, sharp=40)
    v, f = skin([ring((x, y, .1), a, .02, 12, 2.2, zf=b) for y, a, b in [(.034, .063, .092), (.055, .061, .084), (.078, .046, .055), (.09, .02, .02)]], True, False, True); M.add(Part(v, outward(v, f), BRASS, 'foot' + s))
    for y in (.17, .28): M.add(tube([(x + math.sin(a) * .069, y, -.006 + math.cos(a) * .072) for a in np.linspace(0, 2 * math.pi, 13)], .012, 5, BELT, bw), sub=0); M.add(boxp((x + .02 * k, y, .067), (.03, .032, .014), BRASS, 'shin' + s), sub=0, bevel=.004, sharp=30)
    # 무릎 보호대
    v, f = skin([ring((x, y, .02), a, .02, 10, 2.4, zf=b) for y, a, b in [(.6, .03, .058), (.575, .056, .074), (.51, .062, .079), (.455, .05, .066), (.43, .026, .05)]], True, True, True); M.add(Part(v, outward(v, f), LEATH, lambda p, s=s: {'shin' + s: .5, 'leg' + s: .5}))
# ── 코트. 앞이 열려 있고 허리 아래는 좌우 두 자락
def shell(rows, a0, a1, n): return skin([ring((0, y, z), a, b, n, 2.3, a0 if not isinstance(g, tuple) else g[0], a1 if not isinstance(g, tuple) else g[1], False) for y, a, b, z, g in rows], False)
g = lambda d: (math.radians(d), math.radians(360 - d))
v, f = shell([(1.5, .13, .1, -.012, g(38)), (1.45, .2, .135, -.01, g(34)), (1.36, .222, .158, -.008, g(33)), (1.25, .205, .152, -.006, g(31)), (1.12, .178, .134, -.005, g(27)), (1.04, .182, .138, -.005, g(27)), (.98, .196, .15, -.006, g(28))], 0, 0, 23)
M.add(Part(v, [q[::-1] for q in f], [LINE if i % 22 in (0, 21) else COAT for i in range(len(f))], torso), solid=.016, inner=LINE)
def tail(k):
    s = 'L' if k > 0 else 'R'
    def w(p):
        fr = ss(-.09, .07, p[2]); lo = 1 - ss(.62, .84, p[1]); h = ss(.9, 1.0, p[1]); return {'hips': h, 'cf' + s: (1 - h) * fr * (1 - lo), 'cg' + s: (1 - h) * fr * lo, 'cb' + s: (1 - h) * (1 - fr) * (1 - lo), 'cd' + s: (1 - h) * (1 - fr) * lo}
    rows = [(.995, .19, .146, -.006, (28, 178)), (.9, .212, .17, -.008, (30, 177)), (.76, .24, .2, -.012, (33, 174)), (.62, .268, .232, -.018, (36, 171)), (.5, .29, .262, -.024, (40, 168)), (.47, .294, .268, -.026, (42, 167))]
    v, f = skin([ring((0, y, z), a * k, b, 13, 2.2, math.radians(q[0]), math.radians(q[1]), False) for y, a, b, z, q in rows], False); f = f if k < 0 else [q[::-1] for q in f]
    n = 12; m = [LINE if i % n in (0,) or i // n == 4 else COAT for i in range(len(f))]; M.add(Part(v, f, m, w), solid=.014, inner=LINE)
tail(1); tail(-1)
# 높은 깃
v, f = skin([ring((0, y, z), a, b, 17, 2.1, *g(d), False) for y, a, b, z, d in [(1.475, .112, .088, -.014, 40), (1.53, .108, .096, -.02, 44), (1.59, .122, .108, -.026, 52), (1.615, .132, .116, -.028, 58)]], False); M.add(Part(v, [q[::-1] for q in f], COAT2, lambda p: {'chest': 1 - ss(1.55, 1.64, p[1]) * .4, 'neck': ss(1.55, 1.64, p[1]) * .4}), solid=.014, inner=LINE)
# ── 가죽 어깨 덮개
yw = lambda p: (lambda x, s: {'chest': 1 - x, 'sh' + s: x * .3, 'arm' + s: x * .7})(ss(.12, .27, abs(p[0])), 'L' if p[0] > 0 else 'R')
v, f = skin([ring((0, y, -.014), a, b, 25, e, *g(d), False) for y, a, b, e, d in [(1.535, .118, .098, 2.1, 38), (1.52, .19, .13, 2.1, 34), (1.495, .278, .16, 2.0, 32), (1.43, .322, .182, 2.0, 31), (1.36, .334, .194, 2.0, 32), (1.342, .336, .197, 2.0, 33)]], False)
M.add(Part(v, [q[::-1] for q in f], [BRASS if i // 24 == 4 else LEATH for i in range(len(f))], yw), solid=.014, inner=BELT)
for k in (1, -1):
    M.add(lathe([(.03, 0), (.034, .006), (.022, .014), (.0, .016)], 12, (.115 * k, 1.44, .155), 'z', BRASS, 'chest'), sub=0, sharp=40)
    for j in range(4): a = math.radians(62 + j * 24); M.add(lathe([(.011, 0), (.009, .008), (0, .011)], 8, (0, 0, 0), 'y', BRASS, yw), sub=0) if False else None
M.add(tube([(.115, 1.44, .168), (.05, 1.405, .182), (0, 1.395, .184), (-.05, 1.405, .182), (-.115, 1.44, .168)], .009, 6, BRASS, 'chest'), sub=1)
# ── 허리띠와 주머니
v, f = skin([ring((0, y, -.005), a, b, 20, 2.3) for y, a, b in [(1.03, .19, .146), (1.035, .198, .154), (.985, .204, .16), (.98, .196, .152)]]); M.add(Part(v, outward(v, f), BELT, 'hips'), sub=1)
M.add(boxp((0, 1.008, .158), (.088, .072, .022), BRASS, 'hips'), sub=0, bevel=.009, sharp=30); M.add(boxp((0, 1.008, .17), (.044, .032, .014), BELT, 'hips'), sub=0, bevel=.004, sharp=30)
for x, z, r, sz in ((.185, .06, 1.15, (.085, .1, .05)), (-.17, .085, -.95, (.07, .085, .045)), (-.2, -.03, -1.7, (.08, .11, .05))):
    q = rot('y', r); M.add(boxp((x, .955, z), sz, LEATH, 'hips', q), sub=0, bevel=.012, sharp=50); M.add(boxp(V(x, .955 + sz[1] * .28, z) + q @ V(0, 0, sz[2] * .3), (sz[0] * 1.08, sz[1] * .45, sz[2] * .8), BELT, 'hips', q), sub=0, bevel=.01, sharp=50); M.add(boxp(V(x, .952, z) + q @ V(0, 0, sz[2] * .75), (.018, .02, .012), BRASS, 'hips', q), sub=0, bevel=.003, sharp=30)
# ── 팔: 걷어 올린 소매, 맨 팔뚝, 두꺼운 작업 장갑
for s, k in (('L', 1), ('R', -1)):
    x = .225 * k; aw = lambda p, s=s: {'sh' + s: ss(1.42, 1.52, p[1]) * .5, 'arm' + s: ss(1.1, 1.24, p[1]) * (1 - ss(1.42, 1.52, p[1]) * .5), 'fore' + s: 1 - ss(1.1, 1.24, p[1])}
    v, f = skin([ring((x + d * k, y, -.015), a, b, 12, 2.1) for y, a, b, d in [(1.5, .03, .04, -.05), (1.48, .058, .066, -.03), (1.44, .074, .08, -.01), (1.36, .078, .081, .0), (1.26, .073, .076, 0), (1.18, .069, .073, 0), (1.12, .066, .069, 0)]], True, True, True); M.add(Part(v, outward(v, f), COAT, aw))
    v, f = skin([ring((x, y, -.015), a, a * 1.04, 14) for y, a in [(1.15, .07), (1.148, .081), (1.095, .083), (1.09, .07)]], True, True, True); M.add(Part(v, outward(v, f), LINE, aw))
    v, f = skin([ring((x, y, -.015), a, b, 12) for y, a, b in [(1.12, .056, .058), (1.05, .054, .057), (.97, .042, .046), (.91, .036, .042)]], True, True, True); M.add(Part(v, outward(v, f), SKIN, 'fore' + s))
    v, f = skin([ring((x, y, -.015), a, b, 12, 2.2) for y, a, b in [(1.045, .066, .07), (1.035, .072, .076), (1.02, .068, .072), (.95, .05, .056), (.905, .044, .052)]], True, True, True); fo = outward(v, f); M.add(Part(v, fo, [BRASS if np.mean([v[i][1] for i in q]) > 1.022 else GLOVE for q in fo], lambda p, s=s: {'fore' + s: ss(.9, .95, p[1]), 'hand' + s: 1 - ss(.9, .95, p[1])}))
    # 손: 손잡이(z축)를 감아쥔 모양
    h = 'hand' + s; v, f = skin([ring((x + d * k, y, -.015), a, b, 10, 2.8) for y, a, b, d in [(.925, .034, .046, 0), (.89, .033, .053, .006), (.85, .029, .056, .012), (.825, .022, .052, .014)]], True, True, True); M.add(Part(v, outward(v, f), GLOVE, h))
    for j in range(4): z = -.015 + (.0405 - j * .027); q = [1, 1.06, 1, .88][j]; M.add(tube([(x + .012 * k, .852, z), (x + .008 * k, .815, z), (x - .02 * k, .792, z), (x - .052 * k, .805, z), (x - .058 * k, .838, z)], .0155 * q, 7, GLOVE, h, taper=[1, 1.08, 1.04, .98, .7]), sub=1)
    M.add(tube([(x - .012 * k, .895, .03), (x - .04 * k, .87, .045), (x - .058 * k, .84, .03), (x - .062 * k, .82, .012)], .018, 7, GLOVE, h, taper=[1, 1.05, 1, .75], up=V(1, 0, 0)), sub=1)
    M.add(boxp((x + .041 * k, .87, -.015), (.012, .055, .085), BRASS, h), sub=0, bevel=.006, sharp=30)
# ── 파츠: 파이핑, 밧줄, 열쇠 고리, 압력계, 팔 보호대
def tw(k):
    s = 'L' if k > 0 else 'R'
    def w(p): fr = ss(-.09, .07, p[2]); lo = 1 - ss(.62, .84, p[1]); h = ss(.9, 1.0, p[1]); return {'hips': h, 'cf' + s: (1 - h) * fr * (1 - lo), 'cg' + s: (1 - h) * fr * lo, 'cb' + s: (1 - h) * (1 - fr) * (1 - lo), 'cd' + s: (1 - h) * (1 - fr) * lo}
    return w
TR = [(.995, .19, .146, -.006, (28, 178)), (.9, .212, .17, -.008, (30, 177)), (.76, .24, .2, -.012, (33, 174)), (.62, .268, .232, -.018, (36, 171)), (.5, .29, .262, -.024, (40, 168))]
for k in (1, -1):
    piping(M, TR, tw(k), GOLD, .0045, side=k, out=.008)
    for i, d in enumerate(range(50, 160, 18)): c = at(.56, .279, .248, -.021, d * k, out=.01); M.add(tube([c + V(0, .02, 0), c + V(0, -.016, 0)], .0034, 5, GOLD, tw(k)), sub=0); stud(M, c + V(0, -.024, 0), (c[0], 0, c[2]), tw(k), GOLD, .006)  # 밑단의 종 눈금
    c = at(.84, .226, .186, -.01, 72 * k, out=.01); q = rot('y', 1.15 * k); M.add(boxp(c, (.12, .05, .016), COAT2, tw(k), q), sub=0, bevel=.007, sharp=40); stud(M, c + q @ V(0, -.008, .009), q @ V(0, 0, 1), tw(k), GOLD, .01); M.add(boxp(c + V(0, -.066, 0), (.112, .1, .01), COAT, tw(k), q), sub=0, bevel=.005, sharp=40)
piping(M, [(1.45, .2, .135, -.01, 34), (1.36, .222, .158, -.008, 33), (1.25, .205, .152, -.006, 31), (1.12, .178, .134, -.005, 27), (1.04, .182, .138, -.005, 27)], torso, GOLD, .0045, out=.01)
for y, a, b in ((1.33, .216, .156), (1.24, .204, .151), (1.15, .184, .138)): [stud(M, at(y, a, b, -.007, d, 2.3, .006), (at(y, a, b, 0, d)[0], 0, at(y, a, b, 0, d)[2]), torso, GOLD, .012, .01) for d in (40, -40)]
# 어깨 덮개의 박음질과 징
for d in range(50, 320, 18): c = at(1.4, .328, .189, -.014, d, 2.0, .006); stud(M, c, (c[0], .35, c[2]), yw, BRASS, .0085)
for y, a, b in ((1.468, .3, .171), (1.375, .333, .193)): M.add(tube([at(y, a, b, -.014, d, 2.0, .006) for d in np.linspace(36, 324, 46)], .003, 4, LINE, yw, up=V(0, 1, 0)), sub=0)
for k in (1, -1):  # 어깨 쇠판
    q = lathe([(0, .034), (.04, .03), (.075, .012), (.095, -.018), (.1, -.05), (.092, -.052)], 18, mat=STEEL, w=yw); q.v = q.v @ rot('z', -k * .55).T + V(k * .262, 1.47, -.014); M.add(q, sub=1)
    for h, r_ in ((-.044, .101), (.0, .083)): M.add(tube([V(math.sin(a) * r_, h, math.cos(a) * r_) @ rot('z', -k * .55).T + V(k * .262, 1.47, -.014) for a in np.linspace(0, 2 * math.pi, 21)], .0055, 5, BRASS, yw, up=V(0, 1, 0)), sub=0)
    stud(M, V(k * .285, 1.508, -.014), (k * .5, 1, 0), yw, BRASS, .02, .014)
# 왼쪽 허리에 감아 건 밧줄, 오른쪽 열쇠 꾸러미
for i in range(4): r0 = .058 + i * .004; c = V(.222, .9, -.02 + i * .012); M.add(tube([c + V(0, math.cos(a) * r0 * 1.35, math.sin(a) * r0) + V(.012 * math.cos(a * 2), 0, 0) for a in np.linspace(0, 2 * math.pi, 21)], .0095, 6, ROPE, 'cfL', up=V(1, 0, 0)), sub=0)
M.add(tube([(.2, 1.0, .0), (.236, .985, .0), (.232, .965, .0)], .01, 6, LEATH, 'hips'), sub=0)
c = V(-.105, .955, .165); M.add(tube([c + V(math.cos(a) * .026, math.sin(a) * .026, 0) for a in np.linspace(0, 2 * math.pi, 17)], .0036, 5, STEEL, 'hips'), sub=0)
for i, (a, l) in enumerate(((-.35, .075), (0, .09), (.32, .066))): q = rot('z', a); M.add(tube([c + V(0, -.024, .003 * i) + q @ V(0, 0, 0), c + V(0, -.024, .003 * i) + q @ V(0, -l, 0)], .0042, 5, GOLD if i % 2 else STEEL, 'cfR'), sub=0); M.add(boxp(c + V(0, -.024, .003 * i) + q @ V(.009, -l + .008, 0), (.016, .012, .005), GOLD if i % 2 else STEEL, 'cfR', q), sub=0)
# 가슴 끈과 압력계
M.add(tube(cr([(.13, 1.5, .08), (.095, 1.4, .165), (.03, 1.28, .172), (-.05, 1.17, .155), (-.12, 1.08, .13)], 3), .018, 6, BELT, torso, flat=.35), sub=1); buckle(M, (.0, 1.236, .176), torso, GOLD, (.044, .04, .011), rot('z', .85))
c = V(-.108, 1.335, .152); M.add(lathe([(0, 0), (.034, 0), (.037, .006), (.034, .016), (.028, .018), (0, .014)], 20, c, 'z', GOLD, 'chest'), sub=0, sharp=40); M.add(lathe([(0, .013), (.027, .013), (.026, .017), (0, .018)], 18, c, 'z', SHIRT, 'chest'), sub=0); M.add(boxp(c + V(.004, .006, .02), (.004, .022, .002), RED, 'chest', rot('z', -.6)), sub=0); [M.add(boxp(c + V(math.sin(a) * .021, math.cos(a) * .021, .0185), (.002, .006, .002), SOLE, 'chest', rot('z', -a)), sub=0) for a in np.linspace(-2.2, 2.2, 7)]
chain(M, [(-.1, 1.3, .16), (-.06, 1.21, .165), (-.02, 1.13, .15), (-.05, 1.05, .16)], torso, GOLD, .008, .0025)
for s, k in (('L', 1), ('R', -1)):  # 팔뚝 보호대와 끈, 장화 앞판
    x = .225 * k; M.add(boxp((x + .054 * k, 1.0, -.015), (.018, .12, .07), STEEL, 'fore' + s), sub=0, bevel=.008, sharp=40)
    for y in (.965, 1.03): M.add(tube([(x + math.sin(a) * (.058 if y < 1 else .073), y, -.015 + math.cos(a) * (.062 if y < 1 else .077)) for a in np.linspace(0, 2 * math.pi, 15)], .007, 5, LEATH, 'fore' + s, up=V(0, 1, 0)), sub=0)
    for y in (.97, 1.0, 1.03): stud(M, (x + .062 * k, y, -.015), (k, 0, 0), 'fore' + s, BRASS, .006, .005)
    M.add(tube([(x + math.sin(a) * .08, 1.33, -.015 + math.cos(a) * .084) for a in np.linspace(0, 2 * math.pi, 17)], .012, 6, LEATH, 'arm' + s, up=V(0, 1, 0), flat=.6), sub=0); buckle(M, (x + .082 * k, 1.33, .01), 'arm' + s, GOLD, (.03, .028, .009), rot('y', math.pi / 2 * k))
    x = .1 * k; M.add(boxp((x, .275, .068), (.07, .14, .014), STEEL, 'shin' + s, rot('x', .05)), sub=0, bevel=.012, sharp=50); [stud(M, (x + dx, y, .075), (0, 0, 1), 'shin' + s, BRASS, .006, .005) for dx in (-.024, .024) for y in (.225, .325)]
# ── 등에 멘 작은 종과 고리
M.add(lathe([(.0, .1), (.012, .1), (.024, .092), (.03, .07), (.05, .06), (.066, .02), (.074, -.05), (.098, -.095), (.1, -.11), (.088, -.11), (.07, -.08), (0, -.06)], 22, (0, 1.32, -.268), 'y', BRASS, 'bell'), sub=1)
M.add(tube([(math.sin(a) * .077, 1.262, -.268 + math.cos(a) * .077) for a in np.linspace(0, 2 * math.pi, 21)], .006, 5, BELT, 'bell'), sub=0); M.add(lathe([(.0, .0), (.02, -.008), (.024, -.024), (.014, -.044), (0, -.05)], 10, (0, 1.205, -.268), 'y', STEEL, 'bell'), sub=1)
M.add(tube([(.0, 1.41, -.268), (.0, 1.45, -.262), (0, 1.468, -.225), (0, 1.46, -.18)], .013, 7, STEEL, 'bell', up=V(1, 0, 0)), sub=1)
# ── 목에 건 귀마개
M.add(tube([(.094, 1.566, .068), (.128, 1.575, -.01), (.105, 1.575, -.09), (0, 1.575, -.142), (-.105, 1.575, -.09), (-.128, 1.575, -.01), (-.094, 1.566, .068)], .012, 6, STEEL, 'neck', up=V(0, 1, 0)), sub=1)
for k in (1, -1): q = lathe([(.0, 0), (.036, 0), (.044, .01), (.042, .026), (.03, .034), (0, .036)], 16, (0, 0, 0), 'z', BRASS, 'neck'); q.v = q.v @ rot('y', k * .95).T + V(.082 * k, 1.548, .078); M.add(q, sub=1)
# ── 머리
HB = 1.6
def headv(rows, n=28):
    rs = []
    for y, hw, zf, zb in rows:
        r = []
        for i in range(n):
            a = 2 * math.pi * i / n; s, c = math.sin(a), math.cos(a); e = 2.25; d = (abs(s) ** e + abs(c) ** e) ** (-1 / e); X = s * d * hw; Z = c * d * ((zf if c > 0 else zb)); Z += .017 * math.exp(-((X / .011) ** 2) - ((y - .079) / .017) ** 2) * (c > 0) + .007 * math.exp(-((X / .008) ** 2) - ((y - .1) / .024) ** 2) * (c > 0); Z -= .0045 * math.exp(-(((abs(X) - .04) / .022) ** 2) - ((y - .122) / .016) ** 2) * (c > 0); Z += .004 * math.exp(-((X / .02) ** 2) - ((y - .043) / .012) ** 2) * (c > 0)
            r.append([X, HB + y, Z + .004])
        rs.append(r)
    return skin(rs, True, True, True)
HR = [(-.006, .012, .06, -.02), (.0, .03, .078, .0), (.012, .046, .086, .015), (.034, .061, .0895, .035), (.055, .07, .09, .055), (.07, .0745, .0905, .067), (.085, .078, .091, .078), (.1, .081, .0915, .087), (.12, .084, .0915, .096), (.14, .0865, .093, .103), (.165, .088, .093, .109), (.195, .087, .087, .11), (.225, .078, .072, .1), (.25, .058, .05, .077), (.266, .032, .026, .044), (.272, .01, .008, .014)]
v, f = headv(HR); fuv = lambda p: ((p[0] + .1) / .2 * .5, (p[1] - HB + .01) / .2 * .5) if p[2] > .02 else (0, 0); M.add(Part(v, outward(v, f), SKIN, 'head', uv=fuv), sub=1)
for k in (1, -1): q = Part(*skin([ring((0, y, 0), a, b, 8) for y, a, b in [(-.032, .005, .008), (-.018, .009, .017), (.01, .011, .024), (.028, .008, .018), (.034, .003, .006)]], True, True, True), SKIN, 'head'); q.f = outward(q.v, q.f); q.v = q.v @ rot('y', k * .35).T + V(k * .088, HB + .105, -.012); M.add(q)
# ── 머리카락: 옆은 짧게 깎고 위는 뒤로 넘긴다
def scalp(az, el, r=1.0):
    """머리 표면 위의 점. az 0은 앞, el 90은 정수리"""
    a, e = math.radians(az), math.radians(el); y = .15 + math.sin(e) * .125; hw = .092 * math.cos(e) ** .7; z = math.cos(a); return V(math.sin(a) * hw * r, HB + .15 + math.sin(e) * .126 * r, .0 + z * (.097 if z > 0 else .114) * math.cos(e) ** .7 * r)
v, f = skin([ring((0, HB + y, .0), hw, zb, 24, 2.2, *g(d), False) for y, hw, zb, d in [(.045, .076, .078, 108), (.075, .083, .092, 98), (.11, .0895, .104, 90), (.15, .0925, .112, 84), (.185, .0925, .1155, 78)]], False); M.add(Part(v, [q[::-1] for q in f], HAIR2, 'head'), solid=.012, offset=0)
v, f = skin([ring((0, HB + y, -.004), hw, zb, 20, 2.1, zf=zf) for y, hw, zf, zb in [(.172, .09, .092, .112), (.2, .094, .096, .118), (.232, .086, .084, .11), (.26, .062, .058, .084), (.278, .03, .026, .044), (.282, .004, .004, .006)]], True, True, True); M.add(Part(v, outward(v, f), HAIR, 'head'))
def lock(a, b, w, lift, mat=HAIR, side=0.0, n=7, th=.42, drop=0.0):
    pts = []; a, b = np.array(a), np.array(b); c = V(0, HB + .13, -.01); d = (a + b) / 2 - c; d /= np.linalg.norm(d); sd = np.cross(b - a, d); sd /= np.linalg.norm(sd) + 1e-9
    for i in range(n): t = i / (n - 1); pts.append(a + (b - a) * t + d * lift * math.sin(t * math.pi * .82) + sd * side * math.sin(t * math.pi) + V(0, -drop * t * t, 0))
    tp = [.5, .92, 1.08, 1.0, .8, .48, .05] if n == 7 else [.5, 1, .9, .55, .05]; M.add(tube(pts, w, 6, mat, 'head', taper=tp, flat=th, up=d), sub=1)
import random; rnd = random.Random(7)
for row, (el, azs, ln, w, lf) in enumerate([(40, (-58, -38, -18, 2, 22, 42, 60), 62, .025, .036), (56, (-66, -40, -14, 12, 38, 64), 62, .027, .036), (74, (-80, -30, 30, 80), 70, .028, .032)]):
    for az in azs:
        p = scalp(az, el, .98); q = p + V(rnd.uniform(-.014, .014) + p[0] * .25, .03 + rnd.uniform(-.004, .014) - row * .022, -ln / 1000 * (2.0 + rnd.uniform(-.25, .3))); lock(p, q, w * rnd.uniform(.88, 1.12), lf * rnd.uniform(.75, 1.2), side=rnd.uniform(-.012, .012))
for az in (110, 135, 160, 180, 200, 225, 250): p = scalp(az, 48, .98); lock(p, p + V(p[0] * .1, -.07 + rnd.uniform(-.012, .008), -.03 + rnd.uniform(-.01, .008)), .026, .016, side=rnd.uniform(-.01, .01))
for az in (95, 120, 145, 170, 195, 218, 242, 265): p = scalp(az, 24, .99); lock(p, p + V(0, -.055 + rnd.uniform(-.01, .008), -.012), .022, .009, side=rnd.uniform(-.006, .006), n=5)
for i in range(18):  # 가는 결
    p = scalp(rnd.uniform(-70, 70), rnd.uniform(38, 74), .99); lock(p, p + V(p[0] * .3 + rnd.uniform(-.02, .02), .04 + rnd.uniform(-.02, .02), -.11 + rnd.uniform(-.03, .03)), rnd.uniform(.008, .013), .045, HAIR3 if i % 2 else HAIR, side=rnd.uniform(-.015, .015))
# 이마로 흘러내린 앞머리
lock(V(-.02, HB + .22, .078), V(-.05, HB + .1, .108), .01, .026, HAIR3, .006, th=.36); lock(V(.012, HB + .222, .08), V(.036, HB + .142, .112), .01, .03, HAIR3, .006, th=.36)
for x0, x1, y1, w in ((-.03, -.066, .118, .019), (-.012, -.036, .136, .015), (.03, .062, .15, .014)): lock(V(x0, HB + .215, .078), V(x1, HB + y1, .1), w, .024, side=.008 * (1 if x1 > 0 else -1), th=.36)
for key in list(M.rows):
    i, r = M.rows[key]
    if M.names[r[5][0]] == 'head' and r[6][0] > 200:
        q = r[0]; y = q[1] - HB; y = y * (.8 if y < .1 else 1) + (0 if y < .1 else -.02); q[:] = [q[0] * 1.12, HB - .006 + y * 1.12 + .012, q[2] * 1.1]
M.write(OUT + ('haeon_lo.glb' if LOD else 'haeon.glb'), C, KIND)
# ───── 큰 망치: 한쪽은 종, 한쪽은 쇠뭉치.  원점은 뒷손 자리, +y가 머리 쪽
W = Model([('root', None, (0, 0, 0))]); W.slot = True; WOOD, GRIP, WB, WD, WA, WL = range(6); WC = {WOOD: (0x5a3826, .3), GRIP: (0x2a2422, 0), WB: (0xe6a63c, 1), WD: (0x3a4654, 1), WA: (0xc98af0, .9), WL: (0xb8c4cc, 1)}
W.add(lathe([(.02, -.3), (.025, -.27), (.023, .1), (.021, .5), (.026, .8), (.026, 1.02)], 10, mat=WOOD, w='root'), sub=1); W.add(lathe([(.0, -.36), (.03, -.35), (.04, -.325), (.03, -.3), (.026, -.27), (.026, -.265)], 12, mat=WB, w='root'), sub=1)
for y in np.arange(-.2, .56, .038):
    if y < .12 or y > .3: W.add(tube([(math.sin(a) * .0262, y + a * .003, math.cos(a) * .0262) for a in np.linspace(0, 2 * math.pi, 9)], .011, 5, GRIP, 'root', up=V(0, 1, 0)), sub=0)
W.add(lathe([(.034, .0), (.042, .012), (.036, .05), (.03, .06)], 12, (0, .66, 0), mat=WB, w='root'), sub=1)
HY = .86; W.add(boxp((0, HY, 0), (.2, .2, .19), WD, 'root'), sub=0, bevel=.026, sharp=35)
for z in (.1, -.1): W.add(lathe([(.0, 0), (.05, 0), (.058, .006), (.05, .014), (0, .016)], 16, (0, HY, z * .95), 'z', WB, 'root'), sub=0, sharp=40) if z > 0 else None
bell = [(.085, .0), (.098, .012), (.09, .03), (.098, .05), (.106, .1), (.122, .155), (.152, .2), (.158, .222), (.146, .228), (.118, .19), (.03, .17), (0, .17)]; q = lathe(bell, 24, mat=WB, w='root'); q.v = q.v[:, [1, 0, 2]] * V(1, -1, 1) + V(.09, HY, 0); W.add(q, sub=1)
q = lathe([(.0, .1), (.04, .1), (.05, .15), (.045, .22), (.02, .245), (0, .25)], 14, mat=WL, w='root'); q.v = q.v[:, [1, 0, 2]] * V(1, -1, 1) + V(.09, HY, 0); W.add(q, sub=1)
q = lathe([(.082, 0), (.096, .01), (.092, .05), (.112, .07), (.128, .09), (.13, .16), (.12, .178), (0, .18)], 8, mat=WD, w='root'); q.v = q.v[:, [1, 0, 2]] * V(-1, 1, 1) + V(-.09, HY, 0); W.add(q, sub=0, bevel=.006, sharp=28)
for d, r in ((-.115, .098), (.128, .1)): q = tube([(d, HY + math.cos(a) * r, math.sin(a) * r) for a in np.linspace(0, 2 * math.pi, 25)], .013, 6, WA, 'root', up=V(1, 0, 0)); W.add(q, sub=0)
W.add(lathe([(.03, .0), (.036, .02), (.024, .05), (.028, .06), (.0, .13)], 8, (0, HY + .1, 0), mat=WB, w='root'), sub=0, sharp=30); LOD and W.write(OUT + 'hammer.glb', WC)
