# 오틸리아(시간 징수관): 상아색 집행 예복과 짙은 자주 안감, 허리 뒤의 부서진 시계판, 비스듬한 작은 모자의 멈춘 시계, 청록 단발과 외가닥으로 길게 땋은 머리. 실행: python ottilia.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.19, 1.0, .06)), ('h1', 'head', (0, 1.7, -.14)), ('h2', 'h1', (.02, 1.42, -.2))]))
C = colors(skin=(0xf6d8c4, .4), hair=(0x1f6468, 1), hair2=(0x123c44, .8), hair3=(0x58b0a8, 1), coat=(0xece4d4, .4), coat2=(0x5c1a34, .5), line=(0xc89448, 1), leath=(0x3a2430, .8), shirt=(0xfbf8f2, .1), pant=(0x2c2030, .3), boot=(0x3c1628, 1), brass=(0xcf9a48, 1), glove=(0x3a1a2c, .7), steel=(0xc8ccd8, 1), belt=(0x4a1a2e, .7), sole=(0x140c10, 0), red=(0xa82c4c, .6), glow=(0x8cf0d8, .5), gold=(0xe0b060, 1), lace=(0xf4ead8, .2))
common(M, COAT, GLOVE, PANT, .56, True, GLOVE)
def dial(c, n, r, w, face=LACE, rim=GOLD, gap=0.0, hands=(2.2, 5.6), th=.012, marks=12):
    """시계판. n은 앞쪽 방향, gap은 깨져 나간 각도"""
    c, n = V(*c), V(*n); n = n / np.linalg.norm(n); u = np.cross(Y, n); u /= np.linalg.norm(u); q = np.cross(n, u); P = lambda a, k, o=0.0: c + u * math.sin(a) * r * k + q * math.cos(a) * r * k + n * o
    A = np.linspace(gap / 2, 2 * pi - gap / 2, 33); v = [P(a, k, o) for k, o in ((.99, 0), (.62, th * .5), (.6, th * .2), (.02, th * .5)) for a in A]; m = len(A)
    M.add(Part(np.array(v), [(i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1) for i in range(3) for j in range(m - 1)], [[face, rim, face][i] for i in range(3) for j in range(m - 1)], w), solid=th * .7, inner=COAT2, sub=0)
    M.add(tube([P(a, 1, th * .3) for a in A], th * .85, 6, rim, w, up=n), sub=0)
    for i in range(marks):
        a = 2 * pi * i / marks
        if gap / 2 < a < 2 * pi - gap / 2 or not gap: M.add(tube([P(a, .7, th), P(a, .9, th)], th * (.42 if i % 3 else .7), 4, COAT2, w), sub=0)
    for a, l in zip(hands, (.52, .84)): M.add(tube([P(a + pi, .14, th * 1.5), P(a, l * .7, th * 1.5), P(a, l, th * 1.5)], th * .6, 4, RED, w, taper=[.7, 1.2, .1]), sub=0)
    stud(M, c + n * th * 1.4, n, w, GOLD, th * 1.1, th * .7)
# 셔츠 깃 장식과 몸에 붙는 재킷
JK = [(1.47, .134, .098, -.012, 30), (1.43, .164, .122, -.01, 24), (1.35, .174, .149, -.004, 17), (1.25, .154, .135, -.004, 9), (1.15, .135, .112, -.004, 5), (1.08, .14, .114, -.004, 5), (1.02, .158, .13, -.004, 12)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .005, out=.008); collar(M, COAT, COAT2, .092, 40)
for i in range(4): y = 1.33 - i * .062; r = [.156, .147, .132, .119][i]; a = [.17, .158, .142, .134][i]; cord(M, [at(y - .008 * (1 - abs(d) / 24), a, r - .004, -.004, d, out=.012) for d in np.linspace(-24, 24, 7)], torso, GOLD, .0048, 2); [stud(M, at(y, a, r - .004, -.004, 25 * k, out=.012), (.4 * k, 0, 1), torso, GOLD, .011) for k in (1, -1)]
for y, z, s in ((1.475, .108, 1), (1.44, .142, 1.25), (1.402, .162, 1.05)): [M.add(tube(cr([V(.006 * k, y + .014, z), V(.034 * k * s, y + .004, z + .008), V(.04 * k * s, y - .024, z + .006), V(.008 * k, y - .02, z + .012)], 4), .013, 6, LACE, 'chest', flat=.42), sub=1) for k in (1, -1)]
stud(M, (0, 1.482, .122), (0, .2, 1), 'chest', GOLD, .021, .009); stud(M, (0, 1.482, .13), (0, .2, 1), 'chest', GLOW, .013, .01)
# 어깨: 겹친 짧은 망토와 금빛 견장
for lo, m, o in ((1.33, COAT2, .0), (1.385, COAT, .014)):
    SH = [(1.505, .092 + o * .4, .08, -.012, 24), (1.47, .165 + o, .125 + o * .5, -.013, 34), (1.43, .204 + o, .158 + o * .6, -.015, 44), (lo, .216 + o * .7, .182 + o * .7, -.02, 54)]
    v, f = skin([ring((0, y, z), a, b, 29, 2.2, *g(q), False) for y, a, b, z, q in SH], False); M.add(Part(v, [q[::-1] for q in f], m, yw), solid=.009, inner=COAT2); piping(M, SH, yw, GOLD, .0055, out=.008)
for k in (1, -1):
    c = V(.176 * k, 1.462, -.012); M.add(tube(cr([V(.115 * k, 1.503, .04), V(.16 * k, 1.497, .05), V(.21 * k, 1.462, .012), V(.205 * k, 1.462, -.045), V(.15 * k, 1.495, -.075)], 4), .011, 6, GOLD, yw, flat=.6), sub=1); chain(M, cr([V(.205 * k, 1.46, .03), V(.17 * k, 1.36, .15), V(.08 * k, 1.37, .175), V(.02 * k, 1.44, .15)], 4), yw, GOLD, .008, .0025)
# 소매: 검은 천, 벌어진 끝에 진홍 안감과 손목 레이스
arms(M, COAT, GOLD, 1.02, .034, GOLD); cuffs(M, GLOVE, GOLD, GOLD, 1.0, .945)
for s, k in (('L', 1), ('R', -1)): M.add(tube(hoop(AX * k, 1.035, -.022, .106, .12), .012, 7, COAT2, 'fore' + s, up=Y), sub=0); M.add(tube(hoop(AX * k, 1.2, -.015, .076, .082), .009, 6, COAT2, 'arm' + s, up=Y, flat=.6), sub=0); M.add(tube(hoop(AX * k, 1.218, -.015, .076, .082), .004, 5, GOLD, 'arm' + s, up=Y), sub=0)
# 허리: 코르셋 띠, 교차 끈, 큰 시계 버클
v, f = skin([ring((0, y, -.004), a, b, 28, 2.2) for y, a, b in [(1.03, .15, .122), (1.034, .163, .137), (1.09, .15, .125), (1.15, .147, .125), (1.154, .134, .11)]]); M.add(Part(v, outward(v, f), BELT, torso), sub=1); [wrap(M, y, a, b, .006, GOLD, torso) for y, a, b in ((1.042, .165, .139), (1.147, .15, .128))]
for i in range(3):
    for k in (1, -1): M.add(tube([at(1.055 + i * .03, .158, .134, -.004, 26 * k, out=.008), at(1.085 + i * .025, .156, .132, -.004, 10 * k, out=.01)], .004, 4, GOLD, torso), sub=0)
dial((0, 1.092, .142), (0, .05, 1), .044, torso, LACE, GOLD, hands=(5.2, 1.0), th=.007, marks=4)
# 치마: 주름진 진홍 속치마, 앞이 트인 검은 겉치마, 뒤로 길게 끌리는 자락
skirt(M, [(1.05, .152, .124), (.93, .195, .168), (.8, .228, .204), (.665, .25, .228)], COAT2, GOLD, [(.69, LACE, .008), (.715, GOLD, .004)], 13, .014)
for k in (1, -1): R = [(1.055, .16, .133, -.004, (22, 179)), (.95, .206, .18, -.012, (30, 179)), (.84, .238, .214, -.018, (40, 179)), (.74, .256, .236, -.024, (54, 179))]; frill(M, R, tw(k), COAT, k, 6, .012, .009, COAT2); piping(M, R, tw(k), GOLD, .006, side=k, out=.013)
TR = [(1.04, .162, .134, -.006, (112, 178)), (.88, .222, .206, -.024, (116, 176)), (.68, .268, .262, -.05, (122, 172)), (.48, .29, .3, -.075, (130, 164)), (.34, .29, .315, -.09, (142, 156))]; tails(M, TR, COAT, edge=COAT2)
for k in (1, -1): piping(M, TR[:-1], tw(k), GOLD, .0055, side=k, hem=False, out=.009)
# 허리 뒤: 깨져 나간 큰 시계판이 날개처럼 선다
dial((0, 1.1, -.215), (0, .12, -1), .235, 'hips', LACE, GOLD, 1.5, (2.5, 4.2), .014)
M.add(tube([V(0, 1.08, -.12), V(0, 1.09, -.21)], .026, 8, GOLD, 'hips'), sub=0)
for a, d in ((.42, .03), (-.3, .035)): q = V(-math.sin(a) * .22, 1.09 + math.cos(a) * (.235 + d), -.245); M.add(tube([q, q + V(.012, .034, 0), q + V(.004, .06, .002)], .02, 4, [GOLD, COAT, LACE][int(abs(a) * 5) % 3], 'hips', flat=.4, taper=[.3, 1, .1]), sub=0)
# 허리에 늘어진 시계 셋과 장부
for k, a0, a1, y in ((1, 30, 78, .93), (-1, 34, 84, .945), (1, 60, 110, .955)): chain(M, [at(1.03 - math.sin(t * pi) * (1.03 - y), .175 + .03 * math.sin(t * pi), .15 + .03 * math.sin(t * pi), -.006, k * (a0 + (a1 - a0) * t), out=.014) for t in np.linspace(0, 1, 8)], 'hips', GOLD, .009, .0028)
dial((.2, .9, .095), (.75, 0, .7), .042, 'bell', LACE, GOLD, hands=(1, 3.4), th=.008, marks=4); M.add(tube([V(.19, 1.02, .08), V(.2, .945, .095)], .006, 5, GOLD, 'bell'), sub=0); dial((.235, .84, .03), (1, 0, .2), .03, 'bell', LACE, STEEL, hands=(4, 2), th=.006, marks=4); M.add(tube([V(.21, 1.0, .03), V(.235, .87, .03)], .004, 4, GOLD, 'bell'), sub=0)
q = rot('y', -.9); c = V(-.215, .93, .07); M.add(boxp(c, (.105, .14, .03), COAT2, 'hips', q), sub=0, bevel=.006, sharp=40); M.add(boxp(c + q @ V(.006, 0, 0), (.1, .128, .034), LACE, 'hips', q), sub=0); M.add(boxp(c + q @ V(0, 0, .016), (.03, .142, .006), GOLD, 'hips', q), sub=0); stud(M, c + q @ V(0, 0, .02), q @ V(0, 0, 1), 'hips', GLOW, .012)
# 다리: 허벅지까지 오는 장화와 금빛 태엽 띠
boots(M, BOOT, GOLD, GOLD, .56, 4)
for s, k in (('L', 1), ('R', -1)): M.add(tube(hoop(LX * k, .585, 0, .079, .086), .01, 6, COAT2, 'leg' + s, up=Y), sub=0); stud(M, (LX * k, .5, .088), (0, 0, 1), 'shin' + s, GOLD, .017); stud(M, (LX * k, .5, .095), (0, 0, 1), 'shin' + s, GLOW, .009)
# 머리: 한쪽이 긴 단발과 왼쪽 어깨 뒤에서 허리까지 땋아 내린 외가닥
S = hair(M, 'swept', .03, .022, 61, -.0, 3, 13, .025, .04)
S([(.07, HB + .23, .07), (.114, HB + .13, .076), (.118, HB + .0, .08), (.112, HB - .09, .094), (.094, HB - .15, .106)], .034); S([(.074, HB + .22, .076), (.121, HB + .12, .084), (.124, HB - .02, .09), (.106, HB - .12, .108)], .013, HAIR3)
S([(-.07, HB + .23, .07), (-.113, HB + .13, .074), (-.115, HB + .03, .08), (-.1, HB - .035, .092)], .028)
P = cr([(.03, HB + .08, -.13), (.075, HB - .02, -.17), (.1, HB - .16, -.2), (.085, HB - .34, -.225), (.1, HB - .52, -.25), (.09, HB - .7, -.25)], 5); w = lambda p: {'h1': 1} if p[1] > HB - .16 else ({'h2': 1} if p[1] < HB - .34 else {'h1': .5, 'h2': .5}); plait(M, P, w, .034, (HAIR, HAIR3, HAIR, HAIR2), (0, 0, -1), .75)
e = P[-1]; M.add(tube([e + V(0, .035, 0), e + V(0, -.02, 0)], .036, 8, GOLD, 'h2'), sub=0); [strand(M, [e, e + V(.014 * i, -.07, -.004), e + V(.026 * i, -.16, .004)], .028, [HAIR, HAIR3, HAIR2][i + 1], 'h2') for i in (-1, 0, 1)]
for u in (.3, .62): c = V(*P[int(len(P) * u)]); M.add(tube([c + Y * .016, c - Y * .016], .035, 8, COAT2, w), sub=0); stud(M, c + V(0, 0, -.034), (0, 0, -1), w, GOLD, .013)
bow(M, V(*P[1]) + V(.012, 0, -.03), 'h1', COAT2, .06, GOLD, (.3, .1, -1), 1.6)
# 비스듬히 얹은 작은 모자와 멈춘 시계, 검은 깃
T = hat(M, [(.112, .252), (.108, .247), (.08, .262), (.068, .27), (.066, .33), (.072, .362), (.066, .368)], COAT2, COAT, (.071, .28, LINE, .011), (.052, .012, .012), .12, 'head', 1.0, .004, 40)
for r, y in ((.111, .251), (.074, .361)): M.add(loop([T(V(math.sin(a) * r, HB + y, math.cos(a) * r - .008)) for a in np.linspace(0, 2 * pi, 29)[:-1]], .0045, .0045, GOLD, 'head', 5), sub=0)
dial(T((.0, HB + .318, .07)), (0, .0, 1), .036, 'head', LACE, GOLD, hands=(0, .0), th=.006, marks=4)
for i in range(3): strand(M, [T((.06, HB + .285, -.02)), T((.1 + i * .012, HB + .345 - i * .02, -.05)), T((.135 + i * .02, HB + .355 - i * .05, -.1)), T((.14 + i * .018, HB + .3 - i * .06, -.15))], .021, [COAT2, LACE, RED][i], 'head', flat=.3)
ears(M, GOLD, .012); [M.add(tube([(.104 * k, HB + .07, 0), (.106 * k, HB + .03, .002), (.106 * k, HB + .008, .002)], .008, 5, GLOW, 'head', taper=[.3, 1.1, .1]), sub=0) for k in (1, -1)]
save(M, 'ottilia', C)
