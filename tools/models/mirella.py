# 미렐라(문신사): 와인빛 긴 웨이브와 침 비녀, 한쪽 어깨에 걸친 먹빛 겉옷과 제비 자수, 두 팔을 휘감은 청록 문신, 허리의 잉크 병과 침통, 옆이 트인 긴 치마. 실행: python mirella.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.19, 1.0, .06)), ('h1', 'head', (0, 1.72, -.13)), ('h2', 'h1', (0, 1.5, -.17))]))
C = colors(skin=(0xf6d8c4, .4), hair=(0x8c2c48, 1), hair2=(0x4c1630, .9), hair3=(0xe0688c, 1), coat=(0x24303c, .5), coat2=(0xa83c58, .4), line=(0xe8c890, .6), leath=(0x4c3040, .7), shirt=(0xf4ece4, .1), pant=(0x1c2430, .3), boot=(0x241c28, .9), brass=(0xd8a858, 1), glove=(0x2c2434, .7), steel=(0xc8d4dc, 1), belt=(0x54303c, .7), sole=(0x100c12, 0), red=(0xc83858, .4), glow=(0x38b8b0, .3), gold=(0xf0cc80, 1), lace=(0xf8e4dc, .1))
common(M, SKIN, SKIN, PANT, .5, True, SKIN)
# 높은 깃의 민소매 윗옷과 허리 조끼
JK = [(1.515, .062, .058, -.014, 10), (1.475, .108, .088, -.012, 7), (1.43, .148, .118, -.008, 6), (1.35, .162, .144, -.004, 6), (1.25, .148, .132, -.004, 6), (1.17, .134, .116, -.004, 6)]
v, f = skin([ring((0, y, z), a, b, 28, 2.2) for y, a, b, z, _ in JK], True); M.add(Part(v, outward(v, f), SHIRT, torso), sub=1)
v, f = skin([ring((0, y, -.004), a, b, 28, 2.2) for y, a, b in [(1.31, .155, .139), (1.305, .163, .147), (1.22, .147, .131), (1.12, .136, .115), (1.04, .15, .124), (1.035, .142, .116)]], True); M.add(Part(v, outward(v, f), COAT, torso), sub=1)
M.add(tube([at(1.306 + .012 * math.cos(math.radians(d * 2)), .164, .148, -.004, d, out=.003) for d in range(0, 361, 10)], .006, 6, GOLD, torso, up=Y), sub=0)
for i in range(4):
    y = 1.27 - i * .045
    for k in (1, -1): M.add(tube([at(y, .157 - i * .006, .141 - i * .008, -.004, 12 * k, out=.004), at(y - .04, .152 - i * .005, .134 - i * .007, -.004, -12 * k, out=.008)], .0042, 5, LINE, torso), sub=0); stud(M, at(y, .157 - i * .006, .141 - i * .008, -.004, 13 * k, out=.005), (.2 * k, 0, 1), torso, GOLD, .007)
stud(M, (0, 1.485, .083), (0, .2, 1), 'chest', GOLD, .019); stud(M, (0, 1.486, .09), (0, .2, 1), 'chest', GLOW, .012)
for k in (1, -1): cord(M, cr([V(.018 * k, 1.485, .083), V(.06 * k, 1.44, .118), V(.1 * k, 1.42, .118), V(.13 * k, 1.44, .08)], 5), 'chest', GOLD, .0036, 1)
# 두 팔을 휘감은 문신: 덩굴 두 줄과 잎, 손목 고리
for s, k in (('L', 1), ('R', -1)):
    aw = lambda p, s=s: {'arm' + s: ss(1.09, 1.23, p[1]), 'fore' + s: 1 - ss(1.09, 1.23, p[1])}; x = AX * k
    R = lambda y: float(np.interp(y, [.93, 1.0, 1.1, 1.2, 1.3, 1.4, 1.45], [.036, .042, .05, .052, .057, .062, .06]))
    P = lambda y, a, o=.004: V(x + math.sin(a) * (R(y) + o), y, -.012 + math.cos(a) * (R(y) + o) * 1.05)
    for j, (m, r) in enumerate(((GLOW, .0066), (COAT, .0056), (RED, .004))): M.add(tube([P(1.43 - .47 * t, k * (t * 8.5 + j * 2.1)) for t in np.linspace(0, 1, 60)], r, 5, m, aw, up=Y, flat=.6), sub=0)
    for i in range(12):
        y = 1.41 - i * .037; a = k * ((1.43 - y) / .47 * 8.5 + .5); m = [GLOW, COAT, RED][i % 3]
        for q in (-1, 1): leafp(M, P(y, a), P(y + .034 * q, a + .5 * k, .007), aw, m, .015, V(math.sin(a), 0, math.cos(a)))
    for y, m in ((.968, GOLD), (.952, GLOW)): M.add(tube(hoop(x, y, -.012, R(y) + .008, R(y) * 1.05 + .008), .0055, 6, m, 'fore' + s, up=Y), sub=0)
    M.add(tube(hoop(x, 1.405, -.012, .072, .077), .0065, 6, GOLD, 'arm' + s, up=Y), sub=0)
# 왼쪽 어깨에 걸친 겉옷: 먹빛 바탕, 붉은 안감, 금빛 제비
rows = []; H = [(1.505, .1, .09, -.016, -14, 196), (1.47, .194, .152, -.018, -10, 200), (1.4, .238, .196, -.022, 0, 198), (1.28, .254, .222, -.03, 12, 192), (1.12, .262, .24, -.042, 22, 186), (.94, .272, .258, -.056, 34, 182), (.78, .276, .268, -.066, 46, 178)]
def hw(p): u = 1 - ss(.86, 1.14, p[1]); return {'chest': 1 - u, 'cbL': u * .55, 'cgL': u * .45}
for y, a, b, z, d0, d1 in H: rows.append(np.array([at(y, a + .006 * math.sin(t * pi * 9) * (1.4 - y), b + .006 * math.sin(t * pi * 9) * (1.4 - y), z, d0 + (d1 - d0) * t) for t in np.linspace(0, 1, 33)]))
v, f = skin(rows, False); M.add(Part(v, [q[::-1] for q in f], [LINE if i // 32 == 5 and False else COAT for i in range(len(f))], hw), solid=.013, inner=COAT2)
for u, m, r in ((0, GOLD, .006), (.05, COAT2, .009), (.1, GOLD, .0035)): M.add(tube([at(.785 + u, .2765, .268, -.066, d, out=.017) for d in np.linspace(47, 177, 33)], r, 5, m, hw, up=Y), sub=0)
for e in (0, -1): M.add(tube(cr([rw[e] + V(rw[e][0], 0, rw[e][2]) * .03 for rw in rows], 4), .0065, 6, GOLD, hw), sub=0)
A = lambda y, i: float(np.interp(y, [h[0] for h in H][::-1], [h[i] for h in H][::-1]))
def swallow(y, d, s_=1.0, m=GOLD, tilt=.4):
    q = math.radians(d); n = V(math.sin(q), .05, math.cos(q)); t = V(math.cos(q), 0, -math.sin(q)); c = at(y, A(y, 1), A(y, 2), A(y, 3), d, out=.034); T = lambda a, b: c + (t * (a * math.cos(tilt) - b * math.sin(tilt)) + Y * (a * math.sin(tilt) + b * math.cos(tilt))) * s_
    for a, b, w in ((T(0, 0), T(.052, .036), .015), (T(0, 0), T(-.05, .04), .015), (T(0, .018), T(0, -.03), .011), (T(-.003, -.024), T(-.018, -.062), .006), (T(.003, -.024), T(.018, -.062), .006)): leafp(M, a, b, hw, m, w * s_ * 1.35, n)
for y, d, s_, m, ti in ((1.33, 60, 1.05, GOLD, .5), (1.2, 98, 1.25, LINE, .1), (1.03, 66, 1.1, GOLD, -.3), (1.24, 150, 1.2, GOLD, .6), (1.04, 130, 1.35, LINE, .2), (.92, 98, 1.1, GOLD, .7), (.92, 160, 1.15, GOLD, -.2)): swallow(y, d, s_, m, ti)
for i, d in enumerate(range(52, 176, 13)): p = at(.87 + .012 * (i % 2), .275, .263, -.061, d, out=.018); n = V(math.sin(math.radians(d)), 0, math.cos(math.radians(d))); flower(M, p, n, hw, RED if i % 2 else COAT2, GOLD, .018, 1, 5)
cord(M, cr([V(-.095, 1.49, .07), V(-.03, 1.4, .165), V(.06, 1.39, .175), V(.14, 1.44, .13)], 6), 'chest', RED, .008, 3); stud(M, (.14, 1.44, .142), (.5, 0, 1), 'chest', GOLD, .02); tassel(M, (.142, 1.42, .152), 'chest', RED, GOLD, .085, .013)
# 허리띠, 잉크 병 넷, 침통
belt(M, 1.075, .152, .124); M.add(tube([at(1.02 - .03 * math.cos(math.radians(d + 60)), .172, .146, -.004, d, out=.014) for d in range(0, 361, 12)], .015, 6, LEATH, 'hips', up=Y, flat=.5), sub=1); buckle(M, (0, 1.075, .142), torso, GOLD, (.055, .046, .013))
for i, (d, m) in enumerate(((-34, GLOW), (-56, RED), (-78, GOLD), (-100, COAT2))):
    c = at(.985, .176, .15, -.004, d, out=.026); M.add(lathe([(0, -.036), (.021, -.034), (.024, -.01), (.022, .012), (.011, .02), (.011, .03), (0, .03)], 12, c, mat=m, w='hips'), sub=0); M.add(lathe([(0, .028), (.013, .028), (.013, .045), (0, .047)], 10, c, mat=[LINE, GOLD][i % 2], w='hips'), sub=0, sharp=40); M.add(tube(hoop(c[0], c[1] - .012, c[2], .026, .026), .004, 5, LEATH, 'hips', up=Y), sub=0)
c = V(.205, .95, .06); M.add(boxp(c, (.045, .15, .062), LEATH, 'bell'), sub=0, bevel=.01, sharp=45); [M.add(boxp(c + V(0, y, 0), (.051, .012, .068), GOLD, 'bell'), sub=0, bevel=.003, sharp=45) for y in (.05, -.055)]
for i, z in enumerate((-.02, 0, .02)): M.add(tube([c + V(0, .07, z), c + V(.004 * i, .135 + .012 * i, z * 1.3)], .0042, 5, STEEL, 'bell'), sub=0); stud(M, c + V(.004 * i, .137 + .012 * i, z * 1.3), (0, 1, 0), 'bell', [GLOW, RED, GOLD][i], .008, .012)
# 치마: 오른쪽이 트인 긴 겉치마, 짧은 속치마
skirt(M, [(1.06, .15, .122), (.95, .186, .158), (.83, .214, .19), (.76, .224, .202)], COAT2, GOLD, [(.785, GOLD, .005)], 9, .013)
TR = [(1.055, .156, .13, -.004, (14, 178)), (.92, .2, .176, -.012, (18, 178)), (.74, .234, .216, -.026, (24, 177)), (.52, .258, .248, -.042, (34, 176)), (.3, .27, .27, -.055, (48, 175))]; tails(M, TR, COAT, edge=COAT2)
for k in (1, -1):
    piping(M, TR[:-1], tw(k), GOLD, .005, side=k, hem=False, out=.009); wave(M, .4, .266, .262, -.05, 54 * k, 172 * k, GLOW, tw(k), .014, 5, .0048, .015); wave(M, .365, .268, .265, -.052, 56 * k, 172 * k, GOLD, tw(k), .01, 7, .0034, .015)
    for y, d in ((.66, 50), (.56, 84), (.68, 112), (.52, 140), (.72, 154)):
        a_, b_, z_ = np.interp(y, [.3, .52, .74, .92], [.27, .258, .234, .2]), np.interp(y, [.3, .52, .74, .92], [.27, .248, .216, .176]), np.interp(y, [.3, .52, .74, .92], [-.055, -.042, -.026, -.012]); q = math.radians(d) * k; p = at(y, a_, b_, z_, d * k, out=.018); flower(M, p, (math.sin(q), 0, math.cos(q)), tw(k), [RED, LACE][(d // 2) % 2], GOLD, .03, 2, 5)
# 무릎 위 긴 양말과 굽 높은 장화
boots(M, BOOT, COAT2, GOLD, .5, 4)
for y, m in ((.66, GOLD), (.68, COAT2)): M.add(tube(hoop(LX, y, .004, .078, .086), .007, 6, m, 'legL', up=Y, flat=.7), sub=0)
# 머리: 가르마를 탄 긴 웨이브, 한쪽을 틀어 올려 침 비녀 셋
S = hair(M, 'part', .03, .012, 150, -.03, 3, 14, .024)
for i, a in enumerate(np.linspace(1.85, 4.43, 11)):
    s, c = math.sin(a), math.cos(a); o = .022 * (1 if i % 2 else -1); L = .3 + .07 * (i * 5 % 3) / 2; hb = lambda p: {'head': 1} if p[1] > HB + .03 else ({'h1': 1} if p[1] > HB - .14 else {'h1': .3, 'h2': .7})
    S([(s * .106, HB + .14, c * .13), (s * .118, HB + .03, c * .15), (s * .13 + o, HB - .09, c * .19 - .02), (s * .155 - o, HB - .2, c * .22 - .045), (s * .16 + o, HB - .21 - L * .45, c * .235 - .055), (s * .175 - o, HB - .21 - L * .75, c * .25 - .06), (s * .15 + o, HB - .22 - L, c * .245 - .055)], .044, [HAIR, HAIR2, HAIR, HAIR][i % 4], hb); S([(s * .11, HB + .1, c * .15), (s * .125, HB - .02, c * .175), (s * .14 + o, HB - .1, c * .205 - .025), (s * .165 - o, HB - .22, c * .235 - .05), (s * .17 + o, HB - .23 - L * .5, c * .25 - .062), (s * .16, HB - .24 - L * .85, c * .25 - .06)], .012, [HAIR3, HAIR2][i % 2], hb)
for k in (1, -1): S([(.06 * k, HB + .255, .055), (.108 * k, HB + .17, .08), (.12 * k, HB + .06, .08), (.104 * k, HB - .05, .095), (.122 * k, HB - .15, .1), (.105 * k, HB - .24, .115)], .028, HAIR); S([(.066 * k, HB + .25, .06), (.113 * k, HB + .16, .087), (.125 * k, HB + .05, .087), (.109 * k, HB - .06, .103)], .011, HAIR3)
b = V(.062, HB + .268, -.09)
for i in range(7): a = i * 2 * pi / 7; M.add(tube([b + V(math.sin(a) * .03, .006, math.cos(a) * .03), b + V(math.sin(a + .9) * .045, .03, math.cos(a + .9) * .045), b + V(math.sin(a + 1.9) * .026, .056, math.cos(a + 1.9) * .026), b + V(0, .06, 0)], .024, 7, [HAIR, HAIR3, HAIR2][i % 3], 'head', taper=[.5, 1, .9, .4]), sub=1)
for i, (dx, dy, dz) in enumerate(((.13, .075, -.03), (.12, .02, -.075), (-.1, .09, -.05))): d = V(dx, dy, dz); M.add(tube([b + V(0, .028, 0) - d * .55, b + V(0, .028, 0) + d], .0046, 6, [GOLD, STEEL, GOLD][i], 'head'), sub=0); e = b + V(0, .028, 0) + d; stud(M, e, d, 'head', [GLOW, RED, GLOW][i], .014, .016); chain(M, [e, e - V(0, .05, 0)], 'head', GOLD, .006, .002); stud(M, e - V(0, .056, 0), (0, -1, 0), 'head', LINE, .008, .012)
flower(M, (.088, HB + .235, .02), (.9, .35, .25), 'head', RED, GOLD, .036, 3, 6); flower(M, (.108, HB + .19, .008), (1, .1, .2), 'head', LACE, GOLD, .022, 2, 5)
ears(M, GOLD, .012)
for k in (1, -1): chain(M, [V(.108 * k, HB + .055, 0), V(.11 * k, HB - .01, .004)], 'head', GOLD, .006, .002); stud(M, (.11 * k, HB - .018, .004), (0, -1, 0), 'head', GLOW, .01, .018)
save(M, 'mirella', C)
