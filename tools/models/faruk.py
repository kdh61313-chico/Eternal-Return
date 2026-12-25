# 파루크(불꽃 기술자): 모래색 조끼와 불꽃통 띠, 등에 멘 로켓 묶음, 붉은 허리띠, 먹빛 곱슬머리와 물안경. 실행: python faruk.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (-.17, 1.03, .05)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.64, -.18))]))
C = colors(skin=(0xc88a5c, .3), hair=(0x2c2022, .7), hair2=(0x1c1416, .5), hair3=(0xe0682c, .9), coat=(0xc8985c, .1), coat2=(0x4a3a4c, .2), line=(0x8a2c24, .2), leath=(0x6a4028, .5), shirt=(0x3c3444, .1), pant=(0x54465a, .1), boot=(0x3a2822, .6), brass=(0xe0a848, 1), glove=(0x4a3026, .5), steel=(0x98a0a8, 1), belt=(0x40281c, .5), sole=(0x17110f, 0), red=(0xe04a2c, .4), glow=(0xffd070, 0), gold=(0xf0be58, 1), lace=(0x3c9c94, .2))
common(M, SHIRT, LEATH, PANT, .46, False, GLOVE)
JK = [(1.475, .15, .11, -.012, 30), (1.44, .178, .128, -.01, 26), (1.35, .184, .154, -.004, 24), (1.25, .172, .146, -.004, 24), (1.15, .16, .13, -.004, 24), (1.06, .172, .138, -.004, 26)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, RED, .006, out=.007); arms(M, SHIRT, LINE, 1.2, .0, GOLD); cuffs(M, LEATH, GOLD, BRASS, 1.1, .955); boots(M, LEATH, RED, GOLD, .47, 3)
# 넓은 바지자락
for k in (1, -1): frill(M, [(1.02, .162, .13, -.004, (6, 178)), (.86, .206, .178, -.006, (8, 178)), (.7, .222, .194, -.008, (12, 176)), (.6, .2, .176, -.008, (14, 174))], tw(k), PANT, k, 7, .014, .008, BELT)
# 붉은 허리띠와 늘어진 끝
for y in (1.02, 1.05, 1.08): cord(M, [(math.sin(a) * .176, y + .008 * math.sin(a * 2 + y * 30), math.cos(a) * .144 - .004) for a in np.linspace(0, 2 * pi, 21)], torso, RED, .019, 2)
for i in (0, 1): M.add(tube(cr([(-.13, 1.04, .12), (-.17, .92, .16), (-.18 - i * .03, .74, .18), (-.16 - i * .04, .6, .19)], 5), .03, 6, RED if i else LACE, 'bell' if i else tw(-1), flat=.18), sub=1); tassel(M, (-.16 - i * .04, .59, .19), 'bell' if i else tw(-1), GOLD, RED, .05, .012)
# 가슴의 불꽃통 띠
B = cr([(.15, 1.47, .06), (.12, 1.39, .15), (0, 1.27, .168), (-.11, 1.16, .125), (-.165, 1.08, .04)], 10); M.add(tube(B[::4], .02, 6, LEATH, torso, flat=.25), sub=1)
def tubep(c, w, h, r, m, q=np.eye(3), tip=GLOW):
    for p, mt in (([(0, -h), (r, -h), (r, h), (0, h)], m), ([(r, -h * .9), (r * 1.1, -h * .9), (r * 1.1, -h * .6), (r, -h * .6)], GOLD), ([(r, h * .6), (r * 1.1, h * .6), (r * 1.1, h * .9), (r, h * .9)], GOLD)): z = lathe(p, 12, mat=mt, w=w); z.v = z.v @ q.T + V(*c); M.add(z, sub=0, sharp=45)
    M.add(tube([V(*c) + q @ V(0, h, 0), V(*c) + q @ V(.004, h + .018, 0), V(*c) + q @ V(-.002, h + .03, .004)], .003, 4, LACE, w), sub=0); stud(M, V(*c) + q @ V(-.002, h + .03, .004), q @ V(0, 1, 0), w, tip, .006, .008)
for i in range(6): p = B[4 + i * 6]; tubep(p + V(0, 0, .024), torso, .032, .013, [RED, LACE, COAT2][i % 3], rot('z', .5))
# 등에 멘 로켓 다섯 발
for i, (x, y, m) in enumerate(((-.09, .02, RED), (-.045, .06, LACE), (0, .09, RED), (.045, .06, COAT2), (.09, .02, RED))):
    q = rot('z', -x * 1.6) @ rot('x', .1); c = V(x, 1.32 + y, -.2); z = lathe([(0, -.15), (.022, -.15), (.022, .1), (.034, .1), (0, .165)], 14, mat=[GOLD, m, m, GOLD, m][0] if False else m, w='chest'); z.v = z.v @ q.T + c; M.add(z, sub=0, sharp=40)
    for yy in (-.1, .06): M.add(tube([c + q @ V(math.sin(a) * .024, yy, math.cos(a) * .024) for a in np.linspace(0, 2 * pi, 13)], .005, 5, GOLD, 'chest', up=Y), sub=0)
    M.add(tube([c + q @ V(0, -.15, 0), c + q @ V(0, -.34, 0)], .005, 5, LEATH, 'chest'), sub=0)
wrap(M, 1.26, .17, .2, .012, LEATH, torso, z=-.03, flat=.5)
# 어깨의 가죽 덧댐, 목도리
for k in (1, -1):
    v, f = skin([ring((AX * k * .98, y, -.012), a, a * 1.1, 14, 2.1) for y, a in [(1.5, .02), (1.485, .06), (1.44, .083), (1.38, .088)]]); M.add(Part(v, outward(v, f), LEATH, yw), solid=.008, inner=LINE); M.add(tube(hoop(AX * k * .98, 1.384, -.012, .09, .099), .006, 5, GOLD, yw, up=Y), sub=0)
scarf(M, RED, .034, 1.52); scarf(M, LACE, .018, 1.555)
c = V(.17, .95, .1); tubep(c, 'hips', .05, .022, COAT2, rot('z', -.2)); tubep(c + V(.03, -.006, -.05), 'hips', .044, .02, RED, rot('z', -.25))
# 곱슬머리: 작은 고리 가닥을 겹친다
S = hair(M, 'spike', .05, .012, 71, .06, 3, 18)
rd = random.Random(9)
for i in range(18 if LOD else 34):
    az = rd.uniform(0, 2 * pi); el = rd.uniform(.25, 1.35); d = V(math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el)); c = V(0, HB + .17, -.008) + d * V(.104, .122, .128)
    if d[2] > .45 and c[1] < HB + .22: continue
    u = V(math.cos(az), .3, -math.sin(az)); S([c - d * .02, c + u * .026 + d * .012, c + d * .034 + V(0, .012, 0), c - u * .024 + d * .02, c - u * .01 + d * .004], .018, [HAIR, HAIR, HAIR2, HAIR3][i % 4])
GY = HB + .222; M.add(tube([(math.sin(a) * .114, GY, math.cos(a) * .134 - .004) for a in np.linspace(0, 2 * pi, 25)], .011, 6, LEATH, 'head', up=Y, flat=.5), sub=1)
for k in (1, -1):
    q = rot('x', -.34) @ rot('y', .3 * k); c = V(.044 * k, GY + .004, .126)
    for p, m in (([(.028, 0), (.038, .003), (.036, .024), (.028, .027), (.026, .016)], BRASS), ([(0, .012), (.028, .012), (.016, .021), (0, .023)], GLOW)): z = lathe(p, 18, axis='z', mat=m, w='head'); z.v = z.v @ q.T + c; M.add(z, sub=0, sharp=40)
stud(M, (.1, HB + .05, .002), (1, 0, .1), 'head', GOLD, .009)
save(M, 'faruk', C)
