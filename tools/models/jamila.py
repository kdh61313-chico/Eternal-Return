# 자밀라(향신료 상인): 주홍 겉옷과 넓은 바지, 어깨에 진 색색의 향신료 자루, 금 장신구, 굵은 땋은 머리 여럿. 실행: python jamila.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.18, 1.0, .06)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.58, -.2))]))
C = colors(skin=(0x9c6240, .3), hair=(0x3c2018, 1), hair2=(0x241010, .7), hair3=(0xa04c28, 1), coat=(0xe06c2c, .3), coat2=(0x8c2c50, .3), line=(0xffd888, .3), leath=(0x8c5030, .5), shirt=(0xfcf0dc, 0), pant=(0xd89038, .1), boot=(0x7c3040, .5), brass=(0xf0b84c, 1), glove=(0x9c6240, .3), steel=(0xdce0e4, 1), belt=(0x5c2444, .4), sole=(0x180f0f, 0), red=(0xc83028, .1), glow=(0xf8dc50, 0), gold=(0xffcc54, 1), lace=(0x5c9c50, 0))
common(M, SKIN, LEATH, PANT, .36, True, GLOVE)
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.41, .168, .13), (1.35, .174, .152), (1.27, .162, .146), (1.215, .15, .13), (1.21, .142, .122)]], True); M.add(Part(v, outward(v, f), COAT2, torso), sub=1); wrap(M, 1.222, .152, .132, .009, GOLD, torso); wrap(M, 1.4, .172, .137, .008, GOLD, torso)
for i in range(11): d = -75 + 15 * i; p = at(1.216, .152, .132, -.004, d, out=.004); stud(M, p - Y * .016, (math.sin(math.radians(d)), 0, math.cos(math.radians(d))), torso, GOLD, .009, .003)
JK = [(1.49, .11, .092, -.012, 60), (1.44, .186, .136, -.01, 52), (1.36, .192, .162, -.004, 50), (1.26, .18, .156, -.004, 54), (1.17, .176, .15, -.004, 62)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .0065, out=.008); arms(M, COAT, LINE, 1.17, .05, GOLD)
# 부푼 바지와 겹 허리천
for s, k in (('L', 1), ('R', -1)):
    x = LX * k; pw = lambda p, s=s: {'hips': ss(.86, .98, p[1]), 'leg' + s: (1 - ss(.86, .98, p[1])) * ss(.42, .58, p[1]), 'shin' + s: 1 - ss(.42, .58, p[1])}; v, f = skin([ring((x * (1 if y < .9 else .85), y, -.002), a, b, 20, 2.1) for y, a, b in [(1.0, .085, .11), (.92, .108, .126), (.76, .122, .134), (.6, .126, .136), (.46, .112, .12), (.38, .08, .086), (.36, .07, .076)]], True, True, True); M.add(Part(v, outward(v, f), PANT, pw), sub=1)
    for i in range(7): a = i * 2 * pi / 7; M.add(tube(cr([V(x + math.sin(a) * r, y, math.cos(a) * r * 1.09 - .002) for y, r in ((.9, .112), (.76, .125), (.6, .129), (.46, .115), (.39, .086))], 3), .0045, 4, LINE, pw), sub=0)
    M.add(tube(hoop(x, .375, 0, .08, .087), .013, 6, GOLD, 'shin' + s, up=Y, flat=.7), sub=0); M.add(tube(hoop(AX * k, 1.0, -.015, .049, .052), .008, 6, GOLD, 'fore' + s, up=Y), sub=0); M.add(tube(hoop(AX * k, .975, -.015, .047, .05), .006, 6, BRASS, 'fore' + s, up=Y), sub=0)
for k in (1, -1): R = [(1.1, .15, .126, -.004, (8 if k > 0 else 40, 178)), (.98, .19, .164, -.01, (14 if k > 0 else 60, 176)), (.84, .216, .194, -.014, (24 if k > 0 else 84, 172)), (.72, .222, .206, -.02, (44 if k > 0 else 110, 166))]; frill(M, R, tw(k), COAT2, k, 4, .012, .009, LINE); piping(M, R, tw(k), GOLD, .007, side=k, out=.012)
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.03, .16, .134), (1.034, .168, .142), (1.08, .16, .134), (1.125, .148, .124), (1.129, .14, .116)]]); M.add(Part(v, outward(v, f), LACE, torso), sub=1); cord(M, [at(1.08, .164, .138, -.004, math.degrees(a), out=.008) for a in np.linspace(0, 2 * pi, 33)], torso, GOLD, .008, 1); tassel(M, (.05, 1.02, .16), 'hips', RED, GOLD, .11, .017); tassel(M, (.075, 1.035, .152), 'hips', LINE, GOLD, .08, .014)
# 어깨 띠에 줄줄이 매단 향신료 자루
P = cr([V(-.15, 1.46, -.09), V(-.155, 1.51, .02), V(-.1, 1.41, .15), V(.01, 1.28, .176), V(.12, 1.13, .14), V(.17, 1.06, .02), V(.1, 1.12, -.15), V(-.06, 1.32, -.175), V(-.15, 1.46, -.09)], 5); M.add(tube(P, .021, 6, LEATH, torso, flat=.35), sub=1)
def sack(c, m, s=1.0, w=torso): c = V(*c); M.add(lathe([(0, -.036 * s), (.024 * s, -.032 * s), (.033 * s, -.006 * s), (.024 * s, .02 * s), (.014 * s, .027 * s), (.027 * s, .038 * s), (.021 * s, .037 * s), (0, .03 * s)], 12, c, mat=LINE, w=w), sub=1); M.add(lathe([(0, .031 * s), (.021 * s, .034 * s), (.012 * s, .046 * s), (0, .05 * s)], 10, c, mat=m, w=w), sub=0); M.add(tube(hoop(c[0], c[1] + .026 * s, c[2], .0165 * s, .0165 * s), .004, 5, RED, w, up=Y), sub=0)
for i, j in enumerate((9, 13, 17, 21)): p = P[j]; n = V(p[0] * .7, 0, p[2]); n /= np.linalg.norm(n); sack(p + n * .034, [RED, GLOW, COAT, LACE][i], 1.0)
for i, (x, z, m) in enumerate(((.19, .08, GLOW), (.215, .01, RED), (-.205, .05, COAT))): sack((x, .955, z), m, 1.35, 'bell' if x > 0 else 'hips')
# 목걸이 세 겹과 머리 장식
for i, (r, y) in enumerate(((.07, 1.475), (.095, 1.445), (.12, 1.405))): chain(M, [V(math.sin(a) * r, y + .035 * (1 - math.cos(a)), .06 + math.cos(a) * (.05 + i * .012) + i * .006) for a in np.linspace(-1.25, 1.25, 9)], 'chest', GOLD, .007, .002)
stud(M, (0, 1.39, .146), (0, 0, 1), 'chest', GOLD, .02); stud(M, (0, 1.39, .154), (0, 0, 1), 'chest', RED, .012)
S = hair(M, 'swept', .14, .0, 135, .05, 3, 16, .03)
B = band(M, .212, COAT2, .018, .006); [stud(M, B(a, .01), (math.sin(a), 0, math.cos(a)), 'head', [GOLD, GLOW][i % 2], .009) for i, a in enumerate(np.linspace(-1.2, 1.2, 9))]
for i in range(7):
    a = 1.9 + i * .41; r = V(math.sin(a) * .05, HB + .235, -.115 + math.cos(a) * .02); e = V(math.sin(a) * .15, HB - .2 - (i % 2) * .06, -.13 + math.cos(a) * .06); Q = cr([r, V(math.sin(a) * .12, HB + .19, -.15 + math.cos(a) * .04), V(math.sin(a) * .145, HB + .02, -.155 + math.cos(a) * .05), e], 5); hw = lambda p: {'h1': 1} if p[1] > HB + .05 else {'h2': min(1, (HB + .05 - p[1]) / .15), 'h1': 1 - min(1, (HB + .05 - p[1]) / .15)}; cord(M, Q, hw, [HAIR, HAIR2, HAIR3][i % 3], .02, 2); M.add(tube([e + V(0, .016, 0), e - V(0, .014, 0)], .018, 8, GOLD, 'h2'), sub=0)
M.add(tube([V(math.sin(a) * .07, HB + .225, -.115 + math.cos(a) * .045) for a in np.linspace(0, 2 * pi, 17)], .015, 7, COAT, 'head', up=Y), sub=1)
for k in (1, -1): p = V(.1 * k, HB + .055, 0); M.add(tube([p + V(0, math.cos(a) * .026 - .02, math.sin(a) * .026) for a in np.linspace(0, 2 * pi, 17)], .0042, 5, GOLD, 'head', up=V(1, 0, 0)), sub=0)
# 3.2에서 다듬은 장식
SW = [(1.505, .1, .086, -.014, 52), (1.46, .19, .144, -.017, 54), (1.41, .222, .178, -.02, 60), (1.345, .232, .194, -.026, 70)]; cape(M, SW, COAT2, GOLD, COAT)
wave(M, 1.4, .223, .18, -.021, 68, 292, GOLD, yw, .009, 13, .0045); dots(M, 1.362, .23, .19, -.024, range(76, 290, 13), LINE, yw, .007)
for d in range(76, 290, 15): tassel(M, at(1.34, .232, .195, -.026, d, out=.004), yw, [RED, LINE, LACE][d // 15 % 3], GOLD, .038, .009)
sleeve(M, 1.22, COAT2, .1, .01); sleeve(M, 1.245, GOLD, .094, .0045, .006, 10)
for s, k in (('L', 1), ('R', -1)):
    for i in range(4): M.add(tube(hoop(AX * k, .985 + i * .014, -.015, .049, .053), .005, 5, [GOLD, LINE][i % 2], 'fore' + s, up=Y), sub=0)
    x = LX * k; [stud(M, (x + math.sin(a) * .066, .3, math.cos(a) * .072), (math.sin(a), 0, math.cos(a)), 'shin' + s, GOLD, .011, .005) for a in np.linspace(-1.4, 1.4, 6)]
save(M, 'jamila', C)
