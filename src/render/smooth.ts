// 규칙은 1초에 20번 계산한다. 화면은 조금 과거의 두 순간 사이를 일정한 속도로 이어 그려서 끊김을 없앤다.
export type Snap = [number, number, number];
export class Clock {
  private off = Infinity; private gap = 50; private last = 0; now = 0;
  /** 새 상태가 왔다. t는 게임 시각(ms), at은 실제 시각(ms) */
  arrive(t: number, at: number) { const d = at - t; if (!isFinite(this.off) || d < this.off || d - this.off > 400) this.off = d; if (t > this.last && t - this.last < 400) this.gap += (t - this.last - this.gap) * 0.2; this.last = t; }
  /** 지금 그려야 할 게임 시각 */
  tick(at: number, dt: number) { this.off += dt * 3; const want = at - this.off - this.gap * 1.6; this.now = Math.abs(want - this.now) > 300 ? want : this.now + dt * 1000 + (want - this.now - dt * 1000) * Math.min(1, dt * 6); return this.now; }
}
export const push = (h: Snap[], s: Snap) => { const l = h[h.length - 1]; if (l && s[0] <= l[0]) { h[h.length - 1] = s; return; } if (l && Math.hypot(s[1] - l[1], s[2] - l[2]) > 13) h.length = 0; h.push(s); if (h.length > 8) h.shift(); };
export function sample(h: Snap[], t: number): [number, number] {
  let i = h.length - 1; while (i > 0 && h[i - 1][0] > t) i--; const b = h[i], a = h[i - 1]; if (!a) return [b[1], b[2]];
  const k = Math.max(0, Math.min(1.5, (t - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
