// tools/models 의 결과를 줄인다: 자리와 방향을 정수로 바꾸고 meshopt 로 압축한다. 사용법: node shrink-heroes.mjs <원본 폴더> <출력 폴더> [이름...]
// 자리는 2.5로 나눈 정수라서 불러올 때 되돌린다 (src/render/hero.ts 의 unpack)
import { NodeIO } from '@gltf-transform/core'; import { reorder } from '@gltf-transform/functions'; import { ALL_EXTENSIONS, EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import fs from 'fs'; import path from 'path';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; const [, , SRC, OUT, ...only] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
for (const f of fs.readdirSync(SRC).filter(f => /\.glb$/.test(f) && (!only.length || only.includes(f.replace(/(_lo)?\.glb$/, ''))))) {
  const d = await io.read(path.join(SRC, f)), a = fs.statSync(path.join(SRC, f)).size; if (d.getRoot().listExtensionsUsed().length) { console.log(f, '이미 줄였음'); continue; }
  d.createExtension(KHRMeshQuantization).setRequired(true); d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const q = (n, A, k, s) => { const x = p.getAttribute(n), v = x.getArray(); x.setArray(A.from(v, y => Math.round(Math.max(-1, Math.min(1, y / s)) * k))).setNormalized(true); }; q('POSITION', Int16Array, 32767, 2.5); q('NORMAL', Int8Array, 127, 1); q('TEXCOORD_0', Uint16Array, 65535, 1); }
  await d.transform(reorder({ encoder: MeshoptEncoder, target: 'size' })); await io.write(path.join(OUT, f), d); console.log(f, Math.round(a / 1024), '→', Math.round(fs.statSync(path.join(OUT, f)).size / 1024), 'KB');
}
