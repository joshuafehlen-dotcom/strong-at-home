// Group 4 exercise demos (see form4.md). Angles per AUTHORING.md.
export const NAMES = {
  lpr: 'Reverse lunge to press', pp: 'Push press', ftp: 'Floor to press', ckd: 'Curtsy lunge to knee drive',
  ll: 'Lateral lunge', wjs: 'Weighted jump squat',
};
export const ORDER = Object.keys(NAMES);
export const SPEC = {};

export default function (E) {
  const d = (id, s) => { SPEC[id] = s; E.define(id, s); };
  const both = (k, v) => ({ ['l' + k]: v, ['r' + k]: v });
  const P = (...o) => Object.assign({}, ...o);
  const V = (k, w) => ({ ...k, via: 1, ...(w != null ? { w } : {}) });
  const mix = (a, b, t) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] ?? (Array.isArray(b[k]) ? b[k].map(() => 0) : 0), y = b[k] ?? (Array.isArray(x) ? x.map(() => 0) : 0); o[k] = Array.isArray(x) ? x.map((v, i) => v + ((y[i] ?? 0) - v) * t) : x + (y - x) * t; } return o; };

  // standing arm poses
  const dbHang = { ls: [0, 11, 0], rs: [0, 11, 0] };                 // dumbbells at the sides, ~11 deg out to clear the thighs
  const rack = { ls: [18, 25, 0], rs: [18, 25, 0], le: 152, re: 152, lw: 0, rw: 0 }; // dumbbells resting on the shoulders (as the thruster)
  const over = { ls: [175, 10, 0], rs: [175, 10, 0], le: 5, re: 5, lw: 0, rw: 0 };  // pressed overhead, palms in
  const LEGS = { lh: [3, 4, 0], rh: [3, 4, 0], lk: 5, rk: 5, lf: -2, rf: -2 };

  // ---------- reverse lunge to press (lunge path from the verified reverse lunge, moves-1 rl) ----------
  {
    const arms = rack;
    const lungeB = { b: [8, 0, 0], lh: [101, 0, 0], lk: 113, lf: -20, rh: [-4, 0, 0], rk: 84, rf: -30, rt: 60 };
    const rlA = P(both('h', [2, 0, 0]), both('k', 3), arms);
    const rlM = P({ b: [2, 0, 0], lh: [14, 0, 0], lk: 14, lf: 0, rh: [8, 0, 0], rk: 45, rf: 5, rt: 20 }, arms);
    const splA = P({ b: [3, 0, 0], lh: [44, 0, 0], lk: 36, lf: 5, rh: [-30, 0, 0], rk: 0, rf: 33, rt: 50 }, arms);
    const splB = P(lungeB, arms);
    const splMb = mix(splA, splB, .55);
    const splM = P(splMb, { rh: [splMb.rh[0] + 18, 0, 0], rk: splMb.rk + 26 });
    const drh = [0, 12.2, 7.9, -1.4, 1.35, 0], drk = [4.2, 21.8, 12.3, -4.1, -.1, 0];
    const splP = [splA, mix(splA, splM, .25), mix(splA, splM, .5), splM, mix(splM, splB, .5), splB].map((k, i) => P(k, { rh: [k.rh[0] + drh[i], 0, 0], rk: k.rk + drk[i] }));
    const sv = k => P(k, { via: 1 }), up = splP.slice(1, 5).map(k => P(k, { via: 1, w: .7 })).reverse();
    const splRun = [P(splP[0], { hold: .3 }), ...splP.slice(1, 5).map(sv), P(splP[5], { hold: .6, w: 1.6 }), ...up];
    const rlMCb = mix(rlM, splA, .5), rlMC = P(rlMCb, { rh: [-8, 0, 0], rk: 75, rf: 15, rt: 35, via: 1 }), rlMv = P(rlM, { via: 1 });
    const rlE = P(mix(rlA, rlM, .3), { rh: [8, 0, 0], rk: 32, rf: -12, via: 1, w: .5 });
    const top = P(both('h', [2, 0, 0]), both('k', 3), over, { hold: .3, w: 2.6 });
    d('lpr', { view: -70, db: 'both', alt: true, loop: 'cycle', anchor: 'lf', T: 17, hold: .04, thumb: 4.3,
      keys: [rlA, rlE, rlMv, rlMC, ...splRun, splP[0], rlMC, rlMv, rlE, P(rlA, { w: 2.2, hold: .1 }), top] });
  }

  // ---------- push press ----------
  {
    const A = P(LEGS, rack);
    const dip = P(rack, { b: [3, 0, 0], lh: [24, 4, 0], rh: [24, 4, 0], lk: 42, rk: 42, lf: -20, rf: -20 });
    const T = P(LEGS, over);
    d('pp', { view: -45, db: 'both', loop: 'cycle', T: 2.8, thumb: 2, keys: [P(A, { hold: .3, w: .8 }), P(dip, { hold: .05, w: .6 }), P(T, { hold: .3, w: 1.5 })] });
  }

  // ---------- floor to press (one dumbbell, both hands on its upper/lower head) ----------
  {
    const FL = { lh: [3, 3, 32], rh: [3, 3, 32], lk: 5, rk: 5, lf: -2, rf: -2 }; // feet turned out to match the squat stance
    const chest = P(FL, { ls: [60, -19, 0], rs: [60, -19, 0], le: 88, re: 88 }); // dumbbell held upright by its lower head in front of the chest
    const hang = P(FL, { ls: [32, -9, 0], rs: [32, -9, 0], le: 10, re: 10 }); // standing, dumbbell hanging in front of the hips
    const top = P(FL, { ls: [162, -12, 0], rs: [162, -12, 0], le: 12, re: 12 });
    const bot = { b: [58, 0, 0], n: [-28, 0], lh: [140, 36, 8], rh: [140, 36, 8], lk: 134, rk: 134, lf: -46, rf: -46, ls: [60, -14, 0], rs: [60, -14, 0], le: 2, re: 2 };
    d('ftp', { view: -40, db: 'chest', dbOff: [.02, -.03], loop: 'cycle', T: 6.4, thumb: 0, keys: [P(bot, { hold: .15, w: 1.4 }), P(hang, { hold: .05, w: .8 }), P(chest, { hold: .1 }), P(top, { hold: .25 }), P(chest, { hold: .1, w: .8 }), P(hang, { hold: .05, w: 1.4 })] });
  }

  // ---------- curtsy lunge to knee drive (right leg) ----------
  {
    const A = P(both('k', 4), dbHang);
    const C = P(dbHang, { b: [10, 0, 0], lh: [90, -5, 0], lk: 95, lf: -15, rh: [0, -28, 0], rk: 63, rf: -27, rt: 50 });
    const M = V(P(dbHang, { b: [6, 0, 0], lh: [40, -2, 0], lk: 40, lf: -8, rh: [30, 5, 0], rk: 90, rf: 10 }));
    const K = P(dbHang, { b: [2, 0, 0], lh: [4, 0, 0], lk: 6, lf: 0, rh: [95, 4, 0], rk: 95, rf: 15, hold: .3 });
    const E1 = V(P(dbHang, { b: [2, 0, 0], lh: [12, -1, 0], lk: 14, lf: -3, rh: [4, -6, 0], rk: 30, rf: -16 }), .5);
    const L1 = V(P(dbHang, { b: [5, 0, 0], lh: [35, -3, 0], lk: 38, lf: -10, rh: [-14, -16, 0], rk: 42, rf: 10, rt: 15 }));
    d('ckd', { view: 35, db: 'both', alt: true, loop: 'cycle', anchor: 'lf', T: 7, thumb: 2.6, keys: [A, E1, L1, C, M, K] });
  }

  // ---------- lateral lunge (goblet hold; left side, alternates) ----------
  {
    const cup = { ls: [36, 8, 30], rs: [36, 8, 30], le: 122, re: 122, lw: 90, rw: 90, lwf: -70, rwf: -70 }; // goblet hold (moves-1 gs)
    const A = P(both('h', [2, 4, 0]), both('k', 3), cup);
    const B = P(cup, { b: [36, 0, 0], n: [-14, 0], lh: [100, 12.7, 2], lk: 98.7, lf: -38.4, rh: [42.6, 49.5, -27], rk: 0, rf: -10.6 }); // solved: both feet on the floor, planted foot keeps its angle
    const M = V(P(cup, { b: [8, 0, 0], lh: [38, 20, 4], lk: 48, lf: 8, rh: [6, 8, 0], rk: 4 }));
    d('ll', { view: 20, db: 'chest', alt: true, loop: 'cycle', anchor: 'rf', T: 6, thumb: 1.05, keys: [A, M, P(B, { hold: .2 }), M] });
  }

  // ---------- weighted jump squat ----------
  {
    const bot = { b: [33, 0, 0], n: [-15, 0], lh: [87, 16, 10], rh: [87, 16, 10], lk: 82, rk: 82, lf: -25, rf: -25, ls: [33, 11, 0], rs: [33, 11, 0] };
    const air = { b: [3, 0, 0], lh: [2, 11, 6], rh: [2, 11, 6], lk: 3, rk: 3, lf: 35, rf: 35, ls: [4, 11, 0], rs: [4, 11, 0], y: 0.16 };
    d('wjs', { view: -60, db: 'both', T: 1.3, hold: .1, keys: [bot, air] });
  }
}
