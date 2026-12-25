import { CENTER, R_MAP, STALLS, TOWERS, TRAMS, POTS, WEIRS, HALLS, HALL_AT, STREET } from './data.ts'; import { landAt, offRoad, roads, SITES, zoneAt } from './layout.ts';

export class Rng { s: number; constructor(seed: number) { this.s = seed >>> 0 || 1; }
  next() { let t = (this.s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  range(a: number, b: number) { return a + this.next() * (b - a); }
  int(n: number) { return Math.floor(this.next() * n); }
  pick<T>(a: readonly T[]): T { return a[this.int(a.length)]; }
  shuffle<T>(a: T[]) { for (let i = a.length - 1; i > 0; i--) { const j = this.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; } }

export interface Vec { x: number; z: number }
export const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.z - b.z);
export interface Block { x: number; z: number; w: number; h: number; rot: number; tall: number; kind: 'house' | 'wall' | 'glass' | 'prop' | 'room' | 'furn'; d: number; id: number }
export interface Spot extends Vec { d: number }
/** 보관함. k 는 CHESTS 번호, face 는 앞면이 보는 쪽(0 남 1 동 2 북 3 서), hall 은 들어 있는 건물 */
export interface ChestSpot extends Spot { k: number; face: number; hall: number }
/** 들어갈 수 있는 건물. x0, z0 는 북서쪽 벽 칸의 중심. doors 는 문이 난 자리 */
export interface HallAt extends Spot { id: number; type: number; w: number; h: number; x0: number; z0: number; doors: { x: number; z: number; side: number }[]; furn: { x: number; z: number; w: number; h: number }[]; wall: number }
export interface Bush extends Vec { r: number; d: number }
export interface Station extends Vec { d: number; kind: 'tower' | 'tram' | 'bell' | 'scope' | 'decoy' | 'stall' | 'watch' | 'pot' | 'weir' }

/** 각도 0 = 12시 방향(화면 위쪽, -z), 시계 방향 */
export const polar = (deg: number, r: number): Vec => ({ x: Math.sin(deg * Math.PI / 180) * r, z: -Math.cos(deg * Math.PI / 180) * r });
export const districtAt = zoneAt, districtCenter = (d: number): Vec => ({ ...SITES[d] }); export { landAt, offRoad };

const CELL = 1.5, N = Math.ceil(R_MAP * 2 / CELL) + 4, OFF = N * CELL / 2;
export class World {
  blocks: Block[] = []; bushes: Bush[] = []; boxes: ChestSpot[] = []; halls: HallAt[] = []; camps: (Spot & { kind: number })[] = []; stations: Station[] = []; objectives: Spot[] = [];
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
    // 시설은 구역 한복판의 광장 둘레, 도로에서 비켜난 곳에 둔다
    const st = (d: number, kind: Station['kind'], deg: number) => { for (const rad of [13, 15.5, 18, 21]) for (let i = 0; i < 24; i++) { const o = polar(deg + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 15, rad), p = { x: SITES[d].x + o.x, z: SITES[d].z + o.z }; if (offRoad(p.x, p.z) > 6.6 && landAt(p.x, p.z) > 5 && districtAt(p.x, p.z) === d && free(p.x, p.z, 4.2)) { this.stations.push({ ...p, d, kind }); reserve.push({ ...p, r: 4.2 }); return; } } };
    // 대시계: 중앙의 큰 구조물
    add({ x: 0, z: -4, w: 9, h: 9, rot: Math.PI / 4, tall: 11, kind: 'house', d: CENTER });
    for (const d of TOWERS) st(d, 'tower', d === CENTER ? 100 : 0); for (const d of TRAMS) st(d, 'tram', 150); st(0, 'bell', 270); st(10, 'scope', 270); st(11, 'decoy', 90); for (const d of STALLS) st(d, 'stall', 30); for (let d = 0; d < 13; d++) st(d, 'watch', 210); for (const d of POTS) st(d, 'pot', 330);
    // 통발은 물가에 가장 가까운 빈 자리에 놓는다
    for (const d of WEIRS) { let b: Vec | null = null, bv = 1e9; for (let rad = 8; rad < 46; rad += 1.5) for (let i = 0; i < 36; i++) { const o = polar(i * 10, rad), p = { x: SITES[d].x + o.x, z: SITES[d].z + o.z }, l = landAt(p.x, p.z); if (l < 3.2 || l > bv || districtAt(p.x, p.z) !== d || offRoad(p.x, p.z) < 5.5 || !free(p.x, p.z, 2.6)) continue; bv = l; b = p; } if (b) { this.stations.push({ ...b, d, kind: 'weir' }); reserve.push({ ...b, r: 2.6 }); } }
    for (let i = 0; i < 12; i++) { const p = polar(i * 30 + 15, 25.5); if (offRoad(p.x, p.z) > 5.6) add({ ...p, w: 3, h: 3, rot: -(i * 30 + 15) * Math.PI / 180, tall: 4, kind: 'prop', d: CENTER }); }
    // 광장을 두르는 낮은 울타리
    for (let i = 0; i < 36; i++) { const deg = i * 10 + 5, p = polar(deg, 34.5); if (offRoad(p.x, p.z) > 7.5 && landAt(p.x, p.z) > 3 && i % 3) add({ ...p, w: 5.4, h: 1.2, rot: -deg * Math.PI / 180, tall: 2.8, kind: 'wall', d: CENTER }); }
    for (let d = 0; d < 12; d++) for (const type of HALL_AT[d]) this.hall(r, d, type, free, reserve);
    // 구역마다 다른 건물 크기와 밀도 [거리 쪽 확률, 안쪽 채수]
    const FEEL: [number, number][] = [[0.6, 7], [0.3, 11], [0.5, 8], [0.88, 19], [0.6, 8], [0.62, 9], [0.55, 8], [0.7, 11], [0.55, 9], [0.32, 6], [0.4, 6], [0.66, 9], [0, 0]];
    const okHouse = (x: number, z: number, w: number, h: number, rot: number, pad: number) => { const c = Math.cos(rot), s = Math.sin(rot); for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const u = a * (w / 2), v = b * (h / 2), px = x + u * c + v * s, pz = z - u * s + v * c; if (landAt(px, pz) < 3.4 || offRoad(px, pz) < 5.5) return false; } return free(x, z, Math.hypot(w, h) / 2 * 0.86 + pad); };
    // 길을 따라 늘어선 건물: 도로를 바라보게 세워 거리를 만든다
    for (const rd of roads) for (const side of [-1, 1]) { let acc = r.range(0, 5); for (let i = 0; i < rd.pts.length - 1; i++) { const a = rd.pts[i], b = rd.pts[i + 1], L = dist(a, b), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L; for (; acc < L; acc += 1.6) { const cx = a.x + ux * acc, cz = a.z + uz * acc, d = districtAt(cx, cz); if (d === CENTER) continue; if (r.next() > FEEL[d][0]) { acc += 3.4; continue; } const w = r.range(5, 7.4), h = r.range(4.6, 6.4), off = 5.8 + h / 2, x = cx - uz * off * side, z = cz + ux * off * side, rot = -Math.atan2(uz, ux) + (side > 0 ? Math.PI : 0); if (okHouse(x, z, w, h, rot, 0.5)) { add({ x, z, w, h, rot, tall: r.range(3.2, 5.4), kind: d === 1 && r.next() < 0.3 ? 'prop' : 'house', d }); acc += w * 0.8; } } acc -= L; } }
    // 구역 안쪽 건물과 큰 소품
    for (let d = 0; d < 12; d++) for (let n = 0, tries = 0; n < FEEL[d][1] && tries < 1500; tries++) {
      const o = polar(r.range(0, 360), r.range(12, 52)), x = SITES[d].x + o.x, z = SITES[d].z + o.z; if (districtAt(x, z) !== d) continue;
      const alley = d === 3, glass = d === 1 && n % 2 === 0, prop = !glass && r.next() < 0.34, w = glass ? 7 : alley ? r.range(3, 4.4) : r.range(3.4, 6), h = glass ? 0.9 : alley ? r.range(5, 8.5) : r.range(3.4, 6), rot = Math.round(r.next() * 4) * Math.PI / 2 + SITES[d].x * 0.01;
      if (!okHouse(x, z, w, h, rot, alley ? 1.5 : 2.1)) continue; add({ x, z, w, h, rot, tall: glass ? 2.6 : r.range(2.8, 4.8), kind: glass ? 'glass' : prop ? 'prop' : 'house', d }); n++;
    }
    const scatter = (d: number, rad: number, pad: number, road = 0): Vec | null => { for (let t = 0; t < 500; t++) {
      const o = d === CENTER ? polar(r.range(0, 360), r.range(11, 32)) : polar(r.range(0, 360), Math.sqrt(r.next()) * 52), p = { x: SITES[d].x + o.x, z: SITES[d].z + o.z };
      if (districtAt(p.x, p.z) === d && landAt(p.x, p.z) > rad + 1.6 && offRoad(p.x, p.z) > Math.max(road, 0) && free(p.x, p.z, rad)) { reserve.push({ ...p, r: pad }); return p; } } return null; };
    for (let d = 0; d < 13; d++) for (let i = 0; i < (d === CENTER ? 8 : 9); i++) { const p = scatter(d, 1.4, 2.2); if (p) this.boxes.push({ ...p, d, k: STREET[d][i % STREET[d].length], face: r.int(4), hall: -1 }); }
    for (let d = 0; d < 13; d++) for (let i = 0; i < (d === CENTER ? 2 : 4); i++) { const p = scatter(d, 2.2, 4); if (p) this.camps.push({ ...p, d, kind: i === 3 ? 2 : i % 2 }); }
    for (let d = 0; d < 13; d++) for (let i = 0; i < (d === 9 ? 10 : d === 3 ? 7 : 5); i++) { const p = scatter(d, 1.6, 2.6, 5.4); if (p) this.bushes.push({ ...p, r: r.range(1.9, 2.8), d }); }
  }
  /** 들어갈 수 있는 건물 하나. 벽을 격자에 딱 맞춰 세워 시야와 길이 새지 않는다 */
  private hall(r: Rng, d: number, type: number, free: (x: number, z: number, rad: number) => boolean, reserve: { x: number; z: number; r: number }[]) {
    const H0 = HALLS[type], S = CELL;
    for (let t = 0; t < 7200; t++) {
      const sm = Math.floor(t / 2400), H = sm ? { ...H0, w: H0.w - sm, h: H0.h - sm + (H0.h < 10 && sm > 1 ? 1 : 0), room: H0.w - sm < 11 ? 0 : H0.room } : H0, W = H.w, D = H.h;
      const o = polar(r.range(0, 360), r.range(13, 56)), i0 = Math.floor((SITES[d].x + o.x + OFF) / S), j0 = Math.floor((SITES[d].z + o.z + OFF) / S), x0 = (i0 + 0.5) * S - OFF, z0 = (j0 + 0.5) * S - OFF, w = (W - 1) * S, h = (D - 1) * S, x = x0 + w / 2, z = z0 + h / 2;
      let ok = districtAt(x, z) === d && free(x, z, Math.hypot(w, h) / 2 - 1.2); for (let a = 0; a <= 4 && ok; a++) for (let b = 0; b <= 4 && ok; b++) { const px = x0 - 1.6 + (w + 3.2) * a / 4, pz = z0 - 1.6 + (h + 3.2) * b / 4; if (landAt(px, pz) < 2.6 || offRoad(px, pz) < (sm ? 4.7 : 5.2) || districtAt(px, pz) !== d) ok = false; } if (!ok) continue;
      const id = this.halls.length, hall: HallAt = { id, type, d, x, z, w, h, x0, z0, doors: [], furn: [], wall: H.room }, put = (cx: number, cz: number, bw: number, bh: number, kind: Block['kind'], tall: number) => this.blocks.push({ x: cx, z: cz, w: bw, h: bh, rot: 0, tall, kind, d, id: this.blocks.length });
      // 앞문은 남쪽(화면 앞), 뒷문은 북쪽이나 옆. 두 칸짜리 문이라 여럿이 드나든다
      const front = 2 + r.int(W - 5), side = r.int(3), back = side === 0 ? 2 + r.int(W - 5) : 2 + r.int(D - 5), gaps: [number, number][] = [[0, front], [side === 0 ? 2 : side === 1 ? 1 : 3, back]];
      if (H.room && gaps[0][1] <= H.room && gaps[0][1] + 1 >= H.room) gaps[0][1] = H.room - 3; if (H.room && side === 0 && gaps[1][1] <= H.room && gaps[1][1] + 1 >= H.room) gaps[1][1] = H.room + 1 < W - 2 ? H.room + 1 : H.room - 3;
      const wall = (s: number) => { const n = s % 2 ? D : W, g = gaps.find(q => q[0] === s)?.[1] ?? -9, run = (a: number, b: number) => { if (b < a) return; const m = (a + b) / 2 * S, l = (b - a + 1) * S; if (s % 2) put(s === 1 ? x0 + w : x0, z0 + m, 0.5, l, 'room', 3.2); else put(x0 + m, s === 0 ? z0 + h : z0, l, 0.5, 'room', 3.2); }; if (g < 0) return run(0, n - 1); run(0, g - 1); run(g + 2, n - 1); const m = (g + 0.5) * S; hall.doors.push(s % 2 ? { x: s === 1 ? x0 + w : x0, z: z0 + m, side: s } : { x: x0 + m, z: s === 0 ? z0 + h : z0, side: s }); };
      for (let s = 0; s < 4; s++) wall(s);
      // 가운데 벽: 가운데에 두 칸을 비워 방 둘을 잇는다
      if (H.room) { const g = 3 + r.int(D - 6); for (const [a, b] of [[1, g - 1], [g + 2, D - 2]]) if (b >= a) put(x0 + H.room * S, z0 + (a + b) / 2 * S, 0.5, (b - a + 1) * S, 'room', 3.2); }
      // 보관함은 벽에 붙인다. 문 앞과 모서리는 비운다
      const slots: { x: number; z: number; f: number }[] = [], door = (px: number, pz: number) => hall.doors.some(q => Math.hypot(q.x - px, q.z - pz) < 2.9);
      for (let i = 1; i < W - 1; i++) if (!H.room || Math.abs(i - H.room) > 0) for (const [j, f, oz] of [[1, 0, -0.42], [1, 0, -0.42], [D - 2, 2, 0.42]] as const) slots.push({ x: x0 + i * S, z: z0 + j * S + oz, f }); for (let j = 2; j < D - 2; j++) for (const [i, f, ox] of [[1, 1, -0.42], [W - 2, 3, 0.42]] as const) slots.push({ x: x0 + i * S + ox, z: z0 + j * S, f });
      const used: Vec[] = []; r.shuffle(slots); for (const k of H.box) { const q = slots.find(q => !door(q.x, q.z) && used.every(u => dist(u, q) > 2.6)); if (!q) continue; used.push(q); this.boxes.push({ x: q.x, z: q.z, d, k, face: q.f, hall: id }); }
      // 가구는 방 한가운데에 놓아 엄폐물이 된다
      for (const [a, b] of H.room ? [[1, H.room - 1], [H.room + 1, W - 2]] : [[1, W - 2]]) { const n = b - a + 1; if (n < 4) continue; const fw = Math.min(n - 3, n > 7 ? 2 : 2), fh = D > 9 ? 2 : 1, list = n > 7 ? [a + 2, b - 1 - fw] : [Math.floor((a + b - fw + 1) / 2)]; for (const c of list) { const fx = x0 + (c + (fw - 1) / 2) * S, fz = z0 + (D - 1) / 2 * S; hall.furn.push({ x: fx, z: fz, w: fw * S - 0.5, h: fh * S - 0.4 }); put(fx, fz, fw * S - 0.5, fh * S - 0.4, 'furn', 1.1); } }
      this.halls.push(hall); reserve.push({ x, z, r: Math.hypot(w, h) / 2 + 0.6 }); return;
    }
  }
  /** 지금 서 있는 건물. 없으면 -1 */
  hallAt(x: number, z: number, pad = 0) { for (const q of this.halls) if (Math.abs(x - q.x) < q.w / 2 + pad && Math.abs(z - q.z) < q.h / 2 + pad) return q.id; return -1; }
  idx(x: number, z: number) { const i = Math.floor((x + OFF) / CELL), j = Math.floor((z + OFF) / CELL); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; }
  private cx(i: number) { return (i % N + 0.5) * CELL - OFF; } private cz(i: number) { return (Math.floor(i / N) + 0.5) * CELL - OFF; }
  inBlock(b: Block, x: number, z: number, pad: number) { const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c - dz * s) < b.w / 2 + pad && Math.abs(dx * s + dz * c) < b.h / 2 + pad; }
  raster() {
    this.walk.fill(0); this.see.fill(0);
    for (let i = 0; i < N * N; i++) if (landAt(this.cx(i), this.cz(i)) < 0.9) this.walk[i] = 1;
    for (const b of this.blocks) { if (this.glassGone.has(b.id)) continue;
      const rad = Math.hypot(b.w, b.h) / 2 + 2;
      for (let z = b.z - rad; z <= b.z + rad; z += CELL) for (let x = b.x - rad; x <= b.x + rad; x += CELL) { const i = this.idx(x, z); if (i < 0) continue; const px = this.cx(i), pz = this.cz(i);
        if (this.inBlock(b, px, pz, 0.55)) this.walk[i] = 1;
        if (b.kind !== 'furn' && this.inBlock(b, px, pz, 0.1)) this.see[i] = b.kind === 'glass' ? Math.max(this.see[i], 2) === 1 ? 1 : 2 : 1; } }
  }
  /** 막힌 주머니 공간을 이동 불가로 바꾸고, 그 안의 상자·야영지를 제거한다 */
  private fixReach() {
    const seen = new Uint8Array(N * N), q = [this.idx(0, 13)]; seen[q[0]] = 1;
    while (q.length) { const c = q.pop()!; for (const o of [1, -1, N, -N]) { const n = c + o; if (n >= 0 && n < N * N && !seen[n] && !this.walk[n]) { seen[n] = 1; q.push(n); } } }
    const ok = (p: Vec) => seen[this.idx(p.x, p.z)] === 1 && !this.walk[this.idx(p.x, p.z)];
    this.boxes = this.boxes.filter(b => ok(b)); this.camps = this.camps.filter(ok);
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
