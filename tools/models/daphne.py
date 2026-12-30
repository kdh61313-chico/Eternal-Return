# 다프네(비눗방울 공연가): 산호빛 양갈래 낮은 머리와 고리 비녀, 기울여 쓴 작은 모자. 남색 몸판에 크림색 부푼 소매, 꽃잎처럼 겹친 하늘, 연보라, 분홍 치마, 짧은 어깨 망토, 허리의 방울 구슬과 비눗물 병. 실행: python daphne.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.19, 1.0, .06)), ('h1', 'head', (.12, 1.66, -.06)), ('h2', 'head', (-.12, 1.66, -.06))]))
C = colors(skin=(0xf8dcca, .4), hair=(0xf08c94, 1), hair2=(0xb85070, .9), hair3=(0xffc8b0, 1), coat=(0x26345c, .5), coat2=(0x8cd4dc, .5), line=(0xf0d49c, .7), leath=(0x5c3c44, .7), shirt=(0xd8ccc8, .1), pant=(0x222c4c, .3), boot=(0x2c3858, .9), brass=(0xe4bc6c, 1), glove=(0xd8ccc8, .3), steel=(0xe8f4fc, 1), belt=(0x5c3c44, .5), sole=(0x141828, 0), red=(0xf0a0c4, .5), glow=(0xa8ecf4, .6), gold=(0xf0cc78, 1), lace=(0xe0d4d4, .1))
common(M, SHIRT, GLOVE, PANT, .5, True, GLOVE)
JK = [(1.515, .062, .058, -.014), (1.475, .108, .09, -.012), (1.42, .152, .124, -.006), (1.34, .163, .147, -.002), (1.25, .148, .134, -.002), (1.17, .134, .117, -.003), (1.07, .15, .125, -.003)]
v, f = skin([ring((0, y, z), a, b, 28, 2.2) for y, a, b, z in JK], True); M.add(Part(v, outward(v, f), SHIRT, torso), sub=1)
X = lambda y, i: float(np.interp(y, [j[0] for j in JK][::-1], [j[i] for j in JK][::-1])); P = lambda y, d, o=.012: at(y, X(y, 1), X(y, 2), X(y, 3), d, out=o)
# 남색 몸판: 물결 윗단, 엇갈린 끈과 진주 단추
top = lambda d: 1.375 + .014 * math.cos(math.radians(d * 3)); VR = [np.array([P(top(d) * (1 - t) + 1.05 * t, d, .013) for d in np.linspace(0, 360, 49)]) for t in np.linspace(0, 1, 8)]
vs = np.concatenate(VR); n = 49; M.add(Part(vs, [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1)[::-1] for i in range(7) for j in range(n - 1)], COAT, torso), solid=.008, inner=COAT, sub=1)
M.add(tube([q + V(0, .002, 0) for q in VR[0]], .0065, 6, GOLD, torso, up=Y), sub=0)
for i in range(4):
    y = 1.32 - i * .055
    for k in (1, -1): M.add(tube([P(y, 11 * k, .024), P(y - .045, -11 * k, .026)], .0042, 5, COAT2, torso), sub=0); stud(M, P(y, 13 * k, .024), (.2 * k, 0, 1), torso, STEEL, .008, .006)
for k in (1, -1): M.add(tube([P(top(24) - t * .3, (24 - 6 * t) * k, .024) for t in np.linspace(0, 1, 8)], .005, 5, LINE, torso), sub=0)
# 짧은 어깨 망토: 세 겹 꽃잎 단
frl = lambda y, a, b, z, m, am, q: M.add(tube([at(y + am * math.cos(math.radians(d * q)), a + am * .5 * math.sin(math.radians(d * q)), b + am * .5 * math.sin(math.radians(d * q)), z, d, out=.012) for d in np.linspace(0, 360, 73)], .0058, 6, m, yw, up=Y), sub=0)
CP = [(1.51, .075, .07, -.014), (1.475, .13, .112, -.014), (1.43, .196, .146, -.012), (1.375, .226, .168, -.012)]
R_ = [np.array([at(y - (.012 * math.cos(t * pi * 18) if i == 3 else 0), a, b, z, 14 + 332 * t, out=.012) for t in np.linspace(0, 1, 61)]) for i, (y, a, b, z) in enumerate(CP)]
n = 61; vs = np.concatenate(R_); M.add(Part(vs, [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1)[::-1] for i in range(3) for j in range(n - 1)], COAT2, yw), solid=.008, inner=RED, sub=1)
M.add(tube(list(R_[3]), .0055, 6, GOLD, yw, up=Y), sub=0); M.add(tube([q * V(1, 1, 1) + V(0, .03, 0) for q in R_[3]], .0036, 5, LACE, yw, up=Y), sub=0)
for e in (0, -1): M.add(tube([r[e] for r in R_], .0055, 6, GOLD, yw), sub=0)
bow(M, V(0, 1.47, .108), 'chest', RED, .058, STEEL, tail=1.6); collar(M, SHIRT, GOLD, .04, 30)
# 소매와 장갑
puff(M, SHIRT, GOLD, 1.2, .088); sleeve(M, 1.2, RED, .078, .009, .004); sleeve(M, 1.185, GOLD, .076, .004)
for s, k in (('L', 1), ('R', -1)):
    for y, r, m in ((1.04, .056, LACE), (1.02, .058, COAT2), (1.0, .054, GOLD)): M.add(tube(hoop(AX * k, y, -.012, r, r * 1.06), .008 if m != GOLD else .0045, 6, m, 'fore' + s, up=Y), sub=0)
    bow(M, V((AX + .002) * k, 1.03, .052), 'fore' + s, RED, .024, GOLD, tail=.8)
# 겹친 꽃잎 치마: 안쪽부터 남색, 하늘, 연보라빛 분홍, 크림
skirt(M, [(1.07, .154, .126), (.94, .21, .184), (.78, .264, .246), (.62, .292, .28)], COAT, GOLD, [(.65, LINE, .005), (.68, GOLD, .003)], 12, .016)
CW = lambda p: {'hips': ss(.68, 1.0, p[1]), 'cbL' if p[0] > 0 else 'cbR': 1 - ss(.68, 1.0, p[1])}
def petal(d, L, w, m, edge, out):
    rows = []
    for t in np.linspace(0, 1, 9):
        y = 1.075 - L * t; a = float(np.interp(y, [.62, .78, .94, 1.07], [.292, .264, .21, .156])) + out * (.4 + t); b = float(np.interp(y, [.62, .78, .94, 1.07], [.28, .246, .184, .128])) + out * (.4 + t); h = w * math.sin(pi * min(1, .28 + t * .72)) ** .6 if t < 1 else .4
        rows.append(np.array([at(y, a, b, -.004, d + h * u, out=.006 + .012 * (1 - u * u) * t) for u in np.linspace(-1, 1, 7)]))
    vs = np.concatenate(rows); M.add(Part(vs, [(i * 7 + j, (i + 1) * 7 + j, (i + 1) * 7 + j + 1, i * 7 + j + 1) for i in range(8) for j in range(6)], m, CW), solid=.007, inner=m, sub=1)
    M.add(tube([r[0] for r in rows] + [r[-1] for r in rows[::-1]], .0045, 5, edge, CW), sub=0)
for i in range(8): petal(22 + i * 45, .36, 25, COAT2, GOLD, .02)
for i in range(7): petal(48 + i * 44, .26, 24, RED if i % 2 else LACE, LINE, .036)
belt(M, 1.075, .166, .14); buckle(M, (0, 1.075, .158), torso, GOLD, (.052, .044, .013)); bow(M, V(0, 1.06, -.165), 'hips', COAT2, .1, GOLD, n=(0, 0, -1), tail=2.2)
# 방울 구슬 사슬: 빛을 머금은 크고 작은 구슬
B_ = lambda c, r, m, w: (M.add(lathe([(0, -r), (r * .7, -r * .7), (r, 0), (r * .7, r * .7), (0, r)], 16, c, mat=m, w=w), sub=1), M.add(lathe([(0, -r * .22), (r * .22, 0), (0, r * .22)], 8, np.array(c) + V(-.35, .45, .72) * r, mat=LACE, w=w), sub=0))
for i, d in enumerate(range(-78, 79, 26)):
    if abs(d) < 10: continue
    p = at(1.02 - .02 * (i % 2), .19, .164, -.004, d, out=.03); chain(M, [p + Y * .05, p + Y * .012], 'hips', GOLD, .007, .0022); B_(p - Y * .012, .024 + .006 * (i % 2), [GLOW, RED, STEEL][i % 3], 'hips')
c = V(.225, .96, .05); M.add(lathe([(0, -.06), (.034, -.056), (.042, -.02), (.036, .02), (.016, .036), (.016, .058), (0, .058)], 14, c, mat=GLOW, w='bell'), sub=1)
for y, r, m in ((-.05, .038, GOLD), (.03, .026, GOLD), (.056, .02, LEATH)): M.add(tube(hoop(c[0], c[1] + y, c[2], r, r), .005, 6, m, 'bell', up=Y), sub=0)
c = V(-.225, .96, .04); M.add(tube([c + V(0, .07 + math.cos(a) * .045, math.sin(a) * .045) for a in np.linspace(0, 2 * pi, 25)], .0055, 6, GOLD, 'hips', up=V(1, 0, 0)), sub=0); M.add(tube([c + Y * .025, c - Y * .1], .0065, 6, LEATH, 'hips'), sub=0)
# 장화와 무릎 리본
boots(M, BOOT, COAT2, GOLD, .5, 4)
for k in (1, -1): bow(M, V(LX * k, .5, .078), 'shin' + ('L' if k > 0 else 'R'), RED, .034, STEEL, tail=1)
# 머리: 부드러운 앞머리, 낮게 묶은 양갈래, 고리 비녀, 기울인 작은 모자
S = hair(M, 'part', .02, .02, 91, .03, 4, 15, .024)
for k in (1, -1):
    S([(.085 * k, HB + .24, .06), (.122 * k, HB + .14, .08), (.116 * k, HB + .02, .095), (.09 * k, HB - .06, .1)], .024, HAIR); S([(.1 * k, HB + .18, .07), (.128 * k, HB + .07, .084), (.104 * k, HB - .03, .1)], .012, HAIR3)
    b = 'h1' if k > 0 else 'h2'; r = V(.112 * k, HB + .02, -.07); M.add(tube([r + V(math.cos(a) * .03, .0, math.sin(a) * .03) for a in np.linspace(0, 2 * pi, 17)], .011, 6, GOLD, b, up=Y), sub=0)
    for j in range(5):
        a = j * 1.257; o = V(math.cos(a) * .02, 0, math.sin(a) * .02); q = cr([r + o, r + o * 1.9 + V(.05 * k, -.07, -.012), r + o * 2.3 + V(.07 * k, -.19, 0), r + o * 1.8 + V(.045 * k, -.31, .02), r + o * .7 + V(.08 * k + .01 * math.sin(a), -.4, .035)], 5); M.add(tube(q, .025, 7, [HAIR, HAIR3, HAIR, HAIR2, HAIR][j], b, taper=[.55 + .75 * math.sin(pi * min(1, u * .9 + .12)) if u < .98 else .1 for u in np.linspace(0, 1, len(q))]), sub=0)
    bow(M, r + V(.016 * k, .012, .036), b, COAT2, .034, STEEL, n=(.5 * k, 0, 1), tail=1.1); B_(r + V(.03 * k, .05, .02), .017, GLOW, 'head')
hc = V(-.055, HB + .285, .03); Rh = rot('z', .3)
for prof, m in (([(0, 0), (.088, 0), (.092, .006), (.088, .012), (.056, .014), (.052, .07), (.056, .084), (0, .086)], COAT),): L = lathe(prof, 24, (0, 0, 0), mat=m, w='head'); L.v = np.array(L.v) @ Rh.T + hc; M.add(L, sub=0, sharp=50)
for y, r_, m, th in ((.022, .058, RED, .008), (.034, .057, GOLD, .003), (.008, .092, GOLD, .004), (.084, .056, GOLD, .003)): M.add(tube([Rh @ V(math.cos(a) * r_, y, math.sin(a) * r_) + hc for a in np.linspace(0, 2 * pi, 25)], th, 6, m, 'head', up=Y), sub=0)
for (x, y, z), r_, m in (((.045, .03, .045), .022, GLOW), ((.066, .055, .03), .014, RED), ((.03, .058, .05), .011, STEEL)): B_(Rh @ V(x, y, z) + hc, r_, m, 'head')
for i, m in enumerate((COAT2, LACE, RED)): leafp(M, hc + Rh @ V(-.05, .03, 0), hc + Rh @ V(-.11 - .02 * i, .13 - .035 * i, -.05 - .02 * i), 'head', m, .018, V(-.3, 0, 1))
ears(M, GLOW, .013)
save(M, 'daphne', C)
