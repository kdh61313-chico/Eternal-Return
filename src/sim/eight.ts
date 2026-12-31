// 1.8에서 온 여덟 명: 타데오(열쇠공), 파루크(불꽃 기술자), 치요(연 장인), 툰데(제빵사), 아누크(얼음 장수), 파르빈(인형사), 카지미르(도박사), 텐진(산악 안내인)
import type { Actor, Beast, Sim, Unit, Zone } from './sim.ts'; import type { Key } from './data.ts'; import { dist, type Vec } from './world.ts'; import type { Ctx } from './six.ts';
type Out = false | { cd?: number; turn?: boolean };
const big = (u: Unit) => u.kind === 'beast' && (u as Beast).type >= 3;
const fx = (s: Sim, l: string, p: Vec, o: object = {}) => s.ev('fxq', p, { l, ...o });
const zone = (s: Sim, a: Actor, look: Zone['look'], p: Vec, r: number, dur: number, dmg = 0): Zone => { const z: Zone = { id: s.uid++, look, x: p.x, z: p.z, r, until: s.t + dur, team: a.team, src: a.uid, dmg }; s.zones.push(z); return z; };
const mine = (s: Sim, a: Actor, look: Zone['look']) => s.zones.filter(z => z.look === look && z.src === a.uid && z.until > s.t);
const to = (p: Vec, q: Vec) => Math.atan2(q.x - p.x, q.z - p.z);
const pull = (s: Sim, u: Unit, q: Vec, len: number, stop: number) => { if (big(u)) return; for (let i = 0; i < len; i += 0.4) { const L = dist(u, q); if (L < stop) break; s.world.move(u, (q.x - u.x) / L * 0.4, (q.z - u.z) / L * 0.4); } };
const warp = (s: Sim, a: Actor, p: Vec) => { s.ev('blink', a); a.x = p.x; a.z = p.z; a.path = []; a.order = { t: 'none' }; a.dash = null; s.ev('blink', a); };
/** 카지미르의 다음 눈. 처음 볼 때 한 번 굴린다 */
export const diceOf = (s: Sim, a: Actor) => a.dice ??= 1 + s.rng.int(6);
const reroll = (s: Sim, a: Actor) => { const v = diceOf(s, a); a.dice = 1 + s.rng.int(6); return v; };
const bread = (s: Sim, a: Actor, p: Vec, v: number) => { const old = mine(s, a, 'bread'); if (old.length > 5) old[0].until = 0; const z = zone(s, a, 'bread', s.world.nearestOpen(p), 0.9, 14, v); z.ready = s.t + 0.5; };
/** 심어 둔 폭죽을 터뜨린다. 가까운 폭죽은 잇따라 터진다 */
function light(s: Sim, a: Actor, p: Vec, r: number) { for (const z of mine(s, a, 'squib')) if (!z.used && dist(z, p) < r) { z.used = true; s.later(0.14, () => { z.until = 0; if (!a.alive) return; fx(s, 'bloom', z, { r: 3 }); s.area(a, u => dist(u, z) < 2.8 + u.radius, z.dmg ?? 0, u => s.add(u, 'slow', 0.35, 1.2), 'burn'); light(s, a, z, 4.5); }); } }

export function markEight(s: Sim, a: Actor, u: Unit) {
  const c = a.lo.char; if (c !== 12 && c !== 16) return; const m = a.marks ??= new Map(), o = m.get(u.uid), n = o && o.t > s.t ? o.n + 1 : 1;
  if (c === 12) { m.set(u.uid, { n: 1, t: s.t + 5 }); return; }
  m.set(u.uid, { n: n >= 3 ? 0 : n, t: s.t + 6 }); if (n >= 3 && u.alive) { fx(s, 'frost', u, { r: 1.8 }); s.add(u, 'stun', 1, 0.7); s.hit(a, u, 20 + a.level * 5, true, 'light'); }
}
/** 기본 공격이 맞았을 때 */
export function basicEight(s: Sim, a: Actor, u: Unit) {
  const c = a.lo.char, A = a.stats.atk;
  if (c === 12) { const o = a.marks?.get(u.uid); if (o && o.t > s.t && o.n) { a.marks!.delete(u.uid); fx(s, 'unlock', u, {}); s.hit(a, u, 18 + a.level * 5 + A * 0.25, true, 'heavy'); s.add(a, 'haste', 0.2, 1.5); a.cd.E -= 1; } }
  if (c === 14 && mine(s, a, 'kite').some(z => dist(z, u) < 8)) s.hit(a, u, 6 + a.level * 2 + A * 0.12, true, 'cut');
  if (c === 18 && diceOf(s, a) === 1) reroll(s, a);
}
/** 받는 피해 보정: 텐진은 하켄 곁에서 단단하다 */
export const nearPiton = (s: Sim, a: Actor) => a.lo.char === 19 && s.zones.some(z => z.look === 'piton' && z.src === a.uid && dist(z, a) < 4);

export function castEight(s: Sim, a: Actor, k: 'Q' | 'W' | 'E' | 'R', c: Ctx): Out {
  const { ang, sin, cos, lv, A, rooted, here, at, dash } = c, ch = a.lo.char, n = (...v: number[]) => v[lv];
  if (ch === 12) {
    if (k === 'Q') { s.shoot(a, ang, { sp: 27, range: 9, r: 0.65, look: 'lock', onHit: u => { const o = a.marks?.get(u.uid), had = !!o && o.t > s.t && o.n > 0; s.hit(a, u, n(72, 106, 140, 174, 208) + A * 0.55, true, 'heavy'); s.add(u, had ? 'root' : 'slow', had ? 1 : 0.3, had ? 1 : 1.4); fx(s, 'lock', u, { uid: u.uid }); s.onSkillHit(a, u); } }); return {}; }
    if (k === 'W') { fx(s, 'latch', a, { ang, r: 3.8 }); s.giveShield(a, n(70, 105, 140, 175, 210) + A * 0.35, 3); s.area(a, u => s.inArc(a, ang, 3.8, 0.9, u), n(55, 85, 115, 145, 175) + A * 0.45, u => s.shove(u, sin, cos, 2.2), 'heavy'); return {}; }
    if (k === 'E') { if (rooted) return false; for (const z of mine(s, a, 'door')) z.until = 0; dash(6.5, 21); a.doorAt = s.t + 1.4; s.later(0.36, () => { if (!a.alive || dist(a, here) < 2) return; const p = zone(s, a, 'door', here, 1, 7), q = zone(s, a, 'door', a, 1, 7); p.pair = q.id; q.pair = p.id; s.noise(a, '문 여는 소리', a.team); }); return {}; }
    const p = at(9); s.tele(a, 'circle', p, 0, 0, 4.6, 0.75); s.noise(p, '자물쇠 소리', a.team); s.later(0.75, () => { if (!a.alive) return; const z = zone(s, a, 'vault', p, 4.6, 2.6); z.held = []; fx(s, 'vault', p, { r: 4.6 }); s.area(a, u => dist(u, p) < 4.6 + u.radius * 0.5, n(110, 175, 240) + A * 0.5, u => { if (!big(u)) z.held!.push(u.uid); }, 'heavy'); s.later(2.55, () => { fx(s, 'latch', p, { ang: 0, r: 4 }); s.area(a, u => dist(u, p) < 4.8 + u.radius, n(80, 130, 180) + A * 0.35, undefined, 'heavy'); }); }); return {};
  }
  if (ch === 13) {
    const boom = (p: Vec, r: number, v: number) => { const q = { x: p.x, z: p.z }; fx(s, 'bloom', q, { r }); s.area(a, u => dist(u, q) < r + u.radius, v, undefined, 'burn'); light(s, a, q, r + 1.2); };
    if (k === 'Q') { const L = Math.min(11, Math.max(3.5, c.d)); let end: Vec = here, done = false; const pop = (p: Vec) => { if (done) return; done = true; boom(p, 2.2, n(78, 116, 154, 192, 230) + A * 0.62); }; s.shoot(a, ang, { sp: 23, range: L, r: 0.6, look: 'rocket', onHit: u => pop(u), onPass: p => { end = { x: p.x, z: p.z }; } }); s.later(L / 23 + 0.05, () => pop(end)); return {}; }
    if (k === 'W') { const p = at(9), old = mine(s, a, 'squib'); if (old.length > 2) old[0].until = 0; fx(s, 'set', p, {}); zone(s, a, 'squib', p, 1.1, 15, n(70, 106, 142, 178, 214) + A * 0.48); return {}; }
    if (k === 'E') { if (rooted) return false; boom(here, 2.6, n(50, 75, 100, 125, 150) + A * 0.35); dash(6, 23); s.add(a, 'haste', 0.2 + lv * 0.02, 1.4); return { turn: false }; }
    const p = at(12); s.tele(a, 'circle', p, 0, 0, 5.4, 0.9); s.noise(p, '불꽃 소리', a.team); const v = n(82, 126, 170) + A * 0.34; for (let i = 0; i < 9; i++) { const g = i * 2.4, R = i ? 3.9 * Math.sqrt(i / 8) : 0, q = { x: p.x + Math.sin(g) * R, z: p.z + Math.cos(g) * R }; s.later(0.9 + i * 0.2, () => { if (a.alive) boom(q, 2.3, v); }); } return {};
  }
  if (ch === 14) {
    const kite = mine(s, a, 'kite')[0];
    if (k === 'Q') { const v = n(72, 106, 140, 174, 208) + A * 0.58; s.shoot(a, ang, { sp: 34, range: 9.5, r: 0.5, look: 'string', pierce: true, onHit: u => { s.hit(a, u, v, true, 'cut'); s.onSkillHit(a, u); } }); if (kite && dist(kite, a) < 16) { const g = to(a, kite), L = dist(a, kite); fx(s, 'cord', a, { tx: +kite.x.toFixed(1), tz: +kite.z.toFixed(1) }); s.later(0.12, () => a.alive && s.area(a, u => s.inLine(here as Actor, g, L, 1.2, u), v * 0.7, u => s.add(u, 'slow', 0.3, 1), 'cut')); } return {}; }
    if (k === 'W') { if (kite) kite.until = 0; const z = zone(s, a, 'kite', at(10), 6, 8, n(12, 18, 24, 30, 36) + A * 0.08); z.see = 9; fx(s, 'gale', z, { ang, r: 3 }); return {}; }
    if (k === 'E') { if (rooted) return false; const g = kite && dist(kite, a) < 16 ? kite : null; if (g) { const G = to(a, g), L = Math.min(13, dist(a, g)); a.dash = { dx: Math.sin(G), dz: Math.cos(G), left: L, sp: 26, hits: new Set(), ghost: true }; a.dir = G; g.until = Math.min(g.until, s.t + 1.5); } else dash(4.6, 20); s.add(a, 'haste', 0.2 + lv * 0.02, 1.6); fx(s, 'gale', a, { ang, r: 2 }); return { turn: !g }; }
    s.tele(a, 'line', here, ang, 13, 3.4, 0.55); s.noise(a, '바람 소리', a.team); const got = new Set<number>(), v = n(170, 265, 360) + A * 0.8; for (let i = 0; i < 6; i++) s.later(0.55 + i * 0.09, () => { if (!a.alive) return; const p = { x: here.x + sin * (i * 2.2 + 1.4), z: here.z + cos * (i * 2.2 + 1.4) }; fx(s, 'gale', p, { ang, r: 3.4 }); for (const u of [...s.foes(a.team)]) if (!got.has(u.uid) && dist(u, p) < 2.3 + u.radius) { got.add(u.uid); s.hit(a, u, v, true, 'cut'); if (u.alive) { s.shove(u, sin, cos, 4.5); s.add(u, 'slow', 0.45, 1.6); } s.onSkillHit(a, u); } }); return {};
  }
  if (ch === 15) {
    const heal = n(38, 54, 70, 86, 102) + a.maxHp * 0.022;
    if (k === 'Q') { s.tele(a, 'cone', here, ang, 4.2, 0.8, 0.22); s.later(0.22, () => { if (!a.alive) return; fx(s, 'dough', a, { ang, r: 4.2 }); if (s.area(a, u => s.inArc(a, ang, 4.2, 0.8, u), n(68, 100, 132, 164, 196) + A * 0.5 + a.maxHp * 0.02, u => s.add(u, 'slow', 0.35, 1.3), 'heavy')) a.cd.W -= 1.5; }); return {}; }
    if (k === 'W') { const p = at(6.5); for (const i of [-1, 0, 1]) bread(s, a, { x: p.x + cos * i * 1.9, z: p.z - sin * i * 1.9 }, heal); fx(s, 'steam', p, { r: 2.4 }); return {}; }
    if (k === 'E') { if (rooted) return false; for (let i = 0; i < 4; i++) s.later(i * 0.1, () => { if (a.alive) zone(s, a, 'flour', a, 1.7, 3); }); dash(6, 17, u => { s.hit(a, u, n(55, 82, 109, 136, 163) + A * 0.4, true, 'heavy'); s.shove(u, sin, cos, 1.6); s.add(u, 'slow', 0.3, 1.2); s.onSkillHit(a, u); return false; }); return {}; }
    s.noise(a, '화덕 소리', a.team); const z = zone(s, a, 'oven', here, 5, 5, n(26, 40, 54) + A * 0.13); fx(s, 'steam', here, { r: 5 }); s.later(4.9, () => { if (!a.alive) return; for (let i = 0; i < 3; i++) bread(s, a, { x: z.x + Math.sin(i * 2.1) * 2.6, z: z.z + Math.cos(i * 2.1) * 2.6 }, (38 + a.sk.W * 14) + a.maxHp * 0.022); }); return { turn: false };
  }
  if (ch === 16) {
    if (k === 'Q') { for (const i of [0, 1]) s.later(0.12 + i * 0.26, () => { if (!a.alive) return; fx(s, 'icecut', a, { ang, r: 4.6, f: i }); s.area(a, u => s.inLine(a, ang, 4.6, 1.9, u), n(38, 56, 74, 92, 110) + A * 0.32, undefined, 'cut'); }); return {}; }
    if (k === 'W') { const p = at(6), v = n(45, 68, 91, 114, 137) + A * 0.3; fx(s, 'frost', p, { r: 3 }); for (let i = -2; i <= 2; i++) { const z = zone(s, a, 'icewall', { x: p.x + cos * i * 1.35, z: p.z - sin * i * 1.35 }, 0.95, (3 + lv * 0.25) * (s.alone ? 0.65 : 1)); z.face = ang; } s.area(a, u => { const x = u.x - p.x, q = u.z - p.z; return Math.abs(x * cos - q * sin) < 3.4 && Math.abs(x * sin + q * cos) < 1.1 + u.radius; }, v, u => s.shove(u, sin, cos, 1.6), 'light'); return {}; }
    if (k === 'E') { if (rooted) return false; for (let i = 0; i < 5; i++) s.later(i * 0.07, () => { if (a.alive) zone(s, a, 'slick', a, 1.4, 2.6); }); let hit = false; dash(7, 20, u => { if (hit) return true; hit = true; s.hit(a, u, n(60, 90, 120, 150, 180) + A * 0.45, true, 'heavy'); s.shove(u, sin, cos, 3); s.onSkillHit(a, u); return true; }); return {}; }
    const p = at(8); s.tele(a, 'circle', p, 0, 0, 4.4, 0.8); s.noise(p, '얼음 갈라지는 소리', a.team); s.later(0.8, () => { if (!a.alive) return; fx(s, 'berg', p, { r: 4.4 }); s.area(a, u => dist(u, p) < 4.4 + u.radius, n(170, 265, 360) + A * 0.75, u => s.add(u, 'stun', 1, 1.1), 'heavy'); zone(s, a, 'slick', p, 4.4, 3.5); }); return {};
  }
  if (ch === 17) {
    const doll = mine(s, a, 'doll')[0];
    if (k === 'Q') { const p = { x: a.x + sin * Math.max(4, Math.min(c.d, 9)), z: a.z + cos * Math.max(4, Math.min(c.d, 9)) }, v = n(66, 98, 130, 162, 194) + A * 0.52, got = new Set<number>(), go = (from: Vec, g: number, L: number) => s.shoot(a, g, { from, sp: 27, range: L, r: 0.6, look: 'marion', pierce: true, onHit: u => { s.hit(a, u, v * (got.has(u.uid) ? 0.6 : 1), true, 'cut'); if (got.has(u.uid)) s.add(u, 'root', 1, 0.7); got.add(u.uid); s.onSkillHit(a, u); } }); go(here, ang, 9); if (doll && dist(doll, a) < 18) go({ x: doll.x, z: doll.z }, to(doll, p), 9); return {}; }
    if (k === 'W') { if (doll) doll.until = 0; const z = zone(s, a, 'doll', s.world.nearestOpen(at(8)), 5.5, 12, n(24, 34, 44, 54, 64) + A * 0.2); fx(s, 'curtain', z, { r: 1.6 }); return {}; }
    if (k === 'E') { if (rooted) return false; if (!doll || dist(doll, a) > 16) { dash(4.6, 21); return {}; } const p = { x: doll.x, z: doll.z }; doll.x = a.x; doll.z = a.z; warp(s, a, s.world.nearestOpen(p)); fx(s, 'curtain', a, { r: 2.6 }); s.area(a, u => dist(u, a) < 2.6 + u.radius, n(45, 70, 95, 120, 145) + A * 0.35, undefined, 'cut'); s.giveShield(a, n(40, 60, 80, 100, 120) + A * 0.25, 2); return { turn: false }; }
    const p = at(9); s.tele(a, 'circle', p, 0, 0, 4.8, 0.6); s.noise(p, '오르골 소리', a.team); s.later(0.6, () => { if (!a.alive) return; const z = zone(s, a, 'troupe', p, 4.8, 3.6, n(30, 46, 62) + A * 0.15); s.later(3.6, () => { z.until = 0; if (!a.alive) return; fx(s, 'curtain', p, { r: 4.8 }); s.area(a, u => dist(u, p) < 4.8 + u.radius, n(100, 160, 220) + A * 0.45, u => s.add(u, 'root', 1, 1.1), 'cut'); }); }); return {};
  }
  if (ch === 18) {
    if (k === 'Q') { const d = reroll(s, a); fx(s, 'roll', a, { uid: a.uid, n: d }); s.shoot(a, ang, { sp: 28, range: 10, r: 0.6, look: 'die', onHit: u => { fx(s, 'pips', u, { n: d }); s.hit(a, u, (n(80, 118, 156, 194, 232) + A * 0.62) * (0.64 + d * 0.12), true, d > 4 ? 'heavy' : 'light'); if (d === 6) s.add(u, 'stun', 1, 0.9); s.onSkillHit(a, u); } }); return {}; }
    if (k === 'W') { const d = reroll(s, a); fx(s, 'roll', a, { uid: a.uid, n: d }); s.giveShield(a, (n(60, 90, 120, 150, 180) + A * 0.4) * (0.7 + d * 0.12), 3); s.add(a, 'haste', 0.06 * d, 2); if (d < 3) a.cd.Q -= 2; return { turn: false }; }
    if (k === 'E') { if (rooted) return false; a.dice = Math.min(6, diceOf(s, a) + 1); fx(s, 'cards', a, { ang, r: 2 }); dash(5.4, 23); s.add(a, 'smoke', 1, 0.5); return {}; }
    const p = at(10), D = [1 + s.rng.int(6), 1 + s.rng.int(6), 1 + s.rng.int(6)], same = new Set(D).size, sum = D[0] + D[1] + D[2]; s.tele(a, 'circle', p, 0, 0, 4.6, 0.8); s.noise(p, '주사위 소리', a.team); fx(s, 'jackpot', p, { d: D, r: 4.6 }); s.later(0.8, () => { if (!a.alive) return; fx(s, 'payout', p, { r: 4.6, s: same }); s.area(a, u => dist(u, p) < 4.6 + u.radius, (n(150, 235, 320) + A * 0.75) * (0.72 + sum * 0.03) * (same === 1 ? 1.5 : 1), u => s.add(u, same < 3 ? 'stun' : 'slow', same < 3 ? 1 : 0.4, same < 3 ? 1 : 1.5), 'heavy'); }); a.cd.Q = Math.min(a.cd.Q, s.t + 0.8); return {};
  }
  // 텐진
  if (k === 'Q') { s.tele(a, 'cone', here, ang, 3.9, 0.7, 0.18); s.later(0.18, () => { if (!a.alive) return; fx(s, 'pick', a, { ang, r: 3.9 }); s.area(a, u => s.inArc(a, ang, 3.9, 0.7, u), n(66, 98, 130, 162, 194) + A * 0.58, u => { for (const q of [1, 2, 3]) s.later(q, () => { if (u.alive) s.hit(a, u, n(7, 10, 13, 16, 19) + A * 0.06, true, 'burn'); }); }, 'cut'); }); return {}; }
  if (k === 'W') { const old = mine(s, a, 'piton'); if (old.length > 1) old[0].until = 0; let end: Vec = here, done = false; const L = Math.min(10, Math.max(3, c.d)), set = (p: Vec) => { if (done) return; done = true; const q = s.world.nearestOpen(p); zone(s, a, 'piton', q, 1, 12); fx(s, 'set', q, {}); s.area(a, u => dist(u, q) < 2 + u.radius, n(45, 68, 91, 114, 137) + A * 0.35, u => s.add(u, 'slow', 0.3, 1.2)); }; s.shoot(a, ang, { sp: 34, range: L, r: 0.5, look: 'piton', onHit: u => set(u), onPass: p => { end = { x: p.x, z: p.z }; } }); s.later(L / 34 + 0.05, () => set(end)); return {}; }
  if (k === 'E') { if (rooted) return false; const aimP = { x: a.x + sin * Math.min(c.d, 13), z: a.z + cos * Math.min(c.d, 13) }, z = mine(s, a, 'piton').filter(q => dist(q, a) < 14 && dist(q, a) > 1.5).sort((x, y) => dist(x, aimP) - dist(y, aimP))[0], v = n(60, 88, 116, 144, 172) + A * 0.45, touch = (u: Unit) => { s.hit(a, u, v, true, 'heavy'); s.add(u, 'slow', 0.3, 1); s.onSkillHit(a, u); return false; }; if (!z) { dash(4.8, 19, touch); return {}; } const G = to(a, z); s.ev('rope', a, { tx: z.x, tz: z.z }); dash(dist(a, z), 27, touch, true); a.dash!.dx = Math.sin(G); a.dash!.dz = Math.cos(G); a.dir = G; z.until = 0; a.atkAt = Math.min(a.atkAt, s.t + 0.3); return { turn: false }; }
  s.tele(a, 'line', here, ang, 14, 4.6, 0.7); s.noise(a, '눈사태 소리', a.team); const got = new Set<number>(), v = n(180, 280, 380) + A * 0.75; for (let i = 0; i < 8; i++) s.later(0.7 + i * 0.13, () => { const p = { x: here.x + sin * (i * 1.8 + 0.8), z: here.z + cos * (i * 1.8 + 0.8) }; fx(s, 'avalanche', p, { ang, r: 4.6 }); for (const u of [...s.foes(a.team)]) if (!got.has(u.uid) && s.inLine({ x: p.x - sin, z: p.z - cos } as Actor, ang, 2.4, 4.6, u)) { got.add(u.uid); s.hit(a, u, v, true, 'heavy'); if (u.alive) { s.shove(u, sin, cos, 3.2); s.add(u, 'stun', 1, 0.8); } s.onSkillHit(a, u); } }); return {};
}

/** 새 무기 열여섯 가지의 D 스킬 */
export function weaponEight(s: Sim, a: Actor, w: number, c: Ctx): Out {
  const { ang, sin, cos, A, here, at } = c, dm = (b: number, r: number) => b + a.level * 9 + A * r, near = (r: number) => [...s.foes(a.team)].filter(u => s.vis[a.team].has(u.uid) && dist(u, a) < r + u.radius).sort((x, y) => dist(x, a) - dist(y, a));
  if (w === 24) for (const i of [-1, 0, 1]) s.shoot(a, ang + i * 0.2, { sp: 28, range: 8, r: 0.5, look: 'key', onHit: u => { s.hit(a, u, dm(18, 0.32), true, 'heavy'); s.onSkillHit(a, u); } });
  if (w === 25) { fx(s, 'latch', a, { ang, r: 4 }); s.area(a, u => s.inArc(a, ang, 4, 0.6, u), dm(45, 0.45), u => s.add(u, 'stun', 1, 0.8), 'heavy'); }
  if (w === 26) s.shoot(a, ang, { sp: 34, range: 16, r: 0.6, look: 'rocket', onHit: u => { fx(s, 'bloom', u, { r: 2 }); s.hit(a, u, dm(80, 0.7), true, 'burn'); s.add(u, 'reveal', 1, 4); s.onSkillHit(a, u); } });
  if (w === 27) for (let i = 0; i < 4; i++) s.later(0.1 + i * 0.22, () => { if (!a.alive) return; const g = a.dir; s.ev('embers', a, { ang: g }); s.area(a, u => s.inArc(a, g, 6.5, 0.4, u), dm(2, 0.17), undefined, 'burn'); });
  if (w === 28) { const u = near(9)[0]; if (!u) return false; s.ev('rope', a, { tx: u.x, tz: u.z }); s.hit(a, u, dm(50, 0.5), true, 'cut'); if (u.alive) { pull(s, u, a, 4, 2.5); s.add(u, 'slow', 0.3, 1.2); } s.onSkillHit(a, u); }
  if (w === 29) s.shoot(a, ang, { sp: 40, range: 14, r: 0.6, look: 'arrow', pierce: true, onHit: u => { s.hit(a, u, dm(60, 0.62), true, 'light'); s.onSkillHit(a, u); } });
  if (w === 30) s.shoot(a, ang, { sp: 17, range: 8, r: 1.2, look: 'pin', pierce: true, onHit: u => { s.hit(a, u, dm(40, 0.42), true, 'heavy'); s.shove(u, sin, cos, 2); s.onSkillHit(a, u); } });
  if (w === 31) { s.ev('embers', a, { ang }); s.area(a, u => s.inArc(a, ang, 4.4, 0.75, u), dm(50, 0.48), u => { s.shove(u, sin, cos, 1.4); for (const q of [1, 2, 3]) s.later(q, () => { if (u.alive) s.hit(a, u, dm(2, 0.06), true, 'burn'); }); }, 'burn'); }
  if (w === 32) { fx(s, 'gear', a, { r: 3.6 }); if (s.area(a, u => dist(u, a) < 3.6 + u.radius, dm(50, 0.5), u => s.add(u, 'ah', 0.3, 3), 'cut')) s.heal(a, 30 + a.maxHp * 0.03); return { turn: false }; }
  if (w === 33) { const u = near(5)[0]; if (!u) return false; fx(s, 'frost', u, { r: 1.6 }); s.hit(a, u, dm(45, 0.42), true, 'heavy'); if (u.alive) { pull(s, u, a, 3, 1.8); s.add(u, 'root', 1, 1); } s.onSkillHit(a, u); }
  if (w === 34) { const p = at(8); s.tele(a, 'circle', p, 0, 0, 2.6, 0.45); s.later(0.45, () => { fx(s, 'curtain', p, { r: 2.6 }); s.area(a, u => dist(u, p) < 2.6 + u.radius, dm(45, 0.42), u => s.add(u, 'root', 1, 0.9), 'cut'); }); }
  if (w === 35) { const t = near(8).slice(0, 3); if (!t.length) return false; for (let i = 0; i < 3; i++) s.later(i * 0.18, () => { const u = t[i % t.length]; if (a.alive && u.alive) s.shoot(a, to(a, u), { sp: 17, range: 99, r: 0.5, look: 'marion', homing: u.uid, onHit: v => { s.hit(a, v, dm(10, 0.26), true, 'cut'); s.add(v, 'slow', 0.2, 1); s.onSkillHit(a, v); } }); }); }
  if (w === 36) { a.dice = 6; fx(s, 'roll', a, { uid: a.uid, n: 6 }); s.area(a, u => dist(u, a) < 3.6 + u.radius, dm(40, 0.38), u => s.shove(u, (u.x - a.x) / (dist(u, a) || 1), (u.z - a.z) / (dist(u, a) || 1), 1.6), 'light'); return { turn: false }; }
  if (w === 37) { const hop = (from: Vec, u: Unit, left: number, got: Set<number>) => s.shoot(a, to(from, u), { from, sp: 26, range: 99, r: 0.5, look: 'coin', homing: u.uid, onHit: v => { got.add(v.uid); s.hit(a, v, dm(42, 0.45) * (1 - (3 - left) * 0.15), true, 'light'); s.onSkillHit(a, v); const o = [...s.foes(a.team)].filter(x => !got.has(x.uid) && s.vis[a.team].has(x.uid) && dist(x, v) < 7).sort((x, y) => dist(x, v) - dist(y, v))[0]; if (left > 1 && o) hop({ x: v.x, z: v.z }, o, left - 1, got); } }); const u = near(9)[0]; if (!u) return false; hop(here, u, 3, new Set()); }
  if (w === 38) { fx(s, 'pick', a, { ang, r: 4 }); s.area(a, u => s.inLine(a, ang, 4, 1.6, u), dm(40, 0.45), u => { if (!big(u)) s.hit(a, u, Math.min(180, (u.maxHp - u.hp) * 0.08), true, 'cut'); }, 'heavy'); }
  if (w === 39) { fx(s, 'frost', a, { r: 3.8 }); s.giveShield(a, dm(50, 0.3), 3); s.area(a, u => dist(u, a) < 3.8 + u.radius, dm(30, 0.32), u => s.add(u, 'slow', 0.4, 1.6), 'heavy'); return { turn: false }; }
  void cos; return {};
}

/** 바닥에 남는 스킬. 0.25초마다 부른다 */
export function zoneEight(s: Sim, z: Zone) {
  const a = s.actors.find(x => x.uid === z.src); if (!a || z.until <= s.t) return; const v = z.dmg ?? 0, foes = (r = z.r) => [...s.foes(z.team)].filter(u => dist(u, z) < r + u.radius * 0.6), half = s.tick % 10 === 0;
  if (z.look === 'door') { const o = s.zones.find(q => q.id === z.pair && q.until > s.t); if (o) for (const m of s.mates(a)) if (dist(m, z) < 1.2 && !m.dash && (m.doorAt ?? 0) < s.t && !s.has(m, 'root')) { m.doorAt = s.t + 2; warp(s, m, s.world.nearestOpen(o)); s.add(m, 'haste', 0.2, 1.5); } }
  if (z.look === 'vault') for (const u of s.foes(z.team)) if (z.held?.includes(u.uid)) { const d = dist(u, z); if (d > z.r - 0.3 && d < z.r + 7) pull(s, u, z, d - z.r + 1.2, 0.5); }
  if (z.look === 'kite') { for (const u of foes()) s.add(u, 'reveal', 1, 0.5); if (half) for (const u of foes(2)) s.hit(a, u, v, true, 'cut'); }
  if (z.look === 'bread' && s.t >= (z.ready ?? 0)) { const m = s.mates(a).find(q => dist(q, z) < 1.3 && !q.down && q.hp < q.maxHp - 5); if (m) { z.until = 0; s.heal(m, v * (s.alone ? 0.55 : s.pair ? 0.75 : 1)); if (m !== a) s.giveShield(a, v * 0.5, 3); s.add(m, 'haste', 0.12, 1.5); fx(s, 'cure', m, { uid: m.uid }); } else if (foes(0.9).some(u => u.kind === 'actor' && !(u as Actor).down)) { z.until = 0; fx(s, 'crumb', z, {}); } }
  if (z.look === 'flour') for (const u of foes()) s.add(u, 'slow', 0.3, 0.5);
  if (z.look === 'oven') { for (const m of s.mates(a)) if (dist(m, z) < z.r) { s.add(m, 'dr', 0.18, 0.4); if (half) s.heal(m, v * 0.4); } if (half) for (const u of foes()) { s.hit(a, u, v, true, 'burn'); if (s.tick % 40 === 0) s.onSkillHit(a, u); } }
  if (z.look === 'icewall') { for (const u of foes(1)) { const f = z.face ?? 0, q = (u.x - z.x) * Math.sin(f) + (u.z - z.z) * Math.cos(f) >= 0 ? 1 : -1; s.shove(u, Math.sin(f) * q, Math.cos(f) * q, 0.8); s.add(u, 'slow', 0.4, 0.5); } }
  if (z.look === 'doll' && s.tick % 20 === 0) { const u = foes().filter(q => s.vis[z.team].has(q.uid) && !(q.kind === 'actor' && (q as Actor).down)).sort((p, q) => dist(p, z) - dist(q, z))[0]; if (u) { fx(s, 'jab', z, { tx: +u.x.toFixed(1), tz: +u.z.toFixed(1) }); s.hit(a, u, v, true, 'cut'); } }
  if (z.look === 'troupe') { for (const u of foes()) { s.add(u, 'slow', 0.3, 0.4); if (half) { s.hit(a, u, v, true, 'cut'); if (s.tick % 40 === 0) s.onSkillHit(a, u); } } }
}
/** 얼음벽은 상대가 쏜 것을 막는다. 매 순간 부른다 */
export function wallEight(s: Sim) { const W = s.zones.filter(z => z.look === 'icewall' && z.until > s.t); if (W.length) for (const p of s.projs) if (p.left > 0 && W.some(z => z.team !== p.team && dist(z, p) < 1.05)) { p.left = 0; s.ev('spark', p); } }

type C = (k: Key, x?: number) => boolean;
export function botEight(s: Sim, a: Actor, u: Unit, q: number, foe: boolean, ult: boolean, c: C, aim: (k: Key, p: Vec) => boolean): boolean {
  const ch = a.lo.char, hurt = a.hp / a.maxHp, weak = u.hp / u.maxHp, away = { x: a.x * 2 - u.x, z: a.z * 2 - u.z }, side = { x: a.x + (u.z - a.z), z: a.z - (u.x - a.x) };
  if (ch === 12) return (ult && q < 8.5 && c('R', 0.7)) || (q < 8.5 && c('Q', q / 27)) || (foe && q > 3.2 && q < 7.5 && c('E', 0.2)) || (q < 3.6 && c('W'));
  if (ch === 13) { const near = mine(s, a, 'squib').filter(z => dist(z, u) < 3.4).length; return (ult && q < 12 && c('R', 0.9)) || (foe && q < 3 && aim('E', away)) || ((near > 0 || a.cd.W > s.t + 1) && q < 11 && c('Q', q / 23)) || (q < 9.5 && c('W', 0.5)) || (q < 11 && c('Q', q / 23)); }
  if (ch === 14) { const k = mine(s, a, 'kite')[0]; return (ult && q < 11 && c('R', 0.8)) || (foe && !k && q < 10 && c('W', 0.6)) || (q < 9.3 && c('Q', q / 34)) || (foe && q < 3 && (!k || dist(k, u) > 4) && aim('E', away)); }
  if (ch === 15) { const m = s.mates(a).filter(x => dist(x, a) < 8).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0] ?? a; return (ult && q < 4.5 && c('R')) || (q < 4 && c('Q', 0.22)) || (foe && m.hp / m.maxHp < 0.75 && aim('W', m)) || (foe && q > 3 && q < 6.5 && c('E', 0.25)); }
  if (ch === 16) return (ult && q < 8.3 && c('R', 0.8)) || (q < 4.5 && c('Q', 0.2)) || (foe && q > 3 && q < 7.5 && c('E', 0.25)) || (foe && q > 4 && q < 9 && hurt < 0.8 && c('W')) || (foe && q < 3 && c('W'));
  if (ch === 17) { const d = mine(s, a, 'doll')[0]; return (ult && q < 9.5 && c('R', 0.7)) || (!d && q < 9 && c('W', 0.3)) || (q < 8.8 && c('Q', q / 27)) || (foe && q < 2.8 && (d ? dist(d, u) > 4 && c('E') : aim('E', away))); }
  if (ch === 18) return (ult && q < 10.5 && c('R', 0.8)) || (diceOf(s, a) < 4 && q < 7 && foe && c('W')) || (foe && q < 3.5 && aim('E', away)) || (q < 9.7 && c('Q', q / 28)) || (foe && q > 5 && q < 8 && diceOf(s, a) < 6 && aim('E', side));
  const p = mine(s, a, 'piton').find(z => dist(z, u) < 3.5); return (ult && q < 9 && (weak < 0.8 || q < 5) && c('R', 0.9)) || (foe && p && q > 2.5 && aim('E', p)) || (foe && q > 2.5 && q < 10 && c('W', q / 34)) || (q < 3.7 && c('Q', 0.18)) || (foe && q > 3 && q < 5.5 && a.cd.W > s.t && c('E'));
}
export function fleeEight(s: Sim, a: Actor, u: Unit, q: number, c: C, away: (k: Key) => boolean): boolean {
  const ch = a.lo.char;
  if (ch === 12) return q < 7 && (away('E') || (q < 3.6 && c('W')));
  if (ch === 13) return q < 7 && (away('E') || c('W'));
  if (ch === 14) { const k = mine(s, a, 'kite')[0]; return q < 8 && ((k ? dist(k, u) > q + 2 && c('E') : away('W') || away('E'))); }
  if (ch === 15) return q < 6 && (c('Q', 0.2) || away('E') || away('W'));
  if (ch === 16) return q < 7 && (c('W') || away('E'));
  if (ch === 17) { const d = mine(s, a, 'doll')[0]; return q < 7 && (d ? dist(d, u) > q + 2 && c('E') : away('E')); }
  if (ch === 18) return q < 7 && (away('E') || c('W'));
  if (ch === 19) { const p = mine(s, a, 'piton').find(z => dist(z, u) > q + 3); return q < 7 && (p ? away('E') : away('W') || away('E')); }
  return false;
}
const REACH = [7, 3.6, 13, 6, 8.5, 12, 7, 4, 3.4, 4.6, 7.5, 7.5, 3.4, 8.5, 3.8, 3.5];
export const reachEight = (w: number) => REACH[w - 24];
