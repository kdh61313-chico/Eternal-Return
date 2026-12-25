# 카지미르(도박사): 짙은 초록 조끼와 뒷자락, 소매 걷은 흰 셔츠, 주사위 장식과 카드, 비스듬한 납작 모자. 실행: python kazimir.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.18, 1.02, .02)), ('h1', 'head', (0, 1.72, -.13)), ('h2', 'h1', (0, 1.56, -.17))]))
C = colors(skin=(0xf4d4bc, .3), hair=(0xc8b89c, .8), hair2=(0x948468, .5), hair3=(0xf0e4c4, 1), coat=(0x1f6448, .4), coat2=(0x143c30, .4), line=(0xd8b458, .9), leath=(0x4a3026, .6), shirt=(0xf6f2ea, 0), pant=(0x26282e, .2), boot=(0x241c1c, .9), brass=(0xe2b852, 1), glove=(0x22202a, .5), steel=(0xc0c8cc, 1), belt=(0x2a1e1a, .6), sole=(0x141012, 0), red=(0xb82c3c, .5), glow=(0x7cf0b0, .4), gold=(0xf2cc68, 1), lace=(0xf8f4ec, .3))
common(M, SHIRT, GOLD, PANT, .4, True, GLOVE)
JK = [(1.475, .135, .1, -.012, 34), (1.44, .166, .122, -.01, 26), (1.35, .176, .15, -.004, 16), (1.25, .16, .138, -.004, 7), (1.15, .142, .116, -.004, 4), (1.05, .152, .124, -.004, 8), (1.0, .16, .13, -.004, 14)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .0045, out=.007)
TR = [(1.04, .158, .128, -.006, (92, 178)), (.9, .196, .166, -.012, (98, 174)), (.7, .236, .21, -.022, (106, 164)), (.5, .26, .24, -.03, (118, 148))]; tails(M, TR, COAT, edge=LINE)
for k in (1, -1): piping(M, TR[:-1], tw(k), GOLD, .004, side=k, hem=False, out=.007)
for i in range(4): y = 1.28 - i * .06; [stud(M, at(y, .155, .134, -.004, 15 * k, out=.004), (.2 * k, 0, 1), torso, GOLD, .009) for k in (1, -1)]
# 부푼 셔츠 소매와 팔띠
for s, k in (('L', 1), ('R', -1)):
    aw = lambda p, s=s: {'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: ss(1.09, 1.23, p[1]) * (1 - ss(1.4, 1.5, p[1]) * .5), 'fore' + s: 1 - ss(1.09, 1.23, p[1])}
    v, f = skin([[V(AX * k + d * k + math.sin(a) * r * (1 + .05 * math.cos(a * 6)), y, -.015 + math.cos(a) * r * 1.08 * (1 + .05 * math.cos(a * 6))) for a in np.linspace(0, 2 * pi, 25)[:-1]] for y, r, d in ((1.49, .05, -.04), (1.45, .076, -.012), (1.36, .078, 0), (1.27, .062, 0), (1.2, .076, 0), (1.12, .08, 0), (1.05, .056, 0))], True, True, False); M.add(Part(v, outward(v, f), SHIRT, aw), solid=.007, inner=LACE); M.add(tube(hoop(AX * k, 1.27, -.015, .067, .072), .011, 6, RED, aw, up=Y, flat=.6), sub=0); cuffs(M, SHIRT, GOLD, GOLD, 1.05, .965) if k > 0 else None
# 넥타이와 핀, 시곗줄
M.add(tube(cr([(0, 1.485, .098), (.004, 1.42, .148), (-.004, 1.32, .16), (0, 1.25, .146)], 5), .02, 6, RED, torso, flat=.35, taper=[.6, .7, .8, .9, 1, 1.05, 1.1, 1.15, 1.2, 1.2, 1.2, 1.2, 1.2, 1.1, .8, .2]), sub=1); stud(M, (0, 1.39, .166), (0, .1, 1), torso, GLOW, .011, .01)
for k in (1, -1): M.add(tube(cr([(.012 * k, 1.485, .1), (.06 * k, 1.5, .07), (.085 * k, 1.47, .055), (.03 * k, 1.455, .108)], 4), .012, 6, SHIRT, 'chest', flat=.35), sub=1)
chain(M, [at(1.18, .15, .13, -.004, 14, out=.012), at(1.13, .15, .13, -.004, 34, out=.026), at(1.16, .152, .13, -.004, 58, out=.012)], torso, GOLD, .008, .0026)
belt(M, 1.02, .16, .13)
# 주사위: 허리에 셋
def die(c, s, w, q, m=LACE, p=(1, 2, 3)):
    c = V(*c); M.add(boxp(c, (s, s, s), m, w, q), sub=0, bevel=s * .14, sharp=30); P = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 5: [(-1, -1), (1, 1), (0, 0), (-1, 1), (1, -1)]}
    for n, R in zip(p, (np.eye(3), rot('y', pi / 2), rot('x', -pi / 2))):
        for x, y in P[n]: r = q @ R; stud(M, c + r @ V(x * s * .26, y * s * .26, s * .498), r @ V(0, 0, 1), w, BELT if m == LACE else LACE, s * .1, s * .02)
E0 = V(.215, .9, .03); chain(M, [(.165, 1.02, .05), (.2, .97, .04), E0 + V(0, .03, 0)], 'bell', GOLD, .008, .0026); die(E0, .056, 'bell', rot('y', .6) @ rot('x', .5), LACE, (5, 1, 3)); die(E0 + V(.02, -.068, -.012), .048, 'bell', rot('y', 1.4) @ rot('z', .6), RED, (3, 2, 1)); die(E0 + V(-.008, -.122, .012), .042, 'bell', rot('x', .9) @ rot('y', .3), LACE, (2, 5, 1))
# 가슴 주머니의 카드 세 장
for i in range(3):
    q = rot('y', -.5) @ rot('z', .3 - i * .28); c = at(1.36, .17, .146, -.004, -34, out=.012) + V(.004 * i, .02, .004 * i); M.add(boxp(c + q @ V(0, .02, 0), (.034, .05, .003), LACE, torso, q), sub=0); M.add(boxp(c + q @ V(0, .03, .002), (.011, .011, .003), RED if i % 2 == 0 else BELT, torso, q @ rot('z', pi / 4)), sub=0)
# 어깨 너머로 묶은 옅은 머리
S = hair(M, 'swept', -.01, .006, 111, .0, 3, 15, .02); T0 = V(0, HB + .03, -.135); tress(M, T0, [(.03, HB - .05, -.16), (.06, HB - .17, -.15), (.05, HB - .3, -.16)], .026, 6, .018, 21); M.add(tube([T0 + V(math.sin(a) * .03, -.012, math.cos(a) * .026) for a in np.linspace(0, 2 * pi, 13)], .011, 6, RED, 'h1', up=Y), sub=0)
for k in (1, -1): M.add(tube(cr([T0, T0 + V(.05 * k, .02, -.02), T0 + V(.055 * k, -.025, -.018), T0], 4), .012, 6, RED, 'h1', flat=.3), sub=1)
# 비스듬한 납작 모자와 깃털
q = rot('z', -.2) @ rot('x', -.1); hc = V(.008, HB + .232, -.012)
for p, m in (([(.1, .0), (.15, -.004), (.182, .006), (.186, .014), (.15, .008), (.1, .014)], COAT2), ([(.103, .006), (.106, .03), (.108, .085), (.1, .098), (.05, .092), (0, .09)], COAT2), ([(.108, .012), (.112, .014), (.112, .04), (.107, .042)], RED)): z = lathe(p, 30, mat=m, w='head'); z.v = (z.v * V(1, 1, 1.14)) @ q.T + hc; M.add(z, sub=1 if m == COAT2 else 0)
M.add(tube([hc + q @ V(math.sin(a) * .184, .011, math.cos(a) * .21) for a in np.linspace(0, 2 * pi, 33)], .005, 5, GOLD, 'head', up=Y), sub=0); die(hc + q @ V(.105, .034, .055), .034, 'head', q @ rot('y', 1.0) @ rot('x', .3), LACE, (5, 3, 1))
for i in range(3): b = hc + q @ V(.1, .03, .02); leafp(M, b, b + q @ V(.05 - i * .02, .15 - i * .02, -.09 - i * .03), 'head', [GLOW, COAT, GOLD][i], .02, q @ V(1, 0, .3))
stud(M, (-.099, HB + .05, .002), (-1, 0, .1), 'head', GLOW, .009)
save(M, 'kazimir', C)
