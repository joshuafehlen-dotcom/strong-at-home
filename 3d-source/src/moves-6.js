export const NAMES = {
  skc: 'Skullcrusher', dip: 'Step dips', cf: 'Chest fly', rdf: 'Rear delt raise',
  spp: 'Sprawl to push-up', rcr: 'Reverse crunch', bce: 'Bear hold leg reach',
};
export const ORDER = Object.keys(NAMES);
export const SPEC = {};
const SPPDZ = 0.17, SPPDZ2 = 0.14;

const both = (o) => {
  const r = { ...o };
  if (o.ls) r.rs = [...o.ls]; if (o.le != null) r.re = o.le; if (o.lw != null) r.rw = o.lw; if (o.lwf != null) r.rwf = o.lwf; if (o.lt != null) r.rt = o.lt;
  if (o.lh) r.rh = [...o.lh]; if (o.lk != null) r.rk = o.lk; if (o.lf != null) r.rf = o.lf;
  return r;
};
// blend two keys (missing fields = 0)
const mix = (a, b, t) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { if (['w', 'via', 'hold'].includes(k)) continue;
  const x = a[k] ?? (Array.isArray(b[k]) ? b[k].map(() => 0) : 0), y = b[k] ?? (Array.isArray(a[k]) ? a[k].map(() => 0) : 0);
  o[k] = Array.isArray(x) ? x.map((v, i) => v + ((y[i] ?? 0) - v) * t) : x + (y - x) * t; } return o; };
const V = (k, w) => ({ ...k, via: 1, ...(w != null ? { w } : {}) });

export default function (E) {
  const d = (id, s) => { SPEC[id] = s; E.define(id, s); };

  // ---- lying on the back, knees bent, feet flat (as the floor press)
  const lie = both({ b: [-90, 0, 0], lh: [45, 6, 0], lk: 90, lf: 45 });

  // Skullcrusher
  // upper arms stay near vertical (tilt back ~12 deg at the bottom), only the elbows bend; lower ~1.9 s, extend ~1.2 s
  d('skc', { view: 55, el: 18, mat: 1, db: 'both', anchor: 'hips', T: 3.4, keys: [
    { ...lie, ...both({ ls: [88, 8, 0], le: 3, lw: 0 }), w: 1.6 },
    { ...lie, ...both({ ls: [100, 8, 0], le: 110, lw: 0 }), w: 1, hold: .12 }] });

  // Chest fly
  // soft elbows fixed at ~25; palms turn from facing each other (top) to facing the ceiling (upper arms on the floor)
  d('cf', { view: 20, el: 25, mat: 1, db: 'both', anchor: 'hips', T: 3.6, keys: [
    { ...lie, ...both({ ls: [80, 4, 0], le: 25, lw: 0 }), w: 1.4 },
    { ...lie, ...both({ ls: [0, 82, 0], le: 25, lw: 90 }), w: 1, hold: .12 }] });

  // Step dips
  const dipK = (p, h, k, f, sf, e, wf, sa = 10) => both({ b: [p, 0, 0], n: [-p, 0], lh: [h, 6, 0], lk: k, lf: f, ls: [sf, sa, 0], le: e, lw: -90, lwf: wf });
  // keys solved so the palms stay on the step edge (<1.5 cm) and the feet stay flat; lower ~2 s, press ~1.5 s
  // feet well out in front (shins angled forward) so the thighs stay clear of the belly at the bottom
  const dipT = dipK(5, 110, 64, 41, -22, 0, -95), dipM = dipK(5, 114, 64, 45, -44, 45, -80, 11.5), dipB = dipK(5, 119, 64, 50, -67, 80, -60, 14);
  d('dip', { view: -70, step: [-0.885, 0.7, 0.3, 0.35], loop: 'cycle', T: 3.5, keys: [
    { ...dipT, w: 1 }, V(dipM, 1), { ...dipB, w: .75 }, V(dipM, .75)] });

  // Rear delt raise
  const hinge = both({ b: [53, 0, 0], n: [-12, 0], lh: [59, 5, 0], lk: 18, lf: -10 });
  d('rdf', { view: 40, el: 12, db: 'both', T: 3, keys: [
    { ...hinge, ...both({ ls: [53, 8, 0], le: 15 }), w: 1 },
    { ...hinge, ...both({ ls: [53, 85, 0], le: 15 }), w: 1.5, hold: .22 }] });

  // Reverse crunch
  const arms = both({ ls: [0, 10, 0], lw: -80 });
  // pelvis curls ~23 deg (hips ~7 cm off the mat), the spine flexes the same amount so shoulders and head stay down; up ~1.3 s, down ~2 s
  d('rcr', { view: -80, el: 12, mat: 1, anchor: 'head', T: 3.4, keys: [
    { b: [-90, 0, 0], ...arms, ...both({ lh: [90, 5, 0], lk: 90, lf: 15 }), w: 1 },
    { b: [-113, 0, 0], s: [23, 0, 0], ...arms, ...both({ lh: [93, 5, 0], lk: 90, lf: 15 }), w: 1.6, hold: .12 }] });

  // Bear hold leg reach
  // hands flat under the shoulders, knees under the hips hovering ~4-5 cm, toes tucked, back flat (solved: palms and toes on the floor)
  const bear = both({ b: [82, 0, 0], s: [10, 0, 0], n: [-14, 0], lh: [84, 4, 0], lk: 104, lf: -25, lt: 60, ls: [92, 6, 0], lw: -90, lwf: -118 });
  // reach: the working leg straightens back to hip height (thigh level with the floor), toes pointing back
  d('bce', { view: -75, el: 10, mat: 1, anchor: 'hands', alt: true, T: 3.2, keys: [
    bear, { ...bear, lh: [-8, 4, 0], lk: 3, lf: 25, lt: 0 }] });

  // Sprawl to push-up: the burpee's verified squat and jump keys (moves-3 bp) + the push-up's planted-wrist chain (moves-2 pu)
  const bsq = { b: [92, 0, 0], s: [15, 0, 0], lh: [128, 24, 8], rh: [128, 24, 8], lk: 118, rk: 118, lf: -48, rf: -48, ls: [100, 3, 0], rs: [100, 3, 0], le: 5, re: 5, lw: -90, rw: -90, lwf: -110, rwf: -110, n: [-35, 0] };
  const bpl = { b: [74.5, 0, 0], lh: [0, 3, 0], rh: [0, 3, 0], lt: 60, rt: 60, ls: [74.5, 2, 0], rs: [74.5, 2, 0], lw: -90, rw: -90, lwf: -110, rwf: -110, n: [-5, 0] };
  const bj2 = { ...bpl, b: [109.5, 0, 0], s: [-5, 0, 0], lh: [88, 6, 2], rh: [88, 6, 2], lk: 65, rk: 65, lf: -39, rf: -39, lt: 0, rt: 0, ls: [99.5, 1, 0], rs: [99.5, 1, 0], n: [-20, 0], lwf: -114, rwf: -114 };
  const bjm = { ...bj2, b: [113, 0, 0], s: [15, 0, 0], lh: [123.5, 9, 4], rh: [123.5, 9, 4], lk: 85, rk: 85, lf: -50, rf: -50, ls: [122, 1, 0], rs: [122, 1, 0], n: [-24, 0], lwf: -115, rwf: -115 };
  const puK = (p, f, a, r, e, w, wf) => both({ b: [p, 0, 0], n: [-12, 0], ls: [f, a, r], le: e, lw: w, lwf: wf, lf: -10 - (p - 74), lt: 60 });
  const pu0 = puK(74, 74, 8, 0, 0, -90, -100), pu1 = puK(77.3, 49, 11, 2, 49.8, -83.3, -78), pu2 = puK(80.5, 34, 10.3, -4.3, 79, -85.3, -66),
    pu3 = puK(83.8, 13, 11, -10.8, 114, -81.3, -55.5), pu4 = puK(87, -0.5, 11, -17, 131.5, -76.5, -54);
  // standing key placed so the feet land where they are in the squat; the via key keeps the feet planted on the way down/up
  const sppS = { x: [0, -0.61], lh: [0, 3, 0], rh: [0, 3, 0], ls: [0, 10, 0], rs: [0, 10, 0] }, sppM = { ...mix(sppS, bsq, .5), lh: [62, 14, 12], rh: [62, 14, 12], x: [0, -0.61 * .5 + SPPDZ] },
    sppM2 = { ...mix(sppS, bsq, .75), lh: [94, 25, 14], rh: [94, 25, 14], x: [0, -0.61 * .25 + SPPDZ2] };
  // timing in 0.1 s units (T 4.6): stand + drop 1.3, jump back 0.4, lower 0.8, press 0.6, jump in 0.6, stand up 0.9
  d('spp', { view: -80, el: 10, thumb: 4, mat: 1, anchor: 'hands', loop: 'cycle', T: 4.6, hold: 0, keys: [
    { ...sppS, w: 11, hold: .18 }, V(sppM, 0), V(sppM2, 0),
    { ...bsq, w: 2 }, V(bjm, 3), V(bj2, 1),
    { ...pu0, w: 2, hold: .2 }, V(pu1, 2), V(pu2, 2), V(pu3, 2),
    { ...pu4, w: 1.5, hold: .1 }, V(pu3, 1.5), V(pu2, 1.5), V(pu1, 1.5),
    { ...pu0, w: 2, hold: .2 }, V(bj2, 1.5), V(bjm, 2.5),
    { ...bsq, w: 9 }, V(sppM2, 0), V(sppM, 0)] });
}
