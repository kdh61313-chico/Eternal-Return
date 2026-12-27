// 마지막 등불: 온 도시가 멈춘 뒤에도 시간이 흐르는 불빛 자리. 모형과 연출은 이 게임을 위해 새로 지었다.
import * as T from 'three';
const PI = Math.PI, lam = (c: number, e = 0) => new T.MeshLambertMaterial({ color: c, emissive: e }), glow = (c: number, o: number, side: T.Side = T.DoubleSide) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side, depthWrite: false, blending: T.AdditiveBlending });
/** 아래가 밝고 위로 갈수록 사라지는 빛의 장막 */
const veil = () => { const g = new T.CylinderGeometry(1, 1, 1, 72, 1, true), p = g.attributes.position, c = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) c.set([1, 1, 1, p.getY(i) < 0 ? 1 : 0], i * 4); g.setAttribute('color', new T.BufferAttribute(c, 4)); g.translate(0, 0.5, 0); const m = glow(0xffc868, 0.5); m.vertexColors = true; return new T.Mesh(g, m); };
export class LampPost {
  root = new T.Group(); private wall = veil(); private rim: T.Mesh; private floor: T.Mesh; private head = new T.Group(); private fire: T.Mesh; private motes: T.InstancedMesh; private near: T.Mesh; private hold = [0xd8cba8, 0x5fd0ff, 0xff5a4a, 0xffa040].map(c => new T.Color(c)); private born = -1; private warm = new T.Color(0xffc868); private ill = new T.Color(0xff5a3c); private c = new T.Color();
  constructor() {
    const iron = lam(0x2b3440), brass = lam(0xc99a48, 0x2a1c08), add = (g: T.BufferGeometry, m: T.Material, y: number, to: T.Object3D = this.root) => { const o = new T.Mesh(g, m); o.position.y = y; to.add(o); return o; };
    add(new T.CylinderGeometry(1.1, 1.35, 0.35, 8), iron, 0.17); add(new T.CylinderGeometry(0.8, 1.05, 0.3, 8), brass, 0.48); add(new T.CylinderGeometry(0.16, 0.3, 4.2, 8), iron, 2.6);
    for (const y of [1.3, 2.7, 4.2]) { const r = add(new T.TorusGeometry(0.27, 0.07, 6, 14), brass, y); r.rotation.x = PI / 2; }
    this.head.position.y = 5.5; this.root.add(this.head); add(new T.CylinderGeometry(0.62, 0.34, 0.3, 6), brass, -0.85, this.head); add(new T.ConeGeometry(0.95, 0.7, 6), iron, 1, this.head); add(new T.SphereGeometry(0.14, 8, 6), brass, 1.42, this.head);
    for (let i = 0; i < 6; i++) { const b = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 1.4, 5), brass), a = i * PI / 3; b.position.set(Math.sin(a) * 0.62, 0, Math.cos(a) * 0.62); this.head.add(b); }
    this.fire = new T.Mesh(new T.OctahedronGeometry(0.42, 1), new T.MeshBasicMaterial({ color: 0xffe2a0 })); this.fire.scale.y = 1.5; this.head.add(this.fire);
    this.rim = new T.Mesh(new T.RingGeometry(0.975, 1, 96), glow(0xffd98a, 0.95)); this.rim.rotation.x = -PI / 2; this.rim.position.y = 0.15; this.floor = new T.Mesh(new T.CircleGeometry(1, 64), glow(0xffb850, 0.1)); this.floor.rotation.x = -PI / 2; this.floor.position.y = 0.1;
    this.near = new T.Mesh(new T.RingGeometry(4.3, 4.5, 64), new T.MeshBasicMaterial({ transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false })); this.near.rotation.x = -PI / 2; this.near.position.y = 0.17; this.root.add(this.near);
    this.motes = new T.InstancedMesh(new T.OctahedronGeometry(0.09), glow(0xffe0a0, 0.9), 26); this.motes.frustumCulled = false; this.root.add(this.wall, this.rim, this.floor, this.motes);
  }
  /** q: [x, z, 반지름, 꺼질 차례인가], lit: 온 도시가 멈춰 켜졌는가 */
  update(q: number[], lit: boolean, t: number) {
    this.root.position.set(q[0], 0, q[1]); if (lit && this.born < 0) this.born = t; const k = lit ? Math.min(1, (t - this.born) * 1.6) : 0, e = 1 - (1 - k) ** 3, beat = q[3] ? 0.45 + Math.abs(Math.sin(t * 7)) * 0.55 : 0.9 + Math.sin(t * 2.2) * 0.1; this.c.copy(q[3] ? this.ill : this.warm);
    const r = Math.max(0.01, lit ? q[2] * e : q[2]); this.wall.scale.set(r, lit ? 3.2 : 0.01, r); this.rim.scale.setScalar(r); this.floor.scale.setScalar(r); for (const [m, o] of [[this.wall, 0.42], [this.rim, 0.95], [this.floor, 0.11]] as const) { const b = m.material as T.MeshBasicMaterial; b.color.copy(this.c); b.opacity = lit ? o * beat : m === this.rim ? 0.25 + Math.abs(Math.sin(t * 3)) * 0.35 : 0; }
    this.fire.scale.set(1, 1.5 + Math.sin(t * 9) * 0.14, 1).multiplyScalar(lit ? 0.7 + beat * 0.4 : 0.35); (this.fire.material as T.MeshBasicMaterial).color.copy(this.c).lerp(new T.Color(0xffffff), 0.45); this.head.rotation.y = t * 0.25;
    { const m = this.near.material as T.MeshBasicMaterial, h = q[5] ?? 0; this.near.visible = lit; m.color.copy(this.hold[h]); m.opacity = h === 3 ? 0.45 + Math.abs(Math.sin(t * 6)) * 0.5 : h ? 0.95 : 0.5; this.fire.scale.multiplyScalar(h === 1 || h === 2 ? 1.25 + (q[6] ?? 0) * 0.45 : 1); }
    const M = new T.Matrix4(); for (let i = 0; i < 26; i++) { const a = i * 2.4 + t * 0.12, d = Math.sqrt((i + 0.5) / 26) * r * 0.95, h = (t * 0.5 + i * 0.37) % 3.4, s = lit ? Math.sin(h / 3.4 * PI) : 0; M.makeScale(s, s, s).setPosition(Math.sin(a) * d, h + 0.2, Math.cos(a) * d); this.motes.setMatrixAt(i, M); } this.motes.instanceMatrix.needsUpdate = true;
  }
}
