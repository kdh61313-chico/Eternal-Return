// 한 플레이어가 알아도 되는 정보만 담은 화면용 상태
import { FORK_LEVEL, masLevel, type Mas } from './data.ts';
import { beastName, xpNeed, type Actor, type Beast, type Cmd, type Ev, type Sim, type Unit } from './sim.ts';
import { dist, districtAt } from './world.ts';
const r1 = (v: number) => Math.round(v * 100) / 100;
export interface UView { u: number; k: 'a' | 'b'; x: number; z: number; d: number; hp: number; mx: number; sh: number; tm: number; ch: number; w: number; tier: number; n: string; lv: number; st: string; dash: number; big: number; br: number; own: number; c: number; dn: number }
function unitView(s: Sim, u: Unit, viewer: number): UView {
  const st: string[] = []; for (const [k, c] of [['stun', 'S'], ['root', 'R'], ['slow', 'L'], ['haste', 'H'], ['dr', 'D'], ['reveal', 'V'], ['smoke', 'K'], ['heal', 'E'], ['boon', 'B']] as const) if (s.has(u, k)) st.push(c);
  if ([...u.threads.values()].some(v => v > s.t)) st.push('T');
  let v: UView = { u: u.uid, k: 'b', x: r1(u.x), z: r1(u.z), d: r1(u.dir), hp: Math.ceil(u.hp), mx: u.maxHp, sh: u.shieldUntil > s.t ? Math.round(u.shield) : 0, tm: u.team, ch: 0, w: 0, tier: 0, n: '', lv: 0, st: st.join(''), dash: 0, big: 0, br: 0, own: 0, c: 0, dn: 0 };
  if (u.kind === 'actor') { const a = u as Actor; v = { ...v, k: 'a', ch: a.lo.char, w: a.lo.weapon, tier: a.equip[0] ? ITEMTIER(a.equip[0].id) : -1, n: a.name, lv: a.level, dash: a.dash ? 1 : 0, dn: a.down ? Math.ceil(a.down - s.t) : 0, c: a.channel ? r1(1 - (a.channel.end - s.t) / a.channel.total) : 0, br: a.equip[0] ? ITEMS[a.equip[0].id].br : 0 }; }
  else { const b = u as Beast; if (b.type === 5) { const o = s.actors.find(a => a.uid === b.owner)!; v = { ...v, k: 'a', ch: o.lo.char, w: o.lo.weapon, tier: 0, n: viewer === o.team ? `${o.name} (분신)` : o.name, lv: o.level }; } else { v.ch = b.type; v.n = beastName(b.type); v.big = b.type >= 3 ? 1 : 0; } }
  return v;
}
import { ITEMS } from './data.ts'; const ITEMTIER = (id: number) => ITEMS[id].tier;
export interface View { [k: string]: any; t: number; units: UView[]; me: any; ev: Ev[] }
export function makeView(s: Sim, a: Actor, evs: Ev[]): View {
  let eye = a, spec = 0; if (!a.alive) { const m = s.actors.find(x => x.team === a.team && x.alive); if (m) { eye = m; spec = m.uid; } else if (!a.reviveAt && !s.teams[a.team].alive) { const m2 = s.actors.find(x => x.uid === a.hurtBy && x.alive) ?? s.actors.find(x => x.alive); if (m2) { eye = m2; spec = m2.uid; } } }
  const vis = s.vis[eye.team], units: UView[] = []; for (const x of s.actors) if (x.alive && (x.team === eye.team || vis.has(x.uid))) units.push(unitView(s, x, eye.team)); for (const b of s.beasts) if (b.alive && (vis.has(b.uid) || (b.type === 5 && b.team === eye.team))) units.push(unitView(s, b, eye.team));
  const seeP = (p: { x: number; z: number }) => s.actors.some(m => m.alive && m.team === eye.team && dist(m, p) < 24) || (a.peek !== null && districtAt(p.x, p.z) === a.peek.d);
  const ev = evs.filter(e => { if (e.k === 'noise') return dist(e as any, eye) < e.r && e.team !== eye.team && !(dist(e as any, eye) < 14); if (e.k === 'feed' || e.k === 'ping' || e.k === 'scan') return e.all || e.team === a.team; if (e.all) return true; if (e.uid !== undefined && e.uid !== a.uid) { const u = s.unit(e.uid); if (u && u.alive && u.team !== eye.team && !vis.has(u.uid)) return false; } return seeP(e as any); });
  const ne = s.nearStation.bind(s), T = s.T.freeze[s.phase], near = (p: any) => dist(p, eye) < 45;
  const empties: number[] = []; s.boxes.forEach((b, i) => { if (!b.items.length && near(s.world.boxes[i])) empties.push(i); });
  const open = a.alive ? s.openBox(a) : null, st = (k: string) => a.alive && ne(a, k) >= 0;
  return { t: r1(s.t), over: s.over, winner: s.winner, eye: { x: r1(eye.x), z: r1(eye.z), u: eye.uid, spec, r: s.viewRange(eye) },
    world: { frozen: s.frozen, cands: s.cands, wind: s.cands.map(d => s.wind.get(d) ?? 0), next: T ?? 0, phase: s.phase, final: s.final, shrink: s.T.shrink, end: s.T.end, k: s.T.k, revive: s.T.revive, solo: s.T.solo, open: s.windOpen(), mine: s.windBy.get(`${s.phase}:${a.team}`) ?? 0 }, ring: s.ring ? { x: r1(s.ring.x), z: r1(s.ring.z), r: r1(s.ring.r) } : null,
    alive: [s.actors.filter(x => x.alive || x.reviveAt).length, s.teams.filter(x => x.alive).length, s.actors.length, s.teams.length], glass: [...s.world.glassGone], tram: { x: r1(s.trams.x), z: r1(s.trams.z) }, steam: s.steam() ? 1 : 0,
    units, projs: s.projs.filter(p => seeP(p)).map(p => ({ i: p.id, x: r1(p.x), z: r1(p.z), a: r1(Math.atan2(p.dx, p.dz)), l: p.look, m: p.team === eye.team ? 1 : 0 })),
    zones: s.zones.filter(z => near(z) && (z.team === eye.team || z.team < 0 || (z.look !== 'trap' && z.look !== 'ward' && seeP(z)))).map(z => ({ i: z.id, l: z.look, x: r1(z.x), z: r1(z.z), r: z.r, m: z.look === 'pad' ? (s.t >= z.ready! ? 1 : 0) : z.team === eye.team ? 1 : 0 })),
    prints: s.prints.filter(p => near(p) && seeP(p)).map(p => ({ x: r1(p.x), z: r1(p.z), l: Math.round(p.until - s.t) })), empties,
    objs: s.objs.filter(o => o.d >= 0 && o.state !== 'done').map(o => ({ k: o.kind, x: r1(o.x), z: r1(o.z), d: o.d, at: o.at, s: o.state, p: Math.round(o.prog / o.need * 100) / 100, m: o.team === eye.team ? 1 : 0, c: o.contested ? 1 : 0 })),
    me: { u: a.uid, tm: a.team, n: a.name, alive: a.alive, x: r1(a.x), z: r1(a.z), hp: Math.ceil(a.hp), mx: a.maxHp, sh: a.shieldUntil > s.t ? Math.round(a.shield) : 0, lv: a.level, xp: Math.round(a.xp / xpNeed(a.level) * 100) / 100, pts: a.pts, sk: a.sk, k: a.kills, as: a.assists, dmg: Math.round(a.dealt), gauge: Math.round(a.gauge), down: a.down ? Math.ceil(a.down - s.t) : 0, helped: a.helper ? 1 : 0, fork: a.fork, canFork: a.fork < 0 && a.level >= FORK_LEVEL ? 1 : 0, core: a.lo.core, rv: a.reviveAt ? Math.ceil(a.reviveAt - s.t) : 0, place: a.place, range: s.range(a) },
    cds: (['Q', 'W', 'E', 'R', 'D', 'F'] as const).map(k => a.cd[k] > s.t ? [r1(a.cd[k]), r1(s.cdOf(a, k))] : 0), ups: (['Q', 'W', 'E', 'R'] as const).map(k => a.pts > 0 && s.canUp(a, k) ? 1 : 0),
    mas: (['weapon', 'gather', 'craft', 'hunt', 'move'] as Mas[]).map(k => { const m = masLevel(k, a.mas[k]); return [m.l, Math.round(m.p * 20) / 20]; }),
    sec: Math.floor(a.sec), bag: [...a.bag], cons: a.cons, equip: a.equip, stats: Object.fromEntries(Object.entries(a.stats).map(([k, v]) => [k, r1(v as number)])), lines: a.lo.lines, tunes: a.lo.tunes, br: a.lo.br, need: [...s.need(a)], craft: s.nextCraft(a), comp: s.nextComp(a), chan: a.channel ? { w: a.channel.what, e: r1(a.channel.end), t: a.channel.total, id: a.channel.id } : null, combat: s.t - a.combatAt < 5 ? 1 : 0,
    open: open ? open.slice() : null, reward: a.reward ? { o: a.reward.opts, e: Math.ceil(a.reward.until - s.t) } : null,
    near: { tower: st('tower') ? s.world.stations[ne(a, 'tower')].d : -1, tram: st('tram') ? s.world.stations[ne(a, 'tram')].d : -1, scope: st('scope') && s.stationCd[ne(a, 'scope')] <= s.t ? 1 : 0 }, peek: a.peek ? a.peek.d : -1, stCd: s.stationCd.map(c => c > s.t ? Math.ceil(c - s.t) : 0),
    mates: s.actors.filter(x => x.team === a.team && x !== a).map(x => ({ u: x.uid, n: x.name, ch: x.lo.char, hp: Math.ceil(x.hp), mx: x.maxHp, lv: x.level, alive: x.alive, dn: x.down ? Math.ceil(x.down - s.t) : 0, x: r1(x.x), z: r1(x.z), bot: x.bot ? 1 : 0, eq: x.equip.map(e => e ? e.id : -1), r: x.cd.R <= s.t && x.sk.R > 0 ? 1 : 0, need: [...s.need(x).keys()] })), revCost: s.size > 1 && s.t < s.T.revive && s.teams[a.team].alive ? s.reviveCost(a.team) : 0,
    squads: s.teams.map(q => ({ id: q.id, on: q.alive ? s.actors.filter(x => x.team === q.id && (x.alive || x.reviveAt)).length : 0, p: q.place, k: s.actors.reduce((n, x) => n + (x.team === q.id ? x.kills : 0), 0), c: s.actors.filter(x => x.team === q.id).map(x => x.lo.char), l: s.actors.filter(x => x.team === q.id).map(x => x.alive || x.reviveAt ? 1 : 0) })),
    board: s.over || !s.teams[a.team].alive ? s.actors.map(x => ({ n: x.name, tm: x.team, ch: x.lo.char, k: x.kills, as: x.assists, d: Math.round(x.dealt), lv: x.level, eq: x.equip.map(e => e ? e.id : -1), p: x.place || 0, h: x.human ? 1 : 0 })) : 0, ev };
}
/** 바뀐 항목만 보낸다 */
export class Differ { last: Record<string, string> = {}; diff(v: View) { const o: Record<string, unknown> = {}; for (const k in v) { const j = JSON.stringify(v[k]); if (k === 'ev' ? v.ev.length : this.last[k] !== j) { o[k] = v[k]; this.last[k] = j; } } return o; } }
