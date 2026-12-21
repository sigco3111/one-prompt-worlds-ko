// ふみあと崖町 ― 建物・道・小物のドット絵
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, U = FM.U, A = FM.Art;
  const { mk, R, P, line, circ, shade, outline } = A;
  const CS = D.CS;
  const MX = 10, MY = 30; // 建物キャンバスの余白（左右・上）
  const h2 = (x, y, s) => U.hash2(x, y, s || 7);

  // ---------------- 壁と屋根の部品 ----------------
  function planks(g, x, y, w, h, base, vertical) {
    for (let i = 0; i < (vertical ? w : h); i++) {
      const band = Math.floor(i / 4);
      const c = shade(base, 0.9 + (h2(band, 3) * 0.2));
      if (vertical) R(g, x + i, y, 1, h, c); else R(g, x, y + i, w, 1, c);
    }
    g.fillStyle = shade(base, 0.62);
    if (vertical) { for (let i = 4; i < w; i += 4) g.fillRect(x + i, y, 1, h); }
    else { for (let i = 4; i < h; i += 4) g.fillRect(x, y + i, w, 1); }
    // 釘・節
    for (let k = 0; k < (w * h) / 60; k++) P(g, x + Math.floor(h2(k, w) * w), y + Math.floor(h2(k, h, 3) * h), shade(base, 0.7));
  }
  function stones(g, x, y, w, h, base, sz) {
    sz = sz || 5;
    R(g, x, y, w, h, shade(base, 0.6));
    for (let r = 0; r * (sz - 1) < h; r++) {
      const off = (r % 2) * Math.floor(sz * 0.6);
      for (let cx = -off; cx < w; cx += sz + 2) {
        const bw = sz + 1 + Math.floor(h2(cx, r, 5) * 2), bh = sz - 2;
        const c = shade(base, 0.85 + h2(cx, r, 9) * 0.3);
        const x0 = Math.max(x, x + cx), x1 = Math.min(x + w, x + cx + bw);
        if (x1 <= x0) continue;
        const yy = y + r * (sz - 1);
        if (yy >= y + h) continue;
        R(g, x0, yy, x1 - x0, Math.min(bh, y + h - yy), c);
        R(g, x0, yy, x1 - x0, 1, shade(c, 1.15));
      }
    }
  }
  function plaster(g, x, y, w, h, base, beam) {
    R(g, x, y, w, h, base);
    for (let k = 0; k < w * h / 18; k++) P(g, x + Math.floor(h2(k, 1) * w), y + Math.floor(h2(k, 2) * h), shade(base, 0.93));
    if (beam) {
      R(g, x, y, w, 2, beam); R(g, x, y + h - 2, w, 2, beam);
      for (let i = 0; i < w; i += 12) R(g, x + i, y, 2, h, beam);
      line(g, x + 2, y + h - 2, x + 11, y + 2, beam, 2);
    }
  }
  function roofGable(g, x0, x1, yApex, yBase, col, kind) {
    const cx = (x0 + x1) / 2;
    const hgt = yBase - yApex;
    for (let y = yApex; y <= yBase; y++) {
      const t = (y - yApex) / hgt;
      const half = (x1 - x0) / 2 * t + 1;
      const row = Math.floor((y - yApex) / 3);
      const c = kind === 'thatch' ? shade(col, 0.85 + h2(row, 2) * 0.3) : shade(col, (row % 2 ? 0.9 : 1.02));
      R(g, cx - half, y, half * 2, 1, c);
      if (kind !== 'thatch' && (y - yApex) % 3 === 0) {
        g.fillStyle = shade(col, 0.68);
        for (let xx = Math.floor(cx - half) + (row % 2) * 2; xx < cx + half; xx += 4) g.fillRect(xx, y, 1, 3);
      }
      if (kind === 'thatch') { if (h2(y, 9) < 0.5) P(g, cx - half + Math.floor(h2(y, 4) * half * 2), y, shade(col, 1.25)); }
    }
    R(g, x0 - 1, yBase, x1 - x0 + 2, 2, shade(col, 0.6));
    // 棟
    R(g, cx - 1, yApex - 1, 3, 2, shade(col, 0.7));
  }
  function roofDome(g, x0, x1, yTop, yBase, col) {
    const cx = (x0 + x1) / 2, rx = (x1 - x0) / 2, ry = yBase - yTop;
    for (let y = yTop; y <= yBase; y++) {
      const t = (yBase - y) / ry;
      const half = rx * Math.sqrt(Math.max(0, 1 - t * t)) + 1;
      R(g, cx - half, y, half * 2, 1, shade(col, 0.88 + h2(y, 3) * 0.2));
    }
    for (let k = 0; k < 40; k++) {
      const a = h2(k, 5) * Math.PI, rr = h2(k, 6);
      P(g, cx + Math.cos(a) * rx * rr, yBase - Math.sin(a) * ry * rr, h2(k, 7) < 0.5 ? shade(col, 1.3) : '#8bc45a');
    }
    R(g, x0, yBase, x1 - x0, 2, shade(col, 0.6));
  }
  function chimney(g, x, y, h, col) {
    stones(g, x, y, 6, h, col || '#9a5a40', 3);
    R(g, x - 1, y - 2, 8, 2, shade(col || '#9a5a40', 0.6));
  }
  function windowFrame(g, x, y, w, h, frame) {
    R(g, x - 1, y - 1, w + 2, h + 2, frame || '#4a3020');
    R(g, x, y, w, h, '#20283a');
    R(g, x + (w >> 1), y, 1, h, frame || '#4a3020');
    R(g, x, y + (h >> 1), w, 1, frame || '#4a3020');
  }

  // ---------------- 建物 ----------------
  const bcache = new Map();
  function building(s) {
    const style = s.type === 'house' ? (s.style || styleFor(s.com)) : s.type;
    const key = s.type + '|' + style + '|' + (s.flip ? 1 : 0);
    let o = bcache.get(key);
    if (!o) { o = paint(s.type, style, s); bcache.set(key, o); }
    return o;
  }
  function styleFor(com) { return com === 'fish' ? 'fishN' : com === 'fire' ? 'fireN' : com === 'vine' ? 'vineN' : com === 'bee' ? 'beeN' : 'plain'; }

  function paint(type, style, s) {
    const def = D.B[type];
    const W = def.w * CS, H = def.h * CS;
    const [bc, bg] = mk(W + MX * 2, H + MY);
    const [fc, fg] = mk(W + MX * 2, H + MY);
    const win = []; // 夜に光る窓 {x,y,w,h}
    const ox = MX, oy = MY;
    const fn = PAINT[type === 'house' ? 'house_' + style : type];
    if (fn) fn(bg, fg, ox, oy, W, H, win);
    else { R(bg, ox, oy, W, H, '#8a6a4a'); }
    return { back: bc, front: fc, win, ox: MX, oy: MY };
  }

  function sideWalls(fg, ox, oy, W, H, col, top) {
    R(fg, ox, oy + top, 3, H - top, col); R(fg, ox + W - 3, oy + top, 3, H - top, col);
    R(fg, ox, oy + top, 3, 1, shade(col, 1.2)); R(fg, ox + W - 3, oy + top, 3, 1, shade(col, 1.2));
    R(fg, ox + 2, oy + top, 1, H - top, shade(col, 0.7)); R(fg, ox + W - 3, oy + top, 1, H - top, shade(col, 0.7));
  }
  function floorStrip(fg, ox, oy, W, H, col) {
    R(fg, ox, oy + H - 2, W, 2, col); R(fg, ox, oy + H - 2, W, 1, shade(col, 1.2));
  }
  function bed(g, x, y, blanket) {
    R(g, x, y - 5, 12, 3, '#6a4a30'); R(g, x, y - 7, 2, 5, '#5a3a24'); R(g, x + 11, y - 6, 1, 4, '#5a3a24');
    R(g, x + 1, y - 7, 10, 2, blanket); R(g, x + 1, y - 8, 3, 2, '#ece6d8');
  }
  function table(g, x, y) { R(g, x, y - 6, 8, 1, '#8a6038'); R(g, x + 1, y - 5, 1, 5, '#6a4628'); R(g, x + 6, y - 5, 1, 5, '#6a4628'); P(g, x + 3, y - 7, '#d8d0c0'); P(g, x + 5, y - 8, '#c04a3a'); }
  function shelf(g, x, y, w, items) {
    R(g, x, y, w, 1, '#6a4628');
    for (let i = 0; i < items.length; i++) R(g, x + 1 + i * 3, y - 3, 2, 3, items[i]);
  }

  const PAINT = {};
  // --- 家：漁師（浜の小屋）
  PAINT.house_fish = PAINT.house_fishN = (bg, fg, ox, oy, W, H, win) => {
    planks(bg, ox + 2, oy + 12, W - 4, H - 12, '#8a6646', true);
    windowFrame(bg, ox + 19, oy + 20, 10, 9, '#3e5a7a'); win.push({ x: 19, y: 20, w: 10, h: 9 });
    bed(bg, ox + 30, oy + H - 2, '#3d6ea8');
    table(bg, ox + 8, oy + H - 2);
    // 網と浮き
    for (let i = 0; i < 6; i++) line(bg, ox + 5 + i * 2, oy + 16, ox + 4 + i * 2, oy + 26, 'rgba(230,220,190,0.55)');
    line(bg, ox + 4, oy + 20, ox + 16, oy + 21, 'rgba(230,220,190,0.55)');
    circ(bg, ox + 14, oy + 27, 2, '#d8503a'); P(bg, ox + 13, oy + 26, '#f8b0a0');
    shelf(bg, ox + 30, oy + 24, 12, ['#d8c070', '#6a9ac8', '#c86a4a']);
    roofGable(fg, ox - 4, ox + W + 4, oy - 6, oy + 14, '#3f6f9f');
    sideWalls(fg, ox, oy, W, H, '#6e4a2c', 13);
    floorStrip(fg, ox, oy, W, H, '#7a5434');
    // 杭と浮き
    R(fg, ox + 1, oy + H - 1, 2, 2, '#5a3a20'); R(fg, ox + W - 3, oy + H - 1, 2, 2, '#5a3a20');
    circ(fg, ox + W + 2, oy + H - 6, 2, '#e8e0d0'); R(fg, ox + W + 1, oy + H - 6, 3, 1, '#d8503a');
    R(fg, ox + 20, oy - 10, 1, 6, '#5a3a20'); R(fg, ox + 21, oy - 10, 5, 3, '#e8d050');
  };
  // --- 家：火使い（岩室）
  PAINT.house_cave = (bg, fg, ox, oy, W, H, win) => {
    stones(bg, ox, oy + 2, W, H - 2, '#6a5448', 6);
    R(bg, ox + 4, oy + 6, W - 8, H - 8, '#4a3a32');
    for (let k = 0; k < 30; k++) P(bg, ox + 4 + h2(k, 1) * (W - 8), oy + 6 + h2(k, 2) * (H - 8), '#5a463c');
    bed(bg, ox + 6, oy + H - 2, '#8a4a2a');
    R(bg, ox + 7, oy + H - 9, 10, 2, '#c8a070');
    // 鉄の灯り
    R(bg, ox + 30, oy + 14, 1, 5, '#3a3030'); R(bg, ox + 28, oy + 19, 5, 6, '#2a2222'); R(bg, ox + 29, oy + 20, 3, 4, '#ffb040'); win.push({ x: 28, y: 19, w: 5, h: 6, warm: 1 });
    R(bg, ox + 30, oy + H - 8, 8, 4, '#5a5a62'); R(bg, ox + 32, oy + H - 4, 4, 2, '#4a3a30');
    // 石のアーチ
    for (let x = 0; x < W; x++) {
      const t = (x - W / 2) / (W / 2);
      const top = Math.floor(6 + t * t * 7);
      R(fg, ox + x, oy, 1, top, shade('#6a5448', 0.9 + h2(x, 2) * 0.2));
      P(fg, ox + x, oy + top, '#3a2c26');
    }
    R(fg, ox, oy + 6, 3, H - 6, '#5e4a40'); R(fg, ox + W - 3, oy + 6, 3, H - 6, '#5e4a40');
    R(fg, ox + W - 3, oy + 16, 3, 2, '#8a8a92'); R(fg, ox + W - 3, oy + 30, 3, 2, '#8a8a92');
    floorStrip(fg, ox, oy, W, H, '#5a4a40');
  };
  PAINT.house_fireN = (bg, fg, ox, oy, W, H, win) => {
    stones(bg, ox + 2, oy + 12, W - 4, H - 12, '#7a6a60', 5);
    R(bg, ox + 5, oy + 16, W - 10, H - 18, '#5a4a42');
    windowFrame(bg, ox + 18, oy + 19, 10, 8, '#3a3030'); win.push({ x: 18, y: 19, w: 10, h: 8 });
    bed(bg, ox + 30, oy + H - 2, '#a04a2a');
    R(bg, ox + 7, oy + H - 10, 8, 8, '#3a3030'); R(bg, ox + 8, oy + H - 8, 6, 5, '#e87a30'); R(bg, ox + 9, oy + H - 6, 4, 2, '#ffd060'); win.push({ x: 8, y: H - 8, w: 6, h: 5, warm: 1 });
    roofGable(fg, ox - 4, ox + W + 4, oy - 6, oy + 14, '#4a5260');
    chimney(fg, ox + W - 12, oy - 10, 14, '#7a6a60');
    sideWalls(fg, ox, oy, W, H, '#6a5a50', 13);
    floorStrip(fg, ox, oy, W, H, '#5a4a40');
    R(fg, ox + W, oy + 22, 3, 5, '#2a2222'); R(fg, ox + W + 1, oy + 23, 1, 3, '#ffb040');
  };
  // --- 家：蔦編み（編み細工の小屋）
  PAINT.house_vine = PAINT.house_vineN = (bg, fg, ox, oy, W, H, win) => {
    R(bg, ox + 2, oy + 12, W - 4, H - 12, '#b89a62');
    for (let y = oy + 12; y < oy + H; y += 3) for (let x = ox + 2; x < ox + W - 2; x += 4) { P(bg, x + ((y / 3) % 2 ? 2 : 0), y, '#8a6c3e'); P(bg, x + 1 + ((y / 3) % 2 ? 2 : 0), y + 1, '#d0b47a'); }
    windowFrame(bg, ox + 19, oy + 19, 10, 9, '#6a5030'); win.push({ x: 19, y: 19, w: 10, h: 9 });
    bed(bg, ox + 6, oy + H - 2, '#5a8a3a');
    // 吊り鉢
    line(bg, ox + 36, oy + 14, ox + 36, oy + 22, '#6a5030'); R(bg, ox + 34, oy + 22, 5, 3, '#a8643a'); P(bg, ox + 35, oy + 21, '#6ab04a'); P(bg, ox + 37, oy + 20, '#6ab04a');
    R(bg, ox + 30, oy + H - 8, 10, 6, '#c8a868'); for (let i = 0; i < 5; i++) P(bg, ox + 31 + i * 2, oy + H - 7, '#8a6c3e');
    roofDome(fg, ox - 4, ox + W + 4, oy - 8, oy + 14, '#6a8a3a');
    sideWalls(fg, ox, oy, W, H, '#9a7a4a', 13);
    floorStrip(fg, ox, oy, W, H, '#8a6a42');
    for (let x = 0; x < W + 6; x += 3) P(fg, ox - 3 + x, oy + 15 + Math.round(Math.sin(x * 0.6) * 1.5), x % 2 ? '#7ac050' : '#e8d070');
  };
  // --- 家：大樹の巣箱
  PAINT.house_pod = (bg, fg, ox, oy, W, H, win) => {
    const cx = ox + W / 2, cy = oy + H / 2 + 2;
    for (let y = -20; y <= 20; y++) {
      const half = Math.floor(Math.sqrt(Math.max(0, 1 - (y / 21) ** 2)) * 22);
      R(bg, cx - half, cy + y, half * 2, 1, y % 3 === 0 ? '#9a7a48' : '#b89a62');
    }
    R(bg, cx - 14, cy - 12, 28, 26, '#6a5434');
    windowFrame(bg, cx - 4, cy - 8, 8, 7, '#5a4020'); win.push({ x: W / 2 - 4, y: H / 2 + 2 - 8, w: 8, h: 7 });
    bed(bg, cx - 2, oy + H - 2, '#5a8a3a');
    for (let y = -20; y <= 20; y++) {
      const half = Math.floor(Math.sqrt(Math.max(0, 1 - (y / 21) ** 2)) * 22);
      if (y < -10) R(fg, cx - half, cy + y, half * 2, 1, shade('#7a9a4a', 0.9 + h2(y, 3) * 0.2));
      R(fg, cx - half, cy + y, 3, 1, '#8a6a3a'); R(fg, cx + half - 3, cy + y, 3, 1, '#8a6a3a');
    }
    line(fg, cx - 6, oy - 20, cx - 10, cy - 18, '#6a5030'); line(fg, cx + 6, oy - 20, cx + 10, cy - 18, '#6a5030');
    floorStrip(fg, ox + 4, oy, W - 8, H, '#7a5a36');
  };
  // --- 家：蜂飼い
  PAINT.house_bee = PAINT.house_beeN = (bg, fg, ox, oy, W, H, win) => {
    R(bg, ox + 2, oy + 10, W - 4, H - 10, '#e0c07a');
    for (let y = 0; y < H - 10; y += 4) for (let x = 0; x < W - 4; x += 6) { const xx = ox + 2 + x + ((y / 4) % 2 ? 3 : 0); P(bg, xx, oy + 10 + y, '#c8a058'); P(bg, xx + 1, oy + 10 + y, '#c8a058'); }
    windowFrame(bg, ox + 19, oy + 18, 10, 9, '#8a5a20'); win.push({ x: 19, y: 18, w: 10, h: 9 });
    bed(bg, ox + 30, oy + H - 2, '#d0a030');
    shelf(bg, ox + 5, oy + 24, 14, ['#e8a830', '#e8a830', '#f0d080', '#e8a830']);
    R(bg, ox + 6, oy + H - 9, 8, 7, '#d8b060'); R(bg, ox + 7, oy + H - 11, 6, 2, '#c8a050'); R(bg, ox + 9, oy + H - 6, 2, 2, '#3a2a10');
    if (H) {
      roofGable(fg, ox - 4, ox + W + 4, oy - 4, oy + 12, '#d8b050', 'thatch');
    }
    sideWalls(fg, ox, oy, W, H, '#b8904a', 11);
    floorStrip(fg, ox, oy, W, H, '#8a6a3a');
    R(fg, ox + W + 1, oy + H - 9, 6, 7, '#d8b060'); R(fg, ox + W + 2, oy + H - 11, 4, 2, '#c8a050');
  };
  // --- 家：まだ誰も住んでいない
  PAINT.house_plain = (bg, fg, ox, oy, W, H, win) => {
    plaster(bg, ox + 2, oy + 12, W - 4, H - 12, '#e8dcc0');
    windowFrame(bg, ox + 19, oy + 19, 10, 9); win.push({ x: 19, y: 19, w: 10, h: 9 });
    roofGable(fg, ox - 4, ox + W + 4, oy - 6, oy + 14, '#b45a3e');
    chimney(fg, ox + 8, oy - 8, 10);
    sideWalls(fg, ox, oy, W, H, '#6a4a30', 13);
    floorStrip(fg, ox, oy, W, H, '#7a5434');
  };

  // --- 鍛冶場
  PAINT.forge = (bg, fg, ox, oy, W, H, win) => {
    stones(bg, ox + 2, oy + 12, W - 4, H - 12, '#7a7068', 5);
    // 炉
    stones(bg, ox + 4, oy + 20, 18, H - 22, '#9a4a34', 4);
    R(bg, ox + 7, oy + 28, 12, 9, '#2a1a14');
    R(bg, ox + 8, oy + 32, 10, 5, '#e85a20'); R(bg, ox + 9, oy + 34, 8, 2, '#ffc040'); win.push({ x: 8, y: 30, w: 10, h: 7, warm: 1, forge: 1 });
    // ふいご
    R(bg, ox + 22, oy + 30, 7, 6, '#7a4a2a'); for (let i = 0; i < 3; i++) R(bg, ox + 22, oy + 31 + i * 2, 7, 1, '#5a3420');
    // 道具掛け
    R(bg, ox + 34, oy + 16, 22, 1, '#5a3a24');
    for (let i = 0; i < 5; i++) { R(bg, ox + 36 + i * 4, oy + 17, 1, 5, '#6a4a2a'); R(bg, ox + 35 + i * 4, oy + 22, 3, 2, '#8a8f98'); }
    // 蹄鉄
    R(bg, ox + 40, oy + 26, 5, 1, '#9aa0a8'); R(bg, ox + 40, oy + 26, 1, 4, '#9aa0a8'); R(bg, ox + 44, oy + 26, 1, 4, '#9aa0a8');
    // 金床
    R(bg, ox + 36, oy + H - 6, 8, 4, '#5a3a24');
    R(bg, ox + 33, oy + H - 9, 14, 3, '#4a4e58'); R(bg, ox + 31, oy + H - 9, 3, 2, '#4a4e58'); R(bg, ox + 33, oy + H - 9, 14, 1, '#7a808a');
    // 水桶
    R(bg, ox + 50, oy + H - 8, 8, 6, '#6a4a2a'); R(bg, ox + 51, oy + H - 7, 6, 1, '#5a8ab0');
    roofGable(fg, ox - 4, ox + W + 4, oy - 4, oy + 14, '#505868');
    chimney(fg, ox + W - 14, oy - 18, 22, '#8a4a34');
    sideWalls(fg, ox, oy, W, H, '#5a4a40', 13);
    floorStrip(fg, ox, oy, W, H, '#4a3e38');
    // 看板（金床）
    R(fg, ox - 6, oy + 18, 7, 1, '#3a2a20'); R(fg, ox - 6, oy + 19, 6, 5, '#6a4a2a'); R(fg, ox - 5, oy + 21, 4, 1, '#9aa0a8'); R(fg, ox - 4, oy + 22, 2, 1, '#9aa0a8');
  };
  // --- ガラス窯
  PAINT.kiln = (bg, fg, ox, oy, W, H, win) => {
    stones(bg, ox + 2, oy + 12, W - 4, H - 12, '#7a6a62', 5);
    // ドーム窯
    for (let y = 0; y < 22; y++) { const half = Math.floor(Math.sqrt(1 - (y / 22) ** 2) * 14); R(bg, ox + 24 - half, oy + H - 2 - y, half * 2, 1, shade('#a05a3a', 0.85 + (y % 3 === 0 ? 0.1 : 0))); }
    R(bg, ox + 19, oy + H - 11, 10, 8, '#2a1610'); R(bg, ox + 20, oy + H - 9, 8, 6, '#ff9a30'); R(bg, ox + 21, oy + H - 7, 6, 3, '#fff0a0'); win.push({ x: 20, y: H - 10, w: 8, h: 7, warm: 1, forge: 1 });
    shelf(bg, ox + 5, oy + 20, 12, ['#4ab0e0', '#58c070', '#e05a6a', '#e8c040']);
    shelf(bg, ox + 33, oy + 20, 10, ['#9a60d0', '#4ab0e0', '#58c070']);
    roofGable(fg, ox - 4, ox + W + 4, oy - 4, oy + 13, '#5a5a6a');
    chimney(fg, ox + 13, oy - 18, 20, '#8a5a44');
    sideWalls(fg, ox, oy, W, H, '#5a4a42', 12);
    floorStrip(fg, ox, oy, W, H, '#4a3e38');
  };
  // --- 火の祭壇
  PAINT.altar = (bg, fg, ox, oy, W, H, win) => {
    // 立石
    stones(bg, ox + 1, oy + 6, 5, H - 6, '#8a8078', 3); stones(bg, ox + W - 6, oy + 6, 5, H - 6, '#8a8078', 3);
    R(bg, ox + 2, oy + 4, 3, 2, '#a09890'); R(bg, ox + W - 5, oy + 4, 3, 2, '#a09890');
    P(bg, ox + 3, oy + 12, '#e87a30'); P(bg, ox + W - 4, oy + 12, '#e87a30');
    // 台座
    stones(fg, ox + 9, oy + 16, 14, H - 16, '#9a8e84', 3);
    R(fg, ox + 7, oy + 14, 18, 3, '#b0a498'); R(fg, ox + 7, oy + 14, 18, 1, '#cfc4b8');
    R(fg, ox + 11, oy + 11, 10, 3, '#5a4a42'); R(fg, ox + 12, oy + 10, 8, 1, '#3a2c26');
    // 刻まれた紋
    P(fg, ox + 15, oy + 21, '#e87a30'); P(fg, ox + 16, oy + 22, '#e87a30'); P(fg, ox + 14, oy + 22, '#e87a30'); P(fg, ox + 15, oy + 24, '#e87a30');
    win.push({ x: 12, y: 2, w: 8, h: 8, warm: 1, flame: 1 });
  };
  // --- 魚市場
  PAINT.market = (bg, fg, ox, oy, W, H, win) => {
    planks(bg, ox + 2, oy + 6, W - 4, H - 8, '#7a5a3c', true);
    for (let i = 0; i < 8; i++) line(bg, ox + 6 + i * 3, oy + 8, ox + 5 + i * 3, oy + 18, 'rgba(230,220,190,0.5)');
    // 吊るした魚
    for (let i = 0; i < 3; i++) { const x = ox + 36 + i * 7; line(bg, x, oy + 8, x, oy + 11, '#5a4030'); R(bg, x - 1, oy + 11, 3, 6, '#8ab4d0'); P(bg, x, oy + 12, '#2a2a2a'); R(bg, x - 1, oy + 17, 3, 1, '#6a94b0'); }
    // 台と魚
    R(fg, ox + 4, oy + H - 9, W - 8, 2, '#a07850'); R(fg, ox + 4, oy + H - 7, W - 8, 5, '#7a5a3a');
    R(fg, ox + 5, oy + H - 6, W - 10, 1, '#5a4028');
    const fc = ['#8ab4d0', '#d07a6a', '#a8c0d0', '#e0b060'];
    for (let i = 0; i < 7; i++) { const x = ox + 7 + i * 7; R(fg, x, oy + H - 11, 5, 2, fc[i % 4]); P(fg, x + 5, oy + H - 11, shade(fc[i % 4], 0.8)); P(fg, x + 1, oy + H - 11, '#2a2a2a'); }
    R(fg, ox + 6, oy + H - 10, W - 12, 1, 'rgba(220,240,255,0.6)');
    // しま模様の日よけ
    for (let x = -3; x < W + 3; x++) { const c = Math.floor((x + 3) / 5) % 2 ? '#e8e4dc' : '#3f6fa8'; R(fg, ox + x, oy - 2, 1, 6, c); P(fg, ox + x, oy + 4 + (x % 5 === 2 ? 1 : 0), shade(c, 0.8)); }
    R(fg, ox + 1, oy + 4, 2, H - 4, '#5a3a24'); R(fg, ox + W - 3, oy + 4, 2, H - 4, '#5a3a24');
    R(fg, ox + W / 2 - 6, oy - 9, 12, 7, '#6a4a2a'); R(fg, ox + W / 2 - 4, oy - 7, 7, 3, '#8ab4d0'); P(fg, ox + W / 2 + 3, oy - 6, '#8ab4d0');
  };
  // --- 燻製小屋
  PAINT.smoke = (bg, fg, ox, oy, W, H, win) => {
    planks(bg, ox + 2, oy + 6, W - 4, H - 6, '#5a4232', true);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = ox + 6 + i * 6, y = oy + 12 + r * 10; R(bg, x, y, 3, 6, '#c08a4a'); P(bg, x + 1, y + 1, '#2a2a2a'); line(bg, x + 1, y - 2, x + 1, y, '#3a2a20'); }
    R(bg, ox + 4, oy + 10, W - 8, 1, '#3a2a20'); R(bg, ox + 4, oy + 20, W - 8, 1, '#3a2a20'); R(bg, ox + 4, oy + 30, W - 8, 1, '#3a2a20');
    R(bg, ox + 8, oy + H - 6, 16, 4, '#3a2a20'); R(bg, ox + 10, oy + H - 5, 12, 2, '#e8602a'); win.push({ x: 10, y: H - 6, w: 12, h: 3, warm: 1 });
    roofGable(fg, ox - 3, ox + W + 3, oy - 6, oy + 8, '#4a3a2e');
    R(fg, ox + 14, oy - 12, 6, 6, '#4a3a2e'); R(fg, ox + 13, oy - 13, 8, 2, '#3a2a20');
    sideWalls(fg, ox, oy, W, H, '#4a3626', 7);
    floorStrip(fg, ox, oy, W, H, '#4a3626');
  };
  // --- 干し場
  PAINT.rack = (bg, fg, ox, oy, W, H, win) => {
    R(fg, ox + 2, oy + 2, 2, H - 2, '#6a4a2a'); R(fg, ox + W / 2 - 1, oy + 2, 2, H - 2, '#6a4a2a'); R(fg, ox + W - 4, oy + 2, 2, H - 2, '#6a4a2a');
    R(fg, ox, oy + 3, W, 2, '#8a6038'); R(fg, ox, oy + 12, W, 1, '#7a5432');
  };
  // --- 機織り小屋
  PAINT.loom = (bg, fg, ox, oy, W, H, win) => {
    planks(bg, ox + 2, oy + 12, W - 4, H - 12, '#9a7a52', true);
    // 糸巻き
    const cols = ['#c84a4a', '#4a7ac8', '#e8c040', '#5aa050', '#b05aa8'];
    for (let i = 0; i < 5; i++) { R(bg, ox + 6 + i * 5, oy + 17, 3, 5, cols[i]); R(bg, ox + 6 + i * 5, oy + 16, 3, 1, '#6a4a2a'); R(bg, ox + 6 + i * 5, oy + 22, 3, 1, '#6a4a2a'); }
    R(bg, ox + 4, oy + 23, 28, 1, '#5a3a24');
    // 織機
    R(bg, ox + 34, oy + 16, 2, H - 18, '#6a4628'); R(bg, ox + 54, oy + 16, 2, H - 18, '#6a4628');
    R(bg, ox + 34, oy + 16, 22, 2, '#7a5432'); R(bg, ox + 34, oy + H - 12, 22, 2, '#7a5432');
    for (let x = 37; x < 54; x += 2) R(bg, ox + x, oy + 18, 1, H - 30, '#e8dcc0');
    for (let y = 0; y < 8; y++) R(bg, ox + 37, oy + H - 20 + y, 17, 1, y % 2 ? '#5a8ac8' : '#e8c040');
    R(bg, ox + 33, oy + H - 8, 24, 2, '#6a4628');
    // 布の山
    R(bg, ox + 8, oy + H - 6, 12, 4, '#c84a4a'); R(bg, ox + 9, oy + H - 8, 10, 2, '#4a7ac8');
    roofGable(fg, ox - 4, ox + W + 4, oy - 6, oy + 14, '#6a7a3a', 'thatch');
    sideWalls(fg, ox, oy, W, H, '#8a6a42', 13);
    floorStrip(fg, ox, oy, W, H, '#7a5a38');
    for (let x = 0; x < W + 6; x += 3) P(fg, ox - 3 + x, oy + 15 + Math.round(Math.sin(x * 0.5) * 1.5), x % 2 ? '#7ac050' : '#c8e070');
  };
  // --- 染め場
  PAINT.dye = (bg, fg, ox, oy, W, H, win) => {
    R(fg, ox + 2, oy - 6, 2, H + 6, '#6a4a2a'); R(fg, ox + W - 4, oy - 6, 2, H + 6, '#6a4a2a');
    line(fg, ox + 3, oy - 5, ox + W - 3, oy - 3, '#5a4030');
    const cc = ['#b03a8a', '#3a6ac8', '#e8a030', '#c83a3a'];
    for (let i = 0; i < 4; i++) R(fg, ox + 7 + i * 9, oy - 4, 7, 12, cc[i]);
    for (let i = 0; i < 3; i++) { const x = ox + 5 + i * 14; R(fg, x, oy + H - 12, 11, 10, '#7a5432'); R(fg, x, oy + H - 12, 11, 2, cc[i]); R(fg, x, oy + H - 8, 11, 1, '#5a3a20'); R(fg, x, oy + H - 4, 11, 1, '#5a3a20'); }
  };
  // --- 蜜蝋工房
  PAINT.wax = (bg, fg, ox, oy, W, H, win) => {
    planks(bg, ox + 2, oy + 4, W - 4, H - 6, '#9a7044', true);
    shelf(bg, ox + 5, oy + 12, 16, ['#e8a830', '#f0c050', '#e8a830', '#ece4d0', '#ece4d0']);
    shelf(bg, ox + 26, oy + 12, 16, ['#ece4d0', '#e8a830', '#f0c050', '#e8a830']);
    R(fg, ox + 4, oy + H - 8, W - 8, 6, '#8a6238'); R(fg, ox + 4, oy + H - 8, W - 8, 1, '#b08a58');
    for (let i = 0; i < 4; i++) { R(fg, ox + 8 + i * 9, oy + H - 12, 5, 4, '#e8a830'); R(fg, ox + 9 + i * 9, oy + H - 13, 3, 1, '#8a6a3a'); }
    for (let x = -3; x < W + 3; x++) { const c = Math.floor((x + 3) / 5) % 2 ? '#f0e0a0' : '#d89a20'; R(fg, ox + x, oy - 2, 1, 5, c); }
    R(fg, ox + 1, oy + 3, 2, H - 3, '#5a3a24'); R(fg, ox + W - 3, oy + 3, 2, H - 3, '#5a3a24');
  };
  // --- 風車
  PAINT.mill = (bg, fg, ox, oy, W, H, win) => {
    for (let y = 0; y < H - 10; y++) {
      const t = y / (H - 10);
      const half = Math.floor(10 + t * 12);
      R(bg, ox + W / 2 - half, oy + 10 + y, half * 2, 1, shade('#d8ccb4', 0.9 + (Math.floor(y / 5) % 2) * 0.08));
    }
    for (let y = 14; y < H; y += 6) for (let x = -20; x < 20; x += 7) P(bg, ox + W / 2 + x + (y % 12 ? 3 : 0), oy + y, '#b8aa90');
    R(bg, ox + W / 2 - 5, oy + H - 14, 10, 12, '#5a3a24'); R(bg, ox + W / 2 - 4, oy + H - 13, 8, 11, '#7a5432');
    windowFrame(bg, ox + W / 2 - 3, oy + 30, 6, 6, '#5a3a24'); win.push({ x: W / 2 - 3, y: 30, w: 6, h: 6 });
    // 屋根の帽子
    roofGable(fg, ox + W / 2 - 13, ox + W / 2 + 13, oy - 2, oy + 12, '#6a4a32');
    R(fg, ox + W / 2 - 2, oy + 4, 5, 5, '#4a3020');
  };
  // --- パン窯
  PAINT.bakery = (bg, fg, ox, oy, W, H, win) => {
    plaster(bg, ox + 2, oy + 12, W - 4, H - 12, '#ead8b8');
    for (let y = 0; y < 18; y++) { const half = Math.floor(Math.sqrt(1 - (y / 18) ** 2) * 11); R(bg, ox + 15 - half, oy + H - 2 - y, half * 2, 1, shade('#b8603a', 0.88 + (y % 3 === 0 ? 0.1 : 0))); }
    R(bg, ox + 11, oy + H - 9, 8, 6, '#2a1610'); R(bg, ox + 12, oy + H - 7, 6, 4, '#ff9030'); win.push({ x: 12, y: H - 8, w: 6, h: 5, warm: 1 });
    shelf(bg, ox + 28, oy + 22, 14, ['#c8823a', '#d89a4a', '#c8823a', '#b87030']);
    R(bg, ox + 30, oy + H - 8, 6, 6, '#ece4d0'); R(bg, ox + 37, oy + H - 7, 6, 5, '#e4dac4');
    roofGable(fg, ox - 4, ox + W + 4, oy - 6, oy + 14, '#b45a3e');
    chimney(fg, ox + 30, oy - 14, 16, '#8a5a44');
    sideWalls(fg, ox, oy, W, H, '#7a5434', 13);
    floorStrip(fg, ox, oy, W, H, '#7a5434');
    R(fg, ox + W + 1, oy + 16, 8, 6, '#6a4a2a'); R(fg, ox + W + 2, oy + 18, 6, 2, '#d89a4a');
  };
  // --- 酒場
  PAINT.tavern = (bg, fg, ox, oy, W, H, win) => {
    planks(bg, ox + 2, oy + 12, W - 4, H - 12, '#7a5236', false);
    windowFrame(bg, ox + 10, oy + 18, 10, 8); win.push({ x: 10, y: 18, w: 10, h: 8 });
    windowFrame(bg, ox + 58, oy + 18, 10, 8); win.push({ x: 58, y: 18, w: 10, h: 8 });
    // 棚と瓶
    shelf(bg, ox + 28, oy + 20, 22, ['#3a8a4a', '#8a3a3a', '#c8a040', '#3a5a8a', '#8a3a3a', '#3a8a4a', '#c8a040']);
    shelf(bg, ox + 28, oy + 27, 22, ['#8a5a2a', '#8a5a2a', '#8a5a2a']);
    // カウンター
    R(bg, ox + 26, oy + H - 10, 28, 2, '#a07048'); R(bg, ox + 27, oy + H - 8, 26, 6, '#6a4428');
    // 樽
    for (let i = 0; i < 2; i++) { const x = ox + 6 + i * 9; R(bg, x, oy + H - 10, 8, 8, '#8a5a32'); R(bg, x, oy + H - 8, 8, 1, '#4a3020'); R(bg, x, oy + H - 4, 8, 1, '#4a3020'); }
    // 暖炉
    stones(bg, ox + 60, oy + H - 16, 14, 14, '#8a7a6a', 4); R(bg, ox + 63, oy + H - 10, 8, 7, '#2a1610'); R(bg, ox + 64, oy + H - 7, 6, 4, '#ff8a30'); win.push({ x: 64, y: H - 8, w: 6, h: 5, warm: 1 });
    // 吊りランプ
    for (const lx of [22, 56]) { line(bg, ox + lx, oy + 12, ox + lx, oy + 16, '#3a2a20'); R(bg, ox + lx - 1, oy + 16, 3, 3, '#ffcf60'); }
    roofGable(fg, ox - 5, ox + W + 5, oy - 10, oy + 14, '#8a4a34');
    R(fg, ox + W / 2 - 6, oy - 4, 12, 9, '#7a4a34'); windowFrame(fg, ox + W / 2 - 3, oy - 2, 6, 5, '#3a2a20'); win.push({ x: W / 2 - 3, y: -2, w: 6, h: 5 });
    chimney(fg, ox + W - 16, oy - 16, 16, '#8a6a5a');
    sideWalls(fg, ox, oy, W, H, '#5a3a24', 13);
    floorStrip(fg, ox, oy, W, H, '#6a4428');
    // 看板
    R(fg, ox - 8, oy + 16, 9, 1, '#3a2a20'); line(fg, ox - 7, oy + 17, ox - 7, oy + 19, '#3a2a20'); line(fg, ox - 1, oy + 17, ox - 1, oy + 19, '#3a2a20');
    R(fg, ox - 9, oy + 19, 10, 7, '#7a5432'); R(fg, ox - 6, oy + 20, 4, 5, '#e8c050'); R(fg, ox - 2, oy + 21, 1, 2, '#e8c050'); R(fg, ox - 6, oy + 20, 4, 1, '#ffffff');
  };
  // --- 小物系
  PAINT.bench = (bg, fg, ox, oy, W, H, win) => {
    R(fg, ox + 3, oy + 8, 26, 2, '#9a6a3c'); R(fg, ox + 3, oy + 8, 26, 1, '#c08a50');
    R(fg, ox + 4, oy + 4, 24, 2, '#8a5a32');
    R(fg, ox + 5, oy + 10, 2, 6, '#6a4424'); R(fg, ox + 25, oy + 10, 2, 6, '#6a4424'); R(fg, ox + 5, oy + 4, 2, 6, '#6a4424'); R(fg, ox + 25, oy + 4, 2, 6, '#6a4424');
  };
  PAINT.lamp = (bg, fg, ox, oy, W, H, win) => {
    R(fg, ox + 7, oy + 8, 2, H - 8, '#2e2a2c'); R(fg, ox + 5, oy + H - 3, 6, 3, '#2e2a2c');
    R(fg, ox + 4, oy + 1, 8, 2, '#2e2a2c'); R(fg, ox + 5, oy + 3, 6, 6, '#2e2a2c'); R(fg, ox + 6, oy + 4, 4, 4, '#ffd070'); R(fg, ox + 6, oy + 9, 4, 1, '#2e2a2c');
    win.push({ x: 6, y: 4, w: 4, h: 4, warm: 1, lamp: 1 });
  };
  PAINT.flower = (bg, fg, ox, oy, W, H, win) => {
    R(fg, ox + 2, oy + 10, 28, 6, '#8a5a32'); R(fg, ox + 2, oy + 10, 28, 1, '#b07a48'); R(fg, ox + 3, oy + 12, 26, 1, '#6a4424');
    const fcol = ['#e85a6a', '#f0d040', '#9a6ae0', '#f8f0f0', '#f08a30'];
    for (let i = 0; i < 9; i++) { const x = ox + 4 + i * 3; R(fg, x, oy + 6 + (i % 2), 1, 4, '#4a8a3a'); R(fg, x - 1, oy + 4 + (i % 2), 3, 2, fcol[i % 5]); P(fg, x, oy + 4 + (i % 2), '#fff4a0'); }
  };
  PAINT.swing = (bg, fg, ox, oy, W, H, win) => {
    line(fg, ox + 2, oy + H, ox + 8, oy + 2, '#7a5432', 2); line(fg, ox + W - 2, oy + H, ox + W - 8, oy + 2, '#7a5432', 2);
    R(fg, ox + 6, oy + 1, W - 12, 2, '#6a4424');
  };
  PAINT.stall = (bg, fg, ox, oy, W, H, win) => {
    R(fg, ox + 2, oy + 4, 2, H - 4, '#6a4424'); R(fg, ox + W - 4, oy + 4, 2, H - 4, '#6a4424');
    R(fg, ox + 2, oy + H - 9, W - 4, 2, '#a07048'); R(fg, ox + 3, oy + H - 7, W - 6, 5, '#7a5432');
    for (let x = -2; x < W + 2; x++) { const c = Math.floor((x + 2) / 4) % 2 ? '#f0e8d8' : '#c84a3a'; R(fg, ox + x, oy, 1, 5, c); P(fg, ox + x, oy + 5 + ((x & 3) === 1 ? 1 : 0), shade(c, 0.8)); }
    R(fg, ox + 5, oy + H - 11, 4, 2, '#e8a830'); R(fg, ox + 11, oy + H - 11, 4, 2, '#8ab4d0'); R(fg, ox + 17, oy + H - 11, 4, 2, '#c84a8a');
    line(fg, ox + W / 2, oy + 5, ox + W / 2, oy + 9, '#3a2a20'); R(fg, ox + W / 2 - 1, oy + 9, 3, 3, '#ffcf60'); win.push({ x: W / 2 - 1, y: 9, w: 3, h: 3, warm: 1, lamp: 1 });
  };

  // ---------------- 小物 ----------------
  const pcache = new Map();
  function prop(k, v) {
    const key = k + '|' + (v || 0);
    let c = pcache.get(key);
    if (c) return c;
    c = paintProp(k, v || 0);
    pcache.set(key, c);
    return c;
  }
  // 戻り値 {c, ax, ay}：足元(セル底の中央)からのずれ
  function paintProp(k, v) {
    let W = 32, H = 32, ax = 16, ay = 32;
    let c, g;
    const set = (w, h, x, y) => { W = w; H = h; ax = x; ay = y;[c, g] = mk(w, h); };
    switch (k) {
      case 'tree': {
        const sz = [1.25, 1, 0.85][v] || 1;
        set(64, 76, 32, 76);
        const trunkH = Math.floor(26 * sz);
        line(g, 32, 76, 33, 76 - trunkH, '#5a3e28', 3); line(g, 33, 76 - trunkH + 6, 40, 76 - trunkH - 2, '#5a3e28', 2);
        R(g, 34, 76 - trunkH, 1, trunkH, '#7a5636');
        const cy = 76 - trunkH - 6;
        const blobs = [[0, 0, 15], [-12, 4, 11], [12, 3, 12], [-6, -9, 11], [8, -8, 10], [18, 9, 7], [-18, 9, 7]];
        for (const [bx, by, r] of blobs) circ(g, 32 + bx * sz + 3, cy + by * sz, Math.floor(r * sz), '#3f7a34');
        for (const [bx, by, r] of blobs) circ(g, 31 + bx * sz + 3, cy + by * sz - 2, Math.floor(r * sz * 0.75), '#559a40');
        for (const [bx, by, r] of blobs) circ(g, 30 + bx * sz + 3, cy + by * sz - 4, Math.floor(r * sz * 0.4), '#78bc55');
        for (let i = 0; i < 70; i++) { const a = h2(i, v) * 6.28, rr = h2(i, v + 4) * 22 * sz; P(g, 35 + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8, h2(i, 3) < 0.5 ? '#2f5f2a' : '#9bd36a'); }
        outline(c, [30, 50, 30, 120]);
        break;
      }
      case 'bigtree': {
        set(110, 140, 55, 140);
        for (let k2 = -6; k2 <= 6; k2++) line(g, 55 + k2, 140, 55 + k2 * 0.4, 50, k2 < -2 ? '#4a3220' : k2 > 3 ? '#6a4a30' : '#5a3e28', 1);
        R(g, 47, 134, 18, 6, '#4a3220'); line(g, 42, 140, 48, 130, '#4a3220', 3); line(g, 70, 140, 63, 128, '#4a3220', 3);
        line(g, 55, 62, 85, 40, '#5a3e28', 4); line(g, 55, 70, 25, 48, '#5a3e28', 4); line(g, 55, 55, 60, 25, '#5a3e28', 3);
        const blobs = [[55, 30, 26], [28, 42, 18], [84, 38, 20], [40, 20, 16], [72, 18, 16], [100, 48, 10], [12, 52, 10]];
        for (const [bx, by, r] of blobs) circ(g, bx, by, r, '#3a7030');
        for (const [bx, by, r] of blobs) circ(g, bx - 2, by - 3, Math.floor(r * 0.75), '#4e9038');
        for (const [bx, by, r] of blobs) circ(g, bx - 4, by - 6, Math.floor(r * 0.4), '#70b24c');
        for (let i = 0; i < 160; i++) { const a = h2(i, 7) * 6.28, rr = h2(i, 8) * 45; P(g, 55 + Math.cos(a) * rr * 1.2, 34 + Math.sin(a) * rr * 0.6, h2(i, 9) < 0.5 ? '#2a5a26' : '#a0d870'); }
        // つる
        for (let i = 0; i < 6; i++) { const x = 20 + i * 15; for (let y = 50; y < 50 + 10 + h2(i, 2) * 30; y++) P(g, x + Math.round(Math.sin(y * 0.3) * 1.5), y, y % 4 ? '#4e8a3a' : '#8ac860'); }
        outline(c, [30, 50, 30, 110]);
        break;
      }
      case 'bush': { set(24, 14, 12, 14); circ(g, 8, 9, 6, '#3f7a34'); circ(g, 15, 8, 7, '#4a8a3a'); circ(g, 13, 6, 4, '#6aac4a'); P(g, 7, 6, '#e85a6a'); P(g, 16, 5, '#f0d040'); outline(c, [30, 50, 30, 110]); break; }
      case 'flowers': { set(28, 10, 14, 10); const fc = ['#e85a6a', '#f0d040', '#9a6ae0', '#f8f0f0', '#5ab0f0']; for (let i = 0; i < 10; i++) { const x = 1 + i * 3 - (i % 2); R(g, x, 4 + (i % 3), 1, 6, '#4a8a3a'); P(g, x, 3 + (i % 3), fc[(i + v) % 5]); P(g, x + 1, 3 + (i % 3), fc[(i + v) % 5]); } break; }
      case 'grass': { set(20, 8, 10, 8); for (let i = 0; i < 12; i++) R(g, 1 + i * 1.6, 8 - 2 - h2(i, 3) * 5, 1, 8, i % 3 ? '#5a9a3e' : '#8ac860'); break; }
      case 'fern': { set(20, 14, 10, 14); for (let i = -3; i <= 3; i++) line(g, 10, 14, 10 + i * 3, 4 + Math.abs(i), '#3e7a3a'); break; }
      case 'mushroom': { set(14, 10, 7, 10); R(g, 3, 6, 2, 4, '#e8e0d0'); R(g, 1, 4, 6, 2, '#5ad0c0'); R(g, 9, 7, 1, 3, '#e8e0d0'); R(g, 8, 6, 3, 1, '#5ad0c0'); P(g, 3, 4, '#c0fff4'); break; }
      case 'vane': {
        set(40, 64, 20, 64);
        R(g, 19, 10, 2, 54, '#3a3434'); R(g, 15, 60, 10, 4, '#5a5050');
        R(g, 14, 14, 12, 1, '#3a3434'); R(g, 19, 12, 2, 1, '#3a3434');
        P(g, 13, 14, '#3a3434'); P(g, 27, 14, '#3a3434');
        break;
      }
      case 'pole': { set(12, 44, 6, 44); R(g, 5, 6, 2, 38, '#4a3a2e'); R(g, 3, 4, 6, 2, '#4a3a2e'); R(g, 4, 41, 4, 3, '#3a2a20'); line(g, 7, 6, 10, 9, '#4a3a2e'); break; }
      case 'stones': { set(30, 22, 15, 22); stones(g, 4, 4, 7, 18, '#8a8680', 3); stones(g, 16, 8, 8, 14, '#9a948c', 3); R(g, 4, 3, 7, 2, '#a8a29a'); R(g, 16, 7, 8, 2, '#b0aaa0'); P(g, 7, 10, '#5aa050'); P(g, 19, 15, '#5aa050'); outline(c, [40, 36, 34, 140]); break; }
      case 'boat': {
        set(52, 20, 26, 14);
        for (let x = 0; x < 48; x++) { const t = (x - 24) / 24; const d = Math.floor(7 - t * t * 5); R(g, 2 + x, 8, 1, d, x % 6 === 0 ? '#5a3a22' : '#8a5a34'); P(g, 2 + x, 8, '#c08a50'); }
        R(g, 6, 9, 40, 1, '#3f6f9f');
        if (!v) { R(g, 25, -10 + 10, 1, 1, '#000'); }
        outline(c, [30, 20, 16, 200]);
        break;
      }
      case 'netpole': { set(16, 40, 8, 40); R(g, 7, 2, 2, 38, '#6a4a2a'); for (let i = 0; i < 6; i++) line(g, 8, 6 + i, 14 - i, 34, 'rgba(225,215,185,0.6)'); for (let y = 10; y < 34; y += 4) line(g, 9, y, 14, y + 1, 'rgba(225,215,185,0.5)'); break; }
      case 'campfire': { set(20, 10, 10, 10); R(g, 3, 7, 14, 3, '#6a5a50'); line(g, 4, 9, 16, 6, '#5a3a22', 2); line(g, 4, 6, 16, 9, '#6a4428', 2); break; }
      case 'basket': { set(16, 12, 8, 12); R(g, 2, 4, 12, 8, '#a8804a'); for (let x = 2; x < 14; x += 2) R(g, x, 4, 1, 8, '#7a5a32'); R(g, 3, 2, 3, 2, '#8ab4d0'); R(g, 7, 1, 4, 3, '#a8c4d8'); P(g, 4, 2, '#222'); outline(c, [40, 30, 20, 160]); break; }
      case 'crates': { set(24, 14, 12, 14); R(g, 1, 4, 10, 10, '#8a6038'); R(g, 1, 4, 10, 1, '#b08050'); line(g, 1, 4, 11, 14, '#6a4428'); R(g, 12, 7, 9, 7, '#9a7044'); R(g, 12, 7, 9, 1, '#c09060'); outline(c, [40, 30, 20, 160]); break; }
      case 'shell': { set(12, 6, 6, 6); R(g, 2, 3, 4, 2, '#f0c0b0'); P(g, 3, 2, '#f8d8c8'); R(g, 8, 4, 2, 2, '#e8e0f0'); break; }
      case 'rocks': { set(28, 14, 14, 14); circ(g, 8, 10, 5, '#7a7470'); circ(g, 18, 11, 4, '#8a847e'); circ(g, 7, 8, 2, '#9a948e'); P(g, 17, 9, '#5aa050'); outline(c, [40, 36, 34, 150]); break; }
      case 'driftwood': { set(30, 8, 15, 8); line(g, 2, 6, 27, 4, '#a89070', 2); line(g, 18, 4, 22, 1, '#a89070', 1); break; }
      case 'tidepool': { set(30, 6, 15, 4); R(g, 3, 2, 24, 3, '#4a8ab0'); R(g, 5, 2, 8, 1, '#8ad0f0'); P(g, 18, 3, '#f06a5a'); break; }
      case 'nest': { set(20, 12, 10, 12); R(g, 3, 8, 14, 4, '#8a6a3a'); for (let x = 3; x < 17; x += 2) P(g, x, 8, '#b09060'); R(g, 7, 3, 6, 5, '#f0f0f0'); R(g, 12, 4, 3, 1, '#e8a030'); P(g, 11, 4, '#222'); R(g, 6, 5, 2, 2, '#c8c8d0'); outline(c, [40, 36, 34, 150]); break; }
      case 'torch': { set(10, 16, 5, 16); R(g, 4, 6, 2, 8, '#5a3a22'); R(g, 3, 13, 4, 2, '#3a3030'); break; }
      case 'hearth': { set(48, 16, 24, 16); for (let i = 0; i < 8; i++) circ(g, 6 + i * 5, 13, 3, i % 2 ? '#6a5a52' : '#7a6a60'); R(g, 6, 10, 36, 4, '#3a2a22'); break; }
      case 'cart': { set(28, 16, 14, 16); R(g, 3, 4, 22, 8, '#5a4a40'); R(g, 3, 4, 22, 1, '#7a6a60'); R(g, 5, 2, 18, 3, '#8a8a92'); P(g, 9, 2, '#e8c040'); P(g, 15, 2, '#6ad0f0'); circ(g, 8, 13, 2, '#2a2a2a'); circ(g, 20, 13, 2, '#2a2a2a'); R(g, 0, 15, 28, 1, '#5a4a3a'); break; }
      case 'beam': { set(36, 36, 18, 36); R(g, 2, 2, 3, 34, '#6a4a2c'); R(g, 31, 2, 3, 34, '#6a4a2c'); R(g, 0, 0, 36, 3, '#7a5634'); R(g, 3, 2, 1, 34, '#8a6a44'); break; }
      case 'oldbeam': { set(40, 20, 20, 20); line(g, 2, 18, 36, 4, '#5a4028', 3); line(g, 6, 2, 30, 18, '#4a3420', 2); break; }
      case 'frame': { set(24, 26, 12, 26); R(g, 2, 2, 2, 24, '#7a5432'); R(g, 20, 2, 2, 24, '#7a5432'); R(g, 2, 2, 20, 2, '#8a6038'); for (let x = 5; x < 20; x += 2) R(g, x, 4, 1, 16, '#c8e0a0'); for (let y = 12; y < 20; y++) R(g, 5, y, 15, 1, y % 2 ? '#5aa040' : '#8ac860'); R(g, 2, 20, 20, 2, '#8a6038'); break; }
      case 'vinerope': { set(12, 40, 6, 8); R(g, 3, 6, 4, 2, '#6a4a2a'); for (let y = 8; y < 40; y++) P(g, 5 + Math.round(Math.sin(y * 0.4)), y, '#a8804a'); break; }
      case 'pool': { set(48, 6, 24, 4); R(g, 4, 1, 40, 4, '#2a5a70'); R(g, 8, 1, 12, 1, '#6aa8c8'); break; }
      case 'hive': { set(16, 18, 8, 18); for (let y = 0; y < 14; y++) { const half = Math.floor(Math.sqrt(1 - ((y - 14) / 14) ** 2) * 6) + 1; R(g, 8 - half, 3 + y, half * 2, 1, y % 3 === 0 ? '#b8903a' : '#d8b060'); } R(g, 6, 13, 3, 2, '#3a2a10'); R(g, 2, 17, 12, 1, '#6a4a2a'); outline(c, [40, 30, 16, 160]); break; }
      case 'ruinmill': {
        set(50, 72, 25, 72);
        for (let y = 0; y < 52; y++) { const half = Math.floor(9 + y / 52 * 10); const broken = y < 8 ? Math.floor(h2(y, 3) * 6) : 0; R(g, 25 - half, 20 + y, half * 2 - broken, 1, shade('#b8ac98', 0.85 + (Math.floor(y / 5) % 2) * 0.08)); }
        R(g, 20, 60, 8, 12, '#3a2a20');
        line(g, 28, 22, 46, 6, '#5a4030', 2); line(g, 30, 24, 40, 40, '#5a4030', 2);
        for (let i = 0; i < 4; i++) line(g, 30 + i * 4, 18 - i * 3, 33 + i * 4, 22 - i * 3, '#7a6040');
        outline(c, [40, 36, 34, 150]);
        break;
      }
      case 'lanternpole': { set(12, 12, 6, 12); R(g, 3, 2, 6, 8, '#2a2626'); R(g, 4, 3, 4, 6, '#ffd060'); break; }
      default: set(8, 8, 4, 8); R(g, 0, 0, 8, 8, '#f0f');
    }
    return { c, ax, ay };
  }

  FM.Art2 = { building, styleFor, prop, MX, MY, planks, stones, roofGable };
})(window);
