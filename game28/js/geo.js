// 天下大洋 1565 ― 地理の計算（投影・日本の拡大レンズ・陸地の格子・領域の分割・隣接の抽出）
// ブラウザと node の両方で動く（キャンバスを使わない）。
(function (G) {
  const TT = G.TT || (G.TT = {});
  const GEO = TT.GEO = {
    LON0: -20, LON1: 172, LATT: 67, LATB: -12, KX: 0.82,
    RES_T: 8, // 領域計算の格子（1単位あたりのマス）
    DMAX: 6.5, // 都市から領域が届く最大の距離（地形の重みつき）
  };
  GEO.W = (GEO.LON1 - GEO.LON0) * GEO.KX;
  GEO.H = GEO.LATT - GEO.LATB;

  // 日本の拡大レンズ：(経度×KX, 緯度) の空間で中心からの距離 r を r' に引き伸ばし、東北へずらして置く
  const LENS = { cu: 135.75 * 0.82, cv: 34.85, M0: 3.4, MO: 1.85, R: 1.6, toLon: 147.1, toLat: 38.5 };
  GEO.LENS = LENS;
  GEO.lens = function (lon, lat) {
    let du = lon * GEO.KX - LENS.cu, dv = lat - LENS.cv;
    const r = Math.hypot(du, dv);
    let s = LENS.M0;
    if (r > 1e-9) s = (LENS.MO * r + (LENS.M0 - LENS.MO) * LENS.R * (1 - Math.exp(-r / LENS.R))) / r;
    du *= s; dv *= s;
    return [LENS.toLon + du / GEO.KX, LENS.toLat + dv];
  };
  // 経緯度 → 地図の単位座標
  GEO.xy = function (lon, lat) { return [(lon - GEO.LON0) * GEO.KX, GEO.LATT - lat]; };
  GEO.jxy = function (lon, lat) { const q = GEO.lens(lon, lat); return GEO.xy(q[0], q[1]); };
  GEO.pt = function (lon, lat, lensed) { return lensed ? GEO.jxy(lon, lat) : GEO.xy(lon, lat); };
  // 平らな [lon,lat,...] を単位座標の配列へ
  GEO.poly = function (p, lensed) {
    const out = new Float64Array(p.length);
    for (let i = 0; i < p.length; i += 2) {
      const q = GEO.pt(p[i], p[i + 1], lensed);
      out[i] = q[0]; out[i + 1] = q[1];
    }
    return out;
  };
  // 日本の多角形はレンズの非線形で辺が曲がるので、変換前に細かく分割しておく
  GEO.densify = function (p, step) {
    const out = [];
    const n = p.length / 2;
    for (let i = 0; i < n; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1];
      const j = (i + 1) % n;
      const x1 = p[j * 2], y1 = p[j * 2 + 1];
      const k = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step));
      for (let t = 0; t < k; t++) out.push(x0 + (x1 - x0) * t / k, y0 + (y1 - y0) * t / k);
    }
    return out;
  };
  GEO.densifyLine = function (p, step) {
    const out = [];
    const n = p.length / 2;
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], x1 = p[i * 2 + 2], y1 = p[i * 2 + 3];
      const k = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step));
      for (let t = 0; t < k; t++) out.push(x0 + (x1 - x0) * t / k, y0 + (y1 - y0) * t / k);
    }
    out.push(p[p.length - 2], p[p.length - 1]);
    return out;
  };

  // 描画と計算で使う多角形の一覧（単位座標）。一度だけ作る。
  GEO.shapes = function () {
    if (GEO._shapes) return GEO._shapes;
    const L = TT.LAND, T = TT.TERRAIN;
    const S = { land: [], water: [], mountains: [], deserts: [], oases: [], steppes: [], rivers: [] };
    S.land.push({ n: 'main', p: GEO.poly(L.MAIN, false) });
    for (const o of L.ISLANDS) S.land.push({ n: o.n, p: GEO.poly(o.p, false) });
    for (const o of L.JAPAN) S.land.push({ n: o.n, p: GEO.poly(GEO.densify(o.p, 0.12), true), jp: true });
    for (const o of L.WATERS) S.water.push({ n: o.n, p: GEO.poly(o.p, false) });
    for (const o of L.JWATERS) S.water.push({ n: o.n, p: GEO.poly(GEO.densify(o.p, 0.05), true), jp: true });
    for (const o of T.MOUNTAINS) S.mountains.push({ n: o.n, h: o.h, p: GEO.poly(o.p, false) });
    for (const o of T.JMOUNTAINS) S.mountains.push({ n: o.n, h: o.h, p: GEO.poly(GEO.densify(o.p, 0.1), true), jp: true });
    for (const o of T.DESERTS) S.deserts.push({ n: o.n, p: GEO.poly(o.p, false) });
    for (const o of T.OASES) S.oases.push({ n: o.n, p: GEO.poly(o.p, false) });
    for (const o of T.STEPPES) S.steppes.push({ n: o.n, p: GEO.poly(o.p, false) });
    for (const o of T.RIVERS) S.rivers.push({ n: o.n, w: o.w, p: GEO.poly(o.p, false) });
    for (const o of T.JRIVERS) S.rivers.push({ n: o.n, w: o.w, p: GEO.poly(GEO.densifyLine(o.p, 0.08), true), jp: true });
    GEO._shapes = S;
    return S;
  };

  // 多角形の塗りつぶし（偶奇規則）。マスの中心で判定する。
  GEO.fill = function (grid, w, h, res, p, val) {
    const n = p.length / 2;
    let ymin = Infinity, ymax = -Infinity;
    for (let i = 0; i < n; i++) { const y = p[i * 2 + 1]; if (y < ymin) ymin = y; if (y > ymax) ymax = y; }
    const j0 = Math.max(0, Math.floor(ymin * res - 0.5)), j1 = Math.min(h - 1, Math.ceil(ymax * res));
    const xs = [];
    for (let j = j0; j <= j1; j++) {
      const yc = (j + 0.5) / res;
      xs.length = 0;
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        const y0 = p[i * 2 + 1], y1 = p[k * 2 + 1];
        if ((y0 <= yc && yc < y1) || (y1 <= yc && yc < y0)) {
          const x0 = p[i * 2], x1 = p[k * 2];
          xs.push(x0 + (yc - y0) * (x1 - x0) / (y1 - y0));
        }
      }
      xs.sort((a, b) => a - b);
      const row = j * w;
      for (let q = 0; q + 1 < xs.length; q += 2) {
        const ia = Math.max(0, Math.ceil(xs[q] * res - 0.5)), ib = Math.min(w - 1, Math.ceil(xs[q + 1] * res - 0.5) - 1);
        for (let i = ia; i <= ib; i++) grid[row + i] = val;
      }
    }
  };
  // 点が多角形の内側か
  GEO.inside = function (p, x, y) {
    let c = false;
    const n = p.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const yi = p[i * 2 + 1], yj = p[j * 2 + 1];
      if ((yi > y) !== (yj > y)) {
        const xi = p[i * 2], xj = p[j * 2];
        if (x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
      }
    }
    return c;
  };

  // 小さな二分ヒープ（距離つき）
  function Heap(cap) { this.k = new Int32Array(cap); this.v = new Float32Array(cap); this.n = 0; }
  Heap.prototype.push = function (key, val) {
    let i = this.n++;
    if (i >= this.k.length) {
      const k2 = new Int32Array(this.k.length * 2); k2.set(this.k); this.k = k2;
      const v2 = new Float32Array(this.v.length * 2); v2.set(this.v); this.v = v2;
    }
    const K = this.k, V = this.v;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (V[p] <= val) break;
      K[i] = K[p]; V[i] = V[p]; i = p;
    }
    K[i] = key; V[i] = val;
  };
  Heap.prototype.pop = function () {
    const K = this.k, V = this.v;
    const top = K[0], topv = V[0];
    const n = --this.n;
    if (n > 0) {
      const key = K[n], val = V[n];
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= n) break;
        if (c + 1 < n && V[c + 1] < V[c]) c++;
        if (V[c] >= val) break;
        K[i] = K[c]; V[i] = V[c]; i = c;
      }
      K[i] = key; V[i] = val;
    }
    this.lastV = topv;
    return top;
  };

  // 地理の格子と都市の領域・隣接を作る
  // cities: [{x,y}]（単位座標）。戻り値：格子、各都市の位置（陸に寄せた後）、隣接 [i,j,接する長さ]
  GEO.build = function (cities) {
    const res = GEO.RES_T;
    const w = Math.ceil(GEO.W * res), h = Math.ceil(GEO.H * res);
    const N = w * h;
    const S = GEO.shapes();
    const land = new Uint8Array(N);
    for (const o of S.land) GEO.fill(land, w, h, res, o.p, 1);
    for (const o of S.water) GEO.fill(land, w, h, res, o.p, 0);
    // 地形の重み：山（高さ）・砂漠
    const terr = new Uint8Array(N);
    for (const o of S.deserts) GEO.fill(terr, w, h, res, o.p, 1);
    for (const o of S.oases) GEO.fill(terr, w, h, res, o.p, 0);
    const mtn = new Uint8Array(N);
    for (const o of S.mountains) GEO.fill(mtn, w, h, res, o.p, o.h);
    const cost = new Float32Array(N);
    for (let i = 0; i < N; i++) cost[i] = 1 + mtn[i] * 0.9 + terr[i] * 0.6;

    // 都市を陸に寄せる（小島の都市は小さな陸を刻む）
    const pos = [];
    for (let c = 0; c < cities.length; c++) {
      const cx = cities[c].x, cy = cities[c].y;
      let ci = Math.min(w - 1, Math.max(0, Math.floor(cx * res))), cj = Math.min(h - 1, Math.max(0, Math.floor(cy * res)));
      let best = -1, bd = Infinity;
      if (land[cj * w + ci]) best = cj * w + ci;
      else {
        const R = Math.ceil(0.45 * res);
        for (let dj = -R; dj <= R; dj++) for (let di = -R; di <= R; di++) {
          const i = ci + di, j = cj + dj;
          if (i < 0 || j < 0 || i >= w || j >= h) continue;
          const k = j * w + i;
          if (!land[k]) continue;
          const d = di * di + dj * dj;
          if (d < bd) { bd = d; best = k; }
        }
      }
      if (best < 0) {
        // 近くに陸がない：半径0.2の陸を刻む
        const R = Math.max(1, Math.round(0.2 * res));
        for (let dj = -R; dj <= R; dj++) for (let di = -R; di <= R; di++) {
          if (di * di + dj * dj > R * R) continue;
          const i = ci + di, j = cj + dj;
          if (i < 0 || j < 0 || i >= w || j >= h) continue;
          land[j * w + i] = 1;
        }
        best = cj * w + ci;
        pos.push({ x: cx, y: cy, k: best, moved: false });
      } else {
        const bi = best % w, bj = (best / w) | 0;
        const moved = best !== cj * w + ci;
        pos.push({ x: moved ? (bi + 0.5) / res : cx, y: moved ? (bj + 0.5) / res : cy, k: best, moved });
      }
    }

    // 多始点ダイクストラ
    const owner = new Int16Array(N).fill(-1);
    const dist = new Float32Array(N).fill(Infinity);
    const heap = new Heap(1 << 16);
    for (let c = 0; c < pos.length; c++) {
      const k = pos[c].k;
      if (dist[k] === 0) continue; // 同じマスの都市は先着
      dist[k] = 0; owner[k] = c; heap.push(k, 0);
    }
    const DM = GEO.DMAX * res;
    const D8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [-1, 1, 1.4142], [1, -1, 1.4142], [-1, -1, 1.4142]];
    while (heap.n > 0) {
      const k = heap.pop();
      const d = heap.lastV;
      if (d > dist[k]) continue;
      const i = k % w, j = (k / w) | 0;
      const o = owner[k];
      for (let q = 0; q < 8; q++) {
        const ni = i + D8[q][0], nj = j + D8[q][1];
        if (ni < 0 || nj < 0 || ni >= w || nj >= h) continue;
        const nk = nj * w + ni;
        if (!land[nk]) continue;
        const nd = d + D8[q][2] * (cost[k] + cost[nk]) * 0.5;
        if (nd > DM) continue;
        if (nd < dist[nk]) { dist[nk] = nd; owner[nk] = o; heap.push(nk, nd); }
      }
    }
    // 隣接：上下左右で持ち主が違うマスの数を数える
    const cnt = new Map();
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i, a = owner[k];
      if (a < 0) continue;
      if (i + 1 < w) { const b = owner[k + 1]; if (b >= 0 && b !== a) { const key = a < b ? a * 4096 + b : b * 4096 + a; cnt.set(key, (cnt.get(key) || 0) + 1); } }
      if (j + 1 < h) { const b = owner[k + w]; if (b >= 0 && b !== a) { const key = a < b ? a * 4096 + b : b * 4096 + a; cnt.set(key, (cnt.get(key) || 0) + 1); } }
    }
    const edges = [];
    for (const [key, n] of cnt) if (n >= 2) edges.push([Math.floor(key / 4096), key % 4096, n]);
    return { res, w, h, land, owner, dist, cost, mtn, pos, edges };
  };

  // 2点を結ぶ道のりの地形の重み（平均）。水上はやや重く数える
  GEO.pathFactor = function (geo, x0, y0, x1, y1) {
    const res = geo.res, w = geo.w, h = geo.h;
    let s = 0, n = 12;
    for (let t = 0; t <= n; t++) {
      const x = x0 + (x1 - x0) * t / n, y = y0 + (y1 - y0) * t / n;
      const i = Math.min(w - 1, Math.max(0, Math.floor(x * res))), j = Math.min(h - 1, Math.max(0, Math.floor(y * res)));
      const k = j * w + i;
      s += geo.land[k] ? geo.cost[k] : 1.5;
    }
    return s / (n + 1);
  };
})(typeof window !== 'undefined' ? window : globalThis);
