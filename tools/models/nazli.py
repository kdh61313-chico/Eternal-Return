# 나즐리(그림자극 연출가): 먹보라 긴 머리를 한쪽으로 땋아 내리고 금빛 초승달과 오림 장식 비녀를 꽂았다. 가지색 짧은 저고리와 어깨에서 흐르는 비치는 막 같은 숄, 오려 낸 인물 무늬가 도는 겹치마, 허리의 막대 인형 셋과 작은 등. 실행: python nazli.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.2, 1.0, .05)), ('h1', 'head', (-.1, 1.62, .0)), ('h2', 'h1', (-.13, 1.38, .1))]))
C = colors(skin=(0xe8c0a0, .4), hair=(0x3c2c58, 1), hair2=(0x20183c, .9), hair3=(0x7c5cb0, 1), coat=(0x4c2c64, .5), coat2=(0xe0a050, .4), line=(0xf0cc84, .7), leath=(0x4c3038, .7), shirt=(0x20182c, .3), pant=(0x1c1628, .3), boot=(0x2c1c30, .9), brass=(0xe0b058, 1), glove=(0x20182c, .5), steel=(0xc8c0dc, 1), belt=(0x8c3c50, .5), sole=(0x100c18, 0), red=(0xb84860, .5), glow=(0xffb858, .8), gold=(0xf0c868, 1), lace=(0x8c70b8, .3))
common(M, SHIRT, GLOVE, PANT, .5, True, GLOVE)
JK = [(1.515, .062, .058, -.014), (1.475, .11, .09, -.012), (1.42, .154, .125, -.006), (1.34, .163, .146, -.002), (1.25, .148, .133, -.002), (1.17, .134, .117, -.003), (1.08, .146, .122, -.003)]
v, f = skin([ring((0, y, z), a, b, 28, 2.2) for y, a, b, z in JK], True); M.add(Part(v, outward(v, f), SHIRT, torso), sub=1)
X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1])); P = lambda y, d, o=.012: at(y, X(y, 1), X(y, 2), X(y, 3), d, out=o)
def panel(top, bot, d0, d1, m, edge, o=.013, n=33, w=torso):
    R_ = [np.array([P(top(d) * (1 - t) + bot(d) * t, d, o) for d in np.linspace(d0, d1, n)]) for t in np.linspace(0, 1, 8)]; vs = np.concatenate(R_)
    M.add(Part(vs, [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1)[::-1] for i in range(7) for j in range(n - 1)], m, w), solid=.009, inner=RED, sub=1); M.add(tube([q + V(0, .001, 0) for q in list(R_[0]) + list(R_[-1][::-1]) + [R_[0][0]]], .0058, 6, edge, w), sub=0)
# 여미지 않은 짧은 저고리: 앞이 둥글게 벌어진다
panel(lambda d: 1.49, lambda d: 1.17 + .1 * max(0, math.cos(math.radians(d))) ** 2, 20, 340, COAT, GOLD, .015, 41)
for k in (1, -1):
    for i in range(5): y = 1.42 - i * .052; flower(M, P(y, (25 + i * 1.5) * k, .03), (.35 * k, 0, 1), torso, [GOLD, COAT2][i % 2], GLOW, .016, 1, 6)
for i in range(4): M.add(tube([P(1.4 - i * .04 - .016 * math.cos(math.radians(d * 4)), d, .008) for d in np.linspace(-19, 19, 9)], .0036, 5, [GOLD, COAT2][i % 2], torso), sub=0)
stud(M, (0, 1.46, .1), (0, .2, 1), 'chest', GOLD, .02); stud(M, (0, 1.461, .107), (0, .2, 1), 'chest', GLOW, .012); collar(M, COAT, GOLD, .045, 40)
arms(M, COAT, GOLD, 1.06, .045, COAT2)
for y, m, q in ((1.36, GOLD, .006), (1.3, COAT2, .008), (1.12, GOLD, .006)): sleeve(M, y, m, .08 if y > 1.2 else .09, .0045, q, 9)
# 어깨에서 흐르는 비치는 숄: 왼쪽 어깨를 감싸고 등을 지나 오른팔 뒤로
SH = [(1.5, .11, .1, -.016, 30, 300), (1.45, .2, .15, -.02, 34, 292), (1.34, .24, .19, -.028, 44, 280), (1.18, .256, .22, -.044, 58, 268), (1.0, .262, .24, -.064, 74, 256), (.82, .262, .25, -.086, 92, 246)]
def hw(p): u = 1 - ss(.9, 1.16, p[1]); s = 'L' if p[0] > 0 else 'R'; return {'chest': 1 - u, 'cb' + s: u * .5, 'hips': u * .5}
rows = [np.array([at(y - .02 * math.sin(t * pi * 11) * (i == 5), a + .01 * math.sin(t * pi * 10) * (1.5 - y), b + .01 * math.sin(t * pi * 10) * (1.5 - y), z, d0 + (d1 - d0) * t) for t in np.linspace(0, 1, 45)]) for i, (y, a, b, z, d0, d1) in enumerate(SH)]
v, f = skin(rows, False); M.add(Part(v, [q[::-1] for q in f], LACE, hw), solid=.007, inner=COAT2)
A = lambda y, i: float(np.interp(y, [h[0] for h in SH][::-1], [h[i] for h in SH][::-1]))
M.add(tube(list(rows[5]), .007, 6, GOLD, hw, up=Y), sub=0); M.add(tube([q + V(0, .045, 0) for q in rows[5]], .004, 5, COAT, hw, up=Y), sub=0); [M.add(tube(cr([r[e] for r in rows], 4), .0055, 6, GOLD, hw), sub=0) for e in (0, -1)]
for i, d in enumerate(range(100, 246, 16)): p = at(.8, .262, .25, -.088, d, out=.004); tassel(M, p, hw, [COAT, RED][i % 2], GOLD, .055, .009)
# 오려 낸 그림: 숄에 달, 새, 사람 옆모습
def cut(y, d, pts, m, s_=1.0):
    q = math.radians(d); n = V(math.sin(q), 0, math.cos(q)); t = V(math.cos(q), 0, -math.sin(q)); c = at(y, A(y, 1), A(y, 2), A(y, 3), d, out=.018); v = [c + (t * a + Y * b) * s_ + n * .003 for a, b in pts] + [c + n * .003]; k = len(pts); M.add(Part(np.array(v), [(i, (i + 1) % k, k) for i in range(k)], m, hw), solid=.004, inner=m)
moon = [(math.sin(a) * .05, math.cos(a) * .05) for a in np.linspace(.5, 5.2, 14)] + [(.018 + math.sin(a) * .036, math.cos(a) * .036) for a in np.linspace(5.0, .7, 12)]
bird = [(-.07, .03), (-.03, .034), (0, .008), (.03, .038), (.075, .036), (.036, .004), (.02, -.02), (.034, -.044), (0, -.03), (-.034, -.044), (-.018, -.016), (-.034, .008)]
folk = [(-.02, -.07), (-.034, -.02), (-.05, .012), (-.026, .008), (-.016, .034), (-.02, .06), (0, .078), (.02, .06), (.016, .034), (.05, .046), (.03, .012), (.028, -.02), (.04, -.07)]
for y, d, g, m, s_ in ((1.28, 90, bird, COAT, 1.1), (1.08, 120, folk, COAT, 1.25), (1.06, 160, bird, RED, 1.15), (1.3, 160, moon, GOLD, 1.3), (1.08, 200, folk, RED, 1.25), (1.26, 220, bird, COAT, 1.1), (.98, 236, bird, COAT, .9), (.95, 142, bird, COAT, .85), (.95, 180, folk, COAT, .95)): cut(y, d, g, m, s_)
# 겹치마: 먹빛 속치마, 가지색 겉치마, 앞이 트이고 등불빛 단
skirt(M, [(1.06, .152, .124), (.92, .206, .178), (.72, .25, .232), (.5, .284, .27), (.34, .3, .29)], SHIRT, COAT2, [(.37, GOLD, .005), (.41, RED, .008)], 10, .014)
TR = [(1.07, .162, .134, -.004, (22, 178)), (.92, .216, .188, -.01, (30, 178)), (.74, .256, .236, -.018, (40, 177)), (.56, .284, .266, -.026, (52, 176)), (.44, .298, .282, -.03, (62, 176))]
TA = lambda y, i: float(np.interp(y, [h[0] for h in TR][::-1], [h[i] for h in TR][::-1]))
for k in (1, -1):
    frill(M, TR, tw(k), COAT, k, 5, .012, .009, RED); piping(M, TR, tw(k), GOLD, .007, side=k, out=.012)
    for j, (y, m) in enumerate(((.49, COAT2), (.53, GOLD), (.56, COAT2))): M.add(tube([at(y, TA(y, 1), TA(y, 2), TA(y, 3), d * k, out=.02) for d in np.linspace(60, 175, 22)], .0045, 5, m, tw(k), up=Y), sub=0)
    for i, d in enumerate((74, 96, 118, 140, 162)):
        q = math.radians(d * k); y = .68; n = V(math.sin(q), 0, math.cos(q)); t = V(math.cos(q), 0, -math.sin(q)); c = at(y, TA(y, 1), TA(y, 2), TA(y, 3), d * k, out=.026); g = [folk, bird][i % 2]; v = [c + (t * a + Y * b) * 1.2 for a, b in g] + [c]; K = len(g); M.add(Part(np.array(v), [(u, (u + 1) % K, K) for u in range(K)], [COAT2, GOLD][i % 2], tw(k)), solid=.005, inner=COAT2)
belt(M, 1.075, .168, .142); buckle(M, (0, 1.075, .16), torso, GOLD, (.056, .046, .013)); M.add(tube([at(1.035 - .025 * math.cos(math.radians(d + 40)), .19, .164, -.004, d, out=.012) for d in range(0, 361, 12)], .012, 6, COAT2, 'hips', up=Y, flat=.6), sub=1)
# 허리춤의 막대 인형 셋
for i, (d, m) in enumerate(((-52, COAT2), (-74, RED), (-96, LACE))):
    q = math.radians(d); c = at(.93, .21, .185, -.004, d, out=.04); n = V(math.sin(q), 0, math.cos(q)); t = V(math.cos(q), 0, -math.sin(q)); M.add(tube([c + Y * .13, c - Y * .16], .005, 5, LEATH, 'hips'), sub=0); v = [c + (t * a + Y * b) * 1.05 + n * .006 for a, b in folk] + [c + n * .006]; K = len(folk); M.add(Part(np.array(v), [(u, (u + 1) % K, K) for u in range(K)], m, 'hips'), solid=.007, inner=m); stud(M, c + Y * .055 + n * .014, n, 'hips', GOLD, .007, .003)
# 왼쪽 허리의 작은 등
c = V(.24, .93, .05); M.add(lathe([(0, -.05), (.03, -.046), (.036, 0), (.03, .046), (0, .05)], 14, c, mat=GLOW, w='bell'), sub=1)
for i in range(6): a = i * pi / 3; M.add(tube([c + V(math.sin(a) * .032, -.05, math.cos(a) * .032), c + V(math.sin(a) * .039, 0, math.cos(a) * .039), c + V(math.sin(a) * .032, .05, math.cos(a) * .032)], .0036, 5, GOLD, 'bell'), sub=0)
for y in (-.052, .052): M.add(tube(hoop(c[0], c[1] + y, c[2], .033, .033), .007, 6, GOLD, 'bell', up=Y), sub=0)
M.add(tube([c + V(0, .055 + math.sin(a) * .035, math.cos(a) * .028) for a in np.linspace(0, pi, 13)], .0045, 5, GOLD, 'bell', up=V(1, 0, 0)), sub=0); tassel(M, c - Y * .055, 'bell', RED, GOLD, .07, .011)
boots(M, BOOT, COAT, GOLD, .5, 4)
# 머리: 옆으로 쓸어내린 앞머리, 한쪽으로 굵게 땋아 앞으로 넘긴 머리, 초승달 비녀
S = hair(M, 'swept', .06, .0, 47, .03, 4, 15, .024)
S([(.1, HB + .22, .05), (.134, HB + .1, .07), (.128, HB - .06, .085), (.1, HB - .2, .1), (.085, HB - .3, .12)], .022, HAIR); S([(.112, HB + .16, .06), (.138, HB + .02, .076), (.116, HB - .14, .098)], .012, HAIR3)
bw = lambda p: {'h1': 1} if p[1] > HB - .22 else {'h2': 1}
pts = cr([V(-.05, HB + .02, -.12), V(-.13, HB - .02, -.07), V(-.165, HB - .12, .03), V(-.15, HB - .26, .13), V(-.13, HB - .42, .17), V(-.12, HB - .58, .165), V(-.115, HB - .7, .16)], 6); plait(M, pts, bw, .046, (HAIR, HAIR3, HAIR, HAIR2), end=.6)
for i in (12, 20, 28): c = pts[i]; M.add(tube([c + V(math.sin(a) * .05, .0, math.cos(a) * .05) for a in np.linspace(0, 2 * pi, 19)], .007, 6, GOLD, bw, up=Y), sub=0); flower(M, c + V(-.01, 0, .056), (0, 0, 1), bw, COAT2, GLOW, .02, 2, 6)
tassel(M, pts[-1], 'h2', HAIR3, GOLD, .1, .02)
hc = V(.085, HB + .235, -.03)
for m, r0, r1, o in ((GOLD, .085, .062, .026),):
    out = [hc + V(.03, math.cos(a) * r0, math.sin(a) * r0) for a in np.linspace(.6, 5.7, 26)]; inn = [hc + V(.03, o + math.cos(a) * r1, math.sin(a) * r1) for a in np.linspace(.85, 5.43, 26)]; K = 26; M.add(Part(np.array(out + inn), [(i, i + 1, K + i + 1, K + i) for i in range(K - 1)], m, 'head'), solid=.012, inner=m)
B = hug(M, .225, .1); chain(M, [B(a, .02) for a in np.linspace(-1.1, 1.1, 13)], 'head', GOLD, .008, .0022); [tassel(M, B(a, .02), 'head', GOLD, GLOW, .03, .005) for a in (-.6, -.3, 0, .3, .6)]
for i, m in enumerate((COAT2, RED, LACE)): leafp(M, hc + V(.03, .02, -.03), hc + V(.05 + .012 * i, .15 - .04 * i, -.12 - .02 * i), 'head', m, .02, V(1, 0, .2))
ears(M, GLOW, .014)
save(M, 'nazli', C)
