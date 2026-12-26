# 엘리아스(오르간 연주자): 악보처럼 줄이 그어진 긴 자락 외투, 높은 깃과 겹 넥타이, 어깨 뒤의 작은 관, 잿빛 단발. 실행: python elias.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'chest', (0, 1.36, -.2)), ('h1', 'head', (0, 1.7, -.13)), ('h2', 'h1', (0, 1.55, -.15))]))
C = colors(skin=(0xfae0d4, .2), hair=(0x6c6478, .9), hair2=(0x443e54, .7), hair3=(0xb4a8c4, 1), coat=(0x2c2438, .3), coat2=(0x6c3450, .3), line=(0xe8dcc4, .2), leath=(0x3c2c38, .6), shirt=(0xf8f4ec, 0), pant=(0x34303c, .1), boot=(0x1c1820, .9), brass=(0xd8b060, 1), glove=(0xf8f4ec, .1), steel=(0xc8ccd8, 1), belt=(0x241c28, .6), sole=(0x100e12, 0), red=(0x9c3c5c, .4), glow=(0xb4f0c0, 0), gold=(0xf0cc7c, 1), lace=(0xffffff, .1))
common(M, SHIRT, LEATH, PANT, .46, False, GLOVE)
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.44, .15, .11), (1.34, .162, .14), (1.2, .148, .128), (1.06, .148, .12), (1.03, .14, .112)]], True); M.add(Part(v, outward(v, f), COAT2, torso), sub=1)
for i in range(4): [stud(M, at(1.32 - i * .062, .158 - i * .004, .138 - i * .005, -.004, d, out=.004), (d / 60, 0, 1), torso, GOLD, .008) for d in (9, -9)]
JK = [(1.49, .106, .09, -.012, 36), (1.44, .18, .13, -.01, 30), (1.35, .184, .156, -.004, 30), (1.24, .164, .142, -.004, 34), (1.13, .152, .126, -.004, 40), (1.03, .168, .138, -.004, 48)]
shell(M, JK, COAT, GOLD); piping(M, JK, torso, GOLD, .0055, out=.008); arms(M, COAT, GOLD, 1.02, .012, GOLD); cuffs(M, SHIRT, LINE, GOLD, 1.02, .965)
collar(M, COAT, GOLD, .1, 40); boots(M, BOOT, COAT2, GOLD, .46, 2)
# 오선처럼 다섯 줄이 흐르는 뒷자락
TR = [(1.03, .17, .14, -.004, (52, 178)), (.88, .21, .186, -.02, (58, 177)), (.7, .236, .222, -.045, (66, 176)), (.5, .25, .25, -.07, (80, 175)), (.36, .24, .256, -.085, (100, 174))]; tails(M, TR, COAT, edge=GOLD)
for k in (1, -1):
    for i in range(5): M.add(tube(cr([at(y, a, b, z, (lo + (hi - lo) * (.14 + i * .17)) * k, out=.012) for y, a, b, z, (lo, hi) in TR], 3), .0032, 4, LINE, tw(k)), sub=0)
    for i, (r, h) in enumerate(((1, .3), (2, .62), (3, .2), (2, .85))):
        y, a, b, z, (lo, hi) = TR[r]; p = at(y - .02, a, b, z, (lo + (hi - lo) * h) * k, out=.016); n = V(p[0], 0, p[2]); stud(M, p, n, tw(k), LINE, .013, .004); M.add(tube([p + V(0, 0, 0), p + V(0, .065, 0)], .003, 4, LINE, tw(k)), sub=0)
# 겹 넥타이와 브로치
for i, (y, w_) in enumerate(((1.47, .05), (1.435, .058), (1.395, .062))): M.add(tube([V(x * w_, y - .016 * abs(x) + .006 * math.sin(x * 9), .118 + i * .012 - .02 * x * x) for x in np.linspace(-1, 1, 11)], .02, 6, LACE, 'chest', up=V(0, 0, 1), flat=1.5, taper=[.5] + [1] * 9 + [.5]), sub=1)
stud(M, (0, 1.48, .13), (0, 0, 1), 'chest', GOLD, .02); stud(M, (0, 1.48, .137), (0, 0, 1), 'chest', GLOW, .012)
# 등에 진 작은 관 일곱
M.add(boxp(V(0, 1.24, -.21), (.25, .05, .06), LEATH, 'chest'), sub=0, bevel=.012, sharp=45)
for i in range(7):
    x = (i - 3) * .036; h = .24 + .07 * (3 - abs(i - 3)); r = .015; b = 'bell'; M.add(lathe([(0, 0), (r * .5, .01), (r, .05), (r, h), (r * .8, h), (r * .8, h - .03), (0, h - .03)], 10, (x, 1.25, -.215), mat=BRASS if i % 2 else STEEL, w=b), sub=0, sharp=40); M.add(boxp(V(x, 1.335, -.231), (.013, .022, .006), COAT, b), sub=0)
for y in (1.31, 1.4): M.add(tube([V(x, y, -.234) for x in (-.13, 0, .13)], .007, 5, GOLD, 'bell'), sub=0)
for k in (1, -1): M.add(tube(cr([V(.1 * k, 1.24, -.19), V(.115 * k, 1.42, -.15), V(.12 * k, 1.515, .0), V(.128 * k, 1.42, .112), V(.172 * k, 1.28, .045), V(.12 * k, 1.23, -.14)], 5), .011, 6, BELT, torso, flat=.4), sub=1)
chain(M, [V(.03, 1.27, .152), V(.075, 1.22, .148), V(.11, 1.27, .125)], torso, GOLD, .007)
S = hair(M, 'swept', .02, .012, 132, -.01, 3, 14, .02, .036)
for i, a in enumerate((2.5, 2.9, 3.3, 3.7)): S([(math.sin(a) * .1, HB + .1, math.cos(a) * .12), (math.sin(a) * .11, HB + .02, math.cos(a) * .14), (math.sin(a) * .12, HB - .055, math.cos(a) * .17), (math.sin(a) * .15, HB - .08, math.cos(a) * .2)], .03, [HAIR, HAIR2][i % 2], 'h1')
# 한쪽 눈의 외알 안경
c = V(-.043, HB + .1, .112); M.add(tube([c + V(math.cos(a) * .028, math.sin(a) * .028, 0) for a in np.linspace(0, 2 * pi, 25)], .0036, 5, GOLD, 'head', up=V(0, 0, 1)), sub=0); chain(M, [c + V(-.028, 0, -.004), V(-.108, HB + .02, .07), V(-.11, HB - .06, .06), V(-.09, 1.5, .1)], 'head', GOLD, .0045, .0014)
ears(M, GOLD, .009);
# 3.2에서 다듬은 장식
CP = [(1.51, .095, .083, -.014, 40), (1.465, .185, .142, -.016, 46), (1.41, .222, .178, -.02, 52), (1.31, .232, .2, -.03, 58)]; cape(M, CP, COAT2, GOLD, COAT)
for i in range(5): y = 1.425 - i * .02; M.add(tube([at(y, np.interp(y, [1.31, 1.41, 1.465], [.232, .222, .185]), np.interp(y, [1.31, 1.41, 1.465], [.2, .178, .142]), -.021, d, out=.012) for d in np.linspace(64, 296, 45)], .0026, 4, LINE, yw, up=Y), sub=0)
for i, d in enumerate((74, 92, 108, 124, 236, 252, 268, 286)): y = 1.35 + (i * 7 % 4) * .02; p = at(y, .23, .194, -.024, d, out=.016); n = V(math.sin(math.radians(d)), 0, math.cos(math.radians(d))); stud(M, p, n, yw, GOLD, .011, .004); M.add(tube([p, p + Y * .05], .003, 4, GOLD, yw), sub=0)
stripe(M, GOLD); knees(M, COAT2, GOLD, .53, .036); sleeve(M, 1.16, GOLD, .078, .005); bow(M, (0, HB + .005, -.165), 'h1', COAT2, .05, GOLD, (0, .1, -1), 1.6)
save(M, 'elias', C)
