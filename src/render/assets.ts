// public/models 의 모델을 한 번만 불러온다. 원본은 KayKit(CC0), 묶는 도구는 tools/pack-models.mjs
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export interface Prop { geo: T.BufferGeometry; map: T.Texture; size: T.Vector3 }
export const chars: T.Group[] = [], clips = new Map<string, T.AnimationClip>(), props = new Map<string, Prop>();
let job: Promise<void> | null = null;
export function loadModels(onStep: (k: number) => void = () => { }): Promise<void> {
  return job ??= (async () => {
    const L = new GLTFLoader(); let n = 0; const get = async (f: string) => { const g = await L.loadAsync(`./models/${f}.glb`); onStep(++n / 5); return g; };
    const [a, b, c, an, city] = await Promise.all(['c0', 'c1', 'c2', 'anim', 'city'].map(get));
    chars.push(a.scene, b.scene, c.scene); for (const q of an.animations) clips.set(q.name, q);
    city.scene.updateMatrixWorld(true);
    for (const o of city.scene.children) {
      const gs: T.BufferGeometry[] = []; let map: T.Texture | null = null; const inv = o.matrixWorld.clone().invert();
      o.traverse(q => { const m = q as T.Mesh; if (!m.isMesh) return; const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(inv.clone().multiply(m.matrixWorld)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); const plain = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const at = g.attributes[k], s = at.itemSize, f = new Float32Array(at.count * s); for (let i = 0; i < at.count; i++) for (let j = 0; j < s; j++) f[i * s + j] = at.getComponent(i, j); plain.setAttribute(k, new T.BufferAttribute(f, s)); } gs.push(plain); map ??= (m.material as T.MeshStandardMaterial).map; });
      if (!gs.length || !map) continue; const geo = mergeGeometries(gs)!; geo.computeBoundingBox(); const bb = geo.boundingBox!, size = bb.getSize(new T.Vector3()); geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); props.set(o.name.replace('_withoutBase', ''), { geo, map, size });
    }
  })();
}
