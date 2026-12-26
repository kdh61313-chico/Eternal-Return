# 아이누르(매사냥꾼): 털 두른 무늬 조끼, 두꺼운 매 장갑, 어깨에 앉은 매, 털을 두른 펠트 모자와 두 갈래 긴 머리. 실행: python ainur.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'chest', (.2, 1.5, -.02)), ('h1', 'head', (0, 1.72, -.06)), ('h2', 'h1', (0, 1.5, .0))]))
C = colors(skin=(0xecc4a0, .3), hair=(0x342424, .9), hair2=(0x201618, .6), hair3=(0x8c5c44, 1), coat=(0xa83c38, .2), coat2=(0x2c3c5c, .2), line=(0xf0c868, .5), leath=(0x8c5a34, .4), shirt=(0xf4ead4, 0), pant=(0x3c3438, .1), boot=(0x7c4c2c, .5), brass=(0xe0b454, 1), glove=(0x9c683c, .4), steel=(0xc0ccd0, 1), belt=(0x4c2c1c, .5), sole=(0x17110e, 0), red=(0xe0503c, .2), glow=(0x7ce0e0, .1), gold=(0xf4cc60, 1), lace=(0xfaf2e0, .1))
common(M, SHIRT, LEATH, PANT, .52, False, GLOVE)
JK = [(1.47, .128, .1, -.012, 40), (1.42, .172, .13, -.01, 32), (1.34, .174, .15, -.004, 20), (1.24, .154, .134, -.004, 12), (1.14, .142, .116, -.004, 9), (1.04, .166, .138, -.004, 11)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .006, out=.008); arms(M, SHIRT, COAT, 1.03, .024, RED); boots(M, BOOT, LINE, GOLD, .52, 2)
TR = [(1.03, .168, .14, -.004, (12, 178)), (.9, .208, .178, -.01, (16, 176)), (.78, .234, .206, -.016, (22, 174)), (.68, .246, .22, -.02, (28, 172))]
tails(M, TR, COAT, edge=LINE)
for k in (1, -1):
    # 조끼의 뿔 무늬 자수
    for y, d in ((1.32, 40), (1.2, 34)):
        for j in (1, -1): M.add(tube([at(y + .028 * j * (1 - t) + .02 * math.sin(t * 5) * j, .17, .147, -.004, (d + 26 * t - 8 * t * t) * k, out=.012) for t in np.linspace(0, 1, 9)], .006, 5, GOLD, torso, taper=[1.2] + [1] * 6 + [.8, .5]), sub=0)
    for i in range(6): d = 34 + i * 25; y = .72; p = at(y, .242, .214, -.018, d * k, out=.014); q = V(math.sin(math.radians(d * k)), 0, math.cos(math.radians(d * k))); flower(M, p, q, tw(k), [GOLD, GLOW][i % 2], RED, .017, 1, 4)
    fluff(M, [at(y, a, b, z, o * k, out=.01) for y, a, b, z, o in ((1.03, .168, .14, -.004, 12), (.9, .208, .178, -.01, 17), (.79, .234, .206, -.016, 23), (.69, .246, .22, -.02, 28))], .02, tw(k), [LACE, SHIRT], 31 + k)
fluff(M, [(math.sin(a) * .12, 1.505 - .02 * math.cos(a), math.cos(a) * .102 - .014) for a in np.linspace(.35, 2 * pi - .35, 17)], .036, lambda p: {'chest': .7, 'neck': .3}, [LACE, SHIRT, LACE], 33, 3)
belt(M, 1.1, .163, .138); [stud(M, at(1.1, .168, .143, -.004, d, out=.008), (math.sin(math.radians(d)), 0, math.cos(math.radians(d))), 'hips', GLOW if i % 2 else GOLD, .013) for i, d in enumerate((-80, -55, -30, 30, 55, 80))]
# 두꺼운 매 장갑(왼손)
v, f = skin([ring((AX, y, -.015), a, a * 1.06, 18) for y, a in ((1.19, .07), (1.185, .088), (1.12, .084), (1.04, .07), (.96, .062), (.955, .052))], True, True, True); M.add(Part(v, outward(v, f), LEATH, 'foreL'), sub=1)
for y, r in ((1.18, .09), (1.1, .083), (.97, .065)): M.add(tube(hoop(AX, y, -.015, r, r * 1.06), .008, 6, GOLD if y > 1.15 else BELT, 'foreL', up=Y), sub=0)
for i in range(5): p = V(AX + .086, 1.17, -.04 + i * .013); M.add(tube([p, p + V(.02, -.07 - .01 * (i % 2), 0)], .006, 4, LEATH, 'foreL', flat=.4), sub=0)
# 어깨 위의 매
c = V(.215, 1.6, -.02); w = 'bell'
b0 = lathe([(0, -.085), (.026, -.07), (.042, -.02), (.044, .02), (.034, .055), (.026, .072), (0, .078)], 14, mat=LACE, w=w); b0.v = b0.v @ rot('x', .3).T + c; M.add(b0, sub=1)
h = c + V(0, .098, .034); hd = lathe([(0, -.034), (.022, -.026), (.031, -.002), (.025, .022), (0, .032)], 14, h, mat=LEATH, w=w); M.add(hd, sub=1)
M.add(tube(cr([h + V(0, .004, .026), h + V(0, .0, .044), h + V(0, -.016, .048)], 3), .01, 6, GOLD, w, taper=[1.2, 1.1, 1, .9, .7, .4, .1]), sub=0)
for k in (1, -1):
    stud(M, h + V(.022 * k, .007, .018), (k, .1, .6), w, BELT, .0068, .006); M.add(tube([h + V(.012 * k, .018, .024), h + V(.027 * k, .016, .012)], .005, 4, HAIR2, w), sub=0)
    for i in range(5): u = i / 4; M.add(tube([c + V(.03 * k, .05 - u * .02, .0), c + V(.05 * k, .0 - u * .03, -.02 - u * .008), c + V((.044 - u * .014) * k, -.07 - u * .05, -.05 - u * .03)], .021, 5, [HAIR3, LEATH, HAIR3, BELT, LEATH][i], w, flat=.3, taper=[.7, 1, .15]), sub=1)
    M.add(tube([c + V(.016 * k, -.07, .012), c + V(.018 * k, -.098, .022)], .008, 5, GOLD, w), sub=0); [M.add(tube([c + V(.018 * k, -.097, .02), c + V(.018 * k + j * .012, -.103, .046)], .0055, 4, GOLD, w, taper=[1, .3]), sub=0) for j in (-1, 0, 1)]
for j in (-1, 0, 1): M.add(tube([c + V(j * .008, -.06, -.035), c + V(j * .018, -.15, -.085)], .016, 5, [LEATH, HAIR3, LEATH][j + 1], w, flat=.25, taper=[.8, 1]), sub=0)
for i in range(6): a = -.7 + i * .28; M.add(tube([c + V(math.sin(a) * .036, .02 - (i % 2) * .03, math.cos(a) * .04 + .004), c + V(math.sin(a) * .037, .004 - (i % 2) * .03, math.cos(a) * .042)], .005, 4, LEATH, w, taper=[1, .3]), sub=0)
S = hair(M, 'part', .05, .0, 128, .03, 3, 15, .03)
for k in (1, -1):
    P = cr([(.1 * k, HB + .09, -.02), (.128 * k, HB - .02, .035), (.125 * k, HB - .16, .115), (.115 * k, HB - .32, .142), (.112 * k, HB - .48, .145)], 5); w2 = lambda p: {'h1': 1} if p[1] > HB - .12 else ({'h2': 1} if p[1] < HB - .22 else {'h1': .5, 'h2': .5}); plait(M, P, w2, .023)
    for j in (9, 15, 20): p = P[j]; M.add(tube([p + Y * .014, p - Y * .014], .027, 8, [RED, GOLD, GLOW][j % 3], w2), sub=0)
    e = P[-1]; strand(M, [e, e + V(0, -.05, .004), e + V(0, -.1, 0)], .032, HAIR3, 'h2')
# 털을 두른 펠트 모자: 네 폭을 이어 뾰족하게 올린다
q = rot('x', -.1); hc = V(0, HB + .222, -.01)
z = lathe([(.112, -.01), (.132, .0), (.134, .05), (.115, .11), (.07, .158), (.024, .19), (0, .196)], 28, mat=COAT, w='head'); z.v = (z.v * V(1, 1, 1.13)) @ q.T + hc; M.add(z, solid=.004, inner=COAT2, sub=1)
for i in range(4): a = i * pi / 2 + pi / 4; M.add(tube([hc + q @ V(math.sin(a) * r, y, math.cos(a) * r * 1.13) for r, y in ((.138, .03), (.137, .055), (.119, .113), (.074, .162), (.026, .194))], .0065, 5, GOLD, 'head'), sub=0)
for i in range(4): a = i * pi / 2; p = hc + q @ V(math.sin(a) * .124, .083, math.cos(a) * .124 * 1.13); flower(M, p, (math.sin(a), .4, math.cos(a)), 'head', GOLD, GLOW, .022, 1, 4)
fluff(M, [hc + q @ V(math.sin(a) * .136, .006, math.cos(a) * .136 * 1.13) for a in np.linspace(0, 2 * pi, 29)[:-1]], .03, 'head', [LACE, SHIRT, LACE], 35, 2, True)
stud(M, hc + q @ V(0, .19, 0), (0, 1, 0), 'head', GLOW, .017, .016); tassel(M, hc + q @ V(-.02, .19, -.02), 'head', RED, GOLD, .07, .014)
ears(M, GLOW, .012)
# 3.1에서 더한 파츠
# 어깨 망토 자락의 뿔 무늬, 가슴 은장식, 활통 같은 깃 주머니
for i, (r, y) in enumerate(((.075, 1.44), (.1, 1.4))): chain(M, [V(math.sin(a) * r, y + .035 * (1 - math.cos(a)), .07 + math.cos(a) * (.056 + i * .014)) for a in np.linspace(-1.2, 1.2, 9)], 'chest', GOLD, .0075, .0022)
for x, y in ((0, 1.395), (-.05, 1.405), (.05, 1.405)): stud(M, (x, y - .012, .146 - abs(x) * .3), (x * 3, 0, 1), 'chest', GOLD, .017, .004); stud(M, (x, y - .012, .151 - abs(x) * .3), (x * 3, 0, 1), 'chest', GLOW, .009, .006)
c = V(-.215, .93, .02); M.add(lathe([(0, -.1), (.03, -.095), (.036, .05), (.042, .06), (.036, .062), (.028, .04), (0, .03)], 12, c, mat=LEATH, w='hips'), sub=0, sharp=45); [M.add(tube(hoop(c[0], c[1] + y, c[2], .038, .038), .006, 5, GOLD, 'hips', up=Y), sub=0) for y in (-.06, .03)]
for i in range(4): p = c + V((i % 2 - .5) * .026, .03, (i // 2 - .5) * .026); M.add(tube([p, p + V(.004 * i, .06, 0), p + V(.01 * i - .012, .13, .01 * (i - 1.5))], .016, 5, [LACE, HAIR3, LEATH, LACE][i], 'hips', flat=.25, taper=[.3, 1, .15]), sub=1)
skirt(M, [(1.02, .16, .13), (.86, .204, .176), (.6, .236, .212)], SHIRT, GOLD, [(.625, RED, .008), (.65, GOLD, .005)], 7, .01)
save(M, 'ainur', C)
