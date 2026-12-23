// 도시: 땅 셰이더, 건물, 소품. 충돌 모양은 sim/world.ts 가 정하고 여기서는 그 위에 모델을 맞춰 얹는다.
import * as T from 'three';
import { CENTER, DISTRICTS, R_CENTER, R_MAP } from '../sim/data.ts';
import { polar, Rng, type Block, type World } from '../sim/world.ts';
import { props } from './assets.ts';
import { bake, stationMesh, toon } from './models.ts';
const PI = Math.PI, UP = new T.Vector3(0, 1, 0);

/** 바닥 무늬. 0 보도블록 1 풀밭 2 벽돌 3 큰 판석 */
function tile(kind: number): T.CanvasTexture {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d')!, r = new Rng(40 + kind), gray = (v: number) => `rgb(${v},${v},${v})`;
  const slab = (w: number, h: number, gap: number, lo: number, hi: number, shift: boolean) => { g.fillStyle = gray(128); g.fillRect(0, 0, S, S); for (let y = 0; y < S / h; y++) for (let x = -1; x <= S / w; x++) { const v = Math.round(((x + S / w) % (S / w) * 71 + y * 37) % 11 / 11 * (hi - lo) + lo), X = x * w + (shift && y % 2 ? w / 2 : 0); g.fillStyle = gray(v); g.fillRect(X + gap, y * h + gap, w - gap * 2, h - gap * 2); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(X + gap, y * h + gap, w - gap * 2, 2); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(X + gap, y * h + h - gap - 2, w - gap * 2, 2); } };
  if (kind === 0) slab(64, 64, 1.5, 196, 226, false); if (kind === 2) slab(64, 32, 1.5, 178, 226, true); if (kind === 3) slab(128, 128, 2, 200, 226, true);
  if (kind === 1) { g.fillStyle = gray(196); g.fillRect(0, 0, S, S); for (let i = 0; i < 5200; i++) { const x = r.next() * S, y = r.next() * S, v = Math.round(r.range(150, 240)); g.strokeStyle = gray(v); g.lineWidth = 1.6; for (const ox of [0, x > S - 8 ? -S : 0]) { g.beginPath(); g.moveTo(x + ox, y); g.lineTo(x + ox + r.range(-3, 3), y - r.range(4, 9)); g.stroke(); } } }
  else for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r.next() < 0.5 ? '0,0,0' : '255,255,255'},.06)`; g.fillRect(r.next() * S, r.next() * S, 2, 2); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}
/** 구역별 바닥 종류와 색 */
const FLOOR: [number, number][] = [[3, 0x8f9a98], [1, 0x7fa25c], [0, 0x8d8780], [2, 0xa08468], [3, 0x9fb9c4], [2, 0xa87f70], [0, 0x9db0ac], [2, 0x9284a4], [3, 0x748f90], [1, 0x92a552], [3, 0x7c88a6], [2, 0x9c7874], [3, 0xa39c8c]];
export class Ground {
  mesh: T.Mesh; private u: Record<string, T.IUniform>;
  constructor() {
    this.u = { uA: { value: tile(0) }, uB: { value: tile(1) }, uC: { value: tile(2) }, uD: { value: tile(3) }, uFrozen: { value: new Array(13).fill(0) }, uTime: { value: 0 }, uCol: { value: FLOOR.map(f => new T.Color(f[1])) }, uKind: { value: FLOOR.map(f => f[0]) }, uAcc: { value: DISTRICTS.map(d => new T.Color(d.accent)) } };
    const m = new T.MeshLambertMaterial({ color: 0xffffff }); m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = vec2(position.x, -position.y);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vP; uniform sampler2D uA, uB, uC, uD; uniform float uFrozen[13]; uniform float uTime; uniform vec3 uCol[13]; uniform float uKind[13]; uniform vec3 uAcc[13];
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float band(float d, float w, float aa) { return 1.0 - smoothstep(w - aa, w + aa, abs(d)); }`)
        .replace('#include <map_fragment>', `
float R = length(vP), deg = mod(degrees(atan(vP.x, -vP.y)) + 360.0, 360.0), aa = fwidth(vP.x) + fwidth(vP.y) + 0.015;
int di = R < ${R_CENTER}.0 ? 12 : int(floor(mod(deg + 15.0, 360.0) / 30.0)); if (di > 12) di = 0;
vec3 base = uCol[di], acc = uAcc[di]; float kind = uKind[di], fz = uFrozen[di];
vec2 uv = vP / 8.0; vec3 tx = kind < 0.5 ? texture2D(uA, uv).rgb : kind < 1.5 ? texture2D(uB, uv * 1.4).rgb : kind < 2.5 ? texture2D(uC, uv).rgb : texture2D(uD, uv).rgb;
float n1 = noise(vP * 0.16), n2 = noise(vP * 0.7); vec3 col = base * tx * (0.86 + n1 * 0.2 + n2 * 0.08);
// 풀밭 구역의 흙길 얼룩
if (kind > 0.5 && kind < 1.5) { float dirt = smoothstep(0.62, 0.76, noise(vP * 0.11 + 7.0) + n2 * 0.12); col = mix(col, vec3(0.42, 0.33, 0.22) * (0.8 + n2 * 0.4), dirt * 0.85); }
// 도로: 구역마다 바퀴살 하나와 세 겹의 고리
float da = mod(deg + 15.0, 30.0) - 15.0, spoke = (R > 41.0 && R < 146.0) ? R * sin(radians(da)) : 99.0, r1 = R - 64.0, r2 = R - 97.0, r3 = R - 128.0;
float ring = abs(r1) < abs(r2) ? r1 : r2; ring = abs(ring) < abs(r3) ? ring : r3; float rd = min(abs(spoke), abs(ring)), W = 3.3;
float road = 1.0 - smoothstep(W - aa, W + aa, rd), curb = band(rd - W - 0.16, 0.16, aa), walk = 1.0 - smoothstep(W + 1.9 - aa, W + 1.9 + aa, rd);
vec3 pave = vec3(0.56, 0.54, 0.5) * texture2D(uA, uv * 1.6).rgb * (0.92 + n1 * 0.14); col = mix(col, pave, walk); col = mix(col, vec3(0.74, 0.72, 0.67), curb);
vec3 asph = vec3(0.2, 0.225, 0.25) * (0.86 + noise(vP * 6.0) * 0.16 + n1 * 0.22 + hash(floor(vP * 14.0)) * 0.07); float cross_ = step(abs(spoke), 5.6) * step(abs(ring), 5.6);
float alongS = R, alongR = radians(deg) * (abs(ring - r1) < 0.01 ? 64.0 : abs(ring - r2) < 0.01 ? 97.0 : 128.0); float dash = band(spoke, 0.09, aa) * step(0.5, fract(alongS / 3.2)) + band(ring, 0.09, aa) * step(0.5, fract(alongR / 3.2));
float edge = band(abs(spoke) - 2.95, 0.05, aa) + band(abs(ring) - 2.95, 0.05, aa); asph = mix(asph, vec3(0.86, 0.68, 0.3), clamp(dash, 0.0, 1.0) * (1.0 - cross_) * 0.85); asph = mix(asph, vec3(0.75), clamp(edge, 0.0, 1.0) * (1.0 - cross_) * 0.35);
// 횡단보도
float zs = step(3.9, abs(ring)) * step(abs(ring), 5.6) * step(abs(spoke), 2.8) * step(0.5, fract(spoke / 1.15)), zr = step(3.9, abs(spoke)) * step(abs(spoke), 5.6) * step(abs(ring), 2.8) * step(0.5, fract(ring / 1.15)); asph = mix(asph, vec3(0.8, 0.79, 0.74), clamp(zs + zr, 0.0, 1.0) * 0.75); col = mix(col, asph, road);
// 중앙 문자판
if (R < 42.0) { float a12 = mod(deg + 15.0, 30.0) - 15.0, a60 = mod(deg + 3.0, 6.0) - 3.0; float tick = band(R * radians(a12), 0.42, aa) * step(27.5, R) * step(R, 33.0) + band(R * radians(a60), 0.12, aa) * step(31.0, R) * step(R, 33.0) + band(R - 34.6, 0.22, aa) + band(R - 25.0, 0.1, aa) + band(R - 11.5, 0.16, aa); col = mix(col, vec3(0.86, 0.66, 0.32), clamp(tick, 0.0, 1.0) * 0.85); }
// 구역 광장 표시
vec2 pc = vec2(sin(radians(floor((deg + 15.0) / 30.0) * 30.0)), -cos(radians(floor((deg + 15.0) / 30.0) * 30.0))) * 94.0; float pd = R < 42.0 ? 99.0 : length(vP - pc); col = mix(col, mix(vec3(0.62, 0.6, 0.55), acc, 0.28) * texture2D(uD, uv * 1.3).rgb, 1.0 - smoothstep(7.6 - aa, 7.6 + aa, pd)); col = mix(col, acc * 0.9, (band(pd - 7.6, 0.14, aa) + band(pd - 6.4, 0.06, aa)) * 0.8);
// 멈춘 구역: 색이 빠지고 서리 결정이 번진다
if (fz > 0.0) { float g = dot(col, vec3(0.34, 0.5, 0.16)); vec2 q = vP * 0.55; float cr = abs(noise(q) - 0.5) + abs(noise(q * 2.3 + 4.0) - 0.5) * 0.5; vec3 ice = mix(vec3(0.34, 0.31, 0.5), vec3(0.78, 0.76, 0.95), g * 1.5); ice += vec3(0.5, 0.45, 0.7) * (1.0 - smoothstep(0.02, 0.1, cr)) * (0.45 + 0.25 * sin(uTime * 1.4 + n1 * 12.0)); col = mix(col, ice, 0.82 * fz); }
diffuseColor.rgb = pow(col, vec3(1.35));`); };
    this.mesh = new T.Mesh(new T.CircleGeometry(R_MAP + 1, 96), m); this.mesh.rotation.x = -PI / 2; this.mesh.receiveShadow = true;
  }
  update(dt: number, frozen: boolean[]) { this.u.uTime.value += dt; const f = this.u.uFrozen.value as number[]; for (let i = 0; i < 13; i++) f[i] += ((frozen[i] ? 1 : 0) - f[i]) * Math.min(1, dt * 1.6); }
}

/** 화면에서 캐릭터를 가리는 부분만 점점이 지우는 재질 */
export const cut = { uEye: { value: new T.Vector3() }, uRes: { value: new T.Vector2(1, 1) }, uFz: { value: new Array(13).fill(0) as number[] } };
const mats = new Map<T.Texture | null, T.MeshToonMaterial>();
export function cityMat(map: T.Texture | null): T.MeshToonMaterial {
  let m = mats.get(map); if (m) return m; m = new T.MeshToonMaterial({ map, gradientMap: toon.gradientMap, vertexColors: !map }); mats.set(map, m);
  m.onBeforeCompile = s => { Object.assign(s.uniforms, cut); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwq = instanceMatrix * wq;\n#endif\nvWp = (modelMatrix * wq).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform vec3 uEye; uniform vec2 uRes; uniform float uFz[13];').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
vec2 sp = gl_FragCoord.xy / uRes - uEye.xy; sp.x *= uRes.x / uRes.y; float hole = 1.0 - smoothstep(0.075, 0.15, length(sp * vec2(1.0, 0.85)));
if (vWp.y > 0.5 && gl_FragCoord.z < uEye.z) { float d = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); if (d < hole * 0.86) discard; }`)
      .replace('#include <opaque_fragment>', `float wr = length(vWp.xz), wd = mod(degrees(atan(vWp.x, -vWp.z)) + 375.0, 360.0); int wi = wr < 36.0 ? 12 : int(floor(wd / 30.0)); float fz = uFz[wi > 12 ? 0 : wi];
outgoingLight *= mix(0.72, 1.0, smoothstep(0.0, 1.6, vWp.y)); if (fz > 0.0) { float g = dot(outgoingLight, vec3(0.34, 0.5, 0.16)); outgoingLight = mix(outgoingLight, vec3(0.62, 0.58, 0.86) * (g * 1.1 + 0.06) + vec3(0.12, 0.1, 0.2) * smoothstep(0.0, 4.0, vWp.y), 0.8 * fz); }
#include <opaque_fragment>`); };
  return m;
}
type Put = { x: number; z: number; ry: number; s: [number, number, number]; tint?: number };
export class City {
  glass: T.Mesh[] = []; boxes: T.InstancedMesh; stations: T.Group[] = []; bush!: T.InstancedMesh; private boxM: T.Matrix4[] = []; private low = new Set<number>();
  constructor(private scene: T.Scene, world: World, quality: number) {
    const put = new Map<string, Put[]>(), add = (n: string, p: Put) => { const l = put.get(n); l ? l.push(p) : put.set(n, [p]); }, rng = new Rng(77);
    /** 모델을 가로·세로가 가장 덜 찌그러지는 방향으로 맞춘다 */
    const fit = (b: Block, names: string[], tall: number | null, pad = 1) => { let best = names[0], turn = 0, score = 1e9; for (const n of names) { const s = props.get(n)!.size; for (const t of [0, 1]) { const a = b.w / (t ? s.z : s.x), c = b.h / (t ? s.x : s.z), v = Math.abs(Math.log(a / c)) + rng.next() * 0.35 + (t && tall ? 0.05 : 0); if (v < score) { score = v; best = n; turn = t; } } } const s = props.get(best)!.size, sx = b.w / (turn ? s.z : s.x) * pad, sz = b.h / (turn ? s.x : s.z) * pad, sy = tall ? tall / s.y : Math.min(sx, sz); add(best, { x: b.x, z: b.z, ry: b.rot + (turn ? PI / 2 : 0) + (rng.next() < 0.5 ? PI : 0), s: turn ? [sz, sy, sx] : [sx, sy, sz] }); };
    const B = (s: string) => [...s].map(c => 'building_' + c), STYLE = [B('ACFG'), B('ABC'), B('BEF'), B('DEGH'), B('ABF'), B('ACEG'), B('ABD'), B('CDFH'), B('BE'), B('AB'), B('ADH'), B('CEFG')];
    const PROP: string[][] = [['car_taxi', 'crates_stacked'], ['barrel_small_stack', 'building_well_red'], ['car_sedan', 'car_stationwagon', 'dumpster'], ['crates_stacked', 'dumpster', 'box_stacked'], ['crates_stacked', 'box_stacked'], ['building_market_red', 'crates_stacked'], ['barrel_small_stack', 'box_stacked'], ['building_market_red', 'crates_stacked'], ['barrel_small_stack', 'dumpster'], ['building_well_red', 'crates_stacked'], ['car_hatchback', 'crates_stacked'], ['box_stacked', 'car_hatchback'], ['pillar']];
    for (const b of world.blocks) { if (b.kind === 'glass' || (b.d === CENTER && b.kind === 'house')) continue;
      if (b.kind === 'wall') { const n = 3, c = Math.cos(b.rot), s = Math.sin(b.rot); for (let i = 0; i < n; i++) { const o = (i - 1) * b.w / n; add('fence', { x: b.x + c * o, z: b.z - s * o, ry: b.rot, s: [b.w / n / 4, 1, 2] }); } continue; }
      if (b.kind === 'prop') { if (b.d === CENTER) add('pillar', { x: b.x, z: b.z, ry: b.rot, s: [2, 1.15, 2] }); else fit(b, PROP[b.d], null); continue; }
      fit(b, STYLE[b.d], b.tall * 1.28, 1.02);
      // 건물 옆 작은 소품. 충돌은 없으므로 벽에 바짝 붙인다
      for (let i = 0; i < 2; i++) if (rng.next() < 0.55) { const side = rng.int(4), along = (side % 2 ? b.h : b.w) * rng.range(-0.38, 0.38), off = (side % 2 ? b.w : b.h) / 2 + 0.32, a = side * PI / 2, v = new T.Vector3(along, 0, off).applyAxisAngle(UP, a + b.rot), n = rng.pick(['bush', 'bush', 'firehydrant', 'box_A', 'box_B', b.d === 11 || b.d === 5 ? 'pumpkin_orange' : 'bush']), k = n === 'pumpkin_orange' ? 0.6 : n === 'bush' ? 3 : 3.4; add(n, { x: b.x + v.x, z: b.z + v.z, ry: rng.next() * 6, s: [k, k, k] }); }
      if (b.tall > 4 && rng.next() < 0.3) add('watertower', { x: b.x, z: b.z, ry: rng.next() * 6, s: [2.2, 2.2, 2.2], tint: b.tall * 1.28 }); }
    // 가로등: 인도 위
    for (let d = 0; d < 12; d++) for (const r of [52, 78, 110, 138]) for (const s of [-1, 1]) { const p = polar(d * 30 + s * 4.6 * 57.3 / r, r); if (!world.blocked(p.x, p.z)) add('streetlight', { x: p.x, z: p.z, ry: -d * 30 * PI / 180 + (s > 0 ? PI : 0), s: [3.6, 3.6, 3.6] }); }
    // 맵 바깥의 나무와 건물: 세상이 끊겨 보이지 않게 한다
    for (let i = 0; i < (quality ? 150 : 70); i++) { const p = polar(i * 2.4 + rng.range(-1, 1), rng.range(155, 171)), far = i % 3 === 0; if (far) { const k = rng.range(3.4, 5); add(rng.pick(B('ABCDEFGH')), { x: p.x * 1.03, z: p.z * 1.03, ry: -i * 2.4 * PI / 180, s: [k, k * 1.3, k] }); } else { const k = rng.range(0.9, 1.5); add(rng.pick(['tree_pine_orange_medium', 'tree_pine_yellow_medium', 'tree_dead_medium']), { x: p.x, z: p.z, ry: rng.next() * 6, s: [k, k, k] }); } }
    // 수풀 가장자리의 나무
    world.bushes.forEach((b, i) => { for (let j = 0; j < 2; j++) { const a = i * 2.1 + j * 2.6 + 3.6, x = b.x + Math.sin(a) * b.r * 0.92, z = b.z - Math.abs(Math.cos(a)) * b.r * 0.92, k = rng.range(1.9, 2.7); add(b.d === 5 || b.d === 11 ? 'tree_pine_orange_medium' : b.d === 3 || b.d === 7 ? 'tree_pine_yellow_medium' : i % 2 ? 'tree_single_A' : 'tree_single_B', { x, z, ry: a, s: b.d === 5 || b.d === 11 || b.d === 3 || b.d === 7 ? [0.5, 0.5, 0.5] : [k, k, k] }); } });
    const m4 = new T.Matrix4(), q = new T.Quaternion();
    for (const [n, l] of put) { const p = props.get(n)!, im = new T.InstancedMesh(p.geo, cityMat(p.map), l.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; l.forEach((o, i) => im.setMatrixAt(i, m4.compose(new T.Vector3(o.x, o.tint ?? 0, o.z), q.setFromAxisAngle(UP, o.ry), new T.Vector3(...o.s)))); scene.add(im); }
    this.lights(put.get('streetlight') ?? []); this.grass(world, quality); this.glassWalls(world);
    const ck = stationMesh('clock'); ck.position.set(0, 0, -4); ck.traverse(o => { const m = o as T.Mesh; if (m.isMesh && m.material === toon) { m.material = cityMat(null); m.receiveShadow = true; } }); scene.add(ck); for (const s of world.stations) { const g = stationMesh(s.kind); g.position.set(s.x, 0, s.z); this.stations.push(g); scene.add(g); }
    const bp = props.get('trunk_medium_A')!; this.boxes = new T.InstancedMesh(bp.geo, cityMat(bp.map), world.boxes.length); this.boxes.castShadow = true; this.boxes.frustumCulled = false; world.boxes.forEach((b, i) => { const m = new T.Matrix4().compose(new T.Vector3(b.x, 0, b.z), new T.Quaternion().setFromAxisAngle(UP, i * 1.7), new T.Vector3(1.25, 1.25, 1.25)); this.boxM.push(m); this.boxes.setMatrixAt(i, m); }); scene.add(this.boxes);
    const rim = new T.Mesh(new T.TorusGeometry(R_MAP + 0.6, 0.9, 8, 140), new T.MeshToonMaterial({ color: 0xb8862f, gradientMap: toon.gradientMap })); rim.rotation.x = PI / 2; scene.add(rim); const out = new T.Mesh(new T.RingGeometry(R_MAP, 230, 72), new T.MeshLambertMaterial({ color: 0x3d4a3c })); out.rotation.x = -PI / 2; out.position.y = -0.05; scene.add(out);
  }
  /** 빈 상자는 납작하게 */
  setEmpty(em: Set<number>) { let ch = false; const s = new T.Matrix4().makeScale(1, 0.4, 1); for (const i of em) if (!this.low.has(i)) { this.low.add(i); this.boxes.setMatrixAt(i, this.boxM[i].clone().multiply(s)); ch = true; } for (const i of [...this.low]) if (!em.has(i)) { this.low.delete(i); this.boxes.setMatrixAt(i, this.boxM[i]); ch = true; } if (ch) this.boxes.instanceMatrix.needsUpdate = true; }
  private lights(l: Put[]) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,214,140,.85)'); gr.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const m = new T.InstancedMesh(new T.PlaneGeometry(8, 8), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity: 0.16, depthWrite: false, blending: T.AdditiveBlending }), Math.max(1, l.length)), x = new T.Matrix4(); l.forEach((p, i) => m.setMatrixAt(i, x.makeRotationX(-PI / 2).setPosition(p.x, 0.06, p.z))); m.frustumCulled = false; this.scene.add(m); }
  private grass(w: World, quality: number) { const N = quality ? 90 : 40, blade = new T.ConeGeometry(0.036, 1, 3, 1); blade.translate(0, 0.5, 0); const parts: Parameters<typeof bake>[0] = []; for (let i = 0; i < N; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / N), lean = 0.12 + (i * 5 % 7) * 0.045; parts.push({ g: blade, c: [0xcfe59a, 0xa6cf7c, 0x83b864, 0x93c46e][i % 4], p: [Math.cos(a) * r, 0, Math.sin(a) * r], r: [Math.sin(a * 1.7) * lean, a, Math.cos(a * 1.3) * lean], s: [1, 0.62 + (i * 7 % 5) * 0.09, 1] }); } const im = new T.InstancedMesh(bake(parts), cityMat(null), w.bushes.length), m = new T.Matrix4(), c = new T.Color(); im.castShadow = quality > 1; im.receiveShadow = true; im.frustumCulled = false; w.bushes.forEach((b, i) => { im.setMatrixAt(i, m.compose(new T.Vector3(b.x, 0, b.z), new T.Quaternion().setFromAxisAngle(UP, i), new T.Vector3(b.r, 1.45, b.r))); im.setColorAt(i, c.setHex(b.d === 4 ? 0xb8dce8 : b.d === 9 ? 0xd8dc80 : b.d === 5 || b.d === 11 ? 0xd8b880 : 0xa4cc90)); }); this.bush = im; this.scene.add(im); }
  private glassWalls(w: World) { for (const b of w.blocks) if (b.kind === 'glass') { const m = new T.Mesh(new T.BoxGeometry(b.w, b.tall, 0.3), new T.MeshLambertMaterial({ color: 0xa8f0dc, transparent: true, opacity: 0.32, emissive: 0x1a4a40 })); m.position.set(b.x, b.tall / 2, b.z); m.rotation.y = b.rot; m.userData.id = b.id; const fr: Parameters<typeof bake>[0] = [[0, b.tall / 2, b.w], [0, -b.tall / 2, b.w]].map(([x, y, l]) => ({ g: new T.BoxGeometry(l, 0.14, 0.42), c: 0xf0f4ec, p: [x, y, 0] as [number, number, number] })); for (let i = 0; i <= 4; i++) fr.push({ g: new T.BoxGeometry(0.12, b.tall, 0.4), c: 0xf0f4ec, p: [(i / 4 - 0.5) * b.w, 0, 0] }); const f = new T.Mesh(bake(fr), toon); f.castShadow = true; m.add(f); this.glass.push(m); this.scene.add(m); } }
}
