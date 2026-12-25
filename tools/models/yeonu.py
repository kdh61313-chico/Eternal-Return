# 민연우(무용수): 먹빛과 다홍의 겹옷, 넓은 소매, 높이 묶은 검은 머리와 긴 끈, 방울 발찌. 실행: python yeonu.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.17, 1.03, .04)), ('h1', 'head', (0, 1.83, -.12)), ('h2', 'h1', (0, 1.62, -.2))]))
C = colors(skin=(0xf4cdb0, .3), hair=(0x2a2430, .9), hair2=(0x1a161f, .7), hair3=(0x7a2f4c, 1), coat=(0xb8283c, .2), coat2=(0x2a2632, .3), line=(0xe8c878, .7), leath=(0x4a2a30, .4), shirt=(0x2c2833, .1), pant=(0x26222c, .2), boot=(0x3a2028, .5), brass=(0xe2bc64, 1), glove=(0xf4cdb0, .2), steel=(0xc8c4cc, 1), belt=(0x8c1c34, .3), sole=(0x16121a, 0), red=(0xe8485c, .5), glow=(0xffc8a0, 0), gold=(0xecc874, 1), lace=(0xf8ece2, 0))
common(M, COAT2, LINE, PANT, .44, False, GLOVE)
# 비스듬히 여민 윗옷
JK = [(1.485, .1, .082, -.012, 18), (1.44, .168, .122, -.01, 6), (1.35, .172, .148, -.004, 2), (1.26, .156, .136, -.004, 2), (1.16, .134, .108, -.004, 2), (1.08, .136, .108, -.004, 2)]
shell(M, JK, COAT, LINE)
for m, dz, r in ((LINE, 0, .012), (LACE, .006, .008)): M.add(tube(cr([(.088, 1.5, .035), (.07, 1.44, .118), (.01, 1.34, .15 + dz), (-.07, 1.24, .13), (-.115, 1.13, .07)], 4), r, 6, m, torso, flat=.5), sub=1); M.add(tube(cr([(-.088, 1.5, .035), (-.066, 1.44, .116), (-.01, 1.355, .144 + dz)], 4), r, 6, m, torso, flat=.5), sub=1)
# 넓은 허리띠, 매듭, 꽃수
v, f = skin([ring((0, y, -.004), a, b, 24, 2.2) for y, a, b in [(1.03, .15, .118), (1.035, .158, .124), (1.09, .148, .114), (1.15, .142, .112), (1.156, .134, .105)]]); M.add(Part(v, outward(v, f), COAT2, torso), sub=1)
for y in (1.055, 1.13): M.add(tube(hoop(0, y, -.004, .154 if y < 1.1 else .147, .121 if y < 1.1 else .117, 25), .006, 6, GOLD, torso, up=Y), sub=0)
cord(M, [(math.sin(a) * .157, 1.092 + .006 * math.cos(a * 2), math.cos(a) * .124 - .004) for a in np.linspace(.2, 2 * pi + .2, 21)], torso, RED, .011, 2)
for d in (-60, -30, 0, 30, 60): c = at(1.092, .152, .118, -.004, d, out=.012); flower(M, c, (c[0], 0, c[2]), torso, RED if d % 60 else LACE, GOLD, .019, 2, 5)
# 갈라진 겹치마: 다홍 겉자락과 먹빛 속자락
for k in (1, -1):
    frill(M, [(1.05, .154, .122, -.004, (30, 178)), (.9, .206, .174, -.01, (34, 178)), (.72, .25, .218, -.018, (40, 176)), (.56, .28, .25, -.026, (46, 172))], tw(k), COAT2, k, 6, .014, .007, BELT)
    frill(M, [(1.06, .158, .126, -.004, (48 if k > 0 else 20, 178)), (.92, .212, .18, -.01, (54 if k > 0 else 26, 178)), (.78, .25, .218, -.016, (62 if k > 0 else 34, 176)), (.68, .27, .24, -.022, (70 if k > 0 else 42, 174))], tw(k), COAT, k, 6, .016, .007, BELT)
    for i, d in enumerate((80, 105, 130, 155)): c = at(.74, .26, .23, -.018, d * k, out=.02); flower(M, c, (c[0], 0, c[2]), tw(k), [LINE, LACE][i % 2], GOLD, .026, 2, 5)
arms(M, COAT, LINE, 1.0, .055, LINE)
for s, k in (('L', 1), ('R', -1)):
    v, f = skin([ring((AX * k, y, -.03), a, a * 1.12, 18) for y, a in [(1.1, .07), (1.04, .085), (.982, .1)]]); M.add(Part(v, outward(v, f), COAT2, 'fore' + s), solid=.007, inner=LINE)
# 뒷매듭의 큰 고리와 늘어진 끈
for k in (1, -1): M.add(tube(cr([(0, 1.1, -.135), (.09 * k, 1.17, -.18), (.15 * k, 1.12, -.19), (.09 * k, 1.05, -.18), (0, 1.09, -.14)], 5), .03, 6, RED, 'spine', flat=.3), sub=1); M.add(tube(cr([(.02 * k, 1.08, -.145), (.05 * k, .92, -.2), (.075 * k, .74, -.23), (.06 * k, .58, -.26)], 5), .024, 6, RED, tw(k), flat=.22), sub=1)
M.add(lathe([(0, -.022), (.026, -.018), (.03, 0), (.026, .018), (0, .022)], 14, (0, 1.095, -.155), mat=GOLD, w='spine'), sub=1)
# 허리의 옥패와 술
c = V(.165, .985, .085); M.add(tube([c + V(math.cos(a) * .024, math.sin(a) * .024, 0) for a in np.linspace(0, 2 * pi, 17)], .009, 7, GLOW, 'bell'), sub=1); M.add(tube([c + V(0, .025, 0), (.15, 1.05, .08)], .004, 5, RED, 'bell'), sub=0); tassel(M, c + V(0, -.042, 0), 'bell', RED, GOLD, .13, .016)
# 붕대 감은 종아리와 방울 발찌
for s, k in (('L', 1), ('R', -1)):
    x = LX * k; bw = lambda p, s=s: {'shin' + s: ss(.06, .13, p[1]) * (1 - ss(.45, .57, p[1])), 'leg' + s: ss(.45, .57, p[1]), 'foot' + s: 1 - ss(.06, .13, p[1])}
    for i in range(6): y = .42 - i * .045; r = .063 - i * .0018; M.add(tube([(x + math.sin(q) * r, y + .012 * math.sin(q + i), math.cos(q) * r * 1.13 - .004) for q in np.linspace(0, 2 * pi, 17)], .009, 6, RED if i in (0, 5) else LEATH, bw, up=Y, flat=.45), sub=0)
    M.add(tube(hoop(x, .145, -.006, .056, .066), .006, 6, GOLD, bw, up=Y), sub=0)
    for a in (-1, -.4, .4, 1, 2.4, 3.8): M.add(lathe([(0, -.011), (.009, -.007), (.011, 0), (.008, .008), (0, .011)], 9, (x + math.sin(a) * .06, .134, math.cos(a) * .07 - .006), mat=GOLD, w=bw), sub=0)
scarf(M, COAT2, .013, 1.545)
# 높이 묶은 긴 머리와 다홍 끈
S = hair(M, 'swept', .13, -.02, 41, -.07, 3, 15, .075); T0 = V(0, HB + .262, -.118)
tress(M, T0, [(.02, HB + .31, -.19), (.035, HB + .17, -.265), (.01, HB - .05, -.27), (.035, HB - .28, -.255), (.0, HB - .5, -.24)], .04, 9, .034, 4)
M.add(lathe([(0, -.024), (.034, -.02), (.04, 0), (.034, .02), (0, .024)], 16, T0 + V(0, -.004, -.004), mat=GOLD, w='h1'), sub=1)
hw = lambda p: (lambda u: {'h1': 1 - u, 'h2': u})(min(1, max(0, (HB + .2 - p[1]) / .4)))
for k in (1, -1): M.add(tube(cr([T0, T0 + V(.06 * k, .05, .012), T0 + V(.085 * k, .0, .005), T0], 5), .018, 6, RED, 'h1', flat=.3), sub=1); M.add(tube(cr([T0, T0 + V(.07 * k, -.1, -.05), T0 + V(.1 * k, -.28, -.09), T0 + V(.075 * k, -.46, -.08)], 5), .015, 6, RED, hw, flat=.25), sub=1); tassel(M, T0 + V(.075 * k, -.48, -.08), 'h2', GOLD, RED, .05, .01)
# 비녀와 귀걸이
P0 = V(-.05, HB + .275, -.09); M.add(tube([P0 + V(-.11, .025, .01), P0 + V(.16, -.02, -.02)], .006, 7, GOLD, 'head'), sub=0); flower(M, P0 + V(-.115, .027, .012), (-1, .3, .4), 'head', RED, GOLD, .034, 2, 6); tassel(M, P0 + V(-.105, .0, .015), 'head', RED, GOLD, .06, .008)
for k in (1, -1): tassel(M, (k * .1, HB + .045, .004), 'head', RED, GOLD, .045, .008)
save(M, 'yeonu', C)
