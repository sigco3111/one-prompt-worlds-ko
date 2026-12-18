/* しおまち便 ― 毎フレームの描画（海・潮・舟・予測線・光） */
(function (root) {
  'use strict';
  const SM = root.SM;
  const U = SM.U, W = SM.W, Sim = SM.Sim, Art = SM.Art;
  const R = {};

  R.VIEW = { x0: 12, y0: 60, x1: 1006, y1: 566 }; // 地図を収める画面の範囲（論理px）

  // ───────── カメラ ─────────
  R.fitCam = function (rect) {
    const V = R.VIEW;
    const vw = V.x1 - V.x0, vh = V.y1 - V.y0;
    const z = Math.min(vw / (rect[2] - rect[0]), vh / (rect[3] - rect[1]));
    return { cx: (rect[0] + rect[2]) / 2, cy: (rect[1] + rect[3]) / 2, z: z, ox: (V.x0 + V.x1) / 2, oy: (V.y0 + V.y1) / 2 };
  };
  R.w2s = (cam, x, y) => [(x - cam.cx) * cam.z + cam.ox, (y - cam.cy) * cam.z + cam.oy];
  R.s2w = (cam, x, y) => [(x - cam.ox) / cam.z + cam.cx, (y - cam.oy) / cam.z + cam.cy];

  // ───────── 状態 ─────────
  R.layers = null;   // {sea, land, cam, px}
  R.fog = null;
  R.parts = [];      // 潮の流れの粒
  R.wake = [];       // 航跡
  R.fx = [];         // きらめきなど
  R.waveTex = null;
  R.wavePat = null;
  R.clouds = [];
  R.gulls = [];

  R.init = function (ctx) {
    R.waveTex = Art.makeWaveTex();
    R.wavePat = ctx.createPattern(R.waveTex, 'repeat');
    const r = U.rng(42);
    for (let i = 0; i < 5; i++) R.clouds.push({ x: r.range(-200, 1800), y: r.range(0, 900), rx: r.range(90, 180), ry: r.range(50, 90), v: r.range(6, 12) });
    for (let i = 0; i < 4; i++) R.gulls.push({ x: r.range(0, 1600), y: r.range(100, 800), a: r.range(0, U.TAU), ph: r.range(0, 10), v: r.range(22, 34), turn: r.range(-0.25, 0.25) });
  };

  // 日の背景を作る（カメラ確定時・画面サイズ変更時）
  R.build = function (cam, px, open, prevOpen) {
    R.layers = Art.renderLayers(cam, px);
    R.layers.cam = cam; R.layers.px = px;
    R.fog = R.buildFog(cam, px, open);
    R.fogPrev = prevOpen ? R.buildFog(cam, px, prevOpen) : null;
    R.resetParts(open);
  };

  // 霧（まだ行けない場所を隠す）
  R.buildFog = function (cam, px, open) {
    const cv = Art.mk(Math.round(1280 * px), Math.round(720 * px));
    const g = cv.getContext('2d');
    g.setTransform(cam.z * px, 0, 0, cam.z * px, (cam.ox - cam.cx * cam.z) * px, (cam.oy - cam.cy * cam.z) * px);
    const r = U.rng(77);
    const hidden = [];
    for (const k in W.nodes) if (!open.has(k)) hidden.push(W.nodes[k]);
    for (const id in W.islands) {
      const s = W.islands[id];
      const node = Object.values(W.nodes).find((n) => n.island === id);
      if (node && !open.has(node.id)) hidden.push({ x: s.cx, y: s.cy, big: Math.max(s.rx, s.ry) });
    }
    for (const h of hidden) {
      const R0 = (h.big || 40) + 70;
      for (let i = 0; i < 9; i++) {
        const x = h.x + r.range(-R0 * 0.6, R0 * 0.6), y = h.y + r.range(-R0 * 0.45, R0 * 0.45), rr = r.range(R0 * 0.5, R0 * 0.95);
        const gr = g.createRadialGradient(x, y, rr * 0.1, x, y, rr);
        gr.addColorStop(0, 'rgba(236,242,244,0.92)'); gr.addColorStop(0.6, 'rgba(226,236,240,0.55)'); gr.addColorStop(1, 'rgba(220,232,238,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, U.TAU); g.fill();
      }
    }
    return hidden.length ? cv : null;
  };

  R.resetParts = function (open) {
    R.parts = [];
    const r = U.rng(9);
    for (const e of W.edges) {
      if (!open.has(e.a) || !open.has(e.b)) continue;
      const n = Math.round(e.len / (e.kind === 'strait' ? 6 : 9));
      for (let i = 0; i < n; i++) R.parts.push({ e: e, s: r.range(0, e.len), o: r.range(-1, 1), life: r(), sp: r.range(0.75, 1.25) });
    }
  };

  // ───────── 描画のまとめ ─────────
  // v: {cam, camT(遷移), px, tDisp, ctx(sim), open, boat, ghost, preview, hover, sel, markers, now, scrubT}
  R.draw = function (g, v, dt, time) {
    const cam = v.cam;
    g.save();
    // 背景（海・陸）は画面座標で
    drawLayer(g, R.layers && R.layers.sea, v);
    // 以降は海図座標
    g.save();
    g.translate(cam.ox, cam.oy); g.scale(cam.z, cam.z); g.translate(-cam.cx, -cam.cy);
    drawWaves(g, v, time);
    drawFlats(g, v, time);
    drawCurrents(g, v, dt, time);
    g.restore();
    drawLayer(g, R.layers && R.layers.land, v);
    g.save();
    g.translate(cam.ox, cam.oy); g.scale(cam.z, cam.z); g.translate(-cam.cx, -cam.cy);
    drawWhirls(g, v, time);
    drawShrineTorii(g, v, time);
    drawLanes(g, v, time);
    drawClouds(g, v, dt, time);
    g.restore();
    if (R.fogPrev && v.fogPrevAlpha > 0.01) drawLayer(g, R.fogPrev, v, v.fogPrevAlpha);
    drawLayer(g, R.fog, v, v.fogAlpha);
    drawLighting(g, v, time);
    drawNodeDots(g, v, time);
    g.save();
    g.translate(cam.ox, cam.oy); g.scale(cam.z, cam.z); g.translate(-cam.cx, -cam.cy);
    drawNightLights(g, v, time);
    drawPreview(g, v, time);
    drawGhost(g, v, time);
    drawWake(g, v, dt);
    drawBoat(g, v, time);
    drawFX(g, v, dt);
    drawGulls(g, v, dt, time);
    g.restore();
    drawLabels(g, v, time);
    drawMarkers(g, v, time);
    g.restore();
  };

  function drawLayer(g, cv, v, alpha) {
    if (!cv) return;
    const L = R.layers;
    g.save();
    if (alpha != null) g.globalAlpha = alpha;
    // 遷移中：最終カメラの絵を、いまのカメラに合わせて変形
    const cf = L.cam, c = v.cam;
    const k = c.z / cf.z;
    // screen_c = (screen_f - o_f)/z_f*z_c + (c_f - c_c)*z_c + o_c
    g.setTransform(1, 0, 0, 1, 0, 0);
    const px = v.px;
    const a = k, ex = (-cf.ox * k + (cf.cx - c.cx) * c.z + c.ox) * px, ey = (-cf.oy * k + (cf.cy - c.cy) * c.z + c.oy) * px;
    g.setTransform(a, 0, 0, a, ex, ey);
    g.drawImage(cv, 0, 0);
    g.restore();
  }

  // ───────── 水面 ─────────
  function drawWaves(g, v, time) {
    if (!R.wavePat) return;
    g.save();
    g.globalAlpha = 0.55;
    g.globalCompositeOperation = 'soft-light';
    g.fillStyle = R.wavePat;
    const ox = (time * 7) % 256, oy = (time * 3) % 256;
    g.translate(ox, oy);
    g.fillRect(-ox - 400, -oy - 400, W.width + 800, W.height + 800);
    g.restore();
    g.save();
    g.globalAlpha = 0.35;
    g.fillStyle = R.wavePat;
    const ox2 = (-time * 5) % 256, oy2 = (time * 6) % 256;
    g.translate(ox2 + 90, oy2 + 40);
    g.scale(1.3, 1.3);
    g.fillRect(-500, -500, (W.width + 1000) / 1.3, (W.height + 1000) / 1.3);
    g.restore();
  }

  // 潮位で変わる浜（干潟）
  const FLAT_AMP = { shiomi: 9, kamome: 6, todai: 7, mikan: 8, shio: 22, funa: 8, manabi: 9, yashiro: 7 };
  function drawFlats(g, v, time) {
    const h = Sim.heightF(v.ctx, v.tDisp) / (v.ctx.A || 1); // -1..1
    const low = (1 - h) / 2; // 0(満潮)〜1(干潮)
    for (const id in W.islands) {
      const s = W.islands[id];
      const amp = FLAT_AMP[id] || 8;
      const d = 1.2 + amp * low;
      const outer = Art.grow(s.pts, s.cx, s.cy, d);
      Art.pathSmooth(g, outer);
      g.fillStyle = U.rgba([196, 178, 132], 1); g.fill();
      Art.pathSmooth(g, Art.grow(s.pts, s.cx, s.cy, d * 0.55));
      g.fillStyle = U.rgba([226, 210, 166], 1); g.fill();
      // 波打ち際の白
      g.save();
      g.lineWidth = 1.2; g.strokeStyle = 'rgba(240,252,248,' + (0.45 + 0.2 * Math.sin(time * 1.6 + s.seed)) + ')';
      Art.pathSmooth(g, Art.grow(s.pts, s.cx, s.cy, d + 0.8 + Math.sin(time * 1.3 + s.seed) * 0.6));
      g.stroke();
      g.restore();
      // 干潮で現れる岩
      if (low > 0.45) {
        const r = U.rng(s.seed * 13);
        g.fillStyle = 'rgba(110,104,92,' + U.clamp((low - 0.45) * 3, 0, 0.9) + ')';
        for (let i = 0; i < 10; i++) {
          const p = s.pts[(r.int(0, s.pts.length - 1))];
          const dd = r.range(1, d - 0.5);
          const dx = p[0] - s.cx, dy = p[1] - s.cy, L = Math.hypot(dx, dy);
          g.beginPath(); g.arc(p[0] + dx / L * dd, p[1] + dy / L * dd, r.range(0.8, 2), 0, U.TAU); g.fill();
        }
      }
    }
    // 塩浜島の港：干潮で干上がる泥
    if (v.open.has('shio')) {
      const n = W.nodes.shio;
      const k = U.clamp((-h + 0.2) / 0.8, 0, 1);
      if (k > 0) {
        g.fillStyle = 'rgba(160,140,100,' + (0.75 * k) + ')';
        g.beginPath(); g.ellipse(n.x - 6, n.y + 2, 10 + 16 * k, 6 + 10 * k, -0.5, 0, U.TAU); g.fill();
      }
    }
    // 鈴の砂州
    if (v.open.has('suzu')) {
      const n = W.nodes.suzu;
      const ex = U.clamp((n.pass - h) / 1.1, 0, 1); // 0:沈む 1:出る
      if (ex > 0.02) {
        g.save();
        g.translate(n.x, n.y); g.scale(0.25 + 0.75 * ex, 0.35 + 0.65 * ex); g.translate(-n.x, -n.y);
        Art.pathSmooth(g, W.sandbar);
        g.fillStyle = 'rgba(206,188,140,' + U.clamp(ex * 2, 0, 1) + ')'; g.fill();
        g.save(); g.translate(0, -1.5); g.scale(1, 1);
        Art.pathSmooth(g, W.sandbar); g.fillStyle = 'rgba(234,220,176,' + U.clamp(ex * 1.6 - 0.3, 0, 1) + ')'; g.fill();
        g.restore();
        g.lineWidth = 1; g.strokeStyle = 'rgba(245,252,250,0.6)'; Art.pathSmooth(g, W.sandbar); g.stroke();
        g.restore();
      } else {
        g.save(); g.globalAlpha = 0.25;
        Art.pathSmooth(g, W.sandbar); g.fillStyle = 'rgba(180,230,220,1)'; g.fill(); g.restore();
      }
    }
  }

  // 潮の流れ（粒）
  function drawCurrents(g, v, dt, time) {
    const tf = v.scrubT != null ? v.scrubT : v.tDisp;
    const f = Sim.flowF(v.ctx, tf);
    g.save();
    g.lineCap = 'round';
    for (const p of R.parts) {
      const e = p.e;
      const c = e.C * e.fl * f; // a→b 向きの流れ（px/時）
      const vis = c * 0.11 * p.sp; // 画面での速さ（海図px/秒）
      p.s += vis * dt;
      p.life += dt * 0.35;
      if (p.life > 1 || p.s < 0 || p.s > e.len) { p.life = 0; p.s = Math.random() * e.len; p.o = Math.random() * 2 - 1; }
      const a = Math.abs(c) / (e.kind === 'strait' ? 520 : 120);
      const fade = Math.sin(p.life * Math.PI);
      const alpha = U.clamp(0.08 + a * 0.75, 0, 0.85) * fade;
      if (alpha < 0.02) continue;
      const P = U.polyAt(e.line, e.cum, p.s);
      const wide = e.kind === 'strait' ? 9 : 13;
      const nx = -Math.sin(P[2]), ny = Math.cos(P[2]);
      const x = P[0] + nx * p.o * wide, y = P[1] + ny * p.o * wide;
      const len = U.clamp(Math.abs(vis) * 0.35, 1.2, 16) * Math.sign(c || 1);
      g.strokeStyle = 'rgba(240,252,255,' + alpha + ')';
      g.lineWidth = e.kind === 'strait' ? 1.5 : 1.1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - Math.cos(P[2]) * len, y - Math.sin(P[2]) * len);
      g.stroke();
    }
    g.restore();
  }

  // 渦
  function drawWhirls(g, v, time) {
    const tf = v.scrubT != null ? v.scrubT : v.tDisp;
    const f = Sim.flowF(v.ctx, tf);
    for (const e of W.edges) {
      if (!e.whirl || !v.open.has(e.a) || !v.open.has(e.b)) continue;
      const P = U.polyAt(e.line, e.cum, e.whirl.at * e.len);
      const c = Math.abs(e.C * f);
      const k = U.clamp(c / e.C, 0, 1);
      const ok = c <= e.whirl.max;
      g.save();
      g.translate(P[0], P[1]);
      const spin = time * (0.6 + k * 3) * (f >= 0 ? 1 : -1);
      for (let arm = 0; arm < 4; arm++) {
        g.beginPath();
        for (let a = 0; a < 5.2; a += 0.12) {
          const rr = 2 + a * (2.2 + k * 2.4);
          const ang = a + spin + arm * Math.PI / 2;
          const x = Math.cos(ang) * rr, y = Math.sin(ang) * rr * 0.72;
          a ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.strokeStyle = 'rgba(245,252,255,' + (0.12 + 0.55 * k) + ')';
        g.lineWidth = 1 + k * 1.2;
        g.stroke();
      }
      g.fillStyle = 'rgba(10,40,60,' + (0.15 + 0.35 * k) + ')';
      g.beginPath(); g.ellipse(0, 0, 3 + k * 4, 2.2 + k * 3, 0, 0, U.TAU); g.fill();
      if (ok) {
        g.strokeStyle = 'rgba(255,228,150,0.55)'; g.lineWidth = 1.2; g.setLineDash([3, 3]);
        g.beginPath(); g.ellipse(0, 0, 16, 12, 0, 0, U.TAU); g.stroke(); g.setLineDash([]);
      }
      g.restore();
    }
  }

  // 社島の海の鳥居
  function drawShrineTorii(g, v, time) {
    if (!v.open.has('yashiro')) return;
    const x = 1458, y = 452;
    const h = Sim.heightF(v.ctx, v.tDisp) / (v.ctx.A || 1);
    g.save();
    // 足もとの波紋（満潮ほどはっきり）
    const k = U.clamp((h + 0.3) / 1.3, 0, 1);
    g.strokeStyle = 'rgba(240,250,250,' + (0.2 + 0.4 * k) + ')'; g.lineWidth = 0.8;
    for (const dx of [-4.4, 4.4]) { g.beginPath(); g.ellipse(x + dx, y + 1, 2.4 + Math.sin(time * 2) * 0.4, 1.2, 0, 0, U.TAU); g.stroke(); }
    Art.torii(g, x, y, 11, Math.PI / 2 + 0.05);
    g.restore();
  }

  // 航路（海図の点線）
  function drawLanes(g, v, time) {
    g.save();
    g.lineCap = 'round';
    for (const e of W.edges) {
      if (!v.ctx.edges[e.id]) continue;
      const strait = e.kind === 'strait';
      g.setLineDash(strait ? [1.5, 5] : [1, 6]);
      g.strokeStyle = strait ? 'rgba(255,246,220,0.38)' : 'rgba(255,250,235,0.26)';
      g.lineWidth = strait ? 2 : 1.4;
      g.beginPath();
      e.line.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.stroke();
    }
    g.setLineDash([]);
    g.restore();
  }

  function drawClouds(g, v, dt, time) {
    g.save();
    for (const c of R.clouds) {
      c.x += c.v * dt;
      if (c.x - c.rx > W.width + 200) c.x = -300;
      const gr = g.createRadialGradient(c.x, c.y, 10, c.x, c.y, c.rx);
      gr.addColorStop(0, 'rgba(10,30,50,0.11)'); gr.addColorStop(1, 'rgba(10,30,50,0)');
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(c.x, c.y, c.rx, c.ry, 0.2, 0, U.TAU); g.fill();
    }
    g.restore();
  }

  function drawGulls(g, v, dt, time) {
    const night = R.nightK(v.tDisp);
    if (night > 0.6) return;
    g.save();
    g.strokeStyle = 'rgba(250,250,246,0.9)'; g.lineWidth = 1.1; g.lineCap = 'round';
    for (const b of R.gulls) {
      b.a += b.turn * dt; b.x += Math.cos(b.a) * b.v * dt; b.y += Math.sin(b.a) * b.v * dt;
      if (b.x < 100 || b.x > 1500 || b.y < 120 || b.y > 780) b.a += Math.PI * dt * 1.2;
      if (Math.random() < dt * 0.15) b.turn = (Math.random() - 0.5) * 0.6;
      const fl = Math.sin(time * 7 + b.ph) * 2.6;
      g.save(); g.translate(b.x, b.y); g.rotate(b.a + Math.PI / 2);
      g.globalAlpha = 0.9 - night;
      g.beginPath(); g.moveTo(-5, fl); g.quadraticCurveTo(-2.4, -1.5, 0, 0); g.quadraticCurveTo(2.4, -1.5, 5, fl); g.stroke();
      g.restore();
      // 影
      g.fillStyle = 'rgba(10,30,40,0.15)'; g.beginPath(); g.ellipse(b.x + 14, b.y + 20, 3, 1.2, 0, 0, U.TAU); g.fill();
    }
    g.restore();
  }

  // ───────── 光（時刻）─────────
  R.nightK = function (t) {
    // 0:昼 〜 1:夜
    if (t < 300) return 1;
    if (t < 360) return U.smooth(1 - (t - 300) / 60) * 0.8;
    if (t < 1080) return 0;
    if (t < 1170) return U.smooth((t - 1080) / 90) * 0.85;
    return 0.85 + U.clamp((t - 1170) / 120, 0, 1) * 0.15;
  };
  function drawLighting(g, v, time) {
    const t = v.tDisp;
    g.save();
    g.setTransform(v.px, 0, 0, v.px, 0, 0);
    // 朝の淡い紅
    let warm = 0, warmCol = [255, 170, 120];
    if (t < 450) warm = U.clamp((450 - t) / 90, 0, 1) * 0.35;
    else if (t > 930) { warm = U.clamp((t - 930) / 150, 0, 1) * 0.42; warmCol = U.mix([255, 200, 120], [255, 120, 80], U.clamp((t - 1000) / 140, 0, 1)); }
    if (t > 1140) warm *= U.clamp(1 - (t - 1140) / 60, 0, 1);
    if (warm > 0.01) {
      g.globalCompositeOperation = 'soft-light';
      g.fillStyle = U.rgba(warmCol, warm); g.fillRect(0, 0, 1280, 720);
    }
    const n = R.nightK(t);
    if (n > 0.01) {
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = U.rgba(U.mix([255, 220, 200], [40, 58, 110], U.clamp(n * 1.15, 0, 1)), 1);
      g.globalAlpha = U.clamp(n * 0.95, 0, 0.82);
      g.fillRect(0, 0, 1280, 720);
    }
    g.restore();
  }
  // 夜の灯り
  const LIGHTS = {
    shiomi: [[-30, 16], [-2, 25], [26, 16], [-4, 37], [12, 22], [20, 4]], todai: [[6, -10]], mikan: [[34, 34], [-30, 30]],
    shio: [[30, -26], [44, -14]], funa: [[30, 4], [-14, 2]], manabi: [[6, -20], [-28, 22]], yashiro: [[12, 4], [-30, -2], [-30, 10], [-19, -2], [-19, 10], [-8, -2], [-8, 10]]
  };
  function drawNightLights(g, v, time) {
    const n = R.nightK(v.tDisp);
    if (n < 0.05) return;
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const id in LIGHTS) {
      const s = W.islands[id];
      const node = Object.values(W.nodes).find((q) => q.island === id);
      if (!node || !v.open.has(node.id)) continue;
      for (const L of LIGHTS[id]) {
        const x = s.cx + L[0], y = s.cy + L[1];
        const fl = 0.85 + Math.sin(time * 3 + x) * 0.08;
        const gr = g.createRadialGradient(x, y, 0, x, y, 9);
        gr.addColorStop(0, 'rgba(255,214,140,' + (0.85 * n * fl) + ')'); gr.addColorStop(1, 'rgba(255,170,80,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, 9, 0, U.TAU); g.fill();
      }
    }
    // 灯台の光
    if (v.open.has('todai')) {
      const s = W.islands.todai, lx = s.cx - 29, ly = s.cy - 5;
      const a = time * 0.9;
      const gr = g.createRadialGradient(lx, ly, 0, lx, ly, 120);
      gr.addColorStop(0, 'rgba(255,236,170,' + (0.5 * n) + ')'); gr.addColorStop(1, 'rgba(255,236,170,0)');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(lx, ly); g.arc(lx, ly, 120, a - 0.16, a + 0.16); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(lx, ly); g.arc(lx, ly, 120, a + Math.PI - 0.16, a + Math.PI + 0.16); g.closePath(); g.fill();
      const gc = g.createRadialGradient(lx, ly, 0, lx, ly, 14);
      gc.addColorStop(0, 'rgba(255,246,200,' + n + ')'); gc.addColorStop(1, 'rgba(255,246,200,0)');
      g.fillStyle = gc; g.beginPath(); g.arc(lx, ly, 14, 0, U.TAU); g.fill();
    }
    g.restore();
  }

  // ───────── 予測線 ─────────
  // v.preview: {legs:[{e,dir,t0,t1,samples,cut}], stop, arrive, ok}
  R.speedColor = function (r, a) {
    // r: 舟の速さの倍率（1＝潮なし）
    let c;
    if (r >= 1) c = U.mix([255, 250, 236], [255, 196, 64], U.clamp((r - 1.05) / 0.9, 0, 1));
    else c = U.mix([150, 176, 204], [255, 250, 236], U.clamp((r - 0.35) / 0.6, 0, 1));
    return U.rgba(c, a);
  };
  function drawPreview(g, v, time) {
    const pv = v.preview;
    if (!pv || !pv.legs || !pv.legs.length) return;
    const ctx = v.ctx;
    g.save();
    g.lineCap = 'round'; g.lineJoin = 'round';
    // 下地
    for (const leg of pv.legs) {
      const e = W.edgeById[leg.e];
      const seg = legPoints(leg, e);
      g.strokeStyle = 'rgba(10,30,50,0.35)'; g.lineWidth = 7.5;
      g.beginPath(); seg.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
    }
    // 速さで色分けした線（毎分の位置で区切る）
    const dash = -(time * 22) % 14;
    for (const leg of pv.legs) {
      const e = W.edgeById[leg.e];
      const sm = leg.samples;
      if (!sm || sm.length < 2) continue;
      for (let i = 1; i < sm.length; i += 2) {
        const s0 = sm[i - 1], s1 = sm[Math.min(sm.length - 1, i + 1)];
        if (s1 <= s0) continue;
        const ds = (s1 - s0) / Math.max(1, Math.min(2, sm.length - i));
        const ratio = (ds * 60) / ctx.v0;
        g.strokeStyle = R.speedColor(ratio, 0.95);
        g.lineWidth = 3.6;
        const a = leg.dir > 0 ? s0 : e.len - s0, b = leg.dir > 0 ? s1 : e.len - s1;
        strokeRange(g, e, Math.min(a, b), Math.max(a, b));
      }
      // 流れの向きを示す動く刻み
      g.save();
      g.setLineDash([2, 12]); g.lineDashOffset = dash;
      g.strokeStyle = 'rgba(40,30,20,0.55)'; g.lineWidth = 2.2;
      const seg = legPoints(leg, e);
      g.beginPath(); seg.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
      g.restore();
    }
    // 30分ごとの点
    for (const leg of pv.legs) {
      const e = W.edgeById[leg.e];
      const sm = leg.samples;
      if (!sm) continue;
      for (let i = 1; i < sm.length - 1; i++) {
        const t = leg.t0 + i;
        if (t % 30 !== 0) continue;
        const s = leg.dir > 0 ? sm[i] : e.len - sm[i];
        const P = U.polyAt(e.line, e.cum, s);
        const hour = t % 60 === 0;
        g.fillStyle = hour ? '#fff8e8' : 'rgba(255,248,232,0.85)';
        g.strokeStyle = 'rgba(40,30,20,0.6)'; g.lineWidth = 1;
        g.beginPath(); g.arc(P[0], P[1], hour ? 3.2 : 2, 0, U.TAU); g.fill(); g.stroke();
        if (hour) {
          g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
          const sp = R.w2s(v.cam, P[0], P[1]);
          g.setTransform(v.px, 0, 0, v.px, 0, 0);
          g.font = '700 11px ' + SM.FONT_SANS; g.textAlign = 'center';
          g.lineWidth = 3; g.strokeStyle = 'rgba(20,30,40,0.7)'; g.strokeText(U.fmt(t), sp[0], sp[1] - 7);
          g.fillStyle = '#fff6e4'; g.fillText(U.fmt(t), sp[0], sp[1] - 7);
          g.restore();
        }
      }
    }
    // 止まる所
    if (pv.stop) {
      let P = null;
      if (pv.stop.e) { const e = W.edgeById[pv.stop.e]; const leg = pv.legs[pv.legs.length - 1]; const s = leg.dir > 0 ? pv.stop.frac * e.len : e.len - pv.stop.frac * e.len; P = U.polyAt(e.line, e.cum, leg.dir > 0 ? pv.stop.frac * e.len : (1 - pv.stop.frac) * e.len); }
      else if (pv.stop.node) { const n = W.nodes[pv.stop.node]; P = [n.x, n.y]; }
      if (P) {
        const pulse = 1 + Math.sin(time * 6) * 0.12;
        g.save(); g.translate(P[0], P[1]); g.scale(pulse / v.cam.z, pulse / v.cam.z);
        g.fillStyle = '#c8452f'; g.beginPath(); g.arc(0, 0, 11, 0, U.TAU); g.fill();
        g.strokeStyle = '#fff4e4'; g.lineWidth = 3; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-5, -5); g.lineTo(5, 5); g.moveTo(5, -5); g.lineTo(-5, 5); g.stroke();
        g.restore();
        pv.stopScreen = R.w2s(v.cam, P[0], P[1]);
      }
    } else pv.stopScreen = null;
    g.restore();
  }
  function legPoints(leg, e) {
    // 区切られた（cut）航路にも対応
    let a = 0, b = e.len;
    if (leg.cut != null) { if (leg.dir > 0) b = leg.cut * e.len; else a = leg.cut * e.len; }
    const out = [];
    for (let i = 0; i < e.line.length; i++) { const s = e.cum[i]; if (s >= a && s <= b) out.push(e.line[i]); }
    const pa = U.polyAt(e.line, e.cum, a), pb = U.polyAt(e.line, e.cum, b);
    out.unshift([pa[0], pa[1]]); out.push([pb[0], pb[1]]);
    return out;
  }
  function strokeRange(g, e, a, b) {
    const pa = U.polyAt(e.line, e.cum, a), pb = U.polyAt(e.line, e.cum, b);
    g.beginPath(); g.moveTo(pa[0], pa[1]);
    for (let i = 0; i < e.line.length; i++) { const s = e.cum[i]; if (s > a && s < b) g.lineTo(e.line[i][0], e.line[i][1]); }
    g.lineTo(pb[0], pb[1]); g.stroke();
  }

  // ───────── 舟 ─────────
  R.boatScale = (v) => U.clamp(1.15 / v.cam.z, 0.9, 1.5);
  function drawBoatShape(g, x, y, a, s, opts) {
    g.save();
    g.translate(x, y); g.rotate(a); g.scale(s, s);
    const bob = opts.bob || 0;
    // 影
    if (!opts.ghost) { g.fillStyle = 'rgba(5,25,40,0.3)'; g.beginPath(); g.ellipse(2.5, 3.5, 13, 5, 0, 0, U.TAU); g.fill(); }
    // 船体
    g.fillStyle = opts.ghost ? 'rgba(200,230,255,0.45)' : '#7a5134';
    g.beginPath(); g.moveTo(-12, 0); g.bezierCurveTo(-11, -5.6, 6, -6, 13, 0); g.bezierCurveTo(6, 6, -11, 5.6, -12, 0); g.fill();
    if (!opts.ghost) {
      g.fillStyle = '#b98856';
      g.beginPath(); g.moveTo(-10, 0); g.bezierCurveTo(-9, -4, 5, -4.4, 10.5, 0); g.bezierCurveTo(5, 4.4, -9, 4, -10, 0); g.fill();
      g.strokeStyle = 'rgba(90,60,36,0.6)'; g.lineWidth = 0.5;
      for (const xx of [-5, 0, 5]) { g.beginPath(); g.moveTo(xx, -3.8); g.lineTo(xx, 3.8); g.stroke(); }
      // 荷（積荷の数だけ小さな包み）
      const n = Math.min(4, opts.cargo || 0);
      for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#e8d6a8' : '#d9b77a'; g.fillRect(-8 + i * 3.4, -1.8 + (i % 2) * 0.6, 3, 3); }
      // ちどり（笠）
      g.fillStyle = '#e0c48a'; g.beginPath(); g.arc(-8.6, 0, 2.6, 0, U.TAU); g.fill();
      g.fillStyle = '#c9a66a'; g.beginPath(); g.arc(-8.6, 0, 1.2, 0, U.TAU); g.fill();
    }
    // 帆（風をはらむ）
    const bil = 1 + (opts.speed || 0) * 0.5 + bob * 0.1;
    g.fillStyle = opts.ghost ? 'rgba(230,244,255,0.5)' : '#fbf6ea';
    g.beginPath(); g.moveTo(2, -9); g.quadraticCurveTo(2 + 4 * bil, 0, 2, 9); g.lineTo(0.4, 9); g.quadraticCurveTo(0.4 + 2.4 * bil, 0, 0.4, -9); g.closePath(); g.fill();
    if (!opts.ghost) {
      g.fillStyle = opts.sailCol || '#2b3f6b';
      g.beginPath(); g.moveTo(1.1, -9); g.quadraticCurveTo(1.1 + 3.2 * bil, 0, 1.1, 9); g.lineTo(0.4, 9); g.quadraticCurveTo(0.4 + 2.4 * bil, 0, 0.4, -9); g.closePath(); g.fill();
      g.fillStyle = '#5a3a24'; g.fillRect(-0.6, -10, 1.6, 20);
    }
    g.restore();
  }
  function drawBoat(g, v, time) {
    const b = v.boat;
    if (!b) return;
    const s = R.boatScale(v);
    const bob = Math.sin(time * 2.4) * 0.5;
    // 停泊中はゆらゆら
    const a = b.a + (b.moving ? 0 : Math.sin(time * 1.1) * 0.06);
    drawBoatShape(g, b.x, b.y + bob * 0.3, a, s, { speed: b.moving ? U.clamp((b.ratio - 0.5) / 2, 0, 1) : 0, cargo: b.cargo, bob: bob, sailCol: b.sailCol });
    // 夜の灯り
    const n = R.nightK(v.tDisp);
    if (n > 0.2) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, 22 * s);
      gr.addColorStop(0, 'rgba(255,210,130,' + (0.7 * n) + ')'); gr.addColorStop(1, 'rgba(255,190,100,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y, 22 * s, 0, U.TAU); g.fill();
      g.restore();
    }
  }
  function drawGhost(g, v, time) {
    const gh = v.ghost;
    if (!gh) return;
    const s = R.boatScale(v);
    g.save();
    g.globalAlpha = 0.85;
    drawBoatShape(g, gh.x, gh.y, gh.a, s, { ghost: true, speed: 0.3 });
    g.restore();
    // ラベル
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    const sp = R.w2s(v.cam, gh.x, gh.y);
    g.setTransform(v.px, 0, 0, v.px, 0, 0);
    g.font = '700 11px ' + SM.FONT_SANS; g.textAlign = 'center';
    g.fillStyle = 'rgba(220,240,255,0.9)'; g.strokeStyle = 'rgba(20,40,60,0.6)'; g.lineWidth = 3;
    g.strokeText("지난 항로", sp[0], sp[1] - 16); g.fillText("지난 항로", sp[0], sp[1] - 16);
    g.restore();
  }
  // 航跡
  R.pushWake = function (x, y, a, ratio) {
    R.wake.push({ x, y, a, life: 1, r: ratio });
    if (R.wake.length > 90) R.wake.shift();
  };
  function drawWake(g, v, dt) {
    g.save();
    g.lineCap = 'round';
    for (let i = R.wake.length - 1; i >= 0; i--) {
      const w = R.wake[i];
      w.life -= dt * 0.7;
      if (w.life <= 0) { R.wake.splice(i, 1); continue; }
      const spread = (1 - w.life) * 9;
      const nx = -Math.sin(w.a), ny = Math.cos(w.a);
      g.strokeStyle = 'rgba(245,252,255,' + (w.life * 0.5) + ')';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(w.x + nx * spread, w.y + ny * spread); g.lineTo(w.x + nx * spread - Math.cos(w.a) * 2, w.y + ny * spread - Math.sin(w.a) * 2);
      g.moveTo(w.x - nx * spread, w.y - ny * spread); g.lineTo(w.x - nx * spread - Math.cos(w.a) * 2, w.y - ny * spread - Math.sin(w.a) * 2);
      g.stroke();
      if (w.r > 1.6 && i % 2 === 0) {
        g.fillStyle = 'rgba(255,255,255,' + (w.life * 0.35) + ')';
        g.beginPath(); g.arc(w.x, w.y, 1.5 + (1 - w.life) * 2, 0, U.TAU); g.fill();
      }
    }
    g.restore();
  }

  // ───────── 効果 ─────────
  R.burst = function (x, y, col, n, power) {
    for (let i = 0; i < (n || 16); i++) {
      const a = Math.random() * U.TAU, sp = (power || 40) * (0.4 + Math.random() * 0.8);
      R.fx.push({ k: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, col: col || [255, 220, 140], r: 1 + Math.random() * 1.6 });
    }
  };
  R.ring = function (x, y, col) { R.fx.push({ k: 'ring', x, y, life: 1, col: col || [255, 250, 230] }); };
  R.spray = function (x, y, a, n) {
    for (let i = 0; i < n; i++) {
      const aa = a + Math.PI + (Math.random() - 0.5) * 1.6, sp = 18 + Math.random() * 26;
      R.fx.push({ k: 'spark', x: x + (Math.random() - 0.5) * 4, y: y + (Math.random() - 0.5) * 4, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, life: 0.7, col: [240, 252, 255], r: 0.8 + Math.random() });
    }
  };
  function drawFX(g, v, dt) {
    for (let i = R.fx.length - 1; i >= 0; i--) {
      const f = R.fx[i];
      f.life -= dt * (f.k === 'ring' ? 1.1 : 1.4);
      if (f.life <= 0) { R.fx.splice(i, 1); continue; }
      if (f.k === 'spark') {
        f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; f.vy *= 0.94;
        g.fillStyle = U.rgba(f.col, f.life);
        g.beginPath(); g.arc(f.x, f.y, f.r, 0, U.TAU); g.fill();
      } else if (f.k === 'ring') {
        g.strokeStyle = U.rgba(f.col, f.life * 0.8); g.lineWidth = 1.6;
        g.beginPath(); g.ellipse(f.x, f.y, (1 - f.life) * 34 + 4, ((1 - f.life) * 34 + 4) * 0.7, 0, 0, U.TAU); g.stroke();
      }
    }
  }

  // ───────── 名札と依頼の印（画面座標）─────────
  function drawLabels(g, v, time) {
    g.save();
    g.setTransform(v.px, 0, 0, v.px, 0, 0);
    for (const k in W.nodes) {
      if (!v.open.has(k) || (v.labelsOnly && !v.labelsOnly.has(k))) continue;
      const n = W.nodes[k];
      const hov = v.hover === k, sel = v.sel === k;
      const p = R.w2s(v.cam, n.label[0], n.label[1]);
      const big = hov || sel;
      g.font = (big ? '800 16px ' : '700 13px ') + SM.FONT_SERIF;
      const tw = g.measureText(n.name).width;
      const w = tw + 14, h = big ? 24 : 20;
      g.fillStyle = sel ? 'rgba(255,236,190,0.97)' : hov ? 'rgba(255,248,232,0.97)' : 'rgba(244,236,216,0.86)';
      g.shadowColor = 'rgba(0,0,0,0.25)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
      roundRect(g, p[0] - w / 2, p[1] - h / 2, w, h, 4); g.fill();
      g.shadowColor = 'transparent';
      g.fillStyle = '#2a2622'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(n.name, p[0], p[1] + 1);
    }
    g.restore();
  }
  // 錨の印（待てる場所）：舟より下に描く
  function drawNodeDots(g, v, time) {
    g.save();
    g.setTransform(v.px, 0, 0, v.px, 0, 0);
    for (const k in W.nodes) {
      if (!v.open.has(k)) continue;
      const n = W.nodes[k];
      const np = R.w2s(v.cam, n.x, n.y);
      const canStop = n.kind !== 'sandbar' || Sim.heightF(v.ctx, v.tDisp) <= n.land;
      drawNodeDot(g, np[0], np[1], n, v.hover === k || v.sel === k, canStop, time, v);
    }
    g.restore();
  }
  function drawNodeDot(g, x, y, n, hi, canStop, time, v) {
    const r = hi ? 9 : 7;
    g.save();
    g.translate(x, y);
    if (hi) { g.fillStyle = 'rgba(255,220,140,0.35)'; g.beginPath(); g.arc(0, 0, 16 + Math.sin(time * 5) * 2, 0, U.TAU); g.fill(); }
    g.fillStyle = canStop ? '#f6efdc' : 'rgba(246,239,220,0.45)';
    g.strokeStyle = n.kind === 'cove' || n.kind === 'sandbar' ? '#2b3f6b' : '#5a3a24'; g.lineWidth = 1.6;
    g.beginPath(); g.arc(0, 0, r, 0, U.TAU); g.fill(); g.stroke();
    // 錨の印
    g.strokeStyle = canStop ? '#2b3f6b' : 'rgba(43,63,107,0.4)'; g.lineWidth = 1.4; g.lineCap = 'round';
    const s = r / 7;
    g.beginPath(); g.moveTo(0, -4 * s); g.lineTo(0, 4 * s);
    g.moveTo(-2.6 * s, -1.6 * s); g.lineTo(2.6 * s, -1.6 * s);
    g.moveTo(-4 * s, 1.4 * s); g.quadraticCurveTo(-3 * s, 4.4 * s, 0, 4 * s); g.quadraticCurveTo(3 * s, 4.4 * s, 4 * s, 1.4 * s);
    g.stroke();
    g.fillStyle = canStop ? '#2b3f6b' : 'rgba(43,63,107,0.4)'; g.beginPath(); g.arc(0, -4.6 * s, 1.3 * s, 0, U.TAU); g.fill();
    g.restore();
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  R.roundRect = roundRect;

  // 依頼の印：受け取り（札）と届け先（まる印）
  function drawMarkers(g, v, time) {
    if (!v.markers) return;
    g.save();
    g.setTransform(v.px, 0, 0, v.px, 0, 0);
    for (const m of v.markers) {
      const n = W.nodes[m.node];
      const base = R.w2s(v.cam, n.label[0], n.label[1]);
      const list = m.items;
      const total = list.length;
      list.forEach((it, i) => {
        const x = base[0] + (i - (total - 1) / 2) * 30, y = base[1] - 30 + Math.sin(time * 2.4 + i) * (it.kind === 'deliver' ? 2.2 : 1);
        const col = it.main ? '#c8452f' : '#2b3f6b';
        g.save();
        g.globalAlpha = it.dim ? 0.5 : 1;
        if (it.kind === 'deliver') {
          // 届け先：輪が脈打つ
          const pr = 13 + (Math.sin(time * 4) + 1) * 2.2;
          g.strokeStyle = col; g.lineWidth = 2; g.globalAlpha *= 0.55;
          g.beginPath(); g.arc(x, y, pr, 0, U.TAU); g.stroke();
          g.globalAlpha = it.dim ? 0.5 : 1;
          g.fillStyle = '#fffaf0'; g.strokeStyle = col; g.lineWidth = 2.4;
          g.beginPath(); g.arc(x, y, 12, 0, U.TAU); g.fill(); g.stroke();
          g.drawImage(SM.Art.icon(it.item, 18), x - 9, y - 9, 18, 18);
          g.fillStyle = col; g.beginPath(); g.moveTo(x - 4, y + 13); g.lineTo(x + 4, y + 13); g.lineTo(x, y + 18); g.fill();
        } else {
          // 受け取り：札
          g.fillStyle = '#fbf4e2'; g.strokeStyle = col; g.lineWidth = 2;
          roundRect(g, x - 12, y - 12, 24, 24, 4); g.fill(); g.stroke();
          g.drawImage(SM.Art.icon(it.item, 18), x - 9, y - 10, 18, 18);
          if (it.ready) {
            g.font = '800 10px ' + SM.FONT_SANS; g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillStyle = '#2a2622'; g.fillRect(x - 15, y + 12, 30, 12);
            g.fillStyle = '#fff4dc'; g.fillText(it.ready, x, y + 18.5);
          }
        }
        g.restore();
      });
    }
    g.restore();
  }

  SM.R = R;
})(window);
