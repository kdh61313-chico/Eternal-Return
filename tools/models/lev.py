# 레브(고철상): 덧댄 붉은 조끼, 철판을 이은 왼팔, 등에 멘 말굽 자석, 삐죽한 잿빛 머리. 실행: python lev.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.2, 1.0, .02)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.64, -.18))]))
C = colors(skin=(0xe8c0a0, .3), hair=(0x9a9490, .6), hair2=(0x5c5654, .4), hair3=(0xd4ccc4, .8), coat=(0xb8483c, .1), coat2=(0x4c4844, .3), line=(0xe8a848, .3), leath=(0x74492c, .5), shirt=(0xc8bca8, 0), pant=(0x4c5058, .1), boot=(0x3a2c24, .6), brass=(0xc88c44, 1), glove=(0x4c3828, .4), steel=(0x98a0a4, 1), belt=(0x3c2c20, .5), sole=(0x15110f, 0), red=(0xd04838, .4), glow=(0xffc870, 0), gold=(0xe0a848, 1), lace=(0xe4dccc, 0))
common(M, SHIRT, LEATH, PANT, .46, False, GLOVE)
JK = [(1.49, .112, .092, -.012, 36), (1.44, .186, .136, -.01, 32), (1.34, .194, .166, -.004, 28), (1.22, .18, .154, -.004, 26), (1.1, .174, .146, -.004, 26), (1.0, .186, .154, -.004, 30)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .006, out=.007); collar(M, COAT2, LINE, .08, 40); boots(M, BOOT, LINE, STEEL, .46, 4); belt(M, 1.03, .188, .158)
TR = [(1.01, .188, .156, -.006, (30, 176)), (.9, .212, .18, -.01, (34, 172)), (.8, .226, .196, -.014, (40, 166))]
tails(M, TR, COAT, edge=LINE)
# 서로 다른 천을 덧댄 자국
for d, y, m, r in ((40, 1.36, COAT2, .2), (-46, 1.2, LINE, -.3), (52, 1.12, COAT2, .1), (-38, 1.4, LEATH, .3)):
    p = at(y, .188, .16, -.004, d, out=.008); R = rot('y', math.radians(d)) @ rot('z', r); M.add(boxp(p, (.06, .055, .008), m, torso, R), sub=0, bevel=.003, sharp=30)
    for sx in (-1, 1):
        for sy in (-1, 0, 1): M.add(tube([p + R @ V(sx * .024, sy * .018, .005), p + R @ V(sx * .036, sy * .018, .005)], .0028, 4, LACE, torso), sub=0)
# 왼팔의 철판과 나사
for i, (y, r, m) in enumerate(((1.4, .078, STEEL), (1.335, .074, BRASS), (1.27, .071, STEEL), (1.2, .068, STEEL), (1.13, .066, BRASS), (1.06, .064, STEEL), (.99, .06, STEEL))):
    b_ = 'armL' if y > 1.16 else 'foreL'; v, f = skin([ring((AX, y + h, -.015), a, a * 1.08, 14) for h, a in ((.034, r - .006), (.03, r + .004), (-.026, r + .009), (-.032, r - .002))], True, True, True); M.add(Part(v, outward(v, f), m, b_), sub=0, sharp=40)
    stud(M, (AX + r + .008, y, -.015), (1, 0, 0), b_, GOLD, .009)
gear(M, (AX + .085, 1.46, -.01), .058, 9, BRASS, yw, rot('y', pi / 2) @ rot('x', .3), .02); M.add(tube(hoop(-AX, 1.3, -.015, .055, .059), .014, 6, RED, 'armR', up=Y, flat=.6), sub=0); M.add(tube(hoop(-AX, 1.01, -.015, .055, .059), .018, 6, LEATH, 'foreR', up=Y, flat=.7), sub=0)
# 등에 멘 말굽 자석
q = rot('z', .5); c = V(0, 1.3, -.225); U = [c + q @ V(math.cos(a) * .13, math.sin(a) * .13 + .04, 0) for a in np.linspace(0, pi, 17)]; M.add(tube([c + q @ V(.13, -.07, 0)] + U + [c + q @ V(-.13, -.07, 0)], .042, 10, RED, 'chest'), sub=0, sharp=50)
for k in (1, -1): M.add(tube([c + q @ V(.13 * k, -.07, 0), c + q @ V(.13 * k, -.15, 0)], .044, 10, STEEL, 'chest'), sub=0, sharp=50)
M.add(tube(cr([(-.14, 1.46, -.1), (-.13, 1.5, .03), (-.04, 1.36, .168), (.09, 1.2, .162), (.175, 1.08, .05), (.12, 1.1, -.13)], 5), .017, 6, LEATH, torso, flat=.4), sub=1)
# 허리에 매단 깡통과 톱니
c = V(.215, .91, .03); M.add(lathe([(0, -.07), (.045, -.07), (.045, .05), (.04, .05), (.038, -.05), (0, -.05)], 14, c, mat=STEEL, w='bell'), sub=0, sharp=45); gear(M, c + V(.03, .08, .02), .036, 8, BRASS, 'bell', rot('y', 1.2)); M.add(tube([c + V(0, .02, 0), c + V(-.01, .12, .015)], .008, 5, LINE, 'bell'), sub=0); chain(M, [c + V(0, .05, .04), (.2, .98, .09), (.16, 1.02, .12)], 'bell', STEEL, .01, .0035)
scarf(M, LINE, .024, 1.53)
S = hair(M, 'spike', .06, .03, 101, .08, 3, 18, .04)
for i, a in enumerate(np.linspace(0, 2 * pi, 10)[:-1]): d = V(math.sin(a) * .6, 1, math.cos(a) * .4 - .2); S([(math.sin(a) * .05, HB + .262, math.cos(a) * .06 - .01), (math.sin(a) * .075, HB + .296, math.cos(a) * .075 - .02), (math.sin(a) * .11, HB + .33 + (i % 3) * .008, math.cos(a) * .1 - .05)], .032, [HAIR, HAIR3, HAIR2][i % 3])
# 콧등의 흉터 띠와 이마 물안경
B = band(M, .212, LEATH, .011, .005)
for s in (-.32, .32):
    c = B(s, .006); q = rot('y', s) @ rot('x', -.25)
    for p, m in (([(.022, 0), (.032, .002), (.032, .022), (.026, .027), (.022, .006)], BRASS), ([(0, .01), (.022, .014), (.014, .019), (0, .021)], GLOW)): z = lathe(p, 16, axis='z', mat=m, w='head'); z.v = z.v @ q.T + c; M.add(z, sub=0, sharp=40)
ears(M, STEEL, .012); save(M, 'lev', C)
