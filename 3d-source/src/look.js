// Recolours hair, top and shorts on the single texture atlas using a region mask
// (R = hair, G = top, B = shorts). Keeps the texture's shading and strand detail by
// scaling the new colour with the original brightness relative to the region's average.
import * as THREE from 'three';
const REFS = new THREE.Vector3(0.0261, 0.2508, 0.0337); // mean linear luminance of each region
const U = {
  lookMask: { value: null }, lookRefs: { value: REFS },
  lookHair: { value: new THREE.Color() }, lookTop: { value: new THREE.Color() }, lookBot: { value: new THREE.Color() },
  lookOn: { value: new THREE.Vector3() },
};
let patched = false;
function patch(mat) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform sampler2D lookMask;uniform vec3 lookRefs,lookHair,lookTop,lookBot,lookOn;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
#ifdef USE_MAP
{ vec3 lm = texture2D(lookMask, vMapUv).rgb * lookOn;
  float L = dot(diffuseColor.rgb, vec3(.2126,.7152,.0722));
  float hr = clamp(pow(max(L, 1e-4) / lookRefs.x, .8), .25, 2.2); // hair keeps its strand detail; clothes are an even dye (folds come from the normal map)
  diffuseColor.rgb = mix(diffuseColor.rgb, min(lookHair * hr, vec3(1.)), lm.r);
  diffuseColor.rgb = mix(diffuseColor.rgb, lookTop, lm.g);
  diffuseColor.rgb = mix(diffuseColor.rgb, lookBot, lm.b); }
#endif`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
#ifdef USE_MAP
{ vec3 lm3 = texture2D(lookMask, vMapUv).rgb * lookOn; float cm = max(lm3.g, lm3.b); // clothes: matte fabric
  roughnessFactor = mix(roughnessFactor, .82, cm); }
#endif`).replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
#ifdef USE_MAP
{ vec3 lm4 = texture2D(lookMask, vMapUv).rgb * lookOn; metalnessFactor = mix(metalnessFactor, 0., max(lm4.g, lm4.b)); }
#endif`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef USE_MAP
{ vec3 lm2 = texture2D(lookMask, vMapUv).rgb * lookOn; // the scan's normal map has seams on the clothes: smooth them out
  normal = normalize(mix(normal, nonPerturbedNormal, .85 * max(lm2.g, lm2.b))); }
#endif`);
  };
  mat.needsUpdate = true; patched = true;
}
// look: { hair:'#hex', top:'#hex', shorts:'#hex' } (any may be omitted to keep the original)
export async function setLook(E, maskUrl, look) {
  const root = E.engine.root; if (!root) return;
  let mesh; root.traverse(n => { if (n.isSkinnedMesh) mesh = n; });
  if (!U.lookMask.value) {
    const t = await new THREE.TextureLoader().loadAsync(maskUrl);
    t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; U.lookMask.value = t;
  }
  if (!patched) patch(mesh.material); if (look.nn) { mesh.material.normalScale.set(0, 0); } if (look.nomap) { mesh.material.normalMap = null; mesh.material.roughnessMap = null; mesh.material.metalnessMap = null; mesh.material.needsUpdate = true; } if (look.white) { const w = new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1); w.needsUpdate = true; mesh.material.map = w; mesh.material.needsUpdate = true; } if (look.side) { mesh.material.side = THREE.FrontSide; mesh.material.needsUpdate = true; }
  const on = U.lookOn.value; on.set(look.hair ? 1 : 0, look.top ? 1 : 0, look.shorts ? 1 : 0);
  if (look.hair) U.lookHair.value.set(look.hair); if (look.top) U.lookTop.value.set(look.top); if (look.shorts) U.lookBot.value.set(look.shorts);
}
