// 첫 수업: 연습장에서 여덟 가지를 직접 해 본다. 한 번에 하나만 보여 주고, 해내면 다음으로 넘어간다.
import type { View } from '../sim/view.ts';
import { h } from './dom.ts';
import { S, keyName, touch } from '../settings.ts';
import { play } from '../audio.ts';
import { graduate } from '../profile.ts';
interface Seen { box: boolean; craft: boolean }
interface Step { t: string; d: string; in?: (l: Lesson, v: View) => void; ok: (l: Lesson, v: View) => number }
const K = (k: string) => keyName(S.keys[k]);
const STEPS: Step[] = [
  { t: '움직이기', d: touch ? '왼쪽 조작대를 밀어 걸어 보세요.' : '바닥을 우클릭한 채로 끌어 보세요.', ok: (l, v) => { const p = l.at; if (p) l.sum += Math.min(2, Math.hypot(v.me.x - p.x, v.me.z - p.z)); l.at = { x: v.me.x, z: v.me.z }; return l.sum / 8; } },
  { t: '공격하기', d: touch ? '과녁 가까이에서 공격 단추를 누르세요.' : '앞에 선 과녁을 우클릭하세요.', in: l => { l.hits = 0; }, ok: l => l.hits / 4 },
  { t: '스킬 쓰기', d: touch ? 'Q, W, E 단추를 끌어 조준하고 놓으세요.' : `과녁 쪽에 마우스를 두고 ${'Q'}, W, E를 눌러 보세요.`, in: l => l.used.clear(), ok: l => ['Q', 'W', 'E'].filter(k => l.used.has(k)).length / 3 },
  { t: '보관함 열기', d: touch ? '노란 표시가 뜬 보관함으로 가서 여세요. 필요한 재료는 저절로 하나씩 줍고, 누르면 바로 줍습니다.' : `노란 표시가 뜬 보관함을 클릭하세요. 필요한 재료는 저절로 하나씩 줍고, 클릭하면 바로 줍습니다.`, in: l => { l.send(5); l.seen.box = false; }, ok: (l, v) => l.seen.box ? v.craft >= 0 ? 1 : 0.5 : 0 },
  { t: '장비 만들기', d: '재료가 모이면 어디서든 바로 만들 수 있습니다. 만들기를 누르세요.', in: l => { l.seen.craft = false; }, ok: l => +l.seen.craft },
  { t: '사냥하기', d: '짐승이 왔습니다. 쓰러뜨리면 경험치와 재료를 얻습니다.', in: l => { l.send(6); l.sum = 0; }, ok: (l, v) => { const b = v.units.find(u => u.k === 'b' && u.ch === 1); if (b) { l.sum = 1; return 1 - b.hp / b.mx - 0.01; } return l.sum ? 1 : 0; } },
  { t: '앉아서 쉬기', d: touch ? '싸움이 끝나고 4초 뒤, 쉼 단추를 눌러 체력을 채우세요.' : '싸움이 끝나고 4초 뒤에 앉으면 체력이 빠르게 찹니다.', in: l => { l.used.delete('rest'); }, ok: (l, v) => { if (v.chan?.w === 'rest') l.used.add('rest'); return +l.used.has('rest'); } },
  { t: '지도 읽기', d: touch ? '작은 지도를 눌러 크게 펼쳐 보세요. 번호가 붙은 길이 내 루트입니다.' : '지도를 펼쳐 보세요. 번호가 붙은 길이 내 루트입니다.', ok: l => +l.map },
];
const KEY: (string | null)[] = [null, null, null, 'all', 'craft', null, 'rest', 'map'];
export class Lesson {
  sum = 0; hits = 0; at: { x: number; z: number } | null = null; used = new Set<string>(); map = false; private i = -1; private wait = 0; private el = h('div.lesson.p'); private bar = h('i'); over = false;
  constructor(root: HTMLElement, public seen: Seen, public send: (i: number) => void, private craft: () => void, private leave: () => void) { root.append(this.el); }
  update(v: View, map: boolean) {
    if (this.over) return; this.map = map; if (this.i < 0) return this.next(v); const now = performance.now();
    if (this.wait) { if (now > this.wait) { this.wait = 0; this.next(v); } return; }
    const q = Math.max(0, Math.min(1, STEPS[this.i].ok(this, v))); this.bar.style.transform = `scaleX(${q})`; if (q >= 1) { this.wait = now + 900; this.el.classList.add('ok'); play('level', 0.7); }
  }
  private next(v: View) {
    this.i++; this.el.classList.remove('ok'); const s = STEPS[this.i]; if (!s) return this.done(); s.in?.(this, v); this.bar.style.transform = 'scaleX(0)'; const k = !touch && KEY[this.i];
    this.el.replaceChildren(...[h('div.ln', {}, h('b.num', {}, String(this.i + 1)), h('span.num', {}, `/ ${STEPS.length}`)), h('div.lx', {}, h('h3', {}, s.t, k ? h('kbd', {}, K(k)) : null), h('p', {}, s.d), h('div.lb', {}, this.bar)), this.i === 4 ? h('button.main', { onclick: () => this.craft() }, '만들기') : null, h('button.skip', { onclick: () => { play('ui'); this.wait = 0; this.next(v); } }, '건너뛰기')].filter(Boolean) as Node[]);
  }
  private done() {
    this.over = true; const c = graduate(); play('epic', 0.8); this.el.classList.add('fin');
    this.el.replaceChildren(h('div.lx', {}, h('h3', {}, '첫 수업을 마쳤습니다'), h('p', {}, '생존에서는 구역이 차례로 멈춥니다. 지도에서 멈출 곳을 확인하고, 루트를 따라 장비를 만들며 마지막 구역까지 살아남으세요.'), c ? h('p.gain', {}, `동전 ${c}개와 초대장 한 장을 받았습니다`) : null), h('div.two', {}, h('button.main', { onclick: () => this.leave() }, '첫 판 하러 가기'), h('button', { onclick: () => this.el.remove() }, '더 연습하기')));
  }
}
