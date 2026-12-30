// Group 9 exercise demos (see form9.md). Angles per AUTHORING.md.
export const NAMES = {
  htp: 'Heel taps', sph: 'Side plank hip dips', hh: 'Hollow hold', wch: 'Dumbbell woodchop',
  bk: 'Butt kicks', pj: 'Plank jacks',
};
export const ORDER = Object.keys(NAMES);
export const SPEC = {};

const both = (o) => {
  const r = { ...o };
  if (o.ls) r.rs = [...o.ls]; if (o.le != null) r.re = o.le; if (o.lw != null) r.rw = o.lw; if (o.lwf != null) r.rwf = o.lwf; if (o.lt != null) r.rt = o.lt;
  if (o.lh) r.rh = [...o.lh]; if (o.lk != null) r.rk = o.lk; if (o.lf != null) r.rf = o.lf;
  return r;
};
const mix = (a, b, t) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { if (['w', 'via', 'hold'].includes(k)) continue;
  const x = a[k] ?? (Array.isArray(b[k]) ? b[k].map(() => 0) : 0), y = b[k] ?? (Array.isArray(a[k]) ? a[k].map(() => 0) : 0);
  o[k] = Array.isArray(x) ? x.map((v, i) => v + ((y[i] ?? 0) - v) * t) : x + (y - x) * t; } return o; };
const V = (k, w) => ({ ...k, via: 1, ...(w != null ? { w } : {}) });

export default function (E) {
  const d = (id, s) => { SPEC[id] = s; E.define(id, s); };

  // Heel taps: shoulders curled up ~25, feet flat a little wide; side-bend to reach each heel
  const htC = { b: [-90, 0, 0], s: [34, 0, 0], n: [16, 0], ...both({ lh: [72, 14, 0], lk: 125, lf: 53, ls: [36, 14, 0], lw: -60 }) };
  const htL = { ...htC, s: [34, 30, 0], ls: [40, 36, 0], rs: [30, 0, 0] }; // solved: pelvis and feet stay on the mat, hands hover
  d('htp', { view: 20, el: 30, mat: 1, anchor: 'hips', T: 1.8, hold: .1, keys: [htL, E.mirror(htL)] });

  // Side plank hip dips (right forearm down): spk's verified plank key, hip lowered toward the mat
  const spT = { lh: [0, -2, 0], rh: [0, -4, 0], ls: [-40, 58, 0], le: 120, re: 90 };
  const sphTop = { ...spT, b: [0, 0, 72], rs: [0, 72, 0] };
  const sphLow = { ...spT, b: [0, 0, 81], s: [0, 46, 0], rs: [0, 18, 0], ls: [-40, 80, 0], le: 110 }; // solved: forearm stays put (<1 cm), feet down, hip ~4 cm off the mat
  d('sph', { view: 10, el: 10, mat: 1, matYaw: 90, T: 3, hold: .12, keys: [sphTop, sphLow] });

  // Hollow hold
  const hhA = { b: [-96, 0, 0], s: [30, 0, 0], n: [8, 0], ...both({ lh: [24, 3, 0], lk: 3, lf: 35, ls: [165, 8, 0], le: 5, lw: 0 }) };
  d('hh', { view: -80, el: 12, mat: 1, anchor: 'hips', T: 4, hold: .2, keys: [hhA, { ...hhA, s: [32, 0, 0], ...both({ lh: [26, 3, 0], ls: [163, 8, 0] }) }] });

  // Woodchop (low by the right hip -> high over the left shoulder)
  const wLow = { b: [25, -12, 0], s: [5, 0, -30], n: [12, 0], lh: [55, 16, 4], rh: [55, 16, 22], lk: 55, rk: 60, lf: -20, rf: -20,
    ls: [66, -14, 0], rs: [66, -14, 0], le: 8, re: 8, lw: 0, rw: 0 };
  const wHigh = { b: [0, 12, 0], s: [-4, 0, 38], n: [-15, 0], lh: [2, 6, -2], rh: [12, 6, -8], lk: 4, rk: 34, lf: 0, rf: 35, rt: 50,
    ls: [140, -14, 0], rs: [140, -14, 0], le: 8, re: 8, lw: 0, rw: 0 };
  d('wch', { view: 25, db: 'chest', T: 3, keys: [{ ...wLow, w: 1.3 }, { ...wHigh, w: 1 }] });

  // Butt kicks
  const run = (fwd, back, e = 88) => ({ ls: [fwd, 12, 0], rs: [back, 12, 0], le: e, re: e });
  const bkA = { b: [4, 0, 0], ...both({ lk: 15, lh: [10, 0, 0], lf: 15 }), ...run(10, 0) };
  const bkB = { b: [4, 0, 0], rh: [8, 0, 0], rk: 130, rf: 35, lk: 12, lh: [6, 0, 0], lf: 15, ...run(45, -30, 85) };
  d('bk', { view: -70, alt: true, anchor: 'lf', T: .42, hold: .04, keys: [bkA, bkB] });

  // Plank jacks
  const pj0 = { b: [74.5, 0, 0], n: [-5, 0], ...both({ lh: [0, 3, 0], lt: 60, ls: [74.5, 4, 0], lw: -90, lwf: -110 }) };
  const pjB = { ...pj0, ...both({ lh: [0, 20, 0], lt: 50 }) };
  const pjM = { ...mix(pj0, pjB, .5), ...both({ lk: 9, lf: 18, lt: 30 }) }; // small hop: feet lift, hands stay planted
  d('pj', { view: -140, el: 22, mat: 1, anchor: 'hands', loop: 'cycle', T: .9, hold: .05, keys: [pj0, V(pjM), pjB, V(pjM)] });
}
