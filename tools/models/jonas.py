# 요나스(통장이): 넉넉한 셔츠와 멜빵, 무릎까지 오는 가죽 앞치마, 등에 멘 술통, 붉은 구레나룻. 실행: python jonas.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'chest', (0, 1.3, -.24)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.64, -.18))]))
C = colors(skin=(0xf0c4a8, .4), hair=(0xc4602c, .7), hair2=(0x843c20, .5), hair3=(0xf0945c, .9), coat=(0x4c7060, .1), coat2=(0x2c4840, .1), line=(0xe8d4a8, .2), leath=(0x8c5830, .5), shirt=(0xece0c8, 0), pant=(0x4c4038, .1), boot=(0x4c3020, .6), brass=(0xd0a04c, 1), glove=(0x74482c, .5), steel=(0x8c9094, 1), belt=(0x4c2e1c, .5), sole=(0x17110d, 0), red=(0xb83c30, .2), glow=(0xffd070, .2), gold=(0xe8b858, 1), lace=(0xf8f0dc, 0))
common(M, SHIRT, LEATH, PANT, .46, False, GLOVE)
JK = [(1.49, .118, .098, -.012, 40), (1.44, .198, .148, -.01, 40), (1.34, .212, .186, .0, 40), (1.22, .206, .188, .004, 40), (1.1, .2, .178, .0, 42), (1.0, .204, .174, -.004, 46)]
v, f = skin([ring((0, y, z), a - .012, b - .012, 26, 2.2) for y, a, b, z, o in JK], True); M.add(Part(v, outward(v, f), SHIRT, torso), sub=1)
shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .006, out=.007); collar(M, SHIRT, LINE, .055, 40); boots(M, BOOT, LINE, STEEL, .46, 4); belt(M, 1.03, .208, .18)
for s, k in (('L', 1), ('R', -1)):
    aw = lambda p, s=s: {'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: 1 - ss(1.4, 1.5, p[1]) * .5}; v, f = skin([ring((AX * k * (.95 if y > 1.46 else 1.02), y, -.012), a, b, 16, 2.1) for y, a, b in [(1.505, .054, .06), (1.46, .086, .092), (1.38, .09, .096), (1.28, .086, .092), (1.22, .076, .082)]], True, True, True); M.add(Part(v, outward(v, f), SHIRT, aw), sub=1)
    for y in (1.235, 1.212): M.add(tube(hoop(AX * k * 1.01, y, -.013, .077, .083), .014, 7, SHIRT, 'arm' + s, up=Y), sub=1)
cuffs(M, LEATH, LINE, BRASS, 1.12, .95)
# 앞치마: 통 널처럼 세로로 이은 가죽과 쇠테
aw = lambda p: torso(p) if p[1] > 1.0 else {'hips': ss(.66, 1.0, p[1]), 'cfL': (1 - ss(.66, 1.0, p[1])) * .5, 'cfR': (1 - ss(.66, 1.0, p[1])) * .5}
G = lambda y, x: V(x, y, np.interp(y, [.54, .74, .95, 1.05, 1.18, 1.34], [.272, .252, .216, .198, .208, .206]) - 1.5 * x * x); Ys = (1.34, 1.2, 1.05, .9, .74, .56); Ws = (.1, .135, .16, .165, .165, .155)
v = np.array([G(y, u * w) for y, w in zip(Ys, Ws) for u in np.linspace(-1, 1, 11)]); M.add(Part(v, [(i * 11 + j, (i + 1) * 11 + j, (i + 1) * 11 + j + 1, i * 11 + j + 1) for i in range(5) for j in range(10)], [LEATH if (j // 2) % 2 else BELT for i in range(5) for j in range(10)], aw), solid=.014, inner=BELT)
for y, m in ((1.27, STEEL), (.68, STEEL), (.8, BRASS)): w_ = np.interp(y, Ys[::-1], Ws[::-1]); M.add(tube([G(y, u * w_) + V(0, 0, .009) for u in np.linspace(-.98, .98, 13)], .013, 6, m, aw, up=Y, flat=.35), sub=0); [stud(M, G(y, u * w_) + V(0, 0, .013), (0, 0, 1), aw, GOLD, .008) for u in (-.8, 0, .8)]
for k in (1, -1): M.add(tube(cr([G(1.33, .092 * k), V(.112 * k, 1.44, .142), V(.115 * k, 1.512, .02), V(.1 * k, 1.44, -.14), V(.06 * k, 1.25, -.2)], 5), .017, 6, BELT, torso, flat=.35), sub=1); stud(M, G(1.32, .09 * k) + V(0, 0, .012), (0, 0, 1), torso, GOLD, .016)
# 등의 술통
q = rot('z', pi / 2 - .22); c = V(0, 1.26, -.315)
n = 14
for i in range(n):
    a0 = i * 2 * pi / n; pr = [(-.16, .098), (-.08, .124), (0, .132), (.08, .124), (.16, .098)]; M.add(tube([c + q @ V(math.sin(a0) * r, y, math.cos(a0) * r) for y, r in pr], .03, 4, [LEATH, BELT][i % 2], 'bell', up=q @ V(math.sin(a0), 0, math.cos(a0)), flat=.4), sub=0)
for y, r in ((-.125, .122), (-.05, .14), (.05, .14), (.125, .122)): M.add(tube([c + q @ V(math.sin(a) * r, y, math.cos(a) * r) for a in np.linspace(0, 2 * pi, 25)], .012, 6, STEEL, 'bell', up=q @ Y, flat=.6), sub=0)
for y in (.15, -.15): z = lathe([(0, -.006), (.096, -.006), (.096, .006), (0, .006)], 18, mat=LINE, w='bell'); z.v = (z.v + V(0, y, 0)) @ q.T + c; M.add(z, sub=0, sharp=40)
z = c + q @ V(.0, .155, .0); M.add(tube([z, z + q @ V(0, .05, 0), z + q @ V(0, .05, 0) - Y * .04], .012, 7, BRASS, 'bell'), sub=0)
c = V(-.235, .93, .05); M.add(lathe([(0, -.05), (.04, -.05), (.044, .04), (.038, .04), (.036, -.03), (0, -.03)], 12, c, mat=LEATH, w='hips'), sub=0, sharp=40); M.add(lathe([(0, .03), (.038, .03), (.034, .054), (.016, .066), (0, .068)], 12, c, mat=LACE, w='hips'), sub=1)
S = hair(M, 'swept', .07, .012, 124, .02, 3, 17, .05)
for k in (1, -1):
    for i in range(5): u = i / 4; S([(.099 * k, HB + .1 - u * .05, .03 + u * .02), (.106 * k * (1 - u * .1), HB + .04 - u * .045, .04 + u * .03), (.09 * k * (1 - u * .16), HB - .004 - u * .022, .062 + u * .026)], .024, [HAIR, HAIR2, HAIR3][i % 3], flat=.6)
ears(M, STEEL, .01)
# 3.1에서 더한 파츠
# 납작모자와 풍성한 턱수염, 귀 뒤의 백묵
T = hat(M, [(.142, .2), (.14, .215), (.166, .245), (.172, .268), (.15, .292), (.09, .305), (.02, .308)], COAT, COAT2, (.143, .212, COAT2, .012), (0, .0, -.004), -.08, 'head', 1.16)
M.add(tube(cr([T(V(math.sin(a) * .143, HB + .212 - .016 * math.cos(a), math.cos(a) * .19 + .006)) for a in np.linspace(-.95, .95, 9)], 3), .026, 6, COAT, 'head', up=Y, flat=.3, taper=[.3] + [1] * 23 + [.3]), sub=1); stud(M, T(V(0, HB + .309, -.008)), (0, 1, 0), 'head', COAT2, .015)
for a in np.linspace(0, 2 * pi, 9)[:-1]: M.add(tube([T(V(math.sin(a) * r, HB + y, math.cos(a) * r * 1.16 - .008)) for r, y in ((.164, .248), (.17, .267), (.148, .29), (.09, .303), (.02, .307))], .003, 4, COAT2, 'head'), sub=0)
for i in range(9): u = (i - 4) / 4; S([(.085 * u, HB + .03 + .035 * u * u, .118 - .05 * u * u), (.082 * u, HB - .012 + .02 * u * u, .13 - .05 * u * u), (.06 * u, HB - .06 + .03 * u * u, .128 - .04 * u * u), (.034 * u, HB - .1 + .045 * u * u, .118 - .03 * u * u)], .03, [HAIR, HAIR3, HAIR2][i % 3], flat=.6)
for k in (1, -1): S([(.004 * k, HB + .05, .137), (.036 * k, HB + .044, .134), (.07 * k, HB + .018, .114)], .013, HAIR)
M.add(tube([V(-.112, HB + .125, .06), V(-.118, HB + .14, -.04)], .0065, 6, LACE, 'head'), sub=0); pouch(M, (.225, .95, .06), LEATH, BELT, GOLD, (.08, .1, .055), 'hips', 1.0)
save(M, 'jonas', C)
