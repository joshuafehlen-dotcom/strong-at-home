// Group 7 exercise demos (see form7.md). Angles per AUTHORING.md.
export const NAMES = {
  fwl: 'Forward lunge', dl: 'Dumbbell deadlift', ksr: 'Kickstand RDL', gbm: 'Glute bridge march',
  clm: 'Clamshells', lsd: 'Lateral step-down',
};
export const ORDER = Object.keys(NAMES);
export const SPEC = {};

export default function (E) {
  const d = (id, s) => { SPEC[id] = s; E.define(id, s); };
  const both = (k, v) => ({ ['l' + k]: v, ['r' + k]: v });
  const P = (...o) => Object.assign({}, ...o);
  const V = (k, w) => ({ ...k, via: 1, ...(w != null ? { w } : {}) });
  const mix = (a, b, t) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { if (['via', 'w', 'hold'].includes(k)) continue; const x = a[k] ?? (Array.isArray(b[k]) ? b[k].map(() => 0) : 0), y = b[k] ?? (Array.isArray(x) ? x.map(() => 0) : 0); o[k] = Array.isArray(x) ? x.map((v, i) => v + ((y[i] ?? 0) - v) * t) : x + (y - x) * t; } return o; };
  const dbHang = { ls: [0, 10, 0], rs: [0, 10, 0] };

  // ---------- forward lunge (left leg steps forward, right foot stays planted; alternates) ----------
  // split-squat path (both feet planted) reused from the verified reverse lunge (moves-1 rl / moves-4 lpr)
  {
    const arms = dbHang;
    const lungeB = { b: [8, 0, 0], lh: [101, 0, 0], lk: 113, lf: -20, rh: [-4, 0, 0], rk: 84, rf: -30, rt: 60 };
    const splA = P({ b: [3, 0, 0], lh: [44, 0, 0], lk: 36, lf: 5, rh: [-30, 0, 0], rk: 0, rf: 33, rt: 50 }, arms);
    const splB = P(lungeB, arms);
    const splMb = mix(splA, splB, .55);
    const splM = P(splMb, { rh: [splMb.rh[0] + 18, 0, 0], rk: splMb.rk + 26 });
    const drh = [0, 12.2, 7.9, -1.4, 1.35, 0], drk = [1.2, 19.8, 12.3, -5.1, -.1, 0]; // back knee a touch straighter than in the reverse lunge so the back toes stay down
    const splP = [splA, mix(splA, splM, .25), mix(splA, splM, .5), splM, mix(splM, splB, .5), splB].map((k, i) => P(k, { rh: [k.rh[0] + drh[i], 0, 0], rk: k.rk + drk[i] }));
    const DZ = [0, .02, .09, .13, .14, .14, .13, .12, .12]; // x shift per key so the ball of the back foot stays put (the anchor is the back ankle, which rises with the heel)
    const X = (k, i) => P(k, { x: [0, DZ[i]] });
    const A = X(P(both('h', [2, 0, 0]), both('k', 3), arms), 0);
    const E1 = X(V(P(arms, { b: [2, 0, 0], lh: [30, 0, 0], lk: 32, lf: -2, rh: [0, 0, 0], rk: 3, rf: 0 }), .7), 1);
    const F = X(V(P(arms, { b: [3, 0, 0], lh: [42, 0, 0], lk: 22, lf: -12, rh: [-18, 0, 0], rk: 4, rf: 18, rt: 30 }), .6), 2);
    const S = splP.map((k, i) => X(k, 3 + i));
    const down = [P(S[0], { hold: .1, w: .6 }), ...S.slice(1, 5).map(k => V(k, .4)), P(S[5], { hold: .35, w: 1.2 })];
    const up = S.slice(1, 5).map(k => V(k, .3)).reverse();
    d('fwl', { view: -75, db: 'both', alt: true, loop: 'cycle', anchor: 'rf', T: 8, hold: .06, thumb: 7, keys: [P(A, { hold: .15 }), E1, F, ...down, ...up, P(S[0], { hold: .05, w: .6 }), F, E1] });
  }

  // ---------- dumbbell deadlift (from the floor, dumbbells beside the feet) ----------
  {
    const top = P(both('h', [2, 4, 0]), both('k', 3), dbHang);
    const bot = P({ b: [58, 0, 0], n: [-22, 0] }, both('h', [128, 9, 8]), both('k', 96), both('f', -26), { ls: [56, 10, 0], rs: [56, 10, 0] });
    d('dl', { view: -70, db: 'both', loop: 'cycle', T: 4, keys: [P(bot, { hold: .1, w: 1.3 }), P(top, { hold: .2, w: 2 })] });
  }

  // ---------- kickstand RDL (left leg in front, right toes as the kickstand) ----------
  {
    const front = { ls: [24, 0, 0], rs: [24, 0, 0], lw: -90, rw: -90 };
    const A = P(front, { lh: [8, 0, 0], lk: 14, lf: -4, rh: [-6, 0, 0], rk: 20, rf: 30, rt: 45 });
    const B = P(front, { b: [70, 0, 0], n: [-12, 0], lh: [102, 0, 0], lk: 26, lf: 2, rh: [104, 0, 0], rk: 60, rf: 38, rt: 45, ls: [56, 0, 0], rs: [56, 0, 0] });
    const M = V(P(mix(A, B, .5), { rk: (A.rk + B.rk) / 2 + 4 })); // the back knee bends a little more mid-way so the front foot stays down
    d('ksr', { view: -75, db: 'both', anchor: 'lf', T: 3.6, keys: [A, M, B] });
  }

  // ---------- glute bridge march ----------
  {
    const A = P({ b: [-90, 0, 0], n: [10, 0] }, both('h', [62, 4, 0]), both('k', 116), both('f', 40), both('s', [0, 10, 0]), both('w', -90));
    const Bt = P({ b: [-116, 0, 0], n: [50, 0] }, both('h', [1, 4, 0]), both('k', 96), both('f', 20), both('s', [-25, 10, 0]), both('w', -90));
    const M = V(P(mix(A, Bt, .5), both('k', 109)));
    const R = P(Bt, { rh: [62, 4, 0], rk: 90, rf: 10 });
    const L = P(Bt, { lh: [62, 4, 0], lk: 90, lf: 10 });
    d('gbm', { view: -60, el: 16, mat: 1, anchor: 'head', loop: 'cycle', T: 9, thumb: 3, keys: [
      P(A, { w: .7, hold: .2 }), P(M, { w: .7 }), P(Bt, { hold: .15 }), P(R, { hold: .3 }), P(Bt, { hold: .15 }), P(L, { hold: .3 }), P(Bt, { w: 1.8, hold: .1 }), M] });
  }

  // ---------- clamshells (lying on her right side, left knee opens) ----------
  {
    const A = { b: [0, 0, 90], n: [0, 0], lh: [45, 0, 0], rh: [45, 0, 0], lk: 90, rk: 90, lf: 5, rf: 5, rs: [170, 0, 0], re: 10, ls: [88, -46, 0], le: 0, lw: 0, lwf: -55 }; // head resting on the lower arm, top hand on the mat in front of the chest
    const B = P(A, { lh: [32, 32, 40] }); // abduction + outward rotation together turn the thigh about the hip-foot line: the knee lifts, the feet stay together
    d('clm', { view: 30, el: 32, zoom: .8, mat: 1, matYaw: 90, anchor: 'hips', T: 3.6, hold: .25, keys: [A, B] });
  }

  // ---------- lateral step-down (standing on the right leg on the step, left heel taps the floor) ----------
  {
    const A = P(dbHang, { rh: [3, 0, 0], rk: 4, rf: 0, lh: [4, 4, 0], lk: 12, lf: -8 });
    const B = P({ ls: [62, 8, 0], rs: [62, 8, 0], le: 12, re: 12 }, { b: [20, 0, 0], rh: [73, 0, 0], rk: 86, rf: -33, lh: [28, 6, 0], lk: 4, lf: -12 }); // solved: right sole 20 cm above the left heel; arms reach forward for balance
    // in-between keys: lift y solved per key so the right sole stays on the step top (the engine grounds the lowest skin point)
    const tt = [.2, .3, .4, .5, .6, .7, .8, .9], yy = [.2, .187, .171, .151, .127, .101, .072, .039];
    const M = tt.map((t, i) => P(mix(A, B, t), { y: yy[i] }));
    d('lsd', { view: 25, el: 8, anchor: 'rf', step: [0.03, 0.36, 0.2, 0.36, -0.1], loop: 'cycle', T: 4.4, thumb: 9, keys: [
      P(A, { y: .2, hold: .25, w: .5 }), ...M.map(k => V(k, .3)), P(B, { y: 0, hold: .12, w: .5 }), ...M.slice().reverse().map(k => V(k, .14))] });
  }
}
