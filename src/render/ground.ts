// 빈 마당과 골목의 바닥 장식, 그리고 구역마다 다른 공기. 모두 낮고 얇아 길과 충돌은 바뀌지 않는다.
import * as T from 'three'; import { lit } from './post.ts';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Rng, districtAt, type World } from '../sim/world.ts';
import { landAt, offLane, offRoad } from '../sim/layout.ts';
import { cityMat } from './city.ts';
import { Kit } from './district.ts';
const PI = Math.PI, box = (w: number, h: number, d: number) => new T.BoxGeometry(w, h, d), cyl = (a: number, b: number, h: number, n = 10) => new T.CylinderGeometry(a, b, h, n), ring = (r: number, t: number, n = 24) => new T.TorusGeometry(r, t, 5, n), ball = (r: number) => new T.IcosahedronGeometry(r, 0);
/** 가장자리가 울퉁불퉁한 얼룩 */
const blot = (k: Kit, r: number, c: number, x = 0, z = 0, y = 0.035) => { const s = new T.Shape(), a = k.r.next() * 6, n = 22; for (let i = 0; i <= n; i++) { const t = i / n * PI * 2, q = r * (0.8 + 0.13 * Math.sin(t * 3 + a) + 0.09 * Math.sin(t * 5 + a * 2)); i ? s.lineTo(Math.cos(t) * q, Math.sin(t) * q) : s.moveTo(Math.cos(t) * q, Math.sin(t) * q); } k.add(new T.ShapeGeometry(s), c, [x, y, z], [-PI / 2, 0, 0]); };
/** 둥글게 흩어 놓는다 */
const strew = (k: Kit, n: number, r: number, f: (x: number, z: number, a: number, i: number) => void) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + k.r.next(), d = r * Math.sqrt((i + 0.4) / n); f(Math.sin(a) * d, Math.cos(a) * d, k.r.next() * PI * 2, i); } };
const hoop = (k: Kit, r: number, t: number, c: number, y = 0.04) => k.add(ring(r, t), c, [0, y, 0], [PI / 2, 0, 0], [1, 1, 0.4]);
const flowers = (k: Kit, n: number, r: number, cs: number[]) => strew(k, n, r, (x, z, a, i) => { const h = 0.22 + k.r.next() * 0.2; k.add(new T.ConeGeometry(0.03, h, 3, 1, true), 0x4c7c3c, [x, h / 2, z]); k.add(new T.ConeGeometry(0.17, 0.12, 5, 1, true), i % 2 ? 0x5a9446 : 0x427a38, [x, 0.08, z], [0, a, 0]); k.add(ball(0.11), cs[i % cs.length], [x, h + 0.04, z], [0, 0, 0], [1, 0.7, 1]); });
const SPOTS: ((k: Kit) => void)[] = [
  // 종탑 광장: 바닥에 박은 황동 울림무늬
  k => { for (const r of [0.6, 1.15, 1.7]) hoop(k, r, 0.05, 0xb88838); for (let i = 0; i < 12; i++) { const a = i * PI / 6; k.add(box(0.08, 0.03, i % 3 ? 0.22 : 0.5), 0xd0a048, [Math.sin(a) * 1.42, 0.03, Math.cos(a) * 1.42], [0, a, 0]); } k.add(cyl(0.26, 0.26, 0.05, 16), 0xd8ac50, [0, 0.03, 0]); },
  // 유리 온실: 나지막한 꽃 상자
  k => { for (const s of [-1, 1]) { k.add(box(2.6, 0.16, 0.1), 0xd0e4d4, [0, 0.08, s * 0.8]); k.add(box(0.1, 0.16, 1.7), 0xd0e4d4, [s * 1.3, 0.08, 0]); } k.add(box(2.5, 0.08, 1.5), 0x3e3428, [0, 0.04, 0]); for (let x = -2; x <= 2; x++) for (let z = -1; z <= 1; z++) { k.add(new T.ConeGeometry(0.24, 0.26, 6, 1, true), (x + z) % 2 ? 0x4f9850 : 0x3c7c48, [x * 0.48, 0.2, z * 0.45]); k.add(ball(0.1), [0xf0f4e0, 0xf0a0b8, 0xf0d060][(x + z + 9) % 3], [x * 0.48, 0.36, z * 0.45]); } },
  // 전차 차고: 끊긴 선로와 기름 자국
  k => { blot(k, 0.8, 0x26242a, 0.9, 0.9); for (let i = -3; i <= 3; i++) k.add(box(1.7, 0.05, 0.24), 0x5a4030, [0, 0.03, i * 0.62]); for (const x of [-0.5, 0.5]) k.add(box(0.1, 0.12, 4.3), 0x8c9094, [x, 0.09, 0]); strew(k, 4, 1.6, (x, z, a) => k.add(cyl(0.1, 0.1, 0.06, 6), 0xa86c3c, [x, 0.05, z], [0, a, 0])); },
  // 인쇄소 거리: 날아와 쌓인 인쇄지
  k => { blot(k, 0.6, 0x23232c, -0.7, 0.4); strew(k, 11, 2, (x, z, a, i) => { k.add(box(0.42, 0.015, 0.58), i % 3 ? 0xddd2b8 : 0xc8b894, [x, 0.05 + i * 0.004, z], [0, a, 0.03]); for (const o of [-0.14, 0, 0.14]) k.add(box(0.28, 0.006, 0.05), 0x5c564c, [x + Math.sin(a) * o, 0.063 + i * 0.004, z + Math.cos(a) * o], [0, a, 0]); }); },
  // 얼음 창고: 서리와 얼음 조각
  k => { blot(k, 1.9, 0xa8c8d8); blot(k, 1.25, 0xd4eaf2, 0.2, -0.1, 0.045); strew(k, 7, 1.7, (x, z, a, i) => k.add(new T.OctahedronGeometry(0.13 + (i % 3) * 0.05), 0xe8f8ff, [x, 0.12, z], [0.4, a, 0.3])); },
  // 야시장: 깔개와 과일 바구니
  k => { k.add(box(2.6, 0.03, 1.8), 0x9c3040, [0, 0.03, 0]); k.add(box(2.2, 0.035, 1.4), 0xd8a050, [0, 0.032, 0]); k.add(box(1.9, 0.04, 1.1), 0x7c2844, [0, 0.034, 0]); for (const x of [-0.6, 0, 0.6]) k.add(box(0.36, 0.045, 0.36), 0xe8c878, [x, 0.036, 0], [0, PI / 4, 0]); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.add(box(0.2, 0.02, 0.05), 0xe8d0a0, [s * 1.38, 0.03, (i - 4) * 0.2]); k.add(cyl(0.34, 0.26, 0.22, 10), 0x8c6038, [0.85, 0.15, 0.45]); strew(k, 6, 0.22, (x, z, _, i) => k.add(ball(0.11), i % 2 ? 0xe88434 : 0xd84838, [0.85 + x, 0.3, 0.45 + z])); },
  // 증기 목욕탕: 김이 나오는 둥근 덮개와 물 고인 타일
  k => { blot(k, 1.7, 0x4c8c90); hoop(k, 0.85, 0.09, 0xb87444, 0.06); k.add(cyl(0.8, 0.8, 0.03, 20), 0x2c3434, [0, 0.045, 0]); for (let i = -3; i <= 3; i++) k.add(box(2 * Math.sqrt(0.62 - (i * 0.2) ** 2), 0.05, 0.07), 0x98683c, [0, 0.065, i * 0.2]); strew(k, 9, 1.7, (x, z, a, i) => { if (Math.hypot(x, z) > 1) k.add(box(0.3, 0.03, 0.3), i % 2 ? 0xc8dcd4 : 0x5ca09c, [x, 0.05, z], [0, a, 0]); }); },
  // 염색 공방: 겹친 물감 자국과 발자국
  k => { const C = [0xb83c7c, 0x4c44a8, 0x2c8c94, 0xd09030]; for (let i = 0; i < 4; i++) blot(k, 0.95 - i * 0.12, C[(i + k.r.int(4)) % 4], Math.sin(i * 1.7) * 0.9, Math.cos(i * 1.7) * 0.7, 0.03 + i * 0.008); const c = C[k.r.int(4)]; for (let i = 0; i < 6; i++) k.add(cyl(0.1, 0.1, 0.012, 8), c, [1.3 + (i % 2) * 0.24, 0.03, -1.4 + i * 0.5], [0, 0, 0], [1, 1, 1.7]); },
  // 지하 수로: 네모난 쇠창살과 반쯤 묻힌 관
  k => { blot(k, 1.6, 0x2c6468); k.add(box(1.7, 0.06, 1.2), 0x1c2a2c, [0, 0.04, 0]); for (let i = -4; i <= 4; i++) k.add(box(0.07, 0.07, 1.2), 0x6c8c8c, [i * 0.19, 0.07, 0]); for (const s of [-1, 1]) k.add(box(1.85, 0.1, 0.1), 0x4c6c70, [0, 0.06, s * 0.62]); k.add(cyl(0.2, 0.2, 2.4, 10), 0x3c6a70, [0, 0.02, 1.2], [0, 0, PI / 2]); for (const x of [-0.8, 0.7]) k.add(cyl(0.26, 0.26, 0.16, 10), 0xb0603c, [x, 0.02, 1.2], [0, 0, PI / 2]); },
  // 옥상 정원: 디딤돌과 꽃무리
  k => { blot(k, 1.8, 0x4c6c38); flowers(k, 20, 1.6, [0xf0cc48, 0xf4f0e4, 0xe88890, 0xa884dc]); for (let i = 0; i < 4; i++) k.add(cyl(0.3, 0.34, 0.09, 7), 0xa8a490, [-1.5 + i, 0.05, 1.9 + Math.sin(i * 2) * 0.2], [0, i, 0]); },
  // 천문대: 바닥에 새긴 별자리
  k => { const n = 6, P = Array.from({ length: n }, (_, i): [number, number] => [(i / (n - 1) - 0.5) * 3.4, Math.sin(i * 2.3 + k.r.next() * 2) * 1.1]); hoop(k, 2, 0.035, 0x6c80b8); P.forEach(([x, z], i) => { k.lit(new T.CircleGeometry(i % 2 ? 0.11 : 0.17, 4), 0xb8d0ff, [x, 0.07, z], [-PI / 2, 0, 0]); if (i) { const [a, b] = P[i - 1], L = Math.hypot(x - a, z - b); k.lit(box(L, 0.01, 0.035), 0x5874b8, [(x + a) / 2, 0.05, (z + b) / 2], [0, -Math.atan2(z - b, x - a), 0]); } }); },
  // 폐극장: 해진 붉은 융단과 떨어진 표
  k => { k.add(box(1.5, 0.03, 4), 0x7c2030, [0, 0.03, 0]); for (const x of [-0.66, 0.66]) k.add(box(0.09, 0.035, 4), 0xc89c4c, [x, 0.032, 0]); blot(k, 0.4, 0x3c2428, 0.3, 1.2, 0.05); strew(k, 9, 1.9, (x, z, a, i) => k.add(box(0.3, 0.012, 0.15), i % 3 ? 0xe0cc98 : 0xc84c58, [x, 0.06, z], [0, a, 0])); },
  // 대시계: 떨어져 나온 톱니
  k => { hoop(k, 0.8, 0.13, 0x9c7c44, 0.05); for (let i = 0; i < 10; i++) { const a = i * PI / 5; k.add(box(0.22, 0.09, 0.24), 0x9c7c44, [Math.sin(a) * 0.98, 0.05, Math.cos(a) * 0.98], [0, a, 0]); } for (let i = 0; i < 3; i++) k.add(box(1.5, 0.05, 0.1), 0x84683c, [0, 0.045, 0], [0, i * PI / 3, 0]); k.add(cyl(0.2, 0.2, 0.1, 12), 0xc8a050, [0, 0.05, 0]); },
];
export function groundDecor(scene: T.Scene, w: World, quality: number) {
  const glow = lit(new T.MeshBasicMaterial({ vertexColors: true })), rng = new Rng(311), spots: { x: number; z: number; d: number }[] = [], kits = SPOTS.map((_, d) => new Kit(new Rng(d * 53 + 9))), count = SPOTS.map(() => 0), max = quality ? 26 : 11;
  const free = (x: number, z: number, R: number) => { for (let i = 0; i < 9; i++) { const a = i * PI / 4, q = i ? R : 0, X = x + Math.sin(a) * q, Z = z + Math.cos(a) * q; if (landAt(X, Z) < 1.2 || offRoad(X, Z) < 5.6 || offLane(X, Z) < 2.1 || w.blocked(X, Z)) return false; } return !w.bushes.some(b => Math.hypot(b.x - x, b.z - z) < b.r + R) && !w.halls.some(h => Math.abs(h.x - x) < Math.max(h.w, h.h) / 2 + R && Math.abs(h.z - z) < Math.max(h.w, h.h) / 2 + R) && !w.stations.some(s => Math.hypot(s.x - x, s.z - z) < 4.5) && !w.boxes.some(s => Math.hypot(s.x - x, s.z - z) < 1.6); };
  for (let i = 0; i < 9000; i++) { const x = rng.range(-150, 150), z = rng.range(-150, 150); if (landAt(x, z) < 2) continue; const d = districtAt(x, z); if (d < 0 || d >= SPOTS.length || count[d] >= max || Math.hypot(x, z) < 9 || spots.some(p => Math.hypot(p.x - x, p.z - z) < 7) || !free(x, z, d === 3 ? 1.3 : 2.3)) continue; spots.push({ x, z, d }); count[d]++; kits[d].at(x, z, rng.next() * PI * 2); SPOTS[d](kits[d]); }
  for (const k of kits) for (const [l, m] of [[k.solid, cityMat(null, true)], [k.glow, glow]] as const) if (l.length) { const o = new T.Mesh(mergeGeometries(l), m); o.receiveShadow = l === k.solid; scene.add(o); }
  (globalThis as { __decor?: unknown }).__decor = spots; return count;
}
/** 구역의 공기: 색, 크기, 오르내림, 옆바람, 흔들림, 깜빡임, 진하기 */
const AIR: [number, number, number, number, number, number, number][] = [
  [0xf0c878, 0.16, 0.12, 0.2, 0.5, 0.5, 0.6], [0xd8f0a0, 0.2, 0.16, 0.25, 0.9, 0.3, 0.75], [0xff9048, 0.15, 0.9, 0.3, 0.6, 0.8, 0.8], [0xf0e4c8, 0.26, -0.45, 0.9, 1.4, 0, 0.6], [0xe8f6ff, 0.2, -0.7, 0.3, 0.7, 0, 0.85],
  [0xffa040, 0.2, 0.55, 0.15, 0.8, 0.6, 0.85], [0xd8ecec, 1.5, 0.5, 0.2, 0.7, 0, 0.13], [0xe070d0, 0.22, 0.2, 0.35, 1, 0.3, 0.7], [0x70e0d0, 1.2, 0.08, 0.35, 0.9, 0.2, 0.13], [0xf4f080, 0.26, 0.05, 0.1, 1.6, 1, 1], [0xa8c8ff, 0.24, 0.03, 0.04, 0.3, 1, 0.95], [0xf07080, 0.26, -0.4, 0.5, 1.5, 0, 0.7], [0xffd890, 0.17, 0.1, 0.12, 0.4, 0.6, 0.6]];
export class Air {
  mesh: T.Points; private d = -1; private k = 0; private t = 0; private drift = new T.Vector3(); private u = { uC: { value: new T.Vector3() }, uD: { value: new T.Vector3() }, uT: { value: 0 }, uK: { value: new T.Color() }, uP: { value: new T.Vector4() }, uH: { value: 900 } };
  constructor(quality: number) {
    const n = quality ? 130 : 50, g = new T.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([Math.random(), Math.random(), Math.random()], i * 3); s[i] = Math.random(); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aS', new T.BufferAttribute(s, 1));
    this.mesh = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: this.u, vertexShader: 'attribute float aS; uniform vec3 uC,uD; uniform float uT,uH; uniform vec4 uP; varying float vA; void main(){ vec3 B=vec3(46.,7.,40.); vec3 c=(fract(position-(vec3(uC.x,0.,uC.z)-uD)/B)-.5)*B; float y=fract(position.y+uD.y/B.y); c.y=y*B.y+.2; c.xz+=uC.xz; c.x+=sin(uT*(.5+aS)+aS*40.)*uP.y; c.z+=cos(uT*(.4+aS*.7)+aS*70.)*uP.y; float b=mix(1.,smoothstep(.1,1.,.5+.5*sin(uT*(1.+aS*2.)+aS*50.)),uP.z); vec2 e=abs(c.xz-uC.xz)/(B.xz*.5); vA=uP.w*b*(1.-smoothstep(.75,1.,max(e.x,e.y)))*smoothstep(0.,.12,y)*(1.-smoothstep(.8,1.,y)); vec4 m=modelViewMatrix*vec4(c,1.); gl_Position=projectionMatrix*m; gl_PointSize=uP.x*(.6+aS*.8)*uH/-m.z; }', fragmentShader: 'uniform vec3 uK; varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=(1.-smoothstep(.15,1.,d))*vA; if(a<.004) discard; gl_FragColor=vec4(uK*a,a); }' })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4;
  }
  /** 구역이 바뀌면 잠깐 옅어졌다가 새 구역의 공기로 바뀐다. 멈춘 구역에서는 공기도 멈춘다 */
  update(x: number, z: number, d: number, dt: number, frozen: boolean, height: number) {
    this.mesh.visible = z < 176; if (d !== this.d) { this.k -= dt * 1.6; if (this.k <= 0) { this.k = 0; this.d = d; } } else this.k = Math.min(1, this.k + dt * 0.9);
    const a = AIR[this.d] ?? AIR[0]; if (!frozen) { this.t += dt; this.drift.x += a[3] * dt; this.drift.y += a[2] * dt; this.drift.z += a[3] * 0.4 * dt; }
    this.u.uC.value.set(x, 0, z); this.u.uD.value.copy(this.drift); this.u.uT.value = this.t; this.u.uK.value.setHex(a[0]); this.u.uP.value.set(a[1] * 1.35, a[4], a[5], a[6] * this.k); this.u.uH.value = height * 1.6;
  }
}
