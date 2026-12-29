// 구역의 공기: 구역마다 다른 조각이 떠다닌다. 구역이 멈추면 조각도 허공에 멈춘다
import * as T from 'three'; import { texOf } from './signature.ts';
/** 조각, 색, 크기, 떨어지는 빠르기(음수는 떠오름), 바람에 밀리는 정도, 수의 비율 */
const AIR: [string, number, number, number, number, number][] = [
  ['ray', 0xe8c878, 0.13, -0.12, 0.25, 0.7], ['petal', 0xc4f0a8, 0.26, 0.35, 0.6, 0.8], ['ember', 0xff8a40, 0.17, -0.7, 0.4, 0.7], ['letter', 0xe8dcc0, 0.42, 0.4, 1.2, 0.45], ['snow', 0xe0f4ff, 0.22, 0.5, 0.5, 1], ['ember', 0xffb060, 0.16, -0.5, 0.3, 0.7],
  ['bubble', 0xc8f4f0, 0.24, -0.45, 0.3, 0.7], ['petal', 0xe884c8, 0.24, 0.3, 0.7, 0.7], ['drop', 0x68dcd0, 0.13, 0.9, 0.1, 0.6], ['leaf', 0xc4cc64, 0.3, 0.4, 1, 0.75], ['star', 0xb8c8ff, 0.14, -0.08, 0.15, 0.8], ['plume', 0xf0b8b0, 0.3, 0.22, 0.6, 0.55], ['hand', 0xe8c070, 0.24, -0.1, 0.2, 0.55]];
export class Breeze {
  mesh: T.Mesh; private d = -1; private k = 0; private run = 1; private n: number; private G = new T.InstancedBufferGeometry();
  private u = { t: { value: texOf('ray') as T.Texture }, c: { value: new T.Color() }, uC: { value: new T.Vector3() }, uT: { value: 0 }, uS: { value: new T.Vector4(0.2, 0, 0, 0) } };
  constructor(q: number) {
    this.n = [0, 34, 80][q] ?? 34; const Q = new T.PlaneGeometry(1, 1), A = new Float32Array(this.n * 4); for (let i = 0; i < A.length; i++) A[i] = Math.random(); this.G.index = Q.index; this.G.setAttribute('position', Q.attributes.position); this.G.setAttribute('uv', Q.attributes.uv); this.G.setAttribute('a', new T.InstancedBufferAttribute(A, 4)); this.G.instanceCount = this.n;
    this.mesh = new T.Mesh(this.G, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: this.u, vertexShader: 'attribute vec4 a; uniform vec3 uC; uniform float uT; uniform vec4 uS; varying vec2 v; varying float o; void main(){ v = uv; vec3 B = vec3(34., 7.5, 30.); float h = fract(a.y - uT * uS.y * (.6 + a.w * .8) / B.y); vec2 g = a.xz * B.xz + vec2(uT * uS.z * (.5 + a.w), uT * uS.z * .35) + vec2(sin(uT * .7 + a.w * 40.), cos(uT * .55 + a.x * 30.)) * .5; g = mod(g - uC.xz + B.xz * .5, B.xz) - B.xz * .5 + uC.xz; vec3 p = vec3(g.x, .25 + h * B.y, g.y); vec2 e = abs(g - uC.xz) / (B.xz * .5); o = smoothstep(0., .12, h) * (1. - smoothstep(.72, 1., h)) * (1. - smoothstep(.75, 1., max(e.x, e.y))) * uS.w * (.45 + .5 * a.w); float r = a.w * 6.28 + uT * (a.x - .5) * 2.4, f = .35 + .65 * abs(cos(uT * (.8 + a.z) + a.x * 9.)); vec4 m = viewMatrix * vec4(p, 1.); m.xy += mat2(cos(r), sin(r), -sin(r), cos(r)) * (position.xy * vec2(f, 1.)) * uS.x * (.7 + a.y * .7) * step(.01, o); gl_Position = projectionMatrix * m; }', fragmentShader: 'uniform sampler2D t; uniform vec3 c; varying vec2 v; varying float o; void main(){ vec4 q = texture2D(t, v); float a = q.a * o; if (a < .02) discard; gl_FragColor = vec4(c * mix(.25, 1., q.r), a); }' }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; if (!this.n) this.mesh.visible = false;
  }
  update(dt: number, x: number, z: number, d: number, still: boolean, inside: boolean) {
    if (!this.n) return; const w = d === this.d && !inside ? 1 : 0; this.k += Math.max(-dt * 1.6, Math.min(dt * 0.8, w - this.k)); this.run += ((still ? 0 : 1) - this.run) * Math.min(1, dt * 2);
    if (this.k <= 0.01 && d !== this.d) { this.d = d; const q = AIR[d] ?? AIR[12]; this.u.t.value = texOf(q[0]); this.u.c.value.set(q[1]); this.u.uS.value.set(q[2], q[3], q[4], 0); this.G.instanceCount = Math.round(this.n * q[5]); }
    this.u.uT.value += dt * this.run; this.u.uC.value.set(x, 0, z); this.u.uS.value.w = this.k * 0.85; this.mesh.visible = this.k > 0.01;
  }
}
