// REALMFORGE III — GROWTH ／ 形づくり（建物・都市・隊商・竜など）
// すべて箱・三角柱・円柱などを組み合わせて、頂点色つきの1つの形にまとめる。画像は使わない。
(function (root) {
  'use strict';
  const T = root.THREE;
  const tmpE = new T.Euler(), tmpQ = new T.Quaternion(), tmpV = new T.Vector3(), tmpS = new T.Vector3();
  const col = new T.Color();

  // ---- 色 ----
  const C = {
    plaster: 0xf3e9d2, plaster2: 0xe9dcc0, timber: 0x6b4a30, wood: 0xb98a56, woodD: 0x8a6038, thatch: 0xd9b866, thatchD: 0xc19a4c,
    roofR: 0xb5523b, roofB: 0x8e5a3a, roofO: 0xc8703c, slate: 0x5d6b7e, slateB: 0x4f7aa8, stone: 0xbcb4a2, stoneD: 0x8f887a, stoneL: 0xd8d0bd,
    soil: 0x7a5a3a, grass: 0x6fa24a, leaf: 0x4f8f3a, leafD: 0x3c7430, crimson: 0xc9363a, gold: 0xf0c04a, white: 0xf6f3ea,
    win: 0x3a3a48, glow: 0xffd27a, glass: 0x8fe3f0, iron: 0x5b6470, dark: 0x3b3430, water: 0x4f9fd0
  };

  // ---- 組み立て ----
  class MB {
    constructor() { this.a = { p: [], n: [], c: [] }; this.g = { p: [], n: [], c: [] }; }
    m(x, y, z, ry, rx, rz, sx, sy, sz) {
      tmpE.set(rx || 0, ry || 0, rz || 0); tmpQ.setFromEuler(tmpE);
      tmpV.set(x, y, z); tmpS.set(sx || 1, sy || 1, sz || 1);
      return new T.Matrix4().compose(tmpV, tmpQ, tmpS);
    }
    push(geo, color, mat, glow) {
      let g = geo.index ? geo.toNonIndexed() : geo;
      g.applyMatrix4(mat);
      g.computeVertexNormals();
      const P = g.attributes.position.array, N = g.attributes.normal.array;
      col.set(color);
      const t = glow ? this.g : this.a;
      for (let k = 0; k < P.length; k += 3) {
        t.p.push(P[k], P[k + 1], P[k + 2]); t.n.push(N[k], N[k + 1], N[k + 2]); t.c.push(col.r, col.g, col.b);
      }
      geo.dispose(); if (g !== geo) g.dispose();
      return this;
    }
    // 箱（y は底）
    box(w, h, d, x, y, z, color, ry, o) {
      const g = new T.BoxGeometry(w, h, d); g.translate(0, h / 2, 0);
      return this.push(g, color, this.m(x, y, z, ry, o && o.rx, o && o.rz), o && o.glow);
    }
    // 切妻屋根（棟は x 方向・y は軒の高さ）
    roof(w, d, h, x, y, z, color, ry) {
      const hw = w / 2, hd = d / 2;
      const A = [-hw, 0, hd], B = [hw, 0, hd], Cc = [hw, h, 0], Dd = [-hw, h, 0], E = [-hw, 0, -hd], F = [hw, 0, -hd];
      const tris = [A, B, Cc, A, Cc, Dd, F, E, Dd, F, Dd, Cc, E, A, Dd, B, F, Cc];
      const p = [];
      for (const v of tris) p.push(v[0], v[1], v[2]);
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      return this.push(g, color, this.m(x, y, z, ry));
    }
    // 四角錐の屋根
    pyr(w, d, h, x, y, z, color, ry) {
      const g = new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.translate(0, 0.5, 0);
      return this.push(g, color, this.m(x, y, z, ry, 0, 0, w, h, d));
    }
    cyl(rt, rb, h, x, y, z, color, seg, o) {
      const g = new T.CylinderGeometry(rt, rb, h, seg || 8, 1); g.translate(0, h / 2, 0);
      return this.push(g, color, this.m(x, y, z, o && o.ry, o && o.rx, o && o.rz), o && o.glow);
    }
    cone(r, h, x, y, z, color, seg, o) {
      const g = new T.ConeGeometry(r, h, seg || 8, 1); g.translate(0, h / 2, 0);
      return this.push(g, color, this.m(x, y, z, o && o.ry, o && o.rx, o && o.rz), o && o.glow);
    }
    ico(r, x, y, z, color, detail, o) {
      const g = new T.IcosahedronGeometry(r, detail || 0);
      return this.push(g, color, this.m(x, y, z, o && o.ry, o && o.rx, o && o.rz, o && o.sx, o && o.sy, o && o.sz), o && o.glow);
    }
    sph(r, x, y, z, color, o) {
      const g = new T.SphereGeometry(r, 8, 6);
      return this.push(g, color, this.m(x, y, z, o && o.ry, o && o.rx, o && o.rz, o && o.sx, o && o.sy, o && o.sz), o && o.glow);
    }
    // 旗（薄い板）
    flag(x, y, z, color, ry, w, h) {
      this.cyl(0.012, 0.012, (h || 0.35) + 0.1, x, y, z, C.timber, 4);
      return this.box(w || 0.16, 0.1, 0.01, x + (w || 0.16) / 2, y + (h || 0.35) - 0.08, z, color, 0);
    }
    // 窓（光る）
    win(x, y, z, ry, w, h) { return this.box(w || 0.07, h || 0.09, 0.012, x, y, z, C.glow, ry, { glow: true }); }
    build() {
      const out = {};
      for (const key of ['a', 'g']) {
        const t = this[key];
        if (!t.p.length) { out[key] = null; continue; }
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(t.p, 3));
        geo.setAttribute('normal', new T.Float32BufferAttribute(t.n, 3));
        geo.setAttribute('color', new T.Float32BufferAttribute(t.c, 3));
        geo.computeBoundingSphere();
        out[key] = geo;
      }
      return out;
    }
  }

  // 決まった乱数（形の変化用）
  function rng(seed) {
    let s = (seed * 2654435761) >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function pickc(r, arr) { return arr[Math.floor(r() * arr.length)]; }

  // 窓を壁の4面に並べる
  function windows(mb, w, d, y, n, ry) {
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n - 0.5;
      mb.win(t * w * 0.8, y, d / 2 + 0.006, 0);
      mb.win(t * w * 0.8, y, -d / 2 - 0.006, 0);
    }
  }

  // ---- 自分の街の家 ----
  function house(lvl, seed) {
    const r = rng(seed + lvl * 101);
    const mb = new MB();
    if (lvl <= 1) {
      const w = 0.5 + r() * 0.08, d = 0.42;
      mb.box(w, 0.3, d, 0, 0, 0, pickc(r, [C.wood, 0xc09464, 0xa87c4c]));
      mb.roof(w + 0.1, d + 0.12, 0.28, 0, 0.3, 0, pickc(r, [C.thatch, C.thatchD, 0xcfae5c]));
      mb.box(0.1, 0.18, 0.01, 0.1, 0, d / 2 + 0.005, C.timber);
      mb.win(-0.12, 0.17, d / 2 + 0.006, 0);
      if (r() < 0.5) mb.box(0.16, 0.08, 0.16, -w / 2 - 0.1, 0, 0.1, C.woodD); // 薪
    } else if (lvl === 2) {
      const w = 0.62, d = 0.5;
      mb.box(w, 0.26, d, 0, 0, 0, C.stoneL);
      mb.box(w + 0.04, 0.24, d + 0.04, 0, 0.26, 0, pickc(r, [C.plaster, C.plaster2, 0xf0dfb8]));
      // 木組み
      for (const sx of [-1, 1]) mb.box(0.03, 0.24, 0.03, sx * (w / 2), 0.26, d / 2 + 0.01, C.timber);
      mb.box(w + 0.05, 0.03, 0.02, 0, 0.36, d / 2 + 0.02, C.timber);
      mb.box(0.03, 0.24, 0.02, 0, 0.26, d / 2 + 0.02, C.timber, 0, { rz: 0.6 });
      mb.roof(w + 0.14, d + 0.16, 0.32, 0, 0.5, 0, pickc(r, [C.roofR, C.roofB, C.roofO]));
      mb.box(0.08, 0.22, 0.08, w * 0.25, 0.62, -0.08, C.stoneD); // 煙突
      mb.win(-0.15, 0.13, d / 2 + 0.006, 0); mb.win(0.15, 0.13, d / 2 + 0.006, 0);
      mb.win(-0.15, 0.4, d / 2 + 0.03, 0); mb.win(0.15, 0.4, d / 2 + 0.03, 0);
      mb.box(0.11, 0.17, 0.01, 0, 0, d / 2 + 0.006, C.timber);
    } else if (lvl === 3) {
      const w = 0.7, d = 0.56;
      mb.box(w, 0.6, d, 0, 0, 0, pickc(r, [C.stone, C.stoneL, 0xc8bfae]));
      mb.box(w + 0.02, 0.04, d + 0.02, 0, 0.3, 0, C.stoneD);
      mb.roof(w + 0.12, d + 0.14, 0.38, 0, 0.6, 0, pickc(r, [C.slate, C.slateB, 0x6a5a7a]));
      mb.box(0.09, 0.3, 0.09, -w * 0.28, 0.7, 0.1, C.stoneD);
      for (const yy of [0.12, 0.42]) { mb.win(-0.2, yy, d / 2 + 0.006, 0); mb.win(0, yy, d / 2 + 0.006, 0); mb.win(0.2, yy, d / 2 + 0.006, 0); }
      mb.box(0.13, 0.2, 0.01, 0, 0, d / 2 + 0.006, C.woodD);
      if (r() < 0.6) mb.box(0.24, 0.05, 0.18, w / 2 + 0.06, 0, 0, C.leaf); // 植えこみ
    } else {
      // 館：L字の石造り＋小塔
      mb.box(0.78, 0.66, 0.5, 0, 0, -0.1, C.stoneL);
      mb.box(0.34, 0.66, 0.38, 0.22, 0, 0.26, C.stoneL);
      mb.roof(0.88, 0.62, 0.42, 0, 0.66, -0.1, C.slateB);
      mb.roof(0.48, 0.46, 0.36, 0.22, 0.66, 0.26, C.slateB, Math.PI / 2);
      mb.cyl(0.11, 0.11, 0.95, -0.36, 0, 0.18, C.stone, 8);
      mb.cone(0.15, 0.3, -0.36, 0.95, 0.18, C.slateB, 8);
      mb.flag(-0.36, 1.2, 0.18, C.crimson, 0, 0.14, 0.25);
      for (const yy of [0.14, 0.44]) { mb.win(-0.25, yy, 0.156, 0); mb.win(-0.05, yy, 0.156, 0); mb.win(0.22, yy, 0.456, 0); }
      mb.box(0.15, 0.24, 0.01, 0.05, 0, 0.456, C.woodD);
      mb.box(0.5, 0.04, 0.18, -0.15, 0, 0.32, C.leaf);
    }
    return mb.build();
  }

  // 畑（季節ごとの色）
  const CROP = [0x8cc456, 0xb7c24a, 0xe2b84a, 0x9a8a6a];
  function field(season, seed) {
    const r = rng(seed);
    const mb = new MB();
    mb.box(0.92, 0.04, 0.92, 0, 0, 0, C.soil);
    const cc = CROP[season];
    for (let k = 0; k < 5; k++) mb.box(0.84, season === 3 ? 0.02 : 0.08, 0.1, 0, 0.04, -0.36 + k * 0.18, cc);
    if (r() < 0.5) { mb.cyl(0.01, 0.01, 0.3, 0.42, 0.04, 0.42, C.timber, 4); mb.box(0.12, 0.03, 0.02, 0.42, 0.26, 0.42, C.timber); } // かかし
    return mb.build();
  }

  function woodcut(seed) {
    const mb = new MB();
    mb.box(0.46, 0.28, 0.38, -0.12, 0, -0.1, C.woodD);
    mb.roof(0.56, 0.48, 0.24, -0.12, 0.28, -0.1, C.roofB);
    for (let k = 0; k < 3; k++) mb.cyl(0.05, 0.05, 0.34, 0.2, 0.05 + k * 0.09, 0.22, C.wood, 6, { rz: Math.PI / 2 });
    for (let k = 0; k < 2; k++) mb.cyl(0.05, 0.05, 0.34, 0.2, 0.1 + k * 0.09 + 0.045, 0.3, C.wood, 6, { rz: Math.PI / 2 });
    mb.cyl(0.08, 0.08, 0.1, 0.25, 0, -0.25, C.wood, 7);
    mb.win(-0.2, 0.15, 0.096, 0);
    return mb.build();
  }

  function stall(mb, x, z, ry, color) {
    mb.box(0.36, 0.14, 0.24, x, 0, z, C.wood, ry);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const dx = sx * 0.16, dz = sz * 0.1;
      const c = Math.cos(ry), s = Math.sin(ry);
      mb.cyl(0.012, 0.012, 0.34, x + dx * c + dz * s, 0, z - dx * s + dz * c, C.timber, 4);
    }
    mb.roof(0.42, 0.32, 0.1, x, 0.34, z, color, ry);
    mb.box(0.08, 0.06, 0.06, x - 0.08 * Math.cos(ry), 0.14, z + 0.08 * Math.sin(ry), C.gold, ry);
    mb.box(0.08, 0.06, 0.06, x + 0.08 * Math.cos(ry), 0.14, z - 0.08 * Math.sin(ry), 0x9fc35a, ry);
  }
  function market() {
    const mb = new MB();
    mb.box(1.9, 0.03, 1.9, 0, 0, 0, 0xcdbd9c);
    // 中央の井戸と時計塔
    mb.cyl(0.18, 0.2, 0.16, 0, 0.03, 0, C.stone, 10);
    mb.cyl(0.14, 0.14, 0.02, 0, 0.19, 0, C.water, 10);
    stall(mb, -0.55, -0.55, 0, 0xd94a3c); stall(mb, 0.55, -0.55, 0, 0x3c7bd9);
    stall(mb, -0.55, 0.55, Math.PI, 0x4fae5a); stall(mb, 0.55, 0.55, Math.PI, 0xe0a030);
    stall(mb, -0.62, 0, Math.PI / 2, 0xe8e0d0); stall(mb, 0.62, 0, -Math.PI / 2, 0xb05ab0);
    for (let k = 0; k < 4; k++) mb.box(0.1, 0.1, 0.1, -0.2 + k * 0.13, 0.03, 0.3, C.woodD, k);
    mb.flag(0.05, 0.03, -0.18, C.crimson, 0, 0.16, 0.5);
    return mb.build();
  }
  function bakery() {
    const mb = new MB();
    mb.box(0.62, 0.38, 0.48, 0, 0, 0, 0xf0d9b0);
    mb.roof(0.74, 0.62, 0.3, 0, 0.38, 0, C.roofO);
    mb.cyl(0.12, 0.14, 0.5, 0.2, 0.3, -0.12, C.stoneD, 8);
    mb.cyl(0.16, 0.18, 0.18, -0.38, 0, 0.12, C.stone, 10); // 窯
    mb.ico(0.1, -0.38, 0.2, 0.12, C.stoneD, 0);
    mb.box(0.12, 0.05, 0.02, 0, 0.3, 0.25, C.gold);
    mb.win(-0.15, 0.17, 0.246, 0); mb.win(0.15, 0.17, 0.246, 0);
    return mb.build();
  }
  function weaver() {
    const mb = new MB();
    mb.box(0.56, 0.34, 0.44, -0.08, 0, -0.08, C.plaster);
    mb.roof(0.68, 0.56, 0.28, -0.08, 0.34, -0.08, C.thatch);
    // 干している布
    for (const [x, c] of [[-0.25, 0xd9677a], [0, 0x6a8fd9], [0.25, 0xe0c050]]) {
      mb.cyl(0.01, 0.01, 0.32, x - 0.1, 0, 0.32, C.timber, 4);
      mb.box(0.16, 0.18, 0.01, x, 0.1, 0.32, c);
    }
    mb.box(0.62, 0.01, 0.01, -0.02, 0.3, 0.32, C.timber);
    mb.win(-0.2, 0.16, 0.146, 0); mb.win(0.05, 0.16, 0.146, 0);
    return mb.build();
  }
  function smithy() {
    const mb = new MB();
    mb.box(0.66, 0.36, 0.5, 0, 0, -0.05, C.stoneD);
    mb.roof(0.76, 0.62, 0.26, 0, 0.36, -0.05, C.slate);
    mb.box(0.14, 0.5, 0.14, -0.22, 0.3, -0.12, C.stoneD);
    mb.box(0.2, 0.18, 0.02, 0.1, 0, 0.21, 0xff8a3a, 0, { glow: true }); // 炉の火
    mb.box(0.14, 0.08, 0.08, 0.2, 0, 0.34, C.iron); mb.box(0.18, 0.04, 0.06, 0.2, 0.08, 0.34, C.iron);
    return mb.build();
  }
  function tower() {
    const mb = new MB();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mb.cyl(0.03, 0.035, 0.85, sx * 0.17, 0, sz * 0.17, C.woodD, 5);
    mb.box(0.46, 0.05, 0.46, 0, 0.82, 0, C.wood);
    for (const sx of [-1, 1]) mb.box(0.46, 0.12, 0.03, 0, 0.87, sx * 0.22, C.wood);
    for (const sx of [-1, 1]) mb.box(0.03, 0.12, 0.46, sx * 0.22, 0.87, 0, C.wood);
    mb.pyr(0.56, 0.56, 0.3, 0, 1.12, 0, C.roofR);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mb.cyl(0.015, 0.015, 0.25, sx * 0.2, 0.87, sz * 0.2, C.timber, 4);
    mb.flag(0, 1.4, 0, C.crimson, 0, 0.18, 0.3);
    return mb.build();
  }
  function inn() {
    const mb = new MB();
    mb.box(0.72, 0.3, 0.46, -0.06, 0, -0.12, C.stoneL);
    mb.box(0.74, 0.26, 0.48, -0.06, 0.3, -0.12, C.plaster);
    mb.roof(0.86, 0.6, 0.3, -0.06, 0.56, -0.12, C.roofR);
    for (const x of [-0.3, -0.06, 0.18]) { mb.win(x, 0.14, 0.116, 0); mb.win(x, 0.4, 0.126, 0); }
    // 荷車
    mb.box(0.24, 0.08, 0.14, 0.28, 0.06, 0.32, C.wood);
    mb.cyl(0.05, 0.05, 0.02, 0.2, 0.05, 0.4, C.timber, 8, { rx: Math.PI / 2 }); mb.cyl(0.05, 0.05, 0.02, 0.36, 0.05, 0.4, C.timber, 8, { rx: Math.PI / 2 });
    mb.box(0.12, 0.1, 0.01, -0.06, 0.66, 0.13, C.gold);
    return mb.build();
  }
  function chapel() {
    const mb = new MB();
    mb.box(1.5, 0.03, 1.6, 0, 0, 0, 0xcdbd9c);
    mb.box(0.62, 0.62, 1.2, 0.1, 0, 0.1, C.stoneL);
    mb.roof(1.3, 0.78, 0.55, 0.1, 0.62, 0.1, C.slate, Math.PI / 2);
    // 鐘楼
    mb.box(0.36, 1.2, 0.36, 0.1, 0, -0.62, C.stoneL);
    mb.box(0.4, 0.05, 0.4, 0.1, 1.2, -0.62, C.stoneD);
    mb.pyr(0.42, 0.42, 0.55, 0.1, 1.25, -0.62, C.slate);
    mb.cyl(0.015, 0.015, 0.2, 0.1, 1.8, -0.62, C.gold, 4);
    mb.box(0.14, 0.03, 0.02, 0.1, 1.9, -0.62, C.gold);
    // ステンドグラス（光る）
    for (let k = 0; k < 4; k++) {
      mb.box(0.012, 0.26, 0.1, 0.41 + 0.006, 0.2, -0.32 + k * 0.26, C.glass, 0, { glow: true });
      mb.box(0.012, 0.26, 0.1, -0.21 - 0.006, 0.2, -0.32 + k * 0.26, C.glass, 0, { glow: true });
    }
    mb.cyl(0.12, 0.12, 0.012, 0.1, 0.44, 0.706, 0xd98ad9, 10, { rx: Math.PI / 2, glow: true });
    mb.box(0.18, 0.3, 0.01, 0.1, 0, 0.706, C.woodD);
    for (const [x, z] of [[-0.55, 0.55], [0.6, 0.6], [-0.5, -0.5]]) { mb.cyl(0.03, 0.04, 0.12, x, 0, z, C.timber, 5); mb.ico(0.15, x, 0.22, z, C.leaf, 0); }
    return mb.build();
  }
  function hall() {
    const mb = new MB();
    mb.box(1.8, 0.03, 1.8, 0, 0, 0, 0xb8a27c);
    mb.box(1.0, 0.5, 0.5, -0.2, 0, -0.5, C.stone);
    mb.roof(1.1, 0.62, 0.34, -0.2, 0.5, -0.5, C.roofR);
    mb.box(0.3, 0.8, 0.3, 0.5, 0, -0.55, C.stone);
    mb.pyr(0.36, 0.36, 0.3, 0.5, 0.8, -0.55, C.roofR);
    mb.flag(0.5, 1.1, -0.55, C.crimson, 0, 0.2, 0.3);
    // 厩舎
    mb.box(0.5, 0.3, 0.7, 0.55, 0, 0.35, C.woodD);
    mb.roof(0.6, 0.8, 0.2, 0.55, 0.3, 0.35, C.thatch, Math.PI / 2);
    // 練習場の人形と柵
    for (const x of [-0.6, -0.25]) { mb.cyl(0.02, 0.02, 0.3, x, 0, 0.45, C.timber, 4); mb.ico(0.07, x, 0.3, 0.45, 0xd8c08a, 0); mb.box(0.24, 0.03, 0.03, x, 0.22, 0.45, C.timber); }
    for (let k = 0; k < 5; k++) mb.cyl(0.015, 0.015, 0.15, -0.85 + k * 0.2, 0, 0.82, C.timber, 4);
    mb.box(0.85, 0.02, 0.02, -0.45, 0.12, 0.82, C.timber);
    for (const x of [-0.5, -0.2, 0.1]) mb.win(x, 0.22, -0.246, 0);
    mb.box(0.2, 0.3, 0.01, -0.55, 0.15, -0.246, C.crimson);
    mb.box(0.2, 0.3, 0.01, 0.15, 0.15, -0.246, C.crimson);
    return mb.build();
  }
  // 贈り物
  function mason() {
    const mb = new MB();
    mb.box(0.66, 0.3, 0.5, 0, 0, -0.05, 0x8a8478);
    mb.sph(0.3, 0, 0.3, -0.05, 0x7a7468, { sy: 0.6 });
    mb.box(0.16, 0.5, 0.16, 0.22, 0.2, -0.2, 0x6f6a60);
    mb.box(0.2, 0.14, 0.02, -0.1, 0, 0.21, 0xff9a40, 0, { glow: true });
    for (let k = 0; k < 3; k++) mb.box(0.16, 0.12, 0.16, -0.25 + k * 0.17, 0, 0.36, C.stoneL, k * 0.3);
    mb.box(0.16, 0.1, 0.16, -0.17, 0.12, 0.36, C.stone, 0.4);
    mb.flag(0.32, 0.3, 0.3, 0xc0563f, 0, 0.14, 0.3);
    return mb.build();
  }
  function garden() {
    const mb = new MB();
    mb.box(1.8, 0.03, 1.8, 0, 0, 0, 0x7fb85a);
    mb.cyl(0.16, 0.3, 1.1, 0, 0.03, 0, 0x7a5a3a, 8);
    for (const [x, y, z, r] of [[0, 1.4, 0, 0.62], [-0.38, 1.15, 0.2, 0.42], [0.36, 1.2, -0.18, 0.44], [0.1, 1.05, 0.4, 0.38], [-0.2, 1.25, -0.35, 0.4]]) mb.ico(r, x, y, z, pickc(rng(x * 99 + 7), [0x58a248, 0x4f983f, 0x66b052]), 1);
    // ランタン
    for (const [x, y, z] of [[-0.55, 0.95, 0.3], [0.55, 0.9, -0.1], [0.1, 0.85, 0.62], [-0.3, 0.92, -0.58], [0.5, 0.95, 0.45]]) mb.ico(0.05, x, y, z, 0xffc860, 0, { glow: true });
    for (const [x, z] of [[-0.7, 0.7], [0.7, 0.7], [-0.7, -0.7], [0.7, -0.6]]) mb.ico(0.12, x, 0.1, z, 0xe07ab0, 0);
    mb.box(0.5, 0.05, 0.14, 0.4, 0.03, 0.75, C.wood);
    return mb.build();
  }
  // ---- 飾り ----
  function flowers() {
    const mb = new MB();
    const r = rng(31);
    mb.box(0.84, 0.1, 0.84, 0, 0, 0, C.stoneL);
    mb.box(0.74, 0.05, 0.74, 0, 0.08, 0, C.soil);
    const cols = [0xe0577a, 0xf0c04a, 0xf6f3ea, 0xb070e0, 0xff8a4a, 0xe86a9a];
    for (let k = 0; k < 7; k++) mb.ico(0.08, (r() - 0.5) * 0.56, 0.15, (r() - 0.5) * 0.56, k % 2 ? C.leaf : C.leafD, 0);
    for (let k = 0; k < 16; k++) {
      const x = (r() - 0.5) * 0.6, z = (r() - 0.5) * 0.6;
      mb.cyl(0.012, 0.012, 0.14, x, 0.12, z, C.leaf, 4);
      mb.ico(0.05, x, 0.27, z, cols[k % cols.length], 0);
    }
    return mb.build();
  }
  function fountain() {
    const mb = new MB();
    mb.cyl(0.47, 0.49, 0.17, 0, 0, 0, C.stoneL, 14);
    mb.cyl(0.41, 0.41, 0.02, 0, 0.15, 0, C.water, 14);
    mb.cyl(0.07, 0.1, 0.44, 0, 0.1, 0, C.stone, 8);
    mb.cyl(0.22, 0.09, 0.07, 0, 0.5, 0, C.stoneL, 12);
    mb.cyl(0.18, 0.18, 0.015, 0, 0.565, 0, C.water, 12);
    mb.cyl(0.03, 0.04, 0.17, 0, 0.56, 0, C.stone, 6);
    mb.ico(0.05, 0, 0.75, 0, 0xcdeeff, 0);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; mb.ico(0.04, Math.cos(a) * 0.3, 0.2, Math.sin(a) * 0.3, 0xcdeeff, 0); }
    return mb.build();
  }
  function statue() {
    const mb = new MB();
    const g = 0xd2a84a, gD = 0xb08a38;
    mb.box(0.62, 0.12, 0.62, 0, 0, 0, C.stoneD);
    mb.box(0.42, 0.44, 0.42, 0, 0.12, 0, C.stoneL);
    mb.box(0.48, 0.05, 0.48, 0, 0.56, 0, C.stone);
    mb.box(0.2, 0.08, 0.01, 0, 0.3, 0.215, gD);
    mb.box(0.07, 0.22, 0.08, -0.05, 0.61, 0, g); mb.box(0.07, 0.22, 0.08, 0.05, 0.61, 0, g);
    mb.box(0.2, 0.24, 0.13, 0, 0.82, 0, g);
    mb.sph(0.075, 0, 1.13, 0, g);
    mb.cone(0.05, 0.08, 0, 1.19, 0, gD, 6);
    mb.box(0.05, 0.22, 0.05, 0.13, 0.9, 0, g, 0, { rz: -0.5 });
    mb.box(0.025, 0.46, 0.03, 0.22, 1.02, 0, 0xeae6da, 0, { rz: -0.15 });
    mb.box(0.03, 0.2, 0.16, -0.13, 0.78, 0.02, gD);
    mb.box(0.16, 0.3, 0.02, 0, 0.72, -0.08, C.crimson);
    return mb.build();
  }
  function windmillBase() {
    const mb = new MB();
    mb.cyl(0.2, 0.28, 0.9, 0, 0, 0, C.plaster, 8);
    mb.cone(0.27, 0.3, 0, 0.9, 0, C.thatch, 8);
    mb.box(0.1, 0.16, 0.01, 0, 0, 0.27, C.woodD);
    mb.win(0, 0.5, 0.25, 0);
    return mb.build();
  }
  function windmillSails() {
    const mb = new MB();
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2;
      mb.box(0.03, 0.55, 0.01, Math.sin(a) * 0.28, -0.28 + Math.cos(a) * 0.28 + 0.28 - 0.275, 0, C.woodD, 0, { rz: -a });
      mb.box(0.12, 0.42, 0.008, Math.sin(a) * 0.32 + Math.cos(a) * 0.06, Math.cos(a) * 0.32 - Math.sin(a) * 0.06 - 0.21, 0.005, C.white, 0, { rz: -a });
    }
    mb.cyl(0.04, 0.04, 0.06, 0, 0, -0.03, C.woodD, 6, { rx: Math.PI / 2 });
    return mb.build();
  }
  function guild() {
    const mb = new MB();
    mb.box(1.8, 0.03, 1.8, 0, 0, 0, 0xd8cdb4);
    mb.box(1.1, 0.7, 0.7, -0.1, 0, -0.3, 0xf6f3ea);
    mb.box(1.14, 0.05, 0.74, -0.1, 0.7, -0.3, 0x3f7fc0);
    mb.box(0.4, 1.0, 0.4, 0.5, 0, -0.35, 0xf6f3ea);
    mb.sph(0.22, 0.5, 1.0, -0.35, 0x3f7fc0, { sy: 0.8 });
    for (const x of [-0.5, -0.2, 0.1]) { mb.win(x, 0.15, 0.056, 0); mb.win(x, 0.45, 0.056, 0); }
    for (let k = 0; k < 5; k++) mb.box(0.16, 0.16, 0.16, -0.6 + k * 0.22, 0.03, 0.4 + (k % 2) * 0.1, k % 2 ? C.woodD : C.wood, k * 0.4);
    mb.flag(-0.6, 0.7, -0.3, 0x3f7fc0, 0, 0.2, 0.35);
    return mb.build();
  }
  function star() {
    const mb = new MB();
    mb.cyl(0.18, 0.24, 1.3, 0, 0, 0, 0xcfc4e8, 8);
    mb.cyl(0.24, 0.24, 0.06, 0, 1.3, 0, 0x8a63d2, 8);
    mb.cone(0.22, 0.4, 0, 1.36, 0, 0x6a4ab8, 8);
    mb.ico(0.12, 0, 1.95, 0, 0xc8a8ff, 0, { glow: true });
    for (const y of [0.3, 0.7, 1.05]) mb.win(0, y, 0.21, 0);
    return mb.build();
  }

  // 城（丘の上）。stage: 0=廃墟 1..4
  function castle(stage, prog) {
    const mb = new MB();
    const S = stage;
    // 丘の上の台地（中心 0,0）
    if (S < 2) {
      // 崩れた城壁の跡
      const ruin = [[-1.6, -0.6, 0.9, 0.35], [1.3, -1.2, 0.6, 0.25], [0.4, 1.6, 1.1, 0.3], [-1.2, 1.2, 0.5, 0.45]];
      for (const [x, z, w, h] of ruin) mb.box(w, h, 0.22, x, 0, z, C.stoneD, x * z);
      for (let k = 0; k < 9; k++) { const r = rng(k + 3); mb.box(0.15 + r() * 0.1, 0.1, 0.15, (r() - 0.5) * 3, 0, (r() - 0.5) * 3, C.stone, r() * 3); }
    }
    if (S === 0) {
      mb.cyl(0.42, 0.5, 0.7, 0, 0, 0, C.stoneD, 8);
      mb.box(0.3, 0.25, 0.1, 0.2, 0.7, 0.3, C.stoneD);
    }
    if (S >= 1) {
      // 物見の塔
      mb.cyl(0.45, 0.52, 1.9, -0.9, 0, -0.6, C.stoneL, 10);
      mb.cyl(0.56, 0.5, 0.14, -0.9, 1.9, -0.6, C.stone, 10);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; mb.box(0.12, 0.14, 0.12, -0.9 + Math.cos(a) * 0.5, 2.04, -0.6 + Math.sin(a) * 0.5, C.stone, -a); }
      mb.cone(0.58, 0.8, -0.9, 2.04, -0.6, C.slateB, 10);
      mb.flag(-0.9, 2.8, -0.6, C.crimson, 0, 0.32, 0.5);
      for (const y of [0.6, 1.2]) mb.win(-0.9, y, -0.6 + 0.5, 0, 0.08, 0.14);
    }
    if (S >= 2) {
      // 城壁と門
      const R = 2.1, n = 8;
      for (let k = 0; k < n; k++) {
        const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2;
        const x0 = Math.cos(a0) * R, z0 = Math.sin(a0) * R, x1 = Math.cos(a1) * R, z1 = Math.sin(a1) * R;
        const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, len = Math.hypot(x1 - x0, z1 - z0);
        const ry = -Math.atan2(z1 - z0, x1 - x0);
        if (k === 1) { // 門（南東）
          mb.box(len * 0.3, 0.7, 0.3, mx + (x0 - mx) * 0.6, 0, mz + (z0 - mz) * 0.6, C.stoneL, ry);
          mb.box(len * 0.3, 0.7, 0.3, mx + (x1 - mx) * 0.6, 0, mz + (z1 - mz) * 0.6, C.stoneL, ry);
          mb.box(len * 0.45, 0.2, 0.32, mx, 0.55, mz, C.stoneL, ry);
          mb.box(len * 0.4, 0.45, 0.05, mx, 0, mz, C.woodD, ry);
          continue;
        }
        mb.box(len + 0.1, 0.6, 0.28, mx, 0, mz, C.stoneL, ry);
        for (let q = 0; q < 4; q++) {
          const t = (q + 0.5) / 4;
          mb.box(0.12, 0.12, 0.3, x0 + (x1 - x0) * t, 0.6, z0 + (z1 - z0) * t, C.stone, ry);
        }
      }
      for (let k = 0; k < n; k += 2) {
        const a = k / n * Math.PI * 2;
        if (k === 0) continue;
        mb.cyl(0.28, 0.3, 0.95, Math.cos(a) * R, 0, Math.sin(a) * R, C.stoneL, 8);
        mb.cone(0.34, 0.45, Math.cos(a) * R, 0.95, Math.sin(a) * R, C.slateB, 8);
      }
    }
    if (S >= 3) {
      // 大広間（天守）
      mb.box(1.5, 1.3, 1.0, 0.45, 0, 0.25, C.stoneL);
      mb.roof(1.62, 1.12, 0.6, 0.45, 1.3, 0.25, C.slateB);
      mb.box(0.7, 1.9, 0.7, 0.75, 0, -0.35, C.stoneL);
      mb.pyr(0.82, 0.82, 0.75, 0.75, 1.9, -0.35, C.slateB);
      for (let k = 0; k < 4; k++) mb.box(0.08, 0.45, 0.01, 0.0 + k * 0.3, 0.55, 0.756, C.crimson); // 垂れ幕
      for (let k = 0; k < 4; k++) mb.box(0.06, 0.06, 0.012, 0.0 + k * 0.3, 0.92, 0.756, C.gold);
      for (let k = 0; k < 4; k++) mb.win(0.0 + k * 0.3 + 0.15, 0.3, 0.757, 0, 0.08, 0.16);
      mb.win(0.75, 1.4, -0.0, 0, 0.1, 0.18);
      mb.flag(0.75, 2.65, -0.35, C.gold, 0, 0.34, 0.5);
      mb.flag(1.1, 1.9, 0.6, C.crimson, 0, 0.24, 0.3);
      mb.flag(-0.15, 1.9, 0.6, C.crimson, 0, 0.24, 0.3);
    }
    if (S >= 4) {
      // 王冠の灯
      mb.cyl(0.16, 0.2, 0.3, 0.75, 2.6, -0.35, C.gold, 8);
      mb.ico(0.26, 0.75, 3.1, -0.35, 0xd8b8ff, 0, { glow: true, sy: 1.5 });
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; mb.cone(0.05, 0.2, 0.75 + Math.cos(a) * 0.17, 2.88, -0.35 + Math.sin(a) * 0.17, C.gold, 4); }
    }
    return mb.build();
  }

  // 建設中の足場
  function scaffold(w, d, h) {
    const mb = new MB();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mb.cyl(0.015, 0.015, h, sx * w / 2, 0, sz * d / 2, C.woodD, 4);
    for (let y = 0.15; y < h; y += 0.22) {
      mb.box(w, 0.015, 0.015, 0, y, d / 2, C.wood); mb.box(w, 0.015, 0.015, 0, y, -d / 2, C.wood);
      mb.box(0.015, 0.015, d, w / 2, y, 0, C.wood); mb.box(0.015, 0.015, d, -w / 2, y, 0, C.wood);
    }
    mb.box(0.12, 0.08, 0.1, w * 0.2, 0, d * 0.6, C.stone); mb.box(0.2, 0.05, 0.08, -w * 0.2, 0, d * 0.65, C.wood);
    return mb.build();
  }

  // ---- まわりの都市 ----
  const STY = {
    mine:   { wall: [0xa59d90, 0x948c80, 0xb3aa9a], roof: [0xb04a34, 0x9a3f2e, 0x7a6a5a], trim: 0x6a6258 },
    forest: { wall: [0xa8784a, 0x9a6a40, 0xb88a58], roof: [0x5a8a3c, 0x4a7a34, 0x6a9a48], trim: 0x5a3a20 },
    farm:   { wall: [0xf2e6c8, 0xeadcb8, 0xf6eed6], roof: [0xd9b866, 0xcaa452, 0xe0c070], trim: 0x8a6038 },
    port:   { wall: [0xf8f6f0, 0xf0ece2, 0xe8eef2], roof: [0x3f7fc0, 0x356fb0, 0x5a96d0], trim: 0xc9c2b0 },
    mage:   { wall: [0xe4dcf2, 0xd6cceb, 0xece6f6], roof: [0x7a52c8, 0x6a44b0, 0x9068d8], trim: 0x9a8ac0 }
  };
  function cityHouse(style, seed) {
    const r = rng(seed);
    const st = STY[style];
    const mb = new MB();
    const w = 0.7 + r() * 0.3, d = 0.55 + r() * 0.2, h = 0.4 + r() * 0.35;
    const wall = pickc(r, st.wall), roof = pickc(r, st.roof);
    if (style === 'forest' && r() < 0.5) {
      mb.cyl(w * 0.5, w * 0.55, h, 0, 0, 0, wall, 8);
      mb.cone(w * 0.68, h * 0.9, 0, h, 0, roof, 8);
      mb.win(0, h * 0.45, w * 0.5, 0);
    } else if (style === 'mage' && r() < 0.45) {
      mb.cyl(0.22, 0.26, h + 0.7, 0, 0, 0, wall, 8);
      mb.cone(0.3, 0.55, 0, h + 0.7, 0, roof, 8);
      mb.ico(0.07, 0, h + 1.3, 0, 0xc8a8ff, 0, { glow: true });
      mb.win(0, h * 0.8, 0.23, 0);
    } else {
      mb.box(w, h, d, 0, 0, 0, wall);
      if (style === 'port') { mb.box(w + 0.04, 0.06, d + 0.04, 0, h, 0, roof); mb.box(w * 0.5, 0.12, d * 0.5, 0, h + 0.06, 0, wall); }
      else if (style === 'farm') mb.roof(w + 0.14, d + 0.2, h * 0.9, 0, h, 0, roof);
      else mb.roof(w + 0.1, d + 0.14, 0.32 + r() * 0.15, 0, h, 0, roof);
      mb.win(-w * 0.2, h * 0.45, d / 2 + 0.006, 0); mb.win(w * 0.2, h * 0.45, d / 2 + 0.006, 0);
      if (style === 'mine' && r() < 0.6) mb.box(0.1, 0.3, 0.1, w * 0.3, h, 0, st.trim);
    }
    return mb.build();
  }
  // 都市の中心（町役場など）と、普請の建物
  function cityLand(style, kind) {
    const mb = new MB();
    const st = STY[style];
    if (kind === 'hall') {
      if (style === 'mine') {
        // 山腹の坑口と石の館
        mb.box(2.0, 1.2, 1.2, 0, 0, 0, 0x948c80); mb.roof(2.2, 1.4, 0.7, 0, 1.2, 0, 0x9a3f2e);
        mb.box(0.8, 1.8, 0.8, -1.2, 0, -0.2, 0xa59d90); mb.pyr(0.9, 0.9, 0.6, -1.2, 1.8, -0.2, 0x7a6a5a);
        mb.box(0.9, 0.7, 0.3, 1.6, 0, 0.6, 0x3a3430); mb.box(1.1, 0.2, 0.4, 1.6, 0.7, 0.6, C.woodD);
        mb.flag(-1.2, 2.4, -0.2, 0xc0563f, 0, 0.4, 0.6);
        for (const x of [-0.6, 0, 0.6]) mb.win(x, 0.6, 0.606, 0, 0.12, 0.18);
      } else if (style === 'forest') {
        mb.cyl(0.4, 0.6, 3.2, 0, 0, 0, 0x7a5a3a, 8);
        for (const [x, y, z, rr] of [[0, 3.6, 0, 1.4], [-0.9, 3.0, 0.4, 0.9], [0.9, 3.1, -0.3, 1.0]]) mb.ico(rr, x, y, z, 0x4f8f3a, 1);
        mb.cyl(1.2, 1.2, 0.08, 0, 1.6, 0, C.wood, 10); mb.cyl(0.9, 0.9, 0.5, 0, 1.68, 0, 0xa8784a, 10); mb.cone(1.1, 0.6, 0, 2.18, 0, 0x5a8a3c, 10);
        mb.flag(1.0, 1.68, 0.4, 0x5a9a4a, 0, 0.3, 0.5);
        mb.win(0, 1.9, 0.9, 0, 0.12, 0.16);
      } else if (style === 'farm') {
        mb.box(2.2, 0.8, 1.2, 0, 0, 0, 0xb5523b); mb.roof(2.4, 1.4, 0.7, 0, 0.8, 0, 0x6a4a30);
        mb.box(0.5, 0.6, 0.02, 0, 0, 0.61, 0xf2e6c8);
        mb.cyl(0.35, 0.35, 1.4, 1.5, 0, -0.2, 0xd8d0bd, 10); mb.sph(0.36, 1.5, 1.4, -0.2, 0x8a8a8a, { sy: 0.7 });
        mb.flag(-1.1, 0.8, 0.6, 0xd8a64a, 0, 0.3, 0.6);
      } else if (style === 'port') {
        mb.box(1.8, 1.1, 1.3, 0, 0, 0, 0xf8f6f0); mb.box(1.84, 0.08, 1.34, 0, 1.1, 0, 0x3f7fc0);
        mb.cyl(0.4, 0.4, 0.5, 0, 1.18, 0, 0xf8f6f0, 10); mb.sph(0.42, 0, 1.68, 0, 0x3f7fc0, { sy: 0.8 });
        for (const x of [-0.5, 0, 0.5]) mb.win(x, 0.55, 0.656, 0, 0.12, 0.2);
        mb.flag(0.8, 1.18, 0.5, 0x3f7fc0, 0, 0.3, 0.5);
      } else if (style === 'mage') {
        mb.cyl(0.55, 0.7, 2.8, 0, 0, 0, 0xe4dcf2, 10); mb.cone(0.75, 1.2, 0, 2.8, 0, 0x7a52c8, 10);
        mb.ico(0.25, 0, 4.25, 0, 0xd8b8ff, 0, { glow: true, sy: 1.4 });
        for (const [x, z] of [[-1.1, 0.5], [1.1, 0.4]]) { mb.cyl(0.25, 0.3, 1.7, x, 0, z, 0xd6cceb, 8); mb.cone(0.35, 0.7, x, 1.7, z, 0x6a44b0, 8); }
        for (const y of [0.8, 1.6, 2.3]) mb.win(0, y, 0.6, 0, 0.12, 0.2);
      }
    } else if (kind === 'p0') {
      if (style === 'mine') { // 深い坑道のやぐら
        for (const sx of [-1, 1]) mb.box(0.12, 2.2, 0.12, sx * 0.4, 0, 0, C.woodD, 0, { rz: sx * -0.12 });
        mb.box(1.0, 0.1, 0.4, 0, 2.1, 0, C.woodD); mb.cyl(0.32, 0.32, 0.08, 0, 2.2, 0, 0x5b6470, 12, { rx: Math.PI / 2 });
        mb.box(1.2, 0.5, 1.0, 0, 0, 0.9, 0x6a6258); mb.roof(1.3, 1.1, 0.4, 0, 0.5, 0.9, 0x7a6a5a);
        for (let k = 0; k < 3; k++) mb.box(0.3, 0.2, 0.5, -0.8 + k * 0.4, 0, -0.9, 0x5b6470);
      } else if (style === 'forest') { // 水車の製材所
        mb.box(1.4, 0.7, 1.0, 0, 0, 0, 0xa8784a); mb.roof(1.5, 1.2, 0.5, 0, 0.7, 0, 0x5a8a3c);
        mb.box(1.6, 0.06, 0.4, 0, 0, 0.9, C.water);
        for (let k = 0; k < 4; k++) mb.cyl(0.12, 0.12, 1.2, -0.3 + k * 0.3, 0.12, -0.9, C.wood, 6, { rz: Math.PI / 2, ry: Math.PI / 2 });
      } else if (style === 'farm') { // 大牧場
        mb.box(1.8, 0.6, 0.9, 0, 0, 0, 0x8a6038); mb.roof(1.9, 1.1, 0.45, 0, 0.6, 0, 0xd9b866);
        for (let k = 0; k < 9; k++) mb.cyl(0.03, 0.03, 0.3, -1.6 + k * 0.4, 0, 1.2, C.timber, 4);
        mb.box(3.2, 0.03, 0.03, 0, 0.22, 1.2, C.timber);
      } else if (style === 'port') { // 灯台
        mb.cyl(0.35, 0.5, 3.2, 0, 0, 0, 0xf8f6f0, 10);
        for (const y of [0.8, 1.8]) mb.cyl(0.43, 0.45, 0.3, 0, y, 0, 0xc9363a, 10);
        mb.cyl(0.42, 0.42, 0.1, 0, 3.2, 0, 0x5b6470, 10); mb.cyl(0.25, 0.25, 0.4, 0, 3.3, 0, 0xfff0a0, 8, { glow: true });
        mb.cone(0.35, 0.4, 0, 3.7, 0, 0xc9363a, 10);
      } else if (style === 'mage') { // 星見の門
        const R = 1.0;
        for (let k = 0; k < 14; k++) { const a = k / 13 * Math.PI; mb.box(0.18, 0.18, 0.18, Math.cos(a) * R, Math.sin(a) * R * 1.3, 0, 0xcfc4e8, 0, { rz: a }); }
        mb.cyl(0.02, 0.02, 0.02, 0, 0, 0, C.white, 4);
        mb.box(1.7, 1.2, 0.02, 0, 0.1, 0, 0xb98cf0, 0, { glow: true });
      }
    } else if (kind === 'p1') {
      if (style === 'mine') { // 大溶鉱炉
        mb.cyl(0.6, 0.9, 1.8, 0, 0, 0, 0x6f6a60, 10); mb.cyl(0.4, 0.5, 0.8, 0, 1.8, 0, 0x5f5a52, 10);
        mb.box(0.5, 0.4, 0.05, 0, 0.2, 0.86, 0xff8a3a, 0, { glow: true });
      } else if (style === 'forest') { // 灯の祭
        for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; mb.ico(0.09, Math.cos(a) * 2.2, 1.4 + Math.sin(k) * 0.3, Math.sin(a) * 2.2, pickc(rng(k), [0xffc860, 0xff9a6a, 0xa8e070]), 0, { glow: true }); }
      } else if (style === 'farm') { // 羊毛の市
        for (let k = 0; k < 3; k++) { mb.box(0.8, 0.4, 0.6, -1 + k * 1.0, 0, 0, C.wood); mb.roof(0.9, 0.7, 0.3, -1 + k * 1.0, 0.4, 0, [0xd94a3c, 0xf6f3ea, 0x3c7bd9][k]); }
      } else if (style === 'port') { // 大きな帆船
        mb.box(2.6, 0.5, 0.8, 0, 0, 0, 0x7a5a3a); mb.box(2.2, 0.06, 0.7, 0, 0.5, 0, C.wood);
        mb.box(0.5, 0.35, 0.7, -1.0, 0.5, 0, 0x8a6038);
        for (const x of [-0.5, 0.4]) { mb.cyl(0.04, 0.05, 2.2, x, 0.5, 0, C.woodD, 5); mb.box(0.06, 1.2, 0.9, x + 0.06, 1.0, 0, 0xf6f3ea); }
        mb.flag(0.4, 2.6, 0, 0xc9363a, 0, 0.3, 0.3);
      }
    }
    return mb.build();
  }

  // ---- 木 ----
  function treePine() {
    const mb = new MB();
    mb.cyl(0.05, 0.07, 0.3, 0, 0, 0, 0x6a4a30, 5);
    mb.cone(0.32, 0.55, 0, 0.22, 0, 0xffffff, 6);
    mb.cone(0.24, 0.45, 0, 0.5, 0, 0xffffff, 6);
    return mb.build().a;
  }
  function treeRound() {
    const mb = new MB();
    mb.cyl(0.05, 0.07, 0.35, 0, 0, 0, 0x6a4a30, 5);
    mb.ico(0.32, 0, 0.6, 0, 0xffffff, 0, { sy: 0.9 });
    return mb.build().a;
  }
  // 幹の色を残し、葉だけ instanceColor で染まるようにする：葉は白、幹は色 → instanceColor がかかると幹も染まる。
  // そこで幹は別にせず、色の掛け算で幹は暗く見えるようにしておく（葉の色 × 幹の茶）。

  // ---- 動くもの ----
  function wagon(canopy) {
    const mb = new MB();
    mb.box(0.36, 0.1, 0.22, -0.05, 0.08, 0, C.wood);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mb.cyl(0.07, 0.07, 0.03, -0.05 + sx * 0.12, 0.07, sz * 0.12, C.timber, 8, { rx: Math.PI / 2 });
    mb.cyl(0.12, 0.12, 0.36, -0.05, 0.18, 0, canopy, 8, { rz: Math.PI / 2 });
    mb.box(0.36, 0.02, 0.25, -0.05, 0.18, 0, canopy);
    // 馬
    mb.box(0.2, 0.1, 0.08, 0.3, 0.12, 0, 0x8a5a3a);
    mb.box(0.06, 0.12, 0.06, 0.42, 0.18, 0, 0x8a5a3a, 0, { rz: -0.5 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mb.box(0.025, 0.12, 0.025, 0.3 + sx * 0.07, 0, sz * 0.025, 0x6a4a30);
    return mb.build();
  }
  function person() {
    const mb = new MB();
    mb.cyl(0.035, 0.045, 0.12, 0, 0, 0, 0xffffff, 6);
    mb.sph(0.032, 0, 0.15, 0, 0xf0c8a0);
    return mb.build().a;
  }
  function knight(color) {
    const mb = new MB();
    mb.box(0.22, 0.11, 0.09, 0, 0.12, 0, 0xe8e4dc); // 白馬
    mb.box(0.06, 0.13, 0.06, 0.13, 0.17, 0, 0xe8e4dc, 0, { rz: -0.5 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mb.box(0.025, 0.12, 0.025, sx * 0.08, 0, sz * 0.03, 0xd0ccc4);
    mb.box(0.18, 0.05, 0.1, -0.01, 0.16, 0, color);
    mb.cyl(0.035, 0.04, 0.12, 0, 0.21, 0, 0xb8c0c8, 6);
    mb.sph(0.035, 0, 0.36, 0, 0xc8d0d8);
    mb.cyl(0.006, 0.006, 0.4, 0.04, 0.2, 0.05, 0x8a8a8a, 4, { rz: -0.9 });
    mb.box(0.06, 0.04, 0.005, 0.2, 0.42, 0.05, color);
    return mb.build();
  }
  function militia() {
    const mb = new MB();
    mb.cyl(0.04, 0.05, 0.14, 0, 0, 0, 0x7a6a4a, 6);
    mb.sph(0.035, 0, 0.17, 0, 0xa8a8a8);
    mb.cyl(0.006, 0.006, 0.34, 0.05, 0, 0, C.timber, 4);
    return mb.build();
  }
  function troll() {
    const mb = new MB();
    mb.ico(0.9, 0, 0.9, 0, 0x7f8a78, 1, { sy: 1.1 });
    mb.ico(0.45, 0.2, 1.95, 0.3, 0x8a9480, 1);
    mb.ico(0.35, -0.75, 0.5, 0.55, 0x7a8474, 0); mb.ico(0.35, 0.85, 0.55, 0.45, 0x7a8474, 0);
    mb.ico(0.06, 0.05, 2.0, 0.7, 0xffd040, 0, { glow: true }); mb.ico(0.06, 0.35, 2.0, 0.66, 0xffd040, 0, { glow: true });
    mb.cyl(0.12, 0.2, 1.6, 1.0, 0.2, -0.2, 0x6a5a48, 6, { rz: -0.4 });
    for (let k = 0; k < 6; k++) { const r = rng(k + 40); mb.ico(0.3 + r() * 0.3, (r() - 0.5) * 4, 0.1, (r() - 0.5) * 3, 0x8a8478, 0); }
    return mb.build();
  }
  function banditCamp() {
    const mb = new MB();
    for (const [x, z, c] of [[-0.6, -0.2, 0x7a3a3a], [0.6, 0.1, 0x5a4a3a], [0, 0.7, 0x6a3a3a]]) mb.cone(0.45, 0.6, x, 0, z, c, 4, { ry: x });
    mb.cyl(0.12, 0.14, 0.08, 0, 0, -0.1, C.stoneD, 7);
    mb.ico(0.1, 0, 0.12, -0.1, 0xff7a30, 0, { glow: true });
    mb.flag(-0.9, 0, 0.5, 0x2a2a2a, 0, 0.3, 0.8);
    for (const [x, z] of [[0.9, -0.6], [-0.3, -0.8], [0.3, 0.3]]) { mb.cyl(0.04, 0.05, 0.14, x, 0, z, 0x4a3a2a, 6); mb.sph(0.035, x, 0.17, z, 0x3a3030); }
    return mb.build();
  }
  // 竜：体・首・頭・尾（1つ）と、左右の翼（羽ばたき用に別）
  function dragonBody() {
    const mb = new MB();
    const body = 0x5a4a52, belly = 0xb88a5a, horn = 0xe8dcc0;
    mb.ico(0.9, 0, 0, 0, body, 1, { sx: 1.9, sy: 0.75, sz: 0.85 });
    mb.ico(0.5, 0.6, -0.25, 0, belly, 0, { sx: 1.8, sy: 0.6, sz: 0.8 });
    // 首と頭
    for (let k = 0; k < 4; k++) mb.ico(0.38 - k * 0.04, 1.6 + k * 0.4, 0.25 + k * 0.22, 0, body, 0);
    mb.ico(0.42, 3.4, 1.15, 0, body, 0, { sx: 1.5, sy: 0.75, sz: 0.85 });
    mb.box(0.5, 0.12, 0.3, 3.8, 0.95, 0, 0x4a3a42);
    mb.cone(0.08, 0.45, 3.2, 1.4, 0.2, horn, 5, { rz: 0.9 }); mb.cone(0.08, 0.45, 3.2, 1.4, -0.2, horn, 5, { rz: 0.9 });
    mb.ico(0.06, 3.65, 1.25, 0.25, 0xffb030, 0, { glow: true }); mb.ico(0.06, 3.65, 1.25, -0.25, 0xffb030, 0, { glow: true });
    // 尾
    for (let k = 0; k < 7; k++) mb.ico(0.42 - k * 0.05, -1.6 - k * 0.5, -0.1 - k * 0.06, 0, body, 0);
    mb.cone(0.25, 0.5, -5.2, -0.5, 0, 0x7a3a3a, 4, { rz: Math.PI / 2 });
    // 背びれ
    for (let k = 0; k < 6; k++) mb.cone(0.12, 0.35, 1.2 - k * 0.6, 0.55, 0, 0x7a3a3a, 4);
    // 脚
    for (const [x, z] of [[0.8, 0.5], [0.8, -0.5], [-0.8, 0.55], [-0.8, -0.55]]) mb.cyl(0.12, 0.16, 0.7, x, -0.9, z, body, 6);
    return mb.build();
  }
  function dragonWing() {
    const mb = new MB();
    // 付け根を原点に、+z へ広がる翼
    const g = new T.BufferGeometry();
    const p = [0, 0, 0, 1.2, 0.1, 3.6, -0.6, 0, 2.8, 0, 0, 0, -0.6, 0, 2.8, -1.6, 0, 1.6, 0, 0, 0, 1.2, 0.1, 3.6, 0.6, 0.2, 1.2];
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    mb.push(g, 0x6a3a48, new T.Matrix4());
    // 裏面
    const g2 = new T.BufferGeometry();
    const q = [];
    for (let k = 0; k < p.length; k += 9) q.push(p[k], p[k + 1], p[k + 2], p[k + 6], p[k + 7], p[k + 8], p[k + 3], p[k + 4], p[k + 5]);
    g2.setAttribute('position', new T.Float32BufferAttribute(q, 3));
    mb.push(g2, 0x8a4a58, new T.Matrix4());
    mb.cyl(0.06, 0.08, 3.8, 0, 0, 0, 0x4a3a42, 5, { rx: Math.PI / 2, rz: -0.3 });
    return mb.build();
  }
  function sheep() {
    const mb = new MB();
    mb.ico(0.14, 0, 0.14, 0, 0xf6f3ea, 0, { sx: 1.3 });
    mb.box(0.07, 0.07, 0.06, 0.17, 0.15, 0, 0x3a3430);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mb.box(0.025, 0.08, 0.025, sx * 0.07, 0, sz * 0.05, 0x3a3430);
    return mb.build().a;
  }
  function boat(sail) {
    const mb = new MB();
    mb.box(0.9, 0.18, 0.32, 0, 0, 0, 0x7a5a3a);
    mb.cyl(0.02, 0.02, 0.8, 0, 0.18, 0, C.woodD, 4);
    mb.box(0.02, 0.5, 0.4, 0.04, 0.38, 0, sail);
    return mb.build();
  }
  // 橋（板）
  function bridgeDeck(len, w) {
    const mb = new MB();
    mb.box(len, 0.08, w, 0, 0, 0, C.wood);
    for (const sz of [-1, 1]) {
      mb.box(len, 0.03, 0.03, 0, 0.2, sz * w / 2, C.woodD);
      for (let k = 0; k <= 4; k++) mb.box(0.04, 0.2, 0.04, -len / 2 + k * len / 4, 0.02, sz * w / 2, C.woodD);
    }
    return mb.build();
  }
  function stoneBridge(len, w) {
    const mb = new MB();
    mb.box(len, 0.12, w, 0, 0, 0, C.stone);
    for (const sz of [-1, 1]) mb.box(len, 0.1, 0.08, 0, 0.12, sz * (w / 2 - 0.04), C.stoneD);
    return mb.build();
  }
  function brokenBridge(len, w) {
    const mb = new MB();
    mb.box(len * 0.28, 0.08, w, -len * 0.36, 0, 0, C.woodD);
    mb.box(len * 0.22, 0.08, w, len * 0.39, 0, 0, C.woodD, 0, { rz: 0.25 });
    mb.box(len * 0.25, 0.06, w * 0.8, 0.05, -0.8, 0.1, C.woodD, 0.3, { rz: -0.6 });
    for (const sx of [-1, 1]) mb.cyl(0.08, 0.1, 2.6, sx * len / 2, -2.4, 0, C.woodD, 5);
    return mb.build();
  }

  const MODELS = { MB, C, rng, house, field, woodcut, market, bakery, weaver, smithy, tower, inn, chapel, hall,
    mason, garden, flowers, fountain, statue, windmillBase, windmillSails, guild, star, castle, scaffold, cityHouse, cityLand, STY,
    treePine, treeRound, wagon, person, knight, militia, troll, banditCamp, dragonBody, dragonWing, sheep, boat,
    bridgeDeck, stoneBridge, brokenBridge };
  root.RF3_MODELS = MODELS;
})(window);
