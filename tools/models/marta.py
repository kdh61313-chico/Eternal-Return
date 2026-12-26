# 마르타(등대지기): 짙은 남색 외투 위 노란 비옷 망토, 허리의 등불, 바닷바람에 바랜 은청색 단발. 실행: python marta.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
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
B = hug(M, .215); p = B(.72, .006); ears(M, GOLD, .012)
# 3.1에서 더한 파츠
# 등대지기 모자, 망토의 등대 줄무늬, 목도리, 망원경
T = hat(M, [(.15, .205), (.142, .212), (.14, .245), (.158, .275), (.15, .3), (.08, .312), (.02, .315)], COAT, LINE, (.142, .228, LINE, .012), (0, -.004, -.012), -.12, 'head', 1.12)
M.add(tube(cr([T(V(math.sin(a) * .144, HB + .214 - .016 * math.cos(a), math.cos(a) * .186 + .004)) for a in np.linspace(-1.0, 1.0, 9)], 3), .024, 6, COAT, 'head', up=Y, flat=.28, taper=[.3] + [1] * 23 + [.3]), sub=1); p = T(V(0, HB + .252, .152)); stud(M, p, (0, .1, 1), 'head', GOLD, .026, .008); stud(M, p + V(0, 0, .007), (0, .1, 1), 'head', GLOW, .013, .01)
for i in range(8): a = i * pi / 4; M.add(tube([p + V(math.sin(a) * .018, math.cos(a) * .018, .003), p + V(math.sin(a) * .036, math.cos(a) * .036, .001)], .0035, 4, GOLD, 'head', taper=[1, .3]), sub=0)
for y, a, b, z, o, m in ((1.36, .238, .199, -.02, 36, RED), (1.33, .244, .205, -.021, 38, RED), (1.27, .2535, .218, -.025, 45, LINE)): M.add(tube([at(y, a, b, z, d, out=.013) for d in np.linspace(o, 360 - o, 37)], .012, 5, m, yw, up=Y, flat=.45), sub=0)
scarf(M, RED, .026, 1.535); M.add(tube(cr([V(.03, 1.52, .09), V(.055, 1.44, .15), V(.05, 1.33, .17), V(.06, 1.24, .165)], 5), .03, 6, RED, 'chest', up=V(0, 0, 1), flat=.3), sub=1); [M.add(tube([V(.06 + (j - 1.5) * .014, 1.245, .167), V(.06 + (j - 1.5) * .017, 1.205, .168)], .006, 4, LINE, 'chest'), sub=0) for j in range(4)]
c = V(-.18, 1.0, .1); q = rot('z', -.5); [M.add(tube([c + q @ V(0, y0, 0), c + q @ V(0, y1, 0)], r, 12, m, 'hips'), sub=0, sharp=40) for y0, y1, r, m in ((-.1, -.02, .019, LEATH), (-.02, .05, .023, BRASS), (.05, .1, .027, LEATH), (.1, .112, .03, GOLD))]
skirt(M, [(1.0, .15, .124), (.9, .19, .164), (.78, .214, .192)], PANT, LINE, [], 5, .008)
save(M, 'marta', C)
