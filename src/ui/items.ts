// 화면에서 쓰는 아이콘. 재료, 장비, 소모품은 render/itemart.ts 가 찍은 그림을 쓴다.
import { consArt, itemArt, matArt } from '../render/itemart.ts';
const f = (d: string, c: string, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, o = (x: number, y: number, r: number, c: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`, l = (d: string, c: string, w = 2.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const svg = (s: string) => `<svg viewBox="0 0 32 32" aria-hidden="true">${s}</svg>`;
const pic = (u: string) => `<img draggable="false" alt="" src="${u ?? ''}">`;
export const matIcon = (m: number) => pic(matArt[m]), itemIcon = (id: number) => pic(itemArt[id]), consIcon = (i: number) => pic(consArt[i]);
export const UI_ICON: Record<string, string> = {
  solo: svg(o(16, 10, 5.4, 'currentColor') + f('M6 28c0-7 4-11 10-11s10 4 10 11z', 'currentColor')), duo: svg(o(11, 11, 4.6, 'currentColor') + o(21, 11, 4.6, 'currentColor') + f('M2 27c0-6 4-9 9-9s5 2 5 2 1-2 5-2 9 3 9 9z', 'currentColor')), squad: svg(o(16, 9, 4.6, 'currentColor') + o(7, 13, 3.6, 'currentColor') + o(25, 13, 3.6, 'currentColor') + f('M8 28c0-7 3-11 8-11s8 4 8 11zM1 26c0-5 2-7 6-7l-1 7zM31 26c0-5-2-7-6-7l1 7z', 'currentColor')),
  gear: svg(l('M16 11a5 5 0 100 10 5 5 0 000-10zM16 3v4M16 25v4M3 16h4M25 16h4M7 7l3 3M22 22l3 3M25 7l-3 3M10 22l-3 3', 'currentColor', 2.6)), sec: svg(f('M7 3h18v4l-6 9 6 9v4H7v-4l6-9-6-9z', '#e0a83e') + f('M10 8h12l-6 8zM16 18l5 8H11z', '#fff0c0')), skull: svg(l('M8 8l16 16M24 8L8 24', 'currentColor', 3)),
  book: svg(f('M4 6c5-2 9-1 12 1 3-2 7-3 12-1v20c-5-2-9-1-12 1-3-2-7-3-12-1z', 'currentColor') + l('M16 8v18', '#0a1017', 1.6)), help: svg(l('M10 12a6 6 0 1110 4c-3 2-4 2-4 5M16 26v.5', 'currentColor', 3.4)), user: svg(o(16, 11, 6, 'currentColor') + f('M4 29c0-8 5-11 12-11s12 3 12 11z', 'currentColor')), door: svg(f('M7 4h13v24H7z', 'currentColor') + l('M23 16h6M26 13l3 3-3 3', 'currentColor', 2.4)),
  bag: svg(f('M8 11h16l2 17H6z', 'currentColor') + l('M12 13V9a4 4 0 018 0v4', 'currentColor', 2.4)), map: svg(f('M4 8l8-3v19l-8 3zM13 5l7 3v19l-7-3zM21 8l7-3v19l-7 3z', 'currentColor')), ping: svg(f('M16 3a9 9 0 019 9c0 7-9 17-9 17S7 19 7 12a9 9 0 019-9zm0 5a4 4 0 100 8 4 4 0 000-8z', 'currentColor')), menu: svg(l('M6 9h20M6 16h20M6 23h20', 'currentColor', 3)),
};
