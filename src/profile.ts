// 기록, 숙련도, 과제, 상점. 모두 이 기기에만 저장한다. 실제 돈으로 사는 것은 없다
import { ITEMS, type Mode, type Rule } from './sim/data.ts'; import type { View } from './sim/view.ts';
export interface Rec { at: number; rule: Rule; mode: Mode; ch: number; place: number; of: number; k: number; as: number; dmg: number; t: number; lv: number; coin: number; tk?: number }
export interface Item { id: string; kind: 'dye' | 'title' | 'plate'; i: number; name: string; desc: string; cost: number; c?: string }
/** 염색 0은 원래 색. hue 는 색 돌리기(0~1), s 는 채도, v 는 밝기 */
export const DYES = [{ name: '원래 색', v: 1, b: 0, c: '#8f9aa6' }, { name: '새벽 물빛', v: 2.4, b: 0.16, c: '#4fb7b0' }, { name: '제비꽃', v: 2.4, b: 0.2, c: '#8a6fd0' }, { name: '첫눈', v: 2.2, b: 0.34, c: '#e2e8ee' }, { name: '타고 남은 재', v: 1.5, b: 0.05, c: '#8a5148' }, { name: '이끼 지붕', v: 2.2, b: 0.16, c: '#6c9a54' }];
export const TITLES = ['', '새벽 산책가', '비를 멈춘 사람', '우산 없는 손님', '막차 승객', '종소리 수집가', '첫 새벽의 주인', '거인을 재운 사람', '밤의 등지기', '열두 번째 손님'];
export const PLATES = [{ name: '젖은 돌', a: '#26323c', b: '#141c24' }, { name: '황동', a: '#8a6426', b: '#2c2114' }, { name: '깊은 물', a: '#17605f', b: '#0d2330' }, { name: '저녁놀', a: '#94473c', b: '#2a1a26' }, { name: '별 헤는 밤', a: '#4c4590', b: '#141430' }];
export const SHOP: Item[] = [
  ...DYES.slice(1).map((d, i): Item => ({ id: 'dye' + (i + 1), kind: 'dye', i: i + 1, name: d.name, desc: '모든 캐릭터에 쓸 수 있습니다. 모란은 머리색도 함께 바뀝니다.', cost: [300, 300, 450, 450, 300][i], c: d.c })),
  ...[1, 2, 3, 4, 5].map((i, n): Item => ({ id: 'title' + i, kind: 'title', i, name: TITLES[i], desc: '이름 위에 붙는 칭호입니다.', cost: [80, 120, 120, 160, 200][n] })),
  ...PLATES.slice(1).map((d, i): Item => ({ id: 'plate' + (i + 1), kind: 'plate', i: i + 1, name: d.name, desc: '시작 화면에 나오는 이름표 배경입니다.', cost: [150, 150, 220, 260][i], c: d.a })),
];
export type Stat = 'games' | 'wins' | 'kills' | 'assists' | 'dmg' | 'epic' | 'legend' | 'obj' | 'top3' | 'min';
export interface Task { id: string; name: string; s: Stat; n: number; coin: number; rule?: Rule; title?: number }
const DAY: Task[] = [{ id: 'd1', name: '한 판 끝까지 하기', s: 'games', n: 1, coin: 40 }, { id: 'd2', name: '적 5명 쓰러뜨리기', s: 'kills', n: 5, coin: 50 }, { id: 'd3', name: '영웅 장비 8개 완성', s: 'epic', n: 8, coin: 50 }, { id: 'd4', name: '도시의 중요 목표 2개 차지', s: 'obj', n: 2, coin: 50 }, { id: 'd5', name: '피해 12,000 주기', s: 'dmg', n: 12000, coin: 50 }, { id: 'd6', name: '종 쟁탈전 한 판', s: 'games', n: 1, coin: 40, rule: 'bells' }, { id: 'd7', name: '결투장에서 이기기', s: 'wins', n: 1, coin: 50, rule: 'arena' }, { id: 'd8', name: '밤샘 경비 한 판', s: 'games', n: 1, coin: 40, rule: 'night' }, { id: 'd9', name: '떠돌이 종 난투 한 판', s: 'games', n: 1, coin: 40, rule: 'brawl' }, { id: 'd10', name: '불씨 나르기 한 판', s: 'games', n: 1, coin: 40, rule: 'ember' }];
export const FOREVER: Task[] = [{ id: 'f1', name: '생존에서 첫 우승', s: 'wins', n: 1, coin: 200, rule: 'std', title: 6 }, { id: 'f2', name: '도시의 중요 목표 20개 차지', s: 'obj', n: 20, coin: 200, title: 7 }, { id: 'f3', name: '밤샘 경비 다섯 번 성공', s: 'wins', n: 5, coin: 200, rule: 'night', title: 8 }, { id: 'f4', name: '모두 합쳐 50판', s: 'games', n: 50, coin: 300, title: 9 }, { id: 'f5', name: '적 100명 쓰러뜨리기', s: 'kills', n: 100, coin: 300 }, { id: 'f6', name: '전설 장비 25개 완성', s: 'legend', n: 25, coin: 300 }, { id: 'f7', name: '종 쟁탈전 10승', s: 'wins', n: 10, coin: 200, rule: 'bells' }, { id: 'f8', name: '결투장 10승', s: 'wins', n: 10, coin: 200, rule: 'arena' }, { id: 'f9', name: '떠돌이 종 난투 10승', s: 'wins', n: 10, coin: 200, rule: 'brawl' }, { id: 'f10', name: '불씨 나르기 10승', s: 'wins', n: 10, coin: 200, rule: 'ember' }];
export const P = { coin: 150, own: [] as string[], recs: [] as Rec[], tot: {} as Record<string, number>, day: '', dv: {} as Record<string, number>, got: [] as string[], xp: [0, 0, 0] as number[], rank: 0, /** 가진 캐릭터 */ has: [] as number[], /** 초대장: 한 장으로 원하는 캐릭터 한 명을 고른다 */ tk: 0 };
try { const j = JSON.parse(localStorage.getItem('stillhour-p') ?? '{}'); if (j && typeof j === 'object') for (const k in P) if (typeof j[k] === typeof (P as any)[k] && Array.isArray(j[k]) === Array.isArray((P as any)[k])) (P as any)[k] = j[k]; } catch { /* 깨진 저장값은 버린다 */ }
export const keep = () => { try { localStorage.setItem('stillhour-p', JSON.stringify(P)); } catch { /* 저장 불가 환경 */ } };
/** 이만큼 판을 마칠 때마다 초대장 한 장 */
export const TICKET_EVERY = 6;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** 오늘의 과제 세 개. 날짜로 정하므로 앱을 껐다 켜도 같다 */
export function daily(): Task[] { const t = today(); if (P.day !== t) { P.day = t; P.dv = {}; P.got = P.got.filter(g => !g.startsWith('d')); keep(); } let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; const pool = DAY.slice(1), out = [DAY[0]]; while (out.length < 4) out.push(...pool.splice(h % pool.length, 1)), h = (h * 1103515245 + 12345) >>> 0; return out; }
const key = (t: Task) => (t.rule ? t.rule + ':' : '') + t.s;
export const progress = (t: Task) => Math.min(t.n, Math.floor((t.id[0] === 'd' ? P.dv : P.tot)[key(t)] ?? 0));
export const claimable = () => [...daily(), ...FOREVER].filter(t => progress(t) >= t.n && !P.got.includes(t.id)).length;
export function claim(t: Task) { if (P.got.includes(t.id) || progress(t) < t.n) return false; P.got.push(t.id); P.coin += t.coin; if (t.id[0] === 'f') P.tk++; if (t.title && !P.own.includes('title' + t.title)) P.own.push('title' + t.title); keep(); return true; }
/** 첫 수업을 마친 보상. 한 번만 준다 */
export function graduate() { if (P.got.includes('lesson')) return 0; P.got.push('lesson'); P.coin += 100; P.tk++; keep(); return 100; }
export const learned = () => P.got.includes('lesson');
export function buy(it: Item) { if (P.own.includes(it.id) || P.coin < it.cost) return false; P.coin -= it.cost; P.own.push(it.id); keep(); return true; }
export const owns = (kind: Item['kind'], i: number) => i === 0 || P.own.includes(kind + i);
export const mastery = (c: number) => { let v = P.xp[c] ?? 0, l = 1; while (l < 30 && v >= 80 + l * 25) { v -= 80 + l * 25; l++; } return { l, p: l >= 30 ? 1 : v / (80 + l * 25), need: Math.max(0, 80 + l * 25 - v) }; };
export const RANKS = ['초승', '상현', '보름', '하현', '새벽', '정오'], rankOf = (v = P.rank) => ({ n: RANKS[Math.min(5, Math.floor(v / 300))], p: v >= 1500 ? 1 : (v % 300) / 300, v });
/** 한 판이 끝났을 때 한 번만 부른다 */
export function record(v: View, rule: Rule, mode: Mode, diff: number, ch: number, obj: number): Rec | null {
  if (rule === 'lab') return null; daily(); const m = v.me, of = rule === 'std' ? v.alive[3] : 2, won = m.place === 1, tier = v.equip.map((e: any) => e ? ITEMS[e.id].tier : -1) as number[], std = rule === 'std', q = 1 - (m.place - 1) / Math.max(1, of - 1), min = v.t / 60;
  const coin = Math.round(Math.min(56, min * 2.6) + (std ? 80 * q : won ? 48 : 20) + Math.min(40, m.k * 4)), r: Rec = { at: Date.now(), rule, mode, ch, place: m.place, of, k: m.k, as: m.as, dmg: m.dmg, t: Math.round(v.t), lv: m.lv, coin };
  const add: Record<Stat, number> = { games: 1, wins: won ? 1 : 0, kills: m.k, assists: m.as, dmg: m.dmg, epic: std ? tier.filter(t => t >= 2).length : 0, legend: std ? tier.filter(t => t === 3).length : 0, obj, top3: std && q > 0.7 ? 1 : 0, min };
  for (const d of [P.dv, P.tot]) for (const s in add) for (const k of [s, rule + ':' + s]) d[k] = (d[k] ?? 0) + add[s as Stat];
  if (P.tot.games % TICKET_EVERY === 0) { P.tk++; r.tk = 1; }
  P.coin += coin; P.xp[ch] = (P.xp[ch] ?? 0) + Math.round(20 + min * 4 + (won ? 40 : 0) + m.k * 6); if (std) P.rank = Math.max(0, P.rank + Math.round((q - 0.45) * 70 * [0.6, 1, 1.4][diff]) + m.k * 2); P.recs.unshift(r); P.recs.length = Math.min(40, P.recs.length); keep(); return r;
}
export const recName = (r: Rec) => r.rule === 'std' ? `${r.place}위 / ${r.of}` : r.rule === 'night' ? (r.place === 1 ? '지켜 냈습니다' : '등불이 꺼졌습니다') : r.place === 1 ? '승리' : '패배';
/** 기록 옮기기. 앱을 지우거나 기기를 바꿀 때 쓰는 글자. 설정과 기록을 함께 담고, 끝에 확인 값을 붙인다 */
const sum = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h.toString(36); };
const KEYS2 = ['stillhour', 'stillhour-p'];
export function exportSave() { const o: Record<string, unknown> = {}; for (const k of KEYS2) { try { const v = JSON.parse(localStorage.getItem(k) ?? 'null'); if (v && k === 'stillhour') delete v.pid; o[k] = v; } catch { /* 깨진 값은 넣지 않는다 */ } } const b = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))); return `SH1.${b}.${sum(b)}`; }
export function readSave(text: string): Record<string, any> | null { const [v, b, c] = text.replace(/\s/g, '').split('.'); if (v !== 'SH1' || !b || sum(b) !== c) return null; try { const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), q => q.charCodeAt(0)))); return o && typeof o === 'object' && o['stillhour-p'] && typeof o['stillhour-p'] === 'object' ? o : null; } catch { return null; } }
export function importSave(text: string) { const o = readSave(text); if (!o) return false; const pid = (() => { try { return JSON.parse(localStorage.getItem('stillhour') ?? '{}').pid; } catch { return ''; } })(); try { for (const k of KEYS2) if (o[k]) localStorage.setItem(k, JSON.stringify(k === 'stillhour' ? { ...o[k], pid: pid ?? '' } : o[k])); return true; } catch { return false; } }
