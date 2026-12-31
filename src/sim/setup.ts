import { CHARS, CORES, SLOTS, planRoute, TEAM_SIZE, teamsOf, type Loadout, type Mode, type Rule } from './data.ts';
import type { PlayerSetup } from './sim.ts';
import type { Rng } from './world.ts';
const A = ['느린', '녹슨', '조용한', '이른', '푸른', '떠도는', '졸린', '날쌘', '젖은', '늦은', '접힌', '작은'], B = ['초침', '분침', '태엽', '가로등', '우체통', '까치', '성냥', '단추', '등불', '열쇠', '모자', '안개'];
export const botName = (r: Rng) => `${r.pick(A)} ${r.pick(B)}`;
export function botLoadout(r: Rng, start = -1, char = -1): Loadout { const c = CHARS[char >= 0 ? char : r.int(CHARS.length)], w = r.pick(c.weapons), lines = [w, ...r.pick(c.build)]; const br = r.int(2), route = planRoute(lines, start >= 0 ? start : r.next() < 0.5 ? -1 : r.int(13), br); return { char: c.id, weapon: w, core: r.int(CORES.length), sub: r.int(6), gadget: r.int(4), lines, start: start >= 0 ? start : route[0], br, tunes: Array.from({ length: SLOTS }, () => r.int(2)) }; }
export const defaultLoadout = (char: number): Loadout => { const c = CHARS[char], lines = [c.weapons[0], ...c.build[0]]; return { char, weapon: c.weapons[0], core: [1, 0, 2, 1, 0, 0, 1, 0, 0, 7, 0, 2, 2, 0, 0, 1, 1, 0, 0, 2, 1, 1, 2, 0, 2, 1, 0, 0, 2, 0, 1, 0, 0, 1, 2, 2, 0, 2, 0, 1, 7, 0, 2, 1, 2, 0, 0, 1, 2, 0, 2, 1, 2, 1, 2, 0, 1, 0, 2, 2, 0, 0, 0, 0][char], sub: 0, gadget: [2, 1, 0, 1, 0, 2, 2, 1, 2, 1, 2, 0, 0, 1, 1, 2, 2, 0, 1, 0, 2, 2, 1, 1, 0, 2, 1, 0, 0, 2, 0, 0, 1, 2, 1, 1, 2, 2, 1, 2, 1, 2, 2, 1, 0, 1, 0, 2, 1, 0, 1, 2, 1, 0, 1, 1, 0, 0, 2, 1, 1, 1, 1, 0][char], lines, start: planRoute(lines)[0], br: 0, tunes: new Array(SLOTS).fill(0) }; };
/** 봇 팀원은 사람이 고르지 않은 캐릭터를 맡는다 */
export function mateChars(humans: number[], n: number): number[] { const out: number[] = []; for (let i = 0; i < n; i++) out.push(CHARS.map(c => c.id).find(c => !humans.includes(c) && !out.includes(c)) ?? i % CHARS.length); return out; }
/** 사람을 먼저 배치하고 남은 자리를 봇으로 채운다 */
export function fill(mode: Mode, humans: PlayerSetup[], r: Rng, rule: Rule = 'std'): PlayerSetup[] {
  const size = TEAM_SIZE[mode], teams = teamsOf(rule, mode), out: PlayerSetup[] = [], used = new Set<string>(humans.map(h => h.name)), crowd = new Array(13).fill(0) as number[]; for (const h of humans) crowd[h.lo.start] += 1;
  for (let t = 0; t < teams; t++) { const m = humans.filter(h => h.team === t).slice(0, size); out.push(...m); let start = m[0]?.lo.start ?? -1; const taken = m.map(h => h.lo.char);
    for (let i = m.length; i < size; i++) { const free = CHARS.map(c => c.id).filter(c => !taken.includes(c)), ch = size > 1 && free.length ? r.pick(free) : r.int(CHARS.length); taken.push(ch); const lo = botLoadout(r, start, ch); if (start < 0) { const min = Math.min(...crowd), near = [...crowd.keys()].filter(d => crowd[d] <= min + 0).map(d => ({ d, n: planRoute(lo.lines, d, lo.br).length + r.next() })).sort((a, b) => a.n - b.n); lo.start = near[0].d; crowd[lo.start]++; } start = lo.start; let name = botName(r); while (used.has(name)) name = botName(r); used.add(name); out.push({ name, team: t, human: false, lo }); } }
  return out;
}
