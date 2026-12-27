// 결투장의 무대 장치: 회전 무대, 떨어지는 천장 등, 막간 선물, 주인공 조명. 규칙은 src/sim/modes.ts
import * as T from 'three'; import { pool } from './glow.ts'; import { floor, mesh, PI } from './fxsix.ts';
export const STAGE_ZONES = new Set(['turntable', 'chandelier', 'encore', 'limelight']);
const L = (c: number, e = 0.25) => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e }), cyl = (a: number, b: number, h: number, n = 14) => new T.CylinderGeometry(a, b, h, n), flat = (c: number, o: number) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide });
export function zoneStage(g: T.Group, z: { l: string; r: number }) {
  let t0 = -1; const G = new T.Group(); g.add(G);
  if (z.l === 'turntable') { // 나무 널과 황동 테가 천천히 도는 둥근 무대
    for (let i = 0; i < 24; i++) G.add(floor(new T.RingGeometry(z.r * 0.3, z.r, 4, 1, i * PI / 12, PI / 12 - 0.02), flat(i % 2 ? 0x8a5a34 : 0xa8743e, 0.3), 0.09)); for (const r of [0.3, 0.65, 1]) G.add(floor(new T.RingGeometry(z.r * r - 0.09, z.r * r, 64), flat(0xe8c060, 0.75), 0.11));
    for (let i = 0; i < 6; i++) { const a = i * PI / 3, q = floor(new T.CircleGeometry(0.55, 3), flat(0xffe0a0, 0.7), 0.12); q.position.set(Math.sin(a) * z.r * 0.82, 0.12, Math.cos(a) * z.r * 0.82); q.rotation.z = a; G.add(q); }
    g.userData.tick = (c: number) => { G.rotation.y = c * 0.17; };
  } else if (z.l === 'chandelier') { // 유리 방울이 달린 황동 등이 줄째 떨어진다
    G.add(mesh(new T.TorusGeometry(1.25, 0.09, 8, 32).rotateX(PI / 2), L(0xe8c060, 0.4), 0, 0.5), mesh(new T.TorusGeometry(0.7, 0.07, 8, 26).rotateX(PI / 2), L(0xc89a40, 0.4), 0, 1), mesh(cyl(0.08, 0.14, 1.5), L(0xb08030), 0, 0.9));
    for (let i = 0; i < 10; i++) { const a = i * PI / 5; G.add(mesh(cyl(0.07, 0.07, 0.3, 8), L(0xfff0d0, 0.6), Math.sin(a) * 1.25, 0.72, Math.cos(a) * 1.25), mesh(new T.OctahedronGeometry(0.11), L(0x9fe4ff, 0.7), Math.sin(a) * 1.25, 0.25, Math.cos(a) * 1.25)); }
    g.userData.tick = (c: number) => { if (t0 < 0) t0 = c; const k = c - t0; G.position.y = k < 1.15 ? 11 - 1.5 * k - 7.0 * k * k : 0; if (G.position.y < 0) G.position.y = 0; G.rotation.y = k; if (k > 1.15) { G.rotation.z = 0.24; G.scale.y = 0.55; } };
  } else if (z.l === 'encore') { // 리본을 두른 상자
    G.add(mesh(new T.BoxGeometry(1.1, 0.8, 1.1), L(0x7c2f48), 0, 0.5), mesh(new T.BoxGeometry(1.24, 0.24, 1.24), L(0x9c3c58), 0, 1), mesh(new T.BoxGeometry(0.22, 1.02, 1.27), L(0xffd878, 0.5), 0, 0.62), mesh(new T.BoxGeometry(1.27, 1.02, 0.22), L(0xffd878, 0.5), 0, 0.62)); for (const s of [-1, 1]) { const b = mesh(new T.TorusGeometry(0.22, 0.07, 8, 18), L(0xffd878, 0.5), s * 0.2, 1.32); b.rotation.z = s * 0.5; G.add(b); }
    g.add(floor(new T.CircleGeometry(z.r, 40), pool(0xffd878, 0.4), 0.1), floor(new T.RingGeometry(z.r - 0.1, z.r, 48), flat(0xffd878, 0.8), 0.12)); g.userData.tick = (c: number) => { G.position.y = 0.12 + Math.abs(Math.sin(c * 3)) * 0.16; G.rotation.y = c * 0.7; };
  } else { // 위에서 내려오는 한 줄기 빛
    const m = new T.Mesh(new T.CylinderGeometry(0.5, z.r, 9, 32, 1, true), new T.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); m.position.y = 4.5; G.add(m, floor(new T.CircleGeometry(z.r, 48), pool(0xfff0c0, 0.55), 0.1), floor(new T.RingGeometry(z.r - 0.08, z.r, 56), flat(0xfff4d8, 0.85), 0.12)); g.userData.tick = (c: number) => { (m.material as T.MeshBasicMaterial).opacity = 0.12 + Math.sin(c * 5) * 0.02; };
  }
}
