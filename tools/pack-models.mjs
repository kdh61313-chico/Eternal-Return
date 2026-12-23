// CC0 원본(KayKit)을 게임용으로 줄여 public/models 에 묶는다. 사용법: node pack-models.mjs <원본 폴더> <출력 폴더>
import { NodeIO, Document } from '@gltf-transform/core';
import { mergeDocuments, prune, dedup, resample, textureCompress, unpartition } from '@gltf-transform/functions';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import sharp from 'sharp'; import fs from 'fs'; import path from 'path';
const [, , SRC, OUT] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS), files = {};
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(glb|gltf)$/.test(f.name)) { const pack = p.match(/KayKit-([A-Za-z-]+?)-\d/)[1]; files[pack + '/' + f.name.replace(/\..*/, '')] ??= p; } } })(SRC);
fs.mkdirSync(OUT, { recursive: true });
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, s, l]; };
const rgb = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, q = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6]; return q.map(v => Math.max(0, Math.min(255, (v + m) * 255))); };
async function recolor(doc, f) { for (const t of doc.getRoot().listTextures()) { const { data, info } = await sharp(t.getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true }); for (let i = 0; i < data.length; i += 3) { const c = rgb(...f(...hsl(data[i], data[i + 1], data[i + 2]))); data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; } t.setImage(await sharp(data, { raw: info }).png().toBuffer()).setMimeType('image/png'); } }
const drop = a => { for (const s of a.listSamplers()) { s.getOutput()?.dispose(); s.dispose(); } for (const c of a.listChannels()) c.dispose(); a.dispose(); };
const cut = c => { c.getSampler()?.getOutput()?.dispose(); c.getSampler()?.dispose(); c.dispose(); };
const done = async (doc, name, size) => { await doc.transform(dedup(), prune({ keepLeaves: true }), unpartition(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [size, size], quality: 90 })); await io.write(path.join(OUT, name), doc); console.log(name, Math.round(fs.statSync(path.join(OUT, name)).size / 1024) + 'KB'); };
// 캐릭터: 무기와 원래 모자를 빼고 색을 바꾼다
const CH = [
  ['Knight', /Sword|Shield|Helmet/, (h, s, l) => s < 0.25 ? [36, 0.42, l * 0.78] : h > 330 || h < 12 ? [178, 0.45, l * 0.8] : [h, s, l]],
  ['Mage', /book|Wand|Staff|Hat/, (h, s, l) => h > 215 && h < 300 ? [190, Math.min(1, s * 1.5), l * 0.95] : h > 320 ? [12, 0.7, l] : [h, s, l]],
  ['Rogue', /Knife|Crossbow|Throwable/, (h, s, l) => h > 90 && h < 185 && s > 0.2 ? [343, Math.min(0.72, s), l * 1.05] : [h, s, l]],
];
for (let i = 0; i < 3; i++) { const [n, hide, f] = CH[i], d = await io.read(files['Character-Pack-Adventures/' + n]); d.getRoot().listAnimations().forEach(drop); for (const q of d.getRoot().listNodes()) if (hide.test(q.getName())) q.setMesh(null); await recolor(d, f); await done(d, `c${i}.glb`, 512); }
{ // 동작은 뼈대가 같으므로 한 파일만 둔다
  const KEEP = ['Idle', '2H_Melee_Idle', 'Running_A', 'Running_B', '1H_Melee_Attack_Slice_Diagonal', '1H_Melee_Attack_Slice_Horizontal', '1H_Melee_Attack_Stab', '2H_Melee_Attack_Chop', '2H_Melee_Attack_Slice', '2H_Melee_Attack_Spin', 'Block_Attack', 'Blocking', 'Dualwield_Melee_Attack_Slice', '2H_Ranged_Aiming', '2H_Ranged_Shoot', 'Spellcast_Raise', 'Spellcast_Shoot', 'Throw', 'Dodge_Forward', 'Interact', 'PickUp', 'Hit_A', 'Death_A', 'Cheer', 'Use_Item', 'Lie_Idle'];
  const d = await io.read(files['Character-Pack-Adventures/Knight']); for (const a of d.getRoot().listAnimations()) { if (!KEEP.includes(a.getName())) { drop(a); continue; } for (const c of a.listChannels()) if (/IK|control|heel|slot/.test(c.getTargetNode()?.getName() ?? '') || c.getTargetPath() === 'scale') cut(c); } for (const n of d.getRoot().listNodes()) { n.setMesh(null); n.setSkin(null); } d.getRoot().listMeshes().forEach(m => m.dispose()); d.getRoot().listSkins().forEach(m => m.dispose()); d.getRoot().listTextures().forEach(t => t.dispose()); await d.transform(resample()); await done(d, 'anim.glb', 64);
}
// 도시: 모델 하나에 노드 하나
const CITY = { 'City-Builder-Bits': [...'ABCDEFGH'].map(c => `building_${c}_withoutBase`).concat(['bench', 'box_A', 'box_B', 'bush', 'car_hatchback', 'car_sedan', 'car_stationwagon', 'car_taxi', 'dumpster', 'firehydrant', 'streetlight', 'watertower']), 'Halloween-Bits': ['tree_dead_medium', 'tree_pine_orange_medium', 'tree_pine_yellow_medium', 'fence', 'fence_seperate', 'post_lantern', 'arch', 'pumpkin_orange'], 'Dungeon-Remastered': ['barrel_large', 'barrel_small_stack', 'crates_stacked', 'box_stacked', 'keg', 'trunk_medium_A', 'chest_gold', 'pillar', 'banner_patternA_red', 'banner_patternA_blue'], 'Medieval-Hexagon-Pack': ['tree_single_A', 'tree_single_B', 'building_market_red', 'building_well_red', 'tent'] };
const city = new Document(); city.createBuffer(); const scene = city.createScene('city');
for (const [pack, list] of Object.entries(CITY)) for (const n of list) { const src = await io.read(files[`${pack}/${n}`]), root = city.createNode(n); const map = mergeDocuments(city, src); for (const s of src.getRoot().listScenes()) { const t = map.get(s); for (const c of t.listChildren()) root.addChild(c); t.dispose(); } scene.addChild(root); }
await done(city, 'city.glb', 512);
