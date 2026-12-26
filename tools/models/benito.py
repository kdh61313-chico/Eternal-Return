# 베니토(이발사): 세로줄 조끼, 팔 걷은 셔츠와 소매 고무줄, 허리의 가위집과 솔, 끝을 말아 올린 콧수염. 실행: python benito.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from parts import *
M = Model(bones([('bell', 'hips', (-.17, 1.0, .06)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.64, -.18))]))
C = colors(skin=(0xecc09c, .4), hair=(0x342820, 1), hair2=(0x1c1412, .9), hair3=(0x74543c, 1), coat=(0x2c5c74, .2), coat2=(0xb83c44, .3), line=(0xf0e4c8, .2), leath=(0x74442c, .6), shirt=(0xfaf6ee, 0), pant=(0x3c3844, .1), boot=(0x4c2c20, .9), brass=(0xd8ac58, 1), glove=(0xecc09c, .4), steel=(0xd4dce4, 1), belt=(0x3c241c, .6), sole=(0x14100e, 0), red=(0xd84c50, .3), glow=(0xb0ecf4, .2), gold=(0xf0c868, 1), lace=(0xffffff, .1))
common(M, SHIRT, LEATH, PANT, .2, False, GLOVE)
JK = [(1.44, .166, .124, -.01, 30), (1.38, .178, .148, -.006, 21), (1.3, .174, .154, -.004, 13), (1.2, .156, .138, -.004, 8), (1.1, .148, .122, -.004, 7), (1.03, .158, .13, -.004, 11)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .0055, out=.008)
for d in range(24, 340, 13): M.add(tube([at(y, a, b, z, d, out=.0125) for y, a, b, z, o in JK if min(d, 360 - d) > o + 4], .0036, 4, LINE, torso), sub=0) if d not in (180,) else None
for i in range(4): stud(M, at(1.24 - i * .05, .157 - i * .003, .138 - i * .006, -.004, 5, out=.016), (0, 0, 1), torso, GOLD, .01)
for k in (1, -1): R = [V(.02 * k, 1.27, .166), V(.075 * k, 1.36, .158), V(.105 * k, 1.44, .12), V(.1 * k, 1.5, .02)]; M.add(tube(cr(R, 5), .026, 6, COAT2, torso, flat=.3, taper=[.4 + .6 * min(1, i / 6) for i in range(16)]), sub=1)
collar(M, SHIRT, LINE, .058, 38); chain(M, [V(.03, 1.2, .148), V(.075, 1.155, .144), V(.115, 1.2, .118)], torso, GOLD, .0065); stud(M, (.118, 1.2, .118), (.7, 0, 1), torso, GOLD, .016)
# 나비넥타이
for k in (1, -1): M.add(tube([V(0, 1.488, .112), V(.026 * k, 1.49, .114), V(.054 * k, 1.492, .102)], .024, 6, COAT2, 'chest', up=V(0, 0, 1), flat=1, taper=[.3, .7, 1.05]), sub=0)
stud(M, (0, 1.488, .112), (0, 0, 1), 'chest', GOLD, .013)
for s, k in (('L', 1), ('R', -1)):
    aw = lambda p, s=s: {'sh' + s: ss(1.4, 1.5, p[1]) * .5, 'arm' + s: 1 - ss(1.4, 1.5, p[1]) * .5}; v, f = skin([ring((AX * k * (.95 if y > 1.46 else 1), y, -.013), a, b, 18, 2.1) for y, a, b in [(1.503, .048, .054), (1.47, .072, .078), (1.38, .076, .081), (1.31, .068, .073), (1.25, .08, .085), (1.19, .07, .075)]], True, True, True); M.add(Part(v, outward(v, f), SHIRT, aw), sub=1); M.add(tube(hoop(AX * k, 1.312, -.013, .071, .076), .01, 6, COAT2, 'arm' + s, up=Y, flat=.7), sub=0); stud(M, (AX * k + .07 * k, 1.312, -.013), (k, 0, 0), 'arm' + s, GOLD, .01)
    for y in (1.2, 1.178): M.add(tube(hoop(AX * k, y, -.013, .071, .077), .014, 7, SHIRT, 'arm' + s, up=Y), sub=1)
    x = LX * k; M.add(tube(hoop(x, .2, 0, .07, .077), .01, 6, LINE, 'shin' + s, up=Y), sub=0); [M.add(tube(hoop(x, y, -.001, .06, .066), .007, 5, [COAT2, LACE][i % 2], 'shin' + s, up=Y, flat=.6), sub=0) for i, y in enumerate((.17, .15, .13))]
# 두 겹 허리 앞치마와 연장 띠
G = apron(M, [(1.05, .14, .142), (.92, .165, .206), (.78, .165, .236), (.66, .155, .252)], LACE, COAT2, LINE); belt(M, 1.055, .166, .138)
P = [at(1.02, .176, .148, -.004, d, out=.01) for d in np.linspace(-100, 100, 25)]; M.add(tube(P, .03, 6, LEATH, 'hips', up=Y, flat=.3), sub=0)
for i, d in enumerate((-78, -56, -34, 34, 56, 78)):
    p = at(1.0, .182, .154, -.004, d, out=.024); n = V(math.sin(math.radians(d)), 0, math.cos(math.radians(d))); M.add(boxp(p, (.034, .08, .02), BELT, 'hips', rot('y', math.radians(d))), sub=0, bevel=.006, sharp=45)
    if i % 3 == 0: [M.add(tube([p + V(0, .066 + math.cos(a) * .015, 0) + V(n[2], 0, -n[0]) * (.014 * q + math.sin(a) * .013) for a in np.linspace(0, 2 * pi, 13)], .0036, 5, GOLD, 'hips', up=n), sub=0) for q in (1, -1)]
    elif i % 3 == 1: M.add(boxp(p + V(0, .058, 0), (.027, .05, .008), GLOW, 'hips', rot('y', math.radians(d))), sub=0, bevel=.002, sharp=40); [M.add(boxp(p + V(0, .05 + j * .009, 0), (.022, .0025, .011), COAT, 'hips', rot('y', math.radians(d))), sub=0) for j in range(4)]
    else: M.add(tube([p + V(0, .03, 0), p + V(0, .06, 0)], .009, 7, GOLD, 'hips'), sub=0); M.add(tube([p + V(0, .06, 0), p + V(0, .095, 0)], .014, 8, LACE, 'hips', taper=[.7, 1.15]), sub=1)
for i, (y, l) in enumerate(((.98, .2), (.98, .17))): M.add(tube(cr([V(-.19, y, -.02 - i * .03), V(-.215, y - l * .5, -.03 - i * .03), V(-.21, y - l, -.02 - i * .03)], 4), .026, 6, [LACE, GLOW][i], 'bell', up=V(1, 0, 0), flat=.25), sub=1)
S = hair(M, 'swept', .11, -.014, 136, .1, 3, 14, .045, .033)
for i, x in enumerate(np.linspace(-.082, .082, 9)): q = 1 - (abs(x) / .09) ** 2; S([(x * .9, HB + .222, .096 - abs(x) * .4), (x * 1.0, HB + .262 + .026 * q, .1 - abs(x) * .4), (x * 1.04, HB + .282 + .026 * q, .045), (x * 1.06, HB + .272 + .016 * q, -.03), (x * 1.05, HB + .225, -.1), (x * .9, HB + .14, -.135)], .03, [HAIR, HAIR2, HAIR, HAIR3, HAIR][i % 5], flat=.6)
for k in (1, -1): M.add(tube(cr([V(.003 * k, HB + .053, .118), V(.024 * k, HB + .047, .115), V(.046 * k, HB + .05, .104), V(.057 * k, HB + .064, .098), V(.049 * k, HB + .071, .102)], 4), .0085, 7, HAIR, 'head', taper=[.55 + .55 * math.sin(pi * min(1, i / 9)) if i < 9 else .62 - .035 * (i - 9) for i in range(17)]), sub=1)
strand(M, [V(0, HB + .036, .1), V(0, HB + .012, .105), V(0, HB - .014, .098)], .017, HAIR, 'head'); ears(M, GOLD, .008);
# 3.2에서 다듬은 장식
stripe(M, LINE, .006, .98, .24); epaulet(M, COAT, LINE, 0)
v, f = skin([ring((0, y, -.004), a, b, 26, 2.2) for y, a, b in [(1.075, .152, .126), (1.079, .158, .132), (1.13, .156, .132), (1.134, .148, .122)]]); M.add(Part(v, outward(v, f), COAT2, torso), sub=1)
for d in range(0, 360, 20): M.add(tube([at(1.08, .158, .132, -.004, d, out=.004), at(1.13, .156, .132, -.004, d + 14, out=.004)], .0075, 4, LACE, torso, flat=.4), sub=0)
M.add(tube(cr([V(.1, 1.36, .15), V(.125, 1.47, .08), V(.13, 1.51, -.02), V(.13, 1.45, -.12), V(.125, 1.3, -.165)], 5), .042, 6, LACE, yw, up=V(1, .3, 0), flat=.16), sub=1); [M.add(tube(cr([V(.1 + q, 1.362, .158), V(.122 + q, 1.392, .144)], 3), .004, 4, COAT2, yw), sub=0) for q in (-.03, 0, .03)]
flower(M, (-.112, 1.4, .158), (-.3, .1, 1), torso, RED, GOLD, .024, 3, 6)
save(M, 'benito', C)
