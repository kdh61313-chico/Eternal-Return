# 하루카(우산 장인): 짧은 겉옷과 넓은 주름바지, 등에 멘 접은 우산 둘, 물방울 비녀와 높이 묶은 남색 머리. 실행: python haruka.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.15, 1.04, .1)), ('h1', 'head', (0, 1.84, -.14)), ('h2', 'h1', (0, 1.6, -.22))]))
C = colors(skin=(0xfce0d0, .3), hair=(0x34407c, 1), hair2=(0x1c2450, .9), hair3=(0x7ca0e4, 1), coat=(0xf4f0e8, .2), coat2=(0x3c5cac, .3), line=(0xd84c5c, .3), leath=(0x74503c, .5), shirt=(0x28305c, 0), pant=(0x2c3c78, .2), boot=(0x2c2c44, .7), brass=(0xd8b46c, 1), glove=(0x28305c, .2), steel=(0xb8c8dc, 1), belt=(0xd84c5c, .3), sole=(0x12121c, 0), red=(0xe85c68, .3), glow=(0xa8d8ff, .3), gold=(0xf4d080, 1), lace=(0xd0e4fc, .2))
common(M, SHIRT, SHIRT, SHIRT, .34, True, GLOVE); boots(M, BOOT, LINE, GOLD, .34, 1)
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.46, .15, .112), (1.36, .17, .148), (1.24, .152, .134), (1.1, .14, .116), (1.06, .136, .112)]], True); M.add(Part(v, outward(v, f), COAT2, torso), sub=1)
JK = [(1.5, .1, .086, -.012, 20), (1.45, .176, .13, -.01, 16), (1.35, .182, .158, -.004, 9), (1.24, .16, .142, -.004, 4), (1.13, .15, .126, -.004, 3)]
shell(M, JK, COAT, LINE)
for k in (1, -1): M.add(tube(cr([V(.055 * k, 1.545, -.05), V(.074 * k, 1.52, .03), V(.055 * k, 1.44, .125), V(.012 * k, 1.33, .168), V(-.03 * k, 1.22, .152)], 5), .019, 6, COAT2 if k > 0 else LINE, torso, flat=.4), sub=1)
# 넓게 벌어진 소매와 물방울 무늬
for s, k in (('L', 1), ('R', -1)):
    aw = lambda p, s=s: {'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: ss(1.09, 1.23, p[1]) * (1 - ss(1.4, 1.5, p[1]) * .5), 'fore' + s: 1 - ss(1.09, 1.23, p[1])}; R = [(1.505, .05, .056, -.013), (1.47, .076, .082, -.013), (1.36, .078, .088, -.016), (1.24, .08, .108, -.03), (1.12, .084, .134, -.048), (1.03, .086, .152, -.06)]
    v, f = skin([ring((AX * k * (.95 if y > 1.46 else 1), y, z), a, b, 20, 2.2) for y, a, b, z in R], True, True, False); M.add(Part(v, outward(v, f), COAT, aw), solid=.009, inner=COAT2)
    for y, a, b, z, m, r in ((1.034, .088, .154, -.06, LINE, .009), (1.075, .087, .146, -.054, COAT2, .006)): M.add(tube([V(AX * k + math.sin(q) * a, y, z + math.cos(q) * b) for q in np.linspace(0, 2 * pi, 23)], r, 5, m, aw, up=Y), sub=0)
    for y, z in ((1.15, .02), (1.13, -.07), (1.21, -.03), (1.27, .01)): stud(M, (AX * k + .083 * k, y, z), (k, 0, 0), aw, [COAT2, LACE][int(y * 100) % 2], .015, .003)
# 허리띠와 매듭, 주름바지
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.05, .152, .126), (1.054, .16, .134), (1.11, .154, .13), (1.17, .152, .13), (1.174, .144, .122)]]); M.add(Part(v, outward(v, f), LINE, torso), sub=1); cord(M, [at(1.112, .156, .132, -.004, math.degrees(a), out=.008) for a in np.linspace(0, 2 * pi, 33)], torso, GOLD, .0075, 1); flower(M, (0, 1.112, .144), (0, 0, 1), torso, LACE, GOLD, .026, 2, 5)
bow(M, (0, 1.12, -.15), 'hips', LINE, .1, GOLD, (0, 0, -1), 2.2)
for s, k in (('L', 1), ('R', -1)):
    x = LX * k; pw = lambda p, s=s: {'hips': ss(.84, 1.0, p[1]), 'leg' + s: (1 - ss(.84, 1.0, p[1])) * ss(.42, .6, p[1]), 'shin' + s: 1 - ss(.42, .6, p[1])}; n = 30; rs = []
    for y, a, b in [(1.07, .084, .118), (.96, .102, .138), (.8, .118, .152), (.6, .132, .166), (.42, .142, .176)]: pl = .009 * min(1, (1.07 - y) / .12); rs.append([V(x * (.82 if y > 1 else 1.03) + math.sin(q) * (a + pl * (1 if j % 2 else -1)), y, math.cos(q) * (b + pl * (1 if j % 2 else -1)) - .004) for j, q in enumerate(np.linspace(0, 2 * pi, n + 1)[:-1])])
    v, f = skin(rs, True, True, False); M.add(Part(v, outward(v, f), PANT, pw), solid=.008, inner=SHIRT); M.add(tube([V(x * 1.03 + math.sin(q) * .147, .43, math.cos(q) * .181 - .004) for q in np.linspace(0, 2 * pi, 25)], .007, 5, LACE, pw, up=Y), sub=0)
for i, (z, l) in enumerate(((.06, .16), (.09, .12))): cord(M, [V(.15, 1.05, z + .03), V(.175, .97, z + .05), V(.18, 1.03 - l, z + .06)], 'bell', [GOLD, LINE][i], .006, 4); tassel(M, (.18, 1.02 - l, z + .06), 'bell', [LINE, LACE][i], GOLD, .06, .012)
# 등에 엇갈려 멘 접은 우산 둘
for i, k in enumerate((1, -1)):
    q = rot('z', .62 * k); c = V(0, 1.28, -.2 - i * .035); T = lambda p: c + q @ V(*p); m = (LINE, COAT2)[i]
    for j in range(8): a = j * pi / 4; M.add(tube([T((math.sin(a) * r, y, math.cos(a) * r)) for y, r in ((-.24, .012), (-.16, .026), (.0, .034), (.16, .03), (.22, .014))], .016, 5, [m, LACE][j % 4 == 0], 'chest', up=q @ V(math.sin(a), 0, math.cos(a)), flat=.7), sub=0)
    M.add(tube([T((0, -.32, 0)), T((0, .34, 0))], .008, 6, LEATH, 'chest'), sub=0); M.add(tube([T((math.sin(a) * .038, .06, math.cos(a) * .038)) for a in np.linspace(0, 2 * pi, 15)], .006, 5, GOLD, 'chest', up=q @ Y), sub=0); tassel(M, T((0, -.32, 0)), 'chest', GOLD, BRASS, .06, .011)
M.add(tube(cr([V(-.12, 1.44, -.13), V(-.14, 1.52, .0), V(-.08, 1.4, .155), V(.04, 1.26, .164), V(.15, 1.14, .08), V(.1, 1.2, -.14)], 5), .012, 6, GOLD, torso, flat=.4), sub=1)
S = hair(M, 'blunt', .13, .0, 137, -.05, 3, 15, .03)
for k in (1, -1): S([(.075 * k, HB + .22, .07), (.114 * k, HB + .1, .07), (.112 * k, HB - .04, .062), (.104 * k, HB - .13, .06)], .032); S([(.08 * k, HB + .2, .075), (.117 * k, HB + .08, .076), (.114 * k, HB - .05, .068)], .012, HAIR3)
tress(M, (0, HB + .255, -.115), [(0, HB + .24, -.21), (0, HB + .06, -.265), (0, HB - .16, -.25), (0, HB - .36, -.215), (0, HB - .46, -.23)], .042, 9, .034, 11); M.add(tube([V(math.sin(a) * .034, HB + .243 + math.cos(a) * .026, -.15 - math.cos(a) * .014) for a in np.linspace(0, 2 * pi, 17)], .013, 7, LINE, 'head', up=V(0, .3, 1)), sub=1)
M.add(tube([V(-.12, HB + .29, -.13), V(.12, HB + .245, -.12)], .0055, 6, GOLD, 'head'), sub=0); [stud(M, (-.125, HB + .29 - j * .022, -.13), (-1, 0, .2), 'head', [GLOW, LACE, GLOW][j], .013 - j * .002, .012) for j in range(3)]; flower(M, (.1, HB + .255, -.095), (.8, .4, .4), 'head', LINE, GOLD, .036, 2, 6)
ears(M, GLOW, .011);
# 3.2에서 다듬은 장식
for s, k in (('L', 1), ('R', -1)):
    for y, a, b, z, m in ((1.13, .085, .131, -.047, COAT2), (1.1, .086, .137, -.051, GLOW)): M.add(tube([(AX * k + math.sin(t) * a, y + .008 * math.sin(t * 11), z + math.cos(t) * b) for t in np.linspace(0, 2 * pi, 67)], .0045, 4, m, lambda p, s=s: {'fore' + s: .7, 'arm' + s: .3}, up=Y), sub=0)
bow(M, (0, 1.13, -.175), 'hips', LINE, .1, GOLD, (0, .05, -1), 1.5); epaulet(M, COAT, LINE, 0)
save(M, 'haruka', C)
