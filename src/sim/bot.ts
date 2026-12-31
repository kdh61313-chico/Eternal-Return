import { botEight, fleeEight } from './eight.ts'; import { botTen, fleeTen } from './ten.ts'; import { botTri, fleeTri } from './tri.ts'; import { botFifty, fleeFifty } from './fifty.ts';
import { botSix, botWeapon, fleeSix } from './six.ts';
import * as D from './data.ts';
import { PERKS, CENTER, CHARS, DISTRICTS, ITEMS, type Key } from './data.ts';
import type { Actor, Beast, Sim, Unit } from './sim.ts';
import { modeGoal } from './modes.ts';
import { surfOf, dist, districtAt, districtCenter, type Rng, type Vec } from './world.ts';

export interface Brain { /** 겨루고 있는 상대 */ spar?: number; /** 마지막으로 물러난 때 */ ran?: number; /** 시험에서 옛 판단과 견줄 때만 쓴다. 끌 것의 합: 1 피하기, 2 거리, 4 표적과 회복, 8 후퇴, 16 막판 판단 */ dull?: number; chase?: { uid: number; since: number; q: number }; giveUp?: { uid: number; until: number }; lampAt?: number; pickAt?: number; style: 0 | 1 | 2; skill: number; next: number; empty: Map<number, number>; ping: { p: number; x: number; z: number; until: number; by: number } | null; route: number[]; pos: Vec; stuck: number; roam: Vec | null; roamAt: number; fleeUntil: number; castAt: number; goal: string }
/** style 0 사냥꾼, 1 장인, 2 전략가 */
export const newBrain = (r: Rng, skill: number): Brain => ({ style: r.int(3) as 0, skill, next: r.next(), empty: new Map(), ping: null, route: [], pos: { x: 0, z: 0 }, stuck: 0, roam: null, roamAt: 0, fleeUntil: 0, castAt: 0, goal: '' });
/** 난이도별 솜씨: 0 쉬움, 1 보통, 2 어려움, 3 매우 어려움 */
const REACT = [0.75, 0.34, 0.2, 0.13], ERR = [2.9, 1.1, 0.45, 0.2], CASTGAP = [2.2, 0.8, 0.4, 0.22];
const power = (a: Actor) => (0.25 + a.hp / a.maxHp) * (1 + a.level * 0.09 + a.equip.reduce((s, e) => s + (e ? 0.1 + ITEMS[e.id].tier * 0.11 : 0), 0));

/** 지금 살아 있는 팀이 시간대에 비해 적으면 신중해진다. 장비를 갖추기 전에는 싸움을 아끼고, 마지막 구역에서는 물러서지 않는다 */
/** 탈락이 계획보다 앞서면 양수. 봇끼리는 이만큼 살살 싸운다 */
export function ahead(s: Sim) { const m = s.t / s.T.k / 60, want = m < 5 ? 1 : m < 10 ? 1 - (m - 5) * 0.03 : m < 18 ? 0.85 - (m - 10) * 0.03 : m < 26 ? 0.61 - (m - 18) * 0.03 : m < 30 ? 0.37 - (m - 26) * 0.05 : 0, n = s.actors.filter(a => a.alive).length / s.actors.length; return want - Math.min(n, s.teams.filter(q => q.alive).length / s.teams.length); }
export function caution(s: Sim) { const m = s.t / s.T.k / 60, want = m < 6 ? 1 : m < 18 ? 1 - (m - 6) * 0.03 : m < 26 ? 0.64 - (m - 18) * 0.03 : m < 30 ? 0.4 - (m - 26) * 0.04 : 0, have = s.teams.filter(q => q.alive).length / s.teams.length; return (m < 30 && s.size === 3 ? 1.25 : 1) * Math.max(1, 1.7 - m * 0.03) * (1 + Math.max(0, Math.min(1, (want - have) * 4 + 0.4)) * (m < 30 ? 4 : 0)); }
const NOTICE = [0.7, 0.3, 0.2, 0.13], NERVE = [0.1, 0.55, 0.85, 0.96];
/** 같은 공격을 같은 봇이 볼 때 늘 같은 값. 0~1 */
const luck = (id: number, uid: number) => { const h = Math.imul(id * 73856093 ^ uid * 19349663, 0x5bd1e995); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
/** 예고된 자리나 날아오는 것을 보고 비켜선다. 난이도에 따라 알아차리는 때와 확률이 다르고, 못 벗어날 공격은 무시하고 싸운다 */
function dodge(s: Sim, a: Actor): boolean {
  const b = a.bot!; if ((b.dull ?? 0) & 1 || (!s.warns.length && !s.projs.length) || a.dash || s.has(a, 'root')) return false; let to: Vec | null = null, wait = 0, soon = 1e9;
  const side = (x: number, z: number, ang: number, half: number, left: number, hit: number) => { const dx = a.x - x, dz = a.z - z, X = Math.cos(ang), Z = -Math.sin(ang), k = dx * X + dz * Z, need = half + a.radius + 0.35 - Math.abs(k); if (need <= 0 || need > left * a.stats.ms * 1.1 || hit >= soon) return;
    for (const g of k >= 0 ? [1, -1] : [-1, 1]) { const m = g === (k >= 0 ? 1 : -1) ? need : half * 2 + a.radius * 2 + 0.7 - need; if (m > left * a.stats.ms * 1.1) continue; const p = { x: a.x + X * g * m, z: a.z + Z * g * m }; if (s.world.clear(a.x, a.z, p.x, p.z, 'walk')) { to = p; wait = left; soon = hit; return; } } };
  for (const w of s.warns) {
    if (w.team === a.team || s.t - w.born < NOTICE[b.skill] || luck(w.id, a.uid) > NERVE[b.skill]) continue; const left = w.hit - s.t, dx = a.x - w.x, dz = a.z - w.z, d = Math.hypot(dx, dz); if (left < 0.06 || w.hit >= soon) continue;
    if (w.shape === 'circle') { const need = w.w + a.radius + 0.35 - d; if (need <= 0 || need > left * a.stats.ms * 1.1) continue; const base = Math.atan2(dx, dz); for (const o of [0, 0.7, -0.7]) { const m = need / Math.cos(o), p = { x: a.x + Math.sin(base + o) * m, z: a.z + Math.cos(base + o) * m }; if (s.world.clear(a.x, a.z, p.x, p.z, 'walk')) { to = p; wait = left; soon = w.hit; break; } } }
    else { const f = dx * Math.sin(w.ang) + dz * Math.cos(w.ang); if (f < -0.5 || f > w.len + a.radius || (w.shape === 'cone' && d < 0.9)) continue; side(w.x, w.z, w.ang, w.shape === 'line' ? w.w / 2 : Math.max(0.5, f * Math.tan(Math.min(1.2, w.w))), left, w.hit); }
  }
  for (const p of s.projs) { if (p.homing || p.team === a.team || p.hits.has(a.uid) || s.t - p.born < NOTICE[b.skill] * 0.6 || luck(p.id, a.uid) > NERVE[b.skill] * 0.8) continue; const f = (a.x - p.x) * p.dx + (a.z - p.z) * p.dz; if (f < 0.5 || f > p.left + a.radius) continue; const left = (f - a.radius) / p.sp; if (left > 0.8) continue; side(p.x, p.z, Math.atan2(p.dx, p.dz), p.r, left, s.t + left); }
  if (!to) return false; s.command(a, { c: 'move', x: (to as Vec).x, z: (to as Vec).z }); b.next = s.t + Math.min(0.45, wait); return true;
}
/** 노릴 값어치. 작을수록 먼저: 남은 체력과 방어, 거리, 이미 때리던 상대, 팀원이 함께 때리는 상대 */
const worth = (s: Sim, a: Actor, mates: Actor[], f: Actor) => f.hp * (1 + f.stats.def / 100) + Math.max(0, dist(f, a) - s.range(a)) * 70 - (a.order.t === 'atk' && a.order.uid === f.uid ? 120 : 0) - mates.filter(m => m.order.t === 'atk' && m.order.uid === f.uid && dist(m, a) < 16).length * 180;
/** 물러나며 쏠 거리. 상대가 짧은 무기면 닿기 전에 물러난다 */
const room = (s: Sim, a: Actor, u: Unit) => { const R = s.range(a); if (R <= 5) return 0; const his = u.kind === 'actor' ? s.range(u as Actor) : 3; return !((a.bot!.dull ?? 0) & 2) && a.bot!.skill && his < 5 ? Math.min(R * 0.8, his + 3.2) : R * 0.55; };
/** 거리 벌리기: 벽에 몰리지 않고 모든 적에게서 멀어지는 쪽 */
function kite(s: Sim, a: Actor, u: Unit, foes: Unit[], n = 3): Vec {
  const an = Math.atan2(a.x - u.x, a.z - u.z); if ((a.bot!.dull ?? 0) & 2 || !a.bot!.skill) { const q = an + s.rng.range(-0.5, 0.5); return { x: a.x + Math.sin(q) * n, z: a.z + Math.cos(q) * n }; }
  let best = { x: a.x + Math.sin(an) * n, z: a.z + Math.cos(an) * n }, bs = -1e9; for (const o of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const p = { x: a.x + Math.sin(an + o) * n, z: a.z + Math.cos(an + o) * n }, v = Math.min(...foes.map(f => dist(f, p)), dist(u, p)) - (s.world.clear(a.x, a.z, p.x, p.z, 'walk') ? 0 : 6) - (s.safe(p.x, p.z) ? 0 : 6) - (s.ring && Math.hypot(p.x - s.ring.x, p.z - s.ring.z) > s.ring.r - 2 ? 6 : 0) + s.rng.next() * 0.3; if (v > bs) { bs = v; best = p; } } return best;
}
export function think(s: Sim, a: Actor) {
  const b = a.bot!; if (!a.down && !s.has(a, 'stun') && dodge(s, a)) return; if (s.t < b.next) return; b.next = s.t + REACT[b.skill] * s.rng.range(0.8, 1.25);
  if (s.has(a, 'stun')) return;
  if (a.down) { const m = s.actors.filter(x => x.team === a.team && x.alive && !x.down).sort((x, y) => dist(x, a) - dist(y, a))[0]; if (m && dist(m, a) > 2 && !a.helper) s.command(a, { c: 'move', x: m.x, z: m.z }); else if (a.helper) s.command(a, { c: 'stop' }); return; }
  const seen = s.vis[a.team], foes = s.actors.filter(x => x.alive && x.team !== a.team && seen.has(x.uid)), near = foes.filter(x => dist(x, a) < 19).sort((x, y) => dist(x, a) - dist(y, a));
  const busy = a.channel !== null, mates = s.actors.filter(x => x !== a && x.team === a.team && x.alive), leader = mates.find(m => m.human) ?? null;
  const go = (p: Vec, goal: string, amove = false) => { b.goal = goal; const o = a.order; if ((o.t === 'move' || o.t === 'amove') && Math.hypot(o.x - p.x, o.z - p.z) < 2 && a.path.length) return; s.command(a, { c: amove ? 'amove' : 'move', x: p.x, z: p.z }); };
  // 끼임 방지
  if (a.path.length && dist(a, b.pos) < 0.4) { if (++b.stuck > 8) { b.stuck = 0; const q = districtCenter(districtAt(a.x, a.z)); return s.command(a, { c: 'move', x: q.x + s.rng.range(-8, 8), z: q.z + s.rng.range(-8, 8) }); } } else b.stuck = 0; b.pos = { x: a.x, z: a.z };
  if (s.rule !== 'std') {
    const m = modeGoal(s, a), sharp = !((b.dull ?? 0) & 4) && b.skill > 0, hurt = a.hp / a.maxHp; let f = m.foe; if (f?.kind === 'actor' && sharp) { const c = f, l = near.filter(x => !x.down && dist(x, a) < dist(c, a) + 4); if (l.length) f = l.sort((x, y) => worth(s, a, mates, x) - worth(s, a, mates, y))[0]; } if (hurt < 0.55 && a.cons[0] && !s.has(a, 'heal')) s.command(a, { c: 'eat', i: 0 });
    if (s.ring && Math.hypot(a.x - s.ring.x, a.z - s.ring.z) > s.ring.r - 1.5) { use(s, a, f); return go(s.ring, '링'); }
    if (f && hurt < 0.22 && (s.rule === 'bells' || s.rule === 'brawl' || s.rule === 'ember' || s.rule === 'cart' || s.rule === 'cogs') && f.hp / f.maxHp > 0.3 && s.t > b.fleeUntil + 5) { b.fleeUntil = s.t + 2.5; use(s, a, f, true); return flee(s, a, f, go); }
    if (f && dist(f, a) < 26) { b.goal = '교전'; use(s, a, f); if (dist(f, a) < room(s, a, f) && s.t < a.atkAt - 0.15) return s.command(a, { c: 'move', ...kite(s, a, f, near) }); if (s.vis[a.team].has(f.uid)) { if (a.order.t !== 'atk' || a.order.uid !== f.uid) s.command(a, { c: 'atk', uid: f.uid }); return; } return go(f, '추격'); }
    if (dist(a, m.go) > m.r) go(m.go, '목표', true); return;
  }
  // 위험 구역: 곧 멈출 구역이면 떠난다
  const T = s.T.freeze[s.phase], locked = T !== undefined && s.t > T - s.T.lock - 2, rank = s.cands.slice().sort((x, y) => (s.wind.get(y) ?? 0) - (s.wind.get(x) ?? 0)), clearWin = rank.length > 1 && (s.wind.get(rank[0]) ?? 0) > (s.wind.get(rank[1]) ?? 0);
  const doomed = (d: number) => s.frozen[d] || (locked && s.cands.includes(d) && !(clearWin && rank[0] === d));
  const here = districtAt(a.x, a.z), chestRun = a.channel?.what === 'chest' && a.gauge < 70;
  const R = s.haven(a); if (R) { const q = surfOf(a), r = Math.hypot(q.x - R.x, q.z - R.z); if (r > Math.max(0, R.r - 5) && !(near.length && r < R.r - 1)) { use(s, a, near[0]); return go(R, '링'); } }
  else if (doomed(here) && !chestRun && !(a.gauge < 25 && b.goal === '보물' && a.path.length)) { const opts = [...Array(13).keys()].filter(d => !doomed(d)).sort((x, y) => dist(surfOf(a), districtCenter(x)) - dist(surfOf(a), districtCenter(y))); if (opts.length) { use(s, a, near[0], true); const c = districtCenter(opts[0]), q = opts[0] === CENTER ? { x: 0, z: 13 } : c; return go(q, '대피'); } if (s.cands.length) { const o = rank[0]; return go(o === CENTER ? { x: 0, z: 13 } : districtCenter(o), '대피'); } }
  // 쓰러진 팀원: 적이 멀거나 우리가 더 많으면 일으킨다
  const fallen = mates.filter(m => m.down).sort((x, y) => dist(x, a) - dist(y, a))[0], threat = near.filter(f => !f.down && dist(f, fallen ?? a) < 11).length;
  if (fallen && s.world.way(a, fallen) < 34 && !fallen.helper && threat <= (a.hp > a.maxHp * 0.5 ? 0 : -1) + (mates.some(m => !m.down && dist(m, a) < 14) ? 1 : 0)) { b.goal = '구조'; if (a.channel?.what !== 'rescue') s.command(a, { c: 'rescue', uid: fallen.uid }); return; }
  if (a.channel?.what === 'rescue' && !threat) return;
  // 전투 판단
  if (near.length) {
    const t = near.find(f => !f.down) ?? near[0], q = dist(a, t); let mine = power(a), his = 0; for (const m of mates) if (dist(m, a) < 16 && !m.down) mine += power(m); for (const f of near) if (dist(f, t) < 14 && !f.down) his += power(f);
    const third = s.t > s.T.shrink ? 0 : 1, will = [0.95, 1.25, 1.1][b.style] * third * caution(s), hurt = a.hp / a.maxHp;
    if (b.ping && b.ping.until > s.t && b.ping.p === 1) return flee(s, a, t, go);
    // 겨루기: 확실히 이길 만하지 않아도 몸이 성하면 먼저 붙어 본다. 체력이 줄면 그때 물러난다
    const spar = !((b.dull ?? 0) & 32) && !!third && s.t > 270 * s.T.k && s.t > b.fleeUntil && t.hp / t.maxHp > 0.3 && hurt > (b.spar === t.uid ? (s.t < 540 * s.T.k ? 0.66 : 0.52) : 0.85) && mine / his > (s.size === 1 ? 0.62 : 0.72) && near.filter(f => !f.down).length <= mates.filter(m => !m.down && dist(m, a) < 16).length + 1; b.spar = spar ? t.uid : undefined;
    const fight = spar || mine / his > will || (q < 4 && mine / his > Math.min(will * 0.75, s.t < s.T.shrink ? 2.4 : 1)) || (s.t - a.hurtAt < 2 && CHARS[a.lo.char].ms < t.stats.ms && hurt > 0.3 && will < 1.8);
    // 놓아주기: 탈락이 앞서가면 봇끼리는 크게 다친 상대를 쫓지 않는다. 사람은 봐주지 않는다
    if (third && t.bot && !t.down && t.hp / t.maxHp < 0.48 && ahead(s) > -0.04 && !near.some(f => !f.down && f !== t && f.order.t === 'atk' && f.order.uid === a.uid)) { b.giveUp = { uid: t.uid, until: s.t + 14 }; b.spar = undefined; const g = Math.atan2(a.x - t.x, a.z - t.z); return go(s.world.nearestOpen({ x: a.x + Math.sin(g) * 12, z: a.z + Math.cos(g) * 12 }), '숨 고르기'); }
    const eyed = (t.kind === 'actor' && t.order.t === 'atk' && t.order.uid === a.uid) || s.t - a.hurtAt < 2; const ignore = (!fight && !eyed && q > 5 && !!third) || (b.giveUp?.uid === t.uid && b.giveUp.until > s.t && q > s.range(a) + 2 && s.t - a.hurtAt > 1.5) || !fight && q > (will > 2 ? 12 : 9) && s.t - a.hurtAt > 3 && !!third;
    // 암살자는 여럿이 맞붙은 자리에 먼저 뛰어들지 않고, 누군가 약해지기를 기다린다
    const wise = !((b.dull ?? 0) & 16) && b.skill > 0, crowd = new Set(near.filter(f => !f.down).map(f => f.team)).size > 1 && (!R || R.r > 9);
    if (!third && (wise ? crowd : a.lo.char === 2 && s.size === 1 && near.length > 1) && q > 4 && s.t - a.hurtAt > 2 && !near.some(f => f.hp / f.maxHp < 0.5 && dist(f, a) < 14)) { b.goal = '기회 엿보기'; const an = Math.atan2(a.x - t.x, a.z - t.z), p = [0.9, -0.9, 1.8, -1.8].map(o => s.world.nearestOpen({ x: a.x + Math.sin(an + o) * 5, z: a.z + Math.cos(an + o) * 5 })).find(p => s.safe(p.x, p.z) && !(s.ring && Math.hypot(p.x - s.ring.x, p.z - s.ring.z) > s.ring.r - 2)); if (p) { if (q < 15 && s.world.clear(a.x, a.z, t.x, t.z, 'shot') && s.range(a) > 5) use(s, a, t); return go(p, b.goal); } }
    if (ignore) { /* 서로 지나친다 */ } else if ((!fight || (hurt < 0.24 && t.hp / t.maxHp > 0.3)) && third) { if (hurt < 0.5 && s.t > b.castAt) { if (a.cons[9]) s.command(a, { c: 'eat', i: 9 }); else if (a.cons[14] && (s.has(a, 'slow') || s.has(a, 'root'))) s.command(a, { c: 'eat', i: 14 }); else if (q < 4 && a.cons[13]) s.command(a, { c: 'eat', i: 13 }); else if (q < 6 && (a.cons[7] || a.cons[6])) s.command(a, { c: 'eat', i: a.cons[7] ? 7 : 6 }); } b.fleeUntil = s.t + 4; b.ran = s.t; use(s, a, t, true); return flee(s, a, t, go); }
    else if (s.t > b.fleeUntil || q < 4) { if (busy && a.channel!.what !== 'craft') s.command(a, { c: 'stop' }); b.goal = '교전'; if (q < 7 && a.cons[12] && !s.has(a, 'tick')) s.command(a, { c: 'eat', i: 12 }); if (q < 7 && a.cons[15] && a.cd.Q - s.t > 2.5 && a.cd.E - s.t > 2.5) s.command(a, { c: 'eat', i: 15 }); const R0 = s.range(a), sharp = !((b.dull ?? 0) & 4) && b.skill > 0, tg = near.filter(f => dist(f, a) < q + 4).sort((x, y) => (+!!x.down - +!!y.down) || (sharp ? worth(s, a, mates, x) - worth(s, a, mates, y) : x.hp - y.hp))[0];
      if (sharp && hurt < 0.6 && !s.has(a, 'heal')) { const f = [11, 2, 0, 1, 10].find(i => a.cons[i]); if (f !== undefined) s.command(a, { c: 'eat', i: f }); }
      // 거리가 5초 넘게 줄지 않으면 쫓지 않는다
      const gap = dist(tg, a); if (sharp && third && gap > R0 + 3) { if (b.chase?.uid !== tg.uid) b.chase = { uid: tg.uid, since: s.t, q: gap }; else if (gap < b.chase.q - 2) b.chase = { uid: tg.uid, since: s.t, q: gap }; else if (s.t - b.chase.since > (s.t < 540 * s.T.k ? 1.5 : caution(s) > 1.5 ? 2.5 : 5)) { b.giveUp = { uid: tg.uid, until: s.t + 9 }; b.chase = undefined; } } else b.chase = undefined;
      use(s, a, tg);
      if (dist(tg, a) < room(s, a, tg) && s.t < a.atkAt - 0.15) return s.command(a, { c: 'move', ...kite(s, a, tg, near) });
      if (a.order.t !== 'atk' || a.order.uid !== tg.uid) s.command(a, { c: 'atk', uid: tg.uid }); return; }
  }
  if (busy) return;
  const calm = s.t - Math.max(a.hurtAt, a.combatAt) > 4;
  if (a.hp < a.maxHp * 0.55 && !s.has(a, 'heal')) { const f = [11, 2, 0, 1, 10].find(i => a.cons[i]); if (f !== undefined) s.command(a, { c: 'eat', i: f }); }
  if (a.channel?.what === 'rest') { if (!near.length && a.hp < a.maxHp * 0.92) return; s.command(a, { c: 'rest' }); }
  if (calm) { const id = s.nextCraft(a); if (id >= 0) return s.command(a, { c: 'craft', id, tune: a.lo.tunes[ITEMS[id].slot] }); const cp = s.nextComp(a); if (cp >= 0) return s.command(a, { c: 'comp', i: cp }); const need = s.need(a), food = [3, 4, 5].find(i => a.cons[i]); if (food !== undefined && a.level > 9 && near.length && ![...'abc'].some((_, i) => s.has(a, (['spice', 'sweet', 'broth'] as const)[i]))) s.command(a, { c: 'eat', i: food }); for (let i = 0; i < 10; i++) if (a.cons[i] < (i < 3 ? 2 : 1) && D.CONSUMABLES[i].mats.every(m => (a.bag.get(m) ?? 0) > 0 && !need.has(m))) { s.command(a, { c: 'make', i }); break; } }
  if (calm && !near.length && s.rule === 'std' && s.t > 120) { const w = s.need(a), raw = [...w.keys()].filter(m => m < 20); if (raw.length && raw.length <= 2 && s.t >= (a.orderAt ?? 0) && a.sec > s.orderCost(a, raw[0]) + 70 && s.rng.next() < 0.02) s.command(a, { c: 'order', m: raw[0] }); if (s.t > (b.pickAt ?? 0)) { b.pickAt = s.t + 5; const i = s.world.stations.findIndex((q, n) => (q.kind === 'weir' || (q.kind === 'pot' && a.cons[0] < 4)) && dist(q, a) < 12 && s.stationCd[n] <= s.t && !doomed(q.d)); if (i >= 0) return void s.command(a, { c: 'use', kind: 'station', id: i }); } if (a.order.t === 'use' && a.order.kind === 'station' && a.path.length) return; }
  if (calm && (s.size === 1 || (!((b.dull ?? 0) & 16) && b.skill > 0 && !leader)) && !near.length && a.hp < a.maxHp * (((b.dull ?? 0) & 16) || !b.skill ? 0.5 : 0.62) && !s.has(a, 'heal') && s.safe(a.x, a.z) && !doomed(here)) return void s.command(a, { c: 'rest' });
  // 신호와 아군 따라가기
  if (b.ping && b.ping.until > s.t) { if (b.ping.p === 1) return go(leader ?? districtCenter(here), '후퇴'); if (![4, 5, 6, 10, 11].includes(b.ping.p) && dist(a, b.ping) > 4) return go(b.ping, '신호', b.ping.p === 0 || b.ping.p === 8 || b.ping.p === 9); }
  // 시계탑: 부활, 구매, 태엽 감기
  const dead = s.size > 1 && s.t < s.T.revive - 5 ? s.actors.find(x => x.team === a.team && !x.alive) : undefined, tower = s.world.stations.filter(q => q.kind === 'tower' && !doomed(q.d)).sort((x, y) => dist(x, surfOf(a)) - dist(y, surfOf(a)))[0], need = s.need(a), T1 = s.nearStation(a, 'tower') >= 0, shop = s.nearShop(a) >= 0, stall = s.world.stations.filter(q => (q.kind === 'tower' || q.kind === 'stall') && !doomed(q.d)).sort((x, y) => dist(x, a) - dist(y, a))[0];
  // 가까운 파수등은 지나가는 길에 켠다
  if (calm && !leader && s.t > 60 && s.t > (b.lampAt ?? 0)) { b.lampAt = s.t + 6; const i = s.world.stations.findIndex((q, n) => q.kind === 'watch' && dist(q, a) < 9 && s.stationCd[n] <= s.t && !s.zones.some(z => z.st === n && z.team === a.team)); if (i >= 0 && s.rng.next() < 0.3) return s.command(a, { c: 'use', kind: 'station', id: i }); }
  if (shop && calm) {
    if (T1 && dead && a.sec >= s.reviveCost(a.team)) return s.command(a, { c: 'revive', uid: dead.uid });
    const wantWind = T1 && s.windOpen() && (b.style === 2 || (b.ping?.p === 5 && b.ping.until > s.t)) && a.sec >= 20; if (wantWind) { const fav = s.cands.slice().sort((x, y) => score(s, a, y, need) - score(s, a, x, need))[0]; s.command(a, { c: 'wind', d: fav }); }
    const buy = [...need.keys()].filter(m => m < 20).sort((x, y) => y - x)[0]; if (!dead && buy !== undefined && a.sec > s.price(a, buy, here) + (b.style === 2 ? 20 : 0)) return s.command(a, { c: 'buy', m: buy });
  }
  if (tower && dead && a.sec >= s.reviveCost(a.team) && !(leader && dist(leader, tower) > 45)) return go(tower, '부활');
  if (stall && !leader && dist(a, stall) < 30 && a.sec > 85 && [...need.keys()].some(m => m < 20)) return go(stall, '가판대');
  if (tower && !leader && dist(a, tower) < 45 && ((b.style === 2 && s.windOpen() && a.sec > 45 && (s.windBy.get(`${s.phase}:${a.team}`) ?? 0) < 60))) return go(tower, '시계탑');
  if (leader && dist(a, leader) > 15) return go(leader, '합류');
  const anchor: Vec = leader ?? (mates.length && a.uid > mates[0].uid ? mates[0] : a), leash = leader ? 17 : mates.length && anchor !== a ? 30 : 1e9;
  if (anchor !== a && !leader && s.world.way(a, anchor) > 42) return go(anchor, '합류');
  // 바닥 가방과 상자
  const loot = s.zones.filter(z => (z.look === 'bag' && z.items!.length && !z.used) && dist(z, a) < 24 && !doomed(districtAt(z.x, z.z)))[0]; if (loot) return use2(s, a, 100000 + loot.id, '가방');
  if (b.style !== 0 || a.lo.core === 5) { const ch = s.zones.find(z => z.look === 'chest' && dist(z, a) < 30 && a.gauge < 8 && !R); if (ch && calm && a.hp > a.maxHp * 0.6) { b.goal = '보물'; return use2(s, a, 100000 + ch.id, '보물'); } }
  // 중요 목표
  const lvOk = a.level >= 4 && a.hp > a.maxHp * 0.6; const ob = lvOk ? s.objs.filter(o => o.d >= 0 && o.state !== 'done' && !doomed(o.d) && (o.state !== 'soon' || o.at - s.t < 18) && (o.kind === 'willow' || a.level >= 7)).sort((x, y) => dist(x, a) - dist(y, a))[0] : undefined;
  if (ob && dist(ob, leader ?? a) < (leader ? 22 : [70, 45, 110][b.style])) { const strong = ob.kind === 'rift' || ob.kind === 'supply' || ob.state === 'ring' || ob.state === 'pick' || ob.kind === 'willow' || ob.kind === 'star' || a.level >= (ob.kind === 'giant' ? 9 : ob.kind === 'warden' ? 12 : 11);
    if (ob.state === 'pick') { b.goal = '목표'; return use2(s, a, 100000 + ob.uid, '목표'); }
    if (ob.kind === 'star' && ob.state === 'soon' && ob.at - s.t < 3 && dist(ob, a) < 8) return go({ x: ob.x + (a.x > ob.x ? 9 : -9), z: ob.z }, '피하기');
    if (strong) { if (ob.state === 'beast') { const bt = s.beasts.find(x => x.uid === ob.uid); if (bt && dist(a, bt) < 14) { b.goal = '거대 짐승'; use(s, a, bt); if (a.order.t !== 'atk') s.command(a, { c: 'atk', uid: bt.uid }); return; } } if (dist(a, ob) > 3.5) return go(ob, '목표'); if (ob.state !== 'beast') return; } }
  // 구역 사건: 짐 꾸러미가 흩어지거나 보관함이 다시 찬 곳이 가까우면 들른다
  if (s.rule === 'std' && calm && s.t - a.hurtAt > 4 && a.hp < a.maxHp * 0.6 && !((b.dull ?? 0) & 16)) { let c: { x: number; z: number } | null = null, cl = 26; s.world.halls.forEach((q, i) => { const l = dist(q, a); if (l < cl && s.perkAt[i] <= s.t && PERKS[q.type].k === 'heal' && !doomed(q.d) && !s.frozen[q.d] && q.furn[0]) { cl = l; c = { x: q.furn[0].x, z: q.furn[0].z + q.furn[0].h / 2 + 0.9 }; } }); if (c) { if (dist(c, a) < 1) return; return go(c, '건물에서 쉬기'); } }
  if (s.happen?.on && s.happen.k === 'spring' && a.hp < a.maxHp * 0.65 && s.t - a.hurtAt > 4) { const z = s.zones.find(q => q.look === 'spring'); if (z && dist(z, a) < 34 && dist(z, a) > 3) return go(z, '샘'); }
  // 빛모래 자국: 다친 적이 흘린 자국이 보이면 따라간다
  if (!leader && b.style !== 1 && a.hp > a.maxHp * 0.6 && s.t > 150) { const z = s.zones.filter(z => z.look === 'sandtrail' && dist(z, a) < 26 && s.actors.find(q => q.uid === z.src)!.team !== a.team && !doomed(districtAt(z.x, z.z))).sort((x, y) => y.until - x.until)[0]; if (z && dist(z, a) > 2) return go(z, '자국 쫓기', true); }
  // 붉은 이름표: 몸이 성하고 장비가 비슷하면 마지막으로 드러난 자리로 쫓아간다. 싸움을 좋아하는 봇일수록 멀리서 온다
  if (s.tag && !leader && a.hp > a.maxHp * 0.7 && a.level >= 6 && (b.style !== 1 || dist(s.tag, a) < 25)) { const g = s.tag, q = s.actors.find(x => x.uid === g.uid)!; if (q.team !== a.team && q.level <= a.level + 2 && !doomed(districtAt(g.x, g.z)) && dist(g, a) < (b.style === 2 ? 105 : 64)) { if (dist(g, a) > 5) return go(g, '붉은 이름표', true); } }
  // 공개 경매: 단상에 올라 자리를 지킨다
  if (s.happen?.k === 'auction' && !leader && a.hp > a.maxHp * 0.65 && a.level >= 4 && !doomed(s.happen.d) && !(s.happen.bid! >= 1)) { const h = s.happen, z = h.on ? s.zones.find(q => q.look === 'auction') : h.at - s.t < 15 ? (h.d === CENTER ? { x: 0, z: 13 } : districtCenter(h.d)) : undefined; if (z && dist(z, a) < (b.style === 2 ? 95 : b.style === 1 ? 30 : 62)) { if (dist(z, a) > 2.6) return go(z, '경매', true); if (h.on) return; } }
  if (s.happen && s.happen.k !== 'market' && need.size && a.hp > a.maxHp * 0.6 && !leader && !doomed(s.happen.d)) { const h = s.happen, c = districtCenter(h.d), z = h.on ? s.zones.filter(q => h.ids.includes(q.id) && q.items?.length).sort((x, y) => dist(x, a) - dist(y, a))[0] : undefined; if (z && dist(z, a) < 60) return use2(s, a, 100000 + z.id, '사건'); if (!h.on && h.at - s.t < 20 && dist(c, a) < 55 && here !== h.d && b.style !== 1) return go(h.d === CENTER ? { x: 0, z: 13 } : c, '사건'); }
  // 파밍
  const wants = [...need.keys()].filter(m => m < 20);
  if (wants.length && s.t < s.T.shrink) {
    let best = -1, bs = 1e9; s.world.boxes.forEach((x, i) => { if (doomed(x.d) || (locked === false && T !== undefined && s.cands.includes(x.d) && s.t > T - s.T.lock - 15)) return; if ((b.empty.get(i) ?? 0) > s.t || !DISTRICTS[x.d].mats.some(m => need.has(m))) return; if (leash < 1e9 && s.world.way(anchor, x) > leash) return; const k = DISTRICTS[x.d].mats.filter(m => need.has(m)).length, c = s.world.way(a, x) + (x.d === here ? 0 : 26 - k * 5); if (c < bs) { bs = c; best = i; } });
    if (best >= 0) { const x = s.world.boxes[best]; if (dist(x, a) < 5 && (!s.boxes[best].items.length || (s.boxes[best].opened && !s.boxes[best].items.some(m => need.has(m))))) { b.empty.set(best, s.t + 60); return; } if (dist(x, a) < 2.2) b.empty.set(best, s.t + 60); const camp = hunt(s, a, 11); if (camp && a.hp > a.maxHp * 0.5) return attack(s, a, camp); return use2(s, a, best, '파밍'); }
  }
  const camp = hunt(s, a, leader ? 16 : 60, leader ?? undefined); if (camp && a.hp > a.maxHp * 0.45 && !doomed(districtAt(camp.x, camp.z))) return attack(s, a, camp);
  if (leader) { if (dist(a, leader) > 6) return go(leader, '따라가기'); return; }
  if (s.final >= 0 && !a.shield) { const pad = s.zones.find(z => z.look === 'pad' && s.t >= z.ready! - 1 && s.safe(z.x, z.z) && dist(z, a) < 30); if (pad) return go(pad, '쉬는 종'); }
  if (R) return go({ x: R.x + s.rng.range(-2.6, 2.6), z: R.z + s.rng.range(-2.6, 2.6) }, '등불 지키기', true);
  if (!b.roam || s.t > b.roamAt || dist(a, b.roam) < 4 || doomed(districtAt(b.roam.x, b.roam.z))) { const o = [...Array(13).keys()].filter(d => !doomed(d)); const close = o.filter(d => dist(districtCenter(d), surfOf(a)) < 100); const d = s.final >= 0 ? s.final : s.rng.pick(close.length ? close : o.length ? o : [CENTER]); const c = d === CENTER ? { x: 0, z: 13 } : districtCenter(d); b.roam = { x: c.x + s.rng.range(-14, 14), z: c.z + s.rng.range(-14, 14) }; b.roamAt = s.t + 40; }
  go(b.roam, '순찰', true);
}
const score = (s: Sim, a: Actor, d: number, need: Map<number, number>) => DISTRICTS[d].mats.filter(m => need.has(m)).length * 10 - dist(a, districtCenter(d)) * 0.15;
function hunt(s: Sim, a: Actor, r: number, from?: Vec) { let best: Beast | undefined, bd = r; for (const x of s.beasts) if (x.alive && (x.type < (a.level < 4 ? 2 : 3) || (x.type === 9 && a.level >= (s.size > 1 ? 8 : 10)) || (x.type === 10 && a.level >= (s.size > 1 ? 10 : 12)))) { const q = s.world.way(from ?? a, x); if (q < bd) { bd = q; best = x; } } return best; }
function attack(s: Sim, a: Actor, u: Unit) { a.bot!.goal = '사냥'; if (s.vis[a.team].has(u.uid)) { use(s, a, u); if (a.order.t !== 'atk' || a.order.uid !== u.uid) s.command(a, { c: 'atk', uid: u.uid }); } else if (dist(a, u) > 3) { if (a.order.t !== 'move' || !a.path.length) s.command(a, { c: 'move', x: u.x, z: u.z }); } }
function use2(s: Sim, a: Actor, id: number, goal: string) { a.bot!.goal = goal; if (a.order.t === 'use' && a.order.id === id && (a.path.length || a.channel)) return; s.command(a, { c: 'use', kind: 'box', id }); }
function flee(s: Sim, a: Actor, t: Unit, go: (p: Vec, g: string) => void) { const f = s.world.floorAt(a.x, a.z); if (f >= 0) { const l = s.world.links.filter(l => l.from === f && dist(l, a) < dist(l, t) + 2).sort((p, q) => dist(p, a) - dist(q, a))[0]; if (l) return go({ x: l.tx, z: l.tz }, '빠져나가기'); } let best: Vec | null = null, bs = -1e9; for (let i = 0; i < 10; i++) { const an = i * 0.628, p = s.world.nearestOpen({ x: a.x + Math.sin(an) * 20, z: a.z + Math.cos(an) * 20 }); let q = dist(p, t) - (s.safe(p.x, p.z) ? 0 : 30) - (s.world.clear(a.x, a.z, p.x, p.z, 'walk') ? 0 : 5); if (a.bot!.roam) q -= dist(p, a.bot!.roam) * 0.05; if (!((a.bot!.dull ?? 0) & 8) && a.bot!.skill) { const m = s.actors.filter(x => x !== a && x.team === a.team && x.alive && !x.down && dist(x, a) < 45).sort((x, y) => dist(x, a) - dist(y, a))[0]; if (m) q -= dist(p, m) * 0.35; } if (q > bs) { bs = q; best = p; } } if (best) go(best, '후퇴'); }

/** 스킬 사용. 조준 오차는 난이도에 따라 다르다 */
function use(s: Sim, a: Actor, u: Unit | undefined, escape = false) {
  const b = a.bot!; if (!u || s.t < b.castAt) return; const q = dist(a, u), big = u.kind === 'actor', c = (k: Key, x = 0.3): boolean => {
    if (!s.canCast(a, k)) return false; const v = u.kind === 'actor' ? (u as Actor).vel : { x: 0, z: 0 }, e = ERR[b.skill], lead = b.skill ? x : 0; const ok = s.cast(a, k, u.x + v.x * lead + s.rng.range(-e, e), u.z + v.z * lead + s.rng.range(-e, e)); if (ok) b.castAt = s.t + CASTGAP[b.skill] * s.rng.range(0.7, 1.3); return ok; };
  const away = (k: Key) => { if (!s.canCast(a, k)) return false; const an = Math.atan2(a.x - u.x, a.z - u.z), ok = s.cast(a, k, a.x + Math.sin(an) * 6, a.z + Math.cos(an) * 6); if (ok) b.castAt = s.t + CASTGAP[b.skill]; return ok; };
  const g = a.lo.gadget, hurt = a.hp / a.maxHp; if (big && s.canCast(a, 'F')) { if ((g === 2 && hurt < 0.45 && q < 9) || (g === 1 && (escape || q > 6)) || (g === 0 && escape && hurt < 0.4) || (g === 3 && q < 6)) { s.cast(a, 'F', u.x, u.z); return; } }
  const ch = a.lo.char, w = a.lo.weapon, clear = s.world.clear(a.x, a.z, u.x, u.z, 'shot');
  if (escape && (ch > 39 ? fleeFifty : ch > 29 ? fleeTri : ch > 19 ? fleeTen : ch > 11 ? fleeEight : fleeSix)(s, a, u, q, c, away)) return; if (escape) { if (ch === 1 && q < 9 && away('E')) return; if (ch === 0 && q < 5 && (c('W') || c('Q'))) return; if (ch === 2 && q < 7 && (c('W') || c('Q') || away('E'))) return; if (ch === 3 && q < 8 && (away('E') || (q < 5 && c('W')))) return; if (ch === 4 && u && q < 6 && c('E')) return; if (ch === 5 && ((hurt < 0.45 && q < 8 && c('R')) || (q < 8 && away('E')) || (q < 5 && w === 10 && c('D')))) return; if (w === 8 && q < 4 && c('D')) return; if (w === 4 && away('D')) return; if (ch === 1 && clear && c('Q')) return; return; }
  if (q < 19 && clear) { const ultOk = big && (u.hp / u.maxHp < 0.75 || b.style === 0);
    if (ch === 0) { if (ultOk && q < 9 && c('R', 0.8)) return; if (q > 4 && q < 10 && big && c('E', 0.2)) return; if (q < 5.4 && c('Q', 0.25)) return; if (q < 4.5 && c('W')) return; }
    if (ch === 1) { if (ultOk && q < 15 && c('R', 0.6)) return; if (big && q < 4 && away('E')) return; if (q < 9 && s.canCast(a, 'Q') && c('W')) return; if (q < 12.5 && c('Q', q / 40 + 0.12)) return; }
    if (ch === 2) { const th = (u.threads.get(a.uid) ?? 0) > s.t; if (th && big && u.hp / u.maxHp < 0.5 && q < 9 && c('R')) return; if (th && q > 2.5 && q < 10 && c('E')) return; if (th && q < 9 && c('W')) return; if (q < 9 && c('Q', q / 30)) return; }
    if (ch === 3) { const ht = a.heat ?? 0; if (big && q < 4.6 + ht * 0.02 && (ht > 65 || (ht > 35 && u.hp / u.maxHp < 0.35)) && c('R')) return; if (big && q > 3.4 && q < 7.5 && c('E', 0.3)) return; if (q < 4.2 && c('Q', 0.22)) return; if (big && q < 6 && c('W', 0.2)) return; }
    if (ch === 4) { const wet = s.zones.find(z => z.look === 'rain' && z.src === a.uid && dist(z, u) < z.r + 0.6 && z.until > s.t + 0.7); if (ultOk && q < 9 && c('R', 0.5)) return; if (q < 10 && wet && c('W', 0.5)) return; if (big && q < 4 && c('E')) return; if (q < 9.5 && c('Q', 0.35)) return; if (q < 10 && a.cd.Q > s.t + 2.5 && !wet && c('W', 0.6)) return; }
    if (ch === 5) { const low = big ? s.actors.filter(m => m.team === a.team && m.alive && !m.down).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0] : a, lh = low.hp / low.maxHp, dl = dist(low, a); if (big && (lh < 0.45 || (q < 3.8 && lh < 0.7)) && c('R')) return; if (big && lh < 0.8 && dl < 8 && s.canCast(a, 'W') && s.cast(a, 'W', low.x, low.z)) { b.castAt = s.t + CASTGAP[b.skill]; return; } if (low !== a && lh < 0.65 && dl < 10 && s.canCast(a, 'Q') && s.cast(a, 'Q', low.x, low.z)) { b.castAt = s.t + CASTGAP[b.skill]; return; } if (q < 10.5 && c('Q', q / 28)) return; if (big && q < 3.2 && c('E')) return; if ((w === 10 && q < 3.8) || (w === 11 && q < 6)) { c('D', 0.15); return; } }
    if (ch > 5 && (ch > 39 ? botFifty : ch > 29 ? botTri : ch > 19 ? botTen : ch > 11 ? botEight : botSix)(s, a, u, q, big, ultOk, c, (k, p) => { if (!s.canCast(a, k) || !s.cast(a, k, p.x, p.z)) return false; b.castAt = s.t + CASTGAP[b.skill]; return true; })) return; if (w > 11) { botWeapon(a, q, c); return; }
    if ((w === 8 && q < 3.6 && big) || (w === 9 && q < 8.5)) { c('D', 0.35); return; }
    if ((w === 0 && q < 4.2) || (w === 1 && q < 6 && q > 1.5) || (w === 2 && q < 17 && q > 4) || (w === 3 && q < 9) || (w === 4 && q < 5.5) || (w === 5 && q < 3.2) || (w === 6 && q < 5) || (w === 7 && q < 7.5 && q > 2.6)) c('D', w === 2 ? 0.45 + q / 55 : 0.15); }
}
