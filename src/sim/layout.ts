// 도시의 생김새: 해안선, 운하, 도로와 다리, 구역의 자리. 규칙과 화면, 지도가 모두 이 파일을 함께 쓴다.
export interface Pt { x: number; z: number }
const P = (s: string): Pt[] => s.trim().split(/\s+/).map(q => { const [x, z] = q.split(',').map(Number); return { x, z }; });
/** 구역 중심. 번호는 DISTRICTS 와 같고 마지막이 중앙 대시계 */
export const SITES = P('-38,-104 16,-82 74,-108 66,-46 124,-34 82,24 116,78 40,76 -18,104 -72,52 -122,6 -78,-46 0,0');
const COAST = P('-62,-130 -30,-138 0,-128 26,-116 44,-126 62,-142 96,-140 114,-120 104,-94 112,-74 140,-66 150,-40 146,-12 126,-2 122,14 134,38 148,62 146,92 126,110 100,108 82,96 68,104 58,122 32,128 14,120 2,130 -24,138 -52,130 -62,110 -86,98 -108,84 -112,58 -122,44 -142,34 -152,10 -146,-20 -124,-32 -112,-48 -108,-72 -92,-88 -78,-98 -74,-116');
const RIVER = P('8,-140 -8,-114 -18,-88 -40,-68 -48,-40 -46,-10 -48,18 -34,42 -12,56 2,78 10,102 8,136');
const CANAL = P('140,2 116,-6 98,-14 84,-10 70,-8 52,-12');
const STRAIT = P('-108,-60 -100,-30 -92,-6 -94,18 -104,40 -124,58');
const spline = (p: Pt[], loop: boolean, n: number) => { const out: Pt[] = [], L = p.length, g = (i: number) => loop ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]; for (let i = 0; i < (loop ? L : L - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let k = 0; k < n; k++) { const t = k / n, f = (q: 'x' | 'z') => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); out.push({ x: f('x'), z: f('z') }); } } if (!loop) out.push(p[L - 1]); return out; };
export const coast = spline(COAST, true, 5), waters = [{ pts: spline(RIVER, false, 5), w: 5.4 }, { pts: spline(CANAL, false, 5), w: 4.6 }, { pts: spline(STRAIT, false, 5), w: 8 }];
export const ROAD_W = 3.3, BRIDGE_W = 5.2;
/** 도로: 두 구역과 휘어지는 정도 */
const E: [number, number, number][] = [[0, 1, 6], [0, 11, -8], [1, 2, -10], [1, 3, 7], [1, 12, 5], [2, 3, 0], [3, 4, -7], [3, 12, 6], [3, 5, -6], [4, 5, 8], [5, 12, 7], [5, 6, 6], [5, 7, -7], [6, 7, 10], [7, 12, 6], [7, 8, -8], [8, 9, -9], [8, 12, 8], [9, 12, 7], [9, 10, 8], [9, 11, -9], [10, 11, 9], [11, 12, -6]];
export const roads = E.map(([a, b, bend]) => { const p = SITES[a], q = SITES[b], L = Math.hypot(q.x - p.x, q.z - p.z), nx = -(q.z - p.z) / L, nz = (q.x - p.x) / L, pts: Pt[] = []; for (let i = 0; i <= 14; i++) { const t = i / 14, s = Math.sin(t * Math.PI) * bend; pts.push({ x: p.x + (q.x - p.x) * t + nx * s, z: p.z + (q.z - p.z) * t + nz * s }); } return { a, b, pts, len: L }; });
export const ADJ = SITES.map((_, i) => roads.filter(r => r.a === i || r.b === i).map(r => r.a === i ? r.b : r.a));
/** 전차는 전차 차고와 인쇄소 거리를 잇는 곧은 길을 오간다 */
export const TRAM_LINE = { from: SITES[2], dx: (SITES[3].x - SITES[2].x) / Math.hypot(SITES[3].x - SITES[2].x, SITES[3].z - SITES[2].z), dz: (SITES[3].z - SITES[2].z) / Math.hypot(SITES[3].x - SITES[2].x, SITES[3].z - SITES[2].z) };
const segD = (x: number, z: number, a: Pt, b: Pt) => { const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a.x - dx * t, z - a.z - dz * t); };
const lineD = (x: number, z: number, p: Pt[], loop = false) => { let m = 1e9; for (let i = 0; i < p.length - (loop ? 0 : 1); i++) m = Math.min(m, segD(x, z, p[i], p[(i + 1) % p.length])); return m; };
const inside = (x: number, z: number) => { let c = false; for (let i = 0, j = coast.length - 1; i < coast.length; j = i++) { const a = coast[i], b = coast[j]; if ((a.z > z) !== (b.z > z) && x < (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x) c = !c; } return c; };
/** 1m 간격으로 미리 재어 둔 표. land: 물가까지의 거리(물이면 음수), road: 도로 한가운데까지의 거리 */
export const FS = 340, FO = FS / 2; const land = new Float32Array(FS * FS), road = new Float32Array(FS * FS), dist_ = new Uint8Array(FS * FS), bridge = new Uint8Array(FS * FS);
export const R_C = 34;
for (let j = 0; j < FS; j++) for (let i = 0; i < FS; i++) { const x = i + 0.5 - FO, z = j + 0.5 - FO, k = j * FS + i; let c = lineD(x, z, coast, true); if (!inside(x, z)) c = -c;
  let r = 99, w = 1e9; if (c > -12) { for (const q of roads) { const e = q.pts[0], f = q.pts[14]; if (segD(x, z, e, f) < 30) r = Math.min(r, lineD(x, z, q.pts)); } for (const q of waters) w = Math.min(w, lineD(x, z, q.pts) - q.w); }
  const br = BRIDGE_W - r; road[k] = r; bridge[k] = w < 0 && br > 0 && c > 0 ? 1 : 0; land[k] = Math.min(c, Math.max(w, br));
  const wx = x + Math.sin(z * 0.09) * 5 + Math.sin(z * 0.21 + 1) * 2, wz = z + Math.sin(x * 0.08 + 2) * 5 + Math.sin(x * 0.19) * 2; let best = 0, bd = 1e9; for (let d = 0; d < 12; d++) { const v = Math.hypot(wx - SITES[d].x, wz - SITES[d].z); if (v < bd) { bd = v; best = d; } } dist_[k] = Math.hypot(x, z) < R_C ? 12 : best; }
/** 들어갈 수 있는 건물의 자리: 북서쪽 벽 칸의 x, z 와 가로세로 칸 수. 골목은 이 자리를 비켜 문 앞으로 이어진다 */
export const HALL_SPOT = '-71.25,-102.75,12,9 -48.75,-129.75,10,8 -23.25,-62.25,10,9 33.75,-87.75,10,9 83.25,-122.25,12,10 83.25,-93.75,12,9 77.25,-69.75,9,8 - 111.75,-65.25,12,10 - 99.75,17.25,11,9 48.75,24.75,11,9 126.75,68.25,11,9 83.25,78.75,10,9 51.75,84.75,10,9 35.25,104.25,12,10 -51.75,105.75,12,10 -33.75,75.75,10,8 -104.25,62.25,12,9 -81.75,77.25,10,9 -141.75,-17.25,10,10 -126.75,21.75,9,8 -83.25,-78.75,11,9 -74.25,-20.25,12,9'.split(' ').map(q => q === '-' ? null : q.split(',').map(Number));
const halls = HALL_SPOT.filter(q => q !== null).map(([x, z, w, h]) => ({ x: x + (w - 1) * 0.75, z: z + (h - 1) * 0.75, w: (w - 1) * 1.5, h: (h - 1) * 1.5 }));
const hallD = (x: number, z: number) => { let m = 99; for (const q of halls) m = Math.min(m, Math.hypot(Math.max(0, Math.abs(x - q.x) - q.w / 2), Math.max(0, Math.abs(z - q.z) - q.h / 2))); return m; };
/** 골목: 구역 안을 잇는 좁은 길. 서로 엇갈리지 않게 이웃한 갈림길끼리만 잇는다. foot 는 운하를 건너는 작은 다리 */
export const LANE_W = 1.7, FOOT_W = 2.5; export interface Lane { pts: Pt[]; d: number; foot: boolean; w: number }
export const lanes: Lane[] = [], nodes: (Pt & { d: number; n: number })[] = []; const lane = new Float32Array(FS * FS).fill(9);
{ let s = 7741; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, raw = (f: Float32Array, x: number, z: number) => { const i = Math.floor(x + FO), j = Math.floor(z + FO); return i < 0 || j < 0 || i >= FS || j >= FS ? -99 : f[j * FS + i]; }, zone = (x: number, z: number) => dist_[Math.floor(z + FO) * FS + Math.floor(x + FO)], far = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.z - b.z);
  interface N extends Pt { d: number; n: number; road: boolean } const V: N[] = [];
  for (const r of roads) for (const i of [3, 6, 9, 12]) { const p = r.pts[i]; if (Math.hypot(p.x, p.z) > R_C + 6 && raw(land, p.x, p.z) > 5 && !raw2(p) && SITES.every(q => far(p, q) > 13) && V.every(q => far(p, q) > 15)) V.push({ ...p, d: zone(p.x, p.z), n: 0, road: true }); }
  for (let d = 0; d < 12; d++) V.push({ ...SITES[d], d, n: 0, road: true });
  function raw2(p: Pt) { const i = Math.floor(p.x + FO), j = Math.floor(p.z + FO); return bridge[j * FS + i] === 1; }
  // 건물마다 앞문 쪽에 갈림길을 하나 둔다
  for (const q of halls) { const p = { x: q.x, z: q.z + q.h / 2 + 3.4 }; if (raw(land, p.x, p.z) > 4 && raw(road, p.x, p.z) > 6) V.push({ ...p, d: zone(p.x, p.z), n: 0, road: false }); }
  for (let t = 0; t < 9000; t++) { const p = { x: -150 + rnd() * 300, z: -145 + rnd() * 290 }; if (raw(land, p.x, p.z) < 7 || raw(road, p.x, p.z) < 13 || Math.hypot(p.x, p.z) < R_C + 9 || hallD(p.x, p.z) < 4 || V.some(q => far(p, q) < (q.road ? 14 : 18))) continue; V.push({ ...p, d: zone(p.x, p.z), n: 0, road: false }); }
  const sd = (p: Pt, q: Pt) => { let m = 99; const L0 = far(p, q); for (let k = 2; k < L0 - 2; k += 1) m = Math.min(m, raw(land, p.x + (q.x - p.x) * k / L0, p.z + (q.z - p.z) * k / L0)); return m; };
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { const a = V[i], b = V[j], l = far(a, b); if (l > 44 || (a.road && b.road)) continue; const c = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }; if (V.some(q => q !== a && q !== b && far(q, c) < l / 2 * 0.98)) continue; const m = sd(a, b), foot = m < 1.6; if (foot && (l > 40 || lanes.filter(q => q.foot).length > 6)) continue;
    // 큰길을 가로지르거나 나란히 붙는 골목은 두지 않는다
    let near = 0; for (let k = 0; k <= 10; k++) if (raw(road, a.x + (b.x - a.x) * k / 10, a.z + (b.z - a.z) * k / 10) < 6.5) near++; if (near > (a.road || b.road ? 5 : 1)) continue;
    const bend = foot ? 0 : (rnd() - 0.5) * Math.min(7, l * 0.22), nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l, pts: Pt[] = []; for (let k = 0; k <= 10; k++) { const t = k / 10, o = Math.sin(t * Math.PI) * bend; pts.push({ x: a.x + (b.x - a.x) * t + nx * o, z: a.z + (b.z - a.z) * t + nz * o }); } if (!foot && pts.some((p, k) => k > 0 && k < 10 && raw(land, p.x, p.z) < 2.6)) continue; if (pts.some(p => hallD(p.x, p.z) < 2.9)) continue;
    a.n++; b.n++; lanes.push({ pts, d: zone(c.x, c.z), foot, w: LANE_W }); }
  for (const q of lanes) for (let k = 0; k < 10; k++) { const a = q.pts[k], b = q.pts[k + 1]; for (let j = Math.floor(Math.min(a.z, b.z) + FO - 10); j <= Math.max(a.z, b.z) + FO + 10; j++) for (let i = Math.floor(Math.min(a.x, b.x) + FO - 10); i <= Math.max(a.x, b.x) + FO + 10; i++) { if (i < 0 || j < 0 || i >= FS || j >= FS) continue; const x = i + 0.5 - FO, z = j + 0.5 - FO, v = segD(x, z, a, b), n = j * FS + i; if (v < lane[n]) lane[n] = v; if (q.foot && land[n] < FOOT_W - v) { land[n] = FOOT_W - v; if (v < FOOT_W) bridge[n] = 2; } } }
  for (const v of V) if (v.n && !v.road) nodes.push(v); }
const at = (x: number, z: number) => { const i = Math.floor(x + FO), j = Math.floor(z + FO); return i < 0 || j < 0 || i >= FS || j >= FS ? -1 : j * FS + i; };
const lerp = (f: Float32Array, x: number, z: number, out: number) => { const u = x + FO - 0.5, v = z + FO - 0.5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= FS - 1 || j >= FS - 1) return out; const a = u - i, b = v - j, k = j * FS + i; return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + FS] * (1 - a) + f[k + FS + 1] * a) * b; };
/** 위층과 지하는 도시 남쪽 바깥에 따로 놓인 방이다. 규칙은 이어진 건물의 구역을 따른다 */
export const FLOOR_Z = 176; export interface Annex { x: number; z: number; w: number; h: number; d: number; sx: number; sz: number } export const annex: Annex[] = [];
const annexAt = (x: number, z: number) => { let b: Annex | null = null, bd = 1e9; for (const q of annex) { const v = Math.max(Math.abs(q.x - x), Math.abs(q.z - z)); if (v < bd) { bd = v; b = q; } } return b; };
/** 지도에서의 자리. 층 안이면 그 건물의 자리 */
export const surfOf = (p: Pt): Pt => { if (p.z < FLOOR_Z) return p; const q = annexAt(p.x, p.z); return q ? { x: q.sx + (p.x - q.x) * 0.5, z: q.sz + (p.z - q.z) * 0.5 } : p; };
export const landAt = (x: number, z: number) => z > FLOOR_Z ? 50 : lerp(land, x, z, -99), offRoad = (x: number, z: number) => lerp(road, x, z, 99), onBridge = (x: number, z: number) => { const k = at(x, z); return k >= 0 && bridge[k] === 1; }, onFoot = (x: number, z: number) => { const k = at(x, z); return k >= 0 && bridge[k] === 2; }, offLane = (x: number, z: number) => z > FLOOR_Z ? 9 : lerp(lane, x, z, 9);
/** 큰길이나 골목 위인가 */
export const onWay = (x: number, z: number) => z < FLOOR_Z && (offRoad(x, z) < ROAD_W || offLane(x, z) < LANE_W);
export const zoneAt = (x: number, z: number) => { if (z > FLOOR_Z) return annexAt(x, z)?.d ?? 12; const k = at(x, z); return k < 0 ? 12 : dist_[k]; };
export const fields = { land, road, lane, zone: dist_ };
export const roadBetween = (a: number, b: number): Pt[] => { const r = roads.find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a)); return r ? r.a === a ? r.pts : r.pts.slice().reverse() : [SITES[a], SITES[b]]; };
/** 구역 사이의 가장 짧은 길. 멈춘 구역은 되도록 피한다 */
export function hops(a: number, b: number, bad: (d: number) => boolean = () => false): number[] { const D = new Array(13).fill(1e9), F = new Array(13).fill(-1), done = new Set<number>(); D[a] = 0; while (done.size < 13) { let c = -1; for (let i = 0; i < 13; i++) if (!done.has(i) && (c < 0 || D[i] < D[c])) c = i; done.add(c); if (c === b) break; for (const n of ADJ[c]) { const w = D[c] + Math.hypot(SITES[c].x - SITES[n].x, SITES[c].z - SITES[n].z) * (bad(n) ? 4 : 1); if (w < D[n]) { D[n] = w; F[n] = c; } } } const o = [b]; while (o[0] !== a && F[o[0]] >= 0) o.unshift(F[o[0]]); return o; }
