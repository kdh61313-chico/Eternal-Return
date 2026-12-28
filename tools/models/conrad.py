# 콘라드(의장대 기수): 상아색 예복과 붉은 어깨띠, 금실 늑골 장식, 깃털 꽂은 높은 군모, 남색 반망토, 흰 장갑, 훈장과 의장용 장화. 실행: python conrad.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.19, 1.0, -.04)), ('h1', 'head', (0, 1.72, -.13)), ('h2', 'h1', (0, 1.55, -.16))]))
C = colors(skin=(0xa86c4c, .5), hair=(0x28202c, 1), hair2=(0x120e18, .8), hair3=(0x6c5c78, 1), coat=(0xf0e8d8, .2), coat2=(0x2c3c70, .4), line=(0xd8a848, .9), leath=(0x5c3c30, .7), shirt=(0xf8f4ec, 0), pant=(0x28345c, .2), boot=(0x1c1a24, 1), brass=(0xd8a848, 1), glove=(0xf8f6f0, .1), steel=(0xd0d8e0, 1), belt=(0xf4f0e4, .4), sole=(0x100e12, 0), red=(0xb8303c, .3), glow=(0x78d0f8, .4), gold=(0xf4cc68, 1), lace=(0xffffff, .1))
common(M, SHIRT, GLOVE, PANT, .54, False, GLOVE)
JK = [(1.515, .07, .066, -.012), (1.485, .112, .092, -.012), (1.44, .172, .128, -.01), (1.35, .182, .154, -.004), (1.24, .162, .14, -.004), (1.13, .15, .125, -.004), (1.03, .164, .136, -.004), (.99, .172, .145, -.004)]
v, f = skin([ring((0, y, z), a, b, 30, 2.2) for y, a, b, z in JK], True); M.add(Part(v, outward(v, f), COAT, torso), sub=1); X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1]))
arms(M, COAT, LINE, 1.02, .008, GOLD); cuffs(M, COAT2, GOLD, GOLD, 1.06, .97); collar(M, COAT2, GOLD, .08, 16)
# 앞섶의 금줄 여섯 단과 단추 세 줄
M.add(tube([at(y, X(y, 1), X(y, 2), X(y, 3), 0, out=.006) for y in np.linspace(1.47, 1.0, 13)], .006, 6, GOLD, torso), sub=0)
for i in range(6):
    y = 1.425 - i * .056; w_ = 40 - i * 3.6
    for q in (.0065, -.0065): M.add(tube([at(y + q + .012 * math.sin(abs(d) / w_ * pi), X(y, 1), X(y, 2), X(y, 3), d, out=.007) for d in np.linspace(-w_, w_, 25)], .0036, 5, GOLD, torso, up=Y), sub=0)
    for k in (1, -1):
        p = at(y, X(y, 1), X(y, 2), X(y, 3), w_ * k, out=.01); n = V(math.sin(math.radians(w_ * k)), 0, math.cos(math.radians(w_ * k))); stud(M, p, n, torso, GOLD, .012, .009); M.add(tube([p + V(0, .016 * math.sin(a), 0) + V(n[2], 0, -n[0]) * .02 * k + V(n[2], 0, -n[0]) * .014 * math.cos(a) for a in np.linspace(0, 2 * pi, 13)], .0034, 5, GOLD, torso, up=n), sub=0)
    stud(M, at(y, X(y, 1), X(y, 2), X(y, 3), 0, out=.01), (0, 0, 1), torso, GOLD, .011, .01)
# 붉은 어깨띠와 훈장
SB = [at(1.47 - .4 * u, X(1.47 - .4 * u, 1), X(1.47 - .4 * u, 2), -.006, -46 + 104 * u, out=.022) for u in np.linspace(0, 1, 19)]; BB = [at(1.47 - .4 * u, X(1.47 - .4 * u, 1), X(1.47 - .4 * u, 2), -.006, -46 - 256 * u, out=.02) for u in np.linspace(0, 1, 31)]
for P_ in (SB, BB): M.add(tube(P_, .033, 8, RED, torso, up=V(0, .8, .6), flat=.2), sub=1); [M.add(tube([p + Y * q for p in P_], .0036, 4, GOLD, torso), sub=0) for q in (.03, -.03)]
c = SB[-1]; stud(M, c, (.8, 0, .6), torso, GOLD, .034, .012); flower(M, c + V(.012, 0, .01), (.8, 0, .6), torso, COAT2, GOLD, .032, 2, 7); tassel(M, c + V(.012, -.03, .012), 'hips', GOLD, GOLD, .11, .018)
for i, (x, m) in enumerate(((.085, RED), (.118, COAT2), (.148, GLOW))): p = V(x, 1.345 - i * .005, .15 - i * .017); n = V(x * 1.6, 0, .9); M.add(boxp(p, (.024, .032, .006), m, 'chest', rot('y', .2 + i * .16)), sub=0); stud(M, p - V(0, .032, -.003), n, 'chest', GOLD, .015, .006); stud(M, p - V(0, .032, -.007), n, 'chest', [GLOW, RED, GOLD][i], .007, .006)
# 어깨 술과 오른 어깨의 꼬임줄
epaulet(M, COAT2, GOLD, .055, 11)
for i, (l, o) in enumerate(((.16, 0), (.22, .012), (.28, .02))): cord(M, cr([V(-.17, 1.475, .03), V(-.19, 1.475 - l, .09 + o), V(-.09, 1.455 - l * .8, .165 + o * .6), V(-.012, 1.43, .135)], 8), torso, [GOLD, LINE, GOLD][i], .0062, 5)
# 왼 어깨 뒤로 넘긴 남색 반망토
H = [(1.5, .1, .088, -.016, 38, 206), (1.465, .2, .15, -.02, 44, 208), (1.38, .232, .186, -.03, 56, 204), (1.22, .25, .222, -.05, 72, 198), (1.02, .262, .25, -.076, 86, 192), (.82, .274, .276, -.1, 96, 186), (.68, .282, .292, -.114, 100, 184)]
def hw(p): u = 1 - ss(.86, 1.14, p[1]); return {'chest': 1 - u, 'cbL': u * .5, 'cdL': u * .5}
rows = [np.array([at(y, a + .008 * math.sin(t * pi * 8) * (1.5 - y), b + .008 * math.sin(t * pi * 8) * (1.5 - y), z, d0 + (d1 - d0) * t) for t in np.linspace(0, 1, 31)]) for y, a, b, z, d0, d1 in H]
v, f = skin(rows, False); M.add(Part(v, [q[::-1] for q in f], COAT2, hw), solid=.013, inner=RED)
for u, r in ((.012, .0075), (.045, .0036), (.058, .0036)): M.add(tube([at(.68 + u, .283, .293, -.113, d, out=.019) for d in np.linspace(101, 183, 27)], r, 5, GOLD, hw, up=Y), sub=0)
for e in (0, -1): M.add(tube(cr([r_[e] + V(r_[e][0], 0, r_[e][2]) * .03 for r_ in rows], 4), .0065, 6, GOLD, hw), sub=0)
# 망토의 문장: 햇살 두른 방패
A = lambda y, i: float(np.interp(y, [h[0] for h in H][::-1], [h[i] for h in H][::-1])); q = math.radians(146); n = V(math.sin(q), 0, math.cos(q)); t = V(n[2], 0, -n[0]); c = at(1.05, A(1.05, 1), A(1.05, 2), A(1.05, 3), 146, out=.026)
for i in range(12): a = i * pi / 6; d = t * math.sin(a) + Y * math.cos(a); leafp(M, c + d * .045, c + d * (.105 if i % 2 else .085), hw, [GOLD, LINE][i % 2], .012, n)
sh = [(-.04, .045), (0, .055), (.04, .045), (.04, -.005), (.022, -.04), (0, -.06), (-.022, -.04), (-.04, -.005)]; v = [c + t * x + Y * y + n * .012 for x, y in sh] + [c + t * x + Y * y for x, y in sh]; M.add(Part(np.array(v), outward(np.array(v) - c, [tuple(range(8)), tuple(range(15, 7, -1))] + [(i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i) for i in range(8)]), LACE, hw), sub=0); M.add(tube([c + t * -.032 + Y * .032 + n * .014, c + t * .028 - Y * .03 + n * .014], .008, 5, RED, hw, flat=.5), sub=0)
# 흰 허리띠, 짧은 자락, 검집, 작은 나팔
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.055, .155, .129), (1.06, .166, .14), (1.11, .16, .134), (1.115, .15, .124)]]); M.add(Part(v, outward(v, f), BELT, torso), sub=1); buckle(M, (0, 1.085, .144), torso, GOLD, (.07, .054, .015)); stud(M, (0, 1.085, .156), (0, 0, 1), torso, RED, .015, .008)
TR = [(1.03, .168, .142, -.004, (30, 178)), (.9, .206, .182, -.014, (38, 177)), (.76, .232, .214, -.028, (52, 176)), (.62, .246, .238, -.044, (72, 174))]; tails(M, TR, COAT, edge=RED)
for k in (1, -1):
    piping(M, TR[:-1], tw(k), GOLD, .0055, side=k, hem=False, out=.009); wave(M, .71, .24, .226, -.034, 66 * k, 168 * k, GOLD, tw(k), .01, 6, .0042, .015)
    for i in range(3): p = at(.94 - i * .06, .2 + i * .01, .176 + i * .014, -.012 - i * .006, 128 * k, out=.018); stud(M, p, (math.sin(2.23) * k, 0, math.cos(2.23)), tw(k), GOLD, .012, .008)
S_ = [V(.2, 1.0, -.02), V(.232, .8, -.12), V(.24, .6, -.26), V(.236, .5, -.36)]; M.add(tube(cr(S_, 5), .019, 8, BOOT, 'bell', flat=.6), sub=0); [M.add(tube([p - V(0, .012, -.007), p + V(0, .012, -.007)], .0235, 8, GOLD, 'bell', flat=.65), sub=0) for p in (S_[0], S_[1], S_[2])]; chain(M, [V(.17, 1.08, .02), V(.205, 1.0, -.02)], 'hips', GOLD, .01, .003)
c = V(-.215, .95, .03); M.add(lathe([(.014, 0), (.014, .05), (.02, .08), (.048, .11), (.044, .11), (.012, .08)], 16, c - V(0, .06, 0), mat=GOLD, w='hips'), sub=0); M.add(tube([c + V(0, -.05 + .03 * math.cos(a), .035 + .035 * math.sin(a)) for a in np.linspace(0, 2 * pi, 17)], .008, 6, BRASS, 'hips', up=V(1, 0, 0)), sub=0); tassel(M, c + V(-.012, -.03, .02), 'hips', RED, GOLD, .08, .013)
# 바지 옆줄, 무릎까지 오는 장화와 박차
stripe(M, RED, .009); stripe(M, GOLD, .004, .98, .58); boots(M, BOOT, GOLD, GOLD, .54, 0)
for s, k in (('L', 1), ('R', -1)):
    x = LX * k; tassel(M, (x, .52, .088), 'leg' + s, GOLD, GOLD, .06, .013); stud(M, (x, .1, -.085), (0, 0, -1), 'foot' + s, GOLD, .016, .02)
    M.add(tube([V(x + math.sin(a) * .07, .535 + .022 * math.cos(a), .0 + math.cos(a) * .08) for a in np.linspace(0, 2 * pi, 25)], .0065, 6, GOLD, 'leg' + s, up=Y), sub=0)
# 짧게 다듬은 머리, 챙 달린 높은 군모와 깃털
S = hair(M, 'swept', .06, .0, 160, .03, 3, 16, .015, .032)
for i, a in enumerate(np.linspace(2.1, 4.18, 9)): S([(math.sin(a) * .104, HB + .12, math.cos(a) * .128), (math.sin(a) * .108, HB + .06, math.cos(a) * .136), (math.sin(a) * .098, HB + .015, math.cos(a) * .132)], .028, [HAIR, HAIR2][i % 2])
T = hat(M, [(.122, .168), (.128, .172), (.124, .2), (.121, .27), (.126, .325), (.132, .343), (.128, .358), (.1, .363)], COAT, COAT2, (.127, .19, COAT2, .02), c=(0, .02, .0), tilt=-.1)
for y, r in ((.216, .1255), (.33, .1295), (.35, .134)): M.add(tube([T(V(math.sin(a) * r, HB + y, math.cos(a) * r * 1.12 - .008)) for a in np.linspace(0, 2 * pi, 37)], .0055, 5, GOLD, 'head', up=Y), sub=0)
v, f = skin([[T(V(math.sin(a) * r, HB + y - .012 * math.cos(a), math.cos(a) * r * 1.12 + z)) for a in np.linspace(-1.15, 1.15, 17)] for r, y, z in ((.12, .176, -.006), (.135, .164, .018), (.142, .146, .034))], False); M.add(Part(v, f, BOOT, 'head'), solid=.008, inner=BOOT); M.add(tube([T(V(math.sin(a) * .143, HB + .146 - .012 * math.cos(a), math.cos(a) * .16 + .035)) for a in np.linspace(-1.15, 1.15, 17)], .0048, 5, GOLD, 'head', up=Y), sub=0)
for i in range(3): M.add(tube([T(V(math.sin(a) * .13, HB + .29 - .045 * (1 - (a / 1.3) ** 2) - i * .017, math.cos(a) * .13 * 1.12 - .002)) for a in np.linspace(-1.3, 1.3, 21)], .0042, 5, GOLD, 'head', up=Y), sub=0)
e = T(V(0, HB + .28, .138)); [leafp(M, e + V(math.sin(a), math.cos(a), 0) * .012, e + V(math.sin(a) * (.05 if i % 2 else .036), math.cos(a) * (.05 if i % 2 else .036), 0), 'head', GOLD, .011, (0, 0, 1)) for i, a in enumerate(np.linspace(0, 2 * pi, 11)[:-1])]; stud(M, e + V(0, 0, .004), (0, 0, 1), 'head', RED, .02, .012); stud(M, e + V(0, 0, .014), (0, 0, 1), 'head', GOLD, .009, .008)
r = T(V(0, HB + .352, .115)); M.add(tube([r - V(0, .03, 0), r + V(0, .02, 0)], .014, 8, GOLD, 'head'), sub=0)
for i in range(13): a = i * 2.4; o = .006 + .024 * math.sqrt(i / 13); h = .16 - .05 * (i / 13); strand(M, [r + V(0, .01, 0), r + V(math.sin(a) * o * .8, h * .5, math.cos(a) * o * .8), r + V(math.sin(a) * o * 1.5, h, math.cos(a) * o * 1.5 - .012), r + V(math.sin(a) * o * 2.2, h * 1.02 + .02 - o, math.cos(a) * o * 2 - .04)], .022, [LACE, RED, LACE, COAT2][i % 4 if i > 4 else 0], 'head')
for k in (1, -1): chain(M, cr([T(V(.128 * k, HB + .19, .0)), V(.116 * k, HB + .08, .02), V(.075 * k, HB - .015, .07), V(0, HB - .03, .105)], 6), 'head', GOLD, .0055, .0018); stud(M, T(V(.13 * k, HB + .195, 0)), (k, 0, 0), 'head', GOLD, .017, .008)
ears(M, GOLD, .008)
save(M, 'conrad', C)
