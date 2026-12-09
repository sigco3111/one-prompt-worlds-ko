// REALMFORGE I — TOWN ／ 地形の生成。種から同じ土地を作る。
// base: 0=草地 1=水 2=肥えた草地 ／ feat: 0=なし 1=木 2=岩 3=鉱脈 4=魔晶
(function (root) {
  'use strict';
  const RF = root.RF;
  const N = RF.N;
  const World = RF.World = {};

  World.gen = function (seed) {
    const base = new Uint8Array(N * N), feat = new Uint8Array(N * N), fvar = new Uint8Array(N * N);
    const rnd = RF.rng(seed * 7919 + 13);
    const cx = 28, cy = 28;
    const I = (x, y) => y * N + x;
    const p1 = rnd() * 6.28, p2 = rnd() * 6.28, p3 = rnd() * 6.28;

    // 川：北から南へうねって流れる（広場の東）
    for (let y = 0; y < N; y++) {
      let xc = 38.5 + 4.0 * Math.sin(y * 0.14 + p1) + 2.0 * Math.sin(y * 0.37 + p2);
      if (y > 19 && y < 37) xc = Math.max(xc, 35.8);
      const hw = 1.15 + 0.4 * Math.sin(y * 0.21 + p3);
      for (let x = 0; x < N; x++) if (Math.abs(x + 0.5 - xc) < hw) base[I(x, y)] = 1;
    }
    // 湖と池
    const blob = (bx, by, r, w) => {
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const d = Math.hypot(x + 0.5 - bx, y + 0.5 - by);
        if (d < r + (RF.noise(x, y, 3, seed + 5) - 0.5) * w) base[I(x, y)] = 1;
      }
    };
    blob(46.5, 46, 5.2, 3);
    blob(10.5, 41, 3.0, 2);
    blob(16, 8, 2.4, 2);

    // 水までの距離（岸や肥えた土地に使う）
    const dw = new Uint8Array(N * N).fill(99);
    const q = [];
    for (let i = 0; i < N * N; i++) if (base[i] === 1) { dw[i] = 0; q.push(i); }
    for (let h = 0; h < q.length; h++) {
      const i = q[h], x = i % N, y = (i / N) | 0, d = dw[i] + 1;
      if (d > 8) continue;
      if (x > 0 && dw[i - 1] > d) { dw[i - 1] = d; q.push(i - 1); }
      if (x < N - 1 && dw[i + 1] > d) { dw[i + 1] = d; q.push(i + 1); }
      if (y > 0 && dw[i - N] > d) { dw[i - N] = d; q.push(i - N); }
      if (y < N - 1 && dw[i + N] > d) { dw[i + N] = d; q.push(i + N); }
    }

    // 肥えた草地：川ぞいと、広場の南西
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = I(x, y); if (base[i]) continue;
      const n = RF.noise(x, y, 5, seed + 21);
      if (dw[i] >= 1 && dw[i] <= 4 && n > 0.42) base[i] = 2;
      if (Math.hypot(x - 22, y - 36) < 4.6 + n * 2) base[i] = 2;
    }

    // 森
    const forest = (x, y) => {
      let f = RF.noise(x, y, 6.5, seed + 1) * 0.62 + RF.noise(x, y, 2.6, seed + 2) * 0.38;
      const d1 = Math.hypot(x - 18.5, y - 24.5); if (d1 < 5) f += (5 - d1) * 0.09;
      const d2 = Math.hypot(x - 29, y - 15.5); if (d2 < 4.5) f += (4.5 - d2) * 0.08;
      const edge = Math.min(x, y, N - 1 - x, N - 1 - y); if (edge < 5) f += (5 - edge) * 0.03;
      return f;
    };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = I(x, y); if (base[i] === 1) continue;
      const dc = Math.hypot(x + 0.5 - (cx + 0.5), y + 0.5 - (cy + 0.5));
      if (dc < 5.6) continue;
      if (Math.hypot(x - 22, y - 36) < 4) continue;       // 畑向きの草地は開けておく
      if (forest(x, y) > 0.6 && RF.hash2(x, y, seed + 3) > 0.14) feat[i] = 1;
    }

    // 岩場・鉱脈・魔晶のかたまり
    const cluster = (bx, by, kind, n, r) => {
      let placed = 0, guard = 0;
      while (placed < n && guard++ < 200) {
        const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r;
        const x = Math.round(bx + Math.cos(a) * d), y = Math.round(by + Math.sin(a) * d);
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = I(x, y);
        if (base[i] === 1 || feat[i] > 1) continue;
        feat[i] = kind; placed++;
      }
      // かたまりのまわりは木を少し払う
      for (let y = by - r - 1; y <= by + r + 1; y++) for (let x = bx - r - 1; x <= bx + r + 1; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = I(x | 0, y | 0);
        if (feat[i] === 1 && rnd() < 0.55) feat[i] = 0;
      }
    };
    cluster(20, 19, 2, 6, 1.8);     // 近くの岩場
    cluster(11, 31, 2, 6, 1.9);
    cluster(47, 21, 2, 7, 2.0);
    cluster(33, 44, 2, 5, 1.6);
    cluster(45, 31, 3, 5, 1.7);     // 川向こうの鉱脈
    cluster(8, 13, 3, 5, 1.7);
    cluster(42, 9, 3, 4, 1.5);
    cluster(51, 37, 4, 4, 1.4);     // 魔晶
    cluster(6, 50, 4, 4, 1.4);

    // 街道：広場の南から地図の端まで
    const highway = [];
    for (let y = cy + 2; y < N; y++) {
      const i = I(cx, y);
      if (base[i] === 1) base[i] = 0;
      feat[i] = 0; highway.push(i);
    }
    // 広場の下は草地に
    for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) { const i = I(x, y); feat[i] = 0; if (base[i] === 1) base[i] = 0; }

    for (let i = 0; i < N * N; i++) fvar[i] = (RF.hash2(i % N, (i / N) | 0, seed + 9) * 256) | 0;
    return { base, feat, fvar, cx, cy, highway, entry: I(cx, N - 1) };
  };

  // 水までの距離（描画用に外からも使う）
  World.waterDist = function (base, max) {
    const dw = new Uint8Array(N * N).fill(99), q = [];
    for (let i = 0; i < N * N; i++) if (base[i] === 1) { dw[i] = 0; q.push(i); }
    for (let h = 0; h < q.length; h++) {
      const i = q[h], x = i % N, y = (i / N) | 0, d = dw[i] + 1;
      if (d > max) continue;
      if (x > 0 && dw[i - 1] > d) { dw[i - 1] = d; q.push(i - 1); }
      if (x < N - 1 && dw[i + 1] > d) { dw[i + 1] = d; q.push(i + 1); }
      if (y > 0 && dw[i - N] > d) { dw[i - N] = d; q.push(i - N); }
      if (y < N - 1 && dw[i + N] > d) { dw[i + N] = d; q.push(i + N); }
    }
    return dw;
  };
  // 陸までの距離（水の深さの色に使う）
  World.landDist = function (base, max) {
    const dl = new Uint8Array(N * N).fill(99), q = [];
    for (let i = 0; i < N * N; i++) if (base[i] !== 1) { dl[i] = 0; q.push(i); }
    for (let h = 0; h < q.length; h++) {
      const i = q[h], x = i % N, y = (i / N) | 0, d = dl[i] + 1;
      if (d > max) continue;
      if (x > 0 && dl[i - 1] > d) { dl[i - 1] = d; q.push(i - 1); }
      if (x < N - 1 && dl[i + 1] > d) { dl[i + 1] = d; q.push(i + 1); }
      if (y > 0 && dl[i - N] > d) { dl[i - N] = d; q.push(i - N); }
      if (y < N - 1 && dl[i + N] > d) { dl[i + N] = d; q.push(i + N); }
    }
    return dl;
  };
})(typeof window !== 'undefined' ? window : globalThis);
