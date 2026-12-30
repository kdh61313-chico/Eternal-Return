# 마이테(도예가): 구릿빛 붉은 곱슬머리를 높이 묶어 나무 흙칼을 비녀처럼 꽂고, 크림색 셔츠와 흙물 든 가죽 앞치마를 둘렀다. 왼쪽 어깨에는 깨진 자리를 금으로 이은 백자 어깨받이, 허리에는 작은 청자 항아리와 도구 주머니. 실행: python maite.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (-.19, 1.0, .08)), ('h1', 'head', (0, 1.88, -.12)), ('h2', 'h1', (0, 1.62, -.24))]))
C = colors(skin=(0xf0c8a8, .4), hair=(0xb0563a, 1), hair2=(0x703024, .9), hair3=(0xe89868, 1), coat=(0x6a3c2c, .5), coat2=(0x2c4a48, .4), line=(0xe8c078, .7), leath=(0x54342a, .7), shirt=(0xf4ead8, .1), pant=(0x34282a, .3), boot=(0x3a2824, .9), brass=(0xdcb058, 1), glove=(0x5a382c, .7), steel=(0xf2f0ea, 1), belt=(0x3c2620, .6), sole=(0x181214, 0), red=(0xd8784c, .4), glow=(0x9cd8bc, .6), gold=(0xf4cc68, 1), lace=(0xfaf2e2, .1))
common(M, SHIRT, GLOVE, PANT, .5, True, SKIN)
JK = [(1.5, .07, .066, -.012), (1.46, .118, .098, -.01), (1.41, .154, .126, -.006), (1.34, .164, .148, -.002), (1.25, .148, .134, -.002), (1.17, .134, .117, -.003), (1.07, .15, .125, -.003)]
v, f = skin([ring((0, y, z), a, b, 28, 2.2) for y, a, b, z in JK], True); M.add(Part(v, outward(v, f), SHIRT, torso), sub=1)
X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1])); P = lambda y, d, o=.012: at(y, X(y, 1), X(y, 2), X(y, 3), d, out=o)
nrm = lambda p: (lambda q: q / max(1e-6, np.linalg.norm(q)))(np.array([p[0], 0, p[2]]))
# 셔츠: 여민 앞섶 주름, 목의 청자색 수건
for k in (1, -1):
    for i in range(3): M.add(tube(cr([P(1.46 - i * .03, (20 + i * 8) * k, .006), P(1.36, (17 + i * 9) * k, .008), P(1.26, (12 + i * 9) * k, .006)], 4), .0036, 4, LACE, torso), sub=0)
scarf(M, COAT2, .024, 1.5); stud(M, (.03, 1.474, .092), (.2, 0, 1), 'chest', GOLD, .017, .012)
for i, (dx, l) in enumerate(((.012, .1), (.05, .078))): leafp(M, V(.03, 1.468, .1), V(.03 + dx, 1.468 - l, .135), 'chest', [COAT2, GLOW][i], .024, V(0, 0, 1))
# 가죽 조끼 허리: 네 줄 끈
CR = [(1.3, .158, .144, -.002), (1.24, .15, .138, -.002), (1.17, .138, .122, -.003), (1.1, .149, .127, -.003)]
v, f = skin([ring((0, y, z), a + .008, b + .008, 28, 2.2) for y, a, b, z in CR], False); M.add(Part(v, outward(v, f), COAT, torso), solid=.008, inner=LEATH, sub=1)
for y, i in ((1.3, 0), (1.1, 3)): M.add(tube(hoop(0, y, CR[i][3], CR[i][1] + .019, CR[i][2] + .019, 28), .006, 6, GOLD, torso, up=Y), sub=0)
for i in range(4):
    y = 1.275 - i * .046; a = [at(y, X(y, 1), X(y, 2), X(y, 3), d, out=.026) for d in (-11, 11)]; b = [at(y - .034, X(y, 1), X(y, 2), X(y, 3), d, out=.026) for d in (-11, 11)]
    for p, q in ((a[0], b[1]), (a[1], b[0])): M.add(tube([p, q], .0042, 5, LINE, torso), sub=0)
    for p in a: stud(M, p, (0, 0, 1), torso, GOLD, .0085, .006)
# 소매: 팔꿈치 위로 걷어 올린 볼록 소매, 팔목의 청자 고리와 흙 자국
puff(M, SHIRT, GOLD, 1.235, .086)
for s, k in (('L', 1), ('R', -1)):
    for y, r, m in ((.99, .047, GLOW), (.972, .047, GOLD)): M.add(tube(hoop(AX * k, y, -.012, r, r * 1.06), .006, 6, m, 'fore' + s, up=Y), sub=0)
    for i, a in enumerate((.4, 1.5, 2.6, 4.2)): stud(M, (AX * k + math.sin(a) * .045, 1.05 + (i % 3) * .024, -.012 + math.cos(a) * .046), (math.sin(a), 0, math.cos(a)), 'fore' + s, RED, .012 - .002 * (i % 2), .004)
# 왼쪽 어깨: 금으로 이은 백자 어깨받이 세 겹
for i, (y, r, dx) in enumerate(((1.5, .098, 0), (1.45, .104, .012), (1.4, .1, .02))):
    c = V(.205 + dx, y, -.012); w = (lambda p: {'shL': .55, 'armL': .45}) if i else 'shL'; q = lathe([(0, .046 - i * .012), (r * .5, .04 - i * .01), (r * .86, .014), (r, -.022), (r * .93, -.024), (0, .02 - i * .01)], 22, axis='y', mat=STEEL, w=w); R_ = rot('z', -.42 - i * .13); q.v = q.v @ R_.T + c; M.add(q, sub=1)
    M.add(tube([c + R_ @ V(math.sin(a) * r, -.022, math.cos(a) * r) for a in np.linspace(0, 2 * pi, 29)], .0055, 6, GOLD, w), sub=0)
    H = lambda u, r=r, i=i: float(np.interp(u, [0, .5, .86, 1], [.05 - i * .012, .044 - i * .01, .019, -.017])); 
    for a0, seq in ((.5, (.1, .34, .6, .98)), (1.7, (.2, .5, .74, .98)), (2.9, (.15, .5, .98)), (-.5, (.3, .62, .98))):
        M.add(tube([c + R_ @ V(math.sin(a0 + (.17 if j % 2 else -.1)) * r * u, H(u) + .002, math.cos(a0 + (.17 if j % 2 else -.1)) * r * u) for j, u in enumerate(seq)], .0042, 5, GOLD, w), sub=0)
M.add(tube(cr([V(.16, 1.45, .1), P(1.38, 22, .02), P(1.33, -10, .02), P(1.33, -48, .018), P(1.36, -90, .016), P(1.42, -140, .018), V(.13, 1.47, -.11)], 5), .011, 6, LEATH, torso, flat=.4), sub=0)
# 치마와 앞치마: 청록 치마 두 겹, 흙물 든 가죽 앞치마에 물레 무늬
skirt(M, [(1.07, .152, .124), (.97, .19, .165), (.85, .226, .205), (.74, .25, .232)], COAT2, GOLD, [(.765, GLOW, .0045), (.79, GOLD, .003)], 12, .014)
skirt(M, [(1.06, .15, .122), (.9, .204, .182), (.72, .238, .22), (.68, .243, .226)], SHIRT, LACE, [(.695, LINE, .004)], 15, .012)
G = apron(M, [(1.075, .1, .142), (.94, .122, .196), (.8, .134, .238), (.66, .128, .262)], LEATH, GOLD, COAT)
for r, m in ((.05, GOLD), (.034, RED), (.018, GOLD)): M.add(tube([G(.8 + math.cos(a) * r, math.sin(a) * r / .134) + V(0, 0, .013) for a in np.linspace(0, 2 * pi, 25)], .004, 5, m, AW), sub=0)
for i in range(7): a = i * .9; M.add(tube([G(.71 + .02 * math.sin(a * 2), -.75 + i * .24) + V(0, 0, .012), G(.685 - .012 * (i % 3), -.75 + i * .24) + V(0, 0, .012)], .007 - .001 * (i % 3), 5, RED, AW, taper=[1, .6]), sub=0)
belt(M, 1.08, .158, .132); buckle(M, (0, 1.08, .152), torso, GOLD, (.046, .042, .013))
# 허리: 도구 주머니와 매달린 청자 항아리
pouch(M, (.185, 1.0, .045), LEATH, COAT, GOLD, yaw=1.2)
for i, (m, l) in enumerate(((LINE, .1), (STEEL, .085), (GOLD, .11), (LINE, .08))): p = V(.2, 1.02, .078 - i * .024); M.add(tube([p, p + V(.012, l, .004 * (i - 1.5))], .0065, 6, m, 'hips', taper=[1, .8, 1.3] if i % 2 else [1, 1.4]), sub=0)
c = V(-.19, 1.03, .08); chain(M, [c, c - Y * .1], 'bell', GOLD, .008, .0028); j_ = c - Y * .165
M.add(lathe([(0, -.05), (.022, -.05), (.046, -.012), (.044, .014), (.02, .036), (.018, .046), (.026, .054), (.0, .052)], 18, j_, mat=GLOW, w='bell'), sub=1); M.add(tube([j_ + V(math.sin(a) * .046, -.004 + .008 * math.sin(a * 5), math.cos(a) * .046) for a in np.linspace(0, 2 * pi, 31)], .0032, 5, GOLD, 'bell', up=Y), sub=0)
boots(M, BOOT, COAT, GOLD, .5, 4); knees(M, STEEL, GOLD, .55, .044)
# 머리: 옆으로 넘긴 앞머리, 높이 묶은 풍성한 곱슬 다발, 나무 흙칼과 청자 구슬
S = hair(M, 'swept', .07, .004, 97, .0, 3, 15, .024)
for k in (1, -1): S([(.08 * k, HB + .24, .055), (.12 * k, HB + .15, .082), (.108 * k, HB + .06, .1), (.124 * k, HB - .02, .09), (.108 * k, HB - .09, .1)], .022, HAIR); S([(.094 * k, HB + .16, .085), (.114 * k, HB + .06, .104), (.1 * k, HB - .02, .108)], .012, HAIR3)
root = V(0, HB + .262, -.1); hw = lambda p: {'head': 1} if p[1] > HB + .25 else {'h1': max(0, 1 - max(0, HB + .25 - p[1]) / .3), 'h2': min(1, max(0, HB + .25 - p[1]) / .3)}
M.add(tube([root + V(math.sin(a) * .045, .012, math.cos(a) * .045 - .01) for a in np.linspace(0, 2 * pi, 21)], .015, 8, COAT2, 'head', up=Y), sub=0); M.add(tube([root + V(math.sin(a) * .05, .012, math.cos(a) * .05 - .01) for a in np.linspace(0, 2 * pi, 21)], .005, 5, GOLD, 'head', up=Y), sub=0)
for i in range(13 if not LOD else 8):
    a = i * 2.4; o = V(math.cos(a), 0, math.sin(a)); l = .4 + .2 * ((i * 7) % 5) / 4; q = [root, root + V(o[0] * .05, .07, o[2] * .035 - .05)]
    for j in range(1, 6): u = j / 5; t = a + j * 1.5; q.append(root + V(o[0] * .1 * (1 - u * .35) + math.sin(t) * .03, .05 - l * u, -.11 - .07 * u + o[2] * .06 + math.cos(t) * .026))
    strand(M, cr([V(*p) for p in q], 3), .036 if i % 3 else .042, [HAIR, HAIR3, HAIR, HAIR2][i % 4], hw)
bow(M, root + V(0, .008, -.055), 'head', COAT2, .05, GOLD, n=(0, .2, -1), tail=1.5)
for k, m in ((1, LINE), (-1, GOLD)): a, b = root + V(-.12 * k, .055, .01), root + V(.12 * k, -.005, -.02); M.add(tube([a, b], .0075, 6, m, 'head', taper=[1.2, 1, .5]), sub=0); stud(M, a, a - b, 'head', [GLOW, STEEL][k < 0], .017, .016)
for k in (1, -1):
    p = V(.093 * k, HB + .07, -.002); chain(M, [p, p - Y * .035], 'head', GOLD, .006, .002); M.add(lathe([(0, -.018), (.011, -.012), (.012, .002), (.005, .012), (0, .013)], 12, p - Y * .05, mat=GLOW, w='head'), sub=1)
ears(M, GOLD, .009)
save(M, 'maite', C)
