// 같은 장비의 봇끼리 싸움을 붙여 교전 길이를 잰다
import { Sim } from '../src/sim/sim.ts'; import { fill } from '../src/sim/setup.ts'; import { Rng } from '../src/sim/world.ts'; import { CHARS, chain } from '../src/sim/data.ts';
const med = (l: number[]) => l.sort((a, b) => a - b)[l.length >> 1] ?? 0, wins = CHARS.map(() => 0), n = CHARS.map(() => 0);
for (const [name, tier, lv] of [['희귀 7레벨', 1, 7], ['영웅 13레벨', 2, 13], ['영웅 18레벨', 2, 18]] as const) for (const size of [1, 3]) { const L: number[] = [];
  for (let g = 0; g < 45; g++) { const mode = size === 1 ? 'solo' : 'squad', s = new Sim({ mode, seed: g * 7 + 1, difficulty: 1, players: fill(mode, [], new Rng(g * 7 + 1)) }); s.beasts = []; s.t = 1900; s.tick = 38000; s.objs = []; s.T = { ...s.T, freeze: [], shrink: 1e9 }; const A = s.actors.slice(0, size), B = s.actors.slice(size, size * 2);
    for (const o of s.actors.slice(size * 2)) { o.alive = false; o.reviveAt = 0; o.bot = null; } for (const q of s.teams) if (q.id > 1) q.alive = false;
    [...A, ...B].forEach((a, i) => { a.level = lv; a.equip = a.lo.lines.map(l => ({ id: chain(l, a.lo.br)[tier], tune: 0 })); const p = Math.ceil(lv / 2); a.sk = { Q: Math.min(5, p), W: Math.min(5, p - 2), E: Math.min(5, p - 2), R: lv >= 16 ? 3 : lv >= 11 ? 2 : 1 }; a.pts = 0; s.recalc(a, true); const side = i < size ? -1 : 1; Object.assign(a, s.world.nearestOpen({ x: side * 5, z: 14 + (i % size) * 2 })); });
    let t0 = 0, end = 0; for (let i = 0; i < 20 * 90 && !end; i++) { s.step(); s.events = []; if (!t0 && [...A, ...B].some(a => a.hp < a.maxHp)) t0 = s.t; if (!A.some(a => a.alive && !a.down) || !B.some(a => a.alive && !a.down)) end = s.t; }
    if (end) L.push(end - t0); if (size === 1 && end) { n[A[0].lo.char]++; n[B[0].lo.char]++; wins[(A[0].alive ? A[0] : B[0]).lo.char]++; } }
  console.log(`${name} ${size}대${size}: 중앙값 ${med(L).toFixed(1)}초 (${L.length}판)`); }
console.log('1대1 승률', CHARS.map((c, i) => `${c.name} ${(wins[i] / n[i] * 100).toFixed(0)}%`).join(', '));
