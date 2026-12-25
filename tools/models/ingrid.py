# 잉그리드(석공): 돌가루 묻은 가죽 앞치마, 돌판 어깨, 두 갈래로 땋은 밀빛 머리. 실행: python ingrid.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.2, 1.0, .0)), ('h1', 'head', (0, 1.72, -.06)), ('h2', 'h1', (0, 1.5, -.02))]))
C = colors(skin=(0xf4cdb0, .3), hair=(0xd8b070, .8), hair2=(0xa87c44, .6), hair3=(0xf4dca4, 1), coat=(0x8a8478, .1), coat2=(0x5c564e, .1), line=(0xd09a4c, .6), leath=(0x7c5434, .5), shirt=(0xe8dcc8, 0), pant=(0x4a4640, .1), boot=(0x3c2c20, .6), brass=(0xd0a04c, 1), glove=(0x5a4028, .5), steel=(0xa8a49c, .5), belt=(0x4a3020, .5), sole=(0x17120e, 0), red=(0xb04c30, .2), glow=(0xffd890, 0), gold=(0xe4b45c, .9), lace=(0xf4eee0, 0))
common(M, SHIRT, LEATH, PANT, .5, False, GLOVE)
JK = [(1.49, .104, .088, -.012, 30), (1.44, .184, .134, -.01, 22), (1.34, .19, .162, -.004, 14), (1.22, .174, .15, -.004, 10), (1.1, .166, .138, -.004, 10), (1.0, .182, .15, -.004, 12)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .005, out=.007); arms(M, COAT, LINE, 1.22, .004); collar(M, COAT2, LINE, .06, 34); boots(M, LEATH, LINE, BRASS, .5, 4); cuffs(M, LEATH, LINE, BRASS, 1.12, .95)
for k in (1, -1):
    # 돌판을 겹친 어깨
    for i, (dx, dy, w) in enumerate(((0, .0, .13), (.032, -.045, .12), (.056, -.095, .1))): q = rot('z', (-.45 - i * .28) * k); M.add(boxp(V((.2 + dx) * k, 1.475 + dy, -.01), (w, .034, .17 - i * .015), [STEEL, COAT2, STEEL][i], yw, q), sub=0, bevel=.012, sharp=45)
    TR = [(1.02, .182, .15, -.004, (8, 172)), (.88, .212, .18, -.008, (12, 168)), (.74, .236, .206, -.012, (16, 162)), (.62, .25, .224, -.014, (22, 156))]
tails(M, TR, LEATH, edge=LINE)
belt(M, 1.03, .184, .154)
# 앞치마와 연장
aw = lambda p: torso(p) if p[1] > 1.0 else {'hips': ss(.7, 1.0, p[1]), 'cfL': (1 - ss(.7, 1.0, p[1])) * .5, 'cfR': (1 - ss(.7, 1.0, p[1])) * .5}
G = lambda y, x: V(x, y, np.interp(y, [.62, .8, .95, 1.05, 1.15, 1.32], [.252, .236, .196, .172, .17, .178]) - 1.6 * x * x); Ys = (1.32, 1.18, 1.05, .92, .78, .62); Ws = (.09, .12, .145, .15, .15, .145)
v = np.array([G(y, u * w) for y, w in zip(Ys, Ws) for u in np.linspace(-1, 1, 9)]); M.add(Part(v, [(i * 9 + j, (i + 1) * 9 + j, (i + 1) * 9 + j + 1, i * 9 + j + 1) for i in range(5) for j in range(8)], LEATH, aw), solid=.013, inner=BELT)
for k in (1, -1): M.add(tube(cr([(.085 * k, 1.31, .176), (.11 * k, 1.42, .14), (.09 * k, 1.5, .04)], 4), .012, 6, BELT, torso, flat=.35), sub=1); stud(M, (.085 * k, 1.3, .185), (0, 0, 1), torso, BRASS, .013)
c = at(.98, .19, .16, -.004, -62, out=.03)
for i, m in enumerate((STEEL, BRASS, STEEL)): p = c + V(.028 * i, 0, .012 * i); M.add(tube([p + V(0, .05, 0), p + V(-.008, -.13, .01)], .011, 8, m, 'hips', taper=[1, .5]), sub=0); M.add(tube([p + V(0, .1, 0), p + V(0, .045, 0)], .015, 8, LEATH, 'hips'), sub=0)
c = V(.225, .92, .0); M.add(boxp(c, (.05, .13, .12), LEATH, 'bell'), sub=0, bevel=.014, sharp=45); M.add(boxp(c + V(.006, .045, 0), (.05, .045, .126), BELT, 'bell'), sub=0, bevel=.008, sharp=45); stud(M, c + V(.034, .03, 0), (1, 0, 0), 'bell', BRASS, .012)
scarf(M, RED, .024, 1.53)
S = hair(M, 'part', .06, .0, 91, .05, 3, 15, .03)
for k in (1, -1):
    P = cr([(.098 * k, HB + .1, .0), (.125 * k, HB - .02, .06), (.12 * k, HB - .16, .125), (.11 * k, HB - .3, .15), (.108 * k, HB - .4, .15)], 5); w = lambda p: {'h1': 1} if p[1] > HB - .12 else ({'h2': 1} if p[1] < HB - .2 else {'h1': .5, 'h2': .5}); cord(M, P, w, HAIR, .026, 3)
    e = P[-1]; M.add(tube([e + V(0, .02, 0), e + V(0, -.012, 0)], .026, 8, RED, 'h2'), sub=0); strand(M, [e, e + V(0, -.05, .004), e + V(.006 * k, -.1, 0)], .032, HAIR3, 'h2')
B = band(M, .215, RED, .014, .006); ears(M, STEEL); save(M, 'ingrid', C)
