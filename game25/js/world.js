// REALMFORGE III — GROWTH ／ 谷の地形・川・街道・街のマス
// sim（node でも動く）と描画の両方が使う。乱数は使わず、座標から決まる。
(function (root) {
  'use strict';

  // ---- ノイズ ----
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967295;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) {
    let s = 0, a = 0.5, f = 1;
    for (let k = 0; k < 4; k++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= 0.5; }
    return s / 0.9375;
  }
  function smooth(e0, e1, x) {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // 折れ線を Catmull-Rom でなめらかにして、ほぼ等間隔の点列にする
  function densify(pts, step) {
    const out = [];
    const P = (k) => pts[Math.max(0, Math.min(pts.length - 1, k))];
    for (let k = 0; k < pts.length - 1; k++) {
      const p0 = P(k - 1), p1 = P(k), p2 = P(k + 1), p3 = P(k + 2);
      const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const n = Math.max(1, Math.ceil(segLen / step));
      for (let q = 0; q < n; q++) {
        const t = q / n, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push(pts[pts.length - 1].slice());
    return out;
  }
  function polyInfo(pts) {
    const cum = [0];
    for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    return { pts, cum, len: cum[cum.length - 1] };
  }
  function distToPoly(info, x, z) {
    let best = 1e9, bestS = 0;
    const p = info.pts;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = p[k][0], az = p[k][1], bx = p[k + 1][0], bz = p[k + 1][1];
      const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1e-9;
      let t = ((x - ax) * dx + (z - az) * dz) / L2;
      t = Math.max(0, Math.min(1, t));
      const px = ax + dx * t, pz = az + dz * t;
      const d = Math.hypot(x - px, z - pz);
      if (d < best) { best = d; bestS = info.cum[k] + Math.sqrt(L2) * t; }
    }
    return { d: best, s: bestS };
  }
  function pointAt(info, s) {
    const p = info.pts, c = info.cum;
    if (s <= 0) return { x: p[0][0], z: p[0][1], a: Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]) };
    if (s >= info.len) {
      const n = p.length;
      return { x: p[n - 1][0], z: p[n - 1][1], a: Math.atan2(p[n - 1][1] - p[n - 2][1], p[n - 1][0] - p[n - 2][0]) };
    }
    let lo = 0, hi = c.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
    const t = (s - c[lo]) / ((c[hi] - c[lo]) || 1);
    return { x: lerp(p[lo][0], p[hi][0], t), z: lerp(p[lo][1], p[hi][1], t), a: Math.atan2(p[hi][1] - p[lo][1], p[hi][0] - p[lo][0]) };
  }

  // ---- 地図 ----
  const BOUNDS = { x0: -112, x1: 112, z0: -118, z1: 92 };
  const PLAZA = { x: 0.5, z: 0.5 };
  const GRID = { i0: -11, i1: 10, j0: -11, j1: 10 };
  const CASTLE_HILL = { x: 6.5, z: -6.5, r: 3.4, h: 3.0 };

  const CITY_POS = {
    dormund: { x: -6, z: -65, r: 10 },
    liefel: { x: -65, z: 3, r: 10 },
    harden: { x: 4, z: 63, r: 10 },
    celes: { x: 79, z: 6, r: 10 },
    astra: { x: 60, z: -58, r: 6.5 }
  };
  const LAKE = { x: 60, z: -58, r: 16 };
  const PEAK = { x: -36, z: -98, r: 32, h: 34 }; // 灰冠山（竜の峰）
  const RAVINE_X = 42;

  const RIVER = polyInfo(densify([
    [-30, -118], [-25, -80], [-17, -55], [-11, -34], [-7, -20], [-5.5, -11], [-4.6, -5], [-4.3, 0.5], [-3.6, 5],
    [-2.6, 11], [0, 16], [6, 19.5], [16, 22], [30, 25], [46, 27], [62, 26], [76, 22], [86, 20], [112, 20]
  ], 1));

  const ROAD_PTS = {
    N: [[0.5, 0.5], [0.5, -11], [0.2, -18], [-1.5, -28], [-3, -38], [-4.5, -48], [-5.5, -55]],
    W: [[0.5, 0.5], [-11, 0.5], [-18, 1.5], [-28, 0], [-40, 2.5], [-50, 2], [-56, 3]],
    S: [[0.5, 0.5], [0.5, 10.5], [1.2, 18], [2.5, 30], [3, 42], [4, 50], [4, 54.5]],
    E: [[0.5, 0.5], [10.5, 0.5], [18, 1.5], [28, 3.5], [36, 3], [42, 3], [48, 3.5], [58, 5], [66, 5.5], [70.5, 6]],
    NE: [[0.5, 0.5], [10.5, 0.5], [14, -4], [19, -12], [25, -22], [30, -30], [36, -38], [44, -46], [50, -51], [55, -55]]
  };
  const ROADS = {};
  for (const k in ROAD_PTS) ROADS[k] = polyInfo(densify(ROAD_PTS[k], 0.8));

  // 尾根（北東の山なみ・峠つき）
  function ridgeH(x, z) {
    // (10,-46) から (52,-14) へ走る尾根
    const ax = 8, az = -48, bx = 54, bz = -12;
    const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    let t = ((x - ax) * dx + (z - az) * dz) / L2;
    t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(x - (ax + dx * t), z - (az + dz * t));
    let h = 11 * (1 - smooth(0, 9, d)) * (0.75 + 0.5 * fbm(x * 0.08, z * 0.08));
    h *= smooth(0, 0.08, t) * smooth(1, 0.9, t);
    // 峠
    const dp = Math.hypot(x - 30, z - 30 * -1);
    h *= 0.25 + 0.75 * smooth(3, 9, dp);
    return h;
  }

  function rawH(x, z) {
    let h = 0.55 + (fbm(x * 0.028 + 3.1, z * 0.028 - 1.7) - 0.5) * 3.0;
    // 北の山なみ
    const north = smooth(-30, -62, z);
    h += north * (7 + 13 * fbm(x * 0.045 + 11, z * 0.045 + 5));
    // 灰冠山
    const dpk = Math.hypot(x - PEAK.x, z - PEAK.z);
    h += PEAK.h * Math.pow(1 - smooth(0, PEAK.r, dpk), 1.6);
    h -= 6 * (1 - smooth(0, 4.5, dpk)); // 火口
    // 西の森の丘
    h += smooth(-22, -45, x) * 2.4 * fbm(x * 0.06, z * 0.06 + 7);
    // 東の丘と峡谷
    h += smooth(18, 30, x) * smooth(84, 70, x) * 2.2 * fbm(x * 0.05 + 2, z * 0.05);
    const rv = Math.abs(x - RAVINE_X - Math.sin(z * 0.08) * 1.5);
    if (z > -28 && z < 30) h = lerp(h, -2.6, (1 - smooth(1.4, 3.6, rv)) * smooth(-28, -18, z));
    // 北東の尾根
    h += ridgeH(x, z);
    // 湖と島
    const dl = Math.hypot(x - LAKE.x, z - LAKE.z);
    h = lerp(h, -2.2, 1 - smooth(LAKE.r - 4, LAKE.r + 3, dl));
    h = lerp(h, 1.1, 1 - smooth(5.5, 8, dl));
    // 東の海
    const coast = 87 + (fbm(z * 0.05, 3) - 0.5) * 10;
    h = lerp(h, -3.2, smooth(coast - 4, coast + 6, x));
    // 地図のふち（山と海でかこむ）
    h += smooth(-85, -110, x) * 9 * fbm(z * 0.05, 1);
    h += smooth(70, 90, z) * smooth(70, 50, x) * 6 * fbm(x * 0.05, 9);
    return h;
  }

  const cityPad = {};
  for (const id in CITY_POS) {
    const c = CITY_POS[id];
    cityPad[id] = id === 'astra' ? 1.1 : Math.max(0.7, rawH(c.x, c.z));
  }

  function H(x, z) {
    let h = rawH(x, z);
    // 都市の平地
    for (const id in CITY_POS) {
      const c = CITY_POS[id];
      if (id === 'astra') continue;
      const d = Math.hypot(x - c.x, z - c.z);
      h = lerp(h, cityPad[id], 1 - smooth(c.r, c.r + 7, d));
    }
    // 街道ぞいをならす（急な所だけ）
    // 自分の街の平地
    const dt = Math.hypot(x - 0, z - 0);
    h = lerp(h, 0.45, 1 - smooth(14, 21, dt));
    // 城の丘
    const dh = Math.hypot(x - CASTLE_HILL.x, z - CASTLE_HILL.z);
    h += CASTLE_HILL.h * (1 - smooth(CASTLE_HILL.r - 1.6, CASTLE_HILL.r + 0.6, dh));
    // 川
    const rd = distToPoly(RIVER, x, z);
    // 街の中は岸を少し立てて、川幅を3マスほどにそろえる
    const tf = 1 - smooth(17, 25, dt);
    const w = lerp(riverWidth(rd.s), 0.5, tf), band = lerp(1.4, 0.95, tf);
    h = lerp(h, Math.min(h, -1.0), 1 - smooth(w, w + band, rd.d));
    return h;
  }
  function riverWidth(s) {
    // 上流は細く、街から先は少しずつ太く
    const sTown = 120;
    if (s < sTown) return 0.55 + 0.35 * (s / sTown);
    return Math.min(2.4, 0.9 + (s - sTown) * 0.012);
  }
  const WATER_Y = -0.25;

  // 森の濃さ（0〜1）
  function forest(x, z) {
    let f = 0;
    f = Math.max(f, smooth(-22, -36, x) * (0.45 + 0.6 * fbm(x * 0.09 + 5, z * 0.09)));
    f = Math.max(f, smooth(0.6, 0.78, fbm(x * 0.05 + 40, z * 0.05 - 13)));
    // 街の南西の林と北西の木立
    f = Math.max(f, 1 - smooth(3.4, 5.2, Math.hypot(x + 8.5, z - 7.8)));
    f = Math.max(f, 0.9 * (1 - smooth(1.6, 3.2, Math.hypot(x + 9.2, z + 8.4))));
    const h = H(x, z);
    if (h < 0.15) return 0;
    if (h > 15) f *= 0.15; else if (h > 7) f *= 0.7;
    // 街の中（林以外）
    const dt = Math.hypot(x, z);
    if (dt < 15) {
      const keep = Math.max(1 - smooth(3.4, 5.2, Math.hypot(x + 8.5, z - 7.8)), 1 - smooth(1.6, 3.2, Math.hypot(x + 9.2, z + 8.4)));
      f = Math.min(f, Math.max(keep, smooth(13, 15, dt)));
    }
    for (const id in CITY_POS) {
      const c = CITY_POS[id];
      if (Math.hypot(x - c.x, z - c.z) < c.r + 3) return 0;
    }
    if (Math.hypot(x - CASTLE_HILL.x, z - CASTLE_HILL.z) < CASTLE_HILL.r + 0.5) return 0;
    for (const k in ROADS) { if (distToPoly(ROADS[k], x, z).d < 1.6) return 0; }
    if (Math.abs(x - RAVINE_X) < 4.5 && z > -26 && z < 30) f *= 0.3;
    return Math.max(0, Math.min(1, f));
  }

  // ---- 街のマス ----
  const cells = {};
  function key(i, j) { return i + ',' + j; }
  function inGrid(i, j) { return i >= GRID.i0 && i <= GRID.i1 && j >= GRID.j0 && j <= GRID.j1; }
  for (let i = GRID.i0; i <= GRID.i1; i++) {
    for (let j = GRID.j0; j <= GRID.j1; j++) {
      const cx = i + 0.5, cz = j + 0.5;
      let kind = 'land';
      const isPlaza = i >= -1 && i <= 1 && j >= -1 && j <= 1;
      const isStreet = !isPlaza && (i === 0 || j === 0);
      const rd = distToPoly(RIVER, cx, cz).d;
      // 地面は1マスの角ごとの高さで描くので、角のどれかが水面より下なら川のマスにする
      // （家や畑が水に沈んで見えないように）
      const wet = Math.min(H(i, j), H(i + 1, j), H(i, j + 1), H(i + 1, j + 1)) < WATER_Y + 0.1;
      const river = rd < 0.82 || wet;
      if (isPlaza) kind = 'plaza';
      else if (isStreet) kind = river ? 'bridge' : 'street';
      else if (river) kind = 'river';
      else if (Math.hypot(cx - CASTLE_HILL.x, cz - CASTLE_HILL.z) < CASTLE_HILL.r + 0.3) kind = 'hill';
      else if (forest(cx, cz) > 0.5) kind = 'tree';
      cells[key(i, j)] = kind;
    }
  }
  function cell(i, j) { return inGrid(i, j) ? cells[key(i, j)] : 'out'; }
  function riverAdj(i, j) {
    return cell(i + 1, j) === 'river' || cell(i - 1, j) === 'river' || cell(i, j + 1) === 'river' || cell(i, j - 1) === 'river' ||
      cell(i + 1, j) === 'bridge' || cell(i - 1, j) === 'bridge' || cell(i, j + 1) === 'bridge' || cell(i, j - 1) === 'bridge';
  }
  function treesNear(i, j, w, h, r) {
    // 足もとの区画の中心から半径 r 以内の木のマス
    const cx = i + w / 2, cz = j + h / 2;
    let n = 0;
    const R = Math.ceil(r) + 1;
    for (let a = Math.floor(cx) - R; a <= Math.floor(cx) + R; a++) {
      for (let b = Math.floor(cz) - R; b <= Math.floor(cz) + R; b++) {
        if (cell(a, b) !== 'tree') continue;
        if (Math.hypot(a + 0.5 - cx, b + 0.5 - cz) <= r) n++;
      }
    }
    return n;
  }

  // 街道の上の位置
  function roadPoint(id, s) { return pointAt(ROADS[id], s); }
  function roadLen(id) { return ROADS[id].len; }
  function roadSNear(id, x, z) { return distToPoly(ROADS[id], x, z).s; }
  // 東の街道の壊れた橋の位置（s）
  const BRIDGE_S = roadSNear('E', RAVINE_X, 3);
  const PASS_S = roadSNear('NE', 30, -30);

  const WORLD = {
    hash, vnoise, fbm, smooth, lerp, densify, polyInfo, distToPoly, pointAt,
    BOUNDS, PLAZA, GRID, CASTLE_HILL, CITY_POS, LAKE, PEAK, RAVINE_X, RIVER, ROADS, WATER_Y,
    H, rawH, forest, riverWidth, cell, cells, inGrid, riverAdj, treesNear, key,
    roadPoint, roadLen, roadSNear, BRIDGE_S, PASS_S, cityPad
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = WORLD;
  root.RF3_WORLD = WORLD;
})(typeof window !== 'undefined' ? window : globalThis);
