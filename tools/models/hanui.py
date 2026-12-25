# 윤하늬(양봉가): 챙 넓은 밀짚모자와 걷어 올린 망사, 두 갈래로 땋은 꿀빛 머리, 크림색 작업복, 꿀단지 허리띠. 실행: python hanui.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (-.18, 1.02, -.02)), ('h1', 'head', (0, 1.62, .02)), ('h2', 'h1', (0, 1.44, .06))]))
C = colors(skin=(0xf2c8a4, .3), hair=(0xd8923a, .7), hair2=(0xa8662a, .5), hair3=(0xf6cc70, .9), coat=(0xf0e6cc, .1), coat2=(0x6e8a4e, .1), line=(0xc8882c, .1), leath=(0x84562e, .5), shirt=(0xfbf6e8, 0), pant=(0x5a6a48, .1), boot=(0x6a4426, .6), brass=(0xe0a83c, 1), glove=(0xe8d8b4, .1), steel=(0xb0b4a8, 1), belt=(0x5c3a20, .5), sole=(0x20180f, 0), red=(0xf0b02c, .8), glow=(0xffd860, .3), gold=(0xf0b83c, 1), lace=(0x3a2c1c, .2))
common(M, SHIRT, LINE, PANT, .48, False, GLOVE)
JK = [(1.49, .1, .084, -.012, 28), (1.44, .17, .124, -.01, 20), (1.34, .176, .15, -.004, 14), (1.24, .164, .14, -.004, 11), (1.13, .148, .122, -.004, 11), (1.05, .162, .13, -.004, 12)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .004, out=.006); collar(M, COAT, LINE, .055, 36)
for k in (1, -1): frill(M, [(1.05, .164, .132, -.004, (14, 179)), (.93, .212, .18, -.008, (18, 179)), (.8, .25, .22, -.014, (22, 179)), (.7, .272, .242, -.018, (26, 179))], tw(k), COAT, k, 6, .012, .007, LINE); piping(M, [(1.05, .164, .132, -.004, (16, 179)), (.93, .212, .18, -.008, (20, 179)), (.8, .25, .22, -.014, (24, 179)), (.7, .272, .242, -.018, (28, 179))], tw(k), GOLD, .004, side=k, out=.014)
# 벌집 무늬: 육각 테
def hexa(c, n, r, w, fill=None):
    n = V(*n); n /= np.linalg.norm(n); u = np.cross(V(0, 1, .01), n); u /= np.linalg.norm(u); t = np.cross(n, u); P = [V(*c) + (u * math.cos(a) + t * math.sin(a)) * r + n * .004 for a in np.linspace(0, 2 * pi, 7)]; M.add(tube(P, .0035, 4, LINE, w), sub=0)
    if fill is not None: M.add(Part(np.array([p - n * .003 for p in P[:6]]), [tuple(range(6))], fill, w), sub=0)
for k in (1, -1):
    for i, (d, y) in enumerate(((60, .79), (74, .775), (67, .752), (120, .785), (134, .77), (127, .748), (81, .75))): a = {.79: .254, .785: .255, .775: .258, .77: .26}.get(y, .264); c = at(y, a, a - .03, -.016, d * k, out=.02); hexa(c, (c[0], .1, c[2]), .021, tw(k), RED if i % 3 == 1 else GLOW if i % 3 == 0 else None)
arms(M, COAT, LINE, 1.12, .018); cuffs(M, LEATH, GOLD, GOLD, 1.07, .955); boots(M, LEATH, LINE, GOLD, .45, 2)
# 멜빵 앞치마
v = np.array([V(x * w, y, z - 2.6 * (x * w) ** 2) for y, w, z in [(1.38, .07, .158), (1.26, .082, .154), (1.14, .09, .136), (1.05, .11, .148), (.92, .125, .2), (.8, .12, .236)] for x in np.linspace(-1, 1, 7)]); fs = [(i * 7 + j, (i + 1) * 7 + j, (i + 1) * 7 + j + 1, i * 7 + j + 1) for i in range(5) for j in range(6)]
aw = lambda p: torso(p) if p[1] > 1.0 else {'hips': ss(.72, 1.0, p[1]), 'cfL': (1 - ss(.72, 1.0, p[1])) * .5, 'cfR': (1 - ss(.72, 1.0, p[1])) * .5}
M.add(Part(v, fs, COAT2, aw), solid=.011, inner=LINE); hexa((0, 1.31, .168), (0, 0, 1), .032, torso, RED); hexa((-.052, 1.282, .158), (-.2, 0, 1), .024, torso, GLOW); hexa((.052, 1.282, .158), (.2, 0, 1), .024, torso)
for k in (1, -1): M.add(tube(cr([(.066 * k, 1.38, .155), (.085 * k, 1.45, .115), (.088 * k, 1.5, .03)], 4), .014, 6, COAT2, torso, flat=.3), sub=1); stud(M, (.066 * k, 1.375, .162), (0, 0, 1), torso, GOLD, .012)
v, f = skin([ring((0, 1.065 + dy, -.004), .168 + d, .134 + d, 20, 2.2) for dy, d in [(.022, -.006), (.024, .004), (-.024, .006), (-.027, -.004)]]); M.add(Part(v, outward(v, f), BELT, torso), sub=1)
# 허리의 꿀단지와 붓
E0 = V(-.235, .85, -.02)
for p, m in (([(0, 0), (.04, 0), (.056, .02), (.06, .05), (.054, .08), (.04, .094), (0, .095)], RED), ([(.04, .092), (.046, .098), (.046, .112), (.036, .116), (0, .118)], LEATH), ([(0, .115), (.05, .116), (.056, .122), (.048, .13), (.012, .138), (0, .138)], COAT)): M.add(lathe(p, 16, E0, mat=m, w='bell'), sub=1)
M.add(tube(hoop(E0[0], .944, E0[2], .048, .048, 15), .005, 5, LINE, 'bell', up=Y), sub=0); M.add(tube([E0 + V(0, .13, 0), (-.2, 1.02, -.02)], .004, 5, LINE, 'bell'), sub=0); M.add(tube([E0 + V(.02, .11, .02), E0 + V(.05, .2, .04)], .007, 6, LEATH, 'bell'), sub=0)
for i in range(3): c = at(1.02, .182, .15, -.004, 58 + i * 20, out=.014); M.add(lathe([(0, -.035), (.015, -.035), (.017, 0), (.013, .02), (.015, .032), (0, .034)], 10, c, mat=[RED, COAT2, GLOW][i], w='hips'), sub=0)
# 벌 세 마리
def bee(c, w, s=1, d=0):
    c = V(*c); q = rot('y', d)
    for i, m in enumerate((LACE, RED, LACE, RED)): z = lathe([(0, -.008), (.011, -.004), (.012, .002), (0, .008)], 9, axis='z', mat=m, w=w); z.v = (z.v * s) @ q.T + c + q @ V(0, 0, (i - 1.5) * .0105 * s); M.add(z, sub=0)
    for k in (1, -1): leafp(M, c + q @ V(0, .009 * s, 0), c + q @ V(.03 * k * s, .028 * s, -.012 * s), w, SHIRT, .009 * s, (0, 1, .3))
bee((.13, 1.475, .085), 'chest', 1.15, .5); bee((-.215, 1.515, .02), yw, 1.1, 2.4); bee((.12, .87, .235), tw(1), 1, 1)
# 두 갈래로 땋은 머리
S = hair(M, 'part', .03, .004, 51, -.02, 3, 15, .02)
for k in (1, -1):
    R0 = V(.098 * k, HB + .03, .02); hw = lambda p: (lambda u: {'h1': 1 - u, 'h2': u})(min(1, max(0, (HB - p[1]) / .3)))
    for i in range(8):
        y = i * .046; c = R0 + V(.012 * k * math.sin(i), -y, .035 + .05 * min(1, i / 3)); r = .031 * (1 - i * .045)
        for q in (1, -1): S([c + V(r * .75 * q, .034, 0), c + V(r * 1.05 * q, .004, .012), c + V(-r * .2 * q, -.034, .004)], r * .72, HAIR if q > 0 else [HAIR3, HAIR2][i % 2], hw, up=V(0, 0, 1), tp=[.5, .8, 1, 1, .8])
    e = R0 + V(.01 * k, -.37, .085); M.add(tube(hoop(*e, .02, .02, 11), .008, 6, COAT2, hw, up=Y), sub=0)
    for q in (-1, 0, 1): S([e, e + V(.014 * q, -.03, .004), e + V(.02 * q, -.07, 0)], .014, HAIR3 if q else HAIR, hw, up=V(0, 0, 1))
    flower(M, e + V(0, .004, .022), (0, 0, 1), hw, SHIRT, GOLD, .022, 2, 5)
# 챙 넓은 밀짚모자, 띠, 꽃, 걷어 올린 망사
qh = rot('x', -.2); hc = V(0, HB + .236, -.014)
for p, m, sb in (([(.09, .012), (.105, .0), (.17, -.012), (.235, -.03), (.252, -.022), (.236, -.016), (.17, .004), (.105, .018)], RED, 1), ([(.1, .006), (.106, .03), (.1, .07), (.082, .092), (.04, .1), (0, .1)], RED, 1), ([(.107, .008), (.112, .012), (.112, .036), (.106, .042)], COAT2, 0)): z = lathe(p, 30, mat=m, w='head'); z.v = (z.v * V(1, 1, 1.26)) @ qh.T + hc; M.add(z, sub=sb)
for r, y in ((.14, -.003), (.175, -.01), (.21, -.021), (.24, -.026)): M.add(tube([hc + qh @ V(math.sin(a) * r, y + .006, math.cos(a) * r * 1.26) for a in np.linspace(0, 2 * pi, 33)], .0032, 4, LINE, 'head', up=Y), sub=0)
for y in (.05, .066, .082): M.add(tube([hc + qh @ V(math.sin(a) * (.108 - (y - .04) * .4), y, math.cos(a) * (.108 - (y - .04) * .4) * 1.26) for a in np.linspace(0, 2 * pi, 27)], .003, 4, LINE, 'head', up=Y), sub=0)
for i, a in enumerate((.7, 1.0, 1.3)): flower(M, hc + qh @ V(math.sin(a) * .118, .026, math.cos(a) * .142), qh @ V(math.sin(a), .3, math.cos(a)), 'head', [SHIRT, GLOW, SHIRT][i], GOLD, .03 - .005 * (i != 1), 2, 6)
bee(hc + qh @ V(-.15, .02, .1), 'head', 1.2, -.7)
for a in np.linspace(1.5, 2 * pi - 1.5, 12 if LOD else 26): M.add(tube(cr([hc + qh @ V(math.sin(a) * .235, -.02, math.cos(a) * .262), V(math.sin(a) * .2, HB + .05, math.cos(a) * .215 - .03), V(math.sin(a) * .17, HB - .05, math.cos(a) * .19 - .03)], 3), .003 if LOD else .0017, 4, SHIRT, 'head'), sub=0)
for t, y, r in ((.4, .1, .21), (.7, .02, .187), (1, -.05, .172)) if LOD else ((0, .14, .219), (0, .1, .21), (0, .06, .2), (0, .02, .19), (0, -.015, .18), (0, -.05, .172)): M.add(tube([(math.sin(a) * r, HB + y, math.cos(a) * r * 1.09 - .03) for a in np.linspace(1.5, 2 * pi - 1.5, 21)], .0028 if LOD or y < -.04 else .0017, 4, SHIRT, 'head', up=Y), sub=0)
save(M, 'hanui', C)
