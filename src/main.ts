import './ui/style.css';
import { Menu } from './ui/menu.ts'; import { Game } from './game.ts'; import { h, $ } from './ui/dom.ts'; import { initAudio } from './audio.ts'; import { loadModels } from './render/assets.ts'; import { makeArt } from './render/itemart.ts';
const menu: Menu = new Menu((p, mode) => { const cv = menu.canvasForGame(); try { (window as any).__game = new Game(p, mode, cv, menu); } catch (e) { fail(e); } });
function fail(e: unknown) { console.error(e); $('#ui').replaceChildren(h('div.dlg', {}, h('div.card', {}, h('h2', {}, '화면을 켜지 못했습니다'), h('p', {}, '브라우저의 하드웨어 가속(WebGL)을 켜거나, 다른 브라우저로 열어 주세요.'), h('button.main', { onclick: () => location.reload() }, '다시 열기')))); }
addEventListener('pointerdown', () => initAudio(), { once: true }); addEventListener('keydown', () => initAudio(), { once: true });
const bar = h('i'), box = h('div.load', {}, h('div.logo', {}, '스틸아워'), h('div.lbar', {}, bar)); $('#ui').replaceChildren(box);
loadModels(k => { bar.style.transform = `scaleX(${k * 0.6})`; }).then(() => makeArt(k => { bar.style.transform = `scaleX(${0.6 + k * 0.4})`; })).then(() => menu.open()).catch(e => { console.error(e); if (!document.querySelector('.home')) $('#ui').replaceChildren(h('div.dlg', {}, h('div.card', {}, h('h2', {}, '게임 파일을 불러오지 못했습니다'), h('p', {}, '인터넷 연결을 확인하고 다시 열어 주세요.'), h('button.main', { onclick: () => location.reload() }, '다시 열기')))); });
