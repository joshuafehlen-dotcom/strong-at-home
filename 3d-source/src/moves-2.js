export const NAMES = {
  lw: 'Lateral band walk', fp: 'Floor press', pu: 'Push-up', kp: 'Knee push-up', ipu: 'Incline push-up',
  br: 'Bent-over row', sar: 'Single-arm row', bro: 'Seated band row', sp: 'Shoulder press', ap: 'Arnold press',
  lr: 'Lateral raise', blr: 'Band lateral raise', fr: 'Front raise', bc: 'Bicep curl', bbc: 'Band curl',
  ok: 'Overhead triceps extension', tkb: 'Triceps kickback', bpa: 'Band pull-apart', dbg: 'Dead bug',
  pl: 'Forearm plank', bd: 'Bird dog', mc: 'Mountain climbers', th: 'Dumbbell thruster',
};
export const ORDER = Object.keys(NAMES);
export const SPEC = {};

// standing base: feet hip-width, knees soft
const LEGS = { lh: [3, 4, 0], rh: [3, 4, 0], lk: 5, rk: 5, lf: -2, rf: -2 };
const both = (o) => { // copy left-side arm values to the right side
  const r = { ...o };
  if (o.ls) r.rs = [...o.ls]; if (o.le != null) r.re = o.le; if (o.lw != null) r.rw = o.lw; if (o.lwf != null) r.rwf = o.lwf; if (o.lt != null) r.rt = o.lt;
  if (o.lh) r.rh = [...o.lh]; if (o.lk != null) r.rk = o.lk; if (o.lf != null) r.rf = o.lf;
  return r;
};
const st = (o) => both({ ...LEGS, ...o });
const V = (k) => ({ ...k, via: 1 }); // pass-through key (no stop)
// down-and-back as an explicit cycle so each segment gets its own length w (ws[i] = segment i -> i+1, in pose distance)
const ppw = (ks, ws) => [...ks.map((k, i) => ({ ...k, w: ws[Math.min(i, ws.length - 1)] })),
  ...ks.slice(1, -1).map((k, j) => ({ ...k, w: ws[j] })).reverse()];
// same, with separate lengths going out (dn[i]: key i -> i+1) and coming back (up[i]: key i+1 -> i), e.g. slow lower / faster press
const ppw2 = (ks, dn, up) => [...ks.slice(0, -1).map((k, i) => ({ ...k, w: dn[i] })), { ...ks[ks.length - 1], w: up[up.length - 1] },
  ...ks.slice(1, -1).map((k, j) => ({ ...k, w: up[j] })).reverse()];
// run length only: the engine shares a via run's time out by distance itself, so just split the total evenly
const ev = (n, total) => Array(n).fill(total / n);

export default function (E) {
  const d = (id, s) => { SPEC[id] = s; E.define(id, s); };

  // ---- lower body / band
  const lwBase = { b: [20, 0, 0], n: [-8, 0], lk: 33, rk: 33, lf: -13, rf: -13, ls: [-21, 57, 68], rs: [-21, 57, 68], le: 108, re: 108, lw: -5, rw: -5, lwf: -73, rwf: -73 }; // hands resting on the hips (solved onto the waist surface)
  // travels: right steps out, left follows (x 2 steps), then back to the left the same way (ping-pong)
  const lwN = (dx) => ({ ...lwBase, lh: [40, 4, 5], rh: [40, 4, 5], x: [dx, 0] });
  const lwW = (dx) => ({ ...lwBase, lh: [40, 13, 5], rh: [40, 13, 5], x: [dx, 0] });
  const LWD = 0.212; // step length measured from the stance change
  // in-between keys lift the moving foot a little (no dragging): s = 'r' or 'l', dx = left-foot position halfway
  const lwM = (side, dx) => ({ ...lwBase, lh: [40 + (side === 'l' ? 10 : 0), 8.5, 5], rh: [40 + (side === 'r' ? 10 : 0), 8.5, 5],
    lk: 33 + (side === 'l' ? 14 : 0), rk: 33 + (side === 'r' ? 14 : 0), x: [dx, side === 'l' ? 0.033 : 0] });
  d('lw', { view: 20, band: 'knees', anchor: 'lf', T: 7.2, hold: 0.12, thumb: 2,
    keys: [lwN(0), V(lwM('r', 0)), lwW(0), V(lwM('l', -LWD / 2)), lwN(-LWD), V(lwM('r', -LWD)), lwW(-LWD), V(lwM('l', -1.5 * LWD)), lwN(-2 * LWD)] });

  // ---- floor press
  const fpLegs = both({ b: [-90, 0, 0], lh: [45, 6, 0], lk: 90, lf: 45 });
  // lower slowly (w 2: the lowering takes twice as long as the press)
  const fpUp = { ...fpLegs, ...both({ ls: [80, 6, 0], le: 5, lw: -90 }), w: 2, hold: 0.06 }, fpDn = { ...fpLegs, ...both({ ls: [-27, 41, -20], le: 111, lw: -40 }), hold: 0.25 };
  d('fp', { view: 55, el: 18, mat: 1, db: 'both', anchor: 'hips', T: 4.5, keys: [fpUp, fpDn] });

  // ---- push-ups (hands: fingertips, engine has no wrist extension)
  // planted-hand chain: each key solved so the wrist stays put (<1 cm) through the rep
  const puK = (p, f, a, r, e, w, wf) => both({ b: [p, 0, 0], n: [-12, 0], ls: [f, a, r], le: e, lw: w, lwf: wf, lf: -10 - (p - 74), lt: 60 });
  d('pu', { view: -80, mat: 1, loop: 'cycle', T: 3.2, hold: 0.08, keys: ppw2([
    puK(74, 74, 8, 0, 0, -90, -100), V(puK(77.3, 49, 11, 2, 49.8, -83.3, -78)), V(puK(80.5, 34, 10.3, -4.3, 79, -85.3, -66)),
    V(puK(83.8, 13, 11, -10.8, 114, -81.3, -55.5)), puK(87, -0.5, 11, -17, 131.5, -76.5, -54)], ev(4, 2), ev(4, 1)) }); // lower ~2 s, press ~1 s
  const kpK = (p, f, a, r, e, w, wf) => both({ b: [p, 0, 0], n: [-16 + 4 * (p - 58) / 22, 0], lh: [0, 5, 0], lk: 32 - (p - 58), lf: 80,
    ls: [f, a, r], le: e, lw: w, lwf: wf });
  d('kp', { view: -80, mat: 1, anchor: 'knees', loop: 'cycle', T: 3.2, hold: 0.08, keys: ppw2([
    kpK(58, 58, 8, 0, 0, -90, -100), V(kpK(60.8, 40.5, 8.3, -2.1, 34.3, -89, -87)), V(kpK(63.5, 28, 8.5, -3.8, 57.5, -88, -78)),
    V(kpK(69, 11.5, 9.1, -6.5, 85.8, -85.5, -70)), V(kpK(74.5, -3, 9.3, -9.8, 106, -82.5, -68.3)), V(kpK(77.3, -11.1, 9.1, -12.1, 115, -80.7, -69.2)),
    kpK(80, -21.5, 8.5, -15, 124, -77.8, -75.5)], ev(6, 2), ev(6, 1)) }); // lower ~2 s, press ~1 s
  const ipuK = (p, f, a, r, e, w, wf) => both({ b: [p, 0, 0], n: [-14, 0], ls: [f, a, r], le: e, lw: w, lwf: wf, lf: -2 - (p - 64.5), lt: 40 });
  d('ipu', { view: -80, step: [1.2, 0.7, 0.2, 0.35], loop: 'cycle', T: 3.2, hold: 0.08, keys: ppw2([
    ipuK(64.5, 64.5, 8, 0, 0, -90, -100), V(ipuK(66.2, 44.5, 8.4, -1.9, 38.4, -88.5, -83.2)), V(ipuK(67.8, 33.1, 8.8, -3.3, 59, -87.5, -75.3)), V(ipuK(71, 18, 9.3, -6, 84.3, -85.5, -68)),
    V(ipuK(74.3, 3.6, 9.5, -9.3, 104.3, -83, -65.3)), ipuK(77.5, -11.5, 9.3, -13.5, 120.3, -79.5, -67)], ev(5, 2), ev(5, 1)) }); // lower ~2 s, press ~1 s

  // ---- rows
  const hinge45 = both({ b: [45, 0, 0], n: [-12, 0], lh: [55, 4, 0], lk: 17, lf: -7 });
  d('br', { view: -75, db: 'both', T: 2.8, keys: [
    { ...hinge45, ...both({ ls: [45, 10, 0], le: 5 }) },
    { ...hinge45, ...both({ ls: [-30, 15, 0], le: 85 }) } ] });

  // support palm braced on the front thigh just above the knee, arm nearly straight (elbow 12)
  const sarBase = { b: [51.5, 0, 0], n: [-12, 0], lh: [97, 4, 0], lk: 55, lf: -9.5, rh: [26.5, 4, 0], rk: 8, rf: -20,
    ls: [32, -5, 45.5], le: 12, lw: 0, lwf: -30 };
  d('sar', { view: -50, db: 'r', T: 2.8, keys: [
    { ...sarBase, rs: [52, 8, 0], re: 5 },
    { ...sarBase, rs: [-22, 12, 0], re: 90 } ] });

  const broBase = both({ b: [0, 0, 0], n: [0, 0], lh: [96, 9, 0], lk: 15, lf: 0 });
  d('bro', { view: -80, mat: 1, band: 'feet', anchor: 'hips', T: 2.8, keys: [
    { ...broBase, ...both({ ls: [80, 16, 0], le: 7 }) },
    { ...broBase, ...both({ ls: [-40, 30, 0], le: 115 }) } ] });

  // ---- shoulders
  d('sp', { view: 30, db: 'both', T: 2.8, keys: [
    st({ ls: [78, 65, -11], le: 90 }),
    st({ ls: [176, 9, 65], le: 5 }) ] });
  d('ap', { view: 30, db: 'both', loop: 'cycle', T: 4.6, keys: ppw2([
    st({ ls: [30, 15, 0], le: 135, lw: 90 }),
    V(st({ ls: [18, 45, -45], le: 118, lw: 45 })),
    V(st({ ls: [0, 80, -90], le: 100, lw: 0 })),
    st({ ls: [0, 170, -90], le: 5, lw: 0 }) ], ev(3, 2), ev(3, 2.5)) }); // ~2 s up, ~2.5 s down
  d('lr', { view: 15, db: 'both', T: 2.8, keys: [
    st({ b: [5, 0, 0], ls: [0, 8, 0], le: 15 }),
    st({ b: [5, 0, 0], ls: [79, 75, 79], le: 15 }) ] });
  d('blr', { view: 15, band: 'feet', T: 2.8, keys: [
    st({ ls: [0, 8, 0], le: 15 }),
    st({ ls: [79, 75, 79], le: 15 }) ] });
  d('fr', { view: -75, db: 'both', T: 2.8, keys: [
    st({ ls: [14, 2, 0], le: 8, lw: -90 }),
    st({ ls: [90, 4, 0], le: 8, lw: -90 }) ] });

  // ---- arms
  d('bc', { view: -60, db: 'both', T: 2.8, keys: [
    st({ ls: [0, 18, 0], le: 8, lw: 90 }),
    st({ ls: [8, 18, 0], le: 130, lw: 90 }) ] });
  d('bbc', { view: -60, band: 'feet', T: 2.8, keys: [
    st({ ls: [14, 6, 0], le: 8, lw: 90 }),
    st({ ls: [20, 6, 0], le: 130, lw: 90 }) ] });
  d('ok', { view: -75, db: 'hand2', dbHang: true, T: 2.8, keys: [
    // arms slightly behind vertical and chin a little tucked, so the hanging bell clears the back of the head/bun
    st({ n: [12, 0], ls: [192, -14, 0], le: 0 }),
    st({ n: [12, 0], ls: [186, 22, 30], le: 110 }) ] });
  const hinge50 = both({ b: [55, 0, 0], n: [-12, 0], lh: [63, 4, 0], lk: 17, lf: -9 });
  d('tkb', { view: -75, db: 'both', T: 2.6, keys: [
    { ...hinge50, ...both({ ls: [-8, 8, 0], le: 80 }) },
    { ...hinge50, ...both({ ls: [-8, 8, 0], le: 5 }) } ] });
  d('bpa', { view: 25, el: 14, band: 'hands', T: 2.6, keys: [
    st({ ls: [90, 5, 0], le: 7, lw: -90 }),
    st({ ls: [80, 80, 0], le: 7, lw: -90 }) ] });

  // ---- core / floor
  const dbA = both({ b: [-90, 0, 0], lh: [90, 5, 0], lk: 90, lf: 0, ls: [90, 4, 0] });
  d('dbg', { view: 70, el: 16, mat: 1, anchor: 'hips', alt: true, T: 4.5, hold: 0.12, keys: [
    dbA,
    { ...dbA, lh: [15, 5, 0], lk: 5, lf: 15, rs: [170, 4, 0] } ] });
  const plk = both({ b: [83, 0, 0], n: [-10, 0], ls: [83, 6, 0], le: 90, lw: -90, lf: -21, lt: 60 });
  d('pl', { view: -80, mat: 1, T: 4, hold: 0.3, keys: [plk, { ...plk, s: [1, 0, 0] }] });
  const bdA = both({ b: [76.4, 0, 0], n: [-8, 0], lh: [76.4, 4, 0], lk: 90, lf: 80, ls: [76.4, 8, 0], le: 0, lw: -90, lwf: -100 });
  d('bd', { view: -75, mat: 1, anchor: 'hips', alt: true, T: 3.0, keys: [
    bdA,
    { ...bdA, lh: [-13.6, 4, 0], lk: 0, lf: 0, rs: [166.4, 4, 0], re: 0, rw: 0, rwf: 0 } ] });
  const mcA = both({ b: [74, 0, 0], n: [-12, 0], ls: [74, 8, 0], lw: -90, lwf: -100, lf: -10, lt: 60 });
  // drive keys solved so hands and support toes stay planted; the foot swings forward low while the knee drives
  // (thigh slightly abducted as it passes vertical so the knee clears the floor with only ~3 cm hip rise)
  const mcK = (p, f, wf, sh, sf, dh, ab, k, ff, rt = 0) => ({ ...mcA, b: [p, 0, 0], ls: [f, 8, 0], rs: [f, 8, 0], lwf: wf, rwf: wf, lh: [sh, 0, 0], lf: sf,
    rh: [p + dh, ab, 0], rk: k, rf: ff, rt });
  const mcQ = mcK(76, 75, -100.5, 4, 0, -37, 12, 55, 45, 30), mcM = mcK(77, 78.5, -100, 5, -16, 8, 30, 100, 66, 0),
    mcB = mcK(77, 78.5, -100, 5, -16, 40, 15, 130, 55),
    mcP = mcK(75, 74.5, -100, 2, -5, -60, 8, 24, 25, 55); // pick the foot up first, foot pointed so it skims the floor
  const mi = (k) => E.mirror(k);
  d('mc', { view: -80, mat: 1, anchor: 'hands', loop: 'cycle', T: 1.4, hold: 0.02, thumb: 2,
    keys: [mcA, V(mcP), V(mcQ), V(mcM), mcB, V(mcM), V(mcQ), V(mcP), mcA, V(mi(mcP)), V(mi(mcQ)), V(mi(mcM)), mi(mcB), V(mi(mcM)), V(mi(mcQ)), V(mi(mcP))] });

  // ---- thruster
  // dumbbells racked on the shoulders; squat angles solved so both feet stay put, heels down (<0.3 cm)
  const rack = { ls: [18, 25, 0], le: 152, lw: 0 };
  d('th', { view: -70, db: 'both', loop: 'cycle', T: 3.4, keys: [
    st({ lh: [3, 8, 12], ...rack }),
    both({ b: [30.5, 0, 0], lh: [107.5, 22, 6], lk: 90.5, lf: -17, ...rack }),
    st({ lh: [0, 8, 12], lk: 0, ls: [175, 10, 0], le: 5 }) ] });
}
