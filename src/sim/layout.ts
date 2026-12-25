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
const at = (x: number, z: number) => { const i = Math.floor(x + FO), j = Math.floor(z + FO); return i < 0 || j < 0 || i >= FS || j >= FS ? -1 : j * FS + i; };
const lerp = (f: Float32Array, x: number, z: number, out: number) => { const u = x + FO - 0.5, v = z + FO - 0.5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= FS - 1 || j >= FS - 1) return out; const a = u - i, b = v - j, k = j * FS + i; return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + FS] * (1 - a) + f[k + FS + 1] * a) * b; };
/** 위층과 지하는 도시 남쪽 바깥에 따로 놓인 방이다. 규칙은 이어진 건물의 구역을 따른다 */
export const FLOOR_Z = 176; export interface Annex { x: number; z: number; w: number; h: number; d: number; sx: number; sz: number } export const annex: Annex[] = [];
const annexAt = (x: number, z: number) => { let b: Annex | null = null, bd = 1e9; for (const q of annex) { const v = Math.max(Math.abs(q.x - x), Math.abs(q.z - z)); if (v < bd) { bd = v; b = q; } } return b; };
/** 지도에서의 자리. 층 안이면 그 건물의 자리 */
export const surfOf = (p: Pt): Pt => { if (p.z < FLOOR_Z) return p; const q = annexAt(p.x, p.z); return q ? { x: q.sx + (p.x - q.x) * 0.5, z: q.sz + (p.z - q.z) * 0.5 } : p; };
export const landAt = (x: number, z: number) => z > FLOOR_Z ? 50 : lerp(land, x, z, -99), offRoad = (x: number, z: number) => lerp(road, x, z, 99), onBridge = (x: number, z: number) => { const k = at(x, z); return k >= 0 && bridge[k] === 1; };
export const zoneAt = (x: number, z: number) => { if (z > FLOOR_Z) return annexAt(x, z)?.d ?? 12; const k = at(x, z); return k < 0 ? 12 : dist_[k]; };
export const fields = { land, road, zone: dist_ };
export const roadBetween = (a: number, b: number): Pt[] => { const r = roads.find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a)); return r ? r.a === a ? r.pts : r.pts.slice().reverse() : [SITES[a], SITES[b]]; };
/** 구역 사이의 가장 짧은 길. 멈춘 구역은 되도록 피한다 */
export function hops(a: number, b: number, bad: (d: number) => boolean = () => false): number[] { const D = new Array(13).fill(1e9), F = new Array(13).fill(-1), done = new Set<number>(); D[a] = 0; while (done.size < 13) { let c = -1; for (let i = 0; i < 13; i++) if (!done.has(i) && (c < 0 || D[i] < D[c])) c = i; done.add(c); if (c === b) break; for (const n of ADJ[c]) { const w = D[c] + Math.hypot(SITES[c].x - SITES[n].x, SITES[c].z - SITES[n].z) * (bad(n) ? 4 : 1); if (w < D[n]) { D[n] = w; F[n] = c; } } } const o = [b]; while (o[0] !== a && F[o[0]] >= 0) o.unshift(F[o[0]]); return o; }
