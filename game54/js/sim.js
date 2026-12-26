/* 月まで、みずきり ― 石の飛び方（描画に依存しない。1/120秒きざみ） */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M, W = MK.World;
  const S = MK.Sim = {};

  S.DT = 1 / 120;
  // 拍の許容幅（秒）。早押し側 / 遅押し側
  S.WIN = { perfect: .09, good: .19, latePerfect: .085, lateGood: .15, lock: .2 };
  S.WHIRL = .8;           // うずに乗ってから、押して飛び出せるようになるまで（拍の続きの押しでは飛び出さない）
  S.STREAK = 5;           // 「ぴたり」がこの数つづくと月の光をまとう

  /* 石の性質。loss = [押さない, よい, ぴたり]。vy = 跳ねの強さ（勢い0→1） */
  S.STONES = {
    flat: { name: '납작돌', v: 31, g: 16, vy: [3.4, 6.4], turn: .42, loss: [.19, .115, .07], note: '순순히 튄다' },
    moon: { name: '초승달돌', v: 29, g: 15, vy: [3.6, 6.2], turn: 1.15, loss: [.18, .11, .065], note: '힘껏 휜다' },
    cloud: { name: '구름돌', v: 26, g: 8.5, vy: [4.4, 7.8], turn: .5, loss: [.3, .2, .13], note: '높이, 천천히, 멀리' },
    black: { name: '검은돌', v: 41, g: 17, vy: [2.7, 4.6], turn: .2, loss: [.15, .1, .06], note: '곧장. 바위를 몇 개든 부순다' },
    star: { name: '별돌', v: 32, g: 16, vy: [3.6, 6.4], turn: .5, loss: [.22, .1, -.01], note: '딱 맞으면 기세가 줄지 않는다' }
  };
  const RUN = [.22, .18, .15, .12, .1, .08];   // 勢いが尽きた後の、ころころ

  S.launch = function (o) {
    const k = S.STONES[o.stone] || S.STONES.flat, p = M.sat(o.power);
    const E = .34 + .66 * p;
    return {
      kind: o.stone, k, st: o.st, fin: !!o.fin,
      x: o.x + M.dirX(o.h) * 1.2, y: 1.15, z: o.z + M.dirZ(o.h) * 1.2, h: o.h, h0: o.h, x0: o.x, z0: o.z,
      from: o.from || null, clear: false,
      E, sp: k.v * (.5 + .5 * E), vy: (k.g * .28 + 1) * (.7 + .3 * p),
      phase: 'air', t: 0, hopT: 0, n: 0, streak: 0, best: 0, perf: 0,
      lastPress: -9, queued: null, prov: null, lastContact: -9,
      run: 0, slide: 0, whirl: null, pts: [], got: {}, gated: {}, ev: [], dist: 0, over: null, steer: 0, glow: 0
    };
  };
  const speedOf = F => F.k.v * (.5 + .5 * M.sat(F.E)) * (F.boost || 1);
  /* 月の光をまとうと、ひと跳ねが高くなり、拍がゆったり変わる。伸びた分だけ勢いも使うので、届く距離はほぼ同じ */
  const swell = F => F.streak >= S.STREAK ? 1.2 + .012 * Math.min(F.streak - S.STREAK, 12) : 1;
  const vyOf = F => M.lerp(F.k.vy[0], F.k.vy[1], M.sat(F.E)) * swell(F);

  /* いまの状態から次に水へ触れるまでの時間 */
  S.timeToWater = function (F) {
    if (F.phase !== 'air') return 0;
    const g = F.k.g; return (F.vy + Math.sqrt(Math.max(0, F.vy * F.vy + 2 * g * F.y))) / g;
  };
  /* 次の着水点（いまの向きのまま進んだ場合） */
  S.nextContact = function (F) {
    const t = S.timeToWater(F), om = F.steer * F.k.turn;
    const h = F.h + om * t * .5;
    return { t, x: F.x + M.dirX(h) * F.sp * t, z: F.z + M.dirZ(h) * F.sp * t };
  };

  function emit(F, type, o) { F.ev.push(Object.assign({ type, x: F.x, y: F.y, z: F.z, t: F.t }, o)); }
  function addPt(F, kind) { F.pts.push({ x: F.x, z: F.z, k: kind || 0 }); }
  function lossOf(F, grade) {
    let v = F.k.loss[grade];
    if (grade === 2 && v > 0) v *= (F.streak >= S.STREAK ? .62 : 1) * swell(F);
    return v;
  }
  function grant(F, grade, late) {      // 拍の判定を反映
    if (grade === 2) { F.streak++; F.perf++; F.best = Math.max(F.best, F.streak); if (F.streak === S.STREAK) emit(F, 'aura'); }
    else if (grade === 0) F.streak = 0;
    if (late) { F.E = Math.min(1, F.E + lossOf(F, 0) - lossOf(F, grade)); }
    else F.E = Math.min(1, F.E - lossOf(F, grade));
  }

  function press(F) {
    if (F.phase === 'whirl') { if (F.whirl.t > S.WHIRL) F.whirl.release = true; return; }
    if (F.phase === 'slide') { F.hopOut = true; return; }
    if (F.phase !== 'air') return;
    const quiet = F.t - F.lastPress > S.WIN.lock;
    F.lastPress = F.t;
    if (!quiet) return;
    const late = F.t - F.lastContact;
    if (F.prov && late <= S.WIN.lateGood) {
      const g = late <= S.WIN.latePerfect ? 2 : 1;
      const vy0 = vyOf(F); F.prov = null; F.streak = F.provStreak || 0;
      if (F.dying) F.E = F.debt;
      grant(F, g, true);
      if (F.E > 0) F.dying = false; else F.E = 0;
      F.vy += (vyOf(F) - vy0) * 1.0; F.sp = speedOf(F);
      emit(F, 'grade', { grade: g, streak: F.streak, late: true, n: F.n, x: F.cx, z: F.cz });
      return;
    }
    if (F.queued !== null) return;
    const tc = S.timeToWater(F);
    if (tc <= S.WIN.perfect) F.queued = 2;
    else if (tc <= S.WIN.good) F.queued = 1;
    else emit(F, F.passed && late < .3 ? 'tooLate' : 'early', { tc });
  }

  function contact(F) {
    F.y = 0; F.cx = F.x; F.cz = F.z; F.lastContact = F.t; F.hopT = 0; F.n++;
    const grade = F.queued === null ? 0 : F.queued;
    F.provStreak = F.streak; F.passed = false;
    F.prov = F.queued === null ? { } : null;
    F.queued = null;
    F.boost = 1;
    const pad = W.padAt(F.x, F.z), ice = pad ? null : W.iceAt(F.x, F.z), wh = pad || ice ? null : W.whirlAt(F.x, F.z);
    const cur = pad || ice || wh ? null : W.currentAt(F.x, F.z, F.st);
    if (wh && !F.gated['w' + wh.e]) {
      F.gated['w' + wh.e] = 1; F.prov = null;
      const a = Math.atan2(F.z - wh.z, F.x - wh.x);
      const cw = M.dirX(F.h) * (F.z - wh.z) - M.dirZ(F.h) * (F.x - wh.x) < 0 ? 1 : -1;
      F.phase = 'whirl'; F.whirl = { o: wh, a, t: 0, s: cw, d: Math.max(5, M.dist(F.x, F.z, wh.x, wh.z)), h: F.h };
      addPt(F, 1); emit(F, 'whirlIn', { n: F.n, o: wh });
      return;
    }
    if (F.dying) F.E = Math.min(F.E, 0);
    if (F.stop) { F.E = 0; F.prov = null; F.dying = true; addPt(F, 0); emit(F, 'skip', { grade: 0, n: F.n, streak: 0, E: 0, kind: 'water', pend: false }); F.phase = 'run'; F.run = 0; F.vy = RUN[0] * F.k.g / 2; F.sp = Math.max(9, F.sp * .5); emit(F, 'runout', { n: F.n }); return; }
    grant(F, grade, false);
    if (F.fin) F.E = Math.max(F.E, .82);
    if (pad) F.E = Math.min(1, F.E + .06 + lossOf(F, 0) * .5);
    if (cur) {
      F.E = Math.min(1, F.E + .13); F.boost = 1.12;
      const q = M.clamp(M.wrap(cur.h - F.h), -.5, .5) * .34; F.h += q; F.push = (F.push || 0) + q;
    }
    const kind = pad ? 'lily' : ice ? 'ice' : cur ? 'current' : 'water';
    addPt(F, 0);
    emit(F, 'skip', { grade, n: F.n, streak: F.streak, E: F.E, kind, pad, pend: !!F.prov, push: F.push || 0 }); F.push = 0;
    if (ice) { F.phase = 'slide'; F.slide = 0; F.vy = 0; F.sp = speedOf(F) * 1.05; F.iceMark = 0; F.hopOut = false; F.prov = null; return; }
    if (F.E <= 0 && F.prov && !F.dying) { F.dying = true; F.debt = F.E; F.E = 0; }      // 遅押しで持ち直せるよう、一跳ねだけ待つ
    else if (F.E <= 0) { F.phase = 'run'; F.run = 0; F.vy = RUN[0] * F.k.g / 2; F.prov = null; F.sp = Math.max(9, F.sp * .62); emit(F, 'runout', { n: F.n }); return; }
    F.vy = vyOf(F) * (pad ? (F.kind === 'cloud' ? 1.5 : 1.55) : 1);
    F.sp = speedOf(F);
  }

  function finish(F, why, o) { F.over = why; F.phase = 'end'; emit(F, why, o); }

  /* 石をとめる：次に触れたところで、ころころと止まる */
  S.sink = function (F) { if (F.stop || F.fin || F.phase === 'run' || F.phase === 'end') return false; F.stop = true; if (F.phase === 'whirl') F.whirl.release = true; return true; };

  /* 1きざみ進める。inp = {steer:-1..1, press:bool} */
  S.step = function (F, inp) {
    if (F.phase === 'end') return;
    const dt = S.DT; F.t += dt; F.hopT += dt;
    F.steer = M.clamp(inp.steer || 0, -1, 1);
    if (inp.press) press(F);
    if (F.prov && F.t - F.lastContact > S.WIN.lateGood) { F.prov = null; F.passed = true; }
    const px = F.x, pz = F.z;

    if (F.phase === 'whirl') {
      const w = F.whirl; w.t += dt;
      w.d = M.damp(w.d, 6.2, 4, dt);
      const om = 4.6 * w.s; w.a += om * dt;
      F.x = w.o.x + Math.cos(w.a) * w.d; F.z = w.o.z + Math.sin(w.a) * w.d; F.y = .25;
      F.h = M.heading(-Math.sin(w.a) * w.s, Math.cos(w.a) * w.s);
      const auto = w.t > 3.4 && Math.abs(M.wrap(F.h - w.h)) < .12;
      if ((w.release && w.t > .18) || auto || w.t > 6) {
        F.phase = 'air'; F.E = Math.max(F.E, .92); F.sp = speedOf(F); F.vy = vyOf(F); F.y = .1; F.hopT = 0; F.lastPress = -9;
        addPt(F, 1); emit(F, 'whirlOut', { n: F.n });
      }
      F.dist = Math.max(F.dist, M.dist(F.x, F.z, F.x0, F.z0));
      return;
    }

    const cur = W.currentAt(F.x, F.z, F.st);
    let om = F.steer * F.k.turn * (F.phase === 'slide' ? .7 : F.phase === 'run' ? .5 : 1);
    if (cur && F.phase === 'air') {      // 流れは石をゆっくり向けていく。逆へ曲げれば、あらがえる
      const q = M.clamp(M.wrap(cur.h - F.h), -.6, .6) * .9 * (F.steer * (cur.h - F.h) < 0 && Math.abs(F.steer) > .3 ? .3 : 1); om += q; F.push = (F.push || 0) + q * dt;
    }
    F.h += om * dt;
    F.x += M.dirX(F.h) * F.sp * dt; F.z += M.dirZ(F.h) * F.sp * dt;

    if (F.phase === 'air' || F.phase === 'run') { F.vy -= F.k.g * dt; F.y += F.vy * dt; }

    // 月のしずく
    for (const d of W.drops) if (!F.got[d.i] && Math.abs(d.x - F.x) < 3.4 && Math.abs(d.z - F.z) < 3.4 && F.phase !== 'run') {
      F.got[d.i] = 1; F.E = Math.min(1, F.E + .045); emit(F, 'drop', { d, c: Object.keys(F.got).length });
    }
    // 浮き灯籠
    if (!F.fin) for (const f of W.floats) if (!F.st.fl[f.i] && Math.abs(f.x - F.x) < W.FLOAT_R && M.dist(f.x, f.z, F.x, F.z) < W.FLOAT_R && (f.y ? Math.abs(F.y - f.y) < 3.1 : F.y < 5)) {
      F.st.fl[f.i] = 1; F.E = Math.min(1, F.E + .08); const G = W.groups[f.g], left = G.f.filter(q => !F.st.fl[q.i]).length; emit(F, 'float', { f, left, of: G.f.length }); if (!left) { F.st.grp[G.id] = 1; F.E = Math.min(1, F.E + .3); emit(F, 'group', { G }); }
    }
    if (!F.fin && !F.under) for (const f of W.floats) if (f.y && !F.st.fl[f.i] && F.y < f.y - 3.1 && M.dist(f.x, f.z, F.x, F.z) < 1.6) { F.under = true; emit(F, 'under', { f }); }
    // 鳥居
    for (const g of W.gates) if (!F.gated[g.e + '_' + g.n]) {
      const fx = M.dirX(g.rad), fz = M.dirZ(g.rad);
      const a = (px - g.x) * fx + (pz - g.z) * fz, b = (F.x - g.x) * fx + (F.z - g.z) * fz;
      if (a * b <= 0 && Math.abs((F.x - g.x) * -fz + (F.z - g.z) * fx) < g.half && F.y < 9) {
        F.gated[g.e + '_' + g.n] = 1; F.E = Math.min(1, F.E + .4); emit(F, 'gate', { g });
      }
    }
    // 葦
    const rd = F.y < 2.6 ? W.reedAt(F.x, F.z) : null;
    if (rd) {
      if (!F.inReed) emit(F, 'reed', { cut: F.kind === 'black' });
      F.inReed = true;
      if (F.kind !== 'black') F.E = Math.max(0, F.E - .55 * dt);
    } else F.inReed = false;
    // 岩
    for (const r of W.rocks) if (!F.st.broken[r.i]) {
      const d = M.dist(F.x, F.z, r.x, r.z);
      if (d < r.r + .5 && F.y < r.hgt) {
        if (F.kind === 'black') { F.st.broken[r.i] = 1; F.E = Math.min(1, F.E + .15); F.vy = Math.max(F.vy, 2.6); emit(F, 'smash', { r }); }
        else {
          const nx = (F.x - r.x) / d, nz = (F.z - r.z) / d, dx = M.dirX(F.h), dz = M.dirZ(F.h), k = dx * nx + dz * nz;
          if (k < 0) { F.h = M.heading(dx - 2 * k * nx, dz - 2 * k * nz); F.E = Math.max(0, F.E - .22); F.streak = 0; F.sp = speedOf(F); F.x = r.x + nx * (r.r + .6); F.z = r.z + nz * (r.r + .6); emit(F, 'bump', { r }); }
        }
      }
    }
    F.dist = Math.max(F.dist, M.dist(F.x, F.z, F.x0, F.z0));

    // 岸
    if (!F.fin) {
      const L = W.landAt(F.x, F.z, F.st, 0), tall = L ? (L.kind === 'rest' ? 4 : 7) : 0;
      if (L && L.id !== F.from && F.y < tall) return finish(F, 'land', { land: L, n: F.n });
      if (L && L.id === F.from && F.clear && F.y < 1) return finish(F, 'land', { land: L, n: F.n });
      if (!L) F.clear = true;
    }
    if (W.outside(F.x, F.z) && !F.fin) { F.E = Math.max(0, F.E - 1.2 * dt); if (!F.mist) { F.mist = true; emit(F, 'mist'); } }

    if (F.phase === 'slide') {
      F.y = 0; F.slide += dt; F.iceMark += F.sp * dt; F.E = Math.max(.05, F.E - .03 * dt);
      if (F.iceMark > 9) { F.iceMark -= 9; F.n++; addPt(F, 0); emit(F, 'iceStep', { n: F.n }); }
      if (F.stop) { F.phase = 'run'; F.run = 0; F.y = .01; F.vy = RUN[0] * F.k.g / 2; F.sp *= .4; emit(F, 'runout', { n: F.n }); return; }
      const on = W.iceAt(F.x, F.z);
      if (!on || F.hopOut) {
        F.phase = 'air'; F.y = .01; F.vy = vyOf(F) * (F.hopOut ? 1.12 : 1); F.sp = speedOf(F); F.hopT = 0; F.lastContact = F.t; F.prov = null; F.queued = null; F.hopOut = false;
        emit(F, 'iceOut', { n: F.n });
      }
      return;
    }

    if (F.y <= 0 && F.vy < 0) {
      const near = F.fin ? null : W.landAt(F.x, F.z, F.st);
      if (near && near.id !== F.from) return finish(F, 'land', { land: near, n: F.n, edge: true });
      if (F.phase === 'run') {
        F.run++; F.n++; F.y = 0; addPt(F, 0);
        if (F.run >= RUN.length) return finish(F, 'sink', { n: F.n });
        emit(F, 'runSkip', { n: F.n, i: F.run }); F.vy = RUN[F.run] * F.k.g / 2; F.sp *= .8;
      } else contact(F);
    }
  };

  if (typeof module !== 'undefined') module.exports = MK;
})(typeof window !== 'undefined' ? window : globalThis);
