# 파르빈(인형사): 자줏빛 긴 드레스 외투와 커튼 치마, 금실 술, 허리에 매단 작은 인형, 물결치는 긴 머리. 실행: python parvin.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (-.2, 1.0, .06)), ('h1', 'head', (0, 1.72, -.13)), ('h2', 'h1', (0, 1.42, -.17))]))
C = colors(skin=(0xe8b896, .3), hair=(0x4a2440, .9), hair2=(0x301830, .6), hair3=(0xb85c98, 1), coat=(0x6c2c78, .3), coat2=(0x3c1c4c, .3), line=(0xe8c070, .8), leath=(0x8a5c40, .4), shirt=(0xf6ece4, 0), pant=(0x2c1c34, .2), boot=(0x4a2440, .6), brass=(0xe4b858, 1), glove=(0xf2e4ec, .1), steel=(0xc8c0d0, 1), belt=(0x2c1830, .4), sole=(0x18101a, 0), red=(0xe0507c, .4), glow=(0xf0c0ff, .3), gold=(0xf0c86c, 1), lace=(0xfcf2ee, 0))
common(M, SHIRT, LINE, PANT, .5, True, GLOVE)
JK = [(1.485, .1, .082, -.012, 46), (1.44, .17, .122, -.01, 40), (1.35, .176, .15, -.004, 30), (1.26, .158, .136, -.004, 18), (1.16, .132, .106, -.004, 8), (1.08, .138, .11, -.004, 6)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .0045, out=.007)
# 앞가슴의 엮은 끈과 주름 깃
for i in range(5): y = 1.32 - i * .045; w = .055 - i * .008; [M.add(tube([at(y, .16, .14, -.004, 22 * k, out=.012) * V(1, 1, 1), V(0, y - .02, .15 - i * .009)], .0035, 4, GOLD, torso), sub=0) for k in (1, -1)]
for k in (1, -1): frill(M, [(1.53, .064, .06, -.012, (8, 180)), (1.52, .085, .08, -.012, (8, 180)), (1.5, .108, .1, -.012, (8, 180))], 'neck', LACE, k, 7, .008, .005, LACE)
c = V(0, 1.475, .108); M.add(lathe([(0, 0), (.02, 0), (.022, .006), (.014, .014), (0, .017)], 14, c, 'z', RED, 'chest'), sub=1); M.add(tube([c + V(math.sin(a) * .024, math.cos(a) * .024, .003) for a in np.linspace(0, 2 * pi, 15)], .0045, 5, GOLD, 'chest'), sub=0)
arms(M, COAT, LINE, 1.12, .012)
for s, k in (('L', 1), ('R', -1)):
    v, f = skin([[V(AX * k + math.sin(a) * r * (1 + q * math.cos(a * 7)), y, -.022 + math.cos(a) * r * 1.1 * (1 + q * math.cos(a * 7))) for a in np.linspace(0, 2 * pi, 29)[:-1]] for y, r, q in ((1.12, .078, 0), (1.06, .095, .06), (.985, .118, .12))]); M.add(Part(v, outward(v, f), LACE, 'fore' + s), solid=.006, inner=LACE)
    for i in range(4): M.add(tube([(AX * k + .03 * k, .8 + i * .006, .02 - i * .022), (AX * k + .05 * k, .72 - i * .02, .03 - i * .02)], .002, 3, GOLD, 'hand' + s), sub=0)
# 무대 커튼 같은 겹치마
for k in (1, -1):
    frill(M, [(1.07, .148, .118, -.004, (0, 180)), (.92, .216, .184, -.01, (0, 180)), (.7, .272, .24, -.02, (0, 180)), (.5, .308, .278, -.028, (0, 180)), (.4, .32, .29, -.03, (0, 180))], tw(k), LACE, k, 10, .018, .007, LACE)
    CU = [(1.08, .154, .124, -.004, (14, 180)), (.94, .222, .19, -.01, (24, 180)), (.74, .28, .248, -.02, (34, 180)), (.56, .312, .282, -.028, (42, 180))]; frill(M, CU, tw(k), COAT, k, 8, .02, .008, COAT2); piping(M, CU, tw(k), GOLD, .006, side=k, out=.026)
    for i, d in enumerate((62, 92, 122, 152)): tassel(M, at(.56, .32, .29, -.028, d * k, out=.016), tw(k), GOLD, RED, .055, .012)
    for y0, d in ((.84, 40), (.68, 48)): c = at(y0, .262, .23, -.016, d * k, out=.028); M.add(tube([c + V(-.02, .02, 0), c, c + V(.02, .02, 0)], .007, 5, GOLD, tw(k)), sub=0); flower(M, c, (c[0], 0, c[2]), tw(k), RED, GOLD, .022, 2, 5)
v, f = skin([ring((0, y, -.004), a, b, 24, 2.2) for y, a, b in [(1.06, .15, .12), (1.065, .157, .126), (1.1, .15, .118), (1.13, .146, .114), (1.135, .138, .106)]]); M.add(Part(v, outward(v, f), COAT2, torso), sub=1); cord(M, [(math.sin(a) * .157, 1.098, math.cos(a) * .125 - .004) for a in np.linspace(0, 2 * pi, 21)], torso, GOLD, .009, 2)
# 허리에 매단 작은 인형
D = V(-.27, .84, .1); w = 'bell'
for p, m, y, sb in (([(0, 0), (.028, .004), (.034, .03), (.026, .056), (0, .062)], SHIRT, .045, 1), ([(0, .05), (.036, .046), (.037, .062), (.024, .078), (0, .082)], RED, .05, 1), ([(.012, .05), (.02, .02), (.046, -.03), (.044, -.032), (0, -.01)], RED, 0, 0)): M.add(lathe(p, 14, D + V(0, y, 0), mat=m, w=w), sub=sb, sharp=50)
for k in (1, -1): stud(M, D + V(.011 * k, .072, .031), (0, 0, 1), w, BELT, .0055, .003); M.add(tube([D + V(.016 * k, .035, 0), D + V(.042 * k, .02, .004), D + V(.05 * k, .046, .01)], .006, 5, LEATH, w), sub=0); M.add(tube([D + V(.014 * k, -.025, 0), D + V(.016 * k, -.075, .004)], .006, 5, LEATH, w), sub=0); M.add(tube([D + V(.05 * k, .046, .01), D + V(.036 * k, .19, 0)], .0018, 3, GOLD, w), sub=0)
M.add(tube([D + V(0, .13, 0), D + V(0, .19, 0)], .0018, 3, GOLD, w), sub=0); M.add(boxp(D + V(0, .192, 0), (.1, .01, .016), LEATH, w), sub=0, bevel=.003); M.add(boxp(D + V(0, .192, 0), (.016, .01, .08), LEATH, w), sub=0, bevel=.003); chain(M, [D + V(0, .2, 0), (-.2, 1.07, .08), (-.15, 1.09, .07)], w, GOLD, .008, .0026)
# 물결치는 긴 머리, 금실 머리띠와 가면 장식
S = hair(M, 'swept', -.06, .01, 101, -.09, 3, 14, .0, .037)
hw = lambda p: (lambda u: {'head': max(0, 1 - u * 3), 'h1': min(1, u * 3) * (1 - max(0, u - .4) / .6), 'h2': max(0, u - .4) / .6})(min(1, max(0, (HB + .1 - p[1]) / .55)))
for i, az in enumerate(np.linspace(105, 255, 7 if LOD else 11)):
    a = math.radians(az); X, Z = math.sin(a), math.cos(a); l = .5 + .05 * (i % 3); sway = .022 * (1 if i % 2 else -1)
    S(cr([(X * .1, HB + .16, Z * .13), (X * .118 + sway, HB - .02, Z * .15), (X * .125 - sway, HB - l * .4, Z * .16), (X * .14 + sway, HB - l * .72, Z * .175), (X * .12, HB - l, Z * .185)], 2), .046, [HAIR, HAIR2, HAIR, HAIR3][i % 4], hw)
B = band(M, .214, GOLD, .0055, .0045)
for i in range(7): a = -1.2 + i * .4; M.add(lathe([(0, -.02), (.007, -.012), (.004, 0), (0, .002)], 8, B(a, .008) + V(0, -.004, 0), mat=GLOW if i % 2 else RED, w='head'), sub=0)
q = rot('y', -.95) @ rot('z', .3); c = B(-.95, -.012) + V(0, .012, 0)
M.add(tube([c + q @ V(math.sin(a) * .046, math.cos(a) * .043 - .002, .008) for a in np.linspace(pi, 3 * pi, 23)], .0045, 6, GOLD, 'head', up=q @ V(0, 0, 1)), sub=0)
v, f = skin([[c + q @ V(x * s, y * s, .02 - d) for x, y in ((-.045, 0), (-.034, .03), (0, .04), (.034, .03), (.045, 0), (.03, -.03), (0, -.045), (-.03, -.03))] for s, d in ((1, .014), (.96, .006), (.6, 0), (.05, -.002))], True, True, True); M.add(Part(v, outward(v, f), LACE, 'head'), sub=1)
for k in (1, -1): (M.add(tube([c + q @ V((.008 + .009 * j) * k, [.004, .012, .005][j], .0215) for j in range(3)], .0034, 5, BELT, 'head'), sub=1), stud(M, c + q @ V(.024 * k, -.009, .0185), q @ V(0, 0, 1), 'head', RED, .007, .002))
M.add(tube([c + q @ V(-.016, -.016, .021), c + q @ V(0, -.023, .023), c + q @ V(.016, -.016, .021)], .003, 4, RED, 'head'), sub=0); tassel(M, c + q @ V(-.04, -.02, .01), 'head', GOLD, RED, .06, .008)
for k in (1, -1): tassel(M, (k * .094, HB + .075, -.002), 'head', GOLD, RED, .05, .008)
save(M, 'parvin', C)
