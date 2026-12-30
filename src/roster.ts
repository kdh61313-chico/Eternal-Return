// 캐릭터 얻기. 동전과 초대장은 플레이와 과제로만 모은다. 실제 돈과 뽑기는 없고, 늘 원하는 캐릭터를 직접 고른다
import { CHARS } from './sim/data.ts'; import { FOREVER, keep, P, TICKET_EVERY } from './profile.ts';
/** 처음부터 가진 여덟 명. 탱커, 원거리, 암살, 근접, 마법, 지원, 시야, 기동 */
export const STARTERS = [0, 1, 2, 3, 4, 5, 14, 19];
export const priceOf = (c: number) => c < 12 ? 250 : c < 30 ? 320 : c < 40 ? 400 : 450;
/** 몇 번째 주인지. 월요일 0시에 바뀐다 */
const week = (now = new Date()) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate()); return Math.floor((Math.round(d.getTime() / 864e5 - d.getTimezoneOffset() / 1440) + 3) / 7); };
export const daysLeft = (now = new Date()) => 7 - (now.getDay() + 6) % 7;
/** 이번 주에 무료로 쓰는 여섯 명. 여덟 주면 나머지 마흔여섯 명이 한 번씩 돌아온다 */
export function trials(w = week()): number[] { const rest = CHARS.map(c => c.id).filter(c => !STARTERS.includes(c)), n = rest.length, gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a, step = [13, 17, 19, 23].find(k => gcd(n, k) === 1) ?? 1; return [0, 1, 2, 3, 4, 5].map(i => rest[(((w * 6 + i) * step) % n + n) % n]); }
export const has = (c: number) => P.has.includes(c);
export const canUse = (c: number) => has(c) || trials().includes(c);
export const usable = () => CHARS.map(c => c.id).filter(canUse);
/** 초대장이나 동전으로 고른 캐릭터를 얻는다 */
export function invite(c: number, how: 'ticket' | 'coin') { if (!CHARS[c] || has(c)) return false; if (how === 'ticket') { if (P.tk < 1) return false; P.tk--; } else { if (P.coin < priceOf(c)) return false; P.coin -= priceOf(c); } P.has.push(c); keep(); return true; }
/** 처음 켰을 때 한 번. 예전 기록이 있으면 써 본 캐릭터, 고른 캐릭터, 루트를 짜 둔 캐릭터를 그대로 가진다 */
export function adopt(sel: number, plans: unknown[][]) {
  if (P.has.length) return false; const old = P.recs.length > 0 || P.xp.some(x => x > 0) || P.got.includes('lesson');
  const s = new Set(STARTERS); if (old) { P.xp.forEach((x, c) => { if (x > 0 && CHARS[c]) s.add(c); }); P.recs.forEach(r => { if (CHARS[r.ch]) s.add(r.ch); }); if (CHARS[sel]) s.add(sel); plans.forEach((p, c) => { if (CHARS[c] && p?.some(Boolean)) s.add(c); }); P.tk = P.got.filter(g => g === 'lesson' || FOREVER.some(f => f.id === g)).length + Math.floor((P.tot.games ?? 0) / TICKET_EVERY); }
  P.has = [...s].sort((a, b) => a - b); keep(); return old;
}
export { TICKET_EVERY };
export const nextTicket = () => TICKET_EVERY - (P.tot.games ?? 0) % TICKET_EVERY;
