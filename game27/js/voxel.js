// MAPPA MUNDI ― 1206 ユーラシア諸王記 ／ ボクセルと Sprite Stacking
// 模型は (x, y, z) の小さな立方体の集まり。描くときは「水平の薄い板」を下から1枚ずつ、
// 少しずつ上へずらして重ねる（Sprite Stacking）。向き（yaw）・大きさ・旗の色ごとに焼いて使いまわす。
(function (root) {
  'use strict';
  const MM = root.MM;
  const V = MM.Vox = {};

  // 旗の色に置きかわる特別な色
  V.TEAM = 0xff00ff; V.TEAM2 = 0x990099;
  const FILLED = 0x1000000;

  V.model = function (w, d, h) { return { w, d, h, data: new Uint32Array(w * d * h), key: null }; };
  const idx = (m, x, y, z) => x + y * m.w + z * m.w * m.d;
  V.set = function (m, x, y, z, col) {
    x |= 0; y |= 0; z |= 0;
    if (x < 0 || y < 0 || z < 0 || x >= m.w || y >= m.d || z >= m.h) return;
    m.data[idx(m, x, y, z)] = col === null ? 0 : ((col & 0xffffff) | FILLED);
  };
  V.get = function (m, x, y, z) {
    if (x < 0 || y < 0 || z < 0 || x >= m.w || y >= m.d || z >= m.h) return 0;
    return m.data[idx(m, x, y, z)];
  };
  // ゆらぎ：同じ色でも1つずつ少し明るさをかえる（手ざわり）
  V.jit = function (col, x, y, z, amt) {
    const h = MM.hash2(x * 7 + z * 131, y * 13 + z * 17, 5);
    const k = 1 + (h - 0.5) * (amt === undefined ? 0.12 : amt);
    const r = Math.min(255, ((col >> 16) & 255) * k), g = Math.min(255, ((col >> 8) & 255) * k), b = Math.min(255, (col & 255) * k);
    return (r << 16) | (g << 8) | (b | 0);
  };
  V.mul = function (col, k) {
    const r = Math.min(255, ((col >> 16) & 255) * k), g = Math.min(255, ((col >> 8) & 255) * k), b = Math.min(255, (col & 255) * k);
    return (r << 16) | (g << 8) | (b | 0);
  };
  V.mixc = function (a, b, t) {
    const r = ((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t, g = ((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t, bb = (a & 255) * (1 - t) + (b & 255) * t;
    return (r << 16) | (g << 8) | (bb | 0);
  };

  // ---- 形の道具 ----
  V.box = function (m, x0, y0, z0, x1, y1, z1, col, jit) {
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) V.set(m, x, y, z, jit ? V.jit(col, x, y, z, jit) : col);
  };
  V.cyl = function (m, cx, cy, z0, z1, r, col, jit) {
    const r2 = r * r;
    for (let z = z0; z <= z1; z++) for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= r2) V.set(m, x, y, z, jit ? V.jit(col, x, y, z, jit) : col);
    }
  };
  // 円すい（r0 → r1）
  V.cone = function (m, cx, cy, z0, h, r0, r1, col, jit) {
    for (let q = 0; q < h; q++) {
      const r = r0 + (r1 - r0) * (q / Math.max(1, h - 1));
      if (r < 0.35) { V.set(m, Math.floor(cx), Math.floor(cy), z0 + q, col); continue; }
      V.cyl(m, cx, cy, z0 + q, z0 + q, r, col, jit);
    }
  };
  // 半球（ドーム）
  V.dome = function (m, cx, cy, z0, r, col, jit, squash) {
    const sq = squash || 1;
    const hh = Math.ceil(r * sq);
    for (let q = 0; q < hh; q++) {
      const t = (q + 0.5) / (r * sq);
      const rr = r * Math.sqrt(Math.max(0, 1 - t * t));
      if (rr < 0.35) { V.set(m, Math.floor(cx), Math.floor(cy), z0 + q, col); continue; }
      V.cyl(m, cx, cy, z0 + q, z0 + q, rr, col, jit);
    }
  };
  // 四角すい（寄棟の屋根など）。x0..x1, y0..y1 の矩形から上へ内側にすぼまる
  V.hip = function (m, x0, y0, x1, y1, z0, col, jit, step) {
    step = step || 1;
    let q = 0;
    while (x0 <= x1 && y0 <= y1) {
      V.box(m, x0, y0, z0 + q, x1, y1, z0 + q, col, jit);
      q++;
      if (q % step === 0) { x0++; y0++; x1--; y1--; }
    }
    return z0 + q;
  };
  // 切妻：x 方向に棟がのびる
  V.gable = function (m, x0, y0, x1, y1, z0, col, jit, ridgeCol) {
    let q = 0;
    while (y0 <= y1) {
      V.box(m, x0, y0, z0 + q, x1, y1, z0 + q, (y1 - y0 <= 1 && ridgeCol) ? ridgeCol : col, jit);
      q++; y0++; y1--;
    }
    return z0 + q;
  };
  // 反りのある屋根（東アジア）：寄棟を広めに張り出し、四隅を持ちあげる
  V.eaves = function (m, x0, y0, x1, y1, z0, col, jit) {
    V.box(m, x0 - 1, y0 - 1, z0, x1 + 1, y1 + 1, z0, col, jit);
    V.set(m, x0 - 1, y0 - 1, z0 + 1, col); V.set(m, x1 + 1, y0 - 1, z0 + 1, col); V.set(m, x0 - 1, y1 + 1, z0 + 1, col); V.set(m, x1 + 1, y1 + 1, z0 + 1, col);
    return V.hip(m, x0, y0, x1, y1, z0 + 1, col, jit);
  };

  // ======================================================================
  //  焼く：模型 → 画像（向き yaw、1ボクセルの画面の大きさ ppv、旗の色 team）
  // ======================================================================
  const YS = 0.62;   // 地面の縦のつぶれ（見下ろす角度）
  const ZS = 0.95;   // 1段の高さ
  V.YS = YS; V.ZS = ZS;
  const cache = new Map();
  let cacheBytes = 0;
  const CACHE_MAX = 90e6;
  V.stats = () => ({ n: cache.size, mb: Math.round(cacheBytes / 1e6) });

  function makeCanvas(w, h) {
    if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
  V.makeCanvas = makeCanvas;

  // 上が空いている（上面）か、横の面か
  V.bake = function (m, yaw, ppv, team) {
    const key = m.key + '|' + Math.round(yaw * 100) + '|' + ppv + '|' + (team || 0);
    const hit = cache.get(key);
    if (hit) { cache.delete(key); cache.set(key, hit); return hit; }
    const r = V.bakeRaw(m, yaw, ppv, team);
    const img = new ImageData(new Uint8ClampedArray(r.buf.buffer), r.w, r.h);
    const cv = makeCanvas(r.w, r.h);
    cv.getContext('2d').putImageData(img, 0, 0);
    const res = { cv, ax: r.ax, ay: r.ay, w: r.w, h: r.h };
    cache.set(key, res);
    cacheBytes += r.w * r.h * 4;
    while (cacheBytes > CACHE_MAX && cache.size > 10) {
      const k0 = cache.keys().next().value;
      const v0 = cache.get(k0);
      cacheBytes -= v0.w * v0.h * 4;
      cache.delete(k0);
    }
    return res;
  };
  // 画面なしでも使える焼き方（Uint32 の画素を返す）
  V.bakeRaw = function (m, yaw, ppv, team) {
    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    const R = Math.sqrt(m.w * m.w + m.d * m.d) / 2 + 0.5;
    const W = Math.ceil(2 * R * ppv) + 4;
    const footH = 2 * R * ppv * YS;
    const H = Math.ceil(footH + m.h * ZS * ppv) + 4;
    const cx = W / 2, cyG = H - footH / 2 - 2;      // 地面の中心
    const buf = new Uint32Array(W * H);
    const tr = team ? (team >> 16) & 255 : 0, tg = team ? (team >> 8) & 255 : 0, tb = team ? team & 255 : 0;
    const md = m.data, mw = m.w, mdp = m.d, mwd = mw * mdp;
    const hw = mw / 2, hd = mdp / 2;
    for (let z = 0; z < m.h; z++) {
      const lift = z * ZS * ppv;
      const yTop = Math.max(0, Math.floor(cyG - lift - footH / 2) - 1), yBot = Math.min(H - 1, Math.ceil(cyG - lift + footH / 2) + 1);
      const amb = 0.78 + 0.22 * Math.min(1, z / Math.max(4, m.h * 0.5));
      for (let py = yTop; py <= yBot; py++) {
        const v = (py + 0.5 - (cyG - lift)) / (ppv * YS);
        for (let px = 0; px < W; px++) {
          const u = (px + 0.5 - cx) / ppv;
          const x = Math.floor(u * cs + v * sn + hw), y = Math.floor(-u * sn + v * cs + hd);
          if (x < 0 || y < 0 || x >= mw || y >= mdp) continue;
          const c = md[x + y * mw + z * mwd];
          if (!c) continue;
          const above = z + 1 < m.h ? md[x + y * mw + (z + 1) * mwd] : 0;
          let col = c & 0xffffff;
          let r, g, b;
          if (col === V.TEAM || col === V.TEAM2) {
            const k = col === V.TEAM ? 1 : 0.62;
            r = tr * k; g = tg * k; b = tb * k;
            if (!team) { r = 200 * k; g = 60 * k; b = 60 * k; }
          } else { r = (col >> 16) & 255; g = (col >> 8) & 255; b = col & 255; }
          let k;
          if (!above) {
            // 上面：北西から光が来る
            const nb = (V.get(m, x - 1, y, z + 1) ? -0.06 : 0) + (V.get(m, x, y - 1, z + 1) ? -0.06 : 0);
            k = 1.06 + nb;
          } else {
            // 横の面：画面の手前（南）向きの面はやや明るく、ほかは暗く
            k = 0.66 * amb;
            // 画面下方向に隣が空いていれば、こちらを向いた明るい壁
            const vy = v + 0.9;
            const x2 = Math.floor(u * cs + vy * sn + hw), y2 = Math.floor(-u * sn + vy * cs + hd);
            if (x2 < 0 || y2 < 0 || x2 >= mw || y2 >= mdp || !md[x2 + y2 * mw + z * mwd]) {
              // 左右どちら寄りかで明暗をつける
              const ux = u + 0.9;
              const x3 = Math.floor(ux * cs + v * sn + hw), y3 = Math.floor(-ux * sn + v * cs + hd);
              const right = (x3 < 0 || y3 < 0 || x3 >= mw || y3 >= mdp || !md[x3 + y3 * mw + z * mwd]);
              k = (right ? 0.7 : 0.84) * amb;
            }
          }
          r = Math.min(255, r * k); g = Math.min(255, g * k); b = Math.min(255, b * k);
          buf[py * W + px] = (255 << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
        }
      }
    }
    // 輪郭をほんの少し暗く（小さく描いたときに形が読めるように）
    if (ppv >= 1.2) {
      const out = new Uint32Array(buf);
      for (let py = 1; py < H - 1; py++) for (let px = 1; px < W - 1; px++) {
        const p = py * W + px;
        if (buf[p]) continue;
        if (buf[p - 1] || buf[p + 1] || buf[p - W] || buf[p + W]) out[p] = 0x55141414;
      }
      buf.set(out);
    }
    return { buf, ax: cx, ay: cyG, w: W, h: H };
  };
  V.clearCache = function () { cache.clear(); cacheBytes = 0; };

  // 1ボクセルの画面の大きさを、焼く段（とびとびの値）に丸める
  const STEPS = [0.35, 0.5, 0.7, 1, 1.4, 2, 2.8, 4, 5.6];
  V.stepFor = function (ppv) {
    for (const s of STEPS) if (s >= ppv * 0.92) return s;
    return STEPS[STEPS.length - 1];
  };

  // 描く：地面の中心 (sx, sy) に、1ボクセル ppv ピクセルで
  V.draw = function (ctx, m, sx, sy, yaw, ppv, team) {
    const st = V.stepFor(ppv);
    const b = V.bake(m, yaw, st, team);
    const k = ppv / st;
    ctx.drawImage(b.cv, sx - b.ax * k, sy - b.ay * k, b.w * k, b.h * k);
    return b;
  };
  // 影（地面の楕円）
  V.shadow = function (ctx, m, sx, sy, ppv, alpha) {
    const R = Math.sqrt(m.w * m.w + m.d * m.d) / 2 * ppv;
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 0.22 : alpha;
    ctx.fillStyle = '#0c0a08';
    ctx.beginPath();
    ctx.ellipse(sx + R * 0.12, sy + R * 0.08, R * 0.92, R * 0.92 * YS, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
