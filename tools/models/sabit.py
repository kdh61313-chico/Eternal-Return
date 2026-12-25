# 사비트(대장장이): 불티 막는 두꺼운 가죽 앞치마, 한쪽만 큰 쇠장갑, 이마의 불꽃무늬 띠, 거친 검은 머리. 실행: python sabit.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.2, 1.0, .0)), ('h1', 'head', (0, 1.76, -.13)), ('h2', 'h1', (0, 1.58, -.17))]))
C = colors(skin=(0xc48c64, .4), hair=(0x2a2222, .6), hair2=(0x181214, .4), hair3=(0xe0683c, .8), coat=(0x4c3a3c, .1), coat2=(0xc8502c, .2), line=(0xf0a848, .5), leath=(0x7c4c30, .5), shirt=(0xd8c8b0, 0), pant=(0x3a3440, .1), boot=(0x342620, .6), brass=(0xd89c48, 1), glove=(0x5c3a28, .5), steel=(0x7c848c, 1), belt=(0x40281c, .5), sole=(0x14100e, 0), red=(0xe0482c, .3), glow=(0xffb050, 0), gold=(0xf0b850, 1), lace=(0xf0e4d0, 0))
common(M, SHIRT, LEATH, PANT, .48, False, GLOVE)
JK = [(1.49, .11, .092, -.012, 42), (1.44, .188, .138, -.01, 38), (1.34, .194, .166, -.004, 34), (1.22, .18, .154, -.004, 32), (1.1, .172, .144, -.004, 32), (1.0, .186, .154, -.004, 36)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, LINE, .006, out=.007); collar(M, COAT2, LINE, .06, 44); boots(M, BOOT, LINE, STEEL, .48, 4); belt(M, 1.03, .188, .158)
# 두꺼운 앞치마: 그을린 끝단과 징
aw = lambda p: torso(p) if p[1] > 1.0 else {'hips': ss(.68, 1.0, p[1]), 'cfL': (1 - ss(.68, 1.0, p[1])) * .5, 'cfR': (1 - ss(.68, 1.0, p[1])) * .5}
G = lambda y, x: V(x, y, np.interp(y, [.56, .76, .95, 1.05, 1.18, 1.36], [.268, .248, .2, .178, .184, .178]) - 1.6 * x * x); Ys = (1.36, 1.2, 1.05, .9, .74, .58); Ws = (.085, .13, .15, .16, .165, .15)
v = np.array([G(y, u * w) for y, w in zip(Ys, Ws) for u in np.linspace(-1, 1, 9)]); M.add(Part(v, [(i * 9 + j, (i + 1) * 9 + j, (i + 1) * 9 + j + 1, i * 9 + j + 1) for i in range(5) for j in range(8)], LEATH, aw), solid=.016, inner=BELT)
W_ = lambda y: np.interp(y, Ys[::-1], Ws[::-1])
for k in (1, -1): M.add(tube([G(y, k * W_(y) * .93) + V(0, 0, .011) for y in np.linspace(1.35, .59, 15)], .006, 5, LINE, aw), sub=0); [stud(M, G(y, k * W_(y) * .8) + V(0, 0, .009), (0, 0, 1), aw, BRASS, .009) for y in (1.3, 1.15, .92, .78, .64)]
for i, (x, h) in enumerate(((-.09, .1), (-.045, .17), (0, .22), (.045, .16), (.09, .11))): M.add(tube(cr([G(.6, x) + V(0, 0, .012), G(.6 + h * .5, x + .012) + V(0, 0, .013), G(.6 + h, x - .004) + V(0, 0, .012)], 4), .022, 6, COAT2 if i % 2 else GLOW, aw, flat=.18, taper=[1.1, 1.1, 1, .95, .85, .7, .5, .28, .06]), sub=0)
for k in (1, -1): M.add(tube(cr([G(1.35, .075 * k), V(.1 * k, 1.45, .13), V(.105 * k, 1.51, .02), V(.08 * k, 1.4, -.15), V(0, 1.2, -.165)], 5), .015, 6, BELT, torso, flat=.35), sub=1)
# 왼팔 통짜 쇠장갑: 틈에서 불빛이 샌다
for i, (y, r, m) in enumerate(((1.2, .082, STEEL), (1.13, .08, STEEL), (1.06, .078, STEEL), (.985, .074, STEEL))):
    v, f = skin([ring((AX, y + h, -.015), a, a * 1.08, 16) for h, a in ((.036, r - .01), (.032, r + .002), (-.022, r + .01), (-.03, r - .004))], True, True, True); M.add(Part(v, outward(v, f), m, 'foreL'), sub=0, sharp=40); M.add(tube(hoop(AX, y - .034, -.015, r - .008, r * 1.02), .008, 5, GLOW, 'foreL', up=Y), sub=0)
    for a in (-.9, .0, .9): stud(M, (AX + math.cos(a) * (r + .008), y, -.015 + math.sin(a) * (r + .012)), (math.cos(a), 0, math.sin(a)), 'foreL', BRASS, .009)
c = V(.215, 1.475, -.01); v, f = skin([ring((c[0] - .02 + d, c[1] + h, c[2]), a, b, 18, 2.2) for h, d, a, b in ((-.07, .035, .088, .11), (-.03, .028, .092, .112), (.02, .008, .076, .098), (.05, -.01, .04, .06))], True, False, True); M.add(Part(v, outward(v, f), STEEL, yw), solid=.008, inner=BELT, sharp=50); M.add(tube([c + V(.016 + math.sin(a) * .09, -.068, math.cos(a) * .112) for a in np.linspace(0, 2 * pi, 25)], .008, 5, BRASS, yw, up=Y), sub=0)
arms(M, SHIRT, LINE, 1.24, .012); M.add(tube(hoop(-AX, 1.24, -.015, .078, .084), .014, 6, SHIRT, 'armR', up=Y), sub=0); cuffs(M, LEATH, LINE, BRASS, 1.08, .955)
# 허리의 집게와 숫돌
for i in (1, -1): M.add(tube(cr([V(-.2, 1.02, .06 + .012 * i), V(-.215, .92, .06 - .014 * i), V(-.21, .82, .06 + .02 * i), V(-.215, .77, .06 + .004 * i)], 4), .008, 6, STEEL, 'hips'), sub=0)
stud(M, (-.222, .9, .06), (-1, 0, 0), 'hips', BRASS, .014); c = V(.215, .93, .03); M.add(boxp(c, (.045, .11, .09), LEATH, 'bell'), sub=0, bevel=.012, sharp=45); M.add(boxp(c + V(0, .07, 0), (.03, .07, .05), STEEL, 'bell'), sub=0, bevel=.006, sharp=40)
S = hair(M, 'spike', .05, .025, 126, .05, 3, 16, .045)
for i, a in enumerate(np.linspace(0, 2 * pi, 9)[:-1]): S([(math.sin(a) * .05, HB + .262, math.cos(a) * .06 - .01), (math.sin(a) * .08, HB + .292, math.cos(a) * .08 - .035), (math.sin(a) * .115, HB + .295 + (i % 3) * .012, math.cos(a) * .1 - .085)], .034, [HAIR, HAIR2, HAIR, HAIR3][i % 4])
B = band(M, .208, COAT2, .016, .006)
for i in range(7): a = (i - 3) * .24; M.add(tube([B(a, .012) - Y * .012, B(a + .03, .012) + Y * .004, B(a, .01) + Y * .014], .009, 5, GLOW if i % 2 else GOLD, 'head', flat=.3, taper=[1, .9, .1]), sub=0)
for k in (1, -1): M.add(tube(cr([V(.01 * k, HB + .2, -.145), V(.035 * k, HB + .13, -.19), V(.05 * k, HB + .02, -.2), V(.06 * k, HB - .07, -.215)], 5), .018, 5, COAT2, 'h1', flat=.25), sub=1)
ears(M, BRASS, .011); save(M, 'sabit', C)
