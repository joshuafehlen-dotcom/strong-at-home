// Calibration poses: known-good contacts that must NOT be flagged. Each move holds one pose.
export const NAMES = {}; export const SPEC = {};
const P = {
  rest: {},
  stand: { lh: [3, 4, 0], rh: [3, 4, 0], lk: 5, rk: 5, lf: -2, rf: -2 },
  armsin: { ls: [0, -6, 0], rs: [0, -6, 0] },
  handhip: { ls: [0, 45, 0], rs: [0, 45, 0], le: 100, re: 100, lw: -60, rw: -60 },
  goblet: { ls: [40, 10, 0], rs: [40, 10, 0], le: 140, re: 140, lw: 0, rw: 0 },
  kneechest: { b: [-90, 0, 0], lh: [125, 5, 0], rh: [125, 5, 0], lk: 140, rk: 140, ls: [30, 10, 0], rs: [30, 10, 0], le: 60, re: 60 },
  deepsq: { b: [40, 0, 0], lh: [120, 15, 15], rh: [120, 15, 15], lk: 140, rk: 140, lf: -30, rf: -30, ls: [80, 0, 0], rs: [80, 0, 0] },
  heelglute: { lh: [-5, 0, 0], lk: 150, lf: 30, ls: [-30, 10, 0], le: 90 },
  forearmthigh: { b: [45, 0, 0], lh: [90, 5, 0], rh: [45, 5, 0], lk: 90, rk: 10, ls: [45, 0, 0], le: 45 },
  chin: { n: [40, 0] },
  thighs: { lh: [0, -4, 0], rh: [0, -4, 0] },
};
for (const k in P) NAMES[k] = k;
export const ORDER = Object.keys(NAMES);
export default function (E) { for (const k in P) { SPEC[k] = { view: 0, keys: [P[k], P[k]] }; E.define(k, SPEC[k]); } }
