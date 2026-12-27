// 휴대폰 웹: 처음 만지는 순간 전체화면으로 바꾸고 가로로 눕힌다. 브라우저는 손이 닿아야만 허락한다.
import { S, touch } from './settings.ts';
const el = document.documentElement as any, doc = document as any;
/** 설치한 앱이나 홈 화면 앱은 이미 전체화면이다 */
const app = !!(window as any).Capacitor?.isNativePlatform?.() || matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || !!(navigator as any).standalone;
const ask = el.requestFullscreen ?? el.webkitRequestFullscreen;
export const iphone = /iPhone|iPod/.test(navigator.userAgent), needHome = touch && !app && !ask;
export function goFull() {
  if (!S.full || app || !ask || doc.fullscreenElement || doc.webkitFullscreenElement) return;
  try { Promise.resolve(ask.call(el, { navigationUI: 'hide' })).then(() => (screen.orientation as any)?.lock?.('landscape')).catch(() => { /* 허락하지 않는 브라우저 */ }); } catch { /* 지원하지 않음 */ }
}
export function leaveFull() { if (doc.fullscreenElement) doc.exitFullscreen?.().catch(() => { }); }
// 뒤로 가기 등으로 풀려도 다음에 만지면 돌아온다
if (touch && !app) for (const k of ['touchend', 'click']) addEventListener(k, e => { const t = e.target as HTMLElement; if (t?.tagName === 'INPUT' || t?.closest?.('[data-full]')) return; goFull(); }, { capture: true, passive: true });
