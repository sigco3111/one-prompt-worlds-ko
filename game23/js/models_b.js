// REALMFORGE I — TOWN ／ モデルの生成 その2：工房・暮らしの建物・名所・広場。
(function (root) {
  'use strict';
  const RF = root.RF, Vox = RF.Vox, EMIS = RF.EMIS, GLOW = RF.GLOW, P = RF.PAL, GEN = RF.GEN;
  const sh = RF.shade, h3 = RF.hash3;
  const { speck, tiles, stoneC, plankC, logC } = RF.COL;
  const { win, door, timberBox, barrel, crate, sack, logpile, fence, flag, haystack, chimney, awning } = RF.PART;

  // ───────── 資材 ─────────
  GEN.woodcutter = function () {
    const m = new Vox(32, 32, 16), b = { x0: 9, y0: 5, x1: 22, y1: 15 }, lc = logC(0x8a5f38, 0x6f4a2a);
    m.box(b.x0, b.y0, 0, b.x1, b.y1, 5, lc);
    for (let z = 0; z <= 5; z += 2) for (const [x, y] of [[b.x0 - 1, b.y0], [b.x1 + 1, b.y0], [b.x0 - 1, b.y1], [b.x1 + 1, b.y1]]) m.set(x, y, z, P.woodL);
    door(m, b, 'S', 6, 2, 4); win(m, b, 'S', 2, 2, 2, 2); win(m, b, 'S', 10, 2, 2, 2); win(m, b, 'E', 4, 2, 2, 2); win(m, b, 'W', 4, 2, 2, 2);
    const top = m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1 + 1, 6, 'x', plankC(0x73543a, 0x5f452e), { ov: 1, gc: lc });
    chimney(m, 18, 8, 6, top + 2);
    logpile(m, 3, 19, 9, 'x'); logpile(m, 20, 21, 8, 'x');
    m.cyl(15.5, 24.5, 1.7, 0, 1, (x, y, z) => z ? P.woodL : P.woodD); m.set(15, 24, 2, P.woodD); m.set(15, 24, 3, 0xc9cdd3); m.set(16, 24, 3, 0xc9cdd3);
    m.box(4, 27, 0, 13, 28, 1, (x, y, z) => x === 4 || x === 13 ? P.woodL : P.woodD);
    m.set(26, 16, 0, P.woodL); m.set(27, 17, 0, P.woodL); m.set(25, 18, 0, P.woodL);
    return m;
  };
  GEN.store = function () {
    const m = new Vox(32, 32, 24), b = { x0: 4, y0: 5, x1: 27, y1: 22 };
    m.box(b.x0, b.y0, 0, b.x1, b.y1, 0, P.stoneD);
    timberBox(m, b.x0, b.y0, 1, b.x1, b.y1, 8, plankC(0xb48555, 0x9c7145), P.timberD, 6);
    for (let x = 12; x <= 19; x++) for (let z = 0; z <= 6; z++) m.set(x, b.y1, z, (x === 15 || x === 16) ? 0x3a271a : (z === 3 ? P.iron : 0x5b3b22));
    win(m, b, 'S', 3, 4, 2, 2); win(m, b, 'S', 19, 4, 2, 2); win(m, b, 'E', 8, 4, 2, 2); win(m, b, 'W', 8, 4, 2, 2);
    m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1 + 1, 9, 'x', tiles(0x9c5038, 0x874330), { ov: 1, gc: plankC(0xb48555, 0x9c7145) });
    // 妻のつり上げ梁
    m.box(28, 13, 12, 30, 14, 12, P.woodD); m.set(30, 13, 11, 0xcbb894); m.set(30, 13, 10, 0xcbb894); crate(m, 29, 12, 0, 3);
    crate(m, 5, 24, 0, 3); crate(m, 8, 25, 0, 3); crate(m, 6, 24, 3, 2); barrel(m, 22, 24, 0); barrel(m, 25, 25, 0); sack(m, 1, 20, 0); sack(m, 1, 23, 0); sack(m, 28, 22, 0);
    m.box(12, 23, 0, 19, 24, 0, plankC(P.woodL, P.wood));
    return m;
  };
  GEN.quarry = function () {
    const m = new Vox(32, 32, 18);
    const rc = (x, y, z) => { const n = h3(x >> 1, y >> 1, z >> 1, 4); return sh(n < 0.3 ? P.stone2 : n > 0.75 ? P.stoneL : P.stone, 0.94 + z * 0.015); };
    m.box(2, 2, 0, 29, 13, 1, rc); m.box(4, 2, 2, 29, 10, 3, rc); m.box(10, 2, 4, 29, 8, 5, rc); m.box(17, 2, 6, 29, 5, 8, rc); m.box(23, 2, 9, 29, 3, 10, rc);
    for (let x = 4; x < 28; x += 4) m.set(x, 13, 1, P.stoneD);
    const blk = (x, y, z, w, d, h) => m.box(x, y, z, x + w - 1, y + d - 1, z + h - 1, (X, Y, Z) => (X === x || Y === y) && Z === z ? P.stone : P.stoneL);
    blk(4, 17, 0, 4, 3, 3); blk(9, 18, 0, 4, 3, 2); blk(5, 21, 0, 3, 3, 2); blk(5, 17, 3, 3, 2, 2);
    // 起重機
    for (let z = 0; z <= 13; z++) { m.set(20 + (z / 4.4 | 0), 17, z, P.woodD); m.set(26 - (z / 4.4 | 0), 17, z, P.woodD); }
    m.box(23, 17, 13, 23, 25, 13, P.wood2); m.box(23, 25, 5, 23, 25, 12, 0xcbb894); blk(22, 24, 3, 3, 3, 2);
    m.box(22, 16, 8, 24, 16, 8, P.wood2);
    // 道具小屋
    for (const [x, y] of [[25, 24], [30, 24], [25, 29], [30, 29]]) m.box(x, y, 0, x, y, 4, P.woodD);
    m.box(24, 23, 5, 31, 30, 5, plankC(0x73543a, 0x5f452e)); m.box(24, 23, 6, 31, 26, 6, plankC(0x73543a, 0x5f452e));
    m.box(11, 25, 1, 16, 28, 2, P.wood); m.box(12, 26, 3, 15, 27, 3, P.stoneL); for (const [x, y] of [[11, 25], [16, 25], [11, 28], [16, 28]]) m.set(x, y, 0, P.iron);
    return m;
  };
  // 製材所。ws=水車をつける側（-1=なし、0南 1西 2北 3東）、fr=水車のこま
  GEN.sawmill = function (ws, fr) {
    const m = new Vox(32, 32, 18);
    for (const [x, y] of [[6, 8], [25, 8], [6, 22], [25, 22], [15, 8], [15, 22]]) m.box(x, y, 0, x + 1, y + 1, 7, P.woodD);
    m.gable(4, 6, 27, 24, 8, 'x', plankC(0x7d5c3d, 0x694b31), { ov: 0, run: 2 });
    m.box(10, 13, 0, 21, 17, 2, plankC(P.wood, P.wood2));
    m.box(8, 14, 3, 23, 15, 4, (x, y, z) => x === 8 || x === 23 ? P.woodL : P.woodD);
    m.box(16, 13, 3, 16, 17, 7, 0xc9cdd3);
    const stack = (x, y, n) => { for (let z = 0; z < n; z++) m.box(x, y, z, x + 6, y + 3, z, (X, Y, Z) => (Y - y + Z) & 1 ? P.woodL : 0xd9ad74); };
    stack(3, 26, 3); stack(21, 26, 4); stack(12, 27, 2);
    for (let i = 0; i < 14; i++) m.set(8 + (h3(i, 0, 0, 3) * 16 | 0), 10 + (h3(i, 1, 0, 3) * 10 | 0), 0, 0xe3c896);
    if (ws >= 0) {
      // 水車：x–z 面に立つ輪を作り、向きを合わせて貼る
      const w = new Vox(14, 3, 14), a0 = (fr | 0) * Math.PI / 16;
      for (let z = 0; z < 14; z++) for (let x = 0; x < 14; x++) {
        const dx = x + 0.5 - 7, dz = z + 0.5 - 7, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx) - a0;
        const spoke = Math.abs(Math.sin(a * 2)) < 0.2 / Math.max(1, r) * 2.2;
        if (r <= 6.9 && r > 5.3) { w.set(x, 1, z, P.woodD); if (Math.abs(Math.sin(a * 4)) < 0.38) { w.set(x, 0, z, P.wood); w.set(x, 2, z, P.wood); } }
        else if (r <= 5.3 && spoke) w.set(x, 1, z, P.wood2);
        if (r < 1.3) { w.set(x, 0, z, P.iron); w.set(x, 1, z, P.iron); w.set(x, 2, z, P.iron); }
      }
      const pos = [[9, 28], [1, 9], [9, 1], [28, 9]][ws];
      const tmp = new Vox(32, 32, 14); tmp.stamp(w, pos[0], pos[1], 0, ws);
      // 輪の下 2 段は水に沈める
      for (let z = 2; z < 14; z++) for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const c = tmp.get(x, y, z); if (c) m.set(x, y, z - 2, c); }
    }
    return m;
  };
  GEN.mine = function () {
    const m = new Vox(32, 32, 20);
    const rc = (x, y, z) => { const n = h3(x >> 1, y >> 1, z >> 1, 6); return sh(n < 0.3 ? 0x7d756c : n > 0.78 ? 0xa39a8c : 0x8f877b, 0.9 + z * 0.02); };
    m.blob(16, 11, 2, 13.5, 10, 11.5, rc, 0.3, 5);
    for (let i = 0; i < 10; i++) { const x = 5 + (h3(i, 0, 0, 8) * 22 | 0), y = 3 + (h3(i, 1, 0, 8) * 14 | 0); for (let z = 16; z >= 2; z--) if (m.get(x, y, z)) { m.set(x, y, z, i & 1 ? 0xb8623a : 0x6f8f52); break; } }
    m.box(12, 17, 0, 19, 22, 7, 0x1d1917);
    m.box(11, 21, 0, 11, 22, 8, P.woodD); m.box(20, 21, 0, 20, 22, 8, P.woodD); m.box(10, 21, 8, 21, 22, 9, P.wood2);
    for (let y = 22; y < 32; y++) { if (y & 1) m.box(13, y, 0, 18, y, 0, P.woodD); else { m.set(14, y, 0, P.iron); m.set(17, y, 0, P.iron); } }
    m.box(13, 25, 1, 18, 28, 3, (x, y, z) => (x === 13 || x === 18 || y === 25 || y === 28) ? 0x5c5c66 : (z === 3 ? (h3(x, y, 0, 2) < 0.5 ? 0xb8623a : 0x77706b) : 0x44444c));
    m.set(13, 25, 0, P.iron); m.set(18, 25, 0, P.iron); m.set(13, 28, 0, P.iron); m.set(18, 28, 0, P.iron);
    m.box(9, 22, 0, 9, 22, 6, P.woodD); m.set(9, 23, 6, 0xffc86a | GLOW);
    m.blob(25, 26, 0.5, 3.2, 3, 2.4, (x, y, z) => h3(x, y, z, 3) < 0.4 ? 0xb8623a : 0x77706b, 0.4, 2);
    m.meta.lights.push([10, 23, 5, 30, 0]);
    return m;
  };
  GEN.smithy = function () {
    const m = new Vox(32, 32, 26), b = { x0: 6, y0: 5, x1: 22, y1: 18 }, st = stoneC(0x8f8a82, 0x77726b, 4);
    m.box(b.x0, b.y0, 0, b.x1, b.y1, 7, st);
    door(m, b, 'S', 2, 2, 5); win(m, b, 'W', 5, 3, 2, 2); win(m, b, 'N', 4, 3, 2, 2); win(m, b, 'N', 10, 3, 2, 2);
    for (let x = 14; x <= 19; x++) for (let z = 1; z <= 4; z++) m.set(x, b.y1, z, (z < 3 ? 0xff7a2a : 0xffc24a) | GLOW);
    for (let x = 13; x <= 20; x++) m.set(x, b.y1, 5, P.stoneD);
    const top = m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1 + 1, 8, 'x', tiles(P.slateD, 0x425470), { ov: 1, gc: st });
    m.box(17, 7, 8, 21, 11, top + 6, stoneC(0x7d7870, 0x66625c, 5)); m.box(16, 6, top + 6, 22, 12, top + 6, P.stoneD);
    m.meta.smoke.push([19, 9, top + 8, 2]); m.meta.smoke.push([20, 10, top + 8, 2]);
    for (const [x, y] of [[12, 24], [21, 24]]) m.box(x, y, 0, x, y, 6, P.woodD);
    m.box(11, 19, 7, 22, 22, 7, plankC(0x73543a, 0x5f452e)); m.box(11, 23, 6, 22, 25, 6, plankC(0x73543a, 0x5f452e));
    m.box(16, 21, 0, 17, 22, 1, P.woodD); m.box(15, 21, 2, 18, 22, 2, 0x4a4a54); m.box(16, 21, 3, 17, 22, 3, 0x5c5c68);
    m.box(7, 22, 0, 10, 24, 1, P.wood2); m.box(8, 23, 1, 9, 23, 1, P.water);
    m.blob(27, 23, 0.5, 3, 3, 2.2, (x, y, z) => sh(0x2e2c30, 0.9 + h3(x, y, z, 2) * 0.3), 0.4, 3);
    m.box(25, 8, 0, 28, 9, 3, P.woodD); m.set(25, 10, 2, 0xc9cdd3); m.set(27, 10, 3, 0xc9cdd3); m.set(28, 10, 1, 0xc9cdd3);
    m.meta.lights.push([16.5, 21, 3, 40, 2]);
    return m;
  };
  GEN.pasture = function () {
    const m = new Vox(32, 32, 12);
    fence(m, 1, 1, 30, 30, P.wood2, true);
    for (const [x, y] of [[3, 3], [12, 3], [3, 9], [12, 9]]) m.box(x, y, 0, x, y, 5, P.woodD);
    m.box(2, 2, 6, 13, 10, 6, speck(P.thatch, 0.15, 2)); m.box(2, 2, 7, 13, 6, 7, speck(P.thatch, 0.15, 3)); m.box(4, 4, 0, 11, 6, 0, 0xdcbc58);
    m.box(18, 4, 0, 24, 5, 1, P.wood2); m.box(19, 4, 1, 23, 5, 1, P.water);
    haystack(m, 24, 8);
    const sheep = (x, y, f, s) => {
      const w = s ? 2 : 3;
      m.box(x, y, 1, x + w, y + 2, 1 + (s ? 1 : 2), (X, Y, Z) => h3(X, Y, Z, 4) < 0.25 ? 0xe2ddd0 : 0xf3f0e7);
      const hx = f ? x - 1 : x + w + 1; m.box(hx, y + 1, 2, hx, y + 1, 3, 0x3c3836); m.set(hx, y + 1, s ? 2 : 3, 0x3c3836);
      m.set(x, y, 0, 0x3c3836); m.set(x + w, y, 0, 0x3c3836); m.set(x, y + 2, 0, 0x3c3836); m.set(x + w, y + 2, 0, 0x3c3836);
    };
    sheep(6, 17, false); sheep(19, 14, true); sheep(20, 23, false); sheep(11, 24, true, true); sheep(14, 12, false, true);
    for (let i = 0; i < 30; i++) { const x = 3 + (h3(i, 0, 0, 6) * 26 | 0), y = 3 + (h3(i, 1, 0, 6) * 26 | 0); if (!m.get(x, y, 0) && !m.get(x, y, 1)) m.set(x, y, 0, i % 5 === 0 ? 0xf2efe6 : 0x6fae4e); }
    return m;
  };
  GEN.weaver = function () {
    const m = new Vox(32, 32, 22), b = { x0: 4, y0: 5, x1: 18, y1: 18 };
    m.box(b.x0, b.y0, 0, b.x1, b.y1, 0, P.stoneD);
    timberBox(m, b.x0, b.y0, 1, b.x1, b.y1, 7, P.plaster3, P.timber, 4);
    door(m, b, 'S', 6, 2, 4); win(m, b, 'S', 2, 3, 2, 2); win(m, b, 'S', 11, 3, 2, 2); win(m, b, 'E', 5, 3, 2, 2); win(m, b, 'W', 5, 3, 2, 2); win(m, b, 'N', 6, 3, 2, 2);
    const top = m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1 + 1, 8, 'y', tiles(P.tileG, 0x4c7c60), { ov: 1, gc: P.plaster3 });
    chimney(m, 6, 8, 8, top + 1);
    const line = (x, y0, y1, cols) => {
      m.box(x, y0, 0, x, y0, 8, P.woodD); m.box(x, y1, 0, x, y1, 8, P.woodD);
      for (let y = y0 + 1; y < y1; y++) { m.set(x, y, 8, 0xcbb894); const k = ((y - y0 - 1) / 4) | 0, c = cols[k % cols.length]; if ((y - y0 - 1) % 4 !== 3) for (let z = 3; z <= 7; z++) m.set(x, y, z, z === 3 ? sh(c, 0.85) : c); }
    };
    line(23, 5, 26, [P.red, P.blue, P.yellow, P.white, P.green]); line(28, 9, 22, [P.white, 0x9b7fd1, P.red]);
    const vat = (x, y, c) => { m.ring(x, y, 2.4, 1.5, 0, 2, P.wood2); m.cyl(x, y, 1.5, 0, 1, c); };
    vat(7, 24, 0x3f55a8); vat(13, 25, 0xb8443c); vat(8, 29, 0xd9b23c);
    m.blob(16, 29, 0.5, 2, 2, 1.8, 0xf3f0e7, 0, 0);
    return m;
  };
  GEN.trade = function () {
    const m = new Vox(32, 32, 22);
    m.box(4, 5, 0, 27, 18, 0, plankC(P.woodL, P.wood));
    for (const [x, y] of [[4, 5], [27, 5], [4, 18], [27, 18], [15, 5], [15, 18]]) m.box(x, y, 1, x, y, 8, P.woodD);
    m.gable(3, 4, 28, 19, 9, 'x', (x, y, z) => ((x >> 1) & 1) ? P.blue : P.white, { ov: 0, run: 2 });
    crate(m, 6, 7, 1, 4); crate(m, 11, 7, 1, 3); crate(m, 7, 8, 5, 2); barrel(m, 20, 7, 1); barrel(m, 23, 8, 1); barrel(m, 21, 7, 4);
    sack(m, 7, 14, 1); sack(m, 10, 15, 1); sack(m, 8, 14, 3, 0xcdb88a); crate(m, 21, 13, 1, 3);
    m.box(15, 23, 0, 16, 23, 6, P.woodD); m.box(11, 23, 6, 20, 23, 6, P.wood2);
    for (const x of [11, 20]) { m.set(x, 23, 5, 0xcbb894); m.set(x, 23, 4, 0xcbb894); m.box(x - 1, 22, 3, x + 1, 24, 3, P.gold); }
    flag(m, 2, 27, 0, 14, P.blue); flag(m, 29, 27, 0, 14, P.yellow, -1);
    m.box(21, 26, 1, 27, 29, 2, P.wood); m.box(22, 27, 3, 26, 28, 3, 0xd9c79a); for (const [x, y] of [[21, 25], [27, 25], [21, 30], [27, 30]]) { m.set(x, y, 0, P.iron); m.set(x, y, 1, P.iron); }
    m.set(8, 24, 0, P.gold); m.set(9, 25, 0, P.gold);
    return m;
  };

  // ───────── 食べもの ─────────
  GEN.fisher = function () {
    const m = new Vox(32, 32, 16), b = { x0: 8, y0: 4, x1: 21, y1: 13 }, wc = plankC(0x8f7f6b, 0x7b6c5a);
    m.box(5, 14, 0, 26, 27, 0, plankC(0xa88d6b, 0x927858));
    m.box(b.x0, b.y0, 0, b.x1, b.y1, 5, wc);
    door(m, b, 'S', 6, 2, 4); win(m, b, 'S', 2, 2, 2, 2); win(m, b, 'S', 10, 2, 2, 2); win(m, b, 'E', 4, 2, 2, 2); win(m, b, 'W', 4, 2, 2, 2);
    m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1 + 1, 6, 'x', tiles(0x5f8097, 0x527086), { ov: 1, gc: wc });
    m.box(6, 17, 1, 6, 17, 6, P.woodD); m.box(6, 26, 1, 6, 26, 6, P.woodD);
    for (let y = 18; y < 26; y++) { m.set(6, y, 6, 0xcbb894); if (y & 1) { m.set(6, y, 5, 0xb9c6d2); m.set(6, y, 4, 0x9fb0c0); m.set(6, y, 3, 0xb9c6d2); } }
    m.box(25, 16, 1, 25, 16, 5, P.woodD); m.box(25, 22, 1, 25, 22, 5, P.woodD);
    for (let y = 16; y <= 22; y++) for (let z = 2; z <= 5; z++) if ((y + z) & 1) m.set(25, y, z, 0x4a4f52);
    barrel(m, 22, 14, 1); crate(m, 10, 15, 1, 3);
    m.blob(16, 22.5, 1.2, 5, 2.4, 2.4, (x, y, z) => z > 2 ? 0x7a5a3c : P.wood, 0, 0); m.box(12, 22, 3, 20, 22, 3, P.woodD);
    m.set(22, 25, 1, P.red); m.set(22, 25, 2, P.white); m.set(21, 24, 1, P.white);
    return m;
  };
  GEN.farm = function () {
    const m = new Vox(32, 32, 18), b = { x0: 4, y0: 5, x1: 17, y1: 14 };
    fence(m, 1, 1, 30, 30, P.wood2, true);
    m.box(b.x0, b.y0, 0, b.x1, b.y1, 0, P.stoneD);
    timberBox(m, b.x0, b.y0, 1, b.x1, b.y1, 5, P.plaster, P.timber, 4);
    door(m, b, 'S', 6, 2, 4); win(m, b, 'S', 2, 3, 2, 2); win(m, b, 'S', 10, 3, 2, 2); win(m, b, 'W', 4, 3, 2, 2); win(m, b, 'N', 5, 3, 2, 2);
    const top = m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1 + 1, 6, 'x', speck(P.thatch, 0.16, 2), { ov: 1, gc: P.plaster });
    chimney(m, 6, 8, 6, top + 2);
    const s = { x0: 20, y0: 5, x1: 28, y1: 13 }, sc = plankC(0xa0573c, 0x8a4831);
    m.box(s.x0, s.y0, 0, s.x1, s.y1, 5, sc); for (let x = 23; x <= 25; x++) for (let z = 0; z <= 4; z++) m.set(x, s.y1, z, 0x3a271a);
    m.gable(s.x0 - 1, s.y0 - 1, s.x1 + 1, s.y1 + 1, 6, 'y', speck(P.thatchD, 0.16, 3), { ov: 1, gc: sc });
    haystack(m, 21, 18); haystack(m, 25, 22);
    m.box(6, 20, 1, 12, 23, 2, P.wood); m.box(7, 21, 3, 11, 22, 3, 0xdcbc58); for (const [x, y] of [[6, 19], [12, 19], [6, 24], [12, 24]]) { m.set(x, y, 0, P.iron); m.set(x, y, 1, P.iron); } m.box(13, 21, 2, 15, 21, 2, P.woodD);
    for (const [x, y] of [[17, 26], [19, 27], [16, 28]]) { m.box(x, y, 0, x + 1, y + 1, 0, 0xe58a3a); m.set(x, y, 1, 0xe58a3a); }
    m.box(4, 27, 0, 4, 27, 5, P.woodD); m.box(3, 27, 4, 5, 27, 4, 0xcbb894); m.set(4, 27, 6, 0xdcbc58);
    return m;
  };
  // 風車。fr=羽根のこま（0〜5 で 90°）
  GEN.windmill = function (fr) {
    const m = new Vox(32, 32, 36), cx = 16, cy = 14;
    for (let z = 0; z <= 19; z++) {
      const r = 7.6 - z * 0.13;
      m.cyl(cx, cy, r, z, z, z < 5 ? stoneC(P.stone, P.stone2, 2) : (z === 5 || z === 12 || z === 19) ? P.timber : (x, y, Z) => (Math.floor(Math.atan2(y + 0.5 - cy, x + 0.5 - cx) * 2.55 + 20) % 4 === 0 ? P.timber : P.plaster3));
    }
    for (let z = 0; z <= 4; z++) { m.set(15, 21, z, P.door); m.set(16, 21, z, P.door); }
    m.set(15, 20, 9, P.glass | EMIS); m.set(16, 20, 9, P.glass | EMIS); m.set(15, 20, 10, P.glass | EMIS); m.set(16, 20, 10, P.glass | EMIS);
    m.set(9, 13, 9, P.glass | EMIS); m.set(22, 14, 9, P.glass | EMIS);
    m.cone(cx, cy, 6.6, 20, 7, tiles(0x8a5a3c, 0x75492f));
    m.box(15, 18, 21, 16, 24, 22, P.woodD);
    const a0 = (fr | 0) * (Math.PI / 2) / 6, hx = 16, hz = 21.5;
    for (let k = 0; k < 4; k++) {
      const a = a0 + k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      for (let t = 1; t <= 13; t += 0.5) {
        m.set(Math.floor(hx + ca * t), 24, Math.floor(hz + sa * t), P.woodD);
        if (t >= 4) for (let o = 1; o <= 3; o += 0.5) { const x = Math.floor(hx + ca * t - sa * o), z = Math.floor(hz + sa * t + ca * o); if (!m.get(x, 24, z)) m.set(x, 24, z, ((t | 0) & 1) ? 0xf2ead6 : 0xe2d6ba); }
      }
    }
    sack(m, 6, 24, 0); sack(m, 9, 25, 0); sack(m, 24, 23, 0, 0xcdb88a); crate(m, 24, 26, 0, 3);
    return m;
  };
  GEN.bakery = function () {
    const m = new Vox(32, 32, 22), b = { x0: 5, y0: 6, x1: 21, y1: 19 };
    m.box(b.x0, b.y0, 0, b.x1, b.y1, 0, P.stoneD);
    timberBox(m, b.x0, b.y0, 1, b.x1, b.y1, 6, P.plaster, P.timber, 4);
    door(m, b, 'S', 2, 2, 4); win(m, b, 'S', 9, 2, 5, 3); win(m, b, 'W', 5, 3, 2, 2); win(m, b, 'N', 4, 3, 2, 2); win(m, b, 'N', 11, 3, 2, 2);
    const top = m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1 + 1, 7, 'x', tiles(P.tileO, 0xc4762f), { ov: 1, gc: P.plaster });
    for (let x = 13; x <= 20; x++) { m.set(x, 20, 6, (x >> 1) & 1 ? P.red : P.white); m.set(x, 21, 5, (x >> 1) & 1 ? P.red : P.white); m.set(x, 22, 5, (x >> 1) & 1 ? P.red : P.white); }
    m.box(22, 8, 0, 26, 13, 6, stoneC(P.stone, P.stone2, 3)); m.box(23, 9, 7, 25, 12, top + 3, stoneC(P.stone2, P.stoneD, 4));
    for (let x = 23; x <= 25; x++) { m.set(x, 13, 1, 0xff8a3a | GLOW); m.set(x, 13, 2, 0xffc04a | GLOW); }
    m.meta.smoke.push([24, 10, top + 4]); m.meta.smoke.push([25, 11, top + 4]);
    m.box(14, 23, 0, 16, 24, 1, 0xb98a4c); m.set(14, 23, 2, 0xe6bd7c); m.set(15, 24, 2, 0xe6bd7c); m.set(16, 23, 2, 0xd9a860);
    m.box(18, 23, 0, 20, 24, 1, 0xb98a4c); m.set(18, 24, 2, 0xe6bd7c); m.set(19, 23, 2, 0xd9a860); m.set(20, 24, 2, 0xe6bd7c);
    sack(m, 2, 21, 0, 0xf3f0e7); sack(m, 2, 24, 0); logpile(m, 24, 16, 5, 'y');
    m.box(5, 20, 5, 5, 21, 5, P.iron); m.box(5, 22, 3, 5, 22, 5, 0xe6bd7c); m.set(5, 22, 4, P.wood2);
    m.meta.lights.push([16, 21, 3, 34, 0]);
    return m;
  };
  GEN.brewery = function () {
    const m = new Vox(32, 32, 26), b = { x0: 4, y0: 6, x1: 19, y1: 20 }, bc = stoneC(0xb86a4c, 0xa0563c, 4);
    m.box(b.x0, b.y0, 0, b.x1, b.y1, 0, P.stoneD); m.box(b.x0, b.y0, 1, b.x1, b.y1, 7, bc);
    for (const [x, y] of [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]]) m.box(x, y, 0, x, y, 7, P.stoneL);
    door(m, b, 'S', 7, 2, 5); win(m, b, 'S', 2, 3, 2, 2); win(m, b, 'S', 12, 3, 2, 2); win(m, b, 'W', 6, 3, 2, 2); win(m, b, 'N', 6, 3, 2, 2);
    m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1 + 1, 8, 'y', tiles(P.slate, P.slateD), { ov: 1, gc: bc });
    const cu = (x, y, z) => sh(P.copper, 0.88 + (z / 12) * 0.3);
    m.cyl(25.5, 12.5, 4.2, 0, 7, cu); m.blob(25.5, 12.5, 8, 4.2, 4.2, 2.8, cu, 0, 0); m.box(25, 12, 10, 26, 13, 17, 0xa5623a);
    m.ring(25.5, 12.5, 4.5, 4.0, 3, 3, 0x8a4f30);
    m.meta.smoke.push([26, 13, 18]);
    barrel(m, 21, 21, 0); barrel(m, 24, 21, 0); barrel(m, 27, 22, 0); barrel(m, 22, 21, 3); barrel(m, 22, 25, 0); barrel(m, 26, 26, 0);
    for (const [x, y] of [[2, 24], [2, 28], [6, 28], [10, 28]]) { m.box(x, y, 0, x, y, 9, P.woodD); for (let z = 1; z <= 8; z++) if ((z + x) & 1) { m.set(x + 1, y, z, 0x6aa84f); if (z % 3 === 0) m.set(x, y + 1, z, 0x9fc55a); } }
    return m;
  };

  // ───────── 暮らし ─────────
  GEN.market = function () {
    const m = new Vox(32, 32, 20);
    const goods = [[0xd9534a, 0xe58a3a, 0x6aa84f], [0xb9c6d2, 0x9fb0c0, 0x7fa0c0], [0xe6bd7c, 0xd9a860, 0xcbb894], [0x9b7fd1, 0xc94f4a, 0x4f7fc7]];
    const stall = (x0, y0, c, gi) => {
      awning(m, x0, y0, x0 + 10, y0 + 7, 7, c, P.white);
      m.box(x0 + 1, y0 + 2, 0, x0 + 9, y0 + 5, 2, plankC(P.wood, P.wood2));
      for (let x = x0 + 1; x <= x0 + 9; x++) for (let y = y0 + 2; y <= y0 + 5; y++) if (h3(x, y, gi, 3) < 0.7) m.set(x, y, 3, goods[gi][(h3(x >> 1, y >> 1, gi, 4) * 3) | 0]);
    };
    stall(3, 3, P.red, 0); stall(18, 3, P.blue, 1); stall(3, 20, P.yellow, 2); stall(18, 20, P.green, 3);
    m.box(15, 15, 0, 16, 16, 1, P.stone2); m.box(15, 15, 2, 15, 15, 15, P.woodD);
    for (let k = 1; k <= 6; k++) for (let j = 0; j < (k < 4 ? 3 : k < 6 ? 2 : 1); j++) m.set(15 + k, 15, 15 - j - (k > 3 ? 1 : 0), k & 1 ? P.red : P.gold);
    crate(m, 14, 5, 0, 3); barrel(m, 15, 24, 0); sack(m, 14, 9, 0); crate(m, 1, 13, 0, 2); barrel(m, 28, 13, 0);
    m.set(15, 16, 6, 0xffd98a | GLOW); m.meta.lights.push([15.5, 16, 6, 46, 0]);
    return m;
  };
  GEN.chapel = function () {
    const m = new Vox(32, 32, 40), b = { x0: 9, y0: 3, x1: 22, y1: 22 }, st = stoneC(P.stoneL, P.stone, 6);
    m.box(b.x0, b.y0, 0, b.x1, b.y1, 10, st);
    for (const u of [3, 7, 11, 15]) for (const s of ['E', 'W']) for (let z = 4; z <= 8; z++) { const x = s === 'E' ? b.x1 : b.x0; m.set(x, b.y0 + u, z, (z === 8 ? 0x9a6fb8 : 0x4f79b8) | EMIS); }
    for (const u of [5, 13]) for (const x of [b.x0 - 1, b.x1 + 1]) m.box(x, b.y0 + u, 0, x, b.y0 + u + 1, 6, P.stone);
    m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1, 11, 'y', tiles(P.slate, P.slateD), { ov: 1, gc: st });
    win(m, b, 'N', 6, 5, 2, 4, 0x9a6fb8);
    const t = { x0: 11, y0: 21, x1: 20, y1: 30 };
    m.box(t.x0, t.y0, 0, t.x1, t.y1, 21, st);
    door(m, t, 'S', 4, 2, 5, 0x4a2f1c); m.set(14, 30, 5, P.stoneD); m.set(17, 30, 5, P.stoneD);
    for (const [x, y] of [[15, 30], [16, 30], [11, 25], [11, 26], [20, 25], [20, 26]]) { m.set(x, y, 9, 0xffc970 | EMIS); m.set(x, y, 10, 0xffc970 | EMIS); }
    for (let z = 15; z <= 18; z++) { for (const x of [15, 16]) { m.set(x, 30, z, 0x26221e); m.set(x, 21, z, 0x26221e); } for (const y of [25, 26]) { m.set(11, y, z, 0x26221e); m.set(20, y, z, 0x26221e); } }
    m.set(15, 29, 16, P.gold); m.set(16, 29, 16, P.gold);
    const top = m.hip(t.x0 - 1, t.y0 - 1, t.x1 + 1, t.y1 + 1, 22, tiles(P.slate, P.slateD), 2);
    m.box(15, 25, top + 1, 16, 26, top + 5, P.gold); m.box(14, 25, top + 3, 17, 26, top + 3, P.gold);
    for (const [x, y] of [[3, 6], [5, 10], [26, 7], [27, 12], [4, 15]]) { m.box(x, y, 0, x + 1, y, 2, P.stone2); m.set(x, y, 3, P.stone2); }
    m.blob(26, 26, 2, 3, 3, 3, speck(0x4d8a3e, 0.2, 2), 0.3, 2); m.blob(5, 26, 1.5, 2.6, 2.6, 2.4, speck(0x4d8a3e, 0.2, 3), 0.3, 3);
    m.meta.lights.push([15.5, 31, 4, 36, 0]);
    return m;
  };
  GEN.tavern = function () {
    const m = new Vox(32, 32, 28), g = { x0: 5, y0: 5, x1: 26, y1: 20 }, u = { x0: 4, y0: 4, x1: 27, y1: 21 };
    m.box(g.x0, g.y0, 0, g.x1, g.y1, 6, stoneC(P.stone, P.stone2, 5));
    door(m, g, 'S', 9, 3, 5, 0x4a2f1c);
    for (const s of ['S', 'N']) { win(m, g, s, 2, 2, 3, 3); win(m, g, s, 16, 2, 3, 3); } win(m, g, 'E', 6, 2, 3, 3); win(m, g, 'W', 6, 2, 3, 3);
    timberBox(m, u.x0, u.y0, 7, u.x1, u.y1, 12, P.plaster, P.timber, 4);
    for (const s of ['S', 'N']) for (const k of [2, 7, 13, 18]) win(m, u, s, k, 9, 2, 2); for (const s of ['E', 'W']) for (const k of [3, 9, 13]) win(m, u, s, k, 9, 2, 2);
    const rf = tiles(P.tileO, 0xc4762f);
    const top = m.gable(u.x0 - 1, u.y0 - 1, u.x1 + 1, u.y1 + 1, 13, 'x', rf, { ov: 1, gc: P.plaster });
    for (const x of [9, 20]) { m.box(x, 20, 14, x + 2, 22, 16, P.plaster); m.set(x + 1, 22, 15, P.glass | EMIS); m.box(x - 1, 19, 17, x + 3, 22, 17, rf); }
    m.box(21, 8, 13, 24, 11, top + 3, stoneC(P.stone2, P.stoneD, 3)); m.meta.smoke.push([23, 10, top + 4]);
    m.box(19, 22, 9, 19, 24, 9, P.iron); m.box(18, 24, 6, 20, 24, 8, 0x8a5a2e); m.set(19, 24, 7, P.gold);
    m.set(12, 21, 6, 0xffd98a | GLOW); m.set(18, 21, 6, 0xffd98a | GLOW);
    for (const [x, y] of [[6, 25], [22, 26]]) { m.box(x, y, 2, x + 4, y + 2, 2, P.woodL); m.set(x, y, 0, P.woodD); m.set(x, y, 1, P.woodD); m.set(x + 4, y + 2, 0, P.woodD); m.set(x + 4, y + 2, 1, P.woodD); m.set(x + 4, y, 1, P.woodD); m.set(x, y + 2, 1, P.woodD); m.set(x + 1, y + 1, 3, P.gold); m.box(x + 1, y + 4, 0, x + 2, y + 4, 1, P.wood2); m.box(x + 1, y - 2, 0, x + 2, y - 2, 1, P.wood2); }
    barrel(m, 28, 23, 0); barrel(m, 1, 22, 0); barrel(m, 1, 25, 0);
    m.meta.lights.push([15, 22, 4, 48, 0]);
    return m;
  };

  // ───────── 名所 ─────────
  GEN.mage = function () {
    const m = new Vox(32, 32, 68), st = stoneC(0xaaa7ba, 0x908da5, 7);
    m.cyl(16, 16, 9.2, 0, 1, P.stone2); m.cyl(16, 16, 7.6, 2, 3, st);
    for (let z = 4; z <= 33; z++) m.cyl(16, 16, 6.7 - (z - 4) * 0.03, z, z, st);
    for (let z = 5; z <= 32; z++) { const a = z * 0.5, r = 6.4 - (z - 4) * 0.03; if (z % 3) m.set(16 + Math.cos(a) * r, 16 + Math.sin(a) * r, z, 0x7fe8ff | GLOW); }
    for (let z = 0; z <= 5; z++) { m.set(15, 22, z, 0x4a2f5c); m.set(16, 22, z, 0x4a2f5c); }
    for (const z of [12, 22]) for (let k = 0; k < 3; k++) { m.set(15, 22, z + k, 0x8f6fd8 | EMIS); m.set(16, 22, z + k, 0x8f6fd8 | EMIS); m.set(9, 15, z + k + 4, 0x8f6fd8 | EMIS); m.set(22, 16, z + k + 4, 0x8f6fd8 | EMIS); }
    m.cyl(16, 16, 7.8, 33, 33, P.timberD);
    for (let z = 34; z <= 40; z++) m.cyl(16, 16, 8.8, z, z, (x, y, Z) => (Z === 34 || Z === 40 || Math.floor(Math.atan2(y + 0.5 - 16, x + 0.5 - 16) * 2.9 + 20) % 3 === 0) ? P.timberD : P.plaster3);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.39; for (let z = 36; z <= 38; z++) m.set(16 + Math.cos(a) * 8.5, 16 + Math.sin(a) * 8.5, z, 0x8f6fd8 | EMIS); }
    for (let k = 0; k < 17; k++) {
      const rr = 10.4 * (1 - k / 17), ox = k > 9 ? (k - 9) * 0.45 : 0;
      m.cyl(16 + ox, 16, Math.max(0.7, rr), 41 + k, 41 + k, (x, y, z) => sh((z & 1) ? P.tileP : 0x694b8a, 1 + (h3(x, y, z, 2) - 0.5) * 0.08));
    }
    for (let dz = -3; dz <= 3; dz++) m.cyl(16, 16, 3.3 - Math.abs(dz) + 0.4, 62 + dz, 62 + dz, sh(0x7fe8ff, 0.85 + (dz + 3) * 0.06) | GLOW);
    m.cyl(24.5, 19.5, 2.6, 12, 25, st); m.cone(24.5, 19.5, 3.4, 26, 7, tiles(P.tileP, 0x694b8a)); m.set(26, 20, 20, 0x8f6fd8 | EMIS); m.set(26, 20, 21, 0x8f6fd8 | EMIS);
    for (let z = 10; z <= 20; z++) { m.set(11, 22, z, z === 10 ? 0x5a3f7a : P.tileP); m.set(20, 22, z, z === 10 ? 0x5a3f7a : P.tileP); }
    m.cyl(6, 26, 1.6, 0, 2, 0x6f6a78); m.cyl(6, 26, 0.9, 3, 5, 0x7fe8ff | GLOW);
    m.meta.lights.push([16, 16, 58, 70, 1]); m.meta.lights.push([16, 23, 4, 30, 1]);
    return m;
  };
  GEN.cathedral = function () {
    const m = new Vox(48, 48, 64), st = stoneC(P.stoneL, P.stone, 8), sl = tiles(P.slate, P.slateD);
    const b = { x0: 15, y0: 6, x1: 32, y1: 37 };
    m.box(b.x0, b.y0, 0, b.x1, b.y1, 17, st);
    m.box(10, 9, 0, 14, 34, 8, st); m.box(33, 9, 0, 37, 34, 8, st);
    for (let k = 0; k < 3; k++) { m.box(10 + k, 8, 9 + k, 14, 35, 9 + k, sl); m.box(33, 8, 9 + k, 37 - k, 35, 9 + k, sl); }
    for (let y = 11; y <= 33; y += 4) for (let z = 3; z <= 6; z++) { m.set(10, y, z, 0x4f79b8 | EMIS); m.set(37, y, z, 0x4f79b8 | EMIS); }
    for (let y = 9; y <= 34; y += 4) for (let z = 12; z <= 15; z++) { m.set(15, y, z, (z === 15 ? 0xc9704a : 0x9a6fb8) | EMIS); m.set(32, y, z, (z === 15 ? 0xc9704a : 0x9a6fb8) | EMIS); }
    m.box(7, 16, 0, 40, 24, 17, st);
    for (const x of [7, 40]) { for (let z = 6; z <= 13; z++) { m.set(x, 19, z, 0x9a6fb8 | EMIS); m.set(x, 20, z, 0x4f79b8 | EMIS); m.set(x, 21, z, 0x9a6fb8 | EMIS); } }
    m.gable(6, 15, 41, 25, 18, 'x', sl, { ov: 1, gc: st });
    m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1, 18, 'y', sl, { ov: 1, gc: st, rise: 1.25 });
    m.cyl(24, 6, 8.6, 0, 13, st); m.cone(24, 6, 9.2, 14, 9, sl);
    for (let k = 0; k < 5; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 5; for (let z = 5; z <= 9; z++) m.set(24 + Math.cos(a) * 8.4, 6 + Math.sin(a) * 8.4, z, 0x4f79b8 | EMIS); }
    for (const y of [10, 28, 33]) for (const x of [9, 38]) m.box(x, y, 0, x, y + 1, 11, P.stone);
    m.cone(24, 20, 3, 27, 12, sl); m.box(23, 20, 39, 24, 20, 42, P.gold);
    for (const tx of [11, 28]) {
      const t = { x0: tx, y0: 35, x1: tx + 8, y1: 43 };
      m.box(t.x0, t.y0, 0, t.x1, t.y1, 35, st);
      for (let z = 26; z <= 31; z++) for (const k of [3, 5]) { m.set(t.x0 + k, t.y1, z, 0x26221e); m.set(t.x0 + k, t.y0, z, 0x26221e); m.set(t.x0, t.y0 + k, z, 0x26221e); m.set(t.x1, t.y0 + k, z, 0x26221e); }
      for (let z = 8; z <= 12; z++) { m.set(t.x0 + 4, t.y1, z, 0x4f79b8 | EMIS); m.set(t.x0 + 4, t.y1, z + 9, 0x4f79b8 | EMIS); }
      const top = m.hip(t.x0 - 1, t.y0 - 1, t.x1 + 1, t.y1 + 1, 36, sl, 3);
      m.box(tx + 4, 39, top + 1, tx + 4, 39, top + 5, P.gold); m.box(tx + 3, 39, top + 3, tx + 5, 39, top + 3, P.gold);
    }
    m.box(20, 37, 0, 27, 42, 24, st);
    for (let x = 22; x <= 25; x++) for (let z = 0; z <= 7; z++) m.set(x, 42, z, z === 7 && (x === 22 || x === 25) ? P.stone : 0x4a2f1c);
    for (let z = 12; z <= 19; z++) for (let x = 20; x <= 27; x++) { const dd = Math.hypot(x + 0.5 - 24, z + 0.5 - 16); if (dd < 3.6) m.set(x, 42, z, [0xffc970, 0xc9704a, 0x4f79b8, 0x9a6fb8][((Math.atan2(z + 0.5 - 16, x + 0.5 - 24) + 4) * 1.3 | 0) % 4] | GLOW); }
    m.gable(19, 36, 28, 43, 25, 'y', sl, { ov: 0, gc: st });
    m.box(21, 43, 0, 26, 45, 0, P.stone2); m.box(22, 43, 1, 25, 44, 1, P.stone2);
    m.meta.lights.push([24, 44, 6, 60, 0]);
    return m;
  };

  // 王城（段階 1〜3）
  GEN.castle = function (stage) {
    stage = stage || 1;
    const m = new Vox(64, 64, 76), st = stoneC(P.stoneL, P.stone, 11), st2 = stoneC(P.stone, P.stone2, 12), sl = tiles(P.slate, P.slateD);
    m.box(6, 6, 0, 57, 57, 0, speck(P.stone2, 0.12, 3));
    const cren = (x0, y0, x1, y1, z) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const e = x === x0 || x === x1 || y === y0 || y === y1; if (e) { m.set(x, y, z, P.stone); if (((x + y) >> 1) & 1) m.set(x, y, z + 1, P.stoneL); } } };
    // 幕壁
    for (let y = 4; y <= 59; y++) for (let x = 4; x <= 59; x++) {
      const dd = Math.min(x - 4, 59 - x, y - 4, 59 - y);
      if (dd > 4) continue;
      if (x >= 28 && x <= 35 && y >= 55) { for (let z = 8; z <= 10; z++) m.set(x, y, z, st(x, y, z)); if (x === 28 || x === 35) m.set(x, y, 7, P.stone2); continue; }
      for (let z = 0; z <= (dd === 0 || dd === 4 ? 10 : 9); z++) m.set(x, y, z, z === 9 && dd > 0 && dd < 4 ? P.stoneD : st(x, y, z));
      if ((dd === 0 || dd === 4)) { m.set(x, y, 11, P.stone); if (((x + y) >> 1) & 1) m.set(x, y, 12, P.stoneL); }
    }
    for (let x = 28; x <= 35; x++) if (x & 1) { m.set(x, 56, 7, P.iron); m.set(x, 56, 6, P.iron); }
    // 四隅の塔
    const towers = [[9, 9], [55, 9], [9, 55], [55, 55]];
    for (const [tx, ty] of towers) {
      m.cyl(tx, ty, 7.6, 0, 17, st2);
      for (let y = ty - 9; y <= ty + 9; y++) for (let x = tx - 9; x <= tx + 9; x++) { const dd = Math.hypot(x + 0.5 - tx, y + 0.5 - ty); if (dd <= 8.4 && dd > 6.6) { m.set(x, y, 17, P.stone); m.set(x, y, 18, P.stone); if (Math.floor((Math.atan2(y + 0.5 - ty, x + 0.5 - tx) + Math.PI) / (Math.PI / 7)) & 1) { m.set(x, y, 19, P.stoneL); m.set(x, y, 20, P.stoneL); } } }
      for (const [dx, dy] of [[0, 7], [0, -8], [7, 0], [-8, 0]]) { m.set(tx + dx, ty + dy, 8, 0x22262e); m.set(tx + dx, ty + dy, 9, 0x22262e); m.set(tx + dx, ty + dy, 13, P.glass | EMIS); m.set(tx + dx, ty + dy, 14, P.glass | EMIS); }
    }
    if (stage === 1) {
      // 普請中：石と材木の山、起重機
      for (const [x, y] of [[16, 20], [22, 18], [40, 22], [18, 40]]) m.box(x, y, 1, x + 4, y + 3, 2, (X, Y, Z) => (X + Y) & 1 ? P.stoneL : P.stone);
      for (let k = 0; k < 3; k++) m.box(36, 38 + k * 2, 1, 46, 38 + k * 2, 1 + (k & 1), P.woodL);
      for (let z = 1; z <= 16; z++) { m.set(28 + (z / 5 | 0), 30, z, P.woodD); m.set(36 - (z / 5 | 0), 30, z, P.woodD); }
      m.box(32, 30, 16, 32, 40, 16, P.wood2); m.box(32, 40, 6, 32, 40, 15, 0xcbb894); m.box(31, 39, 4, 33, 41, 5, P.stoneL);
      m.box(24, 24, 1, 39, 35, 1, P.stone); m.box(24, 24, 2, 39, 24, 3, st); m.box(24, 24, 2, 24, 35, 3, st);
    }
    if (stage >= 2) {
      // 主塔と門楼
      const k = { x0: 20, y0: 17, x1: 43, y1: 40 };
      m.box(k.x0, k.y0, 0, k.x1, k.y1, 29, st);
      for (const z of [7, 15, 23]) for (const s of ['S', 'N', 'E', 'W']) for (const u of [3, 8, 14, 19]) win(m, k, s, u, z, 2, 3);
      for (let x = 30; x <= 33; x++) for (let z = 0; z <= 6; z++) m.set(x, k.y1, z, 0x4a2f1c);
      m.box(k.x0 - 1, k.y0 - 1, 27, k.x1 + 1, k.y1 + 1, 29, st2); cren(k.x0 - 1, k.y0 - 1, k.x1 + 1, k.y1 + 1, 30);
      for (const gx of [22, 36]) { m.box(gx, 52, 0, gx + 5, 60, 18, st2); cren(gx, 52, gx + 5, 60, 19); m.set(gx + 2, 60, 12, P.glass | EMIS); m.set(gx + 3, 60, 12, P.glass | EMIS); m.set(gx + 2, 60, 13, P.glass | EMIS); m.set(gx + 3, 60, 13, P.glass | EMIS); }
      m.box(28, 54, 11, 35, 58, 15, st2); cren(28, 54, 35, 58, 16);
      m.set(27, 60, 6, 0xffd98a | GLOW); m.set(36, 60, 6, 0xffd98a | GLOW);
      m.meta.lights.push([32, 61, 5, 60, 0]);
    }
    if (stage >= 3) {
      for (const [tx, ty] of towers) { m.cone(tx, ty, 8.8, 19, 14, sl); m.box(tx, ty, 33, tx, ty, 37, P.woodD); m.box(tx + 1, ty, 35, tx + 3, ty, 37, P.red); m.set(tx + 4, ty, 36, P.red); m.set(tx, ty, 38, P.gold); }
      const k = { x0: 20, y0: 17, x1: 43, y1: 40 };
      m.hip(k.x0, k.y0, k.x1, k.y1, 30, sl, 1);
      for (const [cx, cy] of [[20, 17], [44, 17], [20, 41], [44, 41]]) { m.cyl(cx, cy, 3.4, 20, 35, st2); m.cone(cx, cy, 4.2, 36, 9, sl); m.set(cx, cy, 45, P.gold); m.set(cx - 1, cy + 3, 30, P.glass | EMIS); m.set(cx - 1, cy + 3, 31, P.glass | EMIS); }
      m.cyl(32, 29, 7, 30, 52, st);
      for (let y = 19; y <= 39; y++) for (let x = 22; x <= 42; x++) { const dd = Math.hypot(x + 0.5 - 32, y + 0.5 - 29); if (dd <= 8 && dd > 6.2) { m.set(x, y, 51, P.stone); m.set(x, y, 52, P.stone); if (Math.floor((Math.atan2(y + 0.5 - 29, x + 0.5 - 32) + Math.PI) / (Math.PI / 7)) & 1) { m.set(x, y, 53, P.stoneL); m.set(x, y, 54, P.stoneL); } } }
      for (const z of [38, 46]) for (const [dx, dy] of [[0, 6], [0, -7], [6, 0], [-7, 0], [-1, 6], [-1, -7], [6, -1], [-7, -1]]) for (let j = 0; j < 3; j++) m.set(32 + dx, 29 + dy, z + j, P.glass | EMIS);
      m.cone(32, 29, 8.2, 53, 15, sl);
      m.box(32, 29, 68, 32, 29, 74, P.woodD); for (let j = 1; j <= 5; j++) for (let q = 0; q < (j < 4 ? 3 : 2); q++) m.set(32 + j, 29, 74 - q - (j > 3 ? 1 : 0), j & 1 ? P.gold : P.red);
      m.set(32, 29, 75, P.gold);
      for (const x of [25, 38]) for (let z = 3; z <= 9; z++) { m.set(x, 60, z, z === 3 ? P.gold : P.red); m.set(x + 1, 60, z, z === 3 ? P.gold : P.red); }
      for (const x of [26, 31, 37]) for (let z = 16; z <= 24; z++) { m.set(x, 41, z, z === 16 ? P.gold : P.blue); m.set(x + 1, 41, z, z === 16 ? P.gold : P.blue); }
      for (const gx of [22, 36]) m.hip(gx - 1, 51, gx + 6, 61, 21, sl, 1);
      m.meta.lights.push([32, 29, 50, 90, 0]);
    }
    return m;
  };

  // 広場と庁舎（段階 0〜3）
  GEN.center = function (tier) {
    tier |= 0;
    if (tier === 0) {
      const m = new Vox(48, 48, 22);
      m.ring(24, 24, 3.8, 2.5, 0, 0, P.stone); m.box(22, 23, 0, 25, 24, 0, P.woodD); m.box(23, 22, 1, 24, 25, 1, P.woodD);
      m.cone(24, 24, 2.3, 1, 6, (x, y, z) => (z < 3 ? 0xff7a2a : z < 5 ? 0xffb03a : 0xffe07a) | GLOW);
      m.meta.lights.push([24, 24, 3, 80, 2]); m.meta.smoke.push([24, 24, 8, 1]);
      const tent = (x0, y0, x1, y1, ax, trim) => {
        const cl = (x, y, z) => (z === 0 ? trim : ((ax === 'y' ? x : y) + z) % 5 === 0 ? sh(P.cloth, 0.9) : P.cloth);
        m.gable(x0, y0, x1, y1, 0, ax, cl, { ov: 0 });
        if (ax === 'y') { for (let z = 0; z <= 3; z++) for (let x = (x0 + x1 >> 1) - 1 + (z > 1 ? 0 : -1) + 1; x <= (x0 + x1 >> 1) + 1 - (z > 2 ? 1 : 0); x++) m.set(x, y1, z, 0x3a2e24); }
        else { for (let z = 0; z <= 3; z++) for (let y = (y0 + y1 >> 1); y <= (y0 + y1 >> 1) + 1; y++) m.set(x1, y, z, 0x3a2e24); }
      };
      tent(6, 5, 17, 17, 'y', P.red); tent(30, 7, 43, 17, 'x', P.blue);
      m.box(18, 30, 0, 24, 31, 1, (x, y, z) => x === 18 || x === 24 ? P.woodL : P.wood2); m.box(30, 21, 0, 31, 27, 1, (x, y, z) => y === 21 || y === 27 ? P.woodL : P.wood2);
      crate(m, 8, 32, 0, 4); crate(m, 13, 33, 0, 3); crate(m, 9, 33, 4, 2); barrel(m, 8, 38, 0); barrel(m, 12, 38, 0); sack(m, 16, 36, 0); sack(m, 5, 36, 0);
      flag(m, 38, 34, 0, 16, P.red);
      m.box(32, 38, 1, 39, 41, 2, P.wood); m.box(33, 39, 3, 38, 40, 3, 0xd9c79a); for (const [x, y] of [[32, 37], [39, 37], [32, 42], [39, 42]]) { m.set(x, y, 0, P.iron); m.set(x, y, 1, P.iron); } m.box(40, 39, 2, 43, 39, 2, P.woodD);
      logpile(m, 20, 38, 7, 'x');
      return m;
    }
    if (tier === 1) {
      const m = new Vox(48, 48, 32), b = { x0: 8, y0: 7, x1: 39, y1: 24 };
      m.box(b.x0, b.y0, 0, b.x1, b.y1, 1, stoneC(P.stone, P.stone2, 2));
      timberBox(m, b.x0, b.y0, 2, b.x1, b.y1, 8, P.plaster, P.timber, 4);
      for (let x = 22; x <= 25; x++) for (let z = 0; z <= 6; z++) m.set(x, b.y1, z, 0x4a2f1c);
      for (const s of ['S', 'N']) for (const u of [3, 8, 22, 27]) win(m, b, s, u, 4, 2, 3); for (const s of ['E', 'W']) for (const u of [4, 11]) win(m, b, s, u, 4, 2, 3);
      const top = m.gable(b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1 + 1, 9, 'x', speck(P.thatch, 0.16, 5), { ov: 1, gc: P.plaster, rise: 1.25 });
      chimney(m, 12, 12, 9, top + 2); chimney(m, 34, 12, 9, top + 2);
      for (const x of [20, 27]) m.box(x, 28, 0, x, 28, 7, P.woodD);
      m.gable(19, 25, 28, 29, 8, 'y', speck(P.thatchD, 0.16, 6), { ov: 0 });
      m.box(9, 36, 0, 9, 36, 9, P.woodD); m.box(14, 36, 0, 14, 36, 9, P.woodD); m.box(8, 36, 9, 15, 36, 9, P.wood2); m.box(11, 36, 6, 12, 36, 8, P.gold); m.set(11, 36, 5, P.gold);
      flag(m, 5, 30, 0, 15, P.red); flag(m, 42, 30, 0, 15, P.blue, -1);
      m.box(30, 34, 0, 36, 35, 1, P.wood2); m.box(30, 40, 0, 36, 41, 1, P.wood2); barrel(m, 38, 36, 0); crate(m, 3, 38, 0, 3);
      m.set(21, 25, 6, 0xffd98a | GLOW); m.set(26, 25, 6, 0xffd98a | GLOW); m.meta.lights.push([24, 28, 5, 60, 0]);
      return m;
    }
    if (tier === 2) {
      const m = new Vox(48, 48, 50), g = { x0: 5, y0: 8, x1: 32, y1: 27 }, u = { x0: 4, y0: 7, x1: 33, y1: 28 }, st = stoneC(P.stoneL, P.stone, 4);
      m.box(g.x0, g.y0, 0, g.x1, g.y1, 8, st);
      for (let k = 0; k < 5; k++) for (let x = 7 + k * 5; x < 10 + k * 5; x++) for (let z = 0; z <= 5; z++) if (!(z === 5 && x !== 8 + k * 5)) m.set(x, g.y1, z, k === 2 ? 0x4a2f1c : 0x2e2a28);
      for (const s of ['E', 'W', 'N']) for (const k of [3, 9, 15]) win(m, g, s, k, 3, 2, 3);
      timberBox(m, u.x0, u.y0, 9, u.x1, u.y1, 15, P.plaster3, P.timber, 3);
      for (const s of ['S', 'N']) for (const k of [2, 7, 12, 17, 22, 26]) win(m, u, s, k, 11, 2, 3); for (const s of ['E', 'W']) for (const k of [3, 9, 15]) win(m, u, s, k, 11, 2, 3);
      const rf = tiles(P.tileR, P.tileR2);
      const top = m.gable(u.x0 - 1, u.y0 - 1, u.x1 + 1, u.y1 + 1, 16, 'x', rf, { ov: 1, gc: P.plaster3, rise: 1.25 });
      for (const x of [9, 17, 25]) { m.box(x, 26, 17, x + 2, 29, 19, P.plaster3); m.set(x + 1, 29, 18, P.glass | EMIS); m.box(x - 1, 25, 20, x + 3, 29, 20, rf); }
      const t = { x0: 33, y0: 13, x1: 43, y1: 23 };
      m.box(t.x0, t.y0, 0, t.x1, t.y1, 33, st);
      for (const [fx, fy, ax] of [[38.5, 23, 'x'], [43, 18.5, 'y'], [38.5, 13, 'x']]) for (let a = -3; a <= 3; a++) for (let z = 24; z <= 30; z++) {
        const dd = Math.hypot(a, z - 27); if (dd > 3.3) continue;
        const c = dd < 0.8 ? P.gold : (a === 0 && z > 27) || (z === 27 && a > 0 && a < 3) ? 0x2e2a28 : P.white;
        if (ax === 'x') m.set(fx + a, fy, z, c); else m.set(fx, fy + a, z, c);
      }
      for (let z = 8; z <= 16; z += 8) { win(m, t, 'S', 4, z, 2, 3); win(m, t, 'E', 4, z, 2, 3); }
      const tt = m.hip(t.x0 - 1, t.y0 - 1, t.x1 + 1, t.y1 + 1, 34, tiles(P.slate, P.slateD), 2);
      m.box(38, 18, tt + 1, 38, 18, tt + 3, P.gold);
      flag(m, 3, 32, 0, 16, P.red); flag(m, 36, 32, 0, 16, P.blue, 1);
      m.box(15, 28, 0, 22, 29, 0, P.stone2);
      m.set(14, 28, 6, 0xffd98a | GLOW); m.set(23, 28, 6, 0xffd98a | GLOW); m.meta.lights.push([19, 30, 5, 70, 0]);
      barrel(m, 40, 28, 0); crate(m, 38, 38, 0, 3);
      return m;
    }
    const m = new Vox(48, 48, 68), g = { x0: 4, y0: 6, x1: 43, y1: 27 }, st = stoneC(P.stoneL, P.stone, 4), sl = tiles(P.slate, P.slateD);
    m.box(g.x0, g.y0, 0, g.x1, g.y1, 18, st);
    for (let k = 0; k < 7; k++) { if (k === 3) continue; for (let x = 6 + k * 5 + (k > 3 ? 2 : 0); x < 9 + k * 5 + (k > 3 ? 2 : 0); x++) for (let z = 0; z <= 6; z++) if (!(z === 6 && x % 5 !== 2)) m.set(x, g.y1, z, 0x2e2a28); }
    m.box(g.x0, g.y0, 9, g.x1, g.y1, 9, P.stone2); m.box(g.x0 - 1, g.y0 - 1, 18, g.x1 + 1, g.y1 + 1, 18, P.stone2);
    for (const s of ['S', 'N']) for (const k of [2, 7, 12, 26, 31, 36]) win(m, g, s, k, 11, 2, 5); for (const s of ['E', 'W']) for (const k of [3, 9, 15]) { win(m, g, s, k, 11, 2, 5); win(m, g, s, k, 3, 2, 3); }
    m.gable(g.x0 - 1, g.y0 - 1, g.x1 + 1, g.y1 + 1, 19, 'x', sl, { ov: 1, gc: st, rise: 1.5 });
    for (const x of [8, 14, 31, 37]) { m.box(x, 25, 20, x + 2, 28, 22, P.plaster3); m.set(x + 1, 28, 21, P.glass | EMIS); m.box(x - 1, 24, 23, x + 3, 28, 23, sl); m.set(x + 1, 28, 24, P.gold); }
    const t = { x0: 18, y0: 20, x1: 29, y1: 31 };
    m.box(t.x0, t.y0, 0, t.x1, t.y1, 43, st);
    for (let x = 22; x <= 25; x++) for (let z = 0; z <= 7; z++) m.set(x, t.y1, z, z === 7 && (x === 22 || x === 25) ? P.stone : 0x4a2f1c);
    for (const [fx, fy, ax] of [[24, 31, 'x'], [29, 26, 'y'], [18, 26, 'y'], [24, 20, 'x']]) for (let a = -4; a <= 3; a++) for (let z = 29; z <= 36; z++) {
      const dd = Math.hypot(a + 0.5, z - 32.5); if (dd > 3.9) continue;
      const c = dd < 1 ? P.gold : dd > 3 ? P.gold : (a === 0 && z > 32) || (z === 32 && a > 0 && a < 3) ? 0x2e2a28 : P.white;
      if (ax === 'x') m.set(fx + a, fy, z, c); else m.set(fx, fy + a, z, c);
    }
    for (const z of [12, 20]) { win(m, t, 'S', 5, z, 2, 4); }
    for (let z = 38; z <= 42; z++) for (const k of [3, 5, 6, 8]) { m.set(t.x0 + k, t.y1, z, 0x26221e); m.set(t.x0 + k, t.y0, z, 0x26221e); m.set(t.x0, t.y0 + k, z, 0x26221e); m.set(t.x1, t.y0 + k, z, 0x26221e); }
    m.box(t.x0 - 1, t.y0 - 1, 43, t.x1 + 1, t.y1 + 1, 44, P.stone2);
    const tt = m.hip(t.x0 - 1, t.y0 - 1, t.x1 + 1, t.y1 + 1, 45, sl, 3);
    m.box(23, 25, tt + 1, 24, 26, tt + 1, P.gold); m.box(23, 25, tt + 2, 23, 25, tt + 4, P.gold);
    for (const [cx, cy] of [[5, 28], [43, 28]]) { m.cyl(cx, cy, 3.4, 0, 24, st); m.cone(cx, cy, 4.2, 25, 9, sl); m.set(cx, cy, 34, P.gold); m.set(cx, cy + 3, 14, P.glass | EMIS); m.set(cx, cy + 3, 15, P.glass | EMIS); }
    for (const x of [12, 34]) for (let z = 8; z <= 16; z++) { m.set(x, 28, z, z === 8 ? P.gold : P.red); m.set(x + 1, 28, z, z === 8 ? P.gold : P.red); }
    m.box(19, 32, 0, 28, 34, 0, P.stone2); m.box(20, 32, 1, 27, 33, 1, P.stone2);
    flag(m, 3, 36, 0, 18, P.red); flag(m, 44, 36, 0, 18, P.blue, -1);
    m.set(20, 32, 6, 0xffd98a | GLOW); m.set(27, 32, 6, 0xffd98a | GLOW); m.meta.lights.push([24, 34, 5, 90, 0]);
    return m;
  };

  // ───────── 登録簿：鍵ごとに一度だけ作って焼く ─────────
  const cache = new Map();
  RF.Models = {
    get(name, a, b, rot) {
      a = a === undefined ? 0 : a; b = b === undefined ? 0 : b; rot = (rot | 0) & 3;
      const key = name + ':' + a + ':' + b + ':' + rot;
      let m = cache.get(key);
      if (!m) { m = RF.bake(GEN[name](a, b).rotated(rot)); m.key = key; cache.set(key, m); }
      return m;
    },
    count() { return cache.size; },
    all() { return cache.values(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
