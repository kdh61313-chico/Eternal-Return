# 텐진(산악 안내인): 누빈 붉은 겉옷과 털깃, 감아 멘 밧줄, 하켄과 고리, 오색 줄무늬 허리천, 두건. 실행: python tenzin.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (-.18, 1.02, .03)), ('h1', 'head', (0, 1.76, -.13)), ('h2', 'h1', (0, 1.62, -.19))]))
C = colors(skin=(0xc88c68, .4), hair=(0x2a2024, .7), hair2=(0x1a1418, .5), hair3=(0x8a5444, .8), coat=(0xc04830, .2), coat2=(0x2c4458, .2), line=(0xf0b848, .2), leath=(0x7a5034, .5), shirt=(0xe8dcc8, 0), pant=(0x3c444c, .2), boot=(0x5a3c28, .6), brass=(0xdcae54, 1), glove=(0x3c3c44, .5), steel=(0xb0bcc4, 1), belt=(0x33261e, .5), sole=(0x18130f, 0), red=(0xe0683c, .2), glow=(0xc8f0f4, .5), gold=(0xecc060, 1), lace=(0xf6ecd8, 0))
common(M, SHIRT, LEATH, PANT, .42, False, GLOVE)
# 누빔: 가로 골이 진 윗옷
R = [(1.47, .125, .1, -.012, 20)]
for i in range(6): y = 1.44 - i * .066; b = [(.172, .128), (.188, .16), (.18, .16), (.168, .148), (.162, .138), (.176, .148)][i]; R += [(y, b[0], b[1], -.006, 10 - i), (y - .033, b[0] + .017, b[1] + .016, -.006, 9 - i), (y - .06, b[0] + .002, b[1] + .002, -.006, 9 - i)]
shell(M, R, COAT, COAT, n=25); M.add(tube([at(q[0], q[1], q[2], q[3], 1, out=.004) for q in R], .013, 6, COAT2, torso, flat=.4), sub=0)
for s, k in (('L', 1), ('R', -1)):
    aw = lambda p, s=s: {'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: ss(1.09, 1.23, p[1]) * (1 - ss(1.4, 1.5, p[1]) * .5), 'fore' + s: 1 - ss(1.09, 1.23, p[1])}; Q = [(1.495, .03, -.05), (1.475, .064, -.028)]
    for i in range(6): y = 1.44 - i * .064; Q += [(y, .07, -.004), (y - .032, .084, 0), (y - .057, .069, 0)]
    v, f = skin([ring((AX * k + d * k, y, -.015), a, a * 1.06, 16, 2.1) for y, a, d in Q], True, True, True); M.add(Part(v, outward(v, f), [COAT2 if np.mean([v[i][1] for i in q]) > 1.375 else COAT for q in f], aw)); M.add(tube(hoop(AX * k, 1.06, -.015, .066, .07), .011, 6, LINE, aw, up=Y), sub=0)
cuffs(M, LEATH, LINE, STEEL, 1.05, .955); boots(M, LEATH, LINE, STEEL, .42, 3)
for s, k in (('L', 1), ('R', -1)):
    for i in range(4): z = -.03 + i * .04; M.add(lathe([(0, -.028), (.006, -.004), (0, 0)], 6, (LX * k + (.032 if i % 2 else -.032), .008, z), mat=STEEL, w='foot' + s), sub=0)
# 털깃
rd = random.Random(4); P = cr([(.05, 1.45, .135), (.13, 1.485, .08), (.15, 1.53, -.02), (.09, 1.555, -.12), (0, 1.56, -.14), (-.09, 1.555, -.12), (-.15, 1.53, -.02), (-.13, 1.485, .08), (-.05, 1.45, .135)], 3); M.add(tube(P, .032, 7, LACE, 'chest', up=Y), sub=1)
for p in P[:: 2 if LOD else 1]:
    for j in range(2): d = p - V(0, 1.5, 0); d /= np.linalg.norm(d); d += V(rd.uniform(-.5, .5), rd.uniform(-.6, .7), rd.uniform(-.5, .5)); strand(M, [p, p + d * .03, p + d * .058], .017, LACE if j else LEATH, 'chest', up=V(0, 1, .1))
# 오색 줄무늬 허리천
for k in (1, -1):
    for i, m in enumerate((LINE, COAT2, COAT, LACE, RED)):
        d0, d1 = 30 + i * 13, 44 + i * 13; v, f = skin([[at(y, a, b, -.01, (d0 + (d1 - d0) * j / 3) * k, out=.012) for j in range(4)] for y, a, b in ((1.04, .168, .138), (.9, .206, .176), (.76, .236, .206), (.66, .25, .22))], False); M.add(Part(v, f if k < 0 else [q[::-1] for q in f], m, tw(k)), solid=.009, inner=BELT)
        tassel(M, at(.66, .25, .22, -.01, (d0 + d1) / 2 * k, out=.012), tw(k), m, GOLD, .04, .01)
belt(M, 1.05, .172, .142, w=torso)
# 어깨에 비스듬히 감아 멘 밧줄
for d in range(4): cord(M, [(.13 + d * .016, 1.505 - d * .004, .02), (.13 + d * .016, 1.4, .165 + d * .004), (.02 + d * .014, 1.24 - d * .012, .19), (-.12 + d * .01, 1.1 - d * .014, .15), (-.19, 1.06 - d * .014, .0), (-.1 + d * .01, 1.14 - d * .012, -.16), (.04 + d * .014, 1.32, -.185), (.12 + d * .016, 1.46, -.12), (.13 + d * .016, 1.505 - d * .004, .02)], torso, [LACE, LINE][d % 2], .0125, 3 if LOD else 5)
# 허리의 하켄과 고리
def biner(c, w, s, m, q=np.eye(3)): M.add(tube([V(*c) + q @ V(math.sin(a) * s * .55, math.cos(a) * s, 0) for a in np.linspace(0, 2 * pi, 15)], .0055, 6, m, w), sub=0)
c = V(-.225, .96, .05); biner(c, 'bell', .038, STEEL, rot('y', 1.2)); biner(c + V(0, -.06, .01), 'bell', .034, LINE, rot('y', .6))
for i in range(4): p = c + V(-.004, -.1, -.03 + i * .022); M.add(tube([p, p + V(-.004, -.1 - .015 * (i % 2), 0)], .009, 5, STEEL, 'bell', taper=[1, .25], flat=.5), sub=0); M.add(tube([p + V(0, math.cos(a) * .012 + .008, math.sin(a) * .012) for a in np.linspace(0, 2 * pi, 9)], .004, 4, STEEL, 'bell', up=V(1, 0, 0)), sub=0)
c = V(.21, .95, -.03); M.add(lathe([(0, -.07), (.036, -.066), (.04, -.04), (.04, .03), (.02, .05), (.02, .066), (0, .068)], 16, c, mat=COAT2, w='hips'), sub=0, sharp=45); M.add(tube(hoop(c[0], .935, c[2], .041, .041), .005, 5, LINE, 'hips', up=Y), sub=0)
# 뒤로 짧게 묶은 머리, 두건, 고글
S = hair(M, 'spike', .05, .008, 121, .05, 3, 16, .05); T0 = V(0, HB + .17, -.14); tress(M, T0, [(0, HB + .17, -.21), (.02, HB + .08, -.24), (0, HB - .03, -.22)], .028, 6, .02, 31); M.add(tube([T0 + V(math.sin(a) * .028, math.cos(a) * .028, -.012) for a in np.linspace(0, 2 * pi, 13)], .01, 6, LINE, 'h1'), sub=0)
for i, (y, m) in enumerate(((.196, COAT), (.213, LINE), (.23, COAT2))): M.add(tube([(math.sin(a) * (.112 - i * .003), HB + y, math.cos(a) * (.132 - i * .004) - .003) for a in np.linspace(0, 2 * pi, 27)], .0125, 6, m, 'head', up=Y, flat=.5), sub=1)
for k in (1, -1): M.add(tube(cr([(.02 * k, HB + .212, -.135), (.05 * k, HB + .16, -.17), (.075 * k, HB + .06, -.19), (.06 * k, HB - .04, -.2)], 4), .015, 6, COAT if k > 0 else LINE, 'h1', flat=.25), sub=1)
q = rot('x', -.5); c = V(0, HB + .262, .092); z = lathe([(.05, 0), (.058, .004), (.058, .02), (.048, .025), (.046, .014)], 22, axis='z', mat=BELT, w='head'); z.v = (z.v * V(1.35, .72, 1)) @ q.T + c; M.add(z, sub=0, sharp=40); z = lathe([(0, .014), (.048, .014), (.03, .024), (0, .028)], 22, axis='z', mat=GLOW, w='head'); z.v = (z.v * V(1.35, .72, 1)) @ q.T + c; M.add(z, sub=1)
stud(M, (.1, HB + .05, .002), (1, 0, .1), 'head', COAT2, .011); stud(M, (-.1, HB + .05, .002), (-1, 0, .1), 'head', COAT2, .011)
save(M, 'tenzin', C)
