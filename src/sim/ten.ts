// 2.0에서 온 열 명: 잉그리드(석공), 코피(북 장인), 솔레다드(소금꾼), 이드리스(지도 제작자), 비올레타(뱃사공), 레브(고철상), 아멜리(조향사), 웨이(서예가), 비르기트(검표원), 하신토(정원사)
import type { Actor, Beast, Sim, Unit, Zone } from './sim.ts'; import type { Key } from './data.ts'; import { dist, type Vec } from './world.ts'; import type { Ctx } from './six.ts';
type Out = false | { cd?: number; turn?: boolean };
const big = (u: Unit) => u.kind === 'beast' && (u as Beast).type >= 3;
const fx = (s: Sim, l: string, p: Vec, o: object = {}) => s.ev('fxq', p, { l, ...o });
const zone = (s: Sim, a: Actor, look: Zone['look'], p: Vec, r: number, dur: number, dmg = 0): Zone => { const z: Zone = { id: s.uid++, look, x: p.x, z: p.z, r, until: s.t + dur, team: a.team, src: a.uid, dmg }; s.zones.push(z); return z; };
const mine = (s: Sim, a: Actor, look: Zone['look']) => s.zones.filter(z => z.look === look && z.src === a.uid && z.until > s.t);
const to = (p: Vec, q: Vec) => Math.atan2(q.x - p.x, q.z - p.z);
const pull = (s: Sim, u: Unit, q: Vec, len: number, stop: number) => { if (big(u)) return; for (let i = 0; i < len; i += 0.4) { const L = dist(u, q); if (L < stop) break; s.world.move(u, (q.x - u.x) / L * 0.4, (q.z - u.z) / L * 0.4); } };
const away = (s: Sim, u: Unit, q: Vec, v: number) => { const L = dist(u, q) || 1; s.shove(u, (u.x - q.x) / L, (u.z - q.z) / L, v); };
const cap = (l: Zone[], n: number) => { if (l.length >= n) l[0].until = 0; };
/** 표식을 하나 더한다. 쌓인 수를 돌려준다 */
const mark = (s: Sim, a: Actor, u: Unit, max: number, dur: number) => { const m = a.marks ??= new Map(), o = m.get(u.uid), n = Math.min(max, (o && o.t > s.t ? o.n : 0) + 1); m.set(u.uid, { n, t: s.t + dur }); return n; };
const marksOf = (s: Sim, a: Actor, u: Unit) => { const o = a.marks?.get(u.uid); return o && o.t > s.t ? o.n : 0; };
/** 잉그리드: 돌기둥을 깨뜨린다 */
function shatter(s: Sim, a: Actor, z: Zone) { if (z.used) return; z.used = true; z.until = 0; fx(s, 'rubble', z, { r: 2.8 }); s.area(a, u => dist(u, z) < 2.8 + u.radius, 34 + a.level * 9 + a.stats.atk * 0.32, u => s.add(u, 'slow', 0.35, 1.3), 'heavy'); s.giveShield(a, 24 + a.level * 5 + a.maxHp * 0.025, 3); }
/** 아멜리: 겹친 향은 피어올라 터진다 */
function blend(s: Sim, a: Actor, z: Zone) { const o = s.zones.find(q => q !== z && q.src === a.uid && (q.look === 'floral' || q.look === 'woody') && q.look !== z.look && q.until > s.t && dist(q, z) < q.r + z.r - 0.6); if (!o) return; o.until = z.until = 0; const p = { x: (o.x + z.x) / 2, z: (o.z + z.z) / 2 }; fx(s, 'perfume', p, { r: 4 }); s.area(a, u => dist(u, p) < 4 + u.radius, 46 + a.level * 11 + a.stats.atk * 0.42, u => s.add(u, 'slow', 0.5, 1.4), 'light'); for (const m of s.mates(a)) if (dist(m, p) < 4) { s.heal(m, 26 + a.level * 7); s.add(m, 'haste', 0.18, 1.6); } }
/** 하신토: 물을 먹은 씨앗이 가시덤불로 자란다 */
function sprout(s: Sim, a: Actor, z: Zone) { if (z.used) return; z.used = true; z.until = 0; const t = zone(s, a, 'thorn', z, 2.5, 3, 9 + a.level * 2 + a.stats.atk * 0.09); fx(s, 'sprout', t, { r: 2.5 }); s.area(a, u => dist(u, t) < 2.5 + u.radius, 30 + a.level * 8 + a.stats.atk * 0.3, u => s.add(u, 'root', 1, 0.8), 'cut'); }
export const onStream = (s: Sim, a: Actor) => s.zones.some(z => z.look === 'stream' && z.team === a.team && z.until > s.t && dist(z, a) < z.r);

export function markTen(s: Sim, a: Actor, u: Unit) {
  const c = a.lo.char, A = a.stats.atk;
  if (c === 22) mark(s, a, u, 3, 5);
  if (c === 23 && dist(a, u) > 7) s.hit(a, u, 10 + a.level * 3 + A * 0.12, true, 'light');
  if (c === 25) { const n = a.scrap = Math.min(5, (a.scrap ?? 0) + 1); if (n >= 5) { a.scrap = 0; s.giveShield(a, 40 + a.level * 7 + a.maxHp * 0.035, 4); fx(s, 'scrap', a, { uid: a.uid, r: 1.6 }); } }
  if (c === 28 && mark(s, a, u, 3, 6) >= 3) { a.marks!.delete(u.uid); fx(s, 'punch', u, { r: 1.4 }); s.hit(a, u, 26 + a.level * 7 + A * 0.4, true, 'cut'); s.add(a, 'haste', 0.22, 1.5); }
}
/** 기본 공격이 맞았을 때 */
export function basicTen(s: Sim, a: Actor, u: Unit) {
  const c = a.lo.char, A = a.stats.atk;
  if (c === 20) { const z = mine(s, a, 'pillar').find(q => dist(q, u) < 2.4); if (z) shatter(s, a, z); }
  if (c === 21 && mine(s, a, 'drum').some(z => dist(z, u) < 5)) { s.hit(a, u, 5 + a.level * 2 + A * 0.1, true, 'light'); a.cd.Q -= 0.4; }
  if (c === 22) { const n = marksOf(s, a, u); if (n) s.heal(a, n * (3 + a.maxHp * 0.004)); }
  if (c === 24 && onStream(s, a)) { s.hit(a, u, 8 + a.level * 2 + A * 0.14, true, 'cut'); a.cd.Q -= 0.5; }
  if (c === 28) markTen(s, a, u);
}

export function castTen(s: Sim, a: Actor, k: 'Q' | 'W' | 'E' | 'R', c: Ctx): Out {
  const { ang, sin, cos, lv, A, rooted, here, at, dash } = c, ch = a.lo.char, n = (...v: number[]) => v[lv];
  if (ch === 20) {
    const raise = (p: Vec, v: number) => { cap(mine(s, a, 'pillar'), 7); const z = zone(s, a, 'pillar', s.world.nearestOpen(p), 1, 9); fx(s, 'raise', z, { r: 1.8 }); s.area(a, u => dist(u, z) < 1.8 + u.radius, v, u => { away(s, u, z, 1.6); s.add(u, 'slow', 0.3, 1); }, 'heavy'); };
    if (k === 'Q') { s.tele(a, 'line', here, ang, 7.5, 1.7, 0.25); s.later(0.25, () => { if (!a.alive) return; fx(s, 'fault', here, { ang, r: 7.5 }); s.area(a, u => s.inLine(here as Actor, ang, 7.5, 1.7, u), n(66, 98, 130, 162, 194) + A * 0.5, undefined, 'heavy'); for (const z of mine(s, a, 'pillar')) if (s.inLine(here as Actor, ang, 8, 2.4, { ...z, radius: 0.8 } as unknown as Unit)) shatter(s, a, z); }); return {}; }
    if (k === 'W') { raise(at(7), n(55, 82, 109, 136, 163) + A * 0.38); return {}; }
    if (k === 'E') { if (rooted) return false; let hit = false; dash(6, 19, u => { if (hit) return true; hit = true; s.hit(a, u, n(56, 84, 112, 140, 168) + A * 0.42, true, 'heavy'); s.shove(u, sin, cos, 3.4); const z = mine(s, a, 'pillar').find(q => dist(q, u) < 2.4); if (z) { s.add(u, 'stun', 1, 1); shatter(s, a, z); } s.onSkillHit(a, u); return true; }); return {}; }
    const p = at(8); s.tele(a, 'circle', p, 0, 0, 5.4, 0.85); s.noise(p, '돌 갈라지는 소리', a.team); s.later(0.85, () => { if (!a.alive) return; for (const z of mine(s, a, 'pillar')) z.until = 0; fx(s, 'quarry', p, { r: 5.4 }); s.area(a, u => dist(u, p) < 5.4 + u.radius, n(150, 235, 320) + A * 0.65, u => { pull(s, u, p, 2, 1.5); s.add(u, 'stun', 1, 0.8); }, 'heavy'); for (let i = 0; i < 6; i++) { const g = i * Math.PI / 3; zone(s, a, 'pillar', s.world.nearestOpen({ x: p.x + Math.sin(g) * 4.4, z: p.z + Math.cos(g) * 4.4 }), 1, 8); } }); return {};
  }
  if (ch === 21) {
    const v = n(56, 84, 112, 140, 168) + A * 0.42;
    if (k === 'Q') { const got = new Map<number, number>(), src: Vec[] = [here, ...mine(s, a, 'drum').filter(z => dist(z, a) < 18).map(z => ({ x: z.x, z: z.z }))]; src.forEach((p, i) => s.later(i * 0.12, () => { if (!a.alive) return; fx(s, 'boom', p, { r: 3.7 }); s.area(a, u => dist(u, p) < 3.7 + u.radius, v * (i ? 0.75 : 1), u => { const m = (got.get(u.uid) ?? 0) + 1; got.set(u.uid, m); if (m === 2) s.add(u, 'stun', 1, 0.6); }, 'heavy'); })); return { turn: false }; }
    if (k === 'W') { const old = mine(s, a, 'drum'); cap(old, 2); const z = zone(s, a, 'drum', s.world.nearestOpen(at(8)), 5, 12, n(10, 14, 18, 22, 26) + a.level * 2); fx(s, 'boom', z, { r: 2 }); return {}; }
    if (k === 'E') { if (rooted) return false; dash(5.6, 20); s.later(0.3, () => { if (!a.alive) return; fx(s, 'boom', a, { r: 3.4 }); for (const m of s.mates(a)) if (dist(m, a) < 6) s.add(m, 'haste', 0.2 + lv * 0.02, 2); s.area(a, u => dist(u, a) < 3 + u.radius, n(40, 60, 80, 100, 120) + A * 0.3, u => s.add(u, 'slow', 0.3, 1.2)); }); return {}; }
    s.noise(a, '큰북 소리', a.team); for (let i = 0; i < 4; i++) s.later(0.25 + i * 0.7, () => { if (!a.alive || a.down) return; const last = i === 3, r = last ? 6 : 4.8; fx(s, 'march', a, { r }); s.area(a, u => dist(u, a) < r + u.radius, n(45, 70, 95) + A * 0.22, u => last ? s.add(u, 'stun', 1, 1) : s.add(u, 'slow', 0.25, 0.8), 'heavy'); for (const m of s.mates(a)) if (dist(m, a) < r + 1) { s.heal(m, n(24, 38, 52) + a.level * 2); s.add(m, 'haste', 0.15, 0.9); } }); return { turn: false };
  }
  if (ch === 22) {
    if (k === 'Q') { fx(s, 'salt', a, { ang, r: 5.2 }); s.area(a, u => s.inArc(a, ang, 5.2, 0.6, u), n(64, 95, 126, 157, 188) + A * 0.5, u => { if (marksOf(s, a, u) >= 3) s.add(u, 'ah', 0.4, 3); }, 'light'); return {}; }
    if (k === 'W') { const p = at(7.5); fx(s, 'whiten', p, { r: 4 }); zone(s, a, 'saltbed', p, 4, 5, n(16, 24, 32, 40, 48) + A * 0.11); return {}; }
    if (k === 'E') { if (rooted) return false; dash(5.8, 22, u => { const m = marksOf(s, a, u); s.hit(a, u, (n(52, 78, 104, 130, 156) + A * 0.42) * (1 + m * 0.2), true, 'cut'); if (m >= 3) { a.cd.E -= 3; s.add(u, 'slow', 0.4, 1.4); } s.onSkillHit(a, u); return false; }); return {}; }
    s.tele(a, 'circle', here, 0, 0, 6, 0.6); s.noise(a, '마른 바람 소리', a.team); s.later(0.6, () => { if (!a.alive) return; fx(s, 'whiteout', a, { r: 6 }); let got = 0; s.area(a, u => dist(u, a) < 6 + u.radius, 0.1, u => { const m = marksOf(s, a, u); got++; s.hit(a, u, n(120, 190, 260) + A * 0.55 + (big(u) ? 0 : (u.maxHp - u.hp) * (0.05 + m * 0.03)), true, 'light'); }, 'light'); if (got) s.heal(a, Math.min(4, got) * (30 + a.maxHp * 0.035)); }); return { turn: false };
  }
  if (ch === 23) {
    if (k === 'Q') { const v = n(74, 110, 146, 182, 218) + A * 0.6, hit = new Set<number>(), used = new Set<number>(); s.shoot(a, ang, { sp: 36, range: 11.5, r: 0.55, look: 'inkline', pierce: true, onHit: u => { if (hit.has(u.uid)) return; hit.add(u.uid); s.hit(a, u, v, true, 'cut'); s.onSkillHit(a, u); }, onPass: p => { for (const z of mine(s, a, 'point')) if (!used.has(z.id) && dist(z, p) < 1.7) { used.add(z.id); const u = [...s.foes(a.team)].filter(x => s.vis[a.team].has(x.uid) && dist(x, z) < 9).sort((x, y) => (hit.has(x.uid) ? 9 : 0) + dist(x, z) - (hit.has(y.uid) ? 9 : 0) - dist(y, z))[0]; if (u) s.shoot(a, to(z, u), { from: { x: z.x, z: z.z }, sp: 34, range: 9.5, r: 0.5, look: 'inkline', onHit: w => { s.hit(a, w, v * 0.6, true, 'cut'); s.add(w, 'slow', 0.25, 1); s.onSkillHit(a, w); } }); } } }); return {}; }
    if (k === 'W') { cap(mine(s, a, 'point'), 3); const z = zone(s, a, 'point', s.world.nearestOpen(at(10)), 3.2, 14, n(35, 52, 69, 86, 103) + A * 0.25); z.see = 6; fx(s, 'plot', z, { r: 2.2 }); s.area(a, u => dist(u, z) < 2.2 + u.radius, z.dmg!, u => s.add(u, 'slow', 0.25, 1)); return {}; }
    if (k === 'E') { if (rooted) return false; const near = mine(s, a, 'point').some(z => dist(z, a) < 5); dash(near ? 7 : 4.8, 22); s.add(a, 'haste', near ? 0.35 : 0.15, 1.6); return {}; }
    const p = at(12); s.tele(a, 'circle', p, 0, 0, 5, 0.9); s.noise(p, '종이 펼치는 소리', a.team); s.later(0.9, () => { if (!a.alive) return; const m = Math.min(3, mine(s, a, 'point').filter(z => dist(z, p) < 8).length); fx(s, 'atlas', p, { r: 5, n: m }); s.area(a, u => dist(u, p) < 5 + u.radius, (n(170, 265, 360) + A * 0.8) * (1 + m * 0.12), u => { s.add(u, 'reveal', 1, 5); s.add(u, 'slow', 0.4, 1.8); }, 'cut'); }); return {};
  }
  if (ch === 24) {
    if (k === 'Q') { const wet = onStream(s, a), r = wet ? 5.2 : 4; fx(s, 'oar', a, { ang, r }); s.area(a, u => s.inArc(a, ang, r, 1.05, u), n(68, 100, 132, 164, 196) + A * 0.55, u => { if (wet) s.add(u, 'slow', 0.35, 1.2); }, 'heavy'); return {}; }
    if (k === 'W') { const p = at(7); s.tele(a, 'circle', p, 0, 0, 3.6, 0.5); s.later(0.5, () => { if (!a.alive) return; fx(s, 'eddy', p, { r: 3.6 }); zone(s, a, 'stream', p, 2.6, 4); s.area(a, u => dist(u, p) < 3.6 + u.radius, n(58, 86, 114, 142, 170) + A * 0.42, u => pull(s, u, p, 2.6, 0.8), 'light'); }); return {}; }
    if (k === 'E') { if (rooted) return false; for (let i = 0; i < 6; i++) s.later(i * 0.06, () => { if (a.alive) zone(s, a, 'stream', a, 1.7, 5); }); dash(7.5, 21, u => { s.hit(a, u, n(42, 63, 84, 105, 126) + A * 0.34, true, 'cut'); s.onSkillHit(a, u); return false; }); return {}; }
    s.tele(a, 'line', here, ang, 13, 6, 0.75); s.noise(a, '물 밀려오는 소리', a.team); const got = new Set<number>(), v = n(165, 255, 345) + A * 0.75; for (let i = 0; i < 7; i++) s.later(0.75 + i * 0.13, () => { if (!a.alive) return; const p = { x: here.x + sin * (i * 1.9 + 1), z: here.z + cos * (i * 1.9 + 1) }; fx(s, 'tide', p, { ang, r: 6 }); zone(s, a, 'stream', p, 2.8, 5); for (const u of [...s.foes(a.team)]) if (!got.has(u.uid) && s.inLine({ x: p.x - sin, z: p.z - cos } as Actor, ang, 2.6, 6, u)) { got.add(u.uid); s.hit(a, u, v, true, 'heavy'); if (u.alive) { s.shove(u, sin, cos, 3.8); s.add(u, 'slow', 0.45, 1.6); } s.onSkillHit(a, u); } }); return {};
  }
  if (ch === 25) {
    if (k === 'Q') { s.shoot(a, ang, { sp: 25, range: 9.5, r: 0.7, look: 'magnet', onHit: u => { s.hit(a, u, n(66, 98, 130, 162, 194) + A * 0.48, true, 'heavy'); fx(s, 'clamp', a, { tx: +u.x.toFixed(1), tz: +u.z.toFixed(1) }); if (u.alive) { pull(s, u, a, 4.5, 2.2); s.add(u, 'slow', 0.35, 1.2); } s.onSkillHit(a, u); } }); return {}; }
    if (k === 'W') { a.scrap = Math.min(4, (a.scrap ?? 0) + 2); s.giveShield(a, n(60, 90, 120, 150, 180) + a.maxHp * 0.05, 3.5); zone(s, a, 'orbit', a, 3, 3.5, n(12, 18, 24, 30, 36) + A * 0.09).follow = a.uid; fx(s, 'scrap', a, { uid: a.uid, r: 2.6 }); return { turn: false }; }
    if (k === 'E') { if (rooted) return false; fx(s, 'repel', a, { r: 3.6 }); s.area(a, u => dist(u, a) < 3.6 + u.radius, n(50, 75, 100, 125, 150) + A * 0.35, u => { away(s, u, here, 2.6); s.add(u, 'slow', 0.3, 1); }, 'heavy'); dash(5.2, 21); return {}; }
    const p = at(8); s.tele(a, 'circle', p, 0, 0, 5.4, 0.6); s.noise(p, '전자석 소리', a.team); s.later(0.6, () => { if (!a.alive) return; zone(s, a, 'coil', p, 5.4, 2.2, n(24, 38, 52) + A * 0.1); s.later(2.2, () => { if (!a.alive) return; fx(s, 'crush', p, { r: 4 }); s.area(a, u => dist(u, p) < 4 + u.radius, n(130, 205, 280) + A * 0.55, u => s.add(u, 'stun', 1, 0.9), 'heavy'); }); }); return {};
  }
  if (ch === 26) {
    if (k === 'Q') { const p = at(9.5); s.tele(a, 'circle', p, 0, 0, 2.8, 0.35); s.later(0.35, () => { if (!a.alive) return; fx(s, 'spritz', p, { r: 2.8, f: 0 }); s.area(a, u => dist(u, p) < 2.8 + u.radius, n(66, 98, 130, 162, 194) + A * 0.52, undefined, 'light'); blend(s, a, zone(s, a, 'floral', p, 2.8, 4.5, n(10, 15, 20, 25, 30) + A * 0.07)); }); return {}; }
    if (k === 'W') { const p = at(8); fx(s, 'spritz', p, { r: 3.2, f: 1 }); s.area(a, u => dist(u, p) < 3.2 + u.radius, n(34, 50, 66, 82, 98) + A * 0.25, u => s.add(u, 'slow', 0.25, 1)); blend(s, a, zone(s, a, 'woody', p, 3.2, 5, n(9, 13, 17, 21, 25) + a.level)); return {}; }
    if (k === 'E') { if (rooted) return false; const z = zone(s, a, 'floral', here, 2.4, 3.5, n(8, 12, 16, 20, 24) + A * 0.05); dash(5.4, 22); s.add(a, 'smoke', 1, 0.7); blend(s, a, z); return { turn: false }; }
    const p = at(10); s.tele(a, 'circle', p, 0, 0, 5.2, 0.7); s.noise(p, '유리병 깨지는 소리', a.team); s.later(0.7, () => { if (!a.alive) return; fx(s, 'perfume', p, { r: 5.2 }); s.area(a, u => dist(u, p) < 5.2 + u.radius, n(100, 160, 220) + A * 0.45, u => s.add(u, 'slow', 0.45, 1.5), 'light'); zone(s, a, 'cloud', p, 5.2, 4, n(28, 44, 60) + A * 0.14); }); return {};
  }
  if (ch === 27) {
    const cross = (u: Unit, bit: number) => { const m = a.marks ??= new Map(), o = m.get(u.uid), had = o && o.t > s.t ? o.n : 0; if (had && had !== bit) { m.delete(u.uid); fx(s, 'glyph', u, { r: 1.8 }); s.hit(a, u, 30 + a.level * 8 + A * 0.36, true, 'cut'); s.add(u, 'root', 1, 0.8); } else m.set(u.uid, { n: bit, t: s.t + 3.5 }); };
    if (k === 'Q') { const p = at(9.5), g = ang + Math.PI / 2, q = { x: p.x - Math.sin(g) * 4, z: p.z - Math.cos(g) * 4 }; s.tele(a, 'line', q, g, 8, 1.8, 0.32); s.later(0.32, () => { if (!a.alive) return; fx(s, 'stroke', q, { ang: g, r: 8 }); s.area(a, u => s.inLine(q as Actor, g, 8, 1.8, u), n(68, 101, 134, 167, 200) + A * 0.55, u => cross(u, 1), 'cut'); }); return {}; }
    if (k === 'W') { s.tele(a, 'line', here, ang, 10, 1.6, 0.28); s.later(0.28, () => { if (!a.alive) return; fx(s, 'stroke', here, { ang, r: 10 }); s.area(a, u => s.inLine(here as Actor, ang, 10, 1.6, u), n(60, 89, 118, 147, 176) + A * 0.48, u => cross(u, 2), 'cut'); }); return {}; }
    if (k === 'E') { if (rooted) return false; zone(s, a, 'ink', here, 2.6, 3.5); fx(s, 'blot', here, { r: 2.6 }); s.area(a, u => dist(u, here) < 2.6 + u.radius, n(40, 60, 80, 100, 120) + A * 0.3); dash(5.4, 22); return { turn: false }; }
    const p = at(11), v = n(62, 97, 132) + A * 0.27; s.tele(a, 'circle', p, 0, 0, 4.8, 0.7); s.noise(p, '붓 스치는 소리', a.team); [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4].forEach((d, i) => s.later(0.7 + i * 0.26, () => { if (!a.alive) return; const g = ang + d, q = { x: p.x - Math.sin(g) * 4.8, z: p.z - Math.cos(g) * 4.8 }; fx(s, 'stroke', q, { ang: g, r: 9.6, b: 1 }); s.area(a, u => dist(u, p) < 4.8 && s.inLine(q as Actor, g, 9.6, 2.8, u), v, u => s.add(u, 'slow', 0.35, 0.8), 'cut'); if (i === 3) { fx(s, 'glyph', p, { r: 4.8 }); s.area(a, u => dist(u, p) < 4.8 + u.radius, v, u => s.add(u, 'stun', 1, 0.9), 'heavy'); } })); return {};
  }
  if (ch === 28) {
    if (k === 'Q') { for (const i of [0, 1]) s.later(0.08 + i * 0.2, () => { if (!a.alive) return; fx(s, 'clip', a, { ang: a.dir, r: 3.3 }); s.area(a, u => s.inArc(a, a.dir, 3.3, 0.6, u), n(36, 53, 70, 87, 104) + A * 0.32, undefined, 'cut'); }); return {}; }
    if (k === 'W') { s.shoot(a, ang, { sp: 30, range: 10, r: 0.6, look: 'ticket', onHit: u => { s.hit(a, u, n(50, 74, 98, 122, 146) + A * 0.4, true, 'cut'); s.add(u, 'reveal', 1, 5); s.add(u, 'slow', 0.35, 1.5); a.re = null; a.doorAt = u.uid; a.hopAt = s.t + 5; s.onSkillHit(a, u); } }); return {}; }
    if (k === 'E') { if (rooted) return false; const u = (a.hopAt ?? 0) > s.t ? [...s.foes(a.team)].find(x => x.uid === a.doorAt && s.vis[a.team].has(x.uid) && dist(x, a) < 11) : undefined; if (u) { const g = to(a, u); a.hopAt = 0; a.dash = { dx: Math.sin(g), dz: Math.cos(g), left: Math.max(0.5, dist(a, u) - 1.4), sp: 28, hits: new Set() }; a.dir = g; s.later(dist(a, u) / 28, () => { if (a.alive && u.alive && dist(a, u) < 3.4) { s.hit(a, u, n(60, 90, 120, 150, 180) + A * 0.45, true, 'cut'); s.onSkillHit(a, u); } }); a.atkAt = Math.min(a.atkAt, s.t + 0.2); return { turn: false }; } dash(4.8, 23); return {}; }
    s.tele(a, 'line', here, ang, 14, 3.6, 0.8); s.noise(a, '막차 소리', a.team); fx(s, 'platform', here, { ang, r: 14 }); const got = new Set<number>(), v = n(185, 290, 395) + A * 0.9; for (let i = 0; i < 7; i++) s.later(0.8 + i * 0.07, () => { if (!a.alive) return; const p = { x: here.x + sin * (i * 2 + 1), z: here.z + cos * (i * 2 + 1) }; if (!i) fx(s, 'lasttram', here, { ang, r: 14 }); for (const u of [...s.foes(a.team)]) if (!got.has(u.uid) && s.inLine({ x: p.x - sin, z: p.z - cos } as Actor, ang, 2.6, 3.6, u)) { got.add(u.uid); s.hit(a, u, v, true, 'heavy'); if (u.alive) { s.shove(u, sin, cos, 3); s.add(u, 'stun', 1, 0.7); } s.onSkillHit(a, u); } }); return {};
  }
  // 하신토
  const seed = (p: Vec) => { cap(mine(s, a, 'seed'), 6); return zone(s, a, 'seed', s.world.nearestOpen(p), 0.8, 16); };
  if (k === 'Q') { fx(s, 'water', a, { ang, r: 6 }); s.area(a, u => s.inArc(a, ang, 6, 0.55, u), n(62, 92, 122, 152, 182) + A * 0.48, u => s.add(u, 'slow', 0.2, 1), 'light'); for (const m of s.mates(a)) if (m !== a && s.inArc(a, ang, 6, 0.6, m)) s.heal(m, n(36, 52, 68, 84, 100) + a.maxHp * 0.015); for (const z of mine(s, a, 'seed')) if (s.inArc(a, ang, 6.4, 0.7, { ...z, radius: 0.8 } as unknown as Unit)) sprout(s, a, z); return {}; }
  if (k === 'W') { const p = at(7.5); for (const i of [-1, 1]) seed({ x: p.x + cos * i * 1.5, z: p.z - sin * i * 1.5 }); fx(s, 'plant', p, { r: 1.8 }); return {}; }
  if (k === 'E') { if (rooted) return false; seed(here); fx(s, 'vine', a, { ang, r: 5 }); dash(5.4, 21); for (const m of s.mates(a)) if (dist(m, a) < 6) s.giveShield(m, n(45, 68, 91, 114, 137) + A * 0.25, 3); return {}; }
  const p = at(9); s.tele(a, 'circle', p, 0, 0, 5, 0.8); s.noise(p, '덤불 자라는 소리', a.team); s.later(0.8, () => { if (!a.alive) return; fx(s, 'garden', p, { r: 5 }); s.area(a, u => dist(u, p) < 5 + u.radius, n(120, 190, 260) + A * 0.5, u => s.add(u, 'root', 1, 1.2), 'cut'); for (let i = 0; i < 5; i++) seed({ x: p.x + Math.sin(i * 1.257) * 3.2, z: p.z + Math.cos(i * 1.257) * 3.2 }); s.later(1.4, () => { if (a.alive) for (const z of mine(s, a, 'seed')) if (dist(z, p) < 5.5) sprout(s, a, z); }); }); return {};
}

/** 새 무기 스무 가지의 D 스킬 */
export function weaponTen(s: Sim, a: Actor, w: number, c: Ctx): Out {
  const { ang, sin, cos, A, here, at } = c, dm = (b: number, r: number) => b + a.level * 9 + A * r, near = (r: number) => [...s.foes(a.team)].filter(u => s.vis[a.team].has(u.uid) && dist(u, a) < r + u.radius).sort((x, y) => dist(x, a) - dist(y, a));
  const arc = (l: string, r: number, h: number, v: number, f?: (u: Unit) => void, look = 'heavy') => { fx(s, l, a, { ang, r }); s.area(a, u => s.inArc(a, ang, r, h, u), v, f, look); };
  const round = (l: string, r: number, v: number, f?: (u: Unit) => void, look = 'heavy') => { fx(s, l, a, { r }); return s.area(a, u => dist(u, a) < r + u.radius, v, f, look); };
  const ball = (look: string, sp: number, range: number, v: number, f?: (u: Unit) => void, pierce = false) => s.shoot(a, ang, { sp, range, r: 0.6, look, pierce, onHit: u => { s.hit(a, u, v, true, 'light'); if (u.alive) f?.(u); s.onSkillHit(a, u); } });
  if (w === 40) arc('fault', 4.4, 0.5, dm(55, 0.5), u => s.add(u, 'stun', 1, 0.7));
  if (w === 41) { s.giveShield(a, dm(60, 0.35), 4); s.add(a, 'dr', 0.15, 3); fx(s, 'raise', a, { r: 2 }); return { turn: false }; }
  if (w === 42) for (let i = 0; i < 3; i++) s.later(0.08 + i * 0.2, () => { if (a.alive) round('boom', 3, dm(8, 0.2)); });
  if (w === 43) { for (const m of s.mates(a)) if (dist(m, a) < 7) { s.add(m, 'haste', 0.28, 2.5); s.heal(m, dm(20, 0.12)); } round('boom', 4, dm(15, 0.2)); return { turn: false }; }
  if (w === 44) arc('salt', 5, 0.4, dm(45, 0.45), u => pull(s, u, a, 2.5, 1.8), 'cut');
  if (w === 45) { const p = at(7); s.tele(a, 'circle', p, 0, 0, 2.6, 0.35); s.later(0.35, () => { fx(s, 'whiten', p, { r: 2.6 }); s.area(a, u => dist(u, p) < 2.6 + u.radius, dm(45, 0.4), u => { s.add(u, 'ah', 0.4, 4); s.add(u, 'slow', 0.25, 1.5); }, 'light'); }); }
  if (w === 46) { const p = at(8); s.tele(a, 'circle', p, 0, 0, 3, 0.45); s.later(0.45, () => { fx(s, 'plot', p, { r: 3 }); s.area(a, u => { const d = dist(u, p); return d > 1.2 && d < 3 + u.radius; }, dm(75, 0.65), undefined, 'cut'); }); }
  if (w === 47) ball('inkline', 44, 17, dm(75, 0.65), u => s.add(u, 'reveal', 1, 3));
  if (w === 48) { round('oar', 3.8, dm(48, 0.46), u => s.add(u, 'slow', 0.3, 1.4)); return { turn: false }; }
  if (w === 49) { fx(s, 'clip', a, { ang, r: 5.6 }); s.area(a, u => s.inLine(a, ang, 5.6, 1.4, u), dm(55, 0.5), u => s.shove(u, sin, cos, 2.4), 'heavy'); }
  if (w === 50) { const u = near(8)[0]; if (!u) return false; fx(s, 'clamp', a, { tx: +u.x.toFixed(1), tz: +u.z.toFixed(1) }); s.hit(a, u, dm(45, 0.42), true, 'heavy'); if (u.alive) pull(s, u, a, 5, 2); s.onSkillHit(a, u); }
  if (w === 51) arc('crush', 3.4, 0.7, dm(55, 0.5), u => { s.shove(u, sin, cos, 3); s.add(u, 'slow', 0.3, 1.2); });
  if (w === 52) ball('flask', 24, 9, dm(55, 0.5), u => { fx(s, 'spritz', u, { r: 2.4, f: 0 }); for (const o of [...s.foes(a.team)]) if (o !== u && dist(o, u) < 2.4 + o.radius) s.hit(a, o, dm(25, 0.25), true, 'light'); });
  if (w === 53) for (let i = 0; i < 3; i++) s.later(0.08 + i * 0.22, () => { if (!a.alive) return; fx(s, 'water', a, { ang: a.dir, r: 6 }); s.area(a, u => s.inArc(a, a.dir, 6, 0.42, u), dm(6, 0.2), u => s.add(u, 'slow', 0.15, 0.7), 'light'); });
  if (w === 54) arc('stroke', 7, 0.35, dm(60, 0.55), undefined, 'cut');
  if (w === 55) { const u = near(9)[0]; if (!u) return false; fx(s, 'clamp', a, { tx: +u.x.toFixed(1), tz: +u.z.toFixed(1), f: 1 }); s.hit(a, u, dm(55, 0.5), true, 'cut'); s.add(u, 'root', 1, 0.7); s.onSkillHit(a, u); }
  if (w === 56) { const u = near(3.6)[0]; if (!u) return false; fx(s, 'punch', u, { r: 1.6 }); s.hit(a, u, dm(60, 0.55) + (big(u) ? 0 : Math.min(160, (u.maxHp - u.hp) * 0.08)), true, 'cut'); s.onSkillHit(a, u); }
  if (w === 57) { round('boom', 4.6, dm(30, 0.32), u => { s.add(u, 'slow', 0.45, 1.3); s.add(u, 'reveal', 1, 4); }, 'light'); s.add(a, 'haste', 0.25, 2); return { turn: false }; }
  if (w === 58) arc('clip', 3.8, 0.6, dm(55, 0.5), u => s.add(u, 'ah', 0.35, 3), 'cut');
  if (w === 59) { const m = s.mates(a).filter(x => dist(x, a) < 8 && !x.down).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0] ?? a; fx(s, 'cure', m, { uid: m.uid }); s.heal(m, dm(55, 0.3)); s.add(m, 'haste', 0.15, 2); return { turn: false }; }
  void here; void cos; return {};
}

/** 바닥에 남는 스킬. 0.25초마다 부른다 */
export function zoneTen(s: Sim, z: Zone) {
  const a = s.actors.find(x => x.uid === z.src); if (!a || z.until <= s.t) return; const v = z.dmg ?? 0, foes = (r = z.r) => [...s.foes(z.team)].filter(u => dist(u, z) < r + u.radius * 0.6), half = s.tick % 10 === 0, sec = s.tick % 20 === 0, tick = (look: string) => { for (const u of foes()) { s.hit(a, u, v, true, look); if (s.tick % 40 === 0) s.onSkillHit(a, u); } };
  if (z.look === 'drum' && s.tick % 40 === 0) { const l = s.mates(a).filter(m => dist(m, z) < z.r && !m.down); if (l.length) fx(s, 'boom', z, { r: 2.4 }); for (const m of l) s.heal(m, v * (s.alone ? 0.5 : s.pair ? 0.75 : 1)); }
  if (z.look === 'saltbed') { for (const u of foes()) s.add(u, 'slow', 0.25, 0.4); if (sec) for (const u of foes()) { s.hit(a, u, v, true, 'light'); s.onSkillHit(a, u); } }
  if (z.look === 'stream') { for (const m of s.mates(a)) if (dist(m, z) < z.r) { s.add(m, 'haste', 0.2, 0.4); if (sec && m === a) s.heal(m, 4 + m.maxHp * 0.006); } for (const u of foes()) s.add(u, 'slow', 0.2, 0.4); }
  if (z.look === 'orbit' && half) tick('cut');
  if (z.look === 'coil') { for (const u of foes()) pull(s, u, z, 0.5, 1); if (half) tick('light'); }
  if (z.look === 'floral' && half) tick('light');
  if (z.look === 'woody' && half) for (const m of s.mates(a)) if (dist(m, z) < z.r && !m.down) { s.heal(m, v); s.add(m, 'dr', 0.1, 0.6); }
  if (z.look === 'cloud') { for (const u of foes()) s.add(u, 'slow', 0.25, 0.4); if (half) { tick('light'); for (const m of s.mates(a)) if (dist(m, z) < z.r && !m.down) s.heal(m, v * 0.35); } }
  if (z.look === 'ink') for (const u of foes()) s.add(u, 'slow', 0.4, 0.4);
  if (z.look === 'thorn') { for (const u of foes()) s.add(u, 'slow', 0.3, 0.4); if (half) tick('cut'); }
}

type C = (k: Key, x?: number) => boolean;
export function botTen(s: Sim, a: Actor, u: Unit, q: number, foe: boolean, ult: boolean, c: C, aim: (k: Key, p: Vec) => boolean): boolean {
  const ch = a.lo.char, weak = u.hp / u.maxHp, back = { x: a.x * 2 - u.x, z: a.z * 2 - u.z }, n = (l: Zone['look'], r = 3) => mine(s, a, l).filter(z => dist(z, u) < r).length;
  if (ch === 20) return (ult && q < 8.5 && c('R', 0.85)) || (n('pillar', 2.6) > 0 && q < 7.5 && c('Q', 0.25)) || (foe && q > 2.5 && q < 6.5 && c('E', 0.2)) || (q < 7 && c('W', 0.15)) || (q < 7 && c('Q', 0.25));
  if (ch === 21) return (ult && q < 4.5 && c('R')) || (!n('drum', 4) && q < 8 && c('W')) || ((q < 3.7 || n('drum', 3.5) > 0) && c('Q')) || (foe && q > 3 && q < 7 && c('E', 0.25));
  if (ch === 22) return (ult && q < 5 && (weak < 0.65 || marksOf(s, a, u) > 2) && c('R')) || (q < 7.5 && c('W', 0.2)) || (q < 5 && c('Q')) || (foe && (q > 2.8 || marksOf(s, a, u) > 2) && q < 6 && c('E', 0.15));
  if (ch === 23) return (ult && q < 12 && c('R', 0.9)) || (n('point', 7) < 1 && q < 10 && c('W', 0.3)) || (q < 11 && c('Q', q / 36)) || (foe && q < 3.2 && aim('E', back));
  if (ch === 24) return (ult && q < 10 && c('R', 0.95)) || (foe && !onStream(s, a) && q > 2 && q < 7.5 && c('E', 0.2)) || (q < 7.5 && c('W', 0.5)) || (q < (onStream(s, a) ? 5 : 3.9) && c('Q'));
  if (ch === 25) return (ult && q < 8 && c('R', 0.7)) || (q < 9 && q > 2 && c('Q', q / 25)) || (q < 3.4 && c('W')) || (foe && q > 3 && q < 6 && a.cd.Q > s.t && c('E', 0.2)) || (foe && q < 3 && a.hp / a.maxHp < 0.5 && aim('E', back));
  if (ch === 26) return (ult && q < 10.5 && c('R', 0.7)) || (q < 9.7 && c('Q', 0.35)) || (n('floral', 3.5) > 0 && q < 8.5 && c('W')) || (foe && q < 3 && aim('E', back));
  if (ch === 27) return (ult && q < 11 && c('R', 0.9)) || (q < 9.5 && c('Q', 0.32)) || (q < 9.5 && c('W', 0.28)) || (foe && q < 3 && aim('E', back));
  if (ch === 28) return (ult && q < 11 && (weak < 0.7 || q < 5) && c('R', 0.9)) || (foe && q > 2.2 && (a.hopAt ?? 0) > s.t && a.doorAt === u.uid && c('E')) || (q > 2 && q < 9.5 && c('W', q / 30)) || (q < 3.2 && c('Q')) || (foe && q > 3 && q < 6 && a.cd.W > s.t + 1 && (a.hopAt ?? 0) < s.t && c('E'));
  const m = s.mates(a).filter(x => x !== a && dist(x, a) < 6 && !x.down && x.hp / x.maxHp < 0.7)[0];
  return (ult && q < 9.3 && c('R', 0.8)) || (n('seed', 3) > 0 && q < 6.2 && c('Q')) || (foe && m !== undefined && aim('Q', m)) || (q < 7.7 && c('W', 0.2)) || (q < 6 && c('Q')) || (foe && q < 3 && aim('E', back));
}
export function fleeTen(s: Sim, a: Actor, u: Unit, q: number, c: C, away: (k: Key) => boolean): boolean {
  const ch = a.lo.char; if (q > 7.5) return false;
  if (ch === 20) return (q < 5 && c('W')) || away('E');
  if (ch === 21) return away('E') || (q < 3.7 && c('Q'));
  if (ch === 22) return (q < 6 && c('W')) || away('E');
  if (ch === 24) return away('E') || (q < 6 && c('W', 0.4));
  if (ch === 25) return away('E') || (q < 4 && c('W'));
  if (ch === 27) return away('E') || (q < 6 && c('W', 0.28));
  if (ch === 28) return ((a.hopAt ?? 0) < s.t && away('E')) || c('W', q / 30);
  if (ch === 29) return away('E') || (q < 5.5 && c('Q'));
  return away('E') || (q < 6 && c('W', 0.2));
}
const REACH = [4, 4, 3, 4, 4.8, 7, 8, 15, 3.8, 5.4, 8, 3.4, 8.5, 5.8, 6.8, 9, 3.6, 4.6, 3.7, 9];
export const reachTen = (w: number) => REACH[w - 40], leadTen = (w: number) => w === 45 || w === 46 ? 0.4 : w === 47 ? 0.2 : w === 52 ? 0.25 : 0.1;
