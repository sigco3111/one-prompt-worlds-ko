// まちかけら：絵（地形・施設・人・荷のアイコン）。すべて Canvas 2D で描く。
(function (root) {
  'use strict';
  const D = root.MKDATA;
  const { TYPES, GOODS, MEISHO } = D;
  const W = D.CONST.W;

  function hash(i, k) {
    let h = (i * 2654435761 + (k || 0) * 40503) >>> 0;
    h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  const COL = {
    grass: '#a3cf6c', meadow: '#c3d77c', forestFloor: '#83b860', water: '#6cc3dc', deep: '#4fa7c9',
    rock: '#bdb4a3', sand: '#ecdcac', bank: '#d9e7a4',
  };

  // ---------- 地面 ----------
  function terrainCell(ctx, S, i, sx, sy, cs, t) {
    const ch = S.ter[i];
    const x = i % W, y = (i / W) | 0;
    const v = hash(i) - 0.5;
    let base;
    if (ch === '~' || ch === 'C') base = (S.reg[i] === 2 && y >= 23) ? COL.deep : COL.water;
    else if (ch === '=') base = COL.water;
    else if (ch === 'T' || ch === 'B') base = COL.forestFloor;
    else if (ch === '^' || ch === 'D') base = COL.rock;
    else if (ch === 's') base = COL.sand;
    else if (ch === ',' || ch === 'E' || ch === 'F') base = COL.meadow;
    else if (ch === 'A') base = COL.grass;
    else base = COL.grass;
    ctx.fillStyle = (ch === '~' || ch === '=' || ch === 'C') ? base : shade(base, v * 0.08);
    ctx.fillRect(sx, sy, cs + 0.6, cs + 0.6);
    if (ch === '~' || ch === '=' || ch === 'C') {
      // さざなみ
      const ph = t * 0.8 + hash(i, 3) * 6.28;
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = Math.max(1, cs * 0.035);
      ctx.beginPath();
      const yy = sy + cs * (0.35 + 0.3 * hash(i, 4));
      const xx = sx + cs * (0.15 + 0.4 * ((Math.sin(ph) + 1) / 2) * 0.5);
      ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + cs * 0.12, yy - cs * 0.05, xx + cs * 0.25, yy);
      ctx.stroke();
      if (ch === 'C') {
        // 魚だまり：水の輪と魚影
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        const r = (t * 0.5) % 1;
        ctx.globalAlpha = 1 - r;
        ctx.beginPath(); ctx.arc(sx + cs / 2, sy + cs / 2, cs * (0.15 + r * 0.35), 0, 6.28); ctx.stroke();
        ctx.globalAlpha = 1;
        for (let k = 0; k < 3; k++) {
          const a = t * 1.2 + k * 2.1;
          ctx.fillStyle = 'rgba(30,70,100,0.45)';
          ctx.beginPath(); ctx.ellipse(sx + cs / 2 + Math.cos(a) * cs * 0.25, sy + cs / 2 + Math.sin(a) * cs * 0.2, cs * 0.09, cs * 0.04, a + 1.57, 0, 6.28); ctx.fill();
        }
      }
      return;
    }
    if (ch === '.' || ch === ',') {
      if (hash(i, 1) < 0.55) {
        ctx.strokeStyle = shade(base, -0.18);
        ctx.lineWidth = Math.max(1, cs * 0.03);
        const gx = sx + cs * (0.2 + 0.6 * hash(i, 2)), gy = sy + cs * (0.3 + 0.5 * hash(i, 5));
        ctx.beginPath();
        ctx.moveTo(gx, gy); ctx.lineTo(gx - cs * 0.04, gy - cs * 0.1);
        ctx.moveTo(gx + cs * 0.05, gy); ctx.lineTo(gx + cs * 0.07, gy - cs * 0.11);
        ctx.stroke();
      }
      if (ch === ',' && hash(i, 7) < 0.4) {
        ctx.fillStyle = hash(i, 8) < 0.5 ? '#fff8e6' : '#f6d66a';
        ctx.beginPath(); ctx.arc(sx + cs * (0.2 + 0.6 * hash(i, 9)), sy + cs * (0.2 + 0.6 * hash(i, 10)), cs * 0.045, 0, 6.28); ctx.fill();
      }
    } else if (ch === 's') {
      ctx.fillStyle = 'rgba(180,150,100,0.35)';
      for (let k = 0; k < 3; k++) ctx.fillRect(sx + cs * hash(i, 20 + k), sy + cs * hash(i, 30 + k), cs * 0.04, cs * 0.04);
    } else if (ch === 'A') {
      // 湧き水
      ctx.fillStyle = '#8fd6e6';
      ctx.beginPath(); ctx.ellipse(sx + cs / 2, sy + cs * 0.55, cs * 0.36, cs * 0.27, 0, 0, 6.28); ctx.fill();
      ctx.strokeStyle = '#a8a196'; ctx.lineWidth = cs * 0.07;
      ctx.stroke();
      const r = (t * 0.6) % 1;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 - r * 0.8) + ')'; ctx.lineWidth = Math.max(1, cs * 0.03);
      ctx.beginPath(); ctx.ellipse(sx + cs / 2, sy + cs * 0.55, cs * 0.08 + r * cs * 0.2, cs * 0.05 + r * cs * 0.14, 0, 0, 6.28); ctx.stroke();
    }
  }

  // 水辺の岸を少し明るく
  function bankEdges(ctx, S, i, sx, sy, cs) {
    const ch = S.ter[i];
    if (ch === '~' || ch === '=' || ch === 'C') return;
    const x = i % W, y = (i / W) | 0;
    const isW = (xx, yy) => { if (xx < 0 || yy < 0 || xx >= W || yy >= D.CONST.H) return false; const c = S.ter[yy * W + xx]; return c === '~' || c === 'C'; };
    ctx.fillStyle = ch === 's' ? 'rgba(255,250,230,0.5)' : 'rgba(240,230,170,0.75)';
    const e = cs * 0.09;
    if (isW(x, y - 1)) ctx.fillRect(sx, sy, cs, e);
    if (isW(x, y + 1)) ctx.fillRect(sx, sy + cs - e, cs, e);
    if (isW(x - 1, y)) ctx.fillRect(sx, sy, e, cs);
    if (isW(x + 1, y)) ctx.fillRect(sx + cs - e, sy, e, cs);
  }

  // ---------- 地形の立体物（木・岩・名所） ----------
  function tree(ctx, x, y, r, col, t, seed) {
    const sway = Math.sin(t * 1.3 + seed * 6) * r * 0.04;
    ctx.fillStyle = 'rgba(40,60,30,0.22)';
    ctx.beginPath(); ctx.ellipse(x + r * 0.15, y + r * 0.1, r * 0.85, r * 0.35, 0, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#7a5434';
    ctx.fillRect(x - r * 0.12, y - r * 0.55, r * 0.24, r * 0.6);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x + sway, y - r * 1.05, r * 0.78, 0, 6.28); ctx.fill();
    ctx.fillStyle = shade(col, 0.18);
    ctx.beginPath(); ctx.arc(x - r * 0.22 + sway, y - r * 1.25, r * 0.38, 0, 6.28); ctx.fill();
  }
  function rockLump(ctx, x, y, r, light) {
    ctx.fillStyle = 'rgba(60,50,40,0.25)';
    ctx.beginPath(); ctx.ellipse(x + r * 0.1, y + r * 0.08, r * 1.0, r * 0.35, 0, 0, 6.28); ctx.fill();
    ctx.fillStyle = light ? '#efeae0' : '#9b9384';
    ctx.beginPath();
    ctx.moveTo(x - r, y); ctx.lineTo(x - r * 0.7, y - r * 0.9); ctx.lineTo(x - r * 0.1, y - r * 1.35); ctx.lineTo(x + r * 0.6, y - r * 1.0); ctx.lineTo(x + r, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = light ? '#ffffff' : '#b8b0a0';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.7, y - r * 0.9); ctx.lineTo(x - r * 0.1, y - r * 1.35); ctx.lineTo(x + r * 0.2, y - r * 0.8); ctx.lineTo(x - r * 0.4, y - r * 0.55); ctx.closePath(); ctx.fill();
  }

  function objectCell(ctx, S, i, sx, sy, cs, t) {
    const ch = S.ter[i];
    if (ch === 'T') {
      const n = 2 + (hash(i, 11) < 0.5 ? 1 : 0);
      for (let k = 0; k < n; k++) {
        const ox = 0.22 + 0.56 * hash(i, 12 + k), oy = 0.45 + 0.5 * hash(i, 15 + k);
        const col = ['#3f8f4f', '#4f9c51', '#5aa85a', '#367f4a'][((hash(i, 18 + k) * 4) | 0)];
        tree(ctx, sx + cs * ox, sy + cs * oy, cs * (0.24 + 0.08 * hash(i, 21 + k)), col, t, hash(i, k));
      }
    } else if (ch === '^') {
      rockLump(ctx, sx + cs * 0.45, sy + cs * 0.8, cs * 0.42, false);
      if (hash(i, 3) < 0.5) rockLump(ctx, sx + cs * 0.75, sy + cs * 0.95, cs * 0.22, false);
    } else if (ch === 'D') {
      rockLump(ctx, sx + cs * 0.5, sy + cs * 0.85, cs * 0.55, true);
      sparkle(ctx, sx + cs * 0.6, sy + cs * 0.2, cs * 0.12, t);
    } else if (ch === 'B') {
      // 大樫
      ctx.fillStyle = 'rgba(40,60,30,0.25)';
      ctx.beginPath(); ctx.ellipse(sx + cs * 0.6, sy + cs * 0.9, cs * 0.9, cs * 0.3, 0, 0, 6.28); ctx.fill();
      ctx.fillStyle = '#6b4a2e';
      ctx.beginPath(); ctx.moveTo(sx + cs * 0.38, sy + cs * 0.9); ctx.lineTo(sx + cs * 0.45, sy + cs * 0.1); ctx.lineTo(sx + cs * 0.58, sy + cs * 0.1); ctx.lineTo(sx + cs * 0.66, sy + cs * 0.9); ctx.fill();
      const sw = Math.sin(t * 0.9) * cs * 0.02;
      const blobs = [[0.5, -0.35, 0.62, '#2f7f45'], [0.05, -0.1, 0.42, '#3a8a4b'], [0.95, -0.12, 0.44, '#3a8a4b'], [0.5, -0.75, 0.45, '#46985a'], [0.3, -0.5, 0.3, '#5aaa64']];
      for (const [bx, by, br, bc] of blobs) { ctx.fillStyle = bc; ctx.beginPath(); ctx.arc(sx + cs * bx + sw, sy + cs * by, cs * br, 0, 6.28); ctx.fill(); }
    } else if (ch === 'E') {
      // 風の丘：小さな塚と風見の旗
      ctx.fillStyle = '#b7cf6e';
      ctx.beginPath(); ctx.ellipse(sx + cs / 2, sy + cs * 0.75, cs * 0.48, cs * 0.3, 0, 3.14, 6.28); ctx.fill();
      ctx.strokeStyle = '#6a5038'; ctx.lineWidth = Math.max(1, cs * 0.04);
      ctx.beginPath(); ctx.moveTo(sx + cs / 2, sy + cs * 0.5); ctx.lineTo(sx + cs / 2, sy - cs * 0.15); ctx.stroke();
      const f = Math.sin(t * 4) * cs * 0.04;
      ctx.fillStyle = '#e8665a';
      ctx.beginPath(); ctx.moveTo(sx + cs / 2, sy - cs * 0.15); ctx.lineTo(sx + cs * 0.85, sy - cs * 0.05 + f); ctx.lineTo(sx + cs / 2, sy + cs * 0.05); ctx.fill();
    } else if (ch === 'F') {
      // 羊飼いの石塚
      const st = [[0.5, 0.85, 0.32], [0.48, 0.62, 0.25], [0.53, 0.42, 0.19], [0.5, 0.26, 0.13]];
      for (const [ax, ay, ar] of st) {
        ctx.fillStyle = '#a9a295';
        ctx.beginPath(); ctx.ellipse(sx + cs * ax, sy + cs * ay, cs * ar, cs * ar * 0.55, 0, 0, 6.28); ctx.fill();
        ctx.fillStyle = '#c9c3b5';
        ctx.beginPath(); ctx.ellipse(sx + cs * ax - cs * 0.03, sy + cs * ay - cs * 0.04, cs * ar * 0.6, cs * ar * 0.3, 0, 0, 6.28); ctx.fill();
      }
      ctx.fillStyle = '#e0b84e';
      ctx.beginPath(); ctx.arc(sx + cs * 0.5, sy + cs * 0.1, cs * 0.06, 0, 6.28); ctx.fill();
    }
  }

  function sparkle(ctx, x, y, r, t) {
    const a = (Math.sin(t * 3 + x) + 1) / 2;
    ctx.fillStyle = 'rgba(255,255,255,' + (0.4 + a * 0.6) + ')';
    ctx.beginPath();
    ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.25, y - r * 0.25); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.25, y + r * 0.25);
    ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.25, y + r * 0.25); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.25, y - r * 0.25); ctx.closePath(); ctx.fill();
  }

  // ---------- 建物の部品 ----------
  // 正面から見た小さな家（右に奥行きの面）
  function gable(ctx, cx, by, w, h, roofH, wall, roof, o) {
    o = o || {};
    const dx = w * 0.22, dy = -w * 0.16, e = w * 0.08;
    // 影
    ctx.fillStyle = 'rgba(40,50,30,0.22)';
    ctx.beginPath(); ctx.ellipse(cx + dx * 0.6, by + 1, w * 0.62, w * 0.16, 0, 0, 6.28); ctx.fill();
    // 側面
    ctx.fillStyle = shade(wall, -0.16);
    ctx.beginPath(); ctx.moveTo(cx + w / 2, by); ctx.lineTo(cx + w / 2 + dx, by + dy); ctx.lineTo(cx + w / 2 + dx, by - h + dy); ctx.lineTo(cx + w / 2, by - h); ctx.fill();
    // 正面
    ctx.fillStyle = wall;
    ctx.fillRect(cx - w / 2, by - h, w, h);
    // 屋根の側面
    ctx.fillStyle = shade(roof, -0.15);
    ctx.beginPath(); ctx.moveTo(cx, by - h - roofH); ctx.lineTo(cx + w / 2 + e, by - h + e * 0.3); ctx.lineTo(cx + w / 2 + e + dx, by - h + e * 0.3 + dy); ctx.lineTo(cx + dx, by - h - roofH + dy); ctx.closePath(); ctx.fill();
    // 屋根の正面（三角）
    ctx.fillStyle = roof;
    ctx.beginPath(); ctx.moveTo(cx - w / 2 - e, by - h + e * 0.3); ctx.lineTo(cx, by - h - roofH); ctx.lineTo(cx + w / 2 + e, by - h + e * 0.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(wall, 0.1);
    ctx.beginPath(); ctx.moveTo(cx - w * 0.3, by - h); ctx.lineTo(cx, by - h - roofH * 0.62); ctx.lineTo(cx + w * 0.3, by - h); ctx.closePath(); ctx.fill();
    if (o.chimney) {
      ctx.fillStyle = shade(roof, -0.3);
      ctx.fillRect(cx + w * 0.2 + dx * 0.5, by - h - roofH * 0.75 + dy * 0.5, w * 0.12, roofH * 0.5);
    }
  }
  function windowRect(ctx, x, y, w, h, lit) {
    ctx.fillStyle = lit ? '#ffd970' : '#5c7d96';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    if (!lit) ctx.fillRect(x, y, w * 0.4, h * 0.4);
  }
  function door(ctx, x, y, w, h, col) {
    ctx.fillStyle = col || '#8a5a36';
    rr(ctx, x, y, w, h, w * 0.4); ctx.fill();
  }

  const ROOFS = ['#d8664f', '#e07a48', '#c95a5a', '#d06a3e'];
  const ROOFS3 = ['#5b8fd0', '#4f9a9e', '#6a7fc7'];
  const ROOFS4 = ['#3f8f7a', '#7b62b8', '#c4545f'];

  // 施設を描く（sx,sy はマスの左上。lit: 窓あかり）
  function building(ctx, S, b, sx, sy, cs, t, o) {
    o = o || {};
    const ty = TYPES[b.t];
    const cx = sx + cs / 2, by = sy + cs * 0.86;
    const lit = !!o.lit;
    const v = hash(b.id || (b.x * 31 + b.y));
    const work = b.status === 'work';
    switch (b.t) {
      case 'house': {
        const lv = b.lv || 1;
        if (lv === 1) {
          gable(ctx, cx, by, cs * 0.5, cs * 0.24, cs * 0.22, '#f4e7cc', ROOFS[(v * 4) | 0]);
          door(ctx, cx - cs * 0.05, by - cs * 0.15, cs * 0.1, cs * 0.15);
          windowRect(ctx, cx + cs * 0.09, by - cs * 0.17, cs * 0.08, cs * 0.07, lit);
        } else if (lv === 2) {
          gable(ctx, cx, by, cs * 0.62, cs * 0.3, cs * 0.26, '#fbf1dc', ROOFS[(v * 4) | 0], { chimney: true });
          door(ctx, cx - cs * 0.06, by - cs * 0.18, cs * 0.12, cs * 0.18);
          windowRect(ctx, cx - cs * 0.24, by - cs * 0.22, cs * 0.1, cs * 0.09, lit);
          windowRect(ctx, cx + cs * 0.13, by - cs * 0.22, cs * 0.1, cs * 0.09, lit);
        } else if (lv === 3) {
          gable(ctx, cx, by, cs * 0.68, cs * 0.5, cs * 0.28, '#fff6e6', ROOFS3[(v * 3) | 0], { chimney: true });
          door(ctx, cx - cs * 0.06, by - cs * 0.18, cs * 0.12, cs * 0.18);
          for (const wx of [-0.26, -0.05, 0.16]) windowRect(ctx, cx + cs * wx, by - cs * 0.42, cs * 0.1, cs * 0.1, lit);
          windowRect(ctx, cx - cs * 0.26, by - cs * 0.2, cs * 0.1, cs * 0.09, lit);
          windowRect(ctx, cx + cs * 0.16, by - cs * 0.2, cs * 0.1, cs * 0.09, lit);
          ctx.fillStyle = '#c9a874'; ctx.fillRect(cx - cs * 0.34, by - cs * 0.29, cs * 0.68, cs * 0.03);
        } else {
          gable(ctx, cx, by, cs * 0.76, cs * 0.56, cs * 0.32, '#fffaf0', ROOFS4[(v * 3) | 0], { chimney: true });
          door(ctx, cx - cs * 0.07, by - cs * 0.2, cs * 0.14, cs * 0.2, '#6b4a8a');
          for (const wx of [-0.3, -0.06, 0.18]) windowRect(ctx, cx + cs * wx, by - cs * 0.47, cs * 0.11, cs * 0.12, lit);
          windowRect(ctx, cx - cs * 0.3, by - cs * 0.22, cs * 0.11, cs * 0.1, lit);
          windowRect(ctx, cx + cs * 0.18, by - cs * 0.22, cs * 0.11, cs * 0.1, lit);
          // 旗
          ctx.strokeStyle = '#5a4630'; ctx.lineWidth = Math.max(1, cs * 0.025);
          ctx.beginPath(); ctx.moveTo(cx, by - cs * 0.88); ctx.lineTo(cx, by - cs * 1.1); ctx.stroke();
          ctx.fillStyle = '#f2c14e';
          const f = Math.sin(t * 5 + v * 9) * cs * 0.02;
          ctx.beginPath(); ctx.moveTo(cx, by - cs * 1.1); ctx.lineTo(cx + cs * 0.16, by - cs * 1.05 + f); ctx.lineTo(cx, by - cs * 1.0); ctx.fill();
          // 花の鉢
          ctx.fillStyle = '#e86f8a';
          ctx.beginPath(); ctx.arc(cx - cs * 0.3, by - cs * 0.01, cs * 0.045, 0, 6.28); ctx.arc(cx + cs * 0.3, by - cs * 0.01, cs * 0.045, 0, 6.28); ctx.fill();
        }
        break;
      }
      case 'field': {
        // 畑は地面に描く（ここでは麦の穂だけ）
        const g = Math.min(1, b.prog || 0);
        const col = g < 0.5 ? '#8cc85a' : (g < 0.85 ? '#c9cf5a' : '#e9c64e');
        const rows = 4;
        for (let r = 0; r < rows; r++) {
          const yy = sy + cs * (0.22 + r * 0.2);
          ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, cs * 0.06);
          ctx.beginPath();
          for (let k = 0; k < 5; k++) {
            const xx = sx + cs * (0.14 + k * 0.18);
            const sw = Math.sin(t * 2 + k * 0.7 + r) * cs * 0.025;
            ctx.moveTo(xx, yy + cs * 0.06); ctx.lineTo(xx + sw, yy - cs * (0.03 + g * 0.06));
          }
          ctx.stroke();
        }
        break;
      }
      case 'mill': {
        ctx.fillStyle = 'rgba(40,50,30,0.22)';
        ctx.beginPath(); ctx.ellipse(cx + cs * 0.05, by, cs * 0.3, cs * 0.09, 0, 0, 6.28); ctx.fill();
        ctx.fillStyle = '#f3ecdc';
        ctx.beginPath(); ctx.moveTo(cx - cs * 0.22, by); ctx.lineTo(cx - cs * 0.14, by - cs * 0.62); ctx.lineTo(cx + cs * 0.14, by - cs * 0.62); ctx.lineTo(cx + cs * 0.22, by); ctx.fill();
        ctx.fillStyle = '#ded3bd';
        ctx.beginPath(); ctx.moveTo(cx + cs * 0.06, by); ctx.lineTo(cx + cs * 0.08, by - cs * 0.62); ctx.lineTo(cx + cs * 0.14, by - cs * 0.62); ctx.lineTo(cx + cs * 0.22, by); ctx.fill();
        ctx.fillStyle = '#b5643f';
        ctx.beginPath(); ctx.moveTo(cx - cs * 0.19, by - cs * 0.6); ctx.lineTo(cx, by - cs * 0.82); ctx.lineTo(cx + cs * 0.19, by - cs * 0.6); ctx.fill();
        door(ctx, cx - cs * 0.05, by - cs * 0.16, cs * 0.1, cs * 0.16);
        const ang = (o.blade || 0);
        ctx.save(); ctx.translate(cx, by - cs * 0.62); ctx.rotate(ang);
        for (let k = 0; k < 4; k++) {
          ctx.rotate(Math.PI / 2);
          ctx.fillStyle = '#8a6a4a'; ctx.fillRect(-cs * 0.015, 0, cs * 0.03, cs * 0.42);
          ctx.fillStyle = 'rgba(255,250,240,0.92)'; ctx.fillRect(cs * 0.015, cs * 0.1, cs * 0.1, cs * 0.3);
        }
        ctx.restore();
        ctx.fillStyle = '#5a4630'; ctx.beginPath(); ctx.arc(cx, by - cs * 0.62, cs * 0.035, 0, 6.28); ctx.fill();
        break;
      }
      case 'bakery': {
        gable(ctx, cx, by, cs * 0.64, cs * 0.32, cs * 0.24, '#d98a5c', '#8c4a36', { chimney: true });
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        for (let r = 0; r < 3; r++) ctx.fillRect(cx - cs * 0.32, by - cs * (0.08 + r * 0.1), cs * 0.64, cs * 0.015);
        windowRect(ctx, cx - cs * 0.24, by - cs * 0.22, cs * 0.16, cs * 0.12, lit || work);
        door(ctx, cx + cs * 0.06, by - cs * 0.19, cs * 0.12, cs * 0.19, '#6e3f2a');
        // 看板（パン）
        ctx.fillStyle = '#fbe6b8';
        ctx.beginPath(); ctx.arc(cx - cs * 0.32, by - cs * 0.34, cs * 0.08, 0, 6.28); ctx.fill();
        goodIcon(ctx, 'bread', cx - cs * 0.32, by - cs * 0.34, cs * 0.06);
        break;
      }
      case 'fishery': {
        gable(ctx, cx - cs * 0.06, by, cs * 0.52, cs * 0.26, cs * 0.22, '#d7c3a0', '#5f7f9a');
        door(ctx, cx - cs * 0.11, by - cs * 0.16, cs * 0.1, cs * 0.16, '#5a4630');
        // 網干し
        ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = Math.max(1, cs * 0.025);
        ctx.beginPath(); ctx.moveTo(cx + cs * 0.24, by); ctx.lineTo(cx + cs * 0.24, by - cs * 0.34); ctx.moveTo(cx + cs * 0.42, by); ctx.lineTo(cx + cs * 0.42, by - cs * 0.34); ctx.stroke();
        ctx.strokeStyle = 'rgba(90,110,120,0.8)'; ctx.lineWidth = Math.max(1, cs * 0.012);
        ctx.beginPath();
        for (let k = 0; k < 4; k++) { ctx.moveTo(cx + cs * 0.24, by - cs * (0.3 - k * 0.06)); ctx.lineTo(cx + cs * 0.42, by - cs * (0.3 - k * 0.06)); }
        for (let k = 0; k < 4; k++) { ctx.moveTo(cx + cs * (0.26 + k * 0.05), by - cs * 0.32); ctx.lineTo(cx + cs * (0.26 + k * 0.05), by - cs * 0.12); }
        ctx.stroke();
        break;
      }
      case 'lumber': {
        gable(ctx, cx - cs * 0.08, by, cs * 0.5, cs * 0.28, cs * 0.2, '#a8754a', '#6d4a2c');
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        for (let r = 0; r < 3; r++) ctx.fillRect(cx - cs * 0.33, by - cs * (0.07 + r * 0.09), cs * 0.5, cs * 0.02);
        door(ctx, cx - cs * 0.12, by - cs * 0.16, cs * 0.09, cs * 0.16, '#4a3220');
        // 丸太の山
        for (const [lx, ly] of [[0.26, 0.0], [0.38, 0.0], [0.32, -0.09]]) {
          ctx.fillStyle = '#8d5d34'; ctx.beginPath(); ctx.arc(cx + cs * lx, by - cs * 0.05 + cs * ly, cs * 0.055, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#e3c08a'; ctx.beginPath(); ctx.arc(cx + cs * lx, by - cs * 0.05 + cs * ly, cs * 0.032, 0, 6.28); ctx.fill();
        }
        if (work && Math.sin(t * 6) > 0.6) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = 'bold ' + (cs * 0.16 | 0) + 'px Malgun Gothic, Noto Sans KR, sans-serif'; ctx.fillText("탁", cx + cs * 0.12, by - cs * 0.42); }
        break;
      }
      case 'sawmill': {
        gable(ctx, cx - cs * 0.04, by, cs * 0.6, cs * 0.3, cs * 0.18, '#c89b62', '#7a5634');
        ctx.fillStyle = '#4a3220'; ctx.fillRect(cx - cs * 0.28, by - cs * 0.2, cs * 0.24, cs * 0.2);
        // 板の束
        ctx.fillStyle = '#e0b277'; ctx.fillRect(cx + cs * 0.04, by - cs * 0.1, cs * 0.22, cs * 0.05); ctx.fillRect(cx + cs * 0.06, by - cs * 0.15, cs * 0.2, cs * 0.05);
        // 水車
        const wheel = b.met && b.met[0];
        const ang = (o.blade || 0) * (wheel ? 1 : 0.4);
        ctx.save(); ctx.translate(cx + cs * 0.36, by - cs * 0.18); ctx.rotate(ang);
        ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = Math.max(1, cs * 0.03);
        ctx.beginPath(); ctx.arc(0, 0, cs * 0.15, 0, 6.28); ctx.stroke();
        for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, cs * 0.17); ctx.stroke(); }
        ctx.restore();
        break;
      }
      case 'quarry': {
        ctx.fillStyle = 'rgba(60,50,40,0.25)';
        ctx.beginPath(); ctx.ellipse(cx, by, cs * 0.4, cs * 0.12, 0, 0, 6.28); ctx.fill();
        const blocks = [[-0.22, 0, 0.2, 0.14], [0.0, 0, 0.2, 0.14], [-0.12, -0.14, 0.2, 0.14], [0.2, 0, 0.14, 0.1]];
        for (const [bx, byy, bw, bh] of blocks) {
          ctx.fillStyle = '#c3c6c9'; ctx.fillRect(cx + cs * bx, by - cs * bh + cs * byy, cs * bw, cs * bh);
          ctx.fillStyle = '#e6e8ea'; ctx.fillRect(cx + cs * bx, by - cs * bh + cs * byy, cs * bw, cs * 0.03);
        }
        // つるはし
        ctx.save(); ctx.translate(cx + cs * 0.28, by - cs * 0.32); ctx.rotate(work ? Math.sin(t * 8) * 0.5 : 0.2);
        ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = Math.max(1, cs * 0.035);
        ctx.beginPath(); ctx.moveTo(0, cs * 0.2); ctx.lineTo(0, -cs * 0.05); ctx.stroke();
        ctx.strokeStyle = '#555'; ctx.beginPath(); ctx.moveTo(-cs * 0.1, -cs * 0.02); ctx.quadraticCurveTo(0, -cs * 0.1, cs * 0.1, -cs * 0.02); ctx.stroke();
        ctx.restore();
        break;
      }
      case 'pasture': {
        // 柵と羊
        ctx.strokeStyle = '#9a7650'; ctx.lineWidth = Math.max(1, cs * 0.03);
        ctx.strokeRect(sx + cs * 0.1, sy + cs * 0.15, cs * 0.8, cs * 0.72);
        for (let k = 0; k < 2; k++) {
          const a = t * 0.4 + k * 3 + v * 6;
          const shx = cx + Math.cos(a) * cs * 0.2, shy = sy + cs * 0.55 + Math.sin(a * 1.3) * cs * 0.12;
          ctx.fillStyle = 'rgba(40,50,30,0.2)'; ctx.beginPath(); ctx.ellipse(shx, shy + cs * 0.06, cs * 0.12, cs * 0.04, 0, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#fbf8f0'; ctx.beginPath(); ctx.ellipse(shx, shy, cs * 0.12, cs * 0.08, 0, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#4a4040'; ctx.beginPath(); ctx.arc(shx + cs * 0.1 * (Math.cos(a) > 0 ? -1 : 1), shy - cs * 0.02, cs * 0.04, 0, 6.28); ctx.fill();
        }
        break;
      }
      case 'weaver': {
        gable(ctx, cx - cs * 0.05, by, cs * 0.56, cs * 0.32, cs * 0.24, '#f4e2ea', '#9b5a8a');
        door(ctx, cx - cs * 0.1, by - cs * 0.18, cs * 0.1, cs * 0.18, '#6b3f5a');
        windowRect(ctx, cx + cs * 0.04, by - cs * 0.24, cs * 0.1, cs * 0.09, lit);
        // 干した布
        ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = Math.max(1, cs * 0.015);
        ctx.beginPath(); ctx.moveTo(cx + cs * 0.24, by - cs * 0.38); ctx.lineTo(cx + cs * 0.44, by - cs * 0.3); ctx.stroke();
        const cols = ['#d9657b', '#f2c14e', '#5b8fd0'];
        for (let k = 0; k < 3; k++) { ctx.fillStyle = cols[k]; ctx.fillRect(cx + cs * (0.25 + k * 0.065), by - cs * (0.37 - k * 0.025), cs * 0.05, cs * (0.15 + Math.sin(t * 2 + k) * 0.01)); }
        break;
      }
      case 'market': {
        ctx.fillStyle = 'rgba(40,50,30,0.2)';
        ctx.beginPath(); ctx.ellipse(cx, by, cs * 0.44, cs * 0.12, 0, 0, 6.28); ctx.fill();
        for (const [ox, col] of [[-0.2, '#e86f5a'], [0.2, '#3f9fb0']]) {
          const x0 = cx + cs * ox;
          ctx.fillStyle = '#c9a874'; ctx.fillRect(x0 - cs * 0.17, by - cs * 0.14, cs * 0.34, cs * 0.14);
          ctx.fillStyle = '#7a5a3a'; ctx.fillRect(x0 - cs * 0.16, by - cs * 0.36, cs * 0.025, cs * 0.24); ctx.fillRect(x0 + cs * 0.135, by - cs * 0.36, cs * 0.025, cs * 0.24);
          for (let k = 0; k < 4; k++) {
            ctx.fillStyle = k % 2 ? '#fff6e6' : col;
            ctx.beginPath(); ctx.moveTo(x0 - cs * 0.19 + k * cs * 0.095, by - cs * 0.36); ctx.lineTo(x0 - cs * 0.19 + (k + 1) * cs * 0.095, by - cs * 0.36);
            ctx.lineTo(x0 - cs * 0.19 + (k + 1) * cs * 0.095, by - cs * 0.28); ctx.quadraticCurveTo(x0 - cs * 0.19 + (k + 0.5) * cs * 0.095, by - cs * 0.24, x0 - cs * 0.19 + k * cs * 0.095, by - cs * 0.28); ctx.fill();
          }
          ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(x0 - cs * 0.06, by - cs * 0.16, cs * 0.04, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#e86f5a'; ctx.beginPath(); ctx.arc(x0 + cs * 0.05, by - cs * 0.16, cs * 0.04, 0, 6.28); ctx.fill();
        }
        break;
      }
      case 'plaza': {
        ctx.fillStyle = '#e8dcc2';
        ctx.beginPath(); ctx.ellipse(cx, sy + cs * 0.55, cs * 0.48, cs * 0.4, 0, 0, 6.28); ctx.fill();
        ctx.strokeStyle = 'rgba(150,130,100,0.35)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(cx, sy + cs * 0.55, cs * 0.34, cs * 0.28, 0, 0, 6.28); ctx.stroke();
        // 井戸
        ctx.fillStyle = '#a9a295'; ctx.beginPath(); ctx.ellipse(cx, by - cs * 0.12, cs * 0.17, cs * 0.08, 0, 0, 6.28); ctx.fill();
        ctx.fillStyle = '#5aa7d6'; ctx.beginPath(); ctx.ellipse(cx, by - cs * 0.14, cs * 0.12, cs * 0.05, 0, 0, 6.28); ctx.fill();
        ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = Math.max(1, cs * 0.03);
        ctx.beginPath(); ctx.moveTo(cx - cs * 0.15, by - cs * 0.12); ctx.lineTo(cx - cs * 0.15, by - cs * 0.42); ctx.lineTo(cx + cs * 0.15, by - cs * 0.42); ctx.lineTo(cx + cs * 0.15, by - cs * 0.12); ctx.stroke();
        ctx.fillStyle = '#c95a4a';
        ctx.beginPath(); ctx.moveTo(cx - cs * 0.22, by - cs * 0.4); ctx.lineTo(cx, by - cs * 0.56); ctx.lineTo(cx + cs * 0.22, by - cs * 0.4); ctx.fill();
        break;
      }
      case 'grove': {
        tree(ctx, sx + cs * 0.3, sy + cs * 0.6, cs * 0.24, '#4f9c51', t, v);
        tree(ctx, sx + cs * 0.7, sy + cs * 0.55, cs * 0.22, '#5aa85a', t, v + 0.3);
        tree(ctx, sx + cs * 0.5, sy + cs * 0.92, cs * 0.26, '#3f8f4f', t, v + 0.6);
        break;
      }
      case 'pond': {
        ctx.fillStyle = '#c9d98a';
        ctx.beginPath(); ctx.ellipse(cx, sy + cs * 0.52, cs * 0.46, cs * 0.4, 0, 0, 6.28); ctx.fill();
        ctx.fillStyle = '#6cc3dc';
        ctx.beginPath(); ctx.ellipse(cx, sy + cs * 0.52, cs * 0.38, cs * 0.32, 0, 0, 6.28); ctx.fill();
        ctx.fillStyle = '#6fb35a';
        ctx.beginPath(); ctx.arc(cx - cs * 0.12, sy + cs * 0.45, cs * 0.07, 0.3, 6.0); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + cs * 0.14, sy + cs * 0.62, cs * 0.06, 1.3, 7.0); ctx.fill();
        ctx.fillStyle = '#f2a0b8'; ctx.beginPath(); ctx.arc(cx - cs * 0.1, sy + cs * 0.44, cs * 0.025, 0, 6.28); ctx.fill();
        break;
      }
      case 'garden': {
        ctx.fillStyle = '#93c463';
        rr(ctx, sx + cs * 0.12, sy + cs * 0.2, cs * 0.76, cs * 0.66, cs * 0.12); ctx.fill();
        const fc = ['#f28aa6', '#fff3a8', '#f5b14e', '#c89be8', '#ffffff'];
        for (let k = 0; k < 9; k++) {
          ctx.fillStyle = fc[(hash(b.id * 7 + k) * fc.length) | 0];
          ctx.beginPath(); ctx.arc(sx + cs * (0.22 + 0.56 * hash(b.id * 3 + k, 1)), sy + cs * (0.3 + 0.46 * hash(b.id * 5 + k, 2)), cs * 0.045, 0, 6.28); ctx.fill();
        }
        break;
      }
      case 'bridge': {
        ctx.fillStyle = '#b98a56'; ctx.fillRect(sx - cs * 0.02, sy + cs * 0.22, cs * 1.04, cs * 0.56);
        ctx.fillStyle = '#9a6e42';
        for (let k = 0; k < 6; k++) ctx.fillRect(sx + k * cs * 0.17, sy + cs * 0.22, cs * 0.02, cs * 0.56);
        ctx.fillStyle = '#7a5434'; ctx.fillRect(sx, sy + cs * 0.18, cs, cs * 0.06); ctx.fillRect(sx, sy + cs * 0.76, cs, cs * 0.06);
        break;
      }
      case 'bell': {
        bellTower(ctx, b, sx, sy, cs, t, o);
        break;
      }
    }
    // 煙（パン屋が焼いているとき・家の暖炉）
    if ((b.t === 'bakery' && work) || (b.t === 'house' && b.lv >= 2 && o.smoke)) {
      const base = b.t === 'bakery' ? 0.62 : 0.5;
      for (let k = 0; k < 3; k++) {
        const ph = ((t * 0.5 + k / 3 + v) % 1);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.5 * (1 - ph)) + ')';
        ctx.beginPath(); ctx.arc(cx + cs * 0.25 + ph * cs * 0.12, by - cs * base - ph * cs * 0.4, cs * (0.05 + ph * 0.07), 0, 6.28); ctx.fill();
      }
    }
  }

  function bellTower(ctx, b, sx, sy, cs, t, o) {
    // 2×2 マス。sx,sy は左上マスの左上
    const cx = sx + cs, by = sy + cs * 1.9;
    const prog = o.bellProg || 0;
    ctx.fillStyle = 'rgba(40,50,30,0.25)';
    ctx.beginPath(); ctx.ellipse(cx + cs * 0.1, by, cs * 0.85, cs * 0.22, 0, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#e3d8c4';
    ctx.beginPath(); ctx.ellipse(cx, by - cs * 0.05, cs * 0.8, cs * 0.25, 0, 0, 6.28); ctx.fill();
    const H = cs * 1.9;
    const shown = b.done ? 1 : Math.max(0.12, prog);
    const h = H * shown;
    // 塔
    ctx.fillStyle = '#d8d2c6';
    ctx.fillRect(cx - cs * 0.32, by - h, cs * 0.64, h);
    ctx.fillStyle = '#c2b9a9';
    ctx.fillRect(cx + cs * 0.18, by - h, cs * 0.14, h);
    ctx.fillStyle = 'rgba(120,100,80,0.25)';
    for (let y = by - cs * 0.2; y > by - h; y -= cs * 0.2) ctx.fillRect(cx - cs * 0.32, y, cs * 0.64, cs * 0.015);
    door(ctx, cx - cs * 0.1, by - cs * 0.3, cs * 0.2, cs * 0.3, '#6b4a2e');
    if (b.done) {
      // 鐘のある屋根
      const top = by - H;
      ctx.fillStyle = '#f7f0e2'; ctx.fillRect(cx - cs * 0.36, top - cs * 0.42, cs * 0.72, cs * 0.42);
      ctx.fillStyle = '#5c4a3a'; ctx.fillRect(cx - cs * 0.22, top - cs * 0.38, cs * 0.44, cs * 0.34);
      const sw = Math.sin(t * (o.ring ? 5 : 1.2)) * (o.ring ? 0.5 : 0.08);
      ctx.save(); ctx.translate(cx, top - cs * 0.36); ctx.rotate(sw);
      ctx.fillStyle = '#e0b84e';
      ctx.beginPath(); ctx.moveTo(-cs * 0.06, 0); ctx.quadraticCurveTo(-cs * 0.08, cs * 0.18, -cs * 0.16, cs * 0.26); ctx.lineTo(cs * 0.16, cs * 0.26); ctx.quadraticCurveTo(cs * 0.08, cs * 0.18, cs * 0.06, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b98f2e'; ctx.beginPath(); ctx.arc(0, cs * 0.27, cs * 0.04, 0, 6.28); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#3f6fa8';
      ctx.beginPath(); ctx.moveTo(cx - cs * 0.46, top - cs * 0.4); ctx.lineTo(cx, top - cs * 1.05); ctx.lineTo(cx + cs * 0.46, top - cs * 0.4); ctx.fill();
      ctx.fillStyle = '#5b8fd0';
      ctx.beginPath(); ctx.moveTo(cx, top - cs * 1.05); ctx.lineTo(cx + cs * 0.46, top - cs * 0.4); ctx.lineTo(cx + cs * 0.2, top - cs * 0.4); ctx.fill();
      ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(cx, top - cs * 1.08, cs * 0.06, 0, 6.28); ctx.fill();
    } else {
      // 足場
      ctx.strokeStyle = '#9a7650'; ctx.lineWidth = Math.max(1, cs * 0.03);
      const top = by - H - cs * 0.2;
      ctx.beginPath();
      ctx.moveTo(cx - cs * 0.42, by); ctx.lineTo(cx - cs * 0.42, top);
      ctx.moveTo(cx + cs * 0.42, by); ctx.lineTo(cx + cs * 0.42, top);
      for (let y = by - cs * 0.3; y > top; y -= cs * 0.35) { ctx.moveTo(cx - cs * 0.42, y); ctx.lineTo(cx + cs * 0.42, y); }
      ctx.moveTo(cx - cs * 0.42, by); ctx.lineTo(cx + cs * 0.42, top);
      ctx.stroke();
      // 鐘は台の上で待つ
      ctx.fillStyle = '#e0b84e';
      ctx.beginPath(); ctx.moveTo(cx + cs * 0.55, by - cs * 0.02); ctx.lineTo(cx + cs * 0.6, by - cs * 0.25); ctx.lineTo(cx + cs * 0.76, by - cs * 0.25); ctx.lineTo(cx + cs * 0.82, by - cs * 0.02); ctx.fill();
    }
  }

  // 畑の地面（建物レイヤーより前）
  function fieldGround(ctx, b, sx, sy, cs) {
    ctx.fillStyle = '#b48c58';
    rr(ctx, sx + cs * 0.06, sy + cs * 0.08, cs * 0.88, cs * 0.84, cs * 0.08); ctx.fill();
    ctx.fillStyle = '#a17a48';
    for (let r = 0; r < 4; r++) ctx.fillRect(sx + cs * 0.1, sy + cs * (0.26 + r * 0.2), cs * 0.8, cs * 0.04);
  }
  function pastureGround(ctx, b, sx, sy, cs) {
    ctx.fillStyle = '#b9d978';
    ctx.fillRect(sx + cs * 0.1, sy + cs * 0.15, cs * 0.8, cs * 0.72);
  }

  // ---------- 荷のアイコン ----------
  function goodIcon(ctx, g, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    const c = GOODS[g] ? GOODS[g].color : '#ccc';
    ctx.lineJoin = 'round';
    switch (g) {
      case 'wheat': {
        ctx.strokeStyle = '#b48a2e'; ctx.lineWidth = r * 0.16;
        ctx.beginPath(); ctx.moveTo(0, r * 0.9); ctx.lineTo(0, -r * 0.6); ctx.stroke();
        ctx.fillStyle = c;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath(); ctx.ellipse(-r * 0.22, -r * 0.45 + k * r * 0.38, r * 0.22, r * 0.13, -0.6, 0, 6.28); ctx.fill();
          ctx.beginPath(); ctx.ellipse(r * 0.22, -r * 0.45 + k * r * 0.38, r * 0.22, r * 0.13, 0.6, 0, 6.28); ctx.fill();
        }
        ctx.beginPath(); ctx.ellipse(0, -r * 0.78, r * 0.13, r * 0.22, 0, 0, 6.28); ctx.fill();
        break;
      }
      case 'flour': {
        ctx.fillStyle = c; ctx.strokeStyle = '#b8ab8c'; ctx.lineWidth = r * 0.1;
        ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.85); ctx.quadraticCurveTo(-r * 0.8, -r * 0.1, -r * 0.35, -r * 0.55); ctx.lineTo(r * 0.35, -r * 0.55); ctx.quadraticCurveTo(r * 0.8, -r * 0.1, r * 0.6, r * 0.85); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d9b46a'; ctx.fillRect(-r * 0.38, -r * 0.75, r * 0.76, r * 0.22);
        break;
      }
      case 'bread': {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(0, r * 0.1, r * 0.85, r * 0.55, 0, 0, 6.28); ctx.fill();
        ctx.strokeStyle = '#f5d9a0'; ctx.lineWidth = r * 0.12;
        ctx.beginPath(); for (let k = -1; k <= 1; k++) { ctx.moveTo(k * r * 0.35 - r * 0.1, -r * 0.15); ctx.lineTo(k * r * 0.35 + r * 0.12, r * 0.3); } ctx.stroke();
        break;
      }
      case 'fish': {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(-r * 0.1, 0, r * 0.65, r * 0.38, 0, 0, 6.28); ctx.fill();
        ctx.beginPath(); ctx.moveTo(r * 0.45, 0); ctx.lineTo(r * 0.95, -r * 0.4); ctx.lineTo(r * 0.95, r * 0.4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-r * 0.45, -r * 0.08, r * 0.1, 0, 6.28); ctx.fill();
        break;
      }
      case 'log': {
        ctx.fillStyle = c; rr(ctx, -r * 0.85, -r * 0.35, r * 1.5, r * 0.7, r * 0.3); ctx.fill();
        ctx.fillStyle = '#e3c08a'; ctx.beginPath(); ctx.ellipse(r * 0.62, 0, r * 0.25, r * 0.35, 0, 0, 6.28); ctx.fill();
        ctx.strokeStyle = '#b48a5a'; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.ellipse(r * 0.62, 0, r * 0.12, r * 0.17, 0, 0, 6.28); ctx.stroke();
        break;
      }
      case 'plank': {
        ctx.fillStyle = c; ctx.fillRect(-r * 0.85, -r * 0.55, r * 1.7, r * 0.42); ctx.fillRect(-r * 0.85, r * 0.05, r * 1.7, r * 0.42);
        ctx.strokeStyle = '#b4834a'; ctx.lineWidth = r * 0.08; ctx.strokeRect(-r * 0.85, -r * 0.55, r * 1.7, r * 0.42); ctx.strokeRect(-r * 0.85, r * 0.05, r * 1.7, r * 0.42);
        break;
      }
      case 'stone': {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.moveTo(-r * 0.8, r * 0.6); ctx.lineTo(-r * 0.6, -r * 0.35); ctx.lineTo(r * 0.1, -r * 0.7); ctx.lineTo(r * 0.8, -r * 0.2); ctx.lineTo(r * 0.7, r * 0.6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#d4d8dc'; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.35); ctx.lineTo(r * 0.1, -r * 0.7); ctx.lineTo(r * 0.2, -r * 0.1); ctx.lineTo(-r * 0.3, 0); ctx.closePath(); ctx.fill();
        break;
      }
      case 'wool': {
        ctx.fillStyle = c; ctx.strokeStyle = '#d8ccb0'; ctx.lineWidth = r * 0.08;
        for (const [ax, ay] of [[-0.35, 0.15], [0.35, 0.15], [0, -0.25], [0, 0.35]]) { ctx.beginPath(); ctx.arc(ax * r, ay * r, r * 0.45, 0, 6.28); ctx.fill(); ctx.stroke(); }
        break;
      }
      case 'cloth': {
        ctx.fillStyle = c; rr(ctx, -r * 0.8, -r * 0.6, r * 1.6, r * 1.2, r * 0.2); ctx.fill();
        ctx.fillStyle = '#f6c3cf'; ctx.fillRect(-r * 0.8, -r * 0.15, r * 1.6, r * 0.14);
        ctx.fillStyle = '#b8485e'; ctx.fillRect(-r * 0.8, r * 0.25, r * 1.6, r * 0.1);
        break;
      }
      default:
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, 6.28); ctx.fill();
    }
    ctx.restore();
  }

  // ---------- 運ぶ人 ----------
  const SHIRTS = { wheat: '#d9a441', flour: '#9aa7b5', bread: '#c96b3a', fish: '#3f87b5', log: '#6d8a3c', plank: '#a8743e', stone: '#7a7f86', wool: '#b07aa8', cloth: '#c94f68' };
  function walker(ctx, x, y, cs, g, t, seed, dir) {
    const s = cs * 0.2;
    const bob = Math.abs(Math.sin(t * 9 + seed * 10)) * s * 0.25;
    ctx.fillStyle = 'rgba(40,50,30,0.25)';
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.15, s * 0.5, s * 0.16, 0, 0, 6.28); ctx.fill();
    ctx.fillStyle = g ? SHIRTS[g] : '#8b9a7a';
    rr(ctx, x - s * 0.34, y - s * 1.05 - bob, s * 0.68, s * 0.95, s * 0.28); ctx.fill();
    ctx.fillStyle = '#f2d2b0';
    ctx.beginPath(); ctx.arc(x, y - s * 1.3 - bob, s * 0.3, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#5a4030';
    ctx.beginPath(); ctx.arc(x, y - s * 1.38 - bob, s * 0.3, Math.PI, 0); ctx.fill();
    if (g) {
      ctx.fillStyle = 'rgba(255,253,245,0.92)';
      ctx.beginPath(); ctx.arc(x, y - s * 2.15 - bob, s * 0.55, 0, 6.28); ctx.fill();
      goodIcon(ctx, g, x, y - s * 2.15 - bob, s * 0.45);
    }
  }

  function star(ctx, x, y, r, fill, stroke) {
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5;
      const rr2 = k % 2 ? r * 0.45 : r;
      if (k === 0) ctx.moveTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); else ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(1, r * 0.22); ctx.stroke(); }
  }

  // ---------- DOM 用の小さな画像 ----------
  const urlCache = {};
  function goodURL(g, px) {
    px = px || 32;
    const k = g + px;
    if (urlCache[k]) return urlCache[k];
    const c = document.createElement('canvas'); c.width = c.height = px;
    const x = c.getContext('2d');
    goodIcon(x, g, px / 2, px / 2, px * 0.4);
    return (urlCache[k] = c.toDataURL());
  }
  // かけらのマス（カード用：上から見た小さなタイル）
  const TILE = {
    house: '#f1d7b0', field: '#e3c463', mill: '#efe6d2', bakery: '#e5a37a', fishery: '#a9cde0', lumber: '#b9946a', sawmill: '#d7b27c',
    quarry: '#c4c8cc', pasture: '#c4e08a', weaver: '#e9c4d6', market: '#f1b8a8', grove: '#7fbf6a', pond: '#8fd0e4', garden: '#b6dc8a', bridge: '#c79a66', bell: '#e8dfcf', plaza: '#e8dcc2',
  };
  function facilityMini(ctx, k, x, y, s, t) {
    // s: タイルの大きさ。建物を小さく描く
    ctx.fillStyle = TILE[k] || '#ddd';
    rr(ctx, x + 1, y + 1, s - 2, s - 2, s * 0.16); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    const fake = { id: 7, t: k, x: 0, y: 0, lv: 2, status: 'idle', prog: 0.9, met: [true] };
    if (k === 'field') { fieldGround(ctx, fake, x, y, s); building(ctx, null, fake, x, y, s, t || 0, {}); return; }
    if (k === 'pasture') { pastureGround(ctx, fake, x, y, s); }
    if (k === 'bridge') { ctx.fillStyle = '#6cc3dc'; ctx.fillRect(x + 2, y + 2, s - 4, s - 4); }
    if (k === 'bell') { ctx.save(); ctx.translate(x + s * 0.5, y + s * 0.95); ctx.scale(0.4, 0.4); ctx.translate(-s, -s * 1.9); bellTower(ctx, { done: true }, 0, 0, s, 0, {}); ctx.restore(); return; }
    ctx.save();
    ctx.translate(x + s * 0.06, y + s * 0.12);
    ctx.scale(0.88, 0.88);
    building(ctx, null, fake, 0, 0, s, t || 0, {});
    ctx.restore();
  }

  root.MKART = { hash, shade, rr, terrainCell, bankEdges, objectCell, building, fieldGround, pastureGround, goodIcon, walker, star, goodURL, facilityMini, sparkle, tree, TILE, SHIRTS };
})(window);
