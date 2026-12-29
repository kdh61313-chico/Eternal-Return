// 모든 스킬이 함께 쓰는 빛과 연기. 가장자리가 풀리는 연기, 빛이 고인 바닥, 뒤로 갈수록 사라지는 꼬리.
import * as T from 'three';
/** 캐릭터마다 다른 빛깔. 순서는 CHARS와 같다 */
export const HUE = [0xffc060, 0xfff0a0, 0xff5a80, 0xff8a3a, 0x9fdcff, 0xffc8b0, 0x9ff0ff, 0xffe8a0, 0xffb8d4, 0xff5a78, 0xffd050, 0xc8b0ff, 0xa8c4ff, 0xffa050, 0x9cdcff, 0xffdc98, 0xd0f4ff, 0xe0a0ff, 0x90f0b8, 0xffa888, 0xf0dcb0, 0xffb060, 0xf4fdff, 0xb0f0cc, 0x88e4f8, 0xff9880, 0xffb8dc, 0xa8b8ff, 0xb8ccff, 0xb0f088, 0xffe880, 0xff8098, 0xc890f0, 0xe8b070, 0x80f0ec, 0x68dcd0, 0xff8a40, 0xa0f0a0, 0xf0c070, 0xffc868, 0xf4bc58, 0xf0d080, 0x98e0a8, 0xa8d080, 0xf89048, 0xf0a8b0, 0x90b8ff, 0xf0c070, 0xb0ecff, 0xc8b0f0, 0x50dcd0, 0xffc858, 0xc890ff, 0xffa048];
const NOISE = 'float gh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);} float gn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}';
const patch = (m: T.MeshBasicMaterial, key: string, body: string) => { m.customProgramCacheKey = () => key; m.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gN,gV,gP,gW;').replace('#include <project_vertex>', '#include <project_vertex>\ngN=normalMatrix*normal; gV=-mvPosition.xyz; gP=position; gW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 gN,gV,gP,gW; ${NOISE}`).replace('#include <opaque_fragment>', `#include <opaque_fragment>\n{ ${body} }`); }; return m; };
/** 연기 한 덩이. 공 모양 도형에 입히면 가장자리가 풀린다 */
export const soft = (c: number, o: number, add = false) => patch(new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending }), 'sh-soft', 'float f=abs(dot(normalize(gN),normalize(gV))); float n=gn(gW*1.7)*.6+gn(gW*4.1)*.4; gl_FragColor.a*=min(1.,1.7*f*f*smoothstep(.12,.72,n*.75+f*.45)); gl_FragColor.rgb*=.82+n*.36;');
/** 날아가는 것 뒤의 꼬리. y축으로 선 캡슐이 +y 쪽에서 진하고 -y 쪽에서 사라진다 */
export const comet = (c: number, o: number, L: number) => patch(new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending }), `sh-comet${L.toFixed(1)}`, `float f=abs(dot(normalize(gN),normalize(gV))); float k=smoothstep(${(-L / 2).toFixed(2)},${(L / 2).toFixed(2)},gP.y); gl_FragColor.a*=k*k*(.35+1.5*f*f); gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.),k*f*f*.45);`);
let pt: T.Texture | undefined;
const poolTex = () => { if (pt) return pt; const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d')!, im = g.createImageData(n, n); const h = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, ns = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x / n * 2 - 1, Y = y / n * 2 - 1, d = Math.hypot(X, Y), q = ns(X * 4 + 9, Y * 4 + 9) * 0.6 + ns(X * 9 + 3, Y * 9 + 3) * 0.4, rim = Math.pow(Math.min(1, d), 5), a = 0.34 + q * 0.42 + rim * 0.75, i = (y * n + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 200 + rim * 55; im.data[i + 3] = Math.min(1, a) * 255; } g.putImageData(im, 0, 0); pt = new T.CanvasTexture(c); pt.colorSpace = T.SRGBColorSpace; return pt; };
/** 가장자리에 빛이 고이는 바닥. CircleGeometry에 입힌다 */
export const pool = (c: number, o: number) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: Math.min(1, o * 1.15), depthWrite: false, side: T.DoubleSide, map: poolTex() });
export interface GlowHost { add(o: T.Object3D, dur: number, up: (k: number) => void): void; who(uid: number): { x: number; z: number } | undefined }
const deep = (c: number) => { const q = new T.Color(c), h = { h: 0, s: 0, l: 0 }; q.getHSL(h); return q.setHSL(h.h, Math.min(1, h.s * 1.1), Math.min(h.l, 0.52)).getHex(); };
const DISC = new T.CircleGeometry(1, 40), BALL = new T.SphereGeometry(1, 16, 12), RIM = new T.RingGeometry(0.9, 1, 48);
const flat = (g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number) => { const o = new T.Mesh(g, m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.renderOrder = 3; return o; };
/** 큰 스킬이 지나간 자리에 남았다가 식는 빛 */
export function stain(S: GlowHost, x: number, z: number, r: number, c: number) { const m = flat(DISC, pool(c, 0.42), x, 0.09, z); m.scale.setScalar(r); S.add(m, 1.3, k => { m.material.opacity = 0.42 * (1 - k) ** 2; }); }
/** 시전하는 순간 발밑의 고리와 손끝의 빛. 큰 스킬은 빛이 몸으로 모였다가 터진다 */
export function flare(S: GlowHost, uid: number, dir: number, c: number, big: boolean, rich: boolean) {
  const u = S.who(uid); if (!u) return; c = deep(c); const add = (cc: number, o: number) => new T.MeshBasicMaterial({ color: cc, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  const ring = flat(RIM, add(c, 0.9), u.x, 0.17, u.z), R = big ? 2.4 : 1.35, D = big ? 0.5 : 0.28; S.add(ring, D, k => { const q = S.who(uid); if (q) ring.position.set(q.x, 0.17, q.z); ring.scale.setScalar(R * (big ? 1.15 - k * 0.75 : 0.45 + k * 0.6)); ring.material.opacity = 0.9 * (big ? Math.sin(Math.min(1, k * 1.1) * Math.PI) : 1 - k); });
  if (!rich) return; const orb = new T.Mesh(BALL, soft(c, 0.95, true)); orb.renderOrder = 5; S.add(orb, D, k => { const q = S.who(uid) ?? u; orb.position.set(q.x + Math.sin(dir) * 0.75, 1.35, q.z + Math.cos(dir) * 0.75); orb.scale.setScalar((big ? 0.85 : 0.5) * (0.5 + Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.7)); orb.material.opacity = 0.95 * (1 - k * k); });
  if (big) { const g = new T.Group(), m = add(c, 1), n = 10; for (let i = 0; i < n; i++) { const s = new T.Mesh(BALL, m); s.scale.set(0.05, 0.05, 0.26); g.add(s); } S.add(g, D, k => { const q = S.who(uid) ?? u; g.position.set(q.x, 0, q.z); g.children.forEach((s, i) => { const a = i * 2.4, d = 2.6 * (1 - k) ** 1.4 + 0.25; s.position.set(Math.sin(a) * d, 0.4 + (i % 4) * 0.5 + k * 0.4, Math.cos(a) * d); s.rotation.y = a; }); m.opacity = Math.min(1, k * 4) * (1 - k * k * k); }); }
}
/** 돌진하는 동안 몸 뒤에 남는 빛줄기. 걷는 속도에서는 나오지 않는다 */
export function streak(S: GlowHost, uid: number, c: number) {
  const u = S.who(uid); if (!u) return; c = deep(c); let x = u.x, z = u.z, t = 0; const probe = new T.Group();
  S.add(probe, 0.6, k => { const q = S.who(uid), dt = (k - t) * 0.6; if (!q || dt < 0.012) return; const L = Math.hypot(q.x - x, q.z - z), v = L / dt; if (v > 11 && L < 6) { const m = flat(PLANE, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }), (x + q.x) / 2, 0.85, (z + q.z) / 2); m.rotation.set(-Math.PI / 2, 0, Math.atan2(q.x - x, q.z - z)); S.add(m, 0.32, j => { m.scale.set(0.95 * (1 - j), L * 1.06, 1); m.material.opacity = 0.5 * (1 - j) ** 1.5; }); } x = q.x; z = q.z; t = k; });
}
const PLANE = new T.PlaneGeometry(1, 1);
export const keepGlow = (g: T.BufferGeometry) => g === DISC || g === BALL || g === RIM || g === PLANE;
