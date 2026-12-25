# 아누크(얼음 장수): 털 두른 흰 외투와 넓은 모자깃, 얼음집게와 얼음 조각, 두 갈래 땋은 머리. 실행: python anuk.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.18, 1.02, .0)), ('h1', 'head', (0, 1.6, .04)), ('h2', 'h1', (0, 1.42, .08))]))
C = colors(skin=(0xd8a07c, .3), hair=(0x20242e, .9), hair2=(0x15181f, .6), hair3=(0x5c7c98, .9), coat=(0xdce8ee, .1), coat2=(0x3c6c8c, .2), line=(0xa84838, .1), leath=(0x7c543c, .4), shirt=(0x4a5c6c, .1), pant=(0x44505c, .1), boot=(0xc8b8a4, .1), brass=(0xc8a868, 1), glove=(0x6c4a38, .4), steel=(0xa8bcc8, 1), belt=(0x4a3228, .4), sole=(0x1c1a1c, 0), red=(0xc85040, .2), glow=(0xb4f0ff, .8), gold=(0xe0c078, 1), lace=(0xf8f4ec, 0))
common(M, SHIRT, LINE, PANT, .5, False, GLOVE)
JK = [(1.49, .115, .1, -.012, 10), (1.44, .192, .142, -.01, 5), (1.34, .198, .168, -.004, 2), (1.23, .19, .164, -.004, 2), (1.12, .186, .158, -.004, 2), (1.02, .2, .168, -.004, 3), (.88, .222, .192, -.006, 6), (.76, .24, .212, -.008, 12)]
W = lambda p: torso(p) if p[1] > 1.0 else tw(1 if p[0] > 0 else -1)(p)
shell(M, JK, COAT, COAT2, W); arms(M, COAT, COAT2, 1.0, .018)
def fur(P, r, w, m=LACE, n=1):
    P = [V(*p) for p in P]; rd = random.Random(len(P)); L = len(P); M.add(tube(P, r, 7, m, w, up=Y), sub=1); mid = np.mean(P, 0)
    for i in range(0, L - 1, 2 if LOD else 1):
        for j in range(n + 1): p = P[i] + (P[i + 1] - P[i]) * rd.random(); d = p - mid; d[1] = rd.uniform(-.04, .05); d /= np.linalg.norm(d) + 1e-9; d += V(rd.uniform(-.4, .4), rd.uniform(-.7, .7), rd.uniform(-.4, .4)); strand(M, [p, p + d * r * .9, p + d * r * 1.75 + V(0, -.008, 0)], r * .55, m if (i + j) % 4 else COAT, w, up=V(0, 1, .1))
fur([at(.765, .244, .216, -.008, d) for d in np.linspace(8, 352, 31)], .028, W)
for s, k in (('L', 1), ('R', -1)): fur(hoop(AX * k, .995, -.024, .082, .09, 13), .02, 'fore' + s); fur(hoop(LX * k, .47, .0, .076, .083, 13), .02, lambda p, s=s: {'shin' + s: 1 - ss(.45, .57, p[1]), 'leg' + s: ss(.45, .57, p[1])})
# 앞섶의 무늬 띠와 단추
M.add(tube([at(y, a, b, z, 0, out=.008) for y, a, b, z, _ in JK], .022, 6, COAT2, W, flat=.3), sub=1)
for i in range(5): y = 1.36 - i * .11; c = at(y, .19 + (.02 if y < 1 else 0), .166 + (.01 if y < 1 else 0), -.004, 0, out=.018); M.add(tube([c + V(-.034, 0, -.004), c + V(.034, 0, -.004)], .009, 7, LEATH, W), sub=0); [M.add(tube([c + V(.024 * k, .008, 0), c + V(.05 * k, .012, -.01), c + V(.024 * k, -.008, 0)], .003, 4, GOLD, W), sub=0) for k in (1, -1)]
for y, a, b in ((.86, .226, .196), (.82, .232, .202)): M.add(tube([at(y, a, b, -.007, d, out=.008) for d in np.linspace(12, 348, 31)], .007, 5, LINE if y > .84 else COAT2, W, up=Y), sub=0)
for i in range(18): d = 18 + i * 19; c = at(.84, .229, .199, -.007, d, out=.01); q = rot('y', math.radians(d)) @ rot('z', pi / 4); M.add(boxp(c, (.02, .02, .006), GOLD if i % 2 else LINE, W, q), sub=0)
belt(M, 1.06, .194, .164, w=torso)
# 넓은 털 모자깃: 뒤로 젖힌 모자
fur(cr([(.06, 1.44, .15), (.17, 1.49, .07), (.2, 1.54, -.05), (.12, 1.57, -.17), (0, 1.58, -.2), (-.12, 1.57, -.17), (-.2, 1.54, -.05), (-.17, 1.49, .07), (-.06, 1.44, .15)], 3), .042, 'chest', LACE, 2)
v, f = skin([ring((0, y, z), a, b, 17, 2.1, *g(80), False) for y, a, b, z in [(1.56, .16, .13, -.05), (1.5, .17, .17, -.06), (1.42, .15, .19, -.05), (1.36, .1, .17, -.03)]], False); M.add(Part(v, [q[::-1] for q in f], COAT, 'chest'), solid=.014, inner=COAT2)
# 허리의 얼음집게와 얼음 조각
c = V(.225, .97, .01)
for k in (1, -1): M.add(tube(cr([c + V(.01, .05, .03 * k), c + V(.014, 0, 0), c + V(.016, -.07, -.045 * k), c + V(.014, -.15, -.02 * k)], 5), .008, 6, STEEL, 'bell'), sub=0)
stud(M, c + V(.02, 0, 0), (1, 0, 0), 'bell', BRASS, .013)
def ice(c, s, w, q): M.add(boxp(V(*c), (s, s * 1.1, s), GLOW, w, q), sub=0, bevel=s * .16, sharp=30)
ice(c + V(.016, -.16, 0), .062, 'bell', rot('y', .5) @ rot('x', .3))
for i, d in enumerate((-55, -80, -105)): p = at(1.0, .206, .174, -.004, d, out=.03); ice(p, .044 - i * .004, 'hips', rot('y', d) @ rot('z', .4)); M.add(tube([p + V(0, .02, 0), p + V(0, .06, 0)], .004, 4, LEATH, 'hips'), sub=0)
# 땋은 머리
S = hair(M, 'part', .03, .004, 91, -.02, 3, 15, .02)
for k in (1, -1):
    R0 = V(.1 * k, HB + .02, .03); hw = lambda p: (lambda u: {'h1': 1 - u, 'h2': u})(min(1, max(0, (HB - p[1]) / .3)))
    for i in range(7):
        c = R0 + V(.014 * k, -i * .046, .05 + .07 * min(1, i / 3)); r = .029 * (1 - i * .04)
        for q in (1, -1): S([c + V(r * .75 * q, .034, 0), c + V(r * 1.05 * q, .004, .012), c + V(-r * .2 * q, -.034, .004)], r * .72, HAIR if q > 0 else [HAIR3, HAIR2][i % 2], hw, up=V(0, 0, 1), tp=[.5, .8, 1, 1, .8])
    for j, m in enumerate((RED, GOLD, COAT2)): M.add(tube(hoop(*(R0 + V(.014 * k, -.315 - j * .014, .12)), .019, .019, 11), .008, 6, m, hw, up=Y), sub=0)
    e = R0 + V(.014 * k, -.35, .12)
    for q in (-1, 0, 1): S([e, e + V(.014 * q, -.03, .004), e + V(.018 * q, -.06, 0)], .013, HAIR, hw, up=V(0, 0, 1))
M.add(tube([(math.sin(a) * .109, HB + .2, math.cos(a) * .128 - .002) for a in np.linspace(0, 2 * pi, 27)], .013, 6, COAT2, 'head', up=Y, flat=.45), sub=1)
for i in range(16): a = i * 2 * pi / 16; M.add(boxp((math.sin(a) * .117, HB + .2, math.cos(a) * .137 - .002), (.013, .013, .005), GOLD if i % 2 else RED, 'head', rot('y', a) @ rot('z', pi / 4)), sub=0)
for k in (1, -1): stud(M, (.1 * k, HB + .05, .004), (k, 0, .1), 'head', GLOW, .012)
save(M, 'anuk', C)
