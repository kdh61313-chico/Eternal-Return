// 생존 말고 다른 놀이의 규칙: 종 쟁탈전, 결투장, 밤샘 경비, 연습장
import * as D from './data.ts';
import { CENTER, DISTRICTS, DT, ITEMS } from './data.ts';
import type { Actor, Beast, Sim, Unit } from './sim.ts';
import { dealAll } from './extra.ts';
import { dist, districtAt, districtCenter, type Vec } from './world.ts';

/** 종소리 변주. 난투의 종이 자리를 옮길 때마다 음색이 바뀌고, 다음에 옮길 때까지 두 팀 모두에게 같은 효과가 걸린다 */
export interface Tone { name: string; desc: string; color: number; s: Partial<D.Stats> }
export const TONES: Tone[] = [
  { name: '맑은 종', desc: '스킬 가속 +22', color: 0x8fdcff, s: { haste: 22 } }, { name: '달군 종', desc: '공격력 +14, 스킬 피해 +10%', color: 0xff8a4d, s: { atk: 14, skill: 0.1 } }, { name: '납종', desc: '방어력 +28', color: 0xa9b4c4, s: { def: 28 } },
  { name: '바람종', desc: '이동 속도 +0.5', color: 0x9be8b0, s: { ms: 0.5 } }, { name: '핏빛 종', desc: '피해 흡혈 +9%', color: 0xf0647c, s: { ls: 0.09 } }, { name: '잰 종', desc: '공격 속도 +25%', color: 0xffdc6b, s: { as: 0.25 } },
];
/** 결투장의 무대 장치. 두 번째 판부터 겹치지 않게 돌아간다 */
export const STAGES = [{ name: '회전 무대', desc: '바닥이 천천히 돌며 모두를 실어 나릅니다' }, { name: '천장 등', desc: '머리 위에서 커다란 등이 떨어집니다. 붉은 원을 피하세요' }, { name: '막간 선물', desc: '가운데 상자를 1초 지키면 회복과 보호막을 얻습니다' }, { name: '주인공 조명', desc: '움직이는 빛 안에 서면 더 세지고 덜 아픕니다' }];
/** 밤샘 경비의 변덕. 4, 7, 10번째 파도에 하나씩 */
export const TWISTS = [{ name: '거센 바람', desc: '짐승이 빨라지지만 약해집니다' }, { name: '두꺼운 어둠', desc: '짐승이 느려지지만 튼튼해집니다' }, { name: '불똥비', desc: '불똥이 떨어집니다. 짐승도 맞습니다' }], TWIST_AT = [3, 6, 9];
/** 종 쟁탈전의 금빛 울림: 처음 시각, 간격, 미리 알림, 이어지는 시간, 점수 배수. 합주: 종 셋을 지켜야 하는 시간과 점수 */
export const GOLD = { first: 60, every: 75, warn: 12, len: 30, mul: 3 }, CHOIR = { need: 8, pts: 8 };
/** 뒤처진 팀이 종을 지키면 점수를 더 얻는다 */
export const BEHIND = 60, CATCH = 1.3;
/** 불씨 나르기: 첫 불씨, 다시 피어나는 시간, 뜨거워지는 시간, 넘겨주는 거리, 떨어진 불씨가 돌아가는 시간, 이기는 점수, 제한 시간 */
export const EMBER = { first: 15, again: 12, hot: 9, pass: 7, back: 11, grip: 0.12, throw: 10, win: 5, slow: 0.2, time: 480, over: 90 };
/** 태엽 수레: 움직이기 시작하는 때, 미는 거리, 빠르기, 사람이 더할 때, 태엽이 다 감기는 시간과 배수, 끝까지의 비율, 중간 표지, 제한 시간, 연장 */
export const CART = { first: 12, near: 4.2, speed: 1.6, more: 0.22, wind: 12, mul: 1, mark: 0.5, time: 330, over: 60 };
/** 톱니 모으기: 첫 톱니, 떨어지는 간격, 바닥에 있을 수 있는 수, 줍는 거리, 들 수 있는 수, 무거워지는 수, 하나를 넣는 시간과 거리, 기계가 옮기는 간격, 한꺼번에 넣은 덤, 큰 톱니 간격과 값, 이기는 수 */
export const COGS = { first: 8, every: 2.4, cap: 18, pick: 1.7, hold: 15, heavy: 6, feed: 0.3, near: 3.2, hop: 45, call: 12, throw: 10, big: 8, bonus: 3, gold: 60, worth: 5, win: 80, time: 360, over: 60 };
export const POINT = 300, HOP = 60, SCORE = 100, ROUNDS = 3, ROUND_TIME = 100, NIGHT = D.WAVES.length;
const spot = (s: Sim, d: number) => s.world.nearestOpen(s.world.objectives.find(o => o.d === d)!);
/** 장비를 정해진 등급까지 한 번에 맞춘다 */
export function gearUp(s: Sim, a: Actor, tier: number) { a.lo.lines.forEach((l, i) => { const id = D.chain(l, a.lo.br)[tier]; if (id !== undefined && ITEMS[id]) a.equip[i] = { id, tune: a.lo.tunes[i] }; }); s.recalc(a); }
export function levelTo(s: Sim, a: Actor, lv: number) { while (a.level < lv) { a.level++; a.pts++; } s.recalc(a); for (let i = 0; i < 40 && a.pts > 0; i++) { const k = (['R', 'Q', 'E', 'W'] as const).filter(q => s.canUp(a, q)).sort((x, y) => (x === 'R' ? -9 : a.sk[x]) - (y === 'R' ? -9 : a.sk[y]))[0]; if (!k) break; a.sk[k]++; a.pts--; } }
const put = (s: Sim, a: Actor, p: Vec, spread = 3) => { const o = s.world.nearestOpen({ x: p.x + s.rng.range(-spread, spread), z: p.z + s.rng.range(-spread, spread) }); a.x = o.x; a.z = o.z; a.hist = []; a.path = []; a.order = { t: 'none' }; };
const fresh = (s: Sim, a: Actor) => { a.hp = a.maxHp; a.st = []; a.threads.clear(); a.shield = 0; a.gauge = 0; a.dash = null; a.channel = null; for (const k of 'QWERDF') a.cd[k as 'Q'] = 0; };

export function setupMode(s: Sim) {
  const g = s.gm, r = s.rule, c = spot(s, CENTER); g.spot = c;
  const near = [...Array(13).keys()].filter(d => d !== CENTER).sort((x, y) => dist(districtCenter(x), c) - dist(districtCenter(y), c)), ways = near.map(d => ({ d, L: length(s, c, spot(s, d)) })).sort((x, y) => x.L - y.L);
  if (r === 'bells' || r === 'ember' || r === 'cart' || r === 'cogs') { // 가운데와 양옆, 서로 멀리 떨어진 두 구역
    // 어느 팀도 가깝지 않게, 가운데까지의 길이가 비슷한 두 곳을 고른다
    const pool = ways.slice(0, 6); let A = pool[0].d, B = pool[1].d, best = 1e9; for (const x of pool) for (const y of pool) { if (x === y) continue; const v = Math.abs(x.L - y.L) * 3 + (x.L + y.L) * 0.4 - dist(spot(s, x.d), spot(s, y.d)); if (v < best) { best = v; [A, B] = s.cfg.seed % 2 ? [x.d, y.d] : [y.d, x.d]; } }
    for (const d of [A, CENTER, B]) { const p = spot(s, d); g.bells.push({ x: p.x, z: p.z, d, team: -1, prog: 0, by: -1 }); } s.frozen = s.frozen.map((_, d) => !g.bells.some(b => b.d === d)); g.until = 720;
    if (r === 'ember') { g.until = EMBER.time; g.bells[0].team = 0; g.bells[2].team = 1; const c1 = g.bells[1]; g.ember = { x: c1.x, z: c1.z, by: -1, heat: 0, at: EMBER.first, lost: -1, hold: 0, side: -1 }; }
    if (r === 'cart') layCart(s);
    if (r === 'cogs') { const c1 = g.bells[1]; g.until = COGS.time; Object.assign(g.cog, { x: c1.x, z: c1.z, hopAt: COGS.hop, next: COGS.first, gold: COGS.gold }); }
  } else if (r === 'brawl') { // 가운데와 이어진 세 구역. 종은 한 번에 한 곳에만 있고 60초마다 옮겨 간다
    // 가운데까지의 길이가 비슷한 짝 셋 가운데 하나. 어느 팀이 어느 쪽에서 나올지도 판마다 바뀐다
    const pool = ways.slice(0, 7), pairs = pool.flatMap((x, i) => pool.slice(i + 1).map(y => ({ x, y, v: Math.abs(x.L - y.L) * 3 + (x.L + y.L) * 0.4 - dist(spot(s, x.d), spot(s, y.d)) }))).sort((p, q) => p.v - q.v), P = pairs[(s.cfg.seed >>> 1) % 3], [A, B] = s.cfg.seed % 2 ? [P.x.d, P.y.d] : [P.y.d, P.x.d];
    for (const d of [A, CENTER, B]) { const p = spot(s, d); g.bells.push({ x: p.x, z: p.z, d, team: -1, prog: 0, by: -1 }); } s.frozen = s.frozen.map((_, d) => !g.bells.some(b => b.d === d)); g.until = 600; g.wave = 1; const o = s.xr.shuffle([...TONES.keys()]); g.tones = [...o, ...o];
  } else s.frozen = s.frozen.map((_, d) => d !== CENTER);
  s.boxes.forEach(b => { b.items = []; b.opened = true; });
  if (r === 'night') { g.coreMax = g.core = 2600 + 500 * s.actors.length + (s.size === 1 ? 600 : 0); g.until = 12; }
  if (r === 'night') gates(s);
  const lv = { std: 1, brawl: 9, ember: 8, cart: 8, cogs: 8, bells: 8, arena: 12, night: 6, lab: 12 }[r]; g.tier = { std: 0, brawl: 1, ember: 1, cart: 1, cogs: 1, bells: 1, arena: 2, night: 1, lab: 2 }[r];
  for (const a of s.actors) { levelTo(s, a, lv); gearUp(s, a, g.tier); a.cons[0] = 2; a.cons[9] = 1; if (a.bot) a.fork = s.rng.int(6); home(s, a); fresh(s, a); }
  if (r === 'arena') { g.stages = s.xr.shuffle([0, 1, 2, 3]); round(s); } if (r === 'lab') for (const k of [-1, 0, 1]) s.spawnBeast(8, s.world.nearestOpen({ x: c.x + k * 5, z: c.z - 9 }));
}
/** 다음 파도가 올 길을 미리 정한다. 숨을 고르는 동안 화면과 지도에 표시된다 */
function gates(s: Sim) { const g = s.gm, n = D.WAVE_GATES[g.wave] ?? 1, a0 = s.rng.range(0, 6.28); g.gates = Array.from({ length: n }, (_, i) => a0 + i * 6.283 / n + s.rng.range(-0.35, 0.35)); }
const length = (s: Sim, a: Vec, b: Vec) => { let L = 0, q = a; for (const p of s.world.path(a, b)) { L += dist(q, p); q = p; } return L || 999; };
function home(s: Sim, a: Actor) { const g = s.gm; if (s.rule === 'bells' || s.rule === 'brawl' || s.rule === 'ember' || s.rule === 'cart' || s.rule === 'cogs') return put(s, a, g.bells[a.team ? 2 : 0], 5); if (s.rule === 'arena') return put(s, a, { x: g.spot.x + (a.team ? 13 : -13), z: g.spot.z + (a.team ? 3 : -3) }, 2); put(s, a, { x: g.spot.x, z: g.spot.z + 5 }, 3); }
function round(s: Sim) { const g = s.gm; g.until = s.t + ROUND_TIME; s.projs = []; s.zones = []; for (const a of s.actors) { if (!a.alive) { a.alive = true; a.reviveAt = 0; } home(s, a); fresh(s, a); s.add(a, 'stun', 1, 3); a.st = [{ k: 'stun', v: 1, until: s.t + 3 }]; } s.ring = { ...g.spot, r: 24 }; g.stage = g.round < 2 ? -1 : g.stages[(g.round - 2) % 4]; g.cue = s.t + 7; g.hold = 0; if (g.stage === 0) prop(s, 'turntable', g.spot, 9.5, ROUND_TIME); if (g.stage === 3) prop(s, 'limelight', { x: g.spot.x, z: g.spot.z + 5 }, 3, ROUND_TIME); s.ev('round', g.spot, { all: 1, st: g.stage, n: g.round, w: g.wins.slice() }); }
const prop = (s: Sim, look: 'turntable' | 'chandelier' | 'encore' | 'limelight', p: Vec, r: number, len: number) => s.zones.push({ id: s.uid++, look, x: p.x, z: p.z, r, until: s.t + len, team: -1, src: 0 });
/** 무대 장치는 두 편에게 똑같이 작용한다 */
function stageStep(s: Sim) {
  const g = s.gm, t = s.t, c = g.spot, up = s.actors.filter(a => a.alive);
  if (g.stage === 0) { for (const a of up) { const d = dist(a, c); if (d > 0.6 && d < 9.5 && !a.dash) s.world.move(a, (a.z - c.z) * 0.17 * DT, -(a.x - c.x) * 0.17 * DT); } }
  if (g.stage === 1 && t >= g.cue) { g.cue = t + 4.5; for (const k of [0, 1]) { const l = up.filter(a => a.team === k); if (!l.length) continue; const q = s.xr.pick(l), p = { x: q.x, z: q.z }; s.tele(null, 'circle', p, 0, 0, 2.5, 1.15); prop(s, 'chandelier', p, 2.5, 1.7); s.later(1.15, () => { s.ev('slam', p, { r: 2.5 }); for (const a of s.actors) if (a.alive && dist(a, p) < 2.5 + a.radius) { s.hit(null, a, a.maxHp * 0.15, true, 'heavy'); s.add(a, 'slow', 0.3, 1); } }); } }
  if (g.stage === 2) { const z = s.zones.find(q => q.look === 'encore'); if (!z) { if (t >= g.cue) { prop(s, 'encore', s.world.nearestOpen(c), 2.2, 60); g.hold = 0; s.ev('encore', c, { all: 1, on: 1 }); } } else { const n = [0, 1].map(k => up.filter(a => a.team === k && dist(a, z) < z.r)); if (!!n[0].length === !!n[1].length) g.hold = 0; else if ((g.hold += DT) >= 1) { const w = n[0].length ? 0 : 1; s.zones = s.zones.filter(q => q !== z); g.cue = t + 18; g.hold = 0; for (const a of up) if (a.team === w) { s.heal(a, a.maxHp * 0.16); s.giveShield(a, 60 + a.maxHp * 0.1, 5); } s.ev('encore', c, { all: 1, on: 0, team: w }); } } }
  if (g.stage === 3) { const z = s.zones.find(q => q.look === 'limelight'); if (z) { const R = Math.min(5, Math.max(0, (s.ring?.r ?? 9) - 2.5)), k = t * 0.32; z.x = c.x + Math.sin(k) * R; z.z = c.z + Math.cos(k * 0.7) * R; if (s.tick % 4 === 0) for (const a of up) if (dist(a, z) < z.r) { s.add(a, 'boon', 1, 0.4); s.add(a, 'dr', 0.1, 0.4); } } }
}
/** 밤샘 경비 짐승의 세기. [인원 - 1][쉬움, 보통, 어려움, 매우 어려움]. 인원이 달라도 같은 난이도면 성공률이 비슷하도록 맞춘 값 */
/** 혼자 지킬 때 캐릭터마다 짐승의 세기를 달리해 누구로도 비슷하게 어렵게 한다 */
export const NIGHT_ONE = [0.98, 1.09, 1.45, 1.31, 0.98, 0.92, 0.73, 1.09, 1.24, 1.6, 0.86, 1.41, 1.17, 1.07, 1.02, 0.81, 0.91, 1.12, 0.98, 1.27, 0.89, 1.07, 1.24, 1.14, 1.32, 0.76, 1.18, 1.12, 1.5, 0.74, 1.15, 1.61, 1.19, 0.89, 1.11, 1.3, 1.32, 0.89, 1.3, 0.76, 1.33, 1.25, 0.78, 0.86, 1.29, 1.37, 1.07, 0.82, 0.95, 1.17, 1.1, 0.95, 1.1, 1, 1.05, 1, 1, 1, 1, 1, 1, 1, 1, 1];
export const NIGHT_K = [[1.07, 1.38, 1.5, 1.58], [1, 1.32, 1.49, 1.57], [1.12, 1.47, 1.65, 1.73]];
export function onKill(s: Sim, a: Actor) { if (s.rule === 'bells') { a.reviveAt = s.t + 6 + Math.min(8, s.t / 60); s.gm.score[1 - a.team] += 1; } else if (s.rule === 'brawl') { a.reviveAt = s.t + 5 + Math.min(7, s.t / 60); s.gm.score[1 - a.team] += 2; } else if (s.rule === 'cogs') { a.reviveAt = s.t + 6 + Math.min(6, s.t / 60); spill(s, a); } else if (s.rule === 'cart') a.reviveAt = s.t + 6 + Math.min(7, s.t / 50); else if (s.rule === 'ember') a.reviveAt = s.t + 6 + Math.min(6, s.t / 70); else if (s.rule === 'night') a.reviveAt = s.t + 12; else if (s.rule === 'lab') a.reviveAt = s.t + 2; }
function finish(s: Sim, win: number) { if (s.over) return; s.winner = win; s.over = true; for (const tm of s.teams) { tm.place = tm.id === win ? 1 : 2; tm.alive = tm.id === win; } for (const a of s.actors) a.place = a.team === win ? 1 : 2; s.ev('win', { x: 0, z: 0 }, { all: 1, team: win }); }
const upgrade = (s: Sim, tier: number) => { if (s.gm.tier >= tier) return; s.gm.tier = tier; for (const a of s.actors) gearUp(s, a, tier); s.ev('gearup', s.gm.spot, { all: 1, tier }); };

/** 불씨 나르기 한 걸음 */
/** 불씨를 가까운 동료에게 넘긴다. 저절로 넘어갈 때와 직접 던질 때가 같은 길을 쓴다 */
function handOver(s: Sim, who: Actor, reach: number) { const e = s.gm.ember, m = s.actors.filter(a => a !== who && a.team === who.team && a.alive && !a.down && dist(a, who) < reach).sort((x, y) => dist(x, who) - dist(y, who))[0]; if (!m) return false; s.ev('emberpass', who, { all: 1, team: who.team, uid: m.uid, tx: +m.x.toFixed(1), tz: +m.z.toFixed(1) }); e.by = m.uid; e.heat = 0; e.x = m.x; e.z = m.z; s.add(who, 'haste', 0.2, 1.5); return true; }
/** 직접 던지기: 막 받은 불씨는 바로 되던질 수 없다 */
/** 톱니를 가까운 동료에게 던져 준다. 받는 사람이 들 수 있는 만큼만 넘어간다 */
function passCogs(s: Sim, a: Actor) { const c = s.gm.cog, h = c.held[a.uid] ?? 0; if (!h || !a.alive || a.down || (c.pass[a.uid] ?? 0) > s.t) return; const m = s.actors.filter(q => q !== a && q.team === a.team && q.alive && !q.down && dist(q, a) < COGS.throw && (c.held[q.uid] ?? 0) < COGS.hold).sort((x, y) => dist(x, a) - dist(y, a))[0]; if (!m) return; const n = Math.min(h, COGS.hold - (c.held[m.uid] ?? 0)); c.held[a.uid] = h - n; c.held[m.uid] = (c.held[m.uid] ?? 0) + n; c.pass[a.uid] = c.pass[m.uid] = s.t + 1.5; c.run[a.uid] = 0; s.add(a, 'haste', 0.15, 1.2); s.ev('cogpass', a, { all: 1, team: a.team, uid: m.uid, n, tx: +m.x.toFixed(1), tz: +m.z.toFixed(1) }); }
export function hand(s: Sim, a: Actor) { if (s.rule === 'cogs') return passCogs(s, a); const e = s.gm.ember; if (s.rule === 'ember' && e.by === a.uid && a.alive && !a.down && e.heat >= EMBER.grip) handOver(s, a, EMBER.throw); }
function emberStep(s: Sim) {
  const g = s.gm, e = g.ember, t = s.t, mid = g.bells[1], ok = (a: Actor) => a.alive && !a.down, who = e.by >= 0 ? s.actors.find(a => a.uid === e.by) : undefined;
  if (s.tick % 20 === 0) for (const a of s.actors) s.xp(a, 8); if (t > 140) upgrade(s, 2); if (t > 300) upgrade(s, 3);
  const drop = () => { e.by = -1; e.heat = 0; e.hold = 0; e.side = -1; e.lost = t; const o = s.world.nearestOpen(e); e.x = o.x; e.z = o.z; };
  if (who) {
    e.x = who.x; e.z = who.z; if (!ok(who)) { drop(); s.ev('emberdrop', e, { all: 1, team: who.team }); return; }
    s.add(who, 'slow', EMBER.slow, 0.25); s.add(who, 'reveal', 1, 0.4); e.heat = Math.min(1, e.heat + DT / EMBER.hot);
    if (e.heat >= 1) { if (handOver(s, who, EMBER.pass)) return; if (s.tick % 10 === 0) s.hit(null, who, who.maxHp * 0.03, true, 'light'); }
    if (who.bot && s.tick % 12 === 0 && e.heat > 0.3) { const o = g.bells[who.team ? 2 : 0], m = s.actors.filter(a => a !== who && a.team === who.team && ok(a) && dist(a, who) < EMBER.throw).sort((x, y) => dist(x, who) - dist(y, who))[0]; if (m && dist(m, o) < dist(who, o) - 2 && (who.hp < who.maxHp * 0.4 || s.actors.some(a => a.team !== who.team && ok(a) && dist(a, who) < 6))) { hand(s, who); return; } }
    if (dist(who, g.bells[who.team ? 2 : 0]) < 3.4) { g.score[who.team]++; s.stat.objs++; for (const a of s.actors) s.xp(a, a.team === who.team ? 160 : 90); s.ev('emberlit', g.bells[who.team ? 2 : 0], { all: 1, team: who.team, n: g.score[who.team], uid: who.uid }); g.ember = { x: mid.x, z: mid.z, by: -1, heat: 0, at: t + EMBER.again, lost: -1, hold: 0, side: -1 }; if (g.score[who.team] >= EMBER.win || t >= g.until) finish(s, who.team); }
    return;
  }
  if (t < e.at) return; if (e.at > 0) { e.at = 0; s.ev('emberup', e, { all: 1 }); }
  if (e.lost >= 0 && t - e.lost > EMBER.back) { e.x = mid.x; e.z = mid.z; e.lost = -1; e.hold = 0; s.ev('emberback', e, { all: 1 }); }
  const l = s.actors.filter(a => ok(a) && dist(a, e) < 2.4), side = l.length ? l[0].team : -1; if (side < 0 || l.some(a => a.team !== side)) e.hold = Math.max(0, e.hold - DT); else { if (e.side !== side) { e.side = side; e.hold = 0; } if ((e.hold += DT) >= 0.8) { const a = l.sort((x, y) => dist(x, e) - dist(y, e))[0]; e.by = a.uid; e.heat = 0; e.hold = 0; e.lost = -1; s.ev('embertake', e, { all: 1, team: a.team, uid: a.uid }); } }
}
/** 쓰러지면 들고 있던 톱니와 하나를 더 흘린다 */
function spill(s: Sim, a: Actor) { const c = s.gm.cog, n = (c.held[a.uid] ?? 0) + 1; for (let i = 0; i < n; i++) { const k = s.xr.range(0, 6.28), d = 0.6 + Math.sqrt(s.xr.next()) * (1.2 + n * 0.12), o = s.world.nearestOpen({ x: a.x + Math.cos(k) * d, z: a.z + Math.sin(k) * d }); c.list.push({ id: s.uid++, x: o.x, z: o.z, v: 1 }); } c.held[a.uid] = 0; c.run[a.uid] = 0; if (n > 3) s.ev('cogspill', a, { all: 1, team: a.team, n }); }
function cogStep(s: Sim) {
  const g = s.gm, c = g.cog, t = s.t, up = s.actors.filter(a => a.alive && !a.down); if (s.tick % 2) up.reverse(); if (s.tick % 20 === 0) for (const a of s.actors) s.xp(a, 8); if (t > 130) upgrade(s, 2); if (t > 260) upgrade(s, 3);
  const drop = (d: number, v: number) => { const b = g.bells[d]; for (let i = 0; i < 12; i++) { const k = s.xr.range(0, 6.28), r = v > 1 ? s.xr.range(4, 8) : s.xr.range(5, 17), o = s.world.nearestOpen({ x: b.x + Math.cos(k) * r, z: b.z + Math.sin(k) * r }); if (districtAt(o.x, o.z) !== b.d || c.list.some(q => dist(q, o) < 1.5)) continue; c.list.push({ id: s.uid++, x: o.x, z: o.z, v }); return o; } return null; };
  // 세 구역에 고르게 떨어진다. 가운데가 두 배다
  if (t >= c.next) { c.next = t + COGS.every; if (c.list.length < COGS.cap) drop((s.cfg.seed & 2 ? [1, 0, 1, 2] : [1, 2, 1, 0])[c.turn++ % 4], 1); }
  if (t >= c.gold) { c.gold += COGS.gold; const o = drop(1, COGS.worth); if (o) s.ev('coggold', o, { all: 1 }); }
  // 기계는 가운데와 뒤처진 팀 쪽을 번갈아 옮겨 다닌다. 연장에 들어가면 가운데에 선다
  // 옮기기 12초 전에 다음 자리를 정해 모두에게 알린다
  if (c.plan < 0 && t >= c.hopAt - COGS.call) { c.plan = c.hopAt >= g.until - 5 ? 1 : c.i % 2 ? 1 : g.score[0] === g.score[1] ? (s.cfg.seed & 4 ? 0 : 2) : g.score[0] < g.score[1] ? 0 : 2; if (c.plan !== c.where) s.ev('cogcall', g.bells[c.plan], { all: 1, d: g.bells[c.plan].d }); }
  if (t >= c.hopAt) { c.i++; c.hopAt = t + COGS.hop; const same = c.where === c.plan; c.where = c.plan; c.plan = -1; if (same) return; const b = g.bells[c.where]; c.x = b.x; c.z = b.z; c.run = {}; s.ev('coghop', c, { all: 1, d: b.d }); }
  for (const a of up) { let h = c.held[a.uid] ?? 0; for (const q of c.list) if (h < COGS.hold && dist(q, a) < COGS.pick) { h = Math.min(COGS.hold, h + q.v); s.xp(a, 12 * q.v); s.ev('cogpick', a, { uid: a.uid, n: h, v: q.v }); q.v = 0; } c.held[a.uid] = h;
    if (h >= COGS.heavy) { s.add(a, 'slow', Math.min(0.24, 0.06 + (h - COGS.heavy) * 0.02), 0.25); s.add(a, 'reveal', 1, 0.4); } }
  c.list = c.list.filter(q => q.v > 0);
  // 봇: 다치거나 쫓기면 기계에 더 가까운 동료에게 건넨다
  if (s.tick % 14 === 0) for (const a of up) if (a.bot && (c.held[a.uid] ?? 0) >= 3 && dist(a, c) > COGS.near + 1 && a.hp < a.maxHp * 0.45 && up.some(e => e.team !== a.team && dist(e, a) < 7)) { const m = up.filter(q => q !== a && q.team === a.team && dist(q, a) < COGS.throw).sort((x, y) => dist(x, a) - dist(y, a))[0]; if (m && m.hp / m.maxHp > a.hp / a.maxHp + 0.15) passCogs(s, a); }
  // 기계는 몸으로 막혀 있다
  for (const a of up) { const L = dist(a, c); if (L < 1.95) { const k = L > 0.05 ? 1 : 0; s.world.move(a, (k ? (a.x - c.x) / L : a.team ? 1 : -1) * (1.95 - L), (k ? (a.z - c.z) / L : 0) * (1.95 - L)); } }
  // 넣기: 기계 곁에 상대가 함께 있으면 둘 다 멈춘다
  const near = up.filter(a => dist(a, c) < COGS.near); c.both = near.some(a => a.team !== near[0].team); c.feed = -1;
  if (!c.both) for (const a of near) { const h = c.held[a.uid] ?? 0; if (!h) continue; c.feed = a.team; if ((c.tick[a.uid] = (c.tick[a.uid] ?? 0) + DT) < COGS.feed) continue; c.tick[a.uid] = 0; c.held[a.uid] = h - 1; g.score[a.team]++; const n = c.run[a.uid] = (c.run[a.uid] ?? 0) + 1; s.ev('cogin', c, { all: 1, uid: a.uid, team: a.team }); if (n === COGS.big) { g.score[a.team] += COGS.bonus; s.stat.objs++; s.ev('cogbonus', c, { all: 1, uid: a.uid, team: a.team }); } }
  for (const a of s.actors) if (!near.includes(a)) c.run[a.uid] = 0;
  const [p, q] = g.score, last = t >= g.until + COGS.over; if (p >= COGS.win && p !== q || q >= COGS.win && p !== q || t >= g.until && p !== q) finish(s, p > q ? 0 : 1); else if (last) { const k = [0, 1].map(m => s.actors.reduce((n, a) => n + (a.team === m ? a.kills : 0), 0)); finish(s, k[0] === k[1] ? s.xr.int(2) : k[0] > k[1] ? 0 : 1); }
}
/** 수레가 다닐 길. 첫 팀 자리에서 가운데를 지나 상대 자리까지, 실제로 걸을 수 있는 길을 잇는다 */
function layCart(s: Sim) {
  const g = s.gm, c = g.cart, [A, C, B] = g.bells; g.until = CART.time; A.team = 0; B.team = 1; const left = s.world.path(C, A), right = s.world.path(C, B);
  // 부활하는 자리에서 조금 떨어진 곳을 길 끝으로 삼는다
  const cut = (l: Vec[], e: Vec) => { const o: Vec[] = [{ x: C.x, z: C.z }]; for (const p of l) { const q = o[o.length - 1], L = dist(q, p); let stop = false; for (let d = 1; d <= L; d++) { const m = { x: q.x + (p.x - q.x) * d / L, z: q.z + (p.z - q.z) * d / L }; if (dist(m, e) < 9) { o.push(m); stop = true; break; } } if (stop) return o; o.push({ x: p.x, z: p.z }); } return o; };
  const a = cut(left, A).reverse(), b = cut(right, B); c.way = [...a, ...b.slice(1)]; c.cum = [0]; for (let i = 1; i < c.way.length; i++) c.cum.push(c.cum[i - 1] + dist(c.way[i - 1], c.way[i])); c.len = c.cum[c.cum.length - 1]; c.mid = c.cum[a.length - 1];
  const open = new Set(g.bells.map(q => q.d)); for (let d = 0; d <= c.len; d += 2) { const p = along(c, d); open.add(districtAt(p.x, p.z)); } s.frozen = s.frozen.map((_, d) => !open.has(d)); Object.assign(c, cartAt(s, 0));
}
const along = (c: Sim['gm']['cart'], d: number) => { let i = 1; while (i < c.way.length - 1 && c.cum[i] < d) i++; const a = c.way[i - 1], b = c.way[i], k = Math.max(0, Math.min(1, (d - c.cum[i - 1]) / Math.max(0.01, c.cum[i] - c.cum[i - 1]))); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, ang: Math.atan2(b.x - a.x, b.z - a.z) }; };
/** p는 -1(첫 팀 끝)에서 1(둘째 팀 끝). 두 쪽 길이가 달라도 같은 시간이 걸린다 */
export const cartAt = (s: Sim, p: number) => { const c = s.gm.cart, q = Math.max(-1, Math.min(1, p)); return along(c, q < 0 ? c.mid * (1 + q) : c.mid + (c.len - c.mid) * q); };
function cartStep(s: Sim) {
  const g = s.gm, c = g.cart, t = s.t; if (s.tick % 20 === 0) for (const a of s.actors) s.xp(a, 7); if (t > 130) upgrade(s, 2); if (t > 280) upgrade(s, 3);
  if (t < CART.first) return; if (!c.on) { c.on = true; s.ev('cartup', c, { all: 1 }); }
  const n = [0, 0]; for (const a of s.actors) if (a.alive && !a.down && dist(a, c) < CART.near) n[a.team]++;
  c.both = n[0] > 0 && n[1] > 0; const w = c.both ? -1 : n[0] ? 0 : n[1] ? 1 : -1;
  if (w < 0) c.spring = Math.max(0, c.spring - DT * (c.both ? 0.1 : 0.2)); else { if (c.side !== w) { c.side = w; c.spring = 0; s.ev('cartturn', c, { all: 1, team: w }); } c.spring = Math.min(1, c.spring + DT / CART.wind); }
  if (w >= 0) { const v = CART.speed * (1 + CART.mul * c.spring) * (1 + CART.more * (n[w] - 1)) * (1 + Math.max(0, t - 100) / 130), half = c.len / 2; c.p += (w ? -1 : 1) * v * DT / half; Object.assign(c, cartAt(s, c.p));
    if (s.tick % 20 === 0) for (const a of s.actors) if (a.alive && a.team === w && dist(a, c) < CART.near) s.heal(a, a.maxHp * 0.012);
    const far = w ? -c.p : c.p; if (!c.mark[w] && far >= CART.mark) { c.mark[w] = true; s.stat.objs++; for (const a of s.actors) if (a.team === w) { s.xp(a, 150); if (a.alive) s.giveShield(a, 60 + a.maxHp * 0.08, 6); } s.ev('cartmark', c, { all: 1, team: w }); }
    if (far >= 1) { g.score[w] = 100; return finish(s, w); } }
  g.score[0] = Math.max(0, c.p * 100); g.score[1] = Math.max(0, -c.p * 100);
  // 시간이 다 되면 더 멀리 민 쪽이 이긴다. 다투는 동안과 거의 가운데일 때는 연장한다
  if (t >= g.until && (!c.both && Math.abs(c.p) > 0.03 || t >= g.until + CART.over)) finish(s, c.p === 0 ? s.xr.int(2) : c.p > 0 ? 0 : 1);
}
/** 종이 있을 자리: 가운데, 한쪽, 가운데, 반대쪽 */
const roam = (s: Sim, i: number) => [1, 0, 1, 2][(i + (s.cfg.seed % 2 ? 1 : 3)) % 4];
export function modeStep(s: Sim) {
  const g = s.gm, t = s.t, r = s.rule;
  for (const a of s.actors) if (!a.alive && a.reviveAt && t >= a.reviveAt) { s.revive(a, { x: a.x, z: a.z }); home(s, a); fresh(s, a); s.giveShield(a, 200, 4); }
  if (r === 'bells') {
    if (s.tick % 20 === 0) for (const a of s.actors) s.xp(a, 7); if (t > 150) upgrade(s, 2); if (t > 360) upgrade(s, 3);
    for (const b of g.bells) { const n = [0, 0]; for (const a of s.actors) if (a.alive && dist(a, b) < 6) n[a.team]++; if (n[0] === n[1]) { if (!n[0]) { if (b.prog > 0 && b.team !== b.by) b.prog = Math.max(0, b.prog - DT * 0.7); } continue; }
      const q = n[0] > n[1] ? 0 : 1; if (b.team === q) { b.prog = 0; continue; } if (b.by !== q) { b.by = q; b.prog = 0; } b.prog += DT * (0.7 + 0.3 * Math.abs(n[0] - n[1])); if (b.prog >= 5) { b.team = q; b.prog = 0; s.ev('capture', b, { all: 1, team: q, d: b.d }); s.stat.objs++; for (const a of s.actors) if (a.team === q && dist(a, b) < 7) s.xp(a, 90); } }
    // 금빛 울림: 가운데, 한쪽, 반대쪽 차례로 종 하나가 잠시 금빛이 된다
    if (g.gold >= 0 && t >= g.goldAt + GOLD.len) { g.gold = -1; g.goldN++; } const next = GOLD.first + g.goldN * GOLD.every;
    if (g.gold < 0 && t >= next - GOLD.warn) { const side = s.cfg.seed & 2 ? 2 : 0; g.gold = [1, side, 2 - side][g.goldN % 3]; g.goldAt = next; s.ev('gold', g.bells[g.gold], { all: 1, d: g.bells[g.gold].d, on: 0 }); }
    if (g.gold >= 0 && !g.goldOn && t >= g.goldAt) { g.goldOn = true; s.ev('gold', g.bells[g.gold], { all: 1, d: g.bells[g.gold].d, on: 1 }); } if (g.gold < 0) g.goldOn = false;
    // 합주: 종 셋을 모두 지켜 내면 크게 울리고 모두 비워진다. 상대가 종을 두드리는 동안에는 멈춘다
    const own = g.bells[0].team, all = own >= 0 && g.bells.every(b => b.team === own); if (!all) g.choir = 0; else if (g.bells.every(b => b.prog === 0)) { g.choir += DT; if (g.choir >= CHOIR.need) { g.choir = 0; g.score[own] += CHOIR.pts; for (const b of g.bells) { b.team = -1; b.by = -1; b.prog = 0; } s.ev('choir', g.bells[1], { all: 1, team: own }); } }
    if (s.tick % 20 === 0) { for (const b of g.bells) if (b.team >= 0) g.score[b.team] += 0.13 * (g.gold === g.bells.indexOf(b) && t >= g.goldAt ? GOLD.mul : 1); const w = g.score[0] >= SCORE || g.score[1] >= SCORE || t >= g.until; if (w) finish(s, g.score[0] >= g.score[1] ? 0 : 1); }
  } else if (r === 'ember') {
    emberStep(s); // 시간이 다 되면 앞선 쪽이 이기고, 같으면 다음 불을 먼저 붙이는 쪽이 이긴다
    if (!s.over && t >= g.until && (g.score[0] !== g.score[1] || t >= g.until + EMBER.over)) { const k = [0, 1].map(q => s.actors.reduce((n, a) => n + (a.team === q ? a.kills : 0), 0)); finish(s, g.score[0] === g.score[1] ? (k[0] === k[1] ? s.xr.int(2) : k[0] > k[1] ? 0 : 1) : g.score[0] > g.score[1] ? 0 : 1); }
  } else if (r === 'cogs') { cogStep(s);
  } else if (r === 'cart') { cartStep(s);
  } else if (r === 'brawl') {
    if (s.tick % 20 === 0) for (const a of s.actors) s.xp(a, 9); if (t > 130) upgrade(s, 2); if (t > 320) upgrade(s, 3);
    const i = 1 + Math.floor(Math.max(0, t - 25) / HOP), at = roam(s, i); if (i !== g.round) { g.round = i; g.wave = at; const b = g.bells[at]; for (const q of g.bells) { q.team = -1; q.prog = 0; } }
    const tone = t < 25 ? -1 : g.tones[(i - 1) % g.tones.length]; if (tone !== g.tone) { g.tone = tone; for (const a of s.actors) s.recalc(a); s.ev('hop', g.bells[at], { all: 1, d: g.bells[at].d, tn: tone }); }
    const b = g.bells[at], n = [0, 0]; for (const a of s.actors) if (a.alive && dist(a, b) < 6.5) n[a.team]++; const q = n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1; b.by = q; b.prog = n[0] && n[1] ? 1 : 0; b.team = n[0] && n[1] ? -1 : q;
    if (s.tick % 20 === 0) { if (b.team >= 0 && t > 25) g.score[b.team] += (0.8 + 0.1 * n[b.team]) * (g.score[1 - b.team] - g.score[b.team] >= BEHIND ? CATCH : 1); if (g.score[0] >= POINT || g.score[1] >= POINT || t >= g.until) finish(s, g.score[0] >= g.score[1] ? 0 : 1); }
  } else if (r === 'arena') {
    const left = g.until - t; if (s.ring) s.ring.r = 24 - 20 * Math.max(0, Math.min(1, (ROUND_TIME - left - 40) / 45)); if (s.tick % 6 === 0) for (const a of s.actors) s.add(a, 'reveal', 1, 0.5);
    if (!g.wave) stageStep(s); const up = [0, 1].map(k => s.actors.filter(a => a.alive && a.team === k)); if (g.wave) { if (t >= g.wave) { g.wave = 0; if (Math.max(...g.wins) >= ROUNDS) return finish(s, g.wins[0] > g.wins[1] ? 0 : 1); g.round++; round(s); } return; }
    if (up[0].length && up[1].length && left > 0) return; const hp = up.map(l => l.reduce((q, a) => q + a.hp / a.maxHp, 0)), w = hp[0] === hp[1] ? s.rng.int(2) : hp[0] > hp[1] ? 0 : 1; g.wins[w]++; g.wave = t + 3.5; s.ev('roundend', g.spot, { all: 1, team: w, w: g.wins.slice() });
  } else if (r === 'night') {
    const live = s.beasts.filter(b => b.alive); if (!live.length && g.until < 0) { if (g.wave >= NIGHT) return finish(s, 0); g.until = t + 14; g.core = Math.min(g.coreMax, g.core + g.coreMax * 0.12); for (const a of s.actors) { if (a.alive) a.hp = a.maxHp; s.xp(a, 260 + g.wave * 60); a.cons[0] = Math.min(5, a.cons[0] + 1); } if (g.wave >= 3) upgrade(s, 2); if (g.wave >= 6) upgrade(s, 3); gates(s); g.twist = -1; if (TWIST_AT.includes(g.wave)) g.twist = s.xr.int(3); if (D.NIGHT_CARD.includes(g.wave)) dealAll(s); s.ev('rest', g.spot, { all: 1, n: g.wave, tw: g.twist }); }
    if (g.until > 0 && t >= g.until) { const w = D.WAVES[g.wave++]; g.until = -1; g.round = t; s.ev('wave', g.spot, { all: 1, n: g.wave }); const n = s.actors.length; for (const [k, c] of w) for (let i = 0; i < (k === 6 || k === 7 || k === 10 || k > 11 ? 1 : Math.round(c * (0.55 + 0.45 * n - [0, 0, 0.12, 0.3][n]))); i++) { const an = g.gates[i % g.gates.length] + s.rng.range(-0.3, 0.3), p = s.world.nearestOpen({ x: g.spot.x + Math.sin(an) * (22 + i % 3 * 5), z: g.spot.z + Math.cos(an) * (22 + i % 3 * 5) }), b = s.spawnBeast(k, p); const h = (g.twist === 0 ? 0.82 : g.twist === 1 ? 1.22 : 1) * (k === 11 ? 1 + g.wave * 0.2 : k === 12 ? 0.9 + g.wave * 0.16 : k === 9 ? 1.1 : k === 10 ? 1.25 : k > 5 ? (k === 7 ? 1.3 : k === 13 ? 1.4 : 0.75) : 1.5 + g.wave * 0.42) * (n === 1 ? 0.62 : n === 2 ? 0.85 : 0.98); const K = (NIGHT_K[n - 1][s.difficulty] ?? 1) * (n === 1 ? NIGHT_ONE[s.actors[0].lo.char] ?? 1 : 1); b.hp = b.maxHp = Math.round(b.maxHp * h * K); b.atk *= (k > 5 && k < 11 || k === 13 ? 0.62 : 0.72 + g.wave * 0.1) * (n === 1 ? 0.6 : n === 2 ? 0.8 : 0.88) * K; b.xp *= 0.6; } }
    if (g.twist === 2 && g.until < 0 && s.tick % 44 === 0) { const l = s.actors.filter(a => a.alive); if (l.length) { const q = s.xr.pick(l), p = { x: q.x + s.xr.range(-2, 2), z: q.z + s.xr.range(-2, 2) }; s.tele(null, 'circle', p, 0, 0, 2.6, 1.1); s.later(1.1, () => { s.ev('slam', p, { r: 2.6 }); for (const u of [...s.actors, ...s.beasts]) if (u.alive && dist(u, p) < 2.6 + u.radius) s.hit(null, u, u.kind === 'beast' ? Math.min(420, u.maxHp * 0.16) : u.maxHp * 0.09, true, 'heavy'); }); } }
    // 등불이 절반 아래로 내려가면 한 판에 한 번, 크게 타올라 둘레의 짐승을 기절시키고 밀어낸다
    if (!g.flare && g.core > 0 && g.core < g.coreMax * 0.5) { g.flare = true; g.core += g.coreMax * 0.08; s.ev('lampflare', g.spot, { all: 1, r: 11 }); for (const b of live) if (dist(b, g.spot) < 11) { s.add(b, 'stun', 1, 2.2); const q = dist(b, g.spot) || 1; for (let i = 0; i < 8; i++) if (!s.world.move(b, (b.x - g.spot.x) / q * 0.5, (b.z - g.spot.z) / q * 0.5)) break; } }
    // 길을 잃은 짐승은 등불 가까이로 불러 판이 멈추지 않게 한다
    if (g.until < 0 && t - g.round > 45 && s.tick % 100 === 0) for (const b of live) if (dist(b, g.spot) > 11) { const an = s.rng.range(0, 6.28), p = s.world.nearestOpen({ x: g.spot.x + Math.sin(an) * 8, z: g.spot.z + Math.cos(an) * 8 }); s.ev('blink', b); b.x = p.x; b.z = p.z; }
    if (g.core <= 0) { g.core = 0; finish(s, -1); }
  } else if (r === 'lab') for (const a of s.actors) a.gauge = 0;
}
/** 밤의 짐승은 등불로 몰려든다. 가까이에서 때린 사람이 있으면 잠시 그쪽을 본다 */
export function nightBeast(s: Sim, b: Beast, B: { range: number; ms: number }) {
  const fast = (s.gm.twist === 0 ? 1.18 : s.gm.twist === 1 ? 0.85 : 1) * (b.type !== 13 && s.beasts.some(o => o.type === 13 && o.alive && dist(o, b) < 14) ? 1.2 : 1);
  if (b.type === 13 && !b.kin && b.hp < b.maxHp * 0.5) { b.kin = 1; b.weak = s.t + 2; s.ev('unbox', b, { all: 1 }); for (let i = 0; i < 2 + s.actors.length; i++) { const a = i * 2.1, r = s.spawnBeast(0, s.world.nearestOpen({ x: b.x + Math.sin(a) * 3, z: b.z + Math.cos(a) * 3 })); r.hp = r.maxHp = Math.round(r.maxHp * 2.4 * (s.actors.length === 1 ? 0.62 : 0.9)); r.xp *= 0.4; } }
  if (b.type === 11) { const c = s.gm.spot, q = dist(b, c), a = Math.atan2(c.x - b.x, c.z - b.z); b.dir = a; if (q > 2.4) { if (s.has(b, 'root')) return; const v = B.ms * fast * (1 - s.val(b, 'slow')) * DT, w = Math.sin(s.t * 3 + b.uid) * 0.5; b.x += Math.sin(a + w) * v; b.z += Math.cos(a + w) * v; } else if (s.t >= b.atkAt) { b.atkAt = s.t + 1.5; s.ev('swing', b, { uid: b.uid, bt: 11, tu: 0 }); core(s, b.atk * 0.9); } return; }
  if (b.type === 12) { const pals = s.beasts.filter(o => o !== b && o.alive && o.type !== 8); if (pals.length) { if (s.t >= b.weakAt) { b.weakAt = s.t + 4; const l = pals.filter(o => dist(o, b) < 8 && o.hp < o.maxHp); if (l.length) { s.ev('puff', b, { r: 8 }); for (const o of l) o.hp = Math.min(o.maxHp, o.hp + o.maxHp * (o.type === 7 ? 0.03 : 0.13)); } } if (dist(b, s.gm.spot) < 7) return; } }
  const g = s.gm, sly = b.type === 0, hero = sly ? undefined : s.unit(b.target), last = b.hitBy.get(0) ?? -99, tg: Vec & { radius?: number } = hero?.alive && s.t - last < 4 && dist(hero, b) < 9 ? hero : (sly ? undefined : s.actors.find(a => a.alive && dist(a, b) < 3.4)) ?? { ...g.spot, radius: 1.6 }, q = dist(b, tg), slow = 1 - s.val(b, 'slow'), lamp = !('hp' in tg), an = Math.atan2(tg.x - b.x, tg.z - b.z);
  if (b.type === 6 || b.type === 7 || b.type === 13) { if (dist(b, g.spot) < 9 && s.tick % 20 === 0) core(s, 22); return s.bossAct(b, tg, q, B.range, B.ms, slow, s.has(b, 'root')); }
  b.dir = an; if (q > B.range + (tg.radius ?? 0)) { if (s.has(b, 'root')) return; if (!s.world.move(b, Math.sin(an) * B.ms * fast * slow * DT, Math.cos(an) * B.ms * fast * slow * DT) || s.world.clear(b.x, b.z, tg.x, tg.z, 'walk') === false) { const p = s.world.path(b, tg)[0]; if (p) { const L = dist(p, b) || 1; s.world.move(b, (p.x - b.x) / L * B.ms * fast * slow * DT, (p.z - b.z) / L * B.ms * fast * slow * DT); } } return; }
  if (s.t < b.atkAt) return; b.atkAt = s.t + (b.type === 10 ? 2.2 : 1.5); s.ev('swing', b, { uid: b.uid, bt: b.type, tu: 0 }); if (b.type === 10) { const p = { x: b.x + Math.sin(an) * 2.4, z: b.z + Math.cos(an) * 2.4 }; s.tele(null, 'circle', p, 0, 0, 3.6, 0.8); s.later(0.8, () => { if (!b.alive) return; s.ev('slam', p, { r: 3.6 }); if (lamp) core(s, b.atk * 1.3); for (const u of s.actors) if (u.alive && dist(u, p) < 3.6 + u.radius) s.hit(null, u, b.atk * 1.4, true, 'heavy'); }); } else if (lamp) core(s, b.atk * 0.9); else s.later(0.2, () => { const u = tg as Unit; if (b.alive && u.alive && dist(b, u) < B.range + 1.6) s.hit(null, u, b.atk, false); });
}
function core(s: Sim, v: number) { s.gm.core -= v; if (s.tick % 4 === 0) s.ev('lamp', s.gm.spot, {}); }
/** 연습장 단추: 0 대기시간 초기화, 1 레벨, 2 장비 등급, 3 상대 부르기, 4 체력 회복 */
export function labCmd(s: Sim, a: Actor, i: number) {
  if (i === 0) for (const k of 'QWERDF') a.cd[k as 'Q'] = 0; if (i === 1) { levelTo(s, a, a.level >= D.MAX_LEVEL ? a.level : Math.min(D.MAX_LEVEL, a.level + 4)); } if (i === 2) { s.gm.tier = (s.gm.tier + 1) % 4; gearUp(s, a, s.gm.tier); } if (i === 4) fresh(s, a);
  // 첫 수업: 맨손으로 바꾸고 첫 무기의 재료가 든 상자를 옆에 둔다. 6은 약한 짐승 한 마리
  if (i === 5) { a.equip[0] = null; a.bag.clear(); s.recalc(a); const near = s.world.boxes.map((b, j) => ({ j, d: dist(b, a) })).sort((x, y) => x.d - y.d)[0]; s.boxes[near.j].items = [...D.ITEMS[D.LINES[a.lo.weapon].items[0]].mats]; s.boxes[near.j].opened = false; }
  if (i === 6 && !s.beasts.some(b => b.alive && b.type === 1)) { const b = s.spawnBeast(1, s.world.nearestOpen({ x: a.x + 5, z: a.z - 4 })); b.target = a.uid; }
  if (i === 3) for (const b of s.beasts) if (b.type < 8) b.alive = false; if (i === 3) { const b = s.spawnBeast(2, s.world.nearestOpen({ x: s.gm.spot.x, z: s.gm.spot.z - 6 })); b.target = a.uid; }
}
/** 생존이 아닌 놀이에서 봇이 할 일. 싸울 상대와 갈 곳을 정한다 */
export function modeGoal(s: Sim, a: Actor): { foe?: Unit; go: Vec; r: number } {
  const g = s.gm, vis = s.vis[a.team], foes = s.actors.filter(x => x.alive && x.team !== a.team && vis.has(x.uid)).sort((x, y) => dist(x, a) + x.hp / x.maxHp * 4 - dist(y, a) - y.hp / y.maxHp * 4);
  if (s.rule === 'arena') { const z = s.zones.find(q => q.look === 'encore'); if (z && a.hp < a.maxHp * 0.7 && dist(a, z) < 7 && !foes.some(x => dist(x, z) < 3)) return { foe: undefined, go: z, r: 1 }; }
  if (s.rule === 'arena') return { foe: foes[0], go: s.ring ?? g.spot, r: 4 };
  if (s.rule === 'night') { const l = s.beasts.filter(b => b.alive).sort((x, y) => dist(x, a) + dist(x, g.spot) * 0.6 - (x.type === 12 ? 6 : x.type === 11 ? 2 : 0) - dist(y, a) - dist(y, g.spot) * 0.6 + (y.type === 12 ? 6 : y.type === 11 ? 2 : 0)); return { foe: l[0] && dist(l[0], g.spot) < 26 ? l[0] : undefined, go: g.spot, r: 7 }; }
  if (s.rule === 'ember') { const e = g.ember, c = e.by >= 0 ? s.actors.find(x => x.uid === e.by) : undefined, mine = g.bells[a.team ? 2 : 0], near = foes.find(x => dist(x, a) < 9);
    if (c === a) return { foe: undefined, go: mine, r: 0.6 };
    if (c && c.team === a.team) { const f = foes.find(x => dist(x, c) < 10); return { foe: f && dist(f, a) < 14 ? f : undefined, go: c, r: 3 }; }
    if (c) return { foe: c, go: c, r: 1 }; const m = s.actors.filter(x => x.team === a.team && x.alive).sort((x, y) => dist(x, e) - dist(y, e))[0]; if (m === a && s.t >= e.at && !foes.some(x => dist(x, e) < 3)) return { foe: undefined, go: e, r: 0.8 }; return { foe: near && dist(near, e) < 16 ? near : undefined, go: e, r: m === a ? 0.8 : 3 }; }
  if (s.rule === 'cogs') { // 가까운 톱니를 줍고, 넉넉히 모이거나 기계가 가까우면 넣는다. 많이 든 상대를 노린다
    const C = g.cog, h = C.held[a.uid] ?? 0, soon = C.plan >= 0 && C.plan !== C.where && C.hopAt - s.t < dist(a, C) / 4 + h * COGS.feed ? g.bells[C.plan] : null, c = { ...C, x: soon?.x ?? C.x, z: soon?.z ?? C.z }, dm = dist(a, c), stay = !!soon || C.hopAt - s.t > dm / 4;
    if (h && stay && (h >= 8 || h >= 4 && dm < 20 || dm < 6 || g.score[a.team] + h >= COGS.win)) return { foe: foes.find(x => dist(x, c) < 5 && dist(x, a) < 10), go: c, r: 2.5 };
    const rich = foes.find(x => (c.held[x.uid] ?? 0) >= 3 && dist(x, a) < 14); if (rich && h < 6) return { foe: rich, go: rich, r: 1 };
    const mates = s.actors.filter(x => x !== a && x.alive && x.team === a.team), cog = h >= COGS.hold ? undefined : c.list.map(q => ({ q, v: dist(q, a) - q.v * 2 + mates.filter(m => dist(m, q) < dist(a, q)).length * 9 + dist(q, c) * 0.15 })).sort((x, y) => x.v - y.v)[0]?.q;
    return { foe: foes.find(x => dist(x, a) < (h >= 5 ? 5 : 8)), go: cog ?? c, r: cog ? 0.5 : 4 }; }
  if (s.rule === 'cart') { // 수레 곁을 지키며 가까운 적과 싸운다. 다치고 혼자면 동료를 기다린다
    const c = g.cart, k = a.team ? -1 : 1, near = foes.filter(x => dist(x, c) < 11 && dist(x, a) < 14), pals = s.actors.filter(x => x !== a && x.alive && x.team === a.team && dist(x, c) < 10).length, foe = near[0] ?? foes.find(x => dist(x, a) < 7);
    if (!pals && near.length > 1 && dist(a, c) > 9) { const q = cartAt(s, c.p - k * 0.2); return { foe: undefined, go: q, r: 2 }; }
    return { foe, go: c, r: 2.4 }; }
  if (s.rule === 'brawl') { const b = g.bells[g.wave], in2 = dist(a, b) < 9; return { foe: foes.find(x => dist(x, a) < (in2 ? 12 : 9)) , go: b, r: 4 }; }
  const mates = s.actors.filter(x => x !== a && x.team === a.team && x.alive), want = g.bells.map(b => ({ b, v: dist(b, a) * 0.6 + (b.team === a.team ? (b.prog > 0 ? 6 : 55) : 0) + mates.filter(m => dist(m, b) < 9).length * 16 - (g.gold >= 0 && g.bells[g.gold] === b ? (b.team === a.team ? 34 : 14) : 0) })).sort((x, y) => x.v - y.v)[0].b;
  const f = foes.find(x => dist(x, a) < 13 && (dist(x, want) < 16 || dist(x, a) < 8)); return { foe: f, go: want, r: 3.5 };
}
export const placeName = (p: Vec) => DISTRICTS[districtAt(p.x, p.z)].name;
