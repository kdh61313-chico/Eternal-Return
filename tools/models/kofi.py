# 코피(북 장인): 한쪽 어깨에 두른 무늬 천, 등에 멘 북, 짧게 꼬아 올린 머리. 실행: python kofi.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'chest', (0, 1.3, -.22)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.64, -.18))]))
C = colors(skin=(0x6a3e28, .5), hair=(0x201614, .5), hair2=(0x140e0e, .3), hair3=(0xd89040, .6), coat=(0xe87c2c, .1), coat2=(0x2c4c8c, .1), line=(0xf4c850, .3), leath=(0x8c5a34, .5), shirt=(0x2a2430, 0), pant=(0x3a3040, .1), boot=(0x5c3a24, .6), brass=(0xe4b04c, 1), glove=(0x6a3e28, .4), steel=(0xc0b8a8, .8), belt=(0x4c2c1c, .5), sole=(0x18110e, 0), red=(0xc83c34, .2), glow=(0xffe0a0, 0), gold=(0xf0c050, 1), lace=(0xf4ead4, 0))
common(M, SHIRT, LEATH, PANT, .36, False, GLOVE)
JK = [(1.47, .13, .1, -.012, 34), (1.42, .176, .13, -.01, 30), (1.32, .176, .152, -.004, 24), (1.2, .162, .136, -.004, 20), (1.08, .158, .13, -.004, 20)]
shell(M, JK, COAT2, LINE); piping(M, JK, torso, GOLD, .005, out=.007); boots(M, BOOT, LINE, GOLD, .34, 2)
# 어깨에서 허리로 흐르는 천: 띠마다 색이 다르다
for i, m in enumerate((COAT, LINE, COAT, RED, COAT, LINE, COAT)):
    o = (i - 3) * .026; M.add(tube(cr([(-.17 + o * .4, 1.12 - o, .13), (-.05, 1.26 - o, .168), (.1, 1.4 - o * .7, .15), (.19, 1.485 - o * .35, .03), (.13, 1.42 - o * .5, -.13), (-.03, 1.27 - o, -.158), (-.165, 1.12 - o, -.1)], 5), .017, 6, m, torso, flat=.5), sub=1)
TR = [(1.06, .166, .138, -.004, (0, 180)), (.93, .2, .17, -.006, (0, 180)), (.8, .226, .196, -.01, (0, 180)), (.68, .238, .21, -.012, (0, 180))]
for k in (1, -1):
    frill(M, TR, tw(k), COAT, k, 7, .014, .008, LINE)
    for y, a, b, m in ((.9, .207, .177, LINE), (.84, .219, .189, COAT2), (.78, .229, .199, RED)): M.add(tube([at(y, a, b, -.008, d * k, out=.017) for d in np.linspace(2, 178, 23)], .008, 5, m, tw(k), up=Y), sub=0)
belt(M, 1.07, .17, .142)
for s, k in (('L', 1), ('R', -1)):
    for y, r, m in ((1.36, .064, GOLD), (1.335, .064, RED), (1.02, .052, GOLD), (1.0, .051, COAT), (.98, .05, GOLD)): M.add(tube(hoop(AX * k, y, -.015, r, r * 1.06), .009, 6, m, ('arm' if y > 1.2 else 'fore') + s, up=Y), sub=0)
# 등에 멘 북
q = rot('z', .7) @ rot('x', .1); c = V(0, 1.24, -.25)
for part, m in (([(0, -.17), (.09, -.17), (.075, -.05), (.1, .1), (.13, .19), (0, .19)], LEATH), ([(0, .19), (.134, .19), (.134, .205), (0, .21)], LACE), ([(.13, .16), (.142, .165), (.142, .185), (.13, .19)], GOLD), ([(.085, -.17), (.096, -.165), (.09, -.145), (.08, -.14)], GOLD)): z = lathe(part, 20, mat=m, w='bell'); z.v = z.v @ q.T + c; M.add(z, sub=0, sharp=45)
for i in range(12): a = i * pi / 6; b_ = a + pi / 12; M.add(tube([c + q @ V(math.sin(a) * .14, .17, math.cos(a) * .14), c + q @ V(math.sin(b_) * .098, .0, math.cos(b_) * .098), c + q @ V(math.sin(b_) * .092, -.14, math.cos(b_) * .092)], .0045, 4, LINE if i % 2 else LACE, 'bell'), sub=0)
for i in range(3): stud(M, at(1.44 - i * .02, .12, .1, .01, (i - 1) * 26, out=.02), (0, .2, 1), torso, [RED, GOLD, COAT2][i], .018)
# 짧게 꼬아 올린 머리
head(M); cap(M, .04); rd = random.Random(4)
for r, (y, n) in enumerate(((.286, 5), (.268, 9), (.24, 12))):
    for i in range(n):
        a = (i + r * .5) * 2 * pi / n
        rr = [.03, .064, .088][r]; p = V(math.sin(a) * rr, HB + y, math.cos(a) * rr * 1.12); d = V(math.sin(a) * (.5 + r * .16), 1.05 - r * .28, math.cos(a) * (.5 + r * .16)); d /= np.linalg.norm(d); l = rd.uniform(.05, .07); cord(M, [p, p + d * l * .5, p + d * l], 'head', HAIR if i % 3 else HAIR2, .012, 2); stud(M, p + d * l, d, 'head', HAIR3 if (i + r) % 3 == 0 else HAIR, .0105)
M.add(loop([(math.sin(a) * .1005, HB + .186 + math.cos(a) * .012, math.cos(a) * .121 - .004) for a in np.linspace(0, 2 * pi, 41)[:-1]], .009, .019, COAT, 'head'), sub=1)
for i in range(12): a = i * pi / 6; stud(M, (math.sin(a) * .11, HB + .186 + math.cos(a) * .012, math.cos(a) * .131 - .004), (math.sin(a), 0, math.cos(a)), 'head', GOLD, .006)
ears(M, GOLD, .015); save(M, 'kofi', C)
