# 타데오(열쇠공): 남빛 짧은 외투, 열쇠 고리 사슬, 이마의 확대경, 쓸어 넘긴 적갈색 머리. 실행: python tadeo.py <저장소 경로>
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from wear import *
M = Model(bones([('bell', 'hips', (.18, 1.02, .0)), ('h1', 'head', (0, 1.8, -.13)), ('h2', 'h1', (0, 1.64, -.18))]))
C = colors(skin=(0xe8b890, .3), hair=(0x8a4228, .7), hair2=(0x5c2a1c, .5), hair3=(0xc87444, .9), coat=(0x2c4684, .3), coat2=(0x1c2c54, .3), line=(0xd8b060, .8), leath=(0x6a4630, .5), shirt=(0xeae4d8, 0), pant=(0x34343e, .2), boot=(0x46301f, .7), brass=(0xe0b050, 1), glove=(0x3a2a22, .5), steel=(0xa4b0bc, 1), belt=(0x3a281c, .5), sole=(0x17130f, 0), red=(0x9c3038, .4), glow=(0xa8d8ff, 0), gold=(0xf0c868, 1), lace=(0xf4eee0, 0))
common(M, SHIRT, LEATH, PANT, .46, False, GLOVE)
v, f = skin([ring((0, y, -.004), a, b, 24, 2.2) for y, a, b in [(1.03, .152, .12), (1.1, .14, .11), (1.2, .142, .112), (1.3, .158, .134), (1.38, .152, .128)]]); M.add(Part(v, outward(v, f), RED, torso), sub=1)
for i in range(4): stud(M, at(1.32 - i * .07, .15, .13, -.004, 0, out=.004), (0, 0, 1), torso, GOLD, .01)
JK = [(1.49, .1, .084, -.012, 40), (1.44, .176, .128, -.01, 36), (1.35, .184, .154, -.004, 32), (1.24, .172, .146, -.004, 30), (1.13, .162, .134, -.004, 32), (1.02, .182, .15, -.006, 38), (.95, .196, .164, -.008, 44)]
shell(M, JK, COAT, LINE); piping(M, JK, torso, GOLD, .0045, out=.007); collar(M, LINE, COAT2, .085, 42)
TR = [(1.0, .18, .148, -.008, (105, 178)), (.86, .216, .186, -.014, (108, 172)), (.7, .25, .222, -.022, (112, 162)), (.6, .266, .24, -.026, (116, 152))]
tails(M, TR, COAT, edge=LINE)
arms(M, COAT, LINE, 1.15); cuffs(M, LEATH, GOLD, GOLD, 1.09, .96); boots(M, LEATH, LINE, GOLD, .44, 3); belt(M, 1.04, .164, .132)
# 어깨 덧댐: 자물쇠 판
for k in (1, -1):
    q = rot('z', -.5 * k); c = V(.222 * k, 1.455, -.01); M.add(boxp(c, (.1, .03, .13), STEEL, yw, q), sub=0, bevel=.012, sharp=45); stud(M, c + q @ V(0, .016, 0), q @ V(0, 1, 0), yw, GOLD, .02, .008)
# 가슴의 큰 자물쇠 브로치
c = at(1.4, .16, .14, -.006, 34, out=.02); M.add(boxp(c, (.052, .044, .02), BRASS, torso, rot('y', .5)), sub=0, bevel=.007, sharp=45); M.add(tube([c + V(math.cos(a) * .017, .02 + math.sin(a) * .022, 0) for a in np.linspace(0, pi, 9)], .005, 6, STEEL, torso), sub=0); stud(M, c + V(.008, 0, .012), (.4, 0, 1), torso, BELT, .007, .003)
def key(c, w, L, m, q=np.eye(3)):
    c = V(*c); M.add(tube([c + q @ V(math.sin(a) * .017, math.cos(a) * .017, 0) for a in np.linspace(0, 2 * pi, 13)], .0045, 5, m, w), sub=0); M.add(tube([c + q @ V(0, -.016, 0), c + q @ V(0, -.016 - L, 0)], .0045, 6, m, w), sub=0)
    for i, l in enumerate((.02, .014)): M.add(boxp(c + q @ V(l / 2 + .002, -.018 - L + .012 * i + .004, 0), (l, .007, .006), m, w, q), sub=0)
# 허리의 큰 열쇠 고리: 흔들린다
R0 = V(.215, .93, .02); M.add(tube([R0 + V(.008, math.cos(a) * .05, math.sin(a) * .05) for a in np.linspace(0, 2 * pi, 21)], .006, 6, STEEL, 'bell', up=V(1, 0, 0)), sub=0); chain(M, [R0 + V(0, .05, 0), (.185, 1.0, .02), (.17, 1.03, .03)], 'bell', STEEL, .009, .003)
for i in range(6): a = -1.1 + i * .44; key(R0 + V(.012 + .004 * (i % 2), -math.cos(a) * .052, math.sin(a) * .06), 'bell', .07 + .018 * (i % 3), [GOLD, STEEL, BRASS][i % 3], rot('x', -a * .7) @ rot('y', pi / 2))
chain(M, [at(1.36, .176, .15, -.004, 38, out=.012), at(1.25, .165, .14, -.004, 20, out=.03), at(1.2, .16, .14, -.004, -10, out=.025), at(1.27, .172, .145, -.004, -38, out=.012)], torso, GOLD, .009, .003)
key(at(1.19, .16, .14, -.004, 2, out=.032), torso, .05, GOLD)
# 허벅지 공구 주머니
c = V(-.215, .9, .01); M.add(boxp(c, (.05, .12, .1), LEATH, 'hips'), sub=0, bevel=.012, sharp=45); M.add(boxp(c + V(-.01, .04, 0), (.052, .04, .106), BELT, 'hips'), sub=0, bevel=.008, sharp=45)
for i, m in enumerate((STEEL, RED, STEEL)): M.add(tube([c + V(.004, .05, -.03 + i * .03), c + V(.004, .115 + .015 * i, -.03 + i * .03)], .007, 6, m, 'hips'), sub=0)
scarf(M, RED, .02, 1.53)
# 접은 깃
for k in (1, -1): M.add(tube(cr([(.1 * k, 1.49, .058), (.122 * k, 1.43, .122), (.112 * k, 1.36, .15), (.094 * k, 1.29, .152)], 4), .027, 6, COAT2, torso, flat=.28, taper=[.55, .7, .85, 1, 1.1, 1.15, 1.1, .95, .75, .5, .3, .15, .08]), sub=1); stud(M, (.118 * k, 1.425, .137), (.5 * k, 0, 1), torso, GOLD, .008)
S = hair(M, 'swept', .03, .02, 61, .04, 3, 16)
for i, (x, l) in enumerate(((-.075, 0), (-.045, .012), (-.012, .02), (.022, .018), (.055, .01), (.08, -.004))): S([(x * .75, HB + .235, .098 - abs(x) * .3), (x * .9, HB + .288 + l, .085 - abs(x) * .3), (x * 1.05, HB + .302 + l, .015), (x * 1.15, HB + .283 + l * .5, -.07), (x * 1.1, HB + .235, -.13)], .031, [HAIR, HAIR3, HAIR, HAIR, HAIR3, HAIR2][i])
# 이마 위로 올린 확대경
B = band(M, .212, BELT, .009, .005); q = rot('y', .36) @ rot('x', -.3); c = B(.4, .004)
for p, m in (([(.026, 0), (.034, .003), (.034, .026), (.027, .031), (.025, .006)], BRASS), ([(0, .012), (.026, .02), (.016, .026), (0, .028)], GLOW)): z = lathe(p, 18, axis='z', mat=m, w='head'); z.v = z.v @ q.T + c; M.add(z, sub=0, sharp=40)
gear(M, c + q @ V(.04, .0, .01), .014, 7, STEEL, 'head', q); ears(M, GOLD)
save(M, 'tadeo', C)
