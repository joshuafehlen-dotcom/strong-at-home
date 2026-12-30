// Realistic 3D exercise demos: one rigged woman, posed joint by joint from anatomical angles.
// Per-key timing: a key may carry via:1 (pass through without stopping), hold (pause fraction at that key)
// and w (relative length of the segment leaving it). See AUTHORING.md.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

const D = Math.PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const QX = a => new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a * D);
const QY = a => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a * D);
const QZ = a => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a * D);
const mul = (...q) => q.reduce((a, b) => a.multiply(b), new THREE.Quaternion());

let renderer, scene, cam, root, mesh, B = {}, CANON = {}, ready = null, samples = null;
let shadowPlane, mat, step, bandMesh, dbs = [], light;
const MOVES = {};
export function define(id, spec) { MOVES[id] = spec; }
export const has = id => !!MOVES[id];

/* ---------- pose model ----------
 A pose is a set of anatomical angles in degrees (all default 0 = standing tall, arms by sides, palms in):
   b:[pitch,yaw,roll]   whole body: pitch + leans forward (90 = face down, -90 = on your back)
   s:[flex,side,twist]  spine: flex + bends forward (crunch), side bends toward her left, twist turns chest to her left
   n:[flex,turn]        neck/head: flex + chin down
   lh/rh:[flex,abd,rot] hip: flex + thigh forward, abd + out to the side, rot + turns knee out
   lk/rk                knee flexion (0 straight)
   lf/rf                ankle: + points toes, - pulls toes up
   ls/rs:[flex,abd,rot] shoulder: flex + arm forward/up (180 overhead), abd + out to side, rot - = external rotation (goalpost: abd 90, rot -90, elbow 90)
   le/re                elbow flexion (forearm bends toward the front of the arm)
   lw/rw                forearm/wrist twist: + turns the palm from facing in to facing forward (supinate, curls), - pronates
   lwf/rwf              wrist bend: + flexes (palm curls toward the inside of the forearm), - extends (back of hand toward forearm; palms flat on the floor in a push-up is about -80)
   y                    extra height in metres (jumps)
   lt/rt                toe bend at the ball of the foot: + bends the toes up (back foot in a lunge, tucked toes in a plank: about 50-70)
   x:[dx,dz]            shift the whole body on the floor in metres after anchoring (+dx = her left when facing the camera at yaw 0); use for travelling moves (skaters, side steps)
*/
const Z3 = [0, 0, 0];
const POSE_KEYS = ['b', 's', 'n', 'lh', 'rh', 'lk', 'rk', 'lf', 'rf', 'lt', 'rt', 'ls', 'rs', 'le', 're', 'lw', 'rw', 'lwf', 'rwf', 'y', 'x'];
const zero = k => (['lk', 'rk', 'lf', 'rf', 'lt', 'rt', 'le', 're', 'lw', 'rw', 'lwf', 'rwf', 'y'].includes(k) ? 0 : k === 'n' || k === 'x' ? [0, 0] : Z3);
const SCAL = ['lk', 'rk', 'lf', 'rf', 'lt', 'rt', 'le', 're', 'lw', 'rw', 'lwf', 'rwf', 'y'];
function full(p) { const o = {}; for (const k of POSE_KEYS) { let v = p[k] ?? zero(k); if (SCAL.includes(k) && Array.isArray(v)) v = v[0]; if (!SCAL.includes(k)) { v = [...v]; while (v.length < (k === 'n' || k === 'x' ? 2 : 3)) v.push(0); } o[k] = v; } return o; }
const FULL0 = full({});
export function mirror(p) {
  const f = full(p), o = {};
  const neg = a => Array.isArray(a) ? a.map((v, i) => (i === 0 ? v : -v)) : a;
  o.b = [f.b[0], -f.b[1], -f.b[2]]; o.s = [f.s[0], -f.s[1], -f.s[2]]; o.n = [f.n[0], -f.n[1]];
  o.lh = f.rh; o.rh = f.lh; o.lk = f.rk; o.rk = f.lk; o.lf = f.rf; o.rf = f.lf; o.lt = f.rt; o.rt = f.lt;
  o.ls = f.rs; o.rs = f.ls; o.le = f.re; o.re = f.le; o.lw = f.rw; o.rw = f.lw; o.lwf = f.rwf; o.rwf = f.lwf; o.y = f.y; o.x = [-f.x[0], f.x[1]]; return o;
}
const DSC = { y: 300, x: 300 };
function flat(p) { const o = []; for (const k of POSE_KEYS) { const v = p[k]; if (Array.isArray(v)) o.push(...v); else o.push(v); } return o; }
function unflat(a) { const o = {}; let i = 0; for (const k of POSE_KEYS) { const n = Array.isArray(FULL0[k]) ? FULL0[k].length : 0; if (n) { o[k] = a.slice(i, i + n); i += n; } else o[k] = a[i++]; } return o; }
let FSC = null;
function flatDist(a, b) { if (!FSC) { FSC = []; for (const k of POSE_KEYS) { const v = FULL0[k]; const sc = DSC[k] || 1; if (Array.isArray(v)) v.forEach(() => FSC.push(sc)); else FSC.push(sc); } }
  let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(b[i] - a[i]) * FSC[i]; return s; }
function lerpPose(a, b, t) {
  const o = {};
  for (const k of POSE_KEYS) { const x = a[k], y = b[k]; o[k] = Array.isArray(x) ? x.map((v, i) => v + (y[i] - v) * t) : x + (y - x) * t; }
  return o;
}

function applyPose(p) {
  const f = full(p);
  const set = (name, worldQ) => {
    const b = B[name]; if (!b) return;
    const pq = new THREE.Quaternion(); b.parent.getWorldQuaternion(pq);
    b.quaternion.copy(pq.invert().multiply(worldQ.clone().multiply(CANON[name])));
    b.updateMatrixWorld(true);
  };
  const Rp = mul(QY(f.b[1]), QX(f.b[0]), QZ(f.b[2]));
  set('Hips', Rp);
  const sp = (i) => mul(Rp.clone(), QX(f.s[0] * i / 3), QZ(-f.s[1] * i / 3), QY(f.s[2] * i / 3));
  set('Spine02', sp(1)); set('Spine01', sp(2)); const Rc = sp(3); set('Spine', Rc);
  set('neck', mul(Rc.clone(), QX(f.n[0] * .5), QY(f.n[1] * .5)));
  set('Head', mul(Rc.clone(), QX(f.n[0]), QY(f.n[1])));
  for (const [s, side] of [['l', 1], ['r', -1]]) {
    const S = side === 1 ? 'Left' : 'Right';
    const [hf, ha, hr] = f[s + 'h'];
    const Rt = mul(Rp.clone(), QX(-hf), QZ(side * ha), QY(side * hr));
    set(S + 'UpLeg', Rt);
    const Rs = mul(Rt.clone(), QX(f[s + 'k'])); set(S + 'Leg', Rs);
    const Rfo = mul(Rs.clone(), QX(f[s + 'f'])); set(S + 'Foot', Rfo); set(S + 'ToeBase', mul(Rfo.clone(), QX(-f[s + 't'])));
    set(S + 'Shoulder', Rc.clone());
    const [af, aa, ar] = f[s + 's'];
    const Ra = mul(Rc.clone(), QX(-af), QZ(side * aa), QY(-side * ar));
    set(S + 'Arm', Ra);
    const Rf = mul(Ra.clone(), QX(-f[s + 'e'])); set(S + 'ForeArm', Rf); set(S + 'Hand', mul(Rf.clone(), QY(side * f[s + 'w']), QZ(-side * f[s + 'wf'])));
  }
}

/* ---------- loading ---------- */
export function init(url) {
  if (ready) return ready;
  ready = new Promise((res, rej) => {
    const cv = document.createElement('canvas');
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: false });
    renderer.setPixelRatio(1); renderer.setSize(1024, 1024, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
    scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
    scene.add(new THREE.HemisphereLight(0xfff3ec, 0x9a8c86, .55));
    light = new THREE.DirectionalLight(0xffffff, 1.9); light.castShadow = true; light.shadow.mapSize.set(1024, 1024);
    light.shadow.radius = 10; light.shadow.blurSamples = 16; light.shadow.bias = -0.0004; light.shadow.normalBias = .02;
    const sc = light.shadow.camera; sc.left = -2; sc.right = 2; sc.top = 2; sc.bottom = -2; sc.near = .1; sc.far = 12;
    scene.add(light); scene.add(light.target);
    shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: .22 }));
    shadowPlane.rotation.x = -Math.PI / 2; shadowPlane.receiveShadow = true; scene.add(shadowPlane);
    cam = new THREE.PerspectiveCamera(26, 1, .05, 40);
    const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder);
    ld.load(url, g => {
      root = g.scene; scene.add(root);
      root.traverse(n => {
        if (n.isBone) B[n.name] = n;
        if (n.isSkinnedMesh) { mesh = n; n.castShadow = true; n.receiveShadow = false; n.frustumCulled = false; if (n.material) { n.material.envMapIntensity = .55; } }
      });
      root.updateMatrixWorld(true);
      // canonical frames: legs and arms straight down (palms in), spine straight up
      const wp = n => new THREE.Vector3().setFromMatrixPosition(B[n].matrixWorld);
      const wq = n => B[n].getWorldQuaternion(new THREE.Quaternion());
      const align = (n, child, dir) => new THREE.Quaternion().setFromUnitVectors(wp(child).sub(wp(n)).normalize(), dir);
      const down = V(0, -1, 0), up = V(0, 1, 0);
      const A = {};
      for (const S of ['Left', 'Right']) {
        A[S + 'UpLeg'] = align(S + 'UpLeg', S + 'Leg', down); A[S + 'Leg'] = align(S + 'Leg', S + 'Foot', down);
        A[S + 'Arm'] = align(S + 'Arm', S + 'ForeArm', down); A[S + 'ForeArm'] = align(S + 'ForeArm', S + 'Hand', down);
        A[S + 'Hand'] = A[S + 'ForeArm'];
      }
      A.Spine02 = align('Spine02', 'Spine01', up); A.Spine01 = align('Spine01', 'Spine', up); A.Spine = align('Spine', 'neck', up);
      A.neck = align('neck', 'Head', up);
      for (const n in B) { const a = A[n] || new THREE.Quaternion(); CANON[n] = a.clone().multiply(wq(n)); }
      // a subset of vertices, used to keep the body on the floor and to frame the camera
      const pos = mesh.geometry.attributes.position, idx = [];
      for (let i = 0; i < pos.count; i += 7) idx.push(i);
      samples = idx;
      makeProps();
      res();
    }, undefined, rej);
  });
  return ready;
}

/* ---------- props ---------- */
function dumbbell() {
  const g = new THREE.Group();
  const iron = new THREE.MeshStandardMaterial({ color: 0x2b2a2e, roughness: .55, metalness: .15 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xb9b6b4, roughness: .3, metalness: .9 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .13, 16), chrome);
  g.add(handle);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .065, 6), iron); h.position.y = s * .095; g.add(h); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  g.visible = false; scene.add(g); return g;
}
function makeProps() {
  dbs = [dumbbell(), dumbbell()];
  mat = new THREE.Mesh(new THREE.BoxGeometry(.62, .008, 1.75), new THREE.MeshStandardMaterial({ color: 0x9fb4c7, roughness: .9 }));
  mat.receiveShadow = true; mat.visible = false; scene.add(mat);
  const sg = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x3a3d44, roughness: .8 }));
  const base = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xf2f0ee, roughness: .6 }));
  sg.add(top, base); sg.userData = { top, base }; sg.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  sg.visible = false; scene.add(sg); step = sg;
  bandMesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: 0xd9546d, roughness: .55 }));
  bandMesh.castShadow = true; bandMesh.visible = false; scene.add(bandMesh);
}
const bp = n => new THREE.Vector3().setFromMatrixPosition(B[n].matrixWorld);
const bq = n => B[n].getWorldQuaternion(new THREE.Quaternion());
function placeDumbbell(g, hand) {
  // in the hand's canonical frame (palm facing the body when the arm hangs), the handle runs front to back
  const q = bq(hand).multiply(CANON[hand].clone().invert());
  const pos = bp(hand).add(V(0, -.075, 0).applyQuaternion(q));
  g.position.copy(pos); g.quaternion.copy(q.multiply(QX(90))); g.visible = true;
}

/* ---------- per-frame placement ---------- */
const tmp = new THREE.Vector3();
function skinnedMinY() {
  let mn = Infinity; const pos = mesh.geometry.attributes.position;
  for (const i of samples) { tmp.fromBufferAttribute(pos, i); mesh.applyBoneTransform(i, tmp); tmp.applyMatrix4(mesh.matrixWorld); if (tmp.y < mn) mn = tmp.y; }
  return mn;
}
function skinnedBox() {
  const bx = new THREE.Box3(), pos = mesh.geometry.attributes.position;
  for (const i of samples) { tmp.fromBufferAttribute(pos, i); mesh.applyBoneTransform(i, tmp); tmp.applyMatrix4(mesh.matrixWorld); bx.expandByPoint(tmp); }
  return bx;
}
function anchorPoint(a) {
  const mid = (x, y) => bp(x).add(bp(y)).multiplyScalar(.5);
  if (a === 'lf') return bp('LeftFoot'); if (a === 'rf') return bp('RightFoot');
  if (a === 'hands') return mid('LeftHand', 'RightHand'); if (a === 'hips') return bp('Hips');
  if (a === 'knees') return mid('LeftLeg', 'RightLeg'); if (a === 'head') return bp('Head');
  return mid('LeftFoot', 'RightFoot');
}

// anchor for the mirrored half of an alternating move: a planted left foot becomes the right foot
let curMir = false;
const MIRA = { lf: 'rf', rf: 'lf' };
const anchorFor = (m, mir) => (mir ? MIRA[m.anchor] || m.anchor : m.anchor) || 'feet';
// timeline: keys in order; 'pp' ping-pongs A->B->A, 'cycle' plays keys in order and loops; 'alt' also plays the mirrored side
function timeline(m) {
  const keys = m.keys.map(full);
  let seq = keys, raw = m.keys;
  if (m.alt) { seq = m.loop === 'cycle' ? keys.concat(keys.map(mirror)) : [keys[0], keys[1], keys[0], mirror(keys[1])];
    raw = m.loop === 'cycle' ? m.keys.concat(m.keys) : [m.keys[0], m.keys[1], m.keys[0], m.keys[1]]; }
  else if (m.loop !== 'cycle') { seq = keys.concat(keys.slice(1, -1).reverse()); raw = m.keys.concat(m.keys.slice(1, -1).reverse()); }
  return { keys, seq, raw };
}
function poseAt(m, t) {
  const { keys, seq, raw } = timeline(m);
  const n = seq.length, T = (m.T || 2.6) * (m.alt && m.loop !== 'cycle' ? 2 : 1);
  // per-key timing: w = relative length of the segment leaving this key (default 1); hold = pause fraction at this key;
  // via: the motion passes through this key without stopping (one ease runs across the whole stretch between stops)
  const w = raw.map(k => k.w ?? 1), W = w.reduce((a, b) => a + b, 0);
  const tt = (((t % T) + T) % T) / T * W;
  let start = 0; for (let i = 0; i < n; i++) { if (tt < start + w[i] || i === n - 1) { var seg = i; break; } start += w[i]; }
  // find the run of segments between stop keys that contains this segment
  let a = seg; while (raw[a].via && a > 0) a--;
  let b = seg + 1; while (b < n && raw[b % n].via) b++;
  let ra = 0; for (let i = 0; i < a; i++) ra += w[i];
  let rl = 0; for (let i = a; i < b; i++) rl += w[i];
  const hold = (raw[a].hold ?? m.hold ?? .18) * w[a];
  let g = tt - ra; g = g < hold ? 0 : (g - hold) / (rl - hold); g = .5 - .5 * Math.cos(Math.PI * Math.min(1, Math.max(0, g)));
  // motion along a via run: progress is shared out by how far each segment's pose moves, and each joint follows a
  // monotone cubic through the via keys, so neither the body's speed nor any joint's speed jumps at a via key
  const P = []; for (let i = a; i <= b; i++) P.push(flat(seq[i % n]));
  const WP = m._wp; // world positions of the main body points at each key (from frameFor), else joint-angle distance
  const segD = (i, k) => { if (WP) { const A = WP[i % n], B = WP[k % n]; let s = 0; for (let q = 0; q < A.length; q++) s += A[q].distanceTo(B[q]); return s * 300; } return flatDist(flat(seq[i % n]), flat(seq[k % n])); };
  const u = [0]; for (let i = 1; i < P.length; i++) u.push(u[i - 1] + Math.max(1e-3, segD(a + i - 1, a + i)));
  const D = u[u.length - 1], d = g * D; let j = 0; while (j < P.length - 2 && d > u[j + 1]) j++;
  curMir = !!m.alt && (m.loop === 'cycle' ? a + j >= keys.length : a + j >= 2);
  const h = u[j + 1] - u[j], s1 = Math.min(1, Math.max(0, (d - u[j]) / h));
  const tan = (k, q) => { // monotone tangent of scalar q at run key k (one-sided at the run ends)
    const L = P.length - 1;
    const dl = k > 0 ? (P[k][q] - P[k - 1][q]) / (u[k] - u[k - 1]) : null, dr = k < L ? (P[k + 1][q] - P[k][q]) / (u[k + 1] - u[k]) : null;
    if (dl === null) return dr; if (dr === null) return dl;
    if (dl * dr <= 0) return 0; return 2 / (1 / dl + 1 / dr); };
  const s2 = s1 * s1, s3 = s2 * s1, h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s1, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
  const out = P[j].map((v, q) => h00 * v + h10 * h * tan(j, q) + h01 * P[j + 1][q] + h11 * h * tan(j + 1, q));
  return unflat(out);
}

const cache = {};
function frameFor(id) {
  // camera framing from the union of all key poses, computed once per move
  if (cache[id]) return cache[id];
  const m = MOVES[id], box = new THREE.Box3();
  const keys = m.alt ? m.keys.concat(m.keys.map(mirror)) : m.keys;
  // reference point for each anchor, taken from the first key (both feet are planted there in alternating moves)
  const A = {}; pose(m, full(m.keys[0]), null);
  for (const mir of [false, true]) { const n = anchorFor(m, mir); if (!A[n]) A[n] = anchorPoint(n); }
  keys.forEach((k, i) => { pose(m, full(k), A, i >= m.keys.length); box.union(skinnedBox()); });
  // world positions of the main body points at every key of the timeline, so motion through via keys is shared out by
  // how far the body actually travels in each segment
  if (m.keys.some(k => k.via)) { const { seq } = timeline(m), WB = ['Hips', 'Head', 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot', 'LeftLeg', 'RightLeg', 'LeftForeArm', 'RightForeArm', 'LeftToeBase', 'RightToeBase', 'Spine2'];
    m._wp = seq.map((k, i) => { pose(m, k, A, !!m.alt && (m.loop === 'cycle' ? i >= m.keys.length : i >= 2)); return WB.filter(b => B[b]).map(b => bp(b)); }); }
  const c = box.getCenter(V()), s = box.getSize(V());
  cache[id] = { a0: A[anchorFor(m, false)], A, c, s }; return cache[id];
}
function pose(m, p, A, mir = false) {
  root.position.set(0, 0, 0); root.quaternion.identity(); root.updateMatrixWorld(true);
  applyPose(p); root.updateMatrixWorld(true);
  if (A) { const n = anchorFor(m, mir), a0 = A[n], a = anchorPoint(n); root.position.x += a0.x - a.x; root.position.z += a0.z - a.z; }
  if (p.x) { root.position.x += p.x[0]; root.position.z += p.x[1]; }
  root.updateMatrixWorld(true);
  const lift = (p.y || 0) + (m.floor || 0);
  root.position.y += -skinnedMinY() + lift; root.updateMatrixWorld(true);
}

function props(m) {
  dbs.forEach(d => (d.visible = false)); mat.visible = !!m.mat; step.visible = !!m.step; bandMesh.visible = false;
  if (m.db === 'both' || m.db === 'l') placeDumbbell(dbs[0], 'LeftHand');
  if (m.db === 'both' || m.db === 'r') placeDumbbell(dbs[1], 'RightHand');
  // Two-handed holds are placed from the palm centres (not the wrists), so the iron heads sit beside or above the hands
  // instead of through the fingers. m.dbOff = [along the dumbbell, forward] in metres fine-tunes a move.
  const palm = h => bp(h).add(V(0, -.07, 0).applyQuaternion(bq(h).multiply(CANON[h].clone().invert())));
  const pm = () => palm('LeftHand').add(palm('RightHand')).multiplyScalar(.5), off = m.dbOff || [];
  if (m.db === 'chest') { // one dumbbell held upright in front of the chest, both hands around the handle (goblet)
    const q = bq('Spine').multiply(CANON.Spine.clone().invert());
    dbs[0].position.copy(pm().add(V(0, off[0] ?? 0, off[1] ?? 0).applyQuaternion(q))); dbs[0].quaternion.copy(q); dbs[0].visible = true;
  }
  if (m.db === 'chestlevel') { // one dumbbell held level between both hands, handle running from palm to palm (russian twist)
    const a = palm('LeftHand'), b = palm('RightHand'), q = bq('Spine').multiply(CANON.Spine.clone().invert());
    const dir = b.clone().sub(a).normalize(), qa = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
    dbs[0].position.copy(a.add(b).multiplyScalar(.5).add(V(0, off[0] ?? 0, off[1] ?? .01).applyQuaternion(q))); dbs[0].quaternion.copy(qa); dbs[0].visible = true;
  }
  if (m.db === 'hang') { // one dumbbell hanging straight down, both hands holding the handle under the top head (sumo squat)
    dbs[0].position.copy(pm().add(V(0, off[0] ?? 0, 0))); dbs[0].quaternion.identity(); dbs[0].visible = true;
  }
  if (m.db === 'hips') { const q = bq('Hips').multiply(CANON.Hips.clone().invert()), o = m.dbOff || (m.dbGrip ? [0, -.04] : [.02, .13]);
    const p = m.dbGrip ? pm() : bp('Hips'); // dbGrip: the dumbbell lies across the hips right under the palms, so the hands stay on it
    dbs[0].position.copy(p.add(V(0, o[0], o[1]).applyQuaternion(q))); dbs[0].quaternion.copy(q.multiply(QZ(90))); dbs[0].visible = true; }
  if (m.db === 'hand2') { // one dumbbell held by both hands at one end (overhead triceps, pullover)
    const p = pm(), q = bq('LeftForeArm').multiply(CANON.LeftForeArm.clone().invert());
    if (m.dbHang) { dbs[0].position.copy(p.add(V(0, off[0] ?? .02, 0))); dbs[0].quaternion.identity(); } // hangs straight down from the hands
    else { dbs[0].position.copy(p.add(V(0, off[0] ?? -.02, 0).applyQuaternion(q))); dbs[0].quaternion.copy(q); }
    dbs[0].visible = true;
  }
}

function band(m) {
  if (!m.band) return;
  let pts = [];
  const side = (n, d) => bp(n).add(d);
  if (m.band === 'knees') {
    const L = bp('LeftUpLeg').lerp(bp('LeftLeg'), .82), R = bp('RightUpLeg').lerp(bp('RightLeg'), .82);
    const q = bq('Hips').multiply(CANON.Hips.clone().invert()), fw = V(0, 0, 1).applyQuaternion(q), rt = V(1, 0, 0).applyQuaternion(q);
    pts = [L.clone().add(rt.clone().multiplyScalar(.07)), L.clone().lerp(R, .5).add(fw.clone().multiplyScalar(.06)), R.clone().add(rt.clone().multiplyScalar(-.07)), L.clone().lerp(R, .5).add(fw.clone().multiplyScalar(-.07))];
    bandMesh.geometry.dispose(); bandMesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 48, .012, 8, true);
  } else {
    const segs = m.band === 'hands' ? [['LeftHand', 'RightHand']] : [['LeftHand', 'LeftFoot'], ['RightHand', 'RightFoot']];
    const qh = bq('Hips').multiply(CANON.Hips.clone().invert()), fw = V(0, 0, 1).applyQuaternion(qh), rt = V(1, 0, 0).applyQuaternion(qh);
    // the band starts in the palm (a little past the wrist joint) and, for 'feet', wraps under the sole at the ball of the foot,
    // leaving it on the outside edge so it runs outside the legs, and a little in front so it clears the forearm
    const palm = n => { const S = n.slice(0, -4), w = bp(n); return w.clone().add(w.clone().sub(bp(S + 'ForeArm')).normalize().multiplyScalar(.07)).add(fw.clone().multiplyScalar(.03)); };
    const sole = n => { const S = n.slice(0, -4), qf = bq(n).multiply(CANON[n].clone().invert());
      const p = bp(n).lerp(bp(S + 'ToeBase'), .55).add(V(0, -.075, 0).applyQuaternion(qf)).add(rt.clone().multiplyScalar(S === 'Left' ? .045 : -.045));
      p.y = Math.max(p.y, .012); return p; };
    const geos = segs.map(([a, b]) => { const p1 = palm(a), p2 = b.includes('Foot') ? sole(b) : palm(b);
      return new THREE.TubeGeometry(new THREE.LineCurve3(p1, p2), 2, .009, 8, false); });
    bandMesh.geometry.dispose(); bandMesh.geometry = geos.length > 1 ? mergeGeos(geos) : geos[0];
  }
  bandMesh.visible = true;
}
function mergeGeos(gs) { // small manual merge (positions + normals + index)
  const pos = [], nor = [], ind = []; let off = 0;
  for (const g of gs) { const p = g.attributes.position.array, n = g.attributes.normal.array, ix = g.index.array;
    pos.push(...p); nor.push(...n); for (const i of ix) ind.push(i + off); off += p.length / 3; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(ind); return g;
}

/* ---------- bobble-head face ----------
   opt.face = { img, chin }: a cut-out head photo (transparent background) and where its chin sits, as a fraction of the
   picture's height from the bottom. Her own neck and head are shrunk away, and the photo is drawn as a flat card that
   always faces the camera, with its chin pinned to the base of her neck so it rides on her shoulders through the move. */
const FACE_H = .5; // card height in metres (a real head with hair is about .25)
let faceSpr = null, faceShadow = null; const faceTex = new WeakMap();
function face(f) {
  if (!faceSpr) {
    faceSpr = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    faceSpr.renderOrder = 999; faceSpr.frustumCulled = false; scene.add(faceSpr);
    faceShadow = new THREE.Mesh(new THREE.SphereGeometry(.15, 16, 12), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    faceShadow.castShadow = true; scene.add(faceShadow);
  }
  faceSpr.visible = faceShadow.visible = !!f;
  if (!f) return;
  let tx = faceTex.get(f.img);
  if (!tx) { tx = new THREE.Texture(f.img); tx.colorSpace = THREE.SRGBColorSpace; tx.needsUpdate = true; faceTex.set(f.img, tx); }
  if (faceSpr.material.map !== tx) { faceSpr.material.map = tx; faceSpr.material.needsUpdate = true; }
  const iw = f.img.naturalWidth || f.img.width, ih = f.img.naturalHeight || f.img.height;
  const base = bp('neck'), up = bp('Head').sub(base).normalize();
  faceSpr.center.set(.5, .5);
  faceSpr.scale.set(FACE_H * iw / ih, FACE_H, 1);
  faceSpr.userData = { base, up, w: FACE_H * iw / ih, chin: f.chin ?? .12 };
  faceShadow.position.copy(base).add(up.clone().multiplyScalar(.2));
  B.neck.scale.setScalar(.001); root.updateMatrixWorld(true);
}
// after the camera is placed: the card always faces the camera, turned in the picture so its top points the way her head
// points (upright when she stands, sideways when she lies down, upside down when she is upside down), chin on her shoulders
function placeFace() {
  const { base, up, chin } = faceSpr.userData, hh = FACE_H / 2;
  cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, R = V(e[0], e[1], e[2]), U = V(e[4], e[5], e[6]);
  let ux = up.dot(R), uy = up.dot(U); const l = Math.hypot(ux, uy);
  // head pointing almost straight at the camera: ease towards upright so the card never spins
  const k = Math.max(0, .35 - l); ux = ux + 0 * k; uy = uy + k * 2; const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n;
  faceSpr.material.rotation = Math.atan2(-ux, uy);
  const d = hh - chin * FACE_H;
  faceSpr.position.copy(base).add(R.multiplyScalar(ux * d)).add(U.multiplyScalar(uy * d));
}

// a speech bubble beside the face: say = { text, a } where a (0..1) is how far it has popped in (fades out as a falls)
function bubble(ctx, W, H, say) {
  const a = Math.max(0, Math.min(1, say.a ?? 1)); if (!a || !say.text) return;
  const e = cam.matrixWorld.elements, U = V(e[4], e[5], e[6]);
  const toPx = p => { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  const [fx, fy] = toPx(faceSpr.position), [, ty] = toPx(faceSpr.position.clone().add(U.multiplyScalar(FACE_H / 2)));
  const r = Math.abs(fy - ty); // face radius in pixels
  const fs = Math.max(11, Math.round(Math.min(W, H) * .052)), padX = fs * .7, padY = fs * .5;
  ctx.save(); ctx.font = `800 ${fs}px -apple-system, system-ui, sans-serif`;
  // one line, or two when it would be wider than about two thirds of the picture
  let lines = [say.text];
  if (ctx.measureText(say.text).width + padX * 2 > W * .66 && say.text.includes(' ')) {
    const w = say.text.split(' '); let best = 1, bd = 1e9;
    for (let i = 1; i < w.length; i++) { const d = Math.abs(ctx.measureText(w.slice(0, i).join(' ')).width - ctx.measureText(w.slice(i).join(' ')).width); if (d < bd) { bd = d; best = i; } }
    lines = [w.slice(0, best).join(' '), w.slice(best).join(' ')];
  }
  const lh = fs * 1.12, tw = Math.max(...lines.map(l => ctx.measureText(l).width)), bw = tw + padX * 2, bh = lh * lines.length + padY * 2 - (lh - fs);
  // prefer the upper side away from the middle of the picture; keep inside the canvas
  // try: above the face (towards the middle of the picture, then the other way), then beside it; first that fits wins
  const side = fx > W / 2 ? -1 : 1, M = 4, fits = (x, y) => x >= M && y >= M && x + bw <= W - M && y + bh <= H - M;
  const C = [];
  for (const sd of [side, -side]) C.push([fx + sd * r * .55 + (sd < 0 ? -bw : 0), fy - r * 1.2 - bh]);
  for (const sd of [side, -side]) C.push([sd > 0 ? fx + r * 1.05 : fx - r * 1.05 - bw, fy - r * .55 - bh / 2]);
  for (const sd of [side, -side]) C.push([sd > 0 ? fx + r * 1.05 : fx - r * 1.05 - bw, fy - bh / 2]);
  for (const sd of [side, -side]) C.push([fx + sd * r * .55 + (sd < 0 ? -bw : 0), fy + r * 1.1]); // last resort: below
  // the first spot that fits and keeps clear of the face; otherwise the spot (pulled inside the picture) that covers the face least
  const cover = (x, y) => Math.max(0, Math.min(x + bw, fx + r * .9) - Math.max(x, fx - r * .9)) * Math.max(0, Math.min(y + bh, fy + r) - Math.max(y, fy - r));
  const clamp = ([x, y]) => [Math.max(M, Math.min(W - M - bw, x)), Math.max(M, Math.min(H - M - bh, y))];
  let pick = C.find(([x, y]) => fits(x, y) && cover(x, y) < 1);
  if (!pick) { let bc = 1e18; for (const c of C) { const q = clamp(c), v = cover(...q) + C.indexOf(c) * .001; if (v < bc) { bc = v; pick = q; } } }
  let [bx, by] = clamp(pick);
  const s = a < 1 ? .6 + .4 * (1 - Math.pow(1 - a, 3)) * (1 + .12 * Math.sin(a * Math.PI)) : 1, cx = bx + bw / 2, cy = by + bh / 2;
  ctx.globalAlpha = Math.min(1, a * 1.4); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
  ctx.shadowColor = 'rgba(40,20,90,.25)'; ctx.shadowBlur = fs * .6; ctx.shadowOffsetY = fs * .15;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, Math.min(bh / 2, fs * 1.1)); ctx.fill();
  // tail towards the face
  ctx.beginPath();
  if (by + bh < fy - r * .2 || by > fy + r * .2) { // above (or below): tail from the bottom (or top) edge
    const tx = Math.max(bx + bh * .5, Math.min(bx + bw - bh * .5, fx)), up = by < fy, ty2 = up ? by + bh : by, d = up ? 1 : -1;
    ctx.moveTo(tx - fs * .35, ty2 - d); ctx.lineTo(tx + fs * .35, ty2 - d); ctx.lineTo(tx + (fx - tx) * .35, ty2 + d * fs * .55);
  } else { // beside: tail from the side edge
    const left = bx > fx, ex = left ? bx : bx + bw, d = left ? -1 : 1, ty3 = Math.max(by + bh * .3, Math.min(by + bh * .7, fy));
    ctx.moveTo(ex - d, ty3 - fs * .3); ctx.lineTo(ex - d, ty3 + fs * .3); ctx.lineTo(ex + d * fs * .55, ty3 + (fy - ty3) * .3);
  }
  ctx.closePath(); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.fillStyle = '#5a3be6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * lh + fs * .04)); ctx.restore();
}

/* ---------- render ---------- */
export function render(target, id, t, opt = {}) {
  const m = MOVES[id]; if (!m || !root) return false;
  const fr = frameFor(id);
  const pz = poseAt(m, t); pose(m, pz, fr.A, curMir);
  props(m); band(m); face(opt.face);
  if (m.mat) { const c = fr.c; mat.position.set(c.x, .004, c.z); mat.rotation.y = (m.matYaw || 0) * D; }
  if (m.step) { const [fwd, w, h, d, side = 0] = m.step; const yaw = (m.view ?? 90) * 0; // step sits on the floor in body coordinates
    step.position.set(fr.a0.x + side, 0, fr.a0.z + fwd); const { top, base } = step.userData;
    base.scale.set(w, h - .025, d); base.position.y = (h - .025) / 2; top.scale.set(w * .98, .025, d * .98); top.position.y = h - .0125; }
  // camera: orbit around the move's centre, looking slightly down
  const W = target.width, H = target.height, asp = W / H;
  const yaw = (m.view ?? 90) * D, el = (m.el ?? 6) * D;
  const c = fr.c.clone(); c.y = Math.max(c.y, fr.s.y / 2); if (m.cy != null) { c.y = m.cy; if (m.cx != null) c.x = m.cx; }
  const fov = cam.fov * D, need = Math.max(fr.s.y * 1.18, Math.max(fr.s.x, fr.s.z) * 1.12 / asp) * (m.zoom || 1);
  const dist = need / 2 / Math.tan(fov / 2) + Math.max(fr.s.x, fr.s.z) * .5;
  cam.aspect = asp; cam.updateProjectionMatrix();
  cam.position.set(c.x + Math.sin(yaw) * Math.cos(el) * dist, c.y + Math.sin(el) * dist, c.z + Math.cos(yaw) * Math.cos(el) * dist);
  cam.lookAt(c); if (opt.face) placeFace();
  light.position.set(c.x + Math.sin(yaw + .7) * 3, 4.5, c.z + Math.cos(yaw + .7) * 3); light.target.position.copy(c);
  renderer.setViewport(0, 0, W, H); renderer.setScissor(0, 0, W, H); renderer.setScissorTest(true);
  renderer.setClearColor(0x000000, 0); renderer.clear();
  renderer.render(scene, cam);
  const ctx = target.getContext('2d'); ctx.clearRect(0, 0, W, H);
  ctx.drawImage(renderer.domElement, 0, 1024 - H, W, H, 0, 0, W, H);
  if (opt.face) { if (opt.say) bubble(ctx, W, H, opt.say); B.neck.scale.setScalar(1); root.updateMatrixWorld(true); }
  return true;
}
// a representative still for thumbnails: the end of the move (or the key named by 'thumb')
export function thumbT(id) { const m = MOVES[id]; if (!m) return 0; const T = m.T || 2.6; if (m.loop === 'cycle') return T * (m.thumb ?? 1) / m.keys.length; return (m.thumb ?? 1) * T / 2; }
export const engine = { THREE, B, get root() { return root; } };
