// 타격의 무게와 재질. 무기가 무엇인지, 얼마나 아픈지로 멈춤, 밀림, 화면 반동, 소리의 세기를 함께 정한다.
/** b 둔기, c 날, s 꿰뚫음, l 빛과 바람, g 유리, p 천과 연기. 순서는 WEAPONS와 같다 */
export type Mat = 'b' | 'c' | 's' | 'l' | 'g' | 'p';
const MATS = 'bbssccbclgplbcllggcpppccbbllcsbbcgppgssbbcbbcbssbsbbppclsccclbbcsbblbsscbclgpcclbcbbpccblsbbbcbsbccsspblggbclgbsllbsblbbbcbbllccbbccccbb';
export const matOf = (w: number, look: string): Mat => look === 'heavy' ? 'b' : look === 'cut' ? 'c' : look === 'light' ? 'l' : ((MATS[w] ?? 'b') as Mat);
/** 불, 독, 메아리처럼 이어지는 피해. 멈추거나 흔들지 않는다 */
export const isDot = (look: string) => look === 'burn' || look === 'sting' || look === 'late';
/** 0(스침)~1(묵직함). 최대 체력의 16%를 한 번에 깎으면 1 */
export const powerOf = (v: number, mx: number, look: string, sk: boolean, small: boolean) => { const p = v / Math.max(1, mx * 0.16) * 0.8 + (sk ? 0.15 : 0) + (look === 'heavy' ? 0.25 : 0); return Math.max(0.08, Math.min(small ? 0.55 : 1, p)); };
/** 맞는 순간 두 사람이 멈추는 시간(초) */
export const stopOf = (m: Mat, p: number, ko: boolean) => Math.min(0.15, (0.024 + 0.07 * p) * (m === 'b' ? 1.3 : m === 'p' ? 0.8 : 1) + (ko ? 0.05 : 0));
export const pushOf = (m: Mat, p: number) => ({ b: 0.42, c: 0.2, s: 0.34, l: 0.2, g: 0.22, p: 0.24 }[m]) * (0.45 + p * 0.8);
