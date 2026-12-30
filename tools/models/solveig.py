# 솔베이그(지진 기록관): 잿빛 라벤더 긴 머리를 한쪽으로 땋아 내리고, 청록 먹빛 긴 외투 위로 붉은 파형이 그려진 기록지 띠를 어깨에서 허리까지 감았다. 허리의 진자, 가슴의 둥근 계기, 머리의 바늘 비녀. 실행: python solveig.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.19, 1.0, .08)), ('h1', 'head', (.1, 1.7, -.08)), ('h2', 'h1', (.15, 1.45, .02))]))
C = colors(skin=(0xf8e0d4, .4), hair=(0xb0a8c4, 1), hair2=(0x746c90, .9), hair3=(0xe0dcf0, 1), coat=(0x24444a, .5), coat2=(0x142a32, .4), line=(0xe8c078, .7), leath=(0x4c3c38, .7), shirt=(0xf2ede0, .1), pant=(0x1c242c, .3), boot=(0x20262c, .9), brass=(0xdcb058, 1), glove=(0x2c3438, .7), steel=(0xc8dcd8, 1), belt=(0x3c2c2c, .6), sole=(0x12161a, 0), red=(0xe84c40, .4), glow=(0x90dcc8, .5), gold=(0xf0c868, 1), lace=(0xf6f0e2, .1))
common(M, SHIRT, GLOVE, PANT, .5, True, SKIN)
JK = [(1.515, .062, .058, -.014), (1.475, .112, .092, -.012), (1.43, .152, .122, -.008), (1.35, .165, .148, -.004), (1.25, .149, .134, -.004), (1.17, .136, .118, -.004), (1.07, .152, .126, -.004)]
v, f = skin([ring((0, y, z), a, b, 28, 2.2) for y, a, b, z in JK], True); M.add(Part(v, outward(v, f), COAT, torso), sub=1); X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1]))
P = lambda y, d, o=.012: at(y, X(y, 1), X(y, 2), X(y, 3), d, out=o)
# 앞섶: 흰 가슴받이와 두 줄 단추, 금줄
for k in (1, -1):
    M.add(tube(cr([P(1.5, 10 * k), P(1.44, 24 * k), P(1.34, 26 * k), P(1.2, 20 * k), P(1.08, 16 * k)], 5), .0065, 6, GOLD, torso, up=Y), sub=0)
    for y in (1.41, 1.35, 1.29, 1.23, 1.17): p = P(y, 17 * k, .016); n = at(y, 1, 1, 0, 17 * k); n[1] = 0; stud(M, p, n, torso, GOLD, .0105, .009)
for i in range(6): y = 1.43 - i * .055; M.add(tube([P(y, d, .008) for d in np.linspace(-15, 15, 7)], .0036, 4, LACE, torso, up=Y), sub=0)
collar(M, COAT2, GOLD, .068, 24); bow(M, (0, 1.475, .098), 'chest', RED, .045, GOLD, tail=1.1)
# 어깨에서 허리로 감은 기록지 띠와 붉은 파형
B = [P(1.47, -58, .02), P(1.4, -34, .03), P(1.32, -6, .034), P(1.24, 26, .032), P(1.17, 58, .028), P(1.12, 96, .026), P(1.11, 140, .026), P(1.16, 186, .026), P(1.26, 222, .026), P(1.38, 258, .024), P(1.47, 290, .02)]; B = cr(B, 6)
nrm = lambda p: (lambda q: q / max(1e-6, np.linalg.norm(q)))(np.array([p[0], 0, p[2]]))
rows = []
for i, p in enumerate(B):
    t = B[min(i + 1, len(B) - 1)] - B[max(i - 1, 0)]; t /= np.linalg.norm(t); u = np.cross(nrm(p), t); u /= np.linalg.norm(u); rows.append(np.array([p + u * w for w in (-.034, -.017, 0, .017, .034)]))
v, f = skin(rows, False); M.add(Part(v, f, SHIRT, torso), solid=.006, inner=LACE, sub=0)
for e in (0, 4): M.add(tube([r[e] + nrm(r[e]) * .005 for r in rows], .0036, 5, GOLD, torso), sub=0)
z = []
for i, r in enumerate(rows): h = (.9 if i % 2 else -.9) * (.25 + .75 * abs(math.sin(i * 1.3))); c = r[2] + (r[4] - r[2]) * h; z.append(c + nrm(c) * .01)
M.add(tube(z, .0046, 5, RED, torso), sub=0)
# 어깨 망토 두 겹: 청록 바탕, 끝단의 떨림 무늬
CP = [(1.49, .1, .09, -.016), (1.45, .186, .146, -.016), (1.38, .232, .186, -.018), (1.29, .252, .214, -.022)]
cape(M, [np.array([at(y, a, b, z_, d) for d in np.linspace(38, 322, 31)]) for y, a, b, z_ in CP], COAT2, GOLD, RED) if False else None
rows = [np.array([at(y, a + .005 * math.sin(d * .2) * (1.49 - y) * 4, b + .005 * math.sin(d * .2) * (1.49 - y) * 4, z_, d) for d in np.linspace(40, 320, 41)]) for y, a, b, z_ in CP]
sw = lambda p: {'chest': .75, 'arm' + ('L' if p[0] > 0 else 'R'): .25} if abs(p[0]) > .12 else {'chest': 1}
v, f = skin(rows, False); M.add(Part(v, [q[::-1] for q in f], COAT2, sw), solid=.01, inner=RED)
M.add(tube([q + nrm(q) * .012 for q in rows[-1]], .0065, 6, GOLD, sw, up=Y), sub=0)
M.add(tube([at(1.325 + (.014 if i % 2 else -.014) * abs(math.sin(i * .9)), .247, .206, -.021, d, out=.017) for i, d in enumerate(np.linspace(48, 312, 67))], .0042, 5, GLOW, sw, up=Y), sub=0)
for k in (1, -1): stud(M, at(1.468, .13, .108, -.015, 40 * k, out=.012), (k * .6, .3, 1), 'chest', GOLD, .02, .012); stud(M, at(1.468, .13, .108, -.015, 40 * k, out=.022), (k * .6, .3, 1), 'chest', RED, .011, .008)
chain(M, cr([at(1.462, .13, .108, -.015, d, out=.024) - Y * (.03 * math.sin((d + 38) / 76 * pi)) for d in np.linspace(-38, 38, 7)], 3), 'chest', GOLD, .008, .0026)
arms(M, COAT, GOLD, 1.12, .008); cuffs(M, COAT2, GOLD, GOLD, 1.1, .965)
for s, k in (('L', 1), ('R', -1)): M.add(tube(hoop(AX * k, 1.085, -.012, .064, .067), .0055, 6, RED, 'fore' + s, up=Y), sub=0)
# 외투 자락: 앞이 트이고 뒤로 길게, 안감은 붉은색
TR = [(1.055, .158, .132, -.004, (20, 178)), (.92, .204, .18, -.012, (26, 178)), (.74, .242, .222, -.026, (34, 177)), (.52, .272, .26, -.044, (44, 176)), (.32, .292, .288, -.06, (56, 175))]; tails(M, TR, COAT, edge=RED)
for k in (1, -1): piping(M, TR[:-1], tw(k), GOLD, .0055, side=k, hem=False, out=.009); wave(M, .44, .282, .274, -.052, 62 * k, 172 * k, GLOW, tw(k), .02, 9, .0046, .015); wave(M, .39, .287, .28, -.056, 64 * k, 172 * k, GOLD, tw(k), .008, 12, .0034, .015)
skirt(M, [(1.06, .15, .122), (.95, .18, .152), (.84, .204, .18), (.78, .212, .19)], COAT2, GOLD, [(.805, GLOW, .0045)], 11, .012)
# 허리띠, 둥근 계기, 매달린 진자, 기록지 두루마리
belt(M, 1.08, .156, .13); buckle(M, (0, 1.08, .148), torso, GOLD, (.05, .044, .013))
c = V(-.135, 1.06, .1); n = V(-.8, 0, .7); n /= np.linalg.norm(n); stud(M, c, n, 'hips', GOLD, .042, .016); stud(M, c + n * .01, n, 'hips', SHIRT, .034, .01); t_ = np.cross(Y, n); M.add(tube([c + n * .021, c + n * .021 + Y * .024 + t_ * .012], .0036, 4, RED, 'hips'), sub=0)
c = V(.19, 1.03, .08); chain(M, [c, c - Y * .15], 'bell', GOLD, .008, .0028); M.add(lathe([(0, -.075), (.016, -.05), (.036, -.008), (.032, .012), (.012, .026), (0, .028)], 16, c - Y * .19, mat=STEEL, w='bell'), sub=0); M.add(tube(hoop(c[0], c[1] - .197, c[2], .036, .036), .0045, 6, GOLD, 'bell', up=Y), sub=0)
for i, y in enumerate((1.02, .985)): p = at(y, .19, .165, -.006, -92 - i * 6, out=.022); M.add(tube([p - V(0, 0, .06), p + V(0, 0, .06)], .019, 10, SHIRT, 'hips'), sub=0); [M.add(tube(hoop(0, 0, 0, .0, .0) if False else [p + V(0, 0, q), p + V(0, 0, q * 1.12)], .023, 10, [GOLD, RED][i], 'hips'), sub=0) for q in (-.056, .056)]
boots(M, BOOT, COAT, GOLD, .52, 4)
for k, s in ((1, 'L'), (-1, 'R')): M.add(tube(hoop(LX * k, .5, .002, .073, .078), .006, 6, RED, 'shin' + s, up=Y, flat=.7), sub=0)
# 머리: 넘긴 앞머리와 뒷머리, 왼쪽 어깨 앞으로 내린 굵은 땋은 머리, 떨린 바늘 비녀
S = hair(M, 'part', .035, .012, 96, .01, 3, 13, .022)
for k in (1, -1): S([(.078 * k, HB + .245, .048), (.118 * k, HB + .15, .08), (.122 * k, HB + .06, .09), (.108 * k, HB - .03, .102), (.096 * k, HB - .1, .104)], .025, HAIR); S([(.092 * k, HB + .17, .085), (.112 * k, HB + .07, .1), (.1 * k, HB - .02, .11)], .014, HAIR3)
hb = lambda p: {'head': 1} if p[1] > HB + .03 else ({'h1': 1} if p[1] > 1.45 else {'h1': .25, 'h2': .75})
plait(M, cr([V(.06, HB + .1, -.105), V(.115, HB + .02, -.075), V(.155, HB - .07, -.01), V(.165, HB - .16, .085), V(.15, HB - .28, .15), V(.145, HB - .42, .165), V(.16, HB - .55, .16)], 6), hb, .036)
q = V(.16, HB - .56, .16); stud(M, q, (0, 1, 0), 'h2', GOLD, .02, .024); bow(M, q + V(0, .0, .018), 'h2', RED, .036, GOLD, tail=1.2)
for i in range(5): leafp(M, q, q + V((i - 2) * .014, -.085 + abs(i - 2) * .012, .004), 'h2', [HAIR, HAIR3, HAIR2][i % 3], .014, V(0, 0, 1))
c = V(-.1, HB + .2, -.02); n = V(-1, .25, .15); n /= np.linalg.norm(n); stud(M, c, n, 'head', GOLD, .036, .014); stud(M, c + n * .01, n, 'head', SHIRT, .028, .009); stud(M, c + n * .017, n, 'head', RED, .008, .008)
u = np.cross(n, V(0, 0, 1)); u /= np.linalg.norm(u); w_ = np.cross(n, u)
for i in range(12): a = i * pi / 6; d = u * math.cos(a) + w_ * math.sin(a); M.add(tube([c + n * .02 + d * .02, c + n * .02 + d * .026], .0026, 4, GOLD, 'head'), sub=0)
M.add(tube([c + n * .022 - (u * .5 + w_) * .02, c + n * .022 + (u * .5 + w_) * .1], .0055, 6, RED, 'head'), sub=0); e = c + n * .022 + (u * .5 + w_) * .1; stud(M, e, u * .5 + w_, 'head', GOLD, .011, .014)
for i in range(3): p = c + V(-.012, -.03, .01 - i * .016); chain(M, [p, p + V(-.004, -.07 - i * .02, 0)], 'head', GOLD, .006, .002); stud(M, p + V(-.004, -.08 - i * .02, 0), (0, -1, 0), 'head', [RED, GLOW, GOLD][i], .009, .015)
ears(M, GOLD, .012)
save(M, 'solveig', C)
