import { CENTER, R_MAP, STALLS, TOWERS, TRAMS, POTS, WEIRS, HALLS, HALL_AT, STREET, FLOORS, FLOOR_AT } from './data.ts'; import { annex, FLOOR_Z, surfOf, landAt, lanes, LANE_W, nodes, offLane, offRoad, onWay, HALL_SPOT, roads, SITES, zoneAt } from './layout.ts';

export class Rng { s: number; constructor(seed: number) { this.s = seed >>> 0 || 1; }
  next() { let t = (this.s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  range(a: number, b: number) { return a + this.next() * (b - a); }
  int(n: number) { return Math.floor(this.next() * n); }
  pick<T>(a: readonly T[]): T { return a[this.int(a.length)]; }
  shuffle<T>(a: T[]) { for (let i = a.length - 1; i > 0; i--) { const j = this.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; } }

/** hop 은 계단이나 창문을 지나 닿는 자리(links 번호) */
export interface Vec { x: number; z: number; hop?: number }
export const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.z - b.z);
export interface Block { x: number; z: number; w: number; h: number; rot: number; tall: number; kind: 'house' | 'wall' | 'glass' | 'prop' | 'room' | 'furn' | 'mark'; d: number; id: number }
export interface Spot extends Vec { d: number }
/** 보관함. k 는 CHESTS 번호, face 는 앞면이 보는 쪽(0 남 1 동 2 북 3 서), hall 은 들어 있는 건물 */
export interface ChestSpot extends Spot { k: number; face: number; hall: number; fl: number }
/** 들어갈 수 있는 건물. x0, z0 는 북서쪽 벽 칸의 중심. doors 는 문이 난 자리 */
export interface HallAt extends Spot { id: number; type: number; w: number; h: number; x0: number; z0: number; doors: { x: number; z: number; side: number }[]; furn: { x: number; z: number; w: number; h: number }[]; wall: number; stairs: { x: number; z: number; face: number }[] }
export interface FloorAt extends Spot { id: number; def: number; hall: number; lv: number; w: number; h: number; x0: number; z0: number; furn: { x: number; z: number; w: number; h: number }[] }
/** 층을 잇는 곳. up/down 은 1층에서 오르내리는 계단, back 은 돌아가는 계단, jump 는 2층 창문, hatch 는 지하 뚜껑문(둘은 나가기만 한다) */
export interface Link extends Vec { id: number; kind: 'up' | 'down' | 'back' | 'jump' | 'hatch'; tx: number; tz: number; from: number; to: number; hall: number; face: number }
export interface Bush extends Vec { r: number; d: number }
export interface Station extends Vec { d: number; kind: 'tower' | 'tram' | 'bell' | 'scope' | 'decoy' | 'stall' | 'watch' | 'pot' | 'weir' }

/** 각도 0 = 12시 방향(화면 위쪽, -z), 시계 방향 */
export const polar = (deg: number, r: number): Vec => ({ x: Math.sin(deg * Math.PI / 180) * r, z: -Math.cos(deg * Math.PI / 180) * r });
export const districtAt = zoneAt, districtCenter = (d: number): Vec => ({ ...SITES[d] }); export { landAt, offRoad, surfOf };
/** 갈림길 장치: 0 방울줄, 1 새 떼, 2 바람구멍, 3 화로, 4 용수철 발판, 5 비춤 거울, 6 안개 향로, 7 태엽 저금통 */
export interface Quirk { x: number; z: number; d: number; k: number } const QUIRK_OF = [[0, 7, 2], [1, 6, 3, 4], [2, 4, 0, 7], [3, 0, 7, 5], [3, 5, 2, 6], [7, 0, 3, 6], [6, 2, 3, 4], [4, 0, 6, 1], [2, 5, 0, 4], [1, 4, 3, 6], [5, 1, 2, 7], [5, 0, 4, 3]];

const CELL = 1.5, N = Math.ceil(R_MAP * 2 / CELL) + 4, OFF = N * CELL / 2, ROWS = 5, SX = 51, SZ = 42, NZ = Math.ceil((FLOOR_Z + ROWS * SZ + OFF) / CELL) + 3, NN = N * NZ;
export class World {
  blocks: Block[] = []; bushes: Bush[] = []; boxes: ChestSpot[] = []; halls: HallAt[] = []; floors: FloorAt[] = []; links: Link[] = []; camps: (Spot & { kind: number })[] = []; stations: Station[] = []; quirks: Quirk[] = []; objectives: Spot[] = [];
  walk = new Uint8Array(NN); // 1 = 이동 불가
  see = new Uint8Array(NN);  // 1 = 시야와 투사체를 막음, 2 = 유리(투사체만)
  glassGone = new Set<number>();
  private g = new Float32Array(NN); private from = new Int32Array(NN); private stamp = new Uint32Array(NN); private closed = new Uint32Array(NN); private run = 0;
  constructor() { annex.length = 0; this.generate(); this.raster(); this.fixReach(); this.exits(); this.setQuirks(); }

  private generate() {
    const r = new Rng(20260401);
    const reserve: { x: number; z: number; r: number }[] = [];
    const free = (x: number, z: number, rad: number) => reserve.every(o => Math.hypot(o.x - x, o.z - z) > o.r + rad);
    const add = (b: Omit<Block, 'id'>) => { this.blocks.push({ ...b, id: this.blocks.length }); reserve.push({ x: b.x, z: b.z, r: Math.hypot(b.w, b.h) / 2 }); };
    for (const q of HALL_SPOT) if (q) { const w = (q[2] - 1) * CELL, h = (q[3] - 1) * CELL; reserve.push({ x: q[0] + w / 2, z: q[1] + h / 2, r: Math.hypot(w, h) / 2 + 0.6 }); }
    // 중요 시설 자리 먼저 확보
    for (let d = 0; d < 13; d++) { const c = districtCenter(d); const o = d === CENTER ? { x: 0, z: 13 } : c; this.objectives.push({ ...o, d }); reserve.push({ ...o, r: 8 }); }
    // 시설은 구역 한복판의 광장 둘레, 도로에서 비켜난 곳에 둔다
    const st = (d: number, kind: Station['kind'], deg: number) => { for (const rad of [13, 15.5, 18, 21, 24, 27, 31, 35]) for (let i = 0; i < 24; i++) { const o = polar(deg + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 15, rad), p = { x: SITES[d].x + o.x, z: SITES[d].z + o.z }; if (offRoad(p.x, p.z) > 6.6 && offLane(p.x, p.z) > (rad > 21 ? 2.8 : 3.4) && landAt(p.x, p.z) > (rad > 21 ? 3.6 : 5) && districtAt(p.x, p.z) === d && free(p.x, p.z, rad > 21 ? 2.6 : 4.2)) { this.stations.push({ ...p, d, kind }); reserve.push({ ...p, r: 4.2 }); return; } } };
    // 대시계: 중앙의 큰 구조물
    add({ x: 0, z: -4, w: 9, h: 9, rot: Math.PI / 4, tall: 11, kind: 'house', d: CENTER });
    for (const d of TOWERS) st(d, 'tower', d === CENTER ? 100 : 0); for (const d of TRAMS) st(d, 'tram', 150); st(0, 'bell', 270); st(10, 'scope', 270); st(11, 'decoy', 90); for (const d of STALLS) st(d, 'stall', 30); for (let d = 0; d < 13; d++) st(d, 'watch', 210); for (const d of POTS) st(d, 'pot', 330);
    // 통발은 물가에 가장 가까운 빈 자리에 놓는다
    for (const d of WEIRS) { let b: Vec | null = null, bv = 1e9; for (let rad = 8; rad < 46; rad += 1.5) for (let i = 0; i < 36; i++) { const o = polar(i * 10, rad), p = { x: SITES[d].x + o.x, z: SITES[d].z + o.z }, l = landAt(p.x, p.z); if (l < 3.2 || l > bv || districtAt(p.x, p.z) !== d || offRoad(p.x, p.z) < 5.5 || offLane(p.x, p.z) < 2.8 || !free(p.x, p.z, 2.6)) continue; bv = l; b = p; } if (b) { this.stations.push({ ...b, d, kind: 'weir' }); reserve.push({ ...b, r: 2.6 }); } }
    // 대표 건물: 광장에서 멀지 않은 너른 자리에 세운다
    for (let d = 0; d < 12; d++) { let done = false; for (const pad of [1, 0.2]) for (let rad = 13; rad < 46 && !done; rad += 1.5) for (let i = 0; i < 36 && !done; i++) { const o = polar(i * 10 + d * 50, rad), p = { x: SITES[d].x + o.x, z: SITES[d].z + o.z }; if (districtAt(p.x, p.z) !== d || landAt(p.x, p.z) < 6 || offRoad(p.x, p.z) < 8.2 || offLane(p.x, p.z) < 6 || !free(p.x, p.z, 4 + pad)) continue; add({ ...p, w: 6, h: 6, rot: 0, tall: 7, kind: 'mark', d }); done = true; } }
    for (let i = 0; i < 12; i++) { const p = polar(i * 30 + 15, 25.5); if (offRoad(p.x, p.z) > 5.6) add({ ...p, w: 3, h: 3, rot: -(i * 30 + 15) * Math.PI / 180, tall: 4, kind: 'prop', d: CENTER }); }
    // 광장을 두르는 낮은 울타리
    for (let i = 0; i < 36; i++) { const deg = i * 10 + 5, p = polar(deg, 34.5); if (offRoad(p.x, p.z) > 7.5 && landAt(p.x, p.z) > 3 && i % 3) add({ ...p, w: 5.4, h: 1.2, rot: -deg * Math.PI / 180, tall: 2.8, kind: 'wall', d: CENTER }); }
    let n0 = 0; for (let d = 0; d < 12; d++) for (const type of HALL_AT[d]) this.hall(new Rng(6100 + n0 * 71), d, type, free, reserve, HALL_SPOT[n0++]);
    for (const q of this.halls) for (const def of FLOOR_AT[q.type]) this.floor(q, def);
    // 구역마다 다른 건물 크기와 밀도 [거리 쪽 확률, 안쪽 채수]
    /** 골목마다 집이 들어설 확률과 담장을 세울 확률 */
    const LANE_FEEL: [number, number][] = [[0.5, 0.4], [0.25, 0.75], [0.5, 0.45], [0.9, 0.6], [0.45, 0.5], [0.75, 0.35], [0.45, 0.55], [0.7, 0.5], [0.4, 0.5], [0.25, 0.75], [0.35, 0.45], [0.55, 0.5], [0, 0]];
    const FEEL: [number, number][] = [[0.6, 7], [0.3, 11], [0.5, 8], [0.88, 19], [0.6, 8], [0.62, 9], [0.55, 8], [0.7, 11], [0.55, 9], [0.32, 6], [0.4, 6], [0.66, 9], [0, 0]];
    const okHouse = (x: number, z: number, w: number, h: number, rot: number, pad: number) => { const c = Math.cos(rot), s = Math.sin(rot); for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const u = a * (w / 2), v = b * (h / 2), px = x + u * c + v * s, pz = z - u * s + v * c; if (landAt(px, pz) < 3.4 || offRoad(px, pz) < 5.5 || offLane(px, pz) < 2.3) return false; } return free(x, z, Math.hypot(w, h) / 2 * 0.86 + pad); };
    // 길을 따라 늘어선 건물: 도로를 바라보게 세워 거리를 만든다
    for (const rd of roads) for (const side of [-1, 1]) { let acc = r.range(0, 5); for (let i = 0; i < rd.pts.length - 1; i++) { const a = rd.pts[i], b = rd.pts[i + 1], L = dist(a, b), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L; for (; acc < L; acc += 1.6) { const cx = a.x + ux * acc, cz = a.z + uz * acc, d = districtAt(cx, cz); if (d === CENTER) continue; if (r.next() > FEEL[d][0]) { acc += 3.4; continue; } const w = r.range(5, 7.4), h = r.range(4.6, 6.4), off = 5.8 + h / 2, x = cx - uz * off * side, z = cz + ux * off * side, rot = -Math.atan2(uz, ux) + (side > 0 ? Math.PI : 0); if (okHouse(x, z, w, h, rot, 0.5)) { add({ x, z, w, h, rot, tall: r.range(3.2, 5.4), kind: d === 1 && r.next() < 0.3 ? 'prop' : 'house', d }); acc += w * 0.8; } } acc -= L; } }
    // 골목을 따라 늘어선 작은 집: 길 쪽으로 나란히 세운다
    for (const q of lanes) if (!q.foot) for (const side of [-1, 1]) { let acc = r.range(1, 4); for (let i = 0; i < q.pts.length - 1; i++) { const a = q.pts[i], b = q.pts[i + 1], L = dist(a, b), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L; for (; acc < L; acc += 1.2) { const cx = a.x + ux * acc, cz = a.z + uz * acc, d = districtAt(cx, cz); if (d === CENTER || r.next() > LANE_FEEL[d][0]) { acc += 2.4; continue; } const w = r.range(3.8, 6), h = r.range(3.4, 4.8), off = LANE_W + 0.9 + h / 2, x = cx - uz * off * side, z = cz + ux * off * side, rot = -Math.atan2(uz, ux) + (side > 0 ? Math.PI : 0); if (okHouse(x, z, w, h, rot, 0.1)) { add({ x, z, w, h, rot, tall: r.range(2.6, 4.6), kind: r.next() < 0.12 ? 'prop' : 'house', d }); acc += w * 0.95; } } acc -= L; } }
    // 집이 없는 자리는 담장으로 이어 골목의 모양을 만든다. 갈림길 가까이는 틔워 둔다
    for (const q of lanes) if (!q.foot) for (const side of [-1, 1]) { const on = r.next() < LANE_FEEL[Math.max(0, q.d)][1] + 0.12, s0 = 1 + r.int(3), s1 = s0 + 3 + r.int(4); for (let i = Math.max(1, s0); on && i < Math.min(q.pts.length - 2, s1); i++) { const a = q.pts[i], b = q.pts[i + 1], L = dist(a, b), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L, off = LANE_W + 0.85, x = (a.x + b.x) / 2 - uz * off * side, z = (a.z + b.z) / 2 + ux * off * side, d = districtAt(x, z); if (d === CENTER) continue; const w = Math.min(4.8, L + 0.45), c = ux, s = uz; let ok = true; for (const k of [-0.5, 0, 0.5]) { const px = x + c * w * k, pz = z + s * w * k; if (landAt(px, pz) < 2.6 || offRoad(px, pz) < 6 || offLane(px, pz) < 2 || !reserve.every(o => Math.hypot(o.x - px, o.z - pz) > o.r * 0.8 + 0.5)) ok = false; } if (ok) add({ x, z, w, h: 0.7, rot: -Math.atan2(uz, ux), tall: 1.9, kind: 'wall', d }); } }
    // 구역 안쪽 건물과 큰 소품
    for (let d = 0; d < 12; d++) for (let n = 0, tries = 0; n < FEEL[d][1] + 3 && tries < 5000; tries++) {
      const o = polar(r.range(0, 360), r.range(12, 52)), x = SITES[d].x + o.x, z = SITES[d].z + o.z; if (districtAt(x, z) !== d) continue;
      const alley = d === 3, glass = d === 1 && n % 2 === 0, prop = !glass && r.next() < 0.34, w = glass ? 7 : alley ? r.range(3, 4.4) : r.range(3.4, 6), h = glass ? 0.9 : alley ? r.range(5, 8.5) : r.range(3.4, 6), rot = Math.round(r.next() * 4) * Math.PI / 2 + SITES[d].x * 0.01;
      if (!okHouse(x, z, w, h, rot, alley ? 1.5 : 2.1)) continue; add({ x, z, w, h, rot, tall: glass ? 2.6 : r.range(2.8, 4.8), kind: glass ? 'glass' : prop ? 'prop' : 'house', d }); n++;
    }
    const scatter = (d: number, rad: number, pad: number, road = 0): Vec | null => { for (let t = 0; t < 500; t++) {
      const o = d === CENTER ? polar(r.range(0, 360), r.range(11, 32)) : polar(r.range(0, 360), Math.sqrt(r.next()) * 52), p = { x: SITES[d].x + o.x, z: SITES[d].z + o.z };
      if (districtAt(p.x, p.z) === d && landAt(p.x, p.z) > rad + 1.6 && offRoad(p.x, p.z) > Math.max(road, 0) && offLane(p.x, p.z) > (road ? 2.6 : 1.5) && free(p.x, p.z, rad)) { reserve.push({ ...p, r: pad }); return p; } } return null; };
    for (let d = 0; d < 13; d++) for (let i = 0; i < (d === CENTER ? 8 : 9); i++) { const p = scatter(d, 1.4, 2.2); if (p) this.boxes.push({ ...p, d, k: STREET[d][i % STREET[d].length], face: r.int(4), hall: -1, fl: -1 }); }
    for (let d = 0; d < 13; d++) for (let i = 0; i < (d === CENTER ? 2 : 4); i++) { const p = scatter(d, 2.2, 4); if (p) this.camps.push({ ...p, d, kind: i === 3 ? 2 : i % 2 }); }
    for (let d = 0; d < 13; d++) for (let i = 0; i < (d === 9 ? 10 : d === 3 ? 7 : 5); i++) { const p = scatter(d, 1.6, 2.6, 5.4); if (p) this.bushes.push({ ...p, r: r.range(1.9, 2.8), d }); }
  }
  /** 골목 갈림길마다 구역에 어울리는 장치를 하나씩 둔다 */
  private setQuirks() { const c = new Array(13).fill(0) as number[]; for (const n of nodes) if (n.d < 12 && this.openAt(n.x, n.z) && this.stations.every(s => dist(s, n) > 3)) this.quirks.push({ x: n.x, z: n.z, d: n.d, k: QUIRK_OF[n.d][c[n.d]++ % QUIRK_OF[n.d].length] });
    for (const l of lanes) if (!l.foot && l.d < 12) for (const i of [5, 3, 7]) { const p = l.pts[i], d = districtAt(p.x, p.z); if (d < 0 || d === CENTER || offRoad(p.x, p.z) < 6 || !this.openAt(p.x, p.z) || this.quirks.some(q => dist(q, p) < 13) || this.stations.some(s => dist(s, p) < 3.5)) continue; this.quirks.push({ x: p.x, z: p.z, d, k: QUIRK_OF[d][c[d]++ % QUIRK_OF[d].length] }); break; } }
  /** 들어갈 수 있는 건물 하나. 벽을 격자에 딱 맞춰 세워 시야와 길이 새지 않는다 */
  private hall(r: Rng, d: number, type: number, free: (x: number, z: number, rad: number) => boolean, reserve: { x: number; z: number; r: number }[], spot: number[] | null) {
    const H0 = HALLS[type], S = CELL;
    for (let t = 0; t < 7200; t++) {
      const sm = spot ? H0.w - spot[2] : Math.floor(t / 2400), H = sm ? { ...H0, w: H0.w - sm, h: H0.h - sm + (H0.h < 10 && sm > 1 ? 1 : 0), room: H0.w - sm < 11 ? 0 : H0.room } : H0, W = H.w, D = H.h;
      const o = polar(r.range(0, 360), r.range(13, 56)), i0 = Math.floor((SITES[d].x + o.x + OFF) / S), j0 = Math.floor((SITES[d].z + o.z + OFF) / S), x0 = spot ? spot[0] : (i0 + 0.5) * S - OFF, z0 = spot ? spot[1] : (j0 + 0.5) * S - OFF, w = (W - 1) * S, h = (D - 1) * S, x = x0 + w / 2, z = z0 + h / 2;
      let ok = !!spot || districtAt(x, z) === d && free(x, z, Math.hypot(w, h) / 2 - 1.2); if (!spot) for (let a = 0; a <= 4 && ok; a++) for (let b = 0; b <= 4 && ok; b++) { const px = x0 - 1.6 + (w + 3.2) * a / 4, pz = z0 - 1.6 + (h + 3.2) * b / 4; if (landAt(px, pz) < 2.6 || offRoad(px, pz) < (sm ? 4.7 : 5.2) || offLane(px, pz) < 2.5 || districtAt(px, pz) !== d) ok = false; } if (!ok) continue;
      const id = this.halls.length, hall: HallAt = { id, type, d, x, z, w, h, x0, z0, doors: [], furn: [], wall: H.room, stairs: [] }, put = (cx: number, cz: number, bw: number, bh: number, kind: Block['kind'], tall: number) => this.blocks.push({ x: cx, z: cz, w: bw, h: bh, rot: 0, tall, kind, d, id: this.blocks.length });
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
      const used: Vec[] = []; r.shuffle(slots); for (const _ of FLOOR_AT[type]) { void _; const q = slots.find(q => !door(q.x, q.z) && hall.stairs.every(u => dist(u, q) > 4.5) && Math.abs(q.x - x0) > 2.4 && Math.abs(q.x - x0 - w) > 2.4 && q.f === 0 && (!H.room || Math.abs(q.x - x0 - H.room * S) > 2.4)) ?? slots.find(q => !door(q.x, q.z) && hall.stairs.every(u => dist(u, q) > 4)); if (q) hall.stairs.push({ x: q.x, z: q.z, face: q.f }); }
      for (const k of H.box) { const q = slots.find(q => !door(q.x, q.z) && used.every(u => dist(u, q) > 2.6) && hall.stairs.every(u => dist(u, q) > 2.9)); if (!q) continue; used.push(q); this.boxes.push({ x: q.x, z: q.z, d, k, face: q.f, hall: id, fl: -1 }); }
      // 가구는 방 한가운데에 놓아 엄폐물이 된다
      for (const [a, b] of H.room ? [[1, H.room - 1], [H.room + 1, W - 2]] : [[1, W - 2]]) { const n = b - a + 1; if (n < 4) continue; const fw = Math.min(n - 3, n > 7 ? 2 : 2), fh = D > 9 ? 2 : 1, list = n > 7 ? [a + 2, b - 1 - fw] : [Math.floor((a + b - fw + 1) / 2)]; for (const c of list) { const fx = x0 + (c + (fw - 1) / 2) * S, fz = z0 + (D - 1) / 2 * S; hall.furn.push({ x: fx, z: fz, w: fw * S - 0.5, h: fh * S - 0.4 }); put(fx, fz, fw * S - 0.5, fh * S - 0.4, 'furn', 1.1); } }
      this.halls.push(hall); if (!spot) reserve.push({ x, z, r: Math.hypot(w, h) / 2 + 0.6 }); return;
    }
  }
  /** 2층이나 지하 한 층. 1층과 같은 크기이고 방을 나누는 방식이 다섯 가지다 */
  private floor(q: HallAt, def: number) {
    const st = q.stairs[FLOOR_AT[q.type].indexOf(def)]; if (!st) return; const F = FLOORS[def], S = CELL, id = this.floors.length, r = new Rng(9100 + id * 37), W = Math.round(q.w / S) + 1, D = Math.round(q.h / S) + 1;
    const i0 = Math.round(((id % 6 - 2.5) * SX - q.w / 2 + OFF) / S), j0 = Math.round((FLOOR_Z + 21 + Math.floor(id / 6) * SZ - q.h / 2 + OFF) / S), x0 = (i0 + 0.5) * S - OFF, z0 = (j0 + 0.5) * S - OFF, x = x0 + q.w / 2, z = z0 + q.h / 2;
    const fl: FloorAt = { id, def, hall: q.id, d: q.d, lv: F.lv, x, z, w: q.w, h: q.h, x0, z0, furn: [] }; annex.push({ x, z, w: q.w, h: q.h, d: q.d, sx: q.x, sz: q.z });
    const used = new Set<number>(), put = (a: number, b: number, c: number, e: number, kind: Block['kind']) => { if (c < a || e < b) return; const fw = (c - a + 1) * S, fh = (e - b + 1) * S, thin = kind === 'room'; this.blocks.push({ x: x0 + (a + c) / 2 * S, z: z0 + (b + e) / 2 * S, w: thin && c === a ? 0.5 : fw - (thin ? 0 : 0.5), h: thin && e === b && c !== a ? 0.5 : fh - (thin ? 0 : 0.4), rot: 0, tall: thin ? 3.2 : 1.1, kind, d: q.d, id: this.blocks.length }); for (let i = a; i <= c; i++) for (let j = b; j <= e; j++) used.add(j * 100 + i); if (kind === 'furn') fl.furn.push({ x: x0 + (a + c) / 2 * S, z: z0 + (b + e) / 2 * S, w: fw - 0.5, h: fh - 0.4 }); };
    put(0, 0, W - 1, 0, 'room'); put(0, D - 1, W - 1, D - 1, 'room'); put(0, 1, 0, D - 2, 'room'); put(W - 1, 1, W - 1, D - 2, 'room'); const mid = Math.floor(W / 2);
    // 벽 한 줄에 두 칸짜리 틈을 낸다
    const colW = (c: number, a: number, b: number, g: number) => { put(c, a, c, g - 1, 'room'); put(c, g + 2, c, b, 'room'); }, rowW = (c: number, a: number, b: number, g: number) => { put(a, c, g - 1, c, 'room'); put(g + 2, c, b, c, 'room'); };
    if (F.lay === 'rooms') { const c = D - 4; put(mid, 1, mid, c, 'room'); rowW(c, 1, mid - 1, 1 + r.int(mid - 2)); rowW(c, mid + 1, W - 2, mid + 1 + r.int(W - mid - 3)); put(mid - 3, 2, mid - 2, 2, 'furn'); put(mid + 3, 2, mid + 4 < W - 2 ? mid + 4 : mid + 3, 2, 'furn'); }
    if (F.lay === 'cross') { const c = Math.floor(D / 2); colW(mid, 1, D - 2, r.int(2) ? 1 : D - 3); rowW(c, 1, mid - 1, 1 + r.int(mid - 2)); put(mid + 2, c, mid + 3, c, 'furn'); }
    if (F.lay === 'pillar') { for (const a of [3, W - 4]) for (const b of [2, D - 3]) put(a, b, a, b, 'room'); put(mid - 1, Math.floor(D / 2), mid, Math.floor(D / 2), 'furn'); }
    if (F.lay === 'aisle') for (let a = 3; a < W - 2; a += 3) put(a, 2, a, D - 4 + (a % 2), 'furn');
    if (F.lay === 'wind') { const a = Math.floor(W / 3), b = Math.floor(W * 2 / 3); colW(a, 1, D - 2, 1); colW(b, 1, D - 2, D - 3); }
    const slots: { i: number; j: number; x: number; z: number; f: number }[] = []; for (let i = 1; i < W - 1; i++) for (const [j, f, o] of [[1, 0, -0.42], [D - 2, 2, 0.42]]) slots.push({ i, j, x: x0 + i * S, z: z0 + j * S + o, f }); for (let j = 2; j < D - 2; j++) for (const [i, f, o] of [[1, 1, -0.42], [W - 2, 3, 0.42]]) slots.push({ i, j, x: x0 + i * S + o, z: z0 + j * S, f });
    const ok = r.shuffle(slots.filter(s => !used.has(s.j * 100 + s.i))), room = (s: typeof ok[0]) => s.f % 2 === 0 && s.i > 1 && s.i < W - 2 && !used.has(s.j * 100 + s.i - 1) && !used.has(s.j * 100 + s.i + 1), a = ok.find(s => s.f === 0 && room(s)) ?? ok.find(room) ?? ok[0], far = ok.filter(s => s !== a && room(s)).sort((u, v) => dist(v, a) - dist(u, a)), b = far.find(s => s.f === 0 && dist(s, a) > 5) ?? far[0] ?? ok[1];
    const link = (kind: Link['kind'], p: Vec, to: Vec, from: number, dest: number, face: number) => this.links.push({ id: this.links.length, kind, x: p.x, z: p.z, tx: to.x, tz: to.z, from, to: dest, hall: q.id, face });
    link(F.lv > 0 ? 'up' : 'down', st, a, -1, id, st.face); link('back', a, st, id, -1, a.f); link(F.lv > 0 ? 'jump' : 'hatch', b, st, id, -1, b.f);
    const taken: Vec[] = []; for (const k of F.box) { const s = ok.find(s => dist(s, a) > 2.9 && dist(s, b) > 2.9 && taken.every(u => dist(u, s) > 2.5)); if (!s) break; taken.push(s); this.boxes.push({ x: s.x, z: s.z, d: q.d, k, face: s.f, hall: -1, fl: id }); }
    for (let n = 0; n < F.rats; n++) { const s = ok.filter(s => dist(s, a) > 5).pop() ?? ok[0]; this.camps.push({ x: s.x + (s.f === 1 ? 1.2 : s.f === 3 ? -1.2 : 0) + n * 0.8, z: s.z + (s.f === 0 ? 1.2 : s.f === 2 ? -1.2 : 0), d: q.d, kind: 0 }); }
    this.floors.push(fl);
  }
  /** 창문에서 뛰어내리는 자리와 지하 뚜껑문이 열리는 자리를 정한다 */
  private exits() {
    for (const l of this.links) { if (l.kind !== 'jump' && l.kind !== 'hatch') { const o = this.nearestOpen({ x: l.tx, z: l.tz }); l.tx = o.x; l.tz = o.z; continue; }
      const q = this.halls[l.hall], r = new Rng(500 + l.id); let best: Vec = q.doors[0], bv = -1; for (let i = 0; i < 90; i++) { const a = r.range(0, 6.283), R = l.kind === 'jump' ? 3 : r.range(8, 20), p = { x: q.x + Math.sin(a) * (q.w / 2 + R), z: q.z + Math.cos(a) * (q.h / 2 + R) }; if (districtAt(p.x, p.z) !== q.d || landAt(p.x, p.z) < 2 || this.hallAt(p.x, p.z, 1) >= 0 || !this.openAt(p.x, p.z) || this.stations.some(s => dist(s, p) < 4)) continue; const v = Math.min(...q.doors.map(g => dist(g, p))); if (v > bv) { bv = v; best = p; } } const o = this.nearestOpen(best); l.tx = o.x; l.tz = o.z; }
  }
  /** 지금 있는 층. 땅 위면 -1 */
  floorAt(x: number, z: number) { if (z < FLOOR_Z) return -1; let b = -1, bd = 1e9; for (const f of this.floors) { const v = Math.max(Math.abs(f.x - x), Math.abs(f.z - z)); if (v < bd) { bd = v; b = f.id; } } return b; }
  /** 걸어서 가는 거리 어림. 층이 다르면 건물까지의 거리에 계단을 더한다 */
  way(a: Vec, b: Vec) { const p = this.floorAt(a.x, a.z), q = this.floorAt(b.x, b.z); if (p === q) return dist(a, b); return dist(p < 0 ? a : surfOf(a), q < 0 ? b : surfOf(b)) + (p < 0 ? 0 : 7) + (q < 0 ? 0 : 7); }
  /** 지금 서 있는 건물. 없으면 -1 */
  hallAt(x: number, z: number, pad = 0) { for (const q of this.halls) if (Math.abs(x - q.x) < q.w / 2 + pad && Math.abs(z - q.z) < q.h / 2 + pad) return q.id; return -1; }
  idx(x: number, z: number) { const i = Math.floor((x + OFF) / CELL), j = Math.floor((z + OFF) / CELL); return i < 0 || j < 0 || i >= N || j >= NZ ? -1 : j * N + i; }
  private cx(i: number) { return (i % N + 0.5) * CELL - OFF; } private cz(i: number) { return (Math.floor(i / N) + 0.5) * CELL - OFF; }
  inBlock(b: Block, x: number, z: number, pad: number) { const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c - dz * s) < b.w / 2 + pad && Math.abs(dx * s + dz * c) < b.h / 2 + pad; }
  raster() {
    this.walk.fill(0); this.see.fill(0);
    for (let i = 0; i < N * N; i++) if (landAt(this.cx(i), this.cz(i)) < 0.9) this.walk[i] = 1;
    this.walk.fill(1, N * N); this.see.fill(1, N * N); for (const f of this.floors) for (let z = f.z0; z < f.z0 + f.h + 0.1; z += CELL) for (let x = f.x0; x < f.x0 + f.w + 0.1; x += CELL) { const i = this.idx(x, z); this.walk[i] = this.see[i] = 0; }
    for (const b of this.blocks) { if (this.glassGone.has(b.id)) continue;
      const rad = Math.hypot(b.w, b.h) / 2 + 2;
      for (let z = b.z - rad; z <= b.z + rad; z += CELL) for (let x = b.x - rad; x <= b.x + rad; x += CELL) { const i = this.idx(x, z); if (i < 0) continue; const px = this.cx(i), pz = this.cz(i);
        if (this.inBlock(b, px, pz, 0.55)) this.walk[i] = 1;
        if (b.kind !== 'furn' && this.inBlock(b, px, pz, 0.1)) this.see[i] = b.kind === 'glass' ? Math.max(this.see[i], 2) === 1 ? 1 : 2 : 1; } }
  }
  /** 막힌 주머니 공간을 이동 불가로 바꾸고, 그 안의 상자·야영지를 제거한다 */
  private fixReach() {
    const seen = new Uint8Array(NN), q = [this.idx(0, 13), ...this.links.filter(l => l.kind === 'back').map(l => this.idx(l.x, l.z))]; for (const i of q) seen[i] = 1;
    while (q.length) { const c = q.pop()!; for (const o of [1, -1, N, -N]) { const n = c + o; if (n >= 0 && n < NN && !seen[n] && !this.walk[n]) { seen[n] = 1; q.push(n); } } }
    const ok = (p: Vec) => seen[this.idx(p.x, p.z)] === 1 && !this.walk[this.idx(p.x, p.z)];
    this.boxes = this.boxes.filter(b => ok(b)); this.camps = this.camps.filter(ok);
    this.reach = seen;
  }
  reach!: Uint8Array;
  /** 큰길과 골목인 칸. 길찾기가 길을 따라가게 한다 */
  private wayAt = Uint8Array.from({ length: NN }, (_, i) => onWay(this.cx(i), this.cz(i)) ? 1 : 0);
  blocked(x: number, z: number) { const i = this.idx(x, z); return i < 0 || this.walk[i] === 1; }
  nearestOpen(p: Vec): Vec { if (this.openAt(p.x, p.z)) return p; for (let r = 1; r < 24; r += 1) for (let a = 0; a < 16; a++) { const x = p.x + Math.cos(a * Math.PI / 8) * r, z = p.z + Math.sin(a * Math.PI / 8) * r; if (this.openAt(x, z)) return { x, z }; } const f = this.floorAt(p.x, p.z), l = f < 0 ? null : this.links.find(q => q.from === f); return l ? { x: l.x, z: l.z } : { x: 0, z: 13 }; }
  openAt(x: number, z: number) { const i = this.idx(x, z); return i >= 0 && !this.walk[i] && this.reach[i] === 1; }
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
  /** 층이 다르면 계단까지, 계단 너머부터 목적지까지를 이어 붙인다 */
  path(a: Vec, b: Vec, avoid?: (d: number) => boolean): Vec[] {
    const p = this.floorAt(a.x, a.z), q = this.floorAt(b.x, b.z); if (p === q) return this.leg(a, b, avoid); const out: Vec[] = []; let cur = a;
    if (p >= 0) { const end = q < 0 ? b : surfOf(b), l = this.links.filter(l => l.from === p).sort((u, v) => dist(a, u) + dist({ x: u.tx, z: u.tz }, end) - dist(a, v) - dist({ x: v.tx, z: v.tz }, end))[0]; out.push(...this.through(a, l)); cur = { x: l.tx, z: l.tz }; }
    if (q >= 0) { const l = this.links.find(l => l.to === q)!; out.push(...this.leg(cur, l, avoid), { x: l.tx, z: l.tz, hop: l.id }); cur = { x: l.tx, z: l.tz }; }
    return [...out, ...this.leg(cur, b, avoid)];
  }
  through(a: Vec, l: Link): Vec[] { return [...this.leg(a, l), { x: l.tx, z: l.tz, hop: l.id }]; }
  private leg(a: Vec, b0: Vec, avoid?: (d: number) => boolean): Vec[] {
    const b = this.nearestOpen(b0); if (this.clear(a.x, a.z, b.x, b.z, 'walk') && !avoid) return [b];
    const S = this.idx(a.x, a.z), T = this.idx(b.x, b.z); if (S < 0 || T < 0) return [b]; if (S === T) return [b];
    const run = ++this.run, { g, from, stamp, closed, walk } = this, tx = T % N, tz = Math.floor(T / N);
    const heap: number[] = [], key: number[] = [];
    const push = (n: number, k: number) => { let i = heap.length; heap.push(n); key.push(k); while (i) { const p = (i - 1) >> 1; if (key[p] <= k) break; heap[i] = heap[p]; key[i] = key[p]; i = p; } heap[i] = n; key[i] = k; };
    const pop = () => { const top = heap[0], n = heap.pop()!, k = key.pop()!; if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && key[c + 1] < key[c]) c++; if (key[c] >= k) break; heap[i] = heap[c]; key[i] = key[c]; i = c; } heap[i] = n; key[i] = k; } return top; };
    const H = (n: number) => { const dx = Math.abs(n % N - tx), dz = Math.abs(Math.floor(n / N) - tz); return (dx > dz ? dx + 0.414 * dz : dz + 0.414 * dx) * 1.05; };
    g[S] = 0; from[S] = -1; stamp[S] = run; push(S, H(S)); let found = false, it = 0;
    while (heap.length && it++ < 30000) { const c = pop(); if (c === T) { found = true; break; } if (closed[c] === run) continue; closed[c] = run;
      for (let k = 0; k < 8; k++) { const ox = [1, -1, 0, 0, 1, 1, -1, -1][k], oz = [0, 0, 1, -1, 1, -1, 1, -1][k], n = c + ox + oz * N; if (n < 0 || n >= NN || (walk[n] && c !== S) || walk[n]) continue;
        if (k > 3 && (walk[c + ox] || walk[c + oz * N])) continue;
        let w = (k > 3 ? 1.414 : 1) * (this.wayAt[n] ? 1 : 1.12); if (avoid && avoid(districtAt(this.cx(n), this.cz(n)))) w *= 4;
        const v = g[c] + w; if (stamp[n] !== run || v < g[n]) { stamp[n] = run; g[n] = v; from[n] = c; push(n, v + H(n)); } } }
    if (!found) return [b];
    const pts: Vec[] = [b]; for (let c = from[T]; c >= 0 && c !== S; c = from[c]) pts.push({ x: this.cx(c), z: this.cz(c) }); pts.reverse();
    const out: Vec[] = []; let cur: Vec = a, i = 0;
    while (i < pts.length) { let j = i; for (let k = Math.min(pts.length - 1, i + 26); k > i; k--) if (this.wide(cur, pts[k])) { j = k; break; } out.push(pts[j]); cur = pts[j]; i = j + 1; }
    return out;
  }
  private wide(a: Vec, b: Vec) { const L = dist(a, b) || 1, ox = -(b.z - a.z) / L * 0.4, oz = (b.x - a.x) / L * 0.4; return this.clear(a.x, a.z, b.x, b.z, 'walk') && this.clear(a.x + ox, a.z + oz, b.x + ox, b.z + oz, 'walk') && this.clear(a.x - ox, a.z - oz, b.x - ox, b.z - oz, 'walk'); }
}
