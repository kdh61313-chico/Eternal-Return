import { CENTER, DISTRICTS, R_CENTER, R_MAP, TOWERS, TRAMS } from './data.ts';

export class Rng { s: number; constructor(seed: number) { this.s = seed >>> 0 || 1; }
  next() { let t = (this.s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  range(a: number, b: number) { return a + this.next() * (b - a); }
  int(n: number) { return Math.floor(this.next() * n); }
  pick<T>(a: readonly T[]): T { return a[this.int(a.length)]; }
  shuffle<T>(a: T[]) { for (let i = a.length - 1; i > 0; i--) { const j = this.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; } }

export interface Vec { x: number; z: number }
export const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.z - b.z);
export interface Block { x: number; z: number; w: number; h: number; rot: number; tall: number; kind: 'house' | 'wall' | 'glass' | 'prop'; d: number; id: number }
export interface Spot extends Vec { d: number }
export interface Bush extends Vec { r: number; d: number }
export interface Station extends Vec { d: number; kind: 'tower' | 'tram' | 'bell' | 'scope' | 'decoy' }

/** 각도 0 = 12시 방향(화면 위쪽, -z), 시계 방향 */
export const polar = (deg: number, r: number): Vec => ({ x: Math.sin(deg * Math.PI / 180) * r, z: -Math.cos(deg * Math.PI / 180) * r });
export function districtAt(x: number, z: number): number {
  if (Math.hypot(x, z) < R_CENTER) return CENTER;
  const a = (Math.atan2(x, -z) * 180 / Math.PI + 360) % 360;
  return Math.floor(((a + 15) % 360) / 30);
}
export const districtCenter = (d: number): Vec => d === CENTER ? { x: 0, z: 0 } : polar(d * 30, 94);

/** 도로 한가운데까지의 거리. 도로는 구역마다 바퀴살 하나와 고리 셋 */
export const offRoad = (x: number, z: number) => { const R = Math.hypot(x, z), a = Math.atan2(x, -z) * 180 / Math.PI + 375, da = (a % 30) - 15; return Math.min(R > 41 && R < 146 ? Math.abs(R * Math.sin(da * Math.PI / 180)) : 99, ...[64, 97, 128].map(q => Math.abs(R - q))); };

const CELL = 1.5, N = Math.ceil(R_MAP * 2 / CELL) + 4, OFF = N * CELL / 2;
export class World {
  blocks: Block[] = []; bushes: Bush[] = []; boxes: Spot[] = []; camps: (Spot & { kind: number })[] = []; stations: Station[] = []; objectives: Spot[] = [];
  walk = new Uint8Array(N * N); // 1 = 이동 불가
  see = new Uint8Array(N * N);  // 1 = 시야와 투사체를 막음, 2 = 유리(투사체만)
  glassGone = new Set<number>();
  private g = new Float32Array(N * N); private from = new Int32Array(N * N); private stamp = new Uint32Array(N * N); private closed = new Uint32Array(N * N); private run = 0;
  constructor() { this.generate(); this.raster(); this.fixReach(); }

  private generate() {
    const r = new Rng(20260401);
    const reserve: { x: number; z: number; r: number }[] = [];
    const free = (x: number, z: number, rad: number) => reserve.every(o => Math.hypot(o.x - x, o.z - z) > o.r + rad);
    const add = (b: Omit<Block, 'id'>) => { this.blocks.push({ ...b, id: this.blocks.length }); reserve.push({ x: b.x, z: b.z, r: Math.hypot(b.w, b.h) / 2 }); };
    // 중요 시설 자리 먼저 확보
    for (let d = 0; d < 13; d++) { const c = districtCenter(d); const o = d === CENTER ? { x: 0, z: 13 } : c; this.objectives.push({ ...o, d }); reserve.push({ ...o, r: 8 }); }
    const st = (d: number, kind: Station['kind'], deg: number, rad: number) => { const p = d === CENTER ? polar(deg, rad) : polar(d * 30 + deg, rad); this.stations.push({ ...p, d, kind }); reserve.push({ ...p, r: 4.2 }); };
    for (const d of TOWERS) d === CENTER ? st(d, 'tower', 90, 17) : st(d, 'tower', 0, 71);
    for (const d of TRAMS) st(d, 'tram', 6, 122);
    st(0, 'bell', -5, 76); st(10, 'scope', -5, 76); st(11, 'decoy', 5, 118);
    // 대시계: 중앙의 큰 구조물
    add({ x: 0, z: -4, w: 9, h: 9, rot: Math.PI / 4, tall: 11, kind: 'house', d: CENTER });
    for (let i = 0; i < 8; i++) { const p = polar(i * 45 + 22.5, 26); add({ ...p, w: 3, h: 3, rot: -(i * 45 + 22.5) * Math.PI / 180, tall: 4, kind: 'prop', d: CENTER }); }
    // 구역 경계: 건물 줄과 세 개의 통로
    for (let d = 0; d < 12; d++) {
      const deg = d * 30 + 15, rot = -deg * Math.PI / 180;
      for (const [a, b] of [[43, 58], [70, 90], [103, 122], [134, 149]]) for (let q = a; q < b - 2; q += 7) {
        const len = Math.min(6.4, b - q), p = polar(deg, q + len / 2); add({ ...p, w: 3.2, h: len, rot, tall: r.range(3, 5.2), kind: 'house', d });
      }
    }
    // 중앙 둘레 낮은 벽: 구역마다 넓은 입구
    for (let i = 0; i < 12; i++) { const deg = i * 30 + 15, p = polar(deg, 37.5); add({ ...p, w: 9.5, h: 1.6, rot: -deg * Math.PI / 180, tall: 2.8, kind: 'wall', d: i }); }
    // 구역 안 건물
    for (let d = 0; d < 12; d++) {
      const want = d === 3 ? 26 : d === 9 ? 11 : d === 4 ? 13 : 16;
      for (let n = 0, tries = 0; n < want && tries < 2500; tries++) {
        const rad = r.range(48, 141), half = 15 - Math.asin(5 / rad) * 57.3, deg = d * 30 + r.range(-half, half), p = polar(deg, rad);
        const alley = d === 3, w = alley ? r.range(2.6, 4) : r.range(3, 6.2), h = alley ? r.range(5, 9) : r.range(3, 6.5);
        const kind = d === 1 && n % 2 === 0 ? 'glass' : r.next() < 0.24 ? 'prop' : 'house'; if (kind !== 'prop' && offRoad(p.x, p.z) < Math.max(w, kind === 'glass' ? 7 : h) / 2 + 3.7) continue;
        if (!free(p.x, p.z, Math.hypot(w, h) / 2 + (alley ? 1.7 : 2.4))) continue;
        const glass = kind === 'glass';
        add({ ...p, w: glass ? 7 : w, h: glass ? 0.9 : h, rot: -deg * Math.PI / 180 + (r.next() < 0.5 ? 0 : Math.PI / 2), tall: glass ? 2.6 : r.range(2.6, 4.8), kind, d }); n++;
      }
    }
    const scatter = (d: number, rad: number, pad: number, road = 0): Vec | null => { for (let t = 0; t < 300; t++) {
      const p = d === CENTER ? polar(r.range(0, 360), r.range(11, 32)) : (() => { const q = r.range(46, 143), half = 15 - Math.asin(4 / q) * 57.3; return polar(d * 30 + r.range(-half, half), q); })();
      if (free(p.x, p.z, rad) && (!road || offRoad(p.x, p.z) > road)) { reserve.push({ ...p, r: pad }); return p; } } return null; };
    for (let d = 0; d < 13; d++) for (let i = 0; i < (d === CENTER ? 8 : 13); i++) { const p = scatter(d, 1.4, 2.2); if (p) this.boxes.push({ ...p, d }); }
    for (let d = 0; d < 13; d++) for (let i = 0; i < (d === CENTER ? 2 : 4); i++) { const p = scatter(d, 2.2, 4); if (p) this.camps.push({ ...p, d, kind: i === 3 ? 2 : i % 2 }); }
    for (let d = 0; d < 13; d++) for (let i = 0; i < (d === 9 ? 10 : d === 3 ? 7 : 5); i++) { const p = scatter(d, 1.6, 2.6, 5.4); if (p) this.bushes.push({ ...p, r: r.range(1.9, 2.8), d }); }
  }
  idx(x: number, z: number) { const i = Math.floor((x + OFF) / CELL), j = Math.floor((z + OFF) / CELL); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; }
  private cx(i: number) { return (i % N + 0.5) * CELL - OFF; } private cz(i: number) { return (Math.floor(i / N) + 0.5) * CELL - OFF; }
  inBlock(b: Block, x: number, z: number, pad: number) { const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c - dz * s) < b.w / 2 + pad && Math.abs(dx * s + dz * c) < b.h / 2 + pad; }
  raster() {
    this.walk.fill(0); this.see.fill(0);
    for (let i = 0; i < N * N; i++) if (Math.hypot(this.cx(i), this.cz(i)) > R_MAP - 1) { this.walk[i] = 1; this.see[i] = 1; }
    for (const b of this.blocks) { if (this.glassGone.has(b.id)) continue;
      const rad = Math.hypot(b.w, b.h) / 2 + 2;
      for (let z = b.z - rad; z <= b.z + rad; z += CELL) for (let x = b.x - rad; x <= b.x + rad; x += CELL) { const i = this.idx(x, z); if (i < 0) continue; const px = this.cx(i), pz = this.cz(i);
        if (this.inBlock(b, px, pz, 0.55)) this.walk[i] = 1;
        if (this.inBlock(b, px, pz, 0.1)) this.see[i] = b.kind === 'glass' ? Math.max(this.see[i], 2) === 1 ? 1 : 2 : 1; } }
  }
  /** 막힌 주머니 공간을 이동 불가로 바꾸고, 그 안의 상자·야영지를 제거한다 */
  private fixReach() {
    const seen = new Uint8Array(N * N), q = [this.idx(0, 13)]; seen[q[0]] = 1;
    while (q.length) { const c = q.pop()!; for (const o of [1, -1, N, -N]) { const n = c + o; if (n >= 0 && n < N * N && !seen[n] && !this.walk[n]) { seen[n] = 1; q.push(n); } } }
    const ok = (p: Vec) => seen[this.idx(p.x, p.z)] === 1;
    this.boxes = this.boxes.filter(ok); this.camps = this.camps.filter(ok);
    this.reach = seen;
  }
  reach!: Uint8Array;
  blocked(x: number, z: number) { const i = this.idx(x, z); return i < 0 || this.walk[i] === 1; }
  nearestOpen(p: Vec): Vec { if (this.openAt(p.x, p.z)) return p; for (let r = 1; r < 24; r += 1) for (let a = 0; a < 16; a++) { const x = p.x + Math.cos(a * Math.PI / 8) * r, z = p.z + Math.sin(a * Math.PI / 8) * r; if (this.openAt(x, z)) return { x, z }; } return { x: 0, z: 13 }; }
  private openAt(x: number, z: number) { const i = this.idx(x, z); return i >= 0 && !this.walk[i] && this.reach[i] === 1; }
  /** 선분 검사. mode: walk=이동, see=시야, shot=투사체 */
  clear(ax: number, az: number, bx: number, bz: number, mode: 'walk' | 'see' | 'shot') {
    const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.6);
    for (let k = 1; k < n; k++) { const i = this.idx(ax + (bx - ax) * k / n, az + (bz - az) * k / n); if (i < 0) return false; if (mode === 'walk' ? this.walk[i] : mode === 'see' ? this.see[i] === 1 : this.see[i]) return false; }
    return true;
  }
  /** 시야 거리 (렌더러의 어둠 표시용) */
  ray(x: number, z: number, a: number, max: number) { const c = Math.cos(a), s = Math.sin(a); for (let r = 0.6; r < max; r += 0.6) { const i = this.idx(x + c * r, z + s * r); if (i < 0 || this.see[i] === 1) return r + 0.7; } return max; }
  move(p: Vec, dx: number, dz: number) {
    const nx = p.x + dx, nz = p.z + dz;
    if (!this.blocked(nx, nz)) { p.x = nx; p.z = nz; return true; }
    if (!this.blocked(nx, p.z)) { p.x = nx; return Math.abs(dx) > Math.abs(dz) * 0.3; }
    if (!this.blocked(p.x, nz)) { p.z = nz; return Math.abs(dz) > Math.abs(dx) * 0.3; }
    if (this.blocked(p.x, p.z)) { const o = this.nearestOpen(p); p.x = o.x; p.z = o.z; }
    return false;
  }
  path(a: Vec, b0: Vec, avoid?: (d: number) => boolean): Vec[] {
    const b = this.nearestOpen(b0); if (this.clear(a.x, a.z, b.x, b.z, 'walk') && !avoid) return [b];
    const S = this.idx(a.x, a.z), T = this.idx(b.x, b.z); if (S < 0 || T < 0) return [b]; if (S === T) return [b];
    const run = ++this.run, { g, from, stamp, closed, walk } = this, tx = T % N, tz = Math.floor(T / N);
    const heap: number[] = [], key: number[] = [];
    const push = (n: number, k: number) => { let i = heap.length; heap.push(n); key.push(k); while (i) { const p = (i - 1) >> 1; if (key[p] <= k) break; heap[i] = heap[p]; key[i] = key[p]; i = p; } heap[i] = n; key[i] = k; };
    const pop = () => { const top = heap[0], n = heap.pop()!, k = key.pop()!; if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && key[c + 1] < key[c]) c++; if (key[c] >= k) break; heap[i] = heap[c]; key[i] = key[c]; i = c; } heap[i] = n; key[i] = k; } return top; };
    const H = (n: number) => { const dx = Math.abs(n % N - tx), dz = Math.abs(Math.floor(n / N) - tz); return (dx > dz ? dx + 0.414 * dz : dz + 0.414 * dx) * 1.05; };
    g[S] = 0; from[S] = -1; stamp[S] = run; push(S, H(S)); let found = false, it = 0;
    while (heap.length && it++ < 30000) { const c = pop(); if (c === T) { found = true; break; } if (closed[c] === run) continue; closed[c] = run;
      for (let k = 0; k < 8; k++) { const ox = [1, -1, 0, 0, 1, 1, -1, -1][k], oz = [0, 0, 1, -1, 1, -1, 1, -1][k], n = c + ox + oz * N; if (n < 0 || n >= N * N || (walk[n] && c !== S) || walk[n]) continue;
        if (k > 3 && (walk[c + ox] || walk[c + oz * N])) continue;
        let w = k > 3 ? 1.414 : 1; if (avoid && avoid(districtAt(this.cx(n), this.cz(n)))) w *= 4;
        const v = g[c] + w; if (stamp[n] !== run || v < g[n]) { stamp[n] = run; g[n] = v; from[n] = c; push(n, v + H(n)); } } }
    if (!found) return [b];
    const pts: Vec[] = [b]; for (let c = from[T]; c >= 0 && c !== S; c = from[c]) pts.push({ x: this.cx(c), z: this.cz(c) }); pts.reverse();
    const out: Vec[] = []; let cur: Vec = a, i = 0;
    while (i < pts.length) { let j = i; for (let k = Math.min(pts.length - 1, i + 26); k > i; k--) if (this.wide(cur, pts[k])) { j = k; break; } out.push(pts[j]); cur = pts[j]; i = j + 1; }
    return out;
  }
  private wide(a: Vec, b: Vec) { const L = dist(a, b) || 1, ox = -(b.z - a.z) / L * 0.4, oz = (b.x - a.x) / L * 0.4; return this.clear(a.x, a.z, b.x, b.z, 'walk') && this.clear(a.x + ox, a.z + oz, b.x + ox, b.z + oz, 'walk') && this.clear(a.x - ox, a.z - oz, b.x - ox, b.z - oz, 'walk'); }
}
