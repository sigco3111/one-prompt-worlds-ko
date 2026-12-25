/* 夜光図譜 — 巨きなもの・フクロウナギ・帯に乗る旅（描画なし） */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U, TAU = U.TAU;

  const KEEP = 10;          // 次の海へついてくる魚の数（のこりは巨きなもののそばに残り、終幕で合流する。くらげと いかは みんな ついてくる）
  const RIB = YZ.RIB = { len: 1870, sc: .7 };

  /* ---------- 帯をひくものの通り道：眠る柱 → 旋回 → 出口で待つ → 下り道 → 谷の上を巡る ---------- */
  RIB.build = function (g) {
    const pts = []; for (let y = g.y1; y > g.y0 + 20; y -= 60) pts.push([g.hx, y]);
    const mark = {};
    const put = (k, a) => { for (const q of a) pts.push([q[0], q[1]]); mark[k] = pts.length - 1; };
    put('head', [[g.hx, g.y0]]);
    put('wait', [[g.hx + 24, g.y0 - 130], [g.hx + 150, g.y0 - 230], [g.hx + 290, g.y0 - 130], [2790, 7000], [2800, 7600], [2700, 8150], [2500, 8520], [2340, 8700], [2300, 8800]]);
    put('end', YZ.RIDE_PATH);
    const lap = []; for (let i = 0; i <= 24; i++) { const a = Math.PI + .9 + i / 24 * TAU; lap.push([2480 + 1560 * Math.cos(a), 10620 + 100 * Math.sin(a)]); }
    put('lap0', [lap[0]]); put('lap1', lap.slice(1));
    // 節の位置を距離に直しながら滑らかにする
    const sm = U.spline(pts, 14), pl = g.path = U.polyline(sm), at = i => { const p = pts[i]; let b = 0, bd = 1e9; const lo = at.from || 0; for (let k = lo; k < sm.length; k++) { const d = U.dist(sm[k][0], sm[k][1], p[0], p[1]); if (d < bd - 1e-6) { bd = d; b = k; } if (d < 1) break; } at.from = b; return pl.s[b]; };
    g.sHead = at(mark.head); g.sWait = at(mark.wait); g.sEnd = at(mark.end); g.sLap0 = at(mark.lap0); g.sLap1 = pl.len;
    // 帯のねじれ：背びれがいつも上を向くよう、縦の区間で裏返る
    const N = Math.ceil(pl.len / 20) + 1, raw = new Float32Array(N), tw = g.tw = new Float32Array(N); let sg = 1;
    for (let i = 0; i < N; i++) { const c = Math.cos(pl.at(i * 20).ang); if (i * 20 > g.sHead + 60) { if (c > .3) sg = 1; else if (c < -.3) sg = -1; } raw[i] = sg; }
    for (let i = 0; i < N; i++) { let s = 0, n = 0; for (let k = -6; k <= 6; k++) { const j = U.clamp(i + k, 0, N - 1); s += raw[j]; n++; } tw[i] = s / n; }
    g.s = g.sHead;
  };
  RIB.twist = (g, s) => { const T = g.tw, f = U.clamp(s / 20, 0, T.length - 1.01), i = f | 0; return T[i] + (T[i + 1] - T[i]) * (f - i); };
  /** 頭から d だけうしろの、体の位置 */
  RIB.at = (g, d, t) => {
    const p = g.path.at(g.s - d), k = d / RIB.len, sl = g.state === 'sleep', am = sl ? 7 : 8 + 26 * k, o = am * Math.sin(d / 175 - t * (sl ? .7 : 2.4));
    return { x: p.x - Math.sin(p.ang) * o, y: p.y + Math.cos(p.ang) * o, ang: p.ang + (am / 175) * Math.cos(d / 175 - t * (sl ? .7 : 2.4)) * -1 };
  };

  const BEAST = {
    setupBeasts() {
      const w = this.w; this.G = {}; this.schools = [[], [], []]; this.ride = null; this.power = 0; this.partial = 0; this.extra = [];
      for (const g of w.giants) { g.state = 'sleep'; g.t = 0; g.partT = {}; this.G[g.key] = g; for (const l of g.group.lamps) { l.ox = l.x - g.hx; l.oy = l.y - g.hy; } if (g.parts) for (const q of g.parts.concat(g.round)) for (const l of q.lamps) { l.ox = l.x - g.hx; l.oy = l.y - g.hy; } }
      const R = this.G.ribbon; RIB.build(R); R.group.lamps.forEach(l => { l.d = l.ly - R.y0; });
      this.G.whale.group.locked = this.G.whale.round.locked = true;
      for (const u of w.gulpers) {
        const K = YZ.KINDS.gulper;
        Object.assign(u, { key: this.nextKey++, gulper: true, kind: 'gulper', K, hx: u.x, hy: u.y, r: K.r, hit: 74, delay: K.delay, dyn: true, lit: false, litT: -99, state: 'lurk', t: 0, rest: 1.5, mouth: 0, ang: 0, vx: 0, vy: 0, ph: this.extra.length * 2.1, pre: 0,
          b0: u.belly.slice(), belly: u.belly.map(t => ({ type: t, v: 0 })), zone: YZ.zoneAt(u.y), onLight: s => s.tickle(u) });
        this.extra.push(u);
      }
    },

    beasts(dt) {
      const G = this.G;
      this.turtle(G.turtle, dt); this.nautilus(G.nautilus, dt); this.ribbon(G.ribbon, dt); this.whale(G.whale, dt);
      for (const u of this.w.gulpers) this.gulper(u, dt);
      this.schoolsMove(dt);
    },
    attach(g, lamps) { const q = g.sc || 1, c = Math.cos(g.rot) * q, s = Math.sin(g.rot) * q; for (const l of lamps) { l.x = g.x + l.ox * c - l.oy * s; l.y = g.y + l.ox * s + l.oy * c; } },

    turtle(g, dt) {
      g.t += dt; const T = g.t; if (this.finale && this.finale.joinT.turtle !== undefined) return;
      if (g.state === 'sleep') { g.y = g.hy + 2.5 * Math.sin(this.t * .55); return; }
      const k = U.smooth(2.4, 13, T), hx = 3130 + 170 * Math.sin(T * .09), hy = 1430 + 90 * Math.sin(T * .16);
      g.x = U.lerp(g.hx, hx, k); g.y = U.lerp(g.hy, hy, k) + 5 * Math.sin(this.t * .6); g.rot = -.13 * Math.sin(Math.PI * k) + .03 * Math.sin(T * .21) * k; this.attach(g, g.group.lamps);
    },
    nautilus(g, dt) {
      g.t += dt; if (this.finale && this.finale.joinT.nautilus !== undefined) return; const k = g.state === 'sleep' ? 0 : U.smooth(3, 7, g.t);
      g.rot = (.012 + .06 * k) * Math.sin(this.t * (.35 + .1 * k)); g.y = g.hy + (4 + 26 * k) * Math.sin(this.t * .45); g.x = g.hx + 22 * k * Math.sin(this.t * .27); this.attach(g, g.group.lamps);
    },
    ribbon(g, dt) {
      g.t += dt; if (g.rise) return;
      if (g.state === 'wake' && g.t > 3.4) { g.state = 'go'; g.t = 0; g.v = 0; }
      if (g.state === 'go') { g.v = Math.min(620, g.v + 260 * dt); const left = g.sWait - g.s; g.s += Math.min(g.v, 40 + left * 1.5) * dt; if (left < 3) { g.state = 'wait'; g.t = 0; } }
      else if (g.state === 'wait') {
        // 乗るのは、かしらのそばで灯したとき。門をくぐって先へ進んだときも、帯がすくいあげる（知らないうちに 次の海へ運ばれないように、案内を先に出す）
        const p = RIB.at(g, 40, this.t), h = this.head, d = U.dist(p.x, p.y, h.x, h.y), ok = this.mode === 'play' && g.t > .4, near = ok && d < YZ.TUNE.board; if (!near || !g.near) g.fN = this.fires; g.near = near;
        if (ok && ((near && this.fires > g.fN) || (h.y > 8915 && d < 900))) { g.near = false; g.state = 'ride'; g.t = 0; g.v = 0; this.ride = { g, t: 0, ox: 0, oy: 0 }; this.emit('ride', { giant: g }); }
      } else if (g.state === 'ride') { // 長いひと続きが前へ走ったら、帯もその光にのって速くなる
        if (this.chains.some(c => c.fresh >= 40)) g.surge = 3.6; g.surge = Math.max(0, (g.surge || 0) - dt); const vm = 470 + 230 * U.smooth(0, 1, g.surge); g.v = g.v > vm ? U.damp(g.v, vm, 1.4, dt) : Math.min(vm, g.v + 250 * dt); g.s += g.v * dt; if (g.s >= g.sEnd) this.endRide(); }
      else if (g.state === 'cruise') { if (g.bye > 0) { g.bye = Math.max(this.chains.length && g.t < 3.2 ? .01 : 0, g.bye - dt); if (!g.bye) this.leave(2); } g.v = U.damp(g.v || 0, 95, .8, dt); g.s += g.v * dt; if (g.s - RIB.len > g.sLap1 - 40) g.s -= g.sLap1 - g.sLap0; }
      for (const l of g.group.lamps) { const p = RIB.at(g, l.d, this.t); l.x = p.x; l.y = p.y; }
      const h = RIB.at(g, 0, this.t); g.x = g.state === 'sleep' ? g.hx : h.x; g.y = g.state === 'sleep' ? g.hy : h.y;
    },
    endRide() { const g = this.G.ribbon, h = this.head; this.ride = null; g.state = 'cruise'; g.t = 0; const p = g.path.at(g.sEnd); h.vx = Math.cos(p.ang) * 420; h.vy = Math.sin(p.ang) * 420; this.emit('ride-end', { giant: g }); g.bye = 1.1; },
    /** 帯に乗っているあいだ：背びれの前にすわり、少しだけ寄り道できる */
    moveRide(dt) {
      const h = this.head, R = this.ride, g = R.g, I = this.input; R.t += dt;
      const p = RIB.at(g, 150, this.t), tw = RIB.twist(g, g.s - 150), bx = p.x + Math.sin(p.ang) * tw * 66, by = p.y - Math.cos(p.ang) * tw * 66;
      let ox = 0, oy = 0; if (I.kx || I.ky) { const l = Math.hypot(I.kx, I.ky); ox = I.kx / l * 130; oy = I.ky / l * 130; } else if (I.has) { const dx = I.mx - bx, dy = I.my - by, l = Math.hypot(dx, dy) || 1, m = 130 * U.smooth(30, 330, l); ox = dx / l * m; oy = dy / l * m; }
      R.ox = U.damp(R.ox, ox, 4, dt); R.oy = U.damp(R.oy, oy, 4, dt);
      const k = 1 - Math.exp(-(3 + 16 * U.sat(R.t / 1.2)) * dt), px = h.x, py = h.y; h.x += (bx + R.ox - h.x) * k; h.y += (by + R.oy - h.y) * k;
      const s = this.w.sd(h.x, h.y); if (s < 24) { const q = this.w.grad(h.x, h.y); h.x += q.x * (24 - s); h.y += q.y * (24 - s); }
      h.vx = (h.x - px) / Math.max(dt, 1e-4); h.vy = (h.y - py) / Math.max(dt, 1e-4); h.sp = Math.hypot(h.vx, h.vy); if (h.sp > 14) { h.ang = U.dampAng(h.ang, Math.atan2(h.vy, h.vx), 9, dt); if (Math.abs(h.vx) > 60) h.face = h.vx > 0 ? 1 : -1; }
      h.flare = Math.max(0, h.flare - dt * 1.6); this.idle = 0; this.trail.push(h.x, h.y);
    },
    whale(g, dt) {
      g.t += dt; if (this.finale) return;
      g.y = g.hy + 5 * Math.sin(this.t * .38); for (const q of g.parts) this.attach(g, q.lamps); this.attach(g, g.round.lamps); this.attach(g, g.group.lamps);
      const q = g.round; if (q.done && g.group.locked && (g.eyeT -= dt) <= 0) { g.group.locked = false; this.emit('heart', { giant: g }); }
      if (q.locked || q.done) return; // めぐりの灯：鼓動が打つ。燃えつきてしまったら、つぎからは少し長くもつ（かならず越えられるように）
      if ((g.bt = (g.bt || 0) - dt) <= 0) { g.bt = 1.9; this.emit('beat', { giant: g }); }
      const on = q.lamps.filter(l => l.litUntil > this.t).length; g.rD = on ? (g.rD || 0) + dt : 0; // いどんでいる秒数。灯をつなぎ続けているのに そろわないときも、しくじりと同じに数える
      if ((!on && (g.rOn || 0) > 1 && this.fires > (g.rF || 0) && (g.rOn > 2 || this.t - (g.rT || 0) > 15)) || g.rD > 24) { g.rD = 0; q.tries++; q.hold = Math.min(q.hold0 + 8, q.hold0 + 2 * q.tries); this.emit('round-miss', { group: q, tries: q.tries, best: g.rOn }); } g.rOn = on ? Math.max(on, g.rOn || 0) : 0;
    },

    /* ---------- 紋の灯がそろった ---------- */
    onGroup(q) {
      const G = this.G, W = G.whale, F = this.w.fossils.find(f => f.group === q);
      if (F) { F.t0 = this.t; this.known[F.key] = true; this.emit('fossil', { f: F }); return; }
      for (const k of ['turtle', 'nautilus', 'ribbon']) if (G[k].group === q) { this.wake(G[k]); return; }
      const i = W.parts.indexOf(q);
      if (i >= 0) { W.partT[i] = this.t; const left = W.parts.filter(p => !p.done).length; this.emit('part', { giant: W, i, left }); if (!left) { W.round.locked = false; W.rOn = 0; W.rF = this.fires; W.rT = this.t; W.bt = 1; this.emit('round', { giant: W }); } return; }
      if (q === W.round) { W.eyeT = 2.8; this.emit('round-done', { giant: W }); return; } // さいごの紋は ひと呼吸おいて（同じひと続きで、そのまま結末へ入ってしまわないように）
      if (q === W.group) { this.wake(W); if (this.startFinale) this.startFinale(); }
    },
    wake(g) {
      g.state = 'wake'; g.t = 0; this.known[g.key] = true; this.power++; this.setPower(); this.emit('wake', { giant: g });
    },
    setPower() { this.head.r = YZ.KINDS.anko.r + 20 * this.power; },

    /** 眠る亀は島なので、通りぬけられない */
    solids(o, R) {
      const g = this.G && this.G.turtle; if (!g || (g.state !== 'sleep' && g.t > 2.5)) return;
      const rx = g.solid.rx + R, ry = g.solid.ry + R, dx = (o.x - g.x) / rx, dy = (o.y - g.y) / ry, k = Math.hypot(dx, dy); if (k >= 1 || k < 1e-4) return;
      const nx0 = dx / rx, ny0 = dy / ry, l = Math.hypot(nx0, ny0) || 1, nx = nx0 / l, ny = ny0 / l, ex = g.x + dx / k * rx, ey = g.y + dy / k * ry; o.x = ex; o.y = ey; const vn = o.vx * nx + o.vy * ny; if (vn < 0) { o.vx -= nx * vn; o.vy -= ny * vn; }
    },

    /* ---------- フクロウナギ ---------- */
    gulper(u, dt) {
      u.t += dt; const mouthAt = () => { const f = Math.cos(u.ang) < 0 ? -1 : 1; return { x: u.x + Math.cos(u.ang) * 92, y: u.y + Math.sin(u.ang) * 92 + 34 * f * 0 + 30 }; };
      let tx = 0, ty = 0, open = 0;
      if (u.state === 'lurk' || u.state === 'free') {
        const gx = u.hx + 130 * Math.sin(this.t * .31 + u.ph), gy = u.hy + 60 * Math.sin(this.t * .47 + u.ph * 2); tx = (gx - u.x) * .9; ty = (gy - u.y) * .9; open = .12 + .06 * Math.sin(this.t * 1.1 + u.ph);
        const f = tx > 6 ? 0 : tx < -6 ? Math.PI : (Math.cos(u.ang) < 0 ? Math.PI : 0); u.ang = U.dampAng(u.ang, f + U.clamp(ty * .004, -.3, .3) * (Math.cos(f) < 0 ? -1 : 1), 2.4, dt);
        if (u.state === 'lurk') { u.rest -= dt; if (u.rest <= 0 && this.mode === 'play' && !this.ride) { let b = null, bd = 400; for (const f2 of this.fol) { const d = U.dist(f2.x, f2.y, u.x, u.y); if (d < bd && !f2.far && this.w.sd(f2.x, f2.y) > 30) { bd = d; b = f2; } } if (b) { u.state = 'aim'; u.t = 0; u.target = b; this.emit('gulp-aim', { u }); } } }
      } else if (u.state === 'aim') {
        const f = u.target; open = U.smooth(0, .6, u.t); u.ang = U.dampAng(u.ang, Math.atan2(f.y - u.y, f.x - u.x), 6, dt); tx = -Math.cos(u.ang) * 60; ty = -Math.sin(u.ang) * 60;
        if (u.t > .95) { u.state = 'lunge'; u.t = 0; u.dx = Math.cos(u.ang); u.dy = Math.sin(u.ang); u.ate = 0; this.emit('gulp-lunge', { u }); }
      } else if (u.state === 'lunge') {
        open = 1; const v = 760 * (1 - u.t / .8); tx = u.dx * v; ty = u.dy * v; u.vx = tx; u.vy = ty; const m = mouthAt();
        for (let i = this.fol.length - 1; i >= 0 && u.ate < 4; i--) { const f = this.fol[i]; if (U.dist(f.x, f.y, m.x, m.y) < 84) { this.fol.splice(i, 1); u.belly.push({ type: f.type, v: f.v }); u.ate++; this.emit('gulped', { u, f }); } }
        if (u.t > .7 || this.w.sd(u.x + u.dx * 110, u.y + u.dy * 110) < 20) { u.state = 'chew'; u.t = 0; if (u.ate) { this.arrange(); this.emit('ate', { u, n: u.ate }); } }
      } else if (u.state === 'chew') { open = .5 * Math.max(0, 1 - u.t * 2.4) + .1 * Math.abs(Math.sin(u.t * 9)) * (u.ate ? 1 : 0); if (u.t > 1.3) { u.state = 'lurk'; u.t = 0; u.rest = 7; } }
      else if (u.state === 'laugh') { open = .75 + .25 * Math.sin(u.t * 22); tx = 60 * Math.sin(u.t * 17); ty = 46 * Math.cos(u.t * 13); while (u.belly.length && u.t > .25 + u.out * .13) { const b = u.belly.shift(), m = mouthAt(), f = this.addFollower(b.type, m.x, m.y, u.ang); f.hold = .35; f.spit = true; this.emit('spat', { u, f }); u.out++; } if (u.t > 1.9 && !u.belly.length) { u.state = 'free'; u.t = 0; } }
      const k = 1 - Math.exp(-(u.state === 'lunge' ? 30 : 3) * dt); u.vx += (tx - u.vx) * k; u.vy += (ty - u.vy) * k; u.x += u.vx * dt; u.y += u.vy * dt;
      const s = this.w.sd(u.x, u.y); if (s < 90) { const q = this.w.grad(u.x, u.y); u.x += q.x * Math.min(90 - s, 200 * dt); u.y += q.y * Math.min(90 - s, 200 * dt); }
      u.mouth = U.damp(u.mouth, open, 14, dt);
    },
    tickle(u) {
      if (u.state === 'free' || u.state === 'laugh') return; u.state = 'laugh'; u.t = 0; u.out = 0; this.emit('tickle', { u, n: u.belly.length });
    },

    /* ---------- 沈んだ客船：窓がぜんぶ灯ると、汽笛が鳴る ---------- */
    shipLight() { const S = this.w.ships[0]; if (S.awake) return; const L = this.w.nodes.filter(n => n.ship), a = L.filter(n => n.lit).length; if (a === L.length) { S.awake = true; S.t0 = this.t; this.known.ship = true; this.emit('ship', { ship: S }); } },

    /* ---------- 巨きなもののそばに残る魚たち ---------- */
    onZone(z, first) { if (first && z > 0 && !this.ride) this.leave(z - 1); }, // 四の海へは、帯に乗らずに自分で泳いで着くこともできる
    /** 先頭の10匹（と、くらげ・いか）を連れて先へ。k0＝0:亀のそば 1:貝のそば 2:帯の背（谷では、また短い列で 形を考えて灯す） */
    leave(k0) {
      if (k0 === 2 && this.schools[2].length) return; const keep = [], go = []; let n = 0;
      for (const f of this.fol) { if (f.type !== 'fish' || n < KEEP) { keep.push(f); if (f.type === 'fish') n++; } else go.push(f); }
      if (go.length < 3) return; this.fol = keep; this.arrange();
      for (const f of go) this.schools[k0].push({ type: f.type, K: f.K, x: f.x, y: f.y, ang: f.ang, v: f.v, ph: f.ph, litT: f.litT });
      // 別れぎわに灯をわけてくれる：群れの数だけの「ひと続き」として、結晶が実る
      const n0 = go.length, k = YZ.gemsFor(n0), kinds = { fish: n0 }; if (k) { this.crystals.push({ seed: (n0 * 7919 + (k0 + 1) * 104729) >>> 0, n: n0, zone: k0, kinds }); for (let i = 0; i < k; i++) { const f = go[Math.floor((i + .5) * n0 / k)]; this.loose.push({ x: f.x, y: f.y, t: -.35 - .12 * i, i: i + 1, k, n: n0 }); } }
      this.emit('farewell', { n: n0, zone: k0, gems: k });
    },
    schoolsMove(dt) {
      for (let z = 0; z < 2; z++) {
        const S = this.schools[z], g = z ? this.G.nautilus : this.G.turtle, n = S.length;
        for (let i = 0; i < n; i++) { const f = S[i], a = this.t * .22 + i / n * TAU + Math.floor(i / 12) * .1, r = (z ? 760 : 660) + 60 * Math.sin(i * 2.1 + this.t * .3), tx = g.x + Math.cos(a) * r, ty = g.y - 40 + Math.sin(a) * r * .62, dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(d * 2, 330); f.x += dx / d * sp * dt; f.y += dy / d * sp * dt; f.ang = U.dampAng(f.ang, d > 60 ? Math.atan2(dy, dx) : a + Math.PI / 2, 4, dt); }
      }
      // 帯の背の魚たち：体にそって、両がわを いっしょに泳ぐ
      const S = this.schools[2], R = this.G.ribbon; for (let i = 0; i < S.length; i++) { const f = S[i], p = RIB.at(R, 150 + i * 197 % (RIB.len - 330), this.t), o = (i % 2 ? 1 : -1) * (80 + 30 * Math.sin(i * 2.1 + this.t * .5)), dx = p.x - Math.sin(p.ang) * o - f.x, dy = p.y + Math.cos(p.ang) * o - f.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(d * 2.2, 330 + (R.v || 0) * 1.3); f.x += dx / d * sp * dt; f.y += dy / d * sp * dt; f.ang = U.dampAng(f.ang, d > 90 ? Math.atan2(dy, dx) : p.ang, 4, dt); }
    }
  };
  Object.assign(YZ.Sim.prototype, BEAST);
})(typeof window !== 'undefined' ? window : globalThis);
