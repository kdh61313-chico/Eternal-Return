# 웨이(서예가): 먹빛 번짐이 있는 긴 겉옷, 넓은 소매, 등에 멘 두루마리, 붓으로 틀어 올린 머리. 실행: python wei.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.18, 1.02, .06)), ('h1', 'head', (0, 1.8, -.12)), ('h2', 'h1', (0, 1.58, -.17))]))
C = colors(skin=(0xf4d8c0, .3), hair=(0x20222c, 1), hair2=(0x14161e, .7), hair3=(0x5c6488, 1), coat=(0xeceae4, .1), coat2=(0x2c3454, .2), line=(0x202848, .2), leath=(0x6c4a34, .5), shirt=(0xfaf8f2, 0), pant=(0x282c40, .1), boot=(0x20222c, .5), brass=(0xd0a858, 1), glove=(0xf4d8c0, .2), steel=(0xb0b8c4, 1), belt=(0x202438, .3), sole=(0xe8e4dc, 0), red=(0xb83434, .3), glow=(0xb0c4ff, 0), gold=(0xe0bc6c, 1), lace=(0xf8f4e8, 0))
common(M, SHIRT, LINE, PANT, .4, False, GLOVE)
JK = [(1.49, .098, .082, -.012, 20), (1.44, .17, .124, -.01, 12), (1.35, .174, .148, -.004, 5), (1.24, .16, .138, -.004, 3), (1.13, .15, .122, -.004, 3), (1.04, .158, .13, -.004, 4)]
shell(M, JK, COAT, COAT2); arms(M, COAT, COAT2, .94, .11, COAT2); boots(M, BOOT, LINE, GOLD, .34, 1)
TR = [(1.05, .162, .134, -.004, (10, 178)), (.86, .204, .176, -.012, (14, 178)), (.64, .24, .216, -.02, (18, 178)), (.4, .27, .248, -.03, (22, 178))]
tails(M, TR, COAT, edge=COAT2)
for k in (1, -1):
    M.add(tube(cr([(.088 * k, 1.5, .035), (.07 * k, 1.43, .12), (.012 * k, 1.33, .154), (-.04 * k, 1.2, .142)], 5), .018, 6, COAT2, torso, flat=.35), sub=1)
    # 옷자락 아래에 번진 먹
    for i in range(9): d = 24 + i * 18; h = .07 + .06 * abs(math.sin(i * 2.3 + k)); M.add(tube([at(.41, .272, .25, -.03, d * k, out=.008), at(.41 + h * .5, .262, .24, -.028, d * k, out=.008), at(.41 + h, .252, .23, -.025, (d + 3) * k, out=.007)], .05, 6, COAT2, tw(k), flat=.1, taper=[1, .8, .15]), sub=0)
# 넓은 허리띠, 매듭, 도장
v, f = skin([ring((0, y, -.004), a, b, 24, 2.2) for y, a, b in [(1.03, .152, .124), (1.035, .166, .138), (1.09, .159, .131), (1.15, .155, .127), (1.155, .142, .114)]]); M.add(Part(v, outward(v, f), COAT2, torso), sub=1); cord(M, [(math.sin(a) * .168, 1.09, math.cos(a) * .14 - .004) for a in np.linspace(0, 2 * pi, 25)], torso, RED, .009, 2)
for k in (1, -1): M.add(tube(cr([(.0, 1.09, .146), (.03 * k, .98, .17), (.024 * k, .84, .19), (.04 * k, .7, .206)], 4), .012, 5, RED, 'bell' if k > 0 else 'hips', flat=.4), sub=1); tassel(M, (.04 * k, .7, .206), 'bell' if k > 0 else 'hips', RED, GOLD, .07, .011)
M.add(boxp((.17, .93, .09), (.034, .06, .034), RED, 'bell'), sub=0, bevel=.005, sharp=40); M.add(boxp((.17, .97, .09), (.028, .02, .028), GOLD, 'bell'), sub=0, bevel=.004, sharp=40)
# 등에 멘 두루마리
q = rot('z', -.55); c = V(0, 1.27, -.205); M.add(tube([c + q @ V(0, -.27, 0), c + q @ V(0, .27, 0)], .048, 16, LACE, 'chest'), sub=0, sharp=45)
for u in (-1, 1): M.add(tube([c + q @ V(0, .27 * u, 0), c + q @ V(0, .33 * u, 0)], .026, 12, LEATH, 'chest'), sub=0, sharp=45); stud(M, c + q @ V(0, .335 * u, 0), q @ V(0, u, 0), 'chest', GOLD, .027)
for u in (-.12, .0, .12): M.add(tube([c + q @ V(math.sin(a) * .05, u, math.cos(a) * .05) for a in np.linspace(0, 2 * pi, 15)], .006, 5, RED if u == 0 else COAT2, 'chest'), sub=0)
M.add(tube(cr([(-.14, 1.46, -.1), (-.12, 1.5, .02), (-.03, 1.38, .15), (.09, 1.22, .148), (.16, 1.1, .03), (.12, 1.1, -.12)], 5), .01, 6, COAT2, torso, flat=.5), sub=1)
S = hair(M, 'swept', .04, .0, 105, -.08, 3, 15, .02)
# 틀어 올린 머리와 붓 비녀
T0 = V(0, HB + .3, -.05); M.add(loop([T0 + V(math.sin(a) * .034, .005 * math.sin(3 * a), math.cos(a) * .034) for a in np.linspace(0, 2 * pi, 17)[:-1]], .026, .027, HAIR, 'head'), sub=1); M.add(lathe([(0, .036), (.022, .032), (.034, .01), (.0, .0)], 12, T0, mat=HAIR2, w='head'), sub=1); M.add(tube(hoop(0, T0[1] - .024, T0[2], .046, .046), .007, 6, RED, 'head', up=Y), sub=0)
q = rot('z', 1.12); c = T0 + V(0, .006, .012); M.add(tube([c + q @ V(0, -.13, 0), c + q @ V(0, .1, 0)], .0085, 8, LEATH, 'head'), sub=0)
b = tube([c + q @ V(0, .1, 0), c + q @ V(0, .115, 0), c + q @ V(0, .14, 0), c + q @ V(0, .175, 0)], .017, 9, LINE, 'head', taper=[.7, 1, .85, .06]); M.add(b, sub=1); M.add(tube([c + q @ V(0, .092, 0), c + q @ V(0, .106, 0)], .013, 8, GOLD, 'head'), sub=0); tassel(M, c + q @ V(0, -.13, 0), 'head', RED, GOLD, .05, .007)
tress(M, (0, HB + .14, -.13), [(0, HB + .02, -.18), (.01, HB - .16, -.2), (.0, HB - .34, -.21), (.02, HB - .5, -.2)], .034, 7, .03, 33); save(M, 'wei', C)
