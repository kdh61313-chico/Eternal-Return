// 화면 마감: 넓은 밝기 범위로 그린 장면에 구석 그늘, 빛줄기 안개, 불빛 번짐을 더하고 ACES 필름 곡선으로 맞춘다.
import * as T from 'three';
const V = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
/** 빛나는 재질. 마감이 켜지면 1보다 밝게 그려 둘레로 번지게 한다 */
const bright: T.MeshBasicMaterial[] = []; let gain = 1, users = 0; export const lit = (m: T.MeshBasicMaterial) => { bright.push(m); m.color.setScalar(gain); return m; };
const shine = (k: number) => { gain = k; for (const m of bright) m.color.setScalar(k); };
/** 안개를 비추는 가까운 가로등. City 가 채운다 */
export const beams = { p: { value: [...Array(8)].map(() => new T.Vector3(0, -99, 0)) }, c: { value: [...Array(8)].map(() => new T.Color()) } };
/** 바닥과 물에 비치는 풍경 */
export const mirror = { uMir: { value: null as T.Texture | null }, uMirM: { value: new T.Matrix4() }, uMirK: { value: 0 } };
export interface Haze { sun: T.DirectionalLight; k: number; sunC: T.Color; amb: T.Color; t: number }

export class Post {
  private hdr: T.WebGLRenderTarget; private half: T.WebGLRenderTarget; private soft: T.WebGLRenderTarget; private chain: T.WebGLRenderTarget[] = []; private quad: T.Mesh; private qs = new T.Scene(); private qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private air: T.ShaderMaterial; private blur: T.ShaderMaterial; private down: T.ShaderMaterial; private up: T.ShaderMaterial; private last: T.ShaderMaterial; private mir: T.WebGLRenderTarget | null = null; private mc = new T.PerspectiveCamera(); private W = 0; private H = 0;
  /** 느린 기기에서 차례로 끈다: 2 모두, 1 비침 없이, 0 그늘과 안개도 없이 */
  level = 2;
  static ok(r: T.WebGLRenderer) { return r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'); }
  constructor(private r: T.WebGLRenderer, private hi: boolean, planar: boolean) {
    const o = { type: T.HalfFloatType, depthBuffer: false }; this.hdr = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: hi ? 4 : 2, depthTexture: new T.DepthTexture(4, 4) }); this.half = new T.WebGLRenderTarget(4, 4, o); this.soft = new T.WebGLRenderTarget(4, 4, o); for (let i = 0; i < (hi ? 6 : 4); i++) this.chain.push(new T.WebGLRenderTarget(4, 4, o)); if (planar) { this.mir = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: hi ? 2 : 0 }); mirror.uMir.value = this.mir.texture; }
    const mk = (f: string, uniforms: Record<string, T.IUniform>, defines = {}) => { const m = new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u;\n' + f, uniforms, defines, depthTest: false, depthWrite: false, blending: T.NoBlending }); return m; }, t = () => ({ value: null as unknown });
    this.air = mk(`uniform sampler2D tD; uniform sampler2DShadow tS; uniform mat4 uInv, uSM; uniform vec3 uCam, uSun, uAmb, uBp[8], uBc[8]; uniform float uK, uSh, uT, uR; uniform vec2 uPx;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
vec3 at(vec2 q){ vec4 w = uInv * vec4(q*2.0-1.0, texture2D(tD, q).r*2.0-1.0, 1.0); return w.xyz / w.w; }
void main(){ vec3 P = at(u); vec2 g = mod(floor(gl_FragCoord.xy), 4.0); float dz = fract((g.x * 4.0 + g.y * 5.0 + 0.5) / 16.0), D = distance(P, uCam);
  vec2 dx = vec2(uPx.x, 0.0), dy = vec2(0.0, uPx.y); vec3 a = at(u+dx)-P, b = P-at(u-dx), c = at(u+dy)-P, d = P-at(u-dy); vec3 X = dot(a,a) < dot(b,b) ? a : b, Y = dot(c,c) < dot(d,d) ? c : d, N = normalize(cross(X, Y)); float occ = 0.0, asp = uPx.x / uPx.y;
  for (int i = 0; i < AO; i++) { float f = (float(i) + 0.4 + dz * 0.6) / float(AO), an = float(i) * 2.4 + dz * 6.283; vec3 v = at(u + vec2(cos(an) * asp, sin(an)) * f * uR / D) - P; float l = dot(v, v); occ += max(0.0, dot(v, N) - 0.03 - 0.002 * D * 0.2) / (l + 0.06) * max(0.0, 1.0 - l / 3.2); } float ao = clamp(1.0 - occ * 1.25 / float(AO), 0.0, 1.0);
  vec3 fog = vec3(0.0); if (uK > 0.0) { vec3 R = (P - uCam) / D; float t0 = clamp((5.0 - uCam.y) / min(R.y, -0.02), 0.0, D), st = (D - t0) / float(ST); for (int i = 0; i < ST; i++) { vec3 q = uCam + R * (t0 + st * (float(i) + dz)); float den = exp(-max(q.y, 0.0) * 0.55) * (0.12 + 1.5 * ns(q.xz * 0.16 + vec2(uT * 0.22, uT * 0.09 + q.y * 0.3)) * ns(q.xz * 0.05 - uT * 0.03 + 7.0) * 2.0); vec4 s = uSM * vec4(q, 1.0); float vis = uSh > 0.5 && all(lessThan(abs(s.xyz - 0.5), vec3(0.495))) ? texture(tS, s.xyz) : 1.0; vec3 li = uAmb + uSun * vis;
    for (int k = 0; k < LP; k++) { vec3 e = q - uBp[k]; float l2 = dot(e, e); if (l2 > 60.0) continue; float dn = -e.y / sqrt(l2 + 0.01); li += uBc[k] * smoothstep(0.35, 0.95, dn) * 2.6 / (1.2 + l2 * 0.55) + uBc[k] * 0.25 / (0.5 + l2); } fog += li * den * st; } fog *= uK; }
  gl_FragColor = vec4(min(fog, vec3(1.5)), ao); }`, { tD: { value: this.hdr.depthTexture }, tS: t(), uInv: { value: new T.Matrix4() }, uSM: { value: new T.Matrix4() }, uCam: { value: new T.Vector3() }, uSun: { value: new T.Color() }, uAmb: { value: new T.Color() }, uBp: beams.p, uBc: beams.c, uK: { value: 0 }, uSh: { value: 0 }, uT: { value: 0 }, uR: { value: 1 }, uPx: { value: new T.Vector2() } }, hi ? { AO: 12, ST: 12, LP: 8 } : { AO: 5, ST: 5, LP: 4 });
    // 4x4 무늬로 흩은 값을 고르게 편다. 앞뒤 거리가 다른 이웃은 섞지 않는다
    this.blur = mk(`uniform sampler2D tA, tD; uniform vec2 uPx, uNF; float z(vec2 q){ float d = texture2D(tD, q).r; return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
void main(){ float c = z(u), w = 0.0; vec4 s = vec4(0.0); for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { vec2 q = u + (vec2(float(x), float(y)) - 1.5) * uPx; float k = 1.0 / (0.04 + abs(z(q) - c)); s += texture2D(tA, q) * k; w += k; } gl_FragColor = s / w; }`, { tA: { value: this.half.texture }, tD: { value: this.hdr.depthTexture }, uPx: { value: new T.Vector2() }, uNF: { value: new T.Vector2() } });
    this.down = mk(`uniform sampler2D tA; uniform vec2 uPx; uniform float uCut; vec3 s(float x, float y){ vec3 c = clamp(texture2D(tA, u + vec2(x, y) * uPx).rgb, 0.0, 8.0); if (uCut > 0.0) { c = min(pow(c, vec3(2.2)), vec3(6.0)); float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uCut * 0.75, uCut * 1.6, l) / (1.0 + l * 0.35); } return c; }
void main(){ gl_FragColor = vec4(s(0.0, 0.0) * 0.25 + (s(-1.0, -1.0) + s(1.0, -1.0) + s(-1.0, 1.0) + s(1.0, 1.0)) * 0.125 + (s(-2.0, 0.0) + s(2.0, 0.0) + s(0.0, -2.0) + s(0.0, 2.0)) * 0.0625, 1.0); }`, { tA: t(), uPx: { value: new T.Vector2() }, uCut: { value: 0 } });
    this.up = mk('uniform sampler2D tA; uniform vec2 uPx; void main(){ vec4 c = vec4(0.0); for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) c += texture2D(tA, u + vec2(float(x), float(y)) * uPx) * (2.0 - abs(float(x))) * (2.0 - abs(float(y))); gl_FragColor = vec4(c.rgb / 16.0, 1.0); }', { tA: t(), uPx: { value: new T.Vector2() } }); this.up.blending = T.CustomBlending; this.up.blendSrc = this.up.blendDst = T.OneFactor; this.up.transparent = true;
    this.last = mk(`uniform sampler2D tA, tF, tB; uniform float uAo, uBl; float h(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
void main(){ vec3 c = pow(max(texture2D(tA, u).rgb, 0.0), vec3(2.2)); vec4 f = texture2D(tF, u); float l = max(c.r, max(c.g, c.b)); c *= mix(vec3(1.0), mix(vec3(0.10, 0.11, 0.16), vec3(1.0), f.a), uAo * (1.0 - smoothstep(0.7, 1.4, l))); c += f.rgb * uAo * (1.0 - 0.6 * smoothstep(0.3, 1.2, l)); c += texture2D(tB, u).rgb * uBl; vec2 e = u - 0.5; c *= 1.0 - dot(e, e) * 0.42; gl_FragColor = vec4(max(c, 0.0), 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.rgb += (h(gl_FragCoord.xy) - 0.5) / 255.0; }`, { tA: { value: this.hdr.texture }, tF: { value: this.soft.texture }, tB: { value: this.chain[0].texture }, uAo: { value: 1 }, uBl: { value: hi ? 0.34 : 0.3 } });
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.air); this.quad.frustumCulled = false; this.qs.add(this.quad); for (const q of [this.hdr, this.mir]) if (q) { (q as unknown as { isXRRenderTarget: boolean }).isXRRenderTarget = true; q.texture.colorSpace = T.SRGBColorSpace; } users++; shine(2.6);
  }
  private size() { const s = this.r.getDrawingBufferSize(new T.Vector2()); if (s.x === this.W && s.y === this.H) return; this.W = s.x; this.H = s.y; const z = (t: T.WebGLRenderTarget, k: number) => t.setSize(Math.max(1, Math.floor(s.x / k)), Math.max(1, Math.floor(s.y / k))); z(this.hdr, 1); const k = this.hi ? 2 : 3; z(this.half, k); z(this.soft, k); this.chain.forEach((c, i) => z(c, (this.hi ? 2 : 4) << i)); if (this.mir) z(this.mir, this.hi ? 2 : 4); }
  private pass(m: T.ShaderMaterial, to: T.WebGLRenderTarget | null) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.qs, this.qc); }
  /** 땅 높이의 거울에 비친 풍경을 작은 그림에 먼저 그린다 */
  private reflect(s: T.Scene, c: T.PerspectiveCamera, hide: T.Object3D[]) {
    const m = this.mc, f = new T.Vector3(0, 0, -1).transformDirection(c.matrixWorld), up = new T.Vector3(0, 1, 0).transformDirection(c.matrixWorld), p = c.position; m.position.set(p.x, -p.y, p.z); m.up.set(up.x, -up.y, up.z); m.lookAt(p.x + f.x, -p.y - f.y, p.z + f.z); m.updateMatrixWorld(); m.matrixWorldInverse.copy(m.matrixWorld).invert(); m.projectionMatrix.copy(c.projectionMatrix);
    mirror.uMirM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    // 땅 아래는 잘라 낸다
    const pl = new T.Plane(new T.Vector3(0, 1, 0), -0.2).applyMatrix4(m.matrixWorldInverse), e = m.projectionMatrix.elements, cp = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), q = new T.Vector4((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(q)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w; m.projectionMatrixInverse.copy(m.projectionMatrix).invert();
    const was = hide.map(o => o.visible), au = this.r.shadowMap.autoUpdate; hide.forEach(o => { o.visible = false; }); this.r.shadowMap.autoUpdate = false; this.r.setRenderTarget(this.mir); this.r.render(s, m); this.r.shadowMap.autoUpdate = au; hide.forEach((o, i) => { o.visible = was[i]; });
  }
  render(s: T.Scene, c: T.PerspectiveCamera, hz: Haze | null = null, hide: T.Object3D[] = [], before?: () => void, after?: () => void) {
    this.size(); c.updateMatrixWorld(); const tm = this.r.toneMapping; this.r.toneMapping = T.NoToneMapping; const px = (m: T.ShaderMaterial, w: number, h: number) => (m.uniforms.uPx.value as T.Vector2).set(1 / w, 1 / h), on = !!this.mir && this.level > 1; mirror.uMirK.value = on ? 1 : 0; if (on) { before?.(); this.reflect(s, c, hide); after?.(); }
    this.r.setRenderTarget(this.hdr); this.r.render(s, c); this.r.toneMapping = tm; const au = this.r.shadowMap.autoUpdate; this.r.shadowMap.autoUpdate = false; const A = this.air.uniforms, deep = this.level > 0;
    if (deep) { A.uInv.value.copy(c.matrixWorld).multiply(c.projectionMatrixInverse); A.uCam.value.setFromMatrixPosition(c.matrixWorld); A.uR.value = 0.85 * c.projectionMatrix.elements[5] * 0.5; const sm = hz?.sun.shadow.map?.depthTexture ?? null; A.tS.value = sm; A.uSh.value = sm && hz!.sun.castShadow ? 1 : 0; A.uK.value = hz?.k ?? 0; if (hz) { A.uSM.value.copy(hz.sun.shadow.matrix); A.uSun.value.copy(hz.sunC); A.uAmb.value.copy(hz.amb); A.uT.value = hz.t; } px(this.air, this.half.width, this.half.height); this.pass(this.air, this.half); px(this.blur, this.half.width, this.half.height); this.blur.uniforms.uNF.value.set(c.near, c.far); this.pass(this.blur, this.soft); }
    let src = this.hdr; for (const [i, t] of this.chain.entries()) { this.down.uniforms.tA.value = src.texture; this.down.uniforms.uCut.value = i ? 0 : 0.95; px(this.down, src.width, src.height); this.pass(this.down, t); src = t; } const ac = this.r.autoClear; this.r.autoClear = false; for (let i = this.chain.length - 1; i > 0; i--) { this.up.uniforms.tA.value = this.chain[i].texture; px(this.up, this.chain[i].width, this.chain[i].height); this.pass(this.up, this.chain[i - 1]); } this.r.autoClear = ac;
    this.last.uniforms.uAo.value = deep ? 1 : 0; this.pass(this.last, null); this.r.shadowMap.autoUpdate = au;
  }
  dispose() { for (const t of [this.hdr, this.half, this.soft, ...this.chain, this.mir]) t?.dispose(); if (!--users) shine(1); mirror.uMir.value = null; mirror.uMirK.value = 0; }
}
