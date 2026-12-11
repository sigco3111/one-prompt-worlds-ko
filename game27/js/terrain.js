// MAPPA MUNDI ― 1206 ユーラシア諸王記 ／ 地形の絵（細かさのちがうタイルを、見えるところから少しずつ描く）
(function (root) {
  'use strict';
  const MM = root.MM;
  const T = MM.Terrain = {};
  const TILE = 256;
  const LEVELS = [6, 24, 96, 192, 384];     // 1度あたりの画素
  T.LEVELS = LEVELS; T.TILE = TILE;
  const Y0 = -MM.LAT1 * MM.KY, Y1 = -MM.LAT0 * MM.KY;
  T.Y0 = Y0; T.Y1 = Y1;

  // ---- 速い値ノイズ（表引き） ----
  const NT = new Float32Array(256 * 256);
  for (let i = 0; i < NT.length; i++) NT[i] = MM.hash2(i & 255, i >> 8, 77);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const i0 = xi & 255, j0 = yi & 255, i1 = (i0 + 1) & 255, j1 = (j0 + 1) & 255;
    const a = NT[i0 + j0 * 256], b = NT[i1 + j0 * 256], c = NT[i0 + j1 * 256], d = NT[i1 + j1 * 256];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  T.vn = vn;

  // 植生の色（基本・ゆらぎ）
  const BC = [
    [0x2a5f8a, 0x2a5f8a], [0x4f8fb8, 0x4f8fb8],
    [0x7fa556, 0x96b263], [0x4c7c3e, 0x5d8b45], [0x47684a, 0x587452], [0x3c7638, 0x4c8a3e],
    [0xb3b06a, 0xa3a45c], [0xc4ae78, 0xb59f68], [0xdcc58e, 0xe8d3a0], [0x99a15e, 0xaaa96a],
    [0xb6ad60, 0xa3a156], [0xa8986e, 0x988a64]
  ].map(p => p.map(h => [(h >> 16) & 255, (h >> 8) & 255, h & 255]));
  const ROCK = [138, 126, 110], SNOW = [242, 244, 247], SAND = [222, 206, 160];
  const SEA_S = [92, 158, 176], SEA_M = [50, 112, 152], SEA_D = [34, 74, 116], LAKE = [76, 140, 182];

  let W = null, coastD = null, rivers = null, dispE = null, landS = null, lakeS = null, bioF = null;
  // 箱ぼかし（横・縦）
  function blur(src, GW, GH, r) {
    const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
    for (let j = 0; j < GH; j++) {
      let acc = 0, cnt = 0;
      for (let i = -r; i < GW + r; i++) {
        if (i + r < GW && i + r >= 0) { acc += src[j * GW + i + r]; cnt++; }
        if (i - r - 1 >= 0 && i - r - 1 < GW) { acc -= src[j * GW + i - r - 1]; cnt--; }
        if (i >= 0 && i < GW) tmp[j * GW + i] = acc / cnt;
      }
    }
    for (let i = 0; i < GW; i++) {
      let acc = 0, cnt = 0;
      for (let j = -r; j < GH + r; j++) {
        if (j + r < GH && j + r >= 0) { acc += tmp[(j + r) * GW + i]; cnt++; }
        if (j - r - 1 >= 0 && j - r - 1 < GH) { acc -= tmp[(j - r - 1) * GW + i]; cnt--; }
        if (j >= 0 && j < GH) out[j * GW + i] = acc / cnt;
      }
    }
    return out;
  }
  T.init = function (world) {
    W = world;
    const GW = W.GW, GH = W.GH, n = GW * GH;
    // 海の深さのかわり：陸からの距離（8方向の面取り距離を2回なでる）
    coastD = new Float32Array(n);
    for (let k = 0; k < n; k++) coastD[k] = (W.landC[k] >= 0.25 && !W.lakeC[k]) ? 0 : 99;
    const D2 = 1.414;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i; let v = coastD[k];
      if (i > 0) v = Math.min(v, coastD[k - 1] + 1);
      if (j > 0) { v = Math.min(v, coastD[k - GW] + 1); if (i > 0) v = Math.min(v, coastD[k - GW - 1] + D2); if (i + 1 < GW) v = Math.min(v, coastD[k - GW + 1] + D2); }
      coastD[k] = v;
    }
    for (let j = GH - 1; j >= 0; j--) for (let i = GW - 1; i >= 0; i--) {
      const k = j * GW + i; let v = coastD[k];
      if (i + 1 < GW) v = Math.min(v, coastD[k + 1] + 1);
      if (j + 1 < GH) { v = Math.min(v, coastD[k + GW] + 1); if (i + 1 < GW) v = Math.min(v, coastD[k + GW + 1] + D2); if (i > 0) v = Math.min(v, coastD[k + GW - 1] + D2); }
      coastD[k] = v;
    }
    T.coastD = coastD;
    // 見た目の標高：尾根に裾野を足す
    const b3 = blur(blur(W.elev, GW, GH, 3), GW, GH, 2);
    dispE = new Float32Array(n);
    for (let k = 0; k < n; k++) dispE[k] = W.landC[k] < 0.2 ? 0 : Math.min(1, W.elev[k] * 0.55 + b3[k] * 0.62);
    T.dispE = dispE;
    // 植生：海のマスにも隣の陸の植生を入れておく（岸で色が四角く切れないように）
    bioF = Uint8Array.from(W.bio);
    for (let pass = 0; pass < 4; pass++) {
      const nx = Uint8Array.from(bioF);
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
        const k = j * GW + i; if (bioF[k] >= 2) continue;
        let best = 0;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
          const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= GW || jj >= GH) continue;
          const b = bioF[jj * GW + ii]; if (b >= 2) { best = b; break; }
        }
        if (best) nx[k] = best;
      }
      bioF = nx;
    }
    // 細かい陸・湖の格子をなでて、なめらかな岸にする
    const lf = new Float32Array(W.FW * W.FH), kf = new Float32Array(W.FW * W.FH);
    for (let k = 0; k < lf.length; k++) { lf[k] = W.landF[k]; kf[k] = W.lakeF[k]; }
    landS = blur(blur(lf, W.FW, W.FH, 1), W.FW, W.FH, 1);
    lakeS = blur(blur(kf, W.FW, W.FH, 1), W.FW, W.FH, 1);
    T.landS = landS; T.lakeS = lakeS;
    // 川をなめらかに
    rivers = MM.GEO.rivers.map(r => {
      let pts = []; for (let k = 0; k < r.p.length; k += 2) pts.push([r.p[k], r.p[k + 1]]);
      pts = W.chaikin(W.chaikin(pts));
      // ほんの少し蛇行させる
      pts = pts.map((p, i) => i === 0 || i === pts.length - 1 ? p : [p[0] + (vn(p[0] * 3, p[1] * 3) - 0.5) * 0.12, p[1] + (vn(p[0] * 3 + 40, p[1] * 3) - 0.5) * 0.1]);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      return { w: r.w, pts, bb: [x0, y0, x1, y1] };
    });
  };

  // ---- 場のサンプル ----
  function bilF(arr, lon, lat) {
    const fx = (lon - MM.LON0) / W.FS - 0.5, fy = (MM.LAT1 - lat) / W.FS - 0.5;
    let i = Math.floor(fx), j = Math.floor(fy);
    const tx = fx - i, ty = fy - j;
    const FW = W.FW, FH = W.FH;
    const g = (a, b) => (a < 0 || b < 0 || a >= FW || b >= FH) ? 0 : arr[b * FW + a];
    const a = g(i, j), b = g(i + 1, j), c = g(i, j + 1), d = g(i + 1, j + 1);
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  }
  function bilC(arr, lon, lat) {
    const fx = (lon - MM.LON0) / W.CS - 0.5, fy = (MM.LAT1 - lat) / W.CS - 0.5;
    const i = Math.floor(fx), j = Math.floor(fy);
    const tx = fx - i, ty = fy - j;
    const GW = W.GW, GH = W.GH;
    const g = (a, b) => { a = a < 0 ? 0 : a >= GW ? GW - 1 : a; b = b < 0 ? 0 : b >= GH ? GH - 1 : b; return arr[b * GW + a]; };
    const a = g(i, j), b = g(i + 1, j), c = g(i, j + 1), d = g(i + 1, j + 1);
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  }
  function bioAt(lon, lat) {
    const k = W.cell(lon, lat); return k < 0 ? 0 : W.bio[k];
  }
  T.elevAt = (lon, lat) => bilC(dispE, lon, lat);
  function E(lon, lat, det) {
    const e = bilC(dispE, lon, lat);
    if (!det || e < 0.16) return e;
    const m = MM.smooth(0.16, 0.5, e);
    const r1 = 1 - Math.abs(vn(lon * 4, lat * 4) * 2 - 1), r2 = 1 - Math.abs(vn(lon * 11 + 9, lat * 11) * 2 - 1), r3 = 1 - Math.abs(vn(lon * 29, lat * 29 + 4) * 2 - 1);
    return e + m * ((r1 - 0.6) * 0.16 + (r2 - 0.6) * 0.08 * (0.5 + r1) + (r3 - 0.6) * 0.035 * (0.5 + r2));
  }

  // ---- 飾り（木や山）のための問い合わせ ----
  T.landV = function (lon, lat, det) {
    return bilF(landS, lon, lat) + (vn(lon * 9, lat * 9) - 0.5) * 0.26 + (vn(lon * 37, lat * 37) - 0.5) * (det ? 0.18 : 0.08);
  };
  T.lakeV = (lon, lat) => bilF(lakeS, lon, lat);
  T.bioW = function (lon, lat) {
    const wxp = (vn(lon * 0.45 + 11, lat * 0.45) - 0.5) * 1.7 + (vn(lon * 1.9, lat * 1.9 + 5) - 0.5) * 0.5;
    const wyp = (vn(lon * 0.45, lat * 0.45 + 23) - 0.5) * 1.3 + (vn(lon * 1.9 + 7, lat * 1.9) - 0.5) * 0.4;
    const bxw = lon + wxp + (vn(lon * 14, lat * 14 + 3) - 0.5) * 0.22, byw = lat + wyp + (vn(lon * 14 + 5, lat * 14) - 0.5) * 0.2;
    const gx = (bxw - MM.LON0) / W.CS - 0.5, gy = (MM.LAT1 - byw) / W.CS - 0.5;
    const gi = Math.floor(gx), gj = Math.floor(gy);
    let fx = gx - gi, fy = gy - gj;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    let bi = 0, bw = -1;
    for (let q = 0; q < 4; q++) {
      const ii = gi + (q & 1), jj = gj + (q >> 1);
      if (ii < 0 || jj < 0 || ii >= W.GW || jj >= W.GH) continue;
      const bb = W.bio[jj * W.GW + ii];
      if (bb < 2) continue;
      const w = ((q & 1) ? fx : 1 - fx) * ((q >> 1) ? fy : 1 - fy) + 1e-4;
      if (w > bw) { bw = w; bi = bb; }
    }
    return bi;
  };
  T.E = (lon, lat) => E(lon, lat, true);
  T.snowLine = (lon, lat) => 0.7 - Math.max(0, Math.abs(lat) - 30) * 0.0035 + (vn(lon * 4, lat * 4) - 0.5) * 0.08;
  T.onTile = null;     // 描画側が木や山を描き足す

  // ---- 1つのタイルを描く ----
  function tilePixels(L, tx, ty, d) {
    const ppd = LEVELS[L];
    const span = TILE / ppd;
    const wx0 = MM.LON0 + tx * span, wy0 = Y0 + ty * span;
    const det = ppd >= 96;
    const hM = 0.11, hD = Math.max(0.6 / ppd, 0.01);
    for (let py = 0; py < TILE; py++) {
      const wy = wy0 + (py + 0.5) / ppd;
      const lat = -wy / MM.KY;
      for (let px = 0; px < TILE; px++) {
        const lon = wx0 + (px + 0.5) / ppd;
        const o = (py * TILE + px) * 4;
        let r, g, b;
        if (lon < MM.LON0 || lon > MM.LON1 || lat < MM.LAT0 || lat > MM.LAT1) {
          r = SEA_D[0]; g = SEA_D[1]; b = SEA_D[2];
          d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255; continue;
        }
        const ck = W.cell(lon, lat);
        const cd = ck >= 0 ? coastD[ck] : 99;
        // 遠い海は手早く（湖はのぞく）
        if (cd >= 2.5 && !W.lakeC[ck]) {
          const dd = Math.sqrt(MM.clamp((bilC(coastD, lon, lat) - 0.6) / 16, 0, 1));
          const t1 = Math.min(1, dd * 2), t2 = Math.max(0, dd * 2 - 1);
          const nz = (vn(lon * 2.2, lat * 2.2) - 0.5) * 10 + (det ? (vn(lon * 30, lat * 30) - 0.5) * 6 : 0);
          r = SEA_S[0] + (SEA_M[0] - SEA_S[0]) * t1 + (SEA_D[0] - SEA_M[0]) * t2 + nz;
          g = SEA_S[1] + (SEA_M[1] - SEA_S[1]) * t1 + (SEA_D[1] - SEA_M[1]) * t2 + nz;
          b = SEA_S[2] + (SEA_M[2] - SEA_S[2]) * t1 + (SEA_D[2] - SEA_M[2]) * t2 + nz * 0.6;
          d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255; continue;
        }
        const lnd = bilF(landS, lon, lat);
        const lk = bilF(lakeS, lon, lat);
        const cn = (vn(lon * 9, lat * 9) - 0.5) * 0.26 + (vn(lon * 37, lat * 37) - 0.5) * (det ? 0.18 : 0.08) + (ppd >= 192 ? (vn(lon * 140, lat * 140) - 0.5) * 0.1 : 0);
        const lv = lnd + cn;
        if (lv < 0.5) {
          if (lk + cn > 0.5) {
            // 大きな湖（カスピ海など）は沖ほど深い色に
            const dl = Math.sqrt(MM.clamp((bilC(coastD, lon, lat) - 0.8) / 9, 0, 1)) * 0.85;
            r = LAKE[0] + (SEA_M[0] - LAKE[0]) * dl; g = LAKE[1] + (SEA_M[1] - LAKE[1]) * dl; b = LAKE[2] + (SEA_M[2] - LAKE[2]) * dl;
            const nz = (vn(lon * 20, lat * 20) - 0.5) * 8; r += nz; g += nz; b += nz; if (lk + cn < 0.58) { const f = (0.58 - lk - cn) / 0.08 * 0.35; r += (200 - r) * f; g += (220 - g) * f; b += (215 - b) * f; } }
          else {
            const dd = Math.sqrt(MM.clamp((bilC(coastD, lon, lat) - 0.6) / 16, 0, 1));
            const t1 = Math.min(1, dd * 2) * (1 - MM.clamp(lv * 1.6, 0, 0.75));
            const nz = (vn(lon * 2.2, lat * 2.2) - 0.5) * 10 + (det ? (vn(lon * 30, lat * 30) - 0.5) * 5 : 0);
            r = SEA_S[0] + (SEA_M[0] - SEA_S[0]) * t1 + nz; g = SEA_S[1] + (SEA_M[1] - SEA_S[1]) * t1 + nz; b = SEA_S[2] + (SEA_M[2] - SEA_S[2]) * t1 + nz * 0.6;
            // 波打ちぎわ
            if (lv > 0.44) { const f = (lv - 0.44) / 0.06; r += (200 - r) * f * 0.4; g += (222 - g) * f * 0.4; b += (220 - b) * f * 0.4; }
          }
          d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255; continue;
        }
        // ---- 陸 ----
        const wxp = (vn(lon * 0.45 + 11, lat * 0.45) - 0.5) * 1.7 + (vn(lon * 1.9, lat * 1.9 + 5) - 0.5) * 0.5;
        const wyp = (vn(lon * 0.45, lat * 0.45 + 23) - 0.5) * 1.3 + (vn(lon * 1.9 + 7, lat * 1.9) - 0.5) * 0.4;
        // 植生：まわり4マスの色をまぜる（境目を少しぎざぎざに）
        const tv = vn(lon * 2.6, lat * 2.6) * 0.6 + vn(lon * 11, lat * 11) * 0.4;
        const bxw = lon + wxp + (vn(lon * 14, lat * 14 + 3) - 0.5) * 0.22, byw = lat + wyp + (vn(lon * 14 + 5, lat * 14) - 0.5) * 0.2;
        const gx = (bxw - MM.LON0) / W.CS - 0.5, gy = (MM.LAT1 - byw) / W.CS - 0.5;
        const gi = Math.floor(gx), gj = Math.floor(gy);
        let fx = gx - gi, fy = gy - gj;
        fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
        r = 0; g = 0; b = 0; let wsum = 0, bi = 2, bw = -1;
        for (let q = 0; q < 4; q++) {
          const ii = gi + (q & 1), jj = gj + (q >> 1);
          if (ii < 0 || jj < 0 || ii >= W.GW || jj >= W.GH) continue;
          const bb = bioF[jj * W.GW + ii];
          if (bb < 2) continue;
          const w = ((q & 1) ? fx : 1 - fx) * ((q >> 1) ? fy : 1 - fy) + 1e-4;
          const pal = BC[bb];
          r += (pal[0][0] + (pal[1][0] - pal[0][0]) * tv) * w; g += (pal[0][1] + (pal[1][1] - pal[0][1]) * tv) * w; b += (pal[0][2] + (pal[1][2] - pal[0][2]) * tv) * w;
          wsum += w; if (w > bw) { bw = w; bi = bb; }
        }
        if (wsum > 0) { r /= wsum; g /= wsum; b /= wsum; }
        else { bi = bioAt(lon, lat); if (bi < 2) bi = 2; const pal = BC[bi]; r = pal[0][0]; g = pal[0][1]; b = pal[0][2]; }
        if (det && (bi === 3 || bi === 4 || bi === 5)) {
          const c = vn(lon * 70, lat * 70);
          const k = 0.86 + c * 0.24; r *= k; g *= k; b *= k;
        }
        // 浜
        if (lv < 0.56) { const f = (0.56 - lv) / 0.06 * ((bi === 3 || bi === 4 || bi === 5) ? 0.3 : 0.65); r += (SAND[0] - r) * f; g += (SAND[1] - g) * f; b += (SAND[2] - b) * f; }
        // 山と陰影
        const e = E(lon, lat, det);
        if (e > 0.34) {
          const f = MM.smooth(0.34, 0.78, e + (vn(lon * 6, lat * 6) - 0.5) * 0.1) * 0.78;
          r += (ROCK[0] - r) * f; g += (ROCK[1] - g) * f; b += (ROCK[2] - b) * f;
        }
        let sx = (bilC(dispE, lon + hM, lat) - bilC(dispE, lon - hM, lat)) / (2 * hM);
        let sy = (bilC(dispE, lon, lat + hM) - bilC(dispE, lon, lat - hM)) / (2 * hM);
        {
          // 雪：高原の平らなところには積もらせない（白いまだらを防ぐ）
          const slope = Math.hypot(sx, sy);
          const eb = bilC(dispE, lon, lat), es = eb + (e - eb) * 0.45;
          const snowLine = 0.7 - Math.max(0, Math.abs(lat) - 30) * 0.0035 + (vn(lon * 4, lat * 4) - 0.5) * 0.08 + 0.12 * (1 - MM.smooth(0.05, 0.3, slope));
          if (es > snowLine) { const f = MM.clamp((es - snowLine) / 0.07, 0, 1) * 0.88; r += (SNOW[0] - r) * f; g += (SNOW[1] - g) * f; b += (SNOW[2] - b) * f; }
        }
        let sh = 1 + MM.clamp((sx - sy) * 0.7, -0.34, 0.3);
        if (det && e > 0.16) {
          const dx = (E(lon + hD, lat, true) - E(lon - hD, lat, true)) / (2 * hD);
          const dy = (E(lon, lat + hD, true) - E(lon, lat - hD, true)) / (2 * hD);
          sh += MM.clamp((dx - dy - sx + sy) * 0.11, -0.3, 0.28);
        } else if (!det && e > 0.2) {
          sh += (vn(lon * 3, lat * 3) - 0.5) * 0.25 * MM.smooth(0.2, 0.5, e);
        }
        r *= sh; g *= sh; b *= sh;
        d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
      }
    }
  }
  T.tilePixels = tilePixels;
  function renderTile(L, tx, ty) {
    const ppd = LEVELS[L];
    const span = TILE / ppd;
    const wx0 = MM.LON0 + tx * span, wy0 = Y0 + ty * span;
    const cv = MM.Vox.makeCanvas(TILE, TILE);
    const ctx = cv.getContext('2d');
    const img = ctx.createImageData(TILE, TILE);
    tilePixels(L, tx, ty, img.data);
    ctx.putImageData(img, 0, 0);
    // ---- 川 ----
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const bx0 = wx0, bx1 = wx0 + span, blat1 = -wy0 / MM.KY, blat0 = -(wy0 + span) / MM.KY;
    for (const rv of rivers) {
      if (rv.bb[2] < bx0 - 1 || rv.bb[0] > bx1 + 1 || rv.bb[3] < blat0 - 1 || rv.bb[1] > blat1 + 1) continue;
      if (ppd < 10 && rv.w < 2) continue;
      const wdeg = 0.012 + rv.w * 0.018;
      const wpx = Math.max(ppd < 10 ? 0.7 : 0.9, wdeg * ppd);
      ctx.strokeStyle = ppd >= 96 ? 'rgb(70,128,170)' : 'rgb(72,126,166)';
      ctx.globalAlpha = Math.min(1, 0.55 + wpx * 0.2);
      ctx.lineWidth = wpx;
      ctx.beginPath();
      rv.pts.forEach((p, i) => {
        const x = (p[0] - wx0) * ppd, y = (-p[1] * MM.KY - wy0) * ppd;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      if (ppd >= 96) { ctx.globalAlpha = 0.35; ctx.strokeStyle = 'rgb(150,196,214)'; ctx.lineWidth = wpx * 0.35; ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
    if (T.onTile) T.onTile(ctx, L, wx0, wy0, ppd, span);
    // ---- 海峡 ----
    for (const st of MM.GEO.straits) {
      ctx.strokeStyle = 'rgb(84,150,180)';
      ctx.lineWidth = Math.max(1, 0.1 * ppd);
      ctx.beginPath();
      for (let k = 0; k < st.length; k += 2) {
        const x = (st[k] - wx0) * ppd, y = (-st[k + 1] * MM.KY - wy0) * ppd;
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    return cv;
  }
  T.renderTile = renderTile;

  // ---- タイルのたくわえ ----
  const tiles = new Map();     // key -> canvas
  const queue = [];            // [key, L, tx, ty, prio]
  const queued = new Set();
  // 段ごとの上限。画面に要る枚数より少ないと、描いては捨てるのくり返しになるので、描く側が広げる
  const MAXT = [999, 999, 140, 110, 110];
  const lvN = [0, 0, 0, 0, 0];
  let stamp = 0;
  T.count = () => tiles.size;
  T.frame = () => { stamp++; };
  T.ensureCap = function (L, n) { if (MAXT[L] < n) MAXT[L] = n; };
  function tkey(L, tx, ty) { return L + ':' + tx + ':' + ty; }
  T.get = function (L, tx, ty) { const t = tiles.get(tkey(L, tx, ty)); if (!t) return null; t.used = stamp; return t.cv; };
  T.want = function (L, tx, ty, prio) {
    const k = tkey(L, tx, ty);
    if (tiles.has(k)) { return; }
    if (queued.has(k)) { const q = queue.find(x => x[0] === k); if (q) q[4] = Math.min(q[4], prio); return; }
    queued.add(k); queue.push([k, L, tx, ty, prio]);
  };
  T.pending = () => queue.length;
  // 時間の許すかぎり描く
  T.pump = function (budgetMs) {
    const t0 = performance.now();
    let n = 0;
    queue.sort((a, b) => a[4] - b[4]);
    while (queue.length && (performance.now() - t0 < budgetMs || n === 0)) {
      const [k, L, tx, ty] = queue.shift();
      queued.delete(k);
      tiles.set(k, { cv: renderTile(L, tx, ty), used: stamp, L });
      lvN[L]++;
      if (lvN[L] > MAXT[L]) {
        // いちばん長く使っていないものを捨てる
        let wk = null, wu = Infinity;
        for (const [kk, t] of tiles) if (t.L === L && t.used < wu) { wu = t.used; wk = kk; }
        if (wk) { tiles.delete(wk); lvN[L]--; }
      }
      n++;
    }
    return n;
  };
  T.dropQueue = function (keep) { for (let q = queue.length - 1; q >= 0; q--) if (!keep(queue[q])) { queued.delete(queue[q][0]); queue.splice(q, 1); } };
  T.span = L => TILE / LEVELS[L];
  T.tilesX = L => Math.ceil((MM.LON1 - MM.LON0) / (TILE / LEVELS[L]));
  T.tilesY = L => Math.ceil((Y1 - Y0) / (TILE / LEVELS[L]));
})(typeof window !== 'undefined' ? window : globalThis);
