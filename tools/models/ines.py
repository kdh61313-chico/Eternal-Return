# 이네스(활자공): 잉크 묻은 덧소매와 앞치마, 가슴의 활자 주머니, 종이 고깔모자, 보랏빛 검은 곱슬 단발. 실행: python ines.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.18, 1.0, .06)), ('h1', 'head', (0, 1.72, -.13)), ('h2', 'h1', (0, 1.6, -.15))]))
C = colors(skin=(0xf0c8a8, .3), hair=(0x3c2c50, 1), hair2=(0x201830, .8), hair3=(0x8c6cb8, 1), coat=(0x6c4c94, .2), coat2=(0x2c2440, .2), line=(0xf0e0bc, .2), leath=(0x74503c, .5), shirt=(0xf8f0dc, 0), pant=(0x3c3448, .1), boot=(0x34283c, .8), brass=(0xd4a858, 1), glove=(0x2c2440, .3), steel=(0xb4b8c4, 1), belt=(0x3c2830, .5), sole=(0x120f16, 0), red=(0xd84c54, .2), glow=(0xf4e8c4, 0), gold=(0xf0c868, 1), lace=(0xffffff, 0))
common(M, SHIRT, LEATH, SHIRT, .4, True, GLOVE)
JK = [(1.44, .164, .122, -.01, 34), (1.37, .174, .146, -.006, 22), (1.28, .164, .148, -.004, 14), (1.18, .144, .126, -.004, 9), (1.1, .138, .114, -.004, 8), (1.05, .148, .122, -.004, 8)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .0055, out=.008); puff(M, SHIRT, LINE, 1.2, .094); boots(M, BOOT, LINE, GOLD, .4, 2)
for s, k in (('L', 1), ('R', -1)):
    v, f = skin([ring((AX * k, y, -.015), a, a * 1.07, 18) for y, a in [(1.16, .058), (1.155, .07), (1.08, .072), (1.0, .064), (.965, .06), (.96, .05)]], True, True, True); M.add(Part(v, outward(v, f), COAT2, 'fore' + s), sub=1); [M.add(tube(hoop(AX * k, y, -.015, r, r * 1.07), .008, 6, RED, 'fore' + s, up=Y, flat=.7), sub=0) for y, r in ((1.145, .073), (.972, .064))]
for k in (1, -1): v, f = skin([ring((0, 1.505 - .022 * u, .0 + .01 * u), .078 + .05 * u, .072 + .042 * u, 12, 2.1, *((math.radians(8), pi - .04) if k > 0 else (pi + .04, 2 * pi - math.radians(8))), False) for u in (0, .5, 1)], False); M.add(Part(v, [q[::-1] for q in f], LACE, yw), solid=.009, inner=LINE)
bow(M, (0, 1.465, .128), 'chest', RED, .048, GOLD)
# 치마: 인쇄 줄을 두른 두 겹
skirt(M, [(1.06, .15, .122), (.92, .198, .17), (.78, .23, .206), (.66, .25, .228)], LACE, LINE, [], 9, .012); skirt(M, [(1.07, .154, .126), (.94, .206, .178), (.82, .238, .212), (.71, .256, .234)], COAT2, COAT, [(.745, LINE, .006), (.76, LINE, .003), (.79, COAT, .009)], 7, .014)
G = apron(M, [(1.36, .075, .17), (1.24, .1, .164), (1.07, .13, .142), (.94, .15, .204), (.8, .15, .242), (.7, .14, .262)], LINE, LEATH, GLOW); belt(M, 1.075, .156, .128)
# 앞치마의 활자 칸: 저마다 다른 무늬
rd = random.Random(9); mk = ((0, 1, 1, 1, 0, 1, 0, 1, 0), (1, 1, 1, 0, 1, 0, 1, 1, 1), (1, 0, 1, 1, 1, 1, 1, 0, 1), (0, 1, 0, 1, 1, 1, 0, 1, 0), (1, 1, 0, 0, 1, 0, 0, 1, 1), (1, 0, 0, 1, 1, 0, 1, 1, 1))
for i in range(6):
    p = G(.87 - (i // 3) * .075, (-.55, 0, .55)[i % 3]) + V(0, 0, .014); M.add(boxp(p, (.052, .052, .02), [LEATH, COAT, STEEL][i % 3], AW), sub=0, bevel=.005, sharp=45)
    for j, on in enumerate(mk[i]):
        if on: M.add(boxp(p + V((j % 3 - 1) * .0115, (1 - j // 3) * .0115, .011), (.0105, .0105, .005), LINE if i % 3 != 2 else COAT2, AW), sub=0)
for k in (1, -1): M.add(tube(cr([G(1.35, .85 * k), V(.085 * k, 1.45, .13), V(.09 * k, 1.515, .02), V(.07 * k, 1.42, -.145), V(0, 1.22, -.15)], 5), .013, 6, LEATH, torso, flat=.4), sub=1); stud(M, G(1.345, .8 * k) + V(0, 0, .012), (0, 0, 1), torso, GOLD, .011)
bow(M, (0, 1.08, -.135), 'hips', LINE, .075, None, (0, 0, -1), 2.2)
for x, y, r in ((.05, 1.16, .012), (.07, 1.13, .008), (-.045, 1.0, .01)): stud(M, G(y, x / .12) + V(0, 0, .007), (0, 0, 1), AW, COAT2, r, .002)
# 허리의 잉크 롤러와 활자 막대
c = V(.2, .96, .06); M.add(lathe([(0, -.045), (.024, -.045), (.024, .045), (0, .045)], 14, axis='z', mat=COAT2, w='bell'), sub=0, sharp=40) if False else None
z = lathe([(0, -.042), (.023, -.042), (.023, .042), (0, .042)], 14, axis='z', mat=RED, w='bell'); z.v = z.v + c - V(0, .07, 0); M.add(z, sub=0, sharp=40); M.add(tube([c + V(0, -.07, .05), c + V(.012, -.04, .052), c + V(.012, .0, .0), c + V(0, .07, 0)], .0055, 6, STEEL, 'bell'), sub=0); M.add(tube([c + V(0, .02, 0), c + V(0, .085, 0)], .011, 7, LEATH, 'bell'), sub=0)
pouch(M, (-.195, .97, .04), LEATH, COAT, GOLD, (.075, .09, .055), 'hips', -1.2); [M.add(boxp(V(-.205, 1.03, .015 + i * .022), (.012, .06, .012), STEEL, 'hips'), sub=0) for i in range(3)]
S = hair(M, 'part', .04, .0, 140, .0, 3, 14, .02)
# 굽이치는 곱슬 단발
for i in range(17):
    a = 1.1 + i * (2 * pi - 2.2) / 16; j = i % 3; P = [V(math.sin(a) * (.1 + .0 * t), HB + .2 - t * .06, math.cos(a) * .128) for t in range(1)] + [V(math.sin(a + math.sin(t * 1.5 + i) * .1) * (.112 + .026 * math.sin(t * 1.35 + i * .8) + t * .004), HB + .17 - t * .042, math.cos(a + math.sin(t * 1.5 + i) * .1) * (.134 + .02 * math.sin(t * 1.35 + i * .8))) for t in range(1, 6 - (i % 2))]; S(P, .038, [HAIR, HAIR2, HAIR3][j], 'h1' if 1.7 < a < 4.6 else 'head')
for k in (1, -1): S([(.05 * k, HB + .255, .08), (.104 * k, HB + .19, .092), (.092 * k, HB + .12, .108), (.114 * k, HB + .06, .09), (.1 * k, HB + .01, .096)], .024, HAIR3 if k > 0 else HAIR)
# 접은 종이 모자와 깃펜
c = V(-.012, HB + .262, -.012); q = rot('z', .2) @ rot('x', -.12); T = lambda *p: c + q @ V(*p); L, W, Hh = .15, .092, .1
v = np.array([T(-L * .85, 0, 0), T(L * .85, 0, 0), T(0, 0, W), T(0, 0, -W), T(-L * .6, Hh * .5, 0), T(L * .6, Hh * .5, 0), T(0, Hh, 0), T(-L * .45, 0, W * .75), T(L * .45, 0, W * .75), T(-L * .45, 0, -W * .75), T(L * .45, 0, -W * .75)]); f = [(0, 7, 4), (7, 2, 6, 4), (2, 8, 5, 6), (8, 1, 5), (0, 4, 9), (9, 4, 6, 3), (3, 6, 5, 10), (10, 5, 1)]; M.add(Part(v, outward(v - T(0, .03, 0), f), LACE, 'head'), sub=0, solid=.004, inner=LINE, sharp=5)
for z_ in (1, -1): v2 = [T(x, y, z_ * (W * (1 - abs(x) / L) + .012 - y * .5)) for x, y in ((-L * .9, -.004), (-L * .45, -.006), (0, -.008), (L * .45, -.006), (L * .9, -.004), (L * .82, .032), (L * .42, .034), (0, .034), (-L * .42, .034), (-L * .82, .032))]; o = Part(np.array(v2), [(i, i + 1, 8 - i, 9 - i) for i in range(4)] if z_ > 0 else [(9 - i, 8 - i, i + 1, i) for i in range(4)], COAT, 'head'); M.add(o, sub=0, solid=.004, inner=LINE); [M.add(tube([T(x, .008 + .009 * i, z_ * (W * (1 - abs(x) / L) + .016 - .004 * i)) for x in np.linspace(-.1, .1, 7)], .0016, 4, LINE, 'head'), sub=0) for i in range(3)]
M.add(tube(cr([T(.08, .0, .05), T(.13, .06, .02), T(.16, .15, -.05)], 5), .019, 5, RED, 'head', up=V(0, .4, 1), flat=.18, taper=[.12, .2, .7, 1, 1.05, 1, .95, .85, .7, .45, .08]), sub=0)
ears(M, STEEL, .01);
# 3.2에서 다듬은 장식
IC = [(1.505, .1, .086, -.014, 30), (1.46, .184, .138, -.016, 38), (1.4, .212, .172, -.02, 46), (1.355, .218, .182, -.023, 52)]; cape(M, IC, COAT, LACE, COAT2)
wave(M, 1.385, .216, .177, -.021, 54, 306, LACE, yw, .01, 14, .005)
for i, d in enumerate((72, 98, 124, 150, 210, 236, 262, 288)): q = math.radians(d); p = at(1.43, .204, .16, -.018, d, out=.012); M.add(boxp(p, (.026, .03, .01), [LACE, LINE][i % 2], yw, rot('y', q)), sub=0, bevel=.004, sharp=40); M.add(boxp(p + V(math.sin(q), 0, math.cos(q)) * .006, (.014 if i % 2 else .005, .005 if i % 3 else .018, .004), COAT2, yw, rot('y', q)), sub=0)
for y, m, t in ((1.3, COAT, .007), (1.34, LINE, .004), (1.26, LINE, .004)): sleeve(M, y, m, .1, t)
for s, k in (('L', 1), ('R', -1)):
    x = LX * k; [M.add(tube(hoop(x, y, 0, .083 - (.8 - y) * .03, .09 - (.8 - y) * .03), .006, 5, COAT, 'leg' + s, up=Y, flat=.6), sub=0) for y in (.72, .68, .64, .6)]; bow(M, (AX * k * 1.0 + .09 * k, 1.235, .01), 'arm' + s, LINE, .036, GOLD, (k, 0, .3), 1.1)
bow(M, (0, 1.05, -.19), 'hips', COAT, .09, GOLD, (0, .05, -1), 1.6)
save(M, 'ines', C)
