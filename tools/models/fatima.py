# 파티마(찻집 주인): 금실 수놓은 겉옷과 느슨한 머릿수건, 허리의 찻잎 주머니와 잔, 물들인 겹치마. 실행: python fatima.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.19, 1.02, .06)), ('h1', 'head', (0, 1.74, -.14)), ('h2', 'h1', (0, 1.5, -.17))]))
C = colors(skin=(0xd09870, .3), hair=(0x3c2420, 1), hair2=(0x241414, .8), hair3=(0x8c5438, 1), coat=(0x2c7c6c, .3), coat2=(0x1c4c54, .3), line=(0xf0cc84, .4), leath=(0x8c5434, .5), shirt=(0xfaf0e0, 0), pant=(0x5c3440, .1), boot=(0x7c3c34, .6), brass=(0xe4b454, 1), glove=(0xd09870, .3), steel=(0xd4dce0, 1), belt=(0x9c3c3c, .3), sole=(0x18110e, 0), red=(0xe07848, .2), glow=(0xc0f0a0, .2), gold=(0xf8d070, 1), lace=(0xf8dcc0, .3))
common(M, SHIRT, LEATH, SHIRT, .42, True, GLOVE)
JK = [(1.49, .104, .088, -.012, 24), (1.44, .172, .128, -.01, 18), (1.35, .176, .152, -.004, 13), (1.24, .154, .136, -.004, 10), (1.13, .14, .116, -.004, 9), (1.04, .158, .13, -.004, 12)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .0065, out=.008); arms(M, COAT, LINE, 1.0, .055, GOLD); collar(M, COAT2, GOLD, .05, 40); boots(M, BOOT, GOLD, GOLD, .42, 1)
for k in (1, -1):
    for i in range(5): y = 1.42 - i * .06; p = at(y, np.interp(y, [1.13, 1.24, 1.35, 1.44], [.14, .154, .176, .172]), np.interp(y, [1.13, 1.24, 1.35, 1.44], [.116, .136, .152, .128]), -.005, (24 + i) * k, out=.013); flower(M, p, V(p[0], 0, p[2]), torso, [GOLD, RED][i % 2], GLOW, .02 - i * .0015, 1, 6)
skirt(M, [(1.06, .15, .122), (.88, .2, .172), (.7, .232, .206), (.5, .262, .238)], BELT, GOLD, [(.53, GOLD, .009), (.56, LINE, .005), (.6, GOLD, .006)], 9, .012)
TR = [(1.05, .16, .132, -.004, (16, 178)), (.9, .206, .18, -.012, (22, 177)), (.74, .24, .214, -.02, (30, 176)), (.62, .256, .236, -.026, (40, 176))]
for k in (1, -1): R = TR; frill(M, R, tw(k), COAT, k, 5, .012, .009, COAT2); piping(M, R, tw(k), GOLD, .007, side=k, out=.012); [flower(M, at(.68, .248, .226, -.023, d * k, out=.018), (math.sin(math.radians(d)) * k, 0, math.cos(math.radians(d))), tw(k), [LINE, RED][i % 2], GLOW, .024, 2, 6) for i, d in enumerate((52, 82, 112, 142))]
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.03, .164, .138), (1.034, .17, .144), (1.09, .158, .134), (1.14, .15, .126), (1.144, .142, .118)]]); M.add(Part(v, outward(v, f), RED, torso), sub=1); [wrap(M, y, a, b, .006, GOLD, torso) for y, a, b in ((1.046, .171, .145), (1.13, .154, .13))]
for i in range(9): d = -52 + i * 13; p = at(1.035, .17, .144, -.004, d, out=.006); chain(M, [p, p - Y * .04], 'hips', GOLD, .006, .0018); stud(M, p - Y * .046, (math.sin(math.radians(d)), 0, math.cos(math.radians(d))), 'hips', GOLD, .012, .003)
# 허리춤의 찻잔 셋과 찻잎 주머니
for i, (d, m) in enumerate(((74, LACE), (92, STEEL), (110, LACE))): p = at(.98, .186, .156, -.006, d, out=.03); M.add(lathe([(0, -.026), (.012, -.026), (.012, -.02), (.02, -.012), (.028, .02), (.024, .02), (.016, -.008), (0, -.012)], 14, p, mat=m, w='bell'), sub=0, sharp=50); M.add(tube(hoop(p[0], p[1] + .014, p[2], .0275, .0275), .003, 4, GOLD, 'bell', up=Y), sub=0)
c = V(-.21, .95, .05); M.add(lathe([(0, -.055), (.032, -.05), (.046, -.01), (.03, .032), (.02, .04), (.036, .056), (.03, .06), (0, .044)], 14, c, mat=LEATH, w='hips'), sub=1); M.add(tube(hoop(c[0], c[1] + .038, c[2], .023, .023), .006, 5, GOLD, 'hips', up=Y), sub=0); [leafp(M, c + V(.008 * i, .045, .01), c + V(.022 * i, .085, .018), 'hips', GLOW, .01) for i in (-1, 0, 1)]
S = hair(M, 'part', .1, .0, 133, -.03, 3, 15, .02)
# 느슨히 두른 머릿수건: 정수리에서 어깨 뒤로 흐른다
rows = []
for y, a, b, z, o, bn in ((.3, .03, .04, -.05, 60, 0), (.285, .09, .1, -.045, 74, 0), (.23, .128, .142, -.03, 68, 0), (.14, .14, .152, -.026, 66, 0), (.04, .135, .15, -.028, 70, 0), (-.05, .15, .15, -.034, 76, 1), (-.16, .175, .14, -.06, 96, 1), (-.32, .165, .12, -.095, 116, 2), (-.46, .15, .1, -.115, 128, 2)): rows.append(ring((0, HB + y, z), a, b, 25, 2.1, *g(o), False))
v, f = skin(rows, False); hw = lambda p: {'head': 1} if p[1] > HB + .02 else ({'h1': 1} if p[1] > HB - .1 else {'h2': ss(HB - .1, HB - .3, p[1]) if False else min(1, (HB - .1 - p[1]) / .2), 'h1': 1 - min(1, (HB - .1 - p[1]) / .2)}); M.add(Part(v, [q[::-1] for q in f], [RED if i // 24 in (6,) else LACE for i in range(len(f))], hw), solid=.009, inner=RED)
for k in (1, -1): M.add(tube(cr([rows[i][-1 if k < 0 else 0] for i in range(1, 9)], 4), .006, 5, GOLD, hw), sub=0)
B = hug(M, .218, .1); chain(M, [B(a, .02) for a in np.linspace(-1.05, 1.05, 11)], 'head', GOLD, .008, .0022); [stud(M, B(a, .012) - Y * (.02 if i != 2 else .028), (math.sin(a), 0, math.cos(a)), 'head', GOLD if i != 2 else GLOW, .009 if i != 2 else .013, .004) for i, a in enumerate((-.5, -.25, 0, .25, .5))]
for k in (1, -1): p = V(.1 * k, HB + .06, .012); M.add(tube([p + V(0, math.cos(a) * .02 - .02, math.sin(a) * .02) for a in np.linspace(0, 2 * pi, 17)], .003, 4, GOLD, 'head', up=V(1, 0, 0)), sub=0)
# 3.2에서 다듬은 장식
VL = [(-.1, .16, .147, -.045, 84), (-.2, .171, .134, -.07, 101), (-.3, .166, .122, -.09, 114), (-.4, .156, .108, -.106, 124)]
for j, (y, a, b, z, o) in enumerate(VL): wave(M, HB + y, a, b, z, o + 6, 354 - o, [GOLD, COAT, GOLD, COAT2][j], hw, .012, 10 - j, .0042, .013); dots(M, HB + y - .035, a, b, z - .006, np.linspace(o + 10, 350 - o, 11 - j), [LINE, GOLD][j % 2], hw, .008, .016)
for d in (150, 180, 210): flower(M, at(HB + .16, .137, .149, -.027, d, out=.002), (math.sin(math.radians(d)), 0, math.cos(math.radians(d))), 'head', RED, GOLD, .03, 2, 6)
for d in np.linspace(134, 226, 9): p = at(HB - .462, .15, .1, -.115, d, out=.004); tassel(M, p, hw, RED, GOLD, .045, .009)
for y, m, q in ((1.36, GOLD, .008), (1.33, LINE, 0), (1.14, GOLD, .007)): sleeve(M, y, m, .083 if y > 1.2 else .095, .0042, q, 9)
for i in range(3): chain(M, [at(1.44 - i * .022, .1 + .03 * i, .118 + .01 * i, .0, d, out=.02 + .006 * i) for d in np.linspace(-34, 34, 7)], torso, GOLD, .007, .0022)
stud(M, (0, 1.385, .172), (0, 0, 1), torso, GOLD, .022); stud(M, (0, 1.385, .179), (0, 0, 1), torso, GLOW, .013); epaulet(M, RED, GOLD, .03, 7)
save(M, 'fatima', C)
