import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, weld, simplify, meshopt, textureCompress } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import fs from 'fs';
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read('woman-rigged.glb');
for (const a of doc.getRoot().listAnimations()) a.dispose();
await doc.transform(prune(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: .3, error: .0003, lockBorder: true }), prune());
const files = { rig_basecolor: 'skin/base_fixed.webp', rig_normal: 'skin/rig_normal_fixed.webp', 'rig_metallic-rig_roughness': 'skin/rig_metallic-rig_roughness_fixed.webp' };
for (const t of doc.getRoot().listTextures()) { const f = files[t.getName()]; console.log(t.getName(), !!f, t.getMimeType()); if (f) t.setImage(fs.readFileSync(f)).setMimeType('image/webp'); }
await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write('woman-look2.glb', doc);
const p = doc.getRoot().listMeshes()[0].listPrimitives()[0]; console.log('verts', p.getAttribute('POSITION').getCount(), 'tris', p.getIndices().getCount() / 3);
