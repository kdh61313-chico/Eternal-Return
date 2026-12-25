// 스틸아워의 음악. 모든 곡은 이 게임을 위해 새로 지었다.
// 다섯 음의 주제(레 라 솔 미 파: 크게 뛰어올랐다가 머뭇거리며 내려온다)가 장면마다 다른 빠르기와 악기로 나온다.
export type Theme = 'lobby' | 'day' | 'night' | 'fight' | 'final' | 'duel';
/** 한 음을 내는 악기들. t는 지금부터 몇 초 뒤, v는 세기 */
export interface Band { box(n: number, t: number, v: number, pan?: number): void; pad(n: number, t: number, d: number, v: number, pan?: number, bright?: number): void; pluck(n: number, t: number, v: number, pan?: number): void; bass(n: number, t: number, d: number, v: number, dirty?: boolean): void; lead(n: number, t: number, d: number, v: number, pan?: number): void; bell(n: number, t: number, v: number): void; kick(t: number, v: number): void; snare(t: number, v: number): void; tick(t: number, v: number, f?: number, pan?: number): void; wood(t: number, v: number, f: number, pan?: number): void }
interface Song { bpm: number; steps: number; ch: number[][]; mel: (number | null)[][] }
const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const note = (s: string) => { const m = /^([A-G])([#b]?)(\d)$/.exec(s)!; return SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; };
const ch = (s: string) => s.split('|').map(b => b.trim().split(/\s+/).map(note)), mel = (s: string) => s.split('|').map(b => b.trim().split(/\s+/).map(x => x === '.' ? null : note(x)));
/** 화음은 [바탕음, 윗음 셋], 가락은 8분음표 칸. 앞 여덟 마디가 A, 뒤 여덟 마디가 B */
export const SONG: Record<Theme, Song> = {
  // 세 박자. 태엽 상자처럼 맴돈다
  lobby: { bpm: 88, steps: 12, ch: ch('D2 F3 A3 E4 | Bb1 F3 A3 D4 | F2 F3 A3 C4 | C2 E3 G3 D4 | G2 F3 Bb3 D4 | D2 F3 A3 D4 | E2 G3 Bb3 D4 | A1 E3 G3 C#4'),
    mel: mel('D5 . A5 . G5 . | E5 . F5 . . . | C5 . A5 . G5 . | E5 . D5 . . . | Bb4 . F5 . D5 . | F5 . D5 . . . | E5 . G5 . Bb5 . | A5 . . . . . | F5 . . E5 D5 . | D5 . . C5 Bb4 . | A4 . C5 . F5 . | G5 . . . E5 . | Bb5 . . A5 G5 . | F5 . . E5 D5 . | G5 . E5 . Bb4 . | C#5 . . . . .') },
  // 낮의 거리. 주제가 밝은 조로 옮겨 온다
  day: { bpm: 96, steps: 16, ch: ch('F2 A3 C4 F4 | C2 G3 C4 E4 | D2 F3 A3 D4 | Bb1 F3 Bb3 D4 | F2 A3 C4 F4 | A1 E3 A3 C4 | G2 F3 Bb3 D4 | C2 E3 G3 C4'),
    mel: mel('F5 . C6 . A5 . G5 . | . . G5 . E5 . . . | F5 . A5 . F5 . D5 . | . . F5 . D5 . . . | C5 . F5 . A5 . C6 . | . . A5 . E5 . . . | D5 . G5 . Bb5 . A5 . | G5 . . . . . . . | . . . . A5 . C6 . | . . G5 . . . . . | . . . . F5 . A5 . | . . D5 . . . . . | A5 . . G5 F5 . C5 . | E5 . . . . . A4 . | Bb4 . D5 . F5 . G5 . | E5 . . . . . . .') },
  // 밤. 주제가 두 마디에 걸쳐 드문드문 흩어진다
  night: { bpm: 70, steps: 16, ch: ch('E2 G3 B3 F#4 | C2 G3 B3 E4 | A1 E3 G3 C4 | B1 F#3 A3 E4 | E2 G3 B3 E4 | G1 D3 G3 B3 | F#2 A3 C4 E4 | B1 F#3 A3 D#4'),
    mel: mel('E5 . . . B5 . . . | . . G5 . . . . . | . . . . E5 . G5 . | F#5 . . . . . . . | . . . . . . G5 . | B5 . . . D5 . . . | . . C5 . . . A4 . | B4 . . . . . . . | . . . . . . . . | . . E5 . . . G5 . | . . . . C5 . . . | . . . . . . . . | G5 . . . E5 . . . | . . D5 . . . . . | A5 . . . E5 . . . | D#5 . . . . . . .') },
  // 교전. 주제를 잘게 쪼개 몰아친다
  fight: { bpm: 140, steps: 16, ch: ch('D2 F3 A3 D4 | D2 F3 A3 D4 | Bb1 F3 Bb3 D4 | C2 E3 G3 C4 | D2 F3 A3 D4 | F2 F3 A3 C4 | G1 G3 Bb3 D4 | A1 E3 G3 C#4'),
    mel: mel('D5 . A5 A5 . G5 . F5 | . F5 . E5 D5 . . . | D5 . Bb5 Bb5 . A5 . F5 | . G5 . E5 C5 . . . | D5 . A5 A5 . G5 . A5 | C6 . . A5 F5 . . . | Bb5 . A5 . G5 . D5 . | E5 . . . C#5 . . . | . . . . . . . . | A4 . D5 . F5 . A5 . | . . . . . . . . | G4 . C5 . E5 . G5 . | D5 . . . F5 . . . | A5 . . . C6 . . . | Bb5 . G5 . D5 . G5 . | A5 . G5 . E5 . C#5 .') },
  // 마지막 구역. 종이 울리고 주제가 높은 데서 천천히 내려온다
  final: { bpm: 116, steps: 16, ch: ch('C2 Eb3 G3 C4 | Ab1 Eb3 Ab3 C4 | F2 F3 Ab3 C4 | G1 D3 G3 B3 | C2 Eb3 G3 D4 | Eb2 Eb3 G3 Bb3 | Ab1 C3 Eb3 Ab3 | G1 D3 F3 B3'),
    mel: mel('C5 . . . G5 . . . | . . Eb5 . . . C5 . | F5 . . . C6 . . . | B5 . . . G5 . . . | C6 . . . G5 . Eb5 . | Bb5 . . . G5 . . . | Ab5 . Eb5 . C5 . Eb5 . | D5 . . . B4 . . . | G5 . Eb5 . G5 . C6 . | . . Ab5 . . . . . | F5 . Ab5 . C6 . Ab5 . | G5 . . . . . . . | Eb6 . D6 . C6 . G5 . | Bb5 . G5 . Eb5 . . . | C6 . . . Ab5 . . . | B5 . . . D6 . . .') },
  // 결투장과 난투. 나무 타악기가 앞에 선다
  duel: { bpm: 126, steps: 16, ch: ch('G1 G3 Bb3 D4 | G1 G3 Bb3 D4 | Eb2 G3 Bb3 Eb4 | F2 F3 A3 C4 | G1 G3 Bb3 D4 | Bb1 F3 Bb3 D4 | C2 G3 C4 Eb4 | D2 F#3 A3 C4'),
    mel: mel('G4 . D5 . . . C5 . | Bb4 . G4 . . . . . | G4 . Eb5 . . . D5 . | C5 . A4 . . . . . | G4 . D5 . . . G5 . | F5 . D5 . . . Bb4 . | C5 . Eb5 . G5 . Eb5 . | D5 . . . F#4 . . . | . . . . . . . . | D5 . . . . . Bb4 . | . . . . . . . . | C5 . . . . . A4 . | G5 . F5 . D5 . . . | . . . . F5 . D5 . | Eb5 . D5 . C5 . G4 . | A4 . C5 . D5 . F#5 .') },
};
/** 16분음표 하나를 연주한다. beat는 곡이 시작된 뒤의 칸 수, at은 지금부터의 초 */
export function perform(T: Theme, beat: number, at: number, I: Band) {
  const S = SONG[T], st = 15 / S.bpm, N = S.steps, s = beat % N, bar = Math.floor(beat / N), i8 = bar % 8, c = S.ch[i8], B = bar % 16 >= 8, turn = Math.floor(bar / 16), late = i8 === 7, m = s % 2 === 0 ? S.mel[bar % 16][s / 2] : null, len = st * N, sw = (T === 'day' || T === 'duel') && s % 2 ? st * 0.22 : 0; at += sw;
  const pads = (v: number, br = 900) => { if (s === 0) for (let i = 1; i < 4; i++) I.pad(c[i], at, len * 1.08, v, (i - 2) * 0.45, br); };
  if (T === 'lobby') {
    pads(B ? 0.05 : 0.034, B ? 1100 : 760); if (s === 0) I.bass(c[0], at, len * 0.9, 0.13); if (s === 4 || s === 8) { I.pluck(c[1 + (s / 4 + i8) % 3], at, 0.05, s === 4 ? -0.35 : 0.35); if (B) I.pluck(c[3] + 12, at, 0.022, 0); }
    if (m) { I.box(m, at, 0.085, 0.12); if (turn % 2 && !B) I.box(m + 12, at + st, 0.022, -0.45); } if (s % 4 === 0) I.tick(at, s ? 0.014 : 0.026, s ? 3300 : 4200, s ? 0.3 : -0.3); if (i8 === 0 && s === 0) I.bell(c[0] + 24, at, 0.035);
  } else if (T === 'day') {
    pads(B ? 0.045 : 0.03, 1000); if (s === 0 || s === 6 || s === 10) I.bass(c[0] + (s === 10 ? 7 : 0), at, st * 3.4, 0.16); if (s % 2 === 0 && (B || s % 4 === 2)) I.pluck(c[[1, 3, 2, 3, 1, 3, 2, 1][s / 2]] + (B && s % 8 === 6 ? 12 : 0), at, 0.05, s % 4 ? 0.4 : -0.4);
    if (m && (bar % 32 < 24 || B)) I.box(m, at, 0.07, 0.15); if (turn % 2 && m && !B) I.lead(m - 12, at, st * 3, 0.018, -0.3);
    if (bar >= 4) { if (s === 0 || s === 8 || (B && s === 11)) I.kick(at, 0.16); if (s === 4 || s === 12) I.snare(at, 0.045); if (s % 2 === 0) I.tick(at, s % 4 ? 0.02 : 0.011, 6800, 0.25); } if (late && s >= 12) I.wood(at, 0.05, 620 - (s - 12) * 70, -0.3 + (s - 12) * 0.2);
  } else if (T === 'night') {
    pads(0.052, 520); if (s === 0) I.bass(c[0], at, len, 0.13); if (m) { I.box(m, at, 0.06, -0.2); I.box(m, at + st * 3, 0.02, 0.5); } if (s === 8 && bar % 2) I.bell(c[0] + 24, at, 0.032); if (s === 6 && bar % 4 === 2) { I.pluck(c[3] + 12, at, 0.026, 0.5); I.pluck(c[2] + 12, at + st * 2, 0.02, -0.5); } if (s % 8 === 0) I.tick(at, 0.017, s ? 3000 : 3900, s ? 0.35 : -0.35); if (B && s === 0) I.kick(at, 0.09); if (B && s === 3) I.kick(at, 0.055);
  } else if (T === 'fight') {
    pads(B ? 0.055 : 0.032, B ? 1700 : 1000); if (s % 2 === 0) I.bass(c[0] + (s === 6 || s === 14 ? 12 : s === 10 ? 7 : 0), at, st * 1.7, 0.12, true); if (s % 4 === 0 || (s === 14 && bar % 2) || (B && s === 7)) I.kick(at, 0.34); if (s === 4 || s === 12) I.snare(at, 0.13); if (late && s > 11) I.snare(at, 0.05 + (s - 12) * 0.025); I.tick(at, s % 4 === 2 ? 0.032 : 0.013, 7600, 0.2);
    if (m) { I.lead(m, at, st * 1.9, 0.04, 0.12); if (turn % 2 || B) I.lead(m - 12, at, st * 1.7, 0.03, -0.25); } if (!B && s % 4 === 2) I.pluck(c[1 + ((s >> 2) + bar) % 3] + 12, at, 0.032, -0.45); if (i8 === 0 && s === 0) I.bell(c[0] + 24, at, 0.05);
  } else if (T === 'final') {
    pads(0.055, B ? 1300 : 760); if (s === 0 || s === 8) I.bass(c[0], at, st * 7, 0.15); if (s === 0 || s === 8) I.kick(at, 0.32); if (s === 3 || s === 11) I.kick(at, 0.18); if (B && s === 12) I.snare(at, 0.075); if (late && s % 2 === 0 && s > 7) I.snare(at, 0.03 + s * 0.005);
    if (s === 0 && bar % 2 === 0) I.bell(c[0] + 24, at, 0.075); if (s % 2 === 0) I.pluck(c[1 + (s / 2) % 3] + 12, at, B ? 0.04 : 0.026, s % 4 ? 0.4 : -0.4); if (m) { I.box(m, at, 0.07, 0.1); if (B) I.lead(m, at, st * 3.5, 0.02, -0.15); } if (s % 4 === 2) I.tick(at, 0.024, 5200, -0.2);
  } else {
    pads(0.028, 900); if (s === 0 || s === 3 || s === 6 || s === 10) I.bass(c[0] + (s === 6 ? 12 : s === 10 ? 7 : 0), at, st * 2, 0.15, B); if (s === 0 || s === 6 || (B && s === 10)) I.kick(at, 0.3); if (s === 4 || s === 12) { I.snare(at, 0.08); I.wood(at, 0.08, 880, -0.2); } const w = [2, 5, 7, 9, 11, 14, 15].indexOf(s); if (w >= 0) I.wood(at, B ? 0.075 : 0.05, [520, 660, 440, 590, 520, 740, 660][w], w % 2 ? 0.4 : -0.4); if (late && s > 9) I.wood(at, 0.07, 400 + s * 28, 0);
    if (m) { I.pluck(m, at, 0.1, 0.1); I.box(m + 12, at, 0.024, -0.2); } if (B && s % 4 === 2) I.tick(at, 0.022, 7000, 0.3);
  }
}
