// 발소리. 바닥과 체급, 날씨에 따라 다르고 발이 땅에 닿는 순간에 난다. 전부 합성한다.
import { FLOOR_Z, onBridge } from './sim/layout.ts'; import { districtAt, type World } from './sim/world.ts';
export type Ground = 'stone' | 'wood' | 'grass' | 'metal' | 'ice' | 'tile' | 'damp' | 'still';
export interface Foot { ground: Ground; /** 0 가벼움, 1 보통, 2 무거움, 3 큰 짐승 */ mass: number; wet: boolean; who: 'me' | 'ally' | 'foe' | 'beast'; left: boolean }
type Tone = (f: number, d: number, t: OscillatorType, g: number, o?: object) => void; type Hiss = (d: number, f: number, g: number, pan?: number, q?: number, type?: BiquadFilterType, at?: number) => void;
/** 서 있는 자리의 바닥 */
export function groundAt(w: World, x: number, z: number, frozen: boolean[] | number[]): Ground {
  const d = districtAt(x, z); if (frozen[d]) return 'still';
  if (z > FLOOR_Z) { const f = w.floorAt(x, z); return f >= 0 && w.floors[f].lv < 0 ? 'damp' : 'wood'; } if (w.hallAt(x, z) >= 0) return 'wood';
  if (onBridge(x, z)) return 'wood'; if (w.bushes.some(b => Math.hypot(b.x - x, b.z - z) < b.r)) return 'grass';
  return d === 9 || d === 1 ? 'grass' : d === 2 ? 'metal' : d === 4 ? 'ice' : d === 6 || d === 10 ? 'tile' : d === 8 ? 'damp' : 'stone';
}
/** 뒤꿈치와 앞꿈치가 차례로 닿는다. 왼발과 오른발은 높이가 조금 다르다 */
export function footfall(p: Foot, g: number, pan: number, tone: Tone, hiss: Hiss) {
  const R = Math.random, m = [0.78, 1, 1.3, 1.9][p.mass], k = (0.93 + R() * 0.14) * (p.left ? 1.04 : 0.97) / Math.sqrt(m), toe = 0.045 + p.mass * 0.012; g *= (0.85 + R() * 0.3) * (p.who === 'foe' ? 1.25 : p.who === 'ally' ? 0.6 : p.who === 'me' ? 0.8 : 1);
  // 몸무게가 실리는 낮은 소리. 적은 조금 더 묵직하다
  if (p.ground !== 'grass' || p.mass > 1) tone(112 * k * (p.who === 'foe' ? 0.86 : 1), 0.05 + p.mass * 0.015, 'sine', g * 0.32 * m, { to: 55 * k, pan });
  switch (p.ground) {
    case 'stone': hiss(0.045, 420 * k, g * 0.55 * m, pan, 0.9); hiss(0.03, 2300 * k, g * 0.24, pan, 1.6, 'bandpass', toe); break;
    case 'wood': tone(205 * k, 0.07, 'triangle', g * 0.4 * m, { to: 150 * k, pan }); hiss(0.04, 780 * k, g * 0.45, pan, 1.4); if (R() < 0.07) tone(330 * k, 0.16, 'sawtooth', g * 0.05, { to: 400 * k, atk: 0.04, at: toe, pan }); break;
    case 'grass': hiss(0.09, 3100 * k, g * 0.4, pan, 0.7); hiss(0.07, 1500 * k, g * 0.32, pan, 0.8, 'bandpass', toe); break;
    case 'metal': hiss(0.03, 1700 * k, g * 0.42, pan, 1.2); tone(620 * k, 0.1, 'triangle', g * 0.13 * m, { pan }); tone(1490 * k, 0.05, 'sine', g * 0.07, { at: toe, pan }); break;
    case 'ice': hiss(0.05, 4300 * k, g * 0.36, pan, 1.1); hiss(0.05, 3000 * k, g * 0.28, pan, 1.3, 'bandpass', toe); tone(1900 * k, 0.03, 'sine', g * 0.07, { pan }); break;
    case 'tile': tone(880 * k, 0.03, 'triangle', g * 0.16, { pan }); hiss(0.025, 2900 * k, g * 0.42, pan, 1.8); hiss(0.02, 3600 * k, g * 0.2, pan, 2, 'bandpass', toe); break;
    case 'damp': hiss(0.05, 520 * k, g * 0.5 * m, pan, 0.9); for (const [i, v] of [1, 0.4, 0.17].entries()) hiss(0.045, 1500 * k, g * 0.28 * v, pan * (1 - i * 0.6), 1.2, 'bandpass', toe + i * 0.13); break;
    case 'still': tone(1650 * k, 0.12, 'sine', g * 0.12, { pan }); hiss(0.03, 5200 * k, g * 0.3, pan, 1.5); break;
  }
  if (p.wet) { hiss(0.1, 1900 * k, g * 0.38 * m, pan, 0.7, 'bandpass', 0.012); tone(560 * k, 0.045, 'sine', g * 0.1, { to: 1050 * k, at: 0.03, pan }); }
}
