# 루드밀라(초 장인): 밀랍빛 드레스에 흘러내린 촛농 자락, 머리띠의 작은 초들, 물결치는 장밋빛 긴 머리. 실행: python ludmila.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.17, 1.03, .06)), ('h1', 'head', (0, 1.72, -.12)), ('h2', 'h1', (0, 1.48, -.17))]))
C = colors(skin=(0xfce0d0, .3), hair=(0xd8a0a4, .9), hair2=(0xa06874, .6), hair3=(0xffd8d0, 1), coat=(0x5c3450, .2), coat2=(0xf8e8c4, .3), line=(0xf0c060, .5), leath=(0x7c4c50, .4), shirt=(0xfff8ec, 0), pant=(0xf4dccc, .1), boot=(0x4c2840, .6), brass=(0xe8bc60, 1), glove=(0x5c3450, .3), steel=(0xd8d8e0, 1), belt=(0x3c2038, .4), sole=(0x180f16, 0), red=(0xd86058, .3), glow=(0xffc860, 0), gold=(0xf8d070, 1), lace=(0xfffaf0, .2))
common(M, SHIRT, LINE, SHIRT, .5, True, GLOVE)
JK = [(1.47, .126, .1, -.012, 38), (1.42, .172, .13, -.01, 28), (1.34, .172, .15, -.004, 14), (1.24, .15, .132, -.004, 6), (1.14, .134, .11, -.004, 4), (1.09, .138, .112, -.004, 5)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .006, out=.007); boots(M, BOOT, GOLD, GOLD, .5, 2)
for s, k in (('L', 1), ('R', -1)):
    aw = lambda p, s=s: {'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: ss(1.09, 1.23, p[1]) * (1 - ss(1.4, 1.5, p[1]) * .5), 'fore' + s: 1 - ss(1.09, 1.23, p[1])}; v, f = skin([ring((AX * k * (.94 if y > 1.46 else 1), y, -.013 - z), a, b, 18, 2.1) for y, a, b, z in [(1.495, .045, .052, 0), (1.46, .07, .076, 0), (1.36, .068, .074, 0), (1.22, .066, .072, 0), (1.12, .084, .094, .006), (1.02, .112, .13, .016), (.98, .12, .14, .02)]], True, True, False); M.add(Part(v, outward(v, f), COAT2, aw), solid=.008, inner=COAT); M.add(tube(hoop(AX * k, .984, -.033, .12, .14, 27), .008, 6, LINE, aw, up=Y), sub=0)
    for i in range(7): a = i * 2 * pi / 7; l = .03 + (i % 3) * .016; p = V(AX * k + math.sin(a) * .121, .984, -.033 + math.cos(a) * .141); M.add(tube([p + Y * .01, p - Y * l, p - Y * (l + .012)], .011, 6, COAT2, aw, taper=[.8, .75, .9]), sub=1)
    M.add(tube(hoop(AX * k, 1.3, -.013, .07, .076), .008, 6, GOLD, aw, up=Y), sub=0)
# 겹치마: 겉자락 끝이 촛농처럼 흘러내린다
rd = random.Random(14)
for k in (1, -1):
    frill(M, [(1.05, .146, .118, -.006, (0, 180)), (.9, .214, .184, -.012, (0, 180)), (.74, .262, .234, -.018, (0, 180)), (.58, .292, .266, -.022, (0, 180))], tw(k), COAT, k, 7, .02, .008, LINE)
    frill(M, [(1.06, .154, .126, -.006, (24, 180)), (.95, .206, .176, -.01, (28, 180)), (.86, .238, .208, -.014, (32, 180))], tw(k), COAT2, k, 6, .012, .009, LACE)
    for i in range(12): d = 34 + i * 12.8; l = .035 + rd.random() * .085; p = at(.866, .238, .208, -.014, d * k, out=.012); n = V(math.sin(math.radians(d * k)), 0, math.cos(math.radians(d * k))); M.add(tube([p + Y * .02, p - Y * l * .5 + n * .012, p - Y * l + n * .02, p - Y * (l + .014) + n * .021], .013, 6, COAT2, tw(k), taper=[1.1, .75, .95, .5]), sub=1)
v, f = skin([ring((0, y, -.004), a, b, 24, 2.2) for y, a, b in [(1.05, .15, .122), (1.055, .156, .128), (1.1, .146, .118), (1.13, .142, .114), (1.135, .134, .106)]]); M.add(Part(v, outward(v, f), BELT, torso), sub=1); buckle(M, (0, 1.09, .126), torso, GOLD, (.05, .044, .012))
def candle(c, h, r, w, m=LACE, base=True):
    c = V(*c)
    if base: M.add(lathe([(0, -.004), (r * 1.7, -.004), (r * 1.9, .004), (r * 1.2, .008), (0, .008)], 12, c, mat=GOLD, w=w), sub=0)
    M.add(lathe([(0, 0), (r, 0), (r * .96, h * .9), (r * 1.06, h), (r * .5, h * .97), (0, h * .95)], 12, c, mat=m, w=w), sub=0, sharp=50)
    for i in range(3): a = i * 2.1; M.add(tube([c + V(math.sin(a) * r, h * .98, math.cos(a) * r), c + V(math.sin(a) * r * 1.06, h * (.72 - i * .14), math.cos(a) * r * 1.06)], r * .28, 5, m, w, taper=[.8, 1.2]), sub=0)
    M.add(tube([c + Y * h * .95, c + Y * (h + r * .5)], r * .12, 4, BELT, w), sub=0); M.add(lathe([(0, 0), (r * .42, r * .5), (r * .46, r * .95), (r * .2, r * 1.8), (0, r * 2.5)], 10, c + Y * (h + r * .3), mat=GLOW, w=w), sub=1)
for i, (d, h) in enumerate(((58, .08), (76, .1), (94, .07))): candle(at(.99, .19, .16, -.004, d, out=.045), h, .017, 'bell', [LACE, RED, COAT2][i], False)
M.add(tube([at(1.0, .19, .16, -.004, d, out=.045) for d in np.linspace(50, 102, 7)], .02, 6, LEATH, 'bell', up=Y, flat=.5), sub=0)
M.add(tube(hoop(0, 1.505, -.012, .068, .066), .01, 6, COAT, 'neck', up=Y), sub=0); stud(M, (0, 1.495, .062), (0, 0, 1), 'neck', GLOW, .016); stud(M, (0, 1.495, .06), (0, 0, 1), 'neck', GOLD, .021, .004)
S = hair(M, 'part', -.02, .02, 129, -.05, 3, 15, .02)
for i, az in enumerate(range(95, 270, 17)):
    a = math.radians(az); r0 = V(math.sin(a) * .1, HB + .12, math.cos(a) * .125); P = [r0] + [V(math.sin(a + .13 * math.sin(j * 1.7 + i)) * (.118 + .014 * math.sin(j * 1.9 + i)), HB + .12 - j * .115, math.cos(a) * (.142 + .013 * j)) for j in range(1, 6 - (i % 2))]; strand(M, P, .041, [HAIR, HAIR3, HAIR, HAIR2][i % 4], lambda p: {'h1': 1} if p[1] > HB - .1 else ({'h2': 1} if p[1] < HB - .28 else {'h1': .5, 'h2': .5}))
B = band(M, .225, GOLD, .009, .006)
for i, (a, h) in enumerate(((-.95, .05), (-.5, .064), (0, .08), (.5, .064), (.95, .05))): candle(B(a, .006) + Y * .006, h, .0125, 'head', LACE)
ears(M, GLOW, .012)
# 3.1에서 더한 파츠
# 레이스 어깨깃, 등의 큰 매듭, 앞섶 단추, 허리의 심지 가위
SH = [(1.5, .104, .09, -.012, 34), (1.46, .184, .138, -.012, 38), (1.4, .206, .164, -.014, 50)]
v, f = skin([ring((0, y, z), a, b, 27, 2.2, *g(o), False) for y, a, b, z, o in SH], False); M.add(Part(v, [q[::-1] for q in f], COAT2, yw), solid=.01, inner=LINE)
for i in range(16): d = 53 + i * 16.9; p = at(1.403, .206, .164, -.014, d, out=.005); l = .024 + (i % 3) * .014; M.add(tube([p + Y * .01, p - Y * l, p - Y * (l + .01)], .011, 6, COAT2, yw, taper=[.9, .75, .9]), sub=1)
bow(M, (0, 1.08, -.14), 'hips', COAT2, .1, GOLD, (0, 0, -1), 2.8)
for i in range(5): cord(M, [at(1.3 - i * .038, .16, .142 - i * .006, -.004, d, out=.012) for d in np.linspace(-(11 - i * 1.4), 11 - i * 1.4, 6)], torso, GOLD, .005, 2)
for i, x in enumerate((-.02, .02)): stud(M, (x, 1.0, .19), (0, 0, 1), 'hips', GOLD, .008)
c = V(-.19, .96, .07); [M.add(tube([c + V(0, .02 + math.cos(a) * .016, k * .015 + math.sin(a) * .013) for a in np.linspace(0, 2 * pi, 13)], .0036, 5, GOLD, 'hips', up=V(1, 0, 0)), sub=0) for k in (1, -1)]; [M.add(tube([c + V(0, .006, k * .008), c + V(0, -.05, -k * .006), c + V(0, -.09, -k * .002)], .006, 4, STEEL, 'hips', flat=.5, taper=[1, .8, .2]), sub=0) for k in (1, -1)]
save(M, 'ludmila', C)
