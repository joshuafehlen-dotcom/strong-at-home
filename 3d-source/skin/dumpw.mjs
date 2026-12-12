import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import fs from 'fs';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read('woman-look.glb');
const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const J = prim.getAttribute('JOINTS_0'), Wt = prim.getAttribute('WEIGHTS_0'), n = J.getCount();
const skin = doc.getRoot().listSkins()[0], names = skin.listJoints().map(j => j.getName());
// per vertex: total weight on arm bones (shoulder, upper arm, forearm, hand, fingers)
const arm = names.map(s => /Arm|Hand/.test(s) ? 1 : 0);
const out = new Float32Array(n);
for (let i = 0; i < n; i++) { const j = J.getElement(i, []), w = Wt.getElement(i, []); let s = 0; for (let k = 0; k < 4; k++) s += arm[j[k]] * w[k]; out[i] = s; }
fs.writeFileSync('skin/armw.bin', Buffer.from(out.buffer)); console.log(names.join(','), out.filter(x => x > .5).length);
