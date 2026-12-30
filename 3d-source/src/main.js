import * as E from './engine.js';
import reg from './moves.js';
import { setLook } from './look.js';
reg(E);
// her look: black set, warm brown hair (eyes, skin and brows keep the scan's colours)
const LOOK = { hair: '#5c4232', top: '#1c1b1f', shorts: '#1c1b1f' };
const F = window.Fig3D = { ok: false, has: E.has, render: (c, id, t, o) => E.render(c, id, t == null ? E.thumbT(id) : t, o || {}) };
const url = f => new URL(f, document.baseURI).href;
E.init(url('woman.glb?v=2'))
  .then(() => setLook(E, url('look-mask.png?v=3'), LOOK).catch(() => {}))
  .then(() => { F.ok = true; }).catch(() => { F.failed = true; });
