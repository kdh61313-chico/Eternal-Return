// 판마다 달라지는 것들: 순간 카드, 하루 의뢰, 구역 사건
import * as D from './data.ts';
import { STAMP, HALLS, PERKS, PERK_CD, PERK_WAIT, CENTER, DISTRICTS, DT, type Stats } from './data.ts';
import type { Actor, Sim } from './sim.ts';
import { dist, districtAt, districtCenter , type Vec } from './world.ts';

/** 순간 카드. 정해진 때마다 세 장이 나오고 한 장을 고른다. s 는 바로 붙는 능력치 */
export interface Card { name: string; desc: string; kind: 0 | 1 | 2; s?: Partial<Stats> }
export const CARDS: Card[] = [
  { name: '첫 태엽', desc: '공격 속도 +12%', kind: 0, s: { as: 0.12 } }, { name: '벼린 날', desc: '공격력 +16', kind: 0, s: { atk: 16 } }, { name: '빠른 톱니', desc: '스킬 가속 +14', kind: 0, s: { haste: 14 } },
  { name: '뾰족한 끝', desc: '방어 관통 +12%', kind: 0, s: { pen: 0.12 } }, { name: '유리 심장', desc: '스킬 피해 +13%, 최대 체력 -90', kind: 0, s: { skill: 0.13, hp: -90 } }, { name: '세 번째 종', desc: '세 번째 기본 공격마다 추가 피해를 줍니다', kind: 0 },
  { name: '두꺼운 문', desc: '최대 체력 +210', kind: 1, s: { hp: 210 } }, { name: '녹슨 갑옷', desc: '방어력 +18', kind: 1, s: { def: 18 } }, { name: '스며드는 천', desc: '피해 흡혈 +8%', kind: 1, s: { ls: 0.08 } },
  { name: '남은 숨', desc: '체력이 30% 아래로 떨어지면 보호막을 얻습니다. 70초마다 한 번', kind: 1 }, { name: '묵직한 뿌리', desc: '기절 저항 +25%, 최대 체력 +80', kind: 1, s: { ten: 0.25, hp: 80 } }, { name: '느긋한 발', desc: '5초 동안 싸우지 않으면 체력이 꾸준히 찹니다', kind: 1 },
  { name: '빗물 장화', desc: '이동 속도 +0.3', kind: 2, s: { ms: 0.3 } }, { name: '다음 박자', desc: '적을 쓰러뜨리거나 도우면 체력 18%를 되찾고 스킬 대기시간이 2초 줄어듭니다', kind: 2 }, { name: '사냥꾼 등불', desc: '짐승에게 주는 피해 +25%, 공격력 +6', kind: 2, s: { atk: 6 } },
  { name: '두둑한 주머니', desc: '회복 음식 두 개를 받고, 모든 회복이 15% 늘어납니다', kind: 2 },
];
export const CARD_KIND = ['공격', '생존', '움직임'];
export const CARD_AT: Record<D.Rule, number[]> = { std: [300, 780, 1200], brawl: [6, 150, 330], ember: [5, 170], cart: [5, 150], cogs: [5, 150], bells: [], arena: [], night: [], lab: [] };
export const hasCard = (a: Actor, i: number) => !!a.cards?.includes(i);

/** 하루 의뢰. 팀이 함께 채우고, 끝내면 보상 하나를 고른다. n 은 한 사람 몫 */
export type TaskKind = 'box' | 'hunt' | 'comp' | 'visit' | 'herb' | 'lamp' | 'kill' | 'den';
export interface Task { k: TaskKind; n: number; v: number; ds?: number[]; done: boolean }
export const TASK: Record<TaskKind, { name: string; desc: (t: { n: number; ds?: number[] }) => string }> = {
  box: { name: '빈집 살피기', desc: t => `보관함 ${t.n}개 열기` }, hunt: { name: '거리 청소', desc: t => `짐승 ${t.n}마리 잡기` }, comp: { name: '밀린 주문', desc: t => `부품 ${t.n}개 만들기` },
  visit: { name: '순찰 구역', desc: t => `${t.ds!.map(d => DISTRICTS[d].name).join(', ')} 들르기` }, herb: { name: '화분 돌보기', desc: t => `화분이나 통발 ${t.n}번 거두기` }, lamp: { name: '불 켜는 일', desc: t => `파수등 ${t.n}개 켜기` },
  kill: { name: '이름 지우기', desc: t => `상대 ${t.n}번 쓰러뜨리기` }, den: { name: '어긋난 발자국', desc: () => '늑대 무리나 곰 한 곳 정리하기' },
};
export const TASK_OPTS = ['필요한 재료 3개', '팀 모두 40초', '팀 강화 75초'];
const newTask = (s: Sim, k: TaskKind): Task => { const z = s.size, n = { box: 10 + 5 * z, hunt: 4 + 2 * z, comp: 3 + 2 * z, visit: 3, herb: 2 + z, lamp: 2, kill: z > 1 ? 3 : 2, den: 1 }[k], t: Task = { k, n, v: 0, done: false }; if (k === 'visit') { t.ds = s.xr.shuffle([...Array(13).keys()].filter(d => !s.frozen[d] && !s.cands.includes(d))).slice(0, 3); t.n = t.ds.length; } return t; };
export function setupExtra(s: Sim) { if (s.rule !== 'std') return; const early: TaskKind[] = ['box', 'hunt', 'comp', 'visit', 'herb', 'lamp'], two = s.xr.shuffle(early).slice(0, 2); s.tasks = s.teams.map(() => two.map(k => newTask(s, k))); }
export function taskHit(s: Sim, a: Actor | null, k: TaskKind, d = -1) {
  if (!a || !s.tasks.length) return; for (const t of s.tasks[a.team]) { if (t.done || t.k !== k) continue; if (k === 'visit') { if (!t.ds!.includes(d)) continue; t.ds = t.ds!.filter(q => q !== d); }
    if (++t.v < t.n) { s.ev('task', a, { team: a.team, tk: k, v: t.v, n: t.n }); continue; }
    t.done = true; s.stat.tasks++; s.ev('taskdone', a, { team: a.team, tk: k }); const to = a.human ? a : s.actors.find(x => x.team === a.team && x.human && x.alive) ?? a; (to.wait ??= []).push('task'); }
}
/** 의뢰 보상은 앞의 보상 창이 닫힌 뒤에 나온다 */
function payTasks(s: Sim) { for (const a of s.actors) if (a.wait?.length && !a.reward && a.alive && !a.down) { a.wait.shift(); a.reward = { opts: TASK_OPTS, kind: 'task', until: s.t + 20 }; if (a.bot) s.later(0.6, () => s.pick(a, s.need(a).size > 2 ? 0 : s.t - a.combatAt < 8 ? 2 : 1)); } }

/** 구역 사건. 45초 전에 알리고 90초 동안 이어진다 */
export type EvKind = 'spill' | 'dark' | 'market' | 'parade' | 'spring' | 'auction';
export interface Happen { k: EvKind; d: number; at: number; end: number; on: boolean; ids: number[]; way?: Vec[]; drop?: number; /** 경매: 지금 앞선 팀과 채운 정도 */ who?: number; bid?: number }
export const HAPPEN: Record<EvKind, { name: string; desc: string }> = { spill: { name: '짐차 전복', desc: '부품이 든 짐 꾸러미가 길에 흩어집니다' }, dark: { name: '정전', desc: '그 구역에서는 시야가 크게 줄고, 보관함이 부품과 함께 다시 찹니다' }, market: { name: '덤 장날', desc: '그 구역의 가게가 40% 싸게 팝니다' }, parade: { name: '태엽 행렬', desc: '장난감 수레가 구역을 돌며 12초마다 짐 꾸러미를 떨어뜨립니다' }, spring: { name: '되감는 샘', desc: '샘 곁에서는 스킬 대기시간이 두 배로 빨리 줄고 체력이 조금씩 찹니다' }, auction: { name: '공개 경매', desc: '단상을 우리 팀만 15초 지키면 귀한 상자를 얻습니다. 상대가 들어오면 멈춥니다' } };
const KINDS: EvKind[] = ['spill', 'dark', 'market', 'parade', 'spring', 'auction', 'auction'], PARADE = 2.6;
const bag = (s: Sim, h: Happen, p: Vec, items: number[]) => { const id = s.uid++; h.ids.push(id); s.zones.push({ id, look: 'bag', x: p.x, z: p.z, r: 1, until: h.end, team: -1, src: 0, items }); };
/** 행렬은 길을 따라 구역을 돌고, 샘은 곁에 선 모두에게 똑같이 듣는다 */
function happenTick(s: Sim) {
  tagStep(s); traces(s); const h = s.happen; if (!h?.on) return; if (h.k === 'auction') bidTick(s, h);
  if (h.k === 'parade') { const z = s.zones.find(q => q.look === 'parade'); if (!z) return; if (!h.way?.length) { const c = d2(s, h.d), a = s.xr.range(0, 6.28), p = s.world.nearestOpen({ x: c.x + Math.sin(a) * 13, z: c.z + Math.cos(a) * 13 }); h.way = s.world.path(z, p, d => d !== h.d); if (!h.way.length) h.way = [c]; } const p = h.way[0], L = dist(p, z), v = PARADE / 20; if (L <= v) { z.x = p.x; z.z = p.z; h.way.shift(); } else { z.x += (p.x - z.x) / L * v; z.z += (p.z - z.z) / L * v; z.face = Math.atan2(p.x - z.x, p.z - z.z); } if (s.t >= h.drop!) { h.drop = s.t + 12; bag(s, h, { x: z.x, z: z.z }, [D.COMP + s.xr.int(D.COMPS.length), 12 + s.xr.int(8), 12 + s.xr.int(8)]); s.ev('drop', z, {}); } }
  if (h.k === 'spring' && s.tick % 10 === 0) { const z = s.zones.find(q => q.look === 'spring'); if (z) for (const a of s.actors) if (a.alive && !a.down && dist(a, z) < z.r) { for (const k in a.cd) if (a.cd[k as 'Q'] > s.t) a.cd[k as 'Q'] -= 0.5; if (s.t - a.hurtAt > 3) s.heal(a, a.maxHp * 0.01); } }
}
/** 경매: 한 팀만 서 있으면 차오르고, 다른 팀이 서면 먼저 남의 몫이 깎인다. 다 채우면 상자가 열린다 */
export const BID = 15;
function bidTick(s: Sim, h: Happen) {
  const z = s.zones.find(q => q.look === 'auction'); if (!z || (h.bid ?? 0) >= 1) return; const on = s.actors.filter(a => a.alive && !a.down && dist(a, z) < z.r), t = on[0]?.team;
  if (!on.length) { h.bid = Math.max(0, (h.bid ?? 0) - DT / 40); return; } for (const a of on) s.add(a, 'reveal', 1, 0.5); if (on.some(a => a.team !== t)) return;
  if (h.who !== t && (h.bid ?? 0) > 0) { h.bid = Math.max(0, h.bid! - DT / 5); return; } if (h.who !== t) { h.who = t; s.ev('bidup', z, { all: 1, team: t, d: h.d }); }
  h.bid = (h.bid ?? 0) + DT / BID; if (h.bid < 1) return; h.bid = 1; h.end = Math.min(h.end, s.t + 25); z.until = h.end; s.ev('bidwon', z, { all: 1, team: t, d: h.d, name: on[0].name }); for (const a of s.actors) if (a.alive && a.team === t) a.sec += 35;
  for (let i = 0; i < 1 + s.size; i++) { const g = i * 6.28 / (1 + s.size); bag(s, h, s.world.nearestOpen({ x: z.x + Math.sin(g) * 1.8, z: z.z + Math.cos(g) * 1.8 }), [D.COMP + s.xr.int(D.COMPS.length), D.COMP + s.xr.int(D.COMPS.length), 12 + s.xr.int(8), 12 + s.xr.int(8), 12 + s.xr.int(8), D.CONS_AT + s.xr.int(3)]); }
}
/** 겨루기: 25초 안에 한 적에게 그 적 체력의 40%만큼 피해를 주면, 쓰러뜨리지 못해도 보상을 얻는다. 같은 적에게는 60초에 한 번 */
export const BOUT = { need: 0.4, sec: 25, rest: 60 };
export function boutHit(s: Sim, by: Actor, a: Actor, v: number) { if (s.rule !== 'std' || by.team === a.team || a.down) return; const m = by.bouts ??= new Map(); let q = m.get(a.uid); if (!q) m.set(a.uid, q = { at: s.t, v: 0, free: 0 }); if (s.t < q.free) return; if (s.t - q.at > BOUT.sec) { q.at = s.t; q.v = 0; } q.v += v; if (q.v < a.maxHp * BOUT.need) return; q.v = 0; q.at = s.t; q.free = s.t + BOUT.rest; by.sec += 8; s.xp(by, 40 + a.level * 6); s.ev('bout', by, { uid: by.uid, to: by.team }); }
/** 빛모래 자국: 싸우다 체력이 40% 아래로 떨어진 사람은 움직인 자리에 7초 동안 자국을 남긴다 */
export function traces(s: Sim) { if (s.rule !== 'std' || s.tick % 10) return; for (const a of s.actors) if (a.alive && !a.down && a.hp < a.maxHp * 0.4 && s.t - a.hurtAt < 14 && a.path.length && !s.has(a, 'smoke')) s.zones.push({ id: s.uid++, look: 'sandtrail', x: a.x, z: a.z, r: 0.4, until: s.t + 7, team: -1, src: a.uid }); }
/** 붉은 이름표: 가장 앞선 사람이 2분 동안 10초마다 지도에 드러난다. 쓰러뜨린 팀이 보상을 얻고, 버티면 스스로 얻는다 */
export const TAG_AT = [420, 780, 1140, 1440], TAG_LEN = 120, TAG_EVERY = 10;
const standing = (a: Actor) => a.kills * 3 + a.assists + a.level * 0.5 + a.equip.reduce((n, e) => n + (e ? D.ITEMS[e.id].tier : 0), 0);
const tagPay = (s: Sim, team: number, v: number, comps: number, first?: Actor) => { const l = s.actors.filter(a => a.alive && a.team === team); for (const a of l) a.sec += v; const a = first?.alive ? first : l[0]; if (a) for (let i = 0; i < comps; i++) s.give(a, i ? D.COMP + s.xr.int(D.COMPS.length) : 12 + s.xr.int(8), true); };
function tagStep(s: Sim) {
  const g = s.tag; if (g) { const a = s.actors.find(q => q.uid === g.uid)!; if (!a.alive) { s.tag = null; return; } if (s.t >= g.end || s.final >= 0) { s.tag = null; tagPay(s, a.team, 40, 2, a); s.ev('tagkept', a, { all: 1, uid: a.uid, team: a.team, name: a.name }); return; } if (s.t >= g.at) { g.at = s.t + TAG_EVERY; g.x = a.x; g.z = a.z; s.ev('tagping', a, { all: 1, team: a.team }); } return; }
  if (s.final >= 0 || s.tagN >= TAG_AT.length || s.t < TAG_AT[s.tagN] * s.T.k) return; s.tagN++; const l = s.actors.filter(a => a.alive && !a.down && a.kills + a.assists > 0).sort((x, y) => standing(y) - standing(x) || x.uid - y.uid), a = l[0]; if (!a) return; s.tag = { uid: a.uid, end: s.t + TAG_LEN * s.T.k, x: a.x, z: a.z, at: s.t + TAG_EVERY }; s.ev('tagup', a, { all: 1, uid: a.uid, team: a.team, name: a.name, d: districtAt(a.x, a.z) });
}
export function tagKill(s: Sim, a: Actor, by: Actor) { if (s.tag?.uid !== a.uid) return; s.tag = null; tagPay(s, by.team, 60, 3, by); s.ev('tagdown', a, { all: 1, uid: by.uid, team: by.team, name: by.name, was: a.name }); }
export const HAPPEN_AT = [180, 450, 700, 960, 1200, 1430], HAPPEN_LEN = 90;
export const inHappen = (s: Sim, k: EvKind, d: number) => !!s.happen?.on && s.happen.k === k && s.happen.d === d;
function happenStep(s: Sim) {
  const k = s.T.k, h = s.happen; if (h && s.t >= h.end || h && s.frozen[h.d]) { s.zones = s.zones.filter(z => !h.ids.includes(z.id)); s.happen = null; return; }
  if (!h) { const at = HAPPEN_AT.findIndex((q, i) => i >= s.happenN && s.t >= q * k - 45); if (at < 0 || s.final >= 0) return; s.happenN = at + 1; const open = [...Array(13).keys()].filter(d => !s.frozen[d] && !s.cands.includes(d) && !s.objs.some(o => o.d === d && o.state !== 'done')); if (!open.length) return; let kind = s.xr.pick(KINDS); const shops = open.filter(d => s.world.stations.some(q => q.d === d && (q.kind === 'tower' || q.kind === 'stall'))); if (kind === 'market' && !shops.length) kind = 'spill'; const d = s.xr.pick(kind === 'market' ? shops : open); s.happen = { k: kind, d, at: s.t + 45, end: s.t + 45 + HAPPEN_LEN, on: false, ids: [] }; s.ev('happen', districtCenter(d), { all: 1, kind, d }); return; }
  if (h.on || s.t < h.at) return; h.on = true; const c = d2(s, h.d); s.ev('happenup', c, { all: 1, kind: h.k, d: h.d });
  if (h.k === 'spill') for (let i = 0; i < 4 + s.size; i++) { let p = c; for (let n = 0; n < 12; n++) { const an = s.xr.range(0, 6.28), r = s.xr.range(4, 15), q = s.world.nearestOpen({ x: c.x + Math.sin(an) * r, z: c.z + Math.cos(an) * r }); if (districtAt(q.x, q.z) === h.d && s.world.hallAt(q.x, q.z, 0.5) < 0) { p = q; break; } } const id = s.uid++; h.ids.push(id); s.zones.push({ id, look: 'bag', x: p.x, z: p.z, r: 1, until: h.end, team: -1, src: 0, items: [D.COMP + s.xr.int(D.COMPS.length), D.COMP + s.xr.int(D.COMPS.length), 12 + s.xr.int(8), 12 + s.xr.int(8), D.CONS_AT + s.xr.int(3)] }); }
  if (h.k === 'parade') { const id = s.uid++; h.ids.push(id); h.drop = s.t + 5; s.zones.push({ id, look: 'parade', x: c.x, z: c.z, r: 1.3, until: h.end, team: -1, src: 0, face: 0 }); }
  if (h.k === 'spring') { const id = s.uid++; h.ids.push(id); s.zones.push({ id, look: 'spring', x: c.x, z: c.z, r: 5.5, until: h.end, team: -1, src: 0 }); }
  if (h.k === 'auction') { const id = s.uid++; h.ids.push(id); h.who = -1; h.bid = 0; s.zones.push({ id, look: 'auction', x: c.x, z: c.z, r: 4.5, until: h.end, team: -1, src: 0 }); }
  if (h.k === 'dark') s.boxes.forEach((b, i) => { if (s.world.boxes[i].d === h.d) { b.items = s.fresh(i); if (b.items.length >= D.LOOT_MAX) b.items.pop(); b.items.push(D.COMP + s.xr.int(D.COMPS.length)); b.opened = false; b.at = 0; } });
}
const d2 = (s: Sim, d: number) => s.world.nearestOpen(d === CENTER ? { x: 0, z: 13 } : districtCenter(d));

function deal(s: Sim, a: Actor) { const have = a.cards ?? [], out = [0, 1, 2].map(k => s.xr.pick(CARDS.map((c, i) => ({ c, i })).filter(q => q.c.kind === k && !have.includes(q.i))).i); a.offer = s.xr.shuffle(out); a.offerAt = s.t + (s.rule === 'brawl' ? 30 : s.rule === 'night' ? 40 : 60); }
/** 모두에게 카드 세 장을 내민다 */
export function dealAll(s: Sim) { for (const a of s.actors) { if (a.offer) takeCard(s, a, 0); deal(s, a); } s.ev('cards', { x: 0, z: 0 }, { all: 1, n: 1 }); }
export function takeCard(s: Sim, a: Actor, i: number) { const id = a.offer?.[i]; if (id === undefined) return; a.offer = null; (a.cards ??= []).push(id); if (id === 15) a.cons[0] = Math.min(5, a.cons[0] + 2); s.recalc(a); s.ev('card', a, { uid: a.uid, id }); }
/** 봇은 역할에 맞는 카드를 더 자주 고른다 */
const taste = (s: Sim, a: Actor) => { const c = D.CHARS[a.lo.char], tank = c.hp > 900 || /탱|지원/.test(c.role); return a.offer!.map((id, i) => ({ i, v: s.xr.next() + (CARDS[id].kind === (tank ? 1 : 0) ? 0.6 : 0) - (id === 4 && tank ? 1 : 0) })).sort((x, y) => y.v - x.v)[0].i; };
/** 갈림길 장치: 지나가면 저절로 움직인다. 방울줄과 새 떼는 내 위치를 알리고, 바람구멍은 밀어 주고, 화로는 싸우지 않을 때 몸을 녹여 준다 */
export const QUIRK_NAME = ['방울줄', '새 떼', '바람구멍', '화로', '용수철 발판', '비춤 거울', '안개 향로', '태엽 저금통'], QUIRK_CD = [7, 24, 5, 0, 4, 20, 24, 75], COIN = 12;
/** 발판이 보내 줄 자리: 보는 쪽으로 7~9m 앞의 빈 땅 */
function landing(s: Sim, a: { x: number; z: number; dir: number }) { for (const l of [8, 8.6, 7.4, 9.2, 6.8, 6]) { const p = { x: a.x + Math.sin(a.dir) * l, z: a.z + Math.cos(a.dir) * l }; if (s.world.openAt(p.x, p.z) && dist(s.world.nearestOpen(p), p) < 0.1) return l; } return 0; }
/** 대표 건물에 처음 들르면 도장을 찍고, 여러 개를 모으면 덤을 받는다 */
function stampStep(s: Sim) { if (s.tick % 10 || s.rule !== 'std') return; for (const b of s.marks) for (const a of s.actors) { if (!a.alive || a.down || (a.stamps ?? 0) >> b.d & 1 || Math.abs(a.x - b.x) > 7 || Math.abs(a.z - b.z) > 7 || dist(a, b) > 7 || s.frozen[b.d]) continue; a.stamps = (a.stamps ?? 0) | 1 << b.d; let n = 0; for (let v = a.stamps; v; v &= v - 1) n++; const more = STAMP.at.includes(n) ? STAMP.bonus : 0; s.xp(a, STAMP.xp); a.sec += STAMP.sec + more; s.ev('stamp', a, { uid: a.uid, d: b.d, n, more }); } }
/** 가운데 가구 곁인지 */
export const atPerk = (s: Sim, a: { x: number; z: number }) => { const i = s.world.hallAt(a.x, a.z); return i >= 0 && s.world.halls[i].furn.some(f => ((a.x - f.x) / (f.w / 2 + 1.1)) ** 2 + ((a.z - f.z) / (f.h / 2 + 1.1)) ** 2 < 1.6) ? i : -1; };
/** 건물의 쓸모: 싸우지 않을 때 가운데 가구 곁에 머물면 얻는다 */
function perkStep(s: Sim) { if (s.tick % 10 || s.rule !== 'std') return; for (const a of s.actors) { if (!a.alive || a.down) { a.perk = 0; continue; } const i = atPerk(s, a); if (i < 0 || s.perkAt[i] > s.t || s.t - Math.max(a.combatAt, a.hurtAt) < 3) { a.perk = 0; continue; } const P = PERKS[s.world.halls[i].type]; if (P.k === 'heal' && a.hp > a.maxHp * 0.97) { a.perk = 0; continue; } a.perk = (a.perk ?? 0) + 0.5; if (a.perk < PERK_WAIT) continue; a.perk = 0; s.perkAt[i] = s.t + PERK_CD;
  if (P.k === 'sec') a.sec += P.v; else if (P.k === 'heal') s.heal(a, a.maxHp * P.v); else if (P.k === 'xp') s.xp(a, P.v); else if (P.k === 'haste') s.add(a, 'haste', P.v, 8); else if (P.k === 'shield') s.giveShield(a, a.maxHp * P.v, 12); else if (P.k === 'smoke') s.add(a, 'smoke', 1, P.v); else for (const u of s.actors) if (u.alive && u.team !== a.team && dist(u, a) < P.v) s.add(u, 'reveal', 1, 4);
  s.ev('perk', a, { uid: a.uid, p: s.world.halls[i].type }); } }
function quirkStep(s: Sim) {
  if (s.tick % 4) return; const Q = s.world.quirks; for (const a of s.actors) if (a.alive && !a.down && a.z < 176) for (let i = 0; i < Q.length; i++) { const q = Q[i], dx = a.x - q.x, dz = a.z - q.z; if (dx > 3 || dx < -3 || dz > 3 || dz < -3 || s.frozen[q.d]) continue; const l = dx * dx + dz * dz;
    if (q.k === 3) { if (l < 9 && s.tick % 20 === 0 && s.t - Math.max(a.combatAt, a.hurtAt) > 5 && a.hp < a.maxHp) s.heal(a, a.maxHp * 0.015); continue; }
    if (l > (q.k === 4 ? 1.7 : 4.4) || s.quirkAt[i] > s.t) continue; let far = 0; if (q.k === 4) { if (a.dash || !a.path.length || s.has(a, 'root') || s.has(a, 'stun') || !(far = landing(s, a))) continue; } s.quirkAt[i] = s.t + QUIRK_CD[q.k];
    if (q.k === 4) { a.dash = { dx: Math.sin(a.dir), dz: Math.cos(a.dir), left: far, sp: 17, hits: new Set(), ghost: true }; a.path = []; }
    else if (q.k === 5) { for (const u of s.actors) if (u.alive && u.team !== a.team && dist(u, q) < 15) s.add(u, 'reveal', 1, 2.5); }
    else if (q.k === 6) s.add(a, 'smoke', 1, 2.6); else if (q.k === 7) a.sec += COIN;
    else if (q.k === 2) s.add(a, 'haste', 0.28, 2.2); else s.noise(q, q.k ? '새 떼' : '방울 소리', a.team, q.k ? 40 : 30);
    s.ev('quirk', q, { i, q: q.k, by: a.uid }); } }
export function extraStep(s: Sim) {
  quirkStep(s); stampStep(s); perkStep(s);
  const at = CARD_AT[s.rule], k = s.rule === 'std' ? s.T.k : 1; if (at[s.cardN] !== undefined && s.t >= at[s.cardN] * k) { s.cardN++; for (const a of s.actors) if (a.alive || a.reviveAt || s.teams[a.team].alive) { if (a.offer) takeCard(s, a, 0); deal(s, a); } s.ev('cards', { x: 0, z: 0 }, { all: 1, n: s.cardN }); }
  if (s.rule === 'std') happenTick(s);
  if (s.tick % 10) return; for (const a of s.actors) if (a.offer && (s.t >= a.offerAt! || (a.bot && s.t > a.offerAt! - (s.rule === 'brawl' ? 28 : s.rule === 'night' ? 38 : 56)))) takeCard(s, a, a.bot ? taste(s, a) : 0);
  if (s.tick % 20) return; for (const a of s.actors) if (a.alive && !a.down && hasCard(a, 11) && s.t - Math.max(a.combatAt, a.hurtAt) > 5 && a.hp < a.maxHp) s.heal(a, a.maxHp * 0.014);
  if (s.rule !== 'std') return; happenStep(s); payTasks(s); for (const a of s.actors) if (a.alive && !a.down) { const d = districtAt(a.x, a.z), b = s.tasks[a.team]?.some(t => !t.done && t.k === 'visit' && t.ds!.includes(d)); if (b && dist(a, districtCenter(d)) < 22) taskHit(s, a, 'visit', d); }
  if (s.taskN === 0 && s.t >= 600 * k) { s.taskN = 1; const q = s.xr.pick(['kill', 'den'] as TaskKind[]); for (const l of s.tasks) l.push(newTask(s, q)); s.ev('tasknew', { x: 0, z: 0 }, { all: 1, tk: q }); }
}
void DT;
