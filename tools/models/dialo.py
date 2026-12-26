# 디알로(그물 어부): 어깨에 걸친 그물과 찌, 물빛 허리 천, 짧게 땋아 뒤로 넘긴 머리. 실행: python dialo.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (-.18, 1.02, .05)), ('h1', 'head', (0, 1.78, -.13)), ('h2', 'h1', (0, 1.6, -.17))]))
C = colors(skin=(0x85543c, .5), hair=(0x3a2a28, .8), hair2=(0x241818, .5), hair3=(0x3cb8a4, .8), coat=(0xf0e2c0, .1), coat2=(0x1f8c84, .2), line=(0xf08848, .3), leath=(0x8c6040, .4), shirt=(0x243c48, 0), pant=(0x2c4c58, .1), boot=(0x6c4830, .5), brass=(0xd8a850, 1), glove=(0x85543c, .4), steel=(0xb4c4c8, 1), belt=(0x5c3a24, .5), sole=(0x16110e, 0), red=(0xe86040, .3), glow=(0x9cf4e4, 0), gold=(0xf0c05c, 1), lace=(0xe8e4d0, 0))
common(M, SHIRT, LEATH, PANT, .3, False, GLOVE)
JK = [(1.46, .132, .102, -.012, 46), (1.41, .17, .128, -.01, 42), (1.32, .174, .15, -.004, 38), (1.2, .162, .138, -.004, 36), (1.1, .158, .132, -.004, 36)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .006, out=.007); boots(M, BOOT, LINE, GOLD, .3, 1)
# 물결 무늬 허리 천
for k in (1, -1):
    SK = [(1.07, .162, .134, -.004, (0, 180)), (.95, .196, .166, -.006, (0, 180)), (.83, .222, .192, -.01, (0, 180)), (.7, .238, .21, -.012, (0, 180))]; frill(M, SK, tw(k), COAT2, k, 6, .013, .008, LINE)
    for y, a, b, m in ((.89, .209, .179, COAT), (.85, .217, .187, LINE), (.75, .232, .203, COAT)): M.add(tube([at(y + .008 * math.sin(d / 180 * 10 * pi), a, b, -.01, d * k, out=.017) for d in np.linspace(2, 178, 41)], .0075, 5, m, tw(k), up=Y), sub=0)
for y in (1.05, 1.078): cord(M, [at(y, .163, .135, -.004, d, out=.008) for d in np.linspace(0, 360, 29)], torso, BELT if y < 1.06 else LINE, .013, 2)
# 어깨에서 허리로 두른 그물
g0 = [cr([V(-.185, 1.08 + o, .06), V(-.06 - o * .2, 1.24 + o * .7, .165), V(.1, 1.38 + o * .4, .152), V(.205, 1.49 + o * .1, .02), V(.13, 1.4 + o * .4, -.145), V(-.04, 1.22 + o * .7, -.17), V(-.19, 1.07 + o, -.06)], 6) for o in (-.075, -.025, .025, .075)]
for i, P in enumerate(g0): M.add(tube([p + V(p[0], 0, p[2]) / (np.linalg.norm([p[0], 0, p[2]]) + 1e-9) * .014 for p in P], .0075 if i in (0, 3) else .0045, 5, LACE if i in (1, 2) else LEATH, torso), sub=0)
for i in range(3):
    A, B_ = g0[i], g0[i + 1]
    for j in range(len(A) - 1):
        for a, b in ((A[j], B_[j + 1]), (B_[j], A[j + 1])): f_ = lambda p: p + V(p[0], 0, p[2]) / (np.linalg.norm([p[0], 0, p[2]]) + 1e-9) * .014; M.add(tube([f_(a), f_(b)], .0038, 4, LACE, torso), sub=0)
for j in range(3, len(g0[0]) - 1, 5): p = g0[0][j]; n = V(p[0], 0, p[2]); n /= np.linalg.norm(n); M.add(lathe([(0, -.022), (.015, -.014), (.018, 0), (.015, .014), (0, .022)], 10, p + n * .024 - Y * .012, mat=RED if j % 2 else GOLD, w=torso), sub=1)
for s, k in (('L', 1), ('R', -1)):
    for y, r, m in ((1.33, .063, GOLD), (1.305, .063, COAT2), (1.05, .054, LEATH), (1.025, .053, COAT2), (1.0, .052, LEATH)): M.add(tube(hoop(AX * k, y, -.015, r, r * 1.06), .011, 6, m, ('arm' if y > 1.2 else 'fore') + s, up=Y), sub=0)
# 허리의 물고기 바구니
c = V(-.225, .93, .04); M.add(lathe([(0, -.1), (.048, -.095), (.066, -.05), (.056, .02), (.044, .045), (.052, .062), (.04, .062), (0, .04)], 14, c, mat=LEATH, w='bell'), sub=1)
for y, r in ((-.07, .06), (-.035, .067), (.0, .062), (.05, .051)): cord(M, [c + V(math.sin(a) * r, y, math.cos(a) * r) for a in np.linspace(0, 2 * pi, 15)], 'bell', BELT if y < .04 else LINE, .006, 2)
for i, x in enumerate((-.014, .016)): M.add(tube([c + V(x, .03, 0), c + V(x * 1.6, .09, .006), c + V(x * 1.9, .108, .006)], .018, 6, STEEL if i else GLOW, 'bell', flat=.45, taper=[1, .7, .2]), sub=1); M.add(tube([c + V(x * 1.9, .1, .006), c + V(x * 2.4, .14, .006)], .02, 4, STEEL if i else GLOW, 'bell', flat=.2, taper=[.3, 1.2]), sub=0)
for i in range(7): a = (i - 3) * .3; p = V(math.sin(a) * .1, 1.47 - math.cos(a) * .035, .03 + math.cos(a) * .082); stud(M, p, (math.sin(a), .1, math.cos(a)), torso, [LACE, COAT2, GOLD, RED, GOLD, COAT2, LACE][i], .014, .012)
# 촘촘히 땋아 뒤로 넘긴 머리
head(M); cap(M, .035)
for i in range(9):
    a = (i - 4) * .3; P = [skull(y, a * (1 - .2 * u), .013) for u, y in ((0, .2), (.35, .25))] + [V(math.sin(a) * .088, HB + .283 - .05 * math.sin(a) ** 2, .02), V(math.sin(a) * .092, HB + .272 - .07 * math.sin(a) ** 2, -.06), V(math.sin(a) * .07, HB + .212 - .03 * math.sin(a) ** 2, -.128), V(math.sin(a) * .04, HB + .15, -.157)]; cord(M, P, 'head', HAIR if i % 2 else HAIR2, .0145, 3)
for i in range(7): a = i * 2 * pi / 7; o = V(math.cos(a) * .026, 0, math.sin(a) * .02); P = [V(0, HB + .15, -.155) + o * .5, V(0, HB + .08, -.2) + o * 1.2, V(0, HB - .04 - .015 * (i % 3), -.21) + o * 1.6]; cord(M, P, lambda p: {'h1': 1} if p[1] > HB + .02 else {'h1': .4, 'h2': .6}, HAIR, .0125, 4); stud(M, P[-1], (0, -1, 0), 'h2', [HAIR3, GOLD, RED][i % 3], .013, .014)
M.add(tube([V(0, HB + .14, -.166) + V(math.cos(a) * .036, math.sin(a) * .02, math.sin(a) * .03) for a in np.linspace(0, 2 * pi, 17)], .012, 6, RED, 'head', up=V(0, .4, 1)), sub=1)
ears(M, GOLD, .015)
# 3.1에서 더한 파츠
# 물빛 머릿수건, 조개 목걸이, 어깨에 멘 뜰채 그물추와 갈고리
B = [V(math.sin(a) * .117, HB + .2 + .012 * math.cos(a), math.cos(a) * .142 - .004) for a in np.linspace(0, 2 * pi, 37)[:-1]]; M.add(loop(B, .009, .023, COAT2, 'head'), sub=1); [M.add(loop([p + V(p[0], 0, p[2]) * .05 + Y * h for p in B], .004, .004, m, 'head', 5), sub=0) for h, m in ((.019, LINE), (-.019, LINE))]
for i in range(9): a = (i - 4) * .3; stud(M, V(math.sin(a) * .125, HB + .2 + .012 * math.cos(a), math.cos(a) * .151 - .004), (math.sin(a), 0, math.cos(a)), 'head', [GOLD, LACE][i % 2], .009, .004)
for k in (1, -1): M.add(tube(cr([V(-.09, HB + .19, -.1), V(-.125, HB + .13, -.13 - .02 * k), V(-.12 - .02 * k, HB + .04, -.14), V(-.14, HB - .05, -.13 - .03 * k)], 5), .02, 6, COAT2, 'h1', flat=.25, taper=[.6 + .5 * i / 15 for i in range(16)]), sub=1)
for i in range(5):
    a = (i - 2) * .26; p = V(math.sin(a) * .13, 1.4 - math.cos(a) * .03, .06 + math.cos(a) * .085)
    M.add(tube([p + V(math.sin(b) * .017 * u, -.02 * u * math.cos(b) - .004, .012 * (1 - u)) for b in (-.9,) for u in (0, 1)], .003, 4, GOLD, 'chest'), sub=0); [M.add(tube([p + Y * .012, p + V(math.sin(b) * .019, -math.cos(b) * .024, .006)], .0058, 5, LACE if i % 2 == 0 else LINE, 'chest', taper=[.5, 1.2]), sub=0) for b in np.linspace(-.9, .9, 5)]
M.add(tube([V(math.sin(a) * .13, 1.418 - math.cos(a) * .03, .062 + math.cos(a) * .083) for a in np.linspace(-.95, .95, 15)], .004, 5, LEATH, 'chest'), sub=0)
for k in (1, -1): S_ = [V(.09 * k, HB + .13, .062), V(.1 * k, HB + .06, .058), V(.09 * k, HB + .012, .08)]; strand(M, S_, .016, HAIR, 'head', flat=.4)
strand(M, [V(0, HB + .014, .124), V(0, HB - .01, .128), V(0, HB - .034, .12)], .02, HAIR, 'head'); pouch(M, (.2, .97, .04), LEATH, COAT2, GOLD, (.075, .09, .05), 'hips', 1.2)
save(M, 'dialo', C)
