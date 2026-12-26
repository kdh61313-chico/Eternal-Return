# 아실(거울 장인): 거울 조각을 비늘처럼 단 긴 겉옷, 높은 깃, 허리의 광택 천과 유리 자, 은빛 긴 머리. 실행: python asil.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (-.18, 1.0, .05)), ('h1', 'head', (0, 1.7, -.13)), ('h2', 'h1', (0, 1.48, -.16))]))
C = colors(skin=(0xf4d8c8, .3), hair=(0xd0dce4, 1), hair2=(0x8c9cac, .8), hair3=(0xffffff, 1), coat=(0x2c4c5c, .3), coat2=(0x1c2c3c, .3), line=(0xc8d8e0, .6), leath=(0x5c5058, .5), shirt=(0xf0f4f8, 0), pant=(0x34404c, .1), boot=(0x28303c, .8), brass=(0xc8b078, 1), glove=(0xf0f4f8, .3), steel=(0xdcf0f8, 1), belt=(0x28303c, .6), sole=(0x101418, 0), red=(0x7c5c9c, .4), glow=(0xc4f4ff, .4), gold=(0xecd89c, 1), lace=(0xa8dcec, 1))
common(M, SHIRT, LEATH, PANT, .52, False, GLOVE)
JK = [(1.49, .104, .088, -.012, 22), (1.44, .176, .13, -.01, 16), (1.35, .18, .155, -.004, 11), (1.24, .158, .138, -.004, 8), (1.13, .146, .12, -.004, 7), (1.03, .164, .136, -.004, 10)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, STEEL, .006, out=.008); arms(M, COAT, COAT2, 1.02, .022, STEEL); collar(M, COAT2, STEEL, .1, 38); boots(M, BOOT, LINE, STEEL, .52, 3); belt(M, 1.09, .162, .136)
# 어깨와 가슴에 겹쳐 단 거울 조각
def shard(c, n, w, r, m, ro=0.0):
    c, n = V(*c), V(*n); n = n / np.linalg.norm(n); u = np.cross(Y, n); u /= np.linalg.norm(u); q = np.cross(n, u); P = [c + (u * math.cos(ro + a) * sx + q * math.sin(ro + a) * sy) * r for a, sx, sy in ((-pi / 2, 1, 1.3), (-.35, .8, 1), (.9, .8, .9), (pi - .9, .75, .9), (pi + .35, .8, 1))]; pt = [p + n * .004 for p in P] + [p - n * .004 for p in P] + [c + n * .009]; f = [(i, (i + 1) % 5, 10) for i in range(5)] + [(i, 5 + i, 5 + (i + 1) % 5, (i + 1) % 5) for i in range(5)]; o = Part(np.array(pt), outward(np.array(pt) - c, f), m, w); M.add(o, sub=0, sharp=10); M.add(tube(P + [P[0]], .0024, 4, GOLD, w, up=n), sub=0)
for k in (1, -1):
    for r_, (y, a, b, z, n) in enumerate(((1.475, .15, .115, -.012, 4), (1.435, .188, .142, -.01, 5), (1.39, .19, .158, -.006, 5))):
        for i in range(n): d = 36 + i * 74 / (n - 1) + (r_ % 2) * 4; p = at(y, a, b, z, d * k, out=.014); shard(p, (p[0], .35 - r_ * .12, p[2] * 1.1), yw, .026, [STEEL, LACE, GLOW][(i + r_) % 3], .1 * (i % 3 - 1))
    for i in range(6): y = 1.3 - i * .045; p = at(y, np.interp(y, [1.03, 1.13, 1.24, 1.35], [.164, .146, .158, .18]), np.interp(y, [1.03, 1.13, 1.24, 1.35], [.136, .12, .138, .155]), -.004, (20 + i * 1.4) * k, out=.013); shard(p, (p[0], 0, p[2]), torso, .017 - i * .0008, [LACE, STEEL][i % 2])
TR = [(1.03, .168, .14, -.004, (16, 178)), (.88, .208, .18, -.014, (20, 177)), (.7, .236, .214, -.026, (26, 176)), (.5, .256, .24, -.04, (32, 175)), (.38, .264, .25, -.048, (36, 174))]; tails(M, TR, COAT, edge=LINE)
for k in (1, -1):
    for r_, (y, n) in enumerate(((.43, 7), (.49, 6), (.55, 4))):
        a, b, z, lo = (np.interp(y, [.38, .5, .7], q) for q in ([.264, .256, .236], [.25, .24, .214], [-.048, -.04, -.026], [36, 32, 26]))
        for i in range(n): d = lo + 10 + (i + .5 * (r_ % 2)) * 126 / 7; p = at(y, a, b, z, d * k, out=.014); shard(p, (p[0], .1, p[2]), tw(k), .026, [STEEL, GLOW, LACE][(i + r_) % 3], .15 * (i % 3 - 1))
M.add(tube(cr([(0, 1.5, .068), (0, 1.44, .12), (0, 1.36, .15)], 4), .02, 6, RED, torso, flat=.35, taper=[.6, .8, 1, 1.05, 1.1, 1, .8, .6, .3]), sub=1); stud(M, (0, 1.49, .1), (0, 0, 1), 'chest', STEEL, .017)
# 허리의 작은 손거울, 광택 천, 유리 자
c = V(-.2, .95, .06); chain(M, [V(-.17, 1.07, .06), c + V(0, .055, 0)], 'bell', GOLD, .007); z = lathe([(0, -.006), (.04, -.006), (.044, 0), (.04, .006), (0, .006)], 20, axis='z', mat=GOLD, w='bell'); q = rot('y', -1.0); z.v = z.v @ q.T + c; M.add(z, sub=0, sharp=40); z = lathe([(0, .006), (.034, .007), (0, .0085)], 20, axis='z', mat=GLOW, w='bell'); z.v = z.v @ q.T + c; M.add(z, sub=0)
M.add(tube(cr([V(.17, 1.07, .06), V(.21, .98, .07), V(.2, .86, .08), V(.215, .78, .07)], 5), .036, 6, RED, 'hips', up=V(1, 0, .3), flat=.2), sub=1); [M.add(boxp(V(.19 + i * .012, .99, -.03 - i * .02), (.006, .2 - i * .04, .02), [LACE, STEEL][i], 'hips'), sub=0) for i in (0, 1)]; pouch(M, (.13, .99, -.13), LEATH, BELT, STEEL, (.07, .07, .04), 'hips', 2.5)
S = hair(M, 'part', .02, .0, 139, -.08, 2, 14, .02, .036)
for i in range(9): a = 1.95 + i * .3; S([(math.sin(a) * .1, HB + .14, math.cos(a) * .125), (math.sin(a) * .118, HB + .0, math.cos(a) * .15), (math.sin(a) * .13, HB - .18, math.cos(a) * .17 - .01), (math.sin(a) * .11, HB - .34 - .04 * math.sin((a - 1.95) / 2.4 * pi), math.cos(a) * .17 - .02)], .046, [HAIR, HAIR3, HAIR, HAIR2][i % 4], lambda p: {'head': 1} if p[1] > HB + .06 else ({'h1': 1} if p[1] > HB - .12 else {'h2': 1}))
for k in (1, -1): S([(.06 * k, HB + .24, .07), (.108 * k, HB + .13, .08), (.112 * k, HB - .02, .078), (.1 * k, HB - .19, .1), (.104 * k, HB - .25, .098)], .03, HAIR if k > 0 else HAIR3)
B = band(M, .21, COAT2, .009, .005); shard(B(0, .012), (0, .2, 1), 'head', .024, GLOW); [shard(B(a, .01), (math.sin(a), .1, math.cos(a)), 'head', .015, STEEL) for a in (-.75, -.38, .38, .75)]
for k in (1, -1): shard((.098 * k, HB + .045, .004), (k, 0, .5), 'head', .016, LACE)
# 3.2에서 다듬은 장식
MC = [(1.5, .1, .088, -.016, 58), (1.46, .195, .148, -.02, 62), (1.38, .236, .192, -.027, 72), (1.26, .25, .216, -.042, 88)]; cape(M, MC, COAT2, LINE, COAT)
for j, (y, a, b, z) in enumerate(((1.43, .214, .168, -.022), (1.37, .238, .195, -.029), (1.31, .245, .206, -.036))):
    for i, d in enumerate(np.linspace(88 + j * 6, 272 - j * 6, 11 - j)): q = math.radians(d); n = V(math.sin(q), .15, math.cos(q)); p = at(y, a, b, z, d, out=.016); u = V(n[2], 0, -n[0]); h = .024 + .006 * ((i * 5 + j) % 3); M.add(Part(np.array([p + Y * h, p + u * h * .55, p - Y * h * .9, p - u * h * .55, p + n * .009]), [(0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0)][::-1], [GLOW, STEEL, LACE][(i + j) % 3], yw), sub=0, sharp=10)
for i, a in enumerate(np.linspace(2.0, 4.28, 9)): s, c = math.sin(a), math.cos(a); j = .025 * (1 if i % 2 else -1); S([(s * .1, HB + .16, c * .128), (s * .125 + j, HB - .02, c * .16), (s * .14 - j, HB - .2, c * .19), (s * .13 + j, HB - .4 - .03 * (i % 3), c * .2), (s * .15, HB - .5 - .04 * (i % 3), c * .235)], .021, [HAIR3, HAIR, HAIR2][i % 3], lambda p: {'h1': 1} if p[1] > HB - .05 else ({'h2': 1} if p[1] < HB - .28 else {'h1': .5, 'h2': .5}))
epaulet(M, LINE, GOLD, .03, 7); stripe(M, LINE, .005); sleeve(M, 1.18, LINE, .078, .006); knees(M, COAT2, LINE, .54, .036)
save(M, 'asil', C)
