import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import fs from 'fs';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read('woman-look.glb');
const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const uv = prim.getAttribute('TEXCOORD_0'), idx = prim.getIndices(); const pos = prim.getAttribute('POSITION'); const pa = new Float32Array(pos.getCount()*3); for (let i=0;i<pos.getCount();i++){const t=pos.getElement(i,[]);pa.set(t,i*3)} fs.writeFileSync('skin/pos.bin', Buffer.from(pa.buffer));
const n = uv.getCount(), a = new Float32Array(n * 2), e = [];
for (let i = 0; i < n; i++) { const t = uv.getElement(i, []); a[i * 2] = t[0]; a[i * 2 + 1] = t[1]; }
fs.writeFileSync('skin/uv.bin', Buffer.from(a.buffer)); fs.writeFileSync('skin/idx.bin', Buffer.from(new Uint32Array(idx.getArray()).buffer));
console.log(n, idx.getCount(), uv.getNormalized(), uv.getComponentType());
