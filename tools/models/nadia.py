# 나디아(직조공): 줄무늬를 엮어 넣은 숄과 치마, 실타래를 꽂은 허리띠, 적갈색 긴 땋은 머리. 실행: python nadia.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.17, 1.03, .06)), ('h1', 'head', (.08, 1.68, -.06)), ('h2', 'h1', (.11, 1.48, .06))]))
C = colors(skin=(0xecc0a0, .3), hair=(0x9c4c3c, .9), hair2=(0x642c2c, .6), hair3=(0xd88460, 1), coat=(0x7c58b4, .2), coat2=(0x3c2c68, .2), line=(0xf4e4c4, .1), leath=(0x8c5c44, .4), shirt=(0xfaf2e4, 0), pant=(0x3c2c50, .1), boot=(0x6c3c50, .5), brass=(0xdcb060, 1), glove=(0xecc0a0, .3), steel=(0xd0d4e0, 1), belt=(0x4c2c48, .4), sole=(0x181018, 0), red=(0xe0586c, .2), glow=(0x7cdcd0, .1), gold=(0xf0c868, .6), lace=(0xffffff, .1))
common(M, SHIRT, COAT2, SHIRT, .42, True, GLOVE)
JK = [(1.46, .13, .1, -.012, 42), (1.42, .17, .128, -.01, 34), (1.34, .172, .15, -.004, 22), (1.24, .15, .132, -.004, 14), (1.14, .136, .112, -.004, 10), (1.08, .142, .116, -.004, 10)]
shell(M, JK, COAT2, GOLD); arms(M, SHIRT, RED, 1.03, .035, RED); boots(M, BOOT, GOLD, GOLD, .42, 2)
for i in range(4): cord(M, [at(1.32 - i * .055, .165 - i * .008, .146 - i * .008, -.004, d, out=.012) for d in np.linspace(-(16 - i * 1.5), 16 - i * 1.5, 7)], torso, GOLD, .006, 2)
# 여러 색 줄을 엮은 치마
for k in (1, -1):
    SK = [(1.07, .152, .122, -.004, (0, 180)), (.94, .204, .174, -.01, (0, 180)), (.8, .24, .21, -.016, (0, 180)), (.64, .268, .24, -.02, (0, 180))]; frill(M, SK, tw(k), COAT, k, 6, .014, .008, LINE)
    for y, a, b, m in ((.9, .216, .186, GOLD), (.87, .224, .194, RED), (.84, .232, .202, LINE), (.75, .25, .22, GLOW), (.72, .255, .226, GOLD), (.67, .264, .236, RED)): M.add(tube([at(y, a, b, -.016, d * k, out=.016 + .006 * math.sin(d / 30 * 2 * pi)) for d in np.linspace(2, 178, 31)], .0085, 5, m, tw(k), up=Y, flat=.5), sub=0)
# 비스듬히 두른 숄: 마름모 무늬와 술
SH = [(1.525, .09, .082, -.012, 16), (1.46, .186, .142, -.013, 20), (1.37, .22, .182, -.016, 30), (1.29, .232, .198, -.02, 44)]
v, f = skin([ring((0, y, z), a, b, 27, 2.2, *g(o), False) for y, a, b, z, o in SH], False); M.add(Part(v, [q[::-1] for q in f], COAT, yw), solid=.011, inner=LINE)
for y, a, b, z, m, o in ((1.42, .204, .162, -.014, RED, 28), (1.4, .211, .17, -.014, GOLD, 29), (1.33, .228, .192, -.018, GLOW, 38)): M.add(tube([at(y, a, b, z, d, out=.012) for d in np.linspace(o, 360 - o, 41)], .0065, 5, m, yw, up=Y), sub=0)
for i in range(19): d = 46 + i * 14.9; p = at(1.292, .232, .198, -.02, d, out=.006); q = V(math.sin(math.radians(d)), 0, math.cos(math.radians(d))); M.add(tube([p, p - Y * .055 + q * .01], .0065, 5, [GOLD, RED, LINE][i % 3], yw), sub=0)
stud(M, (0, 1.49, .1), (0, 0, 1), torso, GOLD, .022); stud(M, (0, 1.49, .108), (0, 0, 1), torso, GLOW, .012)
# 허리띠에 꽂은 실타래
belt(M, 1.075, .15, .122)
for i, (d, m) in enumerate(((48, RED), (66, GLOW), (84, GOLD), (-60, LINE), (-78, RED))):
    p = at(1.03, .176, .146, -.004, d, out=.028); M.add(lathe([(0, -.042), (.024, -.042), (.024, -.034), (.011, -.032), (.011, .032), (.024, .034), (.024, .042), (0, .042)], 12, p, mat=LEATH, w='hips'), sub=0, sharp=40); M.add(lathe([(.011, -.031), (.022, -.024), (.024, 0), (.022, .024), (.011, .031)], 12, p, mat=m, w='hips'), sub=0)
M.add(tube(cr([at(1.03, .176, .146, -.004, 66, out=.05), V(.23, .9, .1), V(.2, .82, .14), V(.24, .74, .13)], 5), .004, 4, GLOW, 'bell'), sub=0)
S = hair(M, 'part', .03, .0, 123, -.03, 3, 15, .03)
B = band(M, .205, COAT, .017, .006)
for i in range(13): a = -1.5 + i * .25; stud(M, B(a, .009), (math.sin(a), 0, math.cos(a)), 'head', [GOLD, RED, GLOW][i % 3], .0075)
P = cr([(.06, HB + .06, -.12), (.115, HB - .02, -.06), (.13, HB - .12, .04), (.12, HB - .26, .13), (.115, HB - .42, .15), (.12, HB - .52, .15)], 5); w = lambda p: {'h1': 1} if p[1] > HB - .1 else ({'h2': 1} if p[1] < HB - .24 else {'h1': .5, 'h2': .5}); plait(M, P, w, .027)
e = P[-1]; M.add(tube([e + V(0, .025, 0), e + V(0, -.012, 0)], .03, 8, GOLD, 'h2'), sub=0); strand(M, [e, e + V(0, -.06, .004), e + V(.01, -.12, 0)], .036, HAIR3, 'h2')
ears(M, GLOW, .013)
# 3.1에서 더한 파츠
# 머리의 북바늘 비녀와 꽃, 팔의 무늬 띠, 겹 속치마
for a, m in ((.28, GOLD), (-.2, LINE)): d = V(math.cos(a) * .9, .35 + a, -.1); d /= np.linalg.norm(d); p = V(-.04, HB + .245, -.1); M.add(tube([p - d * .1, p + d * .13], .006, 6, m, 'head', taper=[.3, 1]), sub=0); stud(M, p + d * .13, d, 'head', GLOW if a > 0 else RED, .013, .014)
for i, (x, y, z, m) in enumerate(((.1, .235, .05, RED), (.112, .215, .02, GOLD), (.09, .255, .02, GLOW))): flower(M, (x, HB + y, z), (.9, .4, .4), 'head', m, LINE, .026, 2, 6)
for s, k in (('L', 1), ('R', -1)):
    for y, m in ((1.27, COAT), (1.25, GOLD), (1.23, RED)): M.add(tube(hoop(AX * k, y, -.015, .076, .082), .009, 6, m, 'arm' + s, up=Y, flat=.6), sub=0)
skirt(M, [(1.0, .17, .14), (.8, .232, .202), (.58, .27, .244)], SHIRT, GOLD, [(.6, RED, .007), (.615, GLOW, .004)], 9, .012)
save(M, 'nadia', C)
