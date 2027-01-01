/* 起動と、毎コマの処理 */
(function () {
  'use strict';
  const KM = window.KM, ST = KM.stage, UI = KM.ui;
  KM.resume = async s => {
    KM.S = s; KM.dirty = 0; ST.A = {}; ST.hold = {}; const G = KM.gui; G.x = G.tx = 1010; G.lure = null; G.look = 0; KM.rise.y = 0; UI.layout(); let p = s.place; if (!KM.scenes[p] || p === 'home' || p === 'voyage' || p === 'title') p = 'gate'; ST.dirty(); await KM.play.go(p); KM.busy = false; UI.refresh(); KM.save();
  };
  let last = 0, acc = 0, n = 0, slow = 0;
  const frame = now => {
    requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; if (raw <= 0 || raw > 1) return; const dt = Math.min(raw, .05); if (KM.S && !UI.onTitle) KM.S.time += dt; ST.draw(dt); UI.tick(dt); UI.tickBubbles(dt); UI.tickBook(ST.t); if (ST.frame % 3 === 0) UI.drawFace();
    // 重い環境では、描く細かさを自動で下げる
    acc += raw; n++; if (n >= 90) { const avg = acc / n; acc = n = 0; if (avg > .027) { if (++slow >= 2 && ST.q > .56) { ST.q = Math.max(.55, ST.q - .15); slow = 0; ST.resize(); } } else slow = 0; }
  };
  const boot = () => {
    KM.loadOpts(); KM.S = KM.newState(); KM.fillDrops(KM.S); ST.init(document.getElementById('cv')); UI.init(); UI.showTitle(); requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!UI.onTitle) KM.save(); } last = performance.now(); if (KM.au) KM.au.suspend(document.hidden); }); window.addEventListener('pagehide', () => { if (!UI.onTitle) KM.save(); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
