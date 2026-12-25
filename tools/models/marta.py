# 마르타(등대지기): 짙은 남색 외투 위 노란 비옷 망토, 허리의 등불, 바닷바람에 바랜 은청색 단발. 실행: python marta.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.2, .98, .05)), ('h1', 'head', (0, 1.72, -.13)), ('h2', 'h1', (0, 1.6, -.15))]))
C = colors(skin=(0xf0ccb4, .3), hair=(0xb4ccd8, .9), hair2=(0x7890a4, .6), hair3=(0xeefaff, 1), coat=(0x24405c, .2), coat2=(0xf0b838, .4), line=(0xf4f0e4, .1), leath=(0x7c5438, .5), shirt=(0xf0ece0, 0), pant=(0x2c3448, .1), boot=(0xe0a42c, .6), brass=(0xd8a850, 1), glove=(0x24405c, .3), steel=(0xb8c4cc, 1), belt=(0x5c3c28, .5), sole=(0x14161c, 0), red=(0xd84c3c, .2), glow=(0xfff0a0, 0), gold=(0xf4cc68, 1), lace=(0xffffff, 0))
common(M, SHIRT, LEATH, PANT, .5, False, GLOVE)
JK = [(1.49, .104, .088, -.012, 24), (1.44, .174, .128, -.01, 14), (1.35, .178, .152, -.004, 6), (1.24, .16, .138, -.004, 5), (1.13, .15, .124, -.004, 5), (1.02, .172, .144, -.004, 8)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .005, out=.007); arms(M, COAT, LINE, 1.04, .012); boots(M, BOOT, LINE, BRASS, .5, 3); belt(M, 1.08, .162, .134)
TR = [(1.01, .174, .146, -.004, (14, 178)), (.88, .212, .182, -.012, (18, 176)), (.74, .244, .216, -.02, (24, 174)), (.6, .266, .24, -.026, (30, 172))]
tails(M, TR, COAT, edge=LINE)
for k in (1, -1):
    for i in range(3): stud(M, at(1.36 - i * .075, .178, .152, -.004, 17 * k, out=.01), (.3 * k, 0, 1), torso, GOLD, .013)
# 노란 비옷 망토: 앞이 조금 열리고 뒤가 길다
SH = [(1.525, .098, .09, -.012, 20), (1.47, .19, .148, -.014, 26), (1.38, .234, .194, -.018, 32), (1.28, .252, .216, -.024, 42), (1.2, .258, .226, -.03, 58)]
v, f = skin([ring((0, y, z), a, b, 27, 2.2, *g(o), False) for y, a, b, z, o in SH], False); M.add(Part(v, [q[::-1] for q in f], COAT2, yw), solid=.011, inner=LINE); piping(M, SH, yw, LINE, .006, out=.012)
M.add(tube([at(1.2 + .0, .258, .226, -.03, d, out=.006) for d in np.linspace(60, 300, 31)], .007, 5, LINE, yw, up=Y), sub=0); stud(M, (0, 1.5, .096), (0, 0, 1), torso, GOLD, .02)
# 뒤로 젖힌 모자
v, f = skin([ring((0, 1.5 + h, z), a, b, 23, 2.1, *g(48), False) for h, a, b, z in ((-.0, .1, .09, -.03), (.03, .15, .14, -.05), (.062, .164, .165, -.06), (.085, .14, .15, -.055))], False); M.add(Part(v, [q[::-1] for q in f], COAT2, lambda p: {'chest': .75, 'neck': .25}), solid=.014, inner=LINE)
# 허리의 등불과 매듭 밧줄
c = V(.225, .9, .06); M.add(lathe([(0, -.06), (.036, -.06), (.042, -.045), (.042, .04), (.026, .06), (0, .065)], 12, c, mat=GLOW, w='bell'), sub=0, sharp=45)
for y, r in ((-.055, .045), (.045, .046), (.0, .044)): M.add(tube(hoop(c[0], c[1] + y, c[2], r, r), .006, 5, BRASS, 'bell', up=Y), sub=0)
for i in range(4): a = i * pi / 2 + .4; M.add(tube([c + V(math.sin(a) * .044, -.055, math.cos(a) * .044), c + V(math.sin(a) * .045, .045, math.cos(a) * .045)], .0045, 4, BRASS, 'bell'), sub=0)
M.add(tube([c + V(math.sin(a) * .036, .06 + math.cos(a) * .036, 0) for a in np.linspace(-1.6, 1.6, 11)], .005, 5, BRASS, 'bell'), sub=0)
for r in (.05, .042, .034): cord(M, [V(-.2, .93, .05) + V(-.01, math.cos(a) * r, math.sin(a) * r) for a in np.linspace(0, 2 * pi, 17)], 'hips', LEATH, .009, 2)
S = hair(M, 'part', .0, .014, 121, -.03, 3, 13, .03, .036)
# 앞머리에 꽂은 나침반 핀
B = hug(M, .215); p = B(.72, .006); stud(M, p, (.62, .2, .78), 'head', GOLD, .02, .008); stud(M, p + V(.005, .001, .006), (.62, .2, .78), 'head', RED, .009, .008); ears(M, GOLD, .012); save(M, 'marta', C)
