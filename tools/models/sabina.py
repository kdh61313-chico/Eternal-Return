# 사비나(팽이 장인): 귤빛 높은 옆묶음 머리에 줄을 감은 띠, 짧은 짙은 남색 저고리풍 재킷, 층층이 색 고리가 도는 둥근 치마, 허리의 팽이 세 개와 감은 줄 타래, 한쪽 어깨의 놋쇠 보호대. 실행: python sabina.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.2, .98, .03)), ('h1', 'head', (-.1, HB + .25, -.08)), ('h2', 'h1', (-.24, HB - .02, -.17))]))
C = colors(skin=(0xf6d8c0, .4), hair=(0xc8642c, 1), hair2=(0x7c3018, .9), hair3=(0xf0a050, 1), coat=(0x24304c, .4), coat2=(0xf0b040, .5), line=(0xf4e4c0, .7), leath=(0x6c4028, .7), shirt=(0xf4ece0, 0), pant=(0x2c2434, .3), boot=(0x5c3424, .9), brass=(0xd8a850, 1), glove=(0x4c2c24, .6), steel=(0xb8c0cc, 1), belt=(0x4c2c20, .7), sole=(0x18100c, 0), red=(0xc83c3c, .4), glow=(0xffdc80, .7), gold=(0xe8b450, 1), lace=(0x3c9c98, .3))
common(M, SHIRT, GLOVE, PANT, .54, True, GLOVE)
JK = [(1.515, .063, .06, -.014), (1.475, .112, .094, -.012), (1.42, .158, .13, -.006), (1.34, .168, .15, -.002), (1.25, .154, .138, -.002), (1.17, .142, .124, -.003), (1.1, .15, .13, -.003)]
v, f = skin([ring((0, y, z), a, b, 30, 2.2) for y, a, b, z in JK], True); M.add(Part(v, outward(v, f), COAT, torso), sub=1)
X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1])); P = lambda y, d, o=.012: at(y, X(y, 1), X(y, 2), X(y, 3), d, out=o)
# 비스듬히 여민 앞섶과 굵은 깃
for k, m in ((1, COAT2), (-1, LINE)):
    q = [P(1.48 - .3 * u, (34 - 52 * u) * k, .016 + (.004 if k > 0 else 0)) for u in np.linspace(0, 1, 15)]; M.add(tube(cr(q, 2), .02, 8, m, torso, up=V(0, .6, .8), flat=.3), sub=1)
for i in range(3): y = 1.3 - i * .06; d = -20 - i * 3; stud(M, P(y, d, .02), P(y, d, .1) - P(y, d, .02), torso, [RED, LACE, GOLD][i], .013, .012)
M.add(tube([P(1.1, d, .012) for d in np.linspace(0, 360, 41)], .008, 6, COAT2, torso, up=Y), sub=0)
collar(M, COAT, COAT2, .055, 22); arms(M, COAT, COAT2, 1.06, .02, LACE); puff(M, COAT, COAT2)
for y, m, q in ((1.14, RED, .006), (1.115, COAT2, .008), (1.09, LACE, .006)): sleeve(M, y, m, .08, .006, q, 7)
# 왼 어깨의 놋쇠 보호대: 팽이를 엎어 놓은 모양
for i, (r, h) in enumerate(((.105, .0), (.085, .028), (.058, .05), (.026, .068))): M.add(lathe([(0, h + .02), (r * .6, h + .018), (r, h), (r * .96, h - .012), (0, h - .012)], 20, V(.205, 1.425, -.005), mat=[BRASS, RED, GOLD, LACE][i], w='armL'), sub=0)
# 둥근 치마: 도는 팽이의 색 고리
skirt(M, [(1.09, .152, .13), (1.0, .215, .19), (.9, .28, .256), (.8, .312, .29), (.74, .306, .284)], COAT, GOLD, [(1.0, RED, .009), (.955, COAT2, .012), (.9, LACE, .01), (.845, LINE, .012), (.79, RED, .01)], 10, .012, RED)
skirt(M, [(.8, .26, .24), (.7, .285, .262), (.655, .29, .266)], LINE, COAT2, [], 18, .016, LINE)
belt(M, 1.075, .168, .144); buckle(M, (0, 1.075, .16), torso, GOLD, (.052, .046, .013)); stud(M, (0, 1.075, .17), (0, 0, 1), torso, RED, .015, .009)
# 허리의 팽이 셋과 줄 타래
def top(c, k, w, ms):
    c = V(*c); M.add(lathe([(0, -.066 * k), (.008 * k, -.056 * k), (.05 * k, -.004 * k), (.052 * k, .014 * k), (.03 * k, .026 * k), (0, .028 * k)], 18, c, mat=ms[0], w=w), sub=1); M.add(lathe([(0, .024 * k), (.011 * k, .024 * k), (.009 * k, .062 * k), (.014 * k, .07 * k), (0, .076 * k)], 10, c, mat=ms[2], w=w), sub=0)
    for y, r in ((.006, .053), (-.014, .043)): M.add(tube(hoop(c[0], c[1] + y * k, c[2], r * k, r * k), .0055 * k, 5, ms[1], w, up=Y), sub=0)
top((.235, .955, .07), 1.15, 'bell', (RED, GOLD, LINE)); top((.262, .985, -.05), .95, 'bell', (LACE, LINE, GOLD)); top((.13, .93, .225), .85, 'hips', (COAT2, RED, COAT))
for a, b in (((.15, 1.07, .09), (.235, 1.04, .07)), ((.165, 1.07, -.03), (.262, 1.055, -.05)), ((.1, 1.07, .14), (.13, .995, .225))): M.add(tube(cr([V(*a), (V(*a) + V(*b)) / 2 + V(.012, .012, .008), V(*b)], 4), .005, 5, LEATH, 'hips'), sub=0)
for i in range(6): M.add(tube(hoop(-.222, .985 - i * .012, .05, .046 - .003 * abs(i - 2.5), .046 - .003 * abs(i - 2.5)), .0075, 6, LINE if i % 3 else RED, 'hips', up=Y), sub=0)
M.add(tube(cr([V(-.2, .92, .085), V(-.215, .84, .15), V(-.245, .78, .16), V(-.235, .72, .165)], 5), .006, 5, LINE, 'hips'), sub=0); tassel(M, V(-.235, .72, .165), 'hips', RED, GOLD, .05, .01)
pouch(M, V(-.13, .97, -.2), LEATH, LEATH, GOLD, (.1, .09, .05), 'hips', 2.6)
bow(M, (0, 1.07, -.165), 'hips', COAT2, .085, RED, (0, .1, -1), 2.2)
boots(M, BOOT, COAT2, LINE, .5, 6)
for s, k in (('L', 1), ('R', -1)): [M.add(tube(hoop(LX * k, y, .0, .074, .08), .006, 5, m, 'leg' + s, up=Y), sub=0) for y, m in ((.6, RED), (.585, GOLD))]
# 머리: 옆으로 높이 묶어 크게 말려 내려오는 꼬리와 줄을 감은 띠
S = hair(M, 'swept', .02, .02, 71, .03, 4, 16, .03)
for k in (1, -1): S([(.08 * k, HB + .25, .05), (.12 * k, HB + .16, .078), (.122 * k, HB + .06, .09), (.106 * k, HB - .02, .1), (.1 * k, HB - .075, .09)], .026, HAIR); S([(.1 * k, HB + .2, .06), (.128 * k, HB + .08, .082), (.114 * k, HB - .02, .092)], .011, HAIR3)
tw = lambda p: {'h1': ss(HB - .12, HB + .12, p[1]), 'h2': 1 - ss(HB - .12, HB + .12, p[1])}
R0 = V(-.1, HB + .24, -.075)
for i in range(13):
    a = i * 2.4; r = .016 + .034 * (i / 13) ** .5; d = V(math.cos(a) * r, 0, math.sin(a) * r)
    strand(M, cr([R0 + d * .5, R0 + V(-.09, .06, -.03) + d * 1.4, V(-.215, HB + .14, -.13) + d * 2.1, V(-.235, HB - .06, -.17) + d * 2, V(-.19 - .02 * math.cos(a), HB - .23, -.15) + d * 1.2, V(-.235, HB - .32 - .02 * (i % 3), -.1) + d * .5], 3), .036, [HAIR, HAIR, HAIR3, HAIR2][i % 4], tw)
for i in range(4): c = R0 + V(-.012 - i * .013, .012 + i * .008, -.004 * i); M.add(tube([c + V(math.sin(a) * .018, math.cos(a) * .046, math.sin(a) * .046 * .0 + math.sin(a) * .042) for a in np.linspace(0, 2 * pi, 21)], .008, 6, [RED, LINE][i % 2], 'head', up=V(1, 0, 0)), sub=0)
top((-.075, HB + .315, -.02), .95, 'head', (LACE, GOLD, RED))
M.add(tube([V(math.sin(a) * .122, HB + .165 + .03 * math.cos(a), .012 + math.cos(a) * .128) for a in np.linspace(-1.35, 1.35, 23)], .0095, 6, RED, 'head', up=Y), sub=0)
for a in np.linspace(-1.1, 1.1, 9): stud(M, V(math.sin(a) * .131, HB + .165 + .03 * math.cos(a), .012 + math.cos(a) * .137), (math.sin(a), .1, math.cos(a)), 'head', GOLD, .006, .006)
ears(M, COAT2, .014)
save(M, 'sabina', C)
