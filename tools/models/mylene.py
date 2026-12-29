# 밀렌(가면 장인): 먹빛에 보랏빛이 도는 높은 묶음머리와 가지런한 앞머리, 이마 옆에 걸친 금빛 웃는 가면, 겹주름 목깃, 자줏빛 연미복과 층층 치마, 허리에 매단 푸른 가면과 붉은 가면. 실행: python mylene.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.2, 1.0, .05)), ('h1', 'head', (0, 1.98, -.14)), ('h2', 'h1', (0, 1.62, -.24))]))
C = colors(skin=(0xfbe4d8, .3), hair=(0x2c2440, 1), hair2=(0x181428, .9), hair3=(0x9068c8, 1), coat=(0x54305c, .5), coat2=(0x2c1c38, .4), line=(0xe8c470, .8), leath=(0x3c2838, .7), shirt=(0xfaf2ea, .1), pant=(0x241c30, .3), boot=(0x2c2034, .9), brass=(0xe0b458, 1), glove=(0xf4ecf0, .1), steel=(0xd0c8e0, 1), belt=(0x442c44, .7), sole=(0x100c14, 0), red=(0xd84058, .4), glow=(0x5c98e8, .3), gold=(0xf4d078, 1), lace=(0xfcf0f4, .1))
common(M, SHIRT, GLOVE, PANT, .5, True, SKIN)
JK = [(1.515, .062, .058, -.014), (1.475, .112, .092, -.012), (1.43, .152, .122, -.008), (1.35, .166, .148, -.004), (1.25, .15, .134, -.004), (1.17, .137, .119, -.004), (1.08, .15, .124, -.004)]
v, f = skin([ring((0, y, z), a, b, 28, 2.2) for y, a, b, z in JK], True); M.add(Part(v, outward(v, f), SHIRT, torso), sub=1); X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1]))
# 연미복의 몸판: 앞이 V자로 열리고 금빛 단추가 두 줄
rows = [np.array([at(y, X(y, 1) + .009, X(y, 2) + .009, X(y, 3), d0 + (360 - 2 * d0) * t) for t in np.linspace(0, 1, 41)]) for y, d0 in ((1.46, 40), (1.4, 34), (1.32, 25), (1.24, 14), (1.17, 5), (1.08, 5))]
v, f = skin(rows, False); M.add(Part(v, [q[::-1] for q in f], COAT, torso), solid=.012, inner=COAT2)
for e in (0, -1): M.add(tube(cr([r[e] + V(r[e][0], 0, r[e][2]) * .03 for r in rows], 4), .0075, 6, GOLD, torso), sub=0)
for i in range(4):
    y = 1.3 - i * .045
    for k in (1, -1): p = at(y, X(y, 1), X(y, 2), X(y, 3), (34 - i * 5) * k, out=.026); stud(M, p, (.5 * k, 0, 1), torso, GOLD, .012, .009)
    M.add(tube([at(y, X(y, 1), X(y, 2), X(y, 3), d, out=.02 - .008 * (1 - abs(d) / 34)) for d in np.linspace(-30 + i * 5, 30 - i * 5, 9)], .0036, 5, GOLD, torso, up=Y), sub=0)
# 겹주름 목깃 세 단
for j, (y, r0, r1, m) in enumerate(((1.532, .064, .15, LACE), (1.512, .07, .172, SHIRT), (1.492, .078, .186, LACE))):
    A = np.linspace(0, 2 * pi, 97); v, f = skin([[V(math.sin(a) * r, y + (.013 * (r - r0) / (r1 - r0)) * math.sin(a * 18 + j * 1.6) - (r - r0) * .22, math.cos(a) * r * .94 - .012) for a in A] for r in np.linspace(r0, r1, 4)], False); M.add(Part(v, f, m, 'chest'), solid=.004, inner=m)
    M.add(tube([V(math.sin(a) * r1, y + .013 * math.sin(a * 18 + j * 1.6) - (r1 - r0) * .22, math.cos(a) * r1 * .94 - .012) for a in A], .0034, 4, GOLD if j != 1 else COAT, 'chest', up=Y), sub=0)
bow(M, (0, 1.462, .172), 'chest', RED, .046, GOLD, tail=1.5)
# 부푼 어깨 소매와 긴 장갑
puff(M, COAT, GOLD, 1.26, .1); cuffs(M, COAT2, GOLD, GOLD, 1.1, 1.0)
for s, k in (('L', 1), ('R', -1)): bow(M, (.2 * k, 1.262, .06), 'arm' + s, RED, .024, GOLD, n=(.6 * k, 0, 1), tail=.8)
# 허리 장식과 가면 둘
belt(M, 1.085, .156, .13); buckle(M, (0, 1.085, .148), torso, GOLD, (.055, .046, .013))
def mask(c, n, w, m, k_, mood):
    n = np.array(n, float); n /= np.linalg.norm(n); t = np.cross(Y, n); t /= np.linalg.norm(t); u = np.cross(n, t); P = lambda x, y, o=0.0: np.array(c) + (t * x + u * y) * k_ + n * (o + .028 * (1 - (x / .05) ** 2 * .6 - (y / .07) ** 2 * .5)) * k_
    R = [[P(math.sin(a) * .048 * q, math.cos(a) * (.064 if math.cos(a) > 0 else .072) * q) for a in np.linspace(0, 2 * pi, 25)[:-1]] for q in (1, .7, .35, .02)]
    v, f = skin([np.array(r) for r in R], True); M.add(Part(v, [q[::-1] for q in f], m, w), solid=.006 * k_, inner=COAT2)
    M.add(tube([P(math.sin(a) * .049, math.cos(a) * (.065 if math.cos(a) > 0 else .073), .002) for a in np.linspace(0, 2 * pi, 33)], .004 * k_, 5, GOLD, w, up=n), sub=0)
    for s in (1, -1):
        e = {'joy': [(-.013, -.002), (0, .008), (.013, -.002)], 'sad': [(-.013, .006), (0, -.002), (.013, -.006)], 'rage': [(-.013, -.006), (0, .001), (.013, .01)]}[mood]; M.add(tube([P(s * .02 + x * s, .014 + y, .006) for x, y in e], .0058 * k_, 6, COAT2, w, up=n), sub=0)
        b = {'joy': .006, 'sad': -.008, 'rage': .012}[mood]; M.add(tube([P(s * .008, .031 - b * .6, .005), P(s * .034, .031 + b * .6, .005)], .0034 * k_, 5, GOLD, w, up=n), sub=0)
    q = {'joy': -.014, 'sad': .012, 'rage': .003}[mood]; M.add(tube([P(x, -.032 + q * (1 - (x / .02) ** 2), .007) for x in np.linspace(-.02, .02, 9)], .0052 * k_, 6, RED if mood != 'rage' else COAT2, w, up=n), sub=0)
    if mood == 'sad': stud(M, P(.022, -.012, .006), n, w, LACE, .006 * k_, .006)
mask((.205, .955, .1), (.8, 0, .7), 'bell', GLOW, 1.15, 'sad'); mask((-.2, .95, .1), (-.8, 0, .7), 'hips', RED, 1.15, 'rage')
for k, w in ((1, 'bell'), (-1, 'hips')): chain(M, [V(.165 * k, 1.075, .06), V(.21 * k, 1.03, .11)], w, GOLD, .008, .0026); tassel(M, (.21 * k, .87, .115), w, GOLD, GOLD, .08, .012)
# 세 겹 치마와 연미복 뒷자락
skirt(M, [(1.06, .15, .124), (.95, .19, .162), (.83, .236, .21), (.73, .264, .24)], SHIRT, LACE, [(.76, LACE, .007)], 14, .018)
skirt(M, [(1.065, .16, .134), (.96, .216, .188), (.87, .254, .228), (.815, .272, .246)], COAT, GOLD, [(.845, GOLD, .005)], 14, .012)
TR = [(1.06, .162, .136, -.004, (58, 178)), (.92, .212, .19, -.016, (66, 178)), (.74, .254, .236, -.034, (78, 177)), (.54, .284, .272, -.056, (96, 176)), (.36, .3, .296, -.076, (118, 175))]; tails(M, TR, COAT, edge=RED)
for k in (1, -1):
    piping(M, TR[:-1], tw(k), GOLD, .006, side=k, hem=False, out=.009); wave(M, .47, .292, .282, -.064, 108 * k, 172 * k, GOLD, tw(k), .013, 5, .0046, .015); wave(M, .62, .272, .258, -.046, 90 * k, 172 * k, HAIR3, tw(k), .01, 6, .0036, .015)
    for i in range(3): p = at(.98 - i * .07, .194 + i * .02, .17 + i * .02, -.01 - i * .008, 142 * k, out=.018); stud(M, p, (math.sin(2.48) * k, 0, math.cos(2.48)), tw(k), GOLD, .013, .009)
# 허벅지 띠와 굽 높은 긴 장화
boots(M, BOOT, GOLD, GOLD, .56, 5)
for s, k in (('L', 1), ('R', -1)): M.add(tube(hoop(LX * k, .72, .004, .084, .092), .009, 6, COAT, 'leg' + s, up=Y, flat=.6), sub=0); bow(M, (LX * k + .03 * k, .72, .094), 'leg' + s, RED, .024, GOLD, n=(.3 * k, 0, 1), tail=.9)
# 머리: 가지런한 앞머리, 볼 옆 머리채, 높이 묶어 길게 떨어지는 뒷머리
S = hair(M, 'blunt' if False else 'part', .03, .006, 160, .01, 3, 14, .02)
for x in np.linspace(-.078, .078, 9): S([(x * .7, HB + .262, .075), (x * .95, HB + .215, .135), (x * 1.06, HB + .16, .146), (x * 1.08, HB + .125 + abs(x) * .1, .14)], .021, HAIR if abs(x) > .01 else HAIR3)
for k in (1, -1):
    S([(.07 * k, HB + .25, .05), (.114 * k, HB + .17, .078), (.122 * k, HB + .06, .082), (.116 * k, HB - .04, .092), (.112 * k, HB - .12, .1)], .026, HAIR); S([(.076 * k, HB + .245, .056), (.12 * k, HB + .15, .084), (.127 * k, HB + .04, .09), (.12 * k, HB - .07, .1), (.108 * k, HB - .15, .106)], .012, HAIR3)
t0 = V(0, HB + .275, -.115); M.add(lathe([(0, -.02), (.036, -.016), (.042, .004), (.036, .02), (0, .024)], 16, t0 + V(0, .0, 0), mat=GOLD, w='head'), sub=0, sharp=40); hb = lambda p: {'head': 1} if p[1] > HB + .2 else ({'h1': 1} if p[1] > HB - .08 else {'h1': .3, 'h2': .7})
for i in range(13):
    a = i * 2 * pi / 13; s, c = math.sin(a), math.cos(a); L = .62 + .07 * (i * 5 % 4) / 3
    S([t0 + V(s * .018, .01, c * .018), t0 + V(s * .05, .07, c * .04 - .03), t0 + V(s * .078, .02, c * .05 - .105), t0 + V(s * .092, -.16, c * .06 - .15), t0 + V(s * .1 + .012 * (-1) ** i, -.36, c * .062 - .15), t0 + V(s * .07, -L, c * .05 - .125)], .034, [HAIR, HAIR2, HAIR, HAIR3][i % 4], hb)
bow(M, t0 + V(0, .006, .045), 'head', RED, .055, GOLD, n=(0, .4, 1), tail=.6)
# 이마 오른쪽 위에 비껴 쓴 금빛 웃는 가면과 깃털
mask((-.092, HB + .232, .078), (-.72, .42, .62), 'head', GOLD, 1.3, 'joy')
for i, (l, m) in enumerate(((.17, RED), (.2, COAT), (.15, HAIR3))): d = V(-.35 - .28 * i, .9 - .12 * i, -.25); d /= np.linalg.norm(d); b = V(-.108, HB + .285, .03); leafp(M, b, b + d * l, 'head', m, .026, V(.3, .2, 1)); M.add(tube([b, b + d * l * .92], .0028, 4, GOLD, 'head'), sub=0)
ears(M, GOLD, .012)
for k in (1, -1): chain(M, [V(.108 * k, HB + .055, 0), V(.11 * k, HB - .004, .004)], 'head', GOLD, .006, .002); stud(M, (.11 * k, HB - .012, .004), (0, -1, 0), 'head', [RED, GLOW][k > 0], .011, .02)
save(M, 'mylene', C)
