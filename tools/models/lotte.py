# 로테(모형 기차 제작자): 은회색 물결 단발에 붉은 테를 두른 역장 모자, 모자챙을 도는 작은 기관차. 감색 이중 여밈 외투와 어깨 망토, 붉은 목도리, 선로 무늬 단을 두른 주름치마, 허리의 신호등과 공구 주머니, 톱니 바퀴 장식. 실행: python lotte.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.21, 1.0, .05)), ('h1', 'hips', (-.04, 1.0, -.2)), ('h2', 'h1', (-.06, .72, -.32))]))
C = colors(skin=(0xf6d8c4, .4), hair=(0xb4b8c8, 1), hair2=(0x74788c, .9), hair3=(0xe0e4f0, 1), coat=(0x22304c, .4), coat2=(0xb83c3c, .4), line=(0xe8c878, .7), leath=(0x6c4430, .7), shirt=(0xe8e0d4, .1), pant=(0x20202c, .3), boot=(0x30242c, .9), brass=(0xd8a850, 1), glove=(0x3c2c30, .6), steel=(0xa8b0bc, 1), belt=(0x5c3828, .7), sole=(0x121218, 0), red=(0xc83c3c, .4), glow=(0xff8c5c, .8), gold=(0xecc468, 1), lace=(0xece4dc, .1))
common(M, SHIRT, GLOVE, PANT, .5, True, GLOVE)
JK = [(1.515, .064, .06, -.014), (1.475, .114, .094, -.012), (1.42, .158, .13, -.006), (1.34, .167, .15, -.002), (1.25, .152, .137, -.002), (1.17, .138, .121, -.003), (1.08, .15, .126, -.003)]
v, f = skin([ring((0, y, z), a, b, 28, 2.2) for y, a, b, z in JK], True); M.add(Part(v, outward(v, f), SHIRT, torso), sub=1)
X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1])); P = lambda y, d, o=.012: at(y, X(y, 1), X(y, 2), X(y, 3), d, out=o)
def panel(top, bot, d0, d1, m, edge, o=.013, n=33, w=torso):
    R_ = [np.array([P(top(d) * (1 - t) + bot(d) * t, d, o) for d in np.linspace(d0, d1, n)]) for t in np.linspace(0, 1, 8)]; vs = np.concatenate(R_)
    M.add(Part(vs, [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1)[::-1] for i in range(7) for j in range(n - 1)], m, w), solid=.009, inner=COAT2, sub=1); M.add(tube([q + V(0, .001, 0) for q in list(R_[0]) + list(R_[-1][::-1]) + [R_[0][0]]], .0058, 6, edge, w), sub=0)
# 감색 이중 여밈 외투: 붉은 깃, 두 줄 단추
panel(lambda d: 1.49, lambda d: 1.085, 9, 351, COAT, GOLD, .015, 45)
for k in (1, -1):
    panel(lambda d: 1.488, lambda d: 1.3 + .0035 * abs(d), 9 * k, 34 * k, COAT2, GOLD, .026, 11)
    for i in range(4): stud(M, P(1.29 - i * .055, 21 * k, .024), P(1.29, 21 * k, 1) - P(1.29, 21 * k, 0), torso, GOLD, .013, .006)
for i in range(3): M.add(tube([P(1.29 - i * .055 - .01 * math.cos(math.radians(d * 4)), d, .027) for d in np.linspace(-20, 20, 9)], .004, 5, GOLD, torso), sub=0)
stud(M, P(1.42, -24, .042), (-.4, 0, 1), torso, GOLD, .02)
collar(M, COAT2, GOLD, .05, 34); arms(M, COAT, GOLD, 1.06, .036, COAT2)
for y, m, q in ((1.12, GOLD, .007), (1.095, COAT2, .008), (1.07, GOLD, .007)): sleeve(M, y, m, .087, .005, q, 7)
# 붉은 목도리: 두 번 감고 뒤로 길게 흘린다
for i, (y, a, b) in enumerate(((1.5, .088, .082), (1.468, .104, .095))): M.add(tube([V(math.sin(t) * a, y + .012 * math.sin(t * 2 + i), math.cos(t) * b - .006) for t in np.linspace(0, 2 * pi, 27)], .026, 8, RED, 'chest', up=Y, flat=.7), sub=1)
sw = lambda p: {'chest': ss(1.0, 1.3, p[1]), 'h1': 1 - ss(1.0, 1.3, p[1])} if p[1] > .8 else {'h2': 1}
for k, L in ((1, .62), (-1, .74)):
    q = cr([V(.05 * k, 1.47, -.1), V(.08 * k, 1.33, -.2), V(.07 * k, 1.12, -.245), V(.1 * k, 1.47 - L * .8, -.29), V(.09 * k, 1.47 - L, -.31)], 7); M.add(tube(q, .034, 8, RED, sw, up=V(0, 0, 1), flat=.28), sub=1)
    for i, c in enumerate(q[-9:-2:3]): M.add(tube([c + V(-.036, 0, -.01), c + V(.036, 0, -.01)], .007, 5, GOLD if i % 2 else LACE, sw), sub=0)
    for x in (-.022, 0, .022): tassel(M, q[-1] + V(x, 0, 0), sw, RED, GOLD, .045, .007)
# 어깨 망토: 짧고 각진 두 겹
CP = [(1.49, .105, .09, -.014, 40), (1.44, .2, .15, -.018, 36), (1.34, .238, .19, -.026, 40), (1.24, .25, .206, -.036, 48)]
cape(M, CP, COAT, GOLD, RED, lambda p: {'chest': 1})
epaulet(M, GOLD, COAT2, .034, 7)
# 주름치마: 선로 무늬 단
skirt(M, [(1.09, .155, .128), (.94, .212, .184), (.78, .254, .234), (.6, .286, .272), (.46, .304, .292)], COAT, GOLD, [], 18, .017, RED)
SK = lambda y, d, o: at(y, float(np.interp(y, [.46, .6, .78, .94, 1.09], [.304, .286, .254, .212, .155])), float(np.interp(y, [.46, .6, .78, .94, 1.09], [.292, .272, .234, .184, .128])), 0, d, out=o)
skw = lambda p: tw(1 if p[0] > 0 else -1)(p) if abs(p[0]) > .03 else {'hips': 1}
for y in (.5, .56): M.add(tube([SK(y, d, .022) for d in range(0, 361, 6)], .006, 6, STEEL, skw, up=Y), sub=0)
for d in range(0, 360, 12): M.add(tube([SK(.485, d, .02), SK(.575, d, .02)], .0085, 5, LEATH, skw), sub=0)
M.add(tube([SK(.615, d, .02) for d in range(0, 361, 6)], .004, 5, GOLD, skw, up=Y), sub=0)
belt(M, 1.075, .172, .146); buckle(M, (0, 1.075, .164), torso, GOLD, (.06, .05, .014)); M.add(tube([at(1.03 - .03 * math.cos(math.radians(d - 50)), .196, .17, -.004, d, out=.012) for d in range(0, 361, 12)], .013, 6, LEATH, 'hips', up=Y, flat=.6), sub=1)
pouch(M, V(-.2, .97, .07), LEATH, COAT2, GOLD, (.085, .095, .055), 'hips', -1.1); pouch(M, V(-.17, .97, -.11), LEATH, LEATH, GOLD, (.07, .08, .05), 'hips', -2.2)
# 왼쪽 허리의 손 신호등
c = V(.25, .92, .05); M.add(lathe([(0, -.055), (.036, -.05), (.04, 0), (.036, .04), (.02, .056), (0, .06)], 16, c, mat=COAT, w='bell'), sub=1); stud(M, c + V(.02, -.004, .036), (.4, 0, 1), 'bell', GLOW, .024, .012)
M.add(tube(hoop(c[0], c[1] - .05, c[2], .038, .038), .006, 6, GOLD, 'bell', up=Y), sub=0); M.add(tube([c + V(0, .055 + math.sin(a) * .045, math.cos(a) * .034) for a in np.linspace(0, pi, 13)], .005, 5, GOLD, 'bell', up=V(1, 0, 0)), sub=0)
boots(M, BOOT, COAT2, GOLD, .5, 5)
# 머리: 턱선에서 안으로 말린 물결 단발, 붉은 테 역장 모자
S = hair(M, 'swept', .05, .0, 34, .17, 5, 17, .026)
for k in (1, -1):
    S([(.1 * k, HB + .2, .05), (.138 * k, HB + .08, .066), (.146 * k, HB - .06, .072), (.126 * k, HB - .14, .09), (.096 * k, HB - .155, .104)], .025, HAIR); S([(.12 * k, HB + .14, .04), (.15 * k, HB - .02, .05), (.128 * k, HB - .13, .078)], .012, HAIR3)
HT = V(.015, HB + .215, -.012); T_ = lambda p: (lambda x, y, z: HT + V(x, y - x * .2 , z))(*p)
def ringh(y, r, zz=0, n=33): return [T_((math.sin(a) * r, y, math.cos(a) * r * 1.08 + zz)) for a in np.linspace(0, 2 * pi, n)]
PR = [(0, .128), (.045, .132), (.075, .15), (.1, .152), (.118, .13), (.124, .06), (.125, .004)]
v, f = skin([np.array(ringh(y, r)[:-1]) for y, r in PR], True); M.add(Part(v, outward(v, f), COAT, 'head'), sub=1)
for y, r, m, q in ((.012, .134, RED, .013), (.03, .136, GOLD, .005), (-.004, .133, GOLD, .005), (.1, .154, GOLD, .005)): M.add(tube(ringh(y, r), q, 6, m, 'head', up=Y), sub=0)
BR = [np.array([T_((math.sin(a) * (.13 + w * .055), -.004 - w * .03 * math.cos(a), math.cos(a) * (.14 + w * .06))) for a in np.linspace(-1.15, 1.15, 21)]) for w in (0, .5, 1)]
v = np.concatenate(BR); M.add(Part(v, [(i * 21 + j, i * 21 + j + 1, (i + 1) * 21 + j + 1, (i + 1) * 21 + j) for i in range(2) for j in range(20)], LEATH, 'head'), solid=.008, inner=COAT); M.add(tube(list(BR[2]), .005, 5, GOLD, 'head', up=Y), sub=0)
# 모자 위를 도는 작은 기관차와 객차 둘
def car(c, t, s, m): M.add(tube([c - t * s[2] / 2, c + t * s[2] / 2], s[0] / 2, 4, m, 'head', up=Y), sub=0)
for i, a in enumerate((.75, 1.2, 1.6)):
    c = T_((math.sin(a) * .143, .058, math.cos(a) * .154)); t = V(-math.cos(a), 0, math.sin(a)); m = [RED, GOLD, COAT2][i]; car(c + Y * .012, t, (.042, 0, .052), m); car(c - Y * .004, t, (.03, 0, .058), STEEL)
    for q in (-.017, .017): stud(M, c + t * q - Y * .012 + V(math.sin(a), 0, math.cos(a)) * .016, (math.sin(a), 0, math.cos(a)), 'head', GOLD, .009, .004)
    if i == 0: M.add(tube([c + t * .014 + Y * .024, c + t * .014 + Y * .058], .008, 7, GOLD, 'head'), sub=0); stud(M, c + t * .032 + Y * .012, t, 'head', GLOW, .01, .005)
stud(M, T_((0, .05, .156)), (0, 0, 1), 'head', GOLD, .024, .008); stud(M, T_((0, .05, .164)), (0, 0, 1), 'head', RED, .013, .006)
ears(M, GOLD, .012)
save(M, 'lotte', C)
