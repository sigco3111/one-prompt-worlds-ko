/* 月まで、みずきり ― 湖の景色を毎フレーム並べる */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const M = MK.M, W = MK.World, Md = MK.Models, R = MK.R, Fx = MK.Fx;
  const Sc = MK.Scene = { rise: {}, floatT: {}, wakeR: {}, resT: {}, padHit: {}, hare: null };
  let me = null; const I = M.trs(0, 0, 0);

  Sc.build = function () {
    const b = Md.build(), g = R.mesh; me = { land: {}, res: {}, hare: {}, stone: {}, parts: {} };
    for (const k in b.land) me.land[k] = g(b.land[k]); for (const k in b.res) me.res[k] = g(b.res[k]);
    for (const k in b.hare) me.hare[k] = g(b.hare[k]); for (const k in b.stone) me.stone[k] = g(b.stone[k]);
    for (const k in b.parts) me.parts[k] = Array.isArray(b.parts[k]) ? b.parts[k].map(g) : g(b.parts[k]);
    me.pads = b.pads.map(g); me.reeds = b.reeds.map(g); me.ices = b.ices.map(g);
    Sc.me = me;
  };

  /* 島の目覚め具合を保存状態に合わせる */
  Sc.sync = function (st) { for (const o of W.lands) Sc.wakeR[o.id] = (o.lamp ? st.lit[o.id] : st.touched[o.id]) || o.id === 'start' ? 99 : -9; };

  const lantPos = o => { const l = o.lamp ? Md.lantern(o) : [0, 0]; return l; };
  Sc.lanternWorld = function (o, st) { const p = Sc.landXf(o, st), l = lantPos(o); if (!o.lamp) return [p.x, -90, p.z]; return [p.x + l[0], Md.ground(o, l[0], l[1]) + p.y + 2.7, p.z + l[1]]; };
  /* 眠り島だけは動く */
  Sc.nap = null;
  Sc.landXf = function (o, st) { if (o.id === 'nap' && Sc.nap) return Sc.nap; const p = W.pos(o, st); return { x: p.x, y: 0, z: p.z, h: 0 }; };

  Sc.env = function (gm, dt) {
    const e = R.env, st = gm.st, c = R.cam.eye, n = -c[2], lit = gm.moonShow === undefined ? W.litCount(st) : gm.moonShow, p = M.sat(lit / W.FULL);
    const mixA = (a, b, t) => a.map((v, i) => M.lerp(v, b[i], t));
    // 夜の色：始まりは深い藍、灯が増えるほど澄んだ青緑へ
    let hor = mixA([.085, .165, .330], [.140, .320, .470], p), zen = mixA([.014, .030, .100], [.022, .075, .190], p), hm = mixA([.26, .33, .47], [.47, .58, .68], p);
    let deep = mixA([.010, .042, .108], [.012, .072, .145], p), shal = mixA([.022, .085, .170], [.035, .150, .225], p);
    // 場所の色
    const west = M.smooth(-90, -230, c[0]) * M.smooth(180, 300, n) * (1 - M.smooth(470, 540, n)), icy = M.smooth(30, 110, c[0]) * M.smooth(540, 620, n), wh = M.smooth(-180, -290, c[0]) * M.smooth(480, 560, n), east = M.smooth(130, 260, c[0]) * M.smooth(230, 330, n) * (1 - M.smooth(520, 560, n));
    hor = mixA(hor, [.13, .30, .30], west * .6); shal = mixA(shal, [.03, .17, .15], west * .7);
    hor = mixA(hor, [.30, .42, .56], icy * .6); shal = mixA(shal, [.09, .22, .30], icy * .7);
    hor = mixA(hor, [.24, .19, .38], wh * .6); shal = mixA(shal, [.08, .08, .22], wh * .7);
    hor = mixA(hor, [.18, .26, .46], east * .5);
    let fog = .00265; const mist = st.clear ? 0 : M.smooth(455, 560, n) * (1 - M.smooth(1000, 1100, n)); fog = M.lerp(fog, .0070, mist * (gm.mistK === undefined ? 1 : gm.mistK)); hor = mixA(hor, [.26, .32, .42], mist * .65);
    if (W.outside(c[0], c[2])) fog *= 1.8;
    if (gm.sky) fog = Math.min(fog, .0016); if (gm.lookDown) fog = .00062;
    const k = gm.envSnap ? 1 : 1 - Math.exp(-2.2 * dt); gm.envSnap = false;
    e.hor = mixA(e.hor, hor, k); e.zen = mixA(e.zen, zen, k); e.horMoon = mixA(e.horMoon, hm, k); e.deep = mixA(e.deep, deep, k); e.shal = mixA(e.shal, shal, k); e.fog = M.lerp(e.fog, fog, k);
    e.fill = M.damp(e.fill, .10 + .90 * p, 1.6, dt); e.moonI = .22 + .78 * e.fill; e.aur = M.damp(e.aur, M.smooth(.35, 1, p), 1, dt);
    e.path = M.damp(e.path, gm.calm ? .05 : p >= 1 ? 1 : 0, gm.calm ? 3 : .8, dt); e.glit = M.damp(e.glit === undefined ? 1 : e.glit, gm.calm ? .34 : 1, gm.calm ? 3 : 1.2, dt);      // さいごの一投のあいだは照り返しを静め、輪を見やすくする
    e.pulse = M.damp(e.pulse, 0, 1.2, dt); Sc.mist = mist;
  };

  Sc.hareGlow = 0;
  Sc.drawHare = function (h, t) {
    // h: {x,y,z,h,pose:{sq,lean,arm,ears,hop,crouch}, s}
    const p = h.pose, s = (h.s || 1) * 1.18, sq = p.sq || 0, sy = 1 - sq * .28, sx = 1 + sq * .16, base = M.trs(h.x, h.y, h.z, -h.h, 0, 0, s);
    const o = { key: 1, wake: 99, lant: [h.x, -90, h.z], r: 3, sway: 0 }, ad = (k, m) => R.add(me.hare[k], M.mul(base, m), o);
    const lean = p.lean || 0, by = p.up || 0;
    const body = M.trs(0, by, 0, 0, lean, 0, sx, sy, sx); ad('body', body); ad('scarf', body);
    R.add(me.hare.tail, M.mul(base, M.mul(body, M.trs(.14, .86, .26, .25 + Math.sin(t * 2.1) * .12, -.55 + (p.wind || 0) * .75 + Math.sin(t * 3.3) * .08, 0, .9))), Object.assign({}, o, { sway: 1 }));
    const hd = M.mul(body, M.trs(0, 1.06 + (p.hy || 0), -.13, p.look || 0, (p.nod || 0) - lean * .6, 0)); ad('head', hd);
    const e = p.ears || 0, tw = Math.sin(t * 1.3) > .96 ? Math.sin(t * 40) * .12 : 0;
    ad('ear', M.mul(hd, M.trs(-.13, .22, .04, 0, e, .16 + tw))); ad('ear', M.mul(hd, M.trs(.13, .22, .04, 0, e * .9 + .05, -.16)));
    const a = p.arm || 0; ad('paw', M.mul(body, M.trs(-.33, .66, -.2, 0, -.5 - (p.armL || 0), -.25))); ad('paw', M.mul(body, M.trs(.36, .70, -.16, 0, -.4 + a, .3 + Math.abs(a) * .25)));
    const f = p.foot || 0; ad('foot', M.trs(-.2, by * .6, -.08 + f * .3, 0, f, 0)); ad('foot', M.trs(.2, by * .6, -.08 + f * .3, 0, f, 0));
    if (h.hold) { const w = M.mul(M.mul(base, body), M.trs(.42, .62 - a * .05, -.3 + a * .32, 0, -.3 + a, .2, .62)); R.add(me.stone[h.hold], w, { key: 1, wake: 99, lant: o.lant, r: 2 }); if (p.charge) R.spr.add(w[12], w[13], w[14], .5 + p.charge * .9, 1, .92, .7, p.charge * .6, 0); }
  };
  Sc.drawStone = function (kind, x, y, z, h, spin, s) { R.add(me.stone[kind], M.trs(x, y, z, -h + spin, 0, 0, s || 1.25), { key: 1, wake: 99, lant: [x, -90, z], r: 2 }); };

  Sc.road = function (pts, gold, t, grow, far) {
    const e = R.cam.eye;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], d = Math.hypot(p[0] - e[0], p[1] - e[2]); if (!R.visible(p[0], 0, p[1], 3)) continue;
      const g = grow === undefined ? 1 : M.backOut(M.sat(grow - i)), c = gold ? [1, .80, .42] : [.56, .82, 1];
      if (g <= .01) continue;
      if (d < 130) R.lotus(p[0], .05 + Math.sin(t * 1.3 + i) * .03, p[1], .82 * M.smooth(130, 105, d) + .001, .8 * g, i * 1.7, .75, c[0], c[1], c[2]);
      R.spr.add(p[0], .5, p[1], (far ? gold ? 13 : 10 : 1.3 + Math.min(4, d * .012)) * g, c[0], c[1], c[2], .20 + .12 * Math.sin(t * 1.1 + i * .8) + M.smooth(80, 200, d) * .35, 0);
      if (far) R.spr.add(p[0], .5, p[1], 4 * g, 1, .97, .88, .85, 0);
    }
  };

  Sc.draw = function (gm, t, dt) {
    const st = gm.st, e = R.cam.eye, rnd = Math.random;
    for (const o of W.lands) {
      const q = Sc.landXf(o, st), l = lantPos(o), L = Sc.lanternWorld(o, st), wk = Sc.wakeR[o.id], tgt = (o.lamp ? st.lit[o.id] : st.touched[o.id]) || o.id === 'start' ? 60 : -9;
      if (tgt > 0 && wk < tgt) Sc.wakeR[o.id] = Math.min(tgt, Math.max(0, wk) + dt * (wk < 30 ? 13 : 40)); const w = Sc.wakeR[o.id], aw = w > 2;
      const m = q.h ? M.trs(q.x, q.y, q.z, -q.h) : M.trs(q.x, q.y, q.z), opt = { wake: w, lant: L, r: o.r + 8, sway: 1, edge: w > 0 && w < 40 ? 1.2 : 0, fade: gm.base === o.id && !gm.water && (gm.mode === 'aim' || gm.mode === 'flight') ? 5 : 0 };
      R.add(me.land[o.id], m, opt); const d = Math.hypot(q.x - e[0], q.z - e[2]);
      if (o.id === 'wheel') R.add(me.parts.wheel, M.trs(q.x + 6.4, 3.4, q.z - 4.4, 0, st.current ? -(gm.wheelA || 0) : .3, 0), Object.assign({}, opt, { r: 8, sway: 0 }));
      // 着いたあとは、ひげと口を水ぎわまで下げて、北の見通しをじゃましない
      if (o.id === 'nap') { const K = st.napAwake || Sc.nap ? Sc.finK === undefined ? .18 : Sc.finK : 1, mw = M.trs(q.x, q.y - (1 - K) * .5, q.z, -q.h, 0, 0, 1, K, 1); R.add(me.parts.napWhisk, mw, Object.assign({}, opt, { r: 60 })); if (Sc.napFace === undefined ? st.napAwake : Sc.napFace > .02) R.add(me.parts.napMouth, mw, Object.assign({}, opt, { wake: 99, key: .4, r: 40 })); }
      if (o.id === 'nap' && (st.napAwake || Sc.napFace)) { const f = Sc.napFace === undefined ? 1 : Sc.napFace; if (f > .02) R.add(me.parts.napFace, m, Object.assign({}, opt, { wake: 99, key: .4 })); if (Sc.nap || st.napAwake) { R.add(me.parts.napBody, m, Object.assign({}, opt, { r: 60 })); Sc.finK = M.damp(Sc.finK === undefined ? .18 : Sc.finK, Sc.nap ? 1 : .18, 1.6, dt); R.add(me.parts.napFin, M.trs(q.x, q.y + (1 - Sc.finK) * 1.7, q.z, -q.h, 0, 0, 1, Sc.finK, 1), Object.assign({}, opt, { r: 60 })); } }
      if (o.lamp || o.id === 'cape') {
        if (aw && o.lamp) {
          const fl = 1 + Math.sin(t * 7 + o.r) * .05 + Math.sin(t * 17.3) * .03; R.spr.add(L[0], L[1], L[2], 2.6 * fl, 1, .70, .34, .85, 0); R.spr.add(L[0], L[1], L[2], 9 + Math.min(16, d * .05), 1, .58, .26, .26, 0);
          R.dec.add(L[0], .05, L[2] + o.r * .75, o.r * 1.3, 1, .55, .24, .10, 1, 1.6);
          if (d < 90 && !gm.lowFx && rnd() < dt * 5) { const a = rnd() * M.TAU, r = rnd() * o.r; Fx.add({ x: q.x + Math.cos(a) * r, y: 1 + rnd() * 5, z: q.z + Math.sin(a) * r, vx: rnd() - .5, vy: .3 + rnd() * .4, vz: rnd() - .5, g: 0, life: 3 + rnd() * 2, size: .10 + rnd() * .1, col: o.look === 'ice' ? [.8, .95, 1] : [1, .86, .45], a: .8, k: 0, add: 0 }); }
        } else if (o.lamp) { const pl = .5 + .5 * Math.sin(t * 1.6 + o.e), bg = gm.mode === 'aim' ? 1 : .7; R.spr.add(L[0], L[1], L[2], 1.4 + d * .006, .50, .74, 1, (.35 + .35 * pl) * bg, 0); R.spr.add(L[0], L[1], L[2], 2.4 + d * .017, .42, .66, 1, (.14 + .22 * pl) * bg, 3); }
      }
      // 岸の泡
      if (d < 420 && !(o.id === 'nap' && Sc.nap)) R.dec.add(q.x, .03, q.z, o.r * 1.4, .55, .72, .88, .34, 7, .735, 0, o.r);
      // 住人
      const rk = o.look; if (me.res[rk] && o.lamp && d < 420) {
        const r = Md.residentAt(o), gx = q.x + r[0], gz = q.z + r[1], gy = q.y + Md.ground(o, r[0], r[1]) - .02, since = aw ? t - (Sc.resT[o.id] || -99) : 0, tk = gm.talker === o.id;
        let hop = 0, sq = 0; if (aw) { const ph = tk ? t * 2.6 : t * .5 + o.r; const s = Math.abs(Math.sin(ph * Math.PI)); hop = (tk ? .16 : .0) * s; sq = Math.sin(t * 1.8 + o.r) * .025 + (tk ? (1 - s) * .06 : 0); if (since < 1.2) { hop += Math.abs(Math.sin(since * 7.8)) * .7 * (1 - since / 1.2); } } else sq = .10 + Math.sin(t * .9 + o.r) * .02;
        const face = tk && gm.hare ? M.heading(gm.hare.x - gx, gm.hare.z - gz) : o.look === 'light' ? Math.PI * .8 : Math.PI + .35; R.add(me.res[rk], M.trs(gx, gy + hop, gz, -face, 0, 0, 1.12 * (1 + sq * .5), 1.12 * (1 - sq), 1.12 * (1 + sq * .5)), { wake: w, lant: L, r: 4, sway: 0, key: aw ? .35 : 0, edge: opt.edge });
        if (!aw && d < 70 && rnd() < dt * .8) Fx.add({ x: gx + .5, y: gy + 2.4, z: gz, vx: .25, vy: .55, vz: 0, g: 0, life: 2.2, size: .16, col: [.6, .75, 1], a: .5, k: 1, add: 0 });
      }
    }
    // 灯台の光
    if (Sc.wakeR.light > 20) { const o = W.byId.light, x = o.x - 1.5, y = 21.8, z = o.z - 2.5, a = t * .42; for (const k of [0, Math.PI]) { const dx = Math.cos(a + k), dz = Math.sin(a + k), nx = -dz, nz = dx, L = 190, w = 15, c0 = [1, .88, .6, .20], c1 = [1, .88, .6, 0]; R.rib.quad([x, y - .8, z], [x, y + .8, z], [x + dx * L, y - w * .5 - 6, z + dz * L], [x + dx * L, y + w * .5 - 6, z + dz * L], c0, c0, c1, c1); R.rib.quad([x - nx * .8, y, z - nz * .8], [x + nx * .8, y, z + nz * .8], [x + dx * L - nx * w * .5, y - 6, z + dz * L - nz * w * .5], [x + dx * L + nx * w * .5, y - 6, z + dz * L + nz * w * .5], c0, c0, c1, c1); } R.spr.add(x, y, z, 7, 1, .85, .55, .7, 0); }
    // 桜の花びら・釜の湯気
    if (Sc.wakeR.sakura > 10) { const o = W.byId.sakura, d = Math.hypot(o.x - e[0], o.z - e[2]); if (d < 170 && rnd() < dt * (gm.lowFx ? 5 : 16)) Fx.add({ x: o.x - 4 + (rnd() - .5) * 15, y: 7 + rnd() * 6, z: o.z - 4 + (rnd() - .5) * 13, vx: .8 + rnd(), vy: -.5, vz: rnd() - .3, g: .25, life: 5.5, size: .13, col: [.98, .74, .83], a: .95, k: 4, add: .9, spin: 2 + rnd() * 2 }); }
    if (Sc.wakeR.whirl > 10) { const o = W.byId.whirl; if (Math.hypot(o.x - e[0], o.z - e[2]) < 150 && rnd() < dt * 6) Fx.add({ x: o.x - 1 + (rnd() - .5) * 3, y: 5.5, z: o.z - 4 + (rnd() - .5) * 3, vx: .3, vy: 1.6, vz: 0, g: 0, life: 3.4, size: 1.2, grow: 1.6, col: [.6, .8, .8], a: .14, k: 2, add: .3 }); }

    // 鳥居
    for (const g of W.gates) { const got = gm.flight && gm.flight.gated[g.e + '_' + g.n]; R.add(me.parts.gate, M.trs(g.x, 0, g.z, -g.rad), { r: 9, wake: 60, lant: [g.x, got ? 6 : -60, g.z], sway: 0, far: 620, tint: got ? [1.5, 1.35, 1.1] : ONE }); }
    // 岩
    for (const r of W.rocks) if (!st.broken[r.i] && Math.hypot(r.x - e[0], r.z - e[2]) < 420) { R.add(me.parts.rocks[r.i % 3], M.trs(r.x, 0, r.z, r.i * 1.7, 0, 0, r.r, r.r * 1.0 + .3, r.r), { r: r.r + 1, sway: 0 }); if (Math.hypot(r.x - e[0], r.z - e[2]) < 200) R.dec.add(r.x, .03, r.z, r.r * 1.55, .55, .72, .88, .4, 7, .72, 0, r.i); }
    // はすの葉・葦・氷
    W.lilies.forEach((f, i) => R.add(me.pads[i], M.trs(f.x, 0, f.z), { r: f.r + 3, wake: 60, lant: [f.x, -60, f.z], sway: .4, far: 420, noRefl: true, tint: [.82, .95, .98] }));
    W.reeds.forEach((f, i) => R.add(me.reeds[i], M.trs(f.x, 0, f.z), { r: f.r + 3, wake: 60, lant: [f.x, -60, f.z], sway: 1, far: 420, tint: [.80, .92, 1] }));
    W.ices.forEach((f, i) => { const d = Math.hypot(f.x - e[0], f.z - e[2]); if (d < 420) { R.dec.add(f.x, .025, f.z, f.r * 1.04, .56, .80, .96, .72, 5); R.add(me.ices[i], M.trs(f.x, 0, f.z), { r: f.r, wake: 60, lant: [f.x, -60, f.z], sway: 0 }); } });
    // うず
    for (const w of W.whirls) if (Math.hypot(w.x - e[0], w.z - e[2]) < 380) { R.dec.add(w.x, .04, w.z, w.r, .55, .80, 1, .6, 4); R.dec.add(w.x, .045, w.z, w.r * .32, .01, .03, .08, .5, 1, .8); }
    // 流れ
    if (st.current) { const k = gm.currentK === undefined ? 1 : gm.currentK; for (const c of W.currents) for (let i = 2; i < c.s.length; i += 3) { const s = c.s[i], d = Math.hypot(s.x - e[0], s.z - e[2]); if (d > 330 || !R.visible(s.x, 0, s.z, 14)) continue; R.dec.add(s.x, .03, s.z, c.w * 1.15, .50, .86, 1, .52 * k * M.smooth(330, 240, d), 2, 0, 0, s.h); } }
    // 月のしずく
    for (const d of W.drops) { if (gm.flight && gm.flight.got[d.i]) continue; const q = Math.hypot(d.x - e[0], d.z - e[2]); if (q > 240 || !R.visible(d.x, 1, d.z, 3)) continue; const a = M.smooth(240, 150, q), y = d.y + Math.sin(t * 1.9 + d.i) * .16; R.spr.add(d.x, y, d.z, .30, 1, .97, .82, a, 1); R.spr.add(d.x, y, d.z, 1.3 + q * .006, 1, .84, .48, a * .75, 0); R.dec.add(d.x, .04, d.z, 1.2, 1, .84, .5, a * .22, 1, 1.4); }
    // 浮き灯籠
    for (const G of W.groups) {
      const up = st.grp[G.id]; if (up && Sc.rise[G.id] === undefined) continue; const rt = up ? t - Sc.rise[G.id] : 0; if (rt > 15) continue;
      for (const f of G.f) {
        const lit = st.fl[f.i], d = Math.hypot(f.x - e[0], f.z - e[2]); if (d > 430) continue; const k = up ? Math.max(0, rt - .5 - (f.i % 5) * .16) : 0, y = f.y + (up ? k * k * .55 + k * .8 : f.y ? Math.sin(t * .9 + f.i) * .25 : Math.sin(t * 1.4 + f.i) * .07), z = f.z - k * k * .9, x = f.x + Math.sin(t * .8 + f.i * 2) * k * .16, a = 1 - M.smooth(10, 15, rt), pl = .5 + .5 * Math.sin(t * 1.7 + f.i * .7);
        if (!R.visible(x, y, z, 4)) continue; R.add(f.y ? me.parts.floatSky : me.parts.float, M.trs(x, y, z, t * .12 + f.i, Math.sin(t * 1.1 + f.i) * .05, 0, 1.15), { r: 3, wake: lit ? 60 : -9, lant: [x, y + 1.2, z], sway: 0, far: 430 });
        if (lit) { R.spr.add(x, y + 1.15, z, 2.6 + d * .012, 1, .66, .32, .75 * a, 0); if (up) R.spr.add(x, y + 1.15, z, 6 + k, 1, .7, .4, .3 * a, 0); if (!up && !f.y) R.dec.add(x, .04, z, 4.5, 1, .6, .3, .34, 1, 1.4); } else { R.spr.add(x, y + 1.15, z, 2.1 + d * .005, .50, .74, 1, .34 + .26 * pl, 0); R.spr.add(x, y + 1.15, z, 1.5 + d * .008, .5, .74, 1, .10 + .2 * pl, 3); }
      }
    }
    // 道（これまでの蓮）
    if (gm.lookDown) { let a = 0; for (const r of gm.roads) { Sc.road(r.p, r.g, t, gm.roadK - a, true); a += r.p.length; } } else gm.roads.forEach(r => Sc.road(r.p, r.g, t));
    // もや
    if (!st.clear || Sc.mistOut > 0) { const k = st.clear ? Sc.mistOut : 1; for (let i = 0; i < 34; i++) { const a = (i * 47.3) % 720 - 360, n = 505 + ((i * 83.7) % 360), x = a + Math.sin(t * .05 + i) * 16, d = Math.hypot(x - e[0], -n - e[2]); if (d < 26 || d > 620) continue; R.spr.add(x, 7 + (i % 3) * 3, -n, 46, .30, .38, .50, .17 * k * M.smooth(26, 70, d), 2, .75, 0, -.55); } }
    // 水面近くの夜気
    if (!gm.lowFx && rnd() < dt * 3) { const a = gm.aimH || 0, r = 20 + rnd() * 60, s = (rnd() - .5) * 60; Fx.add({ x: e[0] + M.dirX(a) * r + M.dirX(a + 1.57) * s, y: .3 + rnd() * 2, z: e[2] + M.dirZ(a) * r + M.dirZ(a + 1.57) * s, vx: rnd() - .5, vy: .12, vz: rnd() - .5, g: 0, life: 4, size: .08, col: [.7, 1, .75], a: .55, k: 0, add: 0 }); }
  };
  const ONE = [1, 1, 1];
})(window);
