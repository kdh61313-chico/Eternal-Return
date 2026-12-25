# 아멜리(조향사): 꽃잎처럼 겹친 치마, 허리의 작은 향수병들, 물결치는 연한 금빛 긴 머리와 꽃 장식. 실행: python amelie.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.17, 1.03, .06)), ('h1', 'head', (0, 1.72, -.12)), ('h2', 'h1', (0, 1.48, -.17))]))
C = colors(skin=(0xfadcc8, .3), hair=(0xf0d0a0, .9), hair2=(0xc89c68, .7), hair3=(0xfff0cc, 1), coat=(0xf088b0, .2), coat2=(0xfce4ec, .2), line=(0x9c4870, .2), leath=(0x8c5868, .4), shirt=(0xfff6f4, 0), pant=(0xfadcc8, .1), boot=(0x8c4868, .6), brass=(0xe8c070, 1), glove=(0xfff0f0, .2), steel=(0xd0dce4, 1), belt=(0x6c3850, .4), sole=(0x1c1218, 0), red=(0xe05888, .3), glow=(0xb8f0e0, 0), gold=(0xf4d488, 1), lace=(0xffffff, .1))
common(M, SHIRT, LINE, SHIRT, .5, True, GLOVE)
JK = [(1.46, .13, .1, -.012, 40), (1.42, .172, .13, -.01, 30), (1.34, .172, .15, -.004, 16), (1.24, .15, .132, -.004, 6), (1.14, .134, .11, -.004, 4), (1.09, .138, .112, -.004, 5)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .005, out=.007); boots(M, BOOT, GOLD, GOLD, .5, 3)
# 부푼 소매와 레이스 손목
for s, k in (('L', 1), ('R', -1)):
    aw = lambda p, s=s: {'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: 1 - ss(1.4, 1.5, p[1]) * .5}; v, f = skin([ring((AX * k * (.93 if y > 1.46 else 1), y, -.012), a, b, 18, 2.1) for y, a, b in [(1.5, .05, .056), (1.47, .082, .088), (1.41, .096, .1), (1.35, .09, .095), (1.31, .06, .065)]], True, True, True); M.add(Part(v, outward(v, f), COAT2, aw), sub=1); M.add(tube(hoop(AX * k, 1.312, -.013, .059, .064), .01, 6, RED, 'arm' + s, up=Y), sub=0)
    for i in range(16): a = i * pi / 8; M.add(tube([(AX * k + math.sin(a) * .05, 1.02, -.015 + math.cos(a) * .054), (AX * k + math.sin(a) * .068, .985, -.015 + math.cos(a) * .072)], .013, 5, LACE, 'fore' + s, flat=.5), sub=0)
    M.add(tube(hoop(AX * k, 1.025, -.015, .051, .055), .008, 6, GOLD, 'fore' + s, up=Y), sub=0)
# 꽃잎 치마 세 겹
for k in (1, -1):
    for m, ys, o in ((COAT2, (1.05, .92, .78, .64), .0), (COAT, (1.06, .95, .84, .74), .014), (RED, (1.07, .99, .91, .85), .026)):
        SK = [(y, a + o, b + o, -.006 - i * .004, (0, 180)) for i, (y, (a, b)) in enumerate(zip(ys, ((.146, .118), (.206, .176), (.25, .222), (.282, .256))))]; frill(M, SK, tw(k), m, k, 7, .022, .008, GOLD if m == RED else LACE)
v, f = skin([ring((0, y, -.004), a, b, 24, 2.2) for y, a, b in [(1.05, .15, .12), (1.055, .156, .126), (1.1, .146, .118), (1.13, .142, .114), (1.135, .134, .106)]]); M.add(Part(v, outward(v, f), LINE, torso), sub=1); flower(M, at(1.09, .15, .122, -.004, -30, out=.012), (-.5, 0, 1), torso, COAT2, GOLD, .036, 3, 6)
# 허리에 걸린 향수병
for i, (d, m) in enumerate(((52, GLOW), (70, RED), (88, GLOW))):
    p = at(1.0, .19, .16, -.004, d, out=.05 + .006 * i) + V(0, -.02 - .02 * (i % 2), 0); M.add(lathe([(0, -.045), (.026, -.042), (.034, -.012), (.024, .018), (.011, .026), (.011, .036), (0, .036)], 12, p, mat=m, w='bell'), sub=1); M.add(lathe([(0, .034), (.015, .034), (.017, .046), (.008, .06), (0, .064)], 10, p, mat=GOLD, w='bell'), sub=0); M.add(tube([p + V(0, .06, 0), at(1.07, .15, .12, -.004, d, out=.01)], .004, 4, GOLD, 'bell'), sub=0)
M.add(tube(hoop(0, 1.5, -.012, .068, .066), .01, 6, LINE, 'neck', up=Y), sub=0); flower(M, (0, 1.485, .064), (0, 0, 1), 'neck', COAT, GOLD, .02, 2, 5)
S = hair(M, 'part', -.02, .02, 103, -.06, 3, 15, .02)
for i, az in enumerate(range(95, 270, 17)):
    a = math.radians(az); r0 = V(math.sin(a) * .1, HB + .12, math.cos(a) * .125); P = [r0] + [V(math.sin(a + .16 * math.sin(j * 1.9 + i)) * (.115 + .018 * math.sin(j * 1.7 + i)), HB + .12 - j * .1, math.cos(a) * (.14 + .012 * j)) for j in range(1, 6 - (i % 2))]; strand(M, P, .04, [HAIR, HAIR3, HAIR, HAIR2][i % 4], lambda p: {'h1': 1} if p[1] > HB - .08 else ({'h2': 1} if p[1] < HB - .24 else {'h1': .5, 'h2': .5}))
B = hug(M, .2, .05)
for i, (a, r, m) in enumerate(((.95, .036, COAT), (1.3, .028, COAT2), (.68, .024, RED), (1.6, .022, COAT))): p = B(a, .008) + V(0, [.0, .022, -.012, .0][i], 0); flower(M, p, (math.sin(a), .25, math.cos(a)), 'head', m, GOLD, r, 3, 6)
ears(M, GOLD, .012); save(M, 'amelie', C)
