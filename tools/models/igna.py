# 이그나(굴뚝 청소부): 숯색 짧은 재킷, 끝이 불씨처럼 물든 머리, 보안경, 허리의 불씨통. 실행: python igna.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from body import *
M = Model(bones([('bell', 'hips', (-.17, 1.02, -.05)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.62, -.21))]))
C = {SKIN: (0xe9b48e, .3), HAIR: (0x3a3036, .6), HAIR2: (0x251d22, .4), COAT: (0x2c2a2e, .1), HAIR3: (0xe8662a, .9), GOLD: (0xc8803c, .9), LACE: (0xe6dccb, 0), LINE: (0xc9501f, 0), LEATH: (0x6d4128, .5), SHIRT: (0xddd0bb, 0), PANT: (0x4b423f, .1), BOOT: (0x2a2220, .6), BRASS: (0xd89448, 1), GLOVE: (0x7a4a2a, .4), STEEL: (0x8d949a, 1), BELT: (0x55321f, .5), SOLE: (0x141214, 0), COAT2: (0x3b373a, 0), RED: (0xe0561f, 0), GLOW: (0xffb04a, 0)}
common(M, SHIRT, LEATH, PANT, .5, False, GLOVE)
ring_ = lambda x, y, z, a, b, n=17: [(x + math.sin(q) * a, y, z + math.cos(q) * b) for q in np.linspace(0, 2 * pi, n)]
Y = V(0, 1, 0)
# 허리 위에서 끊기는 짧은 재킷. 앞을 열어 입고 깃을 세웠다
JK = [(1.49, .1, .082, -.012, 34), (1.44, .168, .12, -.01, 30), (1.36, .174, .147, -.004, 30), (1.28, .167, .142, -.004, 33), (1.215, .158, .13, -.004, 37), (1.195, .156, .127, -.004, 39)]
shell(M, JK, COAT, LINE); piping(M, JK[:-1], torso, GOLD, .004, out=.008)
for y in (1.245, 1.215): M.add(tube([at(y, .161, .134, -.004, d, out=.008) for d in np.linspace(40, 320, 28)], .0035, 5, GOLD, torso, up=Y), sub=0)
v, f = skin([ring((0, y, z), a, b, 17, 2.1, *g(d), False) for y, a, b, z, d in [(1.47, .096, .078, -.014, 50), (1.52, .094, .084, -.02, 54), (1.56, .106, .098, -.026, 60), (1.575, .112, .104, -.028, 62)]], False); M.add(Part(v, [q[::-1] for q in f], [LINE if i // 16 == 2 else COAT2 for i in range(len(f))], lambda p: {'chest': .7, 'neck': .3}), solid=.012, inner=LINE)
# 재킷 소매: 팔꿈치까지 걷어 올렸다. 위팔에 덧댄 가죽과 못
for s, k in (('L', 1), ('R', -1)):
    x = AX * k; aw = lambda p, s=s: {'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: ss(1.09, 1.23, p[1]) * (1 - ss(1.4, 1.5, p[1]) * .5), 'fore' + s: 1 - ss(1.09, 1.23, p[1])}
    v, f = skin([ring((x + d * k, y, -.015), a, b, 14, 2.1) for y, a, b, d in [(1.495, .03, .042, -.05), (1.475, .058, .066, -.03), (1.435, .073, .078, -.008), (1.35, .071, .076, 0), (1.25, .067, .072, 0), (1.2, .068, .073, 0)]], True, True, False); M.add(Part(v, outward(v, f), COAT, aw), solid=.008, inner=LINE)
    for y, r in ((1.2, .013), (1.183, .011)): M.add(tube(ring_(x, y, -.015, .068, .073), r, 7, LINE if y < 1.19 else COAT2, aw, up=Y), sub=0)
    M.add(tube(ring_(x, 1.4, -.015, .0745, .0795), .012, 6, LEATH, aw, up=Y, flat=.4), sub=0); buckle(M, (x + .076 * k, 1.4, -.015), aw, GOLD, (.026, .026, .008), rot('y', pi / 2 * k))
    # 두꺼운 긴 장갑: 넓은 목, 끈 두 줄, 손등의 놋쇠판
    v, f = skin([ring((x, y, -.015), a, a * 1.06, 16) for y, a in [(1.09, .058), (1.095, .07), (1.075, .071), (1.02, .06), (.965, .053), (.94, .044)]], True, True, True); M.add(Part(v, outward(v, f), GLOVE, 'fore' + s))
    for y, r in ((1.078, .072), (1.0, .059)): M.add(tube(ring_(x, y, -.015, r, r * 1.06), .0055, 5, BELT, 'fore' + s, up=Y), sub=0); buckle(M, (x + r * k, y, -.015), 'fore' + s, GOLD, (.022, .022, .008), rot('y', pi / 2 * k))
    M.add(boxp((x + .034 * k, .875, -.013), (.01, .044, .056), BRASS, 'hand' + s), sub=0, bevel=.006, sharp=40); stud(M, (x + .039 * k, .875, -.013), (k, 0, 0), 'hand' + s, GLOW, .009, .007)
    # 무릎받이와 각반
    x = LX * k; bw = lambda p, s=s: {'shin' + s: ss(.06, .13, p[1]) * (1 - ss(.45, .57, p[1])), 'leg' + s: ss(.45, .57, p[1]), 'foot' + s: 1 - ss(.06, .13, p[1])}
    M.add(lathe([(0, .026), (.024, .023), (.043, .01), (.051, -.006), (.046, -.008)], 14, (x, .545, .056), 'z', LEATH, bw), sub=1); stud(M, (x, .545, .078), (0, 0, 1), bw, GOLD, .012)
    for dy in (-.03, .035): M.add(tube(ring_(x, .545 + dy, .006, .061, .069), .0065, 5, BELT, bw, up=Y, flat=.7), sub=0)
    for i in range(5): y = .4 - i * .052; M.add(tube(ring_(x, y, -.005, .063 - i * .0018, .071 - i * .002, 15), .008, 5, COAT2 if i % 2 else LEATH, bw, up=Y, flat=.6), sub=0); stud(M, (x + (.066 - i * .0018) * k, y, .004), (k, 0, .1), bw, GOLD, .0065)
    M.add(tube([(x + math.sin(a) * .05, .06, -.004 + math.cos(a) * .16) for a in np.linspace(-.75, .75, 9)], .013, 6, STEEL, 'foot' + s, up=Y), sub=0)
# 셔츠 위 멜빵과 단추
for k in (1, -1): M.add(tube(cr([(.085 * k, 1.485, .055), (.092 * k, 1.42, .123), (.08 * k, 1.3, .139), (.066 * k, 1.18, .113), (.06 * k, 1.08, .102)], 3), .015, 6, LEATH, torso, flat=.28), sub=1); buckle(M, (.082 * k, 1.315, .147), torso, GOLD, (.036, .03, .009))
for i in range(4): stud(M, (0, 1.41 - i * .06, .122 - i * .0085 + (.006 if i < 2 else 0)), (0, 0, 1), torso, GOLD, .007)
# 넓은 허리띠와 도구 주머니, 짧은 가죽 앞자락
belt(M, 1.055, .14, .108, w=torso)
AP = [(1.03, .156, .118, -.004, (38, 176)), (.95, .176, .14, -.006, (40, 175)), (.86, .196, .162, -.01, (46, 172)), (.8, .206, .174, -.012, (52, 170)), (.785, .208, .176, -.012, (54, 169))]
tails(M, AP, LEATH, edge=BELT)
for k in (1, -1):
    piping(M, AP[:-1], tw(k), GOLD, .0038, side=k, out=.006)
    for i, d in enumerate((62, 82, 102)): c = at(.835, .201, .168, -.011, d * k, out=.01); flower(M, c, (c[0], 0, c[2]), tw(k), RED if i % 2 else GLOW, GOLD, .014, 1, 4)
for x, z in ((.115, .1), (.158, .045)): q = rot('y', math.atan2(x, z) * .9); M.add(boxp((x, .985, z), (.06, .075, .038), BELT, 'hips', q), sub=0, bevel=.01, sharp=45); M.add(boxp(V(x, 1.012, z) + q @ V(0, 0, .004), (.063, .03, .04), LEATH, 'hips', q), sub=0, bevel=.007, sharp=45); stud(M, V(x, 1.002, z) + q @ V(0, 0, .024), q @ V(0, 0, 1), 'hips', GOLD, .006)
# 불씨통: 놋쇠 테 사이로 불빛이 비친다
E0 = V(-.215, .86, -.045); L = lambda p, m, e=2.0, sub=0: M.add(lathe(p, 14, E0, mat=m, w='bell', e=e), sub=sub, sharp=40)
L([(0, 0), (.05, 0), (.054, .008), (.054, .026), (.047, .03), (0, .03)], BRASS); L([(0, .03), (.042, .032), (.045, .07), (.042, .108), (0, .11)], GLOW, sub=1); L([(.047, .106), (.054, .112), (.054, .128), (.034, .146), (.02, .15), (.02, .166), (0, .168)], BRASS)
for i in range(7): a = i * 2 * pi / 7; M.add(tube([E0 + V(math.sin(a) * .048, y, math.cos(a) * .048) for y in (.028, .07, .112)], .0052, 5, STEEL, 'bell', up=V(1, 0, 0)), sub=0)
chain(M, [E0 + V(.0, .165, 0), E0 + V(.015, .19, .005), (-.17, 1.05, -.035)], 'bell', GOLD, .009, .003)
# 어깨에 비스듬히 멘 밧줄 (굴뚝을 탈 때 쓴다)
for d in (0, .02): cord(M, [(-.1, 1.5 + d * .3, .05), (-.05, 1.42 + d, .146), (.03, 1.32 + d, .162), (.11, 1.22 + d, .135), (.168, 1.13 + d, .03), (.13, 1.17 + d, -.11), (.02, 1.3 + d, -.155), (-.08, 1.42 + d, -.135), (-.12, 1.5 + d * .3, -.03), (-.1, 1.5 + d * .3, .05)], torso, LACE, .0115, 5)
# 불티 막는 목수건
M.add(tube([(math.sin(a) * .074, 1.525 - .014 * math.cos(a), math.cos(a) * .074 - .006) for a in np.linspace(0, 2 * pi, 19)], .03, 8, RED, 'neck', up=Y, flat=.75), sub=1)
strand(M, [(0, 1.52, .068), (-.012, 1.47, .115), (-.01, 1.4, .148), (0, 1.35, .15)], .05, RED, 'chest', .25, tp=[.55, .85, 1, .9, .65, .35, .1], up=V(0, 0, 1))
for i in range(3): stud(M, (-.03 + i * .024, 1.462 - .012 * (i == 1), .125), (0, .3, 1), 'chest', GLOW, .005, .003)
# 머리: 짧고 거친 머리, 끝이 불씨색. 뒤로 바짝 묶은 꽁지
head(M); cap(M, .045); S = lambda pts, w, m=HAIR, b='head', **k: strand(M, pts, w, m, b, **k)
B0 = [([(.02, .274, .05), (.056, .246, .102), (.082, .19, .1), (.1, .128, .082)], .032), ([(.004, .277, .05), (.022, .258, .112), (.04, .2, .118), (.036, .148, .113)], .027), ([(-.008, .277, .05), (-.02, .258, .113), (-.024, .198, .12), (-.004, .14, .117)], .027), ([(-.016, .274, .04), (-.06, .243, .098), (-.078, .188, .101), (-.064, .128, .1)], .03), ([(.03, .266, .02), (.094, .215, .058), (.113, .13, .056), (.11, .04, .062)], .03), ([(-.03, .266, .02), (-.094, .215, .058), (-.113, .13, .056), (-.108, .055, .064)], .03)]
for pts, w in B0:
    P = [(a, HB + b, c) for a, b, c in pts]; S(P, w)
for i, az in enumerate(range(78, 283, 20)):  # 뒷머리는 바깥으로 뻗친다
    a = math.radians(az); j = .12 * (1 if i % 2 else -1); P = [V(math.sin(a) * .04, HB + .275, math.cos(a) * .05), V(math.sin(a) * .1, HB + .21, math.cos(a) * .126), V(math.sin(a + j) * .108, HB + .11, math.cos(a + j) * .132), V(math.sin(a + j) * .125, HB + .03 - (i % 2) * .02, math.cos(a + j) * .145)]; S(P, .036, HAIR if i % 3 else HAIR2)
    if i % 3 == 1: S([q * V(1.05, 1, 1.05) for q in P], .013, HAIR3)
for pts, w in (([(.04, .277, .05), (.074, .246, .1), (.094, .19, .092), (.106, .112, .076)], .013), ([(-.03, .278, .05), (-.044, .254, .113), (-.055, .2, .117), (-.04, .142, .113)], .012), ([(-.045, .27, .03), (-.09, .23, .082), (-.106, .15, .078), (-.103, .07, .078)], .012)): S([(a, HB + b, c + .005) for a, b, c in pts], w, HAIR3)
fine(M, 21, n=20)
hw = lambda p: {'h1': ss(1.64, 1.74, p[1]), 'h2': 1 - ss(1.64, 1.74, p[1])}
M.add(tube([(math.sin(a) * .027, HB + .232 + math.cos(a) * .02, -.137 + math.cos(a) * .018) for a in np.linspace(0, 2 * pi, 13)], .012, 6, RED, 'head'), sub=0)
for d, l, y in ((-.05, .3, .0), (-.02, .37, .02), (.02, .35, .01), (.052, .28, 0), (0, .25, .035)): P = [(d * .3, HB + .235, -.135), (d, HB + .25 + y, -.19), (d * 1.9, HB + .17, -.235), (d * 2.4, HB + .235 - l, -.23)]; S(P, .034, HAIR, hw, up=V(0, 0, -1)); S([V(*q) + V(.012, .002, -.012 if n else 0) for n, q in enumerate(P)], .015, HAIR3, hw, up=V(0, 0, -1))
# 이마에 올려 쓴 보안경
GY = HB + .213; M.add(tube([(math.sin(a) * .107, GY + .012 - math.cos(a) * .012, math.cos(a) * .127 - .003) for a in np.linspace(0, 2 * pi, 25)], .013, 6, BELT, 'head', up=Y, flat=.5), sub=1)
for k in (1, -1):
    q = rot('y', k * .33) @ rot('x', -.32); c = V(k * .04, GY + .004, .122)
    for p, m, sb in (([(0, 0), (.035, 0), (.037, .008), (.034, .022), (.027, .024)], BRASS, 0), ([(0, .018), (.027, .02), (.02, .026), (0, .028)], GLOW, 1)): z = lathe(p, 16, axis='z', mat=m, w='head'); z.v = z.v @ q.T + c; M.add(z, sub=sb, sharp=40)
M.add(tube([(-.013, GY + .004, .142), (0, GY + .008, .147), (.013, GY + .004, .142)], .006, 6, BRASS, 'head', up=Y), sub=0)
for k in (1, -1): e = V(k * .093, HB + .068, 0); M.add(tube([e + V(0, math.cos(a) * .011 - .008, math.sin(a) * .011) for a in np.linspace(0, 2 * pi, 13)], .0024, 5, GOLD, 'head', up=V(1, 0, 0)), sub=0)
headscale(M, .012); M.write(OUT + ('igna_lo.glb' if LOD else 'igna.glb'), C, KIND)
