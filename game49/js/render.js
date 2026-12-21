// ふみあと崖町 ― 描画（空・地形・建物・住民・光・粒子・チョークの想像）
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, U = FM.U, Wd = FM.World, A = FM.Art, A2 = FM.Art2;
  const T = D.T, W = D.W, H = D.H, CS = D.CS, N = W * H, SEA = D.SEA;
  const WPX = W * CS, HPX = H * CS;
  const CH = 16, CPX = CH * CS;
  const CW = Math.ceil(W / CH), CHN = Math.ceil(H / CH);
  const M = Wd.M;

  const R = {
    cv: null, g: null, dpr: 1, zd: 2, cam: { x: 0, y: 0 }, vw: 0, vh: 0, t: 0,
    chunks: new Array(CW * CHN).fill(null), chunkOK: new Uint8Array(CW * CHN),
    lastTer: null, lastBg: null, worldVer: -1,
    parts: [], known: new Map(), liftPos: {}, lastFrame: {},
    wind: 0.6, windT: 0, expo: null, lm: null, lmg: null, lmBase: null, lmKey: '',
    farWall: null,
  };

  // ---------------- 色 ----------------
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const rgb = (c, a) => a === undefined ? 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')' : 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
  function hh(x, y) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const SKYK = [
    [0, '#070b22', '#141a3e', 0.16, [6, 10, 30]],
    [4.6, '#0b1030', '#1c2450', 0.18, [6, 10, 30]],
    [5.6, '#3a3f7a', '#e89a7a', 0.45, [40, 30, 60]],
    [6.7, '#6d9fd8', '#f6d2a6', 0.86, [30, 20, 30]],
    [8, '#4f8fd6', '#bfe3f2', 1, [10, 10, 20]],
    [16.6, '#4f8fd6', '#c4e4f0', 1, [10, 10, 20]],
    [18.2, '#5a6aa8', '#f3a25e', 0.74, [60, 26, 40]],
    [19.6, '#2a2a5e', '#a8506a', 0.42, [32, 18, 46]],
    [21, '#0b1030', '#1c2450', 0.2, [6, 10, 30]],
    [24, '#070b22', '#141a3e', 0.16, [6, 10, 30]],
  ].map(k => [k[0], hex(k[1]), hex(k[2]), k[3], k[4]]);
  function skyAt(h) {
    for (let i = 0; i < SKYK.length - 1; i++) {
      const a = SKYK[i], b = SKYK[i + 1];
      if (h >= a[0] && h <= b[0]) {
        const t = (h - a[0]) / (b[0] - a[0]);
        return { top: mix(a[1], b[1], t), bot: mix(a[2], b[2], t), day: a[3] + (b[3] - a[3]) * t, ov: mix(a[4], b[4], t) };
      }
    }
    const a = SKYK[0];
    return { top: a[1], bot: a[2], day: a[3], ov: a[4] };
  }

  // ---------------- 初期化・カメラ ----------------
  function init(cv) {
    R.cv = cv;
    R.g = cv.getContext('2d');
    R.lm = document.createElement('canvas'); R.lm.width = W * 2; R.lm.height = H * 2;
    R.lmg = R.lm.getContext('2d');
    R.lmBase = document.createElement('canvas'); R.lmBase.width = W * 2; R.lmBase.height = H * 2;
    R.fg = document.createElement('canvas'); R.fgg = R.fg.getContext('2d');
    makeGlows();
    resize();
  }
  function resize() {
    const dpr = Math.max(1, Math.min(3, G.devicePixelRatio || 1));
    R.dpr = dpr;
    const w = Math.floor(G.innerWidth * dpr), h = Math.floor(G.innerHeight * dpr);
    R.cv.width = w; R.cv.height = h;
    if (R.fg) { R.fg.width = w; R.fg.height = h; }
    R.cv.style.width = G.innerWidth + 'px'; R.cv.style.height = G.innerHeight + 'px';
    R.vw = w; R.vh = h;
    clampCam();
  }
  function zoomLevels() { return [1, 2, 3, 4, 5, 6].filter(z => z <= Math.max(3, Math.round(3 * R.dpr))); }
  function clampCam() {
    const vw = R.vw / R.zd, vh = R.vh / R.zd;
    if (vw >= WPX) R.cam.x = (WPX - vw) / 2; else R.cam.x = U.clamp(R.cam.x, 0, WPX - vw);
    if (vh >= HPX) R.cam.y = (HPX - vh) / 2; else R.cam.y = U.clamp(R.cam.y, 0, HPX - vh);
  }
  function screenToWorld(sx, sy) { return [R.cam.x + sx * R.dpr / R.zd, R.cam.y + sy * R.dpr / R.zd]; }
  function worldToScreen(wx, wy) { return [(wx - R.cam.x) * R.zd / R.dpr, (wy - R.cam.y) * R.zd / R.dpr]; }
  function centerOn(wx, wy) { R.cam.x = wx - R.vw / R.zd / 2; R.cam.y = wy - R.vh / R.zd / 2; clampCam(); }
  function setZoom(z, sx, sy) {
    const [wx, wy] = sx === undefined ? [R.cam.x + R.vw / R.zd / 2, R.cam.y + R.vh / R.zd / 2] : screenToWorld(sx, sy);
    R.zd = z;
    if (sx === undefined) centerOn(wx, wy);
    else { R.cam.x = wx - sx * R.dpr / R.zd; R.cam.y = wy - sy * R.dpr / R.zd; clampCam(); }
  }
  function view() {
    const x0 = R.cam.x, y0 = R.cam.y, x1 = x0 + R.vw / R.zd, y1 = y0 + R.vh / R.zd;
    return { x0, y0, x1, y1, cx0: Math.max(0, Math.floor(x0 / CS) - 1), cy0: Math.max(0, Math.floor(y0 / CS) - 1), cx1: Math.min(W - 1, Math.ceil(x1 / CS) + 1), cy1: Math.min(H - 1, Math.ceil(y1 / CS) + 1) };
  }
  function worldXf(g) {
    const z = R.zd;
    g.setTransform(z, 0, 0, z, -Math.round(R.cam.x * z), -Math.round(R.cam.y * z));
  }

  // ---------------- 地形のチャンク ----------------
  const MAT = {
    rock: [hex('#b08a63'), hex('#9f7c5c'), hex('#8a7160'), hex('#776758'), hex('#685e57')],
    soil: hex('#7a5634'), grass: hex('#5f9a3e'), grassL: hex('#86c25a'), grassD: hex('#3f6f2e'),
    sand: hex('#e2c98f'), sandD: hex('#c9ad74'), sandL: hex('#f2e0b0'),
    basalt: hex('#3e4252'), rubble: hex('#7e746c'), vent: hex('#2a1a16'), cave: hex('#3b302b'), far: hex('#5a5866'),
    gold: hex('#f2c94c'), crys: hex('#6ad0f0'),
  };
  function isOpenT(t) { return t === T.AIR || t === T.WATER; }
  function openAt(w, x, y) {
    if (y < 0) return true;
    if (x < 0) x = 0; if (x >= W) x = W - 1;
    if (y >= H) return false;
    return isOpenT(w.ter[y * W + x]);
  }
  // 地層ごとの色味（黄土・灰・赤み・砂色）
  const BANDS = [[1.0, 0.97, 0.92], [0.93, 0.93, 0.97], [1.06, 0.95, 0.86], [0.99, 0.98, 0.95], [1.03, 1.0, 0.9]];
  function rockColor(px, py) {
    const bp = (py + Math.sin(px * 0.021) * 7 + Math.sin(px * 0.007) * 12) / 22;
    const band = Math.floor(bp), frac = bp - band;
    const depth = U.clamp((py / CS - 26) / 80, 0, 1);
    const k = depth * 4;
    const i0 = Math.min(3, Math.floor(k));
    let c = mix(MAT.rock[i0], MAT.rock[i0 + 1], k - i0);
    const hv = BANDS[((band % 5) + 5) % 5];
    const bt = (band % 3 === 0 ? 0.9 : band % 3 === 1 ? 1.05 : 0.98);
    const n = U.vnoise(px / 9, py / 7, 3) * 0.18 - 0.09 + (hh(px, py) - 0.5) * 0.08;
    let f = bt + n;
    // 層の境目の細い線
    if (frac < 0.045) f *= 0.82; else if (frac < 0.09) f *= 1.06;
    return [c[0] * f * hv[0], c[1] * f * hv[1], c[2] * f * hv[2]];
  }
  // 岩に埋まった石ころ（セルごとに一つまで）
  function stoneAt(cx, cy, lx, ly) {
    const r0 = hh(cx * 3 + 11, cy * 5 + 7);
    if (r0 > 0.16) return 0;
    const sx = 3 + Math.floor(hh(cx, cy * 9) * 10), sy = 3 + Math.floor(hh(cx * 7, cy) * 10);
    const rx = 2 + Math.floor(r0 * 12) % 3, ry = 1 + Math.floor(r0 * 31) % 2;
    const dx = (lx - sx) / rx, dy = (ly - sy) / ry;
    const d = dx * dx + dy * dy;
    if (d > 1.15) return 0;
    if (d > 0.75) return dy > 0 ? 1 : 4;   // 輪郭（下は影、上は縁）
    return dy < -0.3 ? 3 : 2;              // 上は光、中は石の色
  }
  function computeFarWall(w) {
    const fw = new Uint8Array(N);
    for (let y = 27; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (w.ter[i] !== T.AIR || w.bg[i]) continue;
        let l = false, r = false;
        for (let k = 1; k <= 14 && !l; k++) if (x - k >= 0 && !isOpenT(w.ter[i - k])) l = true;
        for (let k = 1; k <= 14 && !r; k++) if (x + k < W && !isOpenT(w.ter[i + k])) r = true;
        if (l && r && x > 60) fw[i] = 1;
      }
    }
    R.farWall = fw;
  }

  function paintCell(w, cx, cy, d, ox, oy) {
    const i = cy * W + cx;
    const t = w.ter[i];
    const stride = CPX * 4;
    const put = (lx, ly, c, a) => {
      const o = (oy + ly) * stride + (ox + lx) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = a === undefined ? 255 : a;
    };
    const X0 = cx * CS, Y0 = cy * CS;
    if (t === T.WATER) return;
    if (t === T.AIR) {
      const bg = w.bg[i];
      if (bg || R.farWall[i]) {
        const base = bg ? MAT.cave : MAT.far;
        const oL = !openAt(w, cx - 1, cy), oR = !openAt(w, cx + 1, cy), oU = !openAt(w, cx, cy - 1), oD = !openAt(w, cx, cy + 1);
        for (let ly = 0; ly < CS; ly++) for (let lx = 0; lx < CS; lx++) {
          const px = X0 + lx, py = Y0 + ly;
          let f = 0.9 + U.vnoise(px / 6, py / 5, 9) * 0.2 + (hh(px, py) - 0.5) * 0.06;
          if (bg === 2) {
            // 自然の洞穴：奥の岩肌
            f *= 0.92 + 0.08 * Math.sin(px * 0.5 + U.vnoise(px / 4, py / 9, 7) * 5);
          } else if (bg) {
            const bx = Math.floor((px + (Math.floor(py / 6) % 2) * 5) / 10), by = Math.floor(py / 6);
            if ((px + (Math.floor(py / 6) % 2) * 5) % 10 === 0 || py % 6 === 0) f *= 0.82;
            f *= 0.92 + hh(bx, by) * 0.16;
          } else {
            f *= 0.92 + 0.08 * Math.sin(px * 0.7 + U.vnoise(px / 3, py / 20, 4) * 4);
          }
          let ao = 1;
          if (oL && lx < 4) ao = Math.min(ao, 0.62 + lx * 0.1);
          if (oR && lx > 11) ao = Math.min(ao, 0.62 + (15 - lx) * 0.1);
          if (oU && ly < 4) ao = Math.min(ao, 0.6 + ly * 0.1);
          if (oD && ly > 12) ao = Math.min(ao, 0.75 + (15 - ly) * 0.08);
          f *= ao;
          if (bg === 1) put(lx, ly, [base[0] * f, base[1] * f, base[2] * f]);
          else { const rc = rockColor(px, py); put(lx, ly, [rc[0] * f * 0.5, rc[1] * f * 0.48, rc[2] * f * 0.5]); }
        }
      }
      // 草の葉先（下が草地のとき）
      if (cy + 1 < H && w.ter[i + W] === T.SOIL && !bg) {
        for (let lx = 0; lx < CS; lx++) {
          const px = X0 + lx;
          const hgt = Math.floor(hh(px, 77) * 4.5);
          for (let k = 0; k < hgt; k++) put(lx, CS - 1 - k, k === hgt - 1 ? MAT.grassL : MAT.grass);
          if (hh(px, 91) < 0.05) { const fc = [[240, 90, 110], [250, 220, 80], [180, 140, 240], [255, 255, 255]][Math.floor(hh(px, 5) * 4)]; put(lx, CS - 1 - hgt, fc); }
        }
      } else if (cy + 1 < H && (w.ter[i + W] === T.ROCK) && !bg && !R.farWall[i] && cy < SEA) {
        // 岩棚の苔
        for (let lx = 0; lx < CS; lx++) { const px = X0 + lx; if (hh(px, cy * 3) < 0.25) put(lx, CS - 1, MAT.grass); if (hh(px, cy * 7) < 0.08) put(lx, CS - 2, MAT.grassL); }
      }
      return;
    }
    const oU = openAt(w, cx, cy - 1), oD = openAt(w, cx, cy + 1), oL = openAt(w, cx - 1, cy), oR = openAt(w, cx + 1, cy);
    const caveU = oU && cy > 0 && (w.bg[i - W] >= 1);
    for (let ly = 0; ly < CS; ly++) for (let lx = 0; lx < CS; lx++) {
      const px = X0 + lx, py = Y0 + ly;
      // 角を丸める
      if ((oU && oL && lx + ly < 2) || (oU && oR && (15 - lx) + ly < 2) || (oD && oL && lx + (15 - ly) < 2) || (oD && oR && (15 - lx) + (15 - ly) < 2)) continue;
      let c;
      if (t === T.ROCK || t === T.ORE) {
        c = rockColor(px, py);
        const ck = hh(cx * 7 + 1, cy * 13 + 5);
        if (ck < 0.18) { // ひび
          const a = Math.floor(hh(cx, cy) * 10) + 3;
          if (Math.abs((lx - a) - (ly - 4) * (ck < 0.09 ? 1 : -1)) < 1 && ly > 3 && ly < 12) c = [c[0] * 0.62, c[1] * 0.62, c[2] * 0.62];
        }
        if (hh(px >> 1, py >> 1) < 0.012) c = [c[0] * 1.18, c[1] * 1.16, c[2] * 1.12];
        if (t === T.ROCK) {
          const st = stoneAt(cx, cy, lx, ly);
          if (st === 1) c = [c[0] * 0.66, c[1] * 0.64, c[2] * 0.64];
          else if (st === 2) c = [c[0] * 0.9 + 14, c[1] * 0.9 + 14, c[2] * 0.9 + 16];
          else if (st === 3) c = [c[0] * 0.9 + 40, c[1] * 0.9 + 38, c[2] * 0.9 + 36];
          else if (st === 4) c = [c[0] * 0.82, c[1] * 0.8, c[2] * 0.8];
        }
        if (t === T.ORE) {
          const g1 = hh(cx, cy * 3) < 0.5 ? MAT.gold : MAT.crys;
          const gx = [4, 10, 7, 12], gy = [5, 4, 10, 11];
          for (let k = 0; k < 4; k++) {
            const dx = lx - gx[k], dy = ly - gy[k];
            if (dx * dx + dy * dy <= 2) { c = (dx === -1 && dy === -1) ? [255, 250, 220] : g1; }
          }
        }
        if (cy >= 26 && cy <= 31 && cx > 76 && w.ter[(cy - 1) * W + cx] !== T.AIR && hh(px, py * 3) < 0.03) c = [120, 84, 52];
      } else if (t === T.SOIL) {
        const f = 0.9 + U.vnoise(px / 5, py / 4, 11) * 0.18 + (hh(px, py) - 0.5) * 0.1;
        c = [MAT.soil[0] * f, MAT.soil[1] * f, MAT.soil[2] * f];
        if (hh(px >> 1, py >> 1) < 0.03) c = [150, 130, 110];
        // 根っこ
        const root = Math.sin(px * 0.35 + Math.floor(px / 23) * 2) * 3 + 8;
        if (Math.abs(ly - root) < 0.6 && hh(px >> 2, cy) < 0.5) c = [92, 66, 40];
      } else if (t === T.SAND) {
        const f = 0.95 + (hh(px, py) - 0.5) * 0.08;
        c = [MAT.sand[0] * f, MAT.sand[1] * f, MAT.sand[2] * f];
        const r = hh(px, py * 7);
        if (r < 0.06) c = MAT.sandD; else if (r > 0.97) c = MAT.sandL;
        if (py > (SEA - 1) * CS + 6 && py < SEA * CS + 4) c = mix(c, [150, 128, 96], 0.35);
        if (hh(px * 3, py) < 0.004) c = [240, 190, 180];
      } else if (t === T.BASALT) {
        const col = Math.floor((px + 1) / 5);
        const f = 0.85 + hh(col, 3) * 0.25 + (hh(px, py) - 0.5) * 0.05;
        c = [MAT.basalt[0] * f, MAT.basalt[1] * f, MAT.basalt[2] * f];
        if ((px + 1) % 5 === 0) c = [30, 32, 42];
        const cap = (Math.floor(py / 9) + col) % 4 === 0 && py % 9 === 0;
        if (cap) c = [30, 32, 42];
      } else if (t === T.RUBBLE) {
        // 崩れて積み重なった石（ゆがんだ格子の、いちばん近い点ごとに一つの石）
        const G6 = 6;
        const gx = Math.floor(px / G6), gy = Math.floor(py / G6);
        let d1 = 1e9, d2 = 1e9, id = 0;
        for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
          const qx = gx + ox, qy = gy + oy;
          const sx = qx * G6 + hh(qx, qy * 7) * G6, sy = qy * G6 + hh(qx * 5, qy) * G6;
          const d = (px - sx) * (px - sx) * 0.8 + (py - sy) * (py - sy);
          if (d < d1) { d2 = d1; d1 = d; id = qx * 131 + qy; } else if (d < d2) d2 = d;
        }
        const f = 0.68 + hh(id, 3) * 0.42;
        c = [MAT.rubble[0] * f, MAT.rubble[1] * f, MAT.rubble[2] * f * 0.95];
        const gap = Math.sqrt(d2) - Math.sqrt(d1);
        if (gap < 0.9) c = [44, 37, 34];
        else if (gap < 1.8) c = [c[0] * 0.78, c[1] * 0.76, c[2] * 0.76];
        else if (hh(px, py * 3) < 0.07) c = [c[0] * 1.12, c[1] * 1.1, c[2] * 1.08];
        // 古い坑木（ところどころ斜めに残る）
        const by = Math.floor(py / 40);
        if (hh(by, 77) < 0.55) {
          const yy = by * 40 + 12 + Math.floor(hh(by, 5) * 14) + Math.floor((px % 32) * (hh(by, 9) - 0.5) * 0.5);
          if (py === yy || py === yy + 1) c = [118, 82, 48];
          else if (py === yy + 2) c = [70, 48, 30];
        }
      } else if (t === T.VENT) {
        const mid = 7.5 + Math.sin(py * 0.3) * 1.5;
        const dd = Math.abs(lx - mid);
        if (dd < 1.2) c = [255, 170, 70];
        else if (dd < 2.5) c = [200, 80, 30];
        else if (dd < 4) c = [90, 40, 30];
        else c = rockColor(px, py).map(v => v * 0.6);
      }
      if (!c) continue;
      // ふち：輪郭・光・影
      let edge = 0;
      if (oU && ly === 0) edge = -1; else if (oL && lx === 0) edge = -1; else if (oR && lx === 15) edge = -1; else if (oD && ly === 15) edge = -1;
      else if ((oU && ly === 0) || (oU && oL && lx + ly === 2) || (oU && oR && (15 - lx) + ly === 2)) edge = -1;
      if (edge < 0) c = [c[0] * 0.42, c[1] * 0.38, c[2] * 0.38];
      else {
        if (oU && ly <= 2 && !caveU) c = [Math.min(255, c[0] * 1.18 + 8), Math.min(255, c[1] * 1.16 + 8), Math.min(255, c[2] * 1.1 + 6)];
        else if (oU && ly <= 1) c = [c[0] * 1.1, c[1] * 1.08, c[2] * 1.05];
        if (oL && lx <= 1) c = [c[0] * 1.1, c[1] * 1.08, c[2] * 1.05];
        if (oR && lx >= 14) c = [c[0] * 0.8, c[1] * 0.8, c[2] * 0.82];
        if (oD && ly >= 13) c = [c[0] * 0.72, c[1] * 0.72, c[2] * 0.75];
        // 草の縁
        if (t === T.SOIL && oU && ly <= 3 && !caveU) {
          const gh = 2 + Math.floor(hh(px, 31) * 2.5);
          if (ly < gh) c = ly === 0 ? MAT.grassL : (ly === gh - 1 ? MAT.grassD : MAT.grass);
        }
        if ((t === T.ROCK) && oU && ly <= 1 && !caveU && cy < SEA - 1 && hh(px, cy) < 0.4 && !R.farWall[i - W]) c = MAT.grass;
      }
      put(lx, ly, c);
    }
  }

  function chunkFor(w, ci, cj) {
    const k = cj * CW + ci;
    if (R.chunkOK[k]) return R.chunks[k];
    let c = R.chunks[k];
    if (!c) { c = document.createElement('canvas'); c.width = CPX; c.height = CPX; R.chunks[k] = c; }
    const g = c.getContext('2d');
    const img = g.createImageData(CPX, CPX);
    for (let ly = 0; ly < CH; ly++) for (let lx = 0; lx < CH; lx++) {
      const cx = ci * CH + lx, cy = cj * CH + ly;
      if (cx >= W || cy >= H) continue;
      paintCell(w, cx, cy, img.data, lx * CS, ly * CS);
    }
    g.putImageData(img, 0, 0);
    R.chunkOK[k] = 1;
    return c;
  }

  function syncWorld(w) {
    if (R.worldVer === w.ver) return;
    R.worldVer = w.ver;
    if (!R.lastTer) {
      R.lastTer = new Uint8Array(w.ter); R.lastBg = new Uint8Array(w.bg);
      computeFarWall(w); R.chunkOK.fill(0);
    } else {
      let changed = false;
      for (let i = 0; i < N; i++) {
        if (R.lastTer[i] !== w.ter[i] || R.lastBg[i] !== w.bg[i]) {
          changed = true;
          const x = i % W, y = (i / W) | 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const ci = Math.floor((x + dx) / CH), cj = Math.floor((y + dy) / CH);
            if (ci >= 0 && cj >= 0 && ci < CW && cj < CHN) R.chunkOK[cj * CW + ci] = 0;
          }
        }
      }
      if (changed) { R.lastTer.set(w.ter); R.lastBg.set(w.bg); computeFarWall(w); }
    }
    computeExposure(w);
    R.lmKey = '';
  }
  function resetWorld() { bulbCache = null; R.lastTer = null; R.worldVer = -1; R.known.clear(); R.parts.length = 0; }

  // ---------------- 明るさ（日光の届き方） ----------------
  function computeExposure(w) {
    const dist = new Uint8Array(N).fill(255);
    const q = new Int32Array(N);
    let qh = 0, qt = 0;
    for (let i = 0; i < N; i++) {
      const t = w.ter[i];
      if ((t === T.AIR && !w.bg[i]) || t === T.WATER) { dist[i] = 0; q[qt++] = i; }
    }
    while (qh < qt) {
      const c = q[qh++];
      const x = c % W, y = (c / W) | 0, d = dist[c] + 1;
      if (d > 30) continue;
      if (x > 0 && dist[c - 1] > d) { dist[c - 1] = d; q[qt++] = c - 1; }
      if (x < W - 1 && dist[c + 1] > d) { dist[c + 1] = d; q[qt++] = c + 1; }
      if (y > 0 && dist[c - W] > d) { dist[c - W] = d; q[qt++] = c - W; }
      if (y < H - 1 && dist[c + W] > d) { dist[c + W] = d; q[qt++] = c + W; }
    }
    R.expo = dist;
  }
  function buildLightBase(w, sky) {
    const key = sky.day.toFixed(2) + '|' + R.worldVer;
    if (key === R.lmKey) return;
    R.lmKey = key;
    const g = R.lmBase.getContext('2d');
    const img = g.createImageData(W * 2, H * 2);
    const d = img.data;
    const day = sky.day;
    const ov = sky.ov;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const dist = R.expo[i];
      const t = w.ter[i];
      const e = U.clamp(1 - dist / 5, 0, 1);
      let b;
      if (isOpenT(t)) {
        const cave = Math.max(0.3, 1 - dist * 0.09) * (0.78 + 0.22 * day);
        b = e * Math.max(day, 0.3) + (1 - e) * cave;
      } else {
        const rk = Math.max(0.56, 1 - dist * 0.045) * (0.45 + 0.55 * day);
        b = dist <= 1 ? day : e * day + (1 - e) * rk;
        if (y >= SEA) b *= 0.85;
      }
      const a = Math.round(U.clamp(1 - b, 0, 0.86) * 255);
      for (let k = 0; k < 4; k++) {
        const o = ((y * 2 + (k >> 1)) * W * 2 + x * 2 + (k & 1)) * 4;
        d[o] = ov[0]; d[o + 1] = ov[1]; d[o + 2] = ov[2]; d[o + 3] = a;
      }
    }
    g.putImageData(img, 0, 0);
  }

  // 光の形（キャッシュ）
  const GLOW = {};
  function makeGlows() {
    const mkG = (key, inner, outer) => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d');
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, inner); gr.addColorStop(0.35, outer); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      GLOW[key] = c;
    };
    mkG('cut', 'rgba(255,255,255,1)', 'rgba(255,255,255,0.55)');
    mkG('warm', 'rgba(255,190,110,0.9)', 'rgba(255,150,60,0.25)');
    mkG('fire', 'rgba(255,170,70,1)', 'rgba(255,110,30,0.35)');
    mkG('cool', 'rgba(150,220,255,0.9)', 'rgba(90,200,230,0.25)');
    mkG('gold', 'rgba(255,230,140,1)', 'rgba(255,200,80,0.35)');
    mkG('pink', 'rgba(255,160,200,1)', 'rgba(255,120,170,0.3)');
  }

  // ---------------- 空 ----------------
  const CLOUDS = [];
  function cloudCanvas(seed) {
    const w = 60 + Math.floor(hh(seed, 1) * 50), h = 22;
    const [c, g] = A.mk(w, h + 6);
    const n = 4 + Math.floor(hh(seed, 2) * 3);
    for (let k = 0; k < n; k++) {
      const cx = 10 + (w - 20) * (k / (n - 1)), cy = 14 - hh(seed, k + 3) * 6, r = 6 + hh(seed, k + 9) * 6;
      A.circ(g, cx, cy, Math.floor(r), '#ffffff');
    }
    g.fillStyle = 'rgba(150,170,200,0.55)';
    g.fillRect(4, 18, w - 8, 2);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(170,190,215,0.6)'; g.fillRect(0, 16, w, 10);
    return c;
  }
  for (let k = 0; k < 9; k++) CLOUDS.push({ c: null, seed: k * 13 + 5, x: hh(k, 7) * WPX * 1.2, y: 60 + hh(k, 8) * 700, sp: 3 + hh(k, 9) * 5 });

  function drawSky(g, S, sky, v) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    const gr = g.createLinearGradient(0, 0, 0, R.vh);
    gr.addColorStop(0, rgb(sky.top)); gr.addColorStop(1, rgb(sky.bot));
    g.fillStyle = gr; g.fillRect(0, 0, R.vw, R.vh);
    const h = FM.Sim.hourOf(S);
    const z = R.zd;
    // 星
    if (sky.day < 0.6) {
      const a = U.clamp((0.6 - sky.day) / 0.4, 0, 1);
      for (let k = 0; k < 140; k++) {
        const sx = hh(k, 1) * R.vw, sy = hh(k, 2) * R.vh * 0.75;
        const tw = 0.5 + 0.5 * Math.sin(R.t * (1 + hh(k, 3) * 2) + k);
        g.fillStyle = 'rgba(255,250,230,' + (a * (0.35 + 0.65 * tw) * (hh(k, 4) < 0.15 ? 1 : 0.6)).toFixed(2) + ')';
        const s = (hh(k, 5) < 0.1 ? 2 : 1) * Math.max(1, Math.round(z / 2));
        g.fillRect(Math.round(sx), Math.round(sy), s, s);
      }
    }
    // 太陽・月
    const sunT = (h - 5.6) / (19.4 - 5.6);
    const px = Math.max(2, Math.round(z * 1.5));
    if (sunT > -0.05 && sunT < 1.05) {
      const sx = R.vw * (0.12 + 0.76 * sunT), sy = R.vh * (0.62 - 0.5 * Math.sin(Math.PI * U.clamp(sunT, 0, 1)));
      g.globalAlpha = 0.25; g.drawImage(GLOW.gold, sx - 60 * px, sy - 60 * px, 120 * px, 120 * px); g.globalAlpha = 1;
      pixCircle(g, sx, sy, 7, px, sunT < 0.12 || sunT > 0.88 ? '#ffb070' : '#fff1b8');
    }
    const moonT = ((h + 24 - 19) % 24) / 11;
    if (moonT >= 0 && moonT <= 1) {
      const sx = R.vw * (0.15 + 0.7 * moonT), sy = R.vh * (0.55 - 0.42 * Math.sin(Math.PI * moonT));
      g.globalAlpha = 0.18; g.drawImage(GLOW.cool, sx - 40 * px, sy - 40 * px, 80 * px, 80 * px); g.globalAlpha = 1;
      pixCircle(g, sx, sy, 5, px, '#f4f0dc');
      pixCircle(g, sx + 3 * px, sy - 1 * px, 4, px, rgb(sky.top));
    }
  }
  function pixCircle(g, cx, cy, r, px, col) {
    g.fillStyle = col;
    for (let y = -r; y <= r; y++) {
      const w = Math.floor(Math.sqrt(r * r - y * y + r * 0.5));
      g.fillRect(Math.round(cx - w * px), Math.round(cy + y * px), (w * 2 + 1) * px, px);
    }
  }

  // 遠景（島・山なみ・雲）を世界座標で
  let ISLANDS = null, RIDGE = null;
  function farCanvases() {
    if (ISLANDS) return;
    const [ic, ig] = A.mk(900, 40);
    const isl = [[80, 120, 18], [300, 70, 10], [520, 160, 26], [760, 90, 14]];
    for (const [x, w, h] of isl) {
      for (let k = 0; k < w; k++) {
        const t = k / w;
        const hgt = Math.floor(h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.85 + hh(x + k, 3) * 0.15));
        ig.fillStyle = '#7d97b4'; ig.fillRect(x + k, 40 - hgt, 1, hgt);
        if (hgt > 2) { ig.fillStyle = '#8ea8c2'; ig.fillRect(x + k, 40 - hgt, 1, 1); }
      }
    }
    ig.fillStyle = '#c8d8e6'; ig.fillRect(538, 18, 2, 6); ig.fillRect(536, 16, 6, 2);
    ISLANDS = ic;
    const [rc, rg] = A.mk(1600, 120);
    for (let x = 0; x < 1600; x++) {
      const h1 = 50 + Math.sin(x * 0.004) * 30 + Math.sin(x * 0.013) * 12 + U.vnoise(x / 40, 0, 5) * 20;
      rg.fillStyle = '#8fa6a8'; rg.fillRect(x, 120 - h1, 1, h1);
      const h2 = 28 + Math.sin(x * 0.006 + 2) * 16 + U.vnoise(x / 25, 3, 6) * 14;
      rg.fillStyle = '#7f9a8c'; rg.fillRect(x, 120 - h2, 1, h2);
      if (hh(x, 9) < 0.08) { rg.fillStyle = '#6f8a7a'; rg.fillRect(x, 120 - h2 - 3, 1, 3); }
    }
    RIDGE = rc;
  }
  // 遠景は暗さの膜をかぶらないので、空の色で染めておく
  function tinted(src, key, col, a) {
    R.tint = R.tint || {};
    let t = R.tint[key];
    if (!t) { t = document.createElement('canvas'); t.width = src.width; t.height = src.height; t.k = ''; R.tint[key] = t; }
    const q = col.map(x => (x / 6 | 0) * 6);
    const k = q.join(',') + '|' + a.toFixed(2);
    if (t.k !== k) {
      const tg = t.getContext('2d');
      tg.globalCompositeOperation = 'copy'; tg.drawImage(src, 0, 0);
      tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = rgb(q, a.toFixed(2)); tg.fillRect(0, 0, t.width, t.height);
      tg.globalCompositeOperation = 'source-over';
      t.k = k;
    }
    return t;
  }
  function farTint(sky) {
    const night = 1 - U.clamp(sky.day, 0, 1);
    const c = mix(sky.top, sky.bot, 0.55);
    return { col: [c[0] * (0.8 - 0.3 * night), c[1] * (0.8 - 0.3 * night), c[2] * (0.85 - 0.25 * night)], a: Math.min(0.94, 0.12 + 0.95 * night) };
  }
  function drawFar(g, S, sky, v) {
    farCanvases();
    worldXf(g);
    const dayT = U.clamp(sky.day, 0.2, 1);
    const ft = farTint(sky);
    const night = 1 - U.clamp(sky.day, 0, 1);
    // 沖の海（水平線）
    const hz = SEA * CS - 26;
    const shoreX = 56 * CS;
    if (v.x0 < shoreX && v.y1 > hz - 40) {
      g.fillStyle = rgb(mix(mix([90, 140, 180], sky.bot, 0.35), [8, 12, 30], night * 0.8)); g.fillRect(Math.max(0, v.x0), hz, Math.min(shoreX, v.x1) - Math.max(0, v.x0), SEA * CS - hz);
      g.fillStyle = rgb(mix(mix([200, 225, 240], sky.bot, 0.3), [30, 40, 70], night * 0.8), 0.7);
      for (let k = 0; k < 30; k++) { const x = (hh(k, 1) * shoreX + R.t * 6 * (hh(k, 2) - 0.5)) % shoreX; g.fillRect(Math.round(x), hz + 3 + Math.floor(hh(k, 3) * 20), 3 + Math.floor(hh(k, 4) * 5), 1); }
      const ix = Math.round(v.x0 * 0.55 - 60);
      g.drawImage(tinted(ISLANDS, 'isl', ft.col, ft.a), ix, hz - 40);
    }
    // 山なみ（崖の上の奥）
    const rx = 70 * CS + (v.x0 - 70 * CS) * 0.45;
    if (v.y0 < 26 * CS) {
      const yb = 26 * CS + 4;
      g.save();
      g.beginPath(); g.rect(74 * CS, 0, WPX, yb); g.clip();
      const rt = tinted(RIDGE, 'ridge', ft.col, ft.a);
      for (let k = -1; k < 3; k++) g.drawImage(rt, Math.round(rx + k * 1600), yb - 120 + Math.round((v.y0 - 10 * CS) * 0.12));
      g.restore();
    }
    // 雲
    for (const cl of CLOUDS) {
      if (!cl.c) cl.c = cloudCanvas(cl.seed);
      if (!R.snap) cl.x += cl.sp * R.dt * (0.5 + R.wind);
      if (cl.x > WPX + 200) cl.x = -200;
      const x = cl.x + (v.x0) * 0.3, y = cl.y + v.y0 * 0.2;
      g.globalAlpha = (0.45 + 0.4 * dayT);
      g.drawImage(tinted(cl.c, 'cl' + cl.seed, ft.col, ft.a * 0.9), Math.round(x), Math.round(y));
    }
    g.globalAlpha = 1;
  }

  // ---------------- 地形 ----------------
  function drawTerrain(g, S, v) {
    worldXf(g);
    const ci0 = Math.max(0, Math.floor(v.x0 / CPX)), ci1 = Math.min(CW - 1, Math.floor(v.x1 / CPX));
    const cj0 = Math.max(0, Math.floor(v.y0 / CPX)), cj1 = Math.min(CHN - 1, Math.floor(v.y1 / CPX));
    let made = 0;
    for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) {
      if (!R.chunkOK[cj * CW + ci]) { if (made > 3 && R.chunks[cj * CW + ci]) { g.drawImage(R.chunks[cj * CW + ci], ci * CPX, cj * CPX); continue; } made++; }
      g.drawImage(chunkFor(S.w, ci, cj), ci * CPX, cj * CPX);
    }
  }
  function warmChunks(S, budget) {
    let n = 0;
    for (let k = 0; k < CW * CHN && n < (budget || 2); k++) if (!R.chunkOK[k]) { chunkFor(S.w, k % CW, Math.floor(k / CW)); n++; }
    return n;
  }

  // ---------------- ふみあと ----------------
  function drawTrails(g, S, v, emph) {
    const tr = S.tr, F = S.w.F, w = S.w;
    worldXf(g);
    for (let cy = v.cy0; cy <= v.cy1; cy++) for (let cx = v.cx0; cx <= v.cx1; cx++) {
      const i = cy * W + cx;
      const wv = tr.walk[i], cv = tr.climb[i];
      if (wv > 2 && (F[i] & Wd.STAND) && !(F[i] & (Wd.PLAT | Wd.BFLOOR)) && cy + 1 < H && !isOpenT(w.ter[i + W])) {
        const k = Math.min(1, Math.log(1 + wv) / Math.log(70));
        const y = (cy + 1) * CS;
        const X = cx * CS;
        g.fillStyle = 'rgba(238,220,180,' + (0.18 + k * 0.42).toFixed(2) + ')';
        for (let lx = 0; lx < CS; lx++) {
          if (hh(X + lx, 41) > 0.35 + k * 0.65) continue;
          g.fillRect(X + lx, y, 1, 2);
          if (k > 0.5 && hh(X + lx, 42) < k - 0.4) g.fillRect(X + lx, y + 2, 1, 1);
        }
        if (wv > 45) { // 踏み固められて石が敷かれる
          for (let lx = 1; lx < CS; lx += 6) { g.fillStyle = '#b8b0a2'; g.fillRect(X + lx, y, 4, 2); g.fillStyle = '#8e877c'; g.fillRect(X + lx, y + 2, 4, 1); }
        }
        if (k > 0.25) { g.fillStyle = 'rgba(90,70,50,0.35)'; if (hh(cx, cy) < 0.5) { g.fillRect(X + 4, y - 1, 2, 1); g.fillRect(X + 9, y - 1, 2, 1); } }
      }
      if (cv > 0.8 && (F[i] & Wd.CLIMB)) {
        const kc = Math.min(1, Math.log(1 + cv) / Math.log(40));
        const wl = Wd.climbFaceAt(w, cx - 1, cy);
        const wx = wl ? cx * CS : (cx + 1) * CS;
        const dirIn = wl ? -1 : 1;
        const fresh = tr.day[i] > 0 ? 1 : 0.6;
        g.fillStyle = 'rgba(250,246,235,' + ((0.3 + 0.55 * kc) * fresh).toFixed(2) + ')';
        for (let k = 0; k < 4; k++) {
          if (hh(i, k) > 0.25 + kc) continue;
          const yy = cy * CS + 1 + k * 4 + Math.floor(hh(i, k + 9) * 2);
          const xx = wx + dirIn * (2 + (k % 2)) - (dirIn < 0 ? 0 : 1);
          g.fillRect(xx, yy, 1, 2); g.fillRect(xx + dirIn, yy + 1, 1, 1);
        }
        if (cv > 9) { // 手がかりの杭
          g.fillStyle = '#8a6038'; g.fillRect(wx - (wl ? 0 : 3), cy * CS + 6, 3, 2);
          g.fillStyle = '#c0905a'; g.fillRect(wx - (wl ? 0 : 3), cy * CS + 6, 3, 1);
        }
        if (cv > 28) { // 住民が自分で張った綱
          g.fillStyle = '#c8a46a'; g.fillRect(wx + (wl ? 1 : -2), cy * CS, 1, CS);
        }
      }
    }
  }
  function drawTrailView(g, S, v) {
    const tr = S.tr, F = S.w.F;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = 'rgba(10,14,30,0.58)'; g.fillRect(0, 0, R.vw, R.vh);
    worldXf(g);
    const cols = FM.Sim.COM_KEYS.map(c => mix(hex(D.COMS[c].color), [255, 255, 255], 0.15));
    const sc = Math.max(1, 2 / R.zd);
    for (let cy = v.cy0; cy <= v.cy1; cy++) for (let cx = v.cx0; cx <= v.cx1; cx++) {
      const i = cy * W + cx;
      const wv = tr.walk[i], cv = tr.climb[i];
      if (wv + cv < 0.6) continue;
      let best = 0, bv = 0;
      for (let k = 0; k < 4; k++) if (tr.com[k][i] > bv) { bv = tr.com[k][i]; best = k; }
      const c = cols[best];
      if (cv > 0.6) {
        const k = Math.min(1, Math.log(1 + cv) / Math.log(30));
        g.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.6 * k).toFixed(2) + ')';
        g.fillRect(cx * CS + 8 - 2 * sc, cy * CS, 4 * sc, CS);
        g.fillStyle = rgb(c, 0.95); g.fillRect(cx * CS + 8 - sc, cy * CS, 2 * sc, CS);
      }
      if (wv > 0.6) {
        const k = Math.min(1, Math.log(1 + wv) / Math.log(60));
        const hgt = Math.round((2 + k * 4) * sc);
        const fy = (F[i] & Wd.STAIR) ? cy * CS + 7 : (cy + 1) * CS - hgt;
        g.fillStyle = rgb(c, 0.45 + 0.55 * k);
        g.fillRect(cx * CS, fy, CS, hgt);
      }
    }
  }

  // ---------------- 小物 ----------------
  function drawProps(g, S, v, sky) {
    worldXf(g);
    for (const p of S.w.props) {
      const px = p.x * CS + 8, py = (p.y + 1) * CS;
      if (px < v.x0 - 120 || px > v.x1 + 120 || py < v.y0 - 20 || py > v.y1 + 160) continue;
      if (p.k === 'vines') { drawCliffVines(g, p); continue; }
      if (p.k === 'boat' && !p.away) continue; // 漁に出る舟は別に描く
      const o = A2.prop(p.k, p.s !== undefined ? p.s : p.v);
      if ((p.k === 'tree' || p.k === 'bigtree')) {
        // 幹と葉を分けて、葉だけ風にゆらす
        const split = Math.floor(o.c.height * (p.k === 'bigtree' ? 0.55 : 0.5));
        const sway = Math.round(Math.sin(R.t * 1.3 + p.x) * R.wind * 1.4);
        g.drawImage(o.c, 0, split, o.c.width, o.c.height - split, px - o.ax, py - o.ay + split, o.c.width, o.c.height - split);
        g.drawImage(o.c, 0, 0, o.c.width, split, px - o.ax + sway, py - o.ay, o.c.width, split);
        continue;
      }
      g.drawImage(o.c, px - o.ax, py - o.ay);
      if (p.k === 'pole' && p.com) drawPoleFlag(g, S, p, px, py);
      if (p.k === 'vane') drawVane(g, px, py);
      if (p.k === 'campfire') drawFlame(g, px, py - 4, 1.0, FM.Sim.hourOf(S) > 16 || FM.Sim.hourOf(S) < 7 ? 1 : 0.45);
      if (p.k === 'hearth') { for (let k = 0; k < 3; k++) drawFlame(g, px - 10 + k * 10, py - 5, 1.2, 1); }
      if (p.k === 'torch') drawFlame(g, px, py - 11, 0.7, 1);
    }
    drawMarketLights(g, S, v);
  }
  function drawCliffVines(g, p) {
    for (let k = 0; k < 7; k++) {
      const x0 = p.x * CS + 2 + k * 4 + Math.floor(hh(k, 2) * 3);
      const len = (p.h - 3 + Math.floor(hh(k, 4) * 4)) * CS * (0.5 + hh(k, 5) * 0.5);
      const y0 = p.y * CS - 2;
      for (let y = 0; y < len; y += 2) {
        const sw = Math.sin(R.t * 1.5 + y * 0.05 + k) * R.wind * (y / len) * 2;
        g.fillStyle = (y >> 1) % 5 === 0 ? '#8ac860' : '#4e8a3a';
        g.fillRect(Math.round(x0 + sw + Math.sin(y * 0.2 + k) * 1.2), y0 + y, 1, 2);
        if (hh(k, y) < 0.18) { g.fillStyle = '#6ab04a'; g.fillRect(Math.round(x0 + sw) - 1, y0 + y, 3, 2); }
      }
    }
  }
  function drawPoleFlag(g, S, p, px, py) {
    const col = D.COMS[p.com].color;
    const top = py - 42;
    for (let x = 0; x < 9; x++) {
      const wv = Math.round(Math.sin(R.t * 4 + x * 0.8) * R.wind * 1.2);
      g.fillStyle = x % 3 === 2 ? A.shade(col, 0.8) : col;
      g.fillRect(px + 1 + x, top + 1 + wv, 1, 6 - Math.floor(x / 4));
    }
    // 灯（夜市の灯がともると光る）
    const L = S.lantern[p.com];
    const lit = L && L.lit;
    g.fillStyle = '#2a2222'; g.fillRect(px - 5, top + 9, 5, 1); g.fillRect(px - 5, top + 10, 1, 2);
    g.fillStyle = '#2e2626'; g.fillRect(px - 7, top + 12, 5, 6);
    g.fillStyle = lit ? '#ffd36a' : '#5a4a3a'; g.fillRect(px - 6, top + 13, 3, 4);
    if (lit) { g.fillStyle = '#fff4c0'; g.fillRect(px - 6, top + 13, 1, 1); }
  }
  function drawVane(g, px, py) {
    const a = Math.sin(R.t * 0.7) * 0.25 + (R.wind - 0.5) * 0.4;
    const top = py - 52;
    const L = 9;
    const cx = px, cy = top;
    const ex = Math.round(Math.cos(a) * L), ey = Math.round(Math.sin(a) * 2);
    A.line(g, cx - ex, cy - ey, cx + ex, cy + ey, '#3a3434');
    g.fillStyle = '#3a3434'; g.fillRect(cx + ex - 1, cy + ey - 2, 2, 5);
    g.fillStyle = '#c8a040'; g.fillRect(cx - ex - 2, cy - ey - 1, 3, 3);
    // 回る風車羽根の小さな飾り
    const r = R.t * (2 + R.wind * 6);
    for (let k = 0; k < 4; k++) { const aa = r + k * Math.PI / 2; g.fillStyle = '#e8e0d0'; g.fillRect(Math.round(cx + Math.cos(aa) * 3), Math.round(cy - 6 + Math.sin(aa) * 3), 1, 1); }
  }
  function drawFlame(g, x, y, s, a) {
    if (a <= 0) return;
    const t = R.t * 9 + x;
    const hgt = Math.round((5 + Math.sin(t) * 1.2 + Math.sin(t * 1.7) * 0.8) * s);
    g.globalAlpha = a;
    for (let k = 0; k < hgt; k++) {
      const w = Math.max(1, Math.round((hgt - k) * 0.55 * s));
      const sw = Math.round(Math.sin(t * 0.7 + k) * 0.6);
      g.fillStyle = k < hgt * 0.3 ? '#ffe08a' : k < hgt * 0.65 ? '#ff9a30' : '#e0502a';
      g.fillRect(Math.round(x - w / 2) + sw, y - k, w, 1);
    }
    g.globalAlpha = 1;
  }

  // ---------------- 道（階段・はしご・橋・滑車・トンネル） ----------------
  const WOOD = '#9a6c40', WOODL = '#c4945c', WOODD = '#5e4026';
  function drawStructs(g, S, v, ghostId) {
    worldXf(g);
    for (const s of S.w.structs.values()) {
      if (s.kind === 'building') continue;
      if (!inView(s, v)) continue;
      if (s.id === ghostId) continue;
      const born = bornP(s);
      if (born < 1) { g.save(); g.globalAlpha = 0.3 + 0.7 * born; }
      drawConnector(g, S, s.kind, s.cells, s, 1);
      if (born < 1) g.restore();
    }
  }
  function inView(s, v) {
    if (s.kind === 'building') return !((s.x + s.w + 2) * CS < v.x0 || (s.x - 2) * CS > v.x1 || (s.y + s.h + 1) * CS < v.y0 || (s.y - 4) * CS > v.y1);
    const b = s._bb || (s._bb = bbox(s.cells));
    return !((b[2] + 2) * CS < v.x0 || (b[0] - 2) * CS > v.x1 || (b[3] + 8) * CS < v.y0 || (b[1] - 2) * CS > v.y1);
  }
  function bbox(cells) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of cells) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    return [x0, y0, x1, y1];
  }
  function groundBelow(w, x, y, max) {
    for (let k = 1; k <= max; k++) { if (y + k >= H) return -1; if (Wd.solidAt(w, x, y + k)) return y + k; }
    return -1;
  }
  function drawConnector(g, S, kind, cells, s, alpha) {
    const w = S.w;
    if (kind === 'stairs') {
      const d = s.dir || 1;
      for (let k = 0; k < cells.length; k++) {
        const [x, y] = cells[k];
        const X = x * CS, Y = y * CS;
        // 斜めの桁
        for (let j = 0; j < CS; j++) {
          const lx = d > 0 ? j : 15 - j;
          g.fillStyle = WOODD; g.fillRect(X + lx, Y + 15 - j, 1, 4);
          g.fillStyle = WOOD; g.fillRect(X + lx, Y + 15 - j, 1, 2);
        }
        // 踏み板
        for (let st = 0; st < 4; st++) {
          const lx = d > 0 ? st * 4 : 12 - st * 4;
          const yy = Y + 12 - st * 4;
          g.fillStyle = WOODL; g.fillRect(X + lx, yy, 5, 1);
          g.fillStyle = WOOD; g.fillRect(X + lx, yy + 1, 5, 1);
          g.fillStyle = WOODD; g.fillRect(X + lx, yy + 2, 1, 2);
        }
        // 手すり
        for (let j = 0; j < CS; j++) { const lx = d > 0 ? j : 15 - j; g.fillStyle = '#7a5432'; g.fillRect(X + lx, Y + 5 - j, 1, 1); }
        if (k % 2 === 0) { g.fillStyle = '#6a4628'; g.fillRect(X + 7, Y - 2, 1, 9); }
        // 支柱
        if (k % 3 === 0) {
          const gy = groundBelow(w, x, y, 7);
          if (gy > 0) { g.fillStyle = WOODD; g.fillRect(X + 6, Y + 12, 3, gy * CS - (Y + 12)); g.fillStyle = WOOD; g.fillRect(X + 6, Y + 12, 1, gy * CS - (Y + 12)); }
        }
      }
      if (s.land) for (const c of s.land) drawDeck(g, c[0], c[1], 'land', w);
      return;
    }
    if (kind === 'ladder') {
      const rope = s.rope, old = s.old;
      for (let k = 0; k < cells.length; k++) {
        const [x, y] = cells[k];
        const X = x * CS, Y = y * CS;
        const ext = k === 0 ? 5 : 0;
        if (rope) {
          for (let j = -ext; j < CS; j++) {
            const sw = Math.round(Math.sin((Y + j) * 0.12 + R.t) * 0.6);
            g.fillStyle = '#b08a50'; g.fillRect(X + 3 + sw, Y + j, 1, 1); g.fillRect(X + 12 + sw, Y + j, 1, 1);
          }
          for (let j = 2; j < CS; j += 5) { g.fillStyle = '#8a6038'; g.fillRect(X + 3, Y + j, 10, 2); g.fillStyle = '#b08050'; g.fillRect(X + 3, Y + j, 10, 1); }
        } else {
          const rc = old ? '#5a4632' : WOOD, rl = old ? '#7a6248' : WOODL;
          g.fillStyle = rc; g.fillRect(X + 2, Y - ext, 2, CS + ext); g.fillRect(X + 12, Y - ext, 2, CS + ext);
          g.fillStyle = rl; g.fillRect(X + 2, Y - ext, 1, CS + ext); g.fillRect(X + 12, Y - ext, 1, CS + ext);
          for (let j = 1; j < CS; j += 4) {
            if (old && hh(x, y * 4 + j) < 0.12) continue;
            g.fillStyle = rc; g.fillRect(X + 4, Y + j, 8, 2); g.fillStyle = rl; g.fillRect(X + 4, Y + j, 8, 1);
          }
        }
      }
      return;
    }
    if (kind === 'plat') {
      const b = s._bb || (s._bb = bbox(cells));
      const span = s.span || (s.pier ? 'pier' : s.branch ? 'branch' : 'terrace');
      for (const [x, y] of cells) drawDeck(g, x, y, s.pier ? 'pier' : s.branch ? 'branch' : span, w);
      if (!s.branch) {
        const y = b[1];
        const yd = y * CS + 15;
        // 手すり（綱）
        const posts = [];
        for (let x = b[0]; x <= b[2] + 1; x += (span === 'bridge' ? 4 : 3)) posts.push(Math.min(x, b[2] + 1));
        if (posts[posts.length - 1] !== b[2] + 1) posts.push(b[2] + 1);
        for (const px of posts) { g.fillStyle = WOODD; g.fillRect(px * CS - 1, yd - 9, 2, 9); g.fillStyle = WOODL; g.fillRect(px * CS - 1, yd - 9, 1, 1); }
        for (let k = 0; k < posts.length - 1; k++) {
          const xa = posts[k] * CS, xb = posts[k + 1] * CS;
          for (let x = xa; x < xb; x++) {
            const t = (x - xa) / (xb - xa);
            const sag = Math.round(Math.sin(Math.PI * t) * (span === 'bridge' ? 3 : 1.5));
            g.fillStyle = '#c8a46a'; g.fillRect(x, yd - 8 + sag, 1, 1);
            if (span === 'bridge' && (x - xa) % 5 === 0) { g.fillStyle = 'rgba(200,164,106,0.7)'; g.fillRect(x, yd - 7 + sag, 1, 7 - sag); }
          }
        }
        if (span === 'terrace') {
          const leftWall = Wd.solidAt(w, b[0] - 1, y);
          const wallX = leftWall ? b[0] * CS : (b[2] + 1) * CS;
          const outX = leftWall ? Math.min(b[2] + 1, b[0] + 3) * CS : Math.max(b[0], b[2] - 2) * CS;
          A.line(g, outX, yd + 3, wallX, yd + 3 + Math.abs(outX - wallX) * 0.8, WOODD, 2);
        }
      }
      return;
    }
    if (kind === 'lift') {
      const top = cells[0], bot = cells[cells.length - 1];
      const X = top[0] * CS;
      const yT = top[1] * CS, yB = (bot[1] + 1) * CS;
      // やぐら
      g.fillStyle = WOODD; g.fillRect(X - 1, yT - 10, 2, 12); g.fillRect(X + 15, yT - 10, 2, 12);
      g.fillStyle = WOOD; g.fillRect(X - 3, yT - 11, 22, 3); g.fillStyle = WOODL; g.fillRect(X - 3, yT - 11, 22, 1);
      // 滑車
      const ang = (R.liftPos[s.id] || yB) * 0.15;
      g.fillStyle = '#4a4040'; g.fillRect(X + 4, yT - 8, 8, 8);
      g.fillStyle = '#8a8f98'; g.fillRect(X + 5, yT - 7, 6, 6);
      g.fillStyle = '#3a3434'; g.fillRect(X + 7 + Math.round(Math.cos(ang) * 2), yT - 5 + Math.round(Math.sin(ang) * 2), 2, 2);
      // 籠の位置
      let target = yB - 1;
      for (const a of S.agents) {
        if (a.hidden || a.moveM !== M.LIFT || !a.path) continue;
        const c = a.cell, x = c % W;
        if (x === top[0] && a.y >= yT - 2 && a.y <= yB + 2) { target = a.y; break; }
      }
      const cur = R.liftPos[s.id] === undefined ? target : R.liftPos[s.id];
      if (!R.snap) R.liftPos[s.id] = cur + (target - cur) * Math.min(1, R.dt * 6);
      const by = Math.round(R.snap ? cur : R.liftPos[s.id]);
      // 縄
      g.fillStyle = '#c8a46a'; g.fillRect(X + 5, yT - 3, 1, by - 10 - yT + 3); g.fillRect(X + 10, yT - 3, 1, by - 10 - yT + 3);
      const cw = yT + (yB - by) * 0.9;
      g.fillRect(X + 13, yT - 2, 1, Math.max(2, cw - yT));
      g.fillStyle = '#6a6460'; g.fillRect(X + 12, Math.round(cw), 4, 5);
      s._basketY = by;
      // 下の乗り場
      g.fillStyle = WOODD; g.fillRect(X - 2, yB, 20, 2);
      return;
    }
    if (kind === 'dig') {
      for (const [x, y] of cells) {
        const X = x * CS, Y = y * CS;
        if (Wd.solidAt(w, x, y - 1) && !Wd.solidAt(w, x, y)) { g.fillStyle = WOODD; g.fillRect(X, Y, CS, 3); g.fillStyle = WOOD; g.fillRect(X, Y, CS, 1); }
        if (x % 3 === 0 && Wd.solidAt(w, x, y + 1) && !Wd.solidAt(w, x, y)) {
          let top = y;
          for (let k = 0; k < 4 && !Wd.solidAt(w, x, top - 1); k++) top--;
          g.fillStyle = WOODD; g.fillRect(X + 1, top * CS, 3, (y + 1 - top) * CS);
          g.fillStyle = WOOD; g.fillRect(X + 1, top * CS, 1, (y + 1 - top) * CS);
        }
      }
    }
  }
  function drawDeck(g, x, y, kind, w) {
    const X = x * CS, Y = y * CS + 14;
    if (kind === 'branch') {
      g.fillStyle = '#5a3e28'; g.fillRect(X, Y, CS, 4); g.fillStyle = '#7a5636'; g.fillRect(X, Y, CS, 1);
      if (hh(x, 3) < 0.6) { g.fillStyle = '#4e9038'; g.fillRect(X + 4, Y - 2, 3, 2); }
      return;
    }
    for (let k = 0; k < 4; k++) {
      const c = hh(x * 4 + k, y) < 0.5 ? '#a07448' : '#b0804e';
      g.fillStyle = c; g.fillRect(X + k * 4, Y, 4, 3);
      g.fillStyle = '#d0a06a'; g.fillRect(X + k * 4, Y, 4, 1);
      g.fillStyle = '#5e4026'; g.fillRect(X + k * 4, Y + 3, 4, 1); g.fillRect(X + k * 4 + 3, Y + 1, 1, 2);
    }
    if (kind === 'pier') {
      if (x % 3 === 1) { g.fillStyle = WOODD; g.fillRect(X + 6, Y + 3, 3, (SEA + 6) * CS - Y); g.fillStyle = WOOD; g.fillRect(X + 6, Y + 3, 1, (SEA + 6) * CS - Y); }
    } else if (kind === 'land') {
      const gy = groundBelow(w, x, y, 6);
      if (gy > 0) { g.fillStyle = WOODD; g.fillRect(X + 2, Y + 3, 2, gy * CS - Y - 3); g.fillRect(X + 12, Y + 3, 2, gy * CS - Y - 3); }
    }
  }

  // ---------------- 建物 ----------------
  function bornP(s) {
    if (R.snap) return 1;
    let k = R.known.get(s.id);
    if (!k) { k = { t: R.firstFrame ? -9 : R.t, bb: s.kind === 'building' ? [s.x, s.y, s.x + s.w - 1, s.y + s.h - 1] : bbox(s.cells) }; R.known.set(s.id, k); if (!R.firstFrame) dustBox(k.bb, 14); }
    return U.clamp((R.t - k.t) / 0.6, 0, 1);
  }
  // ---------------- 夜市の屋台と吊り電球 ----------------
  function marketShow(S) {
    const h = FM.Sim.hourOf(S);
    return S.market.state === 'on' || (S.market.state === 'prep' && S.market.day === FM.Sim.dayOf(S) && h > 16) || R.endingFx;
  }
  const TENTS = [{ com: 'fish', x: 79 }, { com: 'fire', x: 82 }, { com: 'vine', x: 87 }, { com: 'bee', x: 93 }];
  const tentCache = {};
  function tentArt(com) {
    if (tentCache[com]) return tentCache[com];
    const [c, g] = A.mk(34, 32);
    const col = D.COMS[com].color, dk = A.shade(col, 0.7), cream = '#f4ead2';
    // 柱
    A.R(g, 2, 9, 2, 23, '#6e4a2c'); A.R(g, 30, 9, 2, 23, '#6e4a2c');
    A.R(g, 3, 9, 1, 23, '#8e6a44'); A.R(g, 31, 9, 1, 23, '#8e6a44');
    // 屋根のとんがり
    for (let y = 0; y < 5; y++) A.R(g, 15 - y * 3, y + 1, 4 + y * 6, 1, y % 2 ? cream : col);
    A.R(g, 16, 0, 2, 1, '#e8c060');
    // 日よけ（しま模様と波のふち）
    for (let x = 0; x < 34; x++) {
      const stripe = Math.floor(x / 4) % 2 === 0;
      const bot = 12 + (x % 4 === 1 || x % 4 === 2 ? 1 : 0);
      A.R(g, x, 6, 1, bot - 6, stripe ? col : cream);
      A.P(g, x, bot, stripe ? dk : '#c8bca0');
    }
    A.R(g, 0, 6, 34, 1, dk);
    // 台
    A.R(g, 1, 22, 32, 3, '#a8784a'); A.R(g, 1, 22, 32, 1, '#c89868'); A.R(g, 1, 25, 32, 7, '#7a5232');
    for (let x = 3; x < 32; x += 6) A.R(g, x, 26, 1, 5, '#5e3e24');
    // 品物
    if (com === 'fish') {
      for (const [x, y] of [[5, 19], [12, 20], [19, 19], [25, 20]]) { A.R(g, x, y, 6, 2, '#a8c0d0'); A.P(g, x + 6, y, '#8aa0b0'); A.P(g, x + 6, y + 1, '#8aa0b0'); A.P(g, x + 1, y, '#203040'); }
      A.R(g, 6, 14, 1, 5, '#c8c0b0'); A.R(g, 27, 15, 3, 4, '#d8b070');
    } else if (com === 'fire') {
      A.R(g, 5, 18, 8, 4, '#4a4a52'); A.R(g, 4, 17, 10, 1, '#6a6a72');
      for (let k = 0; k < 4; k++) { A.R(g, 17 + k * 3, 15, 1, 5, '#b8bcc4'); A.P(g, 16 + k * 3, 20, '#b8bcc4'); }
      A.R(g, 28, 18, 3, 4, '#e08a3a'); A.P(g, 29, 17, '#ffd070');
    } else if (com === 'vine') {
      const cs = ['#b04a6a', '#4a8ac0', '#e0c050', '#6aa050'];
      for (let k = 0; k < 4; k++) { A.R(g, 4 + k * 7, 17, 6, 5, cs[k]); A.R(g, 4 + k * 7, 17, 6, 1, A.shade(cs[k], 1.25)); }
    } else {
      for (let k = 0; k < 5; k++) { A.R(g, 4 + k * 6, 17, 4, 5, '#e8a030'); A.R(g, 4 + k * 6, 16, 4, 1, '#f4e8c8'); A.P(g, 5 + k * 6, 18, '#ffd880'); }
    }
    // 小さな灯り
    A.R(g, 30, 12, 1, 2, '#2a2020'); A.R(g, 29, 14, 3, 4, '#ffd36a'); A.P(g, 29, 14, '#fff4c0');
    tentCache[com] = c;
    return c;
  }
  function tentsList(S) { return TENTS.filter(t => t.com !== 'bee' || S.market.bees || (S.lantern.bee && S.lantern.bee.lit)); }
  function drawMarketTents(g, S, v) {
    if (!marketShow(S)) return;
    const py = (D.PLAZA[1] + 1) * CS;
    if (py < v.y0 - 40 || py > v.y1 + 60) return;
    for (const t of tentsList(S)) g.drawImage(tentArt(t.com), t.x * CS - 1, py - 32);
  }
  // 柱から柱へ吊った電球
  let bulbCache = null;
  function bulbs(S) {
    if (bulbCache) return bulbCache;
    const py = (D.PLAZA[1] + 1) * CS;
    const anchors = [];
    for (const p of S.w.props) {
      if (p.y !== D.PLAZA[1]) continue;
      if (p.k === 'pole') anchors.push([p.x * CS + 8, py - 40]);
      if (p.k === 'vane') anchors.push([p.x * CS + 8, py - 44]);
      if (p.k === 'tree' && p.x < D.PLAZA[0]) anchors.push([p.x * CS + 16, py - 30]);
    }
    anchors.sort((a, b) => a[0] - b[0]);
    const out = [];
    const cols = ['#ffd36a', '#ff8aa0', '#8ad0ff', '#b8f080', '#ffb060'];
    for (let k = 0; k < anchors.length - 1; k++) {
      const [x0, y0] = anchors[k], [x1, y1] = anchors[k + 1];
      const n = Math.max(2, Math.round((x1 - x0) / 7));
      for (let j = 0; j <= n; j++) {
        const t = j / n;
        out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * 7, cols[(k * 3 + j) % cols.length], j === 0 || j === n]);
      }
    }
    bulbCache = out;
    return out;
  }
  function drawMarketLights(g, S, v) {
    if (!marketShow(S)) return;
    const B = bulbs(S);
    if (!B.length || B[0][1] > v.y1 + 20 || B[0][1] < v.y0 - 80) return;
    worldXf(g);
    for (let k = 0; k < B.length - 1; k++) {
      const [x0, y0] = B[k], [x1, y1] = B[k + 1];
      if (B[k + 1][3] && B[k][3]) continue;
      g.fillStyle = '#2a2020';
      const n = Math.ceil(Math.abs(x1 - x0));
      for (let j = 0; j < n; j++) g.fillRect(Math.round(x0 + (x1 - x0) * j / n), Math.round(y0 + (y1 - y0) * j / n), 1, 1);
    }
    for (let k = 0; k < B.length; k++) {
      const [x, y, c, end] = B[k];
      if (end) continue;
      const tw = 0.75 + 0.25 * Math.sin(R.t * 3 + k * 1.7);
      g.fillStyle = c; g.globalAlpha = tw;
      g.fillRect(Math.round(x) - 1, Math.round(y) + 1, 2, 2);
      g.globalAlpha = 1;
    }
  }
  function drawBuildingsBack(g, S, v, opts) {
    worldXf(g);
    drawMarketTents(g, S, v);
    const night = FM.Sim.isNight(S) || FM.Sim.hourOf(S) > 19;
    const h = FM.Sim.hourOf(S);
    for (const s of S.w.structs.values()) {
      if (s.kind !== 'building' || !inView(s, v) || s.id === opts.ghostId) continue;
      const art = A2.building(s);
      const p = bornP(s);
      const x = s.x * CS - art.ox, y = s.y * CS - art.oy;
      clipBorn(g, s, p, art);
      g.drawImage(art.back, x, y);
      // 窓の灯
      const home = s.type === 'house' && s.residents.some(id => { const a = FM.Sim.agentById(S, id); return a && a.hidden; });
      const awake = h > 17.5 || h < 6.5;
      for (const wn of art.win) {
        const X = s.x * CS + wn.x, Y = s.y * CS + wn.y;
        if (wn.warm) {
          const active = s.nature || s.workers.length > 0 || !D.B[s.type].workers;
          if (!active) { g.fillStyle = '#2a1a14'; g.fillRect(X, Y, wn.w, wn.h); continue; }
          const f = 0.7 + 0.3 * Math.sin(R.t * 11 + s.id * 3) * Math.sin(R.t * 7.3 + s.id);
          g.fillStyle = 'rgba(255,' + (150 + f * 60 | 0) + ',60,' + (0.55 + 0.4 * f).toFixed(2) + ')';
          g.fillRect(X, Y + 1, wn.w, wn.h - 1);
        } else if ((home && awake && h < 23.2) || (s.type === 'tavern' && night && s.workers.length) || (s.type !== 'house' && night && s.workers.length && h < 22)) {
          g.fillStyle = '#ffcf6a'; g.fillRect(X, Y, wn.w, wn.h);
          g.fillStyle = '#fff0b0'; g.fillRect(X + 1, Y + 1, Math.max(1, (wn.w >> 1) - 1), Math.max(1, (wn.h >> 1) - 1));
          g.fillStyle = '#8a5a2a'; g.fillRect(X + (wn.w >> 1), Y, 1, wn.h); g.fillRect(X, Y + (wn.h >> 1), wn.w, 1);
        }
      }
      if (s.type === 'rack') drawRackGoods(g, S, s);
      if (s.type === 'loom' && s.workers.length) { const sx = s.x * CS + 37 + Math.round((Math.sin(R.t * 3) * 0.5 + 0.5) * 15); g.fillStyle = '#7a5432'; g.fillRect(sx, s.y * CS + s.h * CS - 22, 3, 2); }
      if (s.type === 'market' && (s.goods || 0) <= 0 && s.workers.length === 0) { /* 空の台 */ }
      if (p < 1) g.restore();
    }
  }
  function clipBorn(g, s, p, art) {
    if (p >= 1) return;
    g.save();
    const x = s.x * CS - art.ox, yb = (s.y + s.h) * CS;
    const hh2 = (s.h * CS + art.oy) * U.clamp(p * 1.2, 0, 1);
    g.beginPath(); g.rect(x - 4, yb - hh2, art.back.width + 8, hh2 + 4); g.clip();
  }
  function drawBuildingsFront(g, S, v, opts) {
    worldXf(g);
    for (const s of S.w.structs.values()) {
      if (s.kind !== 'building' || !inView(s, v) || s.id === opts.ghostId) continue;
      const art = A2.building(s);
      const p = bornP(s);
      clipBorn(g, s, p, art);
      g.drawImage(art.front, s.x * CS - art.ox, s.y * CS - art.oy);
      if (s.type === 'mill') drawMillSails(g, S, s);
      if (s.type === 'altar') drawFlame(g, s.x * CS + 16, s.y * CS + 10, 1.1, 1);
      if (s.type === 'swing') drawSwing(g, S, s);
      if (s.type === 'lamp') { /* 光は別に */ }
      if (s.type === 'house' && s.residents.length) drawChimneySmokeHint(g, S, s);
      if (p < 1) g.restore();
    }
  }
  function drawRackGoods(g, S, s) {
    const n = Math.min(6, (s.goods || 0) + (s.workers.length ? 2 : 0));
    const X = s.x * CS, Y = s.y * CS + 5;
    const warm = S.w.warm.has(s.id);
    for (let k = 0; k < n; k++) {
      const x = X + 6 + k * 6;
      const len = 10 + (k % 3) * 3;
      for (let j = 0; j < len; j++) {
        const sw = Math.round(Math.sin(R.t * 2 + k + j * 0.15) * R.wind * (j / len) * 2);
        g.fillStyle = j % 4 === 0 ? (warm ? '#c8b060' : '#8ac860') : (warm ? '#a89040' : '#5aa040');
        g.fillRect(x + sw, Y + j, 2, 1);
      }
    }
  }
  function drawMillSails(g, S, s) {
    const cx = s.x * CS + 24, cy = s.y * CS + 10;
    const wv = Wd.windAt(S.w, s.x + 1, s.y);
    R.millA = (R.millA || 0);
    const sp = (s.workers.length ? 1.2 : 0.4) * (0.4 + wv);
    const a0 = R.t * sp;
    for (let k = 0; k < 4; k++) {
      const a = a0 + k * Math.PI / 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let r = 3; r < 30; r++) {
        const x = cx + ca * r, y = cy + sa * r;
        g.fillStyle = '#5a3a24'; g.fillRect(Math.round(x), Math.round(y), 1, 1);
        if (r > 8) {
          for (let wq = 1; wq <= 5; wq++) {
            const xx = x - sa * wq, yy = y + ca * wq;
            g.fillStyle = (r + wq) % 4 === 0 ? '#b8aa90' : '#efe6d2';
            g.fillRect(Math.round(xx), Math.round(yy), 1, 1);
          }
        }
      }
    }
    g.fillStyle = '#3a2a1a'; g.fillRect(cx - 2, cy - 2, 4, 4);
  }
  function swingAngle(s) { return Math.sin(R.t * 2.2 + s.id) * 0.45; }
  function drawSwing(g, S, s) {
    const px = s.x * CS + 16, py = s.y * CS + 3;
    const a = swingAngle(s);
    const L = 20;
    const ex = px + Math.sin(a) * L, ey = py + Math.cos(a) * L;
    A.line(g, px - 3, py, ex - 3, ey, '#b8945a'); A.line(g, px + 3, py, ex + 3, ey, '#b8945a');
    g.fillStyle = '#7a5432'; g.fillRect(Math.round(ex) - 5, Math.round(ey), 10, 2);
  }
  function drawChimneySmokeHint() { }

  // ---------------- 住民 ----------------
  function poseFor(S, a) {
    const act = a.act;
    if (a.wait > 0 && a.greet && S.time - a.greet.t < 0.5) return ['talk', 5];
    if (act && act.phase === 'go' && a.path && a.moveM >= 0) {
      const m = a.moveM;
      if (m === M.LADDER) return ['ladder', 4];
      if (m === M.LIFT) return ['idle', 2];
      if (m === M.DROP) return ['fall', 1];
      if (Wd.CLIMBISH[m]) return ['climb', 4];
      return [a.carry ? 'carry' : 'walk', a.age === 'child' ? 10 : a.age === 'elder' ? 6 : 8];
    }
    if (act && act.phase === 'go') return ['idle', 2];
    if (act && act.phase === 'do') {
      if (act.type === 'home' && act.anim === 'sleepout') return ['lie', 1];
      const an = A.ACT2ANIM[act.anim] || 'idle';
      return [an, an === 'hammer' || an === 'mine' ? 3.2 : an === 'cheer' ? 3 : 2];
    }
    return ['idle', 2];
  }
  function drawAgents(g, S, v, opts) {
    worldXf(g);
    const night = FM.Sim.isNight(S);
    const list = S.agents;
    for (const a of list) {
      if (a.hidden || a.cell < 0) continue;
      if (a.x < v.x0 - 20 || a.x > v.x1 + 20 || a.y < v.y0 - 30 || a.y > v.y1 + 20) continue;
      drawOneAgent(g, S, a, night, opts);
    }
    // 漁に出た舟
    drawBoat(g, S);
  }
  function drawOneAgent(g, S, a, night, opts) {
    let [anim, fps] = poseFor(S, a);
    const frames = A.ANIMS[anim] || A.ANIMS.idle;
    const fi = Math.floor((a.animT + (a.id.length * 0.37)) * fps) % frames.length;
    const pose = frames[fi];
    let x = a.x, y = a.y, face = a.facing;
    if (anim === 'climb' && a.cell >= 0 && !(S.w.F[a.cell] & Wd.STAND)) {
      const cx = a.cell % W, cy = (a.cell / W) | 0;
      face = Wd.climbFaceAt(S.w, cx - 1, cy) ? -1 : 1;
    }
    // ブランコ
    if (a.act && a.act.phase === 'do' && a.act.anim === 'swing' && a.act.bld) {
      const s = S.w.structs.get(a.act.bld);
      if (s && s.type === 'swing') {
        const an = swingAngle(s);
        x = s.x * CS + 16 + Math.sin(an) * 20; y = s.y * CS + 3 + Math.cos(an) * 20 + 1;
        face = Math.cos(R.t * 2.2 + s.id) > 0 ? 1 : -1;
      }
    }
    // 鍛冶場の火花と音
    if (pose === 'hammer1' && R.lastFrame[a.id] !== 'hammer1' && !R.snap) {
      sparks(x + face * 6, y - 6, 6);
      if (FM.Audio) FM.Audio.hit('hammer', x, y);
    }
    if (pose === 'mine1' && R.lastFrame[a.id] !== 'mine1' && !R.snap) { dust(x + face * 7, y - 4, 2, '#8a7a6a'); if (FM.Audio) FM.Audio.hit('pick', x, y); }
    if (!R.snap) R.lastFrame[a.id] = pose;
    const spr = A.sprite(a, pose);
    const sel = opts.sel === a.id;
    if (sel) {
      g.fillStyle = rgb(hex(D.COMS[a.com].color), 0.55 + 0.25 * Math.sin(R.t * 5));
      g.fillRect(Math.round(x) - 6, Math.round(y), 12, 2); g.fillRect(Math.round(x) - 4, Math.round(y) + 2, 8, 1);
    }
    const sx = Math.round(x), sy = Math.round(y);
    if (face < 0) {
      g.save(); g.translate(sx, 0); g.scale(-1, 1);
      g.drawImage(spr, -8, sy - 19);
      g.restore();
    } else g.drawImage(spr, sx - 8, sy - 19);
    // 運んでいる物
    if (a.carry && anim === 'carry') { const ic = A.icon(a.carry); g.drawImage(ic, sx - 4, sy - 28); }
    // 夜道の小さな灯り
    if (night && a.act && a.act.phase === 'go' && a.moveM >= 0 && a.age !== 'child') {
      const hx = sx + face * 4;
      g.fillStyle = '#2a2222'; g.fillRect(hx - 1, sy - 8, 3, 4);
      g.fillStyle = '#ffd36a'; g.fillRect(hx, sy - 7, 1, 2);
    }
  }
  function drawBoat(g, S) {
    let t = 0, who = null;
    for (const a of S.agents) if (a.boatT > 0 && a.act && a.act.anim === 'boat') { t = a.boatT; who = a; break; }
    const bx = 9 * CS + 8 - Math.sin(Math.PI * t) * 112;
    const bob = Math.sin(R.t * 1.8) * 1.2;
    const o = A2.prop('boat', 0);
    const by = (SEA) * CS + 2 + bob;
    if (who) {
      const spr = A.sprite(who, Math.floor(R.t * 2) % 4 === 0 ? 'fish1' : 'fish0');
      g.save(); g.translate(Math.round(bx), 0); g.scale(-1, 1); g.drawImage(spr, -8, Math.round(by) - 15); g.restore();
    }
    g.drawImage(o.c, Math.round(bx - o.ax), Math.round(by - o.ay));
  }

  // ---------------- 水 ----------------
  function drawWater(g, S, v, sky) {
    if (v.y1 < SEA * CS - 8) return;
    worldXf(g);
    const w = S.w;
    const top = SEA * CS;
    const xa = Math.max(0, v.cx0), xb = Math.min(W - 1, v.cx1);
    const dayC = mix([24, 60, 100], sky.bot, 0.18);
    for (let cx = xa; cx <= xb; cx++) {
      if (w.ter[SEA * W + cx] !== T.WATER) continue;
      let bot = SEA;
      while (bot < H && w.ter[bot * W + cx] === T.WATER) bot++;
      const X = cx * CS;
      const gr = g.createLinearGradient(0, top, 0, bot * CS);
      gr.addColorStop(0, rgb(mix([60, 130, 170], sky.bot, 0.25), 0.78));
      gr.addColorStop(1, rgb(dayC, 0.92));
      g.fillStyle = gr;
      g.fillRect(X, top, CS, (bot - SEA) * CS);
      // 海藻
      if (hh(cx, 5) < 0.6 && bot - SEA > 2) {
        const len = 10 + Math.floor(hh(cx, 6) * 24);
        for (let j = 0; j < len; j++) {
          const sw = Math.sin(R.t * 1.2 + j * 0.15 + cx) * (j / len) * 3;
          g.fillStyle = j % 3 === 0 ? '#3a7a50' : '#2a6040';
          g.fillRect(Math.round(X + 6 + sw), bot * CS - j, 2, 1);
        }
      }
    }
    // 魚の影
    for (let k = 0; k < 5; k++) {
      const span = 13 * CS;
      const x = ((R.t * (8 + k * 3) + k * 70) % (span * 2));
      const fx = x < span ? x : span * 2 - x;
      const fy = top + 30 + k * 26 + Math.sin(R.t + k) * 4;
      const dir = x < span ? 1 : -1;
      g.fillStyle = 'rgba(20,50,80,0.55)';
      g.fillRect(Math.round(fx), Math.round(fy), 6, 2); g.fillRect(Math.round(fx - dir * 2), Math.round(fy) - 1, 1, 4);
    }
    // 波打ち際と水面
    for (let x = Math.max(0, Math.floor(v.x0)); x < Math.min(WPX, v.x1); x++) {
      const cx = (x / CS) | 0;
      if (w.ter[SEA * W + cx] !== T.WATER) continue;
      const yy = top + Math.round(Math.sin(x * 0.08 + R.t * 1.6) * 1.2 + Math.sin(x * 0.023 - R.t) * 1);
      g.fillStyle = 'rgba(220,240,250,0.85)'; g.fillRect(x, yy - 1, 1, 1);
      g.fillStyle = 'rgba(150,200,230,0.6)'; g.fillRect(x, yy, 1, 2);
      if (cx + 1 < W && w.ter[SEA * W + cx + 1] !== T.WATER && (x % CS) > 6) { // 打ち寄せる泡
        const f = (Math.sin(R.t * 1.3) * 0.5 + 0.5);
        g.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.5 * f).toFixed(2) + ')'; g.fillRect(x, yy - 2 - Math.round(f * 2), 1, 2);
      }
    }
    // 夜の月影
    if (sky.day < 0.5) {
      g.fillStyle = 'rgba(240,235,200,0.35)';
      for (let k = 0; k < 6; k++) { const x = 6 * CS + Math.sin(R.t * 2 + k) * 6 + (hh(k, 3) - 0.5) * 30; g.fillRect(Math.round(x), top + 3 + k * 5, 6 + Math.round(hh(k, 4) * 8), 1); }
    }
  }

  // ---------------- 粒子 ----------------
  function addP(o) { if (R.parts.length < 900) R.parts.push(o); }
  function sparks(x, y, n) {
    for (let k = 0; k < n; k++) addP({ k: 'spark', x, y, vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 40, life: 0, max: 0.4 + Math.random() * 0.4 });
  }
  function dust(x, y, n, col) {
    for (let k = 0; k < n; k++) addP({ k: 'dust', x: x + (Math.random() - 0.5) * 6, y, vx: (Math.random() - 0.5) * 16, vy: -6 - Math.random() * 10, life: 0, max: 0.6 + Math.random() * 0.4, col: col || '#d8c8a8', s: 2 });
  }
  function dustBox(bb, n) {
    for (let k = 0; k < n; k++) {
      const x = (bb[0] + Math.random() * (bb[2] - bb[0] + 1)) * CS, y = (bb[3] + 1) * CS - Math.random() * 6;
      addP({ k: 'dust', x, y, vx: (Math.random() - 0.5) * 30, vy: -10 - Math.random() * 20, life: 0, max: 0.8 + Math.random() * 0.5, col: '#e8dcc0', s: 3 });
    }
    if (FM.Audio) FM.Audio.sfx('build');
  }
  function removedCheck(S) {
    for (const [id, k] of R.known) {
      if (!S.w.structs.has(id)) { dustBox(k.bb, 10); R.known.delete(id); }
    }
  }
  function emitAmbient(S, v, sky, dt) {
    const w = S.w;
    const night = sky.day < 0.5;
    // 煙
    R.smokeT = (R.smokeT || 0) + dt;
    const step = 0.22;
    while (R.smokeT > step) {
      R.smokeT -= step;
      for (const pl of w.plumes) {
        if (!pl.cells.length) continue;
        let active = true, col = '#8a8280';
        if (pl.src === 'vent') { col = '#d8d0c8'; active = Math.random() < 0.6; }
        else {
          const b = w.structs.get(pl.src);
          if (!b) continue;
          active = b.workers.length > 0 || b.nature;
          col = b.type === 'forge' ? '#6e6664' : b.type === 'kiln' ? '#7a7270' : b.type === 'bakery' ? '#d0c8c0' : '#9a8a78';
        }
        if (!active) continue;
        const [x0, y0] = pl.cells[0];
        if (x0 * CS < v.x0 - 200 || x0 * CS > v.x1 + 200) continue;
        addP({ k: 'smoke', pl, u: 0, life: 0, max: pl.cells.length * 0.55, col, off: (Math.random() - 0.5) * 6, s: 2 + Math.random() * 2, str: pl.str });
      }
    }
    // 木の葉
    if (!night && Math.random() < dt * 1.5) {
      const trees = w.props.filter(p => (p.k === 'tree' || p.k === 'bigtree') && p.x * CS > v.x0 - 100 && p.x * CS < v.x1 + 100);
      if (trees.length) {
        const p = trees[Math.floor(Math.random() * trees.length)];
        addP({ k: 'leaf', x: p.x * CS + (Math.random() - 0.5) * 30, y: (p.y + 1) * CS - 50 - Math.random() * 20, vx: 8 + R.wind * 20, vy: 6, life: 0, max: 5, col: Math.random() < 0.5 ? '#78bc55' : '#c8d050', ph: Math.random() * 6 });
      }
    }
    // 海鳥
    R.birdT = (R.birdT || 0) - dt;
    if (!night && R.birdT <= 0 && v.x0 < 70 * CS) {
      R.birdT = 4 + Math.random() * 6;
      const y = (60 + Math.random() * 30) * CS;
      const fromL = Math.random() < 0.5;
      addP({ k: 'bird', x: fromL ? -10 : 75 * CS, y, vx: fromL ? 30 + Math.random() * 15 : -30 - Math.random() * 15, vy: 0, life: 0, max: 30, ph: Math.random() * 6 });
    }
    // 魚が跳ねる
    if (Math.random() < dt * 0.1) {
      const x = (1 + Math.random() * 11) * CS;
      for (let k = 0; k < 6; k++) addP({ k: 'drop', x, y: SEA * CS, vx: (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 20, life: 0, max: 0.8 });
      addP({ k: 'jump', x, y: SEA * CS, vx: 10, vy: -55, life: 0, max: 1.0 });
    }
    // 夜市の花火と空へのぼる灯り
    if (S.market.state === 'on' || R.endingFx) {
      if (R.endingFx && Math.random() < dt * 1.5) addP({ k: 'skylan', x: (76 + Math.random() * 24) * CS, y: 24 * CS, vx: 4 + R.wind * 6, vy: -10 - Math.random() * 6, life: 0, max: 22, ph: Math.random() * 6 });
      if (Math.random() < dt * 0.8) {
        const x = (80 + Math.random() * 16) * CS;
        addP({ k: 'rocket', x, y: 25 * CS, vx: (Math.random() - 0.5) * 10, vy: -140 - Math.random() * 40, life: 0, max: 1.1 + Math.random() * 0.4, col: ['#ffd36a', '#ff8aa0', '#8ad0ff', '#b8f080', '#e0a0ff'][Math.floor(Math.random() * 5)] });
      }
      if (Math.random() < dt * 1.2) addP({ k: 'skylan', x: (78 + Math.random() * 20) * CS, y: 24 * CS, vx: 4 + R.wind * 6, vy: -10 - Math.random() * 6, life: 0, max: 22, ph: Math.random() * 6 });
      if (Math.random() < dt * 3) addP({ k: 'note', x: (80 + Math.random() * 14) * CS, y: 23 * CS, vx: (Math.random() - 0.5) * 6, vy: -12, life: 0, max: 2.2 });
    }
    // 酒場の歌
    for (const s of w.structs.values()) {
      if (s.type === 'tavern' && s.workers.length && FM.Sim.hourOf(S) > 17 && Math.random() < dt * 0.8) addP({ k: 'note', x: (s.x + 2.5) * CS, y: s.y * CS, vx: (Math.random() - 0.5) * 6, vy: -10, life: 0, max: 2 });
    }
  }
  function updateParts(dt) {
    const P = R.parts;
    for (let k = P.length - 1; k >= 0; k--) {
      const p = P[k];
      p.life += dt;
      if (p.life >= p.max) { P.splice(k, 1); continue; }
      if (p.k === 'smoke') { p.u += dt * 1.8 * (0.7 + 0.3 * p.str); continue; }
      if (p.k === 'spark') { p.vy += 120 * dt; }
      else if (p.k === 'dust') { p.vx *= 0.96; p.vy += 8 * dt; }
      else if (p.k === 'leaf') { p.vx = 8 + R.wind * 20 + Math.sin(p.life * 2 + p.ph) * 10; p.vy = 7 + Math.sin(p.life * 3 + p.ph) * 6; }
      else if (p.k === 'drop' || p.k === 'jump') { p.vy += 120 * dt; if (p.y > SEA * CS + 2 && p.vy > 0) p.life = p.max; }
      else if (p.k === 'rocket') { p.vy += 60 * dt; if (p.life > p.max - 0.05 && !p.burst) { p.burst = 1; for (let j = 0; j < 26; j++) { const a = j / 26 * Math.PI * 2; addP({ k: 'spark2', x: p.x, y: p.y, vx: Math.cos(a) * (40 + Math.random() * 20), vy: Math.sin(a) * (40 + Math.random() * 20), life: 0, max: 1.2, col: p.col }); } if (FM.Audio) FM.Audio.sfx('pop'); } }
      else if (p.k === 'spark2') { p.vx *= 0.97; p.vy = p.vy * 0.97 + 25 * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
  }
  function drawParts(g, S, v, layer) {
    worldXf(g);
    for (const p of R.parts) {
      const a = 1 - p.life / p.max;
      if (layer === 'back') {
        if (p.k === 'smoke') {
          const cells = p.pl.cells;
          const u = Math.min(cells.length - 1.001, p.u);
          const i0 = Math.floor(u), f = u - i0;
          const c0 = cells[i0], c1 = cells[Math.min(cells.length - 1, i0 + 1)];
          const x = (c0[0] + (c1[0] - c0[0]) * f) * CS + 8 + p.off + Math.sin(p.life * 2 + p.off) * 3;
          const y = (c0[1] + (c1[1] - c0[1]) * f) * CS + 8;
          const s = Math.round(p.s + p.life * 2.2);
          g.globalAlpha = Math.min(0.55, a * 0.7) * (p.u > cells.length - 2 ? 0.5 : 1);
          g.fillStyle = p.col;
          g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s);
          g.fillRect(Math.round(x - s / 2) + 1, Math.round(y - s / 2) - 1, s - 2, s + 2);
          g.globalAlpha = 1;
        } else if (p.k === 'leaf') {
          g.fillStyle = p.col; g.fillRect(Math.round(p.x), Math.round(p.y), 2, 1); g.fillRect(Math.round(p.x) + (Math.sin(p.life * 6) > 0 ? 1 : 0), Math.round(p.y) + 1, 1, 1);
        } else if (p.k === 'bird') {
          const up = Math.sin(R.t * 8 + p.ph) > 0;
          const x = Math.round(p.x), y = Math.round(p.y + Math.sin(p.life + p.ph) * 6);
          g.fillStyle = '#f4f4f0';
          g.fillRect(x - 1, y, 3, 1);
          if (up) { g.fillRect(x - 3, y - 2, 2, 1); g.fillRect(x + 2, y - 2, 2, 1); g.fillRect(x - 2, y - 1, 1, 1); g.fillRect(x + 2, y - 1, 1, 1); }
          else { g.fillRect(x - 3, y + 1, 2, 1); g.fillRect(x + 2, y + 1, 2, 1); }
          g.fillStyle = '#3a3a3a'; g.fillRect(x + (p.vx > 0 ? 2 : -2), y, 1, 1);
        } else if (p.k === 'dust') {
          g.globalAlpha = a * 0.8; g.fillStyle = p.col; g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); g.globalAlpha = 1;
        } else if (p.k === 'drop') { g.fillStyle = 'rgba(220,240,255,0.9)'; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
        else if (p.k === 'jump') { g.fillStyle = '#8ab4d0'; g.fillRect(Math.round(p.x) - 2, Math.round(p.y), 5, 2); g.fillRect(Math.round(p.x) - 3, Math.round(p.y) - 1, 1, 1); }
        else if (p.k === 'skylan') {
          const x = Math.round(p.x + Math.sin(p.life + p.ph) * 4), y = Math.round(p.y);
          g.fillStyle = '#ffcf6a'; g.fillRect(x - 1, y - 2, 3, 4); g.fillStyle = '#fff0b0'; g.fillRect(x, y - 1, 1, 2);
        }
      } else if (layer === 'glow') {
        if (p.k === 'spark' || p.k === 'spark2') {
          g.globalAlpha = a; g.fillStyle = p.col || (p.life < 0.15 ? '#fff4b0' : '#ffa040');
          g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
          if (p.k === 'spark2') g.fillRect(Math.round(p.x - p.vx * 0.02), Math.round(p.y - p.vy * 0.02), 1, 1);
          g.globalAlpha = 1;
        } else if (p.k === 'rocket') { g.fillStyle = '#fff0c0'; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 2); }
        else if (p.k === 'note') {
          g.globalAlpha = a; g.drawImage(A.icon('note'), Math.round(p.x + Math.sin(p.life * 3) * 3) - 4, Math.round(p.y) - 4); g.globalAlpha = 1;
        }
      }
    }
    if (layer === 'back') drawCritters(g, S, v);
  }
  // 状態を持たない生き物（蜂・蛍・蝶）
  function drawCritters(g, S, v) {
    const h = FM.Sim.hourOf(S);
    const day = h > 6.5 && h < 18.5;
    for (const p of S.w.props) {
      if (p.k !== 'hive') continue;
      const cx = p.x * CS + 8, cy = (p.y + 1) * CS - 10;
      if (cx < v.x0 - 50 || cx > v.x1 + 50 || cy < v.y0 - 50 || cy > v.y1 + 50 || !day) continue;
      for (let k = 0; k < 5; k++) {
        const t = R.t * (1.5 + k * 0.3) + k * 2;
        const x = cx + Math.sin(t) * (8 + k * 3) + Math.sin(t * 2.3) * 3, y = cy + Math.cos(t * 1.3) * 6 - k;
        g.fillStyle = '#f0c030'; g.fillRect(Math.round(x), Math.round(y), 2, 1); g.fillStyle = '#2a1a10'; g.fillRect(Math.round(x) + 1, Math.round(y), 1, 1);
        if (Math.sin(R.t * 30 + k) > 0) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); }
      }
    }
    for (const s of S.w.structs.values()) {
      if (s.type !== 'flower' && s.type !== 'wax') continue;
      if (!day) continue;
      const cx = (s.x + s.w / 2) * CS, cy = s.y * CS + 2;
      if (cx < v.x0 - 40 || cx > v.x1 + 40) continue;
      for (let k = 0; k < 3; k++) {
        const t = R.t * (1.2 + k * 0.4) + k * 3 + s.id;
        g.fillStyle = '#f0c030'; g.fillRect(Math.round(cx + Math.sin(t) * 14), Math.round(cy + Math.cos(t * 1.7) * 5), 2, 1);
      }
    }
    // 蝶（昼の野原）と蛍（夜の森）
    const zones = day ? [[170, 196, 22, 25, 'b'], [100, 120, 22, 25, 'b']] : [[124, 156, 18, 25, 'f'], [168, 196, 20, 25, 'f'], [96, 120, 20, 25, 'f']];
    for (const [x0, x1, y0, y1, kind] of zones) {
      if (x1 * CS < v.x0 || x0 * CS > v.x1 || y1 * CS < v.y0 || y0 * CS > v.y1) continue;
      for (let k = 0; k < (kind === 'f' ? 12 : 5); k++) {
        const t = R.t * (kind === 'f' ? 0.3 : 0.6) + k * 7;
        const x = (x0 + (x1 - x0) * (0.5 + 0.5 * Math.sin(t * 0.7 + k))) * CS;
        const y = (y0 + (y1 - y0) * (0.5 + 0.5 * Math.sin(t * 1.1 + k * 2))) * CS;
        if (kind === 'f') {
          const b = Math.max(0, Math.sin(R.t * 2 + k * 1.7));
          if (b < 0.2) continue;
          g.globalAlpha = b; g.drawImage(GLOW.gold, Math.round(x) - 4, Math.round(y) - 4, 8, 8);
          g.fillStyle = '#f8ffb0'; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.globalAlpha = 1;
        } else {
          const c = ['#f8f0f0', '#f0d040', '#9ac8f0'][k % 3];
          const fl = Math.sin(R.t * 14 + k) > 0;
          g.fillStyle = c; g.fillRect(Math.round(x) - (fl ? 1 : 0), Math.round(y), fl ? 3 : 1, 1); g.fillRect(Math.round(x), Math.round(y) + 1, 1, 1);
        }
      }
    }
  }

  // ---------------- 光 ----------------
  function lightSources(S, sky) {
    const L = [];
    const h = FM.Sim.hourOf(S);
    const dark = sky.day < 0.8;
    const w = S.w;
    const push = (x, y, r, kind, k) => L.push([x, y, r, kind, k === undefined ? 1 : k]);
    for (const s of w.structs.values()) {
      if (s.kind !== 'building') continue;
      const art = A2.building(s);
      const cx = s.x * CS, cy = s.y * CS;
      const def = D.B[s.type];
      const active = s.nature || s.workers.length > 0 || !def.workers;
      for (const wn of art.win) {
        const X = cx + wn.x + wn.w / 2, Y = cy + wn.y + wn.h / 2;
        if (wn.warm && active) push(X, Y, wn.forge ? 70 : wn.lamp ? 64 : 44, wn.forge ? 'fire' : 'warm', 0.95);
      }
      if (s.type === 'altar') push(cx + 16, cy + 4, 70, 'fire', 1);
      if (s.type === 'house' && dark && s.residents.some(id => { const a = FM.Sim.agentById(S, id); return a && a.hidden; }) && (h > 17.5 || h < 6.5) && h < 23.2) push(cx + 24, cy + 26, 40, 'warm', 0.8);
      if (s.type === 'tavern' && dark) push(cx + 40, cy + 28, 80, 'warm', 1);
      if (s.type === 'stall' && dark) push(cx + 16, cy + 10, 44, 'warm', 0.9);
    }
    for (const p of w.props) {
      const x = p.x * CS + 8, y = (p.y + 1) * CS;
      if (p.k === 'hearth') push(x, y - 8, 110, 'fire', 1);
      else if (p.k === 'campfire' && (h > 16 || h < 7)) push(x, y - 6, 72, 'fire', 1);
      else if (p.k === 'torch') push(x, y - 12, 52, 'fire', 0.9);
      else if (p.k === 'mushroom') push(x, y - 4, 26, 'cool', 0.7);
      else if (p.k === 'pole' && p.com && S.lantern[p.com] && S.lantern[p.com].lit && dark) push(x - 4, y - 27, 40, 'warm', 1);
    }
    // 煙突の割れ目（赤い光）
    for (let y = 30; y < 62; y += 6) push(80 * CS + 8, y * CS, 22, 'fire', 0.35);
    // 夜市
    if (marketShow(S)) {
      const B = bulbs(S);
      for (let k = 1; k < B.length; k += 3) push(B[k][0], B[k][1] + 2, 34, k % 2 ? 'pink' : 'gold', 0.85);
      const py = (D.PLAZA[1] + 1) * CS;
      for (const t of tentsList(S)) push(t.x * CS + 30, py - 16, 46, 'warm', 0.9);
    }
    for (const p of R.parts) if (p.k === 'skylan') push(p.x, p.y, 16, 'gold', 0.8);
    // 夜道の灯り
    if (dark) for (const a of S.agents) if (!a.hidden && a.act && a.act.phase === 'go' && a.moveM >= 0 && a.age !== 'child' && FM.Sim.isNight(S)) push(a.x + a.facing * 4, a.y - 6, 26, 'warm', 0.7);
    return L;
  }
  function drawDarkness(g, S, sky, v, lights) {
    buildLightBase(S.w, sky);
    const lg = R.lmg;
    lg.globalCompositeOperation = 'copy';
    lg.drawImage(R.lmBase, 0, 0);
    lg.globalCompositeOperation = 'destination-out';
    for (const [x, y, r, kind, k] of lights) {
      const rr = r / 8;
      lg.globalAlpha = Math.min(1, k * (kind === 'cool' ? 0.6 : 0.95));
      lg.drawImage(GLOW.cut, x / 8 - rr, y / 8 - rr, rr * 2, rr * 2);
    }
    lg.globalAlpha = 1; lg.globalCompositeOperation = 'source-over';
    worldXf(g);
    g.imageSmoothingEnabled = true;
    g.globalCompositeOperation = 'source-atop';
    const sx = Math.max(0, v.x0 / 8 - 1), sy = Math.max(0, v.y0 / 8 - 1);
    const sw = Math.min(W * 2 - sx, (v.x1 - v.x0) / 8 + 2), sh = Math.min(H * 2 - sy, (v.y1 - v.y0) / 8 + 2);
    g.drawImage(R.lm, sx, sy, sw, sh, sx * 8, sy * 8, sw * 8, sh * 8);
    g.globalCompositeOperation = 'source-over';
    g.imageSmoothingEnabled = false;
  }
  function drawLightGlow(g, S, sky, v, lights) {
    worldXf(g);
    // 暖かい色を足す
    g.globalCompositeOperation = 'lighter';
    const night = 1 - sky.day;
    for (const [x, y, r, kind, k] of lights) {
      if (x + r < v.x0 || x - r > v.x1 || y + r < v.y0 || y - r > v.y1) continue;
      const cave = R.expo[((y / CS) | 0) * W + ((x / CS) | 0)] > 3 ? 1 : 0;
      const a = k * (0.12 + 0.3 * Math.max(night, cave * 0.7));
      g.globalAlpha = Math.min(0.5, a);
      const rr = r * 0.8;
      g.drawImage(GLOW[kind] || GLOW.warm, x - rr, y - rr, rr * 2, rr * 2);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }

  // ---------------- 札・選択・設置の下書き ----------------
  function drawMarkers(g, S, v, opts) {
    worldXf(g);
    const today = FM.Sim.dayOf(S);
    for (const m of S.markers) {
      const x = (m.cell % W) * CS + 8, y = ((m.cell / W) | 0) * CS;
      if (x < v.x0 - 30 || x > v.x1 + 30 || y < v.y0 - 30 || y > v.y1 + 30) continue;
      const fresh = !m.done && today - m.day <= 1;
      const bob = fresh ? Math.round(Math.sin(R.t * 3) * 1.5) : 0;
      g.globalAlpha = m.done ? 0.45 : 1;
      if (fresh || opts.hoverMarker === m.id) {
        g.globalAlpha = 0.5 + 0.3 * Math.sin(R.t * 4);
        g.drawImage(GLOW.gold, x - 18, y - 22 + bob, 36, 36);
        g.globalAlpha = 1;
      }
      // 杭と札
      g.fillStyle = '#5a3e26'; g.fillRect(x - 1, y - 6 + bob, 2, 12);
      g.fillStyle = m.done ? '#8a8070' : '#d8b878'; g.fillRect(x - 7, y - 16 + bob, 14, 10);
      g.fillStyle = m.done ? '#6a6050' : '#8a6a3a'; g.fillRect(x - 7, y - 7 + bob, 14, 1); g.fillRect(x - 7, y - 16 + bob, 1, 10); g.fillRect(x + 6, y - 16 + bob, 1, 10);
      // 足あとの絵
      g.fillStyle = '#4a3420';
      g.fillRect(x - 4, y - 13 + bob, 2, 3); g.fillRect(x - 4, y - 14 + bob, 1, 1);
      g.fillRect(x + 1, y - 11 + bob, 2, 3); g.fillRect(x + 2, y - 12 + bob, 1, 1);
      const cc = m.coms && m.coms[0] ? D.COMS[m.coms[0]].color : '#fff';
      g.fillStyle = cc; g.fillRect(x + 4, y - 15 + bob, 2, 2);
      g.globalAlpha = 1;
    }
  }
  function drawSelection(g, S, v, opts) {
    worldXf(g);
    if (opts.sel) {
      const a = FM.Sim.agentById(S, opts.sel);
      if (a && a.path && a.act && a.act.phase === 'go') {
        const P = a.path;
        const col = D.COMS[a.com].color;
        g.fillStyle = col;
        for (let k = P.i + 1; k < P.cells.length; k++) {
          if ((k + Math.floor(R.t * 6)) % 2) continue;
          const [x, y] = FM.Sim.anchor(S.w, P.cells[k]);
          g.fillRect(Math.round(x) - 1, Math.round(y) - 2, 2, 2);
        }
        const [ex, ey] = FM.Sim.anchor(S.w, P.cells[P.cells.length - 1]);
        g.fillStyle = '#3a2a20'; g.fillRect(Math.round(ex), Math.round(ey) - 12, 1, 12);
        g.fillStyle = col; g.fillRect(Math.round(ex) + 1, Math.round(ey) - 12, 6, 4);
      }
    }
    if (opts.selStruct) {
      const s = S.w.structs.get(opts.selStruct);
      if (s) outlineStruct(g, s, 'rgba(255,240,160,' + (0.6 + 0.3 * Math.sin(R.t * 5)).toFixed(2) + ')');
      if (s && s.kind === 'building' && D.B[s.type].fire) {
        const pl = S.w.plumes.find(p => p.src === s.id);
        if (pl) drawPlumePath(g, pl.cells, S.w.warm, s.id);
      }
    }
    if (opts.hoverStruct && opts.hoverStruct !== opts.selStruct) {
      const s = S.w.structs.get(opts.hoverStruct);
      if (s) outlineStruct(g, s, opts.demolish ? 'rgba(255,90,70,0.9)' : 'rgba(255,255,255,0.5)');
    }
  }
  function outlineStruct(g, s, col) {
    let x0, y0, x1, y1;
    if (s.kind === 'building') { x0 = s.x * CS; y0 = s.y * CS - 4; x1 = (s.x + s.w) * CS; y1 = (s.y + s.h) * CS; }
    else {
      // 道は、マスそのものをなぞる
      g.fillStyle = col;
      const set = new Set(s.cells.map(c => c[0] + ',' + c[1]));
      for (const [x, y] of s.cells) {
        const X = x * CS, Y = y * CS;
        g.globalAlpha = 0.18; g.fillRect(X, Y, CS, CS); g.globalAlpha = 1;
        if (!set.has(x + ',' + (y - 1))) for (let k = 0; k < CS; k += 4) g.fillRect(X + k, Y, 2, 1);
        if (!set.has(x + ',' + (y + 1))) for (let k = 0; k < CS; k += 4) g.fillRect(X + k, Y + CS - 1, 2, 1);
        if (!set.has((x - 1) + ',' + y)) for (let k = 0; k < CS; k += 4) g.fillRect(X, Y + k, 1, 2);
        if (!set.has((x + 1) + ',' + y)) for (let k = 0; k < CS; k += 4) g.fillRect(X + CS - 1, Y + k, 1, 2);
      }
      return;
    }
    g.fillStyle = col;
    const z = 1;
    for (let x = x0; x < x1; x += 4) { g.fillRect(x, y0, 2, z); g.fillRect(x, y1, 2, z); }
    for (let y = y0; y < y1; y += 4) { g.fillRect(x0, y, z, 2); g.fillRect(x1, y, z, 2); }
  }
  function drawPlumePath(g, cells, warm, srcId) {
    for (let k = 0; k < cells.length; k++) {
      const [x, y] = cells[k];
      const a = 0.65 * (1 - k / cells.length) + 0.15;
      g.fillStyle = 'rgba(255,170,90,' + a.toFixed(2) + ')';
      const wob = Math.round(Math.sin(k * 0.9 + R.t * 3) * 2);
      g.fillRect(x * CS + 7 + wob, y * CS + 4, 2, 2);
      g.fillRect(x * CS + 6 - wob, y * CS + 11, 2, 2);
    }
  }
  function drawGhost(g, S, v, gh) {
    if (!gh) return;
    worldXf(g);
    const chk = gh.chk;
    const ok = chk && chk.ok && gh.afford !== false;
    if (gh.kind === 'building') {
      const art = A2.building({ type: gh.type, com: gh.com || null, style: gh.style, id: -1 });
      g.globalAlpha = 0.72;
      g.drawImage(art.back, gh.x * CS - art.ox, gh.y * CS - art.oy);
      g.drawImage(art.front, gh.x * CS - art.ox, gh.y * CS - art.oy);
      g.globalAlpha = 1;
      const def = D.B[gh.type];
      g.fillStyle = ok ? 'rgba(120,255,150,0.18)' : 'rgba(255,80,60,0.25)';
      g.fillRect(gh.x * CS, gh.y * CS, def.w * CS, def.h * CS);
      g.fillStyle = ok ? 'rgba(140,255,160,0.9)' : 'rgba(255,100,80,0.95)';
      g.fillRect(gh.x * CS, (gh.y + def.h) * CS, def.w * CS, 2);
      if (chk && chk.bad) for (const [x, y] of chk.bad) crossCell(g, x, y);
      if (def.fire && chk) {
        const pc = Wd.plumeCellsFor(S.w, gh.type, gh.x, gh.y);
        drawPlumePath(g, pc.cells);
        for (const bid of pc.hits) { const s = S.w.structs.get(bid); if (s) outlineStruct(g, s, 'rgba(255,180,90,0.95)'); }
      }
      if (gh.warmHere) {
        g.globalAlpha = 0.4 + 0.3 * Math.sin(R.t * 4);
        g.drawImage(GLOW.warm, gh.x * CS - 10, gh.y * CS - 20, def.w * CS + 20, def.h * CS + 20);
        g.globalAlpha = 1;
      }
      return;
    }
    if (gh.kind === 'dig') {
      if (!chk) return;
      for (const [x, y] of chk.cells) { g.fillStyle = ok ? 'rgba(255,230,160,0.35)' : 'rgba(255,120,90,0.3)'; g.fillRect(x * CS, y * CS, CS, CS); g.fillStyle = 'rgba(80,50,30,0.6)'; g.fillRect(x * CS, y * CS, CS, 1); g.fillRect(x * CS, y * CS, 1, CS); }
      for (const [x, y] of chk.bad) crossCell(g, x, y);
      return;
    }
    if (!chk) return;
    g.globalAlpha = ok ? 0.85 : 0.55;
    const fake = { id: -1, dir: chk.dir, land: chk.land, span: chk.span, cells: chk.cells };
    if (chk.cells.length) drawConnector(g, S, gh.kind === 'plat' ? 'plat' : gh.kind, chk.cells, fake, 1);
    g.globalAlpha = 1;
    g.fillStyle = ok ? 'rgba(120,255,150,0.16)' : 'rgba(255,80,60,0.22)';
    for (const [x, y] of chk.cells) g.fillRect(x * CS, y * CS, CS, CS);
    for (const [x, y] of chk.bad) crossCell(g, x, y);
    for (const e of chk.ends || []) {
      const X = e.x * CS + 8, Y = e.y * CS + 8;
      if (e.st === 'ok') { g.fillStyle = 'rgba(120,255,150,0.95)'; ringPix(g, X, Y, 5); }
      else if (e.st === 'land') { g.fillStyle = 'rgba(255,220,120,0.95)'; g.fillRect(X - 4, Y - 4, 8, 1); g.fillRect(X - 4, Y + 3, 8, 1); g.fillRect(X - 4, Y - 4, 1, 8); g.fillRect(X + 3, Y - 4, 1, 8); }
      else crossCell(g, e.x, e.y);
    }
  }
  function ringPix(g, cx, cy, r) {
    for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1); }
  }
  function crossCell(g, x, y) {
    g.fillStyle = 'rgba(255,70,50,0.95)';
    for (let k = 3; k < 13; k++) { g.fillRect(x * CS + k, y * CS + k, 2, 2); g.fillRect(x * CS + 15 - k, y * CS + k, 2, 2); }
  }
  function drawGrid(g, cell, r) {
    if (!cell) return;
    worldXf(g);
    const [cx, cy] = cell;
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
      const d = Math.max(Math.abs(x - cx), Math.abs(y - cy));
      const a = 0.22 * (1 - d / (r + 1));
      g.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
      g.fillRect(x * CS, y * CS, CS, 1); g.fillRect(x * CS, y * CS, 1, CS);
    }
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.fillRect(cx * CS, cy * CS, CS, 1); g.fillRect(cx * CS, (cy + 1) * CS - 1, CS, 1); g.fillRect(cx * CS, cy * CS, 1, CS); g.fillRect((cx + 1) * CS - 1, cy * CS, 1, CS);
  }

  // ---------------- 吹き出し・数字（画面座標） ----------------
  function drawBubbles(g, S, v, opts) {
    worldXf(g);
    for (const a of S.agents) {
      if (a.hidden || a.cell < 0) continue;
      if (a.x < v.x0 - 20 || a.x > v.x1 + 20 || a.y < v.y0 - 40 || a.y > v.y1 + 20) continue;
      let icon = null, sc = 1;
      if (a.bubble) { icon = a.bubble.icon; const t = a.bubble.t; sc = t < 0.15 ? t / 0.15 : 1; }
      else if (a.act && a.act.type === 'home' && a.act.anim === 'sleepout') icon = 'zzz';
      else if (a.dream && !a.dream.done && !a.dream.muse && R.zd >= 2 && (!a.act || a.act.phase === 'do')) {
        const ph = (R.t * 0.35 + hh(a.id.length * 31, a.id.charCodeAt(0)) * 7) % 7;
        if (ph < 1.3) { icon = 'chalk'; sc = Math.min(1, ph * 4, (1.3 - ph) * 4); }
      }
      if (!icon) continue;
      const bx = Math.round(a.x) + 2, by = Math.round(a.y) - 33;
      g.save();
      g.translate(bx + 6, by + 12); g.scale(sc, sc); g.translate(-(bx + 6), -(by + 12));
      const thought = icon === 'chalk';
      g.fillStyle = thought ? '#2e3a36' : '#fffaf0';
      g.fillRect(bx, by + 1, 13, 11); g.fillRect(bx + 1, by, 11, 13);
      g.fillStyle = thought ? '#f0ead8' : '#3a2a2a';
      g.fillRect(bx + 1, by - 1, 11, 1); g.fillRect(bx + 1, by + 13, 11, 1); g.fillRect(bx - 1, by + 1, 1, 11); g.fillRect(bx + 13, by + 1, 1, 11);
      if (thought) { g.fillStyle = '#2e3a36'; g.fillRect(bx + 1, by + 15, 3, 2); g.fillRect(bx - 1, by + 18, 2, 2); }
      else { g.fillStyle = '#fffaf0'; g.fillRect(bx + 2, by + 13, 3, 2); g.fillStyle = '#3a2a2a'; g.fillRect(bx + 1, by + 14, 1, 2); g.fillRect(bx + 5, by + 14, 1, 1); g.fillRect(bx + 2, by + 15, 2, 1); }
      g.drawImage(A.icon(icon), bx + 2, by + 2);
      g.restore();
    }
  }
  function drawLabels(g, S, opts) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    const fs = Math.round(11 * R.dpr);
    g.font = 'bold ' + fs + 'px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'bottom';
    const lab = (txt, wx, wy, col) => {
      const sx = (wx - R.cam.x) * R.zd, sy = (wy - R.cam.y) * R.zd;
      const tw = g.measureText(txt).width;
      g.fillStyle = 'rgba(20,16,24,0.78)';
      g.fillRect(sx - tw / 2 - 5 * R.dpr, sy - fs - 6 * R.dpr, tw + 10 * R.dpr, fs + 6 * R.dpr);
      g.fillStyle = col || '#fff';
      g.fillText(txt, sx, sy - 3 * R.dpr);
    };
    const shown = new Set();
    for (const id of [opts.hover, opts.sel]) {
      if (!id || shown.has(id)) continue;
      shown.add(id);
      const a = FM.Sim.agentById(S, id);
      if (!a || a.hidden) continue;
      lab(a.name, a.x, a.y - 24, D.COMS[a.com].color === '#e4b53a' ? '#ffe08a' : A.shade(D.COMS[a.com].color, 1.35));
    }
    // 資材の増減
    const z = R.zd;
    g.font = 'bold ' + Math.round(12 * R.dpr) + 'px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif';
    for (const f of S.fx) {
      if (f.k !== 'gain') continue;
      const t = f.t;
      const sx = (f.x - R.cam.x) * z, sy = (f.y - R.cam.y) * z - t * 14 * R.dpr;
      if (sx < -40 || sy < -40 || sx > R.vw + 40 || sy > R.vh + 40) continue;
      const a = Math.max(0, 1 - t / 2.6);
      g.globalAlpha = a;
      g.lineWidth = 3 * R.dpr; g.strokeStyle = 'rgba(40,24,16,0.9)';
      const txt = '+' + f.n;
      g.strokeText(txt, sx, sy);
      g.fillStyle = f.kind === 'dream' || f.kind === 'disc' || f.kind === 'lantern' ? '#ffe27a' : '#f4f0e0';
      g.fillText(txt, sx, sy);
      g.globalAlpha = 1;
    }
  }

  // ---------------- 目線モード（チョークの想像） ----------------
  const chalkCache = new Map();
  function chalkBuilding(type) {
    if (chalkCache.has(type)) return chalkCache.get(type);
    const art = A2.building({ type, com: null, id: -2 });
    const w = art.back.width, h = art.back.height;
    const [c, g] = A.mk(w, h);
    g.drawImage(art.back, 0, 0); g.drawImage(art.front, 0, 0);
    const id = g.getImageData(0, 0, w, h), d = id.data;
    const out = g.createImageData(w, h), o = out.data;
    const lum = (k) => d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 4;
      if (d[k + 3] < 60) continue;
      let edge = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || d[((ny * w + nx) * 4) + 3] < 60) edge = true;
      }
      let inner = false;
      if (!edge && x + 1 < w && y + 1 < h) {
        const l0 = lum(k), l1 = lum(k + 4), l2 = lum(k + w * 4);
        if (Math.abs(l0 - l1) > 55 || Math.abs(l0 - l2) > 55) inner = hh(x, y) < 0.55;
      }
      if (edge || inner) { o[k] = 248; o[k + 1] = 244; o[k + 2] = 230; o[k + 3] = edge ? 235 : 120; }
    }
    g.clearRect(0, 0, w, h);
    g.putImageData(out, 0, 0);
    const r = { c, ox: art.ox, oy: art.oy };
    chalkCache.set(type, r);
    return r;
  }

  // チョークの線を集めて、少しずつ描く
  function Chalk() { this.segs = []; }
  Chalk.prototype.line = function (x0, y0, x1, y1) { this.segs.push([x0, y0, x1, y1]); };
  Chalk.prototype.poly = function (pts, close) { for (let k = 0; k < pts.length - 1; k++) this.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]); if (close) this.line(pts[pts.length - 1][0], pts[pts.length - 1][1], pts[0][0], pts[0][1]); };
  Chalk.prototype.circle = function (cx, cy, r, n) { const pts = []; n = n || 12; for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } this.poly(pts); };
  Chalk.prototype.arc = function (cx, cy, r, a0, a1, n) { const pts = []; n = n || 8; for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } this.poly(pts); };

  function sketchParts(S, d, ch, extras) {
    const C = (c) => [c[0] * CS + 8, c[1] * CS + 8];
    for (const p of d.sketch || []) {
      switch (p.t) {
        case 'stairs': {
          // 急すぎるときは、つづら折りの階段として描く
          const fl = [];
          const X0 = p.from[0], Y0 = p.from[1], X1 = p.to[0], Y1 = p.to[1];
          const ady = Math.abs(Y1 - Y0), adx = Math.abs(X1 - X0);
          if (ady > adx * 1.3 + 2) {
            const wd = U.clamp(Math.round(ady / 3), 4, 7), sy = Y1 > Y0 ? 1 : -1;
            let cx = X0, cy = Y0, dir = X1 >= X0 ? 1 : -1;
            while (Math.abs(Y1 - cy) > wd + 1) { const nx = cx + dir * wd, ny = cy + sy * wd; fl.push([cx, cy, nx, ny]); cx = nx; cy = ny; dir = -dir; }
            fl.push([cx, cy, X1, Y1]);
          } else fl.push([X0, Y0, X1, Y1]);
          for (const [a0, b0, a1, b1] of fl) {
            const x0 = a0 * CS + 8, y0 = (b0 + 1) * CS, x1 = a1 * CS + 8, y1 = (b1 + 1) * CS;
            const n = U.clamp(Math.round(Math.abs(y1 - y0) / CS), 2, 18);
            const dx = (x1 - x0) / n, dy = (y1 - y0) / n;
            let x = x0, y = y0;
            for (let k = 0; k < n; k++) { ch.line(x, y, x + dx, y); ch.line(x + dx, y, x + dx, y + dy); x += dx; y += dy; }
            ch.line(x0, y0 + 6, x1, y1 + 6);
            ch.line(x0, y0 - 12, x1, y1 - 12);
          }
          break;
        }
        case 'ladder': {
          const X = p.x * CS, Y0 = p.y0 * CS, Y1 = (p.y1 + 1) * CS;
          ch.line(X + 3, Y0 - 4, X + 3, Y1); ch.line(X + 13, Y0 - 4, X + 13, Y1);
          for (let y = Y0; y < Y1; y += 8) ch.line(X + 3, y, X + 13, y);
          break;
        }
        case 'lift': {
          const X = p.x * CS + 8, Y0 = p.y0 * CS, Y1 = (p.y1 + 1) * CS;
          ch.circle(X, Y0 - 4, 5, 10); ch.line(X - 12, Y0 - 10, X + 12, Y0 - 10);
          ch.line(X - 3, Y0, X - 3, Y1 - 14); ch.line(X + 3, Y0, X + 3, Y1 - 14);
          ch.poly([[X - 8, Y1 - 14], [X + 8, Y1 - 14], [X + 7, Y1 - 2], [X - 7, Y1 - 2]], true);
          ch.poly([[X + 18, Y0 + 30], [X + 18, Y0 + 10], [X + 14, Y0 + 16]]); ch.line(X + 18, Y0 + 10, X + 22, Y0 + 16);
          break;
        }
        case 'bridge': {
          const X0 = p.x0 * CS, X1 = (p.x1 + 1) * CS, Y = (p.y + 1) * CS;
          ch.line(X0, Y, X1, Y); ch.line(X0, Y + 3, X1, Y + 3);
          ch.line(X0, Y, X0, Y - 14); ch.line(X1, Y, X1, Y - 14);
          const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push([X0 + (X1 - X0) * t, Y - 14 + Math.sin(Math.PI * t) * 8]); } ch.poly(pts);
          for (let k = 1; k < 10; k += 2) { const t = k / 10; const x = X0 + (X1 - X0) * t; ch.line(x, Y - 14 + Math.sin(Math.PI * t) * 8, x, Y); }
          break;
        }
        case 'bld': {
          if (!p.site) break;
          extras.push({ bld: p.b, x: p.site.x, y: p.site.y });
          break;
        }
        case 'people': {
          const n = p.n || 1;
          for (let k = 0; k < n; k++) {
            const x = p.at[0] * CS + 8 + k * 10, y = (p.at[1] + 1) * CS;
            ch.circle(x, y - 17, 3, 8); ch.line(x, y - 14, x, y - 6); ch.line(x, y - 6, x - 3, y); ch.line(x, y - 6, x + 3, y);
            ch.line(x - 4, y - 11, x, y - 12); ch.line(x, y - 12, x + 4, y - 15);
          }
          extras.push({ dot: p.com, x: p.at[0], y: p.at[1] });
          break;
        }
        case 'glow': { const [x, y] = C(p.at); ch.circle(x, y, 4, 8); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; ch.line(x + Math.cos(a) * 8, y + Math.sin(a) * 8, x + Math.cos(a) * 13, y + Math.sin(a) * 13); } break; }
        case 'star': {
          const [x, y] = C(p.at); const pts = [];
          for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5; const r = k % 2 ? 4 : 10; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
          ch.poly(pts); break;
        }
        case 'sparks': { const [x, y] = C(p.at); for (let k = 0; k < 7; k++) { const a = hh(k, 3) * Math.PI * 2, r = 6 + hh(k, 4) * 12; const xx = x + Math.cos(a) * r, yy = y + Math.sin(a) * r; ch.line(xx - 2, yy, xx + 2, yy); ch.line(xx, yy - 2, xx, yy + 2); } break; }
        case 'steam': { const [x, y] = C(p.at); for (let k = -1; k <= 1; k++) { const pts = []; for (let j = 0; j <= 8; j++) pts.push([x + k * 7 + Math.sin(j * 0.9) * 3, y + 10 - j * 4]); ch.poly(pts); } break; }
        case 'stalls': {
          const Y = (p.y + 1) * CS;
          for (let x = p.x0; x <= p.x1; x += 4) {
            const X = x * CS;
            ch.poly([[X, Y - 16], [X + 16, Y - 28], [X + 32, Y - 16]], true);
            ch.line(X + 2, Y - 16, X + 2, Y); ch.line(X + 30, Y - 16, X + 30, Y);
          }
          const pts = []; const X0 = p.x0 * CS, X1 = (p.x1 + 2) * CS;
          for (let k = 0; k <= 16; k++) { const t = k / 16; pts.push([X0 + (X1 - X0) * t, Y - 40 + Math.sin(Math.PI * t * 4) * 3 + Math.sin(Math.PI * t) * 6]); }
          ch.poly(pts);
          for (let k = 1; k < 16; k += 2) { const [x, y] = pts[k]; ch.circle(x, y + 4, 2, 6); }
          break;
        }
        case 'path': {
          const [x0, y0] = C(p.from), [x1, y1] = C(p.to);
          const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - Math.abs(x1 - x0) * 0.15 - 20;
          for (let k = 0; k < 16; k += 2) {
            const t0 = k / 16, t1 = (k + 1) / 16;
            const q = (t) => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1];
            const a = q(t0), b = q(t1); ch.line(a[0], a[1], b[0], b[1]);
          }
          ch.poly([[x1 - 6, y1 - 6], [x1, y1], [x1 + 6, y1 - 6]]);
          break;
        }
        default: {
          // 小さな絵（魚・炎・葉・雲・花・蜂・貝・針・音符・品物）
          const at = p.at || [p.x || 0, p.y || 0];
          const [x, y] = C(at);
          smallSketch(ch, p.t === 'good' ? (D.GOODS[p.g] ? D.GOODS[p.g].icon : 'box') : p.t, x, y);
        }
      }
    }
  }
  function smallSketch(ch, k, x, y) {
    switch (k) {
      case 'fish': ch.poly([[x - 9, y], [x - 4, y - 5], [x + 4, y - 4], [x + 8, y], [x + 4, y + 4], [x - 4, y + 5]], true); ch.poly([[x + 8, y], [x + 13, y - 5], [x + 13, y + 5]], true); ch.circle(x - 5, y - 1, 1, 4); break;
      case 'flame': ch.poly([[x, y - 12], [x + 6, y - 2], [x + 4, y + 5], [x - 4, y + 5], [x - 6, y - 2]], true); ch.poly([[x, y - 4], [x + 2, y + 2], [x - 2, y + 2]], true); break;
      case 'leaf': ch.poly([[x - 9, y + 4], [x - 2, y - 6], [x + 9, y - 4], [x + 2, y + 6]], true); ch.line(x - 9, y + 4, x + 9, y - 4); break;
      case 'cloud': ch.arc(x - 8, y, 6, Math.PI * 0.5, Math.PI * 1.6, 6); ch.arc(x, y - 4, 8, Math.PI * 1.1, Math.PI * 1.95, 6); ch.arc(x + 9, y, 6, Math.PI * 1.4, Math.PI * 2.5, 6); ch.line(x - 8, y + 6, x + 9, y + 6); break;
      case 'flower': ch.circle(x, y - 6, 3, 8); for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2; ch.circle(x + Math.cos(a) * 6, y - 6 + Math.sin(a) * 6, 3, 6); } ch.line(x, y - 3, x, y + 10); ch.line(x, y + 4, x + 5, y); break;
      case 'bee': ch.circle(x, y, 5, 10); ch.line(x - 2, y - 5, x - 2, y + 5); ch.line(x + 2, y - 5, x + 2, y + 5); ch.circle(x - 2, y - 9, 4, 8); ch.circle(x + 4, y - 9, 4, 8); ch.line(x + 5, y, x + 9, y); break;
      case 'shell': for (let j = 0; j <= 4; j++) { const a = Math.PI + j / 4 * Math.PI; ch.line(x, y + 4, x + Math.cos(a) * 9, y + 4 + Math.sin(a) * 9); } ch.arc(x, y + 4, 9, Math.PI, Math.PI * 2, 8); break;
      case 'hook': ch.line(x + 3, y - 10, x + 3, y + 4); ch.arc(x, y + 4, 3, 0, Math.PI, 5); ch.line(x - 3, y + 4, x - 3, y + 1); break;
      case 'note': ch.line(x + 3, y - 10, x + 3, y + 4); ch.line(x + 3, y - 10, x + 9, y - 7); ch.circle(x, y + 5, 3, 8); break;
      case 'honey': ch.poly([[x - 5, y - 5], [x + 5, y - 5], [x + 6, y + 6], [x - 6, y + 6]], true); ch.line(x - 4, y - 8, x + 4, y - 8); break;
      case 'rope': ch.circle(x, y, 7, 12); ch.circle(x, y, 3, 8); break;
      default: ch.poly([[x - 6, y - 6], [x + 6, y - 6], [x + 6, y + 6], [x - 6, y + 6]], true); ch.line(x - 6, y - 6, x + 6, y + 6);
    }
  }

  function drawGaze(g, S, gz) {
    const a = FM.Sim.agentById(S, gz.agent);
    if (!a) return;
    const d = gz.dream;
    const p = U.clamp((R.t - gz.t0) / 1.8, 0, 1);
    const fade = U.clamp((R.t - gz.t0) / 0.4, 0, 1);
    if (gz.dim !== false) {
      // 世界を少し暗く
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = 'rgba(16,20,34,' + (0.5 * fade).toFixed(2) + ')';
      g.fillRect(0, 0, R.vw, R.vh);
      const vg = g.createRadialGradient(R.vw / 2, R.vh / 2, Math.min(R.vw, R.vh) * 0.3, R.vw / 2, R.vh / 2, Math.max(R.vw, R.vh) * 0.7);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,' + (0.45 * fade).toFixed(2) + ')');
      g.fillStyle = vg; g.fillRect(0, 0, R.vw, R.vh);
      // 本人を明るく
      worldXf(g);
      g.globalAlpha = 0.5 * fade; g.drawImage(GLOW.warm, a.x - 24, a.y - 34, 48, 48); g.globalAlpha = 1;
      if (!a.hidden) drawOneAgent(g, S, a, false, { sel: null });
    }
    if (!d) return;
    // チョーク
    const ch = new Chalk();
    const extras = [];
    sketchParts(S, d, ch, extras);
    // 頭から想像へ、小さな泡
    const fx = d.focus ? d.focus[0] * CS + 8 : a.x, fy = d.focus ? d.focus[1] * CS : a.y - 40;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const z = R.zd;
    const S2 = (wx, wy) => [(wx - R.cam.x) * z, (wy - R.cam.y) * z];
    const jitT = Math.floor(R.t * 6);
    const lw = Math.max(1.5, z * 0.85);
    g.lineCap = 'round';
    // 泡
    const [hx, hy] = S2(a.x, a.y - 26);
    const [tx, ty] = S2(fx, fy);
    for (let k = 1; k <= 4; k++) {
      const t = k / 5 * Math.min(1, p * 3);
      const x = hx + (tx - hx) * t * 0.35, y = hy + (ty - hy) * t * 0.35 - Math.sin(t * Math.PI) * 20 * R.dpr;
      g.strokeStyle = 'rgba(246,241,227,0.8)'; g.lineWidth = lw;
      g.beginPath(); g.arc(x, y, (2 + k) * R.dpr * 0.9, 0, Math.PI * 2); g.stroke();
    }
    // 建物の下絵
    for (const e of extras) {
      if (e.bld) {
        const cb = chalkBuilding(e.bld);
        const def = D.B[e.bld];
        const ww = cb.c.width, hh2 = cb.c.height;
        const reveal = U.clamp(p * 1.4, 0, 1);
        const [sx, sy] = S2(e.x * CS - cb.ox + Math.sin(R.t * 3) * 0.3, e.y * CS - cb.oy);
        g.save();
        g.beginPath(); g.rect(sx, sy + hh2 * z * (1 - reveal), ww * z, hh2 * z * reveal + 2); g.clip();
        g.globalAlpha = 0.9;
        g.imageSmoothingEnabled = false;
        g.drawImage(cb.c, sx, sy, ww * z, hh2 * z);
        g.restore();
        g.globalAlpha = 1;
        // 地面の線と名前
        const [lx, ly] = S2(e.x * CS - 6, (e.y + def.h) * CS + 1);
        g.strokeStyle = 'rgba(246,241,227,0.75)'; g.lineWidth = lw;
        g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + (def.w * CS + 12) * z, ly); g.stroke();
        g.font = 'bold ' + Math.round(13 * R.dpr) + 'px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'top';
        g.fillStyle = 'rgba(246,241,227,' + (0.9 * reveal).toFixed(2) + ')';
        g.fillText(def.name + "?", lx + (def.w * CS / 2 + 6) * z, ly + 4 * R.dpr);
      }
      if (e.dot) {
        const [sx, sy] = S2(e.x * CS + 8, (e.y + 1) * CS - 26);
        g.fillStyle = D.COMS[e.dot].color; g.beginPath(); g.arc(sx, sy, 3 * R.dpr, 0, Math.PI * 2); g.fill();
      }
    }
    // 線
    let total = 0;
    for (const s of ch.segs) total += Math.hypot(s[2] - s[0], s[3] - s[1]);
    let budget = total * p;
    g.strokeStyle = 'rgba(246,241,227,0.92)';
    g.lineWidth = lw;
    g.beginPath();
    let k = 0;
    for (const s of ch.segs) {
      const L = Math.hypot(s[2] - s[0], s[3] - s[1]);
      if (budget <= 0) break;
      const f = Math.min(1, budget / Math.max(0.01, L));
      budget -= L;
      const [ax, ay] = S2(s[0], s[1]);
      const [bx, by] = S2(s[0] + (s[2] - s[0]) * f, s[1] + (s[3] - s[1]) * f);
      const j = (n) => (hh(k * 7 + n, jitT) - 0.5) * 1.6 * R.dpr;
      g.moveTo(ax + j(1), ay + j(2));
      const mx = (ax + bx) / 2 + j(3), my = (ay + by) / 2 + j(4);
      g.lineTo(mx, my); g.lineTo(bx + j(5), by + j(6));
      k++;
    }
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = Math.max(1, lw * 0.5);
    g.stroke();
  }

  // ---------------- 1フレーム ----------------
  function frame(S, dt, opts) {
    opts = opts || {};
    R.dt = Math.min(0.1, dt);
    R.t += R.dt;
    R.windT += R.dt;
    R.wind = 0.55 + 0.3 * Math.sin(R.windT * 0.13) + 0.15 * Math.sin(R.windT * 0.41);
    const g = R.g;
    g.imageSmoothingEnabled = false;
    syncWorld(S.w);
    if (R.firstFrame === undefined) R.firstFrame = true;
    const h = FM.Sim.hourOf(S);
    const sky = skyAt(h);
    R.sky = sky;
    const v = view();
    const simDt = R.dt * Math.min(3, Math.max(0, S.speed || 0));
    drawSky(g, S, sky, v);
    drawFar(g, S, sky, v);
    // 前景は別の板に描き、そこだけに暗さをかける
    const f = R.fgg;
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, R.vw, R.vh);
    f.imageSmoothingEnabled = false;
    drawTerrain(f, S, v);
    drawTrails(f, S, v);
    drawProps(f, S, v, sky);
    drawStructs(f, S, v, opts.ghostId);
    drawBuildingsBack(f, S, v, opts);
    drawAgents(f, S, v, opts);
    drawBuildingsFront(f, S, v, opts);
    drawWater(f, S, v, sky);
    removedCheck(S);
    emitAmbient(S, v, sky, simDt > 0 ? simDt : R.dt * 0.3);
    updateParts(simDt > 0 ? simDt : R.dt * 0.25);
    drawParts(f, S, v, 'back');
    const lights = lightSources(S, sky);
    drawDarkness(f, S, sky, v, lights);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(R.fg, 0, 0);
    drawLightGlow(g, S, sky, v, lights);
    drawParts(g, S, v, 'glow');
    if (opts.trailView) drawTrailView(g, S, v);
    if (opts.glowTrails) drawGlowTrails(g, S, v, opts.glowTrails);
    drawMarkers(g, S, v, opts);
    drawSelection(g, S, v, opts);
    if (opts.grid) drawGrid(g, opts.grid, 4);
    drawGhost(g, S, v, opts.ghost);
    drawBubbles(g, S, v, opts);
    if (opts.gaze) drawGaze(g, S, opts.gaze);
    drawLabels(g, S, opts);
    R.firstFrame = false;
  }
  // 思い出帳の絵：その場所を小さく描いて残す
  function snapshot(S, cell, w, h) {
    w = w || 192; h = h || 120;
    const sv = { x: R.cam.x, y: R.cam.y, zd: R.zd, vw: R.vw, vh: R.vh, fg: R.fg, fgg: R.fgg };
    if (!R.snapC) { R.snapC = document.createElement('canvas'); R.snapF = document.createElement('canvas'); }
    R.snapC.width = w; R.snapC.height = h; R.snapF.width = w; R.snapF.height = h;
    let url = null;
    R.snap = true;
    try {
      R.zd = 1; R.vw = w; R.vh = h;
      R.fg = R.snapF; R.fgg = R.snapF.getContext('2d');
      R.cam.x = (cell % W) * CS + 8 - w / 2; R.cam.y = ((cell / W) | 0) * CS - 8 - h / 2;
      clampCam();
      const g = R.snapC.getContext('2d');
      g.imageSmoothingEnabled = false;
      const sky = skyAt(FM.Sim.hourOf(S));
      const v = view();
      drawSky(g, S, sky, v);
      drawFar(g, S, sky, v);
      const f = R.fgg;
      f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, w, h); f.imageSmoothingEnabled = false;
      drawTerrain(f, S, v); drawTrails(f, S, v); drawProps(f, S, v, sky); drawStructs(f, S, v, null);
      drawBuildingsBack(f, S, v, {}); drawAgents(f, S, v, {}); drawBuildingsFront(f, S, v, {}); drawWater(f, S, v, sky);
      const lights = lightSources(S, sky);
      drawDarkness(f, S, sky, v, lights);
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(R.snapF, 0, 0);
      drawLightGlow(g, S, sky, v, lights);
      g.setTransform(1, 0, 0, 1, 0, 0);
      url = R.snapC.toDataURL('image/jpeg', 0.78);
    } catch (e) { url = null; }
    R.cam.x = sv.x; R.cam.y = sv.y; R.zd = sv.zd; R.vw = sv.vw; R.vh = sv.vh; R.fg = sv.fg; R.fgg = sv.fgg;
    R.snap = false;
    return url;
  }
  // エンディング：歩いた跡が金色に光る
  function drawGlowTrails(g, S, v, k) {
    worldXf(g);
    g.globalCompositeOperation = 'lighter';
    const tr = S.tr;
    for (let cy = v.cy0; cy <= v.cy1; cy++) for (let cx = v.cx0; cx <= v.cx1; cx++) {
      const i = cy * W + cx;
      const val = tr.walk[i] + tr.climb[i] * 2;
      if (val < 1) continue;
      const a = Math.min(0.85, Math.log(1 + val) / 4) * k * (0.7 + 0.3 * Math.sin(R.t * 2 + cx * 0.3));
      g.fillStyle = 'rgba(255,214,110,' + a.toFixed(2) + ')';
      if (tr.climb[i] > tr.walk[i]) g.fillRect(cx * CS + 6, cy * CS, 4, CS);
      else g.fillRect(cx * CS, (cy + 1) * CS - 3, CS, 3);
    }
    g.globalCompositeOperation = 'source-over';
  }

  // ---------------- 当たり判定 ----------------
  function pickAgent(S, wx, wy) {
    let best = null, bd = 1e9;
    for (const a of S.agents) {
      if (a.hidden || a.cell < 0) continue;
      const dx = wx - a.x, dy = wy - (a.y - 8);
      if (Math.abs(dx) > 8 || dy < -13 || dy > 9) continue;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = a; }
    }
    return best;
  }
  function pickStruct(S, wx, wy) {
    const cx = Math.floor(wx / CS), cy = Math.floor(wy / CS);
    if (!Wd.inb(cx, cy)) return null;
    const i = cy * W + cx;
    let id = S.w.bOcc[i];
    if (id < 0) id = S.w.sOcc[i];
    if (id < 0) {
      // ふちの近く（橋の下、階段のすぐそば）
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        if (!Wd.inb(cx + dx, cy + dy)) continue;
        const j = (cy + dy) * W + cx + dx;
        if (S.w.sOcc[j] >= 0) { id = S.w.sOcc[j]; break; }
      }
    }
    if (id < 0) {
      for (const s of S.w.structs.values()) if (s.kind === 'dig' && s.cells.some(([x, y]) => x === cx && y === cy)) return s;
      return null;
    }
    return S.w.structs.get(id) || null;
  }
  function pickMarker(S, wx, wy) {
    for (const m of S.markers) {
      const x = (m.cell % W) * CS + 8, y = ((m.cell / W) | 0) * CS - 10;
      if (Math.abs(wx - x) < 10 && Math.abs(wy - y) < 12) return m;
    }
    return null;
  }

  // ---------------- 小さな地図 ----------------
  let miniBase = null, miniVer = -1;
  function drawMinimap(c, S, opts) {
    const g = c.getContext('2d');
    const w = c.width, h = c.height;
    if (miniVer !== S.w.ver || !miniBase) {
      miniVer = S.w.ver;
      miniBase = document.createElement('canvas'); miniBase.width = W; miniBase.height = H;
      const mg = miniBase.getContext('2d');
      const img = mg.createImageData(W, H);
      for (let i = 0; i < N; i++) {
        const t = S.w.ter[i];
        let col;
        const y = (i / W) | 0;
        if (t === T.WATER) col = [40, 90, 140];
        else if (t === T.AIR) col = S.w.bg[i] ? [58, 46, 40] : (S.w.bOcc[i] >= 0 ? [200, 160, 110] : (S.w.sOcc[i] >= 0 ? [220, 190, 130] : [120, 160, 200]));
        else if (t === T.SAND) col = [220, 200, 150];
        else if (t === T.SOIL) col = [90, 140, 60];
        else if (t === T.BASALT) col = [60, 64, 80];
        else col = y < 50 ? [150, 120, 90] : [110, 96, 86];
        if (t === T.AIR && !S.w.bg[i] && S.w.bOcc[i] < 0 && S.w.sOcc[i] < 0) col = y > 90 ? [150, 190, 220] : [130, 175, 215];
        if (S.w.bOcc[i] >= 0) col = [230, 180, 110];
        img.data[i * 4] = col[0]; img.data[i * 4 + 1] = col[1]; img.data[i * 4 + 2] = col[2]; img.data[i * 4 + 3] = 255;
      }
      mg.putImageData(img, 0, 0);
    }
    g.imageSmoothingEnabled = false;
    g.drawImage(miniBase, 0, 0, w, h);
    const sx = w / W, sy = h / H;
    for (const a of S.agents) {
      if (a.hidden || a.cell < 0) continue;
      g.fillStyle = D.COMS[a.com].color;
      g.fillRect(Math.floor(a.x / CS * sx) - 1, Math.floor(a.y / CS * sy) - 2, 2, 2);
    }
    for (const m of S.markers) if (!m.done) { g.fillStyle = '#ffe080'; g.fillRect(Math.floor((m.cell % W) * sx) - 1, Math.floor(((m.cell / W) | 0) * sy) - 1, 3, 3); }
    const v = view();
    g.strokeStyle = '#fff'; g.lineWidth = 1;
    g.strokeRect(Math.floor(v.x0 / CS * sx) + 0.5, Math.floor(v.y0 / CS * sy) + 0.5, Math.floor((v.x1 - v.x0) / CS * sx), Math.floor((v.y1 - v.y0) / CS * sy));
  }

  FM.Render = {
    R, init, resize, frame, snapshot, screenToWorld, worldToScreen, centerOn, setZoom, zoomLevels, clampCam, view,
    pickAgent, pickStruct, pickMarker, drawMinimap, resetWorld, warmChunks, skyAt, chalkBuilding,
  };
})(window);
