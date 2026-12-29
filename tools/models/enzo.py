# 엔초(열기구 조종사): 바람에 날린 구릿빛 곱슬머리와 이마 위의 조종 안경, 양털 깃을 댄 짧은 가죽 외투, 줄무늬 목도리, 가슴을 가로지른 밧줄과 고리, 허리에 두른 모래주머니, 등의 작은 버너와 줄무늬 풍선. 실행: python enzo.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.2, 1.0, .02)), ('h1', 'chest', (.1, 1.5, -.16)), ('h2', 'h1', (.16, 1.72, -.26))]))
C = colors(skin=(0xe0a880, .5), hair=(0xb85c30, 1), hair2=(0x743420, .9), hair3=(0xf0a058, 1), coat=(0x2c5c68, .5), coat2=(0x18343c, .4), line=(0xe8a848, .8), leath=(0x7c4c30, .8), shirt=(0xf4e8d4, .1), pant=(0x54483c, .3), boot=(0x4c3024, .9), brass=(0xd8a04c, 1), glove=(0x6c4028, .8), steel=(0xb8c4cc, 1), belt=(0x5c3824, .8), sole=(0x1c1410, 0), red=(0xe86030, .3), glow=(0xffb040, .5), gold=(0xf4c060, 1), lace=(0xfcf4e4, .0))
common(M, SHIRT, GLOVE, PANT, .52, False, GLOVE)
JK = [(1.515, .072, .068, -.012), (1.485, .118, .098, -.012), (1.44, .18, .136, -.01), (1.35, .192, .164, -.004), (1.24, .178, .154, -.004), (1.14, .172, .146, -.004)]
v, f = skin([ring((0, y, z), a - .012, b - .012, 28, 2.2) for y, a, b, z in JK + [(1.0, .166, .138, -.004)]], True); M.add(Part(v, outward(v, f), SHIRT, torso), sub=1); X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1]))
# 앞이 열린 가죽 외투: 붉은 어깨판, 양털 안감과 밑단
rows = [np.array([at(y, X(y, 1) + .006, X(y, 2) + .006, X(y, 3), d0 + (360 - 2 * d0) * t) for t in np.linspace(0, 1, 41)]) for y, d0 in ((1.49, 30), (1.44, 24), (1.35, 20), (1.24, 20), (1.14, 23))]
v, f = skin(rows, False); M.add(Part(v, [q[::-1] for q in f], [RED if i // 40 == 0 else COAT for i in range(len(f))], torso), solid=.016, inner=LACE)
for e in (0, -1): fluff(M, cr([r[e] + V(r[e][0], 0, r[e][2]) * .05 for r in rows], 4), .017, torso, (LACE, SHIRT), 3, 2)
fluff(M, [at(1.135, .184, .158, -.004, d, out=.006) for d in np.linspace(24, 336, 34)], .02, torso, (LACE, SHIRT), 4, 2); fluff(M, [at(1.505 + .02 * abs(d - 180) / 150 * -1, .108, .098, -.02, d, out=.012) for d in np.linspace(36, 324, 22)], .034, 'chest', (LACE, SHIRT), 6, 3)
arms(M, COAT, COAT, 1.04, .004, RED); cuffs(M, LEATH, GOLD, GOLD, 1.08, .98)
for s, k in (('L', 1), ('R', -1)): fluff(M, hoop(.2 * k, 1.085, -.012, .056, .058)[:-1], .015, 'fore' + s, (LACE, SHIRT), 5, 2, True)
# 왼 소매의 기구 휘장
c = V(.262, 1.33, .0); n = V(1, 0, .1); stud(M, c, n, 'armL', GOLD, .032, .008); stud(M, c + V(.008, .006, 0), n, 'armL', RED, .02, .008); M.add(boxp(c + V(.012, -.02, 0), (.006, .008, .012), LEATH, 'armL'), sub=0)
# 줄무늬 목도리: 앞매듭과 뒤로 날리는 두 갈래
scarf(M, RED, .032, 1.535); scarf(M, LACE, .02, 1.565); M.add(tube([V(.03, 1.51, .09), V(.045, 1.47, .125), V(.05, 1.44, .15)], .026, 8, RED, 'chest', flat=.6), sub=1)
for k, L in ((1, .52), (-1, .4)):
    P = cr([V(.05 * k + .04, 1.53, -.1), V(.08 * k + .05, 1.47, -.2), V(.1 * k + .08, 1.36, -.25), V(.09 * k + .1, 1.36 - L * .5, -.26), V(.12 * k + .1, 1.36 - L, -.3)], 6); w = lambda p: {'chest': 1} if p[1] > 1.45 else {'h1': .7, 'h2': .3}
    M.add(tube(P, .04, 8, [RED, LACE][k < 0], w, up=V(1, 0, 0), flat=.22), sub=1)
    for i in range(6, len(P) - 1, 4): M.add(tube([P[i] + (P[i + 1] - P[i]) * q for q in (0, .7)], .0425, 8, [LACE, RED][k < 0], w, up=V(1, 0, 0), flat=.24), sub=0)
# 가슴을 가로지른 밧줄과 쇠고리
RP = [at(1.47 - .36 * u, X(1.47 - .36 * u, 1), X(1.47 - .36 * u, 2), -.006, 44 - 100 * u, out=.034) for u in np.linspace(0, 1, 21)]; RB = [at(1.47 - .36 * u, X(1.47 - .36 * u, 1), X(1.47 - .36 * u, 2), -.006, 44 + 260 * u, out=.034) for u in np.linspace(0, 1, 31)]
for P_ in (RP, RB): cord(M, P_, torso, LINE, .0125, 9)
M.add(tube([RP[9] + V(.03 * math.cos(a), .036 * math.sin(a), .012) for a in np.linspace(0, 2 * pi, 19)], .0068, 6, STEEL, torso, up=Z if 'Z' in globals() else V(0, 0, 1)), sub=0); stud(M, RP[9] + V(0, .036, .014), (0, 0, 1), torso, RED, .01, .012)
# 허리: 넓은 띠와 매달린 모래주머니 여섯, 밧줄 타래
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.03, .166, .14), (1.035, .178, .152), (1.1, .176, .15), (1.105, .164, .138)]]); M.add(Part(v, outward(v, f), BELT, torso), sub=1); buckle(M, (0, 1.066, .154), torso, GOLD, (.075, .058, .016))
for i, d in enumerate((44, 76, 112, -44, -80, -116)):
    c = at(.94 - .012 * (i % 2), .182, .16, -.004, d, out=.03); w = 'bell' if d > 0 else 'hips'
    M.add(lathe([(0, -.062), (.03, -.058), (.043, -.03), (.04, .008), (.024, .034), (.014, .042), (.024, .056), (0, .056)], 14, c, mat=[LEATH, SHIRT, LINE][i % 3], w=w), sub=1); M.add(tube(hoop(c[0], c[1] + .042, c[2], .017, .017), .005, 5, RED, w, up=Y), sub=0); cord(M, [c + V(0, .05, 0), c + V(-c[0] * .12, .1, -c[2] * .12)], w, LINE, .006, 4); stud(M, c + V(math.sin(math.radians(d)) * .041, -.014, math.cos(math.radians(d)) * .041), (math.sin(math.radians(d)), 0, math.cos(math.radians(d))), w, [RED, COAT, RED][i % 3], .015, .005)
# 등의 버너와 매어 둔 작은 줄무늬 풍선
B0 = V(0, 1.34, -.2); M.add(lathe([(0, -.13), (.05, -.125), (.062, -.09), (.062, .07), (.045, .1), (.02, .11), (.02, .14), (.034, .16), (.03, .162), (0, .15)], 18, B0, mat=BRASS, w='chest'), sub=0, sharp=45)
for y, m in ((-.075, RED), (.05, RED), (-.01, LINE)): M.add(tube(hoop(0, B0[1] + y, B0[2], .064, .064), .007, 6, m, 'chest', up=Y), sub=0)
stud(M, B0 + V(0, .02, -.062), (0, 0, -1), 'chest', LACE, .024, .008); M.add(tube([B0 + V(0, .02, -.072), B0 + V(.012, .034, -.072)], .003, 4, RED, 'chest'), sub=0); [M.add(tube([B0 + V(.05 * k, .06, .01), V(.12 * k, 1.47, -.1), V(.11 * k, 1.5, .02), V(.13 * k, 1.38, .15), V(.13 * k, 1.22, .15)], .012, 6, BELT, torso, flat=.5), sub=0) for k in (1, -1)]
c = V(.2, 1.93, -.34); wb = 'h2'
R = lambda t: .135 * math.sin(math.acos(1 - 2 * t)) * (1 if t > .5 else .62 + .38 * math.sin(t * pi)) ; N = 24
rows = [np.array([c + V(math.sin(a) * max(R(t), .012), -.15 + .3 * t, math.cos(a) * max(R(t), .012)) for a in np.linspace(0, 2 * pi, N + 1)[:-1]]) for t in np.linspace(.02, .995, 13)]
v, f = skin(rows, True); M.add(Part(v, outward(v - c, f), [[RED, LACE, COAT, LACE][(i % N) // 3 % 4] for i in range(len(f))], wb), sub=0)
M.add(tube(hoop(c[0], c[1] - .02, c[2], .128, .128), .006, 6, GOLD, wb, up=Y), sub=0); M.add(boxp(c - V(0, .235, 0), (.045, .036, .045), LEATH, wb), sub=0, bevel=.006, sharp=45)
for x, z in ((1, 1), (1, -1), (-1, 1), (-1, -1)): M.add(tube([c + V(.02 * x, -.215, .02 * z), c + V(.04 * x, -.12, .04 * z)], .003, 4, LINE, wb), sub=0)
cord(M, cr([B0 + V(.05, .07, 0), V(.1, 1.53, -.27), V(.17, 1.6, -.31), c - V(0, .25, 0)], 6), lambda p: {'h1': 1} if p[1] < 1.6 else {'h2': 1}, LINE, .005, 4)
# 헐렁한 바지의 옆줄, 무릎 덧댐, 끈 장화
stripe(M, RED, .011); knees(M, LEATH, GOLD); boots(M, BOOT, LEATH, GOLD, .42, 4)
for s, k in (('L', 1), ('R', -1)): fluff(M, hoop(LX * k, .425, -.002, .072, .08)[:-1], .016, 'shin' + s if False else 'leg' + s, (LACE, SHIRT), 5, 2, True); M.add(tube(hoop(LX * k, .74, .002, .098, .102), .009, 6, BELT, 'leg' + s, up=Y, flat=.6), sub=0)
pouch(M, (.2, .76, .02), LEATH, BELT, GOLD, (.036, .09, .07), 'legL', 1.5)
# 머리: 바람에 뒤로 넘어간 곱슬머리, 조종 안경
S = hair(M, 'swept', .06, .02, 150, .02, 5, 13, .03, .034)
for i in range(16):
    a = -1.5 + 3.0 * (i % 8) / 7; r = i // 8; s = math.sin(a); S([(s * .07, HB + .25 + r * .02, .075 - r * .06), (s * .092, HB + .305 + .012 * (i % 3), .03 - r * .07), (s * .108, HB + .3 + .02 * (i % 2), -.04 - r * .06), (s * .118, HB + .25 + .03 * (i % 2), -.085 - r * .05), (s * .11, HB + .262, -.115 - r * .045)], .027, [HAIR, HAIR, HAIR2, HAIR][(i + r) % 4])
for i in range(9):
    a = -1.2 + 2.4 * i / 8; s = math.sin(a); S([(s * .06, HB + .262, .07), (s * .088, HB + .318 + .01 * (i % 2), .02), (s * .104, HB + .3, -.06), (s * .11, HB + .25 + .02 * (i % 2), -.115)], .009, HAIR3)
for i, a in enumerate(np.linspace(1.75, 4.53, 13)): s, c_ = math.sin(a), math.cos(a); S([(s * .104, HB + .16, c_ * .13), (s * .118, HB + .08, c_ * .148), (s * .108, HB + .02, c_ * .15), (s * .124, HB - .03 - .02 * (i % 2), c_ * .165)], .031, [HAIR, HAIR2, HAIR][i % 3])
band(M, HB + .222, LEATH, .014, .008, .0, .02)
for k in (1, -1):
    e = V(.047 * k, HB + .232, .138); d = V(.28 * k, .3, 1); d /= np.linalg.norm(d); u = np.cross(d, V(1, 0, 0)); u /= np.linalg.norm(u); t = np.cross(u, d)
    M.add(tube([e + (t * math.sin(a) + u * math.cos(a)) * .035 for a in np.linspace(0, 2 * pi, 25)], .0105, 7, BRASS, 'head', up=d), sub=0); stud(M, e - d * .004, d, 'head', GLOW, .034, .012); M.add(tube([e + d * .012 + t * -.012 + u * .014, e + d * .012 + t * .006 + u * .02], .003, 4, LACE, 'head'), sub=0)
M.add(tube([V(-.014, HB + .232, .152), V(.014, HB + .232, .152)], .007, 6, BRASS, 'head'), sub=0)
ears(M, GOLD, .011); stud(M, (.108, HB + .05, .002), (1, 0, 0), 'head', RED, .009, .01)
save(M, 'enzo', C)
