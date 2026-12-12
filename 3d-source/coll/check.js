// Self-intersection checker.  node coll/check.js <1|2|3|path-to-moves.js> [id1,id2,...] [--n 160] [--reuse]
// Runs coll/check.html (real engine, skinned vertices) on port 8790 and prints a per-move summary.
// Raw per-frame results go to coll/raw-<name>.json (--reuse re-summarises them without re-running the browser).
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2); const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : d; };
const reuse = args.includes('--reuse'); if (reuse) args.splice(args.indexOf('--reuse'), 1);
const N = flag('--n', '160'), PORT = process.env.PORT || 8790;
const which = args[0], ids = args[1] || '';
const modPath = /^\d$/.test(which) ? `../src/moves-${which}.js` : '../' + path.relative(path.join(__dirname, '..'), path.resolve(which));
const tag = (/^\d$/.test(which) ? 'moves-' + which : path.basename(which, '.js')) + (ids ? '-' + ids.replace(/,/g, '_').slice(0, 60) : '');
const rawFile = path.join(__dirname, 'raw-' + tag + '.json');
// ---- thresholds (metres)
const RN = ['head', 'torso(chest/abdomen)', 'torso(pelvis/glutes)', 'L upper arm', 'R upper arm', 'L forearm', 'R forearm', 'L hand', 'R hand', 'L thigh', 'R thigh', 'L shin', 'R shin', 'L foot', 'R foot'];
const SOFT = new Set([1, 2, 3, 4, 9, 10, 11, 12]); // fleshy regions that compress on contact
const TH = (a, b) => (SOFT.has(a) && SOFT.has(b) ? 0.025 : 0.020); // flag: deeper than this
const MINV = 3; // and at least this many query vertices deeper than 1 cm (one stray vertex is not a pass-through)
const DBTH = 0.015; // body vertex inside a dumbbell deeper than this
const KEEPF = 0.010; // report "contact" pairs >= 1 cm in the verbose list
function summarise(R) {
  const out = {};
  for (const id in R) { const r = R[id]; if (r.err) { out[id] = { err: r.err }; continue; }
    const pairs = {}, dbp = {};
    for (const f of r.frames) {
      for (const [a, b, d, cnt, at] of f.p) { const k = a < b ? a + '-' + b : b + '-' + a; const p = pairs[k] ||= { a: Math.min(a, b), b: Math.max(a, b), max: 0, flagged: [], best: null };
        const th = TH(a, b), bad = d > th && cnt >= MINV;
        if (d > p.max) { p.max = d; p.best = { t: f.t, where: f.where, dir: RN[a] + ' into ' + RN[b], at, cnt }; }
        if (bad) p.flagged.push(f.t); }
      for (const [di, rg, d, at] of f.db) { const k = di + '-' + rg; const p = dbp[k] ||= { db: di, r: rg, max: 0, flagged: [], best: null };
        if (d > p.max) { p.max = d; p.best = { t: f.t, where: f.where, at }; } if (d > DBTH) p.flagged.push(f.t); } }
    const iv = (ts) => { const s = []; const step = r.T / 100; for (const t of ts) { const l = s[s.length - 1]; if (l && t - l[1] <= step * 1.6) l[1] = t; else s.push([t, t]); } return s.map(([a, b]) => a === b ? (a / r.T).toFixed(3) : (a / r.T).toFixed(3) + '-' + (b / r.T).toFixed(3)); };
    out[id] = { T: r.T, alt: r.alt, cycle: r.cycle, keyFrac: r.keyTimes.map(t => +(t / r.T).toFixed(3)),
      hits: Object.values(pairs).filter(p => p.flagged.length).sort((x, y) => y.max - x.max).map(p => ({ pair: RN[p.a] + ' / ' + RN[p.b], maxcm: +(p.max * 100).toFixed(1), dir: p.best.dir, frac: +(p.best.t / r.T).toFixed(3), t: p.best.t, where: p.best.where, at: p.best.at, frames: iv(p.flagged) })),
      contacts: Object.values(pairs).filter(p => !p.flagged.length && p.max >= KEEPF).sort((x, y) => y.max - x.max).map(p => RN[p.a] + '/' + RN[p.b] + ' ' + (p.max * 100).toFixed(1) + 'cm@' + (p.best.t / r.T).toFixed(2)),
      db: Object.values(dbp).filter(p => p.flagged.length).map(p => ({ part: 'dumbbell ' + p.db + ' into ' + RN[p.r], maxcm: +(p.max * 100).toFixed(1), frac: +(p.best.t / r.T).toFixed(3), t: p.best.t, where: p.best.where, at: p.best.at, frames: iv(p.flagged) })),
      dbContacts: Object.values(dbp).filter(p => !p.flagged.length).map(p => 'db' + p.db + '/' + RN[p.r] + ' ' + (p.max * 100).toFixed(1) + 'cm') };
  }
  return out;
}
(async () => {
  let R;
  if (reuse) R = JSON.parse(fs.readFileSync(rawFile)).res;
  else { const { chromium } = require('playwright');
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage();
    p.on('pageerror', e => console.error('ERR', e.message));
    await p.goto(`http://localhost:${PORT}/coll/check.html?mod=${modPath}&ids=${ids}&n=${N}`);
    await p.waitForFunction(() => document.title === 'done', null, { timeout: 7200000, polling: 2000 });
    const o = await p.evaluate(() => window.OUT); await b.close(); fs.writeFileSync(rawFile, JSON.stringify(o)); R = o.res; }
  const S = summarise(R); fs.writeFileSync(rawFile.replace('raw-', 'sum-'), JSON.stringify(S, null, 1));
  for (const id in S) { const s = S[id]; if (s.err) { console.log(id + ': ERROR ' + s.err); continue; }
    const bad = s.hits.length || s.db.length;
    console.log(`${id}: ${bad ? 'FLAG' : 'clean'}  (loop ${s.T.toFixed(2)} s${s.alt ? ', alt' : ''}${s.cycle ? ', cycle' : ''}; keys at ${s.keyFrac.join(' ')})`);
    for (const h of s.hits) console.log(`   ${h.dir}: max ${h.maxcm} cm at ${h.frac} (t=${h.t.toFixed(3)} s, ${h.where}); flagged frames ${h.frames.join(', ')}`);
    for (const h of s.db) console.log(`   ${h.part}: max ${h.maxcm} cm at ${h.frac} (t=${h.t.toFixed(3)} s, ${h.where}); flagged frames ${h.frames.join(', ')}`);
    if (s.contacts.length) console.log('   contacts below threshold: ' + s.contacts.join('; '));
    if (s.dbContacts.length) console.log('   dumbbell contacts below threshold: ' + s.dbContacts.join('; '));
  }
})();
