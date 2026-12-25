// 음악을 수치로 확인한다. npx vite --port 5199 를 켜 두고 실행한다. 폴더를 주면 곡마다 wav를 남긴다.
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), dir = process.argv[2];
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('오류', e.message)); await p.goto('http://localhost:5199/tools/preview.html');
for (const T of ['lobby', 'day', 'night', 'fight', 'final', 'duel']) {
  const r = await p.evaluate(async T => {
    const SR = 32000, M = await import('/src/music.ts'), S = M.SONG[T], bars = 16, D = bars * S.steps * 15 / S.bpm + 2; window.AudioContext = function () { return window.__ac = new OfflineAudioContext(2, Math.ceil(SR * D), SR); };
    const a = await import('/src/audio.ts?t=' + T); Object.assign(a.vol, { amb: 0, sfx: 0, ui: 0, music: 0.5, master: 1 }); a.initAudio(); a.rehearse(T, 0, bars); const t0 = performance.now(), buf = await window.__ac.startRendering(), ms = performance.now() - t0, L = buf.getChannelData(0), R = buf.getChannelData(1);
    let peak = 0, bad = 0; for (const v of L) { peak = Math.max(peak, Math.abs(v)); if (!isFinite(v)) bad++; } const bar = SR * S.steps * 15 / S.bpm, lv = []; for (let i = 0; i < bars; i++) { let e = 0; for (let j = Math.floor(i * bar); j < (i + 1) * bar; j++) e += L[j] ** 2; lv.push(Math.round(10 * Math.log10(e / bar + 1e-9))); }
    const clash = []; S.mel.forEach((m, i) => m.forEach((n, k) => { if (n === null || k % (S.steps === 12 ? 2 : 4)) return; const d = S.ch[i % 8].map(c => (n - c + 120) % 12); if (d.includes(1) && !d.includes(0)) clash.push([i + 1, k, n]); }));
    const pcm = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { pcm[i * 2] = Math.max(-1, Math.min(1, L[i] * 1.6)) * 32000; pcm[i * 2 + 1] = Math.max(-1, Math.min(1, R[i] * 1.6)) * 32000; } let s = ''; const u = new Uint8Array(pcm.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return { len: +D.toFixed(1), peak: +peak.toFixed(2), bad, lv: lv.join(' '), cost: +(ms / D / 10).toFixed(1), clash, wav: btoa(s) };
  }, T);
  if (dir) { const d = Buffer.from(r.wav, 'base64'), h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(32000, 24); h.writeUInt32LE(128000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(`${dir}/${T}.wav`, Buffer.concat([h, d])); }
  delete r.wav; console.log(T, JSON.stringify(r));
}
await b.close();
