# 로완(약제사): 회녹색 긴 외투, 가슴띠에 꽂은 약병, 허리의 약초 다발, 낮게 묶은 밝은 갈색 머리. 실행: python rowan.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.18, 1.0, .06)), ('h1', 'head', (.02, 1.66, -.12)), ('h2', 'h1', (.05, 1.48, -.13))]))
C = colors(skin=(0xf8dcc8, .3), hair=(0xb89468, .8), hair2=(0x806040, .6), hair3=(0xe8cc9c, 1), coat=(0x7c9c80, .1), coat2=(0x3c5c4c, .2), line=(0xf0ead4, .1), leath=(0x785038, .5), shirt=(0xf8f6ec, 0), pant=(0x4c5048, .1), boot=(0x4c3828, .7), brass=(0xd4ac5c, 1), glove=(0xf0ece0, .2), steel=(0xccd8dc, 1), belt=(0x5a3c2a, .5), sole=(0x16130f, 0), red=(0xc87090, .3), glow=(0xb4f09c, 0), gold=(0xe8c46c, 1), lace=(0xffffff, .1))
common(M, SHIRT, LEATH, PANT, .5, False, GLOVE)
JK = [(1.49, .102, .086, -.012, 30), (1.44, .172, .126, -.01, 22), (1.35, .176, .15, -.004, 15), (1.24, .158, .136, -.004, 11), (1.13, .144, .118, -.004, 11), (1.03, .164, .136, -.004, 14)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, COAT2, .006, out=.007); arms(M, COAT, COAT2, 1.03, .014, GOLD); collar(M, COAT2, LINE, .062, 34); boots(M, BOOT, LINE, GOLD, .5, 3); belt(M, 1.09, .162, .136)
TR = [(1.02, .168, .14, -.004, (20, 178)), (.88, .208, .178, -.012, (26, 176)), (.72, .24, .214, -.022, (34, 174)), (.56, .258, .236, -.03, (44, 172))]
tails(M, TR, COAT, edge=COAT2)
M.add(tube(cr([(0, 1.5, .066), (0, 1.44, .12), (.003, 1.35, .15)], 4), .02, 6, RED, torso, flat=.35, taper=[.6, .8, 1, 1.05, 1.1, 1, .8, .7, .3]), sub=1)
# 가슴띠와 약병 다섯
P = cr([V(.15, 1.46, -.1), V(.155, 1.5, .02), V(.09, 1.36, .152), V(-.02, 1.25, .164), V(-.12, 1.13, .124), V(-.165, 1.06, .02), V(-.1, 1.12, -.14), V(.06, 1.32, -.165), V(.15, 1.46, -.1)], 5); M.add(tube(P, .02, 6, LEATH, torso, flat=.35), sub=1)
for i, j in enumerate((9, 12, 15, 18, 21)):
    p = P[j]; n = V(p[0] * .6, 0, p[2]); n /= np.linalg.norm(n); c = p + n * .024 + Y * .012; m = [GLOW, RED, GOLD, STEEL, GLOW][i]
    M.add(lathe([(0, -.036), (.014, -.034), (.0165, -.02), (.0165, .012), (.008, .022), (.008, .03), (0, .03)], 10, c, mat=m, w=torso), sub=1); M.add(lathe([(0, .028), (.0105, .028), (.0105, .042), (0, .043)], 8, c, mat=LEATH, w=torso), sub=0); M.add(tube([c + V(-.022, -.012, 0) + n * .004, c + n * .02 - Y * .012, c + V(.022, -.012, 0) + n * .004], .006, 5, BELT, torso), sub=0)
# 약초 다발과 막자사발
c = V(.2, .95, .08); rd = random.Random(5)
for i in range(15): a = i * 2.4; d = V(math.sin(a) * .035, -.1 - rd.random() * .05, math.cos(a) * .035); M.add(tube([c + V(0, .06, 0) - d * .25, c + V(0, .035, 0), c + d * .6, c + d], .013, 5, [COAT2, GLOW, COAT, RED][i % 4], 'bell', flat=.35, taper=[.4, .35, 1, .1]), sub=0)
M.add(tube(hoop(c[0], c[1] + .038, c[2], .016, .016), .008, 5, LACE, 'bell', up=Y), sub=0)
c = V(-.21, .96, .04); M.add(lathe([(0, -.045), (.03, -.045), (.026, -.034), (.05, .0), (.054, .032), (.046, .032), (.038, .0), (0, -.02)], 14, c, mat=LACE, w='hips'), sub=1); M.add(tube([c + V(-.006, -.01, 0), c + V(.022, .075, .02)], .011, 7, GOLD, 'hips', taper=[1.3, .8]), sub=0)
S = hair(M, 'swept', .06, -.01, 127, -.03, 3, 15, .02)
M.add(tube([V(.02, HB + .03, -.135) + V(math.cos(a) * .026, math.sin(a) * .016, math.sin(a) * .024) for a in np.linspace(0, 2 * pi, 15)], .011, 6, COAT2, 'head', up=V(0, .5, 1)), sub=1)
tress(M, (.02, HB + .03, -.13), [(.04, HB - .06, -.17), (.06, HB - .18, -.165), (.05, HB - .3, -.17)], .032, 6, .02, 9)
# 코에 걸친 둥근 안경
for k in (1, -1): c = V(.042 * k, HB + .078, .128); M.add(tube([c + V(math.cos(a) * .03, math.sin(a) * .027, -abs(math.cos(a) + k) * .003) for a in np.linspace(0, 2 * pi, 25)], .0034, 5, GOLD, 'head', up=V(0, 0, 1)), sub=0); M.add(tube(cr([c + V(.03 * k, .004, -.003), V(.1 * k, HB + .09, .07), V(.112 * k, HB + .092, -.01)], 4), .003, 4, GOLD, 'head'), sub=0)
M.add(tube([V(-.013, HB + .082, .129), V(0, HB + .088, .132), V(.013, HB + .082, .129)], .0034, 4, GOLD, 'head'), sub=0)
# 3.1에서 더한 파츠
# 잎사귀 단을 두른 짧은 망토, 어깨 가방, 머리의 잔꽃, 속치마
SH = [(1.525, .092, .084, -.012, 24), (1.47, .178, .136, -.014, 28), (1.39, .214, .176, -.018, 36), (1.31, .226, .194, -.022, 48)]
v, f = skin([ring((0, y, z), a, b, 27, 2.2, *g(o), False) for y, a, b, z, o in SH], False); M.add(Part(v, [q[::-1] for q in f], COAT2, yw), solid=.011, inner=GOLD); piping(M, SH, yw, GOLD, .006, out=.012)
for i in range(15): d = 52 + i * 18.3; p = at(1.318, .226, .194, -.022, d, out=.006); n = V(math.sin(math.radians(d)), 0, math.cos(math.radians(d))); leafp(M, p + Y * .012 + n * .004, p - Y * .05 + n * .012, yw, [GLOW, COAT][i % 2], .02, n)
c = V(0, 1.475, .136); [leafp(M, c, c + V(math.sin(a) * .045, math.cos(a) * .045, .004), 'chest', GLOW, .012) for a in (-2.2, -1.3, 1.3, 2.2)]; stud(M, c, (0, 0, 1), 'chest', GOLD, .02); stud(M, c + V(0, 0, .007), (0, 0, 1), 'chest', RED, .012)
c = V(-.235, .9, -.05); M.add(boxp(c, (.07, .14, .16), LEATH, 'hips'), sub=0, bevel=.018, sharp=50); M.add(boxp(c + V(-.006, .03, 0), (.076, .085, .166), BELT, 'hips'), sub=0, bevel=.014, sharp=50); [M.add(tube([c + V(-.047, .06, z), c + V(-.047, -.05, z)], .009, 5, LEATH, 'hips', flat=.4), sub=0) for z in (-.045, .045)]; [stud(M, c + V(-.05, -.012, z), (-1, 0, 0), 'hips', GOLD, .01) for z in (-.045, .045)]
for i in range(5): p = c + V(.0, .075, -.06 + i * .028); M.add(tube([p, p + V(-.012, .05 + .012 * (i % 2), .004 * (i - 2))], .004, 4, COAT2, 'hips'), sub=0); flower(M, p + V(-.012, .055 + .012 * (i % 2), .004 * (i - 2)), (-.6, .8, .2), 'hips', [RED, LACE, GLOW][i % 3], GOLD, .018, 1, 5)
for i, (x, y, z, m) in enumerate(((.104, .2, .062, RED), (.114, .175, .035, LACE), (.108, .225, .03, GLOW))): flower(M, (x, HB + y, z), (.9, .3, .4), 'head', m, GOLD, .022, 2, 5); leafp(M, (x, HB + y - .01, z), (x + .012, HB + y - .045, z - .02), 'head', COAT2, .01, (1, .2, .3))
save(M, 'rowan', C)
