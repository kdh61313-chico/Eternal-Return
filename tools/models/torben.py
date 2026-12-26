# 토르벤(벌목꾼): 털깃 외투와 바둑무늬 셔츠, 넓은 허리띠, 둥글게 땋은 수염, 등에 감은 밧줄. 실행: python torben.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (-.21, 1.0, .02)), ('h1', 'head', (0, 1.72, -.14)), ('h2', 'h1', (0, 1.52, -.17))]))
C = colors(skin=(0xe8b898, .4), hair=(0x9c6838, .9), hair2=(0x5c3820, .6), hair3=(0xd8a060, 1), coat=(0x3c5434, .1), coat2=(0x8c3428, .1), line=(0xe8d0a0, .1), leath=(0x74482c, .5), shirt=(0xb04834, 0), pant=(0x3c4450, .1), boot=(0x4c3020, .6), brass=(0xc89c50, 1), glove=(0x5c3c28, .5), steel=(0x9ca4ac, 1), belt=(0x40281c, .5), sole=(0x15100d, 0), red=(0x2c1c1c, .1), glow=(0xc0e070, .1), gold=(0xe0b458, 1), lace=(0xf0e4cc, 0))
common(M, SHIRT, LEATH, PANT, .52, False, GLOVE)
v, f = skin([ring((0, y, -.002), a, b, 26, 2.2) for y, a, b in [(1.46, .18, .13), (1.34, .2, .17), (1.2, .192, .17), (1.05, .188, .162), (1.0, .18, .15)]], True); M.add(Part(v, outward(v, f), SHIRT, torso), sub=1)
for d in (-24, -8, 8, 24): M.add(tube([at(y, a, b, -.002, d, out=.004) for y, a, b in ((1.44, .184, .136), (1.34, .2, .17), (1.2, .192, .17), (1.06, .188, .162))], .006, 4, RED, torso, flat=.4), sub=0)
for y, a, b in ((1.4, .192, .152), (1.33, .2, .17), (1.26, .197, .171), (1.19, .192, .17), (1.12, .19, .166)): M.add(tube([at(y, a, b, -.002, d, out=.004) for d in np.linspace(-30, 30, 13)], .006, 4, RED, torso, up=Y, flat=.4), sub=0)
JK = [(1.49, .12, .1, -.012, 40), (1.44, .21, .154, -.01, 36), (1.34, .222, .19, -.0, 32), (1.2, .214, .188, .002, 32), (1.06, .21, .178, -.002, 34), (.92, .222, .194, -.006, 40)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, LEATH, .009, out=.007)
puff(M, COAT, LINE, 1.24, .104); fluff(M, [(math.sin(a) * .15, 1.485 - .02 * math.cos(a), math.cos(a) * .125 - .02) for a in np.linspace(.62, 2 * pi - .62, 19)], .036, yw, [LACE, LINE, LACE], 6, 3)
for s, k in (('L', 1), ('R', -1)): fluff(M, [V(AX * k * 1.01 + math.sin(a) * .084, 1.225, -.013 + math.cos(a) * .09) for a in np.linspace(0, 2 * pi, 13)[:-1]], .02, 'arm' + s, [LACE, LINE], 7, 2, True); fluff(M, [V(LX * k + math.sin(a) * .08, .52, math.cos(a) * .088) for a in np.linspace(0, 2 * pi, 13)[:-1]], .022, 'leg' + s, [LACE, LINE], 8, 2, True)
cuffs(M, LEATH, LINE, BRASS, 1.13, .95); boots(M, BOOT, LINE, STEEL, .5, 4)
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.0, .216, .186), (1.004, .224, .194), (1.05, .22, .19), (1.1, .216, .186), (1.104, .208, .178)]]); M.add(Part(v, outward(v, f), BELT, torso), sub=1); buckle(M, (0, 1.05, .188), torso, BRASS, (.09, .07, .02)); [stud(M, at(1.05, .22, .19, -.004, d, out=.004), (math.sin(math.radians(d)), 0, math.cos(math.radians(d))), torso, BRASS, .012) for d in (28, 46, 64, 82, -28, -46, -64, -82)]
# 허리의 쐐기, 톱밥 주머니
pouch(M, (.215, .95, .07), LEATH, BELT, BRASS, (.08, .1, .06), 'hips', .9)
for i in range(3): p = V(-.225, .96, .06 - i * .042); M.add(boxp(p, (.016, .09, .03), STEEL if i % 2 else LINE, 'bell', rot('z', .1)), sub=0, bevel=.003, sharp=40)
# 등에 비껴 멘 밧줄 뭉치
for i in range(5): r = .15 + (i % 2) * .012; cord(M, [V(math.sin(a) * r + .01 * i - .02, 1.27 + math.cos(a) * r * 1.05, -.235 - i * .014 - .02 * math.cos(2 * a)) for a in np.linspace(0, 2 * pi, 27)], 'chest', LINE if i % 2 else BRASS, .011, 1)
M.add(tube(cr([V(.1, 1.4, -.2), V(.14, 1.52, -.03), V(.1, 1.42, .17), V(-.06, 1.22, .19), V(-.19, 1.1, .1), V(-.18, 1.1, -.1), V(-.05, 1.22, -.21)], 5), .02, 6, LEATH, torso, flat=.35), sub=1)
S = hair(M, 'swept', .06, .02, 134, .03, 3, 15, .055)
# 짧은 구레나룻과 땋은 수염
for k in (1, -1):
    for i in range(6): u = i / 5; S([(.093 * k * (1 - u * .12), HB + .1 - u * .055, .02 + u * .045), (.083 * k * (1 - u * .4), HB + .034 - u * .02, .045 + u * .05), (.05 * k * (1 - u * .8), HB - .004 - u * .02, .07 + u * .036)], .027, [HAIR, HAIR2, HAIR][i % 3], flat=.55)
    S([(.003 * k, HB + .052, .118), (.026 * k, HB + .046, .116), (.05 * k, HB + .024, .102), (.058 * k, HB + .002, .092)], .014, HAIR); S([(.003 * k, HB + .056, .12), (.026 * k, HB + .051, .118), (.046 * k, HB + .034, .107)], .006, HAIR3)
P = cr([(0, HB + .012, .1), (0, HB - .035, .128), (0, HB - .1, .15), (0, HB - .15, .155)], 5); plait(M, P, 'head', .024); M.add(tube([P[-1] + V(0, .012, 0), P[-1] - V(0, .016, 0)], .024, 8, BRASS, 'head'), sub=0); strand(M, [P[-1], P[-1] - V(0, .04, 0), P[-1] - V(0, .07, .004)], .026, HAIR3, 'head')
tress(M, (0, HB + .16, -.13), [(0, HB + .06, -.19), (0, HB - .06, -.205), (0, HB - .16, -.2)], .034, 6, .024, 9); M.add(tube([V(math.cos(a) * .026, HB + .15 + math.sin(a) * .02, -.146 - .006 * math.sin(a)) for a in np.linspace(0, 2 * pi, 15)], .01, 6, LEATH, 'head', up=V(0, .3, 1)), sub=1)
# 3.2에서 다듬은 장식
FC = [(1.5, .105, .092, -.014, 74), (1.465, .2, .15, -.018, 72), (1.4, .24, .196, -.022, 74), (1.3, .248, .216, -.028, 84)]; cape(M, FC, LEATH, LINE, BELT, r=.006)
fluff(M, [at(1.298, .25, .218, -.028, d, out=.004) for d in np.linspace(84, 276, 25)], .024, yw, [LACE, LINE], 9, 2)
for d in (100, 140, 220, 260): p = at(1.37, .243, .203, -.024, d, out=.012); n = V(math.sin(math.radians(d)), 0, math.cos(math.radians(d))); [leafp(M, p, p + V(n[2] * .03 * j, .05 - abs(j) * .02, -n[0] * .03 * j), yw, GLOW, .012, n) for j in (-1, 0, 1)]
stud(M, (.13, 1.455, .098), (.4, .2, 1), yw, BRASS, .024, .01); stud(M, (-.13, 1.455, .098), (-.4, .2, 1), yw, BRASS, .024, .01); chain(M, cr([V(-.13, 1.455, .108), V(-.06, 1.42, .165), V(.06, 1.42, .165), V(.13, 1.455, .108)], 4), 'chest', BRASS, .01, .003)
knees(M, LEATH, BRASS, .6, .045); stripe(M, LEATH, .007, .94, .62)
save(M, 'torben', C)
