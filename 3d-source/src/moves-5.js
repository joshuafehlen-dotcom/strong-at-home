// Group 5 exercise demos (see form5.md). Angles per AUTHORING.md.
export const NAMES = {
  sud: 'Side step-up to knee drive', srd: 'Sumo RDL', pls: 'Pulse sumo squat', slt: 'Single-leg hip thrust',
  ps: 'Pause squat', fh: 'Fire hydrants',
};
export const ORDER = Object.keys(NAMES);
export const SPEC = {};

export default function (E) {
  const d = (id, s) => { SPEC[id] = s; E.define(id, s); };
  const both = (k, v) => ({ ['l' + k]: v, ['r' + k]: v });
  const P = (...o) => Object.assign({}, ...o);
  const mix = (a, b, t) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { if (['via', 'w', 'hold'].includes(k)) continue; const x = a[k] ?? (Array.isArray(b[k]) ? b[k].map(() => 0) : 0), y = b[k] ?? (Array.isArray(x) ? x.map(() => 0) : 0); o[k] = Array.isArray(x) ? x.map((v, i) => v + ((y[i] ?? 0) - v) * t) : x + (y - x) * t; } return o; };

  // ---------- side step-up to knee drive (right foot on the step, step on her right) ----------
  const run = (fwd, back, e = 88) => ({ ls: [back, 12, 0], rs: [fwd, 12, 0], le: e, re: e });
  const sudA = P({ b: [10, 0, 0], rh: [69, 22, 12], rk: 78, rf: -16, lh: [4, 4, 0], lk: 4, lf: -6 }, run(15, -10));
  const sudB = P({ b: [2, 0, 0], rh: [2, 0, 0], rk: 3, rf: 0, lh: [90, 0, 0], lk: 90, lf: 10, y: .2 }, run(55, -32), { ls: [-32, 24, 0], le: 70 }); // back arm a little out so the hand passes outside the raised thigh
  // in-between keys: the free (left) leg lifts early (front-loaded) so it leaves the floor at once and the step leg
  // does the work; y per key solved so the right sole stays on the step top (the engine grounds the lowest skin point)
  const sudT = [.1, .2, .235, .27, .3, .38, .45, .6, .75, .88];
  const sudK = t => { const k = mix(sudA, sudB, t), e = 1 - (1 - t) ** 3;
    return P(k, { lh: [sudA.lh[0] + (sudB.lh[0] - sudA.lh[0]) * e, 4 * (1 - t), 0], lk: sudA.lk + (sudB.lk - sudA.lk) * e, lf: sudA.lf + (sudB.lf - sudA.lf) * e }); };
  const sudY = [.043, .122, .153, .185, .2, .2, .2, .2, .2, .2];
  const sudV = sudT.map((t, i) => P(sudK(t), { y: sudY[i], via: 1 }));
  d('sud', { view: -30, el: 12, anchor: 'rf', step: [0.03, 0.7, 0.2, 0.36, -0.26], loop: 'cycle', T: 2.6, thumb: 11, keys: [P(sudA, { hold: .3 }), ...sudV, P(sudB, { hold: .3 }), ...sudV.slice().reverse()] });

  // ---------- sumo RDL ----------
  // arms long, a little forward of the body, both hands wrapping the top head of one hanging dumbbell (forearms clear the belly)
  const hang = { ls: [36, -12, 0], rs: [36, -12, 0], le: 5, re: 5, lwf: 20, rwf: 20 };
  const srdA = P(both('h', [8, 20, 40]), both('k', 12), both('f', -2), hang);
  const srdB = P({ b: [66, 0, 0], n: [-16, 0] }, both('h', [86, 22, 40]), both('k', 26), both('f', 0), { ls: [84, -12, 0], rs: [84, -12, 0], le: 5, re: 5 });
  d('srd', { view: -50, db: 'hang', dbOff: [-.01], T: 3.4, keys: [srdA, srdB] });

  // ---------- pulse sumo squat ----------
  const plsA = P(both('h', [0, 18, 45]), both('k', 3), both('f', 3), hang);
  const plsB = P({ b: [18, 0, 0], n: [-6, 0] }, both('h', [98, 48, -2]), both('k', 100), both('f', -20), { ls: [42, -12, 0], rs: [42, -12, 0], le: 5, re: 5 });
  const plsP = mix(plsB, plsA, .2);
  d('pls', { view: 15, db: 'hang', dbOff: [-.01], loop: 'cycle', T: 4.7, keys: [
    P(plsA, { w: 1.6, hold: .12 }), P(plsB, { w: .5, hold: .06 }), P(plsP, { w: .5, hold: .06 }),
    P(plsB, { w: .5, hold: .06 }), P(plsP, { w: .5, hold: .06 }), P(plsB, { w: 1.1, hold: .06 })] });

  // ---------- single-leg hip thrust (left foot planted, right knee up) ----------
  const arms = { ls: [10, 60, 90], rs: [10, 60, 90], le: 80, re: 80 }; // hands resting on the hip bones
  d('slt', { view: 75, el: 10, anchor: 'lf', step: [-0.88, 0.8, 0.3, 0.35, 0.09], T: 3.2, hold: .25, keys: [
    P({ b: [-58, 0, 0], lh: [82, 8, 5], lk: 110, lf: 30, rh: [118, 4, 0], rk: 95, rf: 15, n: [34, 0] }, arms),
    P({ b: [-96, 0, 0], lh: [0, 8, 5], lk: 96, lf: 0, rh: [92, 4, 0], rk: 90, rf: 15, n: [54, 0] }, arms)] });

  // ---------- pause squat (goblet) ----------
  const sqA = P(both('h', [2, 6, 20]), both('k', 3));
  const cup = { ls: [36, 8, 30], rs: [36, 8, 30], le: 122, re: 122, lw: 90, rw: 90, lwf: -70, rwf: -70 };
  const psA = P(sqA, cup);
  const psB = P({ b: [26, 0, 0], n: [-8, 0] }, both('h', [114, 24, 0]), both('k', 118), both('f', -35), cup);
  // 2.5 s down, 2 s still at the bottom, 1 s up (w units = 1 s)
  d('ps', { view: -50, db: 'chest', loop: 'cycle', T: 5.5, keys: [P(psA, { w: 2.5, hold: .12 }), P(psB, { w: 3, hold: .67 })] });

  // ---------- fire hydrants (right leg) ----------
  const flat = P(both('w', -90), both('wf', -118));
  const fhA = P({ b: [82, 0, 0], n: [-12, 0] }, both('h', [82, 0, 0]), both('k', 93), both('f', 50), both('s', [82, 0, 0]), flat);
  const fhB = P(fhA, { rh: [84, 75, -5], rk: 92, rf: 25 }); // thigh out to the side, knee ~9 cm under hip height, shin level behind the knee
  d('fh', { view: 155, el: 16, mat: 1, anchor: 'hands', T: 2.8, hold: .15, keys: [fhA, fhB] });
}
