// 鏡の回転の試作（mirror_rotation.html）が使う、光の計算の小さな写し。
// ゲーム本体（js/sim.js）とも研究用エンジンとも別のファイル。研究用エンジンと同じ結果になることは optics_test.js で確かめる。
// 部品：flame（+lv）・lens（×(lv+1)）・up／down（鏡）・prism・ember（+n）・col（集光器）・blank
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.OPT = f(); })(this, function () {
  'use strict';
  const isMirror = t => t === 'up' || t === 'down';
  const bit = (c, r) => 1 << (c * 3 + r);
  // win[c][r]＝窓のコマ、src＝灯芯、o＝{ colMul, flips（ビット）, zmode：'home'｜'any'｜'eff' }
  function compute(win, src, o) {
    o = o || {};
    const flips = o.flips | 0, colMul = o.colMul || 1.5, zmode = o.zmode || 'home';
    let inp = [src, src, src];
    const cols = [];
    const eff = (c, r) => { const t = win[c][r].t; return isMirror(t) && (flips & bit(c, r)) ? (t === 'up' ? 'down' : 'up') : t; };
    for (let c = 0; c < win.length; c++) {
      const merges = [];
      for (let r = 0; r < 3; r++) {
        if (win[c][r].t !== 'col') continue;
        inp = inp.slice();
        for (const q of [r - 1, r + 1]) if (q >= 0 && q <= 2 && inp[q] > 0) { merges.push({ from: q, to: r, p: inp[q] }); inp[r] += inp[q]; inp[q] = 0; }
      }
      const out = [0, 0, 0], links = [];
      for (let r = 0; r < 3; r++) {
        const p = inp[r], cell = win[c][r];
        let v = p, to = [r];
        switch (eff(c, r)) {
          case 'flame': v = p + cell.lv; break;
          case 'ember': v = p + cell.n; break;
          case 'lens': v = p * (cell.lv + 1); break;
          case 'up': if (r > 0) to = [r - 1]; break;
          case 'down': if (r < 2) to = [r + 1]; break;
          case 'prism': to = [r - 1, r, r + 1].filter(x => x >= 0 && x <= 2); break;
          case 'col': v = Math.floor(p * colMul); break;
        }
        if (v > 0) for (const t of to) out[t] += v;
        links.push({ p: p, o: v, to: v > 0 ? to : [] });
      }
      cols.push({ inp: inp, links: links, merges: merges });
      inp = out;
    }
    const zoro = [];
    for (let r = 0; r < 3; r++) {
      if (win.some(col => col[r].t === 'blank')) continue;
      const kinds = win.map((col, c) => { const t = col[r].t; return !isMirror(t) ? t : zmode === 'any' ? 'mirror' : zmode === 'eff' ? eff(c, r) : t; });
      if (kinds.every(t => t === kinds[0])) zoro.push(r);
    }
    const zmul = Math.pow(win.length >= 4 ? 3 : 2, zoro.length);
    return { exits: inp.map(v => v * zmul), raw: inp, cols: cols, zoro: zoro, zmul: zmul };
  }
  return { compute: compute, isMirror: isMirror, bit: bit };
});
