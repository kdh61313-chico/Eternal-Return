import { Sim, type Actor, type Cmd, type Ev } from '../sim/sim.ts';
import { DT, TEAM_SIZE, teamsOf, RULES, type Rule, CHARS, DISTRICTS, LINES, type Loadout, type Mode, CORES } from '../sim/data.ts';
import { Differ, makeView, type View } from '../sim/view.ts';
import { botLoadout, botName, fill, defaultLoadout, mateChars } from '../sim/setup.ts';
import { newBrain } from '../sim/bot.ts';
import { Rng } from '../sim/world.ts';
import type { Conn, Transport } from './transport.ts';

export const VERSION = 'v1.0-rc1', CHECK_TIME = 12, PICK_TIME = 45, LAB_TIME = 600, MAX_HUMANS = 6;
export interface Slot { pid: string; name: string; team: number; lo: Loadout; ready: boolean; autoUp: boolean; on: boolean }
/** 방 진행: room 대기, check 준비 확인, pick 캐릭터와 루트 고르기. left 는 남은 초 */
export interface Lobby { code: string; mode: Mode; rule: Rule; difficulty: number; fast: boolean; slots: Slot[]; host: string; started: boolean; phase: 'room' | 'check' | 'pick'; left: number; bots: { name: string; team: number }[] }
export interface Player { on: { view?: (v: View) => void; lobby?: (l: Lobby) => void; start?: () => void; error?: (m: string) => void; closed?: (m: string) => void }; send(c: Cmd): void; set(o: Partial<Pick<Slot, 'team' | 'lo' | 'ready' | 'autoUp'>> & { no?: boolean }): void; leave(): void }

/** 받은 장비 설정이 올바른지 확인한다 (다른 기기에서 온 값은 믿지 않는다) */
export function cleanLoadout(x: any): Loadout {
  const c = CHARS[x?.char] ?? CHARS[0], d = defaultLoadout(c.id), n = (v: any, m: number, f: number) => Number.isInteger(v) && v >= 0 && v < m ? v : f; const weapon = c.weapons.includes(x?.weapon) ? x.weapon : d.weapon;
  return { char: c.id, weapon, core: n(x?.core, CORES.length, d.core), sub: n(x?.sub, 6, d.sub), gadget: n(x?.gadget, 4, d.gadget), start: n(x?.start, DISTRICTS.length, d.start), lines: [weapon, 1, 2, 3, 4].map((_, i) => i === 0 ? weapon : LINES[x?.lines?.[i]]?.slot === i ? x.lines[i] : d.lines[i]), tunes: [0, 1, 2, 3, 4].map(i => x?.tunes?.[i] === 1 ? 1 : 0), br: x?.br === 1 ? 1 : 0,
    route: Array.isArray(x?.route) ? [...new Set<number>(x.route.filter((d: any) => Number.isInteger(d) && d >= 0 && d < DISTRICTS.length))].slice(0, 8) : [], cos: [0, 1, 2].map(i => n(x?.cos?.[i], 16, 0)) as [number, number, number] };
}
/** 화면이 가려져도 느려지지 않는 타이머 */
function ticker(fn: () => void): () => void { try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),25)'], { type: 'text/javascript' }))); w.onmessage = fn; return () => w.terminate(); } catch { const i = setInterval(fn, 25); return () => clearInterval(i); } }
interface Guest { conn: Conn; pid: string; diff: Differ; ev: Ev[]; rate: number }

/** 방장. 혼자 하는 게임도 같은 길을 쓴다 */
export class Host implements Player {
  on: Player['on'] = {}; lobby: Lobby; sim: Sim | null = null; guests = new Map<string, Guest>(); private stop: (() => void) | null = null; private acc = 0; private last = 0; private evs: Ev[] = []; private actors = new Map<string, Actor>(); private gone = new Map<string, number>(); paused = false;
  constructor(public me: { pid: string; name: string; lo: Loadout; autoUp: boolean }, mode: Mode, difficulty: number, code = '', private net: Transport | null = null, fast = false, rule: Rule = 'std') {
    this.lobby = { code, rule, mode, difficulty, fast, started: false, phase: 'room', left: 0, bots: [], host: me.pid, slots: [{ pid: me.pid, name: me.name, team: 0, lo: me.lo, ready: true, autoUp: me.autoUp, on: true }] };
    if (net) net.onConn = c => this.join(c);
  }
  private join(conn: Conn) {
    let g: Guest | null = null;
    conn.onData = (m: any) => {
      if (!m || typeof m !== 'object') return;
      if (!g) { if (m.t !== 'hello' || typeof m.pid !== 'string') return; const refuse = (s: string) => { conn.send({ t: 'error', m: s }); setTimeout(() => conn.close(), 400); };
        if (m.v !== VERSION) return refuse(`버전이 다릅니다. 방장 ${VERSION}, 나 ${String(m.v).slice(0, 10)}`); const pid = m.pid.slice(0, 40); const slot = this.lobby.slots.find(s => s.pid === pid); if (pid === this.me.pid) return refuse('방장과 같은 기기입니다.');
        if (this.lobby.started) { const a = this.actors.get(pid), left = this.gone.get(pid); if (!a || left === undefined) return refuse('이미 시작한 방입니다.'); if (this.sim!.t - left > 90) return refuse('재접속 시간이 지났습니다.'); this.gone.delete(pid); a.bot = null; a.human = true; }
        else if (!slot) { if (this.lobby.phase !== 'room') return refuse('이미 시작한 방입니다.'); if (this.lobby.slots.length >= Math.min(MAX_HUMANS, this.seats())) return refuse('방이 가득 찼습니다.'); this.lobby.slots.push({ pid, name: String(m.name ?? '손님').slice(0, 12) || '손님', team: this.freeTeam(), lo: cleanLoadout(m.lo), ready: false, autoUp: m.autoUp !== false, on: true }); }
        const old = this.guests.get(pid); if (old) { old.conn.onClose = undefined; old.conn.close(); } if (slot) slot.on = true; g = { conn, pid, diff: new Differ(), ev: [], rate: 0 }; this.guests.set(pid, g); if (this.lobby.started) conn.send({ t: 'start' }); this.sync(); return; }
      if (m.t === 'set') this.apply(g.pid, m.o ?? {}); if (m.t === 'cmd' && m.c && g.rate++ < 40) { const a = this.actors.get(g.pid); if (a && this.sim) this.sim.command(a, m.c); }
    };
    conn.onClose = () => { if (!g || this.guests.get(g.pid) !== g) return; this.guests.delete(g.pid); const s = this.lobby.slots.find(x => x.pid === g!.pid); if (!this.lobby.started) { this.lobby.slots = this.lobby.slots.filter(x => x !== s); this.advance(); } else { if (s) s.on = false; const a = this.actors.get(g.pid); if (a && this.sim) { this.gone.set(g.pid, this.sim.t); a.bot = newBrain(this.sim.rng, this.lobby.difficulty); a.human = false; } } this.sync(); };
  }
  /** 이 놀이에 들어갈 수 있는 사람 수 */
  seats(rule = this.lobby.rule, mode = this.lobby.mode) { return teamsOf(rule, mode) * TEAM_SIZE[mode]; }
  private freeTeam() { const n = TEAM_SIZE[this.lobby.mode]; for (let t = 0; t < teamsOf(this.lobby.rule, this.lobby.mode); t++) if (this.lobby.slots.filter(s => s.team === t).length < n) return t; return -1; }
  private apply(pid: string, o: any) { const s = this.lobby.slots.find(x => x.pid === pid); if (!s || this.lobby.started) return; const ph = this.lobby.phase; if (o.no && ph === 'check') return this.cancel(); if (ph === 'pick' && s.ready) return; if (o.lo) s.lo = cleanLoadout(o.lo); if (o.ready === true && ph !== 'room') s.ready = true; if (typeof o.autoUp === 'boolean') s.autoUp = o.autoUp; const n = TEAM_SIZE[this.lobby.mode]; if (ph === 'room' && Number.isInteger(o.team) && o.team >= 0 && o.team < teamsOf(this.lobby.rule, this.lobby.mode) && this.lobby.slots.filter(x => x !== s && x.team === o.team).length < n) s.team = o.team; this.sync(); this.advance(); }
  private until = 0; private pt: ReturnType<typeof setTimeout> | undefined; private moving = false;
  private go(ph: Lobby['phase'], sec: number) { const L = this.lobby; L.phase = ph; this.moving = false; for (const s of L.slots) s.ready = false; this.until = performance.now() + sec * 1000; clearTimeout(this.pt); if (sec) this.pt = setTimeout(() => ph === 'check' ? this.cancel() : this.start(), sec * 1000); this.sync(); }
  /** 준비 확인을 띄운다 */
  call() { const L = this.lobby; if (L.started || L.phase !== 'room') return; if (L.rule === 'lab') { L.bots = []; return this.go('pick', LAB_TIME); } const r = new Rng((Math.random() * 1e9) | 0), used = new Set(L.slots.map(s => s.name)), n = TEAM_SIZE[L.mode]; L.bots = []; for (const t of new Set(L.slots.map(s => s.team))) for (let i = L.slots.filter(s => s.team === t).length; i < n; i++) { let b = botName(r); while (used.has(b)) b = botName(r); used.add(b); L.bots.push({ name: b, team: t }); } this.go('check', CHECK_TIME); }
  cancel() { if (!this.lobby.started && this.lobby.phase !== 'room') this.go('room', 0); }
  /** 모두 준비하거나 결정했으면 남은 시간을 기다리지 않는다 */
  private advance() { const L = this.lobby; if (L.started || L.phase === 'room' || this.moving || !L.slots.every(s => s.ready)) return; this.moving = true; clearTimeout(this.pt); this.pt = setTimeout(() => L.phase === 'check' ? this.go('pick', PICK_TIME) : this.start(), 900); }
  private sync() { this.lobby.left = Math.max(0, (this.until - performance.now()) / 1000); this.on.lobby?.(this.lobby); for (const g of this.guests.values()) g.conn.send({ t: 'lobby', l: this.lobby }); }
  setRoom(mode: Mode, difficulty: number, fast = this.lobby.fast, rule = this.lobby.rule) { if (this.lobby.started || this.lobby.phase !== 'room') return; if (!RULES[rule].sizes.includes(mode)) mode = RULES[rule].sizes[0]; if (this.seats(rule, mode) < this.lobby.slots.length) return this.on.error?.('이 놀이에 들어가기에는 방에 사람이 많습니다'); this.lobby.rule = rule; this.lobby.fast = fast; this.lobby.mode = mode; this.lobby.difficulty = difficulty; const old = this.lobby.slots; this.lobby.slots = []; for (const s of old) { s.team = this.freeTeam(); this.lobby.slots.push(s); } this.sync(); }
  set(o: Partial<Slot> & { no?: boolean }) { this.apply(this.me.pid, o); }
  start(seed = (Math.random() * 1e9) | 0) {
    const L = this.lobby; if (L.started) return; clearTimeout(this.pt); L.started = true; const r = new Rng(seed ^ 77), mates = [...new Set(L.slots.map(s => s.team))].flatMap(t => { const hs = L.slots.filter(s => s.team === t), bs = L.bots.filter(b => b.team === t).slice(0, TEAM_SIZE[L.mode] - hs.length), ch = mateChars(hs.map(s => s.lo.char), bs.length); return bs.map((b, i) => ({ name: b.name, team: t, human: false, lo: botLoadout(r, hs[0].lo.start, ch[i]) })); });
    const players = fill(L.mode, [...L.slots.map(s => ({ name: s.name, team: s.team, human: true, lo: s.lo, autoUp: s.autoUp, token: s.pid })), ...mates], new Rng(seed), L.rule); this.sim = new Sim({ mode: L.mode, seed, players, difficulty: L.difficulty, fast: L.fast, rule: L.rule });
    players.forEach((p, i) => { if (p.token) this.actors.set(p.token, this.sim!.actors[i]); }); for (const g of this.guests.values()) g.conn.send({ t: 'start' }); this.sync(); this.on.start?.(); this.last = performance.now(); this.stop = ticker(() => this.loop());
  }
  private loop() {
    const s = this.sim!, now = performance.now(); this.acc = Math.min(1, this.acc + (now - this.last) / 1000); this.last = now; if (this.paused && !this.guests.size) { this.acc = 0; return; } let did = false;
    while (this.acc >= DT) { this.acc -= DT; if (!s.over) s.step(); this.evs.push(...s.events); for (const g of this.guests.values()) g.ev.push(...s.events); s.events = []; did = true; if (s.over) { this.acc = 0; break; } }
    if (!did) return; const mine = this.actors.get(this.me.pid)!; this.on.view?.(makeView(s, mine, this.evs)); this.evs = [];
    if (s.tick % 2 === 0 || s.over) for (const g of this.guests.values()) { const a = this.actors.get(g.pid); g.rate = Math.max(0, g.rate - 4); if (!a || g.conn.busy()) continue; g.conn.send({ t: 'view', v: g.diff.diff(makeView(s, a, g.ev)) }); g.ev = []; }
    if (s.over && this.stop) { this.stop(); this.stop = null; }
  }
  send(c: Cmd) { const a = this.actors.get(this.me.pid); if (a && this.sim) this.sim.command(a, c); }
  leave() { clearTimeout(this.pt); this.stop?.(); this.stop = null; for (const g of this.guests.values()) { g.conn.send({ t: 'bye' }); } const n = this.net; setTimeout(() => n?.close(), 300); this.on = {}; }
}
/** 친구 방에 들어간 사람. 끊기면 90초 동안 다시 연결을 시도한다 */
export class Client implements Player {
  on: Player['on'] = {}; private conn: Conn | null = null; private view: any = {}; private dead = false; started = false; private lostAt = 0;
  constructor(private me: { pid: string; name: string; lo: Loadout; autoUp: boolean }, private code: string, private net: Transport) { this.connect(); }
  private connect() {
    this.net.dial(this.code).then(c => { if (this.dead) return c.close(); this.conn = c; c.onData = m => this.data(m); c.onClose = () => this.lost(); c.send({ t: 'hello', v: VERSION, ...this.me }); }).catch(e => { if (this.started) this.lost(); else { this.on.closed?.(String(e?.message ?? e)); this.dead = true; } });
  }
  private data(m: any) { if (!m) return; if (m.t === 'lobby') this.on.lobby?.(m.l); if (m.t === 'start') { this.started = true; this.lostAt = 0; this.view = {}; this.on.start?.(); } if (m.t === 'view') { this.view = { ...this.view, ev: [], ...m.v }; this.on.view?.(this.view); } if (m.t === 'error') { this.dead = true; this.on.closed?.(m.m); } if (m.t === 'bye') { this.dead = true; this.on.closed?.('방장이 방을 닫았습니다.'); } }
  private lost() { this.conn = null; if (this.dead || this.view.over) return; if (!this.started) { this.dead = true; this.on.closed?.('방과 연결이 끊겼습니다.'); return; } const now = Date.now(); if (!this.lostAt) this.lostAt = now; if (now - this.lostAt > 85000) { this.dead = true; this.on.closed?.('다시 연결하지 못했습니다.'); return; } this.on.error?.('연결이 끊겨 다시 접속하고 있습니다'); setTimeout(() => { if (!this.dead) this.connect(); }, 2500); }
  drop() { this.conn?.close(); }
  send(c: Cmd) { this.conn?.send({ t: 'cmd', c }); }
  set(o: object) { this.conn?.send({ t: 'set', o }); }
  leave() { this.dead = true; this.conn?.close(); this.net.close(); this.on = {}; }
}
