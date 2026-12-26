// 1.3에서 온 여섯 명: 강해무(잠수부), 서유안(사진사), 차유리(유리공예가), 민연우(무용수), 윤하늬(양봉가), 한시진(시계 수리공)
import type { Actor, Beast, Sim, Unit, Zone } from './sim.ts'; import type { Key } from './data.ts'; import { dist, type Vec } from './world.ts'; import { reachEight } from './eight.ts'; import { leadTen, reachTen } from './ten.ts'; import { leadTri, reachTri } from './tri.ts'; import { leadFifty, reachFifty, saveFifty } from './fifty.ts';
export interface Ctx { ang: number; sin: number; cos: number; d: number; lv: number; A: number; rooted: boolean; here: Vec; at: (max: number) => Vec; dash: (len: number, sp: number, touch?: (u: Unit) => boolean, ghost?: boolean) => void }
type Out = false | { cd?: number; turn?: boolean };
const big = (u: Unit) => u.kind === 'beast' && (u as Beast).type >= 3;
const zone = (s: Sim, a: Actor, look: Zone['look'], p: Vec, r: number, dur: number, dmg = 0): Zone => { const z: Zone = { id: s.uid++, look, x: p.x, z: p.z, r, until: s.t + dur, team: a.team, src: a.uid, dmg }; s.zones.push(z); return z; };
const pull = (s: Sim, u: Unit, to: Vec, len: number, stop = 1.7) => { if (big(u)) return; for (let q = 0; q < len; q += 0.4) { const L = dist(u, to); if (L < stop) break; s.world.move(u, (to.x - u.x) / L * 0.4, (to.z - u.z) / L * 0.4); } };
const low = (s: Sim, a: Actor, r: number) => s.mates(a).filter(m => dist(m, a) < r).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0] ?? a;
const fx = (s: Sim, l: string, p: Vec, o: object = {}) => s.ev('fxq', p, { l, ...o });
/** 벌이 한 번 쏜다. 가까운 다친 아군이 조금 회복한다 */
export function sting(s: Sim, a: Actor, u: Unit, v: number) { s.hit(a, u, v, true, 'sting'); if (u.kind === 'actor' || !big(u)) s.heal(low(s, a, 9), 6 + a.level * 0.9 + a.stats.atk * 0.05); }

/** 스킬이 맞았을 때 일어나는 기본 효과 */
export function markSix(s: Sim, a: Actor, u: Unit) {
  const c = a.lo.char, A = a.stats.atk; if (c === 6) a.breathAt = (a.breathAt ?? 0) - 1.5;
  if (c === 7 || c === 8) { const m = a.marks ??= new Map(), o = m.get(u.uid), n = o && o.t > s.t ? o.n + 1 : 1, full = c === 7 ? 3 : 4; m.set(u.uid, { n: n >= full ? 0 : n, t: s.t + 6 }); if (n < full || !u.alive) return;
    if (c === 7) { fx(s, 'photo', u, { uid: u.uid }); s.hit(a, u, 40 + a.level * 8 + A * 0.4, true, 'light'); s.add(u, 'reveal', 1, 3); } else { fx(s, 'shatter', u, { r: 1.6 }); s.hit(a, u, 24 + a.level * 4 + Math.min(260, u.maxHp * 0.055), true, 'cut'); } }
}
/** 민연우의 박자. 스킬과 기본 공격을 번갈아 써야 오른다 */
export function beat(s: Sim, a: Actor, k: 's' | 'b') { if (a.lo.char !== 9) return; const live = (a.beatAt ?? 0) > s.t; if (!live) a.beat = 0; if (!live || a.beatK !== k) a.beat = Math.min(4, (a.beat ?? 0) + 1); a.beatK = k; a.beatAt = s.t + 4; }
export const beats = (s: Sim, a: Actor) => a.lo.char === 9 && (a.beatAt ?? 0) > s.t ? a.beat ?? 0 : 0;
/** 다시 쓸 수 있는 스킬. 시간이 지나면 남은 대기시간이 시작된다 */
const again = (s: Sim, a: Actor, k: 'Q' | 'E', dur: number, p: Vec): Out => { const re = a.re = { k, until: s.t + dur, x: p.x, z: p.z }; s.later(dur, () => { if (a.re === re) { a.re = null; a.cd[k] = Math.max(a.cd[k], s.t + s.cdOf(a, k) - dur); } }); return { cd: 0.4 / s.cdOf(a, k) }; };
const redo = (s: Sim, a: Actor, k: 'Q' | 'E') => { const r = a.re; if (!r || r.k !== k || r.until < s.t) return null; a.re = null; return r; };

export function castSix(s: Sim, a: Actor, k: 'Q' | 'W' | 'E' | 'R', c: Ctx): Out {
  const { ang, sin, cos, lv, A, rooted, here, at, dash } = c, ch = a.lo.char, n = (...v: number[]) => v[lv];
  if (ch === 6) {
    if (k === 'Q') { s.shoot(a, ang, { sp: 26, range: 9, r: 0.75, look: 'anchor', onHit: u => { s.hit(a, u, n(70, 105, 140, 175, 210) + A * 0.5, true, 'heavy'); s.onSkillHit(a, u); if (!u.alive) return; s.ev('rope', a, { tx: u.x, tz: u.z }); pull(s, u, a, 7.5); s.add(u, 'slow', 0.4, 1); } }); return {}; }
    if (k === 'W') { const z = zone(s, a, 'dome', here, 3.6, 3); fx(s, 'splash', here, { r: 3.6 }); s.later(2.95, () => { z.until = 0; fx(s, 'burst', z, { r: 4 }); s.area(a, u => dist(u, z) < 4 + u.radius, n(75, 115, 155, 195, 235) + A * 0.45 + a.maxHp * 0.03, undefined, 'heavy'); }); return { turn: false }; }
    if (k === 'E') { if (rooted) return false; fx(s, 'wave', a, { ang, r: 6.5 }); dash(6.5, 17, u => { s.hit(a, u, n(60, 90, 120, 150, 180) + A * 0.4, true); const q = (u.x - a.x) * cos - (u.z - a.z) * sin >= 0 ? 1 : -1; s.shove(u, cos * q, -sin * q, 2.4); s.add(u, 'slow', 0.3, 1); s.onSkillHit(a, u); return false; }); return {}; }
    const p = at(8); s.tele(a, 'circle', p, 0, 0, 4.6, 0.6); s.noise(p, '물 소리', a.team); s.later(0.6, () => { const z = zone(s, a, 'whirl', p, 4.6, 2.4, n(28, 42, 56) + A * 0.12); fx(s, 'splash', p, { r: 4.6 }); s.later(2.4, () => { z.until = 0; fx(s, 'burst', p, { r: 4.6 }); s.area(a, u => dist(u, p) < 4 + u.radius, n(130, 210, 290) + A * 0.6, u => s.add(u, 'stun', 1, 0.9), 'heavy'); }); }); return {};
  }
  if (ch === 7) {
    if (k === 'Q') { s.tele(a, 'cone', here, ang, 8.5, 0.38, 0.25); s.later(0.25, () => { if (!a.alive) return; fx(s, 'flash', a, { ang, r: 8.5 }); s.area(a, u => s.inArc(a, ang, 8.5, 0.38, u), n(75, 112, 149, 186, 223) + A * 0.62, u => { if (Math.cos(Math.atan2(a.x - u.x, a.z - u.z) - u.dir) > 0.2) { s.add(u, 'ash', 1, 1.2); s.add(u, 'slow', 0.3, 1.2); } }, 'light'); }); return {}; }
    if (k === 'W') { const p = at(8), old = s.zones.filter(z => z.look === 'frame' && z.src === a.uid); if (old.length > 1) old[0].until = 0; const z = zone(s, a, 'frame', p, 1.4, 20, n(70, 105, 140, 175, 210) + A * 0.45); z.ready = s.t + 0.6; fx(s, 'set', p, {}); return {}; }
    if (k === 'E') { if (rooted) return false; fx(s, 'smoke', a, { r: 1.4 }); dash(5, 22); s.add(a, 'smoke', 1, 0.9); s.add(a, 'haste', 0.25 + lv * 0.03, 1.8); a.atkAt = Math.max(a.atkAt, s.t + 0.5); return { turn: false }; }
    const p = at(11); s.tele(a, 'circle', p, 0, 0, 5, 1); s.add(a, 'slow', 0.5, 0.9); s.noise(p, '셔터 소리', a.team); s.later(1, () => { if (!a.alive) return; fx(s, 'group', p, { r: 5 }); s.area(a, u => dist(u, p) < 5 + u.radius, n(200, 310, 420) + A * 0.8, u => s.add(u, 'stun', 1, 1.1), 'heavy'); for (const m of s.mates(a)) if (dist(m, p) < 5) s.giveShield(m, n(110, 170, 230) + A * 0.5, 3.5); }); return {};
  }
  if (ch === 8) {
    if (k === 'Q') { let end: Vec = here, done = false; const pop = (p: Vec) => { if (done) return; done = true; const q = { x: p.x, z: p.z }; fx(s, 'shatter', q, { r: 2.3 }); s.breakGlass(q, 1.5); s.area(a, u => dist(u, q) < 2.3 + u.radius, n(80, 120, 160, 200, 240) + A * 0.62, undefined, 'light'); zone(s, a, 'shards', q, 2.3, 1.8, n(10, 14, 18, 22, 26) + A * 0.07); };
      s.shoot(a, ang, { sp: 24, range: Math.min(10, Math.max(3, c.d)), r: 0.6, look: 'bead', onHit: u => pop(u), onPass: p => { end = { x: p.x, z: p.z }; } }); s.later(Math.min(10, Math.max(3, c.d)) / 24 + 0.05, () => pop(end)); return {}; }
    if (k === 'W') { const v = n(80, 115, 150, 185, 220) + A * 0.5; s.giveShield(a, v, 2.5); fx(s, 'shell', a, { uid: a.uid, dur: 2.5 }); const end = s.t + 2.5; let done = false; const pop = () => { if (done || !a.alive) return; done = true; fx(s, 'shatter', a, { r: 3.6 }); s.area(a, u => dist(u, a) < 3.6 + u.radius, n(70, 105, 140, 175, 210) + A * 0.5, u => s.add(u, 'slow', 0.25, 1), 'cut'); }; for (let q = 0.1; q <= 2.5; q += 0.1) s.later(q, () => { if (!done && (a.shield <= 0 || s.t >= end - 0.06)) pop(); }); return { turn: false }; }
    if (k === 'E') { if (rooted) return false; for (let i = 0; i < 4; i++) s.later(i * 0.07, () => { if (a.alive) zone(s, a, 'slick', a, 1.5, 3); }); dash(5.5, 20); s.add(a, 'haste', 0.2 + lv * 0.03, 1.5); return { turn: false }; }
    s.tele(a, 'cone', here, ang, 10.5, 0.62, 0.35); s.noise(a, '유리 깨지는 소리', a.team); s.later(0.35, () => { if (!a.alive) return; const got = new Map<number, number>(), v = n(125, 195, 265) + A * 0.55, cut = (u: Unit) => { const q = got.get(u.uid) ?? 0; got.set(u.uid, q + 1); s.hit(a, u, v * (q ? 0.22 : 1), true, 'cut'); if (q < 2) s.onSkillHit(a, u); };
      for (let i = 0; i < 9; i++) { const an = ang - 0.58 + i * 0.145; let end: Vec = { x: a.x, z: a.z }; s.shoot(a, an, { sp: 30, range: 10.5, r: 0.45, look: 'pane', pierce: true, onHit: cut, onPass: p => { end = { x: p.x, z: p.z }; } }); s.later(0.6, () => { if (a.alive) s.shoot(a, Math.atan2(a.x - end.x, a.z - end.z), { from: end, sp: 30, range: dist(end, a), r: 0.45, look: 'pane', pierce: true, onHit: cut }); }); } }); return {};
  }
  if (ch === 9) {
    if (k === 'Q') { const r = redo(s, a, 'Q'), w = r ? 1.25 : 0.8, L = r ? 4.6 : 4; if (!rooted) dash(1.6, 16); fx(s, 'fan', a, { ang, r: L, w }); s.later(0.12, () => a.alive && s.area(a, u => s.inArc(a, ang, L, w, u), (n(58, 88, 118, 148, 178) + A * 0.5) * (r ? 1.15 : 1), undefined, 'cut')); a.atkAt = Math.min(a.atkAt, s.t + 0.15); return r ? {} : again(s, a, 'Q', 3, here); }
    if (k === 'W') { fx(s, 'twirl', a, { uid: a.uid, r: 3.2, dur: 1.2 }); s.add(a, 'dr', 0.3, 1.2); for (let q = 0; q < 1.2; q += 0.1) s.later(q, () => { if (a.alive) for (const p of s.projs) if (p.team !== a.team && dist(p, a) < 2.8) { p.left = 0; s.ev('spark', p); } }); for (let i = 0; i < 4; i++) s.later(0.1 + i * 0.35, () => a.alive && s.area(a, u => dist(u, a) < 3.2 + u.radius, n(26, 39, 52, 65, 78) + A * 0.22, undefined, 'cut')); return { turn: false }; }
    if (k === 'E') { if (rooted) return false; let got = false; dash(5.5, 19, u => { s.hit(a, u, n(45, 70, 95, 120, 145) + A * 0.4, true, 'cut'); s.onSkillHit(a, u); if (!got) { got = true; a.cd.E -= Math.max(0, a.cd.E - s.t) * 0.5; } return false; }); return {}; }
    s.noise(a, '박수 소리', a.team); s.add(a, 'haste', 0.3, 3); s.add(a, 'dr', 0.15, 3); const z = zone(s, a, 'stage', a, 4, 3, n(24, 36, 48) + A * 0.13); z.follow = 1; s.later(3, () => { z.until = 0; if (!a.alive) return; fx(s, 'finale', a, { r: 4.6 }); s.area(a, u => dist(u, a) < 4.6 + u.radius, n(130, 205, 280) + A * 0.65, u => s.add(u, 'slow', 0.4, 1.2), 'cut'); }); return { turn: false };
  }
  if (ch === 10) {
    if (k === 'Q') { const v = n(17, 25, 33, 41, 49) + A * 0.13, swarm = (u: Unit, hop: boolean) => { fx(s, 'swarm', u, { uid: u.uid, dur: 2.4 }); s.onSkillHit(a, u); for (let i = 0; i < 5; i++) s.later(0.1 + i * 0.55, () => u.alive && sting(s, a, u, v)); if (hop) s.later(1.2, () => { let t: Unit | null = null, b = 6; for (const o of s.foes(a.team)) if (o !== u && dist(o, u) < b) { b = dist(o, u); t = o; } if (t) swarm(t, false); }); };
      s.shoot(a, ang, { sp: 21, range: 10, r: 0.8, look: 'bee', onHit: u => { s.hit(a, u, n(38, 58, 78, 98, 118) + A * 0.3, true, 'sting'); swarm(u, true); } }); return {}; }
    if (k === 'W') { const p = at(8.5); s.tele(a, 'circle', p, 0, 0, 3, 0.3); s.later(0.3, () => { fx(s, 'honey', p, { r: 3 }); zone(s, a, 'honey', p, 3, 4, n(11, 15, 19, 23, 27) + A * 0.1); s.area(a, u => dist(u, p) < 3 + u.radius, n(45, 70, 95, 120, 145) + A * 0.3); }); return {}; }
    if (k === 'E') { fx(s, 'puff', a, { ang, r: 6 }); s.area(a, u => s.inArc(a, ang, 6, 0.6, u), n(40, 60, 80, 100, 120) + A * 0.25, u => { s.add(u, 'ash', 1, 1.6); s.add(u, 'slow', 0.3, 1.6); }); for (const m of s.mates(a)) if (m === a || s.inArc(a, ang, 6, 0.6, m)) s.add(m, 'haste', 0.3, 2); return {}; }
    const p = s.world.nearestOpen(at(7)); fx(s, 'hive', p, { r: 5.5 }); s.noise(p, '벌 소리', a.team); zone(s, a, 'hive', p, 5.5, 5, n(32, 48, 64) + A * 0.18); return {};
  }
  // 한시진
  if (k === 'Q') { s.tele(a, 'line', here, ang, 5.6, 1.1, 0.18); s.later(0.18, () => { if (!a.alive) return; fx(s, 'thrust', a, { ang, r: 5.6 }); if (s.area(a, u => s.inLine(a, ang, 5.6, 1.1, u), n(66, 99, 132, 165, 198) + A * 0.58, undefined, 'cut')) a.cd.E -= 1.5; }); return {}; }
  if (k === 'W') { const p = at(7.5); s.tele(a, 'circle', p, 0, 0, 1.9, 0.7); s.later(0.7, () => { fx(s, 'stopw', p, { r: 1.9 }); s.area(a, u => dist(u, p) < 1.9 + u.radius, n(60, 92, 124, 156, 188) + A * 0.45, u => s.add(u, 'stun', 1, 0.8), 'heavy'); }); return {}; }
  if (k === 'E') { if (rooted) return false; const r = redo(s, a, 'E'), v = n(50, 75, 100, 125, 150) + A * 0.42, cut = () => { fx(s, 'gear', a, { r: 2.6 }); s.area(a, u => dist(u, a) < 2.6 + u.radius, v, undefined, 'cut'); }; if (r) { const p = s.world.nearestOpen(r); s.ev('blink', a); a.x = p.x; a.z = p.z; a.path = []; a.dash = null; s.ev('blink', a); cut(); return { turn: false }; } dash(5.5, 24); s.later(0.24, () => a.alive && cut()); return again(s, a, 'E', 4, here); }
  let t: Unit | null = null, b = 9; for (const u of s.foes(a.team)) if (s.vis[a.team].has(u.uid) && s.inLine(a, ang, 7, 1.8, u) && dist(u, a) < b) { b = dist(u, a); t = u; } if (!t) return false; const u = t, g = { uid: u.uid, sum: 0 }; (a.debts ??= []).push(g); fx(s, 'doom', u, { uid: u.uid, dur: 2.5 }); s.noise(u, '초침 소리', a.team); s.add(u, 'reveal', 1, 2.5);
  s.later(2.5, () => { a.debts = a.debts!.filter(q => q !== g); if (!u.alive) return; fx(s, 'midnight', u, { r: 2.4 }); s.hit(a, u, n(150, 235, 320) + A * 0.65 + Math.min(g.sum * n(0.18, 0.22, 0.26), 500), true, 'heavy'); s.onSkillHit(a, u); }); return {};
}

/** 새 무기 열두 가지의 D 스킬 */
export function weaponSix(s: Sim, a: Actor, w: number, c: Ctx): Out {
  const { ang, sin, cos, A, here, at } = c, dm = (b: number, r: number) => b + a.level * 9 + A * r;
  if (w === 12) { s.ev('slam', a, { r: 3.6 }); s.add(a, 'dr', 0.25, 2); s.area(a, u => dist(u, a) < 3.6 + u.radius, dm(45, 0.4), u => s.add(u, 'root', 1, 1), 'heavy'); return { turn: false }; }
  if (w === 13) s.shoot(a, ang, { sp: 38, range: 12, r: 0.55, look: 'harpoon', onHit: u => { s.hit(a, u, dm(70, 0.65), true, 'heavy'); s.add(u, 'slow', 0.4, 1.8); s.add(u, 'reveal', 1, 3); s.onSkillHit(a, u); } });
  if (w === 14) for (const i of [0, 1, 2]) s.later(0.1 + i * 0.28, () => { if (!a.alive) return; const an = a.dir; fx(s, 'flash', a, { ang: an, r: 7.5 }); s.area(a, u => s.inArc(a, an, 7.5, 0.35, u), dm(8, 0.24), undefined, 'light'); });
  if (w === 15) { fx(s, 'shadow', a, { ang, r: 8 }); s.area(a, u => s.inLine(a, ang, 8, 2.4, u), dm(55, 0.5), u => { s.shove(u, sin, cos, 2.8); s.add(u, 'slow', 0.3, 1.2); }); }
  if (w === 16) { s.ev('embers', a, { ang }); s.area(a, u => s.inArc(a, ang, 6.5, 0.42, u), dm(50, 0.5), u => { for (const q of [1, 2, 3]) s.later(q, () => { if (u.alive) s.hit(a, u, dm(4, 0.08), true, 'burn'); }); }, 'burn'); }
  if (w === 17) { const p = at(9); s.tele(a, 'circle', p, 0, 0, 2.6, 0.4); for (let i = 0; i < 5; i++) { const q = { x: p.x + Math.sin(i * 1.257) * 1.3, z: p.z + Math.cos(i * 1.257) * 1.3 }; s.later(0.4 + i * 0.13, () => { fx(s, 'shatter', q, { r: 1.5 }); s.area(a, u => dist(u, q) < 1.5 + u.radius, dm(4, 0.2), undefined, 'light'); }); } }
  if (w === 18) { const v = dm(28, 0.35); let end: Vec = here; s.shoot(a, ang, { sp: 24, range: 7.5, r: 0.8, look: 'fan', pierce: true, onHit: u => { s.hit(a, u, v, true, 'cut'); s.onSkillHit(a, u); }, onPass: p => { end = { x: p.x, z: p.z }; } }); s.later(0.38, () => { if (a.alive) s.shoot(a, Math.atan2(a.x - end.x, a.z - end.z), { from: end, sp: 24, range: dist(end, a) + 0.5, r: 0.8, look: 'fan', pierce: true, onHit: u => { s.hit(a, u, v, true, 'cut'); s.onSkillHit(a, u); } }); }); }
  if (w === 19) { const t = [...s.foes(a.team)].filter(u => s.vis[a.team].has(u.uid) && dist(u, a) < 8 + u.radius).sort((x, y) => dist(x, a) - dist(y, a)).slice(0, 3); if (!t.length) return false; for (let i = 0; i < 3; i++) s.later(i * 0.15, () => { const u = t[i % t.length]; if (a.alive && u.alive) s.shoot(a, Math.atan2(u.x - a.x, u.z - a.z), { sp: 16, range: 99, r: 0.5, look: 'wisp', homing: u.uid, onHit: v => { s.hit(a, v, dm(8, 0.24), true, 'burn'); s.heal(a, 14 + a.maxHp * 0.012); s.onSkillHit(a, v); } }); }); return { turn: false }; }
  if (w === 20) { fx(s, 'smoke', a, { r: 4 }); for (const m of s.mates(a)) if (dist(m, a) < 4) s.add(m, 'smoke', 1, 1.2); for (const u of s.foes(a.team)) if (dist(u, a) < 4 + u.radius) { s.add(u, 'ash', 1, 2); s.add(u, 'slow', 0.25, 1.2); } return { turn: false }; }
  if (w === 21) { const o = s.mates(a).filter(m => m !== a && dist(m, a) < 9).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]; for (const m of o ? [a, o] : [a]) { s.heal(m, dm(50, 0.35) * (o ? 1 : 1.2)); m.st = m.st.filter(q => q.k !== 'slow'); fx(s, 'cure', m, { uid: m.uid }); } return { turn: false }; }
  if (w === 22) for (const i of [0, 1, 2]) s.later(0.06 + i * 0.16, () => { if (!a.alive) return; fx(s, 'thrust', a, { ang, r: 4.2 }); s.area(a, u => s.inLine(a, ang, 4.2, 1.4, u), dm(2, 0.2) * (i === 2 ? 1.8 : 1), undefined, 'cut'); });
  if (w === 23) { s.add(a, 'slow', 0.25, 1.5); for (let i = 0; i < 5; i++) s.later(0.1 + i * 0.3, () => { if (!a.alive) return; const an = a.dir; fx(s, 'saw', a, { ang: an }); const n = s.area(a, u => s.inArc(a, an, 3.8, 0.7, u), dm(2, 0.17), undefined, 'cut'); if (n) s.heal(a, 10 + a.maxHp * 0.01); }); }
  return {};
}

/** 바닥에 남는 스킬. 0.25초마다 부른다 */
export function zoneSix(s: Sim, z: Zone) {
  const a = s.actors.find(x => x.uid === z.src); if (!a || z.until <= s.t) return; const v = z.dmg ?? 0, foes = (r = z.r) => [...s.foes(z.team)].filter(u => dist(u, z) < r + u.radius * 0.6), beat = s.tick % 10 === 0;
  if (z.look === 'dome') { for (const u of foes()) s.add(u, 'slow', 0.35, 0.4); for (const m of s.mates(a)) if (dist(m, z) < z.r) s.add(m, 'dr', 0.22, 0.4); }
  if (z.look === 'whirl') for (const u of foes()) { pull(s, u, z, 0.7, 0.8); s.add(u, 'slow', 0.35, 0.4); if (beat) s.hit(a, u, v, true); }
  if (z.look === 'frame' && s.t >= (z.ready ?? 0)) { const u = foes(1.2).find(q => !(q.kind === 'actor' && (q as Actor).down)); if (u) { z.until = 0; fx(s, 'photo', z, { uid: u.uid }); s.hit(a, u, v, true, 'light'); s.add(u, 'root', 1, 0.9); s.onSkillHit(a, u); } }
  if (z.look === 'shards' && beat) for (const u of foes()) s.hit(a, u, v, true, 'cut'); if (z.look === 'slick') for (const u of foes()) s.add(u, 'slow', 0.35, 0.5);
  if (z.look === 'stage') { if (!a.alive || a.down) { z.until = 0; return; } if (beat) for (const u of foes()) { s.hit(a, u, v, true, 'cut'); if (s.tick % 30 === 0) s.onSkillHit(a, u); } }
  if (z.look === 'honey') { for (const u of foes()) s.add(u, 'slow', 0.5, 0.4); if (beat) for (const m of s.mates(a)) if (dist(m, z) < z.r) s.heal(m, v); }
  if (z.look === 'hive') { for (const m of s.mates(a)) if (dist(m, z) < z.r) s.add(m, 'dr', 0.15, 0.4); if (beat) for (const u of foes().sort((p, q) => dist(p, z) - dist(q, z)).slice(0, 3)) { fx(s, 'bees', z, { tx: +u.x.toFixed(1), tz: +u.z.toFixed(1) }); sting(s, a, u, v); if (s.tick % 40 === 0) s.onSkillHit(a, u); } }
}

type C = (k: Key, x?: number) => boolean;
/** 봇이 새 여섯 명의 스킬을 쓰는 순서. 무엇이든 썼으면 true */
export function botSix(s: Sim, a: Actor, u: Unit, q: number, foe: boolean, ult: boolean, c: C, aim: (k: Key, p: Vec) => boolean): boolean {
  const ch = a.lo.char, hurt = a.hp / a.maxHp, weak = u.hp / u.maxHp, re = a.re && a.re.until > s.t ? a.re : null, away = { x: a.x * 2 - u.x, z: a.z * 2 - u.z };
  if (ch === 6) return (ult && q < 8.5 && c('R', 0.7)) || (foe && q > 3 && q < 8.5 && c('Q', q / 26)) || (q < 3.4 && c('W')) || (foe && q > 3.5 && q < 7 && c('E', 0.2)) || (q < 8.5 && !foe && c('Q', q / 26));
  if (ch === 7) return (ult && q < 11 && c('R', 1)) || (foe && q < 3.5 && aim('E', away)) || (q < 8 && c('Q', 0.25)) || (foe && q < 7.5 && c('W', 0.6));
  if (ch === 8) return (ult && q < 9 && c('R', 0.5)) || (foe && q < 3 && aim('E', away)) || (q < 10 && c('Q', q / 24)) || (foe && (q < 3.6 || hurt < 0.5) && c('W'));
  if (ch === 9) return (ult && q < 3.5 && c('R')) || (q < 4 && c('Q', 0.12)) || (foe && q > 3 && q < 6 && c('E', 0.2)) || (q < 3 && a.cd.Q > s.t && c('W'));
  if (ch === 10) { const m = s.mates(a).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0] ?? a; return (ult && q < 8 && c('R')) || (foe && m.hp / m.maxHp < 0.6 && dist(m, a) < 8.5 && aim('W', m)) || (q < 9.5 && c('Q', q / 21)) || (foe && q < 4.5 && c('E')) || (foe && q < 8.5 && c('W', 0.3)); }
  if (re && re.k === 'E') { if (hurt < 0.35 || (dist(re, u) < 2.6 && q > 3)) return c('E'); }
  return (foe && (weak < 0.65 || hurt < 0.6) && q < 6.5 && c('R')) || (q < 5.4 && c('Q', 0.18)) || (foe && q > 2.5 && q < 6 && !re && c('E')) || (q < 7 && foe && c('W', 0.7));
}
/** 불리할 때 거리를 벌리는 스킬 */
export function fleeSix(s: Sim, a: Actor, u: Unit, q: number, c: C, away: (k: Key) => boolean): boolean {
  const ch = a.lo.char; if (a.re?.k === 'E' && a.re.until > s.t && dist(a.re, u) > q + 2) return away('E');
  return (ch === 6 && q < 6 && ((q < 3.6 && c('W')) || away('E'))) || (ch === 7 && q < 8 && (away('E') || c('Q'))) || (ch === 8 && q < 7 && (away('E') || (q < 3.5 && c('W')))) || (ch === 9 && q < 6 && ((!a.re && away('E')) || (q < 3 && c('W')))) || (ch === 10 && q < 7 && ((q < 6 && c('E')) || c('W'))) || (ch === 11 && q < 7 && ((!a.re && away('E')) || c('W', 0.7))) || (a.lo.weapon === 20 && q < 4 && c('D'));
}
const REACH = [3.4, 11, 7, 7.5, 6, 8.8, 7, 7.5, 0, 9, 4, 3.4];
export const botWeapon = (a: Actor, q: number, c: C) => { if (a.lo.weapon > 79) return q < reachFifty(a.lo.weapon) && !(saveFifty(a.lo.weapon) && a.hp / a.maxHp > 0.75) && c('D', leadFifty(a.lo.weapon)); if (a.lo.weapon > 59) return q < reachTri(a.lo.weapon) && !(a.lo.weapon === 67 && a.hp / a.maxHp > 0.7) && c('D', leadTri(a.lo.weapon)); if (a.lo.weapon > 39) return q < reachTen(a.lo.weapon) && !(a.lo.weapon === 41 && a.hp / a.maxHp > 0.7) && c('D', leadTen(a.lo.weapon)); if (a.lo.weapon > 23) return q < reachEight(a.lo.weapon) && c('D', a.lo.weapon === 26 ? q / 34 : a.lo.weapon === 34 ? 0.45 : 0.2); const w = a.lo.weapon - 12; if (w === 9 && a.hp / a.maxHp > 0.7) return false; return w >= 0 && q < REACH[w] && c('D', w === 1 ? q / 38 : w === 5 ? 0.6 : 0.15); };
