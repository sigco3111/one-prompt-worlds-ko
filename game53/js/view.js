/* 夜光図譜 — 描画。線画の海に、灯った所だけ手彩色がにじむ */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U, TAU = U.TAU;

  const BASE_H = 980;        // 拡大率1のとき、画面の高さに入る海の広さ
  const PC = 40;             // にじみの地図の升目
  const GOLD = [1, .74, .34], SILVER = [.62, .8, .92], COLD = [.45, .68, .98]; // 炎の印は、銀（青み）＝まだ灯っていない、金＝燃えている

  /* 深さごとの色（y, 色） */
  const PAL = [
    [[-600, '#0b2636'], [900, '#08202f'], [2600, '#06182a'], [3100, '#052122'], [5500, '#04171b'], [6250, '#0a0f2c'], [9000, '#070a20'], [9900, '#07050f'], [12200, '#040309']],   // 水（線画）
    [[-600, '#2b8ea3'], [900, '#1d6f8c'], [2600, '#1a5478'], [3100, '#1c7a5e'], [5500, '#15604f'], [6250, '#3a40a4'], [9000, '#33298a'], [9900, '#61203f'], [12200, '#45142f']],   // 水（彩色）
    [[-600, '#06131f'], [2600, '#040d18'], [3100, '#030f11'], [5500, '#030b0e'], [6250, '#05071b'], [9000, '#040514'], [9900, '#070410'], [12200, '#040208']],                       // 岩（線画）
    [[-600, '#4b98a0'], [1400, '#3d7f92'], [2600, '#35688a'], [3100, '#4d8a48'], [5500, '#3c7358'], [6250, '#5b58b4'], [9000, '#5a3f9c'], [9900, '#8a3a50'], [12200, '#6a2844']],   // 岩（彩色1）
    [[-600, '#a9cbdb'], [2600, '#9cbdd2'], [3100, '#a2d2c0'], [5500, '#94c4b8'], [6250, '#aab6ec'], [9000, '#a49fe2'], [9900, '#d0b4c4'], [12200, '#c0a4b8']],                       // 線
    [[-600, '#efb09a'], [2600, '#d98598'], [3100, '#d6c456'], [5500, '#b8b04a'], [6250, '#d86cb4'], [9000, '#b45ad0'], [9900, '#eeac5c'], [12200, '#e08a48']]                        // 岩（彩色2）
  ];

  class View {
    constructor(canvas, world, atlas) {
      this.cv = canvas; this.w = world; this.G = new YZ.GL(canvas); const G = this.G, gl = G.gl, S = YZ.SH;
      this.pr = {
        water: G.program(S.FULL, S.WATER, 'water'), rock: G.program(S.FULL, S.ROCK, 'rock'), sprite: G.program(S.SPRITE_VS, S.SPRITE_FS, 'sprite'),
        fx: G.program(S.FX_VS, S.FX_FS, 'fx'), line: G.program(S.LINE_VS, S.LINE_FS, 'line'), down: G.program(S.FULL, S.DOWN, 'down'), up: G.program(S.FULL, S.UP, 'up'), final: G.program(S.FULL, S.FINAL, 'final')
      };
      this.rects = atlas.rects; this.tLine = G.fromCanvas(atlas.cv[0]); this.tColor = G.fromCanvas(atlas.cv[1]); this.tGlow = G.fromCanvas(atlas.cv[2]);
      this.sp = new YZ.Batch(G, [4, 4, 4, 4, 4, 3], 2600, 8, 6); this.fx = new YZ.Batch(G, [4, 4, 4], 3200, 1, 1); this.li = new YZ.Batch(G, [4, 4, 4], 900, 1, 1);
      this.ln = new YZ.Mesh(G, [2, 2, 4, 2], 24000); this.ln2 = new YZ.Mesh(G, [2, 2, 4, 2], 900);
      this.makeField(); this.makeNoise(); this.makeLut(); this.makePaint();
      this.cam = { x: world.start.x + 120, y: world.start.y - 60, z: 1.25, tz: 1, fx: 0, fy: 0 }; this.zoomWant = 1; this.t = 0; this.fxs = []; this.shake = 0;
      this.white = 0; this.fade = 1; this.fadeC = [.01, .02, .045]; this.bloomK = .85; this.flashK = 1; this.quality = 1; this.ghost = 0;
      this.lan = { x: world.start.x + 40, y: world.start.y - 40, vx: 0, vy: 0 }; this.face = 1; this.tilt = 0; this.blink = 2; this.joy = 0; this.tail = 0;
      this.reachBox = null; this.lat = [];
      this.resize();
    }
    /* ---------- テクスチャ ---------- */
    makeField() {
      const gl = this.G.gl, w = this.w, t = this.tField = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w.GW, w.GH, 0, gl.RED, gl.FLOAT, w.field); this.G.texParams(gl.LINEAR);
    }
    makeNoise() {
      const N = 256, d = new Uint8Array(N * N * 4), rnd = U.rng(99), tab = []; for (let i = 0; i < 4096; i++) tab.push(rnd());
      const lat = (x, y, p, s) => tab[(((x % p + p) % p) * 73 + ((y % p + p) % p) * 911 + s * 397) & 4095];
      const vn = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return U.lerp(U.lerp(lat(i, j, p, s), lat(i + 1, j, p, s), a), U.lerp(lat(i, j + 1, p, s), lat(i + 1, j + 1, p, s), a), b); };
      const fb = (x, y, p, s, o) => { let r = 0, a = .5, n = 0; for (let k = 0; k < o; k++) { r += a * vn(x * p, y * p, p, s + k); n += a; a *= .52; p *= 2; } return r / n; };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const x = i / N, y = j / N, k = (j * N + i) * 4;
        d[k] = U.sat((fb(x, y, 4, 1, 5) - .5) * 1.9 + .5) * 255; d[k + 1] = U.sat((fb(x, y, 6, 21, 4) - .5) * 1.9 + .5) * 255; d[k + 2] = U.sat((fb(x, y, 48, 41, 2) - .5) * 1.7 + .5) * 255; d[k + 3] = rnd() * 255;
      }
      const gl = this.G.gl, t = this.tNoise = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); this.G.texParams(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.REPEAT);
    }
    makeLut() {
      const N = 512, d = new Uint8Array(N * 8 * 4), w = this.w;
      PAL.forEach((row, r) => {
        const ks = row.map(k => [k[0], U.hex(k[1])]);
        for (let i = 0; i < N; i++) { const y = U.lerp(w.Y0, w.Y1, i / (N - 1)); let a = ks[0], b = ks[ks.length - 1]; for (let k = 0; k < ks.length - 1; k++) if (y >= ks[k][0] && y <= ks[k + 1][0]) { a = ks[k]; b = ks[k + 1]; break; } const t = b[0] > a[0] ? U.smooth(0, 1, U.sat((y - a[0]) / (b[0] - a[0]))) : 0, c = U.mix3(a[1], b[1], t); for (let q = 0; q < 3; q++) d[(r * N + i) * 4 + q] = c[q] * 255; d[(r * N + i) * 4 + 3] = 255; }
      });
      const gl = this.G.gl, t = this.tLut = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, 8, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); this.G.texParams(gl.LINEAR); this.lut = d;
    }
    lutAt(y, row) { const i = U.clamp(Math.round((y - this.w.Y0) / (this.w.Y1 - this.w.Y0) * 511), 0, 511), k = (row * 512 + i) * 4, d = this.lut; return [d[k] / 255, d[k + 1] / 255, d[k + 2] / 255]; }

    /* ---------- にじみの地図 ---------- */
    makePaint() {
      const w = this.w; this.pw = Math.ceil(w.W / PC); this.ph = Math.ceil((w.Y1 - w.Y0) / PC); const n = this.pw * this.ph;
      this.pA = new Float32Array(n); this.pT = new Float32Array(n); this.pR = new Float32Array(n * 3); this.pD = new Uint8Array(n * 4); this.hot = new Set();
      const gl = this.G.gl, t = this.tPaint = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.pw, this.ph, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.pD); this.G.texParams(gl.LINEAR);
    }
    splat(x, y, R, col, k, now) {
      const w = this.w, x0 = Math.max(0, Math.floor((x - R) / PC)), x1 = Math.min(this.pw - 1, Math.ceil((x + R) / PC)), y0 = Math.max(0, Math.floor((y - R - w.Y0) / PC)), y1 = Math.min(this.ph - 1, Math.ceil((y + R - w.Y0) / PC));
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const d = U.dist((i + .5) * PC, w.Y0 + (j + .5) * PC, x, y) / R; if (d >= 1) continue; const a = (1 - d * d) * (k || 1), q = j * this.pw + i, old = this.pT[q], mix = a / (a + old * 1.2 + 1e-4);
        for (let c = 0; c < 3; c++) this.pR[q * 3 + c] = U.lerp(this.pR[q * 3 + c], col[c], mix); this.pT[q] = Math.min(1, Math.max(old, a) + Math.min(old, a) * .35); if (now) this.pA[q] = this.pT[q]; this.hot.add(q);
      }
    }
    flowPaint(dt) {
      if (!this.hot.size) return; const D = this.pD, k = 1 - Math.exp(-dt * 1.9);
      for (const q of this.hot) { const a = this.pA[q] += (this.pT[q] - this.pA[q]) * k; for (let c = 0; c < 3; c++) D[q * 4 + c] = U.sat(this.pR[q * 3 + c] * a) * 255; D[q * 4 + 3] = a * 255; if (Math.abs(this.pT[q] - a) < .004) this.hot.delete(q); }
      const gl = this.G.gl; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tPaint); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.pw, this.ph, gl.RGBA, gl.UNSIGNED_BYTE, D);
    }
    /** 保存データから戻ったとき、灯っている所をまとめて塗る */
    repaint(sim) { for (const n of this.w.nodes) if (n.lit) this.splat(n.x, n.y, n.r * 1.75, n.K.rgb, .95, true); this.flowPaint(1); if (YZ.repaintGiants) YZ.repaintGiants(this, sim); }

    clearPaint() { this.pA.fill(0); this.pT.fill(0); this.pR.fill(0); this.pD.fill(0); this.hot.clear(); this.hot.add(0); this.flowPaint(.01); this.fxs = []; }

    /* ---------- 画面の大きさ ---------- */
    resize() {
      const G = this.G, cw = this.cv.clientWidth || root.innerWidth, ch = this.cv.clientHeight || root.innerHeight; let s = Math.min(root.devicePixelRatio || 1, 2);
      const px = cw * ch * s * s, lim = 2.9e6; if (px > lim) s *= Math.sqrt(lim / px); s *= this.quality;
      const W = Math.max(320, Math.round(cw * s)), H = Math.max(200, Math.round(ch * s)); if (W === this.W && H === this.H) return;
      this.W = this.cv.width = W; this.H = this.cv.height = H; this.css = cw / W;
      for (const k of ['rtS', 'rtL']) G.drop(this[k]); (this.rtB || []).forEach(t => G.drop(t));
      this.rtS = G.target(W, H, true); this.rtL = G.target(Math.max(8, W >> 2), Math.max(8, H >> 2), true); this.rtB = []; let w = W, h = H; for (let i = 0; i < 5; i++) { w = Math.max(4, w >> 1); h = Math.max(4, h >> 1); this.rtB.push(G.target(w, h, true)); }
    }
    get z() { return this.H / BASE_H * this.cam.z; }
    toWorld(cx, cy) { const s = 1 / this.css / this.z; return { x: this.cam.x + (cx - this.cv.clientWidth / 2) * s, y: this.cam.y + (cy - this.cv.clientHeight / 2) * s }; }
    toScreen(x, y) { const s = this.z * this.css; return { x: (x - this.cam.x) * s + this.cv.clientWidth / 2, y: (y - this.cam.y) * s + this.cv.clientHeight / 2 }; }
    get halfW() { return this.W / this.z / 2; }
    get halfH() { return this.H / this.z / 2; }

    /* ---------- できごと → 演出 ---------- */
    /** 海の灯がぜんぶ もどったとき：光の輪がひろがり、灯がつぎつぎに またたく */
    zoneFull(z, x, y) { this.wave = { z, x, y, t: this.t }; for (let i = 0; i < 4; i++) this.addFx({ k: 'ring', x, y, r: 1500, life: 2.6, col: [1, .86, .55], a: .5 - .08 * i, fat: .012 }).t = -.34 * i; }
    addFx(o) { o.t = 0; if (this.fxs.length > 700) this.fxs.shift(); this.fxs.push(o); return o; }
    burst(x, y, col, n, sp, o) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random() * .7); this.addFx(Object.assign({ k: 'mote', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .7 + Math.random() * .8, col, r: 5 + Math.random() * 7 }, o)); } }
    on(e, sim) {
      const Q = this.calm || 1, F = this.flashK * Q;
      if (e.e === 'lit' && e.fresh) this.rate = (this.rate || 0) + 1;
      if (e.e === 'fire') { this.addFx({ k: 'ring', x: e.x, y: e.y, r: sim.head.r * 1.12, life: .8, col: GOLD, a: .95 * (.4 + .6 * Q) }); this.addFx({ k: 'glow', x: e.x, y: e.y, r: 380, life: .7, col: GOLD, a: .5 * F }); this.lan.vy -= 90; this.reachBox = { t: this.t, x0: e.x, x1: e.x, y0: e.y, y1: e.y }; }
      else if (e.e === 'lit') {
        const n = e.n, K = n.K, c = K.rgb;
        if (!n.hero) this.addFx({ k: 'jump', x: e.fx, y: e.fy, tx: n.x, ty: n.y, life: .34, col: n.fol ? U.mix3(c, GOLD, .5) : c, a: (e.fresh ? 1 : .55) * (.3 + .7 * Q) });
        if (e.fresh || n.lamp) {
          this.addFx({ k: 'ring', x: n.x, y: n.y, r: (n.lamp ? 74 : n.r * .96), life: .75, col: c, a: .85 }); this.addFx({ k: 'star', x: n.x, y: n.y, r: n.sleeper ? 46 : 86, life: .5, col: U.mix3(c, [1, 1, 1], .4), a: .9 * F });
          if (!n.lamp) { this.splat(n.x, n.y, n.r * 1.75, c, .95); if (n.bx !== undefined && (n.bx !== n.x || n.by !== n.y)) this.splat(n.bx, n.by, n.r * 1.1, c, .8); }
          this.burst(n.x, n.y, c, n.kind === 'nocti' ? 2 : 5, 90);
          const b = this.reachBox; if (b) { b.t = this.t; b.x0 = Math.min(b.x0, n.x); b.x1 = Math.max(b.x1, n.x); b.y0 = Math.min(b.y0, n.y); b.y1 = Math.max(b.y1, n.y); }
        }
      } else if (e.e === 'radiate') {
        const n = e.n, c = n.K.rgb;
        if (e.mode === 'ring') { this.addFx({ k: 'ring', x: n.x, y: n.y, r: n.K.ring, life: 1.05, col: c, a: 1 - .84 * (this.hush || 0), fat: .02 }); this.addFx({ k: 'glow', x: n.x, y: n.y, r: n.K.ring * 1.1, life: .9, col: c, a: (sim.ride ? .12 : .22) * F }); }
        else if (e.mode === 'beam') this.addFx({ k: 'beam', x: n.x, y: n.y, ang: n.ang, len: Math.max(60, e.len || n.K.beam), life: .62, col: c, a: Q });
      } else if (e.e === 'crystal') { this.burst(sim.head.x, sim.head.y, [1, .95, .8], e.crystal.i ? 5 : 14, 150); this.joy = 1.3; }
      else if (e.e === 'touch') { this.burst(e.n.x, e.n.y, e.n.K.rgb, 2, 60, { r: 6 }); }
      else if (e.e === 'grow') { sim.fol.forEach((f, i) => { const o = this.addFx({ k: 'ring', x: f.x, y: f.y, r: f.r, life: .9, col: f.K.rgb, a: .8 }); o.f = f; o.t = -.045 * i; }); this.joy = 1.4; }
      else if (e.e === 'puff') this.addFx({ k: 'bub', x: this.lan.x, y: this.lan.y - 6, vx: 0, vy: -50, life: .8, r: 9, col: SILVER });
      else if (e.e === 'chain-end') { if (e.chain.fresh >= 5) this.joy = 1.1; }
      else if (e.e === 'group-miss') { for (const l of e.miss) { l.mT = sim.t; for (let i = 0; i < 3; i++) { const o = this.addFx({ k: 'ring', x: l.x, y: l.y, r: 130, life: .8, col: COLD, a: .6 }); o.f = l; o.t = -.42 * i; } } }
      else if (e.e === 'bump') { this.shake = Math.max(this.shake, .12); for (const l of sim.w.groups[e.gate.group].lamps) { const o = this.addFx({ k: 'ring', x: l.x, y: l.y, r: 150, life: 1, col: COLD, a: .6 }); o.t = -.25; } }
      else if (e.e === 'group-done') { for (const l of e.group.lamps) { this.addFx({ k: 'ring', x: l.x, y: l.y, r: 230, life: 1.2, col: GOLD, a: 1 }); this.splat(l.x, l.y, 220, GOLD, .7); } this.joy = 1.6; }
    }

    /** 紋の灯の組のそばでは、組ぜんぶが入るところに画面を据える（画面が止まるので、紙に線を引くように泳げる） */
    frameGroup(dt, sim) {
      const h = sim.head, F = this.frm || (this.frm = { k: 0, x: 0, y: 0, z: 1, id: null, sw: 0 }) /* sw＝見せる相手が替わってからの秒数。替わりめは ゆっくり動きだす */, wk = this.wk; let best = null, bk = 0;
      if (wk && (wk.t += dt) < 4.2 && !sim.ride && !sim.finale && sim.mode === 'play') { const g = wk.g, rb = g.key === 'ribbon'; bk = 1; best = { id: g, x: rb ? g.hx : g.x, y: rb ? U.clamp(h.y, g.y0 + 700, g.y1 - 700) : g.y, z: g.zoom }; } else // 目ざめたばかりの巨きなものを、しばらく まんなかに見せる
      if (!this.focus && !this.script && !sim.ride && !sim.finale && sim.mode === 'play') for (const g of sim.w.groups) {
        if (g.done || g.locked || g.lamps.length < 2) continue; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const l of g.lamps) { x0 = Math.min(x0, l.x); x1 = Math.max(x1, l.x); y0 = Math.min(y0, l.y); y1 = Math.max(y1, l.y); } if (g.view) { x0 = Math.min(x0, g.view[0]); x1 = Math.max(x1, g.view[1]); }
        const d = Math.hypot(Math.max(x0 - h.x, h.x - x1, 0), Math.max(y0 - h.y, h.y - y1, 0)), k = 1 - U.smooth(170, 430, d); if (k > bk) { bk = k; best = { id: g, x: (x0 + x1) / 2, y: (y0 + y1) / 2 + 16, w: x1 - x0 + 420, h: y1 - y0 + 300 }; }
      }
      if (best) { const z = best.z || U.clamp(Math.min(this.W / (this.H / BASE_H) / best.w, BASE_H / best.h), best.id.zmin || .5, 1), s = F.k < .012 ? 1 : 1 - Math.exp(-dt * 2.4 * U.smooth(0, 1, F.sw = F.id === best.id ? F.sw + dt : dt)); F.id = best.id; F.x += (best.x - F.x) * s; F.y += (best.y - F.y) * s; F.z += (z - F.z) * s; }
      F.kt = U.damp(F.kt || 0, bk, 5, dt); F.k = U.damp(F.k, F.kt, 2.6, dt); return F;
    }

    /* ---------- 更新 ---------- */
    update(dt, sim) {
      this.t += dt; const h = sim.head, c = this.cam; this.deep = U.smooth(5400, 10400, c.y); // 深い海ほど、灯っていないものの線を明るめに描く（暗さに沈んで見落とさないように）
      this.rate = (this.rate || 0) * Math.exp(-dt * 1.8); { const rd = sim.G && sim.G.whale.round, hu = rd && !rd.locked && !rd.done ? 1 : 0; this.hush = U.damp(this.hush || 0, hu, 4, dt); const to = (sim.ride ? .34 : hu ? .28 : 1) / (1 + Math.max(0, this.rate - 10) / 26), c0 = this.calm === undefined ? 1 : this.calm; this.calm = U.damp(c0, to, to < c0 ? 9 : 2.4, dt); } // いちどに たくさん灯るとき・帯の旅で続けざまに灯すときは、ひとつひとつの光を控える（まぶしくしない）
      // カメラ：先を少し見る。連鎖が画面の外へ伸びたら、少し引いて行き先を見せる
      const lx = U.clamp(h.vx * .42, -210, 210), ly = U.clamp(h.vy * .34, -130, 130); c.fx = U.damp(c.fx, lx, 1.6, dt); c.fy = U.damp(c.fy, ly, 1.6, dt);
      let tz = this.zoomWant, ax = 0, ay = 0; const b = this.reachBox;
      if (b && this.t - b.t < 1.1) { const hw = Math.max(h.x - b.x0, b.x1 - h.x) + 170, hh = Math.max(h.y - b.y0, b.y1 - h.y) + 150; const need = Math.min(this.W / (this.H / BASE_H) / 2 / hw, BASE_H / 2 / hh); tz = Math.min(tz, Math.max(tz * .72, need)); ax = U.clamp((b.x0 + b.x1) / 2 - h.x, -240, 240) * .5; ay = U.clamp((b.y0 + b.y1) / 2 - h.y, -170, 170) * .5; }
      if (this.focus) { ax = this.focus.x - h.x; ay = this.focus.y - h.y; }
      const F = this.frameGroup(dt, sim), fk = F.k; tz = U.lerp(tz, Math.min(this.zoomWant, F.z), fk);
      this.ax = U.damp(this.ax || 0, ax, 1.7, dt); this.ay = U.damp(this.ay || 0, ay, 1.7, dt);
      const Q = this.script; if (Q) { c.z = Math.exp(U.damp(Math.log(c.z), Math.log(Q.z), Q.kz, dt)); c.x = U.damp(c.x, Q.x, Q.k, dt); c.y = U.damp(c.y, Q.y, Q.k, dt); this.tz = c.z; } else {
      this.tz = U.damp(this.tz || tz, tz, 5, dt); c.z += (this.tz - c.z) * (1 - Math.exp(-dt * 2.2)); // 広さの目標も なめらかに替える（動きだしが急にならない）
      let gx = h.x + c.fx + this.ax, gy = h.y + c.fy + this.ay; if (fk > .002) { const mg = 1 / U.clamp(c.z / .6, .5, 1), rx = Math.max(0, this.W / (this.H / BASE_H) / 2 / c.z - 150 * mg), ry = Math.max(0, BASE_H / 2 / c.z - 140 * mg); gx = U.lerp(gx, U.clamp(F.x, h.x - rx, h.x + rx), fk); gy = U.lerp(gy, U.clamp(F.y, h.y - ry, h.y + ry), fk); }
      if (!this.free) { const w1 = Math.max(this.halfW, this.W / (this.H / BASE_H) / 2 / this.tz), h1 = Math.max(this.halfH, BASE_H / 2 / this.tz), hw = this.hw = Math.max(w1, Math.min(this.halfW * 1.08, U.damp(this.hw || w1, w1, 2.4, dt))), hh = this.hh = Math.max(h1, Math.min(this.halfH * 1.08, U.damp(this.hh || h1, h1, 2.4, dt))); gx = U.clamp(gx, Math.min(2400, hw - 40), Math.max(2400, 4840 - hw)); gy = Math.min(gy, 12160 - hh); } // 海の端では、行き先のほうを止める（引いたあとの広さで先回りする）
      c.x = U.damp(c.x, gx, this.camK || 4.2, dt); c.y = U.damp(c.y, gy, this.camK || 4.2, dt);
      }
      if (!this.free) { c.x = U.clamp(c.x, Math.min(2400, this.halfW - 40), Math.max(2400, 4840 - this.halfW)); c.y = Math.min(c.y, 12160 - this.halfH); }
      this.shake = Math.max(0, this.shake - dt * 1.2); this.white = Math.max(0, this.white - dt * .5);
      // 提灯（ばねで揺れる）
      this.face = U.damp(this.face, h.face, 11, dt); const L = this.lan, tx = h.x + this.face * 42 + h.vx * .02, ty = h.y - 37 + Math.sin(this.t * 1.9) * 3;
      const n = 3; for (let i = 0; i < n; i++) { const d = dt / n; L.vx += ((tx - L.x) * 95 - L.vx * 9) * d; L.vy += ((ty - L.y) * 95 - L.vy * 9 + 40) * d; L.x += L.vx * d; L.y += L.vy * d; } if (U.dist(L.x, L.y, tx, ty) > 90) { L.x = U.lerp(L.x, tx, .5); L.y = U.lerp(L.y, ty, .5); }
      this.tilt = U.dampAng(this.tilt, h.sp > 20 ? U.clamp(Math.atan2(h.vy, Math.abs(h.vx) + 60), -.85, .85) : 0, 7, dt);
      this.tail += dt * (5 + h.sp * .03); this.blink -= dt; if (this.blink < -.13) this.blink = 1.6 + Math.random() * 3.4; this.joy = Math.max(0, this.joy - dt);
      // 粒の動き
      for (let i = this.fxs.length - 1; i >= 0; i--) { const f = this.fxs[i]; f.t += dt; if (f.t > f.life) { this.fxs.splice(i, 1); continue; } if (f.f) { f.x = f.f.x; f.y = f.f.y; } if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.k !== 'bub') { f.vx *= 1 - dt * 1.8; f.vy *= 1 - dt * 1.8; } } }
      if (h.sp > 200 && Math.random() < dt * 5) this.addFx({ k: 'bub', x: h.x - this.face * 26, y: h.y + 4, vx: 0, vy: -46, life: 1.3, r: 3 + Math.random() * 4, col: SILVER });
      this.flowPaint(dt);
    }

    /* ---------- 部品を並べる ---------- */
    sprite(key, x, y, sc, o) {
      const r = this.rects[key]; if (!r) return; const B = this.sp, i = B.slot(); if (i < 0) return; const d = B.data, u = r;
      const T = o.tint || ONE; d[i] = x; d[i + 1] = y; d[i + 2] = r.w * sc * (o.fx === undefined ? 1 : o.fx); d[i + 3] = r.h * sc; d[i + 4] = u.u0; d[i + 5] = u.v0; d[i + 6] = u.u1; d[i + 7] = u.v1;
      d[i + 8] = o.rot || 0; d[i + 9] = r.ax; d[i + 10] = r.ay; d[i + 11] = o.lit === undefined ? 1 : o.lit; d[i + 12] = o.a === undefined ? 1 : o.a; d[i + 13] = o.flash || 0; d[i + 14] = o.def || 0; d[i + 15] = o.ph || 0;
      d[i + 16] = o.amp || 0; d[i + 17] = o.boost || 0; d[i + 18] = o.fy === undefined ? 1 : o.fy; d[i + 19] = o.dim === undefined ? 1 : o.dim; d[i + 20] = T[0]; d[i + 21] = T[1]; d[i + 22] = T[2];
    }
    add(B, x, y, w, h, rot, c, a, type, p, q, s) { const i = B.slot(); if (i < 0) return; const d = B.data; d[i] = x; d[i + 1] = y; d[i + 2] = w; d[i + 3] = h; d[i + 4] = rot; d[i + 5] = c[0] * a; d[i + 6] = c[1] * a; d[i + 7] = c[2] * a; d[i + 8] = type; d[i + 9] = p || 0; d[i + 10] = q || 0; d[i + 11] = s || 0; }
    glow(x, y, r, c, a) { this.add(this.fx, x, y, r * 2, r * 2, 0, c, a, 0); }
    light(x, y, r, c, a) { if (Math.abs(x - this.cam.x) > this.halfW + r || Math.abs(y - this.cam.y) > this.halfH + r) return; this.add(this.li, x, y, r * 2, r * 2, 0, c, a, 0); }
    seg(M, x0, y0, x1, y1, w, c, a, style, u0, u1, len) {
      if (M.n + 6 > M.cap) return; let dx = x1 - x0, dy = y1 - y0; const l = Math.hypot(dx, dy) || 1; const nx = -dy / l * w, ny = dx / l * w, d = M.data; let i = M.n * M.stride;
      const v = (x, y, u, s) => { d[i] = x; d[i + 1] = y; d[i + 2] = u; d[i + 3] = s; d[i + 4] = c[0]; d[i + 5] = c[1]; d[i + 6] = c[2]; d[i + 7] = a; d[i + 8] = style; d[i + 9] = len || l; i += 10; };
      v(x0 + nx, y0 + ny, u0, 1); v(x0 - nx, y0 - ny, u0, -1); v(x1 + nx, y1 + ny, u1, 1); v(x1 + nx, y1 + ny, u1, 1); v(x0 - nx, y0 - ny, u0, -1); v(x1 - nx, y1 - ny, u1, -1); M.n += 6;
    }
    /** たわんだ糸 */
    thread(ax, ay, bx, by, w, c, a, style, sag) {
      const l = U.dist(ax, ay, bx, by), n = Math.max(3, Math.min(9, Math.round(l / 26))), mx = (ax + bx) / 2, my = (ay + by) / 2 + (sag === undefined ? l * .1 : sag); let px = ax, py = ay;
      for (let i = 1; i <= n; i++) { const t = i / n, q = 1 - t, x = q * q * ax + 2 * q * t * mx + t * t * bx, y = q * q * ay + 2 * q * t * my + t * t * by; this.seg(this.ln, px, py, x, y, w, c, a, style, (i - 1) / n, t, l); px = x; py = y; }
    }
    seen(x, y, m) { return Math.abs(x - this.cam.x) < this.halfW + m && Math.abs(y - this.cam.y) < this.halfH + m; }

    flushSprites(L) {
      if (!this.sp.n) return; const G = this.G, gl = G.gl; G.use(this.pr.sprite); G.set('uRes', this.W, this.H); G.set('uCam', this.cam.x, this.cam.y); G.set('uZ', this.z); G.set('uT', this.t);
      const lc = this.lutAt(this.cam.y, 4), ink = this.lutAt(this.cam.y, 2); G.set('uLineC', lc[0], lc[1], lc[2]); G.set('uInk', ink[0], ink[1], ink[2]); G.set('uAmb', .4);
      G.tex('uLine', this.tLine); G.tex('uColor', this.tColor); G.tex('uGlow', this.tGlow); G.tex('uLight', this.rtL.t); G.tex('uNoise', this.tNoise);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.sp.draw(); this.sp.begin();
    }
    flushFx(B) { if (!B.n) return; const G = this.G, gl = G.gl; G.use(this.pr.fx); G.set('uRes', this.W, this.H); G.set('uCam', this.cam.x, this.cam.y); G.set('uZ', this.z); G.set('uT', this.t); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); B.draw(); B.begin(); }
    flushLines(M, add) { if (!M.n) return; const G = this.G, gl = G.gl; G.use(this.pr.line); G.set('uRes', this.W, this.H); G.set('uCam', this.cam.x, this.cam.y); G.set('uZ', this.z); G.set('uT', this.t); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); M.draw(); M.begin(); }
    env(pr) { const G = this.G; G.use(pr); G.set('uRes', this.W, this.H); G.set('uCam', this.cam.x, this.cam.y); G.set('uZ', this.z); G.set('uT', this.t); G.set('uWorld', this.w.W, this.w.Y1 - this.w.Y0, YZ.SURFACE, this.w.Y0); G.set('uGhost', this.ghost); G.tex('uField', this.tField); G.tex('uPaint', this.tPaint); G.tex('uLight', this.rtL.t); G.tex('uNoise', this.tNoise); G.tex('uLut', this.tLut); }

    /* ---------- 一枚を描く ---------- */
    render(sim) {
      const G = this.G, gl = G.gl, t = this.t, w = this.w, h = sim.head, pre = sim.preSeen || new Map();
      this.vis = []; for (const n of w.nodes) if (this.seen(n.x, n.y, 240)) this.vis.push(n);
      const F = sim.fol, rk = .72 * (this.calm || 1), cm = this.calm || 1; // 列のまたたき。白くつぶれない強さにし、続けざまに灯せる帯の旅では さらに控える
      /* 1. 光の地図 */
      const fl = h.flare, ready = 1 - U.sat(h.cool / YZ.TUNE.cool); this.hx = this.lan.x; this.hy = this.lan.y;
      this.light(this.lan.x, this.lan.y, 300 + fl * 330 + 8 * Math.sin(t * 2.2), [1, .74, .42], ((.42 + .26 * ready) + fl * .9 * cm) * (1 - .86 * (h.out || 0)));
      for (const f of F) { const a = Math.exp(-(sim.t - f.litT) * 3.2); if (this.seen(f.x, f.y, 100)) this.light(f.x, f.y, 90 + 130 * a, f.K.rgb, .13 + .55 * a * rk); }
      for (const n of this.vis) if (n.lit) { const a = Math.exp(-(sim.t - n.litT) * 2.1); this.light(n.x, n.y, n.r * (1.5 + .7 * a), n.K.rgb, .2 + .62 * a * cm + .03 * Math.sin(t * 1.3 + n.ph)); }
      for (const l of sim.lamps) if (l.litUntil > sim.t && l.group.type !== 'heart' && !(sim.finale && sim.finale.tb > 6)) this.light(l.x, l.y, 250, GOLD, l.group.done ? .26 : .5);
      for (const s of w.sleepers) if (!s.gone && this.seen(s.x, s.y, 80)) this.light(s.x, s.y, 60, s.K.rgb, .06 + .05 * Math.sin(t * 1.7 + s.ph));
      for (const f of this.fxs) { if (f.t < 0) continue; const k = f.t / f.life; if (f.k === 'ring') this.light(f.x, f.y, f.r * (.6 + .7 * U.easeOut(k)), f.col, .5 * f.a * (1 - k)); else if (f.k === 'glow') this.light(f.x, f.y, f.r, f.col, f.a * (1 - k)); else if (f.k === 'beam') for (let i = 0; i < 5; i++) this.light(f.x + Math.cos(f.ang) * f.len * (i + .5) / 5, f.y + Math.sin(f.ang) * f.len * (i + .5) / 5, 170, f.col, .55 * f.a * (1 - k)); }
      for (const c of sim.loose) if (c.t > 0 && c.i < 6) this.light(c.x, c.y, 150, [1, .95, .82], .4);
      if (this.extraLight) this.extraLight(sim);
      gl.disable(gl.DEPTH_TEST); G.bind(this.rtL); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); this.flushFx(this.li);

      /* 2. 海 → 生えているもの → 岩 → 泳ぐもの → 光 */
      G.bind(this.rtS); gl.disable(gl.BLEND); this.env(this.pr.water); G.quad();
      if (this.drawBack) this.drawBack(sim);
      for (const n of this.vis) if (n.K.grow === 'floor') this.node(n, sim, pre);
      if (this.drawFloor) this.drawFloor(sim, pre);
      for (const g of w.gates) this.gate(g, sim);
      this.flushSprites();
      this.env(this.pr.rock); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); G.quad();
      if (this.drawMid) this.drawMid(sim, pre);
      for (const n of this.vis) if (n.K.grow !== 'floor' && n.K.grow !== 'strand') this.node(n, sim, pre);
      for (const g of w.groups) for (const l of g.lamps) if (this.seen(l.x, l.y, 60)) this.lampSprite(l, sim, pre);
      for (const s of w.sleepers) if (!s.gone && this.seen(s.x, s.y, 80)) { const on = pre.has(s.key), y = s.y + Math.sin(t * .9 + s.ph) * 4; this.mate(s.type, s.x, y, s.ang + Math.sin(t * .5 + s.ph) * .12, s.v, { lit: 0, boost: on ? .9 : .12 + .1 * Math.sin(t * 1.4 + s.ph) + .3 * (this.deep || 0), ph: t * 1.4 + s.ph, amp: 1.4 }); if (on) this.glow(s.x, y, 30, GOLD, .16); }
      for (let i = F.length - 1; i >= 0; i--) { const f = F[i]; if (!this.seen(f.x, f.y, 90)) continue; const a = Math.exp(-(sim.t - f.litT) * 3), rest = U.sat((sim.t - f.litT) / YZ.TUNE.spent); this.mate(f.type, f.x, f.y, f.ang, f.v, { lit: 1, flash: a * 1.3 * rk, dim: .5 + .5 * rest, ph: t * (6 + Math.min(10, f.sp * .02)) + f.ph, amp: 5, sim }); this.glow(f.x, f.y, 26 + 32 * a, f.K.rgb, (.1 + .8 * a * rk) * (.4 + .6 * rest)); }
      if (this.drawFront) this.drawFront(sim, pre);
      if (!this.hideHero) this.hero(sim);
      this.flushSprites(); this.flushLines(this.ln2, false);
      this.threads(sim, pre); this.effects(sim); if (this.drawFx) this.drawFx(sim);
      this.flushLines(this.ln, true); this.flushFx(this.fx);

      /* 3. にじむ光と仕上げ */
      gl.disable(gl.BLEND); let src = this.rtS; const B = this.rtB;
      G.use(this.pr.down); for (let i = 0; i < B.length; i++) { G.bind(B[i]); this.pr.down.units = 0; G.tex('uS', src.t); G.set('uP', 1 / src.w, 1 / src.h); G.set('uCut', i === 0 ? .62 : 0); G.quad(); src = B[i]; }
      G.use(this.pr.up); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = B.length - 1; i > 0; i--) { G.bind(B[i - 1]); this.pr.up.units = 0; G.tex('uS', B[i].t); G.set('uP', 1.2 / B[i].w, 1.2 / B[i].h); G.set('uK', .82); G.quad(); }
      gl.disable(gl.BLEND); G.bind(null, this.W, this.H); G.use(this.pr.final); G.tex('uS', this.rtS.t); G.tex('uB', B[0].t); G.tex('uNoise', this.tNoise); G.set('uRes', this.W, this.H); G.set('uT', this.t % 10); G.set('uFade', this.fade); G.set('uBloom', this.bloomK * .5); G.set('uWhite', this.white); G.set('uFadeC', this.fadeC[0], this.fadeC[1], this.fadeC[2]); G.quad();
    }

    node(n, sim, pre) {
      const K = n.K, age = sim.t - n.litT, on = pre.has(n.key), w = this.wave; let boost = 0, wv = 0; if (w && n.zone === w.z) { const q = this.t - w.t - U.dist(n.x, n.y, w.x, w.y) / 1150; wv = q > 0 ? Math.exp(-q * 1.7) : 0; } if (!n.lit) boost = on ? .85 + .25 * Math.sin(this.t * 6 + n.ph) : .34 * (this.deep || 0);
      const o = { rot: n.rot, fx: n.flip, lit: n.lit ? U.sat(age / .85 + .02) * 1.02 : 0, flash: n.lit ? Math.exp(-age * 2.6) * (this.calm || 1) + (n.tT ? .34 * Math.exp(-(sim.t - n.tT) * 2.2) : 0) + .8 * wv : 0, def: K.grow === 'floor' ? 1 : 3, ph: n.ph, amp: K.sway * n.sc, boost };
      if (K.grow === 'float') { const y = Math.sin(this.t * .7 + n.ph) * 7; o.ph = this.t * 1.9 + n.ph; this.sprite(n.kind + n.v, n.x, n.y + y, n.sc, o); }
      else this.sprite(n.kind + n.v, n.bx, n.by, n.sc, o);
      if (n.lit) this.glow(n.x, n.y, n.r * (.42 + .35 * Math.exp(-age * 2.4)), K.rgb, .13 + .5 * Math.exp(-age * 2.4) * (this.calm || 1) + .5 * wv);
    }
    /** 列の魚・くらげ・いか */
    mate(type, x, y, ang, v, o) {
      if (type === 'jelly') this.sprite('jelly0', x, y, .92, Object.assign(o, { rot: Math.sin(ang) * .25 + Math.cos(ang) * .28, def: 3, ph: this.t * 3 + o.ph * .2, amp: 4 }));
      else { const back = Math.cos(ang) < 0; this.sprite(type + v, x, y, 1, Object.assign(o, { rot: ang, fy: back ? -1 : 1, def: 2 })); }
    }
    lampSprite(l, sim, pre) {
      const g = l.group; if (g.locked || (g.type === 'heart' && g.done) || (sim.finale && sim.finale.phase >= 3 && g.type === 'giant')) return; const t = this.t, on = l.litUntil > sim.t, left = g.done ? 1 : U.sat((l.litUntil - sim.t) / g.hold), pr = pre.has(l.key) && !g.done, age = sim.t - l.litT;
      // 灯っていない灯：銀いろの炎が静かに息をする。とざしに触れたとき・届かなかったときは、銀の輪をひろげて知らせる（灯った灯より明るくはしない）
      const br = .5 + .5 * Math.sin(t * 2.1 + l.idx * .9), bt = g.gate && g.gate.bT !== undefined ? sim.t - g.gate.bT : 9, mt = l.mT === undefined ? 9 : sim.t - l.mT, call = on ? 0 : Math.max(Math.exp(-bt * 1.2), Math.exp(-mt * .9)), dim = g.done ? .8 : on ? .5 + .5 * left : 1;
      const dp = on ? 0 : this.deep || 0; if (dp > .02) this.glow(l.x, l.y, 58, COLD, .16 * dp * (.6 + .4 * br));
      const M = g.mag; this.sprite('lamp', l.x, l.y, M * (on ? 1.05 + .3 * Math.exp(-age * 5) : 1), { rot: t * .1 + l.ph, lit: on ? 1 : 0, flash: Math.exp(-age * 3), boost: on ? 1.1 : pr ? .8 : .42 + .16 * br + .3 * call + .4 * dp, dim });
      this.sprite('wick', l.x, l.y - 1, M * (on ? 1.12 + .3 * Math.exp(-age * 5) + .05 * Math.sin(t * 13 + l.ph) : 1 + .12 * call), { rot: .07 * Math.sin(t * 3.1 + l.ph), lit: on ? 1 : 0, flash: Math.exp(-age * 3) + (on ? .25 : 0), boost: on ? 1.25 : pr ? .7 : .24 + .26 * br + .2 * call + .2 * dp, dim });
      if (!on && !g.done) { this.glow(l.x, l.y, 70, COLD, .08 + .08 * br + .12 * call); const k = (t * .4 + l.idx * .11) % 1; this.add(this.fx, l.x, l.y, 170, 170, 0, COLD, (.28 + .34 * call) * (1 - k), 1, .40 + .52 * k, .022, 0); }
      if (on && !g.done && g.hold < 90) { const m = 12, k = Math.ceil(left * m); for (let i = 0; i < m; i++) { const a = -Math.PI / 2 + TAU * (i + .5) / m, live = i >= m - k, x = l.x + Math.cos(a) * 62 * M, y = l.y + Math.sin(a) * 62 * M; this.glow(x, y, (live ? 17 : 8) * M, live ? [1, .9, .6] : GOLD, live ? (left < .34 ? .95 + .45 * Math.sin(t * 15) : 1.15) : .22); if (live) this.glow(x, y, 6 * M, [1, 1, 1], .9); } } // 消えるまでの時間：まわりの粒が、時計まわりに ひとつずつ消える
      if (on) this.glow(l.x, l.y, 90, GOLD, g.done ? .34 : .25 + .45 * left); if (pr && !on) this.add(this.fx, l.x, l.y, 104, 104, 0, GOLD, .6 + .3 * Math.sin(t * 7), 1, .8, .035, .05);
    }
    gate(g, sim) {
      const dx = g.x2 - g.x1, dy = g.y2 - g.y1, L = Math.hypot(dx, dy); if (!this.seen((g.x1 + g.x2) / 2, (g.y1 + g.y2) / 2, L + 120)) return;
      const a = Math.atan2(dx, -dy), n = Math.max(3, Math.round(L / 34)), px = -dy / L, py = dx / L, sh = 1 - U.easeInOut(g.open);
      if (sh <= .02) return; const lit = g.opening ? U.sat(g.open * 3) : 0;
      for (let i = 0; i < n; i++) { const up = i % 2, off = (i / (n - 1) - .5) * 62, sc = (L * .66 / 168) * (.4 + .6 * sh) * (.94 + .1 * U.hash2(i, g.id)), bx = (up ? g.x1 - dx / L * 26 : g.x2 + dx / L * 26) + px * off, by = (up ? g.y1 - dy / L * 26 : g.y2 + dy / L * 26) + py * off; const hide = (1 - sh) * L * .6; this.sprite('finger' + up, bx + (up ? -1 : 1) * dx / L * hide, by + (up ? -1 : 1) * dy / L * hide, sc, { rot: (up ? a : a + Math.PI), lit, def: 1, amp: 9 + 10 * g.open, ph: i * 1.3, boost: .1 }); }
      // とざしの紋章：かぎ穴のまわりに、灯の数だけの炎。点いた灯のぶんだけ、ここにも火がつく
      const Q = sim.w.groups[g.group], cx = (g.x1 + g.x2) / 2, cy = (g.y1 + g.y2) / 2, t = this.t, bt = g.bT === undefined ? 9 : sim.t - g.bT, bk = Math.exp(-bt * 2.2), m = Q.lamps.length, s = sh * (1 + .12 * bk * Math.sin(bt * 30)), R = (m > 4 ? 60 : 63) * s;
      if (bk > .03) { this.glow(cx, cy, 150, GOLD, .5 * bk); this.add(this.fx, cx, cy, 250, 250, 0, GOLD, .8 * bk, 1, .5 + .45 * (1 - bk), .03, .05); }
      this.sprite('seal', cx, cy, s, { lit, rot: g.open * 1.8, boost: .3 + bk, flash: lit * .8 + bk * .6 });
      for (let i = 0; i < m; i++) { const a = m === 2 ? i * Math.PI : -Math.PI / 2 + TAU * i / m, on = lit > 0 || Q.lamps[i].litUntil > sim.t; this.sprite('wick', cx + Math.cos(a) * R, cy + Math.sin(a) * R, (m > 4 ? .62 : .9) * s, { lit: on ? 1 : 0, boost: .35 + .45 * (.5 + .5 * Math.sin(t * 2.1 + i * .9)) + bk, rot: .06 * Math.sin(t * 3 + i) }); if (on) this.glow(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 34, GOLD, .5 * sh); }
    }
    hero(sim) {
      const h = sim.head, t = this.t, L = this.lan, f = Math.abs(this.face) < .12 ? .12 * Math.sign(this.face || 1) : this.face, rot = this.tilt * Math.sign(f), bob = Math.sin(t * 2.1) * 2.2 * (1 - U.sat(h.sp / 200));
      const v = this.joy > 0 ? 2 : this.blink < 0 ? 1 : 0, sq = 1 + .12 * h.flare;
      const c = Math.cos(rot), s = Math.sin(rot), P = (x, y) => { x *= f; return [h.x + x * c - y * s, h.y + bob + x * s + y * c]; };
      const a = P(11, -24), m = P(30, -62); let px = a[0], py = a[1]; for (let i = 1; i <= 9; i++) { const u = i / 9, q = 1 - u, x = q * q * a[0] + 2 * q * u * m[0] + u * u * L.x, y = q * q * a[1] + 2 * q * u * m[1] + u * u * (L.y - 8); this.seg(this.ln2, px, py, x, y, U.lerp(3.6, 2.2, u), [.42, .16, .2], 1, 0, 0, 1); px = x; py = y; }
      this.flushSprites(); this.flushLines(this.ln2, false);
      this.sprite('anko' + v, h.x, h.y + bob, sq, { fx: f, rot, lit: 1, def: 2, ph: this.tail, amp: 5, flash: h.flare * .35 });
      if (v === 0) { const I = sim.input, dx = I.has ? I.mx - h.x : h.vx, dy = I.has ? I.my - h.y : h.vy, l = Math.hypot(dx, dy) || 1, k = Math.min(3.4, l * .03); const e = P(16.5, -7.4); this.sprite('pupil', e[0] + dx / l * k, e[1] + dy / l * k, 1, { lit: 1 }); }
      const on = 1 - (h.out || 0), rd = (1 - U.sat(h.cool / YZ.TUNE.cool)) * on; this.sprite('lantern', L.x, L.y, 1 + h.flare * .3, { lit: on, rot: U.clamp(L.vx * .0016, -.6, .6), flash: h.flare * 1.5 + .25 * rd, dim: .45 + .55 * rd });
      this.glow(L.x, L.y, 44 + h.flare * 90, GOLD, ((.3 + .35 * rd) + h.flare * .9) * on);
      if (h.cool > 0 && h.cool < YZ.TUNE.cool - .12) this.add(this.fx, L.x, L.y, 40, 40, 0, GOLD, .3 * rd, 1, .82, .06, 0);
    }
    threads(sim, pre) {
      const P = sim.preview.links, t = this.t, rd = 1 - U.sat(sim.head.cool / YZ.TUNE.cool), h = sim.head;
      // 近くの生きもの同士の「つながり」を細い点線で見せる
      for (const n of this.vis) if (n.adj) { const near = 1 - U.smooth(380, 760, U.dist(n.x, n.y, h.x, h.y)); for (const a of n.adj) { const m = a.n; if (m.id < n.id && m.adj.some(q => q.n === n)) continue; const both = n.lit && m.lit, al = both ? .075 : near * .17; if (al > .01) this.thread(n.x, n.y, m.x, m.y, both ? 1.1 : 1.2, both ? U.mix3(n.K.rgb, m.K.rgb, .5) : SILVER, al, both ? 0 : 2); } }
      // 紋の灯：どの灯が組なのかを、細い実線で結ぶ（銀＝まだ、金＝灯っている）。いま灯すと光が走る道は 金の点線なので、線の種類で見分けられる。ぜんぶに届くときは脈うつ
      const PG = sim.preview.grp, go = PG && PG.on === PG.all ? PG.g : null;
      for (const g of sim.w.groups) { if (g.done || g.locked || g.lamps.length < 2) continue; let d = 1e9; for (const l of g.lamps) d = Math.min(d, U.dist(l.x, l.y, h.x, h.y)); const D = g.gate, cx = D && (D.x1 + D.x2) / 2, cy = D && (D.y1 + D.y2) / 2; if (D) d = Math.min(d, U.dist(cx, cy, h.x, h.y)); const near = 1 - U.smooth(620, 1150, d); if (near <= .01) continue; const on = g === go;
        if (D) { let b = null, q = 1e9; for (const l of g.lamps) { const e = U.dist(l.x, l.y, cx, cy); if (e < q) { q = e; b = l; } } const bk = D.bT === undefined ? 0 : Math.exp(-(sim.t - D.bT) * .9); this.thread(cx, cy, b.x, b.y, 1.5 + 1.4 * bk, on ? GOLD : COLD, on ? .5 : (.26 + .6 * bk) * near, 0, 0); }
        const GL = g.free ? [] : g.lamps; // 順番の決まっていない組では、灯どうしを結ばない（列とのつながりの糸と まぎれないように）
        for (let i = 0; i + 1 < GL.length; i++) { const a = GL[i], b = GL[i + 1], lit = a.litUntil > sim.t && b.litUntil > sim.t; this.thread(a.x, a.y, b.x, b.y, on ? 2.6 : lit ? 2 : 1.5, on || lit ? GOLD : COLD, on ? .55 + .3 * Math.sin(t * 9) : lit ? .45 : .26 * near, 0, 0); } }
      // 仲間の力の向きと広さ：いかの射光は点線の道、くらげの輪は細い円で、いつも うっすら見せておく（その力で灯す組のそばでは、はっきり見せる）
      const mg = this.nearBy = { jelly: 0, squid: 0 }; for (const g of sim.w.groups) if (g.by && !g.done) { let d = U.dist(g.cx, g.cy, h.x, h.y); mg[g.by] = Math.max(mg[g.by], 1 - U.smooth(420, 900, d)); }
      if (!sim.ride && !sim.finale && sim.mode === 'play') for (const f of sim.fol) {
        if (f.K.beam) { const on = pre.has(f.key), a = on ? .16 + .62 * mg.squid : .05, own = sim.preview.tree && sim.preview.tree.get(f.key), L = own && own.some(q => q.mode === 'beam' && q.m.lamp) ? f.K.beam : sim.ray(f.x, f.y, f.ang, f.K.beam), c = Math.cos(f.ang), s = Math.sin(f.ang); for (let q = 40; q < L; q += 86) { const k = 1 - q / f.K.beam * .72; this.seg(this.ln, f.x + c * q, f.y + s * q, f.x + c * Math.min(L, q + 48), f.y + s * Math.min(L, q + 48), 2.2 + 1.6 * mg.squid, f.K.rgb, a * k * (.8 + .2 * Math.sin(t * 6 - q * .02)), 0, 0, 1); } }
        else if (f.K.ring && mg.jelly > .02 && pre.has(f.key)) this.add(this.fx, f.x, f.y, f.K.ring * 2, f.K.ring * 2, 0, f.K.rgb, .42 * mg.jelly, 1, .985, .0065, .012);
      }
      for (const g of sim.w.groups) if (g.by === 'jelly' && !g.done) { const k = mg.jelly * (.55 + .45 * Math.sin(t * 2.4)); if (k > .02) { this.glow(g.cx, g.cy, 90, YZ.KINDS.jelly.rgb, .30 * k); this.add(this.fx, g.cx, g.cy, 116, 116, 0, YZ.KINDS.jelly.rgb, .5 * k, 1, .86, .03, .04); } }
      if (sim.mode !== 'play') return; // 結末のあいだは、予告の糸を出さない
      const breathe = .72 + .28 * Math.sin(t * 5); { const R = sim.G.whale.round; if (!R.locked && !R.done) for (const l of R.lamps) if (l.kp && t - l.kp > .12) { l.kp = 0; if (l.litUntil > sim.t) this.addFx({ k: 'ring', x: l.x, y: l.y, r: 190, life: .7, col: SILVER, a: .8 }); } } // 列が離れて糸が切れた灯は、銀の輪で知らせる
      for (let i = 0; i < P.length; i += 2) { const a = P[i], b = P[i + 1]; if (!this.seen(b.x, b.y, 120) || b.gone) continue; const fresh = b.sleeper || b.lit === false || (b.lamp && !b.group.done && b.litUntil < sim.t), keep = !fresh && b.lamp && b.group.free && !b.group.done; if (!fresh && !keep) continue; const ax = a.hero ? this.lan.x : a.x, ay = a.hero ? this.lan.y : a.y; if (keep) { b.kp = t; const kw = 2.6 / Math.max(.3, this.z); this.thread(ax, ay, b.x, b.y, kw * 2.6, EMBER, .22, 0, -3); this.thread(ax, ay, b.x, b.y, kw, EMBER, .95, 0, -3); this.glow(ax, ay, 34, EMBER, .5); this.add(this.fx, b.x, b.y, 216 * b.group.mag, 216 * b.group.mag, 0, EMBER, .75 + .25 * breathe, 1, .86, .03, .03); continue; } this.thread(ax, ay, b.x, b.y, 1.7, GOLD, (.2 + .5 * rd) * breathe, 1); }
    }
    effects(sim) {
      const t = this.t;
      for (const f of this.fxs) {
        if (f.t < 0) continue; const k = f.t / f.life, q = 1 - k;
        if (f.k === 'ring') { const e = U.easeOut(k); this.add(this.fx, f.x, f.y, f.r * 2, f.r * 2, 0, f.col, f.a * q * q * 1.15, 1, .12 + .84 * e, f.fat || .022, .10 * q); }
        else if (f.k === 'ripple') this.add(this.fx, f.x, f.y, f.r * 2 * U.easeOut(k), f.r * .16 * U.easeOut(k), 0, f.col, f.a * q * q, 1, .95, .03, .06);
        else if (f.k === 'glow') this.glow(f.x, f.y, f.r * .7, f.col, f.a * q * q * .8);
        else if (f.k === 'star') this.add(this.fx, f.x, f.y, f.r * 2 * (.5 + .6 * U.easeOut(k)), f.r * 2 * (.5 + .6 * U.easeOut(k)), .3, f.col, f.a * q * q, 3);
        else if (f.k === 'jump') { const e = U.easeOut(k * 1.5), s = U.sat(k * 1.5 - .5); this.thread(U.lerp(f.x, f.tx, s), U.lerp(f.y, f.ty, s), U.lerp(f.x, f.tx, e), U.lerp(f.y, f.ty, e), 3.2 * q + .8, f.col, f.a * q * 1.3, 0, -6); }
        else if (f.k === 'mote') this.glow(f.x, f.y, f.r * (.6 + q * .6), f.col, q * .9);
        else if (f.k === 'bub') this.add(this.fx, f.x + Math.sin(f.t * 7 + f.x) * 4, f.y, f.r * 2, f.r * 2, 0, f.col, .5 * q, 4);
        else if (f.k === 'beam') { const cx = f.x + Math.cos(f.ang) * f.len / 2, cy = f.y + Math.sin(f.ang) * f.len / 2; this.add(this.fx, cx, cy, f.len, 92, f.ang, f.col, f.a, 2, U.sat(k * 3.4), U.sat(k * 2.2 - 1), q); }
      }
      for (const c of sim.loose) { if (c.t <= 0) continue; const s = U.easeOutBack(U.sat(c.t / .5)) * (c.i ? .7 : 1); this.add(this.fx, c.x, c.y, 84 * s, 84 * s, t * .8, [1, .95, .82], .9, 5, 1, 0, .9); this.glow(c.x, c.y, 60 * s, [1, .92, .75], .5); }
    }
  }
  const ONE = [1, 1, 1], EMBER = [1, .56, .26]; // EMBER：列が とどいていて、灯せば また燃える灯との糸
  YZ.View = View; YZ.GOLD = GOLD; YZ.SILVER = SILVER; YZ.COLD = COLD; YZ.BASE_H = BASE_H;
})(typeof window !== 'undefined' ? window : globalThis);
