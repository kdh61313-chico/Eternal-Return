# 차유리(유리공예가): 분홍에서 하늘빛으로 바뀌는 긴 머리, 가죽 앞치마, 유리 조각을 꿰맨 치맛자락. 실행: python yuri.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.18, 1.0, -.03)), ('h1', 'head', (0, 1.8, -.12)), ('h2', 'h1', (0, 1.6, -.19))]))
C = colors(skin=(0xfadcc8, .3), hair=(0xf0a0b8, .7), hair2=(0xc86a90, .5), hair3=(0xa8e4f4, 1), coat=(0x46324c, .2), coat2=(0x6a4a70, .2), line=(0xf0b8c8, .3), leath=(0x7c4c38, .5), shirt=(0xfaf2ee, 0), pant=(0x3a2c40, .1), boot=(0x5c3838, .7), brass=(0xe8b888, 1), glove=(0x8a5440, .4), steel=(0xb8d8e4, 1), belt=(0x4c2e28, .5), sole=(0x201618, 0), red=(0xff7aa0, 1), glow=(0xa0f0ff, .6), gold=(0xf0c898, 1), lace=(0xfff6f2, 0))
common(M, SHIRT, LINE, PANT, .56, True, SKIN)
JK = [(1.46, .145, .11, -.01, 40), (1.42, .17, .128, -.01, 30), (1.34, .168, .15, -.004, 22), (1.26, .152, .134, -.004, 20), (1.17, .132, .108, -.004, 20), (1.09, .134, .106, -.004, 20), (1.05, .15, .118, -.004, 20)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .004, out=.006)
arms(M, SHIRT, LACE, 1.0, .028, LINE)
# 유리 조각 치맛자락 두 겹과 레이스
for k in (1, -1):
    frill(M, [(1.05, .152, .12, -.004, (24, 178)), (.95, .2, .168, -.006, (22, 178)), (.84, .244, .212, -.01, (22, 178)), (.75, .27, .238, -.013, (24, 178))], tw(k), LACE, k, 9, .014, .006)
    frill(M, [(1.06, .156, .124, -.004, (26, 178)), (.97, .204, .17, -.006, (28, 178)), (.87, .25, .216, -.01, (32, 178)), (.81, .27, .236, -.012, (36, 178))], tw(k), COAT, k, 7, .013, .007, LINE)
    for i, d in enumerate(range(42, 176, 19)):
        c = at(.835, .268, .234, -.012, d * k, out=.02); a = math.radians(d) * k; q = rot('y', a) @ rot('x', .2) @ rot('z', (-1) ** i * .3); m = [GLOW, RED, STEEL, LINE][i % 4]; h = .05 + (i % 3) * .014
        M.add(Part(np.array([c + q @ V(0, h, 0), c + q @ V(.02, .006, 0), c + q @ V(.004, -h * .7, 0), c + q @ V(-.018, -.008, 0), c + q @ V(0, 0, .011)]), [(0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0), (0, 1, 2, 3)], m, tw(k)), sub=0)
# 가죽 앞치마
AP = [(1.36, .062, .152, 0), (1.24, .076, .142, 0), (1.12, .088, .122, 0), (1.03, .11, .146, 0), (.9, .13, .2, 0), (.78, .136, .232, 0), (.7, .12, .244, 0)]
v = np.array([V(x * w, y, z - .28 * (x * w) ** 2 / .1) for y, w, z, _ in AP for x in np.linspace(-1, 1, 7)]); f = [(i * 7 + j, (i + 1) * 7 + j, (i + 1) * 7 + j + 1, i * 7 + j + 1) for i in range(len(AP) - 1) for j in range(6)]
aw = lambda p: torso(p) if p[1] > 1.0 else {'hips': ss(.72, 1.0, p[1]), 'cfL': (1 - ss(.72, 1.0, p[1])) * .5, 'cfR': (1 - ss(.72, 1.0, p[1])) * .5}
M.add(Part(v, f, LEATH, aw), solid=.012, inner=BELT)
for k in (1, -1): M.add(tube(cr([(k * w, y, z - .28 * w * w / .1 + .008) for y, w, z, _ in AP], 2), .0045, 5, GOLD, aw), sub=0); M.add(tube(cr([(.06 * k, 1.36, .15), (.082 * k, 1.43, .12), (.085 * k, 1.49, .05), (.06 * k, 1.5, -.05)], 4), .013, 6, LEATH, torso, flat=.3), sub=1)
for x, m, l in ((-.05, STEEL, .11), (-.02, BRASS, .13), (.012, STEEL, .1), (.044, LEATH, .12)): M.add(tube([(x, .97, .18), (x * 1.05, .97 + l * .6, .162), (x * 1.08, .97 + l, .16)], .006, 6, m, 'hips'), sub=0)
M.add(boxp((0, .955, .19), (.15, .07, .018), BELT, 'hips', rot('x', -.3)), sub=0, bevel=.007, sharp=45); belt(M, 1.075, .152, .122, w=torso)
cuffs(M, LEATH, GOLD, RED, .985, .93); boots(M, BOOT, LINE, GOLD, .52, 3)
# 목걸이: 유리 구슬 줄
for i, a in enumerate(np.linspace(-1.1, 1.1, 9)): M.add(lathe([(0, -.012), (.0085, -.0085), (.012, 0), (.0085, .0085), (0, .012)], 10, (math.sin(a) * .1, 1.43 + .055 * (1 - math.cos(a)) * 1.2, .06 + math.cos(a) * .075), mat=[GLOW, RED, STEEL][i % 3], w='chest'), sub=1)
scarf(M, LINE, .012, 1.54)
# 허리에 달린 구슬 주머니
for i, (dx, dy, r, m) in enumerate(((0, 0, .032, RED), (.03, -.05, .026, GLOW), (-.02, -.075, .03, STEEL), (.012, -.12, .022, LINE))): c = V(.215 + dx * .6, .93 + dy, -.02 + dx); M.add(lathe([(0, -r), (r * .7, -r * .7), (r, 0), (r * .7, r * .7), (0, r)], 14, c, mat=m, w='bell'), sub=1); M.add(tube([c + V(0, r * .9, 0), (.185, 1.02, -.02)], .003, 4, GOLD, 'bell'), sub=0)
# 긴 물결 머리: 끝으로 갈수록 하늘빛
S = hair(M, 'part', .0, .012, 33, -.1, 2, 14); hw = lambda p: (lambda u: {'head': 1 - ss(.0, .35, u), 'h1': ss(0, .35, u) * (1 - ss(.45, .9, u)), 'h2': ss(.45, .9, u)})((HB + .12 - p[1]) / .62)
for i, az in enumerate(range(104, 258, 14)):
    a = math.radians(az); s, c = math.sin(a), math.cos(a); l = .5 + .06 * ((i * 7) % 3); w_ = .02 * (1 if i % 2 else -1); P = [V(s * .1, HB + .14, c * .127), V(s * .125 + w_, HB - .02, c * .15), V(s * .13 - w_, HB - .2, c * .18 - .01), V(s * .15 + w_ * 1.5, HB - l * .72, c * .2 - .01), V(s * .13 - w_, HB - l, c * .19)]; S(P, .036, HAIR if i % 3 else HAIR2, hw); S([P[2] * V(1.05, 1, 1.05), P[3] * V(1.05, 1, 1.05), P[4] * V(1.03, 1, 1.03) - V(0, .02, 0)], .022, HAIR3, hw)
# 유리 꽃 머리핀과 귀걸이
F0 = V(-.106, HB + .19, .058)
for i in range(6): a = i * pi / 3; d = V(-.35, math.sin(a) * .9, math.cos(a) * .9); leafp(M, F0, F0 + d * .052, 'head', RED if i % 2 else GLOW, .014, (-1, .1, .3))
stud(M, F0 + V(-.008, 0, 0), (-1, .1, .3), 'head', GOLD, .012, .006)
for k in (1, -1): c = V(k * .1, HB + .05, .005); M.add(tube([c + V(0, .01, 0), c + V(0, -.02, 0)], .0025, 4, GOLD, 'head'), sub=0); M.add(lathe([(0, -.024), (.009, -.01), (0, .008)], 6, c + V(0, -.026, 0), mat=GLOW, w='head'), sub=0)
save(M, 'yuri', C)
