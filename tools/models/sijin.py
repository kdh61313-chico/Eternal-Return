# 한시진(시계 수리공): 보랏빛 머리, 외눈 확대경, 톱니 어깨판, 줄무늬 조끼와 뒤가 긴 겉옷. 실행: python sijin.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.17, 1.02, .05)), ('h1', 'head', (0, 1.72, -.13)), ('h2', 'h1', (0, 1.58, -.15))]))
C = colors(skin=(0xeed0bc, .3), hair=(0x6a5a9c, .8), hair2=(0x453a70, .6), hair3=(0xb8a8ec, 1), coat=(0x2a2440, .2), coat2=(0x4a3f70, .3), line=(0xd8b060, .8), leath=(0x4e3428, .5), shirt=(0xeae6f0, 0), pant=(0x26222f, .1), boot=(0x2a2230, .9), brass=(0xdcb464, 1), glove=(0x1e1b28, .5), steel=(0xb4b8c8, 1), belt=(0x3a2a24, .5), sole=(0x121016, 0), red=(0x8a6cf0, 1), glow=(0xc8b8ff, .4), gold=(0xe8c070, 1), lace=(0xf4f0f8, 0))
common(M, SHIRT, LACE, PANT, .43, True, GLOVE)
# 조끼: 세로 줄무늬
VS = [(1.44, .15, .115, -.01, 26), (1.36, .162, .143, -.004, 14), (1.27, .154, .137, -.004, 5), (1.17, .134, .112, -.004, 3), (1.09, .134, .108, -.004, 5), (1.02, .15, .118, -.004, 16)]
shell(M, VS, COAT2, LINE)
for k in (1, -1):
    for d in (22, 40, 58): M.add(tube(cr([at(y, a, b, z, max(d, q + 4) * k, out=.007) for y, a, b, z, q in VS], 2), .0026, 4, GLOW, torso), sub=0)
for i in range(5): y = 1.32 - i * .055; stud(M, (.018, y, .14 - max(0, i - 1) * .0085), (0, 0, 1), torso, GOLD, .0095, .008)
# 앞이 짧고 뒤가 긴 겉옷
JK = [(1.49, .1, .084, -.012, 44), (1.44, .175, .127, -.01, 40), (1.34, .181, .156, -.004, 44), (1.24, .168, .148, -.004, 50), (1.14, .152, .13, -.004, 60), (1.05, .162, .134, -.004, 72)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .0045, out=.007)
TR = [(1.06, .164, .136, -.004, (74, 177)), (.92, .206, .176, -.01, (88, 175)), (.76, .24, .214, -.02, (102, 171)), (.6, .262, .24, -.03, (116, 166)), (.46, .272, .254, -.038, (130, 160)), (.44, .273, .255, -.039, (133, 158))]
tails(M, TR, COAT, edge=LINE)
for k in (1, -1): piping(M, TR[:-1], tw(k), GOLD, .004, side=k, out=.007); c = at(.66, .256, .232, -.026, 135 * k, out=.012); gear(M, c, .034, 8, GOLD, tw(k), rot('y', math.radians(135 * k)), .008)
arms(M, COAT, LINE, 1.08, .006); cuffs(M, COAT2, LINE, GOLD, 1.06, .965); boots(M, BOOT, LINE, GOLD, .41, 2); collar(M, COAT, LINE, .1, 48)
# 넓은 깃
for k in (1, -1): v = np.array([V(.07 * k, 1.5, .068), V(.135 * k, 1.42, .118), V(.118 * k, 1.36, .152), V(.142 * k, 1.33, .143), V(.1 * k, 1.22, .15), V(.085 * k, 1.35, .15)]); M.add(Part(v, [(0, 1, 2, 5), (5, 2, 3, 4)] if k < 0 else [(5, 2, 1, 0), (4, 3, 2, 5)], COAT2, torso), solid=.01, inner=LINE)
# 목의 천 장식과 태엽 브로치
for i, (x, l) in enumerate(((-.018, .1), (.018, .11), (0, .13))): M.add(tube(cr([(x * .4, 1.5, .086), (x, 1.46, .118), (x * 1.6, 1.5 - l, .135 + i * .004)], 4), .024, 6, LACE, 'chest', flat=.35), sub=1)
scarf(M, LACE, .017, 1.54); stud(M, (0, 1.487, .118), (0, .2, 1), 'chest', RED, .018, .012); gear(M, (0, 1.487, .114), .026, 10, GOLD, 'chest', th=.007)
# 왼쪽 어깨의 톱니 어깨판
q = rot('z', -.85) @ rot('x', -pi / 2); c = V(.232, 1.478, -.012)
for r, n, m, o in ((.078, 12, BRASS, 0), (.054, 9, STEEL, .016), (.03, 7, GOLD, .03)): gear(M, c + rot('z', -.85) @ V(0, o, 0), r, n, m, yw, q, .013)
stud(M, c + rot('z', -.85) @ V(0, .036, 0), rot('z', -.85) @ V(0, 1, 0), yw, RED, .014, .012)
for d in (1.35, 1.27): M.add(tube(hoop(AX, d, -.015, .078, .084), .0085, 6, LEATH if d > 1.3 else GOLD, 'armL', up=Y), sub=0)
# 도구 허리띠: 작은 나사돌리개, 집게
belt(M, 1.035, .152, .12, w='hips')
for i, d in enumerate((-40, -56, -72, -88)): c = at(1.01, .17, .138, -.004, d, out=.014); M.add(tube([c + V(0, -.04, 0), c + V(0, .02, 0)], .0065, 6, [LEATH, RED, STEEL, LEATH][i], 'hips'), sub=0); M.add(tube([c + V(0, .02, 0), c + V(0, .062 + i % 2 * .014, .002)], .0035, 5, STEEL, 'hips'), sub=0)
c = at(1.0, .165, .133, -.004, -64, out=.008); M.add(boxp(c, (.11, .055, .02), LEATH, 'hips', rot('y', -1.12)), sub=0, bevel=.006, sharp=45)
# 줄에 매단 회중시계
E0 = V(.205, .9, .1); q = rot('y', .9)
for p, m in (([(0, -.008), (.04, -.008), (.045, 0), (.04, .008), (.036, .009)], GOLD), ([(0, .0085), (.036, .0085)], LACE)): z = lathe(p, 20, axis='z', mat=m, w='bell'); z.v = z.v @ q.T + E0; M.add(z, sub=1 if m == GOLD else 0)
for a, l in ((.0, .028), (-1.05, .02)): d = V(math.sin(a), math.cos(a), 0); M.add(tube([E0 + q @ V(0, 0, .0105), E0 + q @ (d * l + V(0, 0, .0105))], .0026, 4, COAT, 'bell'), sub=0)
for i in range(12): a = i * pi / 6; stud(M, E0 + q @ V(math.sin(a) * .03, math.cos(a) * .03, .008), q @ V(0, 0, 1), 'bell', RED if i % 3 == 0 else COAT, .003, .002)
M.add(tube([E0 + V(math.cos(a) * .011, .055 + math.sin(a) * .011, 0) for a in np.linspace(0, 2 * pi, 11)], .0035, 5, GOLD, 'bell'), sub=0); chain(M, [E0 + V(0, .066, 0), (.19, 1.0, .1), (.12, 1.05, .125), (.05, 1.17, .125)], torso, GOLD, .008, .0026)
# 비스듬히 넘긴 머리, 목 뒤의 짧은 꽁지
S = hair(M, 'swept', .01, .008, 63, -.02, 2, 14)
S([(.03, HB + .276, .05), (.0, HB + .268, .112), (-.05, HB + .21, .127), (-.082, HB + .12, .112), (-.076, HB + .06, .1)], .03); S([(.035, HB + .278, .048), (.008, HB + .27, .116), (-.04, HB + .212, .132), (-.066, HB + .14, .12)], .013, HAIR3)
tress(M, (0, HB + .06, -.128), [(.01, HB + .0, -.16), (.03, HB - .09, -.17), (.01, HB - .19, -.155)], .026, 5, .014, 9); M.add(tube(hoop(0, HB + .035, -.145, .024, .022, 11), .009, 6, RED, 'h1', up=Y), sub=0)
# 외눈 확대경과 이마 끈
M.add(tube([(math.sin(a) * .107, HB + .185 + .03 * math.sin(a), math.cos(a) * .127 - .003) for a in np.linspace(0, 2 * pi, 25)], .008, 6, LEATH, 'head', up=Y, flat=.5), sub=1)
c = V(.043, HB + .107, .108); q = rot('y', .2)
for p, m, sb in (([(.026, 0), (.031, .004), (.031, .02), (.026, .026), (.023, .024), (.023, .01)], GOLD, 0),): z = lathe(p, 18, axis='z', mat=m, w='head'); z.v = z.v @ q.T + c; M.add(z, sub=sb, sharp=40)
gear(M, c + q @ V(.034, .016, .008), .015, 7, STEEL, 'head', q, .006); M.add(tube([c + V(.03, .012, 0), (.092, HB + .16, .07), (.104, HB + .205, .03)], .005, 5, GOLD, 'head'), sub=0); chain(M, [c + V(.026, -.02, .008), (.086, HB + .02, .07), (.097, HB + .06, .01)], 'head', GOLD, .006, .002)
for k in (1, -1): stud(M, (k * .098, HB + .055, .004), (k, 0, .2), 'head', RED, .008)
save(M, 'sijin', C)
