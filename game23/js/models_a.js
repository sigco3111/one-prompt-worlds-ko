// REALMFORGE I — TOWN ／ モデルの生成 その1：色・部品・自然物・家・小さな建物。
// どのモデルも戸口は南（+y）向きに作り、置くときに 90°単位で回す。
(function (root) {
  'use strict';
  const RF = root.RF, Vox = RF.Vox, EMIS = RF.EMIS, GLOW = RF.GLOW;
  const sh = RF.shade, mix = RF.mix, h3 = RF.hash3;

  const P = RF.PAL = {
    plaster: 0xeee3c8, plaster2: 0xe0cfa8, plaster3: 0xf3e9d6, timber: 0x6b4a30, timberD: 0x503723,
    thatch: 0xdbb75e, thatchD: 0xbd9742, tileR: 0xc9603f, tileR2: 0xb04b31, tileO: 0xdb8a40, slate: 0x627a9f, slateD: 0x4d6080,
    tileG: 0x5b9272, tileP: 0x7a5a9c, stone: 0xb5afa2, stone2: 0x9d978c, stoneD: 0x807b73, stoneL: 0xcbc6ba,
    wood: 0xab7b4b, wood2: 0x90643a, woodD: 0x6f4a2a, woodL: 0xc79a63, glass: 0x34516f, door: 0x5b3b22, iron: 0x3c3c44,
    gold: 0xe9c54f, dirt: 0xb69464, cloth: 0xeadfc6, red: 0xc94f4a, blue: 0x4f7fc7, green: 0x5aa456, yellow: 0xe5c653, white: 0xf3f0e7,
    leaf1: 0x4f9a3c, leaf2: 0x3f8636, leaf3: 0x63ad48, leafL: 0x86bd52, pine1: 0x2f6f45, pine2: 0x3d8251, water: 0x58b4d6, copper: 0xc77b4a
  };
  const speck = (c, amt, s) => (x, y, z) => sh(c, 1 + (h3(x, y, z, s | 0) - 0.5) * amt);
  const tiles = (c1, c2) => (x, y, z) => sh((z & 1) ? c1 : c2, 1 + (h3(x, y, z, 2) - 0.5) * 0.08);
  const stoneC = (c1, c2, s) => (x, y, z) => { const row = z >> 1, u = x + y + (row & 1) * 2; return ((u & 3) === 0 && (z & 1)) || h3(x >> 1, y >> 1, row, s | 0) < 0.2 ? c2 : c1; };
  const plankC = (c1, c2) => (x, y, z) => ((x + y) % 3 === 0 ? c2 : c1);
  const logC = (c1, c2) => (x, y, z) => (z & 1 ? c1 : c2);
  RF.COL = { speck, tiles, stoneC, plankC, logC };

  // 箱の面の上を指す：side=S/N/W/E、u=面に沿った位置
  function fp(b, side, u) {
    if (side === 'S') return [b.x0 + u, b.y1]; if (side === 'N') return [b.x0 + u, b.y0];
    if (side === 'W') return [b.x0, b.y0 + u]; return [b.x1, b.y0 + u];
  }
  function win(m, b, side, u, z, w, h, c) {
    for (let k = 0; k < w; k++) for (let j = 0; j < h; j++) { const p = fp(b, side, u + k); m.set(p[0], p[1], z + j, (c || P.glass) | EMIS); }
  }
  function door(m, b, side, u, w, h, c) {
    for (let k = 0; k < w; k++) for (let j = 0; j < h; j++) { const p = fp(b, side, u + k); m.set(p[0], p[1], j, c || P.door); }
  }
  // 木組み（柱と梁）の箱
  function timberBox(m, x0, y0, z0, x1, y1, z1, pl, tb, step) {
    m.box(x0, y0, z0, x1, y1, z1, pl);
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const ex = x === x0 || x === x1, ey = y === y0 || y === y1;
      if (!ex && !ey) continue;
      const u = ey ? x - x0 : y - y0, len = ey ? x1 - x0 : y1 - y0;
      if (z === z0 || z === z1 || (ex && ey) || u % step === 0 || u === len) m.set(x, y, z, tb);
    }
  }
  function barrel(m, x, y, z) { z = z || 0; m.cyl(x + 1, y + 1, 1.5, z, z + 2, (X, Y, Z) => (Z - z) === 1 ? P.woodD : P.wood); m.set(x, y, z + 2, P.wood2); }
  function crate(m, x, y, z, s) { s = s || 3; m.box(x, y, z, x + s - 1, y + s - 1, z + s - 1, (X, Y, Z) => (X === x || X === x + s - 1 || Y === y || Y === y + s - 1) && (Z === z || Z === z + s - 1) ? P.wood2 : P.woodL); }
  function sack(m, x, y, z, c) { m.box(x, y, z, x + 1, y + 1, z + 1, c || 0xd9c79a); m.set(x, y, z + 2, sh(c || 0xd9c79a, 0.85)); }
  function logpile(m, x, y, len, ax) {
    const put = (a, p, z, c) => ax === 'x' ? m.set(x + a, y + p, z, c) : m.set(x + p, y + a, z, c);
    for (let z = 0; z < 3; z++) for (let p = z; p < 5 - z; p++) for (let a = 0; a < len; a++) put(a, p, z, a === 0 || a === len - 1 ? P.woodL : ((p + z) & 1 ? P.wood2 : P.woodD));
  }
  function fence(m, x0, y0, x1, y1, c, gate) {
    c = c || P.wood2;
    for (let x = x0; x <= x1; x++) for (const y of [y0, y1]) { if (gate && y === y1 && Math.abs(x - (x0 + x1) / 2) < 2.5) continue; m.set(x, y, 1, c); if ((x - x0) % 4 === 0 || x === x1) { m.set(x, y, 0, c); m.set(x, y, 2, c); } }
    for (let y = y0; y <= y1; y++) for (const x of [x0, x1]) { m.set(x, y, 1, c); if ((y - y0) % 4 === 0 || y === y1) { m.set(x, y, 0, c); m.set(x, y, 2, c); } }
  }
  function flag(m, x, y, z0, h, c, dirX) {
    m.box(x, y, z0, x, y, z0 + h - 1, P.woodD);
    const d = dirX === undefined ? 1 : dirX;
    for (let k = 1; k <= 4; k++) for (let j = 0; j < (k < 3 ? 3 : 2); j++) m.set(x + k * d, y, z0 + h - 1 - j - (k > 3 ? 1 : 0), k & 1 ? c : sh(c, 0.88));
    m.set(x, y, z0 + h, P.gold);
  }
  function haystack(m, x, y) { m.blob(x + 2.5, y + 2.5, 1.2, 3, 3, 3.6, speck(0xdcbc58, 0.2, 4), 0, 0); }
  function chimney(m, x, y, z0, z1, c) { m.box(x, y, z0, x + 1, y + 1, z1, c || stoneC(P.stone2, P.stoneD, 7)); m.meta.smoke.push([x + 1, y + 1, z1 + 1]); }
  // 2色の縞の日よけ（柱つき）
  function awning(m, x0, y0, x1, y1, z, c1, c2) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m.set(x, y, z + (y1 - y > (y1 - y0) / 2 ? 1 : 0), ((x - x0) >> 1) & 1 ? c1 : c2);
    for (const [px, py] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) m.box(px, py, 0, px, py, z - 1 + (py === y0 ? 1 : 0), P.woodD);
  }
  RF.PART = { fp, win, door, timberBox, barrel, crate, sack, logpile, fence, flag, haystack, chimney, awning };

  const GEN = RF.GEN = {};

  // ───────── 自然物 ─────────
  GEN.tree = function (v) {
    v |= 0;
    const m = new Vox(16, 16, 26), r = RF.rng(v * 31 + 5);
    if (v === 4 || v === 5 || v === 6) {
      // 針葉樹：円すいを重ねる
      const tall = v === 6 ? 22 : v === 5 ? 19 : 17;
      m.box(7, 7, 0, 8, 8, 4, P.woodD);
      const tiers = v === 6 ? 4 : 3;
      for (let t = 0; t < tiers; t++) {
        const z0 = 3 + t * ((tall - 6) / tiers), rr = 5.6 - t * (4.2 / tiers), hh = (tall - 3) / tiers + 3;
        m.cone(8, 8, rr, z0 | 0, hh | 0, (x, y, z) => sh(h3(x >> 1, y >> 1, z, v) < 0.35 ? P.pine2 : P.pine1, 0.92 + (z - z0) * 0.02));
      }
      return m;
    }
    const big = v === 2, lightC = v === 3, fruit = v === 7;
    const R = big ? 6.6 : v === 3 ? 4.8 : 5.6, cz = big ? 13 : 11;
    m.box(7, 7, 0, 8, 8, cz - 3, P.woodD);
    if (big) { m.set(6, 7, 0, P.woodD); m.set(9, 8, 0, P.woodD); }
    const c1 = lightC ? P.leafL : P.leaf1, c2 = lightC ? P.leaf3 : P.leaf2, c3 = lightC ? 0xa6cf62 : P.leaf3;
    const col = (x, y, z) => {
      const n = h3(x >> 1, y >> 1, z >> 1, v + 11);
      let c = n < 0.3 ? c2 : n > 0.72 ? c3 : c1;
      c = sh(c, 0.86 + (z - cz + R) / (2 * R) * 0.3);
      if (fruit && h3(x, y, z, 77) < 0.06) c = h3(x, y, z, 78) < 0.5 ? 0xd9534a : 0xe58a3a;
      return c;
    };
    m.blob(8, 8, cz, R, R, R * 0.86, col, 0.5, v * 7 + 1);
    m.blob(8 + (r() - 0.5) * 4, 8 + (r() - 0.5) * 4, cz + 2.5, R * 0.62, R * 0.62, R * 0.58, col, 0.4, v * 7 + 2);
    if (big) m.blob(8 + (r() - 0.5) * 5, 8 + (r() - 0.5) * 5, cz - 2, R * 0.7, R * 0.7, R * 0.5, col, 0.4, v * 7 + 3);
    return m;
  };
  GEN.rock = function (v) {
    const m = new Vox(16, 16, 12), r = RF.rng(v * 17 + 3);
    const col = (x, y, z) => { const n = h3(x >> 1, y >> 1, z >> 1, v); return sh(n < 0.25 ? P.stone2 : n > 0.8 ? P.stoneL : P.stone, 0.9 + z * 0.02); };
    m.blob(8 + (r() - 0.5) * 2, 8 + (r() - 0.5) * 2, 1.5, 5.6, 5.2, 4.5, col, 0.5, v);
    m.blob(5 + r() * 2, 6 + r() * 3, 1, 3.2, 3.4, 3.6 + r() * 2, col, 0.4, v + 1);
    m.blob(10 + r() * 2, 9 + r() * 2, 1, 3, 2.8, 2.6 + r() * 3, col, 0.4, v + 2);
    for (let i = 0; i < 6; i++) { const x = 3 + (r() * 10) | 0, y = 3 + (r() * 10) | 0; for (let z = 10; z >= 0; z--) if (m.get(x, y, z)) { m.set(x, y, z, 0x7d9a58); break; } }
    return m;
  };
  GEN.ore = function (v) {
    const m = new Vox(16, 16, 12), r = RF.rng(v * 19 + 4);
    const col = (x, y, z) => { const n = h3(x, y, z, v + 40); return n < 0.2 ? 0xb8623a : n < 0.3 ? 0xd98a4a : sh(0x77706b, 0.9 + (h3(x >> 1, y >> 1, z >> 1, v) - 0.5) * 0.25); };
    m.blob(8, 8, 1.5, 5.8, 5.4, 4.8, col, 0.5, v);
    m.blob(6 + r() * 3, 6 + r() * 3, 2, 3.4, 3.2, 5.2, col, 0.4, v + 1);
    m.blob(10 + r() * 2, 10, 1, 2.8, 3, 3.5, col, 0.4, v + 2);
    return m;
  };
  GEN.crystal = function (v) {
    const m = new Vox(16, 16, 18), r = RF.rng(v * 23 + 6);
    m.blob(8, 8, 0.5, 5, 4.6, 2.2, (x, y, z) => sh(0x6f6a78, 0.9 + h3(x, y, z, v) * 0.2), 0.5, v);
    const shard = (cx, cy, hgt, rad, c) => {
      for (let z = 0; z < hgt; z++) {
        const rr = z > hgt - 4 ? rad * (hgt - z) / 4 : rad;
        m.cyl(cx + z * 0.12 * (cx - 8) / 3, cy + z * 0.12 * (cy - 8) / 3, Math.max(0.6, rr), z, z, sh(c, 0.82 + z / hgt * 0.45) | GLOW);
      }
    };
    const cs = [0x5fd8e8, 0x7fb8ff, 0xa58cf0];
    shard(8, 8, 13 + (r() * 3 | 0), 1.7, cs[v % 3]);
    shard(5 + r() * 1.5, 9 + r() * 2, 8 + (r() * 3 | 0), 1.3, cs[(v + 1) % 3]);
    shard(11, 6 + r() * 2, 7 + (r() * 3 | 0), 1.2, cs[(v + 2) % 3]);
    shard(10 + r(), 11, 5, 1.0, cs[v % 3]);
    m.meta.lights.push([8, 8, 6, 30, 1]);
    return m;
  };
  // 畑の作物（段階 1〜3）
  GEN.crop = function (st) {
    const m = new Vox(16, 16, 7);
    for (let y = 1; y < 16; y += 3) for (let x = 0; x < 16; x++) {
      const n = h3(x, y, 0, 9);
      if (st === 1) { if (n < 0.6) m.set(x, y, 0, 0x7fb85a); }
      else if (st === 2) { const hh = 2 + (n * 2 | 0); for (let z = 0; z < hh; z++) m.set(x, y + (n > 0.5 && z > 1 ? 1 : 0), z, z === hh - 1 ? 0x8cc762 : 0x5f9e48); }
      else { const hh = 3 + (n * 2 | 0); for (let z = 0; z < hh; z++) { const c = z >= hh - 2 ? (n < 0.5 ? 0xecc95a : 0xe0b647) : 0xc9a44a; m.set(x, y, z, c); if (z >= hh - 2 && n > 0.4) m.set(x, y + 1, z, sh(c, 0.94)); } }
    }
    return m;
  };

  // ───────── 家 ─────────
  const ROOFS = [P.tileR, P.tileO, P.slate, P.tileR2, P.tileG, P.slateD];
  GEN.house = function (lvl, v) {
    lvl |= 0; v |= 0;
    const r = RF.rng(lvl * 100 + v * 13 + 1);
    const ax = v % 2 ? 'y' : 'x';
    if (lvl === 1) {
      const m = new Vox(16, 16, 14);
      const b = { x0: 3, y0: 4 + (v % 3 === 0 ? 1 : 0), x1: 12, y1: 12 };
      const wc = v % 3 === 1 ? plankC(0x9c7446, 0x86603a) : plankC(P.wood, P.wood2);
      m.box(b.x0, b.y0, 0, b.x1, b.y1, 4, wc);
      for (const [x, y] of [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]]) m.box(x, y, 0, x, y, 4, P.woodD);
      door(m, b, 'S', 4, 2, 4);
      win(m, b, 'S', 7, 2, 1, 2); win(m, b, 'E', 3, 2, 2, 1); win(m, b, 'W', 4, 2, 2, 1);
      const th = speck(v % 2 ? P.thatchD : P.thatch, 0.16, v);
      m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1 + 1, 5, ax, th, { ov: 1, gc: wc });
      if (v % 3 === 0) barrel(m, 13, 11, 0); else if (v % 3 === 1) logpile(m, 0, 6, 4, 'y'); else { crate(m, 13, 10, 0, 2); m.set(1, 13, 0, 0x7fb85a); m.set(1, 13, 1, 0xd9534a); }
      m.meta.smoke.push([8, 8, 11, 1]);
      return m;
    }
    if (lvl === 2) {
      const m = new Vox(16, 16, 18);
      const b = { x0: 2, y0: 3, x1: 13, y1: 12 };
      m.box(b.x0, b.y0, 0, b.x1, b.y1, 0, stoneC(P.stone2, P.stoneD, v));
      timberBox(m, b.x0, b.y0, 1, b.x1, b.y1, 6, v % 3 === 2 ? P.plaster2 : P.plaster, P.timber, 4);
      door(m, b, 'S', 5, 2, 4);
      win(m, b, 'S', 1, 3, 2, 2); win(m, b, 'S', 9, 3, 2, 2); win(m, b, 'E', 4, 3, 2, 2); win(m, b, 'W', 4, 3, 2, 2); win(m, b, 'N', 3, 3, 2, 2); win(m, b, 'N', 8, 3, 2, 2);
      // 窓辺の花
      const fl = [0xd9534a, 0xe5c653, 0xe58ab8][v % 3];
      for (const u of [1, 2, 9, 10]) { m.set(b.x0 + u, b.y1 + 1, 2, u & 1 ? fl : 0x6aa84f); }
      const rc = v % 2 ? tiles(P.tileR, P.tileR2) : speck(P.thatch, 0.16, v);
      const top = m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1 + 1, 7, ax, rc, { ov: 1, gc: P.plaster });
      chimney(m, ax === 'x' ? 10 : 4, ax === 'x' ? 5 : 9, 7, top + 2);
      if (v % 3 === 0) barrel(m, 0, 12, 0); else if (v % 3 === 1) { m.set(14, 13, 0, 0x6aa84f); m.set(14, 14, 0, 0x6aa84f); m.set(15, 13, 0, 0x6aa84f); m.set(14, 13, 1, fl); m.set(15, 14, 0, fl); }
      return m;
    }
    if (lvl === 3) {
      const m = new Vox(16, 16, 26);
      const g = { x0: 2, y0: 3, x1: 13, y1: 12 }, u = { x0: 1, y0: 2, x1: 14, y1: 13 };
      if (v % 2) m.box(g.x0, g.y0, 0, g.x1, g.y1, 5, stoneC(P.stone, P.stone2, v)); else { m.box(g.x0, g.y0, 0, g.x1, g.y1, 0, P.stoneD); timberBox(m, g.x0, g.y0, 1, g.x1, g.y1, 5, P.plaster2, P.timberD, 5); }
      door(m, g, 'S', 5, 2, 4, P.door);
      win(m, g, 'S', 1, 2, 2, 2); win(m, g, 'S', 9, 2, 2, 2); win(m, g, 'E', 4, 2, 2, 2); win(m, g, 'W', 4, 2, 2, 2);
      timberBox(m, u.x0, u.y0, 6, u.x1, u.y1, 11, v % 3 === 1 ? P.plaster3 : P.plaster, P.timber, 3);
      for (const s of ['S', 'N']) { win(m, u, s, 2, 8, 2, 2); win(m, u, s, 6, 8, 2, 2); win(m, u, s, 10, 8, 2, 2); }
      for (const s of ['E', 'W']) { win(m, u, s, 2, 8, 2, 2); win(m, u, s, 8, 8, 2, 2); }
      const rc = ROOFS[v % 5], rf = tiles(rc, sh(rc, 0.86));
      const top = m.gable(u.x0 - 1, u.y0 - 1, u.x1 + 1, u.y1 + 1, 12, ax, rf, { ov: 1, gc: P.plaster, rise: 1.25 });
      chimney(m, ax === 'x' ? 3 : 10, ax === 'x' ? 9 : 4, 12, top + 2);
      // 屋根窓
      if (ax === 'x') { m.box(7, 13, 13, 8, 14, 15, P.plaster); m.set(7, 14, 14, P.glass | EMIS); m.set(8, 14, 14, P.glass | EMIS); m.box(6, 12, 16, 9, 14, 16, rf); }
      else { m.box(13, 7, 13, 14, 8, 15, P.plaster); m.set(14, 7, 14, P.glass | EMIS); m.set(14, 8, 14, P.glass | EMIS); m.box(12, 6, 16, 14, 9, 16, rf); }
      // 軒先の看板や樽
      if (v % 3 === 0) { m.box(4, 14, 5, 4, 14, 5, P.iron); m.box(3, 14, 3, 5, 14, 4, [P.red, P.blue, P.yellow][v % 3]); }
      if (v % 3 === 2) barrel(m, 0, 13, 0);
      return m;
    }
    // 石の館
    const m = new Vox(16, 16, 34);
    const g = { x0: 1, y0: 2, x1: 14, y1: 13 }, u = { x0: 0, y0: 1, x1: 15, y1: 14 };
    m.box(g.x0, g.y0, 0, g.x1, g.y1, 6, stoneC(P.stoneL, P.stone, v));
    door(m, g, 'S', 6, 2, 5, 0x4a2f1c); m.set(g.x0 + 5, g.y1, 5, P.stoneD); m.set(g.x0 + 8, g.y1, 5, P.stoneD);
    for (const s of ['S', 'N']) { win(m, g, s, 1, 2, 2, 3); win(m, g, s, 11, 2, 2, 3); }
    win(m, g, 'E', 3, 2, 2, 3); win(m, g, 'E', 7, 2, 2, 3); win(m, g, 'W', 3, 2, 2, 3); win(m, g, 'W', 7, 2, 2, 3);
    timberBox(m, u.x0, u.y0, 7, u.x1, u.y1, 12, P.plaster3, P.timberD, 3);
    timberBox(m, u.x0, u.y0, 13, u.x1, u.y1, 18, v % 2 ? P.plaster : P.plaster3, P.timberD, 5);
    for (const z of [9, 15]) for (const s of ['S', 'N', 'E', 'W']) { win(m, u, s, 2, z, 2, 2); win(m, u, s, 7, z, 2, 2); win(m, u, s, 11, z, 2, 2); }
    const rc = [P.slate, P.tileR2, P.slateD, P.tileP][v % 4], rf = tiles(rc, sh(rc, 0.85));
    const top = m.gable(u.x0, u.y0 - 1, u.x1, u.y1 + 1, 19, ax, rf, { ov: ax === 'x' ? 0 : 1, gc: P.plaster3, rise: 1.5 });
    chimney(m, 2, 4, 19, top + 2, stoneC(P.stone, P.stoneD, 3));
    chimney(m, 12, 10, 19, top + 1, stoneC(P.stone, P.stoneD, 4));
    if (v % 3 === 0) {
      // 角の小塔
      m.cyl(2, 13, 2.6, 7, 22, stoneC(P.stoneL, P.stone, 9)); m.cone(2, 13, 3.3, 23, 7, tiles(rc, sh(rc, 0.85)));
      m.set(1, 14, 16, P.glass | EMIS); m.set(1, 14, 17, P.glass | EMIS); m.set(1, 13, 30, P.gold);
    } else {
      // 張り出し窓と旗
      m.box(6, 15, 7, 9, 15, 11, P.plaster3); win(m, { x0: 6, y0: 15, x1: 9, y1: 15 }, 'S', 1, 8, 2, 3); m.box(5, 15, 12, 10, 15, 12, rf);
      const bc = [P.red, P.blue, P.green][v % 3];
      for (let z = 13; z <= 17; z++) m.set(13, 15, z, z === 13 ? sh(bc, 0.8) : bc);
    }
    if (ax === 'x') { m.box(7, 14, 20, 8, 15, 22, P.plaster3); m.set(7, 15, 21, P.glass | EMIS); m.set(8, 15, 21, P.glass | EMIS); m.box(6, 13, 23, 9, 15, 23, rf); }
    return m;
  };

  // ───────── 井戸・飾り・守り ─────────
  GEN.well = function () {
    const m = new Vox(16, 16, 13);
    m.ring(8, 8, 4.6, 2.9, 0, 3, stoneC(P.stone, P.stone2, 2));
    m.cyl(8, 8, 2.9, 0, 1, 0x3f8fbf);
    m.box(3, 7, 0, 3, 8, 8, P.woodD); m.box(12, 7, 0, 12, 8, 8, P.woodD);
    m.box(3, 7, 7, 12, 8, 7, P.wood2);
    m.gable(2, 5, 13, 10, 8, 'x', speck(P.tileR2, 0.1, 1), { ov: 0 });
    m.box(8, 8, 3, 8, 8, 6, 0xcbb894); m.box(7, 7, 2, 8, 8, 3, P.wood);
    return m;
  };
  GEN.lamp = function () {
    const m = new Vox(16, 16, 13);
    m.box(7, 7, 0, 8, 8, 0, P.stoneD); m.box(7, 7, 1, 7, 7, 8, P.iron);
    m.box(6, 6, 8, 8, 8, 8, P.iron); m.box(6, 6, 9, 8, 8, 10, 0xffd98a | GLOW); m.box(6, 6, 11, 8, 8, 11, P.iron); m.set(7, 7, 12, P.iron);
    m.meta.lights.push([7.5, 7.5, 9.5, 44, 0]);
    return m;
  };
  GEN.garden = function (v) {
    const m = new Vox(16, 16, 9), r = RF.rng(v * 5 + 2);
    const fls = [[0xd9534a, 0xf2efe6, 0xe5c653], [0xe58ab8, 0x9b7fd1, 0xf2efe6], [0xe5c653, 0xe58a3a, 0xd9534a]][v % 3];
    for (let y = 2; y <= 13; y++) for (let x = 2; x <= 13; x++) {
      const e = x === 2 || x === 13 || y === 2 || y === 13;
      if (e) { if (!((x === 7 || x === 8) && (y === 2 || y === 13)) ) { m.set(x, y, 0, 0x4d8a3e); m.set(x, y, 1, 0x5c9c49); } }
      else if (h3(x, y, v, 3) < 0.55) { m.set(x, y, 0, 0x5f9e48); if (h3(x, y, v, 4) < 0.7) m.set(x, y, 1, fls[(h3(x, y, v, 5) * 3) | 0]); }
    }
    if (v % 3 === 0) m.blob(8, 8, 3, 2.6, 2.6, 3.2, speck(0x4d8a3e, 0.2, 2), 0, 0);
    else if (v % 3 === 1) { m.box(7, 7, 0, 8, 8, 4, P.woodD); m.blob(8, 8, 6, 2.6, 2.6, 2.2, (x, y, z) => h3(x, y, z, 8) < 0.3 ? 0xe58ab8 : 0x5c9c49, 0, 0); }
    else { m.box(5, 7, 0, 5, 8, 4, P.woodL); m.box(10, 7, 0, 10, 8, 4, P.woodL); m.box(5, 7, 5, 10, 8, 5, P.woodL); for (let x = 5; x <= 10; x++) if (x & 1) m.set(x, 7, 6, 0xd9534a); else m.set(x, 8, 6, 0x5c9c49); }
    return m;
  };
  GEN.fountain = function () {
    const m = new Vox(16, 16, 13);
    m.cyl(8, 8, 7.2, 0, 0, P.stone2);
    m.ring(8, 8, 7.2, 5.6, 1, 2, stoneC(P.stoneL, P.stone, 2));
    m.cyl(8, 8, 5.6, 1, 1, P.water);
    m.cyl(8, 8, 1.6, 1, 6, P.stoneL);
    m.cyl(8, 8, 3.6, 7, 7, P.stone); m.ring(8, 8, 3.6, 2.6, 8, 8, P.stoneL); m.cyl(8, 8, 2.6, 8, 8, P.water);
    m.cyl(8, 8, 0.9, 8, 10, P.stoneL); m.set(7, 7, 11, 0xbfe6f5); m.set(8, 8, 11, 0xbfe6f5);
    m.meta.spray.push([8, 8, 12]);
    return m;
  };
  GEN.statue = function () {
    const m = new Vox(16, 16, 20), br = 0x5f9382, br2 = 0x4a7a6b;
    m.box(3, 3, 0, 12, 12, 0, P.stone2); m.box(4, 4, 1, 11, 11, 1, P.stone); m.box(5, 5, 2, 10, 10, 5, stoneC(P.stoneL, P.stone, 4));
    m.box(7, 11, 3, 8, 11, 4, P.gold);
    // 竜：胴・首・頭・翼・尾
    m.blob(8, 8, 8.5, 2.6, 3.2, 2.6, br, 0, 0);
    m.box(7, 9, 10, 8, 10, 14, br); m.box(7, 10, 14, 8, 12, 15, br); m.set(7, 13, 14, br2); m.set(8, 13, 14, br2);
    m.set(7, 11, 16, br2); m.set(8, 11, 16, br2); m.set(7, 12, 15, P.gold | GLOW);
    for (let k = 0; k < 5; k++) for (let j = 0; j <= 4 - k; j++) { m.set(5 - k, 7, 10 + j + k, br2); m.set(10 + k, 7, 10 + j + k, br2); }
    m.box(7, 4, 6, 8, 5, 7, br); m.set(8, 3, 6, br2); m.set(9, 3, 6, br2);
    return m;
  };
  GEN.wall = function (mask) {
    mask |= 0;
    const m = new Vox(16, 16, 12), st = stoneC(P.stone, P.stone2, 3);
    m.box(5, 5, 0, 10, 10, 8, st);
    if (mask & 1) m.box(5, 0, 0, 10, 4, 8, st);
    if (mask & 2) m.box(11, 5, 0, 15, 10, 8, st);
    if (mask & 4) m.box(5, 11, 0, 10, 15, 8, st);
    if (mask & 8) m.box(0, 5, 0, 4, 10, 8, st);
    const g = (x, y) => (x < 0 || y < 0 || x > 15 || y > 15) ? 1 : m.get(x, y, 7);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (!m.get(x, y, 7)) continue;
      const e = !g(x - 1, y) || !g(x + 1, y) || !g(x, y - 1) || !g(x, y + 1);
      if (e) { m.set(x, y, 9, P.stone2); if (((x + y) >> 1) & 1) m.set(x, y, 10, P.stoneL); }
      else m.set(x, y, 8, P.stoneD);
    }
    return m;
  };
  GEN.tower = function (v) {
    const m = new Vox(16, 16, 32), st = stoneC(P.stone, P.stone2, 5);
    m.cyl(8, 8, 7, 0, 1, P.stone2);
    m.cyl(8, 8, 6.2, 2, 15, st);
    m.cyl(8, 8, 7.2, 16, 18, stoneC(P.stoneL, P.stone, 6));
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const dd = Math.hypot(x + 0.5 - 8, y + 0.5 - 8);
      if (dd <= 7.2 && dd > 5.6) { const a = Math.atan2(y + 0.5 - 8, x + 0.5 - 8); if (Math.floor((a + Math.PI) / (Math.PI / 6)) & 1) { m.set(x, y, 19, P.stoneL); m.set(x, y, 20, P.stoneL); } else m.set(x, y, 19, P.stone); }
    }
    const rc = v ? P.tileR2 : P.slate;
    m.cone(8, 8, 5.4, 19, 9, tiles(rc, sh(rc, 0.85)));
    m.box(7, 7, 27, 7, 7, 30, P.woodD); m.box(8, 7, 29, 10, 7, 30, v ? P.blue : P.red); m.set(11, 7, 30, v ? P.blue : P.red);
    for (const [x, y] of [[8, 14], [8, 1], [1, 8], [14, 8]]) { m.set(x, y, 8, 0x22262e); m.set(x, y, 9, 0x22262e); m.set(x, y, 10, 0x22262e); }
    m.set(7, 14, 13, P.glass | EMIS); m.set(8, 14, 13, P.glass | EMIS); m.set(14, 7, 13, P.glass | EMIS); m.set(1, 8, 13, P.glass | EMIS);
    return m;
  };
  GEN.gate = function () {
    const m = new Vox(16, 16, 20), st = stoneC(P.stone, P.stone2, 8);
    m.box(0, 3, 0, 4, 12, 12, st); m.box(11, 3, 0, 15, 12, 12, st);
    m.box(5, 3, 8, 10, 12, 12, st);
    for (const y of [3, 12]) { m.set(5, y, 7, P.stone2); m.set(10, y, 7, P.stone2); m.set(5, y, 6, P.stone2); m.set(10, y, 6, P.stone2); }
    for (let x = 5; x <= 10; x++) if (x & 1) { m.set(x, 4, 7, P.iron); m.set(x, 4, 6, P.iron); }
    for (let y = 3; y <= 12; y++) for (let x = 0; x <= 15; x++) {
      const e = y === 3 || y === 12 || x === 0 || x === 15;
      if (e) { m.set(x, y, 13, P.stone2); if (((x + y) >> 1) & 1) m.set(x, y, 14, P.stoneL); } else m.set(x, y, 12, P.stoneD);
    }
    m.box(1, 5, 13, 3, 10, 15, st); m.hip(0, 4, 4, 11, 16, tiles(P.slate, P.slateD));
    m.box(12, 5, 13, 14, 10, 15, st); m.hip(11, 4, 15, 11, 16, tiles(P.slate, P.slateD));
    m.box(7, 13, 9, 8, 13, 11, P.red); m.set(7, 13, 8, P.gold); m.set(8, 13, 8, P.gold);
    m.set(4, 13, 6, 0xffd98a | GLOW); m.set(11, 13, 6, 0xffd98a | GLOW);
    m.meta.lights.push([8, 14, 6, 34, 0]);
    return m;
  };
  // 橋（rot 0 = 南北に渡る）
  GEN.bridge = function () {
    const m = new Vox(16, 16, 7);
    m.box(2, 0, 1, 13, 15, 1, plankC(P.wood, P.wood2));
    for (const x of [2, 13]) { for (let y = 0; y < 16; y++) { m.set(x, y, 3, P.woodD); if (y % 5 === 0 || y === 15) { m.set(x, y, 2, P.woodD); m.set(x, y, 0, P.woodD); m.set(x, y, 4, P.woodD); } } }
    for (const y of [3, 12]) { m.box(3, y, 0, 3, y, 0, P.woodD); m.box(12, y, 0, 12, y, 0, P.woodD); }
    return m;
  };
  // 建設中の足場
  GEN.site = function (size) {
    const n = size * 16, m = new Vox(n, n, 10);
    for (const [x, y] of [[1, 1], [n - 2, 1], [1, n - 2], [n - 2, n - 2]]) m.box(x, y, 0, x, y, 8, P.woodL);
    for (const z of [4, 8]) { m.box(1, 1, z, n - 2, 1, z, P.wood2); m.box(1, n - 2, z, n - 2, n - 2, z, P.wood2); m.box(1, 1, z, 1, n - 2, z, P.wood2); m.box(n - 2, 1, z, n - 2, n - 2, z, P.wood2); }
    for (let i = 0; i < size * 3; i++) { const x = 3 + ((h3(i, 1, 0, 2) * (n - 8)) | 0), y = 3 + ((h3(i, 2, 0, 2) * (n - 8)) | 0); m.box(x, y, 0, x + 1, y + 2, 0, i & 1 ? P.woodL : P.stone); }
    return m;
  };
})(typeof window !== 'undefined' ? window : globalThis);
