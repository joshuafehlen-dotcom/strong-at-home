import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import fs from 'fs';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read('woman-hq.glb');
const files = { rig_basecolor: 'skin/base_fixed.webp', rig_normal: 'skin/rig_normal_fixed.webp', 'rig_metallic-rig_roughness': 'skin/rig_metallic-rig_roughness_fixed.webp' };
for (const t of doc.getRoot().listTextures()) { const f = files[t.getName()]; console.log(t.getName(), !!f); if (f) t.setImage(fs.readFileSync(f)).setMimeType('image/webp'); }
await io.write('woman-look.glb', doc);
