// 試作用の光の計算（optics.js）が、研究用エンジン（engine3f.js。現行 v0.3 と同じ計算）と同じ結果になることの確認
//   node proto/optics_test.js
'use strict';
const path = require('path');
const OPT = require('./optics.js');
const E = require(path.join(__dirname, '..', 'engine3f.js'));
const RS = require(path.join(__dirname, '..', 'rules3f.js'));
const B = require(path.join(__dirname, '..', '..', 'phase2b', 'bots.js'));
const rnd = B.prng(20261203);
const T = ['flame', 'lens', 'up', 'down', 'prism', 'ember', 'col', 'blank', 'up', 'down', 'col'];
const cell = () => { const t = T[Math.floor(rnd() * T.length)]; const c = E.cell(t, 1 + Math.floor(rnd() * 3)); if (t === 'ember') c.n = 1 + Math.floor(rnd() * 9); return c; };
let n = 0, bad = 0;
for (const [variant, colMul, zmode] of [['rot1', 1.5, 'home'], ['rot1+col30', 3, 'home'], ['rot1+col20', 2, 'home'], ['rot1+mzAny', 1.5, 'any'], ['rot1+mzEff+col25', 2.5, 'eff']]) {
  const R = RS.get3f(variant);
  for (let i = 0; i < 20000; i++) {
    const nc = rnd() < 0.3 ? 3 : 4, win = [];
    for (let c = 0; c < nc; c++) win.push([cell(), cell(), cell()]);
    const src = 1 + Math.floor(rnd() * 7);
    let flips = 0;
    for (let c = 0; c < nc; c++) for (let r = 0; r < 3; r++) if (E.isMirror(win[c][r].t) && rnd() < 0.4) flips |= E.bit(c, r);
    const a = E.compute(win, src, R, flips), b = OPT.compute(win, src, { colMul: colMul, flips: flips, zmode: zmode });
    n++;
    if (a.exits.join() !== b.exits.join() || a.zoro.join() !== b.zoro.join()) { bad++; if (bad < 4) console.log('不一致', variant, JSON.stringify(win.map(col => col.map(x => x.t))), src, flips, a.exits, b.exits); }
  }
}
console.log(`optics.js と研究用エンジン：${n - bad}/${n} 一致`);
process.exit(bad ? 1 : 0);
