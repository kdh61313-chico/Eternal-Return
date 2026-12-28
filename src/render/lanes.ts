// 골목의 생김새: 구역마다 다른 담장, 큰길에서 들어서는 문, 머리 위 줄, 갈림길 장치. 담장 말고는 걸음을 막지 않는다.
import * as T from 'three'; import { lit } from './post.ts';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Rng, districtAt, type World } from '../sim/world.ts';
import { FOOT_W, landAt, lanes, LANE_W, offRoad, onFoot, ROAD_W } from '../sim/layout.ts';
import { CENTER, DISTRICTS } from '../sim/data.ts';
import { cityMat, LAMP } from './city.ts';
import { Kit } from './district.ts';
const PI = Math.PI, box = (w: number, h: number, d: number) => new T.BoxGeometry(w, h, d), cyl = (a: number, b: number, h: number, n = 8) => new T.CylinderGeometry(a, b, h, n), ball = (r: number, n = 0) => new T.IcosahedronGeometry(r, n), ring = (r: number, t: number, n = 20) => new T.TorusGeometry(r, t, 5, n);
/** 담장 한 토막. x 방향이 길이 w */
const WALLS: ((k: Kit, w: number) => void)[] = [
  // 종탑 광장: 돌 받침에 황동 살
  (k, w) => { k.add(box(w, 0.5, 0.6), 0x787468, [0, 0.25, 0]); const n = Math.round(w / 0.45); for (let i = 0; i <= n; i++) k.add(cyl(0.04, 0.04, 1.2, 5), 0xa8803c, [(i / n - 0.5) * (w - 0.1), 1.05, 0]); k.add(box(w, 0.09, 0.12), 0xc09448, [0, 1.62, 0]); },
  // 유리 온실: 다듬은 산울타리
  (k, w) => { k.add(box(w, 1.3, 0.72), 0x356038, [0, 0.65, 0]); for (let i = 0; i < 6; i++) k.add(ball(0.42), i % 2 ? 0x42723c : 0x305a34, [(i / 5 - 0.5) * w * 0.9, 1.3 + k.r.next() * 0.15, 0], [i, i * 2, 0]); },
  // 전차 차고: 골이 진 철판
  (k, w) => { const n = Math.round(w / 0.5); for (let i = 0; i < n; i++) k.add(box(w / n * 0.96, 1.7 + k.r.next() * 0.25, 0.14 + (i % 2) * 0.12), [0x8a5438, 0x6c645c, 0x765040][k.r.int(3)], [((i + 0.5) / n - 0.5) * w, 0.9, 0]); k.add(box(w, 0.12, 0.3), 0x4a4440, [0, 1.35, 0]); },
  // 인쇄소 거리: 벽보가 붙은 벽돌담
  (k, w) => { k.add(box(w, 1.75, 0.5), 0x84543c, [0, 0.87, 0]); k.add(box(w + 0.08, 0.16, 0.64), 0xa89878, [0, 1.82, 0]); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) if (k.r.next() < 0.6) k.add(box(0.5, 0.7, 0.03), [0xe4d8ba, 0xc8b890, 0xb84c3c][k.r.int(3)], [(i - 1) * w * 0.3, 1.05, s * 0.27], [0, 0, (k.r.next() - 0.5) * 0.2]); },
  // 얼음 창고: 쌓은 얼음덩이
  (k, w) => { for (let i = 0; i < 4; i++) for (const y of [0, 1]) k.add(box(w / 4 * 0.95, 0.8, 0.62), y ? 0xc0e2ee : 0x9cc4d6, [((i + 0.5 + y * 0.12) / 4 - 0.5) * w, 0.42 + y * 0.82, 0], [0, (k.r.next() - 0.5) * 0.12, 0]); },
  // 야시장: 천을 덮은 나무 칸막이
  (k, w) => { k.add(box(w, 1.2, 0.3), 0x5c3c2c, [0, 0.6, 0]); const n = 5; for (let i = 0; i < n; i++) k.add(box(w / n, 0.09, 1), i % 2 ? 0xe4d0a4 : 0xa83c30, [((i + 0.5) / n - 0.5) * w, 1.62, 0], [0.28, 0, 0]); for (const s of [-1, 1]) k.add(cyl(0.06, 0.06, 1.7), 0x3c2820, [s * w * 0.48, 0.85, 0]); },
  // 증기 목욕탕: 타일 담
  (k, w) => { k.add(box(w, 1.5, 0.46), 0x9cb8b4, [0, 0.75, 0]); k.add(box(w + 0.02, 0.3, 0.5), 0x3c8c90, [0, 1.05, 0]); k.add(cyl(0.3, 0.3, w, 10), 0x548c8c, [0, 1.5, 0], [0, 0, PI / 2]); },
  // 염색 공방: 널어 말리는 물들인 천
  (k, w) => { k.add(box(w, 0.35, 0.4), 0x6c5c54, [0, 0.17, 0]); for (const s of [-1, 1]) k.add(cyl(0.06, 0.08, 2.1), 0x5c4030, [s * w * 0.48, 1.05, 0]); k.add(box(w, 0.06, 0.06), 0x5c4030, [0, 2, 0]); const C = [0xb0387c, 0x4848a8, 0x2c8890, 0xd08c34, 0x8c3cac]; for (let i = 0; i < 4; i++) k.add(box(w / 4 * 0.9, 1.45 + k.r.next() * 0.2, 0.05), C[k.r.int(5)], [((i + 0.5) / 4 - 0.5) * w, 1.2, (k.r.next() - 0.5) * 0.12], [0, (k.r.next() - 0.5) * 0.2, 0]); },
  // 지하 수로: 굵은 관 세 줄
  (k, w) => { for (let i = 0; i < 3; i++) k.add(cyl(0.27, 0.27, w, 10), [0x3c6c70, 0x8c5438, 0x4c7c78][i], [0, 0.3 + i * 0.55, 0], [0, 0, PI / 2]); for (const s of [-0.42, 0, 0.42]) k.add(box(0.16, 1.85, 0.7), 0x2c4448, [s * w, 0.92, 0]); },
  // 옥상 정원: 꽃 핀 덩굴 울타리
  (k, w) => { k.add(box(w, 1.05, 0.62), 0x48703a, [0, 0.52, 0]); for (let i = 0; i < 9; i++) k.add(ball(0.15), [0xf0cc50, 0xf0ece0, 0xe88898][i % 3], [(k.r.next() - 0.5) * w, 0.7 + k.r.next() * 0.45, (i % 2 ? 1 : -1) * 0.3]); for (const s of [-1, 0, 1]) k.add(box(0.12, 1.5, 0.12), 0x9c7c54, [s * w * 0.48, 0.75, 0]); },
  // 천문대: 별자리를 새긴 남빛 돌담
  (k, w) => { k.add(box(w, 1.35, 0.55), 0x4c5880, [0, 0.67, 0]); k.add(box(w + 0.08, 0.14, 0.68), 0x8c98bc, [0, 1.4, 0]); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.lit(new T.OctahedronGeometry(0.06), 0x90b0ff, [((i + 0.5) / 4 - 0.5) * w, 0.55 + k.r.next() * 0.55, s * 0.29]); },
  // 폐극장: 금 기둥에 두른 붉은 막
  (k, w) => { for (const s of [-1, 0, 1]) { k.add(cyl(0.11, 0.15, 1.75), 0xa8803c, [s * w * 0.47, 0.87, 0]); k.add(ball(0.17, 1), 0xd0a450, [s * w * 0.47, 1.82, 0]); } const n = 10; for (let i = 0; i < n; i++) k.add(box(w / n, 1.35, 0.12), i % 2 ? 0x842430 : 0x681c28, [((i + 0.5) / n - 0.5) * w, 0.85, (i % 2 ? 1 : -1) * 0.08]); },
];
/** 큰길에서 골목으로 들어서는 문. 기둥 둘과 구역 색 간판 */
function gate(k: Kit, d: number) {
  const ac = DISTRICTS[d].accent, W = LANE_W + 0.75, dark = new T.Color(ac).multiplyScalar(0.34).getHex(), shape = d % 4;
  for (const s of [-1, 1]) { k.add(box(0.55, 0.4, 0.55), 0x54504c, [s * W, 0.2, 0]); k.add(cyl(0.13, 0.18, 3.1, 8), dark, [s * W, 1.6, 0]); k.lit(ball(0.17, 1), LAMP[d], [s * W, 3.25, 0]); k.add(cyl(0.02, 0.26, 0.2, 6), 0x2c2a2c, [s * W, 3.48, 0]); }
  if (shape === 0) k.add(new T.TorusGeometry(W, 0.1, 6, 18, PI), dark, [0, 3.1, 0], [0, 0, 0], [1, 0.42, 1]); else if (shape === 1) for (const s of [-1, 1]) k.add(box(W * 1.12, 0.14, 0.18), dark, [s * W * 0.5, 3.6, 0], [0, 0, -s * 0.42]); else k.add(box(W * 2 + 0.6, 0.16, 0.2), dark, [0, 3.2, 0]);
  k.add(box(1.5, 0.62, 0.12), 0x201c20, [0, 2.86, 0]); k.lit(box(1.2, 0.07, 0.15), ac, [0, 3.05, 0]); k.lit(shape === 3 ? new T.OctahedronGeometry(0.17) : cyl(0.17, 0.17, 0.16, shape === 2 ? 4 : 14), ac, [0, 2.8, 0], [PI / 2, 0, 0]);
}
/** 골목 위에 걸린 줄. 구역마다 매다는 것이 다르다 */
function line(k: Kit, d: number, q: number) {
  const W = LANE_W + 0.9, at = (i: number): [number, number] => [(i / 6 - 0.5) * W * 2, 3.55 - 0.42 * Math.sin(i / 6 * PI)]; for (const s of [-1, 1]) k.add(cyl(0.05, 0.07, 3.6, 5), 0x342c28, [s * W, 1.8, 0]);
  for (let i = 0; i < 6; i++) { const [a, y] = at(i), [b, z] = at(i + 1); k.add(box(Math.hypot(b - a, z - y), 0.025, 0.025), 0x241f20, [(a + b) / 2, (y + z) / 2, 0], [0, 0, Math.atan2(z - y, b - a)]); }
  for (let i = 1; i < 6; i++) { const [x, y] = at(i); if (d === 3) k.add(box(0.4, 0.56, 0.02), i % 2 ? 0xe4dabc : 0xc4b48c, [x, y - 0.32, 0], [0, 0.15 * (i - 3), 0]); else if (d === 7 || d === 11) k.add(box(0.46, 0.62, 0.03), [0xb0387c, 0x4848a8, 0xd08c34, 0x2c8890, 0x842430][(i + q) % 5], [x, y - 0.33, 0]); else if (d === 1 || d === 9) k.add(new T.ConeGeometry(0.17, 0.5, 5), i % 2 ? 0x4c8840 : 0x6c9c48, [x, y - 0.24, 0], [PI, 0, 0]); else if (d === 4) k.lit(new T.ConeGeometry(0.08, 0.42, 5), 0xa8dcf0, [x, y - 0.22, 0], [PI, 0, 0]); else { k.lit(ball(0.12, 1), LAMP[d], [x, y - 0.17, 0]); k.add(cyl(0.05, 0.09, 0.08, 6), 0x2c2824, [x, y - 0.04, 0]); } }
}
const STATIC: ((k: Kit, d: number) => void)[] = [
  k => { for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + 0.5; k.add(cyl(0.05, 0.08, 1.3, 6), 0x5c4430, [Math.sin(a) * 2.3, 0.65, Math.cos(a) * 2.3]); k.add(ball(0.1), 0xd0a048, [Math.sin(a) * 2.3, 1.34, Math.cos(a) * 2.3]); } k.add(ring(1.9, 0.05, 28), 0xc0944c, [0, 0.05, 0], [PI / 2, 0, 0], [1, 1, 0.4]); },
  k => { k.add(ring(1.5, 0.16, 18), 0x787468, [0, 0.07, 0], [PI / 2, 0, 0], [1, 1, 0.6]); k.add(cyl(1.4, 1.4, 0.05, 18), 0x5c4c34, [0, 0.04, 0]); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 1.25; k.add(ball(0.045), 0xe0c878, [Math.sin(a) * r, 0.09, Math.cos(a) * r]); } },
  k => { k.add(cyl(1.45, 1.45, 0.05, 22), 0x20262a, [0, 0.04, 0]); k.add(ring(1.45, 0.12, 26), 0x7c8c90, [0, 0.07, 0], [PI / 2, 0, 0], [1, 1, 0.6]); for (let i = -4; i <= 4; i++) k.add(box(2 * Math.sqrt(2.05 - (i * 0.3) ** 2), 0.05, 0.08), 0x94a4a8, [0, 0.1, i * 0.3]); for (let i = 0; i < 4; i++) k.lit(box(0.3, 0.05, 0.07), 0x80e8e0, [Math.sin(i * PI / 2) * 1.72, 0.07, Math.cos(i * PI / 2) * 1.72], [0, i * PI / 2, 0]); },
  k => { k.add(cyl(0.5, 0.36, 0.62, 10), 0x3c3634, [0, 0.45, 0]); for (let i = 0; i < 3; i++) k.add(box(0.1, 0.4, 0.1), 0x2c2826, [Math.sin(i * 2.1) * 0.36, 0.16, Math.cos(i * 2.1) * 0.36]); k.add(ring(0.5, 0.06, 14), 0x8c6c44, [0, 0.76, 0], [PI / 2, 0, 0]); k.lit(cyl(0.42, 0.42, 0.06, 10), 0xff8a38, [0, 0.74, 0]); for (let i = 0; i < 4; i++) k.lit(new T.ConeGeometry(0.17, 0.62 - i * 0.07, 5), i % 2 ? 0xffc860 : 0xff7828, [Math.sin(i * 1.6) * 0.17, 1.02, Math.cos(i * 1.6) * 0.17]); for (let i = 0; i < 3; i++) k.add(box(1.1, 0.34, 0.36), 0x7c5838, [Math.sin(i * 2.1 + 1) * 2, 0.17, Math.cos(i * 2.1 + 1) * 2], [0, i * 2.1 + 1, 0]); },
  // 용수철 발판
  k => { k.add(box(2.1, 0.12, 2.1), 0x3c3a3c, [0, 0.06, 0]); for (const x of [-1, 1]) for (const z of [-1, 1]) k.add(new T.TorusGeometry(0.16, 0.05, 5, 12), 0xb0b4b8, [x * 0.65, 0.2, z * 0.65], [PI / 2, 0, 0]); k.add(cyl(0.95, 0.95, 0.1, 20), 0xc85834, [0, 0.3, 0]); k.add(ring(0.95, 0.07), 0xe8c070, [0, 0.34, 0], [PI / 2, 0, 0]); k.lit(ring(0.5, 0.05), 0xffc060, [0, 0.38, 0], [PI / 2, 0, 0]); },
  // 비춤 거울: 길 옆에 세운 둥근 거울
  k => { k.add(ring(1.7, 0.05, 28), 0x8498b0, [0, 0.05, 0], [PI / 2, 0, 0], [1, 1, 0.4]); for (const s of [-1, 1]) { k.add(cyl(0.07, 0.12, 1.5, 6), 0x54483c, [s * 2.1, 0.75, 0]); k.add(ring(0.55, 0.08, 20), 0xc8a050, [s * 2.1, 1.85, 0], [0, PI / 2, 0]); k.lit(cyl(0.5, 0.5, 0.04, 18), 0x88a8c0, [s * 2.1, 1.85, 0], [0, 0, PI / 2]); } },
  // 안개 향로
  k => { k.add(cyl(0.34, 0.5, 0.3, 8), 0x4c4a50, [0, 0.15, 0]); k.add(new T.SphereGeometry(0.55, 12, 8), 0x5c7c74, [0, 0.72, 0], [0, 0, 0], [1, 0.75, 1]); k.add(ring(0.55, 0.06, 18), 0xb89450, [0, 0.76, 0], [PI / 2, 0, 0]); k.add(new T.ConeGeometry(0.4, 0.4, 8), 0x4c6860, [0, 1.25, 0]); for (let i = 0; i < 4; i++) k.lit(box(0.1, 0.16, 0.06), 0xb0f0d8, [Math.sin(i * PI / 2) * 0.5, 0.74, Math.cos(i * PI / 2) * 0.5], [0, i * PI / 2, 0]); k.add(ring(1.5, 0.04, 24), 0x6c9088, [0, 0.04, 0], [PI / 2, 0, 0], [1, 1, 0.4]); },
  // 태엽 저금통
  k => { k.add(box(0.8, 0.3, 0.8), 0x5c4838, [0, 0.15, 0]); k.add(new T.SphereGeometry(0.5, 12, 9), 0xc8883c, [0, 0.75, 0], [0, 0, 0], [1.2, 0.9, 0.95]); k.add(box(0.34, 0.05, 0.08), 0x201810, [0, 1.19, 0]); k.add(ring(0.2, 0.06, 12), 0xe8c878, [-0.82, 0.8, 0], [0, 0, 0]); k.lit(ring(1.5, 0.04, 24), 0xffc860, [0, 0.05, 0], [PI / 2, 0, 0], [1, 1, 0.4]); for (let i = 0; i < 5; i++) k.add(cyl(0.13, 0.13, 0.05, 10), 0xe8c050, [Math.sin(i * 2.4) * 0.9, 0.04, Math.cos(i * 2.4) * 0.9]); },
];
/** 날아오르는 새와 흔들리는 방울, 솟는 바람. 장치가 움직일 때만 돈다 */
export class Lanes {
  private live: { o: T.Object3D; k: number; t: number; x: number; z: number }[] = []; private rest = new Map<number, T.Group>(); private birdG: T.BufferGeometry; private birdM = new T.MeshLambertMaterial({ color: 0x3a3a48, side: T.DoubleSide }); private gust = lit(new T.MeshBasicMaterial({ color: 0x9ae8e0, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false })); private bellM = new T.MeshLambertMaterial({ color: 0xe0b050 }); private bellG = new T.ConeGeometry(0.12, 0.2, 7);
  constructor(private scene: T.Scene, private w: World, quality: number) {
    const glow = lit(new T.MeshBasicMaterial({ vertexColors: true })), kits = [...Array(13)].map((_, d) => new Kit(new Rng(d * 67 + 21))), r = new Rng(555);
    for (const b of w.blocks) if (b.kind === 'wall' && b.d !== CENTER) { kits[b.d].at(b.x, b.z, b.rot); WALLS[b.d](kits[b.d], b.w); }
    const open = (x: number, z: number) => landAt(x, z) > 1 && w.hallAt(x, z, 0.6) < 0 && !w.blocks.some(b => b.kind !== 'furn' && b.kind !== 'room' && Math.abs(b.x - x) < 6 && Math.abs(b.z - z) < 6 && w.inBlock(b, x, z, 0.25)), used: { x: number; z: number }[] = [];
    const place = (x: number, z: number, ux: number, uz: number, gap: number, f: (k: Kit, d: number) => void, W: number) => { const d = districtAt(x, z); if (d < 0 || d === CENTER || used.some(q => Math.hypot(q.x - x, q.z - z) < gap) || !open(x - uz * W, z + ux * W) || !open(x + uz * W, z - ux * W) || offRoad(x - uz * W, z + ux * W) < ROAD_W + 0.4 || offRoad(x + uz * W, z - ux * W) < ROAD_W + 0.4) return false; kits[d].at(x, z, Math.atan2(ux, uz)); f(kits[d], d); used.push({ x, z }); return true; };
    for (const q of lanes) { const n = q.pts.length; for (const rev of [false, true]) { const P = rev ? [...q.pts].reverse() : q.pts; if (offRoad(P[0].x, P[0].z) > 1.5) continue; for (let i = 0; i < n - 1; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z); if (offRoad(b.x, b.z) < 6) continue; if (place(b.x, b.z, (b.x - a.x) / L, (b.z - a.z) / L, 7, gate, LANE_W + 0.75)) break; if (i > 5) break; } } }
    if (quality) for (const q of lanes) if (!q.foot) for (const i of [4, 6]) if (r.next() < 0.7) { const a = q.pts[i], b = q.pts[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z), n = r.int(5); if (offRoad(a.x, a.z) > 6) place(a.x, a.z, (b.x - a.x) / L, (b.z - a.z) / L, 8, (k, d) => line(k, d, n), LANE_W + 0.9); }
    w.quirks.forEach((q, i) => { kits[q.d].at(q.x, q.z, i); STATIC[q.k](kits[q.d], q.d); });
    // 작은 다리의 난간과 옆면
    for (const q of lanes) if (q.foot) for (let i = 0; i < 10; i++) { const a = q.pts[i], b = q.pts[i + 1], x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, L = Math.hypot(b.x - a.x, b.z - a.z); if (!onFoot(x, z)) continue; const k = kits[Math.max(0, q.d)]; k.at(x, z, -Math.atan2(b.z - a.z, b.x - a.x)); k.add(box(L + 0.05, 0.22, FOOT_W * 2), 0x5c4632, [0, -0.13, 0]); for (const s of [-1, 1]) { k.add(box(L + 0.05, 0.1, 0.14), 0x9c7448, [0, 0.95, s * (FOOT_W - 0.15)]); k.add(box(0.14, 1, 0.14), 0x74543a, [0, 0.45, s * (FOOT_W - 0.15)]); k.add(box(0.2, 1.8, 0.2), 0x4c3a2c, [0, -1, s * (FOOT_W - 0.4)]); } }
    for (const k of kits) for (const [l, m, sh] of [[k.solid, cityMat(null, true), true], [k.glow, glow, false]] as const) if (l.length) { const o = new T.Mesh(mergeGeometries(l), m); o.castShadow = o.receiveShadow = sh; scene.add(o); }
    const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.22, 0, 0, -0.22, 0.48, 0.12, -0.05, 0, 0, 0.22, -0.48, 0.12, -0.05, 0, 0, -0.22], 3)); wing.computeVertexNormals(); this.birdG = wing;
    w.quirks.forEach((q, i) => { if (q.k !== 1) return; const g = this.flock(q.x, q.z); this.rest.set(i, g); });
  }
  private flock(x: number, z: number) { const g = new T.Group(); for (let i = 0; i < 9; i++) { const m = new T.Mesh(this.birdG, this.birdM), a = i * 2.4, r = Math.sqrt((i + 0.5) / 9) * 1.2; m.position.set(Math.sin(a) * r, 0.22, Math.cos(a) * r); m.rotation.y = a * 3; m.scale.set(0.35, 1, 1); g.add(m); } g.position.set(x, 0, z); this.scene.add(g); return g; }
  fire(i: number) { const q = this.w.quirks[i]; if (!q) return; if (q.k === 1) { const g = this.rest.get(i); if (g) this.live.push({ o: g, k: 1, t: 0, x: q.x, z: q.z }); return; } if (q.k > 2) return; const g = new T.Group(); if (q.k === 0) for (let n = 0; n < 9; n++) { const m = new T.Mesh(this.bellG, this.bellM), a = n * PI * 2 / 9; m.position.set(Math.sin(a) * 1.9, 0.35, Math.cos(a) * 1.9); g.add(m); } else for (let n = 0; n < 3; n++) { const m = new T.Mesh(new T.TorusGeometry(1.1, 0.05, 4, 24), this.gust); m.rotation.x = PI / 2; g.add(m); } g.position.set(q.x, 0, q.z); this.scene.add(g); this.live.push({ o: g, k: q.k, t: 0, x: q.x, z: q.z }); }
  update(dt: number) {
    for (let n = this.live.length - 1; n >= 0; n--) { const l = this.live[n]; l.t += dt; const t = l.t; l.o.children.forEach((m, i) => { if (l.k === 1) { const a = i * 2.4, s = Math.min(1, t * 3); m.visible = t < 4 || t > 23; if (t < 4) { m.position.set(Math.sin(a) * (0.6 + t * 4) + t * 3, 0.22 + t * 3.2, Math.cos(a) * (0.6 + t * 3) - t * 4); m.scale.set(0.3 + s * (0.6 + 0.4 * Math.sin(t * 26 + i)), 1, 1); } else if (t > 23) { const r = Math.sqrt((i + 0.5) / 9) * 1.2; m.position.set(Math.sin(a) * r, 0.22, Math.cos(a) * r); m.scale.x = 0.35; } } else if (l.k === 0) { m.rotation.z = Math.sin(t * 30 + i) * 0.6 * Math.max(0, 1 - t); m.position.y = 0.35 + Math.abs(Math.sin(t * 14 + i)) * 0.25 * Math.max(0, 1 - t); } else { const p = (t * 1.3 + i / 3) % 1; m.position.y = p * 2.6; m.scale.setScalar((0.6 + p * 0.7) * Math.max(0.01, 1 - t)); } });
      if (t > (l.k === 1 ? 24 : 1.1)) { if (l.k !== 1) { this.scene.remove(l.o); if (l.k === 2) l.o.children.forEach(m => (m as T.Mesh).geometry.dispose()); } this.live.splice(n, 1); } }
  }
}
