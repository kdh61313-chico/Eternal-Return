# 솔레다드(소금꾼): 햇볕에 바랜 흰 겉옷, 넓은 챙 모자, 허리의 소금 결정, 길게 땋은 검은 머리. 실행: python sole.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (-.18, 1.0, .06)), ('h1', 'head', (0, 1.72, -.13)), ('h2', 'h1', (0, 1.5, -.18))]))
C = colors(skin=(0xc08a60, .3), hair=(0x2c2024, .9), hair2=(0x1a1216, .6), hair3=(0x7c5450, 1), coat=(0xf0e8dc, .1), coat2=(0xc8604c, .1), line=(0x4ca0a4, .2), leath=(0x9c7450, .4), shirt=(0xc8604c, 0), pant=(0x5c4a48, .1), boot=(0x7a5638, .5), brass=(0xd8b060, 1), glove=(0xc08a60, .3), steel=(0xd8f0f4, 1), belt=(0x6a4430, .4), sole=(0x1a1412, 0), red=(0xd8543c, .2), glow=(0xe8ffff, 0), gold=(0xe8c070, 1), lace=(0xffffff, .2))
common(M, SHIRT, LEATH, SHIRT, .42, True, GLOVE)
JK = [(1.48, .112, .09, -.012, 36), (1.43, .176, .126, -.01, 30), (1.34, .178, .152, -.004, 26), (1.24, .16, .138, -.004, 24), (1.14, .142, .116, -.004, 24)]
shell(M, JK, COAT, LINE); arms(M, COAT, LINE, 1.0, .055, RED); boots(M, LEATH, LINE, BRASS, .4, 3); belt(M, 1.09, .144, .118)
for k in (1, -1):
    SK = [(1.07, .154, .124, -.004, (0, 180)), (.92, .214, .182, -.01, (0, 180)), (.76, .262, .23, -.016, (0, 180)), (.62, .286, .256, -.02, (0, 180))]; frill(M, SK, tw(k), COAT, k, 8, .02, .008, LINE)
    for y, a, b, m in ((.7, .273, .242, RED), (.67, .278, .247, LINE)): M.add(tube([at(y, a, b, -.018, d * k, out=.022) for d in np.linspace(2, 178, 25)], .007, 5, m, tw(k), up=Y), sub=0)
# 술이 달린 어깨 숄
SH = [(1.52, .1, .09, -.01), (1.46, .186, .142, -.012), (1.38, .214, .176, -.012), (1.31, .22, .186, -.012)]
v, f = skin([ring((0, y, z), a, b, 26, 2.2) for y, a, b, z in SH]); M.add(Part(v, outward(v, f), COAT2, yw), solid=.01, inner=LINE, sub=1)
for i in range(26): a = i * 2 * pi / 26; p = V(math.sin(a) * .223, 1.312, math.cos(a) * .19 - .012); M.add(tube([p, p + V(math.sin(a) * .008, -.05, math.cos(a) * .008)], .006, 5, [COAT, LINE, GOLD][i % 3], yw), sub=0)
# 소금 결정과 자루
rd = random.Random(8); c = V(-.2, .95, .07); M.add(lathe([(0, -.1), (.05, -.095), (.066, -.05), (.052, .01), (.03, .035), (.04, .055), (0, .05)], 14, c, mat=LEATH, w='bell'), sub=1); M.add(tube(hoop(c[0], c[1] + .034, c[2], .032, .032), .007, 6, RED, 'bell', up=Y), sub=0)
for i in range(7): a = -.9 + i * .3; p = at(1.075, .15, .122, -.004, math.degrees(a), out=.02); M.add(boxp(p + V(0, -.02, 0), (.026 + rd.random() * .012,) * 3, STEEL, torso, rot('y', rd.random() * 3) @ rot('x', .7)), sub=0, bevel=.003, sharp=30)
S = hair(M, 'part', .02, .0, 95, -.02, 3, 15, .03)
P = cr([(0, HB + .1, -.13), (.02, HB - .04, -.175), (.03, HB - .2, -.2), (.02, HB - .38, -.215), (.03, HB - .5, -.21)], 5); cord(M, P, lambda p: {'h1': 1} if p[1] > HB - .12 else ({'h2': 1} if p[1] < HB - .24 else {'h1': .5, 'h2': .5}), HAIR, .03, 3); e = P[-1]; M.add(tube([e + V(0, .03, 0), e + V(0, -.012, 0)], .029, 8, RED, 'h2'), sub=0); strand(M, [e, e + V(0, -.06, 0), e + V(.01, -.12, .01)], .036, HAIR2, 'h2')
# 넓은 챙 모자: 뒤로 살짝 젖혀 쓴다
q = rot('x', -.2); hc = V(0, HB + .222, -.016)
for part, m in (([(.112, -.006), (.2, .0), (.262, .02), (.27, .032), (.258, .032), (.2, .014), (.112, .01)], COAT), ([(.128, .0), (.13, .05), (.108, .108), (.05, .126), (0, .124)], COAT), ([(.132, .008), (.137, .012), (.136, .042), (.131, .046)], RED)): z = lathe(part, 30, mat=m, w='head'); z.v = (z.v * V(1, 1, 1.14)) @ q.T + hc; M.add(z, solid=.004 if m == COAT else 0, inner=COAT, sub=1)
M.add(tube([hc + q @ V(math.sin(a) * .268, .032, math.cos(a) * .268 * 1.14) for a in np.linspace(0, 2 * pi, 41)], .006, 5, LINE, 'head', up=Y), sub=0); flower(M, hc + q @ V(.128, .035, .07), (.9, .2, .4), 'head', LACE, GOLD, .034, 2, 6)
ears(M, LINE, .013); save(M, 'sole', C)
