# 오스카르(줄타기꾼): 붉고 흰 세로줄 조끼, 별 박힌 허리띠, 발목 리본, 한쪽만 붉은 금발. 실행: python oskar.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (-.17, 1.06, -.04)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.64, -.18))]))
C = colors(skin=(0xf8d8c0, .3), hair=(0xf0cc78, .9), hair2=(0xb88a48, .7), hair3=(0xffeeb4, 1), coat=(0xd43c50, .3), coat2=(0x28264c, .3), line=(0xf8f0e0, .2), leath=(0x50283c, .5), shirt=(0xfbf4e8, 0), pant=(0x28264c, .3), boot=(0xc83848, .6), brass=(0xe8bc58, 1), glove=(0xf8f0e0, .2), steel=(0xc4ccd8, 1), belt=(0x28264c, .4), sole=(0x18121c, 0), red=(0xe0384c, .6), glow=(0xffe490, 0), gold=(0xf8d468, 1), lace=(0xffffff, .2))
common(M, SHIRT, LEATH, PANT, .34, False, GLOVE)
JK = [(1.46, .136, .106, -.012, 44), (1.41, .17, .128, -.01, 34), (1.32, .174, .15, -.004, 16), (1.22, .156, .134, -.004, 8), (1.13, .146, .12, -.004, 5)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .006, out=.008); boots(M, BOOT, LINE, GOLD, .34, 1)
for d in (30, 52, 76, 104, 128, 152, 180, 208, 232, 256, 284, 308, 330): M.add(tube([at(y, a, b, z, d, out=.013) for y, a, b, z, o in JK if min(d, 360 - d) > o + 4], .008, 5, LINE, torso, flat=.4), sub=0)
# 부풀린 소매와 손목 리본
for s, k in (('L', 1), ('R', -1)):
    aw = lambda p, s=s: {'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: ss(1.09, 1.23, p[1]) * (1 - ss(1.4, 1.5, p[1]) * .5), 'fore' + s: 1 - ss(1.09, 1.23, p[1])}; v, f = skin([ring((AX * k * (.93 if y > 1.46 else 1), y, -.013), a, b, 18, 2.1) for y, a, b in [(1.5, .048, .054), (1.46, .074, .08), (1.36, .084, .09), (1.24, .088, .094), (1.14, .09, .096), (1.06, .078, .084), (1.03, .054, .058)]], True, True, True); M.add(Part(v, outward(v, f), SHIRT, aw), sub=1)
    M.add(tube(hoop(AX * k, 1.03, -.014, .055, .059), .014, 6, RED, 'fore' + s, up=Y, flat=.7), sub=0)
    for j in (1, -1): M.add(tube([V((AX + .055) * k, 1.03, -.01), V((AX + .1) * k, 1.0 - .02 * j, .02 * j), V((AX + .095) * k, .93, .035 * j)], .013, 5, RED, 'fore' + s, flat=.3, taper=[.6, 1.1, .8]), sub=1)
    x = LX * k
    for i in range(5): a0 = i * .9; M.add(tube([(x + math.sin(a0 + t * 3.2) * .066, .37 + i * .036 + t * .03, math.cos(a0 + t * 3.2) * .074) for t in np.linspace(0, 1, 9)], .008, 5, RED if i % 2 else GOLD, 'shin' + s, flat=.5), sub=0)
# 넓은 허리띠와 별
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.0, .164, .138), (1.004, .172, .146), (1.07, .162, .136), (1.13, .154, .128), (1.134, .146, .12)]]); M.add(Part(v, outward(v, f), BELT, torso), sub=1)
for i in range(11):
    d = -75 + i * 15; p = at(1.067, .164, .138, -.004, d, out=.004); n = V(math.sin(math.radians(d)), 0, math.cos(math.radians(d))); u = V(n[2], 0, -n[0]); r = .021 if i % 2 else .013; P = [p + (u * math.sin(j * pi / 5) + Y * math.cos(j * pi / 5)) * (r if j % 2 == 0 else r * .42) + n * .004 for j in range(10)] + [p + n * .01]; M.add(Part(P, [(j, 10, (j + 1) % 10) for j in range(10)], GOLD, torso), sub=0)
# 뒤로 흐르는 붉은 천
for i, (x, l) in enumerate(((-.03, .34), (-.0, .42), (.04, .3))): M.add(tube(cr([V(-.12 + x, 1.06, -.13), V(-.15 + x, .94, -.2), V(-.13 + x * 1.6, 1.0 - l * .7, -.225), V(-.17 + x * 2, 1.04 - l, -.25)], 5), .034, 6, [RED, GOLD, RED][i], 'bell', flat=.18), sub=1)
stud(M, (0, 1.515, .112), (0, 0, 1), 'neck', GOLD, .018)
S = hair(M, 'swept', .05, .04, 122, .05, 3, 15, .04)
for i, (x, y, z, l) in enumerate(((.05, .262, .07, .04), (.07, .24, .085, .05), (.09, .21, .07, .05))): S([(x * .5, HB + .284, .03), (x + .01, HB + y + .01, z + .03), (x + .036, HB + y - .06, z + .036), (x + .03, HB + y - .12, z + .025)], .02, RED)
for i, a in enumerate((2.3, 2.8, 3.3, 3.8)): S([(math.sin(a) * .06, HB + .25, math.cos(a) * .08), (math.sin(a) * .11, HB + .25, math.cos(a) * .15), (math.sin(a) * .15, HB + .2 - i % 2 * .03, math.cos(a) * .2)], .032, [HAIR, HAIR3][i % 2])
ears(M, GOLD, .014)
# 3.1에서 더한 파츠
# 겹 주름 목깃, 마름모 무늬 바지, 어깨 술, 한쪽 어깨 망토
for y, r, m in ((1.505, .118, SHIRT), (1.53, .1, COAT)): v = np.array([V(math.sin(a) * (r * (1 if j else .62)), y + (.013 * math.sin(a * 11) if j else 0), math.cos(a) * (r * (1 if j else .62)) - .008) for j in (0, 1) for a in np.linspace(0, 2 * pi, 67)[:-1]]); f = [(i, 66 + i, 66 + (i + 1) % 66, (i + 1) % 66) for i in range(66)]; M.add(Part(v, f, m, 'neck'), sub=0, solid=.006, inner=LINE)
for s, k in (('L', 1), ('R', -1)):
    for r_ in range(4):
        for i in range(4 + r_ % 2): d = math.radians((r_ % 2) * 18 + i * 36 - 18) * k; y = .86 - r_ * .085; R = .098 - r_ * .006; p = V(LX * k + math.sin(d) * R, y, math.cos(d) * R * 1.1); u = V(math.cos(d), 0, -math.sin(d)) * .02; n = V(math.sin(d), 0, math.cos(d)) * .006; P = [p + Y * .036, p + u, p - Y * .036, p - u]; o = Part(np.array([x + n for x in P] + [x - n for x in P]), [(0, 3, 2, 1), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], [COAT, GOLD][(r_ + i) % 2], 'leg' + s); o.f = outward(o.v - p, o.f); M.add(o, sub=0)
    for i in range(6): a = -1.1 + i * .44; p = V((AX + .02) * k + math.sin(a) * .06 * k, 1.475 - abs(a) * .012, math.cos(a) * .02 - .01); 
    e = V((AX + .012) * k, 1.505, -.012); M.add(lathe([(0, .0), (.05, .0), (.056, .008), (.04, .018), (0, .022)], 16, e, mat=GOLD, w='sh' + s), sub=1); [M.add(tube([e + V(math.sin(a) * .05, .004, math.cos(a) * .05), e + V(math.sin(a) * .07, -.03, math.cos(a) * .07), e + V(math.sin(a) * .074, -.062, math.cos(a) * .074)], .006, 4, GOLD, 'sh' + s), sub=0) for a in np.linspace(0, 2 * pi, 17)[:-1]]
R = [(1.47, .16, .124, -.014, (70, 172)), (1.34, .2, .176, -.03, (72, 174)), (1.18, .215, .2, -.05, (80, 172)), (1.02, .22, .214, -.07, (96, 166))]; frill(M, R, lambda p: {'chest': 1} if p[1] > 1.2 else {'chest': .6, 'bell': .4}, COAT2, 1, 4, .012, .008, COAT); piping(M, R, 'chest', GOLD, .006, side=1, out=.012); [stud(M, at(y, .207, .188, -.04, d, out=.014), (math.sin(math.radians(d)), 0, math.cos(math.radians(d))), 'chest', GOLD, .012, .003) for y, d in ((1.36, 95), (1.3, 125), (1.22, 105), (1.16, 145), (1.1, 118), (1.38, 150))]
save(M, 'oskar', C)
