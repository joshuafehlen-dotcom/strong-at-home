export const NAMES = {
  zc: 'Zottman curl', cgp: 'Close-grip floor press', pkp: 'Pike push-up', pud: 'Plank up-downs',
  csc: 'Concentration curl', sup: 'Superman',
};
export const ORDER = Object.keys(NAMES);
export const SPEC = {};

const both = (o) => {
  const r = { ...o };
  if (o.ls) r.rs = [...o.ls]; if (o.le != null) r.re = o.le; if (o.lw != null) r.rw = o.lw; if (o.lwf != null) r.rwf = o.lwf; if (o.lt != null) r.rt = o.lt;
  if (o.lh) r.rh = [...o.lh]; if (o.lk != null) r.rk = o.lk; if (o.lf != null) r.rf = o.lf;
  return r;
};
const V = (k, w) => ({ ...k, via: 1, ...(w != null ? { w } : {}) });
const LEGS = { lh: [3, 4, 0], rh: [3, 4, 0], lk: 5, rk: 5, lf: -2, rf: -2 };
const st = (o) => both({ ...LEGS, ...o });

export default function (E) {
  const d = (id, s) => { SPEC[id] = s; E.define(id, s); };

  // Zottman curl: up palms up, turn at the top, lower palms down (slow), turn at the bottom
  const zA = st({ ls: [0, 16, 0], le: 8, lw: 90 }), zB = st({ ls: [8, 14, 0], le: 130, lw: 90 }),
    zC = st({ ls: [8, 14, 0], le: 130, lw: -90 }), zD = st({ ls: [0, 16, 0], le: 8, lw: -90 });
  d('zc', { view: 60, db: 'both', loop: 'cycle', T: 5, keys: [{ ...zA, w: 1.1 }, { ...zB, w: .5 }, { ...zC, w: 2.4 }, { ...zD, w: .5 }] });

  // Close-grip floor press
  const lie = both({ b: [-90, 0, 0], lh: [45, 6, 0], lk: 90, lf: 45 });
  d('cgp', { view: 55, el: 18, mat: 1, db: 'both', anchor: 'hips', T: 3.6, keys: [
    { ...lie, ...both({ ls: [85, -6, 0], le: 5, lw: 0 }), w: 2 },
    { ...lie, ...both({ ls: [-24, 14, 20], le: 108, lw: 0 }), w: 1, hold: .2 }] });

  // Superman
  const sA = both({ b: [90, 0, 0], n: [0, 0], ls: [175, 5, 0], le: 5, lw: 0, lf: 60 });
  d('sup', { view: -80, el: 14, mat: 1, anchor: 'hips', T: 3.6, keys: [
    { ...sA, w: 1 },
    { ...sA, s: [-18, 0, 0], n: [-6, 0], ls: [182, 5, 0], lh: [-12, 4, 0], w: 1.4, hold: .35 }] });

  // Pike push-up: chain solved so palms (whole hand) and toes stay planted (<2 cm); hips stay high, head lowers to just in front of the hands
  const pk = ([e, p, f, wf, h, lf, a = 8, r = 0]) => both({ b: [p, 0, 0], s: [10, 0, 0], n: [-10, 0], lh: [h, 6, 0], lk: 0, lf, lt: 60, ls: [f, a, r], le: e, lw: -90, lwf: wf });
  const PK = [[0, 118.6, 124.9, -105.9, 79.5, 31.2, -0.3, 7.8], [20, 120.6, 117.5, -96.6, 81.6, 32.7, 0.8, 7.1], [45, 126.6, 113.6, -83.6, 88.1, 35.3, 2.8, 7.4],
    [70, 133.9, 112.8, -66.6, 94.9, 35.3, 3.8, 6.2], [90, 140.1, 114.7, -48.6, 99.9, 35, 5.2, 5.8]].map(pk);
  // lower ~2 s, press ~1.3 s
  d('pkp', { view: -80, el: 8, mat: 1, loop: 'cycle', T: 3.6, hold: .08, keys: [
    { ...PK[0], w: 2.1 }, V(PK[1]), V(PK[2]), V(PK[3]), { ...PK[4], w: 1.3 }, V(PK[3]), V(PK[2]), V(PK[1])] });

  // Plank up-downs: forearm plank -> right hand placed under the shoulder (elbow still bent, chest turned a little) -> high plank
  // -> right forearm back down (left hand still planted) -> forearm plank; the mirrored half leads with the left arm
  const UL = { lh: [0, 4, 0], rh: [0, 4, 0], lt: 60, rt: 60, n: [-10, 0] };
  const udA = { ...UL, b: [83, 0, 0], ls: [83, 6, 0], rs: [83, 6, 0], le: 90, re: 90, lw: -90, rw: -90, lf: -21, rf: -21 };
  const udC = { ...UL, b: [74, 0, 0], ls: [74, 8, 0], rs: [74, 8, 0], le: 0, re: 0, lw: -90, rw: -90, lwf: -100, rwf: -100, lf: -10, rf: -10 };
  // solved: right palm on the high-plank spot, left elbow on its forearm-plank spot, toes planted (~2-4 cm)
  const udB = { ...UL, b: [81.5, 0, -1.3], s: [0, 0, -6.5], ls: [81.1, 6, 0], le: 90, lw: -90, rs: [34.9, 11.4, 0], re: 88.3, rw: -90, rwf: -66.9, lf: -15, rf: -15 };
  const udD = E.mirror(udB);
  d('pud', { view: -70, el: 12, mat: 1, alt: true, loop: 'cycle', T: 7, hold: .12, thumb: 2, keys: [udA, udB, udC, udD] });

  // Concentration curl (right arm), sitting on the step: feet wide and flat, trunk leaning ~40 deg, back of the upper arm braced
  // on the inside of the right thigh by the knee; only the forearm moves. Up ~1.3 s, squeeze, down ~2.2 s
  const csB = { b: [30, 0, 0], s: [8, 0, 0], n: [-15, 0], lh: [145, 42, 5], rh: [145, 42, 5], lk: 135, rk: 135, lf: -30, rf: -30,
    ls: [30, 10, 20], le: 60, lw: -60, rs: [40, -6, 10], rw: 90 };
  d('csc', { view: -35, el: 10, db: 'r', step: [-0.24, 0.7, 0.33, 0.35], T: 3.6, keys: [
    { ...csB, re: 8, w: 1.3 }, { ...csB, re: 130, w: 2.2, hold: .25 }] });
}
