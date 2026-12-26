/* 検証用の入口。ふつうに遊ぶときは使わない（?debug を付けたときだけ有効） */
(function (root) {
  'use strict';
  const MK = root.MK, g = MK.Game, M = MK.M, S = MK.Sim, W = MK.World;
  if (!/[?&]debug/.test(location.search)) return;
  const D = root.__mk = {
    g, W, S, R: MK.R, Sc: MK.Scene,
    hold(v) { g.hold = v !== false; }, step(n, dt) { for (let i = 0; i < (n || 1); i++) g.safeTick(dt || 1 / 60); },
    state() { const F = g.flight; return { mode: g.mode, busy: g.busy(), base: g.base, water: !!g.water, lit: Object.keys(g.st.lit), left: g.left(), hand: g.hand.map(s => s.k + (s.used ? '-' : '')), sel: g.sel, aimH: g.aimH, hare: [g.hare.x, g.hare.y, g.hare.z], throws: g.stats.throws, err: g.err ? String(g.err.stack || g.err) : null, F: F && F.phase !== 'end' ? { phase: F.phase, x: F.x, y: F.y, z: F.z, h: F.h, E: F.E, tc: S.timeToWater(F), n: F.n } : null }; },
    /* 島の灯をともした状態から始める（検証用。通し確認には使わない） */
    setup(o) { g.newGame(); g.play(function* () { yield 0; }()); g.hook = null; g.camFree = false; g.hideHare = false; MK.R.env.moonSize = .105; (o.lit || []).forEach(k => { g.st.lit[k] = true; const t = MK.Tale[k]; if (t.gift) g.owned.push(t.gift); if (t.effect === 'current') g.st.current = true; if (t.effect === 'clear') g.st.clear = true; if (t.effect === 'nap') { g.st.napAwake = true; g.owned.push('moon'); } }); (o.grp || []).forEach(k => { g.st.grp[k] = 1; W.groups.find(q => q.id === k).f.forEach(f => { g.st.fl[f.i] = 1; }); }); if (o.stones) g.owned = o.stones.slice(); g.base = o.base || 'start'; g.aimH = o.h === undefined ? g.suggestH(g.landC(g.landOf())) : o.h; MK.Scene.sync(g.st); g.save(); g.resume(); g.envSnap = true; },
    arrive(id) { const o = W.byId[id]; g.base = 'start'; g.cur = null; Object.assign(g.hare, g.standAt(o, Math.PI)); g.play(g.reach(o, { h: 0 })); },
    fps() { return D._f; }
  };
  let n = 0, t0 = performance.now(); (function f() { requestAnimationFrame(f); n++; const t = performance.now(); if (t - t0 > 1000) { D._f = n * 1000 / (t - t0); n = 0; t0 = t; } })();
})(window);
