# 비르기트(검표원): 단정한 남색 제복, 챙 모자, 어깨끈에 건 표 가방, 턱선에서 자른 은빛 머리. 실행: python birgit.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (-.21, .98, .04)), ('h1', 'head', (0, 1.72, -.13)), ('h2', 'h1', (0, 1.6, -.15))]))
C = colors(skin=(0xf8dcd0, .3), hair=(0xd4dcec, 1), hair2=(0x98a4c0, .7), hair3=(0xffffff, 1), coat=(0x2c4488, .2), coat2=(0x1c2c5c, .2), line=(0xe8c468, .8), leath=(0x5c3c34, .6), shirt=(0xf4f6fa, 0), pant=(0x20284c, .1), boot=(0x20222e, .9), brass=(0xe8c068, 1), glove=(0xf4f4f4, .2), steel=(0xc8d0dc, 1), belt=(0x20222e, .7), sole=(0x101218, 0), red=(0xc83c4c, .3), glow=(0xc0e0ff, 0), gold=(0xf4d078, 1), lace=(0xfff4d8, 0))
common(M, SHIRT, BELT, PANT, .54, False, GLOVE)
JK = [(1.49, .1, .084, -.012, 26), (1.44, .172, .126, -.01, 14), (1.35, .176, .15, -.004, 4), (1.24, .156, .134, -.004, 3), (1.13, .142, .116, -.004, 3), (1.04, .16, .132, -.004, 5), (.98, .176, .148, -.006, 9)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .005, out=.007); arms(M, COAT, LINE, 1.06, .004); cuffs(M, COAT2, LINE, GOLD, 1.1, .99); collar(M, COAT2, LINE, .06, 28); boots(M, BOOT, LINE, GOLD, .54, 2); belt(M, 1.09, .152, .124)
TR = [(.99, .176, .148, -.006, (70, 178)), (.88, .204, .176, -.012, (76, 176)), (.76, .226, .202, -.02, (86, 174)), (.66, .236, .214, -.026, (98, 172))]
tails(M, TR, COAT, edge=LINE)
for k in (1, -1):
    for i in range(4): stud(M, at(1.4 - i * .066, .176, .15, -.004, 15 * k, out=.008), (.26 * k, 0, 1), torso, GOLD, .012)
    # 견장과 술
    q = rot('z', -.34 * k); c = V(.198 * k, 1.492, -.008); M.add(boxp(c, (.1, .016, .075), COAT2, yw, q), sub=0, bevel=.007, sharp=45); M.add(boxp(c + q @ V(0, .009, 0), (.084, .006, .05), GOLD, yw, q), sub=0, bevel=.003)
    for i in range(7): p = c + q @ V(.05 * k, -.004, -.033 + i * .011); M.add(tube([p, p + V(.006 * k, -.04, 0)], .005, 5, GOLD, yw), sub=0)
M.add(tube(cr([(.0, 1.5, .064), (.0, 1.45, .118), (.004, 1.36, .152)], 4), .019, 6, RED, torso, flat=.35, taper=[.6, .7, .9, 1, 1.05, 1.1, 1.05, .8, .3]), sub=1)
cord(M, cr([(.17, 1.47, .05), (.13, 1.36, .142), (.07, 1.33, .165), (.03, 1.38, .16)], 4), torso, GOLD, .008, 2)
# 표 가방과 뚫은 표
M.add(tube(cr([(.13, 1.47, -.1), (.14, 1.5, .02), (.05, 1.36, .16), (-.08, 1.18, .144), (-.17, 1.02, .06), (-.14, 1.04, -.1), (.02, 1.28, -.155), (.13, 1.47, -.1)], 5), .013, 6, LEATH, torso, flat=.4), sub=1)
c = V(-.232, .9, .03); M.add(boxp(c, (.055, .13, .15), LEATH, 'bell'), sub=0, bevel=.014, sharp=45); M.add(boxp(c + V(-.008, .036, 0), (.055, .066, .156), BELT, 'bell'), sub=0, bevel=.01, sharp=45); stud(M, c + V(-.038, .008, 0), (-1, 0, 0), 'bell', GOLD, .014)
for i, m in enumerate((LACE, RED, LACE)): M.add(boxp(c + V(.002, .085 + i * .008, -.03 + i * .028), (.006, .07, .042), m, 'bell', rot('x', (i - 1) * .18)), sub=0, bevel=.002, sharp=30)
chain(M, [(.13, 1.07, .09), (.17, .99, .08), (.19, .94, .05), (.19, 1.0, -.01), (.165, 1.07, -.02)], 'hips', GOLD, .009, .003)
S = hair(M, 'blunt', -.0, -.012, 107, -.03, 3, 13, .02, .036)
# 챙 모자
q = rot('x', -.1); hc = V(0, HB + .236, -.008)
for part, m in (([(.114, -.02), (.12, -.018), (.12, .03), (.112, .034)], COAT2), ([(.116, .028), (.144, .052), (.15, .066), (.12, .088), (.05, .096), (0, .096)], COAT), ([(.121, -.012), (.1245, -.01), (.1245, .004), (.121, .006)], GOLD), ([(.146, .06), (.153, .066), (.146, .072)], LINE)): z = lathe(part, 30, mat=m, w='head'); z.v = (z.v * V(1, 1, 1.18)) @ q.T + hc; M.add(z, solid=.003 if m in (COAT, COAT2) else 0, inner=COAT2, sub=1)
A = np.linspace(-1.05, 1.05, 21); vis = [[hc + q @ V(math.sin(a) * r, y, math.cos(a) * r * 1.18) for a in A] for r, y in ((.118, -.014), (.15, -.026), (.172, -.044))]; pts = np.array([p for row in vis for p in row]); M.add(Part(pts, [(i * 21 + j, (i + 1) * 21 + j, (i + 1) * 21 + j + 1, i * 21 + j + 1) for i in range(2) for j in range(20)], BELT, 'head'), solid=.005, inner=BELT, sub=1); M.add(tube(vis[2], .004, 5, GOLD, 'head', up=Y), sub=0)
gear(M, hc + q @ V(0, .05, .168), .02, 8, GOLD, 'head', rot('x', -.2), .01); ears(M, RED, .009); save(M, 'birgit', C)
