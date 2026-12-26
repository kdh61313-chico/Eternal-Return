# 소냐(전신 기사): 청록 작업 재킷, 등에 멘 전선 물레, 귀를 덮은 수신기, 끝만 청록인 검은 단발. 실행: python sonya.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.2, 1.0, .04)), ('h1', 'head', (0, 1.72, -.13)), ('h2', 'h1', (0, 1.6, -.15))]))
C = colors(skin=(0xf6d4be, .3), hair=(0x2c3040, 1), hair2=(0x181a26, .7), hair3=(0x3cd0c0, 1), coat=(0x1f8a88, .2), coat2=(0x1c3444, .2), line=(0xf0a040, .4), leath=(0x5c4438, .5), shirt=(0x2a2e3c, 0), pant=(0x30384c, .1), boot=(0x24262e, .8), brass=(0xd89850, 1), glove=(0xf0a040, .3), steel=(0xa8b8c0, 1), belt=(0x24262e, .5), sole=(0x101216, 0), red=(0xe05840, .3), glow=(0x90fff0, 0), gold=(0xf0b860, 1), lace=(0xf4f4ec, 0))
common(M, SHIRT, LEATH, PANT, .5, False, GLOVE)
JK = [(1.49, .106, .09, -.012, 34), (1.44, .178, .132, -.01, 26), (1.35, .184, .158, -.004, 18), (1.25, .176, .152, -.004, 14), (1.18, .17, .144, -.004, 14), (1.16, .16, .134, -.004, 15)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .006, out=.007); collar(M, COAT2, LINE, .075, 36); arms(M, COAT, LINE, 1.02, .01, LINE); boots(M, BOOT, LINE, STEEL, .5, 4)
for s, k in (('L', 1), ('R', -1)):
    for y, r in ((1.33, .075), (1.3, .074)): M.add(tube(hoop(AX * k, y, -.014, r, r * 1.07), .009, 6, LACE if y > 1.31 else LINE, 'arm' + s, up=Y, flat=.6), sub=0)
    p = V((LX + .083) * k, .76, .02); M.add(boxp(p, (.034, .12, .1), COAT2, 'leg' + s), sub=0, bevel=.01, sharp=45); M.add(boxp(p + V(.004 * k, .04, 0), (.038, .045, .106), LEATH, 'leg' + s), sub=0, bevel=.008, sharp=45); stud(M, p + V(.024 * k, .026, 0), (k, 0, 0), 'leg' + s, GOLD, .01)
    for i, m in enumerate((STEEL, LINE, GLOW)): M.add(tube([p + V(0, .05, -.03 + i * .03), p + V(.003 * k, .11, -.03 + i * .03)], .008, 6, m, 'leg' + s), sub=0)
v, f = skin([ring((0, y, -.004), a, b, 24, 2.2) for y, a, b in [(1.0, .164, .138), (1.004, .17, .144), (1.05, .164, .138), (1.09, .154, .128), (1.094, .146, .12)]]); M.add(Part(v, outward(v, f), BELT, torso), sub=1); buckle(M, (0, 1.045, .142), torso, GOLD, (.056, .046, .014))
# 허리의 작은 전신기와 말린 띠
c = V(.215, .97, .05); M.add(boxp(c, (.06, .06, .11), LEATH, 'bell'), sub=0, bevel=.007, sharp=40); M.add(tube([c + V(.0, .036, -.04), c + V(0, .05, 0), c + V(0, .042, .045)], .007, 6, BRASS, 'bell'), sub=0); stud(M, c + V(0, .046, .045), (0, 1, 0), 'bell', RED, .013)
M.add(tube(cr([c + V(.02, .02, -.05), c + V(.05, -.03, -.05), c + V(.03, -.1, -.02), c + V(.07, -.16, -.04), c + V(.04, -.23, -.02)], 5), .018, 5, LACE, 'bell', flat=.12), sub=1)
# 등의 전선 물레
q = rot('x', .06); c = V(0, 1.32, -.235)
for z0, m in ((-.055, STEEL), (.055, STEEL)): z = lathe([(0, z0 - .006), (.135, z0 - .006), (.14, z0), (.135, z0 + .006), (0, z0 + .006)], 24, axis='z', mat=m, w='chest'); z.v = z.v @ q.T + c; M.add(z, sub=0, sharp=40)
for i in range(6): M.add(tube([c + q @ V(math.sin(a) * (.1 + .006 * (i % 2)), math.cos(a) * (.1 + .006 * (i % 2)), -.04 + i * .016) for a in np.linspace(0, 2 * pi, 25)], .011, 6, BRASS if i % 2 else LINE, 'chest', up=V(0, 0, 1)), sub=0)
for i in range(6): a = i * pi / 3; stud(M, c + q @ V(math.sin(a) * .07, math.cos(a) * .07, -.062), (0, 0, -1), 'chest', GOLD if i % 2 else GLOW, .014)
M.add(tube(cr([c + V(.1, -.02, .02), V(.17, 1.2, -.13), V(.19, 1.08, -.06), V(.2, 1.0, .02)], 5), .007, 5, LINE, torso), sub=0)
for k in (1, -1): M.add(tube(cr([V(.09 * k, 1.42, -.16), V(.11 * k, 1.5, -.05), V(.115 * k, 1.495, .045), V(.122 * k, 1.38, .118), V(.17 * k, 1.21, .04), V(.1 * k, 1.2, -.15)], 5), .014, 6, BELT, torso, flat=.4), sub=1)
S = hair(M, 'blunt', .0, .012, 125, -.02, 3, 13, .03, .036)
B = hug(M, .1)
# 수신기: 머리띠와 귀덮개
M.add(tube([V(math.sin(a) * .126, HB + .1 + math.cos(a) * .196, -.012) for a in np.linspace(-1.5, 1.5, 25)], .012, 7, COAT2, 'head', up=V(0, 0, 1), flat=1.5), sub=1)
for k in (1, -1):
    c = V(.118 * k, HB + .1, -.01); q = rot('y', pi / 2 * k); 
    for part, m in (([(0, -.01), (.044, -.01), (.048, .004), (.046, .022), (.036, .032), (0, .034)], COAT2), ([(.026, .033), (.032, .036), (.026, .04)], LINE), ([(0, .034), (.018, .036), (0, .042)], GLOW)): z = lathe(part, 18, axis='z', mat=m, w='head'); z.v = z.v @ q.T + c; M.add(z, sub=0, sharp=45)
M.add(tube([V(.15, HB + .12, -.02), V(.158, HB + .22, -.03), V(.162, HB + .33, -.04)], .005, 5, STEEL, 'head'), sub=0); stud(M, (.162, HB + .33, -.04), (0, 1, 0), 'head', RED, .011, .012)
M.add(tube(cr([V(-.15, HB + .08, .0), V(-.135, HB + .03, .06), V(-.08, HB + .012, .118)], 4), .005, 5, STEEL, 'head'), sub=0); stud(M, (-.076, HB + .012, .12), (.3, 0, 1), 'head', COAT2, .011, .01)
# 3.1에서 더한 파츠
# 가슴 연장 띠, 어깨 보호대, 물레의 살과 감긴 전선, 무릎 덧대
for i, (x, m) in enumerate(((-.1, LEATH), (.1, LEATH))): p = at(1.27, .176, .154, -.004, 33 * (1 if x > 0 else -1), out=.012); pouch(M, p, m, COAT2, GOLD, (.062, .07, .03), torso, .55 * (1 if x > 0 else -1))
for i in range(3): p = at(1.33, .182, .157, -.004, -29 - i * 6, out=.02); M.add(tube([p - Y * .01, p + Y * .055], .006, 6, [RED, STEEL, LINE][i], torso), sub=0)
for s, k in (('L', 1), ('R', -1)):
    c = V(.205 * k, 1.485, -.012); v, f = skin([ring((c[0] - .02 * k + d * k, c[1] + h, c[2]), a, b, 18, 2.2) for h, d, a, b in ((-.05, .03, .078, .096), (-.02, .024, .08, .098), (.022, .006, .064, .082), (.044, -.01, .034, .05))], True, False, True); M.add(Part(v, outward(v, f), COAT2, yw), solid=.007, inner=LINE, sharp=60); M.add(tube([c + V((.01 + math.sin(a) * .08) * k, -.048, math.cos(a) * .098) for a in np.linspace(0, 2 * pi, 23)], .007, 5, LINE, yw, up=Y), sub=0)
    kw = lambda p, s=s: {'leg' + s: .5, 'shin' + s: .5}; M.add(boxp((LX * k, .53, .072), (.09, .11, .03), COAT2, kw), sub=1, bevel=.012, sharp=60); [M.add(tube([V(LX * k - .034, y, .09), V(LX * k + .034, y, .09)], .005, 4, LINE, kw), sub=0) for y in (.505, .53, .555)]
c = V(0, 1.32, -.235)
for i in range(6): a = i * pi / 3 + pi / 6; M.add(tube([c + V(math.sin(a) * .03, math.cos(a) * .03, -.066), c + V(math.sin(a) * .128, math.cos(a) * .128, -.066)], .011, 5, COAT2, 'chest', up=V(0, 0, 1), flat=.5), sub=0)
for r, m in ((.13, LINE), (.096, BRASS), (.082, LINE), (.045, GOLD)): M.add(tube([c + V(math.sin(a) * r, math.cos(a) * r, -.066) for a in np.linspace(0, 2 * pi, 31)], .007, 5, m, 'chest', up=V(0, 0, 1)), sub=0)
stud(M, c + V(0, 0, -.064), (0, 0, -1), 'chest', GLOW, .026, .014)
save(M, 'sonya', C)
