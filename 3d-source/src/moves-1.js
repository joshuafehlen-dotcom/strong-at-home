// Group 1 exercise demos (see form1.md). Angles per AUTHORING.md.
export const NAMES = {
  jj: 'Jumping jacks', sj: 'Step jacks', mh: 'March in place', hk: 'High knees', ac: 'Arm circles',
  bs: 'Bodyweight squat', iw: 'Inchworm', ws: 'World’s greatest stretch', gs: 'Goblet squat', sus: 'Sumo squat',
  bsq: 'Banded squat', rl: 'Reverse lunge', spl: 'Split squat', su: 'Step-up', sk: 'Step knee drive',
  stt: 'Step toe taps', rd: 'Romanian deadlift', sld: 'Single-leg deadlift', gb: 'Glute bridge',
  hgb: 'Weighted glute bridge', bgb: 'Banded glute bridge', dk: 'Donkey kicks', bdk: 'Banded donkey kicks',
};
export const ORDER = Object.keys(NAMES);
export const SPEC = {};

export default function (E) {
  const d = (id, s) => { SPEC[id] = s; E.define(id, s); };
  const both = (k, v) => ({ ['l' + k]: v, ['r' + k]: v });
  const P = (...o) => Object.assign({}, ...o);
  const mix = (a, b, t) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] ?? (Array.isArray(b[k]) ? b[k].map(() => 0) : 0), y = b[k] ?? (Array.isArray(x) ? x.map(() => 0) : 0); o[k] = Array.isArray(x) ? x.map((v, i) => v + ((y[i] ?? 0) - v) * t) : x + (y - x) * t; } return o; };

  // ---------- cardio / warm-up ----------
  const jjA = P(both('k', 8), both('h', [4, 2, 0]), both('s', [0, 12, 0])); // arms ~12 deg out so the fists clear the thighs
  const jjM = P(both('k', 6), both('h', [4, 12, 6]), both('f', 20), both('s', [0, 95, -45]), both('e', 5), { y: .05 });
  const jjB = P(both('k', 18), both('h', [14, 20, 12]), both('f', -8), both('s', [0, 188, -90]), both('e', 8));
  d('jj', { view: 12, loop: 'cycle', T: 1.2, hold: .06, keys: [jjA, jjM, jjB, jjM] });

  const sjA = P(both('k', 7), both('h', [3, 2, 0]), both('s', [0, 12, 0]));
  // the right foot lifts (M), then lands flat ~1.5x shoulder width out with the toes slightly turned out; the left foot
  // stays planted (anchor) so the hips shift to the middle and the weight is shared, both knees soft
  const sjM = P({ lh: [3, 7, 4], lk: 8, lf: -2, rh: [20, 10, 6], rk: 50, rf: 8 }, both('s', [0, 95, -45]), both('e', 6));
  const sjB = P(both('h', [3, 14, 8]), both('k', 10), both('f', -3), both('s', [0, 188, -90]), both('e', 8));
  d('sj', { view: 12, alt: true, loop: 'cycle', anchor: 'lf', T: 2.4, hold: .06, keys: [sjA, sjM, sjB, sjM], thumb: 1 });

  const run = (fwd, back, e = 88) => ({ ls: [fwd, 12, 0], rs: [back, 12, 0], le: e, re: e }); // arms a little out so the hands clear the hips
  const mhA = P(both('k', 5), both('h', [3, 0, 0]), run(10, 10));
  const mhB = P({ rh: [75, 0, 0], rk: 90, rf: 15, lk: 4, lh: [2, 0, 0] }, run(45, -28, 85));
  d('mh', { view: 35, alt: true, anchor: 'hips', T: .7, hold: .1, keys: [mhA, mhB] });

  const hkA = P({ b: [3, 0, 0] }, both('k', 15), both('h', [12, 0, 0]), both('f', 12), run(15, 0));
  const hkB = P({ b: [3, 0, 0], rh: [92, 0, 0], rk: 95, rf: -5, lk: 10, lh: [6, 0, 0], lf: 14 }, run(60, -38, 85), { rs: [-38, 22, 0], re: 70 }); // back arm a little out so the hand passes outside the hip
  d('hk', { view: -70, alt: true, anchor: 'hips', T: .38, hold: .04, keys: [hkA, hkB] });

  // arm circles: arm held ~15 deg off horizontal, af sweeps the cone (0 top, -90 front, -180 bottom, -270 back)
  const circ = (af, r) => ({ ls: [af, 90 + r, af], rs: [af, 90 + r, af] }); // rot = af keeps the palms facing down
  const acBase = P({ lk: 5, rk: 5, lh: [2, 6, 0], rh: [2, 6, 0] });
  // three forward circles growing from ~10 cm to ~55 cm across at the hand, then three backward circles growing the same way;
  // 4 keys per circle, ~1 s per circle (cone half-angle r: 6 deg ~ 10 cm, 38 deg ~ 55 cm)
  const rr = i => 6 + 32 * i / 11;
  const acKeys = [...Array(12).keys()].map(i => P(acBase, circ(-90 * i, rr(i))))
    .concat([...Array(12).keys()].map(j => P(acBase, circ(-1080 + 90 * j, rr(j)))));
  d('ac', { view: 25, loop: 'cycle', T: 6, hold: 0, keys: acKeys, thumb: 8 });

  // ---------- squats ----------
  const sqA = P(both('h', [2, 6, 20]), both('k', 3)); // feet ~shoulder width, toes out ~15-20
  const bsA = P(sqA, both('s', [0, 10, 0])); // arms ~10 deg out: the zero arm pose puts the hands inside the thighs
  const bsB = P({ b: [38, 0, 0], n: [-14, 0] }, both('h', [120, 26, 5]), both('k', 110), both('f', -32), both('s', [128, 4, 0]));
  d('bs', { view: -60, T: 3.2, keys: [bsA, bsB] });

  // hands together at the chest (goblet hold / clasped)
  // goblet grip: dumbbell vertical against the sternum, palms up under the top head, elbows pointing down
  const cup = { ls: [36, 8, 30], rs: [36, 8, 30], le: 122, re: 122, lw: 90, rw: 90, lwf: -70, rwf: -70 };
  const gsA = P(sqA, cup);
  const gsB = P({ b: [26, 0, 0], n: [-8, 0] }, both('h', [114, 24, 0]), both('k', 118), both('f', -35), cup);
  d('gs', { view: -50, db: 'chest', T: 3.2, keys: [gsA, gsB] });

  // arms straight, hanging just in front of the body; both hands wrap the top head of one hanging dumbbell
  const hang = { ls: [24, -17, 0], rs: [24, -17, 0], lwf: 20, rwf: 20 };
  const susA = P(both('h', [0, 18, 45]), both('k', 3), both('f', 3), hang);
  const susB = P({ b: [18, 0, 0], n: [-6, 0] }, both('h', [98, 48, -2]), both('k', 100), both('f', -20), { ls: [34, -17, 0], rs: [34, -17, 0], lwf: 20, rwf: 20 });
  d('sus', { view: 10, db: 'hang', dbOff: [.03], T: 3.2, keys: [susA, susB] });

  const bsqA = P(bsA);
  const bsqB = P(bsB); // arms rise forward to shoulder height as counterbalance
  d('bsq', { view: 20, band: 'knees', T: 3, keys: [bsqA, bsqB] });

  // ---------- lunges ----------
  const dbHang = { ls: [0, 12, 0], rs: [0, 12, 0] }; // ~12 deg out so the dumbbells clear the thighs
  // bottom of a lunge / split squat, left leg in front: front shin ~vertical, back knee hovering just above the floor
  const lungeB = { b: [8, 0, 0], lh: [101, 0, 0], lk: 113, lf: -20, rh: [-4, 0, 0], rk: 84, rf: -30, rt: 60 };
  const rlA = P(both('h', [2, 0, 0]), both('k', 3), dbHang);
  // the foot peels up behind her as the knee bends (thigh only a little forward), then travels back in the air (MC),
  // the ball of the back foot touches down at the split-stance spot (splA), then she lowers. rlM and MC are via keys
  const rlM = P({ b: [2, 0, 0], lh: [14, 0, 0], lk: 14, lf: 0, rh: [8, 0, 0], rk: 45, rf: 5, rt: 20 }, dbHang);

  // split squat: fixed staggered stance. The back foot stays on the same spot on its ball (heel up) and only pivots;
  // top and the solved mid key keep the ball within ~3 cm of its bottom position (probe), front foot flat throughout
  const splA = P({ b: [3, 0, 0], lh: [44, 0, 0], lk: 36, lf: 5, rh: [-30, 0, 0], rk: 0, rf: 33, rt: 50 }, dbHang);
  const splB = P(lungeB, dbHang);
  const splMb = mix(splA, splB, .55);
  const splM = P(splMb, { rh: [splMb.rh[0] + 18, 0, 0], rk: splMb.rk + 26 });
  // split-squat path A -> M -> B with in-between via keys (one smooth lower, one smooth rise); drh/drk = back hip/knee
  // tweaks per pose so the back ball stays on one spot and both feet stay on the floor (the engine grounds the lowest
  // skin point; the front sole is kept the lowest so the grounding never switches feet). ~2 s down, ~0.4 s hover,
  // ~1.5 s up, short pause at the top
  const drh = [0, 12.2, 7.9, -1.4, 1.35, 0], drk = [4.2, 21.8, 12.3, -4.1, -.1, 0];
  const splP = [splA, mix(splA, splM, .25), mix(splA, splM, .5), splM, mix(splM, splB, .5), splB].map((k, i) => P(k, { rh: [k.rh[0] + drh[i], 0, 0], rk: k.rk + drk[i] }));
  const sv = k => P(k, { via: 1 }), up = splP.slice(1, 5).map(k => P(k, { via: 1, w: .7 })).reverse();
  const splRun = [P(splP[0], { hold: .3 }), ...splP.slice(1, 5).map(sv), P(splP[5], { hold: .6, w: 1.6 }), ...up];
  d('spl', { view: -80, db: 'both', anchor: 'lf', loop: 'cycle', T: 4, keys: splRun });
  const rlMCb = mix(rlM, splA, .5), rlMC = P(rlMCb, { rh: [-8, 0, 0], rk: 75, rf: 15, rt: 35, via: 1 }), rlMv = P(rlM, { via: 1 });
  // E: early in the lift the toes come up (ankle flexed), so the stepping foot leaves the floor at once and never
  // presses below the planted foot (the engine grounds the lowest skin point)
  const rlE = P(mix(rlA, rlM, .3), { rh: [8, 0, 0], rk: 32, rf: -12, via: 1, w: .5 });
  // alternating: authored with the left (anchor) foot planted; the mirrored half steps the left foot back
  d('rl', { view: -80, db: 'both', alt: true, loop: 'cycle', anchor: 'lf', T: 13.8, hold: .04, keys: [rlA, rlE, rlMv, rlMC, ...splRun, splP[0], rlMC, rlMv, rlE], thumb: 9 });

  // ---------- step ----------
  // right foot stays on the step; M = halfway up, trailing (left) foot just off the floor
  const stepA = { b: [12, 0, 0], rh: [74, 0, 0], rk: 80, rf: -18, lh: [2, 0, 0], lk: 2, lf: -10 };
  const stepM = { b: [6, 0, 0], rh: [32, 0, 0], rk: 34, rf: -6, lh: [14, 0, 0], lk: 62, lf: 0, y: .2 };
  const suA = P(stepA, dbHang);
  const suM = P(stepM, dbHang);
  const suB = P(both('h', [2, 0, 0]), both('k', 2), dbHang, { y: .2 });
  // step run: A (both feet down) -> M (trailing foot leaving) -> B (standing on the step), with in-between via keys so the
  // body follows one smooth path. ys = lift of each pose, solved so the step foot's sole stays on the step top (the engine
  // grounds the lowest skin point)
  // ta = in-between keys of A->M, dense where the trailing foot passes the step foot's height. Bp (optional) = B with the
  // trailing foot still off the step: M -> Bp -> B. With Bp the trailing hip and knee bend most at M, so they ease into
  // M and out of it rather than turning sharply
  const stepRun = (A, M, B, ys, ta, Bp = null, hA = .6, hB = .6) => {
    const ez = (k, a, b, t) => (Bp ? P(k, { lh: [a.lh[0] + (b.lh[0] - a.lh[0]) * t, 0, 0], lk: a.lk + (b.lk - a.lk) * t }) : k);
    const mb = Bp ? [1 / 3, 2 / 3].map(t => ez(mix(M, Bp, t), M, Bp, t * t)).concat([Bp]) : [1 / 3, 2 / 3, .88].map(t => mix(M, B, t));
    const ks = [A, ...ta.map(t => ez(mix(A, M, t), A, M, 1 - (1 - t) * (1 - t))), M, ...mb, B].map((k, i) => P(k, { y: ys[i] }));
    const n = ks.length - 1, v = ks.map((k, i) => (i % n ? P(k, { via: 1 }) : k));
    return [P(v[0], { hold: hA }), ...v.slice(1, n), P(v[n], { hold: hB }), ...v.slice(1, n).reverse()];
  };
  const suBp = P(suB, { lh: [11, 0, 0], lk: 36, lf: -12 });
  const suY = [.003, .054, .116, .148, .169, .186, .196, .2, .2, .2, .2, .2, .2];
  d('su', { view: -80, db: 'both', anchor: 'rf', step: [.05, .6, .2, .36], loop: 'cycle', T: 4, keys: stepRun(suA, suM, suB, suY, [.25, .45, .55, .62, .68, .72, .745], suBp), thumb: 9 });

  const skA = P(stepA, run(20, -20));
  const skM = P(stepM, { lh: [46, 0, 0], lk: 60, lf: -7 }, run(-7, 20));
  const skB = P({ rh: [2, 0, 0], rk: 3, lh: [90, 0, 0], lk: 90, lf: -5, y: .2 }, { ls: [-35, 22, 0], rs: [60, 12, 0], le: 70, re: 88 }); // back arm a little out so the hand passes outside the raised thigh
  const skY = [.003, .049, .107, .145, .172, .186, .196, .2, .2, .2, .2, .2, .2];
  d('sk', { view: -70, anchor: 'rf', step: [.05, .6, .2, .36], loop: 'cycle', T: 3, keys: stepRun(skA, skM, skB, skY, [.25, .5, .65, .75, .8, .835, .855]), thumb: 9 });

  const sttA = P(both('h', [3, 0, 0]), both('k', 7), run(10, 10));
  // only the ball of the foot taps the near edge of the step: ankle pointed, heel in the air, toes bent flat on the top
  const sttB = P({ rh: [68, 0, 0], rk: 70, rf: 45, rt: 36, lk: 10, lh: [3, 0, 0] }, run(45, -25));
  d('stt', { view: -55, alt: true, anchor: 'hips', step: [.44, .7, .2, .34], T: .45, hold: .06, keys: [sttA, sttB] });

  // ---------- hinges ----------
  // overhand grip, dumbbells in front of the thighs (hands a little inside shoulder width), tracking down close to the legs
  const front = { ls: [24, 0, 0], rs: [24, 0, 0], lw: -90, rw: -90 }; // hands ~shoulder width so the two dumbbells and the forearms clear each other and the hips
  const rdA = P(both('h', [10, 0, 0]), both('k', 15), both('f', -5), front);
  const rdB = P({ b: [72, 0, 0], n: [-12, 0] }, both('h', [104, 0, 0]), both('k', 30), both('f', 2), front, { ls: [56, 0, 0], rs: [56, 0, 0] });
  d('rd', { view: -80, db: 'both', T: 3.4, keys: [rdA, rdB] });

  const sldA = P({ lh: [10, 0, 0], lk: 15, lf: -5, rh: [-12, 0, 0], rk: 20, rf: 0 }, front); // weight on the flat left foot, right toes just off the floor behind
  const sldB = P({ b: [80, 0, 0], n: [-10, 0], lh: [106, 0, 0], lk: 30, lf: 2, rh: [0, 0, 0], rk: 0, rf: -5 }, front, { ls: [60, 0, 0], rs: [60, 0, 0] });
  d('sld', { view: -80, db: 'both', anchor: 'lf', T: 3.4, keys: [sldA, sldB] });

  // ---------- floor ----------
  // bridges: lying face-up, feet flat ~hip width, head and shoulders stay down, arms long on the floor (palms down)
  // start: pelvis, back, shoulders and head resting on the mat (spine neutral), feet flat, arms long beside the body
  const gbA = P({ b: [-90, 0, 0], n: [10, 0] }, both('h', [62, 4, 0]), both('k', 116), both('f', 40), both('s', [0, 10, 0]), both('w', -90));
  // top: shoulder blades and head stay down (neck flexes so the head lies flat), shoulder-hip-knee line ~31/27 deg.
  // The knee closes 116 -> 109 -> 96 as the hips rise so that, with the feet anchored, the shoulders, head and palms
  // stay on the same spot of the mat (probe: <= 1-2 cm drift); M is a solved mid-way key, not a plain blend
  const gbB = P({ b: [-116, 0, 0], n: [50, 0] }, both('h', [1, 4, 0]), both('k', 96), both('f', 20), both('s', [-25, 10, 0]), both('w', -90));
  // timing (w units = 1 s with T 5): ~1.35 s up through the via key, ~1.5 s squeeze-hold at the top, ~2 s down, short rest
  const bridge = (A, B) => { const M = P(mix(A, B, .5), both('k', 109), { via: 1 });
    return [P(A, { w: .75, hold: .2 }), P(M, { w: .75 }), P(B, { w: 2.5, hold: .6 }), M]; };
  d('gb', { view: -80, el: 14, mat: 1, loop: 'cycle', T: 5, keys: bridge(gbA, gbB) });

  // upper arms on the floor ~15-25 deg out from the body, forearms up to the dumbbell ends on the hip crease
  const hgbA = P(gbA, { ls: [34.5, -2.5, 24], rs: [34.5, -2.5, 24], le: 10.5, re: 10.5, lw: 0, rw: 0 });
  const hgbB = P(gbB, { ls: [33.5, -1.5, 39], rs: [33.5, -1.5, 39], le: 11, re: 11, lw: 0, rw: 0 }); // palms rest on top of the two iron ends
  d('hgb', { view: -60, el: 18, mat: 1, db: 'hips', dbOff: [.01, .19], loop: 'cycle', T: 5, keys: bridge(hgbA, hgbB) });

  const bgbA = P(gbA, both('h', [62, 12, 4]));
  const bgbB = P(gbB, both('h', [1, 12, 4]));
  d('bgb', { view: -50, el: 18, mat: 1, band: 'knees', loop: 'cycle', T: 5, keys: bridge(bgbA, bgbB) });

  // all fours: hands flat under the shoulders (arms vertical), knees under the hips, back flat
  const flat = P(both('w', -90), both('wf', -118)); // palms flat on the floor, fingers forward (vertical forearm)
  const dkA = P({ b: [82, 0, 0], n: [-12, 0] }, both('h', [82, 0, 0]), both('k', 93), both('f', 50), both('s', [82, 0, 0]), flat);
  const dkB = P(dkA, { rh: [-8, 0, 0], rk: 90, rf: -5 }); // thigh to horizontal, knee stays bent 90, sole to the ceiling
  d('dk', { view: -75, el: 10, mat: 1, anchor: 'hands', T: 2.8, keys: [dkA, dkB] });
  d('bdk', { view: -75, el: 10, mat: 1, anchor: 'hands', band: 'knees', T: 3, keys: [dkA, dkB] });

  // ---------- flows ----------
  // inchworm: fold (knees soft ~28 deg, palms flat) -> hands walk out in alternating ~21 cm steps -> high plank -> walk back.
  // body stage u: fold (0) -> pike (0.5) -> plank (1); the arm angles per key were solved (sagittal 2-link IK) so the
  // planted hand stays on its spot on the floor while the body moves; the moving hand lifts ~8 cm mid-step.
  const iwF = { b: 118, s: 40, hf: 130, k: 40, n: 5, lt: 0 }, iwD = { b: 128, s: 10, hf: 95, k: 5, n: 0, lt: 20 }, iwP = { b: 74, s: 0, hf: 0, k: 0, n: -12, lt: 60 };
  const iwBody = u => {
    const g = k => u < .5 ? iwF[k] + (iwD[k] - iwF[k]) * u * 2 : iwD[k] + (iwP[k] - iwD[k]) * (u - .5) * 2;
    const b = g('b'), hf = g('hf'), k = g('k');
    return P({ b: [b, 0, 0], s: [g('s'), 0, 0], n: [g('n'), 0] }, both('h', [hf, 0, 0]), both('k', k), both('f', Math.max(-(b - hf + k), -40)), both('t', g('lt')));
  };
  // [u, left flex, left elbow, left wrist bend, right flex, right elbow, right wrist bend]
  const iwT = [
    [0, 170.6, 0, -117.4, 161.9, 17.4, -108.7],
    [0.025, 148.5, 63.8, -85, 163.4, 4.5, -118.4],
    [0.125, 171.9, 0, -108.1, 147, 0, -133],
    [0.225, 152.8, 0, -120.8, 109.4, 56.7, -85],
    [0.275, 143.4, 0, -127, 143.4, 0, -127],
    [0.275, 123.5, 66.2, -85, 143.4, 0, -127],
    [0.325, 159.9, 0, -107.3, 134.1, 0, -133.1],
    [0.4, 130.8, 30.3, -101.3, 93.1, 74.7, -85],
    [0.525, 97.9, 42.8, -112.1, 96.4, 47, -109.3],
    [0.575, 75.1, 82.3, -85, 96.2, 20.3, -130],
    [0.575, 111.4, 43.4, -91.6, 96.2, 20.3, -130],
    [0.65, 98.3, 28.9, -109.6, 63, 66.9, -85],
    [0.675, 97.2, 19, -117.4, 93.2, 27.3, -113.1],
    [0.7, 77.1, 74, -85, 93, 16, -121.4],
    [0.725, 121.6, 0, -105.6, 95.4, 0, -131.8],
    [0.75, 116, 0, -108, 66.8, 71.4, -85],
    [1, 73.6, 0, -118.4, 73.4, 0, -118.6]
  ];
  const iwC = u => (u < .5 ? 12 * (1 - 2 * u) : 0); // the fold is 12° shallower (softer knees) than the arm table was solved for: the shoulders flex that much more so the hands reach the floor
  const iwK = iwT.map(([u, lf, le, lwf, rf, re, rwf]) => P(iwBody(u), { ls: [lf + iwC(u), 0, 0], rs: [rf + iwC(u), 0, 0], le, re, lw: -90, rw: -90, lwf, rwf }));
  const iwA = P(both('h', [2, 0, 0]), both('k', 2), both('s', [0, 10, 0]));
  const iwD0 = iwK[iwK.length - 1]; // high plank, toes tucked
  // tempo: ~0.9 s per hand step (0.44 s per key)
  const iwR = [.25, .5, .75].map(t => P(mix(iwA, iwK[0], t), { via: 1 })); // one continuous ~1.8 s roll down / up
  const iwPl = P(iwD0, { w: 3.5, hold: .7 }); // plank held ~1.05 s
  // a lifted hand (wrist bend -85) passes through its key: lift and place are one reach. The last step (u .75 -> plank)
  // covers a quarter of the body's travel, so its run gets ~1.5 s and the hips settle into the plank at the walk's pace
  const iwW = iwK.slice(0, -1).map((k, i) => (iwT[i][3] === -85 || iwT[i][6] === -85 ? P(k, { via: 1 }, i === 15 ? { w: 2.5 } : {}) : k));
  d('iw', { view: -80, mat: 1, loop: 'cycle', T: 20, hold: .1, keys: [iwA, ...iwR, ...iwW, iwPl, ...iwW.slice().reverse(), ...iwR.slice().reverse()], thumb: 20 });

  // world's greatest stretch, right side: plank -> right foot outside right hand, elbow to instep -> hand down -> rotate open
  const wsP = iwD0;
  // deep lunge: front (right) thigh horizontal, shin vertical, foot outside the right hand; back leg long on the ball of the foot
  const wsLeg = { b: [80, 0, 0], lh: [20, 6, 0], lk: 4, lf: -10, lt: 60, rh: [171.5, 30, 0], rk: 91.5, rf: 0, rt: 0, x: [0, .04] }; // x: the anchor is the ankle, so shift the body to keep the back toes (and palms) on their plank spot
  // knee drive: the hips pike up while the right knee drives forward under the chest (knee ~24 cm, foot ~15 cm off the
  // floor, back knee ~35 cm off the mat); arms re-angled so both palms and the back toes stay on their plank spots
  const wsK = P(wsP, { b: [110, 0, 0], lh: [60, 6, 0], lf: -64, ls: [137.6, 0, 0], rs: [137.4, 0, 0], lwf: -90.4, rwf: -90.6, rh: [138, 33, 0], rk: 120, rf: 20, rt: 30, x: [0, -.08] });
  // left palm stays on the plank spot through L, H and R (solved with IK against the back toes)
  const wsL = P(wsLeg, { b: [86, 0, 0], lh: [26, 6, 0], rh: [177.5, 30, 0], s: [40, -12, 12], n: [-25, 0], ls: [109, 2.3, 0], le: 15, lw: -90, lwf: -111.7, rs: [125, -15, 0], re: 105, rw: -90, rwf: -60 }); // right elbow down toward the instep, long spine
  const wsH = P(wsLeg, { s: [44, -12, 0], n: [-25, 0], ls: [116.8, 10.1, 0], lw: -90, lwf: -124, rs: [123.7, -15.4, 0], rw: -90, rwf: -116.8 }); // both palms inside the foot
  const wsR = P(wsLeg, { s: [-3, -12, -55], n: [-25, -55], ls: [49.1, 55, 0], lw: -90, lwf: -130.5, rs: [60, 130, 0], re: 0, rw: 0 }); // rotate open, arm to the ceiling
  // KH: the right foot hovers ~5 cm straight above its landing spot (solved), so it lands without sliding and lifts
  // before it travels back
  const wsKH = P(wsH, { rh: [182, 30, 0], rk: 102 });
  // the right hand comes up off the floor with the elbow bending (HU), then the arm straightens as it opens to the
  // ceiling (HR -> R), so the hand rises the whole way
  const wsHU = P(wsH, { s: [36, -12, -8], n: [-25, -8], ls: [107.7, 17.5, 0], le: 4.5, lwf: -121.5, rs: [100, -8, 0], re: 90, rw: 0, rwf: 0 });
  const wsHR = P(wsLeg, { s: [20, -12, -28], n: [-25, -28], ls: [86.5, 34.7, 0], le: 15, lw: -90, lwf: -115.9, rs: [100, 50, 0], re: 60, rw: 0 }); // half-way into the rotation, left palm still on its spot
  // KM: half-way from the knee drive to KH, the foot carried forward with the toes pulled up so they never touch
  const wsKMb = mix(wsK, wsKH, .5), wsKM = P(wsKMb, { rh: [wsKMb.rh[0] + 10, wsKMb.rh[1], 0], rk: wsKMb.rk + 40, rf: -20, rt: 0 });
  const v = k => P(k, { via: 1 });
  // K0 (after K1 below): the knee bends early so the right toes leave the mat at once instead of pushing into it
  // K1: true half-way pose from the plank to the knee drive (hips part-way up); the thigh a little out so the knee
  // stays well off the mat
  const wsK1b = mix(wsP, wsK, .5), wsK1 = P(wsK1b, { rh: [100, 33, 0], rk: 110, rf: 30, rt: 60, ls: [wsK1b.ls[0] - 4, 0, 0], rs: [wsK1b.rs[0] - 4, 0, 0] });
  const wsK0 = P(mix(wsP, wsK1, .3), { rk: 58 });
  // timing (1 unit = 0.45 s): step-in ~2.2 s; elbow drop ~1.8 s, held ~1.1 s, back up ~1.1 s; rotation ~1.8 s,
  // held ~1.1 s, back down ~1.6 s; step back to the plank ~2.2 s
  // the back toes stay the lowest point in every pose (the engine grounds the lowest skin point), so the body never
  // bobs as that point moves between the palms, the back toes and the front foot: PF = wrist tweaks per pose
  const PF = [[0, 0], [0, 0], [0, -15], [0, 0], [0, 0], [0, 0], [0, 0], [-12, 0], [0, 0], [-4, 0], [0, 0]];
  const [fP, fK0, fK1, fK, fKM, fKH, fH, fL, fHU, fHR, fR] = [wsP, wsK0, wsK1, wsK, wsKM, wsKH, wsH, wsL, wsHU, wsHR, wsR].map((k, i) => P(k, { lwf: k.lwf + PF[i][0] }, k.rwf != null && k.rw === -90 ? { rwf: k.rwf + PF[i][1] } : {}));
  const wsH0 = P(fH, { hold: .05 });
  d('ws', { view: -45, el: 12, mat: 1, alt: true, anchor: 'lf', loop: 'cycle', T: 27.5, keys: [fP, P(v(fK0), { w: .5 }), v(fK1), v(fK), P(v(fKM), { w: .5 }), v(fKH), P(wsH0, { w: 4 }), P(fL, { w: 5, hold: .5 }), P(wsH0, { w: 1.5 }), P(v(fHU), { w: 1.5 }), v(fHR), P(fR, { w: 4, hold: .6 }), v(fHR), v(fHU), wsH0, v(fKH), P(v(fKM), { w: .5 }), v(fK), v(fK1), P(v(fK0), { w: .5 })], thumb: 7 });
}
