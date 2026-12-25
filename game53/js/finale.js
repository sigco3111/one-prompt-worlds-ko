/* 夜光図譜 — 終幕。くじらが灯した海を昇り、灯はそのまま夜空に写る（動きと描画） */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U, TAU = U.TAU;

  /** 海の場所 → 夜空の場所（深いところほど高い空へ写る） */
  const SKY = YZ.SKY = { y0: -640, h: 1960, at: (x, y) => [240 + x * .9, -640 - (y + 600) / 12800 * 1960], cx: 2400, cy: -1500 };
  const PLACE = { whale: [2420, -2330, .60], ribbon: [3560, -1690, 1], nautilus: [1130, -1560, .52], turtle: [3930, -1010, .56] };

  Object.assign(YZ.Sim.prototype, {
    startFinale() {
      const W = this.G.whale, R = this.G.ribbon; this.mode = 'cinema'; this.ride = null;
      W.path = U.polyline(U.spline([[W.x, W.y], [W.x + 380, W.y - 40], [3300, 10700], [2960, 9700], [2300, 8500], [2240, 7200], [2620, 5900], [2620, 4600], [2260, 3300], [2300, 2000], [2640, 800], [2560, -300], [2380, -1100], [2300, -1500]], 30));
      this.finale = { t: 0, s: 0, v: 0, tb: -1, phase: 0, keep: { x: W.hx, y: W.hy }, wave: W.y + 2000, order: 0, joinT: {}, hx: this.head.x, hy: this.head.y };
      for (const u of this.w.gulpers) if (u.state !== 'free') { u.state = 'lurk'; u.rest = 999; }
      this.emit('finale', { phase: 0 }); this.finalePhase(0);
    },
    floatFol(dt) {
      const F = this.finale, L = this.fol, n = L.length; F.land0 = F.land0 || this.t;
      L.forEach((f, i) => {
        if (f.lx === undefined) { const u = (i + .5) / n; let x = 250 + u * 4250 + (U.hash2(i, 5) - .5) * 60; if (x > 1660 && x < 2140) x += x < 1900 ? -470 : 500; f.lx = x; f.sx = f.x; f.sy = f.y; f.wait = U.hash2(i, 8) * 1.6; }
        const a = U.sat((this.t - F.land0 - f.wait) / 2.6), ox = f.x, oy = f.y; if (a < 1) { f.x = U.lerp(f.sx, f.lx, a); f.y = U.lerp(f.sy, YZ.SURFACE + 14, a * a) - Math.sin(a * Math.PI) * 260; f.ang = Math.atan2(f.y - oy, f.x - ox); }
        else { if (!f.dn) { f.dn = true; f.litT = this.t; this.emit('splash', { x: f.x, y: YZ.SURFACE, small: true }); } f.x = f.lx + 16 * Math.sin(this.t * .4 + i); f.y = YZ.SURFACE + 15 + 5 * Math.sin(this.t * 1.3 + i * .8); f.ang = U.dampAng(f.ang, f.lx < 2400 ? -.5 : -2.64, 2, dt); } f.sp = 60;
      });
    },
    finalePhase(p) { this.finale.phase = p; this.emit('finale', { phase: p }); },
    finaleStep(dt) {
      const F = this.finale, G = this.G, W = G.whale, h = this.head; F.t += dt; const T = F.t;
      if (F.phase === 0 && T > 4.6) this.finalePhase(1);
      if (F.phase === 1 && T > 9.4) { F.t2 = T; this.finalePhase(2); this.ribbonRise(); }
      // さいごの火をわたすと、ともしの提灯は消える。くじらが昇りはじめると、火は返ってくる
      h.out = F.phase === 0 ? U.smooth(1.0, 2.5, T) : F.phase === 1 ? 1 : 1 - U.smooth(1.2, 2.0, T - F.t2); if (F.phase >= 2 && !F.back && T - F.t2 > 1.35) { F.back = true; h.flare = 1.4; this.emit('fire-back', { x: h.x, y: h.y }); }
      /* くじら */
      if (F.phase >= 2 && F.tb < 0) { F.v = Math.min(880, F.v + 210 * dt); F.s += F.v * dt; const p = W.path.at(F.s); W.x = p.x; W.y = p.y; W.rot = U.dampAng(W.rot, U.clamp(p.ang, -1.32, .2), 1.15, dt); if (W.y < YZ.SURFACE - 160) { F.tb = 0; F.bx = W.x; F.by = W.y; F.br = W.rot; this.finalePhase(3); } }
      else if (F.tb >= 0) {
        F.tb += dt; const P = PLACE.whale, k = U.easeInOut(F.tb / 6.4), a = U.sat(F.tb / 6.4); W.x = U.lerp(F.bx, P[0], k); W.y = U.lerp(F.by, P[1], U.easeOut(a) * .55 + k * .45); W.rot = U.lerp(F.br, -.05, U.smooth(.1, 1, a)); W.sc = U.lerp(1, P[2], U.smooth(0, 1, a)); W.eng = U.smooth(8.4, 10.6, F.tb); W.alpha = 1 - .42 * U.smooth(9, 12, F.tb);
        if (F.phase === 3 && F.tb > 7.4) this.finalePhase(4); if (F.phase === 4 && F.tb > 14.6) this.finalePhase(5);
      }
      /* ともし：くじらの額 → 海面へ飛びおりて、空を見あげる */
      let tx, ty; const loc = (lx, ly) => { const s = W.sc || 1, c = Math.cos(W.rot) * s, n = Math.sin(W.rot) * s; return [W.x + lx * c - ly * n, W.y + lx * n + ly * c]; };
      const ox = h.x, oy = h.y;
      if (F.tb < 1.1) { const e = F.phase < 2 ? loc(YZ.WHALE.eye[0] + 40, YZ.WHALE.eye[1] - 190) : loc(1330, -452); tx = e[0]; ty = e[1]; const q = F.phase < 2 ? 1.6 : 7; h.x = U.damp(h.x, tx, q, dt); h.y = U.damp(h.y, ty, q, dt); F.jx = h.x; F.jy = h.y; }
      else { const a = U.sat((F.tb - 1.1) / 3.2), x1 = 2460, y1 = YZ.SURFACE + 12; h.x = U.lerp(F.jx, x1, a) + (a >= 1 ? 90 * Math.sin((F.tb - 4.3) * .35) : 0); h.y = U.lerp(F.jy, y1, a) - Math.sin(a * Math.PI) * 520 * (1 - a * .4) + (a >= 1 ? 5 * Math.sin(this.t * 1.6) : 0); if (a >= 1 && !F.land) { F.land = true; this.emit('splash', { x: h.x, y: YZ.SURFACE, big: false }); } }
      h.vx = (h.x - ox) / dt; h.vy = (h.y - oy) / dt; h.sp = Math.hypot(h.vx, h.vy); if (h.sp > 14) { h.ang = U.dampAng(h.ang, Math.atan2(h.vy, h.vx), 9, dt); if (Math.abs(h.vx) > 30) h.face = h.vx > 0 ? 1 : -1; } h.flare = Math.max(0, h.flare - dt * 1.2); this.trail.push(h.x, h.y);
      /* 灯した海が、くじらの通ったところから波になって光る */
      if (F.phase >= 2 && F.tb < 0) { const y = W.y - 700; if (y < F.wave) { let n = 0; for (const m of this.w.nodes) if (m.lit && m.y <= F.wave && m.y > y) { m.litT = this.t + Math.abs(m.x - W.x) / 5200; n++; } F.wave = y; if (n) this.emit('wave', { n, y }); } }
      /* 別れた魚たちと、ほかの巨きなものが合流する */
      for (let z = 2; z >= 0; z--) { const S = this.schools[z], g = z ? G.nautilus : G.turtle; if (S.length && F.phase === 2 && (z === 2 || W.y < g.hy + 1500)) { F.sp = (F.sp || 0) + dt * 26; while (F.sp >= 1 && S.length) { F.sp -= 1; const f = S.shift(), q = this.addFollower(f.type, f.x, f.y, f.ang, true); q.v = f.v; q.litT = this.t; this.emit('rejoin', { f: q }); } } }
      for (const key of ['turtle', 'nautilus']) {
        const g = G[key]; if (g.state === 'sleep') continue; const side = key === 'turtle' ? 1 : -1;
        if (F.joinT[key] === undefined) { if (F.phase >= 2 && W.y < g.hy + (key === 'turtle' ? 1500 : 1300)) { F.joinT[key] = 0; g.jx = g.x; g.jy = g.y; g.jv = 0; this.emit('join', { giant: g }); } else continue; }
        const j = F.joinT[key] += dt, fx = 2400 + side * 1650, fy = W.y + 420, P = PLACE[key];
        if (F.tb < 0 || F.tb < 1.2) { const k = 1 - Math.exp(-U.smooth(0, 2.4, j) * 2.2 * dt); g.x += (fx - g.x) * k; g.y += (Math.max(fy, YZ.SURFACE + 420) - g.y) * k; g.rot = U.damp(g.rot, key === 'turtle' ? -.42 : .12 * Math.sin(this.t), 1.2, dt); g.sx = g.x; g.sy = g.y; g.sr = g.rot; }
        else { const a = U.sat((F.tb - 1.2) / 6), k = U.easeInOut(a); g.x = U.lerp(g.sx, P[0], k); g.y = U.lerp(g.sy, P[1], k); g.rot = U.lerp(g.sr, 0, k); g.sc = U.lerp(1, P[2], k); g.eng = U.smooth(8.0, 10.2, F.tb); g.alpha = 1 - .42 * U.smooth(8.6, 11.6, F.tb); }
        this.attach(g, g.group.lamps);
      }
      const R = G.ribbon; if (R.rise) { const p = R.path.at(R.s), want = F.tb < 0 ? W.y - 620 : -4000, v = U.clamp(880 + (p.y - want) * 1.1, 160, F.tb < 0 ? 2300 : 1000); R.v = U.damp(R.v || 100, v, 2, dt); const left = R.path.len - R.s; R.s += Math.min(R.v, 30 + left * 1.4) * dt; R.eng = U.smooth(8.0, 10.2, F.tb); R.alpha = 1 - .42 * U.smooth(8.6, 11.6, F.tb); R.x = p.x; R.y = p.y; for (const l of R.group.lamps) { const q = YZ.RIB.at(R, l.d, this.t); l.x = q.x; l.y = q.y; } }
    },
    /** 帯は、いまの体の形から続く新しい道にのって、うねりながら昇る */
    ribbonRise() {
      const g = this.G.ribbon; if (g.state === 'sleep') return; const pts = []; for (let d = YZ.RIB.len + 160; d >= 0; d -= 90) { const p = g.path.at(g.s - d); pts.push([p.x, p.y]); }
      const h = g.path.at(g.s); let a = h.ang, x = h.x, yy = h.y; const side = Math.abs(U.angDiff(a, -Math.PI / 2)) > 2.6 ? (x > 2400 ? 1 : -1) : Math.sign(U.angDiff(a, -Math.PI / 2)) || 1;
      for (let i = 0; i < 40; i++) { const left = U.angDiff(a, -Math.PI / 2); if (Math.abs(left) < .2) break; a += (Math.abs(left) > 2.6 ? side : Math.sign(left)) * Math.min(Math.abs(left), .30); x = U.clamp(x + Math.cos(a) * 100, 420, 4380); yy += Math.sin(a) * 100; pts.push([x, yy]); }
      const x0 = x, y0 = yy;
      const top = -900; let y = y0 - 620, i = 0; while (y > top) { pts.push([2400 + 1500 * Math.sin(i * 1.45 + (x0 > 2400 ? 2.4 : -.7)), y]); y -= 760; i++; }
      const P = PLACE.ribbon; pts.push([4150, -1000], [4330, -1500], [3900, -1900], [3300, -1560], [2820, -1900]); g.path = U.polyline(U.spline(pts, 18)); g.s = 0; let L = 0; for (let k = 0; k < g.path.pts.length; k++) { if (U.dist(g.path.pts[k][0], g.path.pts[k][1], h.x, h.y) < 12) { L = g.path.s[k]; break; } } g.s = L; g.rise = true; g.state = 'cruise'; g.v = 300;
      const N = Math.ceil(g.path.len / 20) + 1, raw = new Float32Array(N); g.tw = new Float32Array(N); let sg = 1; for (let k = 0; k < N; k++) { const c = Math.cos(g.path.at(k * 20).ang); if (c > .25) sg = 1; else if (c < -.25) sg = -1; raw[k] = sg; } for (let k = 0; k < N; k++) { let s = 0, m = 0; for (let q = -6; q <= 6; q++) { s += raw[U.clamp(k + q, 0, N - 1)]; m++; } g.tw[k] = s / m; }
    },
    /** 記録のあと、灯した海へもどる */
    endFinale(z) {
      const G = this.G; this.finale = null; this.mode = 'play'; this.ended = true;
      for (const k of ['turtle', 'nautilus', 'whale']) { const g = G[k]; g.sc = 1; g.alpha = 1; g.eng = 0; g.rot = 0; g.x = g.hx; g.y = g.hy; g.t = 60; if (g.state !== 'sleep') g.state = 'awake'; }
      const R = G.ribbon; if (R.state !== 'sleep') { R.rise = false; R.alpha = 1; R.eng = 0; YZ.RIB.build(R); R.s = R.sLap0 + YZ.RIB.len + 200; R.state = 'cruise'; R.v = 95; }
      const E = YZ.ENTRY[z || 0], s = E ? { x: E[0], y: E[1] } : this.w.start, h = this.head; h.x = s.x; h.y = s.y; h.vx = h.vy = 0; h.out = 0; this.trail.reset(h.x, h.y, 0, 60); for (const f of this.fol) { f.x = h.x - 40; f.y = h.y; f.lx = undefined; f.dn = false; } this.zone = -1; this.chains = []; this.loose = [];
    }
  });

  YZ.installFinaleView = function (V, sim) {
    const WH = YZ.WHALE, loc = (g, lx, ly) => { const s = g.sc || 1, c = Math.cos(g.rot) * s, n = Math.sin(g.rot) * s; return [g.x + lx * c - ly * n, g.y + lx * n + ly * c]; };
    // 星座のかたち（それぞれの体の線をなぞる）
    const figs = { whale: [], turtle: [], nautilus: [], ribbon: [] };
    // 海の灯が みな もどったときだけ、まんなかに うかぶ「ともし」の星座
    figs.tomoshi = [[[-27, 2], [-21, -15], [-8, -24], [11, -25], [27, -15], [33, 2], [25, 16], [8, 25], [-10, 23], [-22, 14], [-27, 2]], [[-27, 2], [-43, -14], [-38, 1], [-42, 15], [-27, 2]], [[8, -25], [14, -44], [30, -55], [46, -48], [51, -36]], [[-3, 8], [-20, 16], [-4, 15]], [[16, -7]]]; const TS = { x: 2170, y: -1560, rot: -.1, sc: 4.7 };
    { const a = [], b = []; for (let i = 0; i <= 13; i++) { const s = .02 + .96 * i / 13; a.push(WH.P(s, 0)); b.push(WH.P(s, 1)); } figs.whale.push(a.concat([WH.P(1, .5)], b.reverse(), [a[0]]), [[-2120, -230], [-1990, -90], [-1730, 30], [-1990, 160], [-2110, 260]], [[640, 210], [330, 250], [30, 330], [-220, 420]], [WH.P(.985, .52), WH.P(.88, .57), WH.P(.80, .66)], [WH.eye]); }
    { const a = []; for (let i = 0; i <= 8; i++) a.push(YZ.TURTLE.P(Math.PI * i / 8, 1)); figs.turtle.push(a.concat([a[0]]), [[430, -90], [560, -140], [680, -110], [700, -60], [600, -20], [440, 10]], [[250, 40], [60, 60], [-140, 150]], [[-340, 40], [-450, 50], [-540, 90]]); const I = [.17, .39, .61, .83].map(u => YZ.TURTLE.P(Math.PI * u, .52)); figs.turtle.push(I, [YZ.TURTLE.P(.0, .72), I[0], YZ.TURTLE.P(Math.PI * 2 / 8, 1)], [YZ.TURTLE.P(Math.PI * 3 / 8, 1), I[1]], [I[2], YZ.TURTLE.P(Math.PI * 5 / 8, 1)], [YZ.TURTLE.P(Math.PI * 6 / 8, 1), I[3], YZ.TURTLE.P(Math.PI, .72)]); }
    { const a = []; for (let i = 0; i <= 30; i++) a.push(YZ.NAUT.at(i / 30 * 14)); figs.nautilus.push(a); for (let i = 0; i < 5; i++) figs.nautilus.push([[-560 + i * 62, 40], [-590 + i * 62 + (i - 2) * 22, 190], [-590 + i * 62 + (i - 2) * 50, 320]]); }
    const stars = { list: null };
    const start = () => { stars.list = sim.w.nodes.filter(n => n.lit).map(n => { const p = SKY.at(n.x, n.y); return { x: p[0] + (U.hash2(n.id, 3) - .5) * 60, y: p[1] + (U.hash2(n.id, 7) - .5) * 60, c: U.mix3(n.K.rgb, [1, 1, 1], .25), r: 5 + 7 * U.hash2(n.id, 1), t: U.sat(-(p[1] - SKY.y0) / SKY.h), ph: U.hash2(n.id, 9) * 9 }; });
      { const p = sim.progress(); stars.all = p.lit === p.all; } stars.cry = []; sim.crystals.forEach((c, i) => { const r = U.rng(c.seed + i * 17), x = r.range(260, 4540), y = r.range(-2620, -720), t = r(), q = r() * TAU; for (let j = 0, k = YZ.gemsFor(c.n); j < k; j++) { const d = j ? 40 + 19 * Math.sqrt(j) : 0, a = q + j * 2.4; stars.cry.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: j ? 11 + r() * 8 : 26 + Math.min(40, c.n), t: t + j * .025, rot: r() * TAU }); } }); }; // 集めた結晶は、ひとつのこらず星になる（ひと続きぶんが、ひとつの星団）

    const fig = (g, list, k, col) => { // k：0→1で線が伸びる
      let i = 0; for (const L of list) { const P = L.map(q => loc(g, q[0], q[1])); for (let j = 0; j < P.length; j++) { const u = U.sat(k * 1.6 - j / Math.max(6, P.length) * .6); if (u <= 0) continue; const tw = .75 + .25 * Math.sin(V.t * 2.1 + i * 1.7); V.glow(P[j][0], P[j][1], 46 * u, col, .55 * tw * u); V.glow(P[j][0], P[j][1], 15, [1, 1, 1], 1.1 * tw * u); if (j) V.seg(V.ln, P[j - 1][0], P[j - 1][1], U.lerp(P[j - 1][0], P[j][0], u), U.lerp(P[j - 1][1], P[j][1], u), 4.6, col, .42 * u, 0, 0, 1); i++; } }
    };
    /** わたす火・かえる火：提灯と くじらの目のあいだを、火の玉がゆく */
    const emberAt = (F, S) => {
      const W = S.G.whale, e = loc(W, WH.eye[0], WH.eye[1]), L = V.lan, go = F.phase === 0, u = go ? (F.t - .9) / 1.8 : F.phase === 2 ? (F.t - F.t2 - .15) / 1.2 : -1; if (u <= 0 || u >= 1) return null;
      const k = U.easeInOut(u), a = go ? [L.x, L.y] : e, b = go ? e : [L.x, L.y]; return [U.lerp(a[0], b[0], k), U.lerp(a[1], b[1], k) - Math.sin(Math.PI * k) * 90, u];
    };
    const ember = (F, S) => { const p = emberAt(F, S); if (!p) return; const s = 1 + .2 * Math.sin(V.t * 23); V.glow(p[0], p[1], 120 * s, YZ.GOLD, .55); V.glow(p[0], p[1], 40 * s, YZ.GOLD, 1.1); V.glow(p[0], p[1], 15, [1, 1, 1], 1.5); V.add(V.fx, p[0], p[1], 150 * s, 150 * s, V.t, [1, .86, .55], .8, 3); };
    const old = V.drawFx; V.drawFx = S => {
      old(S); const F = S.finale; if (F) ember(F, S); if (!F || F.tb < 0) return; const tb = F.tb, G = S.G; if (!stars.list) start();
      for (const s of stars.list) { const a = (tb - 5.2 - s.t * 4.2); if (a <= 0) continue; const b = Math.min(1, a / .5), f = Math.exp(-a * 2.4), tw = .7 + .3 * Math.sin(V.t * (1.3 + s.r * .1) + s.ph); V.glow(s.x, s.y, s.r * (3.4 + 7 * f), s.c, (.5 * tw + 1.1 * f) * b); V.glow(s.x, s.y, s.r * 1.25, [1, 1, 1], .8 * tw * b); }
      const ck = U.sat((tb - 8.2) / 2.6), C = { whale: [1, .8, .55], turtle: [1, .84, .5], nautilus: [1, .72, .78], ribbon: [.68, .82, 1] };
      if (ck > 0) { for (const k of ['whale', 'turtle', 'nautilus']) if (G[k].state !== 'sleep') fig(G[k], figs[k], ck, C[k]);
        const R = G.ribbon; if (R.state !== 'sleep') { const p = []; for (let d = 0; d <= 1870; d += 170) { const q = YZ.RIB.at(R, d + 60, S.t); p.push([q.x, q.y]); } const h = YZ.RIB.at(R, 0, S.t), fy = YZ.RIB.twist(R, R.s - 60) < 0 ? -1 : 1, q = (x, y) => [h.x + x * Math.cos(h.ang) - y * fy * Math.sin(h.ang), h.y + x * Math.sin(h.ang) + y * fy * Math.cos(h.ang)]; fig({ x: 0, y: 0, rot: 0, sc: 1 }, [[q(52, 6)].concat(p), [q(-28, -52), q(-66, -118), q(-112, -172)], [q(-46, -46), q(-108, -98)]], ck, C.ribbon); } }
      const tk = stars.all ? U.sat((tb - 11) / 2.2) : 0; if (tk > 0) { fig(TS, figs.tomoshi, tk, [1, .84, .5]); const q = loc(TS, 52, -31), a = U.smooth(.7, 1, tk), tw = .85 + .15 * Math.sin(V.t * 2.6); V.glow(q[0], q[1], 190 * a, YZ.GOLD, .5 * a * tw); V.glow(q[0], q[1], 44 * a, [1, .97, .86], 1.3 * a); V.add(V.fx, q[0], q[1], 190 * a, 190 * a, .4, [1, .9, .62], .9 * a * tw, 3); }
      for (const c of stars.cry) { const a = tb - 9.6 - c.t * 2.4; if (a <= 0) continue; const s = U.easeOutBack(a / .7), tw = .8 + .2 * Math.sin(V.t * 1.7 + c.rot * 5); V.add(V.fx, c.x, c.y, c.r * 2.4 * s, c.r * 2.4 * s, c.rot + V.t * .06, [1, .95, .82], .75 * tw, 5, 1, .05, .8); V.add(V.fx, c.x, c.y, c.r * 5 * s, c.r * 5 * s, .4, [1, .9, .7], .55 * tw, 3); }
    };
    const oldL = V.extraLight; V.extraLight = S => { oldL(S); const F = S.finale; if (F && F.phase >= 2) { const W = S.G.whale; for (let i = 0; i < 5; i++) { const p = loc(W, U.lerp(-1500, 1600, i / 4), 0); V.light(p[0], p[1], 1100, [.75, .68, 1], .26 * (W.alpha === undefined ? 1 : W.alpha)); } } };
    /** カメラと場の明るさ */
    V.finaleTick = (dt, S) => {
      const F = S.finale; if (!F) { V.script = null; return; } const W = S.G.whale, T = F.t, e = loc(W, WH.eye[0], WH.eye[1]); let sc;
      if (F.phase === 0) sc = { x: e[0] + 20, y: e[1] - 60, z: 1.02, k: 1.5, kz: .9 };
      else if (F.phase === 1) sc = { x: W.x + 60, y: W.y - 60, z: .37, k: 1.1, kz: .85 };
      else if (F.tb < 0) sc = { x: U.lerp(W.x, 2400, .55), y: W.y + Math.sin(W.rot) * 300 - 120, z: .285, k: 2.3, kz: .7 };
      else { const k = U.smooth(1.2, 7, F.tb), wide = Math.min(.36, V.W / (V.H / YZ.BASE_H) / 4760); sc = { x: 2400, y: U.lerp(Math.max(W.y + 200, -900), SKY.cy, k), z: U.lerp(.30, wide, k), k: 1.6, kz: .8 }; }
      const p = emberAt(F, S); if (p && Math.random() < dt * 70) V.addFx({ k: 'mote', x: p[0], y: p[1], vx: (Math.random() - .5) * 90, vy: (Math.random() - .5) * 90 + 20, life: .5 + Math.random() * .7, col: YZ.GOLD, r: 6 + Math.random() * 6 });
      V.script = sc; V.free = true; V.ghost = U.damp(V.ghost, F.phase >= 2 && F.tb < 3 ? 1 : 0, 1.4, dt); const P = V.whalePose; P.tail = U.damp(P.tail, F.tb > 5 ? 0 : F.phase >= 2 ? 78 : F.phase === 1 ? 26 : 0, .8, dt); P.calm = U.smooth(4.6, 7.4, F.tb); P.tailSp = F.phase >= 2 ? .62 : .4; P.flip = U.damp(P.flip, F.tb > 5 ? .02 : F.phase >= 1 ? .22 : .04, .8, dt);
    };
    V.finaleEvent = (e, S) => {
      if (e.e === 'finale') { if (e.phase === 0) { stars.list = null; V.shake = 1; } if (e.phase === 3) { const W = S.G.whale; V.white = .16 * V.flashK; for (let i = 0; i < 90; i++) { const x = W.x + (Math.random() - .5) * 1500, v = 500 + Math.random() * 900; V.addFx({ k: 'mote', x, y: YZ.SURFACE, vx: (x - W.x) * .5 + (Math.random() - .5) * 200, vy: -v, life: 1.4 + Math.random() * 1.8, col: [.75, .92, 1], r: 16 + Math.random() * 26 }); } for (let i = 0; i < 4; i++) V.addFx({ k: 'ripple', x: W.x, y: YZ.SURFACE + 6, r: 1100 + i * 520, life: 2.2 + i * .5, col: [.7, .92, 1], a: .9 - i * .15 }); for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, x = W.x + s * (330 + Math.random() * 260), v = 700 + Math.random() * 1000; V.addFx({ k: 'mote', x, y: YZ.SURFACE, vx: s * (120 + Math.random() * 420), vy: -v, life: 1.2 + Math.random() * 1.6, col: [.82, .95, 1], r: 14 + Math.random() * 34 }); } } }
      if (e.e === 'splash') { const n = e.small ? 5 : 22; V.burst(e.x, e.y, [.75, .92, 1], n, e.small ? 190 : 420, { life: 1.2, r: e.small ? 9 : 14 }); }
    };
    V.finaleReset = () => { V.script = null; V.free = false; V.ghost = 0; V.white = 0; V.whalePose.tail = 0; V.whalePose.calm = 0; V.whalePose.flip = .04; stars.list = null; V.cam.x = S0().x; V.cam.y = S0().y; V.cam.z = 1; V.ax = V.ay = 0; }; const S0 = () => sim.head;
  };
})(typeof window !== 'undefined' ? window : globalThis);
