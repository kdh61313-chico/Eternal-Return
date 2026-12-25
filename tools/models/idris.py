# 이드리스(지도 제작자): 짙은 초록 긴 외투, 등에 멘 지도통, 둥근 안경, 묶어 올린 머릿수건. 실행: python idris.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.19, 1.0, .03)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.62, -.17))]))
C = colors(skin=(0xb07c54, .3), hair=(0x2a2422, .7), hair2=(0x1a1614, .5), hair3=(0x6c5648, .8), coat=(0x2c6850, .2), coat2=(0x1c4438, .2), line=(0xe0c078, .7), leath=(0x8c6038, .5), shirt=(0xf0e6d0, 0), pant=(0x54483c, .1), boot=(0x4c3424, .6), brass=(0xe0b45c, 1), glove=(0x6a4a30, .4), steel=(0xc4ccc8, 1), belt=(0x5c3c24, .5), sole=(0x18130f, 0), red=(0xc86038, .2), glow=(0xc8f4e0, 0), gold=(0xf0cc74, 1), lace=(0xf4ecd8, 0))
common(M, SHIRT, LEATH, PANT, .46, False, GLOVE)
JK = [(1.49, .1, .084, -.012, 34), (1.44, .172, .126, -.01, 26), (1.35, .178, .15, -.004, 20), (1.24, .164, .14, -.004, 17), (1.13, .154, .128, -.004, 17), (1.02, .17, .142, -.006, 22)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .005, out=.007); collar(M, COAT, LINE, .09, 38)
TR = [(1.03, .172, .144, -.006, (22, 178)), (.86, .212, .184, -.014, (30, 178)), (.66, .252, .228, -.024, (38, 178)), (.46, .28, .258, -.034, (44, 178))]
tails(M, TR, COAT, edge=LINE); arms(M, COAT, LINE, 1.06, .014, LINE); boots(M, LEATH, LINE, BRASS, .48, 3); belt(M, 1.06, .16, .134)
for i in range(4): stud(M, at(1.33 - i * .06, .17, .148, -.004, 24, out=.01), (.3, 0, 1), torso, GOLD, .011)
# 등에 멘 지도통 셋
for i, (x, l, m) in enumerate(((-.05, .54, LEATH), (.03, .62, COAT2), (.1, .5, LEATH))):
    q = rot('z', .42 - i * .06); c = V(x, 1.26, -.2 - (i % 2) * .035); M.add(tube([c + q @ V(0, -l / 2, 0), c + q @ V(0, l / 2, 0)], .037, 14, m, 'chest'), sub=0, sharp=45)
    for u in (-.5, -.36, .36, .5): M.add(tube([c + q @ V(math.sin(a) * .038, l * u, math.cos(a) * .038) for a in np.linspace(0, 2 * pi, 15)], .007, 5, BRASS, 'chest'), sub=0)
    if i == 1: M.add(tube([c + q @ V(0, l / 2, 0), c + q @ V(0, l / 2 + .09, 0)], .026, 12, LACE, 'chest'), sub=0, sharp=45)
M.add(tube(cr([(.13, 1.46, -.1), (.13, 1.5, .02), (.05, 1.38, .15), (-.08, 1.22, .15), (-.165, 1.1, .05), (-.12, 1.08, -.12)], 5), .015, 6, LEATH, torso, flat=.4), sub=1)
# 허리의 나침반과 접은 지도
c = V(.205, .93, .05); M.add(lathe([(0, -.012), (.046, -.012), (.05, 0), (.046, .012), (0, .012)], 20, c, axis='x', mat=BRASS, w='bell'), sub=0, sharp=45); M.add(lathe([(0, .012), (.038, .013), (.038, .015), (0, .015)], 20, c, axis='x', mat=LACE, w='bell'), sub=0); M.add(boxp(c + V(.018, 0, 0), (.004, .06, .012), RED, 'bell', rot('x', .6)), sub=0); chain(M, [c + V(0, .05, 0), (.17, 1.05, .05)], 'bell', BRASS, .009, .003)
for i in range(3): M.add(boxp(V(-.192 - i * .008, .97 - i * .012, .03), (.012, .13, .1), [LACE, LEATH, LACE][i], 'hips', rot('x', .1 * i)), sub=0, bevel=.003, sharp=30)
for k in (1, -1): M.add(tube(cr([(.1 * k, 1.5, .05), (.122 * k, 1.43, .12), (.108 * k, 1.35, .148), (.08 * k, 1.27, .148)], 4), .026, 6, COAT2, torso, flat=.28, taper=[.55, .7, .9, 1.1, 1.15, 1.1, .95, .75, .5, .3, .2, .15, .08]), sub=1)
scarf(M, RED, .022, 1.53)
S = hair(M, 'swept', .05, .012, 97, .06, 3, 16, .03)
# 머릿수건: 겹친 주름과 뒤로 늘어진 끝
B = hug(M, .2)
for i, (y, r, m) in enumerate(((.2, .0, RED), (.222, .004, LACE), (.244, -.002, RED))): b = hug(M, y, -.12, .02); M.add(loop([b(a, .008 + r) for a in np.linspace(0, 2 * pi, 41)[:-1]], .011, .016, m, 'head'), sub=1)
for k in (1, -1): M.add(tube(cr([(0, HB + .2, -.15), (.03 * k, HB + .12, -.19), (.045 * k, HB - .02, -.2), (.05 * k, HB - .14, -.21)], 4), .024, 6, RED, 'h1', flat=.3), sub=1)
# 둥근 안경
for k in (1, -1): M.add(tube([(.042 * k + math.sin(a) * .03, HB + .118 + math.cos(a) * .028, .121 - abs(.042 * k + math.sin(a) * .03) * .24) for a in np.linspace(0, 2 * pi, 23)], .0026, 5, GOLD, 'head'), sub=0); M.add(tube([(.071 * k, HB + .122, .104), (.1 * k, HB + .124, .02)], .0024, 4, GOLD, 'head'), sub=0)
M.add(tube([(-.013, HB + .12, .119), (0, HB + .125, .122), (.013, HB + .12, .119)], .0026, 4, GOLD, 'head'), sub=0); ears(M, GOLD); save(M, 'idris', C)
