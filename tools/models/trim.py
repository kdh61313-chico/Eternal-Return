# 옷에 붙이는 작은 파츠: 가장자리 파이핑, 사슬, 술, 꼰 끈, 꽃 자수, 끈과 버클
from kit import *
pi = math.pi
def cr(pts, k=3):
    """점을 부드럽게 잇는다"""
    pts = [V(*p) for p in pts]; n = len(pts); o = []
    for i in range(n - 1):
        a, b, c, d = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(n - 1, i + 2)]
        for j in range(k): t = j / k; o.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [pts[-1]]
def at(y, a, b, z, deg, e=2.2, out=0.0):
    q = math.radians(deg); s, c = math.sin(q), math.cos(q); d = (abs(s) ** e + abs(c) ** e) ** (-1 / e); return V(s * d * (a + out), y, z + c * d * (b + out))
def wrap(M, y, a, b, r, mat, w, z=-.004, tilt=0.0, flat=1.0, n=25, e=2.2, sub=0):
    """몸을 한 바퀴 두르는 끈"""
    M.add(tube([at(y + tilt * math.sin(q), a, b, z, math.degrees(q), e) for q in np.linspace(0, 2 * pi, n)], r, 6, mat, w, up=V(0, 1, 0), flat=flat), sub=sub)
def piping(M, rows, w, mat, r=.0045, hem=True, side=0, out=.004):
    """열린 옷의 앞선과 밑단을 따라가는 가는 줄. rows는 (y, a, b, z, 앞각도 또는 (시작, 끝))"""
    rg = lambda q: (q[4][0], q[4][1]) if isinstance(q[4], tuple) else (q[4], 360 - q[4])
    for k in ((1, -1) if side == 0 else (side,)):
        M.add(tube(cr([at(q[0], q[1] * (1 if side == 0 else 1), q[2], q[3], (rg(q)[0] + 5) * k, out=out) for q in rows], 2), r, 5, mat, w), sub=0)
        if side and hem: M.add(tube([at(rows[-1][0] + .028, rows[-1][1], rows[-1][2], rows[-1][3], d * k, out=out + .002) for d in np.linspace(rg(rows[-1])[0] + 4, rg(rows[-1])[1] - 3, 14)], r, 5, mat, w, up=V(0, 1, 0)), sub=0)
def chain(M, pts, w, mat, r=.0085, th=.0026):
    p = cr(pts, 6); d = [0]; [d.append(d[-1] + np.linalg.norm(p[i + 1] - p[i])) for i in range(len(p) - 1)]; n = max(2, int(d[-1] / (r * 1.55)))
    for i in range(n):
        s = d[-1] * i / (n - 1); j = max(0, min(len(p) - 2, int(np.searchsorted(d, s)) - 1)); t = (s - d[j]) / (d[j + 1] - d[j] + 1e-9); c = p[j] + (p[j + 1] - p[j]) * t; u = p[j + 1] - p[j]; u /= np.linalg.norm(u); sd = np.cross(u, V(0, 0, 1) if i % 2 else V(.3, 1, .2)); sd /= np.linalg.norm(sd) + 1e-9
        M.add(tube([c + u * math.cos(q) * r + sd * math.sin(q) * r * .6 for q in np.linspace(0, 2 * pi, 9)], th, 4, mat, w, up=np.cross(u, sd)), sub=0)
def cord(M, pts, w, mat, r=.0055, k=5):
    """두 가닥을 꼰 장식 끈"""
    p = cr(pts, k); n = len(p)
    for ph in (0, pi): M.add(tube([p[i] + V(math.cos(i * 1.25 + ph), math.sin(i * 1.25 + ph) * .5, math.sin(i * 1.25 + ph) * .7) * r * .62 for i in range(n)], r * .72, 5, mat, w), sub=0)
def tassel(M, c, w, mat, knob, l=.07, r=.013):
    c = V(*c); M.add(lathe([(0, .012), (r * .7, .008), (r * .8, -.004), (r * .55, -.012), (0, -.014)], 10, c, mat=knob, w=w), sub=0)
    for i in range(7): a = i * 2 * pi / 7; M.add(tube([c + V(math.sin(a) * r * .35, -.01, math.cos(a) * r * .35), c + V(math.sin(a) * r * .85, -.01 - l * .5, math.cos(a) * r * .85), c + V(math.sin(a) * r, -.01 - l, math.cos(a) * r)], r * .42, 5, mat, w, taper=[.8, 1.1, .7]), sub=0)
def stud(M, c, n, w, mat, r=.01, h=.008):
    n = V(*n); n /= np.linalg.norm(n); u = np.cross(n, V(0, 1, .01)); u /= np.linalg.norm(u); v = np.cross(n, u); q = lathe([(0, 0), (r, 0), (r, h * .5), (r * .62, h), (0, h * 1.12)], 10, mat=mat, w=w); q.v = q.v @ np.array([u, n, v]) + V(*c); q.f = outward(q.v, q.f); M.add(q, sub=0, sharp=45)
def flower(M, c, n, w, mat, core, r=.022, layers=2, k=5):
    """겹꽃 자수"""
    c, n = V(*c), V(*n); n = n / np.linalg.norm(n); u = np.cross(n, V(0, 1, .01)); u /= np.linalg.norm(u); v = np.cross(n, u)
    for L in range(layers):
        R = r * (1 - L * .36)
        for i in range(k):
            a = 2 * pi * (i + L * .5) / k; d = u * math.cos(a) + v * math.sin(a); s = np.cross(n, d); p0 = c + n * (.002 + L * .004); o = [p0, p0 + d * R * .5 + s * R * .42 + n * .003, p0 + d * R + s * R * .2 + n * (.006 + L * .003), p0 + d * R - s * R * .2 + n * (.006 + L * .003), p0 + d * R * .5 - s * R * .42 + n * .003]; pt = o + [x - n * .003 for x in o]; f = [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(j, 5 + j, 5 + (j + 1) % 5, (j + 1) % 5) for j in range(5)]; M.add(Part(pt, outward(pt, f), mat, w), sub=1)
    stud(M, c + n * .006, n, w, core, r * .26, .007)
def leafp(M, a, b, w, mat, wd=.012, n=(0, 0, 1)):
    a, b, n = V(*a), V(*b), V(*n); s = np.cross(b - a, n); s /= np.linalg.norm(s) + 1e-9; m = (a + b) / 2 + n * .004; o = [a, m + s * wd, b, m - s * wd]; pt = o + [x - n * .003 for x in o]; f = [(0, 1, 2, 3), (7, 6, 5, 4)] + [(j, 4 + j, 4 + (j + 1) % 4, (j + 1) % 4) for j in range(4)]; M.add(Part(pt, outward(pt, f), mat, w), sub=1)
def buckle(M, c, w, mat, s=(.034, .03, .01), r=None):
    c = V(*c); sx, sy, sz = s; q = r if r is not None else np.eye(3); P = [V(-sx / 2, -sy / 2, 0), V(sx / 2, -sy / 2, 0), V(sx / 2, sy / 2, 0), V(-sx / 2, sy / 2, 0), V(-sx / 2, -sy / 2, 0)]; M.add(tube([c + q @ x for x in P], sz * .42, 4, mat, w), sub=0); M.add(tube([c + q @ V(0, -sy / 2, .001), c + q @ V(0, sy / 2, .003)], sz * .3, 4, mat, w, up=V(1, 0, 0)), sub=0)
def frill(M, rows, w, mat, k=1, waves=9, amp=.012, th=.007, inner=None):
    """주름 잡힌 자락. rows는 (y, a, b, z, (시작, 끝)), 아래로 갈수록 주름이 깊어진다"""
    n = waves * 4 + 1; R = []
    for j, (y, a, b, z, (d0, d1)) in enumerate(rows): u = j / (len(rows) - 1); R.append([at(y + (.004 * math.cos(i * pi / 2) * u), a, b, z, (d0 + (d1 - d0) * i / (n - 1)) * k, out=amp * u * math.sin(i * pi / 2 + .4)) for i in range(n)])
    v, f = skin(R, False); f = f if k < 0 else [q[::-1] for q in f]; M.add(Part(v, f, mat, w), solid=th, inner=inner if inner is not None else mat)
