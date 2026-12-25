// 스틸아워의 환경음. 멈춘 비, 바람, 실내의 울림과 구역마다 드문드문 나는 소리를 전부 합성한다.
export interface Place { /** 구역 번호. -1은 로비 */ d: number; /** 건물 안 */ hall: boolean; /** 0 바깥이나 1층, 1 위층, -1 지하 */ lv: number; /** 날씨 번호 */ wx: number; night: boolean; frozen: boolean }
export interface Kit { ac: AudioContext; out: AudioNode; wet: AudioNode; noise: AudioBuffer; tone(f: number, d: number, t: OscillatorType, g: number, o?: object): void; hiss(d: number, f: number, g: number, pan?: number, q?: number, type?: BiquadFilterType, at?: number, out?: AudioNode): void }
type Bed = 'drizzle' | 'pour' | 'wind' | 'high' | 'room' | 'deep' | 'spark';
/** 바탕에 깔리는 소리: 거르는 방식, 높이, 폭, 빠르기 */
const BEDS: Record<Bed, [BiquadFilterType, number, number, number]> = { drizzle: ['highpass', 2600, 0.4, 1], pour: ['bandpass', 1000, 0.45, 0.63], wind: ['bandpass', 230, 0.9, 0.31], high: ['bandpass', 760, 3.2, 0.42], room: ['lowpass', 170, 0.7, 0.5], deep: ['lowpass', 85, 1.4, 0.36], spark: ['highpass', 6200, 0.8, 1.4] };
/** 자리에 맞는 바탕 소리의 크기 */
export function mix(p: Place): Record<Bed, number> {
  const inn = p.hall || p.lv !== 0, low = p.lv < 0, r = p.wx === 1, m: Record<Bed, number> = { drizzle: r ? 0.05 : 0.012, pour: r ? 0.15 : 0.022, wind: p.night ? 0.13 : 0.075, high: 0, room: 0, deep: 0, spark: 0 };
  if (p.wx === 2) { m.wind *= 0.5; m.drizzle *= 0.4; m.deep = 0.1; } if (p.wx === 3) m.spark = 0.014; if (p.wx === 4) { m.wind = 0.22; m.high = 0.05; } if (p.wx === 5) { m.wind *= 0.6; m.pour = 0; }
  // 멈춘 구역에서는 비도 바람도 멎고 낮은 울림만 남는다
  if (p.frozen) { m.drizzle = m.pour = m.spark = 0; m.wind *= 0.25; m.high = 0.03; m.deep = 0.24; }
  if (inn) { m.drizzle *= low ? 0 : 0.25; m.pour *= low ? 0.05 : 0.6; m.wind *= low ? 0.1 : 0.35; m.high *= low ? 0 : 0.3; m.spark *= 0.2; m.room = low ? 0.1 : 0.12; if (low) m.deep = Math.max(m.deep, 0.2); }
  return m;
}
export class Ambient {
  private g = {} as Record<Bed, GainNode>; private lid: BiquadFilterNode; private p: Place = { d: -1, hall: false, lv: 0, wx: 0, night: true, frozen: false }; private next = 0; private gust = 0;
  constructor(private k: Kit) {
    const a = k.ac; this.lid = a.createBiquadFilter(); this.lid.type = 'lowpass'; this.lid.frequency.value = 9000; this.lid.connect(k.out);
    for (const n of Object.keys(BEDS) as Bed[]) { const [t, f, q, r] = BEDS[n], s = a.createBufferSource(), b = a.createBiquadFilter(), v = a.createGain(); s.buffer = k.noise; s.loop = true; s.playbackRate.value = r; b.type = t; b.frequency.value = f; b.Q.value = q; v.gain.value = 0; s.connect(b).connect(v).connect(n === 'room' || n === 'deep' ? k.out : this.lid); s.start(0, Math.random() * k.noise.duration); this.g[n] = v; }
    this.set(this.p, 0.2);
  }
  /** 자리가 바뀌면 천천히 갈아탄다 */
  set(p: Place, tc = 0.9) { this.p = p; const t = this.k.ac.currentTime, m = mix(p); for (const n of Object.keys(m) as Bed[]) this.g[n].gain.setTargetAtTime(m[n], t, tc); this.lid.frequency.setTargetAtTime(p.lv < 0 ? 380 : p.hall || p.lv > 0 ? 950 : 9000, t, Math.min(tc, 0.25)); }
  /** 0.25초마다 부른다. at은 확인용으로 미리 예약할 때만 쓴다 */
  tick(at = 0) {
    const t = this.k.ac.currentTime + at, p = this.p, inn = p.hall || p.lv !== 0;
    if (t >= this.gust) { const m = mix(p), k = 0.55 + Math.random() * 0.9, d = 2.5 + Math.random() * 4; this.g.wind.gain.setTargetAtTime(m.wind * k, t, d * 0.35); if (m.high) this.g.high.gain.setTargetAtTime(m.high * k * k, t, d * 0.3); this.gust = t + d; }
    if (t < this.next) return; const first = this.next === 0; this.next = t + (p.wx === 1 && inn && p.lv >= 0 ? 0.25 + Math.random() * 0.7 : 2.6 + Math.random() * 5.5); if (first) return; this.one(at, inn);
  }
  private one(at: number, inn: boolean) {
    const p = this.p, R = Math.random, pan = R() * 1.6 - 0.8, g = 0.036 * (0.6 + R() * 0.7), out = this.k.out, T = (f: number, d: number, ty: OscillatorType, v: number, o: object = {}) => this.k.tone(f * (0.97 + R() * 0.06), d, ty, v, { pan, out, ...o, at: at + ((o as { at?: number }).at ?? 0) }), H = (d: number, f: number, v: number, q = 1, dt = 0, ty: BiquadFilterType = 'bandpass') => this.k.hiss(d, f, v, pan, q, ty, at + dt, out);
    // 물방울이 떨어지고 메아리가 두 번 따라온다
    const drip = () => { const f = 700 + R() * 700; for (const [i, k] of [1, 0.4, 0.16].entries()) T(f, 0.07, 'sine', g * 1.3 * k, { to: f * 1.7, at: i * 0.21 }); };
    if (p.frozen) { const f = 1500 + R() * 1300; T(f, 1.8, 'sine', g * 0.5, { atk: 0.3 }); T(f * 1.5, 1.4, 'sine', g * 0.25, { atk: 0.4, at: 0.1 }); return; }
    if (p.lv < 0) { if (R() < 0.7) drip(); else T(64, 1.6, 'triangle', g * 2.4, { to: 52, atk: 0.4 }); return; }
    if (p.wx === 1 && inn) { H(0.03, 1700 + R() * 1500, g * 1.6, 2); T(420 + R() * 300, 0.04, 'triangle', g * 0.5); return; }
    if (p.wx === 3 && R() < 0.6) { for (let i = 0; i < 4; i++) H(0.02, 5200 + R() * 2400, g * 1.5, 2, i * 0.05 + R() * 0.03); return; }
    if (p.wx === 2 && R() < 0.35) { T(98, 2.4, 'sawtooth', g * 0.35, { atk: 0.7 }); T(147, 2.2, 'sine', g * 0.9, { atk: 0.7 }); return; }
    if (inn) { if (R() < 0.5) { T(150 + R() * 70, 0.3, 'sawtooth', g * 0.3, { to: 190 + R() * 60, atk: 0.06 }); H(0.2, 700, g * 0.6, 3); } else { T(1900, 0.03, 'square', g * 0.35); T(1450, 0.03, 'square', g * 0.3, { at: 0.5 }); T(1900, 0.03, 'square', g * 0.3, { at: 1 }); } return; }
    switch (p.d) {
      case 0: T(294, 2.6, 'sine', g * 1.2, { atk: 0.02 }); T(811, 1.1, 'sine', g * 0.35); break; // 종이 바람에 스친다
      case 1: H(0.5, 3600, g * 0.9, 0.8); T(2300, 0.4, 'sine', g * 0.4, { at: 0.2 }); break; // 잎과 유리
      case 2: T(410, 0.6, 'triangle', g); T(1130, 0.3, 'triangle', g * 0.4); H(0.06, 2600, g, 2); break; // 선로의 쇳소리
      case 3: for (let i = 0; i < 4; i++) { H(0.07, i % 2 ? 1100 : 650, g * 1.4, 1.2, i * 0.32); T(i % 2 ? 130 : 95, 0.09, 'triangle', g, { at: i * 0.32 }); } break; // 멀리서 도는 인쇄기
      case 4: H(0.05, 4200, g * 1.5, 2); T(1700, 0.22, 'sine', g * 0.7, { to: 620 }); H(0.3, 5200, g * 0.4, 1, 0.05); break; // 얼음이 갈라진다
      case 5: H(1, 4600, g * 0.7, 0.7); T(1250, 0.3, 'sine', g * 0.4, { at: 0.4 }); T(1500, 0.3, 'sine', g * 0.35, { at: 0.62 }); break; // 철판과 풍경
      case 6: H(1.4, 2600, g * 1.4, 0.6); H(0.8, 900, g * 0.8, 1, 0.2); break; // 증기가 샌다
      case 7: for (let i = 0; i < 4; i++) T(190 + R() * 160, 0.09, 'sine', g * 1.3, { to: 420 + R() * 120, at: i * 0.13 + R() * 0.05 }); break; // 염료가 끓는다
      case 8: drip(); break;
      case 9: if (p.night) for (let i = 0; i < 6; i++) T(4100, 0.035, 'sine', g * 0.45, { at: i * 0.07 + (i > 2 ? 0.25 : 0) }); else for (let i = 0; i < 3; i++) T(2300 + R() * 500, 0.09, 'sine', g * 0.6, { to: 2900 + R() * 500, at: i * 0.15 }); break; // 밤벌레와 새
      case 10: for (const [i, f] of [587, 880, 1319].entries()) T(f, 1.6, 'sine', g * 0.45, { at: i * 0.28, atk: 0.05 }); break; // 별자리 기계
      case 11: T(170, 0.7, 'sawtooth', g * 0.35, { to: 225, atk: 0.15 }); H(0.6, 520, g * 0.8, 4); break; // 무대 나무가 삐걱인다
      case 12: for (let i = 0; i < 4; i++) { T(i % 2 ? 300 : 380, 0.05, 'triangle', g * 1.8, { at: i * 0.6 }); H(0.02, 2100, g * 1.2, 2, i * 0.6); } break; // 대시계의 초침
      default: if (R() < 0.5) drip(); else T(294, 2.4, 'sine', g * 0.8, { atk: 0.02 });
    }
  }
}
