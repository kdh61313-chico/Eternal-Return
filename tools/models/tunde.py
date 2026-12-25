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
for i, a in enumerate(np.linspace(-1.25, 1.25, 13)): strand(M, [(math.sin(a) * .088, HB + .035 + .012 * abs(a), math.cos(a) * .058 + .018), (math.sin(a) * .08, HB + .012 + .018 * abs(a), math.cos(a) * .068 + .016), (math.sin(a) * .064, HB - .006 + .026 * abs(a), math.cos(a) * .066 + .01)], .014, HAIR2 if i % 2 else HAIR)
q = rot('x', -.1) @ rot('z', -.1); hc = V(0, HB + .205, -.012)
M.add(tube([hc + q @ V(math.sin(a) * .108, .012, math.cos(a) * .127) for a in np.linspace(0, 2 * pi, 27)], .024, 8, RED, 'head', up=Y, flat=.6), sub=1)
for i in range(14): a = i * 2 * pi / 14; M.add(boxp(hc + q @ V(math.sin(a) * .122, .012, math.cos(a) * .142), (.022, .02, .006), LACE if i % 2 else COAT2, 'head', q @ rot('y', a) @ rot('z', pi / 4)), sub=0)
v, f = skin([[hc + q @ V(math.sin(a) * r * (1 + .06 * math.cos(a * 8)), y, math.cos(a) * r * 1.14 * (1 + .06 * math.cos(a * 8))) for a in np.linspace(0, 2 * pi, 33)[:-1]] for r, y in ((.1, .025), (.128, .06), (.142, .1), (.12, .14), (.06, .158), (.01, .16))], True, True, True); M.add(Part(v, outward(v, f), COAT, 'head'), sub=1)
stud(M, (.098, HB + .055, .004), (1, 0, .1), 'head', GOLD, .011); stud(M, (-.098, HB + .055, .004), (-1, 0, .1), 'head', GOLD, .011)
save(M, 'tunde', C)
