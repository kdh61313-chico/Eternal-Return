# 서유안(사진사): 겨자색 짧은 외투, 빵모자, 필름 통 허리띠, 어깨에 건 필름 띠. 실행: python yuan.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.18, 1.0, -.03)), ('h1', 'head', (0, 1.78, -.13)), ('h2', 'h1', (0, 1.64, -.17))]))
C = colors(skin=(0xf6d6be, .3), hair=(0x3c4250, .7), hair2=(0x272b36, .5), hair3=(0x8a93b0, .9), coat=(0xc89a34, .2), coat2=(0x9c7326, .2), line=(0x2a2a32, 0), leath=(0x5a3a28, .5), shirt=(0xf0ece2, 0), pant=(0x33363f, .1), boot=(0x4a3024, .7), brass=(0xc8ccd0, 1), glove=(0x2a2a30, .4), steel=(0x8c949c, 1), belt=(0x2e2622, .5), sole=(0x18140f, 0), red=(0xc83a36, .3), glow=(0xfff2c0, 0), gold=(0xe6c878, 1), lace=(0xf6f0e0, 0))
common(M, SHIRT, LEATH, PANT, .46, True, GLOVE)
JK = [(1.49, .1, .084, -.012, 30), (1.44, .172, .124, -.01, 24), (1.34, .18, .152, -.004, 16), (1.24, .172, .146, -.004, 12), (1.14, .166, .138, -.004, 12), (1.04, .182, .15, -.006, 13), (.94, .204, .172, -.008, 18), (.9, .21, .178, -.009, 21)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .004, out=.007); arms(M, COAT, LINE, 1.06, .012); cuffs(M, LEATH, LINE, BRASS, 1.04, .955); boots(M, BOOT, LINE, GOLD, .42, 2); collar(M, COAT2, LINE, .09, 40)
# 어깨 덧천, 두 줄 단추, 옆주머니
for k in (1, -1):
    v, f = skin([ring((0, y, -.014), a, b, 9, 2.1, *((math.radians(38 * k), math.radians(142 * k))), False) for y, a, b in [(1.5, .1, .084), (1.475, .165, .12), (1.43, .215, .15), (1.385, .232, .162)]], False); M.add(Part(v, f if k < 0 else [q[::-1] for q in f], COAT2, yw), solid=.011, inner=LINE)
    for i in range(4): y = 1.34 - i * .085; stud(M, at(y, .176, .15, -.004, 24 * k, out=.012), (.4 * k, 0, 1), torso, BRASS, .012, .008)
    c = at(1.02, .186, .155, -.006, 55 * k, out=.012); q = rot('y', .95 * k); M.add(boxp(c, (.09, .075, .018), COAT, torso, q), sub=0, bevel=.007, sharp=45); M.add(boxp(c + q @ V(0, .03, .006), (.096, .03, .014), COAT2, torso, q), sub=0, bevel=.005, sharp=45); stud(M, c + q @ V(0, .022, .014), q @ V(0, 0, 1), torso, BRASS, .008)
# 나비넥타이 대신 붉은 끈 리본
B = V(0, 1.475, .1)
for k in (1, -1): M.add(tube(cr([B, B + V(.045 * k, .022, .008), B + V(.05 * k, -.016, .01), B], 5), .011, 6, RED, 'chest', flat=.35), sub=1); M.add(tube(cr([B, B + V(.018 * k, -.05, .022), B + V(.026 * k, -.1, .032)], 4), .01, 5, RED, 'chest', flat=.35), sub=1)
stud(M, B + V(0, 0, .008), (0, 0, 1), 'chest', GOLD, .013, .01)
# 비스듬한 끈과 필름 통
M.add(tube(cr([(-.12, 1.49, .06), (-.1, 1.4, .15), (.02, 1.24, .162), (.13, 1.12, .11), (.185, 1.04, .03)], 4), .016, 6, LEATH, torso, flat=.26), sub=1)
for i, t in enumerate((.25, .45, .65, .85)):
    p = cr([(-.12, 1.49, .06), (-.1, 1.4, .15), (.02, 1.24, .162), (.13, 1.12, .11), (.185, 1.04, .03)], 10)[int(t * 40)] + V(0, 0, .022); M.add(lathe([(0, -.026), (.016, -.026), (.016, .018), (.018, .018), (.018, .027), (0, .028)], 12, p, mat=[STEEL, RED, STEEL, GOLD][i], w=torso), sub=0)
# 허리에 늘어뜨린 필름 띠: 흔들린다
F0 = V(.2, .99, .02)
for i in range(9):
    c = F0 + V(.022 + .018 * math.sin(i * .8), -.028 - i * .04, .012 * math.cos(i * .8)); q = rot('y', pi / 2 - .5 + .12 * i) @ rot('x', .12 * math.sin(i * .8)); M.add(boxp(c, (.05, .038, .0035), LINE, 'bell', q), sub=0); M.add(boxp(c, (.03, .026, .005), GLOW if i % 3 == 1 else GOLD, 'bell', q), sub=0)
M.add(lathe([(0, -.03), (.02, -.03), (.02, -.022), (.013, -.02), (.013, .02), (.02, .022), (.02, .03), (0, .03)], 14, F0 + V(.012, .012, 0), mat=STEEL, w='hips'), sub=0)
# 왼쪽 가슴에 매단 작은 사진기
c = V(.045, 1.2, .185); M.add(boxp(c, (.085, .06, .04), LINE, torso), sub=0, bevel=.008, sharp=45); M.add(boxp(c + V(0, .032, 0), (.034, .016, .028), BRASS, torso), sub=0, bevel=.004)
M.add(lathe([(0, 0), (.026, 0), (.026, .018), (.021, .024), (.018, .016), (0, .014)], 16, c + V(0, -.002, .02), 'z', BRASS, torso), sub=0); M.add(lathe([(0, .012), (.017, .012), (0, .02)], 14, c + V(0, -.002, .02), 'z', GLOW, torso), sub=1); stud(M, c + V(.031, .032, 0), (0, 1, 0), torso, RED, .007)
# 단발머리와 비스듬한 빵모자
S = hair(M, 'blunt', -.01, .016, 21, -.01, 3, 13)
q = rot('z', .24) @ rot('x', -.12); hc = V(-.012, HB + .235, -.012)
for p, m in (([(.098, -.012), (.106, -.004), (.106, .012), (.1, .018)], LINE), ([(.1, .012), (.14, .02), (.163, .042), (.15, .066), (.1, .084), (.04, .092), (0, .093)], COAT2)): z = lathe(p, 26, mat=m, w='head'); z.v = (z.v * V(1, 1, 1.16)) @ q.T + hc; M.add(z, sub=1)
stud(M, hc + q @ V(0, .09, 0), q @ V(0, 1, 0), 'head', COAT, .012, .02); c = hc + q @ V(.09, .004, .072); r = q @ rot('y', .85); M.add(boxp(c, (.036, .026, .006), GOLD, 'head', r), sub=0, bevel=.003); M.add(boxp(c + r @ V(0, 0, .004), (.02, .013, .004), GLOW, 'head', r), sub=0)
for k in (1, -1): stud(M, (k * .098, HB + .055, .004), (k, 0, .2), 'head', BRASS, .009)
save(M, 'yuan', C)
