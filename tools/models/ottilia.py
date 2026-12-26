# 오틸리아(수확꾼): 이삭 꽂은 넓은 밀짚모자, 땋아 두른 붉은 머리, 걷어 올린 셔츠, 황토색 겹치마와 앞치마, 허리의 숫돌집. 실행: python ottilia.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (-.18, 1.03, .05)), ('h1', 'head', (.09, 1.67, -.05)), ('h2', 'h1', (.13, 1.47, .06))]))
C = colors(skin=(0xf0c09c, .4), hair=(0xc85430, 1), hair2=(0x8c3020, .7), hair3=(0xf89c58, 1), coat=(0x7c3428, .3), coat2=(0xd89c3c, .2), line=(0xf8e8c0, .2), leath=(0x7c4c2c, .5), shirt=(0xfcf4e0, 0), pant=(0x4c2c24, .1), boot=(0x6c3c24, .7), brass=(0xe0ac4c, 1), glove=(0xf0c09c, .4), steel=(0xc8ccd0, 1), belt=(0x4c281c, .5), sole=(0x18100c, 0), red=(0x4c7c44, .2), glow=(0xffd870, .2), gold=(0xf4c454, .5), lace=(0xecd08c, .1))
common(M, SHIRT, LEATH, SHIRT, .5, True, GLOVE)
JK = [(1.43, .162, .12, -.01, 46), (1.38, .174, .144, -.006, 30), (1.3, .168, .152, -.004, 16), (1.2, .146, .13, -.004, 9), (1.1, .136, .112, -.004, 7), (1.05, .146, .12, -.004, 7)]
shell(M, JK, COAT, GOLD); piping(M, JK, torso, GOLD, .0055, out=.008)
for i in range(6): y = 1.31 - i * .043; o = 15 - i * 1.5; a, b = np.interp(y, [1.05, 1.1, 1.2, 1.3], [.146, .136, .146, .168]), np.interp(y, [1.05, 1.1, 1.2, 1.3], [.12, .112, .13, .152]); cord(M, [at(y - .02 * abs(d) / o * (1 if i % 2 else -1), a, b, -.004, d, out=.013) for d in np.linspace(-o, o, 7)], torso, LINE, .005, 2)
puff(M, SHIRT, SHIRT, 1.2, .096)
for s, k in (('L', 1), ('R', -1)):
    for y in (1.19, 1.168): M.add(tube(hoop(AX * k * 1.01, y, -.013, .074, .08), .014, 7, SHIRT, 'arm' + s, up=Y), sub=1)
    M.add(tube(hoop(AX * k, .985, -.015, .05, .054), .012, 6, LEATH, 'fore' + s, up=Y, flat=.6), sub=0); M.add(tube(hoop(AX * k, .962, -.015, .047, .051), .006, 5, GOLD, 'fore' + s, up=Y), sub=0)
collar(M, SHIRT, GOLD, .05, 42); boots(M, BOOT, LINE, GOLD, .5, 4)
# 겹치마: 안에 흰 단, 위에 붉은 치마, 옆이 열린 황토색 겉치마
skirt(M, [(1.06, .15, .12), (.9, .2, .172), (.74, .236, .21), (.545, .272, .246)], SHIRT, LINE, [(.565, LACE, .008)], 8, .013)
skirt(M, [(1.07, .154, .124), (.92, .206, .178), (.76, .244, .218), (.6, .272, .248)], COAT, GOLD, [(.64, GOLD, .008), (.665, LINE, .005)], 7, .014)
for k in (1, -1): R = [(1.075, .158, .13, -.004, (56, 179)), (.94, .21, .186, -.012, (50, 179)), (.8, .246, .224, -.018, (44, 179)), (.7, .264, .244, -.022, (52, 179))]; frill(M, R, tw(k), COAT2, k, 5, .013, .009, LINE); piping(M, R, tw(k), LINE, .006, side=k, out=.012)
G = apron(M, [(1.07, .085, .128), (.95, .125, .206), (.82, .145, .246), (.68, .14, .272)], LACE, COAT2, LINE)
for i, x in enumerate((-.6, -.3, 0, .3, .6)): p = G(.71, x) + V(0, 0, .012); M.add(tube([p, p + V(0, .09 + .02 * (2 - abs(i - 2)), 0)], .003, 4, RED, AW), sub=0); [M.add(tube([p + V(0, .05 + j * .016 + .02 * (2 - abs(i - 2)), 0), p + V(.009 * q, .062 + j * .016 + .02 * (2 - abs(i - 2)), .003)], .0045, 4, GOLD, AW, taper=[1, .3]), sub=0) for j in range(3) for q in (1, -1)]
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.02, .158, .13), (1.024, .164, .136), (1.07, .156, .13), (1.115, .147, .121), (1.119, .14, .114)]]); M.add(Part(v, outward(v, f), RED, torso), sub=1); [wrap(M, y, a, b, .006, LINE, torso) for y, a, b in ((1.034, .165, .137), (1.105, .151, .125))]
bow(M, (0, 1.07, -.14), 'hips', RED, .085, None, (0, 0, -1), 2.6)
# 달 모양 놋쇠 여밈과 숄
SH = [(1.52, .088, .08, -.012, 18), (1.47, .17, .128, -.013, 22), (1.41, .204, .162, -.015, 30), (1.35, .212, .178, -.018, 42)]
v, f = skin([ring((0, y, z), a, b, 27, 2.2, *g(o), False) for y, a, b, z, o in SH], False); M.add(Part(v, [q[::-1] for q in f], RED, yw), solid=.01, inner=LINE); M.add(tube([at(1.365, .211, .175, -.017, d, out=.012) for d in np.linspace(40, 320, 37)], .006, 5, GOLD, yw, up=Y), sub=0)
for i in range(17): d = 45 + i * 16.9; p = at(1.352, .212, .178, -.018, d, out=.006); M.add(tube([p, p - Y * .04], .006, 5, [GOLD, LINE][i % 2], yw), sub=0)
c = V(0, 1.455, .134); M.add(tube([c + V(math.cos(a) * .034, math.sin(a) * .034, 0) for a in np.linspace(.75, 5.53, 19)], .011, 7, GOLD, 'chest', up=V(0, 0, 1), taper=[.1 + math.sin(pi * i / 18) * 1.1 for i in range(19)]), sub=1); stud(M, c + V(.006, 0, .002), (0, 0, 1), 'chest', GLOW, .012)
# 허리: 숫돌집, 낫 손질 망치, 밀 한 줌
c = V(-.205, .95, .05); M.add(lathe([(0, -.09), (.014, -.085), (.034, .0), (.04, .055), (.033, .055), (.028, .02), (0, .0)], 12, c, mat=BRASS, w='bell'), sub=0, sharp=45); M.add(tube([c + V(0, .01, 0), c + V(.004, .105, 0)], .017, 6, STEEL, 'bell', flat=.6, taper=[1, .7]), sub=0)
c = V(.2, .97, .07); rd = random.Random(3); [wheat(M, c + V(rd.uniform(-.018, .018), -.09, rd.uniform(-.018, .018)), V(rd.uniform(-.3, .3), 1, rd.uniform(-.3, .3)), 'hips', GOLD, .19, .012) for _ in range(8)]; M.add(tube(hoop(c[0], .95, c[2], .02, .02), .008, 5, RED, 'hips', up=Y), sub=0)
S = hair(M, 'part', .12, .0, 131, -.05, 3, 15, .025)
# 머리를 두른 땋은 띠와 어깨로 내린 땋은 머리
B = hug(M, .188); plait(M, [B(a, .004) for a in np.linspace(.75, 2 * pi - .75, 40)], 'head', .016, up=(0, 1, 0), end=1)
P = cr([(.05, HB + .09, -.13), (.115, HB + .0, -.075), (.14, HB - .11, .03), (.128, HB - .25, .135), (.12, HB - .42, .155), (.128, HB - .54, .15)], 5); w = lambda p: {'h1': 1} if p[1] > HB - .1 else ({'h2': 1} if p[1] < HB - .24 else {'h1': .5, 'h2': .5}); plait(M, P, w, .029)
e = P[-1]; M.add(tube([e + V(0, .03, 0), e + V(0, -.012, 0)], .033, 8, RED, 'h2'), sub=0); [strand(M, [e, e + V(.01 * i, -.06, .006), e + V(.02 * i, -.13, 0)], .026, [HAIR, HAIR3, HAIR2][i + 1], 'h2') for i in (-1, 0, 1)]; wheat(M, e + V(.0, -.01, .03), (.35, .8, .2), 'h2', GOLD, .09, .01)
for k in (1, -1): S([(.07 * k, HB + .22, .075), (.112 * k, HB + .12, .075), (.108 * k, HB + .0, .07), (.118 * k, HB - .085, .062)], .02, HAIR3)
# 밀짚모자: 물결치는 챙, 안쪽이 비치고 이삭과 끈이 달린다
T = hat(M, [(.262, .215), (.25, .212), (.2, .23), (.15, .243), (.136, .25), (.132, .3), (.118, .335), (.07, .35)], LACE, COAT2, (.138, .265, RED, .016), (0, -.018, -.03), -.2, 'head', 1.1, .012)
for r in (.245, .215, .185, .158): M.add(loop([T(V(math.sin(a) * r, HB + np.interp(r, [.15, .2, .25], [.248, .236, .219]) + .012 * math.cos(2 * a) * (r / .262) ** 3, math.cos(a) * r * 1.1 - .008)) for a in np.linspace(0, 2 * pi, 37)[:-1]], .003, .003, GOLD, 'head', 5), sub=0)
for r, y in ((.139, .285), (.134, .305), (.125, .326)): M.add(loop([T(V(math.sin(a) * r, HB + y, math.cos(a) * r * 1.1 - .008)) for a in np.linspace(0, 2 * pi, 29)[:-1]], .003, .003, GOLD, 'head', 5), sub=0)
for i in range(5): wheat(M, T((.135, HB + .262, .02 + i * .008)), (.55 + i * .1, .75 - i * .14, -.5 + i * .16), 'head', GOLD, .125 - i * .008, .013)
flower(M, T((.146, HB + .268, .045)), (1, .1, .5), 'head', COAT, GLOW, .03, 2, 6)
ears(M, GOLD, .013); save(M, 'ottilia', C)
