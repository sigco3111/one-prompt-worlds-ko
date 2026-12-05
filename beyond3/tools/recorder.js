// 記録係：ページの読みこみ前に入れておき、画面（main.js）が進行ルール（flow.js）を呼んだ順番と、
// そのたびの状態（S）を window.__flog に残す。tools/replay_check.js が node で同じ呼び出しを再生し、
// 状態が一つずつ一致するかを確かめる（画面の操作が、ルールに正しく届いていることの確認）。
(function () {
  'use strict';
  window.__flog = [];
  let depth = 0;
  const MUT = ['newGame', 'beginNight', 'dismissIntro', 'toggleHold', 'spin', 'stopped', 'nudge', 'fire', 'advance', 'afterAdvance',
    'openDawn', 'dawnNext', 'retry', 'openShop', 'openCargo', 'leaveShop', 'cargoDone', 'selectOffer', 'selectTool',
    'dropHeld', 'cellAction', 'buyWick', 'buyZen', 'reroll', 'resetShop', 'restore', 'undoMove', 'redoMove', 'toggleFlip'];
  function wrap(F) {
    for (const k of MUT) {
      const orig = F[k];
      if (typeof orig !== 'function') continue;
      F[k] = function (G) {
        const args = Array.prototype.slice.call(arguments, 1);
        const top = depth === 0;
        let pre = null;
        if (top && k === 'beginNight') pre = JSON.stringify(G.S);
        if (top && k === 'restore') pre = args[0];
        depth++;
        let r;
        try { r = orig.apply(this, arguments); } finally { depth--; }
        if (top) {
          window.__flog.push({
            f: k, a: k === 'afterAdvance' || k === 'restore' ? [] : args, pre: pre,
            s: JSON.stringify(G.S), ph: G.phase, held: G.shop ? JSON.stringify(G.shop.held) : null, fl: JSON.stringify(G.flips || []),
            r: typeof r === 'string' ? r : (r && r.r) || null,
          });
        }
        return r;
      };
    }
    return F;
  }
  let real;
  Object.defineProperty(window, 'LRF', {
    configurable: true,
    get() { return real; },
    set(F) { real = wrap(F); },
  });
})();
