import * as D from './data.ts';
import { CARDS, extraStep, hasCard, inHappen, setupExtra, takeCard, taskHit, type Happen, type Task, tagKill, boutHit } from './extra.ts';
import type { Key, Loadout, Mode, Stats } from './data.ts';
import { CENTER, CHARS, DISTRICTS, DT, ITEMS, LEG_GLASS, LEG_HEART, LINES, MAX_LEVEL } from './data.ts';
import { landAt, offRoad, ROAD_W, TRAM_LINE } from './layout.ts';
import { dist, districtAt, districtCenter, Rng, surfOf, World, type ChestSpot, type Vec } from './world.ts';
import { think, newBrain, type Brain } from './bot.ts';
import { basicTen, castTen, markTen, weaponTen, zoneTen } from './ten.ts'; import { basicFifty, burnFifty, castFifty, fieldLeech, marchFifty, markFifty, shadeFifty, weaponFifty, zoneFifty } from './fifty.ts'; import { basicTri, castTri, markTri, weaponTri, zoneTri } from './tri.ts';
import { basicEight, castEight, markEight, nearPiton, wallEight, weaponEight, zoneEight } from './eight.ts';
import { castSix, weaponSix, markSix, zoneSix, beat, beats } from './six.ts';
import { hand, labCmd, modeStep, nightBeast, onKill, setupMode, TONES } from './modes.ts';

export type StKind = 'slow' | 'stun' | 'root' | 'haste' | 'dr' | 'ah' | 'reveal' | 'smoke' | 'first' | 'heal' | 'boon' | 'spice' | 'sweet' | 'broth' | 'edge' | 'ash' | 'wet' | 'tick' | 'swift';
export interface Unit extends Vec { uid: number; kind: 'actor' | 'beast'; team: number; hp: number; maxHp: number; dir: number; alive: boolean; st: { k: StKind; v: number; until: number }[]; shield: number; shieldUntil: number; threads: Map<number, number>; ccAt: number; radius: number }
export type Order = { t: 'none' } | { t: 'move' | 'amove'; x: number; z: number } | { t: 'dir'; x: number; z: number } | { t: 'atk'; uid: number } | { t: 'use'; kind: UseKind; id: number };
export type UseKind = 'stair' | 'box' | 'station';
export interface Channel { what: 'rest' | 'loot' | 'gather' | 'fruit' | 'star' | 'box' | 'chest' | 'craft' | 'tram' | 'revive' | 'station' | 'rescue'; end: number; total: number; id: number; arg: number }
/** 일찍 누른 스킬을 기억하는 시간(초) */
const BUFFER = 0.4;
export interface Actor extends Unit { kind: 'actor'; /** 들른 대표 건물 */ stamps?: number; /** 건물 가구 곁에 머문 시간 */ perk?: number; name: string; lo: Loadout; bot: Brain | null; human: boolean; autoUp: boolean; autoLoot: boolean; stats: Stats; level: number; xp: number; pts: number; sk: Record<'Q' | 'W' | 'E' | 'R', number>; cd: Record<Key, number>; sec: number; bag: Map<number, number>; cons: number[]; equip: ({ id: number; tune: number } | null)[]; order: Order; path: Vec[]; pathAt: number; atkAt: number; atkTarget: number; combatAt: number; hurtAt: number; hurtBy: number; channel: Channel | null; gauge: number; kills: number; assists: number; dealt: number; streak: number; deadAt: number; reviveAt: number; revived: boolean; dash: Dash | null; vel: Vec; hist: Vec[]; echo: number; standAt: number; crafted: Set<number>; reward: { opts: string[]; kind: string; until: number } | null; lineBonus: number; trailAt: number; peek: { d: number; until: number } | null; threadHit: number; place: number; down: number; downs: number; downBy: number; helper: number; ccN: number; mas: Record<D.Mas, number>; fork: number; combo: { uid: number; n: number }; buf?: { k: Key; x: number; z: number; until: number } | null; resume?: Vec | null; spree?: number; spreeAt?: number; pace?: Vec ; /** 밀렌이 마지막 스킬을 쓸 때의 얼굴 */ mien?: number}
export interface Beast extends Unit { kind: 'beast'; type: number; home: Vec; camp: number; target: number; atkAt: number; reviveAt: number; atk: number; born: number; weak: number; weakAt: number; owner: number; endAt: number; xp: number; sec: number; hitBy: Map<number, number> }
interface Dash { dx: number; dz: number; left: number; sp: number; touch?: (u: Unit) => boolean; hits: Set<number>; ghost?: boolean }
export interface Proj extends Vec { born: number; id: number; dx: number; dz: number; sp: number; left: number; r: number; team: number; src: Actor; pierce: boolean; homing: number; look: string; hits: Set<number>; onHit: (u: Unit, p: Proj) => void; onPass?: (p: Proj) => void }
export interface Warn extends Vec { id: number; shape: 'line' | 'circle' | 'cone'; ang: number; len: number; w: number; born: number; hit: number; team: number }
export interface Zone extends Vec { id: number; look: 'mirror' | 'trap' | 'oil' | 'ward' | 'bag' | 'chest' | 'pad' | 'willow' | 'star' | 'ash' | 'rain' | 'storm' | 'post' | 'dome' | 'whirl' | 'frame' | 'shards' | 'slick' | 'stage' | 'honey' | 'hive' | 'door' | 'vault' | 'squib' | 'kite' | 'bread' | 'flour' | 'oven' | 'icewall' | 'doll' | 'troupe' | 'piton' | 'pillar' | 'drum' | 'saltbed' | 'point' | 'stream' | 'orbit' | 'coil' | 'floral' | 'woody' | 'cloud' | 'ink' | 'seed' | 'thorn' | 'beacon' | 'warp' | 'keg' | 'pole' | 'lure' | 'ember' | 'mist' | 'circling' | 'candle' | 'moonblade' | 'moonfield' | 'teatable' | 'warmth' | 'tree' | 'spice' | 'sirocco' | 'parasol' | 'timbering' | 'rubblebed' | 'looking' | 'serpent' | 'butterflies' | 'banner' | 'honorguard' | 'audience' | 'canopy' | 'papercoil' | 'cueball' | 'cushion' | 'soapball' | 'bigbubble' | 'shadelamp' | 'longshade' | 'shadestage' | 'auction' | 'rail' | 'toytrain' | 'spintop' | 'bigtop' | 'sandtrail' | 'turntable' | 'chandelier' | 'encore' | 'limelight' | 'parade' | 'spring'; pair?: number; held?: number[]; face?: number; dmg?: number; follow?: number; vx?: number; vz?: number; ready?: number; r: number; until: number; team: number; src: number; items?: number[]; used?: boolean; see?: number; st?: number }
export interface Obj extends Vec { id: number; kind: D.ObjKind; d: number; at: number; state: 'soon' | 'beast' | 'ring' | 'pick' | 'done'; need: number; prog: number; team: number; uid: number; contested: boolean }
export interface Ev { k: string; x: number; z: number; [k: string]: any }
export interface PlayerSetup { name: string; team: number; lo: Loadout; human: boolean; autoUp?: boolean; token?: string }
export interface Config { mode: Mode; seed: number; players: PlayerSetup[]; difficulty: number; fast?: boolean; rule?: D.Rule }
export type Cmd =
  | { c: 'move' | 'amove'; x: number; z: number } | { c: 'dir'; x: number; z: number } | { c: 'atk'; uid: number } | { c: 'stop' }
  | { c: 'cast'; k: Key; x: number; z: number } | { c: 'use'; kind: UseKind; id: number } | { c: 'take'; m: number }
  | { c: 'card'; i: number } | { c: 'craft'; id: number; tune: number } | { c: 'craftNext' } | { c: 'comp'; i: number } | { c: 'branch'; v: number } | { c: 'make'; i: number } | { c: 'eat'; i: number } | { c: 'break'; slot: number }
  | { c: 'line'; slot: number; line: number } | { c: 'tune'; slot: number; v: number } | { c: 'up'; k: 'Q' | 'W' | 'E' | 'R' } | { c: 'buy'; m: number } | { c: 'good'; i: number } | { c: 'takeAll' } | { c: 'autoLoot'; v: boolean } | { c: 'info' } | { c: 'wind'; d: number } | { c: 'tram'; d: number } | { c: 'scope'; d: number }
  | { c: 'revive'; uid: number } | { c: 'rescue'; uid: number } | { c: 'fork'; i: number } | { c: 'reward'; i: number } | { c: 'ping'; p: number; x: number; z: number } | { c: 'give'; m: number; uid: number } | { c: 'autoUp'; v: boolean } | { c: 'lab'; i: number } | { c: 'rest' } | { c: 'order'; m: number } | { c: 'emote'; i: number } | { c: 'spec'; d: number } | { c: 'hand' };

const BEAST = [ // 쥐, 사슴, 곰, 거수, 파수꾼, 분신
  { name: '태엽 쥐', hp: 260, atk: 20, ms: 5, range: 1.8, xp: 46, sec: 9, r: 0.6, back: 60 }, { name: '놋쇠 사슴', hp: 420, atk: 26, ms: 6, range: 2, xp: 66, sec: 13, r: 0.8, back: 70 },
  { name: '굴뚝 멧돼지', hp: 900, atk: 48, ms: 5, range: 2.4, xp: 140, sec: 24, r: 1.2, back: 100 }, { name: '태엽 거수', hp: 6200, atk: 120, ms: 4.2, range: 5, xp: 420, sec: 40, r: 2.4, back: 0 },
  { name: '정각의 파수꾼', hp: 10500, atk: 150, ms: 4.6, range: 5, xp: 600, sec: 50, r: 2.2, back: 0 }, { name: '분신', hp: 1, atk: 0, ms: 5, range: 0, xp: 0, sec: 0, r: 0.6, back: 0 },
  { name: '차고지기', hp: 9000, atk: 135, ms: 4.4, range: 9, xp: 560, sec: 50, r: 2.5, back: 0 }, { name: '물때', hp: 7800, atk: 125, ms: 3.8, range: 7.5, xp: 520, sec: 50, r: 2.4, back: 0 }, { name: '연습 인형', hp: 6000, atk: 0, ms: 0, range: 0, xp: 0, sec: 0, r: 0.8, back: 0 },
  // 2일째부터: 시간이 어긋난 짐승. 한 공격이 잠시 뒤 같은 자리에서 한 번 더 일어난다
  { name: '어긋난 늑대', hp: 1150, atk: 62, ms: 6.6, range: 5.5, xp: 150, sec: 18, r: 0.9, back: 0 }, { name: '어긋난 곰', hp: 4200, atk: 105, ms: 4.8, range: 3.6, xp: 420, sec: 45, r: 1.7, back: 0 },
  // 밤샘 경비에만 나온다. 잿나방은 벽을 넘어 등불로 날아들고, 풀무 두꺼비는 둘레의 짐승에게 바람을 불어 되살린다
  { name: '잿나방', hp: 190, atk: 17, ms: 4.6, range: 1.6, xp: 40, sec: 0, r: 0.6, back: 0 }, { name: '풀무 두꺼비', hp: 980, atk: 40, ms: 3.6, range: 2.4, xp: 160, sec: 0, r: 1.2, back: 0 },
  // 스스로 걸어 다니는 손풍금. 연주하는 동안 다른 짐승이 빨라지고, 약해지면 상자가 열린다
  { name: '풍각 수레', hp: 8200, atk: 118, ms: 3.9, range: 8, xp: 540, sec: 0, r: 2.3, back: 0 }];
export const WARP = 9, BEAR = 10;
/** 어긋난 짐승의 갈래. 낮에는 늑대 셋, 밤에는 곰 셋 */
export const KIN: Record<number, { name: string; hp: number; atk: number; ms: number; n: number; tip: string }[]> = {
  9: [{ name: '어긋난 늑대', hp: 1, atk: 1, ms: 1, n: 2, tip: '달려든 길을 메아리가 한 번 더 지나갑니다' }, { name: '서리갈기 늑대', hp: 0.7, atk: 0.75, ms: 1.12, n: 3, tip: '물리면 느려집니다. 셋이 함께 다닙니다' }, { name: '외눈 우두머리', hp: 2.5, atk: 1.25, ms: 1.05, n: 1, tip: '방향을 바꿔 두 번 연달아 달려듭니다' }],
  10: [{ name: '어긋난 곰', hp: 1, atk: 1, ms: 1, n: 1, tip: '약해지면 되감습니다. 기절시키면 막습니다' }, { name: '녹슨 곰', hp: 1.35, atk: 0.9, ms: 0.85, n: 1, tip: '철판이 앞쪽 피해를 막습니다. 뒤를 노리세요' }, { name: '등불 곰', hp: 0.85, atk: 1, ms: 1.05, n: 1, tip: '내리친 자리에 불이 번집니다' }] };
export interface Den extends Vec { id: number; d: number; kind: number; kin: number; uids: number[] }
const isBig = (t: number) => t === 3 || t === 4 || t === 6 || t === 7 || t === 13, isWarp = (t: number) => t === WARP || t === BEAR;
export const beastName = (t: number, k = 0) => KIN[t]?.[k].name ?? BEAST[t].name;
export const xpNeed = (l: number) => 140 + l * 50;
export const VISION = 17;

export class Sim {
  tasks: Task[][] = []; taskN = 0; happen: Happen | null = null; /** 붉은 이름표를 단 사람 */ tag: { uid: number; end: number; x: number; z: number; at: number } | null = null; tagN = 0; happenN = 0; cardN = 0; /** 카드, 의뢰, 사건에 쓰는 난수. 싸움의 난수와 섞이지 않게 따로 둔다 */ xr: Rng;
  world = new World(); rng: Rng; t = 0; tick = 0; actors: Actor[] = []; beasts: Beast[] = []; projs: Proj[] = []; /** 곧 떨어질 공격. 봇이 보고 피한다 */ warns: Warn[] = []; private warnId = 0; zones: Zone[] = []; events: Ev[] = [];
  boxes: { items: number[]; at: number; opened: boolean }[] = []; objs: Obj[] = []; frozen = new Array(13).fill(false) as boolean[];
  phase = 0; cands: number[] = []; wind = new Map<number, number>(); windBy = new Map<string, number>(); final = -1; ring: { x: number; z: number; r: number } | null = null; /** 온 도시가 멈춘 뒤 켜지는 등불. 그 불빛 안에서만 시간이 흐른다 */ lamps: { x: number; z: number; r: number; dim: boolean; /** 돌본 시간(초), 지금 돌보는 팀(-1 없음, -2 다툼) */ fed: number; by: number; run: number }[] = []; dark = false;
  vis: Set<number>[] = []; teams: { id: number; alive: boolean; place: number; deadAt: number; revives: number }[] = []; over = false; winner = -1; size: number;
  stationCd: number[] = []; trams: Vec & { a: number } = { x: 0, z: 0, a: 0 }; prints: { x: number; z: number; until: number }[] = []; mode: Mode; difficulty: number; stat = { crafts: 0, winds: 0, objs: 0, chests: 0, revives: 0, frozenDeaths: 0, downs: 0, rescues: 0, dens: 0, orders: 0, gathers: 0, hops: 0, tasks: 0 }; T: D.Clock; rule: D.Rule; gm = { cog: { x: 0, z: 0, where: 1, plan: -1, pass: {} as Record<number, number>, i: 0, hopAt: 0, next: 0, turn: 0, gold: 0, feed: -1, both: false, list: [] as { id: number; x: number; z: number; v: number }[], held: {} as Record<number, number>, run: {} as Record<number, number>, tick: {} as Record<number, number> }, cart: { way: [] as Vec[], cum: [] as number[], len: 0, mid: 0, p: 0, spring: 0, side: -1, both: false, x: 0, z: 0, ang: 0, mark: [false, false], on: false }, ember: { x: 0, z: 0, by: -1, heat: 0, at: 0, lost: -1, hold: 0, side: -1 }, stage: -1, stages: [] as number[], cue: 0, hold: 0, twist: -1, gold: -1, goldAt: 0, goldN: 0, goldOn: false, choir: 0, tone: -1, tones: [] as number[], score: [0, 0], round: 1, wins: [0, 0], until: 0, bells: [] as { x: number; z: number; d: number; team: number; prog: number; by: number }[], gates: [] as number[], flare: false, wave: 0, core: 0, coreMax: 0, tier: 1, spot: { x: 0, z: 13 } as Vec }; private ck: { a: Actor; k: Key } | null = null;
  uid = 1; private jobs: { at: number; fn: () => void }[] = [];
  constructor(public cfg: Config) {
    this.rng = new Rng(cfg.seed); this.xr = new Rng(cfg.seed ^ 0x2c1f); this.mode = cfg.mode; this.difficulty = cfg.difficulty; this.size = D.TEAM_SIZE[cfg.mode]; this.T = D.clock(cfg.fast); this.rule = cfg.rule ?? 'std';
    const n = Math.max(...cfg.players.map(p => p.team)) + 1;
    for (let i = 0; i < n; i++) { this.teams.push({ id: i, alive: true, place: 0, deadAt: 0, revives: 0 }); this.vis.push(new Set()); }
    this.stationCd = this.world.stations.map(() => 0);
    for (const b of this.world.boxes) this.boxes.push({ items: this.roll(b), at: 0, opened: false });
    if (this.rule === 'std') this.world.camps.forEach((c, i) => this.spawnBeast(c.kind, c, i));
    for (const p of cfg.players) this.addActor(p); setupExtra(this);
    if (this.rule !== 'std') { setupMode(this); return; }
    for (const [kind, at] of this.T.objs) this.objs.push({ id: this.objs.length, kind, at, x: 0, z: 0, d: -1, state: 'soon', need: kind === 'rift' ? 20 : kind === 'supply' ? 8 : 5, prog: 0, team: -1, uid: 0, contested: false });
  }
  fresh(i: number) { return this.roll(this.world.boxes[i]); }
  pick(a: Actor, i: number) { this.claim(a, i); }
  /** 보관함 채우기: 구역 재료 한둘은 꼭 들어 있고, 나머지 칸은 보관함 종류에 어울리는 물건. 많아야 열 칸 */
  private roll(b: ChestSpot) { const c = D.CHESTS[b.k], pool = DISTRICTS[b.d].mats, out: number[] = [], n = Math.min(D.LOOT_MAX, c.n[0] + this.rng.int(c.n[1] - c.n[0] + 1)), base = Math.min(this.rng.next() < 0.5 ? 1 : 2, n);
    while (out.length < base) { const m = this.rng.pick(pool); if (out.includes(m) || (D.isRareMat(m) && this.rng.next() < 0.45)) continue; out.push(m); }
    while (out.length < n) { const q = this.rng.next(); out.push(q < c.rare * 0.3 ? D.COMP + this.rng.int(D.COMPS.length) : q < 0.42 && c.cons.length ? D.CONS_AT + this.rng.pick(c.cons) : this.rng.next() < 0.5 ? this.rng.pick(c.fav) : this.rng.int(12)); } return out; }
  spawnBeast(type: number, p: Vec, camp = -1): Beast {
    const b = BEAST[type], grow = 1 + this.t / this.T.k / 640, big = isBig(type), hp = Math.round(b.hp * (big ? 0.6 + 0.2 * this.size : type === 5 ? 1 : isWarp(type) ? (0.7 + this.t / this.T.k / 3000) * (0.75 + 0.25 * this.size) : grow));
    const u: Beast = { uid: this.uid++, kind: 'beast', type, team: -1, x: p.x, z: p.z, hp, maxHp: hp, dir: 0, alive: true, st: [], shield: 0, shieldUntil: 0, threads: new Map(), ccAt: -9, radius: b.r, home: { x: p.x, z: p.z }, camp, target: 0, atkAt: 0, reviveAt: 0, atk: b.atk * (big ? 1 : isWarp(type) ? 0.8 + this.t / this.T.k / 3000 : grow), born: this.t, weak: 0, weakAt: 0, owner: 0, endAt: 0, xp: b.xp, sec: b.sec, hitBy: new Map() };
    this.beasts.push(u); return u;
  }
  private addActor(p: PlayerSetup) {
    const c = CHARS[p.lo.char], sp = this.world.boxes.filter(b => b.d === p.lo.start && b.fl < 0), base = sp.length ? this.rng.pick(sp) : districtCenter(p.lo.start), pos = this.world.nearestOpen({ x: base.x + this.rng.range(-3, 3), z: base.z + this.rng.range(-3, 3) });
    const mates = this.actors.filter(a => a.team === p.team); if (mates.length) { const m = mates[0]; if (m.lo.start === p.lo.start) Object.assign(pos, this.world.nearestOpen({ x: m.x + this.rng.range(-3, 3), z: m.z + this.rng.range(-3, 3) })); }
    const a: Actor = { uid: this.uid++, kind: 'actor', team: p.team, name: p.name, lo: { ...p.lo, lines: p.lo.lines.slice(), tunes: p.lo.tunes.slice() }, bot: p.human ? null : newBrain(this.rng, this.difficulty), human: p.human, autoLoot: true, autoUp: p.autoUp ?? true, x: pos.x, z: pos.z, dir: 0, hp: c.hp, maxHp: c.hp, alive: true, st: [], shield: 0, shieldUntil: 0, threads: new Map(), ccAt: -9, radius: 0.6, stats: D.zeroStats(), level: 1, xp: 0, pts: 1, sk: { Q: 0, W: 0, E: 0, R: 0 }, cd: { Q: 0, W: 0, E: 0, R: 0, D: 0, F: 0 }, sec: 0, bag: new Map(), cons: D.CONSUMABLES.map((_, i) => i === 0 ? 1 : 0), equip: Array.from({ length: D.SLOTS }, () => null), order: { t: 'none' }, path: [], pathAt: 0, atkAt: 0, atkTarget: 0, combatAt: -99, hurtAt: -99, hurtBy: 0, channel: null, gauge: 0, kills: 0, assists: 0, dealt: 0, streak: 0, deadAt: 0, reviveAt: 0, revived: false, dash: null, vel: { x: 0, z: 0 }, hist: [], echo: 0, standAt: -99, crafted: new Set(), reward: null, lineBonus: 0, trailAt: 0, peek: null, threadHit: 0, place: 0, down: 0, downs: 0, downBy: 0, helper: 0, ccN: 0, mas: { weapon: 0, gather: 0, craft: 0, hunt: 0, move: 0 }, fork: -1, combo: { uid: 0, n: 0 } };
    this.actors.push(a); this.recalc(a, true);
  }
  // ───────── 능력치
  recalc(a: Actor, full = false) {
    const c = CHARS[a.lo.char], s = D.zeroStats(), L = a.level - 1; s.atk = c.atk + c.atkL * L; s.hp = c.hp + c.hpL * L; s.def = c.def + c.defL * L; s.as = 0; s.ms = c.ms;
    const add = (o: Partial<Stats>) => { for (const k in o) s[k as keyof Stats] += o[k as keyof Stats]!; };
    for (const e of a.equip) if (e) { const it = ITEMS[e.id]; add(it.stats); if (it.tier >= 2) add(D.TUNES[it.slot][e.tune].stats); }
    for (const i of a.cards ?? []) if (CARDS[i].s) add(CARDS[i].s!); if (this.gm.tone >= 0) add(TONES[this.gm.tone].s);
    if (a.lo.core === 7) s.ls += 0.06; if (a.lo.core === 11 && a.level >= 12) { s.atk *= 1.08; s.hp *= 1.08; } s.hp += a.lineBonus; if (this.has(a, 'spice')) s.atk *= 1.08; if (this.has(a, 'sweet')) s.haste += 14; if (this.has(a, 'tick')) s.as += 0.12; if (this.has(a, 'edge')) { s.haste += 12; s.ms += 0.25; } if (this.has(a, 'broth')) s.def += 14; s.pen = Math.min(0.45, s.pen); s.ten = Math.min(0.5, s.ten);
    const before = a.maxHp; a.stats = s; a.maxHp = Math.round(s.hp); a.hp = full ? a.maxHp : Math.min(a.maxHp, a.hp + Math.max(0, a.maxHp - before));
  }
  has(u: Unit, k: StKind) { return u.st.some(s => s.k === k && s.until > this.t); }
  val(u: Unit, k: StKind) { let v = 0; for (const s of u.st) if (s.k === k && s.until > this.t) v = Math.max(v, s.v); return v; }
  speed(a: Actor) { let v = a.stats.ms * (1 - this.val(a, 'slow')) * this.windOn(a) * (1 + this.val(a, 'haste') + beats(this, a) * 0.035); if (a.down) return 1.7; if (this.t - a.combatAt > 6) v *= 1.12 + this.ml(a, 'move') * 0.006 + (a.lo.core === 10 ? 0.08 : 0) + (a.z < 176 && offRoad(a.x, a.z) < ROAD_W ? 0.05 : 0); return v; }
  /** 잿바람이 부는 방향. 날씨가 바뀔 때마다 다르다 */
  get gust() { return (this.cfg.seed % 8 + Math.floor(this.t / 60)) * 0.785; }
  private windOn(a: Actor) { return this.wx === 4 && (a.path.length || a.order.t === 'dir') && this.world.hallAt(a.x, a.z) < 0 && this.world.floorAt(a.x, a.z) < 0 ? 1 + 0.09 * Math.cos(a.dir - this.gust) : 1; }
  ml(a: Actor, k: D.Mas) { return D.masLevel(k, a.mas[k]).l - 1; }
  train(a: Actor, k: D.Mas, v: number) { const b = this.ml(a, k); a.mas[k] += v / this.T.k; const n = this.ml(a, k); if (n > b) { this.xp(a, 26 * (n - b)); this.ev('mastery', a, { uid: a.uid, m: k, l: n + 1 }); } }
  range(a: Actor) { return CHARS[a.lo.char].range + (a.lo.weapon === 2 ? 0.9 : a.lo.weapon === 3 ? 0.5 : 0) + (this.perk(a) === 'reach' ? 0.8 : 0); }
  perk(a: Actor) { const e = a.equip[0]; return e ? ITEMS[e.id].perk : undefined; }
  add(u: Unit, k: StKind, v: number, dur: number) {
    if (k === 'stun' || k === 'root') { if (u.kind === 'actor') dur *= 1 - (u as Actor).stats.ten; if (u.kind === 'beast' && (u as Beast).type >= 3) dur *= (u as Beast).type === WARP ? 0.8 : (u as Beast).type === BEAR ? 0.5 : 0.25; if (u.kind === 'actor' && (u as Actor).lo.core === 6) dur *= 0.75; if (k === 'stun') { if (u.kind === 'actor') { const a = u as Actor; a.ccN = this.t - u.ccAt < 4 ? a.ccN + 1 : 1; if (a.ccN >= 3) return; dur = Math.min(1.25, dur) * (a.ccN === 2 ? 0.5 : 1); } u.ccAt = this.t; } if (u.kind === 'actor' && k === 'stun') (u as Actor).channel = null; }
    u.st.push({ k, v, until: this.t + dur });
  }
  giveShield(u: Unit, v: number, dur: number) { u.shield = Math.max(u.shieldUntil > this.t ? u.shield : 0, v); u.shieldUntil = this.t + dur; this.ev('shield', u, { uid: u.uid }); }
  /** 솔로 생존: 팀을 돕는 스킬이 모두 자기에게 돌아오므로 따로 맞춘다 */
  get alone() { return this.size === 1 && this.rule === 'std'; }
  /** 듀오 생존: 솔로보다 조금만 줄인다 */
  get pair() { return this.size === 2 && this.rule === 'std'; }
  heal(a: Actor, v: number) { v *= (1 - this.val(a, 'ah')) * (this.wx === 5 ? 1.2 : 1) * (hasCard(a, 15) ? 1.15 : 1); a.hp = Math.min(a.maxHp, a.hp + v); }
  ev(k: string, p: Vec, o: object = {}) { this.events.push({ x: +p.x.toFixed(1), z: +p.z.toFixed(1), ...o, /* 알림 이름은 덧붙인 값이 덮어쓰지 못한다 */ k }); }
  /** 갈림길 장치가 다시 움직일 수 있는 때 */
  quirkAt: number[] = this.world.quirks.map(() => 0); marks = this.world.blocks.filter(b => b.kind === 'mark'); /** 건물의 쓸모가 다시 생기는 때 */ perkAt: number[] = this.world.halls.map(() => 0);
  noise(p: Vec, what: string, team: number, r = 45) { if (this.wx === 1) r *= 0.5; this.ev('noise', p, { what, team, r }); }
  /** 나중에 일어나는 일도 어느 스킬에서 나왔는지 기억한다 */
  private keep<A extends unknown[], R>(fn: (...a: A) => R) { const c = this.ck; return (...a: A): R => { const o = this.ck; this.ck = c; try { return fn(...a); } finally { this.ck = o; } }; }
  later(dt: number, fn: () => void) { this.jobs.push({ at: this.t + dt, fn: this.keep(fn) }); }
  unit(uid: number): Unit | undefined { return this.actors.find(a => a.uid === uid) || this.beasts.find(b => b.uid === uid); }
  *foes(team: number): Generator<Unit> { for (const a of this.actors) if (a.alive && a.team !== team) yield a; for (const b of this.beasts) if (b.alive && !(b.type === 5 && b.team === team)) yield b; }
  xp(a: Actor, v: number) { if (!a.alive) return; a.xp += v; while (a.level < MAX_LEVEL && a.xp >= xpNeed(a.level)) { a.xp -= xpNeed(a.level); a.level++; a.pts++; this.recalc(a); this.ev('level', a, { uid: a.uid }); } }
  // ───────── 피해
  hit(src: Actor | null, u: Unit, raw: number, skill: boolean, look = 'hit') {
    if (!u.alive || this.over) return 0; let v = raw; const fk = src && skill && this.ck?.a === src ? this.forkOf(src, this.ck.k) : null; if (fk?.dmg) v *= fk.dmg;
    if (src) {
      if (u.kind === 'actor' && this.t - src.combatAt > 6 && this.t - src.hurtAt > 6 && src.lo.core === 0) this.add(src, 'first', 1, 4);
      if (this.has(src, 'first') && src.lo.core === 0) v *= 1.08; if (skill) v *= 1 + src.stats.skill + ((src.candy ?? 0) > this.t ? 0.06 : 0); if (this.has(src, 'boon')) v *= 1.12;
      if (!skill && look === 'hit' && hasCard(src, 5) && (src.beatN = ((src.beatN ?? 0) + 1) % 3) === 0) { v += 34 + src.stats.atk * 0.22; this.ev('chime', u, {}); }
      if (skill && this.ck?.a === src && this.ck.k === 'D' && this.ml(src, 'weapon') >= 9) v *= 1.3;
      if (u.kind === 'beast') { { const q = u as Beast; if (q.type === BEAR && q.kin === 1 && this.t > q.weak && !this.has(q, 'stun') && Math.cos(Math.atan2(src.x - q.x, src.z - q.z) - q.dir) > 0.25) { v *= 0.45; this.ev('clang', q, { uid: q.uid }); } } if (src.lo.core === 4) v *= 1.15; if (hasCard(src, 14)) v *= 1.25; v *= 1 + this.ml(src, 'hunt') * 0.03; } else { v *= D.PVP * (1 + this.ml(src, 'weapon') * 0.01); { const q = this.size === 4 ? D.QUAD : this.size === 3 ? this.rule === 'bells' ? D.BELL : this.rule === 'ember' ? D.EMBER : this.rule === 'cart' ? D.CART : this.rule === 'cogs' ? D.COGS : D.TRIO : this.size === 1 ? this.rule === 'arena' ? D.ONE : D.SOLO : D.DUO; v *= q[src.lo.char][0] * q[(u as Actor).lo.char][1]; if (nearPiton(this, u as Actor)) v *= 0.88; if (this.rule === 'arena' && this.size === 1) v *= 1 + D.PAIR[src.lo.char][(u as Actor).lo.char]; } }
    }
    if (u.kind === 'beast') { const b = u as Beast; if (b.type === 5) { b.alive = false; this.ev('poof', b); return 0; }
      if (src) { b.target = src.uid; b.hitBy.set(src.team, this.t); if (b.type === 8) b.weakAt = this.t; if (b.type === 3 && this.t > b.weakAt) { const a = Math.atan2(src.x - b.x, src.z - b.z), df = Math.abs(Math.atan2(Math.sin(a - b.dir), Math.cos(a - b.dir))); if (df > 2.1 && ++b.weak >= 5) { b.weak = 0; b.weakAt = this.t + 10; b.ccAt = -9; this.add(b, 'stun', 1, 8); this.ev('say', b, { s: '태엽이 멈췄다!' }); } } } }
    else { const a = u as Actor; const def = a.stats.def * (1 - (src?.stats.pen ?? 0)); v *= 100 / (100 + def); v *= 1 - this.val(a, 'dr'); if (this.has(a, 'boon')) v *= 0.9;
      a.hurtAt = this.t; if (src) { a.combatAt = this.t; a.hurtBy = src.uid; src.combatAt = this.t; if (src.stats.ah) this.add(a, 'ah', src.stats.ah, 3); if (src.team >= 0) a.assist ??= new Map(), a.assist.set(src.uid, this.t); }
      if (a.channel && a.channel.what !== 'craft' && a.channel.what !== 'box') { a.channel = null; this.ev('cancel', a, { uid: a.uid }); } }
    let eff = v; if (u.shieldUntil > this.t && u.shield > 0) { const s = Math.min(u.shield, eff); u.shield -= s; eff -= s; }
    u.hp -= eff;
    if (src) { if (u.kind === 'actor') { src.dealt += v; boutHit(this, src, u as Actor, Math.min(eff, u.maxHp)); this.train(src, 'weapon', v); } else this.train(src, 'weapon', v * 0.12); if (fk && u.hp > 0) this.forkHit(src, u, raw, fk); { const ls = src.stats.ls + fieldLeech(this, src); if (ls) this.heal(src, eff * ls * (u.kind === 'actor' ? 1 : 0.6)); } }
    if (u.kind === 'actor') { const a = u as Actor, eff0 = Math.min(eff, a.maxHp), n = src?.name ?? (look === 'cut' ? '어긋난 늑대' : '짐승, 번개'), g = (a.log ??= []), q = g.find(x => x.n === n); if (q && this.t - q.t < 12) { q.v += eff0; q.t = this.t; } else { if (q) g.splice(g.indexOf(q), 1); g.push({ n, v: eff0, t: this.t }); } }
    if (src?.lo.char === 11) { for (const g of src.debts ?? []) if (g.uid === u.uid) g.sum += raw; if (skill && look !== 'late') { const c = this.ck; this.ck = null; this.later(1, () => { if (u.alive) this.hit(src, u, raw * 0.22, true, 'late'); }); this.ck = c; } }
    if (src && u.kind === 'actor' && (u as Actor).lo.char === 6 && u.hp > 0 && this.t >= ((u as Actor).breathAt ?? 0)) { const a = u as Actor; a.breathAt = this.t + (this.alone ? 17 : 12); this.giveShield(a, 45 + a.maxHp * 0.07, 3); }
    this.ev('dmg', u, { uid: u.uid, v: Math.round(v), src: src?.uid ?? 0, look, sk: skill ? 1 : 0, ko: u.hp <= 0 ? 1 : 0, ab: v > 0 && eff <= 0 ? 1 : 0 });
    if (u.kind === 'actor') { const a = u as Actor; if (a.lo.core === 1 && a.hp < a.maxHp * 0.35 && a.hp > 0 && this.t > a.standAt + 60) { a.standAt = this.t; this.giveShield(a, 60 + a.maxHp * 0.14, 4); } }
    if (u.kind === 'actor' && u.hp > 0 && u.hp < u.maxHp * 0.3) { const a = u as Actor; if (hasCard(a, 9) && this.t > (a.lastBreath ?? -99) + 70) { a.lastBreath = this.t; this.giveShield(a, 50 + a.maxHp * 0.16, 4); } }
    if (u.hp <= 0) { if (u.kind === 'actor' && this.goDown(u as Actor, src)) return v; this.kill(u, src); } return v;
  }
  forkOf(a: Actor, k: Key): D.Fork | null { const f = a.fork >= 0 ? D.FORKS[a.lo.char][a.fork] : null; return f && f.k === k ? f : null; }
  private forkHit(a: Actor, u: Unit, raw: number, f: D.Fork) {
    if (f.slow) this.add(u, 'slow', f.slow, 2.5); if (f.heal) this.heal(a, a.maxHp * f.heal); if (f.refund && a.cd[f.k] > this.t) a.cd[f.k] -= (a.cd[f.k] - this.t) * f.refund;
    if (f.echo) { const c = this.ck; this.ck = null; this.later(0.6, () => { if (u.alive) this.hit(a, u, raw * f.echo!, true, 'light'); }); this.ck = c; }
  }
  /** 팀전에서 서 있는 팀원이 있으면 바로 탈락하지 않고 쓰러진다 */
  private goDown(a: Actor, src: Actor | null) {
    if (this.rule !== 'std' || this.size < 2 || a.down || a.gauge >= 100 || !this.actors.some(m => m !== a && m.team === a.team && m.alive && !m.down)) return false;
    const by = src ?? this.actors.find(x => x.uid === a.hurtBy) ?? null; a.down = this.t + Math.max(5, D.DOWN_TIME - a.downs * 5); a.downs++; a.downBy = by?.uid ?? 0; a.hp = a.maxHp * 0.4; a.shield = 0; a.st = []; a.threads.clear(); a.channel = null; a.dash = null; a.order = { t: 'none' }; a.path = []; a.reward = null; this.stat.downs++;
    this.ev('down', a, { uid: a.uid, name: a.name, by: by?.uid ?? 0, byName: by?.name ?? '짐승', all: 1, bt: by?.team ?? -1, vt: a.team }); return true;
  }
  /** 다음 박자 카드 */
  private cheer(a: Actor) { if (!hasCard(a, 13)) return; this.heal(a, a.maxHp * 0.18); for (const k in a.cd) if (a.cd[k as Key] > this.t) a.cd[k as Key] -= 2; }
  private kill(u: Unit, src: Actor | null) {
    u.hp = 0; u.alive = false; u.st = []; u.threads.clear();
    if (u.kind === 'beast') { const b = u as Beast; if (src) { const mates = this.actors.filter(a => a.team === src.team && a.alive && dist(a, b) < 25); for (const m of mates) { this.xp(m, b.xp * (mates.length > 1 ? 0.75 : 1)); m.sec += Math.round(b.sec * (mates.length > 1 ? 0.7 : 1) * ((this.rule === 'std' && this.day.night ? 1.5 : 1) * (this.wx === 5 ? 1.3 : 1))); this.train(m, 'hunt', b.type >= 3 ? 5 : 1); } }
      this.ev('beastdie', b, { type: b.type }); taskHit(this, src, 'hunt'); if (isWarp(b.type)) this.denKill(b, src); if (b.camp >= 0) b.reviveAt = this.t + BEAST[b.type].back; else for (const o of this.objs) if (o.uid === b.uid && o.uid) { o.state = 'ring'; o.x = b.x; o.z = b.z; o.prog = 0; o.team = -1; } return; }
    const a = u as Actor, wasDown = a.down > 0; a.down = 0; a.deadAt = this.t; a.recap = (a.log ?? []).filter(q => this.t - q.t < 15).sort((x, y) => y.v - x.v).slice(0, 4).map(q => ({ n: q.n, v: Math.round(q.v) })); if (a.gauge >= 100) a.recap.unshift({ n: '멈춘 구역', v: 0 }); a.log = []; a.channel = null; a.dash = null; a.order = { t: 'none' }; a.reward = null;
    const drop: number[] = []; if (this.rule === 'std') for (const [m, n] of a.bag) { const k = m >= 20 ? n : Math.ceil(n / 2); for (let i = 0; i < k; i++) drop.push(m); } a.bag.clear();
    if (drop.length) this.zones.push({ id: this.uid++, look: 'bag', x: a.x, z: a.z, r: 1, until: this.t + 90, team: -1, src: a.uid, items: drop.slice(0, 12) });
    const by = (wasDown ? this.actors.find(x => x.uid === a.downBy) : null) ?? src ?? (a.hurtBy && this.t - a.hurtAt < 12 ? this.actors.find(x => x.uid === a.hurtBy) ?? null : null);
    if (by && by.team !== a.team) { taskHit(this, by, 'kill'); tagKill(this, a, by); this.cheer(by); by.kills++; by.streak++; by.spree = this.t - (by.spreeAt ?? -99) < 12 ? (by.spree ?? 1) + 1 : 1; by.spreeAt = this.t; const bounty = a.streak >= 3 ? 40 : 0; by.sec += 30 + bounty; this.xp(by, 130 + a.level * 14); if (by.lo.core === 2) { this.heal(by, by.maxHp * 0.18); this.add(by, 'haste', 0.3, 4); } if (by.lo.core === 9) this.giveShield(by, 80 + by.maxHp * 0.12, 5);
      if (this.dark) by.gauge = Math.max(0, by.gauge - 40); for (const m of this.actors) if (m.alive && m !== by && m.team === by.team && (dist(m, a) < 25 || (a.assist?.get(m.uid) ?? -99) > this.t - 10)) { this.cheer(m); m.assists++; m.sec += 15; this.xp(m, 90); } if (bounty) this.ev('feed', a, { s: `${by.name}, 현상금 ${bounty}초 획득`, all: 1 }); } else if (a.gauge >= 100) this.stat.frozenDeaths++;
    a.streak = 0; a.assist?.clear(); this.ev('kill', a, { uid: a.uid, by: by?.uid ?? 0, byName: by?.name ?? (a.gauge >= 100 ? '멈춘 시간' : '짐승'), name: a.name, all: 1, bt: by?.team ?? -1, vt: a.team, sp: by?.spree ?? 0, bc: by?.lo.char ?? -1, vc: a.lo.char, wipe: by && this.rule === 'std' && this.size > 1 && !this.actors.some(x => x !== a && x.team === a.team && x.alive && !x.down) ? 1 : 0 });
    if (this.rule !== 'std') return onKill(this, a); if (this.mode === 'solo' && !a.revived && this.t < this.T.solo) { a.revived = true; a.reviveAt = this.t + 8; }
  }
  revive(a: Actor, p: Vec) { const o = this.world.nearestOpen(p); a.x = o.x; a.z = o.z; a.alive = true; a.hp = a.maxHp * 0.7; a.gauge = 0; a.down = 0; a.downs = 0; a.reviveAt = 0; a.path = []; a.order = { t: 'none' }; a.hist = []; this.giveShield(a, 200, 4); this.ev('revive', a, { uid: a.uid, s: a.name, all: 1 }); }
  // ───────── 투사체, 범위
  shoot(src: Actor, ang: number, o: { sp: number; range: number; r: number; look: string; pierce?: boolean; homing?: number; onHit: Proj['onHit']; onPass?: Proj['onPass']; from?: Vec }) {
    const p = o.from ?? src; this.projs.push({ id: this.uid++, born: this.t, x: p.x, z: p.z, dx: Math.sin(ang), dz: Math.cos(ang), sp: o.sp, left: o.range, r: o.r, team: src.team, src, pierce: !!o.pierce, homing: o.homing ?? 0, look: o.look, hits: new Set(), onHit: this.keep(o.onHit), onPass: o.onPass && this.keep(o.onPass) });
  }
  tele(a: Actor | null, shape: 'line' | 'circle' | 'cone', p: Vec, ang: number, len: number, w: number, dur: number, look = '') { if (look !== 'rewind' && look !== 'parcel' && look !== 'ring') this.warns.push({ id: ++this.warnId, shape, x: p.x, z: p.z, ang, len, w, born: this.t, hit: this.t + dur, team: a?.team ?? -1 }); this.ev('tele', p, { shape, ang: +ang.toFixed(3), len, w, dur, team: a?.team ?? -1, look, uid: a?.uid ?? 0 }); }
  inLine(p: Vec, ang: number, len: number, w: number, u: Unit) { const dx = u.x - p.x, dz = u.z - p.z, f = dx * Math.sin(ang) + dz * Math.cos(ang), s = Math.abs(dx * Math.cos(ang) - dz * Math.sin(ang)); return f > -0.5 && f < len + u.radius && s < w / 2 + u.radius; }
  area(a: Actor, test: (u: Unit) => boolean, dmg: number, after?: (u: Unit) => void, look = 'hit') { let n = 0; for (const u of [...this.foes(a.team)]) if (test(u)) { if (dmg >= 1) this.hit(a, u, dmg, true, look); n++; if (u.alive) after?.(u); this.onSkillHit(a, u); } return n; }
  /** 부채꼴 안에 있는지. half는 반각 */
  inArc(p: Vec, ang: number, len: number, half: number, u: Unit) { const d = dist(p, u); if (d > len + u.radius) return false; if (d < 0.9) return true; const q = Math.atan2(u.x - p.x, u.z - p.z) - ang; return Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < half + u.radius / d; }
  breakGlass(p: Vec, r: number) { let ch = false; for (const b of this.world.blocks) if (b.kind === 'glass' && !this.world.glassGone.has(b.id) && this.world.inBlock(b, p.x, p.z, r)) { this.world.glassGone.add(b.id); ch = true; this.ev('glass', b, { id: b.id, all: 1 }); } if (ch) this.world.raster(); }
  onSkillHit(a: Actor, u: Unit) { if (a.lo.char > 39) markFifty(this, a, u); else if (a.lo.char > 29) markTri(this, a, u); else if (a.lo.char > 19) markTen(this, a, u); else if (a.lo.char > 11) markEight(this, a, u); else if (a.lo.char > 5) markSix(this, a, u); if (a.lo.char === 0) { if (++a.echo >= 3) { a.echo = 0; this.giveShield(a, 50 + a.maxHp * 0.08, 4); } } if (a.lo.char === 2) u.threads.set(a.uid, this.t + 6); if (a.lo.char === 3) this.warm(a, 13); if (a.lo.char === 4 && (this.wx === 1 || this.has(u, 'wet')) && this.t > (a.presAt ?? 0) + 0.4) { a.pres = Math.min(3, (a.pres ?? 0) + 1); a.presAt = this.t; } }
  /** 오르벨의 비. 닿은 적을 적시고 0.6초마다 피해를 준다 */
  rain(a: Actor, p: Vec, r: number, dur: number, first: number, tick: number) {
    this.zones.push({ id: this.uid++, look: 'rain', x: p.x, z: p.z, r, until: this.t + dur, team: a.team, src: a.uid }); this.ev('rainq', p, { r }); const inn = (u: Unit) => dist(u, p) < r + u.radius * 0.6; this.area(a, inn, first, u => this.add(u, 'wet', 1, 3), 'light');
    for (let q = 0.6; q < dur; q += 0.6) this.later(q, () => { for (const u of [...this.foes(a.team)]) if (inn(u)) { this.hit(a, u, tick, true, 'light'); this.add(u, 'wet', 1, 3); } });
  }
  /** 밀어내기. 큰 짐승은 밀리지 않는다 */
  shove(u: Unit, sin: number, cos: number, len: number) { if (u.kind === 'beast' && (u as Beast).type >= 3) return; for (let q = 0; q < len; q += 0.4) this.world.move(u, sin * 0.4, cos * 0.4); }
  /** 백서우의 도움. 받은 사람과 함께 잠깐 빨라지고, E가 찾아갈 사람으로 기억한다 */
  mail(a: Actor, m: Actor) { if (m !== a) a.helped = m.uid; if (m !== a || this.size === 1) for (const x of new Set([a, m])) this.add(x, 'haste', 0.15, 2); }
  /** 쓰러진 뒤 볼 수 있는 사람. 팀이 살아 있으면 팀원만, 모두 쓰러졌으면 남은 모두 */
  watchable(a: Actor) { if (a.alive) return []; const m = this.actors.filter(x => x.team === a.team && x.alive); return m.length ? m : a.reviveAt || this.teams[a.team].alive ? [] : this.actors.filter(x => x.alive); }
  mates(a: Actor) { return this.actors.filter(m => m.team === a.team && m.alive && !m.down); }
  private openPost(z: Zone, m: Actor) {
    const a = this.actors.find(x => x.uid === z.src)!, lv = Math.max(0, a.sk.W - 1); z.until = 0; this.giveShield(m, [70, 100, 130, 160, 190][lv] + a.stats.atk * 0.45 + a.maxHp * 0.03, 3.5); this.mail(a, m); this.ev('postopen', z, { r: 2.6 });
    this.area(a, u => dist(u, z) < 2.6 + u.radius, [50, 80, 110, 140, 170][lv] + a.stats.atk * 0.45, u => this.add(u, 'slow', 0.35, 1.2), 'light');
  }
  /** 이그나의 열기. 0에서 100까지 */
  warm(a: Actor, v: number) { a.heat = Math.min(100, (a.heat ?? 0) + v); }
  cdOf(a: Actor, k: Key) { const def = k === 'D' ? D.WEAPON_SKILL[a.lo.weapon] : k === 'F' ? D.GADGETS[a.lo.gadget] : CHARS[a.lo.char].skills[k]; const lv = k === 'D' || k === 'F' ? 0 : Math.max(0, a.sk[k] - 1); let c = def.cd[lv] * (this.forkOf(a, k)?.cd ?? 1) * (k === 'D' && this.ml(a, 'weapon') >= 4 ? 0.8 : 1); c *= k === 'F' ? (a.lo.sub === 4 ? 0.75 : 1) : 100 / (100 + a.stats.haste); return c; }
  canCast(a: Actor, k: Key) { return a.alive && !a.down && !this.over && a.cd[k] <= this.t && !this.has(a, 'stun') && !(k in a.sk && a.sk[k as 'Q'] === 0) && !(k === 'D' && !a.equip[0]); }
  /** 조금 일찍 누른 스킬을 기억해 둘지: 대기시간이 거의 끝났거나, 돌진이나 기절이 곧 풀릴 때 */
  private soonCast(a: Actor, k: Key) { return !a.down && !(k in a.sk && a.sk[k as 'Q'] === 0) && !(k === 'D' && !a.equip[0]) && a.cd[k] - this.t < BUFFER && (a.cd[k] > this.t || !!a.dash || this.has(a, 'stun')); }
  cast(a: Actor, k: Key, tx: number, tz: number): boolean {
    const o = this.ck; this.ck = { a, k }; try { if (!this.doCast(a, k, tx, tz)) return false; } finally { this.ck = o; }
    const f = this.forkOf(a, k); if (f?.shield) this.giveShield(a, 60 + a.maxHp * f.shield, 3); if (f?.haste) this.add(a, 'haste', f.haste, 3); return true;
  }
  private doCast(a: Actor, k: Key, tx: number, tz: number): boolean {
    if (!this.canCast(a, k) || !isFinite(tx) || !isFinite(tz)) return false;
    let ang = Math.atan2(tx - a.x, tz - a.z), d = Math.hypot(tx - a.x, tz - a.z); if (d < 0.05) ang = a.dir;
    const at = (max: number): Vec => ({ x: a.x + Math.sin(ang) * Math.min(d, max), z: a.z + Math.cos(ang) * Math.min(d, max) }), A = a.stats.atk, lv = k in a.sk ? a.sk[k as 'Q'] - 1 : 0, sin = Math.sin(ang), cos = Math.cos(ang);
    let cdMul = 1, turn = true; const rooted = this.has(a, 'root'), here = { x: a.x, z: a.z };
    const dash = (len: number, sp: number, touch?: Dash['touch'], ghost = false) => { a.dash = { dx: sin, dz: cos, left: len, sp, touch: touch && this.keep(touch), hits: new Set(), ghost }; };
    if (k === 'F') { const g = a.lo.gadget; turn = false;
      if (g === 0) { const p = a.hist[0]; if (!p) return false; this.ev('blink', a); a.x = p.x; a.z = p.z; a.path = []; a.order = { t: 'none' }; a.dash = null; this.ev('blink', a); }
      if (g === 1) this.add(a, 'haste', 0.35, 3); if (g === 2) this.giveShield(a, 90 + a.maxHp * 0.12, 2.5);
      if (g === 3) { const p = this.world.nearestOpen(at(6)); this.zones.push({ id: this.uid++, look: 'trap', ...p, r: 1.6, until: this.t + 60, team: a.team, src: a.uid }); }
    } else if (k === 'D' && a.lo.weapon > 11 || (k !== 'D' && a.lo.char > 5)) { const c = { ang, sin, cos, d, lv, A, rooted, here, at, dash }, o = k === 'D' ? (a.lo.weapon > 79 ? weaponFifty : a.lo.weapon > 59 ? weaponTri : a.lo.weapon > 39 ? weaponTen : a.lo.weapon > 23 ? weaponEight : weaponSix)(this, a, a.lo.weapon, c) : (a.lo.char > 39 ? castFifty : a.lo.char > 29 ? castTri : a.lo.char > 19 ? castTen : a.lo.char > 11 ? castEight : castSix)(this, a, k as 'Q', c); if (!o) return false; if (o.cd !== undefined) cdMul = o.cd; if (o.turn === false) turn = false; if (k !== 'D') beat(this, a, 's');
    } else if (k === 'D') { const w = a.lo.weapon, dm = (b: number, r: number) => b + a.level * 9 + A * r;
      if (w === 0) { this.tele(a, 'circle', here, 0, 0, 4.6, 0.3); this.later(0.3, () => a.alive && this.area(a, u => dist(u, a) < 4.6 + u.radius, dm(60, 0.5), u => this.add(u, 'slow', 0.4, 1.8), 'heavy')); }
      if (w === 1) { if (rooted) return false; dash(6.5, 20, u => { this.hit(a, u, dm(50, 0.4), true, 'heavy'); this.add(u, 'stun', 1, 0.9); this.onSkillHit(a, u); return true; }); }
      if (w === 2) { this.tele(a, 'line', here, ang, 19, 0.7, 0.45); this.add(a, 'root', 1, 0.45); this.later(0.45, () => a.alive && this.shoot(a, ang, { sp: 55, range: 19, r: 0.7, look: 'bolt', onHit: u => { this.hit(a, u, dm(80, 0.95), true, 'heavy'); this.onSkillHit(a, u); } })); }
      if (w === 3) for (const o of [-0.17, 0, 0.17]) this.shoot(a, ang + o, { sp: 32, range: 10, r: 0.5, look: 'arrow', onHit: u => { this.hit(a, u, dm(25, 0.42), true); this.onSkillHit(a, u); } });
      if (w === 4) { if (rooted) return false; dash(6, 26, u => { this.hit(a, u, dm(55, 0.6), true, 'cut'); this.onSkillHit(a, u); return false; }); }
      if (w === 5) for (const q of [0.1, 0.45]) this.later(q, () => { if (!a.alive) return; this.ev('spin', a, { uid: a.uid }); const n = this.area(a, u => dist(u, a) < 3.6 + u.radius, dm(28, 0.4), undefined, 'cut'); if (n) this.heal(a, 25 + a.maxHp * 0.025 * Math.min(3, n)); });
      if (w === 6) { this.ev('embers', a, { ang }); this.area(a, u => this.inArc(a, ang, 5.5, 0.6, u), dm(34, 0.4), u => { for (const q of [1, 2, 3]) this.later(q, () => { if (u.alive) this.hit(a, u, dm(4, 0.09), true, 'burn'); }); }, 'burn'); }
      if (w === 7) this.shoot(a, ang, { sp: 34, range: 8, r: 0.6, look: 'hook', onHit: u => { this.hit(a, u, dm(48, 0.45), true, 'heavy'); this.onSkillHit(a, u); if (u.alive && !(u.kind === 'beast' && (u as Beast).type >= 3)) { this.ev('rope', a, { tx: u.x, tz: u.z }); const L = dist(u, a) || 1, ux = (a.x - u.x) / L, uz = (a.z - u.z) / L; for (let q = 0; q < Math.min(5, L - 1.7); q += 0.4) this.world.move(u, ux * 0.4, uz * 0.4); this.add(u, 'slow', 0.4, 1); } } });
      if (w === 8) { this.ev('gust', a, { ang, all4: 1, r: 4 }); this.area(a, u => dist(u, a) < 4 + u.radius, dm(42, 0.4), u => { const L = dist(u, a) || 1; this.shove(u, (u.x - a.x) / L, (u.z - a.z) / L, 3); }, 'hit'); this.add(a, 'haste', 0.25, 2); }
      if (w === 9) { const p = at(8.5); this.tele(a, 'circle', p, 0, 0, 2.2, 0.35); this.later(0.35, () => { this.ev('shard', p); this.rain(a, p, 2.2, 2, dm(46, 0.45), dm(5, 0.07)); }); }
      if (w === 10) { this.ev('sweepq', a, { ang, r: 4.2 }); this.area(a, u => this.inArc(a, ang, 4.2, 0.95, u), dm(50, 0.45), u => { this.shove(u, sin, cos, 2.6); this.add(u, 'slow', 0.3, 1); }, 'hit'); }
      if (w === 11) { this.ev('hornq', a, { ang, r: 6.5 }); this.noise(a, '나팔 소리', a.team); this.area(a, u => this.inArc(a, ang, 6.5, 0.5, u), dm(55, 0.5), undefined, 'light'); for (const m of this.mates(a)) if (m === a || dist(m, a) < 9) this.add(m, 'haste', 0.28, 2.5); }
    } else if (a.lo.char === 0) {
      if (k === 'Q') { this.tele(a, 'line', here, ang, 5.4, 3.0, 0.35); this.add(a, 'slow', 0.6, 0.35); this.later(0.35, () => { if (!a.alive) return; this.breakGlass({ x: a.x + sin * 3, z: a.z + cos * 3 }, 2); this.area(a, u => this.inLine(a, ang, 5.4, 3.0, u), [70, 110, 150, 190, 230][lv] + A * 0.62, u => this.add(u, 'slow', 0.35, 1.5), 'heavy'); this.ev('slam', { x: a.x + sin * 3.6, z: a.z + cos * 3.6 }, { r: 2.4 }); }); }
      if (k === 'W') { turn = false; this.add(a, 'dr', 0.32 + lv * 0.02, 2); this.ev('aura', a, { uid: a.uid, dur: 2, r: 5 }); this.later(2, () => { if (!a.alive) return; this.breakGlass(a, 4); this.area(a, u => dist(u, a) < 5 + u.radius, [65, 105, 145, 185, 225][lv] + A * 0.5 + a.maxHp * 0.03, undefined, 'heavy'); this.ev('slam', a, { r: 5 }); }); }
      if (k === 'E') { if (rooted) return false; let hit: Unit | null = null, best = 11.5; for (const u of this.foes(a.team)) if (this.inLine(a, ang, 11, 1.3, u) && dist(u, a) < best) { best = dist(u, a); hit = u; }
        let wall = 0; for (let r = 1; r <= 11; r += 0.5) if (!this.world.clear(a.x, a.z, a.x + sin * r, a.z + cos * r, 'shot')) { wall = r; break; }
        if (hit && (!wall || best < wall + 0.6)) { const h = hit; this.ev('rope', a, { tx: h.x, tz: h.z }); dash(Math.max(0.5, best - 1.4), 30); this.later(best / 30 + 0.05, () => { if (a.alive && h.alive && dist(a, h) < 4) { this.hit(a, h, [60, 95, 130, 165, 200][lv] + A * 0.45, true, 'heavy'); this.add(h, 'stun', 1, 0.7); this.onSkillHit(a, h); } }); }
        else if (wall) { this.ev('rope', a, { tx: a.x + sin * wall, tz: a.z + cos * wall }); dash(Math.max(0.3, wall - 1), 30); } else { this.ev('rope', a, { tx: a.x + sin * 11, tz: a.z + cos * 11 }); cdMul = 0.4; } }
      if (k === 'R') { const p = at(10); this.tele(a, 'circle', p, 0, 0, 4.2, 0.9, 'bell'); this.noise(p, '종소리', a.team); this.later(0.9, () => { this.breakGlass(p, 4); this.area(a, u => dist(u, p) < 4.2 + u.radius, [210, 330, 450][lv] + A * 0.8, u => this.add(u, 'stun', 1, 1.3), 'heavy'); this.ev('bell', p, { r: 4.2 }); }); }
    } else if (a.lo.char === 1) {
      const beam = (from: Vec, an: number, dmg: number, bounce: boolean, range: number, skip = 0) => { const used = new Set<number>(); this.shoot(a, an, { from, sp: 40, range, r: 0.75, look: 'beam', pierce: true, onHit: u => { if (u.uid === skip) return; this.hit(a, u, dmg, true, 'light'); },
        onPass: bounce ? p => { for (const z of this.zones) if (z.look === 'mirror' && z.src === a.uid && !used.has(z.id) && dist(z, p) < 1.7) { used.add(z.id); let t: Unit | null = null, b = 10; for (const u of this.foes(a.team)) if (this.vis[a.team].has(u.uid) && dist(u, z) < b) { b = dist(u, z); t = u; } this.ev('spark', z); if (t) beam({ x: z.x, z: z.z }, Math.atan2(t.x - z.x, t.z - z.z), dmg * 0.7, false, 11); } } : undefined }); };
      if (k === 'Q') { this.later(0.12, () => a.alive && beam(a, ang, [75, 115, 155, 195, 235][lv] + A * 0.68, true, 13)); this.add(a, 'slow', 0.4, 0.2); }
      if (k === 'W') { const p = at(9); this.zones = this.zones.filter(z => !(z.look === 'mirror' && z.src === a.uid)); this.zones.push({ id: this.uid++, look: 'mirror', ...p, r: 1.2, until: this.t + 9, team: a.team, src: a.uid }); this.ev('spark', p); this.area(a, u => dist(u, p) < 2.2 + u.radius, [45, 70, 95, 120, 145][lv] + A * 0.3, u => this.add(u, 'slow', 0.3, 1), 'light'); }
      if (k === 'E') { if (rooted) return false; turn = false; if (this.alone) { this.ev('spark', a); for (const u of [...this.foes(a.team)]) if (dist(u, a) < 4 + u.radius) this.add(u, 'slow', 0.45, 1.5); a.cd.Q -= 2; } dash(5.5, 24); this.add(a, 'haste', 0.2 + lv * 0.04, 2); }
      if (k === 'R') { this.tele(a, 'cone', here, ang, 17, 0.6, 1.3, 'light'); this.add(a, 'slow', 0.6, 1.2); this.noise(a, '등대 불빛', a.team); const done = new Set<number>(); for (let i = 0; i < 12; i++) this.later(0.3 + i * 0.08, () => { if (!a.alive) return; const cur = ang - 0.6 + i * 0.109; this.ev('sweep', a, { ang: cur, len: 17 }); this.area(a, u => { if (done.has(u.uid) || dist(u, a) > 17 || !this.world.clear(a.x, a.z, u.x, u.z, 'see')) return false; const q = Math.atan2(u.x - a.x, u.z - a.z) - cur; const df = Math.abs(Math.atan2(Math.sin(q), Math.cos(q))); if (df > 0.1 + u.radius / Math.max(1, dist(u, a))) return false; done.add(u.uid); return true; }, [230, 350, 470][lv] + A * 0.95, u => { this.add(u, 'reveal', 1, 4); this.add(u, 'slow', 0.35, 1.5); }, 'light'); }); }
    } else if (a.lo.char === 3) {
      if (k === 'Q') { this.tele(a, 'cone', here, ang, 4.4, 0.95, 0.22); this.later(0.22, () => { if (!a.alive) return; this.ev('sweepq', a, { ang }); const b = [76, 116, 156, 196, 236][lv] + A * 0.66; this.area(a, u => dist(u, a) <= 2.7 + u.radius * 0.5 && this.inArc(a, ang, 4.4, 0.95, u), b, undefined, 'burn'); this.area(a, u => dist(u, a) > 2.7 + u.radius * 0.5 && this.inArc(a, ang, 4.4, 0.95, u), b * 1.4, undefined, 'heavy'); }); }
      if (k === 'W') { const p = at(7.5); this.ev('ashpuff', p, { r: 3.2 }); this.zones.push({ id: this.uid++, look: 'ash', ...p, r: 3.2, until: this.t + 4, team: a.team, src: a.uid }); this.area(a, u => dist(u, p) < 3.2 + u.radius, [45, 75, 105, 135, 165][lv] + A * 0.35, undefined, 'burn'); }
      if (k === 'E') { if (rooted) return false; const max = Math.min(7, Math.max(3, d)), clear = (q: number) => { const p = { x: a.x + sin * q, z: a.z + cos * q }, o = this.world.nearestOpen(p); return dist(o, p) < 0.7 ? o : null; }; let to: Vec | null = null; for (let q = max; q <= Math.max(7, max + 2) && !to; q += 0.4) to = clear(q); for (let q = max; q > 1.5 && !to; q -= 0.4) to = clear(q); if (!to) return false; const L = dist(a, to); a.dash = { dx: (to.x - a.x) / L, dz: (to.z - a.z) / L, left: L, sp: 17, hits: new Set(), ghost: true }; this.ev('vault', a); this.warm(a, 15 + lv * 3); a.atkAt = Math.min(a.atkAt, this.t); }
      if (k === 'R') { turn = false; const q = (a.heat ?? 0) / 100, R = 4.2 + q * 2.3; this.tele(a, 'circle', here, 0, 0, R, 0.55); this.noise(a, '불길 소리', a.team); this.add(a, 'dr', 0.25, 0.6); this.later(0.55, () => { if (!a.alive) return; a.heat = 0; this.breakGlass(a, R); this.area(a, u => dist(u, a) < R + u.radius, ([150, 240, 330][lv] + A * 0.7) * (1 + q * 0.75), u => this.add(u, 'slow', 0.35, 1.2), 'heavy'); this.ev('backdraft', a, { r: R, q }); a.heat = 0; }); }
    } else if (a.lo.char === 4) {
      const pw = () => 1 + (a.pres ?? 0) * 0.08;
      if (k === 'Q') { const p = at(9.5); this.tele(a, 'circle', p, 0, 0, 2.6, 0.35); this.later(0.35, () => a.alive && this.rain(a, p, 2.6, 3, ([52, 82, 112, 142, 172][lv] + A * 0.45) * pw(), ([9, 13, 17, 21, 25][lv] + A * 0.08) * pw())); }
      if (k === 'W') { const p = at(10.5); this.tele(a, 'circle', p, 0, 0, 1.8, 0.65, 'bolt'); this.later(0.65, () => { if (!a.alive) return; const b = ([80, 125, 170, 215, 260][lv] + A * 0.7) * pw(), z = this.zones.find(q => q.look === 'rain' && q.src === a.uid && dist(q, p) < q.r + 0.9); this.ev('volt', p, { r: z ? z.r : 1.8, x2: z?.x, z2: z?.z }); this.area(a, u => dist(u, p) < 1.8 + u.radius, b, u => { if (z) this.add(u, 'stun', 1, 0.6); }, 'heavy'); if (z) this.area(a, u => dist(u, p) >= 1.8 + u.radius && dist(u, z) < z.r + u.radius, b * 0.65, u => this.add(u, 'stun', 1, 0.6), 'light'); }); }
      if (k === 'E') { this.ev('gust', a, { ang, r: 7 }); this.area(a, u => this.inLine(a, ang, 7, 2.6, u), ([55, 85, 115, 145, 175][lv] + A * 0.4) * pw(), u => { this.shove(u, sin, cos, 3.6); this.add(u, 'slow', 0.25, 1); }, 'hit'); this.add(a, 'haste', 0.22, 1.5); for (const m of this.actors) if (m !== a && m.alive && m.team === a.team && this.inLine(a, ang, 7, 2.6, m)) this.add(m, 'haste', 0.32, 2.2); }
      if (k === 'R') { const p = at(8); this.tele(a, 'circle', p, 0, 0, 5, 0.6); this.noise(p, '바람 소리', a.team); this.later(0.6, () => { if (!a.alive) return; const z: Zone = { id: this.uid++, look: 'storm', ...p, r: 5, until: this.t + 5, team: a.team, src: a.uid, vx: sin * 1.5, vz: cos * 1.5 }; this.zones.push(z); this.ev('storm', p, { r: 5 }); const b = ([38, 57, 76][lv] + A * 0.17) * pw(); for (let i = 0; i < 10; i++) this.later(i * 0.5, () => { for (const u of [...this.foes(a.team)]) { const q = dist(u, z); if (q < 5 + u.radius * 0.6 && q > 1.6) { this.hit(a, u, b, true, 'light'); this.add(u, 'wet', 1, 3); this.add(u, 'slow', 0.25, 0.6); if (i % 3 === 0) this.onSkillHit(a, u); } } }); }); }
    } else if (a.lo.char === 5) {
      if (k === 'Q') { const got = new Set<number>(); let back = 0; const v = [45, 65, 85, 105, 125][lv] + A * 0.4; this.shoot(a, ang, { sp: 25, range: 11, r: 0.75, look: 'letter', pierce: true, onHit: u => { this.hit(a, u, [65, 100, 135, 170, 205][lv] + A * 0.6, true, 'light'); this.onSkillHit(a, u); if (!back++ && u.kind === 'actor') { this.heal(a, v * 0.35); if (this.size === 1) this.mail(a, a); } }, onPass: p => { for (const m of this.mates(a)) if (m !== a && !got.has(m.uid) && dist(m, p) < 1.7) { got.add(m.uid); this.heal(m, v); this.mail(a, m); this.ev('mail', m, { uid: m.uid }); } } }); }
      if (k === 'W') { const p = at(8), mine = this.zones.filter(z => z.look === 'post' && z.src === a.uid); if (mine.length > 1) mine[0].until = 0; this.zones.push({ id: this.uid++, look: 'post', ...p, r: 1.4, until: this.t + 14, team: a.team, src: a.uid, ready: this.t + 0.6 }); this.ev('postset', p); }
      if (k === 'E') { const m = this.mates(a).find(x => x.uid === a.helped && x !== a && dist(x, a) < 14), an = m ? Math.atan2(m.x - a.x, m.z - a.z) : ang, len = m ? Math.max(0, dist(m, a) - 1.2) : 5; this.ev('dashq', a, { uid: a.uid, ang: an, r: len }); if (m) { const p = this.world.nearestOpen({ x: a.x + Math.sin(an) * len, z: a.z + Math.cos(an) * len }); a.x = p.x; a.z = p.z; this.mail(a, m); } else for (let q = 0; q < len; q += 0.4) this.world.move(a, Math.sin(an) * 0.4, Math.cos(an) * 0.4); a.path = []; this.area(a, u => dist(u, a) < 2.6 + u.radius, [40, 60, 80, 100, 120][lv] + A * 0.3, u => this.add(u, 'slow', 0.4, 1.2), 'light'); }
      if (k === 'R') { this.ev('telegram', a, {}); for (const m of this.mates(a)) { this.giveShield(m, [150, 230, 310][lv] + A * 0.7 + m.maxHp * 0.06, 4); m.st = m.st.filter(s => s.k !== 'slow' && s.k !== 'root'); this.mail(a, m); this.ev('stampq', m, { uid: m.uid, r: 4 }); this.area(a, u => dist(u, m) < 4 + u.radius, [90, 140, 190][lv] + A * 0.6, u => this.add(u, 'stun', 1, 0.7), 'heavy'); } }
    } else {
      const th = [...this.foes(a.team)].filter(u => (u.threads.get(a.uid) ?? 0) > this.t);
      if (k === 'Q') this.shoot(a, ang, { sp: 30, range: 9.5, r: 0.55, look: 'needle', onHit: u => { this.hit(a, u, [65, 100, 135, 170, 205][lv] + A * 0.62, true, 'cut'); this.onSkillHit(a, u); } });
      if (k === 'W') { const t = th.filter(u => dist(u, a) < 10.5).sort((x, y) => dist(x, a) - dist(y, a)).slice(0, 2); if (!t.length) return false; turn = false; const dm = [55, 85, 115, 145, 175][lv] + A * 0.42;
        if (t.length === 2 && dist(t[0], t[1]) < 14) { const m = { x: (t[0].x + t[1].x) / 2, z: (t[0].z + t[1].z) / 2 }; this.ev('thread', t[0], { tx: t[1].x, tz: t[1].z }); for (const u of t) { if (!(u.kind === 'beast' && (u as Beast).type >= 3)) { const L = dist(u, m), s = Math.max(0, L - 0.8); for (let q = 0; q < s; q += 0.4) this.world.move(u, (m.x - u.x) / (dist(u, m) || 1) * 0.4, (m.z - u.z) / (dist(u, m) || 1) * 0.4); } this.hit(a, u, dm, true, 'cut'); this.add(u, 'root', 1, 0.7); } }
        else { this.ev('thread', a, { tx: t[0].x, tz: t[0].z }); this.hit(a, t[0], dm, true, 'cut'); this.add(t[0], 'root', 1, 1 + lv * 0.1); } }
      if (k === 'E') { if (rooted) return false; const aim = at(9.5), t = th.filter(u => dist(u, a) < 10.5).sort((x, y) => dist(x, aim) - dist(y, aim))[0];
        if (t) { const q = Math.atan2(t.x - a.x, t.z - a.z), p = this.world.nearestOpen({ x: t.x + Math.sin(q) * 1.7, z: t.z + Math.cos(q) * 1.7 }); this.ev('thread', a, { tx: p.x, tz: p.z }); a.x = p.x; a.z = p.z; ang = q + Math.PI; this.hit(a, t, [60, 95, 130, 165, 200][lv] + A * 0.52, true, 'cut'); if (t.alive) { this.onSkillHit(a, t); a.order = { t: 'atk', uid: t.uid }; a.atkAt = Math.min(a.atkAt, this.t); } } else { dash(4.2, 22); cdMul = 0.5; } }
      if (k === 'R') { const t = th.filter(u => dist(u, a) < 9.5); if (!t.length) return false; turn = false; this.noise(a, '가위 소리', a.team); this.add(a, 'dr', 0.3, 0.75); for (const u of t) this.ev('thread', a, { tx: u.x, tz: u.z }); this.tele(a, 'circle', here, 0, 0, 9, 0.6); this.later(0.6, () => { if (!a.alive) return; for (const u of t) if (u.alive) { const miss = Math.min(u.kind === 'beast' ? 500 : 1e9, (u.maxHp - u.hp) * [0.16, 0.22, 0.28][lv]); this.hit(a, u, [150, 240, 330][lv] + A * 0.72 + miss, true, 'cut'); u.threads.delete(a.uid); } this.ev('spin', a, { uid: a.uid, r: 9 }); }); }
    }
    a.cd[k] = this.t + this.cdOf(a, k) * cdMul; if (turn) a.dir = ang; if (a.channel) a.channel = null; this.ev('cast', a, { uid: a.uid, key: k }); return true;
  }
  // ───────── 제작
  need(a: Actor): Map<number, number> { // 목표 장비까지 부족한 재료
    const n = new Map<number, number>(); for (const m of this.steps(a)) n.set(m, (n.get(m) ?? 0) + 1);
    for (const c of D.COMPS) { const v = (n.get(c.id) ?? 0) - (a.bag.get(c.id) ?? 0); n.delete(c.id); for (let i = 0; i < v; i++) for (const m of c.mats) n.set(m, (n.get(m) ?? 0) + 1); }
    for (const [m, q] of a.bag) { if (m >= D.COMP) continue; const v = (n.get(m) ?? 0) - q; if (v > 0) n.set(m, v); else n.delete(m); } return n;
  }
  /** 목표까지 남은 모든 단계의 재료 (부품은 부품 그대로) */
  steps(a: Actor): number[] { const o: number[] = []; a.lo.lines.forEach((l, s) => { const e = a.equip[s]; if (e && ITEMS[e.id].line !== l) return; let c = e ? e.id : -1; for (let k = 0; k < 4 && (c = D.nextItem(c, l, a.lo.br)) >= 0; k++) o.push(...ITEMS[c].mats); }); return o; }
  canComp(a: Actor, i: number) { const c = D.COMPS[i]; return !!c && a.alive && c.mats.every(m => (a.bag.get(m) ?? 0) > 0); }
  /** 목표 장비에 쓸 부품 가운데 지금 만들 수 있는 것. 일반과 희귀에 먼저 쓸 재료는 남겨 둔다 */
  nextComp(a: Actor) { const want = new Map<number, number>(), keep = new Map<number, number>(); for (const m of this.steps(a)) { const q = m >= D.COMP ? want : keep; q.set(m, (q.get(m) ?? 0) + 1); } for (const [m, q] of want) if (q > (a.bag.get(m) ?? 0)) { const c = D.COMPS[m - D.COMP]; if (c.mats.every(x => (a.bag.get(x) ?? 0) > (keep.get(x) ?? 0))) return c.id - D.COMP; } return -1; }
  /** 영웅 장비는 손이 익어야 만든다. 첫 번째는 5레벨, 하나 만들 때마다 한 레벨씩 더 필요하다 */
  heroLevel(a: Actor) { return this.rule === 'std' ? 5 + a.equip.filter(e => e && ITEMS[e.id].tier >= 2).length : 0; }
  canCraft(a: Actor, id: number) { if (ITEMS[id]?.tier === 2 && a.level < this.heroLevel(a)) return false; const it = ITEMS[id]; if (!it || !a.alive) return false; if (it.slot === 0 && it.line !== a.lo.weapon) return false; const cur = a.equip[it.slot]; if (it.tier > 0 && cur?.id !== it.from) return false; if (it.tier === 0 && cur) return false; const c = new Map<number, number>(); for (const m of it.mats) c.set(m, (c.get(m) ?? 0) + 1); return [...c].every(([m, q]) => (a.bag.get(m) ?? 0) >= q); }
  nextCraft(a: Actor) { let best = -1; for (let s = 0; s < D.SLOTS; s++) { const id = D.nextItem(a.equip[s]?.id ?? -1, a.lo.lines[s], a.lo.br); if (id >= 0 && this.canCraft(a, id) && (best < 0 || ITEMS[id].tier > ITEMS[best].tier)) best = id; } return best; }
  private spend(a: Actor, m: number, q = 1) { const v = (a.bag.get(m) ?? 0) - q; if (v > 0) a.bag.set(m, v); else a.bag.delete(m); }
  bagCount(a: Actor) { let n = 0; for (const v of a.bag.values()) n += v; return n; }
  give(a: Actor, m: number, force = false) { if (m >= D.CONS_AT) { const i = m - D.CONS_AT; if (!(a.cons[i] < 5)) return false; a.cons[i]++; return true; } if (!force && m < 20 && this.bagCount(a) >= 24) return false; a.bag.set(m, (a.bag.get(m) ?? 0) + 1); return true; }
  private finishCraft(a: Actor, id: number, tune: number) {
    if (!this.canCraft(a, id)) return; const it = ITEMS[id]; for (const m of it.mats) this.spend(a, m); a.equip[it.slot] = { id, tune: tune === 1 ? 1 : 0 }; this.recalc(a); this.xp(a, [20, 32, 62, 120][it.tier]); this.stat.crafts++;
    if (it.tier === 1 && a.lo.core === 3 && !a.crafted.has(id)) a.sec += 15; a.crafted.add(id); this.ev('craft', a, { uid: a.uid, tier: it.tier, name: it.name, id }); if (it.tier === 3) this.ev('feed', a, { s: `${a.name}, 전설 장비 '${it.name}' 완성`, all: 1 }); if (it.tier >= 2) this.noise(a, '제작 소리', a.team);
  }
  orderCost(a: Actor, m: number) { return Math.round(this.price(a, m, -1) * D.COURIER.mul); }
  price(a: Actor, m: number, d: number) { return Math.round((D.isRareMat(m) ? 60 : 30) * (d >= 0 && inHappen(this, 'market', d) ? 0.6 : 1) * (d === 5 ? 0.8 : 1) * (a.lo.sub === 5 ? 0.9 : 1)); }
  /** 물건을 살 수 있는 곳: 시계탑이나 태엽 가판대 */
  nearShop(a: Actor) { const s = this.nearStation(a, 'tower'); return s >= 0 ? s : this.nearStation(a, 'stall'); }
  /** 이번 판의 날씨 순서. 씨앗으로 정하고 같은 날씨가 이어지지 않는다 */
  wxs: number[] = []; wx = 0; private wxAt = 0;
  wxNext() { const k = this.T.k, i = this.t < D.W_START * k ? 0 : Math.floor((this.t - D.W_START * k) / (D.W_LEN * k)) + 1; return { i, at: (D.W_START + i * D.W_LEN) * k, w: this.wxs[i + 1] ?? 0 }; }
  private weatherStep() {
    if (!this.wxs.length) { const g = new Rng(this.cfg.seed ^ 0x51f7); this.wxs = [0]; while (this.wxs.length < 9) { const n = g.int(6); if (n !== this.wxs[this.wxs.length - 1]) this.wxs.push(n); } }
    const q = this.wxNext(), w = this.wxs[q.i] ?? 0; if (w !== this.wx) { this.wx = w; this.wxAt = this.t + 4; this.ev('weather', { x: 0, z: 0 }, { all: 1, w }); }
    if (this.tick % 20 === 0 && q.at - this.t <= 60 && q.at - this.t > 59) this.ev('forecast', { x: 0, z: 0 }, { all: 1, w: q.w });
    if (w !== 3) return; for (const a of this.actors) if (a.alive) for (const k in a.cd) if (a.cd[k as Key] > this.t) a.cd[k as Key] -= DT * 0.12;
    if (this.t < this.wxAt) return; this.wxAt = this.t + 5; const live = this.actors.filter(a => a.alive && !a.down); for (const a of this.rng.shuffle(live).slice(0, Math.ceil(live.length / 4))) { const p = { x: a.x + this.rng.range(-3.5, 3.5), z: a.z + this.rng.range(-3.5, 3.5) }; this.tele(null, 'circle', p, 0, 0, 2.4, 1.5, 'bolt'); this.later(1.5, () => { this.ev('bolt', p, { r: 2.4 }); for (const u of this.actors) if (u.alive && dist(u, p) < 2.4 + u.radius) { if (u.down) continue; const v = u.maxHp * 0.07; if (u.hp > v + 1) this.hit(null, u, v, true, 'heavy'); this.add(u, 'slow', 0.3, 1); } }); }
  }
  /** 연속 처치 3번부터 수배. 15초마다 있는 구역이 모두에게 알려진다 */
  wanted: { u: number; n: string; d: number; k: number; tm: number }[] = [];
  dens: Den[] = [];
  /** 2일째부터 낮에는 늑대, 밤에는 곰이 바깥 구역에 자리 잡는다. 하늘이 바뀌면 싸우고 있지 않은 짐승은 사라진다 */
  private denSpawn() {
    for (const q of this.dens) for (const id of q.uids) { const b = this.beasts.find(x => x.uid === id); if (b && b.target) continue; if (b) b.alive = false; } this.dens = this.dens.filter(q => q.uids.some(id => this.beasts.find(b => b.uid === id)?.alive));
    if (this.final >= 0) return; const type = this.day.night ? BEAR : WARP, open = this.rng.shuffle([...Array(12).keys()].filter(d => !this.frozen[d] && !this.dens.some(q => q.d === d))), first = this.rng.int(3);
    open.slice(0, Math.min(type === BEAR ? 4 : 5, open.length - 1)).forEach((d, i) => { const kin = (first + i) % 3, K = KIN[type][kin], c = districtCenter(d); let p = this.world.nearestOpen({ x: c.x, z: c.z }); for (let k = 0; k < 14; k++) { const an = this.rng.range(0, 6.28), q = this.world.nearestOpen({ x: c.x + Math.sin(an) * 13, z: c.z + Math.cos(an) * 13 }); if (districtAt(q.x, q.z) === d && this.world.hallAt(q.x, q.z, 1) < 0 && !this.actors.some(a => a.alive && dist(a, q) < 16) && !this.world.stations.some(s => dist(s, q) < 5)) { p = q; break; } }
      const uids = Array.from({ length: K.n }, (_, k) => { const b = this.spawnBeast(type, this.world.nearestOpen({ x: p.x + (k % 2) * 2.6, z: p.z + k })); b.kin = kin; b.hp = b.maxHp = Math.round(b.maxHp * K.hp); b.atk *= K.atk; return b.uid; }); this.dens.push({ id: this.uid++, d, kind: type, kin, x: p.x, z: p.z, uids }); });
    if (open.length > 1) this.ev('dens', { x: 0, z: 0 }, { all: 1, n: this.dens.length });
  }
  /** 늑대는 재료(서리갈기는 약초, 우두머리는 부품까지), 곰은 부품과 '빠른 초침'(녹슨 곰은 보호막, 등불 곰은 초)을 준다 */
  private denKill(b: Beast, src: Actor | null) {
    const q = this.dens.find(x => x.uids.includes(b.uid)); if (!q) return; q.uids = q.uids.filter(u => u !== b.uid); if (q.uids.length) return; this.dens = this.dens.filter(x => x !== q); if (!src) return; this.stat.dens++; taskHit(this, src, 'den');
    for (const a of this.actors) if (a.alive && a.team === src.team && dist(a, b) < 25) { if (q.kind === BEAR && q.kin === 0) { this.add(a, 'edge', 1, 90); this.recalc(a); this.later(90.1, () => this.recalc(a)); } if (q.kind === BEAR && q.kin === 1) this.giveShield(a, 260 + a.level * 20, 45); if (q.kind === BEAR && q.kin === 2) a.sec += 70; if (q.kind === WARP && q.kin === 1) a.cons[0] = Math.min(5, a.cons[0] + 1);
      const need = [...this.need(a).keys()].filter(m => m < 20).sort((x, y) => y - x), part = this.steps(a).filter(m => m >= D.COMP && !(a.bag.get(m)! > 0)), m = q.kind === BEAR || q.kin === 2 ? part[0] ?? need[0] : need[0]; if (m !== undefined) { this.give(a, m, true); this.ev('take', a, { uid: a.uid, m }); } }
    this.ev('denclear', b, { uid: src.uid, team: src.team, kind: q.kind, kin: q.kin });
  }
  /** 어긋난 짐승의 공격: 예고하고 때린 뒤, 같은 자리에서 메아리가 한 번 더 때린다. 곰은 약해지면 한 번 되감기를 시도하고, 기절시키면 막을 수 있다 */
  private warpAct(b: Beast, tg: Unit, q: number, B: { range: number; ms: number }, slow: number, rooted: boolean) {
    const t = this.t, wolf = b.type === WARP, kin = b.kin ?? 0; if (t < b.weak) return; slow *= KIN[b.type][kin].ms;
    if (!wolf && !b.endAt && b.hp < b.maxHp * 0.4) { b.endAt = 1; b.weak = t + 2; b.atkAt = t + 2.4; this.tele(null, 'circle', b, 0, 0, 3, 2, 'rewind'); this.ev('rewind', b, { uid: b.uid }); b.weakAt = b.ccAt; this.later(1.95, () => { if (!b.alive) return; if (b.ccAt !== b.weakAt) return this.ev('say', b, { s: '되감기 끊음' }); b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.22); this.ev('blink', b); }); return; }
    if (q > B.range + tg.radius) { if (!rooted) { if (this.world.clear(b.x, b.z, tg.x, tg.z, 'walk')) this.world.move(b, (tg.x - b.x) / q * B.ms * slow * DT, (tg.z - b.z) / q * B.ms * slow * DT); else { const p = this.world.path(b, tg)[0]; if (p) { const L = dist(p, b) || 1; this.world.move(b, (p.x - b.x) / L * B.ms * slow * DT, (p.z - b.z) / L * B.ms * slow * DT); } } } return; }
    if (t < b.atkAt) return; const an = Math.atan2(tg.x - b.x, tg.z - b.z), from = { x: b.x, z: b.z }, dmg = b.atk; b.dir = an; this.ev('swing', b, { uid: b.uid, bt: b.type, tu: 0 });
    if (wolf && kin === 2) { b.atkAt = t + 3.9; b.weak = t + 2.4; const go = (n: number) => { const o = { x: b.x, z: b.z }, u = this.unit(b.target) ?? tg, d = Math.atan2(u.x - b.x, u.z - b.z); b.dir = d; this.tele(null, 'line', o, d, 9, 2.4, 0.6); this.later(0.6, () => { if (!b.alive || this.has(b, 'stun')) return; this.ev('swing', b, { uid: b.uid, bt: b.type, tu: 0 }); for (const a of this.actors) if (a.alive && this.inLine(o, d, 9, 2.4, a)) this.hit(null, a, dmg * 1.1, true, 'heavy'); if (!this.has(b, 'root')) for (let i = 0; i < 19; i++) if (!this.world.move(b, Math.sin(d) * 0.42, Math.cos(d) * 0.42)) break; this.ev('echo', o, { shape: 'line', ang: d, len: 9 }); if (n) this.later(0.35, () => { if (b.alive) go(n - 1); }); }); }; return go(1); }
    if (wolf) { b.atkAt = t + 2.8; b.weak = t + 1; const L = 7, W = 1.7, hit = (k: number) => { for (const a of this.actors) if (a.alive && this.inLine(from, an, L, W, a)) { this.hit(null, a, dmg * k, true, 'cut'); if (kin === 1) this.add(a, 'slow', 0.35, 1.6); } };
      this.tele(null, 'line', from, an, L, W, 0.55); this.later(0.55, () => { if (!b.alive || this.has(b, 'stun')) return; hit(1.15); if (!this.has(b, 'root')) for (let i = 0; i < 15; i++) if (!this.world.move(b, Math.sin(an) * 0.42, Math.cos(an) * 0.42)) break; this.ev('echo', from, { shape: 'line', ang: an, len: L }); this.tele(null, 'line', from, an, L, W, 0.7, 'echo'); this.later(0.7, () => { hit(0.7); this.ev('echo', from, { shape: 'line', ang: an, len: L }); }); }); }
    else { b.atkAt = t + 3.6; b.weak = t + 1.5; const p = { x: b.x + Math.sin(an) * 2.6, z: b.z + Math.cos(an) * 2.6 }, slam = (r: number, k: number) => { for (const a of this.actors) if (a.alive && dist(a, p) < r + a.radius) { this.hit(null, a, dmg * k, true, 'heavy'); this.add(a, 'slow', 0.35, 1.2); } this.ev('slam', p, { r }); };
      this.tele(null, 'circle', p, 0, 0, 3.8, 0.8); this.later(0.8, () => { if (!b.alive || this.has(b, 'stun')) return; slam(3.8, 1.5); this.tele(null, 'circle', p, 0, 0, 5.4, 0.85, 'echo'); if (kin === 2) { for (let i = 1; i < 5; i++) this.later(0.85 + i * 0.6, () => { this.ev('fire', p, { r: 3.6 }); for (const a of this.actors) if (a.alive && dist(a, p) < 3.6 + a.radius) this.hit(null, a, dmg * 0.3, true, 'hit'); }); } this.later(0.85, () => slam(5.4, 0.8)); }); }
  }
  get day() { return D.dayAt(this.T, this.t); } private dayWas = 0;
  nearStation(a: Actor, kind: string, r = 5) { return this.world.stations.findIndex(s => s.kind === kind && dist(s, a) < r); }
  windOpen() { const T = this.T.freeze[this.phase]; return this.cands.length > 0 && T !== undefined && this.t < T - this.T.lock; }
  reviveCost(team: number) { return 60 + 30 * this.teams[team].revives; }
  // ───────── 명령
  command(a: Actor, m: Cmd) {
    if (this.over) return; const n = (v: unknown) => typeof v === 'number' && isFinite(v);
    if (m.c === 'autoUp') { a.autoUp = !!m.v; return; } if (m.c === 'autoLoot') { a.autoLoot = !!m.v; return; } if (m.c === 'line' && LINES[m.line]?.slot === m.slot && m.slot > 0) { a.lo.lines[m.slot] = m.line; return; } if (m.c === 'branch') { a.lo.br = m.v === 1 ? 1 : 0; return; } if (m.c === 'tune' && a.lo.tunes[m.slot] !== undefined) { a.lo.tunes[m.slot] = m.v ? 1 : 0; return; }
    if (m.c === 'ping') { if (n(m.x) && n(m.z) && D.PINGS[m.p]) { this.ev('ping', m, { p: m.p, team: a.team, by: a.name }); for (const b of this.actors) if (b.team === a.team && b.bot && b !== a) { b.bot.ping = { p: m.p, x: m.x, z: m.z, until: this.t + 12, by: a.uid }; if (m.p === 4) { const need = this.need(a), mine = this.need(b); for (const [q] of [...b.bag]) if (need.has(q) && (b.bag.get(q) ?? 0) > 0 && dist(a, b) < 14 && (!mine.has(q))) { this.spend(b, q); this.give(a, q, true); need.delete(q); this.ev('gift', a, { m: q, uid: a.uid }); } } } } return; }
    if (m.c === 'spec') { const l = this.watchable(a); if (l.length) a.watch = l[(Math.max(0, l.findIndex(x => x.uid === a.watch)) + (m.d < 0 ? l.length - 1 : 1)) % l.length].uid; return; }
    if (m.c === 'emote') { if (D.EMOTES[m.i] && a.alive && this.t >= (a.emoteAt ?? 0)) { a.emoteAt = this.t + 2; this.ev('emote', a, { uid: a.uid, i: m.i }); } return; }
    if (m.c === 'fork') { if (a.fork < 0 && a.level >= D.FORK_LEVEL && Number.isInteger(m.i) && D.FORKS[a.lo.char][m.i]) { a.fork = m.i; this.ev('level', a, { uid: a.uid }); } return; }
    if (m.c === 'card') return void takeCard(this, a, m.i);
    if (m.c === 'lab') return void (this.rule === 'lab' && labCmd(this, a, m.i));
    if (!a.alive || (a.down && !['move', 'dir', 'stop', 'up'].includes(m.c))) return;
    switch (m.c) {
      case 'hand': hand(this, a); break;
      case 'rescue': { const u = this.actors.find(x => x.uid === m.uid); if (!u || !u.alive || !u.down || u.team !== a.team || u === a) break; if (dist(u, a) > 3) { a.channel = null; a.order = { t: 'move', x: u.x, z: u.z }; a.path = this.world.path(a, u); break; } if (a.channel?.what === 'rescue') break; const T = D.RESCUE_TIME * (a.lo.core === 9 ? 0.6 : 1); a.channel = { what: 'rescue', end: this.t + T, total: T, id: 0, arg: u.uid }; a.order = { t: 'none' }; a.path = []; break; }
      case 'move': case 'amove': if (!n(m.x) || !n(m.z)) return; a.channel = null; a.order = { t: m.c, x: m.x, z: m.z }; a.path = this.world.path(a, m, this.dark ? undefined : d => this.frozen[d] && districtAt(m.x, m.z) !== d); a.atkTarget = 0; break;
      case 'dir': if (!n(m.x) || !n(m.z)) return; if (Math.hypot(m.x, m.z) < 0.1) { if (a.order.t === 'dir') a.order = { t: 'none' }; return; } a.channel = null; { const L = Math.hypot(m.x, m.z); a.order = { t: 'dir', x: m.x / L, z: m.z / L }; } a.path = []; break;
      case 'atk': { const u = this.unit(m.uid); if (u && u.alive && u.team !== a.team && this.vis[a.team].has(u.uid)) { a.channel = null; a.order = { t: 'atk', uid: m.uid }; a.pathAt = 0; } break; }
      case 'rest': if (a.channel?.what === 'rest') { a.channel = null; break; } if (a.channel || this.t - Math.max(a.combatAt, a.hurtAt) < 4 || !this.safe(a.x, a.z)) break; a.channel = { what: 'rest', end: this.t + 12, total: 12, id: 0, arg: 0 }; a.order = { t: 'none' }; a.path = []; break;
      case 'stop': a.order = { t: 'none' }; a.path = []; a.channel = null; break;
      case 'cast': if ('QWERDF'.includes(m.k)) { a.buf = null; if (!this.cast(a, m.k, m.x, m.z) && n(m.x) && n(m.z) && this.soonCast(a, m.k)) a.buf = { k: m.k, x: m.x, z: m.z, until: this.t + BUFFER }; } break;
      case 'use': { if (m.kind === 'stair') { const l = this.world.links[m.id]; if (l && this.world.floorAt(a.x, a.z) === l.from && this.rule === 'std') { a.channel = null; a.atkTarget = 0; a.order = { t: 'move', x: l.tx, z: l.tz }; a.path = this.world.through(a, l); } break; } const p = m.kind === 'box' ? this.usable(m.id) : this.world.stations[m.id]; if (p) { a.channel = null; a.order = { t: 'use', kind: m.kind, id: m.id }; a.path = this.world.path(a, p); } break; }
      case 'take': { const b = this.openBox(a); if (!b) break; const i = b.indexOf(m.m); if (i >= 0 && this.give(a, m.m, m.m >= 20)) { b.splice(i, 1); this.ev('take', a, { uid: a.uid, m: m.m }); } break; }
      case 'craftNext': { const id = this.nextCraft(a); if (id >= 0) this.command(a, { c: 'craft', id, tune: a.lo.tunes[ITEMS[id].slot] }); else { const i = this.nextComp(a); if (i >= 0) this.command(a, { c: 'comp', i }); } break; }
      case 'comp': if (this.canComp(a, m.i) && a.channel?.what !== 'craft') { this.keepWay(a); const T = 0.45 / (1 + this.ml(a, 'craft') * 0.05); a.channel = { what: 'craft', end: this.t + T, total: T, id: 1000 + m.i, arg: 0 }; a.order = { t: 'none' }; a.path = []; } break;
      case 'craft': if (this.canCraft(a, m.id) && !(a.channel?.what === 'craft')) { this.keepWay(a); const T = [0.4, 0.7, 1.4, 2.2][ITEMS[m.id].tier] / (1 + this.ml(a, 'craft') * 0.05); a.channel = { what: 'craft', end: this.t + T, total: T, id: m.id, arg: m.tune }; a.order = { t: 'none' }; a.path = []; } break;
      case 'make': { const c = D.CONSUMABLES[m.i]; if (c && c.mats.every(q => (a.bag.get(q) ?? 0) > 0) && a.cons[m.i] < 5) { c.mats.forEach(q => this.spend(a, q)); a.cons[m.i]++; this.xp(a, 14); this.train(a, 'craft', 0.6); this.ev('craft', a, { uid: a.uid, tier: 0, name: c.name }); } break; }
      case 'eat': if (a.cons[m.i] > 0) { a.cons[m.i]--; const k = (a.lo.sub === 3 ? 1.3 : 1) * (1 + this.ml(a, 'craft') * 0.02); if (m.i === 0) this.add(a, 'heal', 320 * k / 6, 6); if (m.i === 1) { this.add(a, 'heal', 260 * k / 6, 6); this.add(a, 'haste', 0.12, 6); } if (m.i === 2) this.add(a, 'heal', 460 * k / 8, 8); if (m.i >= 3 && m.i <= 5) { this.add(a, (['spice', 'sweet', 'broth'] as const)[m.i - 3], 1, 60); this.recalc(a); this.later(60.1, () => this.recalc(a)); }
        if (m.i === 7) this.zones.push({ id: this.uid++, look: 'trap', x: a.x, z: a.z, r: 1.3, until: this.t + 90, team: a.team, src: a.uid }); if (m.i === 6) this.zones.push({ id: this.uid++, look: 'oil', x: a.x, z: a.z, r: 3.6, until: this.t + 7, team: a.team, src: a.uid }); if (m.i === 8) this.zones.push({ id: this.uid++, look: 'ward', x: a.x, z: a.z, r: 1, until: this.t + 90, team: a.team, src: a.uid }); if (m.i === 9) this.add(a, 'smoke', 1, 2.5); if (m.i === 10) this.heal(a, 170 * k); if (m.i === 11) this.add(a, 'heal', 52 * k, 10); if (m.i === 12) { this.add(a, 'tick', 1, 45); this.recalc(a); this.later(45.1, () => this.recalc(a)); }
        if (m.i === 16) this.add(a, 'heal', 21 * k, 20); if (m.i === 17) a.candy = this.t + 60; if (m.i === 18) { this.ev('fxq', a, { l: 'shatter', r: 3.5 }); for (const u of this.foes(a.team)) if (dist(u, a) < 3.5 + u.radius) this.hit(a, u, 130, true); } if (m.i === 19) { this.ev('fxq', a, { l: 'frost', r: 3 }); for (const u of this.foes(a.team)) if (dist(u, a) < 3 + u.radius) this.add(u, 'root', 1, 0.7); } if (m.i === 13) { this.ev('volt', a, { r: 4.4 }); for (const u of this.foes(a.team)) if (dist(u, a) < 4.4 + u.radius) { this.hit(a, u, 90, true); this.add(u, 'slow', 0.45, 1.5); } } if (m.i === 14) { a.st = a.st.filter(q => q.k !== 'slow' && q.k !== 'root'); this.add(a, 'haste', 0.15, 3); } if (m.i === 15) for (const q of ['Q', 'W', 'E'] as const) a.cd[q] = Math.max(this.t, a.cd[q] - 3); this.ev('eat', a, { uid: a.uid, i: m.i }); } break;
      case 'break': { const e = a.equip[m.slot]; if (e && this.t - a.combatAt > 5) { const ms: number[] = []; for (let q = e.id; q >= 0; q = ITEMS[q].from) ms.push(...ITEMS[q].mats); this.rng.shuffle(ms).slice(0, Math.floor(ms.length / 2)).forEach(q => this.give(a, q, true)); a.equip[m.slot] = null; this.recalc(a); } break; }
      case 'up': if (a.pts > 0 && this.canUp(a, m.k)) { a.sk[m.k]++; a.pts--; } break;
      case 'good': { const g = D.GOODS[m.i]; if (!g || this.nearShop(a) < 0 || this.t < g.from * this.T.k || a.sec < g.cost) break; if (g.cons !== undefined) { if (a.cons[g.cons] + g.n > 5) break; a.cons[g.cons] += g.n; } else this.give(a, g.leg ? LEG_HEART : LEG_GLASS, true); a.sec -= g.cost; this.ev('bought', a, { uid: a.uid, i: m.i }); break; }
      case 'takeAll': { const b = this.openRef(a); if (b) this.lootStep(a, b.id, 1); break; }
      case 'buy': { const s = this.nearShop(a); if (s < 0 || !(m.m >= 0 && m.m < 20)) break; const c = this.price(a, m.m, this.world.stations[s].d); if (a.sec >= c && this.give(a, m.m)) { a.sec -= c; this.ev('take', a, { uid: a.uid, m: m.m }); } break; }
      case 'order': { const c = this.orderCost(a, m.m); if (this.rule !== 'std' || !Number.isInteger(m.m) || m.m < 0 || m.m >= 20 || a.sec < c || this.t < (a.orderAt ?? 0) || !this.safe(a.x, a.z)) break; a.sec -= c; a.orderAt = this.t + D.COURIER.cd; this.stat.orders++; const p = { x: a.x, z: a.z }; this.ev('order', p, { uid: a.uid, m: m.m });
        this.later(D.COURIER.wait - 3, () => this.tele(null, 'circle', p, 0, 0, 1.3, 3, 'parcel')); this.later(D.COURIER.wait, () => { this.zones.push({ id: this.uid++, look: 'bag', x: p.x, z: p.z, r: 1, until: this.t + 60, team: -1, src: a.uid, items: [m.m] }); this.ev('parcel', p, {}); this.noise(p, '소포 떨어지는 소리', -9); }); break; }
      case 'info': if (this.nearStation(a, 'tower') >= 0 && a.sec >= 40) { const e = this.actors.filter(x => x.alive && x.team !== a.team).sort((x, y) => dist(x, a) - dist(y, a))[0]; if (e) { a.sec -= 40; this.ev('feed', a, { s: `가장 가까운 적: ${DISTRICTS[districtAt(e.x, e.z)].name}`, team: a.team, mark: districtAt(e.x, e.z) }); } } break;
      case 'wind': { const key = `${this.phase}:${a.team}`, u = this.windBy.get(key) ?? 0; if (this.windOpen() && this.cands.includes(m.d) && this.nearStation(a, 'tower') >= 0 && a.sec >= 20 && u < 60) { a.sec -= 20; this.windBy.set(key, u + 20); this.wind.set(m.d, (this.wind.get(m.d) ?? 0) + 20); this.stat.winds++; this.ev('wind', a, { d: m.d, all: 1 }); } break; }
      case 'tram': { const s = this.nearStation(a, 'tram'); if (s >= 0 && D.TRAMS.includes(m.d) && m.d !== this.world.stations[s].d && !this.frozen[m.d] && this.t - a.combatAt > 5 && this.t >= (a.tramAt ?? 0)) { const T = a.lo.sub === 2 ? 1.5 : 3; a.channel = { what: 'tram', end: this.t + T, total: T, id: s, arg: m.d }; a.order = { t: 'none' }; a.path = []; const p = this.world.stations.find(x => x.kind === 'tram' && x.d === m.d)!; this.ev('trambell', p, {}); this.noise(p, '전차 종소리', -9, 32); } break; }
      case 'scope': if (this.nearStation(a, 'scope') >= 0 && DISTRICTS[m.d]) { const s = this.nearStation(a, 'scope'); if (this.stationCd[s] <= this.t) { this.stationCd[s] = this.t + 45; a.peek = { d: m.d, until: this.t + 5 }; } } break;
      case 'revive': { const u = this.actors.find(x => x.uid === m.uid); if (this.size > 1 && u && !u.alive && u.team === a.team && this.t < this.T.revive && this.nearStation(a, 'tower') >= 0 && a.sec >= this.reviveCost(a.team)) { a.channel = { what: 'revive', end: this.t + 3, total: 3, id: 0, arg: u.uid }; a.order = { t: 'none' }; a.path = []; } break; }
      case 'reward': if (a.reward) this.claim(a, m.i); break;
      case 'give': { const u = this.actors.find(x => x.uid === m.uid); if (u && u.alive && u.team === a.team && dist(u, a) < 8 && (a.bag.get(m.m) ?? 0) > 0) { this.spend(a, m.m); this.give(u, m.m, true); this.ev('gift', u, { m: m.m, uid: u.uid }); } break; }
    }
  }
  canUp(a: Actor, k: 'Q' | 'W' | 'E' | 'R') { return k === 'R' ? a.sk.R < 3 && a.level >= [6, 11, 16][a.sk.R] : a.sk[k] < 5 && a.sk[k] < Math.ceil(a.level / 2); }
  usable(id: number): Vec | undefined { return id < 100000 ? this.world.boxes[id] : this.zones.find(z => z.id === id - 100000); }
  /** 손이 닿는 열린 보관함. 바닥 가방은 k 가 -1 */
  openRef(a: Actor): { items: number[]; id: number; k: number } | null { let best: { items: number[]; id: number; k: number } | null = null, bd = 3.4; this.world.boxes.forEach((b, i) => { const q = dist(a, b); if (q < bd && this.boxes[i].opened && this.boxes[i].items.length && this.reachIn(a, b)) { bd = q; best = { items: this.boxes[i].items, id: i, k: b.k }; } }); for (const z of this.zones) if (z.look === 'bag' && z.used && z.items!.length && dist(a, z) < bd) { bd = dist(a, z); best = { items: z.items!, id: 100000 + z.id, k: -1 }; } return best; }
  openBox(a: Actor): number[] | null { return this.openRef(a)?.items ?? null; }
  /** 벽 너머의 물건에는 손이 닿지 않는다 */
  private reachIn(a: Vec, b: Vec) { return this.world.hallAt(a.x, a.z) === this.world.hallAt(b.x, b.z) && this.world.clear(a.x, a.z, b.x, b.z, 'see'); }
  /** 자동으로 줍기: 하나에 0.55초. all 이면 남은 것까지 모두, 아니면 제작에 필요한 재료와 부품, 모자란 소모품만 */
  private pickNext(a: Actor, items: number[], all: number) { const need = this.need(a), room = this.bagCount(a) < 24, can = (m: number) => m >= D.CONS_AT ? a.cons[m - D.CONS_AT] < (all ? 5 : 2) : need.has(m) || (m >= 20 && (m < D.COMP || all)) || (!!all && room); let b = -1, bv = 0; items.forEach((m, i) => { if (!can(m)) return; const v = need.has(m) ? 4 : m >= D.CONS_AT ? 2 : m >= 20 ? 3 : 1; if (v > bv) { bv = v; b = i; } }); return b; }
  private lootItems(id: number) { return id >= 100000 ? this.zones.find(z => z.id === id - 100000)?.items ?? null : this.boxes[id]?.items ?? null; }
  lootStep(a: Actor, id: number, all: number) { const l = this.lootItems(id); if (!l?.length || this.pickNext(a, l, all) < 0) return; const T = D.LOOT_STEP * (a.lo.sub === 0 ? 0.6 : 1) * (1 - this.ml(a, 'gather') * 0.04); a.channel = { what: 'loot', end: this.t + T, total: T, id, arg: all }; a.order = { t: 'none' }; a.path = []; }
  private claim(a: Actor, i: number) {
    const r = a.reward; if (!r || !r.opts[i]) return; a.reward = null; this.stat.objs++; const mates = this.actors.filter(x => x.team === a.team && x.alive);
    if (r.kind === 'task') { if (i === 0) { const l = [...this.need(a).keys()].filter(m => m < 20).sort((x, y) => y - x); for (let q = 0; q < 3; q++) this.give(a, l[q] ?? this.rng.int(20), true); } if (i === 1) for (const m of mates) m.sec += 40; if (i === 2) for (const m of mates) this.add(m, 'boon', 1, 75); this.stat.objs--; }
    if (r.kind === 'supply') { if (i === 0) { const l = [...this.need(a).keys()].filter(m => m < 20).sort((x, y) => y - x); for (let q = 0; q < 3; q++) this.give(a, l[q] ?? this.rng.int(20), true); } if (i === 1) a.sec += 60; if (i === 2) { a.cons[0] += 2; a.cons[8]++; } }
    if (r.kind === 'rift') { if (i === 0) this.give(a, LEG_GLASS, true); if (i === 1) a.sec += 80; if (i === 2) { const c = new Map<number, number>(); for (const x of this.actors) if (x.alive && x.team !== a.team) { const q = districtAt(x.x, x.z); c.set(q, (c.get(q) ?? 0) + 1); } this.ev('scan', a, { team: a.team, list: [...c] }); } }
    if (r.kind === 'giant') { if (i === 0) this.give(a, LEG_HEART, true); else for (const m of mates) { m.lineBonus += 220; this.recalc(m); } }
    if (r.kind === 'keeper') { if (i === 0) this.give(a, LEG_HEART, true); else for (const m of mates) { this.giveShield(m, 200 + m.maxHp * 0.25, 45); m.sec += 40; } }
    if (r.kind === 'tide') { if (i === 0) this.give(a, LEG_GLASS, true); else for (const m of mates) { m.gauge = 0; m.hp = m.maxHp; m.cons[2] = Math.min(5, m.cons[2] + 2); this.add(m, 'boon', 1, 60); } }
    if (r.kind === 'warden') { if (i === 0) this.give(a, LEG_HEART, true); if (i === 1) this.give(a, LEG_GLASS, true); if (i === 2) for (const m of mates) this.add(m, 'boon', 1, 90); }
  }
  // ───────── 틱
  step() {
    if (this.over) return; this.t = ++this.tick * DT; const t = this.t;
    for (let i = 0; i < this.jobs.length; i++) if (this.jobs[i].at <= t) { const j = this.jobs[i]; this.jobs.splice(i--, 1); j.fn(); }
    if (this.size > 1 && t >= this.T.revive && t - DT < this.T.revive) this.ev('norevive', { x: 0, z: 0 }, { all: 1 });
    this.downStep(); if (this.rule === 'std') { this.freezeStep(); this.objStep(); } else modeStep(this); extraStep(this); this.tramStep();
    if (this.tick % 3 === 0) this.visionStep();
    const turn = this.tick % 2 ? this.actors : this.actors.slice().reverse(); // 먼저 움직이는 쪽이 유리하지 않게 순서를 번갈아 바꾼다
    if (this.warns.length) this.warns = this.warns.filter(q => q.hit > this.t);
    for (const a of turn) if (a.bot && a.alive) think(this, a);
    for (const a of turn) this.actorStep(a);
    for (const b of this.beasts) this.beastStep(b);
    this.projStep(); this.zoneStep();
    // 해가 뜨면 열린 상자가 다시 차고, 밤에는 짐승이 '초'를 더 떨어뜨린다
    if (this.tick % 300 === 0) this.wanted = this.rule === 'std' ? this.actors.filter(a => a.alive && a.streak >= D.WANTED).sort((x, y) => y.streak - x.streak).slice(0, 3).map(a => ({ u: a.uid, n: a.name, d: districtAt(a.x, a.z), k: a.streak, tm: a.team })) : [];
    if (this.rule === 'std') { this.weatherStep(); const d = this.day; if (d.i !== this.dayWas) { this.dayWas = d.i; this.ev('sky', { x: 0, z: 0 }, { all: 1, n: d.n, night: d.night ? 1 : 0 }); if (d.n >= 2) this.denSpawn(); if (!d.night) this.boxes.forEach((b, i) => { if (b.opened && !this.frozen[this.world.boxes[i].d]) { b.items = this.roll(this.world.boxes[i]); b.at = 0; b.opened = false; } }); } }
    if (this.tick % 20 === 0) { this.beasts = this.beasts.filter(b => b.alive || b.camp >= 0); this.boxes.forEach((b, i) => { if (b.at && b.at <= t && !this.frozen[this.world.boxes[i].d]) { b.items = this.roll(this.world.boxes[i]); b.at = 0; b.opened = false; } }); this.prints = this.prints.filter(p => p.until > t); }
    this.endStep();
  }
  safe(x: number, z: number) { if (z > 176) { const q = surfOf({ x, z }); x = q.x; z = q.z; } if (this.dark) return this.lamps.some(l => Math.hypot(x - l.x, z - l.z) <= l.r); if (this.ring && Math.hypot(x - this.ring.x, z - this.ring.z) > this.ring.r) return false; return !this.frozen[districtAt(x, z)]; }
  private freezeStep() {
    const T = this.T.freeze[this.phase], t = this.t;
    if (T !== undefined) {
      if (!this.cands.length && t >= T - this.T.cand) { const open = [...Array(13).keys()].filter(d => !this.frozen[d]); this.cands = open.length <= 3 ? open : this.rng.shuffle(open.filter(d => d !== CENTER || this.phase >= 2)).slice(0, 3); this.wind.clear(); this.ev('cands', { x: 0, z: 0 }, { all: 1, list: this.cands }); }
      if (t >= T) { const o = this.rng.shuffle(this.cands.slice()).sort((a, b) => (this.wind.get(b) ?? 0) - (this.wind.get(a) ?? 0)); const save = o[0];
        for (const d of o.slice(1)) { this.frozen[d] = true; const spots = this.rng.shuffle(this.world.boxes.map((b, i) => ({ ...b, i })).filter(b => b.d === d && b.fl < 0)).slice(0, 2); for (const s of spots) this.zones.push({ id: this.uid++, look: 'chest', x: s.x + 1.5, z: s.z, r: 1, until: 1e9, team: -1, src: 0 }); }
        for (const b of this.beasts) if (b.camp >= 0 && this.frozen[districtAt(b.home.x, b.home.z)]) { b.alive = false; b.reviveAt = 0; } for (const q of this.dens) if (this.frozen[q.d]) for (const b of this.beasts) if (q.uids.includes(b.uid)) b.alive = false; this.dens = this.dens.filter(q => !this.frozen[q.d]);
        this.ev('freeze', { x: 0, z: 0 }, { all: 1, list: o.slice(1), save }); this.cands = []; this.phase++; if (this.phase === this.T.freeze.length) { this.final = save; const c = save === CENTER ? { x: 0, z: 13 } : districtCenter(save); for (const k of [-1, 1]) { const p = this.world.nearestOpen({ x: c.x + k * 12, z: c.z + k * 4 }); this.zones.push({ id: this.uid++, look: 'pad', x: p.x, z: p.z, r: 2.2, until: 1e9, team: -1, src: 0, ready: t + 20 * this.T.k }); } } }
    }
    if (this.final >= 0) this.lampStep();
  }
  /** 등불 자리: 마지막 구역에서 걸어갈 만하고, 둘레가 트였고, 서로 떨어진 곳 */
  private lampSpots() {
    const c = this.final === CENTER ? { x: 0, z: 13 } : districtCenter(this.final), pick: Vec[] = [];
    const roomy = (p: Vec) => { let n = 0; for (const r of [5, 10, 15]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; if (this.world.openAt(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r)) n++; } return n / 36; };
    for (let n = 0; n < 2; n++) { let best: Vec | null = null, bv = -1e9; for (let i = 0; i < 70; i++) { const a = this.rng.range(0, 6.283), r = this.rng.range(n ? 26 : 6, 62), p = { x: c.x + Math.sin(a) * r, z: c.z + Math.cos(a) * r }; if (landAt(p.x, p.z) < 12 || !this.world.openAt(p.x, p.z) || this.world.hallAt(p.x, p.z, 2) >= 0) continue; const gap = n ? dist(p, pick[0]) : 44; if (gap < 36 || gap > 62) continue; const v = roomy(p) * 3 + this.rng.next(); if (v > bv) { bv = v; best = p; } } pick.push(best ?? this.world.nearestOpen({ x: c.x + (n ? 40 : 0) * (c.x > 0 ? -1 : 1), z: c.z })); }
    return pick;
  }
  /** 마지막 등불: 자리 예고, 온 도시 정지, 꺼질 등불 예고, 하나만 남기, 불빛이 사그라들기 */
  private lampStep() {
    const t = this.t, k = this.T.k, S = this.T.shrink, L = D.LAMPS;
    if (!this.lamps.length && t >= S - L.warn * k) { this.lamps = this.lampSpots().map(p => ({ x: p.x, z: p.z, r: L.r, dim: false, fed: 0, by: -1, run: 0 })); this.ev('lamps', this.lamps[0], { all: 1, n: Math.round(S - t) }); }
    if (!this.dark && t >= S) { this.dark = true; this.frozen.fill(true); for (const b of this.beasts) { b.alive = false; b.reviveAt = 0; } this.dens = []; this.ev('blackout', { x: 0, z: 0 }, { all: 1 }); }
    if (!this.dark) return; for (const l of this.lamps) this.tend(l);
    if (this.lamps.length > 1 && !this.lamps.some(l => l.dim) && t >= S + L.judge * k) { const [p, q] = this.lamps, l = Math.abs(p.fed - q.fed) < 1 ? this.rng.pick(this.lamps) : p.fed < q.fed ? p : q; l.dim = true; this.ev('lampdim', l, { all: 1, n: Math.round((L.out - L.judge) * k) }); }
    if (this.lamps.length > 1 && t >= S + L.out * k) { const l = this.lamps.find(q => q.dim)!; this.lamps = this.lamps.filter(q => q !== l); this.ev('lampout', l, { all: 1 }); }
    if (this.lamps.length === 1) { const l = this.lamps[0], a = S + L.last * k; l.r = L.r * (1 - Math.max(0, Math.min(1, (t - a) / (this.T.end - a)))); this.ring = { x: l.x, z: l.z, r: l.r }; }
  }
  /** 불씨 돌보기: 한 팀만 등불 곁에 서면 불씨가 자란다. 8초를 이어서 돌보면 불빛 안의 팀원이 회복한다 */
  private tend(l: Sim['lamps'][number]) {
    const T = new Set(this.actors.filter(a => a.alive && !a.down && dist(a, l) < D.LAMPS.tend).map(a => a.team)), by = T.size > 1 ? -2 : T.size ? [...T][0] : -1; if (by !== l.by) { l.by = by; l.run = 0; } if (by < 0) return;
    l.fed += DT; l.run += DT; if (l.run < D.LAMPS.feed) return; l.run = 0; for (const a of this.actors) if (a.alive && !a.down && a.team === by && dist(a, l) < l.r) { this.heal(a, a.maxHp * 0.08); a.gauge = Math.max(0, a.gauge - 15); } this.ev('lampfed', l, { team: by });
  }
  /** 이 사람이 가야 할 불빛: 꺼질 등불은 빼고 가까운 곳 */
  haven(a: Vec) { if (!this.lamps.length || (!this.dark && this.t < this.T.shrink - 22 * this.T.k)) return this.ring; const q = surfOf(a as Actor); const near = this.lamps.filter(l => !l.dim).sort((x, y) => dist(x, q) - dist(y, q)); /* 팀마다 등불을 나눠 고른다. 이미 불빛 안이면 머문다 */ const want = this.lamps[('team' in a ? (a as Actor).team : 0) % this.lamps.length]; return near.length > 1 && dist(near[0], q) > near[0].r && dist(want, q) < dist(near[0], q) + 40 ? want : near[0] ?? this.ring; }
  private objStep() {
    for (const o of this.objs) {
      if (o.state === 'done') continue; const t = this.t;
      if (o.d < 0 && t >= o.at - 60 * this.T.k) { if (this.dark) { o.state = 'done'; continue; } const open = [...Array(13).keys()].filter(d => !this.frozen[d] && !this.cands.includes(d)); o.d = this.rng.pick(open.filter(d => !this.objs.some(q => q !== o && q.d === d && q.state !== 'done'))) ?? this.rng.pick(open); const p = this.world.objectives.find(q => q.d === o.d)!; o.x = p.x; o.z = p.z; this.ev('objsoon', o, { all: 1, kind: o.kind, d: o.d }); }
      if (o.kind === 'star' && o.state === 'soon' && o.d >= 0 && t >= o.at - 2 && t - DT < o.at - 2) this.tele(null, 'circle', o, 0, 0, 5, 2, 'star');
      if (o.state === 'soon' && t >= o.at) { if (o.kind === 'willow' || o.kind === 'star') { o.state = 'pick'; o.uid = this.uid++; this.zones.push({ id: o.uid, look: o.kind, x: o.x, z: o.z, r: 1, until: 1e9, team: -1, src: 0, items: new Array(o.kind === 'star' ? 1 : 3).fill(0) }); if (o.kind === 'star') { this.ev('slam', o, { r: 5 }); this.ev('meteor', o, { all: 1 }); for (const a of this.actors) if (a.alive && dist(a, o) < 5) this.hit(null, a, 180, true, 'heavy'); } } else if (o.kind === 'rift' || o.kind === 'supply') o.state = 'ring'; else { o.uid = this.spawnBeast({ giant: 3, warden: 4, keeper: 6, tide: 7 }[o.kind as 'giant'], o).uid; o.state = 'beast'; } this.ev('objup', o, { all: 1, kind: o.kind }); }
      if (o.d >= 0 && t > o.at && this.frozen[o.d]) { o.state = 'done'; const b = this.beasts.find(x => x.uid === o.uid); if (b) b.alive = false; this.zones = this.zones.filter(z => z.id !== o.uid); continue; }
      if (o.state === 'pick') { const z = this.zones.find(q => q.id === o.uid); o.prog = z?.items?.length ?? 0; o.need = o.kind === 'star' ? 1 : 3; if (!o.prog) o.state = 'done'; continue; }
      if (o.state === 'ring') { const R = 6, inn = new Set<number>(); for (const a of this.actors) if (a.alive && !a.down && dist(a, o) < R) inn.add(a.team); o.contested = inn.size > 1;
        if (inn.size === 1) { const q = [...inn][0]; if (o.team !== q) { o.prog -= DT * 2; if (o.prog <= 0) { o.prog = 0; o.team = q; } } else o.prog += DT; } else if (!inn.size) o.prog = Math.max(0, o.prog - DT * 0.5);
        if (o.prog >= o.need) { o.state = 'done'; const c = this.actors.filter(a => a.alive && !a.down && a.team === o.team && dist(a, o) < R).sort((a, b) => +b.human - +a.human || dist(a, o) - dist(b, o))[0]; const opts = o.kind === 'supply' ? ['필요한 재료 3개', '60초', '약초 떡 2개와 감시 인형'] : o.kind === 'rift' ? ['균열 유리 (전설 재료)', '80초', '살아 있는 적 위치 파악'] : o.kind === 'giant' ? ['거수의 심장 (전설 재료)', '팀 전체 최대 체력 +220'] : o.kind === 'keeper' ? ['거수의 심장 (전설 재료)', '팀 전체 보호막 45초, 각자 40초'] : o.kind === 'tide' ? ['균열 유리 (전설 재료)', '팀 전체 완전 회복, 강화 60초'] : ['거수의 심장', '균열 유리', '팀 강화 90초'];
          c.reward = { opts, kind: o.kind, until: t + 15 }; for (const a of this.actors) if (a.team === o.team) this.xp(a, 120); this.ev('objdone', o, { all: 1, kind: o.kind, name: c.name }); if (c.bot) { const need = this.need(c); this.later(0.5, () => this.claim(c, o.kind === 'supply' ? (need.size ? 0 : 2) : o.kind === 'rift' ? (need.has(LEG_GLASS) ? 0 : 1) : o.kind === 'giant' || o.kind === 'keeper' ? (need.has(LEG_HEART) ? 0 : 1) : o.kind === 'tide' ? (need.has(LEG_GLASS) ? 0 : 1) : need.has(LEG_HEART) ? 0 : need.has(LEG_GLASS) ? 1 : 2)); } } }
    }
    for (const a of this.actors) if (a.reward && a.reward.until < this.t) this.claim(a, 0);
  }
  private tramStep() { this.trams.a = this.t * 0.35; const L = TRAM_LINE, r = 31 + Math.sin(this.trams.a) * 19; this.trams.x = L.from.x + L.dx * r; this.trams.z = L.from.z + L.dz * r; for (const u of [...this.actors, ...this.beasts]) if (u.alive && this.inTram(u, u.radius)) { const side = (u.x - this.trams.x) * -L.dz + (u.z - this.trams.z) * L.dx >= 0 ? 1 : -1; this.world.move(u, -L.dz * side * 0.5, L.dx * side * 0.5); } }
  inTram(p: Vec, pad: number) { const L = TRAM_LINE, dx = p.x - this.trams.x, dz = p.z - this.trams.z; return Math.abs(dx * L.dx + dz * L.dz) < 3.6 + pad && Math.abs(dx * -L.dz + dz * L.dx) < 1.2 + pad; }
  steam() { return this.t % 20 < 5; }
  viewRange(a: Vec & { lo?: Loadout }) { const d = districtAt(a.x, a.z); if (d === 6 && this.steam()) return 6; const dark = this.rule === 'std' && this.day.night ? 2 : 0; return (a as Actor).down ? 8 : VISION - dark - (this.wx === 2 ? 3 : 0) - (inHappen(this, 'dark', d) ? 6 : 0) - ((a as Actor).channel?.what === 'rest' ? 3 : 0) - ((a as Actor).st && this.has(a as Actor, 'ash') ? 7 : 0) + (a.lo?.core === 10 ? 1 : 0) + (d === 9 ? 5 : 0) + (a.lo?.sub === 1 ? 1.5 : 0); }
  bushAt(p: Vec) { for (let i = 0; i < this.world.bushes.length; i++) { const b = this.world.bushes[i]; if (Math.hypot(b.x - p.x, b.z - p.z) < b.r) return i; } return -1; }
  sees(eye: Vec, r: number, u: Unit, uBush: number, eBush: number) { const q = dist(eye, u); if (q > r) return false; if (q > 3 && ((uBush >= 0 && uBush !== eBush) || this.has(u, 'smoke'))) return false; return this.world.clear(eye.x, eye.z, u.x, u.z, 'see'); }
  private visionStep() {
    const us: Unit[] = [...this.actors.filter(a => a.alive), ...this.beasts.filter(b => b.alive)], ub = us.map(u => u.kind === 'actor' ? this.bushAt(u) : -1), idx = new Map(us.map((u, i) => [u.uid, i]));
    for (const tm of this.teams) { const s = this.vis[tm.id]; s.clear(); if (!tm.alive) continue; const eyes: { p: Vec; r: number; b: number }[] = [];
      for (const a of this.actors) if (a.alive && a.team === tm.id) { eyes.push({ p: a, r: this.viewRange(a), b: ub[idx.get(a.uid)!] }); if (a.peek) { if (a.peek.until < this.t) a.peek = null; else for (const u of us) if (districtAt(u.x, u.z) === a.peek.d) s.add(u.uid); } }
      for (const z of this.zones) if ((z.look === 'ward' || z.look === 'kite' || z.look === 'point' || z.look === 'beacon' || z.look === 'pole' || z.look === 'circling' || z.look === 'candle' || z.look === 'looking') && z.team === tm.id) eyes.push({ p: z, r: z.see ?? 11, b: -1 });
      us.forEach((u, i) => { if (u.team === tm.id || this.has(u, 'reveal') || eyes.some(e => this.sees(e.p, e.r, u, ub[i], e.b))) s.add(u.uid); }); }
  }
  private actorStep(a: Actor) {
    const t = this.t; if (!a.alive) { if (a.reviveAt && t >= a.reviveAt) { const open = [...Array(13).keys()].filter(d => !this.frozen[d] && !this.cands.includes(d)); this.revive(a, districtCenter(this.rng.pick(open))); } return; }
    if (a.st.length && this.tick % 10 === 0) a.st = a.st.filter(s => s.until > t);
    if (!a.down) { a.sec += DT; this.xp(a, DT * 1.9 / this.T.k); if (a.fork < 0 && a.level >= D.FORK_LEVEL && a.bot) a.fork = this.rng.int(6); }
    for (const k of ['R', 'Q', 'E', 'W'] as const) if (a.pts > 0 && (a.autoUp || a.bot) && this.canUp(a, k)) { const first = (['Q', 'W', 'E'] as const).find(q => !a.sk[q] && this.canUp(a, q)); const kk = k !== 'R' && first ? first : k; a.sk[kk]++; a.pts--; }
    for (const s of a.st) if (s.k === 'heal' && s.until > t) this.heal(a, s.v * DT); if (!a.down && t - Math.max(a.combatAt, a.hurtAt) > 6) this.heal(a, a.maxHp * 0.022 * DT);
    // 정지 게이지
    if (!this.safe(a.x, a.z)) { a.gauge += (this.ring ? 9 : this.dark ? 5 : 4) * (a.lo.core === 5 ? 0.75 : 1) * DT; if (a.gauge >= 100) { a.gauge = 100; this.kill(a, null); return; } } else a.gauge = Math.max(0, a.gauge - 2 * DT);
    if (this.tick % 4 === 0) { a.hist.push({ x: a.x, z: a.z }); if (a.hist.length > 10) a.hist.shift(); }
    if (a.pres && t - (a.presAt ?? 0) > 6) a.pres = 0;
    if (a.heat && t - Math.max(a.combatAt, a.hurtAt) > 3) a.heat = Math.max(0, a.heat - 22 * DT);
    if (a.dash) { const s = Math.min(a.dash.left, a.dash.sp * DT); const n = Math.ceil(s / 0.4); let stop = false; for (let i = 0; i < n && !stop; i++) { const ox = a.x, oz = a.z; if (a.dash.ghost) { a.x += a.dash.dx * s / n; a.z += a.dash.dz * s / n; } else this.world.move(a, a.dash.dx * s / n, a.dash.dz * s / n); if (Math.hypot(a.x - ox, a.z - oz) < 0.02) stop = true; if (a.dash.touch) for (const u of this.foes(a.team)) if (!a.dash.hits.has(u.uid) && dist(u, a) < 1 + u.radius) { a.dash.hits.add(u.uid); if (a.dash.touch(u)) { stop = true; break; } } } a.dash.left -= s; if (stop || a.dash.left <= 0.01) { if (a.dash.ghost) Object.assign(a, this.world.nearestOpen(a)); a.dash = null; } return; }
    if (this.has(a, 'stun')) return;
    if (a.buf) { const b = a.buf; if (t > b.until) a.buf = null; else if (a.cd[b.k] <= t) { a.buf = null; this.cast(a, b.k, b.x, b.z); if (a.dash) return; } }
    if (a.channel?.what === 'rest') { if (a.channel.end - t < 11) this.heal(a, a.maxHp * 0.055 * DT); if (a.hp >= a.maxHp || !this.safe(a.x, a.z)) { a.channel = null; return; } }
    if (a.channel) { if (t >= a.channel.end) { const c = a.channel; a.channel = null; this.finish(a, c); } return; }
    this.moveStep(a);
  }
  /** 제작하느라 멈추기 전에 가던 곳. 다 만들면 다시 그리로 간다 */
  private keepWay(a: Actor) { a.resume = !a.bot && (a.order.t === 'move' || a.order.t === 'amove') && a.path.length ? { x: a.order.x, z: a.order.z } : null; }
  private finish(a: Actor, c: Channel) {
    if (c.what === 'craft' && a.resume) { const q = a.resume; a.resume = null; this.command(a, { c: 'move', x: q.x, z: q.z }); }
    if (c.what === 'craft' && c.id >= 1000) { const i = c.id - 1000; if (this.canComp(a, i)) { for (const m of D.COMPS[i].mats) this.spend(a, m); this.give(a, D.COMP + i, true); taskHit(this, a, 'comp'); this.xp(a, 10); this.train(a, 'craft', 0.5); this.ev('craft', a, { uid: a.uid, tier: -1, name: D.COMPS[i].name }); } } else if (c.what === 'craft') this.finishCraft(a, c.id, c.arg);
    if (c.what === 'box') { const z = c.id >= 100000 ? this.zones.find(q => q.id === c.id - 100000) : null; if (c.id >= 100000) { if (z) { z.used = true; this.ev('open', z, { uid: a.uid, ck: -1 }); if (a.autoLoot || a.bot) this.lootStep(a, c.id, 0); } return; } const b = this.boxes[c.id]; if (!b.opened) { taskHit(this, a, 'box'); b.opened = true; b.at = this.t + 150; this.xp(a, 24); a.sec += 2; this.train(a, 'gather', 1); } this.ev('open', a, { uid: a.uid, id: c.id, ck: this.world.boxes[c.id].k }); if (a.autoLoot || a.bot) this.lootStep(a, c.id, 0); }
    if (c.what === 'loot') { const l = this.lootItems(c.id), i = l ? this.pickNext(a, l, c.arg) : -1; if (!l || i < 0) return; const m = l[i]; if (this.give(a, m, m >= 20 || this.need(a).has(m))) { l.splice(i, 1); this.ev('take', a, { uid: a.uid, m }); this.lootStep(a, c.id, c.arg); } return; }
    if (c.what === 'chest') { const z = this.zones.find(q => q.id === c.id - 100000); if (!z) return; this.zones = this.zones.filter(q => q !== z); a.sec += 30; const need = [...this.need(a).keys()].filter(m => m < 20).sort((x, y) => y - x); this.give(a, need[0] ?? this.rng.int(20), true); this.stat.chests++; this.ev('open', a, { uid: a.uid }); }
    if (c.what === 'fruit' || c.what === 'star') { const z = this.zones.find(q => q.id === c.id - 100000); if (!z?.items?.length) return; z.items.pop(); const need = this.need(a); this.stat.objs++;
      if (c.what === 'star') { this.give(a, need.has(LEG_GLASS) || !need.has(LEG_HEART) ? LEG_GLASS : LEG_HEART, true); a.sec += 30; this.ev('feed', a, { s: `${a.name}, 별똥 조각을 주웠습니다`, all: 1 }); this.ev('take', a, { uid: a.uid, m: need.has(LEG_GLASS) || !need.has(LEG_HEART) ? LEG_GLASS : LEG_HEART }); }
      else { const st = this.steps(a).filter(m => m >= D.COMP && !(a.bag.get(m)! > 0)), raw = [...need.keys()].filter(m => m < 20).sort((x, y) => y - x), m = st[0] ?? raw[0] ?? D.COMP + this.rng.int(D.COMPS.length); this.give(a, m, true); this.ev('take', a, { uid: a.uid, m }); this.heal(a, a.maxHp * 0.12); }
      this.ev('gathered', a, { uid: a.uid, kind: c.what }); this.xp(a, c.what === 'star' ? 140 : 60); this.ev('open', a, { uid: a.uid }); if (!z.items.length) z.until = 0; return; }
    if (c.what === 'tram') { const p = this.world.stations.find(s => s.kind === 'tram' && s.d === c.arg)!; if (this.frozen[c.arg]) return; const o = this.world.nearestOpen({ x: p.x, z: p.z + 2.4 }); this.ev('blink', a); a.x = o.x; a.z = o.z; a.hist = []; a.tramAt = this.t + D.TRAM_CD; this.ev('blink', a); }
    if (c.what === 'revive') { const u = this.actors.find(x => x.uid === c.arg), cost = this.reviveCost(a.team); if (u && !u.alive && a.sec >= cost && this.t < this.T.revive) { a.sec -= cost; this.teams[a.team].revives++; this.stat.revives++; this.revive(u, a); } }
    if (c.what === 'rescue') { const u = this.actors.find(x => x.uid === c.arg); if (u?.alive && u.down) { u.down = 0; u.hp = u.maxHp * 0.35; u.helper = 0; this.giveShield(u, 60 + u.maxHp * 0.1, 3); this.stat.rescues++; this.xp(a, 40); this.ev('rescued', u, { uid: u.uid, s: u.name, by: a.name }); } }
    if (c.what === 'gather') { const s = this.world.stations[c.id]; if (this.stationCd[c.id] > this.t || this.frozen[s.d]) return; this.stationCd[c.id] = this.t + (s.kind === 'pot' ? D.POT_CD : D.WEIR_CD); this.stat.gathers++; taskHit(this, a, 'herb'); this.train(a, 'gather', 2); this.xp(a, 25);
      if (s.kind === 'pot') { a.cons[0] = Math.min(5, a.cons[0] + 1); this.ev('herb', a, { uid: a.uid }); } else { const need = [...this.need(a).keys()].filter(m => m < 20 && !D.isRareMat(m)), m = need.length ? this.rng.pick(need) : this.rng.pick(DISTRICTS[s.d].mats); a.sec += 8; if (this.give(a, m, true)) this.ev('take', a, { uid: a.uid, m }); } return; }
    if (c.what === 'station') { const s = this.world.stations[c.id]; if (this.stationCd[c.id] > this.t) return; if (s.kind === 'watch') { this.zones = this.zones.filter(z => z.st !== c.id); this.zones.push({ id: this.uid++, look: 'ward', x: s.x, z: s.z, r: 1, until: this.t + D.WATCH_TIME, team: a.team, src: a.uid, see: D.WATCH_R, st: c.id }); this.stationCd[c.id] = this.t + 8; taskHit(this, a, 'lamp'); this.ev('watch', s, { uid: a.uid, team: a.team, d: s.d }); this.xp(a, 15); } if (s.kind === 'bell') { this.stationCd[c.id] = this.t + 60; this.ev('bigbell', s, { all: 1 }); for (const u of this.actors) if (u.alive && (u === a || (u.team !== a.team && dist(u, s) < 38))) this.add(u, 'reveal', 1, 3); } if (s.kind === 'decoy') { this.stationCd[c.id] = this.t + 50; const b = this.spawnBeast(5, a); b.team = a.team; b.owner = a.uid; b.endAt = this.t + 10; b.dir = a.dir; b.maxHp = a.maxHp; b.hp = a.hp; } }
  }
  private moveStep(a: Actor) {
    const t = this.t, o = a.order, sp = this.speed(a), rooted = this.has(a, 'root'); let go: Vec | null = null; if (a.down && o.t !== 'dir' && o.t !== 'move') { a.order = { t: 'none' }; return; }
    const swing = (u: Unit) => { a.dir = Math.atan2(u.x - a.x, u.z - a.z); if (t < a.atkAt) return; const c = CHARS[a.lo.char]; a.atkAt = t + 1 / Math.min(2.2, c.as * (1 + a.stats.as + this.val(a, 'swift') + (a.heat ?? 0) * 0.004 + beats(this, a) * 0.07)); this.ev('swing', a, { uid: a.uid, tu: u.uid }); if (a.combo.uid !== u.uid) a.combo = { uid: u.uid, n: 0 }; const fourth = ++a.combo.n % 4 === 0 && a.lo.core === 8;
      let dm = a.stats.atk; if (a.lo.char === 1) dm *= 0.92 + 0.25 * Math.min(1, dist(a, u) / 10);
      const land = (v: Unit) => { let x = dm + (fourth ? 30 + a.level * 6 : 0); if (a.lo.char === 2 && (v.threads.get(a.uid) ?? 0) > this.t && this.t > a.threadHit + 0.6) { a.threadHit = this.t; x += 14 + a.level * 4 + a.stats.atk * 0.2; if (v.kind === 'actor') this.heal(a, a.maxHp * 0.028); } this.hit(a, v, x, false, c.range > 5 ? 'light' : 'hit'); if (a.lo.char === 3) this.warm(a, 8); beat(this, a, 'b'); if (a.lo.char > 39) basicFifty(this, a, v); else if (a.lo.char > 29) basicTri(this, a, v); else if (a.lo.char > 19) basicTen(this, a, v); else if (a.lo.char > 11) basicEight(this, a, v); const pk = this.perk(a); if (pk === 'chill' && v.alive) this.add(v, 'slow', 0.2, 1); if (pk === 'splash') { this.ev('splash', v, { uid: a.uid }); for (const o of [...this.foes(a.team)]) if (o !== v && dist(o, v) < 2.6 + o.radius) this.hit(a, o, x * 0.35, false, 'light'); } };
      if (c.range > 5) this.shoot(a, a.dir, { sp: 34, range: 99, r: 0.4, look: a.lo.weapon === 3 ? 'arrow' : a.lo.char === 4 ? 'drop' : a.lo.char === 5 ? 'note' : a.lo.char === 7 ? 'ray' : a.lo.char === 8 ? 'bead' : a.lo.char === 10 ? 'bee' : ({ 63: 'topshot', 60: 'lampshot', 59: 'cutout', 58: 'soap', 57: 'ivory', 13: 'spark', 14: a.lo.weapon === 29 ? 'arrow' : 'string', 17: 'marion', 18: a.lo.weapon === 37 ? 'coin' : 'die', 23: 'inkline', 26: 'flask', 27: 'inkdrop', 29: 'petal', 30: 'glint', 32: 'spool', 34: 'pulse', 37: 'phial', 38: 'feather', 39: 'flame', 41: 'chordbolt', 42: 'teadrop', 44: 'pepper', 46: 'rib', 48: 'shard', 49: 'type' } as Record<number, string>)[a.lo.char] ?? 'orb', homing: u.uid, onHit: land }); else this.later(a.lo.char === 0 ? 0.2 : 0.12, () => { if (a.alive && u.alive && dist(a, u) < this.range(a) + u.radius + 1.2) land(u); }); };
    let target: Unit | undefined;
    if (o.t === 'atk') { target = this.unit(o.uid); if (!target?.alive || !this.vis[a.team].has(target.uid)) { a.order = { t: 'none' }; target = undefined; } }
    else if (o.t === 'amove' || (o.t === 'none' && (a.bot || t - a.hurtAt < 3 || t - a.combatAt < 3))) { let b = this.range(a) + (o.t === 'amove' ? 4 : 0.6); for (const u of this.foes(a.team)) { if (u.kind === 'actor' && (u as Actor).down) continue; if (u.kind === 'beast' && (u as Beast).type !== 5 && o.t === 'none' && (u as Beast).target !== a.uid) continue; const q = dist(u, a) - u.radius - (u.kind === 'actor' ? 2 : 0); if (q < b && this.vis[a.team].has(u.uid)) { b = q; target = u; } } }
    if (target) { const q = dist(a, target) - target.radius; if (q <= this.range(a) && this.world.clear(a.x, a.z, target.x, target.z, 'shot')) { swing(target); return this.slide(a, null, sp); } if (o.t !== 'none') { if (t >= a.pathAt) { a.pathAt = t + 0.35; a.path = this.world.path(a, target); } } }
    if (o.t === 'dir') go = o; else if (a.path[0]?.hop !== undefined) { const l = this.world.links[a.path[0].hop]; if (dist(a, l) > 1.7) a.path = this.world.path(a, a.path[a.path.length - 1]); else if (!rooted && t >= (a.hopAt ?? 0)) { a.path.shift(); this.hop(a, l); } return this.slide(a, null, sp); } else if (a.path.length) { const p = a.path[0], q = dist(a, p); if (q < Math.max(0.25, sp * DT)) { a.path.shift(); if (a.path.length) { const p2 = a.path[0], q2 = dist(a, p2) || 1; go = { x: (p2.x - a.x) / q2, z: (p2.z - a.z) / q2 }; } } else go = { x: (p.x - a.x) / q, z: (p.z - a.z) / q }; }
    if (o.t === 'use') { const p = o.kind === 'box' ? this.usable(o.id) : this.world.stations[o.id]; if (!p) { a.order = { t: 'none' }; a.path = []; return; } if (dist(p, a) < (o.kind === 'box' ? 2 : 3.6) && (o.kind !== 'box' || this.reachIn(a, p))) { a.path = []; a.order = { t: 'none' }; this.startUse(a, o.kind, o.id); return this.slide(a, null, sp); } }
    else if (!go && (o.t === 'move' || o.t === 'amove')) a.order = { t: 'none' };
    this.slide(a, rooted ? null : go, sp);
  }
  /** 층을 옮긴다. 뛰어내리거나 뚜껑문으로 나가면 되돌아올 수 없다 */
  private hop(a: Actor, l: { kind: string; tx: number; tz: number; from: number; to: number; x: number; z: number }) { this.ev('stairs', a, { uid: a.uid, how: l.kind, to: l.to }); a.x = l.tx; a.z = l.tz; a.hist = []; a.vel = { x: 0, z: 0 }; a.dash = null; a.hopAt = this.t + 1.2; this.stat.hops++; this.ev('stairs', a, { uid: a.uid, how: l.kind, to: l.to, land: 1 }); if (l.kind === 'jump') this.add(a, 'slow', 0.3, 0.8); }
  private startUse(a: Actor, kind: UseKind, id: number) {
    const ch = (what: Channel['what'], T: number) => { a.channel = { what, end: this.t + T, total: T, id, arg: 0 }; };
    if (kind === 'station') { const s = this.world.stations[id]; if (this.stationCd[id] <= this.t && (s.kind === 'bell' || s.kind === 'decoy' || s.kind === 'watch')) ch('station', s.kind === 'watch' ? 1.4 : 0.6); if (this.stationCd[id] <= this.t && (s.kind === 'pot' || s.kind === 'weir')) ch('gather', (s.kind === 'pot' ? 1.8 : 2.6) * (a.lo.sub === 0 ? 0.6 : 1) * (1 - this.ml(a, 'gather') * 0.04)); return; }
    const fast = (a.lo.sub === 0 ? 0.6 : 1) * (1 - this.ml(a, 'gather') * 0.04); if (id >= 100000) { const z = this.zones.find(q => q.id === id - 100000); if (z?.look === 'willow') return ch('fruit', 2.4 * fast); if (z?.look === 'star') return ch('star', 4.5 * fast); if (z) ch(z.look === 'chest' ? 'chest' : 'box', (z.look === 'chest' ? 4 : 0.6) * fast); return; }
    const b = this.boxes[id]; if (b.items.length) ch('box', (b.opened ? 0.25 : D.CHESTS[this.world.boxes[id].k].T) * fast);
  }
  private slide(a: Actor, go: Vec | null, sp: number) {
    const d = districtAt(a.x, a.z); let vx = go ? go.x * sp : 0, vz = go ? go.z * sp : 0;
    if (d === 8 && go && landAt(a.x, a.z) < 11) { vx *= 1.18; vz *= 1.18; }
    if (d === 4 && a.z < 176) { a.vel.x += (vx - a.vel.x) * 0.2; a.vel.z += (vz - a.vel.z) * 0.2; vx = a.vel.x; vz = a.vel.z; } else { a.vel.x = vx; a.vel.z = vz; }
    if (go) a.dir = Math.atan2(go.x, go.z); if (Math.abs(vx) + Math.abs(vz) < 0.05) return;
    const ox = a.x, oz = a.z; this.world.move(a, vx * DT, vz * DT); if (!a.down) this.train(a, 'move', Math.min(1, Math.hypot(a.x - ox, a.z - oz))); if (a.path.length && Math.hypot(a.x - ox, a.z - oz) < sp * DT * 0.15 && d !== 4) { const e = a.path[a.path.length - 1]; if (this.t > a.pathAt) { a.pathAt = this.t + 0.5; a.path = this.world.path(a, e); } }
    if (d === 7 && this.wx !== 1 && this.t > a.trailAt) { a.trailAt = this.t + 0.35; this.prints.push({ x: a.x, z: a.z, until: this.t + 10 }); }
  }
  private beastStep(b: Beast) {
    const t = this.t, B = BEAST[b.type];
    if (!b.alive) { if (b.reviveAt && t >= b.reviveAt) { b.reviveAt = 0; const g = 1 + t / this.T.k / 640; Object.assign(b, { alive: true, maxHp: Math.round(B.hp * g), x: b.home.x, z: b.home.z, target: 0, atk: B.atk * g, xp: B.xp * (1 + t / 900) }); b.hp = b.maxHp; b.hitBy.clear(); } return; }
    if (this.has(b, 'stun')) return; const slow = 1 - this.val(b, 'slow'), rooted = this.has(b, 'root');
    if (b.type === 8) { if (b.target && t - b.weakAt > 4) { b.hp = b.maxHp; b.target = 0; } if (b.hp < b.maxHp * 0.3) b.hp = b.maxHp; return; }
    if (this.rule === 'night') return nightBeast(this, b, B);
    if (b.type === 5) { if (t > b.endAt) { b.alive = false; return; } if (!this.world.move(b, Math.sin(b.dir) * 6 * DT, Math.cos(b.dir) * 6 * DT)) b.dir += 1; return; }
    const tg = this.unit(b.target); const far = dist(b, b.home) > (b.type >= 3 ? 16 : 13);
    if (!tg?.alive || far || dist(tg, b) > 20) { if (b.target) { b.target = 0; } const q = dist(b, b.home); if (q > 0.5) { b.dir = Math.atan2(b.home.x - b.x, b.home.z - b.z); this.world.move(b, (b.home.x - b.x) / q * 8 * DT, (b.home.z - b.z) / q * 8 * DT); b.hp = Math.min(b.maxHp, b.hp + b.maxHp * (isBig(b.type) ? 0.05 : 0.3) * DT); } return; }
    const q = dist(b, tg), want = Math.atan2(tg.x - b.x, tg.z - b.z), df = Math.atan2(Math.sin(want - b.dir), Math.cos(want - b.dir)); b.dir += Math.max(-1, Math.min(1, df)) * (b.type === 3 ? 1.6 * DT : 0.4);
    if (isWarp(b.type)) return void this.warpAct(b, tg, q, B, slow, rooted);
    if (isBig(b.type) && b.type > 5) return void this.bossAct(b, tg, q, B.range, B.ms, slow, rooted);
    if (q > B.range + tg.radius) { if (!rooted) { const wx = (tg.x - b.x) / q * B.ms * slow * DT, wz = (tg.z - b.z) / q * B.ms * slow * DT; this.world.move(b, wx, wz); } }
    else if (t > b.atkAt) { const age = t - b.born; b.atkAt = t + (b.type < 3 ? 1.4 : b.type === 3 ? 2.4 : Math.max(1, 2.6 - age / 45)); this.ev('swing', b, { uid: b.uid, bt: b.type, tu: tg.uid });
      if (b.type < 3) this.later(0.2, () => b.alive && tg.alive && dist(b, tg) < B.range + 1.6 && this.hit(null, tg, b.atk, false));
      else { const p = b.type === 3 ? { x: b.x + Math.sin(b.dir) * 3, z: b.z + Math.cos(b.dir) * 3 } : { x: tg.x, z: tg.z }, r = b.type === 3 ? 4.4 : 3.2; this.tele(null, 'circle', p, 0, 0, r, 0.75); this.later(0.75, () => { if (!b.alive) return; this.ev('slam', p, { r }); for (const a of this.actors) if (a.alive && dist(a, p) < r + a.radius) this.hit(null, a, b.atk * (1 + this.t / this.T.k / 1800) * 1.6, true, 'heavy'); }); } }
  }
  /** 차고지기는 곧게 돌진하고, 물때는 고리 모양 물결을 안팎으로 번갈아 일으킨다 */
  bossAct(b: Beast, tg: Vec & { radius?: number }, q: number, range: number, ms: number, slow = 1, rooted = false) {
    const t = this.t, dmg = b.atk * (1 + t / this.T.k / 1800) * 1.5; if (t < b.weak) return;
    if (q > range + (tg.radius ?? 0)) { if (!rooted) this.world.move(b, (tg.x - b.x) / q * ms * slow * DT, (tg.z - b.z) / q * ms * slow * DT); return; } if (t < b.atkAt) return;
    this.ev('swing', b, { uid: b.uid, bt: b.type, tu: 0 });
    if (b.type === 6) { b.atkAt = t + 3.4; b.weak = t + 1.7; const an = Math.atan2(tg.x - b.x, tg.z - b.z), from = { x: b.x, z: b.z }; b.dir = an; this.tele(null, 'line', from, an, 14, 3.6, 0.95); this.later(0.95, () => { if (!b.alive) return; for (const a of this.actors) if (a.alive && this.inLine(from, an, 14, 3.6, a)) { this.hit(null, a, dmg, true, 'heavy'); this.add(a, 'slow', 0.4, 1.2); } for (let i = 0; i < 26; i++) if (!this.world.move(b, Math.sin(an) * 0.42, Math.cos(an) * 0.42)) break; this.ev('slam', b, { r: 3.4 }); }); }
    else if (b.type === 13) { const c = { x: b.x, z: b.z }, an = Math.atan2(tg.x - b.x, tg.z - b.z); b.weakAt = b.weakAt ? 0 : 1; b.atkAt = t + 3.6; b.weak = t + 1.5; b.dir = an;
      if (b.weakAt) { this.tele(null, 'cone', c, an, 10, 0.55, 1); this.later(1, () => { if (!b.alive) return; this.ev('blare', c, { ang: an, r: 10 }); for (const a of this.actors) { const q2 = dist(a, c), d = Math.atan2(a.x - c.x, a.z - c.z) - an; if (a.alive && q2 < 10 + a.radius && Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < 0.55 + a.radius / Math.max(1, q2)) { this.hit(null, a, dmg, true, 'heavy'); this.add(a, 'slow', 0.4, 1.4); } } }); }
      else { const l = this.actors.filter(a => a.alive && dist(a, b) < 16), ps = [...l.map(a => ({ x: a.x, z: a.z })), ...[0, 1, 2].map(i => { const k = an + (i - 1) * 1.1; return { x: c.x + Math.sin(k) * 6, z: c.z + Math.cos(k) * 6 }; })]; for (const p of ps) { this.tele(null, 'circle', p, 0, 0, 2.3, 1.15); this.later(1.15, () => { if (!b.alive) return; this.ev('slam', p, { r: 2.3 }); for (const a of this.actors) if (a.alive && dist(a, p) < 2.3 + a.radius) this.hit(null, a, dmg * 0.7, true, 'heavy'); }); } } }
    else { b.atkAt = t + 3.8; b.weak = t + 1.4; const c = { x: b.x, z: b.z }, inner = b.weakAt = b.weakAt ? 0 : 1; this.tele(null, 'circle', c, 0, 0, inner ? 5 : 10, 1.1, inner ? '' : 'ring'); this.later(1.1, () => { if (!b.alive) return; this.ev('slam', c, { r: inner ? 5 : 10 }); for (const a of this.actors) { const w = dist(a, c); if (a.alive && (inner ? w < 5 + a.radius : w > 4.6 && w < 10 + a.radius)) { this.hit(null, a, dmg, true, 'heavy'); this.add(a, 'slow', 0.35, 1.5); } } }); }
  }
  private projStep() {
    for (const p of this.projs) { const s = Math.min(p.left, p.sp * DT); if (p.homing) { const u = this.unit(p.homing); if (!u?.alive) { p.left = 0; continue; } const q = dist(p, u); if (q <= s + 0.5) { p.x = u.x; p.z = u.z; p.onHit(u, p); p.left = 0; continue; } p.dx = (u.x - p.x) / q; p.dz = (u.z - p.z) / q; p.x += p.dx * s; p.z += p.dz * s; continue; }
      const n = Math.max(1, Math.ceil(s / 0.6)); for (let i = 0; i < n && p.left > 0; i++) { p.x += p.dx * s / n; p.z += p.dz * s / n; p.left -= s / n; const c = this.world.idx(p.x, p.z), w = c < 0 ? 1 : this.world.see[c]; if (w === 2) this.breakGlass(p, 0.6); if (w || this.inTram(p, 0)) { this.ev('spark', p); p.left = 0; break; }
        p.onPass?.(p); for (const u of this.foes(p.team)) if (!p.hits.has(u.uid) && dist(u, p) < p.r + u.radius) { p.hits.add(u.uid); p.onHit(u, p); if (!p.pierce) { p.left = 0; break; } } } }
    this.projs = this.projs.filter(p => p.left > 0.01);
  }
  private zoneStep() {
    for (const z of this.zones) { if (z.vx !== undefined) { z.x += z.vx * DT; z.z += z.vz! * DT; } if (z.look === 'oil' && this.tick % 5 === 0) { for (const u of this.foes(z.team)) if (dist(u, z) < z.r) this.add(u, 'slow', 0.38, 0.4); } if (z.look === 'ash' && this.tick % 5 === 0) for (const u of this.foes(z.team)) if (dist(u, z) < z.r + 0.3) { this.add(u, 'slow', 0.25, 0.4); this.add(u, 'ash', 1, 0.4); } if (z.look === 'trap') for (const u of this.foes(z.team)) if (u.kind === 'actor' && dist(u, z) < 1.3) { const a = this.actors.find(x => x.uid === z.src)!; this.add(u, 'root', 1, 1.6); this.add(u, 'reveal', 1, 3); this.hit(a, u, 40 + a.level * 8, true); this.ev('spark', z); z.until = 0; break; } }
    for (const z of this.zones) { if (z.follow) { const a = this.actors.find(x => x.uid === z.src); if (a) { z.x = a.x; z.z = a.z; } } if (z.dmg !== undefined && this.tick % 5 === 0) { zoneSix(this, z); zoneEight(this, z); zoneTen(this, z); zoneTri(this, z); zoneFifty(this, z); } } wallEight(this); shadeFifty(this); marchFifty(this); if (this.tick % 20 === 0) for (const a of this.actors) burnFifty(this, a);
    for (const z of this.zones) if (z.look === 'post' && z.until > this.t && this.t >= z.ready!) { const m = this.actors.find(x => x.alive && !x.down && x.team === z.team && dist(x, z) < z.r); if (m) this.openPost(z, m); }
    for (const z of this.zones) if (z.look === 'pad' && this.t >= z.ready!) { const a = this.actors.find(x => x.alive && !x.down && dist(x, z) < z.r); if (a) { z.ready = this.t + 40 * this.T.k; this.giveShield(a, 120 + a.maxHp * 0.18, 8); this.ev('pad', z, { uid: a.uid }); this.noise(a, '종소리', a.team); } }
    if (this.tick % 4 === 0) this.zones = this.zones.filter(z => z.until > this.t && !(z.look === 'bag' && !z.items!.length));
  }
  private downStep() {
    for (const a of this.actors) if (a.alive && a.down) { const h = this.actors.find(x => x.alive && x.channel?.what === 'rescue' && x.channel.arg === a.uid); a.helper = h?.uid ?? 0; if (h) { a.down += DT; if (dist(h, a) > 3.6) h.channel = null; }
      if (this.t >= a.down || !this.actors.some(m => m.team === a.team && m.alive && !m.down)) this.kill(a, null); }
  }
  private endStep() {
    if (this.rule !== 'std') return;
    const dead: number[] = []; for (const tm of this.teams) if (tm.alive && !this.actors.some(a => a.team === tm.id && (a.alive || a.reviveAt > 0))) dead.push(tm.id); if (!dead.length && this.teams.filter(q => q.alive).length > 1) return;
    const sc = (id: number) => { const m = this.actors.filter(a => a.team === id); return m.reduce((s, a) => s + a.kills * 1e6 + a.dealt, 0); }; dead.sort((a, b) => sc(a) - sc(b)); let left = this.teams.filter(q => q.alive).length;
    for (const id of dead) { if (left === 1) break; const tm = this.teams[id]; tm.alive = false; tm.place = left--; tm.deadAt = this.t; for (const a of this.actors) if (a.team === id) a.place = tm.place; this.ev('out', { x: 0, z: 0 }, { all: 1, team: id, place: tm.place }); }
    const alive = this.teams.filter(q => q.alive); if (alive.length === 1) { alive[0].place = 1; for (const a of this.actors) if (a.team === alive[0].id) a.place = 1; this.winner = alive[0].id; this.over = true; this.ev('win', { x: 0, z: 0 }, { all: 1, team: this.winner }); }
  }
}
export interface Beast { kin?: number }
export interface Actor { cards?: number[]; offer?: number[] | null; offerAt?: number; beatN?: number; lastBreath?: number; wait?: string[]; hopAt?: number; assist?: Map<number, number>; bouts?: Map<number, { at: number; v: number; free: number }>; tramAt?: number; orderAt?: number; emoteAt?: number; log?: { n: string; v: number; t: number }[]; recap?: { n: string; v: number }[]; heat?: number; pres?: number; presAt?: number; helped?: number; watch?: number; marks?: Map<number, { n: number; t: number }>; breathAt?: number; beat?: number; beatAt?: number; beatK?: 's' | 'b'; re?: { k: 'Q' | 'E'; until: number; x: number; z: number } | null; debts?: { uid: number; sum: number }[]; candy?: number; dice?: number; doorAt?: number; scrap?: number }
