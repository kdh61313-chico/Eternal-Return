# 이졸데(곤충 표본사): 청흑빛 턱선 단발에 더듬이 모양 머리핀과 외알 안경, 먹청색 몸판에 은 핀을 줄지어 꽂은 가슴띠, 눈꼴 무늬가 있는 나방 날개 망토, 겹겹이 짧은 치마, 허리의 유리 표본병과 표본 상자. 실행: python isolde.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.2, .98, .03)), ('h1', 'chest', (0, 1.4, -.14)), ('h2', 'h1', (0, 1.0, -.24))]))
C = colors(skin=(0xf4dccc, .4), hair=(0x24344c, 1), hair2=(0x101824, .9), hair3=(0x4c7c9c, 1), coat=(0x283458, .4), coat2=(0x7c94d8, .4), line=(0xc8d0e8, .8), leath=(0x4c3438, .7), shirt=(0xe8e8f0, 0), pant=(0x1c1c2c, .3), boot=(0x201c2c, .9), brass=(0xb8a070, 1), glove=(0x2c2c44, .5), steel=(0xc8d0dc, 1), belt=(0x3c2c34, .7), sole=(0x0e0e14, 0), red=(0xa04c78, .4), glow=(0x9cc4ff, .7), gold=(0xd8bc80, 1), lace=(0xf0f0f8, .1))
common(M, SHIRT, GLOVE, PANT, .54, True, GLOVE)
JK = [(1.515, .063, .06, -.014), (1.475, .112, .094, -.012), (1.42, .157, .13, -.006), (1.34, .166, .15, -.002), (1.25, .15, .136, -.002), (1.17, .136, .12, -.003), (1.08, .149, .126, -.003), (1.03, .163, .138, -.004)]
v, f = skin([ring((0, y, z), a, b, 30, 2.2) for y, a, b, z in JK], True); M.add(Part(v, outward(v, f), COAT, torso), sub=1)
X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1])); P = lambda y, d, o=.012: at(y, X(y, 1), X(y, 2), X(y, 3), d, out=o)
# 앞섶: 밝은 속옷 깃과 매듭 끈
R_ = [np.array([P(1.47 * (1 - t) + 1.2 * t, d, .011) for d in np.linspace(-24 + 22 * t, 24 - 22 * t, 13)]) for t in np.linspace(0, 1, 8)]; vs = np.concatenate(R_)
M.add(Part(vs, [(i * 13 + j, (i + 1) * 13 + j, (i + 1) * 13 + j + 1, i * 13 + j + 1)[::-1] for i in range(7) for j in range(12)], SHIRT, torso), solid=.007, inner=COAT, sub=1)
for e in (0, -1): M.add(tube(cr([r[e] + V(0, 0, .004) for r in R_], 3), .006, 6, LINE, torso), sub=0)
for i in range(4): y = 1.18 - i * .036; [M.add(tube([P(y + .014 * k, -13, .013), P(y - .014 * k, 13, .013)], .0036, 5, LINE, torso), sub=0) for k in (1, -1)]
bow(M, P(1.455, 0, .03), 'chest', RED, .046, GOLD, (0, .1, 1), 1.3)
# 은 핀을 줄지어 꽂은 가슴띠
SB = [P(1.45 - .34 * u, 42 - 92 * u, .02) for u in np.linspace(0, 1, 21)]; BB = [P(1.45 - .34 * u, 42 + 268 * u, .018) for u in np.linspace(0, 1, 31)]
for P_ in (SB, BB): M.add(tube(P_, .026, 8, LEATH, torso, up=V(0, .8, .6), flat=.24), sub=1)
for i in range(3, 19, 2): p = SB[i]; n = V(p[0], 0, p[2] + .02); n = n / np.linalg.norm(n); M.add(tube([p + n * .012 - Y * .03, p + n * .014 + Y * .034], .0026, 5, STEEL, torso), sub=0); stud(M, p + n * .014 + Y * .036, Y, torso, [GLOW, RED, GOLD, COAT2][(i // 2) % 4], .0075, .009)
collar(M, COAT, LINE, .06, 24); arms(M, COAT, LINE, 1.06, .018, COAT2); puff(M, COAT, LINE)
for y, m, q in ((1.12, LINE, .005), (1.095, COAT2, .008)): sleeve(M, y, m, .08, .005, q, 7)
# 나방 날개 망토: 좌우 두 장, 아래로 갈수록 뾰족하고 눈꼴 무늬가 있다
hw = lambda p: {'chest': ss(1.08, 1.36, p[1]), 'h1': (1 - ss(1.08, 1.36, p[1])) * ss(.72, .98, p[1]), 'h2': 1 - ss(.72, .98, p[1])}
for k in (1, -1):
    rows = []
    for t in np.linspace(0, 1, 15):
        y = 1.47 - .82 * t; w = .1 + .3 * math.sin(min(1, t * 1.25) * pi * .62) * (1 - .55 * max(0, t - .72) / .28)
        rows.append(np.array([V((.012 + w * u) * k, y - .1 * u * (1 - t) - .1 * math.sin(u * pi) * t + .06 * u * u * t, -.115 - .15 * t + .1 * u * u + .012 * math.sin(u * 14)) for u in np.linspace(0, 1, 17)]))
    v, f = skin(rows, False); f = [q[::-1] for q in f] if k > 0 else f
    M.add(Part(v, f, COAT2, hw), solid=.009, inner=COAT); M.add(tube(cr([r[-1] for r in rows], 3), .0075, 6, LINE, hw), sub=0); M.add(tube(list(rows[-1]), .0065, 6, LINE, hw, up=Y), sub=0)
    for u in (4, 8, 12): M.add(tube(cr([rows[i][u] + V(0, 0, -.007) for i in range(1, 15)], 2), .0035, 5, LINE, hw), sub=0)
    for i, r in ((4, .7), (10, 1)):
        c = rows[i][9] + V(0, 0, -.014)
        for q, m, h in ((.07, COAT, .004), (.05, RED, .007), (.032, GOLD, .01), (.018, GLOW, .013)): stud(M, c, (0, 0, -1), hw, m, q * r, h)
    for q in range(9): e = rows[-1][1 + q * 2 if q < 8 else 16]; tassel(M, e, hw, COAT2, LINE, .03, .006) if q % 2 else None
fur = [V(math.sin(a) * .135, 1.475 + .014 * math.cos(a * 2), math.cos(a) * .105 - .018) for a in np.linspace(.6, 2 * pi - .6, 23)]
for i, p in enumerate(fur): n = V(p[0], .02, p[2]); n = n / np.linalg.norm(n); strand(M, [p, p + n * .035 + Y * .008, p + n * .06 - Y * .03], .022, [LACE, COAT2, LACE][i % 3], 'chest')
# 겹치마
skirt(M, [(1.08, .154, .128), (.98, .2, .174), (.86, .238, .216), (.76, .258, .24)], COAT, LINE, [], 14, .016, RED); skirt(M, [(1.075, .16, .134), (1.0, .2, .176), (.92, .226, .204)], COAT2, LINE, [], 10, .014, COAT)
belt(M, 1.07, .172, .146); buckle(M, (0, 1.07, .162), torso, GOLD, (.05, .044, .013)); stud(M, (0, 1.07, .172), (0, 0, 1), torso, GLOW, .013, .008)
# 허리의 유리 표본병과 표본 상자
c = V(.24, .9, .06); M.add(lathe([(0, -.055), (.034, -.053), (.037, -.02), (.037, .03), (.024, .045), (.024, .056), (0, .056)], 16, c, mat=GLOW, w='bell'), sub=1); M.add(lathe([(0, .054), (.027, .054), (.027, .08), (0, .082)], 12, c, mat=LEATH, w='bell'), sub=0)
for q in (-.05, .034): M.add(tube(hoop(c[0], c[1] + q, c[2], .039, .039), .0045, 5, GOLD, 'bell', up=Y), sub=0)
for k in (1, -1): leafp(M, c + V(.038, 0, .006), c + V(.044, .028, .006 + .03 * k), 'bell', RED, .014, (1, 0, 0))
chain(M, [V(.17, 1.06, .03), V(.215, 1.02, .05), c + Y * .085], 'hips', GOLD, .009, .003)
pouch(M, V(-.2, .95, .05), LEATH, LEATH, GOLD, (.1, .1, .05), 'hips', -1.2)
for k in (1, -1): leafp(M, V(-.232, .945, .062), V(-.236, .975 , .062 + .03 * k), 'hips', GLOW, .014, (-1, 0, .3))
boots(M, BOOT, COAT2, LINE, .54, 6); garter = [bow(M, V(LX * k, .56, .088), 'leg' + s, RED, .026, GOLD, (0, 0, 1), 1) for s, k in (('L', 1), ('R', -1))]
# 머리: 안으로 말린 턱선 단발, 일자 앞머리, 더듬이 머리핀, 외알 안경
S = hair(M, 'part', .0, .0, 30, .03, 5, 17, .02)
for k in (1, -1):
    S([(.1 * k, HB + .2, .05), (.138 * k, HB + .07, .07), (.142 * k, HB - .05, .078), (.118 * k, HB - .125, .096), (.094 * k, HB - .13, .108)], .024, HAIR); S([(.118 * k, HB + .14, .04), (.148 * k, HB - .02, .052), (.124 * k, HB - .12, .076)], .012, HAIR3)
    q = cr([V(.055 * k, HB + .2, .09), V(.085 * k, HB + .29, .1), V(.15 * k, HB + .335, .07), V(.205 * k, HB + .31, .03)], 6); M.add(tube(q, .0045, 6, GOLD, 'head'), sub=0)
    for i in range(3, len(q) - 1): d = (q[i + 1] - q[i]); [leafp(M, q[i], q[i] + V(.008 * k, .026 * s_ * (1 - i / 26), .012), 'head', [COAT2, LINE][i % 2], .005, (0, 0, 1)) for s_ in (1, -1)]
    stud(M, q[-1], (k, 0, 0), 'head', GLOW, .011, .01)
M.add(tube([V(math.sin(a) * .1, HB + .2 + .012 * math.cos(a), .02 + math.cos(a) * .118) for a in np.linspace(-1.3, 1.3, 21)], .0085, 6, RED, 'head', up=Y), sub=0)
c = V(.047, HB + .062, .136); M.add(tube([c + V(math.sin(a) * .032, math.cos(a) * .032, -abs(math.sin(a)) * .006) for a in np.linspace(0, 2 * pi, 25)], .0036, 6, GOLD, 'head', up=V(0, 0, 1)), sub=0); chain(M, cr([c + V(.032, -.008, -.004), V(.105, HB - .03, .1), V(.13, HB + .03, .02)], 6), 'head', GOLD, .005, .0016)
ears(M, GLOW, .012)
save(M, 'isolde', C)
