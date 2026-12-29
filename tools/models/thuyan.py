# 투이안(종이용 춤꾼): 남빛 짧은 머리 끝에 산호색 물, 양옆으로 말아 올린 고리 머리, 비늘 종이를 겹겹이 단 주홍 저고리와 치마, 오른 어깨에 얹힌 종이용 머리와 허리를 한 바퀴 감아 뒤로 흐르는 용의 몸통. 실행: python thuyan.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.18, .98, -.1)), ('h1', 'hips', (.06, 1.0, -.2)), ('h2', 'h1', (-.06, .72, -.34))]))
C = colors(skin=(0xf4d0b4, .4), hair=(0x24304c, 1), hair2=(0x141c30, .9), hair3=(0xf0785c, 1), coat=(0xd8482c, .4), coat2=(0x7c2420, .4), line=(0xf0c468, .8), leath=(0x5c3428, .7), shirt=(0xfbf2e0, .1), pant=(0x1c3c48, .3), boot=(0x2c2c3c, .8), brass=(0xe0b050, 1), glove=(0xf8ecd4, .1), steel=(0xc8d4d8, 1), belt=(0x184c54, .6), sole=(0x14141c, 0), red=(0xf0603c, .4), glow=(0x38b8a8, .4), gold=(0xf6cc60, 1), lace=(0xfff8e8, .1))
common(M, SHIRT, GLOVE, PANT, .5, True, SKIN)
JK = [(1.52, .06, .058, -.014), (1.475, .114, .094, -.012), (1.43, .154, .124, -.008), (1.35, .167, .15, -.004), (1.25, .15, .135, -.004), (1.17, .138, .12, -.004), (1.07, .152, .126, -.004)]
v, f = skin([ring((0, y, z), a, b, 28, 2.2) for y, a, b, z in JK], True); M.add(Part(v, outward(v, f), COAT, torso), sub=1); X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1]))
P = lambda y, d, o=.012: at(y, X(y, 1), X(y, 2), X(y, 3), d, out=o)
# 비껴 여민 앞섶과 매듭 단추, 세운 깃
M.add(tube(cr([P(1.515, 6), P(1.46, 18), P(1.41, 38), P(1.34, 58), P(1.2, 66), P(1.08, 66)], 5), .0085, 6, GOLD, torso, up=Y), sub=0); M.add(tube(cr([P(1.515, 0, .016), P(1.45, 12, .016), P(1.395, 32, .016), P(1.33, 50, .016), P(1.2, 58, .016), P(1.08, 58, .016)], 5), .005, 5, GLOW, torso, up=Y), sub=0)
for y, d in ((1.455, 19), (1.385, 46), (1.29, 62), (1.19, 65)): p = P(y, d, .02); n = at(y, 1, 1, 0, d); n[1] = 0; stud(M, p, n, torso, GOLD, .011, .01); M.add(tube([P(y, d - 11, .015), P(y, d + 9, .015)], .0045, 5, GOLD, torso, up=Y), sub=0)
collar(M, COAT2, GOLD, .06, 20)
for i in range(16): d = 100 + i * 160 / 15; p = P(1.43, d, .006); n = np.array([p[0], .15, p[2]]); n /= np.linalg.norm(n); M.add(tube([P(1.43, d, .012), P(1.4, d + 5, .014), P(1.43, d + 10, .012)], .0036, 4, GOLD, torso, up=Y), sub=0)
M.add(tube([P(1.435, d, .012) for d in np.linspace(100, 270, 25)], .0055, 5, GLOW, torso, up=Y), sub=0)
# 가슴의 구름 자수
for k in (1, -1):
    for i, (y, d) in enumerate(((1.37, -24), (1.31, -34), (1.25, -20)) if k < 0 else ((1.33, 100), (1.26, 112))): c = P(y, d, .014); q = [P(y + .018 * math.sin(a) * (1 - a / 9), d + 9 * math.cos(a) * (1 - a / 9), .014) for a in np.linspace(0, 7, 18)]; M.add(tube(q, .0032, 4, GOLD, torso), sub=0)
# 비늘 종이 어깨와 넓은 소매, 긴 팔 감개
def scale(b, d, n, w, m, l=.05, wd=.026):
    b, d, n = np.array(b, float), np.array(d, float), np.array(n, float); d /= np.linalg.norm(d); n /= np.linalg.norm(n); t = np.cross(d, n); R = [[b + t * x * wd * e + d * l * u + n * (.006 * (1 - x * x) + .004 * u) for x in (-1, -.5, 0, .5, 1)] for u, e in ((0, .8), (.45, 1), (.8, .72), (1, .12))]
    v, f = skin([np.array(r) for r in R], False); M.add(Part(v, f, m, w), solid=.0045, inner=GOLD, sub=0)
puff(M, COAT, GOLD, 1.27, .088); arms(M, SHIRT, GOLD, 1.12, .012); cuffs(M, BELT, GOLD, GOLD, 1.09, .97)
for s, k in (('L', 1), ('R', -1)):
    for r in range(3):
        for i in range(7): a = (i - 3 + (r % 2) * .5) * .5; n = V(math.cos(a) * k, .25, math.sin(a)); scale(V(.2 * k, 1.40 - r * .045, -.01) + n * (.058 + r * .013), (n[0] * .4, -1, n[2] * .4), n, 'arm' + s, [GLOW, COAT, LACE][r], .062, .029)
# 비늘 종이를 네 단 겹친 치마
skirt(M, [(1.065, .152, .126), (.95, .19, .162), (.85, .22, .196), (.76, .238, .216)], COAT2, GOLD, [], 12, .008)
for r in range(5):
    y = 1.04 - r * .06; a0, b0 = .162 + r * .0185, .137 + r * .0195; n = 20
    for i in range(n):
        d = (i + (r % 2) * .5) * 360 / n; p = at(y, a0, b0, -.004, d); q = np.array([p[0], 0, p[2]]); q /= np.linalg.norm(q); m = [COAT, RED, LACE, GLOW, COAT][r]; scale(p, (q[0] * .3, -1, q[2] * .3), q + V(0, .25, 0), tw(1 if p[0] > 0 else -1), m, .085, .034 + r * .0025)
# 용의 몸통: 허리를 비스듬히 감고 뒤로 흘러내린다. 마디마다 금테와 등지느러미
B = cr([V(-.1, 1.42, -.17), V(-.19, 1.26, -.08), V(-.2, 1.14, .08), V(-.04, 1.06, .2), V(.15, 1.03, .15), V(.23, 1.01, -.02), V(.17, .98, -.2), V(.02, .92, -.3), V(-.13, .78, -.36), V(-.12, .6, -.44), V(.03, .46, -.48), V(.1, .34, -.56)], 7); N = len(B)
def bw(p):
    if p[1] > 1.1: return torso(p)
    a, b = ss(1.02, .86, 0) if False else 1 - ss(.86, 1.02, p[1]), 1 - ss(.55, .82, p[1]); return {'hips': 1 - a, 'h1': a * (1 - b), 'h2': a * b}
rad = lambda i: .046 * (1 - .55 * max(0, i / N - .55) / .45) * min(1, .72 + i / 14)
M.add(tube(B, 1.0, 12, LACE, bw, taper=[rad(i) for i in range(N)]), sub=0)
for i in range(1, N - 1, 2):
    t = B[i + 1] - B[i - 1]; t /= np.linalg.norm(t); r = rad(i); o = np.array([B[i][0], 0, B[i][2]]); o /= max(1e-6, np.linalg.norm(o)); o -= t * o.dot(t); o /= np.linalg.norm(o); u = np.cross(t, o); w = lambda _p, q=bw(B[i]): q
    M.add(tube([B[i] + (o * math.cos(a) + u * math.sin(a)) * (r + .003) for a in np.linspace(0, 2 * pi, 17)], .0044, 5, [GOLD, COAT][i // 2 % 2], w, up=t), sub=0)
    for a in (-1, 0, 1): c = o * math.cos(a * .9) + u * math.sin(a * .9); scale(B[i] + c * (r + .004), t + c * .25, c, w, [GLOW, COAT][abs(a)], .034 + r * .3, r * .5)
    c = (u if u[1] > 0 else -u) + o * .5; c /= np.linalg.norm(c); leafp(M, B[i] + c * r, B[i] + c * (r + .042) + t * .024, w, RED, .013, o)
for k in range(5): d = V((k - 2) * .05, -.12 + abs(k - 2) * .015, -.08); leafp(M, B[-1], B[-1] + d, 'h2', [RED, GOLD, COAT][k % 3], .02, V(0, .5, 1))
# 어깨에 얹힌 용의 머리: 넓은 주둥이, 부릅뜬 눈, 금빛 뿔과 수염, 갈기
h = V(-.185, 1.505, -.01); F = V(-.3, .02, 1); F /= np.linalg.norm(F); U = V(-.2, 1, 0); U -= F * U.dot(F); U /= np.linalg.norm(U); S_ = np.cross(U, F); W = 'chest'; L = lambda x, y, z: h + (S_ * x + U * y + F * z) * 1.12
def loft(R, m):
    v, f = skin([np.array([L(math.sin(a) * w, y + math.cos(a) * q, z) for a in np.linspace(0, 2 * pi, 17)[:-1]]) for z, y, w, q in R], True, True, True); M.add(Part(v, outward(v, f), m, W), sub=1)
loft([(-.075, .005, .03, .03), (-.05, .01, .056, .052), (0, .014, .062, .056), (.05, .01, .05, .038), (.1, .008, .046, .026), (.128, .012, .036, .024), (.14, .012, .016, .012)], LACE); loft([(-.02, -.045, .04, .014), (.05, -.052, .042, .013), (.11, -.05, .032, .011), (.125, -.048, .012, .005)], LACE); loft([(-.02, -.026, .034, .012), (.06, -.03, .034, .012), (.105, -.03, .02, .008)], COAT)
for k in (1, -1):
    stud(M, L(.04 * k, .05, .035), S_ * k * .6 + U * .5 + F * .6, W, GOLD, .021, .01); stud(M, L(.045 * k, .055, .043), S_ * k * .6 + U * .5 + F * .6, W, BOOT, .01, .008); M.add(tube([L(.018 * k, .066, .05), L(.044 * k, .082, .036), L(.07 * k, .078, .006)], .0075, 6, GLOW, W), sub=0)
    stud(M, L(.02 * k, .035, .128), F + U * .5, W, RED, .012, .008); M.add(tube(cr([L(.03 * k, .06, -.01), L(.045 * k, .11, -.05), L(.04 * k, .155, -.062), L(.056 * k, .185, -.1)], 5), .0095, 7, GOLD, W), sub=0); M.add(tube([L(.042 * k, .12, -.054), L(.07 * k, .15, -.05)], .006, 6, GOLD, W), sub=0)
    M.add(tube(cr([L(.03 * k, .012, .13), L(.07 * k, .02, .15), L(.095 * k, -.03, .135), L(.115 * k, -.05, .16)], 5), .0036, 5, GOLD, W), sub=0)
    for i in range(3): b = L(.034 * k, -.02, .05 + i * .03); M.add(tube([b, b - U * .016], .0042, 5, SHIRT, W), sub=0)
    for i in range(5): a = -.5 + i * .42; b = L(.05 * k, .01 + .03 * math.sin(a), -.04); leafp(M, b, b + (S_ * k * .75 + U * math.sin(a) * 1.0 - F * .8) * (.075 + .012 * (i % 2)), W, [RED, GLOW, GOLD][i % 3], .018, U + F * .4)
for i in range(5): b = L(0, .06 - i * .004, .0 - i * .018); leafp(M, b, b + (U * 1 - F * .7) * (.06 - i * .004), W, [RED, GOLD][i % 2], .014, S_)
for i in range(4): b = L((i - 1.5) * .015, -.055, .1); leafp(M, b, b - U * .06 - F * .02, W, [LACE, RED][i % 2], .011, F)
# 허리띠와 노리개, 방울
belt(M, 1.085, .158, .132); buckle(M, (.03, 1.085, .15), torso, GOLD, (.036, .036, .012)); tassel(M, (.1, .9, .19), 'hips', RED, GOLD, .13, .015); chain(M, [V(.09, 1.06, .145), V(.1, .92, .19)], 'hips', GOLD, .008, .0026)
for d in (120, 240): p = at(.79, .25, .228, -.004, d); stud(M, p, (0, -1, 0), tw(1 if p[0] > 0 else -1), GOLD, .016, .024)
# 종아리에 끈을 감은 가벼운 신
boots(M, BOOT, GOLD, GOLD, .46, 4)
for s, k in (('L', 1), ('R', -1)): M.add(tube(hoop(LX * k, .7, .004, .086, .094), .0085, 6, RED, 'leg' + s, up=Y, flat=.6), sub=0); stud(M, (LX * k + .06 * k, .7, .08), (k, 0, 1), 'leg' + s, GOLD, .016, .01)
# 머리: 산호빛 끝의 단발, 양옆 고리 머리, 종이꽃과 방울 비녀
S = hair(M, 'part', .035, .012, 74, .014, 3, 13, .02)
for x in np.linspace(-.076, .076, 8): S([(x * .6, HB + .262, .074), (x * 1.0 + .012, HB + .214, .136), (x * 1.12 + .016, HB + .165, .147), (x * 1.16 + .01, HB + .132 + abs(x) * .16, .14)], .022, HAIR if abs(x) > .02 else HAIR2)
for k in (1, -1):
    S([(.078 * k, HB + .245, .048), (.122 * k, HB + .15, .076), (.128 * k, HB + .05, .084), (.112 * k, HB - .035, .1)], .028, HAIR); S([(.1 * k, HB + .04, .092), (.116 * k, HB - .02, .1), (.098 * k, HB - .075, .108)], .019, HAIR3)
    for i in range(5): a = .5 + i * .52; S([(math.sin(a) * .118 * k, HB + .06, .05 - math.cos(a - .5) * .0 - i * .036), (math.sin(a) * .124 * k, HB - .02, .035 - i * .038), (math.sin(a) * .11 * k, HB - .085, .035 - i * .036)], .025, HAIR3 if i % 2 else HAIR)
    c = V(.106 * k, HB + .222, -.05); A = V(.86 * k, .3, 0); A /= np.linalg.norm(A); T_ = V(0, 0, 1); Q = np.cross(T_, A); R = [c + A * .026 + (Q * math.cos(a) * -1.12 + T_ * math.sin(a)) * .046 for a in np.linspace(0, 2 * pi, 25)]
    M.add(tube(R, .02, 9, HAIR, 'head', up=A), sub=0); M.add(tube([p + A * .013 for p in R], .008, 6, HAIR3, 'head', up=A), sub=0); M.add(lathe([(0, -.012), (.03, -.01), (.034, .004), (.026, .014), (0, .016)], 14, c + A * .002, mat=GOLD, w='head'), sub=0, sharp=40)
    flower(M, c + A * .012 + V(0, .0, .045), (.5 * k, .3, 1), 'head', [LACE, RED][k > 0], GOLD, .03, 2, 6)
    for i in range(2): q = c + V(.03 * k, -.03, .055 - i * .03); chain(M, [q, q + V(.012 * k, -.075 - i * .02, 0)], 'head', GOLD, .006, .002); stud(M, q + V(.012 * k, -.085 - i * .02, 0), (0, -1, 0), 'head', [GLOW, RED][i], .01, .016)
ears(M, GOLD, .012)
save(M, 'thuyan', C)
