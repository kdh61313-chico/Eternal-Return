# 강해무(잠수부): 청록 잠수복, 놋쇠 목테와 호스, 납추 허리띠, 기름 먹인 긴 외투. 실행: python haemu.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (-.18, 1.02, -.04)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.64, -.2))]))
C = colors(skin=(0xd9a27c, .3), hair=(0xd8e2e2, .5), hair2=(0x8fa4aa, .4), hair3=(0x5fc0c8, .8), coat=(0x1d4a55, .4), coat2=(0x2c6a74, .5), line=(0xe08a34, .1), leath=(0x6a4830, .5), shirt=(0x1c2c34, .6), pant=(0x203640, .5), boot=(0x2a2c30, .7), brass=(0xdca24c, 1), glove=(0x3a2e28, .5), steel=(0x9aa8ac, 1), belt=(0x3c2a20, .5), sole=(0x15171a, 0), red=(0xe06a2c, .3), glow=(0x9ff4ee, 0), gold=(0xe2b25c, 1), lace=(0xe8e2d0, 0))
common(M, SHIRT, LEATH, PANT, .5, False, GLOVE)
JK = [(1.49, .1, .084, -.012, 30), (1.44, .176, .126, -.01, 26), (1.35, .182, .153, -.004, 24), (1.25, .17, .144, -.004, 26), (1.14, .155, .126, -.004, 28), (1.03, .166, .13, -.004, 30)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .0045, out=.007)
TR = [(1.04, .168, .132, -.004, (28, 176)), (.92, .204, .168, -.008, (32, 172)), (.8, .238, .204, -.014, (36, 168)), (.66, .27, .238, -.022, (42, 162)), (.55, .29, .258, -.028, (48, 156)), (.53, .292, .26, -.029, (50, 154))]
tails(M, TR, COAT, edge=LINE)
for k in (1, -1):
    piping(M, TR[:-1], tw(k), GOLD, .004, side=k, out=.007)
    for i, d in enumerate((60, 95, 130)): c = at(.6, .284, .25, -.026, d * k, out=.012); M.add(tube([c + V(math.cos(a) * .018, math.sin(a) * .018, 0) for a in np.linspace(0, 2 * pi, 11)], .004, 5, GOLD, tw(k)), sub=0)
arms(M, COAT, LINE, 1.17); cuffs(M, COAT2, LINE, GOLD); boots(M, LEATH, LINE, GOLD, .47)
# 잠수복 가슴의 이음선과 공기 밸브
for x in (-.05, .05): M.add(tube([(x, 1.42, .118), (x * 1.1, 1.3, .135), (x, 1.18, .108), (x * .9, 1.08, .1)], .004, 5, LINE, torso), sub=0)
M.add(lathe([(0, 0), (.034, 0), (.036, .01), (.026, .016), (.012, .02), (0, .021)], 16, (0, 1.29, .128), 'z', BRASS, 'chest'), sub=1); gear(M, (0, 1.29, .15), .022, 6, STEEL, 'chest')
# 놋쇠 목테: 투구를 끼우는 테와 나비 나사
for y, a, r, m in ((1.47, .15, .02, BRASS), (1.5, .132, .024, BRASS), (1.525, .115, .013, GOLD)): M.add(tube(hoop(0, y, -.01, a, a * .86, 29), r, 8, m, lambda p: {'chest': 1}, up=Y), sub=1)
for d in (0, 60, 120, 180, 240, 300): c = at(1.5, .15, .13, -.01, d + 30); n = V(c[0], 0, c[2]); stud(M, c, n, 'chest', STEEL, .013, .014)
# 등의 작은 공기통 두 개와 호스
for k in (1, -1):
    M.add(lathe([(0, 0), (.036, .006), (.042, .03), (.042, .2), (.034, .235), (.012, .245), (.012, .268), (0, .27)], 16, (.05 * k, 1.13, -.205), mat=COAT2 if k > 0 else BRASS, w='chest'), sub=1)
    for y in (1.18, 1.3): M.add(tube(hoop(.05 * k, y, -.205, .044, .044, 15), .006, 5, STEEL, 'chest', up=Y), sub=0)
M.add(tube(cr([(-.05, 1.4, -.205), (-.13, 1.47, -.2), (-.21, 1.42, -.08), (-.19, 1.36, .08), (-.09, 1.3, .15), (-.02, 1.29, .15)], 5), .014, 8, LEATH, yw), sub=1)
for i, p in enumerate(cr([(-.13, 1.47, -.2), (-.21, 1.42, -.08), (-.19, 1.36, .08), (-.09, 1.3, .15)], 4)): M.add(tube(hoop(*p, .0165, .0165, 9), .0035, 4, GOLD, yw, up=Y), sub=0) if i % 2 else None
# 납추 허리띠
belt(M, 1.03, .162, .13, w='hips')
for d in (45, 80, 115, -45, -115): c = at(1.02, .172, .14, -.004, d, out=.014); q = rot('y', math.radians(d)); M.add(boxp(c, (.05, .062, .026), STEEL, 'hips', q), sub=0, bevel=.008, sharp=45); M.add(boxp(c + q @ V(0, 0, .014), (.03, .012, .004), LINE, 'hips', q), sub=0)
# 허리의 물속 등
E0 = V(-.225, .85, -.04)
for p, m in (([(0, 0), (.045, 0), (.05, .014), (.044, .024), (0, .024)], BRASS), ([(0, .024), (.036, .026), (.042, .06), (.036, .094), (0, .096)], GLOW), ([(.044, .094), (.05, .104), (.04, .124), (.016, .134), (0, .136)], BRASS)): M.add(lathe(p, 14, E0, mat=m, w='bell'), sub=1)
for i in range(5): a = i * 2 * pi / 5; M.add(tube([E0 + V(math.sin(a) * r, y, math.cos(a) * r) for y, r in ((.02, .046), (.06, .05), (.1, .046))], .004, 5, STEEL, 'bell', up=V(1, 0, 0)), sub=0)
chain(M, [E0 + V(0, .13, 0), (-.2, 1.0, -.03), (-.17, 1.04, -.03)], 'bell', STEEL, .01, .0032)
# 어깨의 밧줄 고리
for d in (0, .018, .036): cord(M, [(.2 + d * .3, 1.5 - d, .05), (.255, 1.44 - d, .03), (.262, 1.36 - d, -.02), (.235, 1.35 - d, -.09), (.19, 1.46 - d, -.1), (.17, 1.51 - d, -.02), (.2 + d * .3, 1.5 - d, .05)], yw, LACE, .011, 5)
# 짧게 친 은빛 머리와 물빛 끝
S = hair(M, 'spike', .045, .022, 13, .06, 2, 17)
for x, l in ((-.05, .05), (-.02, .075), (.015, .08), (.05, .055)): S([(x * .5, HB + .272, .03), (x, HB + .29 + l * .3, .035), (x * 1.6, HB + .285 + l, .0), (x * 2, HB + .27 + l, -.03)], .024, HAIR if x < 0 else HAIR3)
# 이마의 둥근 물안경
GY = HB + .222; M.add(tube([(math.sin(a) * .11, GY + .01, math.cos(a) * .131 - .003) for a in np.linspace(0, 2 * pi, 25)], .014, 6, BELT, 'head', up=Y, flat=.5), sub=1)
q = rot('x', -.36); c = V(0, GY, .125)
for p, m, sb in (([(.05, 0), (.058, .004), (.058, .022), (.048, .028), (.046, .018)], BRASS, 0), ([(0, .02), (.047, .02), (.03, .03), (0, .034)], GLOW, 1)): z = lathe(p, 22, axis='z', mat=m, w='head'); z.v = (z.v * V(1.25, .8, 1)) @ q.T + c; M.add(z, sub=sb, sharp=40)
for d in range(6): a = d * pi / 3; stud(M, c + q @ V(math.cos(a) * .067, math.sin(a) * .043, .022), q @ V(0, 0, 1), 'head', STEEL, .0055)
save(M, 'haemu', C)
