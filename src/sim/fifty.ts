// 3.1에서 온 열 명: 오틸리아(달밤의 사냥꾼), 엘리아스(오르간 연주자), 파티마(찻집 주인), 토르벤(벌목꾼), 자밀라(향신료 상인), 베니토(이발사), 하루카(우산 장인), 그레타(광부), 아실(거울 장인), 이네스(활자공). 4.2에서 온 두 명: 미렐라(문신사), 콘라드(의장대 기수). 4.7에서 온 두 명: 밀렌(가면 장인), 엔초(열기구 조종사)
import type { Actor, Beast, Sim, Unit, Zone } from './sim.ts'; import type { Key } from './data.ts'; import { dist, type Vec } from './world.ts'; import type { Ctx } from './six.ts';
type Out = false | { cd?: number; turn?: boolean };
const big = (u: Unit) => u.kind === 'beast' && (u as Beast).type >= 3;
const fx = (s: Sim, l: string, p: Vec, o: object = {}) => s.ev('fxq', p, { l, ...o });
const zone = (s: Sim, a: Actor, look: Zone['look'], p: Vec, r: number, dur: number, dmg = 0): Zone => { const z: Zone = { id: s.uid++, look, x: p.x, z: p.z, r, until: s.t + dur, team: a.team, src: a.uid, dmg }; s.zones.push(z); return z; };
const mine = (s: Sim, a: Actor, look: Zone['look']) => s.zones.filter(z => z.look === look && z.src === a.uid && z.until > s.t);
const to = (p: Vec, q: Vec) => Math.atan2(q.x - p.x, q.z - p.z);
const step = (p: Vec, g: number, l: number): Vec => ({ x: p.x + Math.sin(g) * l, z: p.z + Math.cos(g) * l });
const pull = (s: Sim, u: Unit, q: Vec, len: number, stop: number) => { if (big(u)) return; for (let i = 0; i < len; i += 0.4) { const L = dist(u, q); if (L < stop) break; s.world.move(u, (q.x - u.x) / L * 0.4, (q.z - u.z) / L * 0.4); } };
const away = (s: Sim, u: Unit, q: Vec, v: number) => { const L = dist(u, q) || 1; s.shove(u, (u.x - q.x) / L, (u.z - q.z) / L, v); };
const cap = (l: Zone[], n: number) => { if (l.length >= n) l[0].until = 0; };
const mark = (s: Sim, a: Actor, u: Unit, max: number, dur: number) => { const m = a.marks ??= new Map(), o = m.get(u.uid), n = Math.min(max, (o && o.t > s.t ? o.n : 0) + 1); m.set(u.uid, { n, t: s.t + dur }); return n; };
const marksOf = (s: Sim, a: Actor, u: Unit) => { const o = a.marks?.get(u.uid); return o && o.t > s.t ? o.n : 0; };
const asUnit = (z: Vec) => ({ x: z.x, z: z.z, radius: 0.8 }) as unknown as Unit;
const near = (s: Sim, a: Actor, p: Vec, r: number) => [...s.foes(a.team)].filter(u => s.vis[a.team].has(u.uid) && dist(u, p) < r + u.radius).sort((x, y) => dist(x, p) - dist(y, p));
/** 등이나 옆을 맞았는지 */
const behind = (a: Actor, u: Unit) => { const q = to(u, a) - ((u as Actor).dir ?? 0); return Math.cos(q) < 0.35; };

/** 오틸리아: 체력이 절반 아래이거나 던진 낫에 베여 모습이 드러난 적이 사냥감이다 */
const prey = (s: Sim, u: Unit) => u.hp < u.maxHp * 0.5 || s.has(u, 'reveal');
/** 던진 낫: 곧게 날아갔다가 던진 사람의 손으로 돌아온다. 가는 길과 오는 길에 한 번씩 벤다 */
function boomerang(s: Sim, a: Actor, ang: number, v: number, back: (k: number) => void) {
  const z = zone(s, a, 'moonblade', a, 1.25, 3), sin = Math.sin(ang), cos = Math.cos(ang); let gone = 0, home = false; const cut = [new Set<number>(), new Set<number>()];
  const go = () => { if (!a.alive || z.until <= s.t) { z.until = 0; return; } if (!home) { const d = 20 * 0.05; z.x += sin * d; z.z += cos * d; gone += d; if (gone >= 8) home = true; } else { const g = to(z, a), L = dist(z, a), d = Math.min(L, 23 * 0.05); z.x += Math.sin(g) * d; z.z += Math.cos(g) * d; if (L - d < 0.9) { z.until = 0; fx(s, 'catch', a, { uid: a.uid, r: 1.5 }); back(cut[1].size); return; } }
    const got = cut[home ? 1 : 0]; for (const u of [...s.foes(a.team)]) if (!got.has(u.uid) && dist(u, z) < 1.25 + u.radius) { got.add(u.uid); s.hit(a, u, v, true, 'cut'); s.add(u, 'slow', 0.25, 1); s.add(u, 'reveal', 1, 3); if (got.size === 1) s.onSkillHit(a, u); } s.later(0.05, go); };
  s.later(0.05, go);
}
const chase = (s: Sim, a: Actor, u: Unit) => { if (prey(s, u)) s.add(a, 'haste', 0.14, 1.5); };
/** 오틸리아: 달무리가 떠 있는 동안 준 피해만큼 회복하는 비율. sim.ts의 피해 계산이 부른다 */
export const fieldLeech = (s: Sim, a: Actor) => { if (a.lo.char !== 40) return 0; const z = s.zones.find(q => q.look === 'moonfield' && q.src === a.uid && q.until > s.t); return z ? z.st ?? 0 : 0; };
/** 토르벤: 나무가 g 쪽으로 넘어간다 */
function fell(s: Sim, a: Actor, p: Vec, g: number, len: number, v: number, stun: number) { s.tele(a, 'line', p, g, len, 1.9, 0.3); fx(s, 'timber', p, { ang: g, r: len }); s.later(0.3, () => { if (a.alive) s.area(a, u => s.inLine(p, g, len, 1.9, u), v, u => s.add(u, 'stun', 1, stun), 'heavy'); }); }
/** 아실: 거울에 맞은 빛이 가까운 적에게로 꺾인다 */
function glance(s: Sim, a: Actor, p: Vec, v: number, skip: number) { const t = [...s.foes(a.team)].filter(u => u.uid !== skip && s.vis[a.team].has(u.uid) && dist(u, p) < 8).sort((x, y) => dist(x, p) - dist(y, p))[0]; if (!t) return; fx(s, 'gleam', p, { tx: +t.x.toFixed(1), tz: +t.z.toFixed(1) }); s.shoot(a, to(p, t), { from: { x: p.x, z: p.z }, sp: 38, range: 9, r: 0.55, look: 'shard', onHit: u => { mark(s, a, u, 1, 3); s.add(u, 'reveal', 1, 3); s.hit(a, u, v, true, 'light'); s.onSkillHit(a, u); } }); }
const letter = (a: Actor) => { a.scrap = Math.min(3, (a.scrap ?? 0) + 1); };

export function markFifty(s: Sim, a: Actor, u: Unit) {
  const c = a.lo.char, A = a.stats.atk;
  if (c === 40) { a.scrap = Math.min(5, ((a.beatAt ?? 0) > s.t ? a.scrap ?? 0 : 0) + 1); a.beatAt = s.t + 6; chase(s, a, u); }
  if (c === 41 && mark(s, a, u, 3, 5) >= 3) { a.marks!.delete(u.uid); fx(s, 'chord', u, { r: 1.8 }); s.hit(a, u, 24 + a.level * 7 + A * 0.32, true, 'light'); s.add(u, 'slow', 0.4, 1.2); }
  if (c === 44) mark(s, a, u, 3, 4);
  if (c === 50) inked(s, a, u);
  if (c === 52) worn(s, a, u);
  if (c === 53) a.scrap = Math.min(3, (a.scrap ?? 0) + 1);
  if (c === 54) { a.scrap = Math.min(5, joints(s, a) + 1); a.beatAt = s.t + 8; }
  if (c === 47) s.giveShield(a, 14 + a.level * 4 + a.maxHp * 0.022, 3);
}
/** 미렐라: 그림이 세 겹이 되면 피어난다 */
function inked(s: Sim, a: Actor, u: Unit) { if (!u.alive || mark(s, a, u, 3, 6) < 3) return; a.marks!.delete(u.uid); fx(s, 'inkbloom', u, { r: 1.8 }); s.hit(a, u, 20 + a.level * 6 + a.stats.atk * 0.27, true, 'light'); s.heal(a, (10 + a.level * 3 + a.stats.atk * 0.09) * (u.kind === 'actor' ? 1 : 0.5)); }
/** 미렐라의 뱀: 보이는 적을 향해 몸을 틀며 기어가다 처음 닿은 적을 문다 */
function serpent(s: Sim, a: Actor, ang: number, bite: (u: Unit) => void) {
  const z = zone(s, a, 'serpent', step(a, ang, 1), 0.95, 2.6); let g = ang;
  const go = () => { if (!a.alive || z.until <= s.t) { z.until = 0; return; } const q = near(s, a, z, 7).filter(u => Math.cos(to(z, u) - g) > -0.2)[0]; if (q) { const d = Math.atan2(Math.sin(to(z, q) - g), Math.cos(to(z, q) - g)); g += Math.max(-0.16, Math.min(0.16, d)); } z.x += Math.sin(g) * 0.36; z.z += Math.cos(g) * 0.36; const u = [...s.foes(a.team)].find(o => dist(o, z) < 0.95 + o.radius); if (u) { z.until = 0; bite(u); return; } s.later(0.05, go); };
  s.later(0.05, go);
}
/** 마이테: 젖은 흙을 묻힌다. 6초 동안 남고, 불이나 메가 닿으면 구워진다 */
function daub(s: Sim, a: Actor, u: Unit) { if (!u.alive) return; const had = marksOf(s, a, u); mark(s, a, u, 1, 6); s.add(u, 'slow', 0.15, 1); if (!had) fx(s, 'daub', u, { uid: u.uid, r: 1.2 }); }
/** 마이테: 흙이 묻은 적을 구워 굳힌다. 굽고 나면 흙은 사라진다 */
function bake(s: Sim, a: Actor, u: Unit, stun = 0): boolean { if (!u.alive || !marksOf(s, a, u)) return false; a.marks!.delete(u.uid); fx(s, 'bisque', u, { uid: u.uid, r: 1.5 }); s.hit(a, u, 24 + a.level * 6 + a.stats.atk * 0.28, true, 'heavy'); if (stun) s.add(u, 'stun', 1, stun); else s.add(u, 'root', 1, 0.8); s.giveShield(a, (30 + a.level * 8 + a.maxHp * 0.035) * (u.kind === 'actor' ? 1 : 0.5), 4); return true; }
/** 일로나: 지금 묻은 초크의 수 */
const chalk = (s: Sim, a: Actor) => (a.beatAt ?? 0) > s.t ? a.scrap ?? 0 : 0;
/** 일로나의 공: 벽과 쿠션에 튕기면 세지고 가까운 적에게 꺾인다. 맞은 적에게서 다른 적으로 한 번 더 튕긴다 */
function roll(s: Sim, a: Actor, from: Vec, ang: number, v: number, o: { range: number; hue: number; skip?: Set<number>; carom?: number; onHit?: (u: Unit) => void }) {
  const z = zone(s, a, 'cueball', from, 0.65, 3.2), hit = o.skip ?? new Set<number>(), wall = (x: number, y: number) => !s.world.clear(x - 0.5, y, x + 0.5, y, 'shot'), carom = o.carom ?? 1; z.face = o.hue; let g = ang, left = o.range, banks = 0, hits = 0, last = -1;
  const aim = (r: number) => near(s, a, z, r).find(u => !hit.has(u.uid) && s.world.clear(z.x, z.z, u.x, u.z, 'shot'));
  const bank = () => { banks++; const u = aim(7.5); if (u) g = to(z, u); left = Math.max(left, 7.5); fx(s, 'bank', z, { r: 0.9, f: o.hue }); };
  const go = () => {
    if (z.until <= s.t) return;
    for (let i = 0; i < 2; i++) {
      const nx = z.x + Math.sin(g) * 0.58, nz = z.z + Math.cos(g) * 0.58;
      if (wall(nx, nz)) { if (banks > 2) { z.until = 0; return; } const X = wall(nx, z.z), Z = wall(z.x, nz), both = X === Z; g = Math.atan2(Math.sin(g) * (X || both ? -1 : 1), Math.cos(g) * (Z || both ? -1 : 1)); bank(); continue; }
      z.x = nx; z.z = nz; left -= 0.58;
      const c = banks < 3 && mine(s, a, 'cushion').find(q => q.id !== last && dist(q, z) < q.r + 0.3); if (c) { last = c.id; fx(s, 'cushionhit', c, { r: c.r }); bank(); }
      for (const u of [...s.foes(a.team)]) if (!hit.has(u.uid) && dist(u, z) < 0.75 + u.radius) {
        hit.add(u.uid); hits++; fx(s, 'clack', u, { r: 1.2, f: o.hue }); s.hit(a, u, v * (1 + banks * 0.2) * (1 + chalk(s, a) * 0.04), true, 'light'); if (u.alive) o.onHit?.(u); if (hits === 1) s.onSkillHit(a, u);
        if (banks) { a.scrap = Math.min(5, chalk(s, a) + 1); a.beatAt = s.t + 6; }
        const n = hits <= carom ? aim(6.5) : undefined; if (!n) { z.until = 0; return; } g = to(z, n); left = Math.max(left, 6.5); break;
      }
      if (left <= 0) { z.until = 0; return; }
    }
    s.later(0.05, go);
  };
  s.later(0.05, go);
}
/** 사비나: 자리에 남아 도는 팽이. 0.5초마다 닿은 적을 다치게 한다 */
function spin(s: Sim, a: Actor, p: Vec) {
  cap(mine(s, a, 'spintop'), 4); const z = zone(s, a, 'spintop', s.world.nearestOpen(p), 1.5, 6, 7 + a.level * 2.4 + a.stats.atk * 0.09);
  const go = () => { if (z.until <= s.t || !a.alive) { z.until = Math.min(z.until, s.t); return; } for (const u of [...s.foes(a.team)]) if (dist(u, z) < 1.5 + u.radius) s.hit(a, u, z.dmg!, true, 'light'); s.later(0.5, go); }; s.later(0.5, go); return z;
}
/** 팽이가 적에게 튀어 든다 */
function leap(s: Sim, a: Actor, z: Zone, u: Unit, v: number) { fx(s, 'topleap', z, { tx: +u.x.toFixed(2), tz: +u.z.toFixed(2) }); const p = s.world.nearestOpen(step(u, to(u, z), 0.9)); z.x = p.x; z.z = p.z; z.until = Math.min(z.until + 1, s.t + 7); s.hit(a, u, v, true, 'light'); }
const clearTo = (s: Sim, a: Actor, ang: number, len: number) => { let r = 0.8; while (r < len && !s.world.blocked(a.x + Math.sin(ang) * (r + 0.4), a.z + Math.cos(ang) * (r + 0.4))) r += 0.4; return step(a, ang, r); };
/** 이졸데: 스킬에 맞은 적에게 핀이 꽂힌다 */
const pinned = (s: Sim, a: Actor, u: Unit) => marksOf(s, a, u) > 0;
function pin(s: Sim, a: Actor, u: Unit) { if (!u.alive) return; if (!pinned(s, a, u)) fx(s, 'pinned', u, { r: 0.9 }); mark(s, a, u, 1, 5); }
/** 클레망스: 칼끝 거리에서 맞히면 득점한다. 세 점이면 다음 기본 공격이 깊이 들어간다 */
const tip = (a: Vec, u: Unit, r: number) => dist(a, u) - u.radius > r;
function point(s: Sim, a: Actor, u: Unit) { const o = (a.beatAt ?? 0) > s.t ? a.scrap ?? 0 : 0; a.scrap = Math.min(3, o + 1); a.beatAt = s.t + 8; if (a.scrap > o) fx(s, 'touche', u, { r: 0.8 + a.scrap * 0.2 }); }
/** 로테의 선로: x, z는 시작점이고 face 쪽으로 r만큼 뻗는다 */
const onRail = (z: Zone, p: Vec, w = 1.2) => { const f = z.face ?? 0, dx = p.x - z.x, dz = p.z - z.z, k = dx * Math.sin(f) + dz * Math.cos(f); return k > -0.6 && k < z.r + 0.6 && Math.abs(dx * Math.cos(f) - dz * Math.sin(f)) < w; };
function layRail(s: Sim, a: Actor, p: Vec, ang: number, len: number, life: number) { let r = 1; while (r < len && !s.world.blocked(p.x + Math.sin(ang) * (r + 0.5), p.z + Math.cos(ang) * (r + 0.5))) r += 0.5; const z = zone(s, a, 'rail', p, r, life); z.face = ang; const go = () => { if (z.until <= s.t) return; for (const m of s.actors) if (m.alive && m.team === a.team && onRail(z, m)) s.add(m, 'haste', 0.15, 0.6); s.later(0.3, go); }; go(); return z; }
/** 기관차: 달리다가 선로에 닿으면 갈아타고 적이 있는 쪽 끝까지 간다 */
function loco(s: Sim, a: Actor, ang: number, v: number) {
  const z = zone(s, a, 'toytrain', step(a, ang, 0.8), 1, 3); z.face = ang; let left = 8.5, rail: Zone | null = null, hit = new Set<number>();
  const go = () => { if (z.until <= s.t || !a.alive) { z.until = 0; return; }
    for (let i = 0; i < 2; i++) { const g = z.face!, q = step(z, g, 0.42); if (!rail && s.world.blocked(q.x, q.z)) { left = 0; break; } z.x = q.x; z.z = q.z; left -= 0.42;
      if (!rail) { const r = mine(s, a, 'rail').find(r => onRail(r, z, 0.9)); if (r) { rail = r; hit = new Set(); const f = r.face!, k = Math.max(0, Math.min(r.r, (z.x - r.x) * Math.sin(f) + (z.z - r.z) * Math.cos(f))), c = step(r, f, k), cnt = (d: number) => [...s.foes(a.team)].filter(u => u.alive && onRail(r, u, 1.6) && ((u.x - c.x) * Math.sin(f) + (u.z - c.z) * Math.cos(f)) * d > -0.5).length, fw = cnt(1), bw = cnt(-1), d = fw !== bw ? (fw > bw ? 1 : -1) : k < r.r / 2 ? 1 : -1; z.x = c.x; z.z = c.z; z.face = d > 0 ? f : f + Math.PI; left = d > 0 ? r.r - k : k; fx(s, 'railjoin', z, { r: 1.2 }); } }
      s.area(a, u => !hit.has(u.uid) && dist(u, z) < 1.05 + u.radius, v * (rail ? 1.35 : 1), u => { hit.add(u.uid); s.add(u, 'slow', 0.3, 1.3); fx(s, 'choo', u, { r: 1.3 }); }, 'heavy'); if (left <= 0) break; }
    if (left <= 0) { z.until = 0; fx(s, 'steamout', z, { r: 1.3 }); return; } s.later(0.05, go); }; go();
}
/** 나즐리: 등불이나 막 곁에 선 적의 그림자가 반대쪽으로 늘어진다. 그 방향을 돌려준다 */
const SHADE = 4.6;
const lampOf = (s: Sim, a: Actor, u: Unit) => s.zones.filter(z => (z.look === 'shadelamp' || z.look === 'shadestage') && z.src === a.uid && z.until > s.t && dist(z, u) < 7.5 + u.radius).sort((x, y) => dist(x, u) - dist(y, u))[0];
const shadeAt = (s: Sim, a: Actor, u: Unit, f: (q: Unit) => boolean) => { const l = lampOf(s, a, u); if (!l) return false; const g = to(l, u); for (const d of [1.2, 2.1, 3, 3.9, SHADE]) if (f({ x: u.x + Math.sin(g) * d, z: u.z + Math.cos(g) * d, radius: 0.55 } as unknown as Unit)) return true; return false; };
/** 몸이든 그림자든 닿으면 벤다. 그림자만 닿으면 75%. 벤 그림자의 수를 돌려준다 */
function sever(s: Sim, a: Actor, f: (u: Unit) => boolean, v: number, on?: (u: Unit) => void) {
  let n = 0; const body = new Set<number>(), foes = [...s.foes(a.team)].filter(u => u.alive); for (const u of foes) if (f(u)) body.add(u.uid); s.area(a, u => body.has(u.uid), v, on, 'cut');
  for (const u of foes) if (!body.has(u.uid) && !big(u) && shadeAt(s, a, u, f)) { n++; s.hit(a, u, v * 0.75, true, 'cut'); s.add(u, 'slow', 0.2, 1); s.onSkillHit(a, u); fx(s, 'shadecut', u, { uid: u.uid, r: 1.4 }); if (u.alive && mark(s, a, u, 3, 8) >= 3) { a.marks!.delete(u.uid); s.add(u, 'root', 1, 0.9); fx(s, 'shadepin', u, { uid: u.uid, r: 1.6 }); } }
  return n;
}
/** 등불이 타는 동안 적마다 바닥에 그림자를 하나씩 붙여 둔다 */
function castShades(s: Sim, a: Actor, l: Zone) { const own = new Map<number, Zone>(); const go = () => { if (l.until <= s.t || !a.alive) { l.until = Math.min(l.until, s.t); for (const z of own.values()) z.until = 0; return; } for (const u of s.foes(a.team)) { const ok = u.alive && !big(u) && lampOf(s, a, u) === l; let z = own.get(u.uid); if (!ok) { if (z) { z.until = 0; own.delete(u.uid); } continue; } if (!z) { z = zone(s, a, 'longshade', u, SHADE, 12); own.set(u.uid, z); } z.x = u.x; z.z = u.z; z.face = to(l, u); if (l.look === 'shadelamp' && s.tick % 10 === 0) s.add(u, 'reveal', 1, 0.8); } s.later(0.05, go); }; go(); }
/** 다프네의 방울: travel만큼 날아간 뒤 떠다닌다. 다친 아군에게 닿으면 회복, 적에게 닿으면 피해 */
const sheen = (s: Sim, a: Actor) => (a.beatAt ?? 0) > s.t ? a.scrap ?? 0 : 0;
function blow(s: Sim, a: Actor, p: Vec, g: number, o: { travel: number; dmg: number; heal: number; life?: number }) {
  const z = zone(s, a, 'soapball', p, 0.8, o.life ?? 3.6); let left = o.travel; const born = s.t;
  const pop = (l: string) => { z.until = 0; const k = 1 + sheen(s, a) * 0.06; a.scrap = Math.min(5, sheen(s, a) + 1); a.beatAt = s.t + 7; fx(s, l, z, { r: 1.3 }); return k; };
  const go = () => {
    if (z.until <= s.t) return; const d = left > 0 ? Math.min(left, 0.2 + left * 0.075) : 0.02, nx = z.x + Math.sin(g) * d, nz = z.z + Math.cos(g) * d;
    if (s.world.clear(z.x, z.z, nx, nz, 'shot')) { z.x = nx; z.z = nz; } else left = 0; left -= d;
    const u = [...s.foes(a.team)].find(q => dist(q, z) < 0.8 + q.radius); if (u) { const k = pop('soappop'); s.hit(a, u, o.dmg * k, true, 'light'); s.add(u, 'slow', 0.25, 1.2); s.onSkillHit(a, u); return; }
    if (s.t - born > 0.4) { const m = s.mates(a).find(q => q.hp < q.maxHp * 0.96 && dist(q, z) < 1.3); if (m) { const k = pop('soapheal'); s.heal(m, o.heal * k * (m === a ? 0.6 : 1)); return; } }
    s.later(0.05, go);
  };
  s.later(0.05, go);
}
/** 솔베이그: 지금까지 쌓인 규모 */
const magnitude = (s: Sim, a: Actor) => (a.beatAt ?? 0) > s.t ? a.scrap ?? 0 : 0;
/** 솔베이그의 여진. 스킬이 닿은 땅이 1.3초 뒤 한 번 더 흔들린다. 여진은 다시 여진을 부르지 않는다 */
function aftershock(s: Sim, a: Actor, p: Vec, r: number, v: number, line?: { ang: number; len: number; w: number }) {
  s.later(1.3, () => { if (!a.alive) return; fx(s, 'aftershock', p, line ? { ang: line.ang, r: line.len, f: 1 } : { r, f: 0 });
    for (const u of [...s.foes(a.team)]) if (line ? s.inLine(p, line.ang, line.len, line.w, u) : dist(u, p) < r + u.radius) { s.hit(a, u, v, true, 'heavy'); s.add(u, 'slow', 0.25, 1); if (u.kind === 'actor') { a.scrap = Math.min(4, magnitude(s, a) + 1); a.beatAt = s.t + 14; } } });
}
/** 투이안: 지금 이어진 용의 마디 수 */
const joints = (s: Sim, a: Actor) => (a.beatAt ?? 0) > s.t ? a.scrap ?? 0 : 0;
/** 밀렌: 스킬을 쓸 때의 얼굴에 따라 덤이 다르다. 0 웃음, 1 눈물, 2 분노 */
function worn(s: Sim, a: Actor, u: Unit) { const f = a.mien ?? 0; if (f === 0) s.add(a, 'haste', 0.18, 1.6); else if (f === 1) s.add(u, 'slow', 0.32, 1.4); else if (u.alive) s.hit(a, u, 10 + a.level * 3.4 + a.stats.atk * 0.16, true, 'heavy'); }
/** 콘라드: 걸은 거리만큼 박자가 쌓인다. 매 순간 부른다 */
export function marchFifty(s: Sim) { for (const a of s.actors) if (a.lo.char === 51) { const o = a.pace, d = o ? dist(o, a) : 0; a.pace = { x: a.x, z: a.z }; if (a.alive && d < 1.5) a.scrap = Math.min(100, (a.scrap ?? 0) + d * 3.4); } }
/** 기본 공격이 맞았을 때 */
export function basicFifty(s: Sim, a: Actor, u: Unit) {
  const c = a.lo.char, A = a.stats.atk;
  if (c === 40) { const n = (a.beatAt ?? 0) > s.t ? a.scrap ?? 0 : 0; s.heal(a, (A * (0.065 + n * 0.035) + 2 + a.level * 0.7) * (prey(s, u) ? 1.8 : 1) * (u.kind === 'actor' ? 1 : 0.6)); chase(s, a, u); }
  if (c === 42 && a.beat && (a.beatAt ?? 0) > s.t) { a.beat = 0; s.hit(a, u, 14 + a.level * 4 + A * 0.24, true, 'burn'); }
  if (c === 43 && mark(s, a, u, 3, 5) >= 3) { a.marks!.delete(u.uid); fx(s, 'split', u, { r: 1.4 }); s.hit(a, u, 14 + a.level * 4 + (big(u) ? 40 : u.maxHp * 0.045), true, 'heavy'); }
  if (c === 45 && behind(a, u)) { mark(s, a, u, 1, 3); fx(s, 'nick', u, { r: 1 }); for (let i = 1; i < 4; i++) s.later(i * 0.8, () => { if (a.alive && u.alive) s.hit(a, u, 5 + a.level * 1.6 + A * 0.07, true, 'burn'); }); }
  if (c === 46) { a.beat = (a.beat ?? 0) + 1; if (a.beat >= 4) { a.beat = 0; fx(s, 'drops', u, { r: 3 }); for (const o of near(s, a, u, 3.2)) if (o !== u) s.hit(a, o, 12 + a.level * 4 + A * 0.4, false, 'light'); } }
  if (c === 53 && (a.scrap ?? 0) >= 3) { a.scrap = 0; fx(s, 'dropstomp', u, { r: 2.7 }); for (const o of [...s.foes(a.team)]) if (dist(o, u) < 2.7 + o.radius) { s.hit(a, o, 16 + a.level * 5 + A * 0.3, true, 'heavy'); s.add(o, 'slow', 0.3, 1); } s.heal(a, 12 + a.level * 4 + a.maxHp * 0.025); }
  if (c === 54 && joints(s, a) >= 5) { a.scrap = 0; fx(s, 'drakering', a, { r: 3.6, uid: a.uid }); for (const o of [...s.foes(a.team)]) if (dist(o, a) < 3.6 + o.radius) s.hit(a, o, 16 + a.level * 5 + A * 0.3, true, 'heavy'); s.heal(a, 12 + a.level * 4 + a.maxHp * 0.025); }
  if (c === 51 && (a.scrap ?? 0) >= 100) { a.scrap = 0; const g = to(a, u), v = 12 + a.level * 4 + A * 0.26; fx(s, 'lunge', a, { ang: g, r: 5.4 }); for (const o of [...s.foes(a.team)]) if (s.inLine({ x: a.x, z: a.z } as Actor, g, 5.4, 1.5, o)) s.hit(a, o, v, true, 'heavy'); s.giveShield(a, 16 + a.level * 5 + a.maxHp * 0.02, 3); }
  if (c === 63) { const z = mine(s, a, 'spintop').filter(z => dist(z, u) < 7).sort((x, y) => dist(x, u) - dist(y, u))[0]; if (z) leap(s, a, z, u, 10 + a.level * 3 + A * 0.2); }
  if (c === 62 && pinned(s, a, u)) { a.marks!.delete(u.uid); fx(s, 'unpin', u, { r: 1.2 }); s.hit(a, u, 20 + a.level * 6 + A * 0.42, true, 'cut'); s.add(a, 'haste', 0.2, 1.5); }
  if (c === 61) { if ((a.scrap ?? 0) >= 3 && (a.beatAt ?? 0) > s.t) { a.scrap = 0; fx(s, 'deepthrust', a, { ang: to(a, u), r: 3.6 }); s.hit(a, u, 26 + a.level * 8 + A * 0.42, true, 'cut'); s.heal(a, (14 + a.level * 5 + a.maxHp * 0.03) * (s.alone ? 1.5 : 1)); } else if (tip(a, u, 1.5)) point(s, a, u); }
  if (c === 49 && (a.scrap ?? 0) >= 3) { a.scrap = 0; fx(s, 'word', u, { r: 1.5 }); s.hit(a, u, 26 + a.level * 8 + A * 0.4, true, 'heavy'); s.add(u, 'root', 1, 0.45); }
}
const warm = (s: Sim, m: Actor, v: number) => { s.heal(m, v); for (let i = 1; i < 4; i++) s.later(i, () => { if (m.alive) s.heal(m, 4 + m.level * 1.2); }); if (m.lo.char === 42) { m.beat = 1; m.beatAt = s.t + 5; } };

export function castFifty(s: Sim, a: Actor, k: 'Q' | 'W' | 'E' | 'R', c: Ctx): Out {
  const { ang, sin, cos, lv, A, rooted, here, at, dash } = c, ch = a.lo.char, n = (...v: number[]) => v[lv], from = here as Actor;
  if (ch === 40) {
    if (k === 'Q') { const v = n(36, 54, 72, 90, 108) + A * 0.36, got = new Set<number>(); let twice = false; for (const i of [0, 1]) s.later(0.1 + i * 0.3, () => { if (!a.alive) return; fx(s, 'scythe', a, { ang: a.dir, r: 4.2, f: i }); for (const u of [...s.foes(a.team)]) if (s.inArc(a, a.dir, 4.2, 0.75, u)) { if (got.has(u.uid)) twice = true; got.add(u.uid); s.hit(a, u, v, true, 'cut'); s.onSkillHit(a, u); } if (i && twice) { s.heal(a, n(24, 34, 44, 54, 64) + a.maxHp * 0.03 + A * 0.12); fx(s, 'bloodtrail', a, { uid: a.uid, r: 1.6 }); } }); return {}; }
    if (k === 'W') { const v = n(40, 60, 80, 100, 120) + A * 0.32, h = n(16, 23, 30, 37, 44) + A * 0.08 + a.maxHp * 0.018; fx(s, 'moonthrow', a, { ang, r: 2 }); s.later(0.1, () => { if (a.alive) boomerang(s, a, ang, v, k => { if (!k) return; s.heal(a, h * Math.min(3, k)); fx(s, 'bloodtrail', a, { uid: a.uid, r: 1.4 }); a.cd.E = Math.min(a.cd.E ?? 0, Math.max(s.t + 0.2, (a.cd.E ?? 0) - 4)); }); }); return {}; }
    if (k === 'E') { if (rooted) return false; const again = (a.hopAt ?? 0) > s.t; let hit = false; const v = n(44, 66, 88, 110, 132) + A * 0.38; a.hopAt = 0; fx(s, 'pounce', a, { ang, r: 5.6 }); dash(5.6, 24, u => { const p = prey(s, u); s.hit(a, u, v * (p ? 1.25 : 1), true, 'cut'); s.onSkillHit(a, u); if (p) s.heal(a, n(16, 24, 32, 40, 48) + a.maxHp * 0.015); if (!hit && !again) { hit = true; a.hopAt = s.t + 4; a.cd.E = s.t + 0.45; } return false; }); return {}; }
    for (const z of mine(s, a, 'moonfield')) z.until = 0; const z = zone(s, a, 'moonfield', a, 4.8, 6, n(16, 26, 36) + A * 0.07); z.follow = 1; z.st = n(0.22, 0.3, 0.38); s.noise(a, '밤새가 날아오르는 소리', a.team); fx(s, 'moonrise', z, { r: 4.8 }); s.add(a, 'haste', 0.25, 2.5); s.later(5.9, () => { if (!a.alive || z.until <= s.t) return; fx(s, 'moonfall', a, { r: 4.8 }); let k = 0; s.area(a, u => dist(u, a) < 4.8 + u.radius, n(110, 175, 240) + A * 0.6, u => { k++; s.add(u, 'slow', 0.4, 1.2); }, 'cut'); if (k) s.heal(a, a.maxHp * 0.04 * Math.min(3, k)); }); return { turn: false };
  }
  if (ch === 41) {
    if (k === 'Q') { const p = at(9); s.tele(a, 'circle', p, 0, 0, 2.4, 0.42); s.later(0.42, () => { if (!a.alive) return; fx(s, 'pipe', p, { r: 2.4 }); s.area(a, u => dist(u, p) < 2.4 + u.radius, n(68, 101, 134, 167, 200) + A * 0.55, u => s.add(u, 'slow', 0.35, 0.9), 'heavy'); }); return {}; }
    if (k === 'W') { s.tele(a, 'line', here, ang, 10, 2.2, 0.25); const got = new Set<number>(), v = n(56, 82, 108, 134, 160) + A * 0.44; for (let i = 0; i < 5; i++) s.later(0.25 + i * 0.14, () => { if (!a.alive) return; const p = step(here, ang, 1.5 + i * 2); fx(s, 'pipe', p, { r: 1.5, f: i + 1 }); for (const u of [...s.foes(a.team)]) if (!got.has(u.uid) && dist(u, p) < 1.5 + u.radius) { got.add(u.uid); s.hit(a, u, v, true, 'light'); if (u.alive) s.add(u, 'slow', 0.25, 1); s.onSkillHit(a, u); } }); return {}; }
    if (k === 'E') { if (rooted) return false; fx(s, 'rest', a, { r: 3.6 }); s.area(a, u => dist(u, here) < 3.6 + u.radius, n(38, 56, 74, 92, 110) + A * 0.28, u => s.add(u, 'slow', 0.45, 1.3), 'light'); s.giveShield(a, n(40, 60, 80, 100, 120) + A * 0.2, 2.5); a.dash = { dx: -sin, dz: -cos, left: 4.4, sp: 21, hits: new Set() }; return {}; }
    const p = at(9.5); s.tele(a, 'circle', p, 0, 0, 5.4, 1); s.noise(p, '오르간 소리', a.team); fx(s, 'organ', p, { r: 5.4 }); s.later(1, () => { if (!a.alive) return; fx(s, 'tutti', p, { r: 5.4 }); s.area(a, u => dist(u, p) < 5.4 + u.radius, n(175, 270, 365) + A * 0.8, u => { pull(s, u, p, 1.6, 0.8); s.add(u, 'stun', 1, 0.8); }, 'heavy'); }); return {};
  }
  if (ch === 42) {
    if (k === 'Q') { fx(s, 'pour', a, { ang, r: 6.5 }); s.area(a, u => s.inArc(a, ang, 6.5, 0.5, u), n(56, 82, 108, 134, 160) + A * 0.44, u => s.add(u, 'slow', 0.25, 1.2), 'burn'); for (const m of s.mates(a)) if (m === a || s.inArc(a, ang, 6.5, 0.6, m)) warm(s, m, (n(34, 50, 66, 82, 98) + A * 0.18) * (m === a ? 0.5 : 1)); return {}; }
    if (k === 'W') { cap(mine(s, a, 'teatable'), 1); const z = zone(s, a, 'teatable', s.world.nearestOpen(at(7)), 2.2, 12, n(40, 58, 76, 94, 112) + A * 0.2); z.st = 3; z.held = []; fx(s, 'steep', z, { r: 2.2 }); return {}; }
    if (k === 'E') { if (rooted) return false; fx(s, 'steep', a, { r: 2 }); for (const m of s.mates(a)) if (dist(m, a) < 6) s.add(m, 'haste', 0.24, 2.2); s.area(a, u => dist(u, here) < 2.6 + u.radius, n(28, 42, 56, 70, 84) + A * 0.2, u => s.add(u, 'slow', 0.35, 1.2), 'burn'); dash(5, 21); return {}; }
    const p = at(8); s.noise(p, '찻물 끓는 소리', a.team); fx(s, 'gather', p, { r: 5.6 }); zone(s, a, 'warmth', p, 5.6, 5, n(26, 42, 58) + A * 0.12); s.area(a, u => dist(u, p) < 5.6 + u.radius, n(80, 130, 180) + A * 0.4, u => s.add(u, 'slow', 0.4, 1.5), 'burn'); return {};
  }
  if (ch === 43) {
    if (k === 'Q') { s.tele(a, 'cone', here, ang, 4.2, 0.6, 0.22); s.later(0.22, () => { if (!a.alive) return; const v = n(62, 92, 122, 152, 182) + A * 0.46; fx(s, 'hew', a, { ang, r: 4.2 }); s.area(a, u => s.inArc(a, ang, 4.2, 0.6, u), v, u => s.add(u, 'slow', 0.25, 1), 'heavy'); for (const z of mine(s, a, 'tree')) if (s.inArc(a, ang, 4.8, 0.75, asUnit(z))) { z.until = 0; fell(s, a, { x: z.x, z: z.z }, ang, 6.5, v * 0.8, 0.9); } }); return {}; }
    if (k === 'W') { cap(mine(s, a, 'tree'), 2); const z = zone(s, a, 'tree', s.world.nearestOpen(at(5.5)), 1.1, 10); fx(s, 'plant', z, { r: 1.8 }); s.area(a, u => dist(u, z) < 1.8 + u.radius, n(38, 56, 74, 92, 110) + A * 0.26, u => s.add(u, 'slow', 0.3, 1), 'heavy'); s.giveShield(a, n(40, 60, 80, 100, 120) + a.maxHp * 0.035, 3); return {}; }
    if (k === 'E') { if (rooted) return false; fx(s, 'logride', a, { ang, r: 2 }); dash(6.4, 18, u => { s.hit(a, u, n(48, 72, 96, 120, 144) + A * 0.36, true, 'heavy'); s.shove(u, sin, cos, 2.4); s.add(u, 'slow', 0.35, 1); s.onSkillHit(a, u); return false; }); return {}; }
    s.tele(a, 'cone', here, ang, 11, 0.55, 0.5); s.noise(a, '나무 쓰러지는 소리', a.team); const v = n(120, 190, 260) + A * 0.55, got = new Set<number>(); [-0.44, 0.44, -0.22, 0.22, 0].forEach((d, i) => s.later(0.5 + i * 0.13, () => { if (!a.alive) return; const g = ang + d; fx(s, 'timber', here, { ang: g, r: 11 }); s.later(0.25, () => { if (!a.alive) return; for (const u of [...s.foes(a.team)]) if (s.inLine(here, g, 11, 1.9, u)) { const o = got.has(u.uid); got.add(u.uid); s.hit(a, u, v * (o ? 0.25 : 1), true, 'heavy'); if (u.alive && !o) s.add(u, 'stun', 1, 0.95); s.onSkillHit(a, u); } }); })); return {};
  }
  if (ch === 44) {
    const hot = (u: Unit) => marksOf(s, a, u);
    if (k === 'Q') { fx(s, 'pinch', a, { ang, r: 7 }); s.area(a, u => s.inArc(a, ang, 7, 0.42, u), n(58, 86, 114, 142, 170) + A * 0.5, undefined, 'burn'); return {}; }
    if (k === 'W') { const p = at(8.5); s.tele(a, 'circle', p, 0, 0, 2.8, 0.4); s.later(0.4, () => { if (!a.alive) return; fx(s, 'spill', p, { r: 2.8 }); s.area(a, u => dist(u, p) < 2.8 + u.radius, n(36, 54, 72, 90, 108) + A * 0.28, undefined, 'burn'); zone(s, a, 'spice', p, 2.8, 4, n(12, 18, 24, 30, 36) + A * 0.09); }); return {}; }
    if (k === 'E') { if (rooted) return false; fx(s, 'sneeze', a, { r: 3.2 }); s.area(a, u => dist(u, here) < 3.2 + u.radius, n(40, 60, 80, 100, 120) + A * 0.3, u => { away(s, u, here, 2); s.add(u, 'slow', 0.35, 1.2); }, 'burn'); dash(5.2, 22); return {}; }
    s.tele(a, 'line', here, ang, 12, 5, 0.6); s.noise(a, '모래바람 소리', a.team); s.later(0.6, () => { if (!a.alive) return; const z = zone(s, a, 'sirocco', here, 2.8, 2.4, n(38, 60, 82) + A * 0.16); z.vx = sin * 5; z.vz = cos * 5; }); void hot; return {};
  }
  if (ch === 45) {
    if (k === 'Q') { const v = n(34, 51, 68, 85, 102) + A * 0.36; for (const i of [0, 1]) s.later(0.05 + i * 0.16, () => { if (!a.alive) return; fx(s, 'shave', a, { ang: a.dir, r: 3.8, f: i }); s.area(a, u => s.inArc(a, a.dir, 3.8, 0.55, u), 0.1, u => s.hit(a, u, v * (marksOf(s, a, u) ? 1.25 : 1), true, 'cut'), 'cut'); }); return {}; }
    if (k === 'W') { const p = at(8); s.tele(a, 'circle', p, 0, 0, 2.4, 0.35); s.later(0.35, () => { if (!a.alive) return; fx(s, 'lather', p, { r: 2.4 }); s.area(a, u => dist(u, p) < 2.4 + u.radius, n(44, 66, 88, 110, 132) + A * 0.36, u => { s.add(u, 'slow', 0.45, 1.6); s.add(u, 'ah', 0.4, 3); }, 'light'); }); return {}; }
    if (k === 'E') { if (rooted) return false; const u = near(s, a, at(6), 2.2).filter(x => dist(x, a) < 7.5)[0]; if (u) { const g = to(here, u), p = s.world.nearestOpen(step(u, g, 1.5 + u.radius)), L = dist(here, p) || 1; fx(s, 'swivel', u, { r: 1.8 }); a.dash = { dx: (p.x - here.x) / L, dz: (p.z - here.z) / L, left: L, sp: 28, hits: new Set() }; s.later(L / 28 + 0.05, () => { if (!a.alive || !u.alive || dist(a, u) > 3.4) return; a.dir = to(a, u); mark(s, a, u, 1, 3); s.hit(a, u, n(44, 66, 88, 110, 132) + A * 0.36, true, 'cut'); s.onSkillHit(a, u); }); a.atkAt = Math.min(a.atkAt, s.t + 0.25); return { turn: false }; } dash(4.2, 23); return { cd: 0.6 }; }
    const u = near(s, a, at(7), 2.4).filter(x => dist(x, a) < 8.5)[0]; if (!u) return false; const g = to(here, u), L = Math.max(0, dist(here, u) - 1.4); s.noise(a, '가위 소리', a.team); a.dash = { dx: Math.sin(g), dz: Math.cos(g), left: rooted ? 0 : L, sp: 30, hits: new Set() }; s.add(a, 'dr', 0.25, 1.2); const v = n(34, 54, 74) + A * 0.22; for (let i = 0; i < 5; i++) s.later(L / 30 + 0.1 + i * 0.14, () => { if (!a.alive || !u.alive || dist(a, u) > 4.5) return; a.dir = to(a, u); fx(s, 'shave', a, { ang: a.dir, r: 3, f: i % 2 }); s.hit(a, u, v + (big(u) ? 0 : (u.maxHp - u.hp) * 0.028), true, 'cut'); s.onSkillHit(a, u); if (!u.alive) a.cd.R = s.t + (a.cd.R - s.t) * 0.5; }); return { turn: false };
  }
  if (ch === 46) {
    if (k === 'Q') { const v = n(46, 69, 92, 115, 138) + A * 0.42, got = new Map<number, number>(); for (const d of [-0.17, 0, 0.17]) s.shoot(a, ang + d, { sp: 32, range: 9.5, r: 0.5, look: 'rib', onHit: u => { const m = got.get(u.uid) ?? 0; got.set(u.uid, m + 1); s.hit(a, u, v * (m ? 0.4 : 1), true, 'light'); if (!m) s.onSkillHit(a, u); } }); return {}; }
    if (k === 'W') { const p = step(here, ang, 1.8), z = zone(s, a, 'parasol', p, 1.7, 3); z.face = ang; fx(s, 'unfurl', p, { ang, r: 2 }); const v = n(44, 64, 84, 104, 124) + A * 0.24; for (const m of s.mates(a)) if (dist(m, here) < 4) s.giveShield(m, v, 3); s.area(a, u => dist(u, p) < 2.2 + u.radius, n(30, 45, 60, 75, 90) + A * 0.22, u => away(s, u, here, 1.6), 'light'); return {}; }
    if (k === 'E') { if (rooted) return false; fx(s, 'drift', a, { ang, r: 2 }); dash(6.2, 17, undefined, true); s.later(0.38, () => { if (!a.alive) return; fx(s, 'unfurl', a, { ang, r: 2.4 }); s.area(a, u => dist(u, a) < 2.4 + u.radius, n(42, 62, 82, 102, 122) + A * 0.32, u => { away(s, u, a, 2); s.add(u, 'slow', 0.3, 1.2); }, 'light'); }); return {}; }
    const p = at(10); s.tele(a, 'circle', p, 0, 0, 5.2, 0.6); s.noise(p, '빗소리', a.team); const v = n(30, 48, 66) + A * 0.16; for (let i = 0; i < 8; i++) s.later(0.6 + i * 0.22, () => { if (!a.alive) return; const g = i * 2.4, q = step(p, g, i % 3 * 1.6); fx(s, 'brolly', q, { r: 2.6 }); s.area(a, u => dist(u, p) < 5.2 + u.radius, v * (i === 7 ? 2 : 1), u => s.add(u, 'slow', 0.3, 0.8), 'light'); }); return {};
  }
  if (ch === 47) {
    if (k === 'Q') { s.tele(a, 'line', here, ang, 7, 1.8, 0.3); s.later(0.3, () => { if (!a.alive) return; fx(s, 'vein', here, { ang, r: 7 }); s.area(a, u => s.inLine(from, ang, 7, 1.8, u), n(60, 90, 120, 150, 180) + A * 0.42, u => { if (dist(u, here) > 4.4) s.add(u, 'stun', 1, 0.55); else s.add(u, 'slow', 0.35, 1.2); }, 'heavy'); }); return {}; }
    if (k === 'W') { fx(s, 'prop', a, { r: 3.6 }); const z = zone(s, a, 'timbering', { x: here.x, z: here.z }, 3.6, 4); void z; for (const m of s.mates(a)) if (dist(m, a) < 3.6) s.add(m, 'dr', n(0.14, 0.17, 0.2, 0.23, 0.26), 4); s.area(a, u => dist(u, a) < 3.6 + u.radius, n(42, 62, 82, 102, 122) + A * 0.3, u => s.add(u, 'slow', 0.3, 1.2), 'heavy'); return { turn: false }; }
    if (k === 'E') { if (rooted) return false; const L = Math.max(2.5, Math.min(7, dist(here, at(7)))); s.add(a, 'dr', 0.5, L / 12 + 0.1); fx(s, 'burrow', a, { ang, r: L }); dash(L, 12, undefined, true); s.tele(a, 'circle', at(7), 0, 0, 2.4, L / 12); s.later(L / 12 + 0.05, () => { if (!a.alive) return; fx(s, 'surface', a, { r: 2.4 }); s.area(a, u => dist(u, a) < 2.4 + u.radius, n(54, 80, 106, 132, 158) + A * 0.36, u => s.add(u, 'stun', 1, 0.75), 'heavy'); }); return {}; }
    const p = at(8.5); s.tele(a, 'circle', p, 0, 0, 5, 0.85); s.noise(p, '바위 구르는 소리', a.team); s.later(0.85, () => { if (!a.alive) return; fx(s, 'cavein', p, { r: 5 }); s.area(a, u => dist(u, p) < 5 + u.radius, n(140, 220, 300) + A * 0.6, u => s.add(u, 'stun', 1, 1), 'heavy'); zone(s, a, 'rubblebed', p, 5, 3); }); return {};
  }
  if (ch === 48) {
    const glasses = () => mine(s, a, 'looking').filter(z => dist(z, a) < 16);
    if (k === 'Q') { const v = n(68, 101, 134, 167, 200) + A * 0.55, hit = new Set<number>(); let bent = false; s.shoot(a, ang, { sp: 34, range: 10, r: 0.6, look: 'shard', onHit: u => { s.hit(a, u, v * (marksOf(s, a, u) ? 1.15 : 1), true, 'light'); hit.add(u.uid); s.onSkillHit(a, u); }, onPass: p => { if (bent) return; const z = glasses().find(q => dist(q, p) < 1.5); if (z) { bent = true; for (const q of [z, ...glasses().filter(x => x !== z)].slice(0, 2)) glance(s, a, q, v * 0.7, [...hit][0] ?? -1); } } }); return {}; }
    if (k === 'W') { cap(mine(s, a, 'looking'), 3); const z = zone(s, a, 'looking', s.world.nearestOpen(at(8)), 1.2, 12); z.see = 5; z.face = ang; fx(s, 'glaze', z, { r: 1.6 }); s.area(a, u => dist(u, z) < 1.8 + u.radius, n(36, 54, 72, 90, 108) + A * 0.26, u => s.add(u, 'slow', 0.25, 1), 'light'); return {}; }
    if (k === 'E') { if (rooted) return false; const z = glasses().filter(q => dist(q, a) < 11 && dist(q, a) > 1.5 && s.inArc(a, ang, 11, 0.6, asUnit(q))).sort((x, y) => dist(y, a) - dist(x, a))[0]; if (z) { const L = dist(z, a), g = to(a, z); fx(s, 'gleam', a, { tx: +z.x.toFixed(1), tz: +z.z.toFixed(1) }); a.dash = { dx: Math.sin(g), dz: Math.cos(g), left: Math.max(0.5, L - 1), sp: 34, hits: new Set() }; s.giveShield(a, n(36, 54, 72, 90, 108) + A * 0.2, 2); return { turn: false }; } dash(5, 22); return {}; }
    const p = at(9.5); s.tele(a, 'circle', p, 0, 0, 4.6, 0.7); s.noise(p, '유리 깨지는 소리', a.team); const l = glasses(); for (const z of l) s.tele(a, 'circle', z, 0, 0, 3, 0.7); s.later(0.7, () => { if (!a.alive) return; const got = new Set<number>(), v = n(165, 255, 345) + A * 0.78, blow = (q: Vec, r: number, m: number) => { fx(s, 'myriad', q, { r }); for (const u of [...s.foes(a.team)]) if (!got.has(u.uid) && dist(u, q) < r + u.radius) { got.add(u.uid); s.hit(a, u, v * m * (marksOf(s, a, u) ? 1.15 : 1), true, 'light'); if (u.alive) s.add(u, 'slow', 0.5, 1.6); s.onSkillHit(a, u); } }; blow(p, 4.6, 1); for (const z of l) if (z.until > s.t) { z.until = 0; blow({ x: z.x, z: z.z }, 3, 0.75); } }); return {};
  }
  if (ch === 50) {
    if (k === 'Q') { const v = n(44, 65, 86, 107, 128) + A * 0.36, got = new Map<number, number>(); for (const d of [-1, 1]) s.shoot(a, ang + d * 0.055, { sp: 31, range: 10, r: 0.6, look: 'swallow', onHit: u => { const m = got.get(u.uid) ?? 0; got.set(u.uid, m + 1); s.hit(a, u, v * (m ? 0.6 : 1), true, 'light'); s.onSkillHit(a, u); } }); return {}; }
    if (k === 'W') { const v = n(62, 92, 122, 152, 182) + A * 0.48; fx(s, 'uncoil', a, { ang, r: 1.6 }); serpent(s, a, ang, u => { fx(s, 'snakebite', u, { r: 1.5 }); s.hit(a, u, v, true, 'cut'); s.add(u, 'root', 1, n(0.8, 0.9, 1, 1.1, 1.2)); s.onSkillHit(a, u); }); return {}; }
    if (k === 'E') { if (rooted) return false; fx(s, 'flutter', a, { ang, r: 2.3 }); const z = zone(s, a, 'butterflies', here, 2.3, 2); void z; s.add(a, 'dr', 0.35, 0.5); dash(5.6, 19, undefined, true); s.area(a, u => dist(u, here) < 2.3 + u.radius, n(36, 54, 72, 90, 108) + A * 0.26, undefined, 'light'); return {}; }
    s.tele(a, 'line', here, ang, 11, 3.6, 0.6); s.noise(a, '범의 울음', a.team); s.later(0.6, () => { if (!a.alive) return; fx(s, 'tigerink', here, { ang, r: 11 }); s.area(a, u => s.inLine(from, ang, 11, 3.6, u), n(150, 235, 320) + A * 0.72, u => { s.shove(u, sin, cos, 1.8); s.add(u, 'stun', 1, 0.6); inked(s, a, u); inked(s, a, u); }, 'heavy'); }); return {};
  }
  if (ch === 51) {
    if (k === 'Q') { fx(s, 'flagsweep', a, { ang, r: 4 }); s.area(a, u => s.inArc(a, ang, 4, 1.15, u), n(27, 41, 55, 69, 83) + A * 0.22, undefined, 'heavy'); s.later(0.32, () => { if (!a.alive) return; const p = { x: a.x, z: a.z } as Actor; fx(s, 'lunge', p, { ang, r: 6.2 }); s.area(a, u => s.inLine(p, ang, 6.2, 1.8, u), n(32, 48, 64, 80, 96) + A * 0.27, u => s.add(u, 'slow', 0.35, 1.4), 'heavy'); }); return {}; }
    if (k === 'W') { const p = s.world.nearestOpen(at(6)); s.tele(a, 'circle', p, 0, 0, 2.6, 0.3); s.later(0.3, () => { if (!a.alive) return; for (const z of mine(s, a, 'banner')) z.until = 0; const z = zone(s, a, 'banner', p, 4.5, 8, n(0.07, 0.085, 0.1, 0.115, 0.13)); z.st = lv; fx(s, 'plantflag', p, { r: 2.6 }); s.area(a, u => dist(u, p) < 2.6 + u.radius, n(34, 52, 70, 88, 106) + A * 0.26, u => s.add(u, 'slow', 0.3, 1.2), 'heavy'); }); return {}; }
    if (k === 'E') { if (rooted) return false; s.add(a, 'haste', n(0.32, 0.35, 0.38, 0.41, 0.44), 2); s.giveShield(a, (n(36, 52, 68, 84, 100) + a.maxHp * 0.035) * (s.alone ? 0.55 : s.pair ? 0.7 : 1), 2.5); fx(s, 'doubletime', a, { uid: a.uid, r: 1.6 }); const v = n(36, 54, 72, 90, 108) + A * 0.28, end = s.t + 2; const run = () => { if (!a.alive || s.t > end || s.has(a, 'stun')) return; const u = near(s, a, a, 1.1)[0]; if (u) { const g = to(a, u); a.dir = g; fx(s, 'bump', u, { ang: g, r: 1.8 }); s.hit(a, u, v, true, 'heavy'); s.shove(u, Math.sin(g), Math.cos(g), 2.2); s.add(u, 'stun', 1, s.alone ? 0.45 : s.pair ? 0.55 : 0.65); s.onSkillHit(a, u); return; } s.later(0.1, run); }; s.later(0.1, run); return { turn: false }; }
    const o = step(here, ang, -2.4), z = zone(s, a, 'honorguard', o, 3, 1.6), hit = new Set<number>(), kept = new Set<number>(), v = n(125, 190, 255) + A * 0.5; z.face = ang; s.tele(a, 'line', here, ang, 13, 6, 0.4); s.noise(a, '행진곡', a.team); fx(s, 'fanfare', a, { ang, r: 3 });
    const go = (i: number) => { if (z.until <= s.t || i > 26) { z.until = 0; return; } if (i > 5) { z.x += sin * 0.72; z.z += cos * 0.72; } const box = (u: Vec) => { const x = u.x - z.x, y = u.z - z.z; return Math.abs(x * sin + y * cos) < 1.3 && Math.abs(x * cos - y * sin) < 3.2; };
      if (i > 5) { for (const u of [...s.foes(a.team)]) if (!hit.has(u.uid) && box(u)) { hit.add(u.uid); s.hit(a, u, v, true, 'heavy'); if (u.alive) { s.shove(u, sin, cos, 3); s.add(u, 'slow', 0.4, 1.6); } s.onSkillHit(a, u); } for (const m of s.mates(a)) if (!kept.has(m.uid) && box(m)) { kept.add(m.uid); s.giveShield(m, n(80, 130, 180) + A * 0.3, 3.5); } } s.later(0.05, () => go(i + 1)); }; go(0); return {};
  }
  if (ch === 52) {
    const f = (a.scrap ?? 0) % 3; a.mien = f; a.scrap = (f + 1) % 3;
    if (k === 'Q') { const v = n(56, 83, 110, 137, 164) + A * 0.46; s.shoot(a, ang, { sp: 25, range: 9.8, r: 0.75, look: 'mask' + f, onHit: u => { fx(s, 'maskpop', u, { r: 2, f }); s.hit(a, u, v, true, 'light'); s.onSkillHit(a, u); for (const o of [...s.foes(a.team)]) if (o !== u && dist(o, u) < 2 + o.radius) { s.hit(a, o, v * 0.55, true, 'light'); s.onSkillHit(a, o); } } }); return {}; }
    if (k === 'W') { cap(mine(s, a, 'audience'), 1); const z = zone(s, a, 'audience', s.world.nearestOpen(at(7.5)), 3.2, 5), v = n(24, 36, 48, 60, 72) + A * 0.18; fx(s, 'usher', z, { r: 1.6 }); const clap = () => { if (!a.alive || z.until <= s.t) return; fx(s, 'applause', z, { r: 3.2, f }); s.area(a, u => dist(u, z) < 3.2 + u.radius, v, undefined, 'light'); s.later(1.15, clap); }; s.later(0.5, clap); return {}; }
    if (k === 'E') { if (rooted) return false; fx(s, 'curtaincall', a, { ang, r: 1.8, f }); s.giveShield(a, n(40, 58, 76, 94, 112) + A * 0.18, 2.2); const v = n(42, 63, 84, 105, 126) + A * 0.32; s.tele(a, 'circle', here, 0, 0, 2.4, 0.5); s.later(0.5, () => { if (!a.alive) return; fx(s, 'maskpop', here, { r: 2.4, f }); s.area(a, u => dist(u, here) < 2.4 + u.radius, v, undefined, 'light'); }); dash(5.4, 21); return {}; }
    const p = at(9.5), v = [n(55, 85, 115) + A * 0.24, n(65, 100, 135) + A * 0.28, n(105, 165, 225) + A * 0.48]; s.noise(p, '막 오르는 소리', a.team); s.tele(a, 'circle', p, 0, 0, 4.6, 0.55);
    v.forEach((d, i) => s.later(0.55 + i * 0.5, () => { if (!a.alive) return; fx(s, 'maskfall', p, { r: 4.6, f: i }); a.mien = i; s.area(a, u => dist(u, p) < 4.6 + u.radius, d, u => { if (i === 0) s.add(u, 'slow', 0.45, 0.9); if (i === 1) s.add(u, 'root', 1, 0.7); }, i === 2 ? 'heavy' : 'light'); if (i < 2) s.tele(a, 'circle', p, 0, 0, 4.6, 0.5); })); return {};
  }
  if (ch === 53) {
    if (k === 'Q') { const p = at(7); fx(s, 'sandtoss', a, { tx: +p.x.toFixed(1), tz: +p.z.toFixed(1) }); s.tele(a, 'circle', p, 0, 0, 2.3, 0.36); s.later(0.36, () => { if (!a.alive) return; fx(s, 'sandburst', p, { r: 2.3 }); s.area(a, u => dist(u, p) < 2.3 + u.radius, n(62, 92, 122, 152, 182) + A * 0.54, u => s.add(u, 'slow', 0.35, 1.4), 'heavy'); }); return {}; }
    if (k === 'W') { const v = n(58, 86, 114, 142, 170) + A * 0.46; s.shoot(a, ang, { sp: 26, range: 8, r: 0.65, look: 'tether', onHit: u => { s.hit(a, u, v * 0.4, true, 'cut'); s.add(u, 'slow', 0.3, 1); s.onSkillHit(a, u); fx(s, 'tieup', u, { uid: u.uid, r: 1.2 }); s.later(1, () => { if (!a.alive || !u.alive) return; const up = big(u) ? 0.3 : n(0.8, 0.85, 0.9, 0.95, 1); s.add(u, 'stun', 1, up); fx(s, 'liftoff', u, { uid: u.uid, r: 1.6, f: up }); s.later(up, () => { if (!a.alive || !u.alive) return; fx(s, 'dropstomp', u, { r: 1.8 }); s.hit(a, u, v * 0.7, true, 'heavy'); }); }); } }); return {}; }
    if (k === 'E') { if (rooted) return false; fx(s, 'takeoff', a, { ang, r: 1.8, uid: a.uid }); s.add(a, 'dr', 0.3, 0.6); s.giveShield(a, n(50, 72, 94, 116, 138) + a.maxHp * 0.04, 3); dash(Math.max(2, dist(at(6.4), a)), 15, undefined, true); const v = n(48, 72, 96, 120, 144) + A * 0.38; s.later(0.45, () => { if (!a.alive) return; const p = { x: a.x, z: a.z }; fx(s, 'dropstomp', p, { r: 2.6 }); s.area(a, u => dist(u, p) < 2.6 + u.radius, v, u => s.add(u, 'slow', 0.4, 1.6), 'heavy'); }); return {}; }
    const p = at(10); s.noise(p, '열기구 추락하는 소리', a.team); s.tele(a, 'circle', p, 0, 0, 4.8, 1.05); fx(s, 'balloonfall', p, { r: 4.8, ang }); s.later(1.05, () => { if (!a.alive) return; fx(s, 'crashland', p, { r: 4.8 }); s.area(a, u => dist(u, p) < 4.8 + u.radius, n(150, 235, 320) + A * 0.62, u => s.add(u, 'stun', 1, 0.8), 'heavy'); zone(s, a, 'canopy', p, 4.4, 4, n(20, 32, 44) + A * 0.1); }); return {};
  }
  if (ch === 54) {
    const m = joints(s, a), up = 1 + m * 0.03;
    if (k === 'Q') { const len = 6.2 + m * 0.5, v = (n(70, 102, 134, 166, 198) + A * 0.58) * up; s.tele(a, 'line', here, ang, len, 1.8, 0.16); s.later(0.16, () => { if (!a.alive) return; fx(s, 'drakethrust', here, { ang, r: len, f: m }); s.area(a, u => s.inLine(from, ang, len, 1.8, u), v, u => s.add(u, 'slow', 0.25, 1), 'heavy'); }); return {}; }
    if (k === 'W') { s.giveShield(a, (n(56, 82, 108, 134, 160) + a.maxHp * 0.045) * up, 2.5); const z = zone(s, a, 'papercoil', a, 3.3, 1.5), v = n(24, 36, 48, 60, 72) + A * 0.18; z.follow = 1; for (let i = 1; i < 4; i++) s.later(i * 0.4, () => { if (a.alive) for (const u of [...s.foes(a.team)]) if (dist(u, a) < 3.3 + u.radius) s.hit(a, u, v, true, 'cut'); }); s.later(1.5, () => { if (!a.alive) return; fx(s, 'uncoil', a, { r: 3.6 }); s.area(a, u => dist(u, a) < 3.6 + u.radius, v * 1.6, u => s.add(u, 'root', 1, 0.6), 'heavy'); }); return { turn: false }; }
    if (k === 'E') { if (rooted) return false; const v = (n(54, 80, 106, 132, 158) + A * 0.44) * up; fx(s, 'drakeride', a, { ang, r: 6.4, uid: a.uid }); dash(Math.min(6.4, Math.max(2.5, c.d)), 18, u => { s.hit(a, u, v, true, 'heavy'); s.onSkillHit(a, u); s.add(u, 'slow', 0.35, 1.2); s.add(a, 'swift', 0.22, 1.6); return false; }); return {}; }
    const p = at(9), v = (n(160, 250, 340) + A * 0.7) * (1 + m * 0.05); a.scrap = 0; s.noise(p, '용이 하늘로 오르는 소리', a.team); s.tele(a, 'circle', p, 0, 0, 4.6, 1.3); fx(s, 'drakecircle', p, { r: 4.6 });
    for (let i = 1; i < 5; i++) s.later(i * 0.28, () => { if (a.alive) for (const u of [...s.foes(a.team)]) if (dist(u, p) < 4.6 + u.radius) { pull(s, u, p, 0.8, 0.9); s.hit(a, u, v * 0.06, true, 'light'); } });
    s.later(1.3, () => { if (!a.alive) return; fx(s, 'ascend', p, { r: 4.6 }); s.area(a, u => dist(u, p) < 4.6 + u.radius, v, u => s.add(u, 'stun', 1, 0.75), 'heavy'); }); return {};
  }
  if (ch === 63) {
    if (k === 'Q') { fx(s, 'topthrow', a, { ang, r: 1.4 }); const v = n(70, 100, 130, 160, 190) + A * 0.58, end = clearTo(s, a, ang, 9); let got = false; s.shoot(a, ang, { sp: 26, range: 9, r: 0.6, look: 'topshot', onHit: u => { got = true; s.hit(a, u, v, true, 'heavy'); s.add(u, 'slow', 0.25, 1); spin(s, a, u); s.onSkillHit(a, u); } }); s.later(dist(end, a) / 26 + 0.06, () => { if (!got && a.alive) spin(s, a, end); }); return {}; }
    if (k === 'W') { const p = s.world.nearestOpen(at(9)); if (!mine(s, a, 'spintop').length) spin(s, a, { x: a.x, z: a.z }); const L = mine(s, a, 'spintop'), v = n(24, 35, 46, 57, 68) + A * 0.2, cut = new Map<number, number>(), from = L.map(z => ({ x: z.x, z: z.z })); s.tele(a, 'circle', p, 0, 0, 2.6, 0.5); fx(s, 'toprally', p, { r: 2.6 });
      for (let i = 1; i <= 10; i++) s.later(i * 0.05, () => { if (!a.alive) return; L.forEach((z, j) => { if (z.until <= s.t) return; const g = j * Math.PI / 2, q = { x: p.x + Math.sin(g) * 0.9, z: p.z + Math.cos(g) * 0.9 }; z.x = from[j].x + (q.x - from[j].x) * i / 10; z.z = from[j].z + (q.z - from[j].z) * i / 10; for (const u of [...s.foes(a.team)]) { const id = u.uid * 8 + j; if (!cut.has(id) && dist(u, z) < 1.2 + u.radius) { cut.set(id, 1); s.hit(a, u, v, true, 'light'); } } }); });
      const w = n(56, 82, 108, 134, 160) + A * 0.42; s.later(0.52, () => { if (!a.alive) return; const m = mine(s, a, 'spintop').length; fx(s, 'topclash', p, { r: 2.6 }); s.area(a, u => dist(u, p) < 2.6 + u.radius, w * (0.8 + m * 0.1), u => s.add(u, 'slow', 0.4, 1.5), 'heavy'); }); return {}; }
    if (k === 'E') { if (rooted) return false; fx(s, 'topwhirl', a, { ang, r: 5 }); spin(s, a, { x: a.x, z: a.z }); dash(5, 21); s.add(a, 'haste', 0.25, 1.5); return {}; }
    const z = zone(s, a, 'bigtop', step(a, ang, 1.2), 3, 3.1), v = n(26, 40, 54) + A * 0.13, w = n(110, 170, 230) + A * 0.55; z.face = ang; s.noise(a, '커다란 팽이 도는 소리', a.team); s.tele(a, 'line', here, ang, 10, 3, 0.4); let i = 0;
    const go = () => { if (!a.alive) { z.until = s.t; return; } const q = step(z, ang, 0.17); if (!s.world.blocked(q.x, q.z)) { z.x = q.x; z.z = q.z; } if (i % 8 === 0) for (const u of [...s.foes(a.team)]) if (dist(u, z) < 3.2 + u.radius) { s.hit(a, u, v, true, 'light'); if (u.alive) { pull(s, u, z, 1.2, 1); s.add(u, 'slow', 0.3, 0.6); } } if (++i < 58) { s.later(0.05, go); return; } z.until = s.t; fx(s, 'topfall', z, { r: 3.4, ang }); s.area(a, u => dist(u, z) < 3.4 + u.radius, w, u => s.add(u, 'stun', 1, 0.9), 'heavy'); }; s.later(0.1, go); return {};
  }
  if (ch === 62) {
    if (k === 'Q') { fx(s, 'pinthrow', a, { ang, r: 1.4 }); const v = n(64, 92, 120, 148, 176) + A * 0.58; s.shoot(a, ang, { sp: 30, range: 8, r: 0.55, look: 'pinshot', onHit: u => { s.hit(a, u, v, true, 'cut'); if (u.alive) { s.add(u, 'slow', 0.3, 1.2); pin(s, a, u); } s.onSkillHit(a, u); } }); return {}; }
    if (k === 'W') { fx(s, 'mothdust', a, { r: 3 }); s.area(a, u => dist(u, a) < 3 + u.radius, n(30, 46, 62, 78, 94) + A * 0.25, u => { s.add(u, 'slow', 0.4, 1.4); pin(s, a, u); }, 'light'); s.add(a, 'smoke', 1, 1.8); s.add(a, 'haste', 0.28, 1.8); return {}; }
    if (k === 'E') { if (rooted) return false; const p = s.world.nearestOpen(at(6)), L = dist(here, p) || 1; fx(s, 'mothleap', a, { ang, r: L }); a.dash = { dx: (p.x - here.x) / L, dz: (p.z - here.z) / L, left: L, sp: 24, hits: new Set() }; const v = n(62, 90, 118, 146, 174) + A * 0.55; s.later(L / 24 + 0.04, () => { if (!a.alive) return; let got = false; fx(s, 'netdrop', a, { r: 2 }); s.area(a, u => dist(u, a) < 2 + u.radius, v, u => { got ||= pinned(s, a, u); pin(s, a, u); s.add(u, 'slow', 0.25, 1); }, 'cut'); if (got) a.cd.E -= Math.max(0, a.cd.E - s.t) * 0.5; a.atkAt = Math.min(a.atkAt, s.t + 0.1); }); return {}; }
    const p = at(8); s.tele(a, 'circle', p, 0, 0, 3, 0.5); s.noise(p, '유리 닫히는 소리', a.team); s.later(0.5, () => { if (!a.alive) return; fx(s, 'glasscase', p, { r: 3 }); s.area(a, u => dist(u, p) < 3 + u.radius, n(140, 215, 290) + A * 0.8, u => { if (pinned(s, a, u)) { s.add(u, 'root', 1, 1.2); if (!big(u)) s.hit(a, u, (u.maxHp - u.hp) * 0.13, true, 'cut'); } s.add(u, 'slow', 0.4, 1.8); pin(s, a, u); }, 'cut'); }); return {};
  }
  if (ch === 61) {
    const poke = (l: string, o: Vec, g: number, r: number, w: number, v: number, t: number, f?: (u: Unit) => void) => { fx(s, l, o, { ang: g, r }); s.area(a, u => s.inLine(o, g, r, w, u), 0.1, u => { const e = tip(o, u, t); if (e) point(s, a, u); s.hit(a, u, v * (e ? 1.3 : 1), true, 'cut'); f?.(u); }, 'cut'); };
    if (k === 'Q') { const o = { x: a.x, z: a.z }; if (!rooted) a.dash = { dx: Math.sin(ang), dz: Math.cos(ang), left: 1.6, sp: 22, hits: new Set() }; poke('pante', o, ang, 5.4, 1.2, n(58, 84, 110, 136, 162) + A * 0.62, 2.6); return {}; }
    if (k === 'W') { const t0 = s.t; s.add(a, 'dr', 0.45, 1); fx(s, 'engarde', a, { ang, r: 1.6, uid: a.uid }); const go = () => { if (!a.alive || s.t - t0 > 1.02) return; const q = a.hurtAt > t0 ? s.actors.find(m => m.uid === a.hurtBy && m.alive && m.team !== a.team) ?? near(s, a, a, 4.6)[0] : undefined; if (!q) { s.later(0.05, go); return; } const g = dist(q, a) < 7 ? to(a, q) : ang; a.dir = g; poke('riposte', { x: a.x, z: a.z }, g, 4.6, 1.6, n(62, 90, 118, 146, 174) + A * 0.55, 9, u => { s.add(u, 'stun', 1, 0.7); point(s, a, u); }); }; s.later(0.05, go); return {}; }
    if (k === 'E') { if (rooted) return false; fx(s, 'footwork', a, { ang, r: 4 }); dash(4, 24); a.cd.Q = s.t + Math.max(0, a.cd.Q - s.t) * 0.5; s.add(a, 'haste', 0.18, 1.6); a.atkAt = Math.min(a.atkAt, s.t + 0.2); return {}; }
    if (rooted) return false; const o = { x: a.x, z: a.z }; s.noise(o, '구령 소리', a.team); s.tele(a, 'line', o, ang, 9.5, 2.2, 0.45); fx(s, 'salute', o, { ang, r: 9.5 }); s.add(a, 'dr', 0.3, 0.9);
    s.later(0.45, () => { if (!a.alive || s.has(a, 'stun')) return; const p = { x: a.x, z: a.z }; a.dash = { dx: Math.sin(ang), dz: Math.cos(ang), left: 8.2, sp: 42, hits: new Set() }; fx(s, 'lastpoint', p, { ang, r: 9.5 }); s.area(a, u => s.inLine(p, ang, 9.5, 2.2, u), n(130, 205, 280) + A * 0.85, u => { if (!big(u)) s.hit(a, u, (u.maxHp - u.hp) * 0.14, true, 'cut'); s.add(u, 'root', 1, 0.8); point(s, a, u); if (!u.alive) a.cd.R = s.t + Math.max(0, a.cd.R - s.t) * 0.5; }, 'cut'); }); return {};
  }
  if (ch === 60) {
    if (k === 'Q') { fx(s, 'whistle', a, { ang, r: 1.4 }); loco(s, a, ang, n(74, 106, 138, 170, 202) + A * 0.6); return {}; }
    if (k === 'W') { cap(mine(s, a, 'rail'), 2); const z = layRail(s, a, step(a, ang, 0.6), ang, 9, 10); fx(s, 'laytrack', z, { ang, r: z.r }); s.area(a, u => onRail(z, u, 0.8 + u.radius), n(48, 70, 92, 114, 136) + A * 0.34, u => s.add(u, 'slow', 0.35, 1.2), 'heavy'); return {}; }
    if (k === 'E') { if (rooted) return false; const v = n(56, 80, 104, 128, 152) + A * 0.45, r = mine(s, a, 'rail').filter(z => onRail(z, a, 2.4)).sort((x, y) => y.r - x.r)[0]; let g = ang, L = 4.6; if (r) { const f = r.face!, fw = Math.cos(ang - f) >= 0, e = fw ? step(r, f, r.r) : { x: r.x, z: r.z }; if (dist(e, a) > 2) { g = to(a, e); L = Math.max(4.6, dist(e, a)); } } if (s.alone) s.giveShield(a, 25 + a.level * 7 + a.maxHp * 0.045, 2.5); fx(s, 'railride', a, { ang: g, r: L }); const o = { x: a.x, z: a.z }; a.dash = { dx: Math.sin(g), dz: Math.cos(g), left: L, sp: 24, hits: new Set() }; s.area(a, u => s.inLine(o, g, L, 1.4, u), v, u => { const q = Math.sign((u.x - o.x) * Math.cos(g) - (u.z - o.z) * Math.sin(g)) || 1; s.shove(u, Math.cos(g) * q, -Math.sin(g) * q, 1.6); }, 'heavy'); return {}; }
    const p = step(a, ang, 0.5), v = n(170, 260, 350) + A * 0.9; s.noise(p, '급행열차 기적', a.team); const z = zone(s, a, 'rail', p, 18, 7); z.face = ang; s.tele(a, 'line', p, ang, 18, 3.2, 0.9); fx(s, 'expresscall', p, { ang, r: 18 }); const got = new Set<number>();
    s.later(0.9, () => { if (!a.alive) { z.until = 0; return; } fx(s, 'express', p, { ang, r: 18 }); for (let i = 0; i < 9; i++) s.later(i * 0.055, () => s.area(a, u => !got.has(u.uid) && s.inLine(step(p, ang, i * 2), ang, 2, 3.2, u), v, u => { got.add(u.uid); s.add(u, 'stun', 1, 1.1); const q = Math.sign((u.x - p.x) * Math.cos(ang) - (u.z - p.z) * Math.sin(ang)) || 1; s.shove(u, Math.cos(ang) * q, -Math.sin(ang) * q, 2); }, 'heavy')); }); return {};
  }
  if (ch === 59) {
    if (k === 'Q') { const p = { x: a.x, z: a.z }; s.tele(a, 'line', p, ang, 8.5, 1.1, 0.24); fx(s, 'paperbird', a, { ang, r: 8.5 }); const v = n(84, 120, 156, 192, 228) + A * 0.66; s.later(0.24, () => { if (a.alive) sever(s, a, u => s.inLine(p, ang, 8.5, 1.1, u), v); }); return {}; }
    if (k === 'W') { cap(mine(s, a, 'shadelamp'), 1); const z = zone(s, a, 'shadelamp', s.world.nearestOpen(at(8)), 2.4, 9); fx(s, 'lampset', z, { r: 2.4 }); s.area(a, u => dist(u, z) < 2.4 + u.radius, n(60, 86, 112, 138, 164) + A * 0.42, u => s.add(u, 'slow', 0.3, 1.2), 'burn'); castShades(s, a, z); return {}; }
    if (k === 'E') { if (rooted) return false; const p = { x: a.x, z: a.z }; dash(5.4, 22); if (s.alone) s.giveShield(a, 30 + a.level * 8 + a.maxHp * 0.05, 2.5); fx(s, 'shadeslip', a, { ang, r: 5.4 }); const c = sever(s, a, u => s.inLine(p, ang, 5.4, 1.3, u), n(68, 96, 124, 152, 180) + A * 0.55); if (c) s.later(0.05, () => { const left = a.cd.E - s.t; if (left > 0) a.cd.E -= left * 0.4; }); return {}; }
    const p = at(9), v = n(84, 130, 176) + A * 0.46; s.noise(p, '막이 오르는 소리', a.team); const z = zone(s, a, 'shadestage', p, 4.4, 3.6); fx(s, 'curtain', p, { r: 4.4 }); castShades(s, a, z);
    for (let i = 0; i < 3; i++) { s.later(0.45 + i, () => { if (a.alive) { s.tele(a, 'circle', p, 0, 0, 4.4, 0.45); fx(s, 'puppet', p, { r: 4.4, f: i }); } }); s.later(0.9 + i, () => { if (a.alive) sever(s, a, u => dist(u, p) < 4.4 + u.radius, v * (i === 2 ? 1.5 : 1), u => i === 2 ? s.add(u, 'root', 1, 1.1) : s.add(u, 'slow', 0.35, 1.1)); }); } return {};
  }
  if (ch === 58) {
    const heal = 22 + a.level * 6 + A * 0.16;
    if (k === 'Q') { fx(s, 'soapblow', a, { ang, r: 2.4 }); const v = n(40, 58, 76, 94, 112) + A * 0.34; for (const i of [-1, 0, 1]) blow(s, a, step(a, ang + i * 0.24, 0.9), ang + i * 0.24, { travel: 7, dmg: v, heal }); return {}; }
    if (k === 'W') { const p = at(8), m = s.mates(a).filter(q => dist(q, p) < 3 && dist(q, a) < 9).sort((x, y) => dist(x, p) - dist(y, p))[0] ?? a, v = n(52, 74, 96, 118, 140) + A * 0.36; s.giveShield(m, n(70, 100, 130, 160, 190) + A * 0.45 + m.maxHp * 0.04, 2.5); fx(s, 'soapwrap', m, { uid: m.uid, r: 1.6 }); s.later(2.5, () => { if (!m.alive) return; fx(s, 'soapburst', m, { r: 3 }); s.area(a, u => dist(u, m) < 3 + u.radius, v, u => { away(s, u, m, 1.8); s.add(u, 'slow', 0.35, 1.4); }, 'light'); }); return {}; }
    if (k === 'E') { if (rooted) return false; const v = n(38, 54, 70, 86, 102) + A * 0.3; for (const m of s.mates(a)) if (dist(m, a) < 6) s.add(m, 'haste', 0.2, 2); fx(s, 'soapfloat', a, { ang, r: 5.2 }); blow(s, a, { x: a.x, z: a.z }, ang, { travel: 0, dmg: v, heal }); dash(5.2, 18); s.later(0.32, () => { if (a.alive) blow(s, a, { x: a.x, z: a.z }, ang, { travel: 1, dmg: v, heal }); }); return {}; }
    const p = at(9), v = n(110, 175, 240) + A * 0.55; s.noise(p, '커다란 방울이 부푸는 소리', a.team); s.tele(a, 'circle', p, 0, 0, 3.2, 0.7); fx(s, 'soapswell', p, { r: 3.2 });
    s.later(0.7, () => { if (!a.alive) return; zone(s, a, 'bigbubble', p, 3.2, 1.2); s.area(a, u => dist(u, p) < 3.2 + u.radius, v, u => s.add(u, 'stun', 1, 1.1), 'light'); for (const m of s.mates(a)) if (dist(m, p) < 3.6) s.giveShield(m, n(120, 180, 240) + A * 0.5, 4); s.later(1.2, () => { fx(s, 'soapburst', p, { r: 3.6 }); if (a.alive) for (let i = 0; i < 6; i++) { const g = ang + i * Math.PI / 3; blow(s, a, step(p, g, 1), g, { travel: 3.4, dmg: v * 0.22, heal }); } }); }); return {};
  }
  if (ch === 57) {
    if (k === 'Q') { fx(s, 'cueshot', a, { ang, r: 2 }); roll(s, a, step(a, ang, 0.8), ang, n(62, 90, 118, 146, 174) + A * 0.5, { range: 10, hue: 1 }); return {}; }
    if (k === 'W') { cap(mine(s, a, 'cushion'), 2); const z = zone(s, a, 'cushion', s.world.nearestOpen(at(7)), 1.7, 9); fx(s, 'cushionset', z, { r: 2.2 }); s.area(a, u => dist(u, z) < 2.2 + u.radius, n(34, 50, 66, 82, 98) + A * 0.24, u => s.add(u, 'slow', 0.35, 1.3), 'heavy'); return {}; }
    if (k === 'E') { if (rooted) return false; const v = n(44, 64, 84, 104, 124) + A * 0.36; dash(4.8, 20); fx(s, 'cueslide', a, { ang, r: 4.8 }); s.later(0.2, () => { if (!a.alive) return; const u = near(s, a, a, 9)[0], g = u ? to(a, u) : ang + Math.PI; fx(s, 'cueshot', a, { ang: g, r: 2 }); roll(s, a, step(a, g, 0.8), g, v, { range: 9, hue: 3, onHit: q => s.add(q, 'slow', 0.4, 1.4) }); }); return {}; }
    const p = at(9), v = n(120, 190, 260) + A * 0.6; s.noise(p, '공 무더기가 깨지는 소리', a.team); s.tele(a, 'circle', p, 0, 0, 3, 0.65); fx(s, 'rackset', p, { r: 1.6 });
    s.later(0.65, () => { if (!a.alive) return; fx(s, 'breakshot', p, { r: 3 }); s.area(a, u => dist(u, p) < 3 + u.radius, v, u => s.add(u, 'stun', 1, 0.8), 'heavy'); const got = new Map<number, number>(); for (let i = 0; i < 8; i++) roll(s, a, p, ang + i * Math.PI / 4 + 0.2, v * 0.24, { range: 8, hue: i, carom: 0, skip: new Set(near(s, a, p, 3).filter(u => (got.set(u.uid, (got.get(u.uid) ?? 0) + 1), got.get(u.uid)! > 2)).map(u => u.uid)) }); }); return {};
  }
  if (ch === 56) {
    if (k === 'Q') { const v = n(42, 62, 82, 102, 122) + A * 0.38; for (const i of [0, 1]) s.later(0.08 + i * 0.36, () => { if (!a.alive) return; fx(s, 'wheelclay', a, { r: 3.5, f: i }); s.area(a, u => dist(u, a) < 3.5 + u.radius, v, u => daub(s, a, u), 'heavy'); }); return { turn: false }; }
    if (k === 'W') { const v = n(68, 100, 132, 164, 196) + A * 0.54; s.later(0.22, () => { if (!a.alive) return; fx(s, 'kilnfire', a, { ang, r: 5.6 }); s.area(a, u => s.inArc(a, ang, 5.6, 0.55, u), v, u => { bake(s, a, u); }, 'burn'); }); return {}; }
    if (k === 'E') { if (rooted) return false; const v = n(44, 66, 88, 110, 132) + A * 0.36; fx(s, 'jarroll', a, { ang, r: 5.8 }); dash(5.8, 21, u => { s.hit(a, u, v, true, 'heavy'); s.add(u, 'slow', 0.4, 1.2); daub(s, a, u); s.onSkillHit(a, u); return false; }); return {}; }
    const p = at(8), v = n(26, 41, 56) + A * 0.13; s.noise(p, '가마에 불 넣는 소리', a.team); s.tele(a, 'circle', p, 0, 0, 4.4, 0.7); s.later(0.7, () => { if (!a.alive) return; fx(s, 'greatkiln', p, { r: 4.4 }); s.area(a, u => dist(u, p) < 4.4 + u.radius, v, u => { pull(s, u, p, 1, 0.8); daub(s, a, u); }, 'heavy'); });
    for (let i = 1; i < 4; i++) s.later(0.7 + i * 0.4, () => { if (a.alive) s.area(a, u => dist(u, p) < 4.4 + u.radius, v, u => { s.add(u, 'slow', 0.3, 0.6); mark(s, a, u, 1, 6); }, 'burn'); });
    s.later(2.3, () => { if (!a.alive) return; fx(s, 'kilnburst', p, { r: 4.8 }); s.area(a, u => dist(u, p) < 4.4 + u.radius, n(100, 160, 220) + A * 0.5, u => { if (!bake(s, a, u, 0.9)) s.add(u, 'slow', 0.4, 1); }, 'heavy'); }); return {};
  }
  if (ch === 55) {
    if (k === 'Q') { const v = n(62, 94, 126, 158, 190) + A * 0.52; s.tele(a, 'line', here, ang, 8.4, 1.7, 0.3); s.later(0.3, () => { if (!a.alive) return; fx(s, 'waveform', here, { ang, r: 8.4 }); s.area(a, u => s.inLine(from, ang, 8.4, 1.7, u), v, undefined, 'heavy'); aftershock(s, a, here, 0, v * 0.55, { ang, len: 8.4, w: 1.7 }); }); return {}; }
    if (k === 'W') { const p = at(8.5), v = n(58, 88, 118, 148, 178) + A * 0.46; s.tele(a, 'circle', p, 0, 0, 2.8, 0.6); s.later(0.6, () => { if (!a.alive) return; fx(s, 'epicenter', p, { r: 2.8 }); s.area(a, u => dist(u, p) < 2.8 + u.radius, v, u => { s.add(u, 'slow', 0.35, 1.4); if (dist(u, p) < 1.2 + u.radius) s.add(u, 'root', 1, 0.8); }, 'heavy'); aftershock(s, a, p, 2.8, v * 0.55); }); return {}; }
    if (k === 'E') { if (rooted) return false; const v = n(46, 70, 94, 118, 142) + A * 0.36; fx(s, 'fault', here, { ang, r: 5.4 }); s.area(a, u => dist(u, here) < 2.4 + u.radius, v, u => s.add(u, 'slow', 0.4, 1.4), 'heavy'); aftershock(s, a, here, 2.4, v * 0.55); dash(5.4, 20); return {}; }
    const m = magnitude(s, a), p = at(10), v = n(62, 98, 134) + A * 0.27; a.scrap = 0; s.noise(p, '땅이 우는 소리', a.team); s.tele(a, 'circle', p, 0, 0, 3.4 + m * 0.2, 0.7);
    for (let i = 0; i < 3; i++) s.later(0.7 + i * 0.75, () => { if (!a.alive) return; const r = 3.4 + i * 0.6 + m * 0.2; fx(s, 'bigquake', p, { r, f: i }); if (i < 2) s.tele(a, 'circle', p, 0, 0, r + 0.6, 0.75); s.area(a, u => dist(u, p) < r + u.radius, v * (1 + i * 0.3), u => i === 2 ? s.add(u, 'stun', 1, 0.8) : s.add(u, 'slow', 0.3, 0.8), 'heavy'); });
    s.later(2.2, () => { if (a.alive) aftershock(s, a, p, 4.6 + m * 0.2, v * 0.5); }); return {};
  }
  // 이네스
  letter(a);
  if (k === 'Q') { const v = n(28, 42, 56, 70, 84) + A * 0.25; for (let i = 0; i < 3; i++) s.later(i * 0.1, () => { if (a.alive) s.shoot(a, ang, { sp: 34, range: 10, r: 0.5, look: 'type', onHit: u => { s.hit(a, u, v, true, 'cut'); if (!i) s.onSkillHit(a, u); } }); }); return {}; }
  if (k === 'W') { const p = at(9); s.tele(a, 'circle', p, 0, 0, 2.6, 0.45); s.later(0.45, () => { if (!a.alive) return; fx(s, 'press', p, { r: 2.6 }); s.area(a, u => dist(u, p) < 2.6 + u.radius, n(56, 83, 110, 137, 164) + A * 0.46, u => s.add(u, 'slow', 0.4, 1.4), 'heavy'); }); return {}; }
  if (k === 'E') { if (rooted) { a.scrap!--; return false; } dash(5.4, 23); s.add(a, 'swift', 0.3, 3); a.atkAt = Math.min(a.atkAt, s.t + 0.2); fx(s, 'newline', a, { ang, r: 2 }); return {}; }
  s.tele(a, 'line', here, ang, 12, 5, 0.65); s.noise(a, '윤전기 소리', a.team); s.later(0.65, () => { if (!a.alive) return; fx(s, 'extra', here, { ang, r: 12 }); s.area(a, u => s.inLine(from, ang, 12, 5, u), n(165, 260, 355) + A * 0.8, u => { s.shove(u, sin, cos, 2.6); s.add(u, 'stun', 1, 0.75); }, 'heavy'); }); return {};
}

/** 새 무기 스물여덟 가지의 D 스킬. 앞의 다섯은 먼저 온 다섯 명의 세 번째 무기 */
export function weaponFifty(s: Sim, a: Actor, w: number, c: Ctx): Out {
  const { ang, sin, cos, A, here, at, rooted, dash } = c, dm = (b: number, r: number) => b + a.level * 9 + A * r;
  const arc = (l: string, r: number, h: number, v: number, f?: (u: Unit) => void, look = 'heavy') => { fx(s, l, a, { ang, r }); return s.area(a, u => s.inArc(a, ang, r, h, u), v, f, look); };
  const round = (l: string, r: number, v: number, f?: (u: Unit) => void, look = 'heavy') => { fx(s, l, a, { r }); return s.area(a, u => dist(u, a) < r + u.radius, v, f, look); };
  const drop = (l: string, max: number, r: number, t: number, v: number, f?: (u: Unit) => void, look = 'heavy') => { const p = at(max); s.tele(a, 'circle', p, 0, 0, r, t); s.later(t, () => { if (!a.alive) return; fx(s, l, p, { r }); s.area(a, u => dist(u, p) < r + u.radius, v, f, look); }); };
  const ball = (look: string, sp: number, range: number, v: number, f?: (u: Unit) => void, pierce = false) => s.shoot(a, ang, { sp, range, r: 0.6, look, pierce, onHit: u => { s.hit(a, u, v, true, 'light'); if (u.alive) f?.(u); s.onSkillHit(a, u); } });
  const one = (l: string, r: number, v: number, f?: (u: Unit) => void, look = 'cut') => { const u = near(s, a, a, r)[0]; if (!u) return false; a.dir = to(a, u); fx(s, l, u, { ang: a.dir, r: 1.8 }); s.hit(a, u, v, true, look); if (u.alive) f?.(u); s.onSkillHit(a, u); return true; };
  if (w === 80) { s.tele(a, 'line', here, ang, 6.5, 1.6, 0.25); s.later(0.25, () => { if (!a.alive) return; fx(s, 'plumb', here, { ang, r: 6.5 }); s.area(a, u => s.inLine(here, ang, 6.5, 1.6, u), dm(48, 0.46), u => pull(s, u, a, 2.6, 2), 'heavy'); }); }
  if (w === 81) for (let i = 0; i < 4; i++) s.later(0.05 + i * 0.12, () => { if (a.alive) { fx(s, 'shave', a, { ang: a.dir, r: 3, f: i % 2 }); s.area(a, u => s.inArc(a, a.dir, 3, 0.6, u), dm(2, 0.17) * 0.6, undefined, 'cut'); } });
  if (w === 82) arc('scoop', 4.2, 0.65, dm(50, 0.48), u => { s.shove(u, sin, cos, 1.6); s.add(u, 'slow', 0.3, 1.2); }, 'burn');
  if (w === 83) { round('swingbob', 4, dm(52, 0.5), u => s.add(u, 'slow', 0.3, 1.2)); return { turn: false }; }
  if (w === 84) for (const d of [-0.24, -0.12, 0, 0.12, 0.24]) s.shoot(a, ang + d, { sp: 33, range: 9, r: 0.45, look: 'card', onHit: u => { s.hit(a, u, dm(8, 0.2) * 0.8, true, 'cut'); s.onSkillHit(a, u); } });
  if (w === 85) { const k = arc('scythe', 5, 0.95, dm(48, 0.5), undefined, 'cut'); if (k) s.heal(a, (20 + a.level * 6 + A * 0.16) * Math.min(3, k) * 0.7); }
  if (w === 86) { if (rooted) return false; let done = false; fx(s, 'pounce', a, { ang, r: 4 }); dash(4, 24, u => { s.hit(a, u, dm(40, 0.42), true, 'cut'); s.onSkillHit(a, u); if (!done) { done = true; s.heal(a, 16 + a.level * 4 + a.maxHp * 0.02); s.add(a, 'swift', 0.35, 3); } return false; }); }
  if (w === 87) { const k = round('flail', 3.8, dm(44, 0.42), u => s.add(u, 'slow', 0.35, 1.4)); s.giveShield(a, 30 + a.level * 6 + a.maxHp * 0.03 * Math.min(3, k), 3); return { turn: false }; }
  if (w === 88) drop('pipe', 9.5, 2.6, 0.5, dm(66, 0.6), u => s.add(u, 'slow', 0.3, 1.2));
  if (w === 89) ball('chordbolt', 34, 12, dm(56, 0.54), u => s.add(u, 'slow', 0.25, 1.2), true);
  if (w === 90) { const p = at(7); fx(s, 'steep', p, { r: 2.8 }); for (const m of s.mates(a)) if (dist(m, p) < 3) warm(s, m, dm(28, 0.2)); s.area(a, u => dist(u, p) < 2.8 + u.radius, dm(34, 0.34), u => s.add(u, 'slow', 0.25, 1.3), 'burn'); }
  if (w === 91) { for (const m of s.mates(a)) if (dist(m, a) < 6) s.giveShield(m, dm(34, 0.24), 3); round('prop', 3.6, dm(24, 0.24), u => away(s, u, here, 1.6), 'light'); return { turn: false }; }
  if (w === 92) arc('hew', 4.4, 0.5, dm(58, 0.5), u => s.add(u, 'stun', 1, 0.55));
  if (w === 93) ball('hatchet', 28, 9, dm(54, 0.5), u => s.add(u, 'slow', 0.35, 1.4));
  if (w === 94) { s.giveShield(a, dm(50, 0.3), 3.5); arc('hew', 3.8, 0.9, dm(24, 0.26), u => { s.shove(u, sin, cos, 2); s.add(u, 'slow', 0.25, 1); }); }
  if (w === 95) drop('spill', 8.5, 2.7, 0.45, dm(62, 0.58), u => s.add(u, 'slow', 0.25, 1.2), 'burn');
  if (w === 96) { round('sneeze', 3.8, dm(46, 0.46), u => { away(s, u, here, 1.6); s.add(u, 'slow', 0.3, 1.2); }, 'burn'); return { turn: false }; }
  if (w === 97 && !one('shave', 3.6, dm(58, 0.58), u => { if (behind(a, u)) s.hit(a, u, dm(10, 0.16), true, 'cut'); })) return false;
  if (w === 98) arc('shave', 4, 0.6, dm(50, 0.5), u => s.add(u, 'ah', 0.35, 3), 'cut');
  if (w === 99) { s.tele(a, 'line', here, ang, 6.4, 1.4, 0.2); s.later(0.2, () => { if (!a.alive) return; fx(s, 'strop', here, { ang, r: 6.4 }); s.area(a, u => s.inLine(here, ang, 6.4, 1.4, u), dm(46, 0.46), u => pull(s, u, a, 3.4, 1.8), 'cut'); }); }
  if (w === 100) { arc('unfurl', 4.6, 0.8, dm(40, 0.4), u => { s.shove(u, sin, cos, 2.6); s.add(u, 'slow', 0.25, 1); }, 'light'); s.giveShield(a, dm(16, 0.18), 2.5); }
  if (w === 101) ball('rib', 42, 16, dm(72, 0.64), u => s.add(u, 'slow', 0.25, 1.2));
  if (w === 102) arc('vein', 4.2, 0.45, dm(54, 0.48), u => s.add(u, 'stun', 1, 0.6));
  if (w === 103) { round('lamplight', 4.6, dm(30, 0.3), u => { s.add(u, 'reveal', 1, 4); s.add(u, 'slow', 0.35, 1.4); }, 'light'); s.giveShield(a, dm(30, 0.24), 3); return { turn: false }; }
  if (w === 104) { const p = at(8.5); fx(s, 'glaze', p, { r: 2 }); glance(s, a, p, dm(62, 0.58), -1); }
  if (w === 105) arc('glasscut', 4.6, 0.5, dm(58, 0.56), u => { mark(s, a, u, 1, 3); s.add(u, 'slow', 0.25, 1); }, 'cut');
  if (w === 106) drop('press', 9.5, 2.5, 0.5, dm(68, 0.62), u => s.add(u, 'slow', 0.25, 1));
  if (w === 107) { if (!one('word', 8.5, dm(52, 0.52), u => s.add(u, 'slow', 0.45, 1.5))) return false; letter(a); }
  if (w === 108) { const u = near(s, a, a, 8)[0]; if (!u) return false; a.dir = to(a, u); for (let i = 0; i < 5; i++) s.later(0.04 + i * 0.09, () => { if (!a.alive || !u.alive) return; fx(s, 'prick', u, { r: 1, f: i }); s.hit(a, u, dm(4, 0.13) * 0.62, true, 'cut'); if (i === 4) { s.add(u, 'slow', 0.35, 1.4); s.onSkillHit(a, u); } }); }
  if (w === 109) drop('inkspill', 9, 2.7, 0.45, dm(62, 0.58), u => s.add(u, 'slow', 0.4, 1.5), 'light');
  if (w === 110) { s.tele(a, 'line', here, ang, 7.5, 1.4, 0.22); s.later(0.22, () => { if (!a.alive) return; fx(s, 'lunge', here, { ang, r: 7.5 }); s.area(a, u => s.inLine(here as Actor, ang, 7.5, 1.4, u), dm(48, 0.46), u => s.add(u, 'stun', 1, 0.6), 'heavy'); }); }
  if (w === 111) { arc('salute', 3.8, 0.9, dm(46, 0.46), undefined, 'cut'); s.add(a, 'swift', 0.35, 3); a.atkAt = Math.min(a.atkAt, s.t + 0.15); }
  if (w === 112) { fx(s, 'maskspin', a, { r: 3.6, f: 0 }); s.area(a, u => dist(u, here) < 3.6 + u.radius, dm(46, 0.46), u => away(s, u, here, 2.2), 'light'); }
  if (w === 113) { const v = dm(46, 0.44); s.shoot(a, ang, { sp: 28, range: 8, r: 0.65, look: 'mask1', onHit: u => { s.hit(a, u, v, true, 'light'); pull(s, u, a, 4, 1.8); s.add(u, 'slow', 0.3, 1); s.onSkillHit(a, u); } }); }
  if (w === 114) for (const i of [0, 1]) s.later(0.12 + i * 0.32, () => { if (!a.alive) return; fx(s, 'bagspin', a, { r: 3.6, uid: a.uid }); s.area(a, u => dist(u, a) < 3.6 + u.radius, dm(27, 0.26), u => { if (i) s.add(u, 'slow', 0.35, 1.4); }, 'heavy'); });
  if (w === 115) arc('burner', 5.4, 0.42, dm(52, 0.52), u => s.add(u, 'slow', 0.25, 1), 'burn');
  if (w === 134) { fx(s, 'whipcrack', a, { ang, r: 6.5 }); let t: Unit | null = null; s.area(a, u => s.inLine(here, ang, 6.5, 1.4, u), dm(48, 0.46), u => { t ??= u; s.add(u, 'slow', 0.4, 1.4); }, 'cut'); if (t) for (const z of mine(s, a, 'spintop').filter(z => dist(z, t!) < 9)) leap(s, a, z, t, 14 + a.level * 2 + a.stats.atk * 0.14); return {}; }
  if (w === 135) { for (const i of [-1, 0, 1]) s.shoot(a, ang + i * 0.2, { sp: 27, range: 7, r: 0.5, look: 'topshot', onHit: u => { s.hit(a, u, dm(26, 0.28), true, 'heavy'); away(s, u, here, 1); if (i === 0) s.onSkillHit(a, u); } }); fx(s, 'topthrow', a, { ang, r: 2 }); return {}; }
  if (w === 132) { for (let i = -2; i <= 2; i++) s.shoot(a, ang + i * 0.17, { sp: 28, range: 6, r: 0.45, look: 'pinshot', onHit: u => { s.hit(a, u, dm(16, 0.2), true, 'cut'); pin(s, a, u); if (i === 0) s.onSkillHit(a, u); } }); fx(s, 'pinthrow', a, { ang, r: 1.8 }); return {}; }
  if (w === 133) { arc('netswing', 5, 0.7, dm(44, 0.4), u => { pull(s, u, a, 2.6, 1.7); s.add(u, 'slow', 0.3, 1); pin(s, a, u); }, 'cut'); return {}; }
  if (w === 130) { for (let i = 0; i < 3; i++) s.later(i * 0.13, () => { if (!a.alive) return; fx(s, 'flurry', a, { ang: a.dir, r: 4.4, f: i }); s.area(a, u => s.inLine({ x: a.x, z: a.z }, a.dir, 4.4, 1.2, u), dm(18, 0.22), u => { if (i === 2) s.add(u, 'slow', 0.4, 1.3); }, 'cut'); }); return {}; }
  if (w === 131) { s.giveShield(a, dm(50, 0.3), 3); round('bladesweep', 3, dm(34, 0.35), u => s.add(u, 'ah', 0.4, 3), 'cut'); return {}; }
  if (w === 128) { fx(s, 'redlight', a, { ang, r: 6.5 }); s.area(a, u => s.inArc(a, ang, 6.5, 0.6, u), dm(48, 0.45), u => { if (s.has(u, 'slow')) s.add(u, 'root', 1, 0.8); s.add(u, 'slow', 0.5, 1.4); }, 'light'); return {}; }
  if (w === 129) { const p = { x: a.x, z: a.z }, r = mine(s, a, 'rail').some(z => onRail(z, a)); const u = [...s.foes(a.team)].filter(u => u.alive && s.inLine(p, ang, 7, 1.1, u) && s.world.clear(p.x, p.z, u.x, u.z, 'shot')).sort((x, y) => dist(x, a) - dist(y, a))[0]; fx(s, 'coupler', a, { ang, r: u ? dist(u, a) : 7 }); if (u) s.area(a, q => q === u, dm(56, 0.5), q => { pull(s, q, a, r ? 5.5 : 3.2, 1.8); s.add(q, 'slow', 0.3, 1); }, 'heavy'); return {}; }
  if (w === 126) { fx(s, 'bigpuppet', a, { ang, r: 5 }); sever(s, a, u => s.inArc(a, ang, 5, 0.7, u), dm(56, 0.52), u => s.add(u, 'slow', 0.35, 1.3)); return {}; }
  if (w === 127) { const p = { x: a.x, z: a.z }; fx(s, 'cutline', a, { ang, r: 7 }); const c = sever(s, a, u => s.inLine(p, ang, 7, 1.1, u), dm(58, 0.55)); if (c) s.heal(a, a.maxHp * 0.06 * Math.min(2, c)); return {}; }
  if (w === 124) { fx(s, 'soapring', a, { ang, r: 4.4 }); s.area(a, u => s.inArc(a, ang, 4.4, 0.8, u), dm(50, 0.5), u => away(s, u, here, 2.6), 'light'); blow(s, a, step(a, ang, 2), ang, { travel: 2, dmg: dm(30, 0.25), heal: 24 + a.level * 6 }); return {}; }
  if (w === 125) { fx(s, 'soapfoam', a, { ang, r: 7 }); s.area(a, u => s.inArc(a, ang, 7, 0.42, u), dm(54, 0.5), u => s.add(u, 'slow', 0.45, 1.7), 'light'); return {}; }
  if (w === 122) { fx(s, 'cuethrust', a, { ang, r: 5.5 }); s.area(a, u => s.inLine(here, ang, 5.5, 1.3, u), dm(58, 0.54), u => away(s, u, here, 2.4), 'cut'); return {}; }
  if (w === 123) { fx(s, 'netspill', a, { ang, r: 2.4 }); for (const i of [-1, 0, 1]) roll(s, a, step(a, ang + i * 0.3, 0.8), ang + i * 0.3, dm(34, 0.3), { range: 8.4, hue: i + 5, carom: 0 }); return {}; }
  if (w === 120) { round('claymallet', 3.7, dm(50, 0.48), u => { away(s, u, here, 2.2); if (!bake(s, a, u)) s.add(u, 'slow', 0.3, 1.2); }); return { turn: false }; }
  if (w === 121) { const v = dm(48, 0.46); let m = 0; fx(s, 'trimcut', a, { ang, r: 4.4 }); for (const u of [...s.foes(a.team)]) if (s.inArc(a, ang, 4.4, 0.8, u)) { m++; s.hit(a, u, v * (marksOf(s, a, u) ? 1.3 : 1), true, 'cut'); s.onSkillHit(a, u); } if (m) s.heal(a, (14 + a.level * 4 + a.maxHp * 0.02) * Math.min(3, m)); return {}; }
  if (w === 118) { const v = dm(46, 0.44); round('pendulum', 3.8, v, u => { away(s, u, here, 2.4); s.add(u, 'slow', 0.3, 1.2); }); aftershock(s, a, here, 3.8, v * 0.45); return { turn: false }; }
  if (w === 119) { const u = near(s, a, a, 8.6)[0]; if (!u) return false; a.dir = to(a, u); const p = { x: u.x, z: u.z }, v = dm(50, 0.48); s.tele(a, 'circle', p, 0, 0, 1.8, 0.45); s.later(0.45, () => { if (!a.alive) return; fx(s, 'epicenter', p, { r: 1.8 }); s.area(a, o => dist(o, p) < 1.8 + o.radius, v, o => s.add(o, 'root', 1, 0.7), 'heavy'); aftershock(s, a, p, 1.8, v * 0.45); }); return {}; }
  if (w === 116) { round('drakering', 4.2, dm(48, 0.46), u => { pull(s, u, here, 1.6, 1.8); s.add(u, 'slow', 0.35, 1.4); }); return { turn: false }; }
  if (w === 117) { const u = near(s, a, a, 9)[0]; if (!u) return false; a.dir = to(a, u); const v = dm(52, 0.5); s.shoot(a, a.dir, { sp: 19, range: 99, r: 0.6, look: 'pearl', homing: u.uid, onHit: o => { fx(s, 'pearlpop', o, { r: 1.8 }); s.hit(a, o, v, true, 'light'); s.onSkillHit(a, o); } }); }
  return {};
}

/** 바닥에 남는 스킬. 0.25초마다 부른다 */
export function zoneFifty(s: Sim, z: Zone) {
  const a = s.actors.find(x => x.uid === z.src); if (!a || z.until <= s.t) return; const v = z.dmg ?? 0, foes = () => [...s.foes(z.team)].filter(u => dist(u, z) < z.r + u.radius * 0.6), half = s.tick % 10 === 0, sec = s.tick % 20 === 0;
  if (z.look === 'moonfield') { for (const u of foes()) s.add(u, 'slow', 0.18, 0.4); if (sec) for (const u of foes()) s.hit(a, u, v, true, 'cut'); }
  if (z.look === 'teatable' && (z.st ?? 0) > 0) for (const m of s.mates(a)) if (z.st! > 0 && !z.held!.includes(m.uid) && dist(m, z) < z.r) { z.held!.push(m.uid); z.st!--; fx(s, 'sip', m, { uid: m.uid, r: 1.4 }); warm(s, m, v); s.giveShield(m, v * 0.6, 3); if (!z.st) z.until = s.t + 0.6; }
  if (z.look === 'warmth') { for (const u of foes()) s.add(u, 'slow', 0.28, 0.4); for (const m of s.mates(a)) if (dist(m, z) < z.r) { s.add(m, 'dr', 0.16, 0.4); if (sec) s.heal(m, v); } }
  if (z.look === 'spice') { for (const u of foes()) s.add(u, 'slow', 0.25, 0.4); if (half) for (const u of foes()) { s.hit(a, u, v, true, 'burn'); if (sec) s.onSkillHit(a, u); } }
  if (z.look === 'sirocco') { z.x += (z.vx ?? 0) * 0.25; z.z += (z.vz ?? 0) * 0.25; for (const u of foes()) { pull(s, u, z, 0.9, 0.8); if (half) { s.hit(a, u, v * (1 + marksOf(s, a, u) * 0.15), true, 'burn'); s.onSkillHit(a, u); } } }
  if (z.look === 'butterflies') for (const u of foes()) s.add(u, 'slow', 0.35, 0.4);
  if (z.look === 'banner') { for (const m of s.mates(a)) if (dist(m, z) < z.r) { s.add(m, 'dr', v, 0.4); s.add(m, 'swift', 0.14 + (z.st ?? 0) * 0.02, 0.4); } if (dist(a, z) < z.r) a.scrap = Math.min(100, (a.scrap ?? 0) + 3); }
  if (z.look === 'canopy') { for (const u of foes()) s.add(u, 'slow', 0.25, 0.4); if (half) for (const u of foes()) s.hit(a, u, v, true, 'burn'); }
  if (z.look === 'rubblebed') for (const u of foes()) s.add(u, 'slow', 0.4, 0.4);
}
/** 자밀라의 화끈거림. 1초마다 한 번 부른다 */
export function burnFifty(s: Sim, a: Actor) { if (a.lo.char !== 44 || !a.marks?.size || !a.alive) return; for (const u of [...s.foes(a.team)]) { const n = marksOf(s, a, u); if (n) s.hit(a, u, n * (3 + a.level * 1.3 + a.stats.atk * 0.035), true, 'burn'); } }
/** 하루카의 우산이 막는 날아오는 것 */
export function shadeFifty(s: Sim) { const W = s.zones.filter(z => z.look === 'parasol' && z.until > s.t); if (W.length) for (const p of s.projs) if (p.left > 0 && W.some(z => z.team !== p.team && dist(z, p) < z.r)) { p.left = 0; s.ev('spark', p); } }

type C = (k: Key, x?: number) => boolean;
export function botFifty(s: Sim, a: Actor, u: Unit, q: number, foe: boolean, ult: boolean, c: C, aim: (k: Key, p: Vec) => boolean): boolean {
  const ch = a.lo.char, weak = u.hp / u.maxHp, hurt = a.hp / a.maxHp, back = { x: a.x * 2 - u.x, z: a.z * 2 - u.z }, n = (l: Zone['look'], r = 3) => mine(s, a, l).filter(z => dist(z, u) < r).length;
  if (ch === 40) return (ult && q < 4 && hurt < 0.75 && c('R')) || (q < 7.5 && c('W', 0.12)) || (q < 4 && c('Q', 0.1)) || (foe && ((a.hopAt ?? 0) > s.t || s.has(u, 'reveal') ? q > 1.6 : q > 2.6) && q < 5.8 && c('E', 0.12));
  if (ch === 41) return (ult && q < 10 && c('R', 1)) || (q < 9.5 && c('Q', 0.42)) || (q < 9.5 && c('W', 0.4)) || (foe && q < 3.4 && c('E'));
  if (ch === 42) { const m = s.mates(a).filter(x => dist(x, a) < 8 && x.hp / x.maxHp < 0.6)[0]; return (ult && q < 9 && (hurt < 0.6 || !!m) && c('R')) || (foe && (hurt < 0.75 || !!m) && !mine(s, a, 'teatable').length && aim('W', m ?? a)) || (q < 6.4 && c('Q')) || (foe && q < 3 && aim('E', back)); }
  if (ch === 43) return (ult && q < 9 && c('R', 0.7)) || (q < 5 && !n('tree', 6) && aim('W', { x: a.x + (u.x - a.x) * 0.45, z: a.z + (u.z - a.z) * 0.45 })) || (q < 4.2 && c('Q', 0.2)) || (foe && q > 2.4 && q < 6.6 && c('E', 0.2));
  if (ch === 44) return (ult && q < 9 && (marksOf(s, a, u) > 1 || weak < 0.5) && c('R', 0.8)) || (q < 8.8 && !n('spice', 2.6) && c('W', 0.4)) || (q < 6.8 && c('Q')) || (foe && q < 3 && aim('E', back));
  if (ch === 45) return (ult && q < 7 && weak < 0.6 && c('R')) || (q > 2 && q < 8.4 && c('W', 0.35)) || (q < 3.6 && c('Q')) || (foe && q < 6.4 && c('E'));
  if (ch === 46) return (ult && q < 10 && c('R', 0.7)) || (q < 9.3 && c('Q', q / 32)) || (foe && q < 6 && hurt < 0.75 && c('W')) || (foe && q < 3 && aim('E', back));
  if (ch === 47) return (ult && q < 8.8 && c('R', 0.85)) || (q < 6.8 && c('Q', 0.3)) || (q < 3.6 && c('W')) || (foe && q > 2.4 && q < 7 && c('E', 0.45));
  if (ch === 48) return (ult && q < 10 && c('R', 0.7)) || (q < 8.4 && mine(s, a, 'looking').length < 2 && aim('W', { x: a.x + (u.x - a.x) * 0.5, z: a.z + (u.z - a.z) * 0.5 })) || (q < 9.6 && c('Q', q / 34)) || (foe && q < 3 && aim('E', back));
  if (ch === 50) return (ult && q < 10.4 && c('R', 0.6)) || (q < 8 && c('W', q / 14)) || (q < 9.5 && c('Q', q / 31)) || (foe && q < 3.2 && aim('E', back));
  if (ch === 51) return (ult && q < 9.5 && c('R', 0.55 + q / 22)) || (q < 4.5 && !mine(s, a, 'banner').length && aim('W', { x: a.x + (u.x - a.x) * 0.6, z: a.z + (u.z - a.z) * 0.6 })) || (foe && q > 2.2 && q < 8 && c('E')) || (q < 4.4 && c('Q', 0.15));
  if (ch === 52) return (ult && q < 9.4 && c('R', 0.9)) || (q < 7.8 && !mine(s, a, 'audience').length && c('W', 0.6)) || (q < 9.2 && c('Q', q / 25)) || (foe && q < 3.2 && aim('E', back));
  if (ch === 53) return (ult && q < 9.6 && c('R', 1.05)) || (q < 7.6 && c('W', q / 26)) || (q < 6.8 && c('Q', 0.36)) || (foe && q > 3 && q < 7.5 && c('E', 0.45));
  if (ch === 63) return (ult && q < 9 && c('R', 0.6)) || (q < 8.6 && c('Q', q / 28)) || (q < 9 && mine(s, a, 'spintop').length > 1 && c('W', 0.5)) || (foe && q < 3.4 && aim('E', back));
  if (ch === 62) return (ult && q < 8.4 && (pinned(s, a, u) || weak < 0.45) && c('R', 0.5)) || (q < 8 && !pinned(s, a, u) && c('Q', q / 30)) || (foe && q > 2.6 && q < 6.4 && (pinned(s, a, u) || weak < 0.5) && hurt > 0.3 && c('E')) || (foe && q < 3 && (hurt < 0.6 || !pinned(s, a, u)) && c('W')) || (foe && q < 2.6 && hurt < 0.3 && aim('E', back));
  if (ch === 61) return (ult && q < 9 && weak < 0.55 && c('R', 0.35)) || (foe && q < 4.4 && s.t - a.hurtAt < 0.7 && c('W')) || (q < 5.4 && c('Q', 0.1)) || (foe && q > 3 && q < 7.5 && hurt > 0.35 && c('E')) || (foe && q < 1.7 && hurt < 0.6 && aim('E', back));
  if (ch === 60) { const r = mine(s, a, 'rail'); return (ult && q < 12 && (s.has(u, 'slow') || s.has(u, 'root') || weak < 0.5) && c('R', 0.5)) || (q < 8.5 && !r.some(z => onRail(z, u, 1.8)) && c('W', 0.1)) || (q < 8 && c('Q', q / 17)) || (foe && q > 3 && q < 8 && weak < 0.4 && hurt > 0.4 && c('E')) || (foe && q < 2.6 && aim('E', back)); }
  if (ch === 59) return (ult && q < 10 && c('R', 0.5)) || (q < 8.5 && !mine(s, a, 'shadelamp').length && aim('W', { x: a.x + (u.x - a.x) * 0.55, z: a.z + (u.z - a.z) * 0.55 })) || (q < 8.4 && c('Q', 0.24)) || (foe && q > 2.6 && q < 6.4 && hurt > 0.4 && c('E')) || (foe && q < 2.8 && aim('E', back));
  if (ch === 58) { const m = s.mates(a).filter(x => dist(x, a) < 8 && x.hp / x.maxHp < 0.7)[0]; return (ult && q < 9 && c('R', 0.6)) || (foe && (hurt < 0.75 || !!m) && aim('W', m ?? a)) || (q < 8 && c('Q', q / 30)) || (foe && q < 3 && aim('E', back)); }
  if (ch === 57) return (ult && q < 9 && c('R', 0.5)) || (foe && q < 8 && !mine(s, a, 'cushion').some(z => dist(z, u) < 4) && c('W', 0.3)) || (q < 9.6 && c('Q', 0.3)) || (foe && q > 8.5 && q < 12 && c('E'));
  if (ch === 56) return (ult && q < 8.6 && c('R', 0.8)) || (q < 5.4 && marksOf(s, a, u) > 0 && c('W', 0.2)) || (q < 3.4 && c('Q')) || (foe && q > 2.6 && q < 6.4 && c('E', 0.3)) || (q < 5 && (a.cd.Q ?? 0) > s.t + 2 && c('W', 0.2));
  if (ch === 55) return (ult && q < 10 && c('R', 0.7)) || (foe && q < 3.4 && aim('E', back)) || (q < 8.4 && c('W', 0.6)) || (q < 8 && c('Q', 0.3));
  if (ch === 54) return (ult && q < 8.8 && c('R', 1.1)) || (foe && q < 3.2 && c('W')) || (q < 6 + joints(s, a) * 0.4 && c('Q', 0.2)) || (foe && q > 2.4 && q < 7 && c('E', 0.3));
  return (ult && q < 11 && c('R', 0.65)) || (q < 9.6 && c('Q', q / 34)) || (q < 9 && c('W', 0.45)) || (foe && q < 3.4 && aim('E', back));
}
export function fleeFifty(s: Sim, a: Actor, u: Unit, q: number, c: C, away2: (k: Key) => boolean): boolean {
  const ch = a.lo.char; if (q > 7.5) return false;
  if (ch === 40) return (q < 4 && a.hp / a.maxHp > 0.18 && c('R')) || (q < 3.6 && c('Q')) || away2('E');
  if (ch === 41) return q < 5 && c('E');
  if (ch === 42) return away2('E') || (q < 6 && c('Q')) || c('W');
  if (ch === 43) return (q < 5 && c('W')) || away2('E');
  if (ch === 45) return (q < 7 && c('W', 0.35));
  if (ch === 46) return (q < 6 && c('W')) || away2('E');
  if (ch === 47) return (q < 3.6 && c('W')) || away2('E');
  if (ch === 63) return away2('E') || (q < 7 && c('W', 0.4)) || (q < 7 && c('Q', q / 28));
  if (ch === 62) return (q < 6 && c('W')) || away2('E') || (q < 7 && c('Q', q / 30));
  if (ch === 61) return away2('E') || (q < 4 && c('W')) || (q < 5 && c('Q', 0.1));
  if (ch === 60) return away2('E') || (q < 7 && c('Q', 0.2)) || (q < 6 && c('W', 0.1));
  if (ch === 59) return away2('E') || (q < 7 && c('Q', 0.24)) || (q < 6 && c('W'));
  if (ch === 58) return away2('E') || (q < 5 && c('Q')) || c('W');
  if (ch === 57) return away2('E') || (q < 6 && c('W', 0.2)) || (q < 8 && c('Q', 0.2));
  if (ch === 56) return away2('E') || (q < 5 && c('W', 0.2));
  if (ch === 55) return away2('E') || (q < 7 && c('W', 0.6));
  if (ch === 54) return away2('E') || (q < 3.6 && c('W'));
  if (ch === 51) return c('E') || (q < 4 && c('Q', 0.1));
  return away2('E') || (q < 6 && c('W', 0.3));
}
const REACH = [6.3, 3, 4, 4, 8.6, 4.8, 4.2, 3.7, 9.8, 11.5, 7.2, 3.6, 4.3, 8.6, 3.6, 8.8, 3.7, 3.5, 3.9, 6.2, 4.5, 14.5, 4.1, 4.5, 8.6, 4.5, 9.8, 8.4, 7.8, 9.3, 7.2, 3.7, 3.4, 7.6, 3.4, 5, 4, 8.6, 3.6, 8.4, 3.5, 4.2, 5.3, 8, 4.2, 6.6, 4.8, 6.8, 6.2, 6.6, 4.2, 2.8, 5.6, 4.6, 6, 6.4];
export const reachFifty = (w: number) => REACH[w - 80], leadFifty = (w: number) => w === 88 || w === 95 || w === 106 || w === 109 ? 0.48 : w === 80 || w === 99 || w === 110 || w === 113 ? 0.25 : w === 84 || w === 89 || w === 93 || w === 101 ? 0.25 : 0.1;
/** 회복이나 보호막이 큰 무기는 다쳤을 때만 */
export const saveFifty = (w: number) => w === 91 || w === 94 || w === 87;
