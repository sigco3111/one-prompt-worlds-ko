/* 夜光図譜 — 海の地形と配置。地形は「くり抜き」と「岩」の図形を合わせた距離場（SDF）で持つ */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U;

  const W = 4800, Y0 = -600, Y1 = 12200, CELL = 20;
  const GW = W / CELL + 1, GH = (Y1 - Y0) / CELL + 1;
  YZ.SURFACE = -300;

  /* ---------- 図形 ---------- */
  // 正の値が「水の中」、負の値が「岩の中」
  function shapeDist(s, x, y) {
    if (s.t === 'cap') {
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1, l2 = dx * dx + dy * dy;
      const t = l2 > 0 ? U.sat(((x - s.x1) * dx + (y - s.y1) * dy) / l2) : 0;
      const ex = s.x1 + dx * t - x, ey = s.y1 + dy * t - y;
      return (s.r1 + (s.r2 - s.r1) * t) - Math.sqrt(ex * ex + ey * ey);
    }
    // 楕円
    let px = x - s.x, py = y - s.y;
    if (s.rot) { const c = Math.cos(-s.rot), n = Math.sin(-s.rot), q = px * c - py * n; py = px * n + py * c; px = q; }
    const k = Math.sqrt((px * px) / (s.rx * s.rx) + (py * py) / (s.ry * s.ry));
    return (1 - k) * Math.min(s.rx, s.ry) * (k > 1 ? 1 : 1);
  }
  const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * .25; };
  const smin = (a, b, k) => -smax(-a, -b, k);

  class Builder {
    constructor(world) { this.w = world; this.carve = []; this.solid = []; this.rng = U.rng(5301); this.nextId = 1; }
    cap(x1, y1, x2, y2, r1, r2) { this.carve.push({ t: 'cap', x1, y1, x2, y2, r1, r2: r2 === undefined ? r1 : r2 }); }
    ell(x, y, rx, ry, rot) { this.carve.push({ t: 'ell', x, y, rx, ry, rot: rot || 0 }); }
    path(pts, r) { for (let i = 0; i < pts.length - 1; i++) this.cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2] || r, pts[i + 1][2] || r); }
    rock(x1, y1, x2, y2, r1, r2) { this.solid.push({ t: 'cap', x1, y1, x2, y2, r1, r2: r2 === undefined ? r1 : r2 }); }
    rockEll(x, y, rx, ry, rot) { this.solid.push({ t: 'ell', x, y, rx, ry, rot: rot || 0 }); }

    /* ---------- 配置 ---------- */
    add(kind, x, y, o) {
      o = o || {};
      const K = YZ.KINDS[kind], rng = this.rng;
      const sc = o.sc || rng.range(.88, 1.14);
      const n = {
        id: this.w.nodes.length, key: this.nextId++, kind, K, x, y, bx: o.bx === undefined ? x : o.bx, by: o.by === undefined ? y : o.by,
        rot: o.rot || 0, sc, flip: o.flip || (rng() < .5 ? -1 : 1), v: o.v === undefined ? rng.int(0, Math.max(0, K.vars - 1)) : o.v,
        r: (o.r || K.r), hit: K.hit, delay: K.delay, lit: false, litT: -99, zone: YZ.zoneAt(y), ph: rng() * 10, adj: null, dyn: false, pre: 0
      };
      this.w.nodes.push(n);
      return n;
    }
    /** (x,y) から dir の向きへ進んで岩肌を探し、そこに生やす */
    plant(kind, x, y, dx, dy, o) {
      o = o || {};
      const w = this.w, K = YZ.KINDS[kind];
      const l = Math.hypot(dx, dy); dx /= l; dy /= l;
      let px = x, py = y, k = 0;
      while (w.sd(px, py) < 6 && k++ < 200) { px -= dx * 6; py -= dy * 6; }
      k = 0;
      while (w.sd(px, py) > 1 && k++ < 700) { const s = Math.max(3, w.sd(px, py) * .7); px += dx * s; py += dy * s; }
      const g = w.grad(px, py);
      const upK = o.up === undefined ? (dy > .3 ? (K.up || 0) : 0) : o.up;
      let nx = U.lerp(g.x, 0, upK), ny = U.lerp(g.y, -1, upK);
      const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const sc = o.sc || this.rng.range(.88, 1.14);
      const rot = Math.atan2(nx, -ny) + (o.lean || 0);
      const h = K.h * K.ly * sc;
      return this.add(kind, px + Math.sin(rot) * h, py - Math.cos(rot) * h, Object.assign({}, o, { bx: px - nx * 4, by: py - ny * 4, rot, sc }));
    }
    floor(kind, x, y, o) { return this.plant(kind, x, y, 0, 1, o); }
    ceil(kind, x, y, o) { return this.plant(kind, x, y, 0, -1, o); }
    floorRow(kind, x0, x1, n, y, o) {
      const out = [];
      for (let i = 0; i < n; i++) out.push(this.floor(kind, U.lerp(x0, x1, n > 1 ? i / (n - 1) : 0), typeof y === 'function' ? y(i) : y, o));
      return out;
    }
    line(kind, x0, y0, x1, y1, n, o) {
      const out = [];
      for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; out.push(this.add(kind, U.lerp(x0, x1, t), U.lerp(y0, y1, t), o)); }
      return out;
    }
    /** 曲線にそって等間隔に漂わせる */
    along(kind, pts, step, o) {
      const pl = U.polyline(U.spline(pts, 16)), out = [], n = Math.max(1, Math.round(pl.len / step));
      for (let i = 0; i <= n; i++) {
        const p = pl.at(pl.len * i / n);
        out.push(this.add(kind, p.x, p.y, Object.assign({ rot: (o && o.follow) ? p.ang : 0 }, o)));
      }
      return out;
    }
    /** 点の雲（夜光虫）。近すぎない乱数配置 */
    cloud(kind, cx, cy, rx, ry, n, minD, o) {
      const out = [], rng = this.rng; let tries = 0;
      while (out.length < n && tries++ < n * 60) {
        const a = rng() * U.TAU, r = Math.sqrt(rng());
        const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
        if (this.w.sd(x, y) < 24) continue;
        if (out.some(p => U.dist(p.x, p.y, x, y) < minD)) continue;
        out.push(this.add(kind, x, y, o));
      }
      return out;
    }
    sleeper(type, x, y, o) {
      const K = YZ.KINDS[type], rng = this.rng;
      const s = { key: this.nextId++, sleeper: true, type, kind: type, K, x, y, hx: x, hy: y, r: K.r, hit: K.hit + 8, delay: .02, ang: (o && o.ang !== undefined) ? o.ang : rng() * U.TAU,
        ph: rng() * 10, dyn: true, gone: false, zone: YZ.zoneAt(y), v: rng.int(0, Math.max(0, K.vars - 1)), pre: 0, litT: -99 };
      this.w.sleepers.push(s);
      return s;
    }
    fishes(list, type) { return list.map(p => this.sleeper(type || 'fish', p[0], p[1], { ang: p[2] })); }
    /** 紋の灯の組。ぜんぶ同時に灯っているあいだに成立する */
    group(o) {
      const K = YZ.KINDS.lamp;
      const g = { id: this.w.groups.length, name: o.name, type: o.type, hold: o.hold, done: false, lamps: [], link: o.link || null, zone: YZ.zoneAt(o.lamps[0][1]), by: o.by || null, cx: o.cx, cy: o.cy, view: o.view || null, free: !!o.free, zmin: o.zmin || .5, mag: o.mag || 1, hold0: o.hold, tries: 0 }; // by：この仲間の力で灯す組。cx,cy：その仲間を置きたい場所。free：順番も道すじも決まっていない組
      g.lamps = o.lamps.map((p, i) => ({
        key: this.nextId++, lamp: true, kind: 'lamp', K, group: g, idx: i, x: p[0], y: p[1], lx: p[0], ly: p[1], r: p[2] || o.r || K.r, hit: o.hit || K.hit, delay: K.delay,
        litUntil: -1, litT: -99, dyn: true, ph: i * .7, pre: 0
      }));
      this.w.groups.push(g);
      return g;
    }
    /** とざし（門）。(x1,y1)-(x2,y2) を指のような触手がふさぐ */
    gate(x1, y1, x2, y2, group) {
      const g = { id: this.w.gates.length, x1, y1, x2, y2, open: 0, opening: false, group: group.id };
      group.gate = g; this.w.gates.push(g);
      return g;
    }
  }

  /* ---------- 距離場 ---------- */
  function bakeField(world, B) {
    const raw = new Float32Array(GW * GH);
    const bb = s => s.t === 'cap'
      ? [Math.min(s.x1 - s.r1, s.x2 - s.r2), Math.min(s.y1 - s.r1, s.y2 - s.r2), Math.max(s.x1 + s.r1, s.x2 + s.r2), Math.max(s.y1 + s.r1, s.y2 + s.r2)]
      : [s.x - Math.max(s.rx, s.rot ? s.ry : 0), s.y - Math.max(s.ry, s.rot ? s.rx : 0), s.x + Math.max(s.rx, s.rot ? s.ry : 0), s.y + Math.max(s.ry, s.rot ? s.rx : 0)];
    raw.fill(-400);
    const apply = (s, fn, pad) => {
      const b = bb(s);
      const x0 = Math.max(0, Math.floor((b[0] - pad) / CELL)), x1 = Math.min(GW - 1, Math.ceil((b[2] + pad) / CELL));
      const y0 = Math.max(0, Math.floor((b[1] - pad - Y0) / CELL)), y1 = Math.min(GH - 1, Math.ceil((b[3] + pad - Y0) / CELL));
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const k = j * GW + i; raw[k] = fn(raw[k], shapeDist(s, i * CELL, Y0 + j * CELL));
      }
    };
    for (const s of B.carve) apply(s, (a, d) => smax(a, d, 70), 160);
    for (const s of B.solid) apply(s, (a, d) => smin(a, -d, 46), 120);
    // 輪郭に自然なゆらぎを足し、外周は岩で閉じる（水面側だけは開けておく）
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const x = i * CELL, y = Y0 + j * CELL, k = j * GW + i;
      if (Math.abs(raw[k]) < 220) raw[k] += (U.fbm2(x / 190, y / 190, 2) - .5) * 92 + (U.fbm2(x / 62 + 40, y / 62, 2) - .5) * 34;
      const edge = Math.min(x, W - x) - 40; if (edge < raw[k]) raw[k] = edge;
      const bot = Y1 - y - 60; if (bot < raw[k]) raw[k] = bot;
    }
    // ゆがんだ値から本当の距離を求めなおす（輪郭線の彫りを等間隔にするため）
    const d = new Float32Array(GW * GH).fill(1e6), at = (i, j) => raw[U.clamp(j, 0, GH - 1) * GW + U.clamp(i, 0, GW - 1)];
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const s = at(i, j), sg = s >= 0;
      if ((at(i + 1, j) >= 0) !== sg || (at(i - 1, j) >= 0) !== sg || (at(i, j + 1) >= 0) !== sg || (at(i, j - 1) >= 0) !== sg) {
        const gx = (at(i + 1, j) - at(i - 1, j)) * .5, gy = (at(i, j + 1) - at(i, j - 1)) * .5;
        d[j * GW + i] = Math.min(CELL * 1.3, Math.abs(s) / Math.max(1e-3, Math.hypot(gx, gy)) * CELL);
      }
    }
    const sweep = (i0, i1, di, j0, j1, dj) => {
      for (let j = j0; j !== j1; j += dj) for (let i = i0; i !== i1; i += di) {
        const k = j * GW + i;
        const a = Math.min(i > 0 ? d[k - 1] : 1e6, i < GW - 1 ? d[k + 1] : 1e6), b = Math.min(j > 0 ? d[k - GW] : 1e6, j < GH - 1 ? d[k + GW] : 1e6);
        if (a > 9e5 && b > 9e5) continue;
        const v = Math.abs(a - b) >= CELL ? Math.min(a, b) + CELL : (a + b + Math.sqrt(2 * CELL * CELL - (a - b) * (a - b))) * .5;
        if (v < d[k]) d[k] = v;
      }
    };
    for (let r = 0; r < 2; r++) {
      sweep(0, GW, 1, 0, GH, 1); sweep(GW - 1, -1, -1, 0, GH, 1);
      sweep(GW - 1, -1, -1, GH - 1, -1, -1); sweep(0, GW, 1, GH - 1, -1, -1);
    }
    for (let k = 0; k < d.length; k++) if (raw[k] < 0) d[k] = -d[k];
    world.field = d;
  }

  class World {
    constructor() {
      this.W = W; this.Y0 = Y0; this.Y1 = Y1; this.CELL = CELL; this.GW = GW; this.GH = GH;
      this.nodes = []; this.sleepers = []; this.groups = []; this.gates = []; this.giants = []; this.gulpers = []; this.currents = []; this.labels = []; this.ships = []; this.fossils = []; this.strands = []; this.vents = []; this.hints = [];
      this.field = new Float32Array(GW * GH).fill(1);
    }
    /** 距離場の値（正＝水中） */
    sd(x, y) {
      if (y < Y0) return 400;
      const fx = U.clamp(x / CELL, 0, GW - 1.001), fy = U.clamp((y - Y0) / CELL, 0, GH - 1.001);
      const i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * GW + i, f = this.field;
      return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + GW] * (1 - u) + f[k + GW + 1] * u) * v;
    }
    /** 水中へ向かう向き */
    grad(x, y) {
      const e = 12, gx = this.sd(x + e, y) - this.sd(x - e, y), gy = this.sd(x, y + e) - this.sd(x, y - e), l = Math.hypot(gx, gy) || 1;
      return { x: gx / l, y: gy / l };
    }
    index() {
      // 近い生きものを素早く探すための升目と、動かない生きもの同士のつながり
      const G = this.G = 220; this.cols = Math.ceil(W / G) + 1; this.rows = Math.ceil((Y1 - Y0) / G) + 1;
      this.cells = new Array(this.cols * this.rows);
      for (const n of this.nodes) {
        const c = this.cellOf(n.x, n.y); (this.cells[c] = this.cells[c] || []).push(n);
      }
      for (const n of this.nodes) {
        n.adj = [];
        this.near(n.x, n.y, n.r + 50, m => { if (m !== n) { const d = U.dist(n.x, n.y, m.x, m.y); if (d <= n.r + m.hit) n.adj.push({ n: m, d }); } });
      }
    }
    cellOf(x, y) { return U.clamp((y - Y0) / this.G | 0, 0, this.rows - 1) * this.cols + U.clamp(x / this.G | 0, 0, this.cols - 1); }
    near(x, y, r, cb) {
      const G = this.G, x0 = U.clamp((x - r) / G | 0, 0, this.cols - 1), x1 = U.clamp((x + r) / G | 0, 0, this.cols - 1);
      const y0 = U.clamp((y - r - Y0) / G | 0, 0, this.rows - 1), y1 = U.clamp((y + r - Y0) / G | 0, 0, this.rows - 1);
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const c = this.cells[j * this.cols + i]; if (c) for (let k = 0; k < c.length; k++) cb(c[k]); }
    }
  }

  YZ.buildWorld = function () {
    const world = new World(), B = new Builder(world);
    world.index(); // 空の升目（配置中の参照用）
    for (const z of YZ.MAPS) z.shape(B);
    bakeField(world, B);
    for (const z of YZ.MAPS) z.fill(B, world);
    world.index();
    world.start = { x: 470, y: 560 };
    world.nextKey = B.nextId;
    return world;
  };
})(typeof window !== 'undefined' ? window : globalThis);
