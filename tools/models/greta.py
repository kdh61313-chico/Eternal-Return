# 그레타(광부): 등불 달린 단단한 모자, 먼지 묻은 멜빵바지, 무릎 덧대, 등에 진 바구니, 두 갈래 짧은 금발. 실행: python greta.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (.2, 1.0, .05)), ('h1', 'head', (0, 1.68, -.12)), ('h2', 'h1', (0, 1.54, -.13))]))
C = colors(skin=(0xf8d4b4, .4), hair=(0xf0bc60, .9), hair2=(0xb87c34, .7), hair3=(0xffe4a0, 1), coat=(0xc87830, .1), coat2=(0x4c4438, .1), line=(0xf0dca8, .2), leath=(0x7c5234, .5), shirt=(0xe4dcc4, 0), pant=(0x54607c, .1), boot=(0x4c3828, .6), brass=(0xe0a840, 1), glove=(0x8c6438, .5), steel=(0x98a0a8, 1), belt=(0x44301f, .5), sole=(0x15110d, 0), red=(0xc84c34, .2), glow=(0xfff0a0, .3), gold=(0xf8cc58, 1), lace=(0x8cb4cc, .6))
common(M, SHIRT, LEATH, PANT, .5, False, GLOVE)
for y, a, b in ((1.42, .16, .125), (1.36, .166, .142), (1.3, .162, .142)): wrap(M, y, a, b, .008, RED, torso, flat=.5)
JK = [(1.33, .17, .15, -.004, 0), (1.24, .16, .14, -.004, 0), (1.12, .15, .126, -.004, 0), (1.02, .164, .138, -.004, 0), (.94, .176, .15, -.004, 0)]
v, f = skin([ring((0, y, z), a, b, 27, 2.2) for y, a, b, z, _ in JK]); M.add(Part(v, outward(v, f), PANT, torso), solid=.009, inner=COAT2)
G = apron(M, [(1.4, .085, .162), (1.3, .1, .17), (1.18, .1, .158)], PANT, LINE, COAT2, 9); pouch(M, G(1.29, 0) + V(0, 0, .02), COAT2, PANT, GOLD, (.085, .07, .022), 'chest'); braces(M, LEATH, GOLD, .088, 1.37, 1.2, .015); belt(M, 1.05, .164, .136)
for s, k in (('L', 1), ('R', -1)):
    for y in (1.24, 1.216): M.add(tube(hoop(AX * k, y, -.013, .066, .071), .013, 7, SHIRT, 'arm' + s, up=Y), sub=1)
    kw = lambda p, s=s: {'leg' + s: .5, 'shin' + s: .5}; p = V(LX * k, .53, .07); M.add(lathe([(0, .0), (.052, .0), (.056, .012), (.04, .032), (0, .042)], 16, p, axis='z', mat=LEATH, w=kw), sub=1); [stud(M, p + V(math.sin(a) * .04, math.cos(a) * .04, .024), (0, 0, 1), kw, GOLD, .006) for a in np.linspace(0, 2 * pi, 7)[:-1]]; [M.add(tube(hoop(LX * k, .53 + d, .004, .074, .08), .007, 5, BELT, kw, up=Y, flat=.6), sub=0) for d in (.034, -.034)]
    q = V((LX + .076) * k, .76, .01); M.add(boxp(q, (.03, .11, .09), COAT2, 'leg' + s), sub=0, bevel=.009, sharp=45); M.add(boxp(q + V(.003 * k, .036, 0), (.034, .042, .096), PANT, 'leg' + s), sub=0, bevel=.007, sharp=45); stud(M, q + V(.022 * k, .026, 0), (k, 0, 0), 'leg' + s, GOLD, .009)
cuffs(M, LEATH, LINE, BRASS, 1.08, .955); boots(M, BOOT, LINE, STEEL, .47, 4)
# 짧은 주황 외투
JK = [(1.49, .108, .092, -.012, 58), (1.44, .18, .132, -.01, 52), (1.35, .186, .16, -.004, 52), (1.25, .176, .154, -.004, 56), (1.2, .172, .148, -.004, 60)]; shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .006, out=.007); puff(M, COAT, LINE, 1.25, .086); collar(M, COAT, LINE, .055, 48)
M.add(tube(cr([V(-.07, 1.53, .02), V(0, 1.5, .085), V(.07, 1.53, .02)], 5), .024, 7, RED, 'neck', flat=.7), sub=1); [M.add(tube(cr([V(.0, 1.495, .1), V(.02 * k, 1.45, .13), V(.035 * k, 1.4, .155)], 4), .018, 5, RED, 'chest', flat=.3, taper=[.6, .8, .9, 1, 1.05, 1.1, 1, .8, .3]), sub=1) for k in (1, -1)]
# 등의 바구니와 광석
n = 16
for i in range(n): a = i * 2 * pi / n; M.add(tube([V(math.sin(a) * r, y, -.255 + math.cos(a) * r * .72) for y, r in ((1.1, .085), (1.22, .104), (1.36, .122))], .012, 4, LEATH if i % 2 else LINE, 'chest', up=V(math.sin(a), 0, math.cos(a)), flat=.5), sub=0)
for y, r in ((1.105, .088), (1.17, .099), (1.24, .109), (1.31, .117), (1.362, .125)): M.add(tube([V(math.sin(a) * r, y, -.255 + math.cos(a) * r * .72) for a in np.linspace(0, 2 * pi, 25)], .008 if y < 1.36 else .013, 5, LEATH, 'chest', up=Y), sub=0)
v, f = skin([ring((0, y, -.255), a, a * .72, 16) for y, a in ((1.1, .08), (1.32, .112))], True, True, True); M.add(Part(v, outward(v, f), COAT2, 'chest'), sub=0)
rd = random.Random(4)
for i in range(11): r = rd.uniform(.022, .044); a = i * 2.4; c = V(math.sin(a) * .07 * (i % 3) / 2, 1.345 + rd.random() * .045, -.255 + math.cos(a) * .05 * (i % 3) / 2); o = lathe([(0, -r), (r * .85, -r * .35), (r, r * .3), (r * .4, r * .95), (0, r * 1.1)], 6, mat=[STEEL, GOLD, LACE, COAT2][i % 4], w='chest'); o.v = o.v @ (rot('x', rd.random() * 3) @ rot('z', rd.random() * 3)).T + c; M.add(o, sub=0, sharp=30)
for k in (1, -1): M.add(tube(cr([V(.08 * k, 1.36, -.18), V(.11 * k, 1.5, -.06), V(.12 * k, 1.485, .06), V(.135 * k, 1.34, .122), V(.166 * k, 1.17, .05), V(.09 * k, 1.14, -.17)], 5), .015, 6, BELT, torso, flat=.4), sub=1)
# 허리의 망치, 정, 물통
M.add(tube([V(-.19, 1.03, .04), V(-.21, .84, .04)], .01, 6, LEATH, 'hips'), sub=0); M.add(boxp((-.192, 1.03, .04), (.034, .034, .085), STEEL, 'hips'), sub=0, bevel=.006, sharp=45); pouch(M, (.2, .97, -.03), LEATH, BELT, GOLD, (.07, .08, .05), 'hips', 1.5)
c = V(.2, .94, .08); M.add(lathe([(0, -.05), (.036, -.046), (.042, 0), (.036, .046), (.015, .056), (.015, .07), (0, .07)], 14, c, mat=STEEL, w='bell'), sub=0, sharp=50); wr = lambda y: M.add(tube(hoop(c[0], c[1] + y, c[2], .043, .043), .005, 5, BRASS, 'bell', up=Y), sub=0); wr(.0); wr(.03)
S = hair(M, 'swept', .06, .01, 138, -.02, 3, 15, .02)
for k in (1, -1):
    P = cr([(.085 * k, HB + .06, -.075), (.135 * k, HB + .0, -.05), (.15 * k, HB - .08, .0), (.14 * k, HB - .17, .05)], 5); cord(M, P, lambda p: {'h1': 1} if p[1] > HB - .06 else {'h2': 1}, HAIR, .0, 2) if False else plait(M, P, lambda p: {'h1': 1} if p[1] > HB - .06 else {'h2': 1}, .025); e = P[-1]; M.add(tube([e + V(0, .02, 0), e - V(0, .014, 0)], .026, 8, RED, 'h2'), sub=0); [strand(M, [e, e + V(.012 * i * k, -.045, .004), e + V(.03 * i * k, -.085, .006)], .024, [HAIR3, HAIR, HAIR2][i + 1], 'h2') for i in (-1, 0, 1)]
# 등불 달린 모자
T = hat(M, [(.156, .2), (.15, .206), (.134, .214), (.134, .25), (.12, .3), (.075, .335), (.03, .345)], BRASS, BELT, (.137, .222, LEATH, .011), (0, .012, -.012), -.1, 'head', 1.14, 0, 40)
for a in (-.55, 0, .55): M.add(tube([T(V(math.sin(a) * r * .5, HB + y, -math.cos(t) * r * 1.14 - .008)) for t in np.linspace(.15, pi - .15, 15) for r, y in (((.137, .236 + .108 * math.sin(t)),))], .007, 5, GOLD, 'head', up=V(1, 0, 0)), sub=0)
c = T(V(0, HB + .262, .16)); z = lathe([(0, -.03), (.03, -.03), (.036, .012), (.03, .018), (.026, .008), (0, .004)], 18, c, axis='z', mat=STEEL, w='head'); M.add(z, sub=0, sharp=40); M.add(lathe([(0, .004), (.027, .008), (.022, .02), (0, .026)], 18, c, axis='z', mat=GLOW, w='head'), sub=1); M.add(tube([c + V(math.cos(a) * .034, math.sin(a) * .034, .014) for a in np.linspace(0, 2 * pi, 21)], .005, 5, GOLD, 'head', up=V(0, 0, 1)), sub=0)
# 뺨의 반창고
c = V(.074, HB + .062, .108); M.add(boxp(c, (.034, .012, .003), LINE, 'head', rot('y', .62) @ rot('z', .5)), sub=0);
# 3.2에서 다듬은 장식
for k in (1, -1):
    for j, (y, r) in enumerate(((1.485, .072), (1.452, .086), (1.415, .096))): v, f = skin([ring((AX * k * 1.0, y + dy, -.013), r * q, r * q * 1.08, 20, 2.1) for dy, q in ((.022, .35), (.016, .8), (0, 1.0), (-.012, 1.0), (-.014, .92))], True, True, True); M.add(Part(v, outward(v, f), [LEATH, BELT, LEATH][j], yw), sub=1); [stud(M, (AX * k + math.sin(a) * r * k, y - .004, -.013 + math.cos(a) * r * 1.08), (math.sin(a) * k, .1, math.cos(a)), yw, STEEL, .009, .005) for a in np.linspace(.2, pi - .2, 5)]
B = hug(M, .2, 0, .02)
M.add(tube(cr([V(-.12, 1.47, .1), V(-.17, 1.36, .15), V(-.185, 1.2, .14), V(-.2, 1.06, .08)], 5), .013, 6, RED, torso), sub=1)
for i in range(4): cord(M, [V(-.215 + math.sin(a) * .012, .9 + math.cos(a) * (.075 + i * .006), .03 - i * .013 + math.sin(a) * .06) for a in np.linspace(0, 2 * pi, 21)], 'hips', LINE if i % 2 else GOLD, .008, 1)
for i, (x, y, h) in enumerate(((.1, .82, .03), (.085, .7, .024), (-.1, .76, .027))): M.add(boxp((x, y, .088), (h * 1.6, h * 1.5, .006), [COAT, RED, LINE][i], 'legL' if x > 0 else 'legR', rot('z', .15 * i)), sub=0, bevel=.002, sharp=40)
stripe(M, LINE, .005, .96, .6)
save(M, 'greta', C)
