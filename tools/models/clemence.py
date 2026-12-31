# 클레망스(펜싱 사범): 꿀빛 머리를 낮게 묶어 검은 리본을 달고, 상아색 누빔 재킷에 비스듬한 여밈, 왼 어깨에만 걸친 에메랄드 반망토, 허리에 매단 그물 가면, 긴 가죽 장갑과 승마 장화. 실행: python clemence.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (-.21, .98, .0)), ('h1', 'head', (0, 1.6, -.15)), ('h2', 'h1', (0, 1.36, -.2))]))
C = colors(skin=(0xf4d4bc, .4), hair=(0xd8a860, 1), hair2=(0x9c6c34, .9), hair3=(0xf8dc9c, 1), coat=(0xf0e8d8, .2), coat2=(0x1c6c54, .4), line=(0xd8c078, .8), leath=(0x5c3c2c, .7), shirt=(0xf8f4ec, 0), pant=(0x24282c, .3), boot=(0x2c2024, .9), brass=(0xd8b060, 1), glove=(0x6c4430, .6), steel=(0xc4ccd4, 1), belt=(0x3c2820, .7), sole=(0x121014, 0), red=(0xb83848, .4), glow=(0x7cf0c4, .6), gold=(0xecc870, 1), lace=(0xfcf8f0, .1))
common(M, SHIRT, GLOVE, PANT, .56, True, GLOVE)
JK = [(1.515, .064, .06, -.014), (1.475, .116, .096, -.012), (1.42, .162, .134, -.006), (1.34, .171, .154, -.002), (1.25, .154, .139, -.002), (1.17, .139, .122, -.003), (1.08, .152, .128, -.003), (1.03, .166, .14, -.004)]
v, f = skin([ring((0, y, z), a, b, 30, 2.2) for y, a, b, z in JK], True); M.add(Part(v, outward(v, f), COAT, torso), sub=1)
X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1])); P = lambda y, d, o=.012: at(y, X(y, 1), X(y, 2), X(y, 3), d, out=o)
# 가슴받이: 비스듬한 여밈과 마름모 누빔
R_ = [np.array([P(1.49 * (1 - t) + 1.05 * t, d, .012) for d in np.linspace(-58 + 26 * t, 40 - 14 * t, 21)]) for t in np.linspace(0, 1, 12)]; vs = np.concatenate(R_)
M.add(Part(vs, [(i * 21 + j, (i + 1) * 21 + j, (i + 1) * 21 + j + 1, i * 21 + j + 1)[::-1] for i in range(11) for j in range(20)], SHIRT, torso), solid=.012, inner=COAT2, sub=1)
for e in (0, -1): M.add(tube(cr([r[e] * 1.0 + V(0, 0, .004) for r in R_], 3), .0062, 6, COAT2, torso), sub=0)
for q in range(-3, 9):
    for s_ in (1, -1):
        L = []
        for t in np.linspace(0, 1, 23):
            u = (q / 6 + s_ * t * .9) if s_ > 0 else (q / 6 + .9 - t * .9)
            if .03 < u < .97: L.append(P(1.49 * (1 - t) + 1.05 * t, (-58 + 26 * t) * (1 - u) + (40 - 14 * t) * u, .0225))
        if len(L) > 3: M.add(tube(L, .0026, 4, LINE, torso), sub=0)
for i in range(6): t = .06 + i * .165; p = P(1.49 * (1 - t) + 1.05 * t, 40 - 14 * t - 4, .027); stud(M, p, p - V(0, p[1], -.02), torso, GOLD, .013, .007)
# 가슴의 자수: 칼 두 자루가 엇갈린 문장
c = P(1.36, 27, .03); n = V(.35, 0, 1)
for k in (1, -1): M.add(tube([c + V(-.032 * k, -.036, .004), c + V(.032 * k, .04, -.004)], .004, 5, GOLD, 'chest'), sub=0); stud(M, c + V(-.02 * k, -.022, .003), n, 'chest', GOLD, .009, .005)
stud(M, c, n, 'chest', RED, .011, .009)
collar(M, COAT, COAT2, .07, 14); arms(M, COAT, COAT2, 1.05, .02, COAT2)
for y, m, q in ((1.36, COAT2, .008), (1.335, GOLD, .005)): sleeve(M, y, m, .074, .005, q, 7)
# 긴 가죽 장갑의 넓은 소맷부리
for s, k in (('L', 1), ('R', -1)): pass
cuffs(M, GLOVE, GOLD, GOLD, 1.13, .98); epaulet(M, COAT2, GOLD, .046, 9)
# 왼 어깨 반망토: 겉은 에메랄드, 안은 붉은색
H = [(1.5, .1, .088, -.016, 30, 214), (1.465, .2, .15, -.02, 34, 216), (1.38, .236, .19, -.03, 44, 212), (1.22, .256, .226, -.05, 58, 206), (1.02, .27, .256, -.076, 70, 200), (.84, .284, .284, -.1, 80, 194)]
def hw(p): u = 1 - ss(.86, 1.14, p[1]); return {'chest': 1 - u, 'cbL': u * .5, 'cdL': u * .5}
rows = [np.array([at(y, a + .009 * math.sin(t * pi * 8) * (1.5 - y), b + .009 * math.sin(t * pi * 8) * (1.5 - y), z, d0 + (d1 - d0) * t) for t in np.linspace(0, 1, 33)]) for y, a, b, z, d0, d1 in H]
v, f = skin(rows, False); M.add(Part(v, [q[::-1] for q in f], COAT2, hw), solid=.013, inner=RED)
for u, r in ((.012, .0075), (.05, .0036), (.066, .0036)): M.add(tube([at(.84 + u, .285, .285, -.099, d, out=.019) for d in np.linspace(84, 192, 27)], r, 5, GOLD, hw, up=Y), sub=0)
for e in (0, -1): M.add(tube(cr([r_[e] + V(r_[e][0], 0, r_[e][2]) * .03 for r_ in rows], 4), .0065, 6, GOLD, hw), sub=0)
for i in range(7): p = at(.93, .278, .27, -.09, 92 + i * 15, out=.022); n = V(p[0], 0, p[2] + .09); [leafp(M, p, p + V(0, .034 * math.cos(b), 0) + V(n[2], 0, -n[0]) * .12 * math.sin(b), hw, GOLD, .009, n) for b in (0, 2.1, 4.2)]
cord(M, cr([P(1.47, 34, .05), P(1.42, 4, .045), P(1.46, -34, .05)], 7), torso, GOLD, .007, 5); stud(M, P(1.47, -36, .04), (-.5, .1, 1), torso, GOLD, .021); stud(M, P(1.47, -36, .052), (-.5, .1, 1), torso, GLOW, .011, .008)
# 허리띠와 짧은 뒷자락
belt(M, 1.06, .176, .15); buckle(M, (0, 1.06, .166), torso, GOLD, (.06, .05, .014))
TR = [(1.04, .172, .146, -.004, (46, 178)), (.92, .206, .182, -.016, (58, 177)), (.78, .232, .216, -.034, (74, 176)), (.66, .246, .24, -.052, (92, 174))]; tails(M, TR, COAT, edge=COAT2)
for k in (1, -1): piping(M, TR[:-1], tw(k), GOLD, .005, side=k, hem=False, out=.009)
# 허리에 매단 그물 가면
c = V(-.262, .9, .035); n = V(-1, 0, .25) / np.linalg.norm(V(-1, 0, .25)); t = V(n[2], 0, -n[0]); W_ = lambda x, y: c + t * x + Y * y + n * (.05 * math.sqrt(max(0, 1 - (x / .085) ** 2 - (y / .105) ** 2)))
G_ = [np.array([W_(.084 * r * math.sin(a), .104 * r * math.cos(a)) for a in np.linspace(0, 2 * pi, 25)[:-1]]) for r in (.02, .35, .65, .85, 1)]; v, f = skin(G_, True); M.add(Part(v, f, PANT, 'bell'), solid=.004, inner=PANT)
for q in np.linspace(-.066, .066, 7):
    h = .104 * math.sqrt(1 - (q / .084) ** 2); M.add(tube([W_(q, y) + n * .004 for y in np.linspace(-h, h, 11)], .0019, 4, STEEL, 'bell'), sub=0); q2 = q * 1.25; h = .084 * math.sqrt(1 - (q2 / .104) ** 2); M.add(tube([W_(x, q2) + n * .004 for x in np.linspace(-h, h, 11)], .0019, 4, STEEL, 'bell'), sub=0)
M.add(tube([c + t * .088 * math.sin(a) + Y * .108 * math.cos(a) for a in np.linspace(0, 2 * pi, 29)], .011, 7, COAT2, 'bell', up=n), sub=0); M.add(tube([c + t * .07 * math.sin(a) - Y * (.1 + .05 * math.cos(a)) + n * .012 for a in np.linspace(-1.2, 1.2, 11)], .018, 7, SHIRT, 'bell', up=n, flat=.5), sub=1)
chain(M, [V(-.17, 1.05, .03), V(-.22, 1.02, .036), c + Y * .11], 'hips', GOLD, .01, .003)
pouch(M, V(.19, .97, .08), LEATH, LEATH, GOLD, (.07, .08, .05), 'hips', 1.1)
stripe(M, COAT2, .009); stripe(M, GOLD, .004, .98, .6); boots(M, BOOT, GLOVE, GOLD, .56, 4)
for s, k in (('L', 1), ('R', -1)): tassel(M, (LX * k, .53, .09), 'leg' + s, COAT2, GOLD, .055, .012)
# 머리: 옆으로 넘긴 앞머리, 낮게 묶은 긴 머리와 검은 리본
S = hair(M, 'swept', .04, .0, 128, .04, 3, 16, .024)
for k in (1, -1):
    S([(.106 * k, HB + .16, .062), (.138 * k, HB + .04, .076), (.132 * k, HB - .07, .082), (.112 * k, HB - .15, .1)], .017, [HAIR, HAIR3][k > 0]); S([(.114 * k, HB + .12, .04), (.142 * k, HB + .0, .05), (.128 * k, HB - .1, .064)], .011, HAIR3)
for i, a in enumerate(np.linspace(2.0, 4.28, 11)): S([(math.sin(a) * .1, HB + .13, math.cos(a) * .13), (math.sin(a) * .098, HB + .04, math.cos(a) * .146), (math.sin(a) * .03, HB - .035, -.152)], .03, [HAIR, HAIR2, HAIR][i % 3])
pw = lambda p: {'head': 1} if p[1] > HB - .06 else {'h1': ss(1.2, 1.42, p[1]), 'h2': 1 - ss(1.2, 1.42, p[1])}
for i in range(9):
    a = i * 2.4; o = .012 + .034 * math.sqrt(i / 9); x, z = math.sin(a) * o, math.cos(a) * o * .7; L = .56 - .05 * (i % 3); b = V(0, HB - .035, -.155)
    strand(M, [b + V(x * .3, .01, z * .3), b + V(x, -.12, z - .045), b + V(x * 1.5 + .012, -L * .55, z - .07), b + V(x * 1.4 - .016, -L * .85, z - .05), b + V(x * .7 + .01, -L, z - .02)], .032, [HAIR, HAIR3, HAIR2][i % 3], pw)
bow(M, V(0, HB - .035, -.172), 'head', BOOT, .062, GOLD, (0, 0, -1), 1.7)
# 귀 뒤의 깃 모양 머리핀
for i in range(3): e = V(.128, HB + .09 + i * .016, .034 - i * .02); leafp(M, e, e + V(.018, .03 + i * .012, -.075), 'head', [COAT2, GLOW, GOLD][i], .016, (1, .2, 0))
stud(M, V(.134, HB + .092, .04), (1, 0, .3), 'head', GOLD, .014)
ears(M, GLOW, .012)
save(M, 'clemence', C)
