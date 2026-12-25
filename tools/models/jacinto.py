# 하신토(정원사): 풀빛 조끼, 걷어 올린 소매, 등의 화분 바구니, 잎사귀가 꽂힌 갈색 곱슬머리. 실행: python jacinto.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.2, 1.0, .03)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.64, -.18))]))
C = colors(skin=(0xd49c70, .3), hair=(0x6c4430, .7), hair2=(0x482c20, .5), hair3=(0xa87450, .9), coat=(0x6c9c44, .1), coat2=(0x44682c, .1), line=(0xe8d088, .3), leath=(0x94643c, .4), shirt=(0xf4ecd8, 0), pant=(0x6c5840, .1), boot=(0x5c4028, .5), brass=(0xcc9450, 1), glove=(0xc8a468, .3), steel=(0xb4c0bc, 1), belt=(0x5c3c24, .5), sole=(0x1a150f, 0), red=(0xf07890, .2), glow=(0xc8f080, 0), gold=(0xf4c850, .6), lace=(0xffffff, 0))
common(M, SHIRT, LEATH, PANT, .48, False, GLOVE)
JK = [(1.47, .124, .1, -.012, 42), (1.42, .168, .128, -.01, 38), (1.34, .172, .15, -.004, 32), (1.22, .158, .136, -.004, 28), (1.1, .152, .126, -.004, 28), (1.02, .166, .138, -.004, 34)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .005, out=.007); boots(M, BOOT, LINE, BRASS, .48, 3); belt(M, 1.05, .164, .136); cuffs(M, GLOVE, LEATH, BRASS, 1.06, .95)
for s, k in (('L', 1), ('R', -1)):
    aw = lambda p, s=s: {'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: 1 - ss(1.4, 1.5, p[1]) * .5}; v, f = skin([ring((AX * k * (.94 if y > 1.46 else 1), y, -.012), a, b, 16, 2.1) for y, a, b in [(1.495, .05, .056), (1.46, .072, .078), (1.38, .074, .08), (1.29, .072, .077), (1.24, .068, .073)]], True, True, True); M.add(Part(v, outward(v, f), SHIRT, aw), sub=1)
    for y in (1.25, 1.232): M.add(tube(hoop(AX * k, y, -.013, .07, .075), .013, 7, SHIRT, 'arm' + s, up=Y), sub=1)
# 허리 앞치마와 연장
aw = lambda p: torso(p) if p[1] > 1.0 else {'hips': ss(.7, 1.0, p[1]), 'cfL': (1 - ss(.7, 1.0, p[1])) * .5, 'cfR': (1 - ss(.7, 1.0, p[1])) * .5}
G = lambda y, x: V(x, y, np.interp(y, [.64, .8, .95, 1.06], [.242, .222, .186, .158]) - 1.7 * x * x); Ys = (1.06, .95, .82, .72, .64); Ws = (.13, .15, .158, .156, .14); v = np.array([G(y, u * w) for y, w in zip(Ys, Ws) for u in np.linspace(-1, 1, 9)]); M.add(Part(v, [(i * 9 + j, (i + 1) * 9 + j, (i + 1) * 9 + j + 1, i * 9 + j + 1) for i in range(4) for j in range(8)], COAT2, aw), solid=.012, inner=BELT)
for x in (-.07, .07): p = G(.86, x) + V(0, 0, .012); M.add(boxp(p, (.1, .09, .014), LEATH, aw, rot('y', x * 3)), sub=0, bevel=.006, sharp=40)
for i, (x, m) in enumerate(((-.09, STEEL), (-.06, BRASS), (.05, STEEL), (.085, COAT))): p = G(.9, x) + V(0, .02, .018); M.add(tube([p, p + V(.004, .06, .002)], .008, 6, m, aw), sub=0); stud(M, p + V(.004, .066, .002), (0, 1, 0), aw, LEATH if m != COAT else RED, .012)
# 등의 화분 바구니와 자라난 풀
c = V(0, 1.12, -.23); M.add(lathe([(0, 0), (.09, 0), (.12, .1), (.128, .24), (.114, .24), (.1, .12), (0, .1)], 18, c, mat=LEATH, w='chest'), sub=0, sharp=50)
for y, r in ((.03, .1), (.08, .117), (.13, .123), (.18, .127), (.24, .127)): cord(M, [c + V(math.sin(a) * r, y, math.cos(a) * r) for a in np.linspace(0, 2 * pi, 21)], 'chest', BELT if y < .2 else LINE, .008, 2)
rd = random.Random(12)
def leaf(p, d, l, w_, m, b): u = V(*d); u = u / np.linalg.norm(u); M.add(tube([p, p + u * l * .35, p + u * l * .7 - Y * l * .06, p + u * l - Y * l * .18], w_, 6, m, b, flat=.16, taper=[.25, 1, .8, .05]), sub=1)
for i in range(13): a = i * 2.4; r = .03 + .06 * rd.random(); p = c + V(math.sin(a) * r, .2, math.cos(a) * r); leaf(p, (math.sin(a) * .5, 1.3 + rd.random() * .5, math.cos(a) * .5 - .12), .17 + rd.random() * .1, .028, [COAT, COAT2, GLOW][i % 3], 'chest')
for i, (x, y, z) in enumerate(((-.07, .37, -.01), (.06, .41, .0), (.0, .34, -.09), (.1, .32, -.05))): M.add(tube([c + V(x * .5, .2, z * .5), c + V(x, y, z)], .006, 5, COAT2, 'chest'), sub=0); flower(M, c + V(x, y, z), (x * 3, 1, z * 3 - .3), 'chest', [RED, LACE, GOLD, RED][i], GOLD, .036, 2, 6)
for k in (1, -1): M.add(tube(cr([(.09 * k, 1.34, -.15), (.115 * k, 1.48, -.08), (.12 * k, 1.5, .03), (.11 * k, 1.38, .14), (.125 * k, 1.2, .12), (.13 * k, 1.1, -.08)], 5), .015, 6, BELT, torso, flat=.4), sub=1)
scarf(M, GOLD, .022, 1.525)
S = hair(M, 'swept', .06, .035, 109, .07, 3, 16, .04)
B = hug(M, .2)
for i, a in enumerate((1.0, 1.22, 1.45, 1.68)): leaf(B(a, .004), (math.sin(a) * .5, .9 - i * .3, math.cos(a) * .5 - .4), .085, .022, [COAT, GLOW, COAT2, COAT][i], 'head')
flower(M, B(1.15, .016), (1, .2, .5), 'head', RED, GOLD, .026, 2, 6); save(M, 'jacinto', C)
