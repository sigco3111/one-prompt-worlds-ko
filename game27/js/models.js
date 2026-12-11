// MAPPA MUNDI ― 1206 ユーラシア諸王記 ／ ボクセルの模型（すべて手続きで組み立てる）
// 文化圏ごとの建築様式・施設・城壁・兵・木・山・船・隊商。
(function (root) {
  'use strict';
  const MM = root.MM, V = MM.Vox;
  const Mo = MM.Models = {};
  const cache = new Map();
  Mo.VW = 0.0092;          // 1ボクセルの世界での大きさ（度）

  const TEAM = V.TEAM, TEAM2 = V.TEAM2;
  // 文化圏ごとの色
  const ST = {
    steppe: { wall: 0xe8dfcc, wall2: 0xcdbf9f, roof: 0xf2ecdf, roof2: 0xd6c9ae, trim: 0xb8402c, wood: 0x8c6038, stone: 0xa49a86, gold: 0xe0b040, field: 0x9aa860, dome: 0xf2ecdf },
    han: { wall: 0xebe3d2, wall2: 0xb4382a, roof: 0x5f7486, roof2: 0x485868, trim: 0xc8402c, wood: 0x8a3a22, stone: 0x9a968c, gold: 0xd8a830, field: 0x7aa84a, dome: 0x4f5a66 },
    wa: { wall: 0xf2eee2, wall2: 0x5e4030, roof: 0x5c4c40, roof2: 0x463a30, trim: 0xc23c28, wood: 0x7a5434, stone: 0x8a8a82, gold: 0xd0a840, field: 0x6aa848, dome: 0x5c4c40 },
    islam: { wall: 0xdcc39c, wall2: 0xc6aa80, roof: 0xd2b68c, roof2: 0xb89a70, trim: 0x2a8aa8, wood: 0x8a6440, stone: 0xcab68e, gold: 0xe0b848, field: 0xb8a858, dome: 0x3a9cba },
    india: { wall: 0xc4744e, wall2: 0xa85c3c, roof: 0xbe6c46, roof2: 0x9a5034, trim: 0xe8c050, wood: 0x7a5030, stone: 0xb48c72, gold: 0xe8b840, field: 0x8aac50, dome: 0xe8dcc8 },
    nankai: { wall: 0x9c8c6c, wall2: 0x7a6a4e, roof: 0xb89058, roof2: 0x9a7444, trim: 0xd8b040, wood: 0x7a5232, stone: 0x928a72, gold: 0xe2b644, field: 0x5ea848, dome: 0xe2b644 },
    europe: { wall: 0xbab2a2, wall2: 0xe2d6ba, roof: 0xaa523c, roof2: 0x6c4c3c, trim: 0x3a3a48, wood: 0x6a4a30, stone: 0x9c9686, gold: 0xd8b040, field: 0xc8b460, dome: 0x6a7480 }
  };
  Mo.ST = ST;
  const SKIN = 0xe0b48c, DARK = 0x2c2622, IRON = 0x9aa0a8, CLOTH = [0xd84a3a, 0xe8c040, 0x3a8ac8, 0x4aa060, 0xe07a30, 0xa050b0, 0xf0ece0];

  function get(key, fn) {
    let m = cache.get(key);
    if (!m) { m = fn(); m.key = key; cache.set(key, m); }
    return m;
  }
  Mo.get = get;
  const H = (a, b, s) => MM.hash2(a | 0, b | 0, s | 0);

  // ======================================================================
  //  家（文化圏ごと）
  // ======================================================================
  function house(m, st, sp, x, y, z, s, seed) {
    // s: 大きさ 0..2
    const w = 4 + s + (H(seed, 1, 2) * 2 | 0), d = 4 + s + (H(seed, 2, 2) * 2 | 0);
    const x1 = x + w - 1, y1 = y + d - 1;
    if (sp === 'steppe') {
      const r = 2 + s * 0.6;
      V.cyl(m, x + r, y + r, z, z + 2, r, st.wall, 0.08);
      V.dome(m, x + r, y + r, z + 3, r, st.roof, 0.06, 0.55);
      V.set(m, Math.floor(x + r), Math.floor(y + 2 * r) - 1, z, st.trim); V.set(m, Math.floor(x + r), Math.floor(y + 2 * r) - 1, z + 1, st.trim);
      return;
    }
    if (sp === 'han') {
      V.box(m, x, y, z, x1, y1, z + 2, st.wall, 0.05);
      V.box(m, x, y1, z, x, y1, z + 2, st.wall2); V.box(m, x1, y1, z, x1, y1, z + 2, st.wall2);
      V.eaves(m, x, y, x1, y1, z + 3, st.roof, 0.08);
      return;
    }
    if (sp === 'wa') {
      V.box(m, x, y, z, x1, y1, z + 2, st.wall, 0.05);
      V.box(m, x, y1, z, x1, y1, z, st.wall2);
      V.box(m, x, y, z + 2, x1, y, z + 2, st.wall2);
      V.gable(m, x - 1, y - 1, x1 + 1, y1 + 1, z + 3, st.roof, 0.08, st.roof2);
      return;
    }
    if (sp === 'islam') {
      const hh = 2 + (H(seed, 3, 2) * 3 | 0);
      V.box(m, x, y, z, x1, y1, z + hh, st.wall, 0.07);
      V.box(m, x, y, z + hh + 1, x1, y, z + hh + 1, st.wall2); V.box(m, x, y1, z + hh + 1, x1, y1, z + hh + 1, st.wall2);
      V.box(m, x + 1, y1, z, x + 1, y1, z + 1, 0x5a4030);
      if (H(seed, 4, 2) < 0.25) V.dome(m, (x + x1 + 1) / 2, (y + y1 + 1) / 2, z + hh + 1, Math.min(w, d) / 2 - 0.5, st.wall2, 0.05);
      return;
    }
    if (sp === 'india') {
      const hh = 2 + (H(seed, 3, 2) * 2 | 0);
      V.box(m, x, y, z, x1, y1, z + hh, st.wall, 0.08);
      V.box(m, x - 1, y - 1, z + hh + 1, x1 + 1, y1 + 1, z + hh + 1, st.roof2, 0.06);
      if (H(seed, 4, 2) < 0.4) V.box(m, x + 1, y + 1, z + hh + 2, x1 - 1, y1 - 1, z + hh + 3, st.wall2, 0.06);
      return;
    }
    if (sp === 'nankai') {
      // 高床の家
      V.box(m, x, y, z, x, y, z + 1, st.wood); V.box(m, x1, y, z, x1, y, z + 1, st.wood); V.box(m, x, y1, z, x, y1, z + 1, st.wood); V.box(m, x1, y1, z, x1, y1, z + 1, st.wood);
      V.box(m, x, y, z + 2, x1, y1, z + 4, st.wood, 0.1);
      V.gable(m, x - 1, y - 1, x1 + 1, y1 + 1, z + 5, st.roof, 0.12, st.roof2);
      return;
    }
    // europe
    V.box(m, x, y, z, x1, y1, z + 2, st.wall2, 0.06);
    V.box(m, x, y1, z + 1, x1, y1, z + 1, st.wood);
    V.box(m, x, y, z, x, y1, z + 2, st.wood);
    V.gable(m, x, y - 1, x1, y1 + 1, z + 3, st.roof, 0.1, st.roof2);
  }

  // 旗（チームの色）
  function banner(m, x, y, z, h) {
    V.box(m, x, y, z, x, y, z + h, 0x5a4030);
    V.box(m, x + 1, y, z + h - 3, x + 3, y, z + h - 1, TEAM);
    V.set(m, x + 3, y, z + h - 1, TEAM2);
  }

  // 中心の大きな建物（宮殿・寺院）
  function landmark(m, st, sp, cx, cy, z, size) {
    const s = size;
    if (sp === 'steppe') {
      const r = 3.5 + s * 0.8;
      V.cyl(m, cx, cy, z, z + 3, r, st.wall, 0.06);
      V.dome(m, cx, cy, z + 4, r, st.roof, 0.05, 0.6);
      V.cyl(m, cx, cy, z + 4 + Math.ceil(r * 0.6), z + 5 + Math.ceil(r * 0.6), 1, st.gold);
      V.box(m, Math.floor(cx), Math.floor(cy + r) - 1, z, Math.floor(cx), Math.floor(cy + r) - 1, z + 2, st.trim);
      banner(m, Math.floor(cx + r + 2), Math.floor(cy), z, 10 + s * 2);
      return;
    }
    if (sp === 'han' || sp === 'wa') {
      const hw = 4 + s, hd = 3 + s;
      V.box(m, cx - hw - 1, cy - hd - 1, z, cx + hw + 1, cy + hd + 1, z, st.stone, 0.05);
      V.box(m, cx - hw, cy - hd, z + 1, cx + hw, cy + hd, z + 3, st.wall, 0.04);
      for (let x = cx - hw; x <= cx + hw; x += 2) V.box(m, x, cy + hd, z + 1, x, cy + hd, z + 3, st.wall2);
      const top = V.eaves(m, cx - hw, cy - hd, cx + hw, cy + hd, z + 4, st.roof, 0.06);
      if (s >= 2) { V.box(m, cx - hw + 2, cy - hd + 2, top, cx + hw - 2, cy + hd - 2, top + 1, st.wall2); V.eaves(m, cx - hw + 2, cy - hd + 2, cx + hw - 2, cy + hd - 2, top + 2, st.roof, 0.06); }
      V.set(m, cx - hw - 1, cy, z + 5, st.gold); V.set(m, cx + hw + 1, cy, z + 5, st.gold);
      banner(m, cx + hw + 3, cy + hd, z, 10 + s);
      return;
    }
    if (sp === 'islam') {
      const hw = 4 + s;
      V.box(m, cx - hw, cy - hw, z, cx + hw, cy + hw, z + 4, st.wall, 0.06);
      V.box(m, cx - hw, cy + hw, z, cx - hw + 2, cy + hw, z + 6, st.wall2);
      V.dome(m, cx + 0.5, cy + 0.5, z + 5, hw - 0.5, st.dome, 0.05, 0.95);
      V.box(m, cx + hw + 1, cy - hw, z, cx + hw + 2, cy - hw + 1, z + 10 + s * 2, st.wall2, 0.05);
      V.box(m, cx + hw + 1, cy - hw, z + 11 + s * 2, cx + hw + 2, cy - hw + 1, z + 11 + s * 2, st.dome);
      banner(m, cx - hw - 2, cy + hw, z, 9 + s);
      return;
    }
    if (sp === 'india') {
      const hw = 3 + s;
      V.box(m, cx - hw - 2, cy - hw - 2, z, cx + hw + 2, cy + hw + 2, z + 1, st.stone, 0.06);
      V.box(m, cx - hw, cy - hw, z + 2, cx + hw, cy + hw, z + 4, st.wall, 0.06);
      // シカラ（曲線の塔）
      for (let q = 0; q < 8 + s * 2; q++) {
        const r = (hw + 0.5) * (1 - Math.pow(q / (9 + s * 2), 1.6));
        V.box(m, Math.round(cx - r), Math.round(cy - r), z + 5 + q, Math.round(cx + r), Math.round(cy + r), z + 5 + q, q % 2 ? st.wall2 : st.wall, 0.06);
      }
      V.set(m, cx, cy, z + 13 + s * 2, st.gold); V.set(m, cx, cy, z + 14 + s * 2, st.gold);
      banner(m, cx + hw + 3, cy + hw, z, 8 + s);
      return;
    }
    if (sp === 'nankai') {
      const hw = 3 + s;
      V.box(m, cx - hw - 3, cy - hw - 3, z, cx + hw + 3, cy + hw + 3, z + 1, st.stone, 0.08);
      V.box(m, cx - hw - 1, cy - hw - 1, z + 2, cx + hw + 1, cy + hw + 1, z + 3, st.stone, 0.08);
      // とうもろこし形の塔（プラサート）
      for (let q = 0; q < 10 + s * 2; q++) {
        const r = Math.max(0.5, hw * (1 - q / (11 + s * 2)) + (q % 3 === 0 ? 0.6 : 0));
        V.cyl(m, cx + 0.5, cy + 0.5, z + 4 + q, z + 4 + q, r, q % 3 === 0 ? st.wall2 : st.wall, 0.08);
      }
      V.set(m, cx, cy, z + 15 + s * 2, st.gold);
      banner(m, cx + hw + 4, cy + hw + 2, z, 8 + s);
      return;
    }
    // europe：聖堂と尖塔
    const hw = 3 + s, hl = 6 + s * 2;
    V.box(m, cx - hl, cy - hw, z, cx + hl, cy + hw, z + 4 + s, st.wall, 0.06);
    V.gable(m, cx - hl, cy - hw - 1, cx + hl, cy + hw + 1, z + 5 + s, st.roof2, 0.06);
    V.box(m, cx - hl - 2, cy - 2, z, cx - hl + 1, cy + 2, z + 9 + s * 3, st.wall, 0.05);
    V.cone(m, cx - hl - 0.5, cy + 0.5, z + 10 + s * 3, 6 + s, 2.4, 0.3, st.roof2, 0.05);
    banner(m, cx + hl + 2, cy + hw, z, 8 + s);
  }

  // ======================================================================
  //  都市の中心（人口の段 stage 0..4、城壁の段 wall 0..3）
  // ======================================================================
  Mo.city = function (sp, stage, wall) {
    return get('city|' + sp + '|' + stage + '|' + wall, () => {
      const st = ST[sp];
      const R = [7, 10, 13, 16, 19][stage];
      const S = R * 2 + 6;
      const m = V.model(S, S, 26 + stage * 2);
      const c = S / 2;
      // 地面（街の土・石畳）
      const gcol = sp === 'islam' || sp === 'india' ? 0xb89c74 : sp === 'steppe' ? 0xa49470 : sp === 'nankai' ? 0x8e7a58 : 0x9a8c74;
      V.cyl(m, c, c, 0, 0, R + 0.5, gcol, 0.1);
      // 家々
      const seed = MM.hashStr(sp) % 97;
      const pts = [];
      for (let q = 0; q < 140; q++) {
        const a = H(q, seed, 7) * Math.PI * 2, rr = 4 + Math.sqrt(H(q, seed, 8)) * (R - 4);
        const x = Math.round(c + Math.cos(a) * rr - 2), y = Math.round(c + Math.sin(a) * rr - 2);
        if (pts.some(p => Math.abs(p[0] - x) < 6 && Math.abs(p[1] - y) < 6)) continue;
        if (Math.hypot(x + 2 - c, y + 2 - c) < 5 + stage) continue;
        pts.push([x, y]);
      }
      const nh = [5, 9, 14, 20, 28][stage];
      pts.slice(0, nh).forEach((p, q) => house(m, st, sp, p[0], p[1], 1, (q % 3 === 0 && stage >= 2) ? 1 : 0, q + seed));
      // 中心
      landmark(m, st, sp, Math.floor(c), Math.floor(c), 1, Math.min(3, stage));
      // 城壁
      if (wall > 0) {
        const wr = R + 1.5;
        const wc = wall === 1 ? (sp === 'steppe' || sp === 'nankai' || sp === 'wa' ? st.wood : st.wall2) : st.stone;
        const wh = [0, 2, 4, 6][wall];
        for (let a = 0; a < 360; a += 1.2) {
          const x = Math.round(c + Math.cos(a * Math.PI / 180) * wr - 0.5), y = Math.round(c + Math.sin(a * Math.PI / 180) * wr - 0.5);
          // 門（南）
          if (a > 84 && a < 96) continue;
          V.box(m, x, y, 1, x, y, wh, wc, 0.08);
          if (wall >= 2 && (Math.round(a / 1.2) % 3 === 0)) V.set(m, x, y, wh + 1, wc);
        }
        if (wall >= 2) for (let t = 0; t < 8; t++) {
          const a = t * Math.PI / 4 + Math.PI / 8;
          const x = Math.round(c + Math.cos(a) * wr - 1), y = Math.round(c + Math.sin(a) * wr - 1);
          V.box(m, x, y, 1, x + 2, y + 2, wh + 2 + wall, wc, 0.06);
          if (sp === 'han' || sp === 'wa') V.hip(m, x - 1, y - 1, x + 3, y + 3, wh + 3 + wall, st.roof, 0.06);
          else if (sp === 'europe') V.cone(m, x + 1.5, y + 1.5, wh + 3 + wall, 3, 2, 0.3, st.roof, 0.06);
          else V.box(m, x, y, wh + 3 + wall, x + 2, y + 2, wh + 3 + wall, st.wall2);
        }
      }
      return m;
    });
  };

  // ======================================================================
  //  施設（種類・段・文化圏）
  // ======================================================================
  const FIELD = {
    wa: [0x5eaa4a, 0x76b85a, 0x4a9a52], han: [0x6aa848, 0x8ab858, 0xb8b060], nankai: [0x52a650, 0x6ab858, 0x3e9a58],
    islam: [0xc8b45c, 0xa8a850, 0x8aa048], india: [0x8aac50, 0xb8b058, 0x9ab040], europe: [0xd0bc60, 0x9aac50, 0xb8a050], steppe: [0x9aa860, 0xb0b070, 0x8a9a58]
  };
  function animal(m, x, y, z, col, horse) {
    V.box(m, x, y, z + 1, x + (horse ? 3 : 2), y, z + 2, col);
    V.set(m, x, y, z, DARK); V.set(m, x + (horse ? 3 : 2), y, z, DARK);
    V.box(m, x + (horse ? 4 : 3), y, z + 2, x + (horse ? 4 : 3), y, z + (horse ? 4 : 3), col);
  }
  Mo.building = function (t, lv, sp) {
    return get('b|' + t + '|' + lv + '|' + sp, () => {
      const st = ST[sp];
      const S = 22;
      const m = V.model(S, S, 30);
      const c = 11;
      const g = sp === 'islam' || sp === 'india' ? 0xb49a70 : 0x8e8460;
      if (t === 'farm') {
        const fc = FIELD[sp];
        const n = 2 + lv;
        for (let q = 0; q < n * 2; q++) {
          const fx = 1 + (q % 3) * 7, fy = 1 + Math.floor(q / 3) * 6;
          if (fy + 5 > S) break;
          const col = fc[q % fc.length];
          for (let y = fy; y < fy + 5; y++) for (let x = fx; x < fx + 6; x++) V.set(m, x, y, 0, (y - fy) % 2 ? V.mul(col, 0.88) : V.jit(col, x, y, 0, 0.1));
        }
        if (sp === 'wa' || sp === 'han' || sp === 'nankai') for (let x = 0; x < S; x++) V.set(m, x, 12, 0, 0x5a8ab0);
        house(m, st, sp, 14, 14, 1, 0, 3);
        if (lv >= 2 && sp === 'europe') { V.box(m, 3, 15, 1, 5, 17, 7, st.wall2, 0.05); V.cone(m, 4.5, 16.5, 8, 3, 2, 0.4, st.roof, 0.05); V.box(m, 2, 15, 6, 6, 15, 6, st.wood); V.box(m, 4, 13, 4, 4, 15, 8, st.wood); }
        else if (lv >= 2) { V.cyl(m, 5, 17, 1, 4, 2.2, st.wood, 0.08); V.cone(m, 5, 17, 5, 3, 2.6, 0.4, st.roof, 0.08); }
        if (lv >= 3) house(m, st, sp, 1, 14, 1, 1, 9);
        return m;
      }
      if (t === 'pasture') {
        V.box(m, 1, 1, 0, S - 2, S - 2, 0, 0x8ea458, 0.12);
        for (let x = 1; x < S - 1; x++) { if (x % 2 === 0) { V.set(m, x, 1, 1, st.wood); V.set(m, x, S - 2, 1, st.wood); } }
        for (let y = 1; y < S - 1; y++) { if (y % 2 === 0) { V.set(m, 1, y, 1, st.wood); V.set(m, S - 2, y, 1, st.wood); } }
        const n = 2 + lv * 2;
        for (let q = 0; q < n; q++) animal(m, 3 + (H(q, lv, 3) * 13 | 0), 3 + (H(q, lv, 4) * 13 | 0), 1, [0x8a5a34, 0xe8e2d4, 0x6a4a2a, 0xb08a5a][q % 4], q % 2 === 0);
        if (sp === 'steppe' || lv >= 2) house(m, ST.steppe, 'steppe', 14, 13, 1, 0, 4);
        return m;
      }
      if (t === 'workshop') {
        V.box(m, 2, 4, 0, 19, 18, 0, g, 0.1);
        house(m, st, sp, 3, 6, 1, 1, 21);
        V.box(m, 13, 7, 1, 16, 10, 3 + lv * 2, 0x8a7a6a, 0.08);
        V.box(m, 14, 8, 4 + lv * 2, 15, 9, 5 + lv * 2, DARK);
        if (lv >= 2) { V.cyl(m, 15, 15, 1, 3, 2.4, 0xa0503a, 0.08); V.dome(m, 15, 15, 4, 2.4, 0x8a4030, 0.08); }
        if (lv >= 3) house(m, st, sp, 3, 13, 1, 0, 22);
        V.box(m, 9, 15, 1, 10, 16, 1, IRON);
        return m;
      }
      if (t === 'market') {
        V.box(m, 1, 1, 0, 20, 20, 0, g, 0.1);
        const n = 3 + lv * 2;
        for (let q = 0; q < n; q++) {
          const x = 2 + (q % 4) * 5, y = 2 + Math.floor(q / 4) * 6;
          const col = CLOTH[(q + lv) % CLOTH.length];
          V.box(m, x, y, 1, x, y, 2, st.wood); V.box(m, x + 3, y, 1, x + 3, y, 2, st.wood);
          V.box(m, x, y, 3, x + 3, y + 2, 3, col);
          V.box(m, x + 1, y + 1, 1, x + 2, y + 1, 1, CLOTH[(q * 3 + 1) % CLOTH.length]);
        }
        if (lv >= 2) {
          if (sp === 'islam') { V.box(m, 6, 13, 1, 15, 19, 4, st.wall, 0.06); V.dome(m, 8, 16.5, 5, 2.5, st.wall2, 0.05); V.dome(m, 13, 16.5, 5, 2.5, st.wall2, 0.05); }
          else house(m, st, sp, 7, 13, 1, 2, 31);
        }
        if (lv >= 3) { V.box(m, 17, 14, 1, 19, 16, 6, st.wall2, 0.05); V.set(m, 18, 15, 7, st.gold); }
        return m;
      }
      if (t === 'barracks') {
        V.box(m, 1, 1, 0, 20, 20, 0, 0x9a8a68, 0.1);
        for (let q = 0; q < 2 + lv; q++) {
          const x = 2 + (q % 3) * 6, y = 2 + Math.floor(q / 3) * 7;
          if (sp === 'steppe') { V.cyl(m, x + 2, y + 2, 1, 2, 2, st.wall); V.dome(m, x + 2, y + 2, 3, 2, st.roof, 0.05, 0.6); }
          else { V.gable(m, x, y, x + 4, y + 4, 1, q % 2 ? 0xd8d0bc : 0xc8bca4, 0.06); }
        }
        banner(m, 17, 17, 1, 12);
        if (lv >= 2) { for (let x = 1; x < 21; x++) { V.set(m, x, 20, 1, st.wood); V.set(m, x, 20, 2, st.wood); } }
        if (lv >= 3) { V.box(m, 2, 14, 1, 9, 18, 3, st.wood, 0.08); V.gable(m, 2, 13, 9, 19, 4, st.roof2, 0.06); }
        V.box(m, 12, 12, 1, 12, 12, 3, st.wood); V.box(m, 11, 12, 3, 13, 12, 3, st.wood);
        return m;
      }
      if (t === 'academy') {
        V.box(m, 1, 1, 0, 20, 20, 0, 0x9c9480, 0.08);
        if (sp === 'islam') {
          // マドラサ：中庭を囲む建物とイーワーン
          V.box(m, 2, 2, 1, 19, 19, 4 + lv, st.wall, 0.05);
          V.box(m, 6, 6, 1, 15, 15, 4 + lv, null);
          V.box(m, 6, 6, 1, 15, 15, 1, 0x6aa0b0);
          V.box(m, 8, 17, 1, 13, 19, 7 + lv, st.wall2, 0.04);
          V.box(m, 9, 19, 1, 12, 19, 5 + lv, 0x2a6a88);
          if (lv >= 2) V.dome(m, 4.5, 4.5, 5 + lv, 2.5, st.dome, 0.05);
          if (lv >= 3) { V.box(m, 17, 2, 1, 18, 3, 14, st.wall2, 0.04); V.set(m, 17, 2, 15, st.dome); }
          return m;
        }
        if (sp === 'europe') {
          V.box(m, 2, 2, 1, 19, 6, 4, st.wall, 0.05); V.gable(m, 2, 1, 19, 7, 5, st.roof, 0.06);
          V.box(m, 2, 7, 1, 6, 19, 4, st.wall, 0.05); V.gable(m, 1, 7, 7, 19, 5, st.roof, 0.06);
          if (lv >= 2) { V.box(m, 15, 9, 1, 18, 12, 9 + lv, st.wall, 0.05); V.cone(m, 16.5, 10.5, 10 + lv, 4, 2.2, 0.3, st.roof2); }
          if (lv >= 3) { V.box(m, 8, 14, 1, 18, 19, 4, st.wall, 0.05); V.gable(m, 8, 13, 18, 20, 5, st.roof, 0.06); }
          return m;
        }
        // 東アジア・インド・南海・草原：講堂と書庫
        V.box(m, 3, 3, 1, 18, 11, 3, st.wall, 0.05);
        if (sp === 'han' || sp === 'wa') V.eaves(m, 3, 3, 18, 11, 4, st.roof, 0.06);
        else V.gable(m, 2, 2, 19, 12, 4, st.roof, 0.06);
        if (lv >= 2) { V.box(m, 5, 14, 1, 10, 18, 4, st.wall2, 0.05); V.hip(m, 4, 13, 11, 19, 5, st.roof2, 0.06); }
        if (lv >= 3) { V.box(m, 14, 14, 1, 17, 17, 8, st.wall, 0.05); V.hip(m, 13, 13, 18, 18, 9, st.roof, 0.06); V.set(m, 15, 15, 12, st.gold); }
        return m;
      }
      if (t === 'temple') {
        V.box(m, 1, 1, 0, 20, 20, 0, 0x9c9480, 0.08);
        templeOf(m, st, sp, lv);
        return m;
      }
      if (t === 'port') {
        // 桟橋と船（港の区画は海側）
        for (let x = 2; x < 20; x++) for (let y = 9; y < 12; y++) V.set(m, x, y, 1, V.jit(st.wood, x, y, 1, 0.15));
        for (let x = 2; x < 20; x += 3) { V.set(m, x, 9, 0, st.wood); V.set(m, x, 11, 0, st.wood); }
        house(m, st, sp, 2, 1, 1, 0, 41);
        if (lv >= 2) house(m, st, sp, 9, 1, 1, 1, 42);
        if (lv >= 3) { V.box(m, 16, 1, 1, 18, 3, 8, st.stone, 0.05); V.box(m, 16, 1, 9, 18, 3, 9, 0xf0d060); }
        return m;
      }
      return m;
    });
  };

  function templeOf(m, st, sp, lv) {
    if (sp === 'han' || sp === 'wa') {
      // 塔（3・5・7重）
      const tiers = [3, 5, 7][lv - 1];
      let z = 1, r = 4;
      for (let q = 0; q < tiers; q++) {
        const hh = q === 0 ? 3 : 2;
        V.box(m, 11 - Math.ceil(r) + 1, 11 - Math.ceil(r) + 1, z, 11 + Math.floor(r) - 1, 11 + Math.floor(r) - 1, z + hh - 1, sp === 'wa' ? st.wood : st.wall2, 0.05);
        z += hh;
        V.box(m, 11 - Math.ceil(r) - 1, 11 - Math.ceil(r) - 1, z, 11 + Math.floor(r) + 1, 11 + Math.floor(r) + 1, z, st.roof, 0.06);
        z += 1;
        r = Math.max(1.6, r - 0.35);
      }
      V.box(m, 11, 11, z, 11, 11, z + 3, st.gold);
      if (sp === 'wa') { V.box(m, 3, 18, 1, 3, 18, 5, st.trim); V.box(m, 8, 18, 1, 8, 18, 5, st.trim); V.box(m, 2, 18, 5, 9, 18, 5, st.trim); V.box(m, 3, 18, 4, 8, 18, 4, st.trim); }
      else V.box(m, 2, 17, 1, 7, 19, 2, st.wall2);
      return;
    }
    if (sp === 'islam') {
      V.box(m, 3, 5, 1, 17, 18, 4, st.wall, 0.05);
      V.dome(m, 10.5, 11.5, 5, 4 + lv * 0.6, st.dome, 0.05, 1.0);
      const mh = 9 + lv * 3;
      V.box(m, 18, 3, 1, 19, 4, mh, st.wall2, 0.04); V.box(m, 17, 2, mh - 2, 20, 5, mh - 2, st.wall);
      V.cone(m, 19, 4, mh + 1, 3, 1.2, 0.3, st.dome);
      if (lv >= 3) { V.box(m, 1, 3, 1, 2, 4, mh, st.wall2, 0.04); V.cone(m, 2, 4, mh + 1, 3, 1.2, 0.3, st.dome); }
      return;
    }
    if (sp === 'india') {
      V.box(m, 3, 3, 1, 18, 18, 2, st.stone, 0.06);
      V.box(m, 6, 12, 3, 15, 17, 5, st.wall, 0.06);
      const hh = 8 + lv * 3;
      for (let q = 0; q < hh; q++) {
        const r = 4.2 * (1 - Math.pow(q / (hh + 1), 1.5));
        V.box(m, Math.round(10.5 - r), Math.round(8.5 - r), 3 + q, Math.round(10.5 + r), Math.round(8.5 + r), 3 + q, q % 2 ? st.wall2 : st.wall, 0.06);
      }
      V.set(m, 10, 8, 3 + hh, st.gold); V.set(m, 10, 8, 4 + hh, st.gold);
      return;
    }
    if (sp === 'nankai') {
      V.box(m, 2, 2, 1, 19, 19, 1, st.stone, 0.06);
      V.box(m, 4, 4, 2, 17, 17, 3, st.stone, 0.06);
      const hh = 7 + lv * 3;
      // 金色の仏塔（ストゥーパ）
      V.dome(m, 11, 11, 4, 5, st.gold, 0.05, 0.8);
      V.cone(m, 11, 11, 8, hh, 2.2, 0.3, st.gold, 0.04);
      if (lv >= 2) { V.cone(m, 5, 5, 4, 5, 1.4, 0.3, st.gold); V.cone(m, 17, 5, 4, 5, 1.4, 0.3, st.gold); }
      if (lv >= 3) { V.cone(m, 5, 17, 4, 5, 1.4, 0.3, st.gold); V.cone(m, 17, 17, 4, 5, 1.4, 0.3, st.gold); }
      return;
    }
    if (sp === 'steppe') {
      // チベット式の白い仏塔と経の旗
      V.box(m, 7, 7, 1, 14, 14, 3, st.wall, 0.04);
      V.dome(m, 10.5, 10.5, 4, 3.5, st.wall, 0.04, 0.9);
      V.cone(m, 10.5, 10.5, 7, 4 + lv * 2, 1.3, 0.3, st.gold);
      for (let x = 2; x < 20; x += 2) V.set(m, x, 18, 6, CLOTH[x % CLOTH.length]);
      V.box(m, 1, 18, 1, 1, 18, 7, st.wood); V.box(m, 20, 18, 1, 20, 18, 7, st.wood);
      if (lv >= 2) house(m, st, 'steppe', 2, 2, 1, 0, 51);
      if (lv >= 3) house(m, st, 'steppe', 14, 2, 1, 0, 52);
      return;
    }
    // europe：教会 → 大聖堂
    const hl = 4 + lv * 2;
    V.box(m, 11 - hl, 8, 1, 11 + hl - 2, 14, 5 + lv, st.wall, 0.05);
    V.gable(m, 11 - hl, 7, 11 + hl - 2, 15, 6 + lv, st.roof2, 0.06);
    V.box(m, 11 + hl - 2, 9, 1, 11 + hl, 13, 9 + lv * 3, st.wall, 0.05);
    V.cone(m, 11 + hl - 0.5, 11.5, 10 + lv * 3, 5 + lv, 2.5, 0.3, st.roof2, 0.05);
    if (lv >= 3) { V.box(m, 11 - hl - 2, 9, 1, 11 - hl, 13, 12, st.wall, 0.05); V.cone(m, 11 - hl - 0.5, 11.5, 13, 5, 2.5, 0.3, st.roof2, 0.05); }
  }

  // 足場（普請中）
  Mo.scaffold = function () {
    return get('scaffold', () => {
      const m = V.model(16, 16, 12);
      for (let x = 2; x <= 13; x += 3) for (let y = 2; y <= 13; y += 11) V.box(m, x, y, 0, x, y, 9, 0x9a7040);
      for (let y = 2; y <= 13; y += 3) for (let x = 2; x <= 13; x += 11) V.box(m, x, y, 0, x, y, 9, 0x9a7040);
      for (let z = 3; z <= 9; z += 3) { V.box(m, 2, 2, z, 13, 2, z, 0xb08850); V.box(m, 2, 13, z, 13, 13, z, 0xb08850); V.box(m, 2, 2, z, 2, 13, z, 0xb08850); V.box(m, 13, 2, z, 13, 13, z, 0xb08850); }
      V.box(m, 5, 5, 0, 10, 10, 2, 0xc8b48a, 0.1);
      return m;
    });
  };

  // ======================================================================
  //  大建築（記念碑）
  // ======================================================================
  Mo.monument = function (sp) {
    return get('mon|' + sp, () => {
      const st = ST[sp];
      const m = V.model(30, 30, 44);
      V.box(m, 1, 1, 0, 28, 28, 1, st.stone, 0.06);
      if (sp === 'wa') {
        // 大仏殿
        V.box(m, 4, 6, 2, 25, 23, 9, st.wood, 0.05);
        V.box(m, 6, 23, 2, 23, 23, 9, st.wall2);
        let z = V.eaves(m, 4, 6, 25, 23, 10, st.roof, 0.05);
        V.box(m, 8, 10, z, 21, 19, z + 2, st.wood); V.eaves(m, 8, 10, 21, 19, z + 3, st.roof, 0.05);
        V.set(m, 4, 14, 12, st.gold); V.set(m, 25, 14, 12, st.gold);
      } else if (sp === 'han') {
        // 九重の塔
        let z = 2, r = 7;
        for (let q = 0; q < 9; q++) { V.box(m, 15 - Math.round(r) + 1, 15 - Math.round(r) + 1, z, 15 + Math.round(r) - 1, 15 + Math.round(r) - 1, z + 2, st.wall2, 0.05); z += 3; V.eaves(m, 15 - Math.round(r) + 1, 15 - Math.round(r) + 1, 15 + Math.round(r) - 1, 15 + Math.round(r) - 1, z, st.roof, 0.05); z += 1; r = Math.max(2.5, r - 0.5); }
        V.box(m, 15, 15, z, 15, 15, z + 3, st.gold);
      } else if (sp === 'islam') {
        // 大モスク
        V.box(m, 3, 3, 2, 26, 26, 8, st.wall, 0.04);
        V.dome(m, 15, 15, 9, 9, st.dome, 0.04, 1.05);
        V.set(m, 15, 15, 19, st.gold);
        for (const [x, y] of [[2, 2], [26, 2], [2, 26], [26, 26]]) { V.box(m, x, y, 2, x + 1, y + 1, 30, st.wall2, 0.04); V.cone(m, x + 1, y + 1, 31, 4, 1.4, 0.3, st.dome); }
      } else if (sp === 'india') {
        // 大寺院（ゴープラム）
        for (let q = 0; q < 26; q++) {
          const r = 12 * (1 - Math.pow(q / 27, 1.4));
          V.box(m, Math.round(15 - r), Math.round(15 - r * 0.7), 2 + q, Math.round(15 + r), Math.round(15 + r * 0.7), 2 + q, q % 3 === 0 ? st.trim : (q % 2 ? st.wall2 : st.wall), 0.05);
        }
        V.box(m, 15, 15, 28, 15, 15, 30, st.gold);
      } else if (sp === 'nankai') {
        // 五つの塔の寺院
        V.box(m, 3, 3, 2, 26, 26, 4, st.stone, 0.06); V.box(m, 6, 6, 5, 23, 23, 7, st.stone, 0.06);
        const tw = (cx, cy, h, r) => { for (let q = 0; q < h; q++) V.cyl(m, cx, cy, 8 + q, 8 + q, Math.max(0.5, r * (1 - q / (h + 1)) + (q % 3 === 0 ? 0.6 : 0)), q % 3 ? st.wall : st.wall2, 0.06); };
        tw(15, 15, 26, 5); tw(8, 8, 15, 3); tw(22, 8, 15, 3); tw(8, 22, 15, 3); tw(22, 22, 15, 3);
      } else if (sp === 'europe') {
        // ゴシックの大聖堂
        V.box(m, 3, 10, 2, 22, 19, 14, st.wall, 0.04);
        V.gable(m, 3, 9, 22, 20, 15, st.roof2, 0.05);
        V.box(m, 22, 9, 2, 27, 12, 26, st.wall, 0.04); V.box(m, 22, 17, 2, 27, 20, 26, st.wall, 0.04);
        V.cone(m, 24.5, 10.5, 27, 10, 2.4, 0.3, st.roof2); V.cone(m, 24.5, 18.5, 27, 10, 2.4, 0.3, st.roof2);
        V.cyl(m, 26, 14.5, 9, 11, 1.6, 0x6a9ad0);
      } else {
        // 草原：大オルド（巨大な天幕）
        V.cyl(m, 15, 15, 2, 9, 12, st.wall, 0.04);
        V.dome(m, 15, 15, 10, 12, st.roof, 0.04, 0.55);
        V.cyl(m, 15, 15, 17, 19, 2, st.gold);
        for (let q = 0; q < 9; q++) { const a = q / 9 * Math.PI * 2; V.box(m, Math.round(15 + Math.cos(a) * 14), Math.round(15 + Math.sin(a) * 14), 1, Math.round(15 + Math.cos(a) * 14), Math.round(15 + Math.sin(a) * 14), 14, st.wood); V.set(m, Math.round(15 + Math.cos(a) * 14), Math.round(15 + Math.sin(a) * 14), 14, 0xf0f0f0); }
      }
      banner(m, 28, 28, 1, 16);
      return m;
    });
  };

  // ======================================================================
  //  兵（隊列）
  // ======================================================================
  function man(m, x, y, z, look, team) {
    // 6段ほどの小さな人
    const body = team ? TEAM : 0x7a6a50;
    if (look === 'sam') {
      V.box(m, x, y, z, x + 1, y, z + 1, DARK);
      V.box(m, x, y, z + 2, x + 1, y + 1, z + 4, 0xa02828);
      V.box(m, x - 1, y, z + 3, x - 1, y + 1, z + 4, DARK); V.box(m, x + 2, y, z + 3, x + 2, y + 1, z + 4, DARK);
      V.box(m, x, y, z + 5, x + 1, y + 1, z + 5, DARK); V.set(m, x, y, z + 6, 0xe0b040); V.set(m, x + 1, y, z + 6, 0xe0b040);
      V.box(m, x - 1, y + 2, z + 3, x + 2, y + 2, z + 5, TEAM);
      V.box(m, x + 3, y, z + 2, x + 3, y, z + 8, 0x8a6a40);
      return;
    }
    V.box(m, x, y, z, x + 1, y, z + 1, DARK);
    V.box(m, x, y, z + 2, x + 1, y + 1, z + 4, look === 'mar' ? 0xd8ccb0 : body);
    V.box(m, x, y, z + 5, x + 1, y + 1, z + 5, SKIN);
    if (look === 'foot' || look === 'mar') { V.box(m, x, y, z + 6, x + 1, y + 1, z + 6, look === 'mar' ? 0xd8ccb0 : IRON); V.box(m, x + 2, y, z + 1, x + 2, y, z + 9, 0x8a6a40); V.set(m, x + 2, y, z + 10, IRON); if (look === 'mar') V.box(m, x - 1, y, z + 2, x - 1, y + 1, z + 4, TEAM); }
    else if (look === 'bow') { V.box(m, x, y, z + 6, x + 1, y + 1, z + 6, 0x6a5030); V.box(m, x + 2, y, z + 2, x + 2, y, z + 6, 0x6a4a28); }
    else if (look === 'xbow') { V.box(m, x, y, z + 6, x + 1, y + 1, z + 6, IRON); V.box(m, x - 1, y - 1, z + 4, x + 2, y - 1, z + 4, 0x6a4a28); V.box(m, x - 2, y, z + 2, x - 2, y + 1, z + 4, IRON); }
  }
  function horse(m, x, y, z, col, barding) {
    V.box(m, x, y, z, x, y, z + 1, DARK); V.box(m, x + 4, y, z, x + 4, y, z + 1, DARK);
    V.box(m, x, y + 1, z, x, y + 1, z + 1, DARK); V.box(m, x + 4, y + 1, z, x + 4, y + 1, z + 1, DARK);
    V.box(m, x, y, z + 2, x + 4, y + 1, z + 3, barding || col);
    V.box(m, x + 5, y, z + 3, x + 5, y + 1, z + 5, col); V.box(m, x + 6, y, z + 5, x + 6, y + 1, z + 5, col);
    V.set(m, x - 1, y, z + 3, DARK);
  }
  function rider(m, x, y, z, look) {
    const cx = x + 2;
    if (look === 'kni') {
      V.box(m, cx, y, z, cx + 1, y + 1, z + 3, IRON); V.box(m, cx, y, z + 4, cx + 1, y + 1, z + 4, 0x7a8088);
      V.box(m, cx + 2, y, z + 2, cx + 8, y, z + 2, 0x8a6a40); V.box(m, cx - 1, y + 1, z + 1, cx - 1, y + 1, z + 3, TEAM);
      return;
    }
    if (look === 'mam') {
      V.box(m, cx, y, z, cx + 1, y + 1, z + 2, IRON); V.box(m, cx, y, z + 3, cx + 1, y + 1, z + 3, SKIN); V.box(m, cx, y, z + 4, cx + 1, y + 1, z + 4, 0xf0ece0);
      V.box(m, cx - 1, y, z + 1, cx - 1, y + 1, z + 2, TEAM); V.box(m, cx + 2, y, z + 1, cx + 2, y, z + 6, 0x8a6a40);
      return;
    }
    if (look === 'hawk') {
      V.box(m, cx, y, z, cx + 1, y + 1, z + 2, 0x3a5a8a); V.box(m, cx, y, z + 3, cx + 1, y + 1, z + 3, SKIN); V.box(m, cx, y, z + 4, cx + 1, y + 1, z + 4, 0x6a4a2a);
      V.box(m, cx + 2, y, z, cx + 2, y, z + 4, 0x6a4a28); V.set(m, cx - 1, y + 1, z + 2, TEAM);
      return;
    }
    // horse（ふつうの騎兵）
    V.box(m, cx, y, z, cx + 1, y + 1, z + 2, TEAM); V.box(m, cx, y, z + 3, cx + 1, y + 1, z + 3, SKIN); V.box(m, cx, y, z + 4, cx + 1, y + 1, z + 4, IRON);
    V.box(m, cx + 2, y, z + 1, cx + 2, y, z + 7, 0x8a6a40); V.set(m, cx + 2, y, z + 8, IRON);
  }
  function elephant(m, x, y, z) {
    const G = 0x8a8a84;
    for (const [a, b] of [[0, 0], [5, 0], [0, 3], [5, 3]]) V.box(m, x + a, y + b, z, x + a + 1, y + b, z + 2, G);
    V.box(m, x, y, z + 3, x + 6, y + 3, z + 6, G, 0.06);
    V.box(m, x + 7, y, z + 4, x + 8, y + 3, z + 7, G); V.box(m, x + 9, y + 1, z + 1, x + 9, y + 2, z + 5, G);
    V.set(m, x + 9, y, z + 3, 0xf0ece0); V.set(m, x + 9, y + 3, z + 3, 0xf0ece0);
    V.box(m, x + 7, y - 1, z + 5, x + 7, y - 1, z + 7, 0x9a9a94); V.box(m, x + 7, y + 4, z + 5, x + 7, y + 4, z + 7, 0x9a9a94);
    V.box(m, x + 1, y, z + 7, x + 5, y + 3, z + 9, TEAM); V.box(m, x + 1, y, z + 10, x + 5, y + 3, z + 10, 0xe0b040);
    V.box(m, x + 2, y + 1, z + 11, x + 3, y + 2, z + 12, SKIN);
  }
  const MOUNTED = { horse: 1, hawk: 1, mam: 1, kni: 1 };
  const HORSECOL = { horse: 0x7a5434, hawk: 0xb08a5a, mam: 0xd8d0c0, kni: 0x5a4a3a };
  // 隊列の模型：look（兵の姿）と人数 n（3..7）
  Mo.army = function (look, n, sea) {
    return get('army|' + look + '|' + n + '|' + (sea ? 1 : 0), () => {
      const m = V.model(30, 26, 22);
      if (sea) {
        // 船（帆に旗の色）
        V.box(m, 4, 9, 0, 25, 16, 2, 0x6a4a2a, 0.08);
        V.box(m, 2, 10, 1, 3, 15, 3, 0x6a4a2a); V.box(m, 26, 10, 1, 27, 15, 4, 0x6a4a2a);
        V.box(m, 5, 10, 3, 24, 15, 3, 0x8a6a40);
        V.box(m, 14, 12, 4, 14, 13, 18, 0x5a4030);
        V.box(m, 9, 13, 7, 19, 13, 16, TEAM); V.box(m, 9, 13, 16, 19, 13, 16, TEAM2);
        V.box(m, 7, 12, 4, 7, 12, 6, IRON); V.box(m, 21, 12, 4, 21, 12, 6, IRON);
        return m;
      }
      const pos = [];
      const cols = look === 'ele' ? 2 : 3;
      const dx = MOUNTED[look] ? 9 : (look === 'ele' ? 12 : 5), dy = look === 'ele' ? 9 : (MOUNTED[look] ? 6 : 5);
      for (let q = 0; q < n; q++) pos.push([3 + (q % cols) * dx + (Math.floor(q / cols) % 2) * (dx / 2 | 0), 3 + Math.floor(q / cols) * dy]);
      for (const [x, y] of pos) {
        if (x > 28 || y > 22) continue;
        if (look === 'ele') { elephant(m, x, y, 0); continue; }
        if (MOUNTED[look]) {
          const bard = look === 'kni' ? TEAM2 : null;
          horse(m, x, y, 0, HORSECOL[look], bard);
          rider(m, x, y, 4, look);
          continue;
        }
        man(m, x, y, 0, look, true);
      }
      // 旗手
      banner(m, 1, 22, 0, 15);
      return m;
    });
  };

  // ======================================================================
  //  木・山
  // ======================================================================
  Mo.tree = function (kind, v) {
    return get('tree|' + kind + '|' + v, () => {
      const m = V.model(9, 9, 16);
      const g = [0x2f5e34, 0x3a6a3a, 0x284e2e][v % 3];
      if (kind === 'conifer' || kind === 'snowpine') {
        V.box(m, 4, 4, 0, 4, 4, 2, 0x5a3e28);
        for (let q = 0; q < 3; q++) V.cone(m, 4.5, 4.5, 2 + q * 3, 5, 3.6 - q * 0.8, 0.8, g, 0.12);
        if (kind === 'snowpine') { V.cone(m, 4.5, 4.5, 11, 2, 1.2, 0.4, 0xf0f4f8); V.set(m, 4, 4, 13, 0xf0f4f8); }
        return m;
      }
      if (kind === 'palm') {
        for (let z = 0; z < 9; z++) V.set(m, 4 + (z > 5 ? 1 : 0), 4, z, 0x8a6a40);
        const tc = 0x3a8a3a;
        for (let a = 0; a < 6; a++) { const ang = a / 6 * Math.PI * 2; for (let r = 1; r <= 4; r++) V.set(m, Math.round(5 + Math.cos(ang) * r), Math.round(4 + Math.sin(ang) * r), 9 - (r > 2 ? r - 2 : 0), V.jit(tc, a, r, 9, 0.15)); }
        V.set(m, 5, 4, 9, tc);
        return m;
      }
      if (kind === 'jungle') {
        V.box(m, 4, 4, 0, 4, 4, 4, 0x5a3e28);
        V.dome(m, 4.5, 4.5, 4, 4.4, [0x245a2a, 0x2e6a30, 0x1e5028][v % 3], 0.16, 1.1);
        return m;
      }
      if (kind === 'olive' || kind === 'acacia') {
        V.box(m, 4, 4, 0, 4, 4, 3, 0x6a5030);
        if (kind === 'acacia') { V.cyl(m, 4.5, 4.5, 4, 5, 4, 0x6a8a3a, 0.15); }
        else V.dome(m, 4.5, 4.5, 3, 2.8, 0x7a9050, 0.15, 0.9);
        return m;
      }
      if (kind === 'cypress') { V.box(m, 4, 4, 0, 4, 4, 1, 0x5a3e28); V.cone(m, 4.5, 4.5, 1, 11, 1.6, 0.5, 0x2a4a2c, 0.12); return m; }
      if (kind === 'shrub') { V.dome(m, 4.5, 4.5, 0, 2.2, [0x8a8a50, 0x9a9050, 0x7a8048][v % 3], 0.2, 0.8); return m; }
      // broadleaf
      V.box(m, 4, 4, 0, 4, 4, 3, 0x5a3e28);
      V.dome(m, 4.5, 4.5, 3, 3.8, [0x3f7a38, 0x4a8840, 0x356a30][v % 3], 0.16, 1.15);
      return m;
    });
  };
  Mo.peak = function (v, snow) {
    return get('peak|' + v + '|' + snow, () => {
      const m = V.model(26, 26, 22);
      const h = 14 + (v % 3) * 3;
      const rock = [0x7a7064, 0x6e6a62, 0x847a6a][v % 3];
      for (let q = 0; q < h; q++) {
        const t = q / h;
        const r = 12 * Math.pow(1 - t, 1.25);
        for (let y = Math.floor(13 - r); y <= Math.ceil(13 + r); y++) for (let x = Math.floor(13 - r); x <= Math.ceil(13 + r); x++) {
          const dx = x + 0.5 - 13, dy = y + 0.5 - 13;
          const nz = MM.hash2(x * 3 + v, y * 5, q) * 0.9 + MM.vnoise(x * 0.4 + v * 7, y * 0.4, q * 0.3 + 3) * 2.4;
          if (Math.hypot(dx, dy) > r + nz - 1.4) continue;
          let col = V.jit(rock, x, y, q, 0.14);
          if (snow && t > 0.55 - MM.hash2(x, y, v) * 0.15) col = V.jit(0xf2f4f6, x, y, q, 0.05);
          else if (q < 2) col = V.jit(0x6a7a4a, x, y, q, 0.15);
          V.set(m, x, y, q, col);
        }
      }
      return m;
    });
  };

  // 隊商（ラクダ・馬車）と交易船
  Mo.caravan = function (kind) {
    return get('car|' + kind, () => {
      const m = V.model(18, 8, 10);
      if (kind === 'ship') {
        V.box(m, 3, 2, 0, 14, 5, 1, 0x6a4a2a, 0.08); V.box(m, 1, 3, 1, 2, 4, 2, 0x6a4a2a); V.box(m, 15, 3, 1, 16, 4, 2, 0x6a4a2a);
        V.box(m, 8, 3, 2, 8, 4, 9, 0x5a4030); V.box(m, 5, 3, 4, 11, 3, 8, 0xf0ece0);
        return m;
      }
      if (kind === 'camel') {
        for (const x0 of [1, 9]) {
          V.box(m, x0, 3, 0, x0, 3, 2, 0x8a6a40); V.box(m, x0 + 4, 3, 0, x0 + 4, 3, 2, 0x8a6a40);
          V.box(m, x0, 3, 3, x0 + 4, 4, 4, 0xc8a070); V.box(m, x0 + 1, 3, 5, x0 + 3, 4, 5, 0xc8a070); V.box(m, x0 + 1, 2, 5, x0 + 3, 5, 6, CLOTH[x0 % 7]);
          V.box(m, x0 + 5, 3, 4, x0 + 5, 4, 6, 0xc8a070); V.set(m, x0 + 6, 3, 6, 0xc8a070);
        }
        return m;
      }
      // 馬と荷車
      horse(m, 10, 3, 0, 0x7a5434);
      V.box(m, 2, 2, 1, 8, 5, 2, 0x8a6a40); V.box(m, 3, 2, 3, 7, 5, 4, CLOTH[2]); V.set(m, 3, 1, 0, DARK); V.set(m, 7, 1, 0, DARK); V.set(m, 3, 6, 0, DARK); V.set(m, 7, 6, 0, DARK);
      return m;
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
