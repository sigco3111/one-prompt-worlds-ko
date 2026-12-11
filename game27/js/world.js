// MAPPA MUNDI ／ 世界の組み立て。海岸線を格子に焼き、標高・植生・都市の領域・国境・街道・海路を求める。
// ブラウザでも node でも同じ結果になる（乱数は使わず、ハッシュだけ）。
(function (root) {
  'use strict';
  const MM = root.MM;
  const W = MM.World = {};

  const CS = 0.25;                       // 粗い格子の1マス（度）
  const FS = 0.0625;                     // 細かい格子の1マス（度）
  const GW = Math.round((MM.LON1 - MM.LON0) / CS), GH = Math.round((MM.LAT1 - MM.LAT0) / CS);
  const FW = Math.round((MM.LON1 - MM.LON0) / FS), FH = Math.round((MM.LAT1 - MM.LAT0) / FS);
  W.CS = CS; W.FS = FS; W.GW = GW; W.GH = GH; W.FW = FW; W.FH = FH;

  // 植生の番号
  const B = W.B = { sea: 0, lake: 1, grass: 2, forest: 3, taiga: 4, jungle: 5, steppe: 6, dry: 7, desert: 8, med: 9, savanna: 10, plateau: 11 };
  W.BNAME = ['바다', '호수', '평원', '숲', '침엽수림', '밀림', '초원', '마른 땅', '사막', '지중해의 언덕', '사바나', '고원'];
  const MOVE = [99, 99, 1.0, 1.35, 1.6, 1.8, 1.0, 1.3, 1.9, 1.1, 1.15, 2.0];
  const FERT = [0, 0, 1.0, 0.8, 0.4, 0.75, 0.6, 0.35, 0.15, 0.8, 0.6, 0.3];

  // ---- 多角形を格子に塗る（偶奇規則のスキャンライン） ----
  function fillPoly(arr, w, h, x0, y0top, cell, val, mode) {
    // arr: [lon,lat,...]、格子の (i,j) の中心は lon=x0+(i+.5)cell, lat=y0top-(j+.5)cell
    const n = arr.length / 2;
    let minLat = 1e9, maxLat = -1e9;
    for (let k = 0; k < n; k++) { const la = arr[k * 2 + 1]; if (la < minLat) minLat = la; if (la > maxLat) maxLat = la; }
    const j0 = Math.max(0, Math.floor((y0top - maxLat) / cell)), j1 = Math.min(h - 1, Math.ceil((y0top - minLat) / cell));
    const xs = [];
    for (let j = j0; j <= j1; j++) {
      const lat = y0top - (j + 0.5) * cell;
      xs.length = 0;
      for (let k = 0; k < n; k++) {
        const ax = arr[k * 2], ay = arr[k * 2 + 1], bx = arr[((k + 1) % n) * 2], by = arr[((k + 1) % n) * 2 + 1];
        if ((ay <= lat && by > lat) || (by <= lat && ay > lat)) xs.push(ax + (lat - ay) / (by - ay) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let q = 0; q + 1 < xs.length; q += 2) {
        let i0 = Math.ceil((xs[q] - x0) / cell - 0.5), i1 = Math.floor((xs[q + 1] - x0) / cell - 0.5);
        if (i0 < 0) i0 = 0; if (i1 > w - 1) i1 = w - 1;
        const row = j * w;
        if (mode === 'max') { for (let i = i0; i <= i1; i++) if (val[1] > val[0][row + i]) val[0][row + i] = val[1]; }
        else if (mode === 'fn') { for (let i = i0; i <= i1; i++) val(row + i); }
        else for (let i = i0; i <= i1; i++) val[0][row + i] = val[1];
      }
    }
  }
  W.fillPoly = fillPoly;

  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    let t = L > 0 ? ((px - ax) * dx + (py - ay) * dy) / L : 0;
    t = t < 0 ? 0 : (t > 1 ? 1 : t);
    const qx = ax + dx * t - px, qy = ay + dy * t - py;
    return Math.sqrt(qx * qx + qy * qy);
  }

  // 格子の番号 ↔ 経緯度
  W.cLon = i => MM.LON0 + (i + 0.5) * CS;
  W.cLat = j => MM.LAT1 - (j + 0.5) * CS;
  W.ci = lon => Math.floor((lon - MM.LON0) / CS);
  W.cj = lat => Math.floor((MM.LAT1 - lat) / CS);
  W.cell = (lon, lat) => { const i = W.ci(lon), j = W.cj(lat); return (i < 0 || j < 0 || i >= GW || j >= GH) ? -1 : j * GW + i; };

  W.build = function () {
    const t0 = Date.now();
    const G = MM.GEO, D = MM.DATA;
    // ---- 細かい陸地 ----
    const landF = new Uint8Array(FW * FH);
    for (const p of G.land) fillPoly(p, FW, FH, MM.LON0, MM.LAT1, FS, [landF, 1]);
    const lakeF = new Uint8Array(FW * FH);
    for (const l of G.lakes) fillPoly(l.p, FW, FH, MM.LON0, MM.LAT1, FS, [lakeF, 1]);
    for (let k = 0; k < landF.length; k++) if (lakeF[k]) landF[k] = 0;
    W.landF = landF; W.lakeF = lakeF;

    // ---- 粗い格子：陸の割合 ----
    const landC = new Float32Array(GW * GH), lakeC = new Uint8Array(GW * GH);
    const R = CS / FS;   // 4
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      let s = 0, lk = 0;
      for (let b = 0; b < R; b++) for (let a = 0; a < R; a++) { const k = (j * R + b) * FW + i * R + a; s += landF[k]; lk += lakeF[k]; }
      landC[j * GW + i] = s / (R * R);
      if (lk > R * R / 2) lakeC[j * GW + i] = 1;
    }
    W.landC = landC; W.lakeC = lakeC;
    const isLand = k => landC[k] >= 0.5;
    W.isLand = isLand;

    // ---- 標高 ----
    const plat = new Float32Array(GW * GH);
    for (const p of G.plateaus) fillPoly(p.p, GW, GH, MM.LON0, MM.LAT1, CS, [plat, p.h], 'max');
    // ぼかす
    const tmp = new Float32Array(GW * GH);
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
        let s = 0, c = 0;
        for (let d = -3; d <= 3; d++) { const ii = i + d; if (ii >= 0 && ii < GW) { s += plat[j * GW + ii]; c++; } }
        tmp[j * GW + i] = s / c;
      }
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
        let s = 0, c = 0;
        for (let d = -3; d <= 3; d++) { const jj = j + d; if (jj >= 0 && jj < GH) { s += tmp[jj * GW + i]; c++; } }
        plat[j * GW + i] = s / c;
      }
    }
    const elev = new Float32Array(GW * GH);
    for (let k = 0; k < elev.length; k++) elev[k] = plat[k];
    for (const r of G.ridges) {
      const p = r.p, n = p.length / 2;
      for (let s = 0; s + 1 < n; s++) {
        const ax = p[s * 2], ay = p[s * 2 + 1], bx = p[s * 2 + 2], by = p[s * 2 + 3];
        const ext = r.r * 2.2;
        const i0 = Math.max(0, W.ci(Math.min(ax, bx) - ext)), i1 = Math.min(GW - 1, W.ci(Math.max(ax, bx) + ext));
        const j0 = Math.max(0, W.cj(Math.max(ay, by) + ext)), j1 = Math.min(GH - 1, W.cj(Math.min(ay, by) - ext));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const lon = W.cLon(i), lat = W.cLat(j);
          const d = segDist(lon, lat, ax, ay, bx, by) / r.r;
          if (d > 2.2) continue;
          const nz = MM.fbm(lon * 1.3, lat * 1.3, 4, 11);
          const v = r.h * Math.exp(-d * d * 1.6) * (0.55 + 0.8 * nz);
          const k = j * GW + i;
          if (v > elev[k]) elev[k] = elev[k] * 0.4 + v * 0.75 > v ? elev[k] * 0.4 + v * 0.75 : v;
        }
      }
    }
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i;
      if (landC[k] < 0.3) { elev[k] = 0; continue; }
      elev[k] = MM.clamp(elev[k] + (MM.fbm(W.cLon(i) * 0.6, W.cLat(j) * 0.6, 3, 5) - 0.5) * 0.08, 0, 1);
    }
    W.elev = elev;

    // ---- 植生 ----
    const bio = new Uint8Array(GW * GH);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i;
      if (lakeC[k]) { bio[k] = B.lake; continue; }
      if (!isLand(k)) { bio[k] = B.sea; continue; }
      bio[k] = W.cLat(j) > 58 ? B.taiga : B.grass;
    }
    for (const z of G.zones) {
      const code = B[z.t];
      fillPoly(z.p, GW, GH, MM.LON0, MM.LAT1, CS, k => { if (bio[k] >= 2) bio[k] = code; }, 'fn');
    }
    // 川
    const riverC = new Uint8Array(GW * GH);
    for (const r of G.rivers) {
      const p = r.p, n = p.length / 2;
      for (let s = 0; s + 1 < n; s++) {
        const ax = p[s * 2], ay = p[s * 2 + 1], bx = p[s * 2 + 2], by = p[s * 2 + 3];
        const len = Math.hypot(bx - ax, by - ay), steps = Math.ceil(len / (CS * 0.5));
        for (let q = 0; q <= steps; q++) {
          const lon = ax + (bx - ax) * q / steps, lat = ay + (by - ay) * q / steps;
          const k = W.cell(lon, lat);
          if (k >= 0) riverC[k] = Math.max(riverC[k], r.w);
        }
      }
    }
    // 乾いた土地を流れる川のほとりは緑に
    const bio2 = new Uint8Array(bio);
    for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) {
      const k = j * GW + i;
      if (!riverC[k]) continue;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const q = k + dj * GW + di;
        const b = bio[q];
        if ((b === B.desert || b === B.dry || b === B.steppe || b === B.savanna || b === B.plateau) && (dj === 0 || di === 0 || riverC[k] >= 2)) bio2[q] = B.grass;
      }
    }
    W.bio = bio2; W.riverC = riverC;
    // 海峡（細くて格子では陸になってしまう水路）を船が通れるようにする
    const straitC = new Uint8Array(GW * GH);
    for (const st of G.straits) {
      for (let s = 0; s + 3 < st.length; s += 2) {
        const ax = st[s], ay = st[s + 1], bx = st[s + 2], by = st[s + 3];
        const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / (CS * 0.3));
        for (let q = 0; q <= steps; q++) { const k = W.cell(ax + (bx - ax) * q / steps, ay + (by - ay) * q / steps); if (k >= 0) straitC[k] = 1; }
      }
    }
    W.straitC = straitC;

    // ---- 都市 ----
    const cities = D.cities;
    W.cityIdx = {};
    cities.forEach((c, n) => { W.cityIdx[c.id] = n; });
    W.cityPos = cities.map(c => ({ x: MM.wx(c.lon), y: MM.wy(c.lat) }));
    W.cityTerr = cities.map(c => W.terrainAt(c.lon, c.lat));

    // ---- 都市の領域（陸づたいの近さ） ----
    W.computeRegions();

    // ---- 街道と海路 ----
    W.computeRoads();
    W.computePlots();
    W.buildMs = Date.now() - t0;
    return W;
  };

  W.terrainAt = function (lon, lat) {
    const k = W.cell(lon, lat);
    if (k < 0) return 'plains';
    const e = W.elev[k], b = W.bio[k];
    if (e > 0.42) return 'mountain';
    if (b === B.forest || b === B.taiga) return 'forest';
    if (b === B.jungle) return 'jungle';
    if (b === B.desert) return 'desert';
    if (b === B.steppe || b === B.plateau || b === B.dry || b === B.savanna) return 'steppe';
    return 'plains';
  };
  W.TERR_N = { plains: '평원', steppe: '초원', desert: '사막', forest: '숲', mountain: '산지', jungle: '밀림' };

  function cellCost(k) {
    const b = W.bio[k];
    let c = MOVE[b] || 1.2;
    const e = W.elev[k];
    if (e > 0.3) c += (e - 0.3) * 6;
    return c;
  }
  W.cellCost = cellCost;

  // ---- 簡単な二分ヒープ ----
  function Heap() { this.k = []; this.v = []; }
  Heap.prototype.push = function (key, val) {
    const k = this.k, v = this.v; let i = k.length; k.push(key); v.push(val);
    while (i > 0) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; }
    k[i] = key; v[i] = val;
  };
  Heap.prototype.pop = function () {
    const k = this.k, v = this.v, top = v[0], lk = k.pop(), lv = v.pop(), n = k.length;
    if (n > 0) {
      let i = 0;
      while (true) {
        let c = i * 2 + 1; if (c >= n) break;
        if (c + 1 < n && k[c + 1] < k[c]) c++;
        if (k[c] >= lk) break;
        k[i] = k[c]; v[i] = v[c]; i = c;
      }
      k[i] = lk; v[i] = lv;
    }
    return top;
  };
  Heap.prototype.size = function () { return this.k.length; };
  W.Heap = Heap;

  const N8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];

  W.computeRegions = function (extraCities) {
    const cities = MM.DATA.cities.concat(extraCities || []);
    const n = GW * GH;
    const reg = new Int16Array(n).fill(-1), cost = new Float32Array(n).fill(1e9);
    const h = new Heap();
    const LIM = 34;
    cities.forEach((c, ci) => {
      const k = W.cell(c.lon, c.lat);
      if (k < 0) return;
      cost[k] = 0; reg[k] = ci; h.push(0, k);
    });
    const passable = k => W.landC[k] >= 0.5 || (W.landC[k] >= 0.12 && !W.lakeC[k]);
    while (h.size()) {
      const k = h.pop();
      const c0 = cost[k];
      const i = k % GW, j = (k / GW) | 0;
      for (const d of N8) {
        const ii = i + d[0], jj = j + d[1];
        if (ii < 0 || jj < 0 || ii >= GW || jj >= GH) continue;
        const q = jj * GW + ii;
        if (!passable(q)) continue;
        let step = cellCost(q) * d[2];
        if (W.landC[q] < 0.5) step *= 3;
        // 境目を自然に：ゆらぎと、川・尾根で止まりやすく
        step *= 0.6 + 0.8 * MM.vnoise(ii * 0.16, jj * 0.16, 7);
        if (W.riverC[q] > 0) step += 1.6;
        const nc = c0 + step;
        if (nc > LIM || nc >= cost[q]) continue;
        cost[q] = nc; reg[q] = reg[k]; h.push(nc, q);
      }
    }
    // 境目を見た目だけゆがめる（まっすぐな線をくねらせる）。都市のマスは動かさない
    {
      const wr = new Int16Array(n).fill(-1);
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
        const k = j * GW + i; if (reg[k] < 0) continue;
        const wx = i + (MM.vnoise(i * 0.2, j * 0.2, 11) - 0.5) * 4.2 + (MM.vnoise(i * 0.55, j * 0.55, 12) - 0.5) * 1.8;
        const wy = j + (MM.vnoise(i * 0.2, j * 0.2, 13) - 0.5) * 4.2 + (MM.vnoise(i * 0.55, j * 0.55, 14) - 0.5) * 1.8;
        const ii = MM.clamp(Math.round(wx), 0, GW - 1), jj = MM.clamp(Math.round(wy), 0, GH - 1);
        const r = reg[jj * GW + ii];
        wr[k] = r >= 0 ? r : reg[k];
      }
      cities.forEach((c, ci) => { const k = W.cell(c.lon, c.lat); if (k >= 0) { wr[k] = ci; for (const d of N8) { const q = k + d[0] + d[1] * GW; if (q >= 0 && q < n && reg[q] === ci) wr[q] = ci; } } });
      reg.set(wr);
    }
    // 陸でないマスは領域から外す（海峡のマスは残す）
    for (let k = 0; k < n; k++) if (W.landC[k] < 0.35) reg[k] = -1;
    W.region = reg;
    W.regionCost = cost;
    // 都市ごとの中心とマス数
    const cnt = new Int32Array(cities.length), sx = new Float64Array(cities.length), sy = new Float64Array(cities.length);
    for (let k = 0; k < n; k++) { const r = reg[k]; if (r < 0) continue; cnt[r]++; sx[r] += W.cLon(k % GW); sy[r] += W.cLat((k / GW) | 0); }
    W.regionCells = cnt;
    W.computeBorderChains();
  };

  // 国境の線：隣りあう2マスの領域がちがうところの辺を、領域の組ごとに鎖につなぐ
  W.computeBorderChains = function () {
    const reg = W.region;
    const segs = new Map();   // key -> array of [x0,y0,x1,y1]（格子の頂点座標）
    const add = (a, b, x0, y0, x1, y1) => {
      const key = a < b ? a + ',' + b : b + ',' + a;
      let s = segs.get(key); if (!s) { s = []; segs.set(key, s); }
      s.push(x0, y0, x1, y1);
    };
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i, a = reg[k];
      if (W.landC[k] < 0.35) continue;
      if (i + 1 < GW) { const q = k + 1; if (W.landC[q] >= 0.35 && reg[q] !== a) add(a, reg[q], i + 1, j, i + 1, j + 1); }
      if (j + 1 < GH) { const q = k + GW; if (W.landC[q] >= 0.35 && reg[q] !== a) add(a, reg[q], i, j + 1, i + 1, j + 1); }
    }
    const chains = [];
    for (const [key, s] of segs) {
      const [a, b] = key.split(',').map(Number);
      // 頂点 → 辺
      const adj = new Map(), used = new Uint8Array(s.length / 4);
      const vk = (x, y) => x * 4096 + y;
      for (let e = 0; e < s.length / 4; e++) {
        for (const [x, y] of [[s[e * 4], s[e * 4 + 1]], [s[e * 4 + 2], s[e * 4 + 3]]]) {
          const v = vk(x, y); let l = adj.get(v); if (!l) { l = []; adj.set(v, l); } l.push(e);
        }
      }
      for (let e0 = 0; e0 < used.length; e0++) {
        if (used[e0]) continue;
        // 端（つながりが1本の頂点）から始めたいので、まずは e0 から両方向にのばす
        const pts = [[s[e0 * 4], s[e0 * 4 + 1]], [s[e0 * 4 + 2], s[e0 * 4 + 3]]];
        used[e0] = 1;
        for (let dir = 0; dir < 2; dir++) {
          while (true) {
            const end = dir === 0 ? pts[pts.length - 1] : pts[0];
            const l = adj.get(vk(end[0], end[1])) || [];
            let nx = -1;
            for (const e of l) if (!used[e]) { nx = e; break; }
            if (nx < 0) break;
            used[nx] = 1;
            const p0 = [s[nx * 4], s[nx * 4 + 1]], p1 = [s[nx * 4 + 2], s[nx * 4 + 3]];
            const nxt = (p0[0] === end[0] && p0[1] === end[1]) ? p1 : p0;
            if (dir === 0) pts.push(nxt); else pts.unshift(nxt);
          }
        }
        // 格子の頂点 → 世界座標、なめらかに
        let ws = pts.map(p => [MM.wx(MM.LON0 + p[0] * CS), MM.wy(MM.LAT1 - p[1] * CS)]);
        // 格子の階段をならす：辺の中点 → 移動平均 → 角を落とす
        if (ws.length > 2) {
          const m = [ws[0]];
          for (let q = 0; q + 1 < ws.length; q++) m.push([(ws[q][0] + ws[q + 1][0]) / 2, (ws[q][1] + ws[q + 1][1]) / 2]);
          m.push(ws[ws.length - 1]);
          ws = m;
          for (let pass = 0; pass < 2; pass++) {
            const L = ws.length, nx = ws.slice();
            for (let q = 1; q < L - 1; q++) {
              let ax = 0, ay = 0, c = 0;
              for (let t = Math.max(1, q - 2); t <= Math.min(L - 2, q + 2); t++) { ax += ws[t][0]; ay += ws[t][1]; c++; }
              nx[q] = [ax / c, ay / c];
            }
            ws = nx;
          }
        }
        ws = chaikin(chaikin(ws));
        const flat = new Float32Array(ws.length * 2);
        ws.forEach((p, q) => { flat[q * 2] = p[0]; flat[q * 2 + 1] = p[1]; });
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const p of ws) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
        chains.push({ a, b, pts: flat, bb: [x0, y0, x1, y1] });
      }
    }
    W.borderChains = chains;
  };

  function chaikin(pts) {
    if (pts.length < 3) return pts;
    const closed = pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1];
    const out = [];
    if (!closed) out.push(pts[0]);
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1];
      out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      out.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    if (!closed) out.push(pts[pts.length - 1]); else out.push(out[0]);
    return out;
  }
  W.chaikin = chaikin;

  // ---- A*（陸 or 海） ----
  function astar(sk, gk, mode, maxCost) {
    const n = GW * GH;
    const g = new Float32Array(n).fill(1e9), from = new Int32Array(n).fill(-1);
    const h = new Heap();
    const gi = gk % GW, gj = (gk / GW) | 0;
    const heur = k => { const dx = Math.abs(k % GW - gi), dy = Math.abs(((k / GW) | 0) - gj); return (Math.max(dx, dy) + 0.414 * Math.min(dx, dy)) * (mode === 'sea' ? 1 : 0.95); };
    g[sk] = 0; h.push(heur(sk), sk);
    let it = 0;
    while (h.size()) {
      const k = h.pop();
      if (k === gk) break;
      if (++it > 400000) return null;
      const i = k % GW, j = (k / GW) | 0, c0 = g[k];
      if (c0 > maxCost) return null;
      for (const d of N8) {
        const ii = i + d[0], jj = j + d[1];
        if (ii < 0 || jj < 0 || ii >= GW || jj >= GH) continue;
        const q = jj * GW + ii;
        let step;
        if (mode === 'sea') {
          if (q !== gk && ((W.landC[q] >= 0.5 && !W.straitC[q]) || W.lakeC[q])) continue;
          step = d[2] * (W.landC[q] > 0.15 ? 1.4 : 1);
        } else {
          if (q !== gk && (W.landC[q] < 0.25 || W.lakeC[q])) continue;
          step = cellCost(q) * d[2] * (W.landC[q] < 0.5 ? 3 : 1);
        }
        const nc = c0 + step;
        if (nc < g[q]) { g[q] = nc; from[q] = k; h.push(nc + heur(q), q); }
      }
    }
    if (from[gk] < 0 && sk !== gk) return null;
    const path = [];
    for (let k = gk; k >= 0; k = from[k]) { path.push(k); if (k === sk) break; }
    path.reverse();
    return { path, cost: g[gk] };
  }
  W.astar = astar;

  function nearestWater(c) {
    const k0 = W.cell(c.lon, c.lat);
    const i0 = k0 % GW, j0 = (k0 / GW) | 0;
    let best = -1, bd = 1e9;
    for (let r = 0; r <= 14 && best < 0; r++) {
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
        const q = j * GW + i;
        if (W.landC[q] < 0.5 && !W.lakeC[q]) { const dd = di * di + dj * dj; if (dd < bd) { bd = dd; best = q; } }
      }
    }
    return best;
  }

  function simplify(pts, tol) {
    if (pts.length < 3) return pts;
    const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
    const st = [[0, pts.length - 1]];
    while (st.length) {
      const [a, b] = st.pop();
      let md = -1, mi = -1;
      for (let i = a + 1; i < b; i++) { const d = segDist(pts[i][0], pts[i][1], pts[a][0], pts[a][1], pts[b][0], pts[b][1]); if (d > md) { md = d; mi = i; } }
      if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
    }
    return pts.filter((p, i) => keep[i]);
  }

  W.computeRoads = function () {
    const D = MM.DATA, cities = D.cities, P = W.cityPos;
    const idx = W.cityIdx;
    const n = cities.length;
    const pairs = new Set();
    const key = (a, b) => a < b ? a + '|' + b : b + '|' + a;
    const del = new Set(D.landDel.map(p => key(idx[p[0]], idx[p[1]])));
    // ガブリエル・グラフ
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      const dx = P[a].x - P[b].x, dy = P[a].y - P[b].y, d2 = dx * dx + dy * dy;
      if (d2 > 17 * 17) continue;
      const mx = (P[a].x + P[b].x) / 2, my = (P[a].y + P[b].y) / 2, r2 = d2 / 4;
      let ok = true;
      for (let c = 0; c < n && ok; c++) {
        if (c === a || c === b) continue;
        const ex = P[c].x - mx, ey = P[c].y - my;
        if (ex * ex + ey * ey < r2 * 0.92) ok = false;
      }
      if (ok && !del.has(key(a, b))) pairs.add(key(a, b));
    }
    const forced = new Set(D.landAdd.map(p => key(idx[p[0]], idx[p[1]])));
    for (const f of forced) pairs.add(f);
    const edges = [];
    W.adj = cities.map(() => []);
    const cellOf = c => W.cell(c.lon, c.lat);
    for (const pk of pairs) {
      const [a, b] = pk.split('|').map(Number);
      const ca = cities[a], cb = cities[b];
      const straight = Math.hypot(ca.lon - cb.lon, ca.lat - cb.lat) / CS;
      const r = astar(cellOf(ca), cellOf(cb), 'land', straight * 4 + 30);
      if (!r) continue;
      if (!forced.has(pk) && r.cost > straight * 2.6 + 6) continue;
      // ほかの都市のすぐそばを通るなら、その都市を経由する道があるはずなので捨てる
      let through = false;
      if (!forced.has(pk)) {
        for (let q = 0; q < r.path.length && !through; q += 2) {
          const k = r.path[q], lon = W.cLon(k % GW), lat = W.cLat((k / GW) | 0);
          for (let c = 0; c < n; c++) {
            if (c === a || c === b) continue;
            if (Math.abs(cities[c].lon - lon) < 0.55 && Math.abs(cities[c].lat - lat) < 0.55) { through = true; break; }
          }
        }
      }
      if (through) continue;
      let pts = r.path.map(k => [W.cLon(k % GW), W.cLat((k / GW) | 0)]);
      pts[0] = [ca.lon, ca.lat]; pts[pts.length - 1] = [cb.lon, cb.lat];
      pts = chaikin(chaikin(simplify(pts, 0.12)));
      const mp = MM.clamp(Math.ceil(r.cost / 19), 1, 6);
      edges.push({ a, b, sea: false, cost: mp, raw: r.cost, pts: pts.map(p => [MM.wx(p[0]), MM.wy(p[1])]) });
    }
    for (const [sa, sb] of D.seaLanes) {
      const a = idx[sa], b = idx[sb];
      if (a === undefined || b === undefined) { continue; }
      const wa = nearestWater(cities[a]), wb = nearestWater(cities[b]);
      if (wa < 0 || wb < 0) continue;
      const r = astar(wa, wb, 'sea', 5000);
      if (!r) continue;
      let pts = r.path.map(k => [W.cLon(k % GW), W.cLat((k / GW) | 0)]);
      pts = simplify(pts, 0.2);
      pts.unshift([cities[a].lon, cities[a].lat]); pts.push([cities[b].lon, cities[b].lat]);
      pts = chaikin(chaikin(pts));
      const mp = MM.clamp(Math.ceil(r.cost / 34), 1, 8);
      edges.push({ a, b, sea: true, cost: mp, raw: r.cost, pts: pts.map(p => [MM.wx(p[0]), MM.wy(p[1])]) });
    }
    edges.forEach((e, ei) => {
      e.id = ei;
      let len = 0; for (let q = 1; q < e.pts.length; q++) len += Math.hypot(e.pts[q][0] - e.pts[q - 1][0], e.pts[q][1] - e.pts[q - 1][1]);
      e.len = len;
      W.adj[e.a].push({ to: e.b, e: ei }); W.adj[e.b].push({ to: e.a, e: ei });
    });
    W.edges = edges;
  };

  // 道の上の位置（0..1）→ 世界座標。rev なら b→a 向き
  W.edgePoint = function (e, t, rev) {
    const pts = e.pts;
    if (rev) t = 1 - t;
    let target = t * e.len, acc = 0;
    for (let q = 1; q < pts.length; q++) {
      const L = Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]);
      if (acc + L >= target || q === pts.length - 1) {
        const u = L > 0 ? MM.clamp((target - acc) / L, 0, 1) : 0;
        const x = pts[q - 1][0] + (pts[q][0] - pts[q - 1][0]) * u, y = pts[q - 1][1] + (pts[q][1] - pts[q - 1][1]) * u;
        let dx = pts[q][0] - pts[q - 1][0], dy = pts[q][1] - pts[q - 1][1];
        if (rev) { dx = -dx; dy = -dy; }
        return { x, y, ang: Math.atan2(dy, dx) };
      }
      acc += L;
    }
    const p = pts[pts.length - 1];
    return { x: p[0], y: p[1], ang: 0 };
  };
  W.edgeBetween = function (a, b) {
    for (const l of W.adj[a]) if (l.to === b) return W.edges[l.e];
    return null;
  };

  // ---- 都市のまわりの区画（施設を建てる場所） ----
  W.isLandAt = function (lon, lat) {
    const i = Math.floor((lon - MM.LON0) / FS), j = Math.floor((MM.LAT1 - lat) / FS);
    if (i < 0 || j < 0 || i >= FW || j >= FH) return false;
    return W.landF[j * FW + i] === 1;
  };
  W.computePlots = function () {
    const cities = MM.DATA.cities;
    const placed = [];   // 全都市の区画（重なりを避ける）
    const cores = cities.map(c => [c.lon, c.lat]);
    W.plots = cities.map((c, ci) => {
      const out = [];
      const a0 = MM.hash1(ci, 3) * Math.PI * 2;
      const want = 8;
      const tryAt = (lon, lat, port) => {
        if (port ? !nearWaterF(lon, lat) : !W.isLandAt(lon, lat)) return false;
        if (!port) { for (let s = 0; s < 6; s++) { const aa = s / 6 * Math.PI * 2; if (!W.isLandAt(lon + Math.cos(aa) * 0.085, lat + Math.sin(aa) * 0.07)) return false; } }
        for (let q = 0; q < cores.length; q++) if (q !== ci && Math.hypot(cores[q][0] - lon, cores[q][1] - lat) < 0.42) return false;
        for (const p of placed) if (Math.hypot(p[0] - lon, p[1] - lat) < 0.22) return false;
        for (const p of out) if (Math.hypot(p.lon - lon, p.lat - lat) < 0.21) return false;
        return true;
      };
      // 港の区画：海の方向の岸
      let portSlot = null;
      if (c.port) {
        let best = null;
        for (let s = 0; s < 24 && !best; s++) {
          const aa = s / 24 * Math.PI * 2;
          for (let r = 0.12; r <= 0.6; r += 0.025) {
            const lon = c.lon + Math.cos(aa) * r, lat = c.lat + Math.sin(aa) * r / 1.1;
            if (!W.isLandAt(lon, lat)) {
              const r2 = Math.max(0.2, r - 0.02);
              const pl = { lon: c.lon + Math.cos(aa) * r2, lat: c.lat + Math.sin(aa) * r2 / 1.1, ang: aa, r: r2 };
              if (!best || pl.r < best.r) best = pl;
              break;
            }
          }
        }
        if (best) portSlot = best;
      }
      for (let ring = 0; ring < 3 && out.length < want; ring++) {
        const rr = 0.34 + ring * 0.12;
        for (let s = 0; s < 10 && out.length < want; s++) {
          const aa = a0 + s * (Math.PI * 2 / 10) + ring * 0.31;
          const lon = c.lon + Math.cos(aa) * rr, lat = c.lat + Math.sin(aa) * rr / 1.15;
          if (portSlot && Math.hypot(portSlot.lon - lon, portSlot.lat - lat) < 0.2) continue;
          if (tryAt(lon, lat, false)) out.push({ lon, lat });
        }
      }
      // 足りなければ近くへ
      for (let s = 0; s < 16 && out.length < want; s++) {
        const aa = a0 + s * 0.83, rr = 0.3 + (s % 3) * 0.07;
        const lon = c.lon + Math.cos(aa) * rr, lat = c.lat + Math.sin(aa) * rr / 1.15;
        if (W.isLandAt(lon, lat) && !out.some(p => Math.hypot(p.lon - lon, p.lat - lat) < 0.17)) out.push({ lon, lat });
      }
      while (out.length < want) { const aa = a0 + out.length; out.push({ lon: c.lon + Math.cos(aa) * 0.3, lat: c.lat + Math.sin(aa) * 0.27 }); }
      for (const p of out) placed.push([p.lon, p.lat]);
      out.sort((p, q) => Math.hypot(p.lon - c.lon, p.lat - c.lat) - Math.hypot(q.lon - c.lon, q.lat - c.lat));
      return { slots: out.map(p => ({ x: MM.wx(p.lon), y: MM.wy(p.lat) })), port: portSlot ? { x: MM.wx(portSlot.lon), y: MM.wy(portSlot.lat), ang: portSlot.ang } : null };
    });
    function nearWaterF(lon, lat) { return true; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
