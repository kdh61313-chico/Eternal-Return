// 3.0에서 온 열 명: 마르타(등대지기), 오스카르(줄타기꾼), 나디아(직조공), 요나스(통장이), 소냐(전신 기사), 디알로(그물 어부), 사비트(대장장이), 로완(약제사), 아이누르(매사냥꾼), 루드밀라(초 장인)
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
const mark = (s: Sim, a: Actor, u: Unit, max: number, dur: number) => { const m = a.marks ??= new Map(), o = m.get(u.uid), n = Math.min(max, (o && o.t > s.t ? o.n : 0) + 1); m.set(u.uid, { n, t: s.t + dur }); return n; };
const marksOf = (s: Sim, a: Actor, u: Unit) => { const o = a.marks?.get(u.uid); return o && o.t > s.t ? o.n : 0; };
const asUnit = (z: Vec) => ({ x: z.x, z: z.z, radius: 0.8 }) as unknown as Unit;
const near = (s: Sim, a: Actor, p: Vec, r: number) => [...s.foes(a.team)].filter(u => s.vis[a.team].has(u.uid) && dist(u, p) < r + u.radius).sort((x, y) => dist(x, p) - dist(y, p));

/** 요나스: 통을 깨뜨리면 술이 쏟아져 적은 미끄러지고 요나스는 기운을 얻는다 */
function burst(s: Sim, a: Actor, z: Zone) { if (z.used) return; z.used = true; z.until = 0; fx(s, 'staves', z, { r: 3 }); s.area(a, u => dist(u, z) < 3 + u.radius, 34 + a.level * 9 + a.stats.atk * 0.32, u => s.add(u, 'slow', 0.4, 1.4), 'heavy'); s.heal(a, 16 + a.level * 4 + a.maxHp * 0.018); s.giveShield(a, 20 + a.level * 4 + a.maxHp * 0.02, 3); }
/** 루드밀라: 불꽃이 커진 초. 적은 데고 아군은 보호막을 얻는다 */
function flare(s: Sim, a: Actor, z: Zone) { fx(s, 'flare', z, { r: 3 }); s.area(a, u => dist(u, z) < 3 + u.radius, 28 + a.level * 8 + a.stats.atk * 0.3, undefined, 'burn'); for (const m of s.mates(a)) if (dist(m, z) < 3.4) s.giveShield(m, 22 + a.level * 6 + a.stats.atk * 0.14, 3); }
/** 소냐: 전신주 사이를 흐르는 신호 */
function wire(s: Sim, a: Actor, p: Vec, q: Vec, v: number, got: Set<number>, slow = 0.25) { const L = dist(p, q), g = to(p, q); fx(s, 'wire', p, { tx: +q.x.toFixed(1), tz: +q.z.toFixed(1) }); for (const u of [...s.foes(a.team)]) if (!got.has(u.uid) && s.inLine(p, g, L, 1.1, u)) { got.add(u.uid); s.hit(a, u, v, true, 'light'); if (u.alive) s.add(u, 'slow', slow, 1); s.onSkillHit(a, u); } }

export function markTri(s: Sim, a: Actor, u: Unit) {
  const c = a.lo.char, A = a.stats.atk;
  if (c === 30) { mark(s, a, u, 1, 3); s.add(u, 'reveal', 1, 3); }
  if (c === 31) { a.beat = 1; a.beatAt = s.t + 4; }
  if (c === 32 && mark(s, a, u, 3, 5) >= 3) { a.marks!.delete(u.uid); fx(s, 'knot', u, { r: 1.5 }); s.hit(a, u, 24 + a.level * 7 + A * 0.32, true, 'cut'); s.add(u, 'root', 1, 0.6); }
  if (c === 34 && mark(s, a, u, 3, 5) >= 3) { a.marks!.delete(u.uid); fx(s, 'buzz', u, { r: 1.4 }); s.hit(a, u, 20 + a.level * 6 + A * 0.28, true, 'light'); s.add(u, 'stun', 1, 0.45); }
  if (c === 35) mark(s, a, u, 1, 3.5);
  if (c === 36) a.scrap = Math.min(5, (a.scrap ?? 0) + 1), a.beatAt = s.t + 6;
  if (c === 37 && mark(s, a, u, 4, 5) >= 4) { a.marks!.delete(u.uid); fx(s, 'overdose', u, { r: 1.6 }); s.hit(a, u, 30 + a.level * 8 + A * 0.34, true, 'light'); s.add(u, 'ah', 0.45, 3.5); }
  if (c === 38) mark(s, a, u, 1, 5);
  if (c === 39 && mark(s, a, u, 3, 5) >= 3) { a.marks!.delete(u.uid); fx(s, 'waxed', u, { r: 1.4 }); s.add(u, 'stun', 1, 0.65); }
}
/** 기본 공격이 맞았을 때 */
export function basicTri(s: Sim, a: Actor, u: Unit) {
  const c = a.lo.char, A = a.stats.atk;
  if (c === 30 && marksOf(s, a, u)) s.hit(a, u, 10 + a.level * 3 + A * 0.14, true, 'light');
  if (c === 31 && a.beat && (a.beatAt ?? 0) > s.t) { a.beat = 0; s.hit(a, u, 16 + a.level * 5 + A * 0.3, true, 'cut'); s.add(a, 'haste', 0.22, 1.4); a.cd.Q -= 0.6; }
  if (c === 33) { const z = mine(s, a, 'keg').find(q => dist(q, u) < 2.6); if (z) burst(s, a, z); }
  if (c === 35 && marksOf(s, a, u)) { s.hit(a, u, 9 + a.level * 3 + A * 0.16, true, 'cut'); s.heal(a, 5 + a.level * 1.5 + a.maxHp * 0.006); }
  if (c === 36 && (a.beatAt ?? 0) > s.t && a.scrap) s.hit(a, u, a.scrap * (2.5 + a.level * 0.9 + A * 0.035), true, 'burn');
  if (c === 38 && marksOf(s, a, u)) { s.hit(a, u, 9 + a.level * 3 + A * 0.18, true, 'cut'); a.cd.Q -= 0.5; }
}

export function castTri(s: Sim, a: Actor, k: 'Q' | 'W' | 'E' | 'R', c: Ctx): Out {
  const { ang, sin, cos, lv, A, rooted, here, at, dash } = c, ch = a.lo.char, n = (...v: number[]) => v[lv], from = here as Actor;
  if (ch === 30) {
    if (k === 'Q') { s.tele(a, 'line', here, ang, 10.5, 1.6, 0.3); s.later(0.3, () => { if (!a.alive) return; fx(s, 'ray', here, { ang, r: 10.5 }); s.area(a, u => s.inLine(from, ang, 10.5, 1.6, u), n(72, 106, 140, 174, 208) + A * 0.56, undefined, 'light'); }); return {}; }
    if (k === 'W') { cap(mine(s, a, 'beacon'), 2); const z = zone(s, a, 'beacon', s.world.nearestOpen(at(8)), 5.2, 9, n(15, 22, 29, 36, 43) + A * 0.13); z.see = 7; z.face = ang; fx(s, 'lampset', z, { r: 2 }); return {}; }
    if (k === 'E') { if (rooted) return false; fx(s, 'dazzle', a, { ang, r: 4.6 }); s.area(a, u => s.inArc(a, ang, 4.6, 0.75, u), n(44, 66, 88, 110, 132) + A * 0.32, u => { away(s, u, here, 2.4); s.add(u, 'slow', 0.4, 1.4); }, 'light'); a.dash = { dx: -sin, dz: -cos, left: 4, sp: 20, hits: new Set() }; return {}; }
    s.noise(a, '무적 소리', a.team); s.tele(a, 'cone', here, ang, 12.5, 1.05, 0.7); const v = n(160, 250, 340) + A * 0.78, got = new Set<number>(); for (let i = 0; i < 8; i++) s.later(0.7 + i * 0.1, () => { if (!a.alive) return; const g = ang - 0.95 + i * 0.271; fx(s, 'greatray', here, { ang: g, r: 12.5 }); for (const u of [...s.foes(a.team)]) if (!got.has(u.uid) && (s.inLine(here, g, 12.5, 2.6, u) || s.inArc(here, g, 12.5, 0.16, u))) { got.add(u.uid); s.hit(a, u, v, true, 'light'); if (u.alive) s.add(u, 'stun', 1, 0.6); s.onSkillHit(a, u); } }); return {};
  }
  if (ch === 31) {
    if (k === 'Q') { const v = n(38, 56, 74, 92, 110) + A * 0.34; for (const i of [0, 1]) s.later(0.1 + i * 0.26, () => { if (!a.alive) return; fx(s, 'clubs', a, { ang: a.dir, r: i ? 3.2 : 4.4 }); s.area(a, u => i ? dist(u, a) < 3.2 + u.radius : s.inArc(a, a.dir, 4.4, 0.62, u), v, undefined, 'cut'); }); return {}; }
    if (k === 'W') { s.shoot(a, ang, { sp: 31, range: 9.5, r: 0.6, look: 'lasso', onHit: u => { s.hit(a, u, n(46, 68, 90, 112, 134) + A * 0.38, true, 'cut'); if (u.alive) { s.add(u, 'root', 1, 0.8); a.doorAt = u.uid; a.hopAt = s.t + 4; } s.onSkillHit(a, u); } }); return {}; }
    if (k === 'E') { if (rooted) return false; const u = (a.hopAt ?? 0) > s.t ? [...s.foes(a.team)].find(x => x.uid === a.doorAt && dist(x, a) < 10) : undefined; let hit = false; const v = n(48, 72, 96, 120, 144) + A * 0.42; fx(s, 'flip', a, { ang, r: 2 }); if (u) { const g = to(a, u), L = dist(a, u); a.hopAt = 0; a.dash = { dx: Math.sin(g), dz: Math.cos(g), left: L + 1.6, sp: 26, hits: new Set() }; a.dir = g; s.later((L + 1.2) / 26, () => { if (a.alive && u.alive && dist(a, u) < 3.6) { s.hit(a, u, v * 1.2, true, 'cut'); s.onSkillHit(a, u); a.cd.E -= 3; } }); a.atkAt = Math.min(a.atkAt, s.t + 0.2); return { turn: false }; } dash(5.4, 23, x => { s.hit(a, x, v, true, 'cut'); if (!hit) { hit = true; a.cd.E -= 3; } s.onSkillHit(a, x); return false; }); return {}; }
    const p = s.world.nearestOpen(at(8.5)); s.tele(a, 'circle', p, 0, 0, 4, 0.75); s.noise(p, '북 굴리는 소리', a.team); s.add(a, 'dr', 0.4, 0.75); fx(s, 'highwire', a, { tx: +p.x.toFixed(1), tz: +p.z.toFixed(1) }); const L = dist(here, p) || 1; a.dash = { dx: (p.x - here.x) / L, dz: (p.z - here.z) / L, left: rooted ? 0 : L, sp: L / 0.7, hits: new Set() }; s.later(0.75, () => { if (!a.alive) return; fx(s, 'bigtop', a, { r: 4 }); s.area(a, u => dist(u, a) < 4 + u.radius, 0.1, u => { s.hit(a, u, n(150, 235, 320) + A * 0.72 + (big(u) ? 0 : (u.maxHp - u.hp) * 0.1), true, 'cut'); s.add(u, 'slow', 0.4, 1.3); }, 'cut'); }); return {};
  }
  if (ch === 32) {
    const v = n(52, 77, 102, 127, 152) + A * 0.4, back = (p: Vec, m: number) => { if (!a.alive) return; const g = to(p, a); s.shoot(a, g, { from: { x: p.x, z: p.z }, sp: 30, range: dist(p, a) + 0.5, r: 0.65, look: 'shuttle', pierce: true, onHit: u => { s.hit(a, u, v * m, true, 'cut'); s.onSkillHit(a, u); } }); };
    if (k === 'Q') { let end: Vec = here; s.shoot(a, ang, { sp: 30, range: 10.5, r: 0.65, look: 'shuttle', pierce: true, onHit: u => { s.hit(a, u, v, true, 'cut'); s.onSkillHit(a, u); }, onPass: p => { end = { x: p.x, z: p.z }; } }); s.later(0.42, () => back(end, 0.75)); return {}; }
    if (k === 'W') { const p = at(8.5); s.tele(a, 'circle', p, 0, 0, 3, 0.4); s.later(0.4, () => { if (!a.alive) return; fx(s, 'warp', p, { r: 3 }); zone(s, a, 'warp', p, 3, 2.2, n(14, 21, 28, 35, 42) + A * 0.1); s.area(a, u => dist(u, p) < 3 + u.radius, n(38, 56, 74, 92, 110) + A * 0.28, undefined, 'cut'); }); return {}; }
    if (k === 'E') { if (rooted) return false; dash(5.4, 22); s.later(0.28, () => back(here, 0.9)); return {}; }
    const p = at(8), g = ang + Math.PI / 2; s.tele(a, 'circle', p, 0, 0, 5, 0.7); s.noise(p, '베틀 소리', a.team); const w = n(62, 96, 130) + A * 0.28; for (let i = 0; i < 4; i++) s.later(0.7 + i * 0.28, () => { if (!a.alive) return; const h = i % 2 ? ang : g, o = i < 2 ? -1.6 : 1.6, q = { x: p.x - Math.sin(h) * 5 + Math.sin(h + Math.PI / 2) * o, z: p.z - Math.cos(h) * 5 + Math.cos(h + Math.PI / 2) * o }; fx(s, 'loom', q, { ang: h, r: 10 }); s.area(a, u => dist(u, p) < 5 + u.radius && s.inLine(q, h, 10, 3.2, u), w, u => s.add(u, 'slow', 0.35, 1), 'cut'); }); return {};
  }
  if (ch === 33) {
    const v = n(60, 90, 120, 150, 180) + A * 0.44, roll = (g: number, m: number) => { let last: Vec = here, done = false; const boom = (p: Vec) => { if (done || !a.alive) return; done = true; fx(s, 'staves', p, { r: 2.6 }); s.area(a, u => dist(u, p) < 2.6 + u.radius, v * m, u => { away(s, u, here, 1.2); s.add(u, 'stun', 1, 0.6); }, 'heavy'); s.heal(a, 10 + a.level * 3 + a.maxHp * 0.01); for (const z of mine(s, a, 'keg')) if (dist(z, p) < 3) burst(s, a, z); }; s.shoot(a, g, { from: here, sp: 16, range: 9.5, r: 0.9, look: 'barrel', onHit: u => boom({ x: u.x, z: u.z }), onPass: p => { last = { x: p.x, z: p.z }; for (const z of mine(s, a, 'keg')) if (!done && dist(z, p) < 1.4) boom(last); } }); s.later(0.62, () => boom(last)); };
    if (k === 'Q') { roll(ang, 1); return {}; }
    if (k === 'W') { cap(mine(s, a, 'keg'), 3); const z = zone(s, a, 'keg', s.world.nearestOpen(at(6)), 1.1, 12); fx(s, 'thud', z, { r: 2 }); s.area(a, u => dist(u, z) < 2 + u.radius, n(40, 60, 80, 100, 120) + A * 0.28, u => s.add(u, 'slow', 0.3, 1), 'heavy'); s.giveShield(a, n(36, 54, 72, 90, 108) + a.maxHp * 0.03, 3); return {}; }
    if (k === 'E') { if (rooted) return false; s.add(a, 'dr', 0.3, 1); dash(6.6, 17, u => { s.hit(a, u, n(48, 72, 96, 120, 144) + A * 0.36, true, 'heavy'); s.shove(u, sin, cos, 2); s.add(u, 'slow', 0.3, 1); s.onSkillHit(a, u); return false; }); s.later(0.4, () => { if (a.alive) for (const z of mine(s, a, 'keg')) if (dist(z, a) < 2.6) burst(s, a, z); }); return {}; }
    s.noise(a, '통 구르는 소리', a.team); s.tele(a, 'cone', here, ang, 11.5, 0.62, 0.6); const w = n(110, 175, 240) + A * 0.5, hits = new Map<number, number>(); [-0.5, -0.25, 0, 0.25, 0.5].forEach((d, i) => s.later(0.6 + i * 0.09, () => { if (!a.alive) return; s.shoot(a, ang + d, { from: here, sp: 18, range: 11.5, r: 1, look: 'barrel', pierce: true, onHit: u => { const m = hits.get(u.uid) ?? 0; hits.set(u.uid, m + 1); s.hit(a, u, w * (m ? 0.3 : 1), true, 'heavy'); if (u.alive && !m) { s.shove(u, Math.sin(ang + d), Math.cos(ang + d), 2.6); s.add(u, 'stun', 1, 0.9); } s.onSkillHit(a, u); } }); })); return {};
  }
  if (ch === 34) {
    const poles = () => mine(s, a, 'pole').filter(z => dist(z, a) < 16);
    if (k === 'Q') { const v = n(68, 101, 134, 167, 200) + A * 0.53, got = new Set<number>(), p = at(10), q = { x: here.x + sin * 10, z: here.z + cos * 10 }; void p; s.tele(a, 'line', here, ang, 10, 1.1, 0.2); s.later(0.2, () => { if (!a.alive) return; wire(s, a, here, q, v, got); const l = poles(); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (dist(l[i], l[j]) < 10) wire(s, a, l[i], l[j], v * 0.7, got, 0.35); for (const z of l) if (dist(z, here) < 9) wire(s, a, here, z, v * 0.7, got, 0.35); }); return {}; }
    if (k === 'W') { cap(mine(s, a, 'pole'), 3); const z = zone(s, a, 'pole', s.world.nearestOpen(at(9)), 1.4, 14); z.see = 5; fx(s, 'thud', z, { r: 1.8, f: 1 }); s.area(a, u => dist(u, z) < 1.8 + u.radius, n(40, 58, 76, 94, 112) + A * 0.28, u => s.add(u, 'slow', 0.25, 1), 'light'); return {}; }
    if (k === 'E') { if (rooted) return false; const z = poles().filter(q => dist(q, a) < 11 && dist(q, a) > 2 && s.inArc(a, ang, 11, 0.6, asUnit(q))).sort((x, y) => dist(y, a) - dist(x, a))[0]; if (z) { const L = dist(z, a) - 1, g = to(a, z); fx(s, 'wire', a, { tx: +z.x.toFixed(1), tz: +z.z.toFixed(1) }); a.dash = { dx: Math.sin(g), dz: Math.cos(g), left: L, sp: 30, hits: new Set() }; a.dir = g; return { turn: false }; } dash(4.8, 22); return {}; }
    const p = at(9.5); s.tele(a, 'circle', p, 0, 0, 4.6, 0.75); s.noise(p, '전류 끓는 소리', a.team); const l = poles(); for (const z of l) s.tele(a, 'circle', z, 0, 0, 3, 0.75); s.later(0.75, () => { if (!a.alive) return; const got = new Set<number>(), v = n(165, 255, 345) + A * 0.75, blow = (q: Vec, r: number, m: number) => { fx(s, 'overload', q, { r }); for (const u of [...s.foes(a.team)]) if (!got.has(u.uid) && dist(u, q) < r + u.radius) { got.add(u.uid); s.hit(a, u, v * m, true, 'light'); if (u.alive) s.add(u, 'stun', 1, 0.7); s.onSkillHit(a, u); } }; blow(p, 4.6, 1); for (const z of l) if (z.until > s.t) blow({ x: z.x, z: z.z }, 3, 0.7); }); return {};
  }
  if (ch === 35) {
    if (k === 'Q') { const p = at(7.5); s.tele(a, 'circle', p, 0, 0, 2.7, 0.38); s.later(0.38, () => { if (!a.alive) return; fx(s, 'netfall', p, { r: 2.7 }); s.area(a, u => dist(u, p) < 2.7 + u.radius, n(62, 92, 122, 152, 182) + A * 0.46, u => s.add(u, 'slow', 0.45, 1.6), 'cut'); }); return {}; }
    if (k === 'W') { const z = zone(s, a, 'lure', at(6.5), 3.4, 2.6, n(9, 13, 17, 21, 25) + A * 0.05); fx(s, 'plop', z, { r: 2 }); s.later(2.4, () => { if (!a.alive) return; fx(s, 'netfall', z, { r: 3.4 }); s.area(a, u => dist(u, z) < 3.4 + u.radius, n(56, 84, 112, 140, 168) + A * 0.42, u => { pull(s, u, z, 2.6, 0.7); s.add(u, 'root', 1, 0.7); }, 'cut'); }); return {}; }
    if (k === 'E') { if (rooted) return false; const u = near(s, a, at(6), 3).find(x => marksOf(s, a, x)); dash(u ? Math.min(8.5, dist(a, u) + 0.4) : 5.6, 22, x => { s.hit(a, x, n(50, 75, 100, 125, 150) + A * 0.4, true, 'cut'); s.onSkillHit(a, x); return false; }); if (u) { a.cd.Q -= 2; s.add(a, 'haste', 0.25, 1.5); } return {}; }
    s.tele(a, 'line', here, ang, 11, 6.4, 0.7); s.noise(a, '그물 끄는 소리', a.team); s.later(0.7, () => { if (!a.alive) return; fx(s, 'trawl', here, { ang, r: 11 }); s.area(a, u => s.inLine(from, ang, 11, 6.4, u), n(140, 220, 300) + A * 0.65, u => { const f = (u.x - here.x) * sin + (u.z - here.z) * cos; pull(s, u, { x: here.x + sin * Math.min(2, f), z: here.z + cos * Math.min(2, f) }, 6, 2); s.add(u, 'slow', 0.5, 1.8); }, 'heavy'); }); return {};
  }
  if (ch === 36) {
    if (k === 'Q') { fx(s, 'forge', a, { ang, r: 3.8 }); s.area(a, u => s.inArc(a, ang, 3.8, 0.8, u), n(66, 98, 130, 162, 194) + A * 0.54, u => { if ((a.scrap ?? 0) >= 5) s.add(u, 'slow', 0.35, 1.2); }, 'heavy'); return {}; }
    if (k === 'W') { const h = a.scrap ?? 0; a.scrap = 0; fx(s, 'quench', a, { r: 3.6 }); s.area(a, u => dist(u, a) < 3.6 + u.radius, (n(42, 62, 82, 102, 122) + A * 0.3) * (1 + h * 0.1), u => s.add(u, 'slow', 0.35, 1.4), 'light'); a.scrap = 0; s.heal(a, (n(12, 17, 22, 27, 32) + a.maxHp * 0.012) * (1 + h)); s.giveShield(a, n(30, 45, 60, 75, 90) + a.maxHp * 0.02 * h, 3); return { turn: false }; }
    if (k === 'E') { if (rooted) return false; for (let i = 0; i < 4; i++) s.later(i * 0.07, () => { if (a.alive) zone(s, a, 'ember', a, 1.5, 2.6, n(8, 12, 16, 20, 24) + A * 0.06); }); dash(6, 20, u => { s.hit(a, u, n(50, 75, 100, 125, 150) + A * 0.4, true, 'burn'); s.onSkillHit(a, u); return false; }); return {}; }
    const p = at(7.5); s.tele(a, 'circle', p, 0, 0, 4.6, 0.8); s.noise(p, '쇠 떨어지는 소리', a.team); s.later(0.8, () => { if (!a.alive) return; fx(s, 'anvil', p, { r: 4.6 }); s.area(a, u => dist(u, p) < 4.6 + u.radius, n(155, 245, 335) + A * 0.72, u => s.add(u, 'stun', 1, 0.9), 'heavy'); a.scrap = 5; a.beatAt = s.t + 6; zone(s, a, 'ember', p, 3.4, 4, n(18, 28, 38) + A * 0.08); }); return {};
  }
  if (ch === 37) {
    if (k === 'Q') { const p = at(9); s.tele(a, 'circle', p, 0, 0, 2.7, 0.32); s.later(0.32, () => { if (!a.alive) return; fx(s, 'vial', p, { r: 2.7 }); s.area(a, u => dist(u, p) < 2.7 + u.radius, n(60, 88, 116, 144, 172) + A * 0.45, undefined, 'light'); for (const m of s.mates(a)) if (dist(m, p) < 2.7 + m.radius) s.heal(m, n(38, 55, 72, 89, 106) + A * 0.18); }); return {}; }
    if (k === 'W') { const p = at(8); fx(s, 'vapor', p, { r: 3.4 }); zone(s, a, 'mist', p, 3.4, 5, n(15, 22, 29, 36, 43) + A * 0.1); return {}; }
    if (k === 'E') { if (rooted) return false; const m = s.mates(a).filter(x => dist(x, a) < 8).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0] ?? a; m.st = m.st.filter(q => q.k !== 'slow' && q.k !== 'root' && q.k !== 'ah'); s.heal(m, n(46, 68, 90, 112, 134) + A * 0.24); s.add(m, 'haste', 0.25, 1.8); fx(s, 'remedy', m, { uid: m.uid, r: 1.6 }); dash(4.6, 21); return {}; }
    const p = at(9.5); s.tele(a, 'circle', p, 0, 0, 5.2, 0.7); s.noise(p, '약병 끓는 소리', a.team); s.later(0.7, () => { if (!a.alive) return; fx(s, 'panacea', p, { r: 5.2 }); s.area(a, u => dist(u, p) < 5.2 + u.radius, 0.1, u => { s.hit(a, u, (n(110, 172, 234) + A * 0.5) * (1 + marksOf(s, a, u) * 0.12), true, 'light'); s.add(u, 'slow', 0.4, 1.6); }, 'light'); for (const m of s.mates(a)) if (dist(m, p) < 5.2) { s.heal(m, n(70, 115, 160) + A * 0.3); s.add(m, 'dr', 0.15, 3); } zone(s, a, 'mist', p, 5.2, 3.5, n(22, 34, 46) + A * 0.1); }); return {};
  }
  if (ch === 38) {
    if (k === 'Q') { const v = n(72, 107, 142, 177, 212) + A * 0.6; s.shoot(a, ang, { sp: 32, range: 11, r: 0.75, look: 'hawk', pierce: true, onHit: u => { const m = marksOf(s, a, u); s.hit(a, u, v * (m ? 1.18 : 1), true, 'cut'); s.onSkillHit(a, u); } }); return {}; }
    if (k === 'W') { for (const z of mine(s, a, 'circling')) z.until = 0; const z = zone(s, a, 'circling', at(12), 5, 6, n(28, 42, 56, 70, 84) + A * 0.2); z.see = 7; fx(s, 'screech', z, { r: 5 }); return {}; }
    if (k === 'E') { if (rooted) return false; const g = ang + Math.PI; void g; dash(5.6, 23); s.add(a, 'haste', 0.2, 1.4); a.atkAt = Math.min(a.atkAt, s.t + 0.25); const u = near(s, a, here, 9)[0]; if (u) s.shoot(a, to(here, u), { from: here, sp: 34, range: 9.5, r: 0.5, look: 'feather', onHit: x => { s.hit(a, x, n(36, 54, 72, 90, 108) + A * 0.3, true, 'cut'); s.add(x, 'slow', 0.3, 1.2); s.onSkillHit(a, x); } }); return {}; }
    const p = at(11); s.tele(a, 'circle', p, 0, 0, 5.4, 0.7); s.noise(p, '매 울음소리', a.team); const v = n(72, 112, 152) + A * 0.34; for (let i = 0; i < 5; i++) s.later(0.7 + i * 0.26, () => { if (!a.alive) return; const l = [...s.foes(a.team)].filter(u => dist(u, p) < 5.4 + u.radius).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp), u = l[i % Math.max(1, Math.min(2, l.length))], q = u ? { x: u.x, z: u.z } : { x: p.x + Math.sin(i * 2.5) * 3, z: p.z + Math.cos(i * 2.5) * 3 }; fx(s, 'dive', q, { ang: ang + i * 1.3, r: 1.9 }); s.area(a, x => dist(x, q) < 1.6 + x.radius, v, x => s.add(x, 'slow', 0.25, 0.8), 'cut'); }); return {};
  }
  // 루드밀라
  if (k === 'Q') { fx(s, 'wax', a, { ang, r: 6 }); s.area(a, u => s.inArc(a, ang, 6, 0.5, u), n(60, 88, 116, 144, 172) + A * 0.46, u => s.add(u, 'slow', 0.25, 1.2), 'burn'); for (const z of mine(s, a, 'candle')) if (s.inArc(a, ang, 6.6, 0.65, asUnit(z))) flare(s, a, z); return {}; }
  if (k === 'W') { cap(mine(s, a, 'candle'), 4); const z = zone(s, a, 'candle', s.world.nearestOpen(at(7)), 4, 12, n(12, 17, 22, 27, 32) + a.level); z.see = 5; fx(s, 'kindle', z, { r: 2 }); return {}; }
  if (k === 'E') { if (rooted) return false; const l = mine(s, a, 'candle').filter(z => dist(z, a) < 6); for (const z of l) flare(s, a, z); fx(s, 'kindle', a, { r: 2.4 }); for (const m of s.mates(a)) if (dist(m, a) < 6) { s.giveShield(m, n(46, 69, 92, 115, 138) + A * 0.24, 3); s.add(m, 'haste', 0.18, 1.6); } dash(5, 21); return {}; }
  const p = at(9); s.tele(a, 'circle', p, 0, 0, 5.2, 0.8); s.noise(p, '불 켜지는 소리', a.team); s.later(0.8, () => { if (!a.alive) return; fx(s, 'vigil', p, { r: 5.2 }); s.area(a, u => dist(u, p) < 5.2 + u.radius, n(115, 182, 249) + A * 0.5, u => s.add(u, 'slow', 0.45, 1.6), 'burn'); for (const m of s.mates(a)) if (dist(m, p) < 6.5) s.giveShield(m, n(110, 175, 240) + A * 0.35, 4); for (const z of mine(s, a, 'candle')) z.until = 0; for (let i = 0; i < 4; i++) zone(s, a, 'candle', s.world.nearestOpen({ x: p.x + Math.sin(i * 1.571) * 3.4, z: p.z + Math.cos(i * 1.571) * 3.4 }), 4, 8, n(16, 24, 32) + a.level); s.later(1.5, () => { if (a.alive) for (const z of mine(s, a, 'candle')) if (dist(z, p) < 5) flare(s, a, z); }); }); return {};
}

/** 새 무기 스무 가지의 D 스킬 */
export function weaponTri(s: Sim, a: Actor, w: number, c: Ctx): Out {
  const { ang, sin, cos, A, here, at } = c, dm = (b: number, r: number) => b + a.level * 9 + A * r;
  const arc = (l: string, r: number, h: number, v: number, f?: (u: Unit) => void, look = 'heavy') => { fx(s, l, a, { ang, r }); s.area(a, u => s.inArc(a, ang, r, h, u), v, f, look); };
  const round = (l: string, r: number, v: number, f?: (u: Unit) => void, look = 'heavy') => { fx(s, l, a, { r }); return s.area(a, u => dist(u, a) < r + u.radius, v, f, look); };
  const drop = (l: string, max: number, r: number, t: number, v: number, f?: (u: Unit) => void, look = 'heavy') => { const p = at(max); s.tele(a, 'circle', p, 0, 0, r, t); s.later(t, () => { if (!a.alive) return; fx(s, l, p, { r }); s.area(a, u => dist(u, p) < r + u.radius, v, f, look); }); };
  const ball = (look: string, sp: number, range: number, v: number, f?: (u: Unit) => void, pierce = false) => s.shoot(a, ang, { sp, range, r: 0.6, look, pierce, onHit: u => { s.hit(a, u, v, true, 'light'); if (u.alive) f?.(u); s.onSkillHit(a, u); } });
  if (w === 60) drop('lampset', 9, 2.6, 0.5, dm(70, 0.62), u => s.add(u, 'reveal', 1, 4), 'light');
  if (w === 61) { for (const m of s.mates(a)) if (dist(m, a) < 8) s.add(m, 'haste', 0.25, 2.4); round('dazzle', 4, dm(30, 0.3), u => s.add(u, 'slow', 0.35, 1.4), 'light'); return { turn: false }; }
  if (w === 62) for (let i = 0; i < 3; i++) s.later(0.08 + i * 0.18, () => { if (a.alive) { fx(s, 'clubs', a, { ang: a.dir, r: 3.4 }); s.area(a, u => s.inArc(a, a.dir, 3.4, 0.6, u), dm(8, 0.21), undefined, 'cut'); } });
  if (w === 63) { round('sweep', 4, dm(45, 0.44), u => away(s, u, here, 1.6)); s.add(a, 'haste', 0.2, 1.8); return { turn: false }; }
  if (w === 64) ball('shuttle', 34, 13, dm(58, 0.54), undefined, true);
  if (w === 65) { const u = near(s, a, a, 8.5)[0]; if (!u) return false; fx(s, 'thread', a, { tx: +u.x.toFixed(1), tz: +u.z.toFixed(1) }); s.hit(a, u, dm(48, 0.46), true, 'cut'); s.add(u, 'slow', 0.5, 1.6); s.onSkillHit(a, u); }
  if (w === 66) arc('thud', 4, 0.6, dm(50, 0.46), u => s.add(u, 'stun', 1, 0.7));
  if (w === 67) { s.giveShield(a, dm(70, 0.32), 4); round('thud', 3, dm(15, 0.2), u => s.add(u, 'slow', 0.3, 1.2)); return { turn: false }; }
  if (w === 68) for (let i = 0; i < 3; i++) s.later(0.05 + i * 0.17, () => { if (a.alive) s.shoot(a, ang + (i - 1) * 0.06, { sp: 36, range: 10.5, r: 0.45, look: 'pulse', onHit: u => { s.hit(a, u, dm(4, 0.22), true, 'light'); s.onSkillHit(a, u); } }); });
  if (w === 69) { fx(s, 'wire', a, { tx: +(here.x + sin * 5.6).toFixed(1), tz: +(here.z + cos * 5.6).toFixed(1) }); s.area(a, u => s.inLine(a, ang, 5.6, 1.5, u), dm(52, 0.48), u => { s.shove(u, sin, cos, 2.2); s.add(u, 'slow', 0.3, 1); }, 'light'); }
  if (w === 70) { fx(s, 'netfall', at(3), { r: 3 }); s.area(a, u => s.inArc(a, ang, 5, 0.7, u), dm(40, 0.4), u => s.add(u, 'root', 1, 0.7), 'cut'); }
  if (w === 71) s.shoot(a, ang, { sp: 27, range: 9, r: 0.55, look: 'hookline', onHit: u => { s.hit(a, u, dm(42, 0.4), true, 'cut'); if (u.alive) pull(s, u, a, 4, 2); s.onSkillHit(a, u); } });
  if (w === 72) arc('forge', 4.2, 0.5, dm(62, 0.56), u => s.add(u, 'slow', 0.3, 1.2));
  if (w === 73) { const u = near(s, a, a, 3.8)[0]; if (!u) return false; fx(s, 'forge', u, { ang, r: 1.8 }); s.hit(a, u, dm(50, 0.48), true, 'burn'); s.add(u, 'ah', 0.4, 4); s.shove(u, -sin, -cos, 1); s.onSkillHit(a, u); }
  if (w === 74) { const p = at(6.5); fx(s, 'vapor', p, { r: 2.8 }); for (const m of s.mates(a)) if (dist(m, p) < 3) s.heal(m, dm(30, 0.2)); s.area(a, u => dist(u, p) < 2.8 + u.radius, dm(32, 0.34), u => s.add(u, 'slow', 0.25, 1.3), 'light'); }
  if (w === 75) ball('phial', 25, 9.5, dm(52, 0.5), u => { fx(s, 'vial', u, { r: 2.2 }); s.add(u, 'ah', 0.35, 3); });
  if (w === 76) { const u = near(s, a, a, 9.5)[0]; if (!u) return false; fx(s, 'dive', u, { ang, r: 1.9 }); s.hit(a, u, dm(56, 0.54), true, 'cut'); s.add(u, 'reveal', 1, 4); s.onSkillHit(a, u); }
  if (w === 77) ball('feather', 42, 16, dm(74, 0.64), u => s.add(u, 'slow', 0.25, 1.2));
  if (w === 78) { round('kindle', 4.4, dm(32, 0.32), undefined, 'burn'); for (const m of s.mates(a)) if (dist(m, a) < 6) s.giveShield(m, dm(28, 0.2), 3); return { turn: false }; }
  if (w === 79) arc('snuff', 3.8, 0.6, dm(56, 0.5), u => { s.add(u, 'ah', 0.35, 3); s.add(u, 'slow', 0.2, 1); }, 'cut');
  return {};
}

/** 바닥에 남는 스킬. 0.25초마다 부른다 */
export function zoneTri(s: Sim, z: Zone) {
  const a = s.actors.find(x => x.uid === z.src); if (!a || z.until <= s.t) return; const v = z.dmg ?? 0, foes = (r = z.r) => [...s.foes(z.team)].filter(u => dist(u, z) < r + u.radius * 0.6), half = s.tick % 10 === 0, sec = s.tick % 20 === 0, tick = (look: string) => { for (const u of foes()) { s.hit(a, u, v, true, look); if (s.tick % 40 === 0) s.onSkillHit(a, u); } };
  if (z.look === 'beacon') { z.face = (z.face ?? 0) + 0.62; for (const u of foes()) { const q = to(z, u) - z.face; if (Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < 0.5) { s.hit(a, u, v, true, 'light'); s.add(u, 'slow', 0.2, 0.7); s.onSkillHit(a, u); } } }
  if (z.look === 'warp') { for (const u of foes()) s.add(u, 'slow', 0.35, 0.4); if (half) tick('cut'); }
  if (z.look === 'lure') { for (const u of foes()) s.add(u, 'slow', 0.3, 0.4); if (sec) tick('light'); }
  if (z.look === 'ember' && half) tick('burn');
  if (z.look === 'mist' && sec) { for (const u of foes()) { s.hit(a, u, v, true, 'light'); s.onSkillHit(a, u); } for (const m of s.mates(a)) if (dist(m, z) < z.r) s.heal(m, v * 0.7); }
  if (z.look === 'circling') { const u = foes()[0]; if (sec && u) { fx(s, 'dive', u, { ang: s.t, r: 1.4 }); s.hit(a, u, v, true, 'cut'); s.onSkillHit(a, u); } }
  if (z.look === 'candle' && s.tick % 40 === 0) for (const m of s.mates(a)) if (dist(m, z) < z.r) s.heal(m, v);
}

type C = (k: Key, x?: number) => boolean;
export function botTri(s: Sim, a: Actor, u: Unit, q: number, foe: boolean, ult: boolean, c: C, aim: (k: Key, p: Vec) => boolean): boolean {
  const ch = a.lo.char, weak = u.hp / u.maxHp, hurt = a.hp / a.maxHp, back = { x: a.x * 2 - u.x, z: a.z * 2 - u.z }, n = (l: Zone['look'], r = 3) => mine(s, a, l).filter(z => dist(z, u) < r).length;
  if (ch === 30) return (ult && q < 11 && c('R', 0.9)) || (n('beacon', 5) < 1 && q < 8.5 && c('W', 0.2)) || (q < 10 && c('Q', 0.3)) || (foe && q < 3.8 && c('E'));
  if (ch === 31) return (ult && q < 8.5 && weak < 0.7 && c('R', 0.75)) || (foe && (a.hopAt ?? 0) > s.t && a.doorAt === u.uid && c('E')) || (q > 2 && q < 9 && c('W', q / 31)) || (q < 4 && c('Q')) || (foe && q > 2.8 && q < 5.8 && a.cd.W > s.t + 1 && c('E', 0.15));
  if (ch === 32) return (ult && q < 9 && c('R', 0.9)) || (q < 8.8 && c('W', 0.4)) || (q < 10 && c('Q', q / 30)) || (foe && q < 3.2 && aim('E', back));
  if (ch === 33) return (ult && q < 9 && c('R', 0.85)) || (q < 6.5 && !n('keg', 2.6) && c('W', 0.1)) || (q < 9 && c('Q', q / 16)) || (foe && q > 2 && q < 6.8 && c('E', 0.25));
  if (ch === 34) return (ult && q < 10 && c('R', 0.75)) || (n('pole', 5) < 2 && q < 9.5 && c('W', 0.1)) || (q < 9.8 && c('Q', 0.2)) || (foe && q < 3 && aim('E', back));
  if (ch === 35) return (ult && q < 9.5 && c('R', 0.7)) || (q < 7.8 && c('Q', 0.38)) || (q < 6.6 && c('W', 0.6)) || (foe && q > 2.4 && q < (marksOf(s, a, u) ? 8 : 5.6) && c('E', 0.15));
  if (ch === 36) return (ult && q < 8 && c('R', 0.8)) || (q < 3.6 && ((a.scrap ?? 0) >= 4 && hurt < 0.75 || hurt < 0.4) && c('W')) || (q < 3.9 && c('Q')) || (foe && q > 2.6 && q < 6.2 && c('E', 0.2));
  if (ch === 37) { const m = s.mates(a).filter(x => dist(x, a) < 8 && x.hp / x.maxHp < 0.55)[0]; return (ult && q < 10 && c('R', 0.7)) || (foe && !!m && aim('E', q < 5 ? back : m)) || (q < 8.5 && !n('mist', 3) && c('W', 0.2)) || (q < 9.4 && c('Q', 0.32)) || (foe && q < 2.8 && aim('E', back)); }
  if (ch === 38) return (ult && q < 11.5 && c('R', 0.9)) || (!n('circling', 5) && q < 12 && c('W', 0.3)) || (q < 10.6 && c('Q', q / 32)) || (foe && q < 3.4 && aim('E', back));
  return (ult && q < 9.3 && c('R', 0.8)) || (n('candle', 4) < 2 && q < 7.5 && c('W', 0.1)) || (q < 6 && c('Q')) || (foe && (q < 3 || (hurt < 0.6 && q < 6)) && aim('E', back));
}
export function fleeTri(s: Sim, a: Actor, u: Unit, q: number, c: C, away2: (k: Key) => boolean): boolean {
  const ch = a.lo.char; if (q > 7.5) return false;
  if (ch === 30) return (q < 4.6 && c('E')) || (q < 7 && c('W', 0.2));
  if (ch === 31) return ((a.hopAt ?? 0) < s.t && away2('E')) || (q < 7 && c('W', q / 31));
  if (ch === 33) return (q < 5 && c('W')) || away2('E') || (q < 6 && c('Q', q / 16));
  if (ch === 35) return away2('E') || (q < 6 && c('Q', 0.38));
  if (ch === 36) return (q < 4 && c('W')) || away2('E');
  if (ch === 38) return away2('E') || c('W', 0.2);
  if (ch === 39) return away2('E') || (q < 6 && c('Q'));
  return away2('E') || (q < 6 && c('W', 0.3));
}
const REACH = [9, 4, 3.6, 4, 11.5, 8.5, 4, 3.2, 9.5, 5.6, 5, 8.5, 4.2, 3.8, 6.5, 9, 9.5, 14, 4.4, 3.8];
export const reachTri = (w: number) => REACH[w - 60], leadTri = (w: number) => w === 60 ? 0.5 : w === 64 || w === 68 ? 0.25 : w === 71 || w === 75 ? 0.3 : w === 77 ? 0.22 : 0.1;
