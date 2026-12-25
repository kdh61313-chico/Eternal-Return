# 치요(연 장인): 하늘빛 짧은 겉옷, 등에 진 마름모 연, 긴 꼬리 리본, 옆으로 묶은 푸른빛 검은 머리. 실행: python chiyo.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.17, 1.03, .04)), ('h1', 'head', (.09, 1.8, -.08)), ('h2', 'h1', (.13, 1.6, -.08))]))
C = colors(skin=(0xf8d8c0, .3), hair=(0x2c3a58, .9), hair2=(0x1c2540, .6), hair3=(0x6cb4e8, 1), coat=(0x58b4e0, .1), coat2=(0xf4f6f2, 0), line=(0x284a7c, .2), leath=(0x8a5c38, .4), shirt=(0xfaf8f2, 0), pant=(0x2c4270, .1), boot=(0x3c4a6c, .4), brass=(0xe4c060, 1), glove=(0xf8d8c0, .2), steel=(0xc8d4dc, 1), belt=(0xe05a48, .3), sole=(0x1a1c28, 0), red=(0xf0604c, .4), glow=(0xfff0b0, 0), gold=(0xf0cc70, 1), lace=(0xffc850, .2))
common(M, SHIRT, LINE, SHIRT, .44, True, GLOVE)
JK = [(1.485, .1, .082, -.012, 24), (1.44, .172, .124, -.01, 12), (1.35, .176, .15, -.004, 4), (1.26, .16, .138, -.004, 3), (1.16, .138, .112, -.004, 3), (1.1, .136, .11, -.004, 4)]
shell(M, JK, COAT, LINE); arms(M, COAT, LINE, 1.02, .05, COAT2); boots(M, COAT2, LINE, RED, .42, 2)
for k in (1, -1): M.add(tube(cr([(.088 * k, 1.5, .035), (.07 * k, 1.43, .12), (.012 * k, 1.33, .155), (-.03 * k, 1.24, .142)], 4), .014, 6, COAT2, torso, flat=.4), sub=1)
# 넓은 허리띠와 끈
v, f = skin([ring((0, y, -.004), a, b, 24, 2.2) for y, a, b in [(1.045, .15, .118), (1.05, .158, .125), (1.1, .15, .116), (1.15, .146, .116), (1.155, .138, .108)]]); M.add(Part(v, outward(v, f), RED, torso), sub=1); cord(M, [(math.sin(a) * .16, 1.1, math.cos(a) * .127 - .004) for a in np.linspace(0, 2 * pi, 21)], torso, LACE, .01, 2); flower(M, (0, 1.1, .132), (0, 0, 1), torso, COAT2, GOLD, .03, 2, 6)
# 주름치마: 남색과 흰 띠
for k in (1, -1):
    SK = [(1.05, .156, .124, -.004, (0, 180)), (.94, .204, .172, -.008, (0, 180)), (.82, .24, .208, -.012, (0, 180)), (.74, .256, .224, -.014, (0, 180))]; frill(M, SK, tw(k), PANT, k, 9, .016, .007, LINE); M.add(tube([at(.775, .252, .22, -.013, d * k, out=.019) for d in np.linspace(2, 178, 25)], .006, 5, COAT2, tw(k), up=Y), sub=0)
# 등에 진 마름모 연
def kite(c, sx, sy, q, w, a, b):
    c = V(*c); P = [V(0, sy, 0), V(sx, sy * .15, 0), V(0, -sy, 0), V(-sx, sy * .15, 0)]; O = V(0, sy * .15, .02)
    for i in range(4): pp = [c + q @ x for x in (O, P[i], P[(i + 1) % 4])]; pts = np.array(pp + [p - q @ V(0, 0, .006) for p in pp]); fs = [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]; M.add(Part(pts, outward(pts - np.mean(pts, 0), fs), a if i % 2 else b, w), sub=0, sharp=30)
    M.add(tube([c + q @ x for x in P + [P[0]]], .007, 5, LEATH, w), sub=0); M.add(tube([c + q @ P[0], c + q @ P[2]], .007, 5, LEATH, w), sub=0); M.add(tube([c + q @ P[1], c + q @ O, c + q @ P[3]], .006, 5, LEATH, w), sub=0)
    return c + q @ P[2]
E0 = kite((0, 1.33, -.2), .21, .3, rot('z', .22) @ rot('y', pi) @ rot('x', .12), 'chest', COAT, COAT2); M.add(tube([E0 + V(math.cos(a) * .02, math.sin(a) * .02, -.01) for a in np.linspace(0, 2 * pi, 11)], .005, 4, GOLD, 'chest'), sub=0)
for i, (m, dx) in enumerate(((RED, -.04), (LACE, .02), (COAT, .07))):
    T = cr([E0, E0 + V(dx, -.16, -.06), E0 + V(dx * 1.8 + .02, -.34, -.08), E0 + V(dx * 2 - .02, -.5, -.12)], 5); M.add(tube(T, .021, 6, m, tw(1 if dx > 0 else -1), flat=.18), sub=1)
    if i == 1: [M.add(boxp(T[j], (.055, .02, .01), RED, tw(1), rot('z', .5 if j % 2 else -.5)), sub=0, bevel=.003) for j in (5, 9, 13)]
wrap(M, 1.36, .174, .153, .008, LEATH, torso, z=-.012, tilt=.05, flat=.5)
# 허리의 작은 얼레
c = V(-.19, .97, .06)
for y in (-.04, .04): z = lathe([(0, 0), (.036, 0), (.036, .009), (0, .009)], 14, c + V(0, y, 0), mat=LEATH, w='hips'); M.add(z, sub=0, sharp=45)
M.add(lathe([(.018, -.036), (.024, -.02), (.026, 0), (.024, .02), (.018, .04)], 14, c, mat=COAT2, w='hips'), sub=0)
for s, k in (('L', 1), ('R', -1)): M.add(tube(hoop(AX * k, .995, -.015, .052, .056), .01, 6, RED, 'fore' + s, up=Y, flat=.6), sub=0)
scarf(M, COAT2, .016, 1.528)
# 옆으로 묶은 머리와 바람개비 장식
S = hair(M, 'blunt', .04, .01, 81, -.04, 3, 15, .03); T0 = V(.105, HB + .19, -.07)
tress(M, T0, [(.16, HB + .2, -.09), (.19, HB + .06, -.08), (.17, HB - .14, -.05), (.2, HB - .32, -.04)], .034, 8, .026, 14)
q = rot('y', 1.1); c = T0 + V(.022, .025, .02)
for i in range(4):
    r = q @ rot('z', i * pi / 2)
    for T, m in (([(0, 0), (.064, 0), (.05, .036)], [RED, COAT2, LACE, COAT][i]), ([(0, 0), (.05, .036), (.012, .026)], [LACE, RED, COAT, COAT2][i])): pts = np.array([c + r @ V(x, y, z) for z in (.004, -.002) for x, y in T]); M.add(Part(pts, outward(pts - np.mean(pts, 0), [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]), m, 'h1'), sub=0, sharp=30)
stud(M, c + q @ V(0, 0, .012), q @ V(0, 0, 1), 'h1', GOLD, .012)
for k in (1, -1): tassel(M, (k * .094, HB + .075, -.002), 'head', LACE, GOLD, .045, .007)
save(M, 'chiyo', C)
