# 일로나(당구사): 검푸른 단발에 한쪽만 길게 내린 옆머리, 초크 파란 끝단. 흰 셔츠와 짙은 초록 조끼, 소매 가터, 금 회중 사슬, 허리의 공 주머니와 삼각 틀, 옆이 트인 긴 덧치마. 실행: python ilona.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (-.19, 1.0, .08)), ('h1', 'head', (.1, 1.74, .03)), ('h2', 'h1', (.12, 1.56, .05))]))
C = colors(skin=(0xf2d2bc, .4), hair=(0x2c3450, 1), hair2=(0x181c30, .9), hair3=(0x58a8d8, 1), coat=(0x1f5a48, .5), coat2=(0x2a2434, .5), line=(0xd8b878, .7), leath=(0x4c3028, .7), shirt=(0xf2eee8, .1), pant=(0x201e2a, .3), boot=(0x221a20, .9), brass=(0xdcb058, 1), glove=(0x2c2830, .7), steel=(0xf6efe0, 1), belt=(0x38242c, .6), sole=(0x100c10, 0), red=(0xc83c40, .5), glow=(0x5cc0f0, .5), gold=(0xf0c868, 1), lace=(0xfffaf0, .1))
common(M, SHIRT, GLOVE, PANT, .5, True, GLOVE)
JK = [(1.515, .062, .058, -.014), (1.475, .108, .09, -.012), (1.42, .152, .124, -.006), (1.34, .163, .147, -.002), (1.25, .148, .134, -.002), (1.17, .134, .117, -.003), (1.07, .15, .125, -.003)]
v, f = skin([ring((0, y, z), a, b, 28, 2.2) for y, a, b, z in JK], True); M.add(Part(v, outward(v, f), SHIRT, torso), sub=1)
X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1])); P = lambda y, d, o=.012: at(y, X(y, 1), X(y, 2), X(y, 3), d, out=o)
# 조끼: 깊게 파인 앞, 금빛 테두리, 두 줄 단추, 회중 사슬
VE = [(1.44, 38), (1.38, 30), (1.3, 17), (1.22, 7), (1.14, 3), (1.05, 9)]; VR = []
for y, o in VE: VR.append(np.array([P(y, o + (360 - 2 * o) * t, .012) for t in np.linspace(0, 1, 41)]))
vs = np.concatenate(VR); n = 41; M.add(Part(vs, [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1)[::-1] for i in range(len(VE) - 1) for j in range(n - 1)], COAT, torso), solid=.009, inner=COAT2, sub=1)
for e in (0, -1): M.add(tube([r[e] + V(0, 0, .004) for r in VR], .0062, 6, GOLD, torso), sub=0)
M.add(tube(list(VR[-1]), .0058, 6, GOLD, torso, up=Y), sub=0); M.add(tube(list(VR[0]), .0058, 6, GOLD, torso, up=Y), sub=0)
for k in (1, -1):
    for i in range(4): p = P(1.25 - i * .052, (24 - i * 1.5) * k, .024); stud(M, p, (p[0] * 2, 0, 1), torso, GOLD, .0095, .006)
    M.add(tube(cr([P(1.43, 34 * k, .026), P(1.37, 33 * k, .03), P(1.31, 24 * k, .03), P(1.25, 15 * k, .024)], 5), .015, 7, COAT2, torso, flat=.35), sub=1)
    for y in (1.12, 1.17): M.add(tube([P(y, d * k, .022) for d in (34, 48, 62)], .0045, 5, LINE, torso), sub=0)
c0, c1 = P(1.15, 30, .03), P(1.19, -26, .03); chain(M, cr([c0, P(1.1, 14, .04), P(1.09, -6, .045), c1], 6), torso, GOLD, .009, .003); stud(M, c1, (0, 0, 1), torso, STEEL, .016, .01)
# 목: 세운 깃과 초크 파란 넥타이 리본, 공 모양 핀
collar(M, SHIRT, GOLD) if False else M.add(tube(hoop(0, 1.512, -.012, .068, .064), .013, 7, SHIRT, 'chest', up=Y, flat=.6), sub=1)
bow(M, V(0, 1.482, .092), 'chest', GLOW, .046, STEEL, tail=1.7)
# 소매: 부푼 위팔, 가죽 가터와 버클, 조인 팔목
puff(M, SHIRT, GOLD, 1.2, .082); sleeve(M, 1.33, COAT, .092, .011); sleeve(M, 1.345, GOLD, .092, .004); sleeve(M, 1.315, GOLD, .092, .004)
for s, k in (('L', 1), ('R', -1)):
    stud(M, (AX * k * 1.01, 1.33, .088), (0, 0, 1), 'arm' + s, GOLD, .016, .01)
    for y, r, m in ((1.02, .055, SHIRT), (1.0, .056, SHIRT), (.985, .054, GOLD), (.965, .048, GLOW)): M.add(tube(hoop(AX * k, y, -.012, r, r * 1.06), .008 if m == SHIRT else .005, 6, m, 'fore' + s, up=Y), sub=0)
# 덧치마: 앞이 트인 짙은 천, 안쪽은 당구대 초록
skirt(M, [(1.07, .152, .124), (.98, .186, .16), (.88, .214, .192)], PANT, GOLD, [(.9, GOLD, .003)], 10, .01)
SR = [(1.075, .16, .132, 26), (.96, .2, .176, 32), (.82, .232, .212, 40), (.66, .254, .238, 48), (.5, .268, .256, 56)]; RR = []
for y, a, b, o in SR: RR.append(np.array([at(y, a + .01 * math.sin(t * pi * 12) * (1.1 - y), b + .01 * math.sin(t * pi * 12) * (1.1 - y), -.006, o + (360 - 2 * o) * t, out=.012) for t in np.linspace(0, 1, 49)]))
n = 49; CW = lambda p: {'hips': ss(.7, 1.02, p[1]), 'cbL' if p[0] > 0 else 'cbR': 1 - ss(.7, 1.02, p[1])}
vs = np.concatenate(RR); M.add(Part(vs, [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1)[::-1] for i in range(len(SR) - 1) for j in range(n - 1)], COAT2, CW), solid=.01, inner=COAT, sub=1)
for l in (list(RR[-1]), [r[0] for r in RR], [r[-1] for r in RR]): M.add(tube(l, .006, 6, GOLD, CW), sub=0)
for i in range(9):
    q = RR[3][4 + i * 5] * V(1.045, 1, 1.045); d = V(q[0], 0, q[2]); d /= np.linalg.norm(d); u = np.cross(Y, d); s = .02
    M.add(tube([q + Y * s, q + u * s * .7, q - Y * s, q - u * s * .7, q + Y * s], .0035, 4, [GOLD, GLOW][i % 2], CW), sub=0)
belt(M, 1.075, .164, .138); buckle(M, (0, 1.075, .156), torso, GOLD, (.05, .042, .013))
# 허리: 공이 보이는 그물 주머니, 삼각 틀, 초크
c = V(-.2, 1.02, .08); chain(M, [c, c - Y * .06], 'bell', GOLD, .008, .003); j_ = c - Y * .15
for i, (dx, dy, dz, m) in enumerate(((0, 0, 0, STEEL), (.045, .03, .012, RED), (-.03, .036, .02, GLOW), (.008, .066, -.01, GOLD), (.03, -.036, .01, COAT))): M.add(lathe([(0, -.034), (.024, -.024), (.034, 0), (.024, .024), (0, .034)], 16, j_ + V(dx, dy, dz), mat=m, w='bell'), sub=1)
for i in range(6): a = i * pi / 3; M.add(tube(cr([j_ + V(.012, .1, 0), j_ + V(.01 + math.cos(a) * .07, .03, math.sin(a) * .06), j_ + V(.01 + math.cos(a) * .06, -.03, math.sin(a) * .05), j_ + V(.01, -.085, 0)], 5), .003, 4, LINE, 'bell'), sub=0)
t0 = V(.225, .93, .05); R_ = rot('y', 1.25); tri = [t0 + R_ @ V(math.sin(a) * .085, math.cos(a) * .085, 0) for a in (0, 2 * pi / 3, 4 * pi / 3, 0)]
for a, b in zip(tri, tri[1:]): M.add(tube([a, b], .009, 6, LINE, 'hips'), sub=0); stud(M, a, a - t0, 'hips', GOLD, .012, .01)
M.add(tube([V(.2, 1.06, .05), tri[0]], .005, 5, LEATH, 'hips'), sub=0); M.add(boxp(V(.13, 1.02, .15), (.034, .034, .03), GLOW, 'hips'), sub=0, bevel=.005)
# 긴 장화와 허벅지 띠
boots(M, BOOT, COAT, GOLD, .56, 4)
for s, k in (('L', 1), ('R', -1)):
    for y, m in ((.76, COAT), (.775, GOLD), (.745, GOLD)): M.add(tube(hoop(LX * k, y, 0, .083, .09), .009 if m == COAT else .0038, 6, m, 'leg' + s, up=Y), sub=0)
# 머리: 가지런한 단발, 오른쪽만 길게 내린 가닥과 초크 파란 끝, 옆에 꽂은 흑백 깃과 공 머리핀
S = hair(M, 'swept', .03, .02, 57, .02, 4, 15, .026)
for k in (1, -1): S([(.07 * k, HB + .255, .05), (.116 * k, HB + .17, .076), (.118 * k, HB + .08, .09), (.102 * k, HB - .0, .102), (.082 * k, HB - .03, .106)], .03, HAIR); S([(.09 * k, HB + .2, .07), (.124 * k, HB + .1, .084), (.106 * k, HB + .005, .1)], .014, HAIR2)
tress(M, (.108, HB + .1, .07), [(.03, -.12, .02), (.034, -.26, .035), (.016, -.4, .04), (.026, -.5, .03)], .026, 5, .014, 7)
for i in range(3): M.add(tube(cr([V(.112 + i * .008, HB - .2, .098 + i * .006), V(.13 - i * .006, HB - .3, .11), V(.118 + i * .008, HB - .4, .108)], 4), .009, 5, HAIR3, 'h2', taper=[.5, 1.1, .1] * 1 if False else None), sub=0)
M.add(tube(hoop(.134, HB - .06, .095, .022, .022), .008, 6, GOLD, 'h1', up=Y), sub=0)
p = V(-.118, HB + .19, .05); M.add(lathe([(0, -.026), (.018, -.018), (.026, 0), (.018, .018), (0, .026)], 16, p, mat=STEEL, w='head'), sub=1); M.add(tube([p + V(-.001, math.cos(a) * .0265, math.sin(a) * .0265) for a in np.linspace(0, 2 * pi, 21)], .0045, 5, RED, 'head'), sub=0)
for i, m in enumerate((GLOW, COAT, STEEL)): leafp(M, p + V(-.004, .01, -.01), p + V(-.03 - i * .02, .15 - i * .035, -.06 - i * .03), 'head', m, .02, V(-1, 0, .2))
ears(M, GLOW, .012)
save(M, 'ilona', C)
