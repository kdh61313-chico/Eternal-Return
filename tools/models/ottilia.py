# 오틸리아(달밤의 사냥꾼): 끝이 남색으로 물든 은회색 짧은 머리와 밤새 깃털, 짧은 앞섶의 남색 사냥 외투, 한쪽 어깨에만 두른 털가죽, 허리의 덫과 칼, 무릎 위까지 오는 장화. 실행: python ottilia.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.19, 1.0, .06)), ('h1', 'head', (0, 1.72, -.13)), ('h2', 'h1', (0, 1.54, -.17))]))
C = colors(skin=(0xf4d4c0, .4), hair=(0xb4b4c8, 1), hair2=(0x646c9c, .9), hair3=(0xe4e4f0, 1), coat=(0x363c5c, .4), coat2=(0x1c1e34, .5), line=(0xb8c4e8, .7), leath=(0x7c4c34, .7), shirt=(0xe8e4ec, .1), pant=(0x24243c, .3), boot=(0x4c2f28, .9), brass=(0xb8bccc, 1), glove=(0x4c2f28, .7), steel=(0xc4cce0, 1), belt=(0x5c3828, .7), sole=(0x120e12, 0), red=(0xb83c4c, .4), glow=(0xffc070, .5), gold=(0xd0b078, 1), lace=(0xd8d4e0, .1))
common(M, SHIRT, GLOVE, PANT, .58, True, GLOVE)
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.45, .15, .112), (1.35, .168, .144), (1.24, .15, .132), (1.13, .134, .112), (1.05, .14, .114)]], True); M.add(Part(v, outward(v, f), SHIRT, torso), sub=1)
# 가슴의 엇갈린 가죽끈
for i in range(4):
    y = 1.36 - i * .05
    for k in (1, -1): M.add(tube([at(y, .162 - i * .006, .142 - i * .006, -.004, 13 * k, out=.006), at(y - .045, .158 - i * .006, .138 - i * .006, -.004, -13 * k, out=.01)], .0048, 5, LEATH, torso), sub=0); stud(M, at(y, .162 - i * .006, .142 - i * .006, -.004, 14 * k, out=.008), (.2 * k, 0, 1), torso, STEEL, .008)
JK = [(1.49, .11, .092, -.012, 42), (1.44, .172, .128, -.01, 34), (1.35, .18, .154, -.004, 26), (1.25, .16, .14, -.004, 20), (1.15, .144, .12, -.004, 17), (1.06, .152, .126, -.004, 20)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .005, out=.008); collar(M, COAT, LINE, .085, 46); arms(M, COAT, LINE, 1.12, .02, STEEL)
for s, k in (('L', 1), ('R', -1)):
    for i, y in enumerate((1.05, 1.0, .95)): M.add(tube(hoop(AX * k, y, -.015, .053 - i * .001, .058 - i * .001), .0075, 6, BELT, 'fore' + s, up=Y, flat=.7), sub=0); stud(M, (AX * k, y, .046), (0, 0, 1), 'fore' + s, STEEL, .011, .005)
    fluff(M, [V(AX * k + math.sin(a) * .066, 1.1, -.014 + math.cos(a) * .072) for a in np.linspace(0, 2 * pi, 12)[:-1]], .02, 'fore' + s, [LACE, HAIR], 5, 2, True)
# 왼쪽 어깨에만 두른 털가죽과 이빨 목걸이
rows = []
for y, a, b, z, d0, d1 in ((1.505, .1, .088, -.014, -28, 200), (1.47, .19, .15, -.016, -24, 206), (1.41, .238, .196, -.02, -10, 204), (1.32, .256, .222, -.026, 8, 192), (1.22, .254, .23, -.034, 30, 176)): rows.append(np.array([at(y - .02 * math.sin(t * pi * 5) * (1.3 - y < .09), a, b, z, d0 + (d1 - d0) * t) for t in np.linspace(0, 1, 27)]))
v, f = skin(rows, False); M.add(Part(v, [q[::-1] for q in f], COAT2, yw), solid=.014, inner=COAT)
for j, m in ((0, [LACE, HAIR3, HAIR]), (2, [HAIR, LACE, HAIR]), (4, [LACE, HAIR, HAIR3])): fluff(M, [p + V(0, .004, 0) for p in rows[j][::2]], .034 if j else .03, yw, m, 11 + j, 3)
for p in (rows[1][3], rows[2][8], rows[3][13], rows[2][17]): n = V(p[0], .1, p[2]); [leafp(M, p + V(0, .02, 0) + n * .06, p + V(n[2] * q * .16, -.055, -n[0] * q * .16) + n * .1, yw, LINE, .013, n) for q in (-1, 0, 1)]
cord(M, cr([V(-.1, 1.495, .05), V(-.05, 1.44, .135), V(0, 1.41, .155), V(.05, 1.44, .135), V(.1, 1.495, .05)], 5), 'chest', LEATH, .005, 1)
for x, l in ((-.05, .035), (-.025, .045), (0, .06), (.025, .045), (.05, .035)): p = V(x, 1.412 + abs(x) * .55, .158 - abs(x) * .3); M.add(tube([p, p - V(0, l * .6, -.006), p - V(0, l, 0)], .0085, 6, SHIRT if x else GLOW, 'chest', taper=[1, .8, .1]), sub=0)
# 엇갈린 허리띠, 뒤로 갈라진 외투 자락
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.03, .152, .126), (1.034, .162, .136), (1.09, .152, .127), (1.094, .142, .117)]]); M.add(Part(v, outward(v, f), BELT, torso), sub=1); buckle(M, (0, 1.06, .136), torso, STEEL, (.05, .05, .014))
M.add(tube([at(1.0 - .035 * math.cos(math.radians(d - 60)), .178, .152, -.004, d, out=.014) for d in range(0, 361, 12)], .017, 6, LEATH, 'hips', up=Y, flat=.45), sub=1)
TR = [(1.05, .158, .132, -.004, (38, 178)), (.92, .206, .182, -.014, (46, 177)), (.76, .244, .224, -.032, (60, 175)), (.6, .264, .258, -.052, (84, 170)), (.46, .262, .274, -.07, (112, 162))]; tails(M, TR, COAT, edge=COAT2)
for k in (1, -1): piping(M, TR[:-1], tw(k), LINE, .0055, side=k, hem=False, out=.009); wave(M, .68, .256, .242, -.042, 82 * k, 168 * k, LINE, tw(k), .012, 5, .0045, .014)
skirt(M, [(1.05, .15, .122), (.93, .19, .162), (.81, .216, .19), (.74, .226, .2)], COAT2, LINE, [(.765, STEEL, .005)], 9, .014)
# 허리의 접은 덫, 사냥칼, 주머니, 작은 등불
c = V(-.225, .88, -.02)
for q in (-1, 1): M.add(tube([c + V(q * .012, math.sin(a) * .075, math.cos(a) * .075) for a in np.linspace(-.2, pi + .2, 15)], .008, 6, STEEL, 'hips', up=V(1, 0, 0)), sub=0); [M.add(tube([c + V(q * .012, math.sin(a) * .07, math.cos(a) * .07), c + V(q * .004, math.sin(a) * .044, math.cos(a) * .044)], .008, 4, BRASS, 'hips', taper=[1, .1]), sub=0) for a in np.linspace(.2, pi - .2, 6)]
chain(M, [c + V(0, .075, 0), c + V(.02, .12, .01)], 'hips', STEEL, .009, .0028); M.add(boxp(c - V(0, .012, 0), (.022, .014, .17), BELT, 'hips'), sub=0, bevel=.004, sharp=45)
q = rot('x', .5); c = V(.215, .93, -.07); M.add(boxp(c - V(0, .06, -.03), (.022, .19, .042), LEATH, 'hips', q), sub=0, bevel=.007, sharp=45); M.add(tube([c + V(0, .035, -.02), c + V(0, .115, -.063)], .013, 7, COAT2, 'hips'), sub=0); M.add(boxp(c + V(0, .032, -.017), (.034, .012, .055), STEEL, 'hips', q), sub=0, bevel=.003, sharp=45); stud(M, c + V(0, .12, -.066), (0, .8, -.5), 'hips', GLOW, .014)
pouch(M, (-.19, .95, .11), LEATH, BELT, STEEL, (.07, .075, .045), 'hips', -.9); pouch(M, (.16, .95, .135), LEATH, BELT, STEEL, (.06, .07, .04), 'hips', .8)
c = V(.225, .84, .06); M.add(lathe([(0, -.045), (.028, -.045), (.028, -.035), (.02, -.033), (.02, .02), (.03, .022), (.012, .045), (0, .047)], 10, c, mat=STEEL, w='bell'), sub=0, sharp=40); M.add(lathe([(0, -.03), (.024, -.03), (.026, 0), (.022, .018), (0, .018)], 12, c, mat=GLOW, w='bell'), sub=0); chain(M, [c + V(0, .05, 0), V(.2, .99, .07)], 'bell', STEEL, .008, .0026)
# 등: 은실 솔기, 어깨끈, 소매 자수와 팔꿈치 덧댐, 자락의 풀잎 자수
BK = lambda d, y: at(y, .162 - (1.25 - y) * .06, .142 - (1.25 - y) * .08, -.004, 180 + d, out=.014)
for k in (1, -1): M.add(tube(cr([BK(k * 30, 1.3), BK(k * 24, 1.2), BK(k * 20, 1.09)], 6), .0036, 5, LINE, torso), sub=0)
M.add(tube([at(1.43 - .3 * u, .178 - .018 * u, .152 - .012 * u, -.006, -28 - 150 * u, out=.02) for u in np.linspace(0, 1, 15)], .014, 6, LEATH, torso, flat=.4), sub=1)
sleeve(M, 1.3, LINE, .08, .0042, .008, 8); sleeve(M, 1.275, LINE, .0805, .0026); sleeve(M, 1.2, LEATH, .077, .009)
for k in (1, -1):
    for d in (100, 124, 148): p = at(.62, .264, .256, -.05, d * k, out=.016); [M.add(tube(cr([p, p + V(q * .012, .04, 0), p + V(q * .026, .066, 0)], 4), .0034, 4, LINE, tw(k), taper=[1, 1, 1, .8, .7, .6, .5, .3, .2][:9]), sub=0) for q in (-1, 0, 1)]
# 장화: 무릎 위까지, 털 테두리와 끈
boots(M, BOOT, LEATH, STEEL, .56, 5)
for s, k in (('L', 1), ('R', -1)): fluff(M, [V(LX * k + math.sin(a) * .08, .575, math.cos(a) * .088) for a in np.linspace(0, 2 * pi, 13)[:-1]], .021, 'leg' + s, [LACE, HAIR], 6, 2, True)
for y in (.69, .655): M.add(tube(hoop(-LX, y, 0, .083, .09), .008, 6, LEATH, 'legR', up=Y, flat=.7), sub=0); stud(M, (-LX - .03, y, .084), (-.3, 0, 1), 'legR', STEEL, .01)
# 머리: 층을 낸 짧은 머리, 끝은 남색, 밤새 깃털 셋
S = hair(M, 'swept', .05, .02, 128, .02, 3, 13, .035, .044)
for x, d in ((-.07, -.02), (-.035, .012), (.0, -.012), (.04, .014), (.075, -.008)): S([(x * .5, HB + .272, .05), (x * .9, HB + .232, .112), (x * 1.05 + d * .4, HB + .178, .136), (x * 1.1 + d, HB + .128, .14)], .025, [HAIR, HAIR3][x > 0])
for k in (1, -1): S([(.05 * k, HB + .262, .03), (.098 * k, HB + .215, .062), (.114 * k, HB + .16, .076), (.112 * k, HB + .1, .084)], .028, HAIR)
hb = lambda p: {'head': 1} if p[1] > HB + .04 else ({'h1': 1} if p[1] > HB - .08 else {'h1': .4, 'h2': .6})
for i, a in enumerate(np.linspace(1.75, 4.53, 11)): s, c = math.sin(a), math.cos(a); o = .018 * (1 if i % 2 else -1); L = .06 + .05 * (i * 5 % 3) / 2; S([(s * .108, HB + .15, c * .13), (s * .118, HB + .05, c * .148), (s * .112 + o, HB - .035, c * .15), (s * .135 + o * 2, HB - .06 - L, c * .182)], .031, [HAIR, HAIR3, HAIR][i % 3], hb)
for i, a in enumerate(np.linspace(1.9, 4.38, 8)): s, c = math.sin(a), math.cos(a); o = .02 * (1 if i % 2 else -1); S([(s * .105, HB + .02, c * .135), (s * .11, HB - .06, c * .14), (s * .125 + o, HB - .13, c * .165), (s * .155 + o * 2, HB - .2 - .02 * (i % 3), c * .2)], .027, HAIR2, hb)
for k, l in ((1, .13), (-1, .06)): S([(.085 * k, HB + .21, .066), (.117 * k, HB + .12, .072), (.12 * k, HB + .01, .076), (.106 * k, HB - l, .092)], .03, HAIR3); S([(.112 * k, HB + .04, .06), (.118 * k, HB - .03, .07), (.108 * k, HB - l - .035, .088)], .019, HAIR2)
o = V(-.112, HB + .15, .02); stud(M, o, (-1, .1, .2), 'head', STEEL, .021, .009); stud(M, o + V(-.007, 0, .001), (-1, .1, .2), 'head', GLOW, .012, .007)
for i, (dx, dy, dz, m) in enumerate(((-.045, .1, -.1, COAT), (-.062, .045, -.13, LACE), (-.055, -.02, -.12, COAT))): e = o + V(dx, dy, dz); strand(M, [o, o + V(dx * .7, dy * .4, dz * .4), e], .026, m, 'head', flat=.25); M.add(tube([o, o + V(dx * .72 - .004, dy * .4, dz * .4), e], .0032, 4, LINE, 'head'), sub=0); strand(M, [o + V(dx * .85, dy * .72, dz * .72), e, e + V(dx, dy, dz) * .12], .014, [GLOW, COAT2, GLOW][i], 'head', flat=.3)
ears(M, STEEL, .012); M.add(tube([(.106 * 1, HB + .06, 0), (.108, HB + .03, .002), (.108, HB + .0, .004)], .009, 5, SHIRT, 'head', taper=[.9, .8, .1]), sub=0)
save(M, 'ottilia', C)
