export type Kid = Node | string | null | undefined | false;
export function h(tag: string, props: Record<string, any> = {}, ...kids: (Kid | Kid[])[]): HTMLElement { const [t, ...cls] = tag.split('.'), e = document.createElement(t || 'div'); if (cls.length) e.className = cls.join(' '); for (const k in props) { const v = props[k]; if (k.startsWith('on')) bind(e, k.slice(2), v); else if (k === 'style') e.style.cssText = v; else if (v === true) e.setAttribute(k, ''); else if (v !== false && v !== undefined && v !== null) e.setAttribute(k, v); } for (const c of kids.flat()) if (c || c === '') e.append(c as Node); return e; }
type Hs = Record<string, ((e: any) => void) | undefined>; const HS = new WeakMap<Element, Hs>();
/** 처리기를 바꿔 끼울 수 있게 한 겹 감싼다. 화면을 고쳐 쓸 때 옛 요소가 새 처리기를 받는다 */
function bind(e: HTMLElement, k: string, f: (e: any) => void) { let m = HS.get(e); if (!m) HS.set(e, m = {}); if (!(k in m)) e.addEventListener(k, function (this: Element, x) { const g = HS.get(e)?.[k]; if (g) g.call(this, x); }); m[k] = f; }
/** 옛 화면에서 달라진 곳만 새 화면에 맞춘다. 그대로인 요소는 건드리지 않아 깜빡이지 않는다 */
export function patch(a: Element, b: Element) {
  const keep = b.hasAttribute('data-keep'); for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value); for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !(keep && (name === 'style' || name === 'class'))) a.removeAttribute(name);
  const x = HS.get(a), y = HS.get(b); if (x) for (const k in x) x[k] = undefined; if (y) for (const k in y) bind(a as HTMLElement, k, y[k]!);
  const A = [...a.childNodes], B = [...b.childNodes]; B.forEach((n, i) => { const o = A[i]; if (!o) return a.append(n); if (n.nodeType !== o.nodeType || n.nodeName !== o.nodeName || n.nodeName === 'CANVAS' || n.nodeName === 'INPUT') return a.replaceChild(n, o); if (n.nodeType === 3) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; } else patch(o as Element, n as Element); }); for (const o of A.slice(B.length)) o.remove();
}
export const $ = (s: string, r: ParentNode = document) => r.querySelector(s) as HTMLElement;
/** 바뀔 때만 다시 그린다 */
export class Memo { private m = new Map<string, string>(); run(k: string, dep: unknown, f: () => void) { const j = JSON.stringify(dep); if (this.m.get(k) !== j) { this.m.set(k, j); f(); } } clear() { this.m.clear(); } }
export const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
