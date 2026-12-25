# 툰데(제빵사): 크림색 두 줄 단추 윗옷, 무늬 두른 앞치마, 빵 바구니, 짧은 머리와 둥근 모자. 실행: python tunde.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.2, 1.0, -.02)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.64, -.18))]))
C = colors(skin=(0x7a4a30, .4), hair=(0x241a18, .4), hair2=(0x181110, .3), hair3=(0x4a342c, .5), coat=(0xf4ead4, .1), coat2=(0x2c6c64, .1), line=(0xe08a30, .1), leath=(0x84542f, .5), shirt=(0xe8dcc4, 0), pant=(0x3c4650, .1), boot=(0x4a3222, .6), brass=(0xdca848, 1), glove=(0x7a4a30, .3), steel=(0xaab2b6, 1), belt=(0x5c3820, .5), sole=(0x1a130e, 0), red=(0xd2502c, .2), glow=(0xffd890, 0), gold=(0xe8b04c, .8), lace=(0xffc040, .1))
common(M, COAT, LINE, PANT, .4, False, GLOVE)
JK = [(1.49, .11, .09, -.012, 24), (1.44, .188, .136, -.01, 12), (1.34, .194, .164, -.004, 4), (1.24, .184, .158, -.004, 3), (1.13, .174, .146, -.004, 3), (1.03, .184, .152, -.004, 4)]
shell(M, JK, COAT, LINE); arms(M, COAT, LINE, 1.2, .006); collar(M, COAT, RED, .05, 26); boots(M, BOOT, LINE, GOLD, .38, 2)
for k in (1, -1):
    for i in range(4): stud(M, at(1.37 - i * .06, .19, .16, -.004, 17 * k, out=.006), (.3 * k, 0, 1), torso, RED, .012, .009)
# 걷어 올린 소매와 팔의 띠
for s, k in (('L', 1), ('R', -1)):
    for y, r, m in ((1.19, .074, COAT), (1.165, .07, COAT), (1.13, .058, RED)): M.add(tube(hoop(AX * k, y, -.015, r, r * 1.06), .013 if m == COAT else .008, 7, m, lambda p, s=s: {'arm' + s: ss(1.09, 1.23, p[1]), 'fore' + s: 1 - ss(1.09, 1.23, p[1])}, up=Y), sub=1)
    M.add(tube(hoop(AX * k, .985, -.015, .046, .05), .009, 6, GOLD, 'fore' + s, up=Y), sub=0)
# 무늬 앞치마
aw = lambda p: torso(p) if p[1] > 1.0 else {'hips': ss(.7, 1.0, p[1]), 'cfL': (1 - ss(.7, 1.0, p[1])) * .5, 'cfR': (1 - ss(.7, 1.0, p[1])) * .5}
G = lambda y, x, out=0: V(x, y, np.interp(y, [.6, .8, .95, 1.05, 1.15, 1.25], [.262, .245, .2, .165, .162, .172]) - 1.7 * x * x + out); Ys = (1.24, 1.14, 1.05, .95, .82, .7, .6); Ws = (.1, .125, .15, .165, .175, .18, .182)
v = np.array([G(y, u * w) for y, w in zip(Ys, Ws) for u in np.linspace(-1, 1, 9)]); fs = [(i * 9 + j, (i + 1) * 9 + j, (i + 1) * 9 + j + 1, i * 9 + j + 1) for i in range(6) for j in range(8)]; M.add(Part(v, fs, COAT2, aw), solid=.012, inner=BELT)
for r, (y, m) in enumerate(((.63, LACE), (.72, RED))):
    M.add(tube([G(y - .03, x, .014) for x in np.linspace(-.172, .172, 13)], .005, 5, m, aw, up=Y), sub=0)
    for i in range(9): x = -.16 + i * .04; M.add(tube([G(y - .022, x - .016, .014), G(y + .016, x, .014), G(y - .022, x + .016, .014)], .0045, 4, [LACE, RED, COAT][(i + r) % 3], aw), sub=0)
for k in (1, -1): M.add(tube(cr([(.09 * k, 1.235, .172), (.115 * k, 1.36, .155), (.1 * k, 1.47, .06), (.07 * k, 1.5, -.06)], 4), .014, 6, COAT2, torso, flat=.3), sub=1)
belt(M, 1.05, .186, .16, w=torso)
# 어깨에 걸친 무늬 천
for i, m in enumerate((RED, LACE, COAT2)): M.add(tube(cr([(.09 + i * .022, 1.2, .17 - i * .004), (.12 + i * .024, 1.36, .164 - i * .006), (.14 + i * .024, 1.5 - i * .008, .04), (.13 + i * .024, 1.42, -.13), (.11 + i * .024, 1.2, -.15)], 5), .013, 6, m, torso, flat=.5), sub=1)
# 옆구리의 빵 바구니
c = V(.25, .86, -.02); M.add(lathe([(0, 0), (.06, 0), (.082, .06), (.088, .11), (.078, .11), (.06, .02), (0, .02)], 16, c, mat=LEATH, w='bell'), sub=0, sharp=50)
for y, r in ((.025, .072), (.055, .083), (.085, .087), (.112, .086)): cord(M, [c + V(math.sin(a) * r, y, math.cos(a) * r) for a in np.linspace(0, 2 * pi, 17)], 'bell', LINE if y > .1 else BELT, .007, 2)
for i, (x, z, l, a) in enumerate(((.02, .02, .11, .3), (-.03, -.02, .13, -.2), (.02, -.04, .1, .6))):
    b0 = c + V(x, .07, z); u = V(math.sin(a) * .5, 1, math.cos(a * 3) * .25); u /= np.linalg.norm(u); M.add(tube([b0, b0 + u * l * .3, b0 + u * l * .7, b0 + u * l], .028, 9, GOLD, 'bell', taper=[.7, 1.1, 1.05, .45]), sub=1)
    for j in range(3): p = b0 + u * l * (.45 + j * .17); M.add(tube([p + V(-.017, .008, .021), p + V(.0, .0, .03), p + V(.017, -.008, .021)], .004, 4, COAT, 'bell'), sub=0)
M.add(tube(cr([c + V(-.03, .11, .07), c + V(-.05, .2, 0), c + V(-.03, .11, -.07)], 5), .008, 6, LEATH, 'bell'), sub=0)
c = at(1.0, .19, .16, -.004, -70, out=.02); M.add(tube([c + V(0, .02, 0), c + V(-.01, -.2, .03)], .013, 8, LEATH, 'hips'), sub=0); M.add(tube([c + V(-.003, -.05, .009), c + V(-.008, -.17, .025)], .027, 10, LINE, 'hips'), sub=0)
# 아주 짧은 머리, 짧은 수염, 부푼 모자
head(M); cap(M, .055)
# 턱선을 따라 붙는 짧은 수염과 콧수염
hi = lambda a: np.interp(abs(a), [0, .35, .7, 1.05, 1.35, 1.6], [.03, .029, .034, .058, .1, .14]); lo_ = lambda a: np.interp(abs(a), [0, .5, 1.05, 1.35, 1.6], [-.003, .0, .012, .05, .1]); AS = np.linspace(-1.6, 1.6, 33); US = np.linspace(0, 1, 7)
v = np.array([skull(lo_(a) + (hi(a) - lo_(a)) * u, a, .0005 + .0062 * math.sin(pi * min(1, max(0, .08 + u * .86))) ** .6) for u in US for a in AS]); N = len(AS); fs = [(i * N + j, i * N + j + 1, (i + 1) * N + j + 1, (i + 1) * N + j) for i in range(6) for j in range(N - 1)]; M.add(Part(v, fs, HAIR, 'head'), sub=1)
for k in (1, -1): M.add(tube([skull(y, a * k, .0035) for y, a in ((.0555, .02), (.0575, .13), (.0555, .26), (.0555, .37), (.0595, .45))], .0046, 6, HAIR, 'head', taper=[.6, 1, 1, .8, .4], flat=.6), sub=1)
# 머리에 꼭 맞는 띠와 주름 잡힌 모자
B = band(M, .2, RED, .019, .007, .05)
for i in range(18): a = i * 2 * pi / 18; M.add(boxp(B(a, .0105), (.017, .017, .005), LACE if i % 2 else COAT2, 'head', rot('y', a) @ rot('z', pi / 4)), sub=0, sharp=30)
R = []
for u, y, sx in ((-.004, .012, 0), (.012, .03, .5), (.03, .06, 1), (.036, .092, 1), (.022, .124, .8), (-.02, .148, .4), (-.075, .156, 0)): R.append([(lambda p, r: V(p[0] * r - .012 * ss(.03, .15, y), p[1] + y, (p[2] + .004) * r - .004 - .014 * ss(.03, .15, y)))(B(a), (1 + u / .115) * (1 + .035 * sx * math.cos(a * 14))) for a in np.linspace(0, 2 * pi, 57)[:-1]])
v, f = skin(R, True, True, True); v = np.array(v); M.add(Part(v, outward(v - np.mean(v, 0), f), COAT, 'head'), sub=1)
ears(M, GOLD, .011)
save(M, 'tunde', C)
