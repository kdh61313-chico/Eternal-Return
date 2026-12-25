# 비올레타(뱃사공): 물빛 짧은 겉옷, 밧줄 허리띠, 소매 없는 팔의 물결 띠, 옆으로 높이 묶은 보랏빛 머리. 실행: python viole.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (-.18, .98, .03)), ('h1', 'head', (-.09, 1.84, -.09)), ('h2', 'h1', (-.17, 1.62, -.13))]))
C = colors(skin=(0xf0c4a4, .3), hair=(0x7c5cb8, .9), hair2=(0x503a84, .6), hair3=(0xb898f0, 1), coat=(0x2c94ac, .2), coat2=(0x184c68, .2), line=(0xf0f4f0, .1), leath=(0x8c5c3c, .4), shirt=(0xf4f4ee, 0), pant=(0x20384c, .1), boot=(0x3c4c5c, .5), brass=(0xe0b860, 1), glove=(0x20384c, .3), steel=(0xb8c8d0, 1), belt=(0xd8b888, .1), sole=(0x14181c, 0), red=(0xf0785c, .2), glow=(0xa0f0ff, 0), gold=(0xf0cc78, 1), lace=(0xe8d8b0, 0))
common(M, SHIRT, LEATH, PANT, .5, False, GLOVE)
JK = [(1.485, .104, .086, -.012, 44), (1.44, .176, .128, -.01, 42), (1.36, .18, .154, -.004, 40), (1.27, .168, .146, -.004, 42), (1.22, .162, .14, -.004, 48)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .005, out=.007); collar(M, COAT2, LINE, .06, 48); boots(M, BOOT, LINE, GOLD, .5, 3); cuffs(M, COAT, LINE, GOLD, 1.1, .96)
for k in (1, -1): M.add(tube(cr([(.19 * k, 1.485, .06), (.222 * k, 1.478, -.01), (.19 * k, 1.485, -.08)], 4), .026, 7, COAT, yw, flat=.6), sub=1)
for s, k in (('L', 1), ('R', -1)):
    for y, m in ((1.33, COAT), (1.305, LINE), (1.28, COAT)): M.add(tube([(AX * k + math.sin(a) * .062, y + math.sin(a * 5) * .006, -.015 + math.cos(a) * .066) for a in np.linspace(0, 2 * pi, 31)], .006, 5, m, 'arm' + s), sub=0)
# 밧줄 허리띠와 늘어진 물빛 천
for y in (1.05, 1.075): cord(M, [(math.sin(a) * .16, y, math.cos(a) * .132 - .004) for a in np.linspace(0, 2 * pi, 29)], torso, BELT, .013, 2)
TR = [(1.04, .164, .136, -.006, (56, 176)), (.9, .206, .176, -.014, (64, 172)), (.72, .24, .214, -.024, (78, 166)), (.56, .254, .232, -.03, (96, 156))]
tails(M, TR, COAT, edge=LINE)
c = V(-.205, .92, .04)
for i in range(4): M.add(tube([c + V(-.012 * i + .01, math.cos(a) * (.075 - i * .006), math.sin(a) * (.06 - i * .004)) for a in np.linspace(0, 2 * pi, 23)], .011, 6, BELT, 'bell', up=V(1, 0, 0)), sub=0)
M.add(tube([c + V(-.01, .075, 0), c + V(.03, .14, 0)], .01, 6, LEATH, 'bell'), sub=0)
# 등불과 물방울 목걸이
c = V(.2, .93, .06); M.add(lathe([(0, -.05), (.03, -.05), (.034, -.04), (.034, .03), (.02, .045), (0, .05)], 12, c, mat=GLOW, w='hips'), sub=0, sharp=45)
for y in (-.045, .032): M.add(tube(hoop(c[0], c[1] + y, c[2], .036, .036), .006, 5, BRASS, 'hips', up=Y), sub=0)
for i in range(4): a = i * pi / 2 + .4; M.add(tube([c + V(math.sin(a) * .036, -.045, math.cos(a) * .036), c + V(math.sin(a) * .036, .032, math.cos(a) * .036)], .004, 4, BRASS, 'hips'), sub=0)
M.add(tube([(math.sin(a) * .09, 1.475 - max(0, math.cos(a)) * .05, math.cos(a) * .09 + .02) for a in np.linspace(-1.9, 1.9, 19)], .004, 4, GOLD, torso), sub=0); stud(M, (0, 1.42, .122), (0, 0, 1), torso, GLOW, .014)
S = hair(M, 'swept', .05, .014, 99, -.02, 3, 15, .03); T0 = V(-.085, HB + .245, -.07)
tress(M, T0, [(-.16, HB + .27, -.1), (-.215, HB + .14, -.12), (-.21, HB - .06, -.11), (-.25, HB - .26, -.1)], .036, 8, .028, 21)
M.add(tube([T0 + V(-.012, .008, -.005) + rot('z', .7) @ V(0, math.cos(a) * .036, math.sin(a) * .036) for a in np.linspace(0, 2 * pi, 17)], .012, 7, RED, 'head'), sub=1)
for k in (1, -1): M.add(tube(cr([T0 + V(-.02, .02, 0), T0 + V(-.02 + .05 * k, .07, .03), T0 + V(-.02 + .075 * k, .03, .035), T0 + V(-.02, .01, .01)], 4), .012, 5, RED, 'h1', flat=.4), sub=1)
for k in (1, -1): M.add(lathe([(0, -.03), (.011, -.02), (.007, 0), (0, .014)], 10, (.094 * k, HB + .055, -.004), mat=GLOW, w='head'), sub=0)
save(M, 'viole', C)
