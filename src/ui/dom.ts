export type Kid = Node | string | null | undefined | false;
export function h(tag: string, props: Record<string, any> = {}, ...kids: (Kid | Kid[])[]): HTMLElement { const [t, ...cls] = tag.split('.'), e = document.createElement(t || 'div'); if (cls.length) e.className = cls.join(' '); for (const k in props) { const v = props[k]; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v; else if (v === true) e.setAttribute(k, ''); else if (v !== false && v !== undefined && v !== null) e.setAttribute(k, v); } for (const c of kids.flat()) if (c || c === '') e.append(c as Node); return e; }
export const $ = (s: string, r: ParentNode = document) => r.querySelector(s) as HTMLElement;
/** 바뀔 때만 다시 그린다 */
export class Memo { private m = new Map<string, string>(); run(k: string, dep: unknown, f: () => void) { const j = JSON.stringify(dep); if (this.m.get(k) !== j) { this.m.set(k, j); f(); } } clear() { this.m.clear(); } }
export const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
