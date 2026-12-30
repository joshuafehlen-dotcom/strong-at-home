export const NAMES = {
  rt: 'Russian twist', ht: 'Hip thrust', bss: 'Bulgarian split squat', cr: 'Curtsy lunge', skt: 'Skaters',
  sqj: 'Squat jumps', bp: 'Burpees', st: 'Plank shoulder taps', cru: 'Crunches', bcy: 'Bicycle crunches',
  lgr: 'Leg raises', fl: 'Flutter kicks', spk: 'Side plank', ham: 'Hammer curl', ur: 'Upright row',
  rr: 'Renegade row', cfr: 'Calf raises', blp: 'Band lat pulldown', pr: 'Dumbbell pullover',
  cp: 'Child’s pose', hs: 'Seated hamstring stretch', qs: 'Standing quad stretch',
};
export const ORDER = Object.keys(NAMES);
export const SPEC = {};
export default function (E) {
  const d = (id, s) => { SPEC[id] = s; E.define(id, s); };
  const HH = { ls: [0, 125, -90], rs: [0, 125, -90], le: 95, re: 95 }; // fingertips behind head, elbows wide
  const back = { b: [-90, 0, 0] };

  // Russian twist
  const rtA = { b: [-42, 0, 0], lh: [93, 8, 0], rh: [93, 8, 0], lk: 85, rk: 85, lf: 50, rf: 50, ls: [52, 19, 80], rs: [52, 19, 80], le: 85, re: 85, n: [20, 0] };
  d('rt', { view: 0, el: 30, mat: 1, anchor: 'hips', db: 'chest', dbOff: [-.02, .02], alt: true, T: 3.2, keys: [rtA,
    { ...rtA, s: [20, 0, 45], n: [15, 0], ls: [57.5, -0.5, 60.5], rs: [57, -29.5, 68.5], le: 25, re: 20 }] });

  // Hip thrust
  d('ht', { view: 80, el: 10, db: 'hips', step: [-0.88, 0.8, 0.3, 0.35], T: 3.2, hold: .25, keys: [
    { b: [-58, 0, 0], lh: [82, 8, 5], rh: [82, 8, 5], lk: 110, rk: 110, lf: 30, rf: 30, n: [30, 0], ls: [40, 31, 90], rs: [40, 31, 90], le: 90, re: 90 },
    { b: [-96, 0, 0], lh: [0, 8, 5], rh: [0, 8, 5], lk: 96, rk: 96, lf: 0, rf: 0, n: [40, 0], ls: [40, 31, 90], rs: [40, 31, 90], le: 90, re: 90 }] });

  // Bulgarian split squat (left leg forward, right foot on step)
  d('bss', { view: -80, db: 'both', anchor: 'lf', step: [-0.89, 0.45, 0.31, 0.3, -0.16], T: 3.2, keys: [
    { b: [5, 0, 0], ls: [0, 9, 0], rs: [0, 9, 0], lh: [24, 0, 0], lk: 8, lf: 11, rh: [-23, 0, 0], rk: 35, rf: 65 },
    { b: [15, 0, 0], ls: [0, 9, 0], rs: [0, 9, 0], lh: [105, 0, 0], lk: 105, lf: -15, rh: [-3, 0, 0], rk: 100, rf: 20 }] });

  // Curtsy lunge (right leg steps back and across)
  const gob = { ls: [35, 8, 35], rs: [35, 8, 35], le: 125, re: 125 };
  d('cr', { view: 35, db: 'chest', anchor: 'lf', alt: true, T: 3, keys: [
    { ...gob, lk: 5, rk: 5 },
    { ...gob, b: [10, 0, 0], lh: [90, -5, 0], lk: 95, lf: -15, rh: [0, -33, 0], rk: 61, rf: -27, rt: 45 }] });

  // Skaters (landed on the right leg; left leg trails behind, crossing behind the right heel)
  const sk = { x: [-0.35, 0], b: [32, 0, 3], rh: [62, 3, 0], rk: 48, rf: -18, lh: [30, -28, 0], lk: 32, lf: 46, n: [-25, 0],
    ls: [62, -28, 0], le: 30, rs: [-40, 12, 0], re: 25 };
  d('skt', { view: 25, el: 10, thumb: 0, anchor: 'hips', alt: true, loop: 'cycle', T: 1.8, hold: .25, keys: [sk,
    { b: [30, 0, 0], rh: [40, 5, 0], rk: 38, rf: 35, lh: [64, 10, 0], lk: 72, lf: 20, ls: [30, 12, 0], rs: [15, 12, 0], le: 55, re: 55, n: [-25, 0], y: 0.16, via: 1 }] });

  // Squat jumps
  d('sqj', { view: -70, T: 1.1, hold: .1, keys: [
    { b: [35, 0, 0], lh: [90, 10, 10], rh: [90, 10, 10], lk: 80, rk: 80, lf: -25, rf: -25, ls: [-25, 5, 0], rs: [-25, 5, 0], le: 15, re: 15, n: [-15, 0] },
    { b: [3, 0, 0], lf: 35, rf: 35, ls: [150, 5, 0], rs: [150, 5, 0], le: 10, re: 10, y: 0.2 }] });

  // Burpees
  const bsq = { b: [92, 0, 0], s: [15, 0, 0], lh: [128, 24, 8], rh: [128, 24, 8], lk: 118, rk: 118, lf: -48, rf: -48, ls: [100, 3, 0], rs: [100, 3, 0], le: 5, re: 5, lw: -90, rw: -90, lwf: -110, rwf: -110, n: [-35, 0] };
  const bpl = { b: [74.5, 0, 0], lh: [0, 3, 0], rh: [0, 3, 0], lt: 60, rt: 60, ls: [74.5, 2, 0], rs: [74.5, 2, 0], lw: -90, rw: -90, lwf: -110, rwf: -110, n: [-5, 0] };
  // jump keys solved so the feet stay clear of the floor (skin gap 7-10 cm) while the hands stay planted
  const bj1 = { ...bsq, b: [112, 0, 0], s: [15, 0, 0], lh: [126, 12, 7], rh: [126, 12, 7], lk: 91, rk: 91, lf: -49, rf: -49, ls: [121, 1, 0], rs: [121, 1, 0], n: [-28, 0], lwf: -117, rwf: -117 };
  const bj2 = { ...bpl, b: [109.5, 0, 0], s: [-5, 0, 0], lh: [88, 6, 2], rh: [88, 6, 2], lk: 65, rk: 65, lf: -39, rf: -39, lt: 0, rt: 0, ls: [99.5, 1, 0], rs: [99.5, 1, 0], n: [-20, 0], lwf: -114, rwf: -114 };
  const bjm = { ...bj2, b: [113, 0, 0], s: [15, 0, 0], lh: [123.5, 9, 4], rh: [123.5, 9, 4], lk: 85, rk: 85, lf: -50, rf: -50, ls: [122, 1, 0], rs: [122, 1, 0], n: [-24, 0], lwf: -115, rwf: -115 };
  // timing in 0.1 s units (T 3.5): stand hold 0.2 + squat 0.9, jump back 0.6, plank hold 0.3, jump in 0.6, stand up 0.9
  const V = (k, w) => ({ ...k, via: 1, w });
  d('bp', { view: -80, el: 10, thumb: 4.1, mat: 1, anchor: 'hands', loop: 'cycle', T: 3.5, hold: 0, keys: [
    { x: [0, -0.34], ls: [0, 8, 0], rs: [0, 8, 0], w: 11, hold: .18 },
    { ...bsq, w: 2 }, V(bjm, 3), V(bj2, 1),
    { ...bpl, w: 5, hold: .6 }, V(bj2, 1.5), V(bjm, 2.5),
    { ...bsq, w: 9 }] });

  // Plank shoulder taps
  const pl = { b: [74.5, 0, 0], lh: [0, 9, 0], rh: [0, 9, 0], lf: 0, rf: 0, lt: 60, rt: 60, ls: [74.5, 0, 0], rs: [74.5, 0, 0], lw: -90, rw: -90, lwf: -110, rwf: -110, n: [-5, 0] };
  d('st', { view: -30, el: 5, mat: 1, alt: true, T: 2.2, keys: [pl, { ...pl, rs: [60, -14, 60], re: 95, rw: 0, rwf: 0 }] });

  // Crunches
  const kb = { ...back, lh: [45, 6, 0], rh: [45, 6, 0], lk: 90, rk: 90, lf: 45, rf: 45 };
  d('cru', { view: -80, el: 12, mat: 1, T: 3.2, keys: [{ ...kb, ...HH, n: [10, 0] }, { ...kb, ...HH, s: [35, 0, 0], n: [18, 0] }] });

  // Bicycle crunches
  const tt = { ...back, lh: [90, 5, 0], rh: [90, 5, 0], lk: 90, rk: 90, lf: 15, rf: 15, ...HH, s: [25, 0, 0], n: [10, 0] };
  d('bcy', { view: 30, el: 25, mat: 1, anchor: 'hips', alt: true, T: 3.4, keys: [tt,
    { ...tt, s: [35, 0, 35], lh: [105, 5, 0], lk: 105, rh: [40, 5, 0], rk: 5 }] });

  // Leg raises
  const pd = { ls: [0, 10, 0], rs: [0, 10, 0], lw: -80, rw: -80 };
  // cycle with w: about 1.7 s up, 3.1 s down, no stop on the way down
  d('lgr', { view: -80, el: 12, mat: 1, anchor: 'hips', loop: 'cycle', T: 4.8, hold: .08, thumb: .75, keys: [
    { ...back, ...pd, lh: [8, 0, 0], rh: [8, 0, 0], lf: 15, rf: 15 },
    { ...back, ...pd, lh: [85, 0, 0], rh: [85, 0, 0], lk: 5, rk: 5, lf: 15, rf: 15, w: 1.8 }] });

  // Flutter kicks
  d('fl', { view: -80, el: 12, mat: 1, anchor: 'hips', T: 1.0, hold: .05, keys: [
    { ...back, ...pd, lh: [32, 0, 0], rh: [10, 0, 0], lf: 35, rf: 35 },
    { ...back, ...pd, lh: [10, 0, 0], rh: [32, 0, 0], lf: 35, rf: 35 }] });

  // Side plank (right side down)
  const spT = { lh: [0, -4, 0], rh: [0, -4, 0], ls: [-40, 58, 0], le: 120 };
  d('spk', { view: 10, el: 10, mat: 1, matYaw: 90, T: 4, hold: .35, keys: [
    { ...spT, b: [0, 0, 85], s: [0, 62, 0], rs: [0, 23, 0], re: 90 },
    { ...spT, b: [0, 0, 72], rs: [0, 72, 0], re: 90 }] });

  // Hammer curl
  const sd = { lk: 5, rk: 5, ls: [0, 8, 0], rs: [0, 8, 0] };
  d('ham', { view: 60, db: 'both', T: 3.2, keys: [sd, { ...sd, ls: [8, 8, 0], rs: [8, 8, 0], le: 125, re: 125 }] });

  // Upright row
  d('ur', { view: 20, db: 'both', T: 3.4, hold: .08, keys: [
    { ...sd, ls: [24, 8, 45], rs: [24, 8, 45], lw: -45, rw: -45 },
    { ...sd, ls: [16, 40, 45], rs: [16, 40, 45], le: 75, re: 75, lw: -60, rw: -60, lwf: 5, rwf: 5, via: 1 },
    { ...sd, ls: [16, 58, 40], rs: [16, 58, 40], le: 118, re: 118, lw: -60, rw: -60, lwf: 10, rwf: 10 }] });

  // Renegade row
  const rp = { b: [69.5, 0, 0], lh: [0, 15, 0], rh: [0, 15, 0], lf: 0, rf: 0, lt: 60, rt: 60, ls: [69.5, 0, 0], rs: [69.5, 0, 0], lwf: 23, rwf: 19, n: [-5, 0] };
  d('rr', { view: 145, el: 30, mat: 1, db: 'both', alt: true, T: 2.8, keys: [rp, { ...rp, rs: [-25, 8, 0], re: 100, rwf: 10 }] });

  // Calf raises
  d('cfr', { view: -70, db: 'both', T: 3, keys: [{ lk: 3, rk: 3, ls: [0, 8, 0], rs: [0, 8, 0] }, { lk: 3, rk: 3, ls: [0, 8, 0], rs: [0, 8, 0], lf: 45, rf: 45, lt: 50, rt: 50, x: [0, 0.075] }] });

  // Band lat pulldown
  d('blp', { view: 15, band: 'hands', T: 3.2, keys: [
    { ...sd, ls: [174, 2, 0], rs: [174, 2, 0], le: 4, re: 4 },
    { ...sd, ls: [-9.5, 30, -51.5], rs: [-9.5, 30, -51.5], le: 131.5, re: 131.5 }] });

  // Dumbbell pullover
  d('pr', { view: -80, el: 12, mat: 1, db: 'hand2', T: 3.6, keys: [
    { ...kb, ls: [90, -8, 0], rs: [90, -8, 0], le: 12, re: 12 },
    { ...kb, ls: [165, -8, 0], rs: [165, -8, 0], le: 20, re: 20 }] });

  // Child's pose
  const ft = { lf: 70, rf: 70 };
  d('cp', { view: -75, el: 16, mat: 1, anchor: 'knees', T: 5, hold: .35, keys: [
    { ...ft, b: [82.5, 0, 0], lh: [82.5, 5, 0], rh: [82.5, 5, 0], lk: 90, rk: 90, ls: [99, 0, 0], rs: [99, 0, 0], lw: -90, rw: -90, lwf: -96, rwf: -96, n: [-5, 0] },
    { ...ft, b: [88, 0, 0], s: [11, 0, 0], lh: [148, 18, -20], rh: [148, 18, -20], lk: 146, rk: 146, lf: 70, rf: 70, ls: [168, 5, 0], rs: [168, 5, 0], le: 5, re: 5, lw: -90, rw: -90, lwf: -15, rwf: -15, n: [12, 0] }] });

  // Seated hamstring stretch
  d('hs', { view: -80, el: 10, mat: 1, anchor: 'hips', T: 4, hold: .35, keys: [
    { lh: [90, 0, 0], rh: [90, 0, 0], lk: 5, rk: 5, ls: [15, 8, 0], rs: [15, 8, 0] },
    { b: [35, 0, 0], s: [8, 0, 0], lh: [125, 0, 0], rh: [125, 0, 0], lk: 5, rk: 5, ls: [105, 5, 0], rs: [105, 5, 0], le: 5, re: 5, n: [5, 0] }] });

  // Standing quad stretch (right leg)
  d('qs', { view: -80, anchor: 'lf', T: 4, hold: .35, keys: [{ ls: [0, 8, 0], rs: [0, 8, 0] },
    { lk: 5, rh: [-3, 0, 0], rk: 140, rf: 35, rs: [-25, 4, 18], re: 5, ls: [0, 40, 0] }] });
}
