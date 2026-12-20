/* 家系樹 ― 荒野の地図の描画（六角タイル・霧・地図上のもの） */
(function (root) {
  'use strict';
  const KJ = root.KJ;
  const U = KJ.U, D = KJ.D, E = KJ.E, A = KJ.A;
  const W = KJ.W = {};
  const M = E.M;
  const SQ3 = Math.sqrt(3);
  const TAU = Math.PI * 2;

  W.R = 30; W.K = 0.9; W.ox = 260; W.oy = 70;
  W.layout = function (x, y, w, h) {
    // 19.5 列ぶんの幅と 14 行ぶんの高さにおさまるように
    const rw = w / (SQ3 * (D.W + 0.5));
    const rh = h / (W.K * (1.5 * (D.H - 1) + 2) + 0.6);
    W.R = Math.floor(Math.min(rw, rh) * 10) / 10;
    const mw = SQ3 * W.R * (D.W + 0.5), mh = W.K * W.R * (1.5 * (D.H - 1) + 2);
    W.ox = x + (w - mw) / 2 + SQ3 * W.R / 2;
    W.oy = y + (h - mh) / 2 + W.K * W.R;
    W.view = { x, y, w, h };
    W.dirty = true;
  };
  W.elev = function (cell) {
    switch (cell.ch) {
      case '^': return 11;
      case 'M': return 6;
      case 'H': return 3;
      default: return 0;
    }
  };
  W.base = function (id) {
    const c = M.cells[id];
    return { x: W.ox + W.R * SQ3 * (c.c + 0.5 * (c.r & 1)), y: W.oy + W.R * 1.5 * W.K * c.r };
  };
  W.center = function (id) {
    const b = W.base(id);
    b.y -= W.elev(M.cells[id]);
    return b;
  };
  W.pick = function (mx, my) {
    let best = -1, bd = Infinity;
    for (const c of M.cells) {
      const p = W.center(c.id);
      const dx = mx - p.x, dy = (my - p.y) / W.K;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = c.id; }
    }
    return bd < W.R * W.R * 1.05 ? best : -1;
  };

  function hexPath(ctx, x, y, R, K) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (60 * i - 30) * Math.PI / 180;
      const px = x + R * Math.cos(a), py = y + R * K * Math.sin(a);
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  }
  W.hexPath = hexPath;
  function corner(x, y, R, K, i) { const a = (60 * i - 30) * Math.PI / 180; return [x + R * Math.cos(a), y + R * K * Math.sin(a)]; }

  // ---- 色 -----------------------------------------------------------------
  const COL = {
    sand: '#dcc08f', grass: '#cfbd80', rock: '#c4ae8e', dry: '#d2b183', salt: '#efe8db', dune: '#e7bd82',
    cliff: '#c2a585', thorn: '#bba277', dark: '#ae9675', ruin: '#cdbd9f', oasis: '#cfbd80', dspring: '#ccb086',
    shaft: '#bba887', home: '#a7c46e', spring: '#c9b18a', green: '#a6c66f', mount: '#a7735c',
  };

  // ---- 地形の描画（キャッシュ）-----------------------------------------------
  let terrCv = null, fogCv = null, scale = 1;
  W.setScale = function (s) { scale = s; W.dirty = true; W.fogDirty = true; };
  W.dirty = true; W.fogDirty = true;

  function tileCol(S, cell) {
    if (cell.ch !== 'H' && S && E.isGreen(S, cell.id)) return COL.green;
    return COL[cell.t.id] || '#ccb';
  }

  W.renderTerrain = function (S, wPx, hPx) {
    if (!terrCv) terrCv = A.mkCanvas(2, 2);
    const cw = Math.round(wPx * scale), ch = Math.round(hPx * scale);
    if (terrCv.width !== cw || terrCv.height !== ch) { terrCv.width = cw; terrCv.height = ch; }
    const ctx = terrCv.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, wPx, hPx);
    // 背景：荒野のかすみ
    const v = W.view;
    const bg = ctx.createLinearGradient(0, v.y, 0, v.y + v.h);
    bg.addColorStop(0, '#d9b58c'); bg.addColorStop(0.5, '#e2c398'); bg.addColorStop(1, '#cfa97c');
    ctx.fillStyle = bg; ctx.fillRect(v.x, v.y, v.w, v.h);
    // 遠くの砂の起伏
    const rr = U.hrand('bgdunes');
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = `rgba(${170 + rr() * 30},${120 + rr() * 30},${80 + rr() * 20},0.12)`;
      const x = v.x + rr() * v.w, y = v.y + rr() * v.h;
      ctx.beginPath(); ctx.ellipse(x, y, 80 + rr() * 120, 10 + rr() * 16, 0, 0, TAU); ctx.fill();
    }
    for (let r = 0; r < D.H; r++) {
      for (let c = 0; c < D.W; c++) {
        drawTile(ctx, S, M.cells[r * D.W + c]);
      }
    }
    W.dirty = false;
  };

  function drawTile(ctx, S, cell) {
    const R = W.R, K = W.K;
    const b = W.base(cell.id);
    const e = W.elev(cell);
    const x = b.x, y = b.y - e;
    const rr = U.hrand('tile', cell.id);
    const t = cell.t.id;
    if (t === 'chasm' || t === 'rift') { drawHole(ctx, cell, x, b.y, rr, t === 'rift'); return; }
    // 側面
    const sk = 7 + e;
    const c1 = corner(x, y, R, K, 1), c2 = corner(x, y, R, K, 2), c3 = corner(x, y, R, K, 3);
    let top = tileCol(S, cell);
    if (t === 'dspring' && S && S.map.opened[cell.id]) top = COL.green;
    ctx.beginPath();
    ctx.moveTo(c1[0], c1[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(c3[0], c3[1]);
    ctx.lineTo(c3[0], c3[1] + sk); ctx.lineTo(c2[0], c2[1] + sk); ctx.lineTo(c1[0], c1[1] + sk); ctx.closePath();
    ctx.fillStyle = t === 'cliff' || t === 'mount' ? '#866a50' : shadeOf(top, -30);
    ctx.fill();
    // 右下の面を少し暗く
    ctx.beginPath(); ctx.moveTo(c1[0], c1[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(c2[0], c2[1] + sk); ctx.lineTo(c1[0], c1[1] + sk); ctx.closePath();
    ctx.fillStyle = 'rgba(40,20,10,0.18)'; ctx.fill();
    if (t === 'cliff') {
      ctx.strokeStyle = 'rgba(70,45,25,0.35)'; ctx.lineWidth = 1;
      for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(c3[0], c3[1] + k * sk / 3); ctx.lineTo(c2[0], c2[1] + k * sk / 3); ctx.lineTo(c1[0], c1[1] + k * sk / 3); ctx.stroke(); }
    }
    // 上面
    hexPath(ctx, x, y, R, K);
    const gr = ctx.createLinearGradient(x - R, y - R, x + R, y + R);
    gr.addColorStop(0, shadeOf(top, 7 + (rr() - 0.5) * 4));
    gr.addColorStop(1, shadeOf(top, -5 + (rr() - 0.5) * 4));
    ctx.fillStyle = gr; ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,30,0.16)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.save();
    hexPath(ctx, x, y, R, K); ctx.clip();
    detail(ctx, S, cell, x, y, rr);
    ctx.restore();
    standing(ctx, S, cell, x, y, rr);
  }

  function shadeOf(hex, dl) {
    // #rrggbb を明るく／暗く
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const f = dl / 100;
    if (f >= 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
    else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }
  W.shadeOf = shadeOf;

  function drawHole(ctx, cell, x, y, rr, wide) {
    const R = W.R, K = W.K;
    hexPath(ctx, x, y, R * 1.02, K);
    const g = ctx.createLinearGradient(0, y - R * K, 0, y + R * K);
    if (wide) { g.addColorStop(0, '#3d2c44'); g.addColorStop(0.5, '#1a1020'); g.addColorStop(1, '#0d0710'); }
    else { g.addColorStop(0, '#5a4236'); g.addColorStop(0.45, '#2a1c1c'); g.addColorStop(1, '#140c0e'); }
    ctx.fillStyle = g; ctx.fill();
    // 崖のふち
    ctx.save(); hexPath(ctx, x, y, R * 1.02, K); ctx.clip();
    ctx.fillStyle = wide ? 'rgba(120,95,125,0.55)' : 'rgba(150,115,85,0.7)';
    for (let i = 0; i < 7; i++) {
      const a = rr() * TAU;
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * R * 0.85, y + Math.sin(a) * R * K * 0.85, 6 + rr() * 5, 3 + rr() * 2, a, 0, TAU); ctx.fill();
    }
    if (wide) {
      ctx.strokeStyle = 'rgba(190,210,255,0.12)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const yy = y - R * 0.4 + i * R * 0.35;
        ctx.beginPath(); ctx.moveTo(x - R, yy); ctx.bezierCurveTo(x - R * 0.3, yy - 6, x + R * 0.3, yy + 6, x + R, yy - 2); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function tuft(ctx, x, y, s, col) {
    ctx.strokeStyle = col; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 1.2, y); ctx.quadraticCurveTo(x + i * 1.8, y - s * 0.6, x + i * 2.6, y - s); ctx.stroke(); }
  }
  function stone(ctx, x, y, w, h, col) {
    ctx.fillStyle = 'rgba(60,40,20,0.2)'; ctx.beginPath(); ctx.ellipse(x + 1.5, y + h * 0.5, w, h * 0.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,245,225,0.35)'; ctx.beginPath(); ctx.ellipse(x - w * 0.3, y - h * 0.35, w * 0.45, h * 0.35, 0, 0, TAU); ctx.fill();
  }

  // 平らな飾り（上面の中）
  function detail(ctx, S, cell, x, y, rr) {
    const R = W.R, K = W.K;
    const t = cell.t.id;
    const green = cell.ch !== 'H' && S && E.isGreen(S, cell.id);
    if (green) {
      for (let i = 0; i < 7; i++) tuft(ctx, x + (rr() - 0.5) * R * 1.5, y + (rr() - 0.4) * R * K * 1.3, 5 + rr() * 4, i % 2 ? '#6f9a45' : '#86b356');
      const fl = ['#f6f1e0', '#f7d35a', '#f29bb0'];
      for (let i = 0; i < 4; i++) { ctx.fillStyle = fl[i % 3]; ctx.beginPath(); ctx.arc(x + (rr() - 0.5) * R * 1.3, y + (rr() - 0.5) * R * K, 1.6, 0, TAU); ctx.fill(); }
      if (t === 'dry') { ctx.strokeStyle = 'rgba(80,140,170,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - R * K); ctx.quadraticCurveTo(x + 4, y, x, y + R * K); ctx.stroke(); }
      return;
    }
    switch (t) {
      case 'sand':
        ctx.strokeStyle = 'rgba(170,130,80,0.28)'; ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) { const yy = y - R * 0.4 + i * R * 0.35 + rr() * 4; ctx.beginPath(); ctx.moveTo(x - R * 0.7, yy); ctx.quadraticCurveTo(x, yy - 3, x + R * 0.7, yy + 1); ctx.stroke(); }
        ctx.fillStyle = 'rgba(150,110,70,0.35)';
        for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x + (rr() - 0.5) * R * 1.4, y + (rr() - 0.5) * R, 0.9, 0, TAU); ctx.fill(); }
        break;
      case 'grass':
        for (let i = 0; i < 6; i++) tuft(ctx, x + (rr() - 0.5) * R * 1.4, y + (rr() - 0.4) * R * K * 1.2, 4 + rr() * 4, i % 2 ? '#a08c50' : '#8e7c44');
        break;
      case 'rock':
        for (let i = 0; i < 4; i++) stone(ctx, x + (rr() - 0.5) * R * 1.2, y + (rr() - 0.5) * R * K, 3 + rr() * 4, 2 + rr() * 2.5, '#a38f74');
        break;
      case 'dry': {
        // 涸れ川：うっすらと川筋とひび割れ
        ctx.fillStyle = 'rgba(160,140,120,0.25)';
        ctx.beginPath(); ctx.ellipse(x, y, R * 0.45, R * K * 1.05, 0.15, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(120,85,50,0.45)'; ctx.lineWidth = 0.9;
        for (let i = 0; i < 6; i++) {
          let px = x + (rr() - 0.5) * R * 1.2, py = y + (rr() - 0.5) * R;
          ctx.beginPath(); ctx.moveTo(px, py);
          for (let j = 0; j < 3; j++) { px += (rr() - 0.5) * 12; py += (rr() - 0.5) * 9; ctx.lineTo(px, py); }
          ctx.stroke();
        }
        break;
      }
      case 'salt':
        ctx.strokeStyle = 'rgba(190,175,150,0.6)'; ctx.lineWidth = 0.8;
        for (let i = 0; i < 5; i++) {
          const px = x + (rr() - 0.5) * R * 1.4, py = y + (rr() - 0.5) * R;
          ctx.beginPath();
          for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + rr() * 0.4; const rad = 5 + rr() * 3; ctx[j ? 'lineTo' : 'moveTo'](px + Math.cos(a) * rad, py + Math.sin(a) * rad * 0.7); }
          ctx.closePath(); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + (rr() - 0.5) * R * 1.4, y + (rr() - 0.5) * R, 0.9, 0, TAU); ctx.fill(); }
        break;
      case 'dune':
        ctx.strokeStyle = 'rgba(190,130,70,0.45)'; ctx.lineWidth = 1.4;
        for (let i = 0; i < 3; i++) { const yy = y - R * 0.45 + i * R * 0.38; ctx.beginPath(); ctx.moveTo(x - R * 0.9, yy + 4); ctx.bezierCurveTo(x - R * 0.3, yy - 7, x + R * 0.2, yy + 7, x + R * 0.9, yy - 2); ctx.stroke(); }
        ctx.fillStyle = 'rgba(255,240,210,0.35)'; ctx.beginPath(); ctx.ellipse(x - 5, y - 5, R * 0.5, R * 0.18, -0.2, 0, TAU); ctx.fill();
        break;
      case 'cliff':
        ctx.fillStyle = 'rgba(120,95,70,0.25)';
        for (let i = 0; i < 4; i++) stone(ctx, x + (rr() - 0.5) * R * 1.1, y + (rr() - 0.5) * R * K * 0.9, 3 + rr() * 3, 2 + rr() * 2, '#a88e70');
        break;
      case 'ruin':
        ctx.strokeStyle = 'rgba(140,120,95,0.5)'; ctx.lineWidth = 1;
        for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x - R, y + i * 8); ctx.lineTo(x + R, y + i * 8 + 2); ctx.stroke(); }
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 11, y - R); ctx.lineTo(x + i * 11 + 2, y + R); ctx.stroke(); }
        break;
      case 'oasis': case 'dspring': {
        const open = t === 'oasis' || (S && S.map.opened[cell.id]);
        if (t === 'oasis') for (let i = 0; i < 5; i++) tuft(ctx, x + (rr() - 0.5) * R * 1.5, y + (rr() - 0.3) * R * K, 5 + rr() * 3, '#8fa756');
        // 石の輪
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; stone(ctx, x + Math.cos(a) * R * 0.52, y + 2 + Math.sin(a) * R * K * 0.42, 3.4, 2.4, t === 'oasis' ? '#b3a07f' : '#a8957a'); }
        if (open) {
          const wg = ctx.createRadialGradient(x - 4, y, 2, x, y + 2, R * 0.48);
          wg.addColorStop(0, '#a5e6f0'); wg.addColorStop(1, '#3f9fc0');
          ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(x, y + 2, R * 0.44, R * K * 0.33, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(x - 3, y, R * 0.2, R * K * 0.1, 0, 0, TAU); ctx.stroke();
        } else {
          ctx.fillStyle = '#9a7d5a'; ctx.beginPath(); ctx.ellipse(x, y + 2, R * 0.42, R * K * 0.3, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(80,55,30,0.55)'; ctx.lineWidth = 0.9;
          for (let i = 0; i < 5; i++) { const a = rr() * TAU; ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x + Math.cos(a) * R * 0.36, y + 2 + Math.sin(a) * R * 0.24); ctx.stroke(); }
        }
        break;
      }
      case 'shaft': {
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; stone(ctx, x + Math.cos(a) * R * 0.46, y + Math.sin(a) * R * K * 0.38, 3.2, 2.3, '#8d7b64'); }
        const hg = ctx.createRadialGradient(x, y, 1, x, y, R * 0.38);
        hg.addColorStop(0, '#050307'); hg.addColorStop(0.7, '#1b141f'); hg.addColorStop(1, '#3a2e34');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(x, y, R * 0.36, R * K * 0.28, 0, 0, TAU); ctx.fill();
        break;
      }
      case 'spring': {
        for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; stone(ctx, x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * K * 0.5, 3.6, 2.6, '#b8a588'); }
        ctx.fillStyle = '#8f7457'; ctx.beginPath(); ctx.ellipse(x, y, R * 0.5, R * K * 0.38, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(70,45,25,0.6)'; ctx.lineWidth = 1;
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + rr(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * R * 0.45, y + Math.sin(a) * R * 0.3); ctx.stroke(); }
        break;
      }
      case 'thorn': case 'dark':
        for (let i = 0; i < 4; i++) tuft(ctx, x + (rr() - 0.5) * R * 1.4, y + (rr() - 0.3) * R * K, 4 + rr() * 3, '#8a7448');
        break;
      case 'home':
        break;
    }
  }

  // 立っている飾り（山・崖の岩・茨・洞・遺跡の柱・丘）
  function standing(ctx, S, cell, x, y, rr) {
    const R = W.R, K = W.K;
    switch (cell.t.id) {
      case 'mount': {
        const n = 2 + Math.floor(rr() * 2);
        for (let i = 0; i < n; i++) {
          const px = x + (i - (n - 1) / 2) * R * 0.75 + (rr() - 0.5) * 6;
          const h = R * (0.9 + rr() * 0.8) * (cell.r === 0 ? 1.3 : 1);
          const w = R * (0.55 + rr() * 0.25);
          const by = y + R * K * 0.35;
          ctx.fillStyle = '#8c5d4c';
          ctx.beginPath(); ctx.moveTo(px - w, by); ctx.lineTo(px - w * 0.15, by - h); ctx.lineTo(px + w * 0.2, by - h * 0.92); ctx.lineTo(px + w, by); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#b07e62';
          ctx.beginPath(); ctx.moveTo(px - w, by); ctx.lineTo(px - w * 0.15, by - h); ctx.lineTo(px - w * 0.05, by); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,235,210,0.35)';
          ctx.beginPath(); ctx.moveTo(px - w * 0.15, by - h); ctx.lineTo(px - w * 0.35, by - h * 0.7); ctx.lineTo(px - w * 0.05, by - h * 0.74); ctx.closePath(); ctx.fill();
        }
        break;
      }
      case 'cliff': {
        // 崖の上の岩
        ctx.fillStyle = '#9b7d60';
        ctx.beginPath(); ctx.moveTo(x - R * 0.5, y + 2); ctx.lineTo(x - R * 0.3, y - 9); ctx.lineTo(x - R * 0.05, y - 6); ctx.lineTo(x + R * 0.1, y + 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c0a283';
        ctx.beginPath(); ctx.moveTo(x - R * 0.5, y + 2); ctx.lineTo(x - R * 0.3, y - 9); ctx.lineTo(x - R * 0.28, y + 2); ctx.closePath(); ctx.fill();
        break;
      }
      case 'thorn': {
        // 茨の藪
        const bush = (bx, by, s) => {
          ctx.fillStyle = '#5a4a32'; ctx.beginPath(); ctx.ellipse(bx, by - s * 0.45, s * 0.95, s * 0.6, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#4c2e2a'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
          for (let i = 0; i < 7; i++) {
            const a = -Math.PI * (0.1 + rr() * 0.8);
            const l = s * (0.8 + rr() * 0.6);
            const ex = bx + Math.cos(a) * l, ey = by - s * 0.3 + Math.sin(a) * l;
            ctx.beginPath(); ctx.moveTo(bx, by - s * 0.2); ctx.quadraticCurveTo((bx + ex) / 2 + (rr() - 0.5) * 6, (by + ey) / 2, ex, ey); ctx.stroke();
            ctx.fillStyle = '#a5483a';
            ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + 3, ey - 1); ctx.lineTo(ex + 0.5, ey + 2); ctx.fill();
          }
          ctx.fillStyle = '#6d6a3a';
          for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(bx + (rr() - 0.5) * s * 1.4, by - s * 0.5 - rr() * s * 0.4, 2.2, 1.3, rr() * 3, 0, TAU); ctx.fill(); }
        };
        bush(x - 8, y + 4, 10); bush(x + 9, y + 1, 9); bush(x, y - 6, 8);
        break;
      }
      case 'dark': {
        // 岩山と、まっくらな洞の口
        ctx.fillStyle = '#8a7158';
        ctx.beginPath(); ctx.moveTo(x - R * 0.75, y + 5); ctx.quadraticCurveTo(x - R * 0.55, y - 18, x, y - 20); ctx.quadraticCurveTo(x + R * 0.6, y - 17, x + R * 0.75, y + 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#a58a6c';
        ctx.beginPath(); ctx.moveTo(x - R * 0.75, y + 5); ctx.quadraticCurveTo(x - R * 0.55, y - 18, x, y - 20); ctx.lineTo(x - R * 0.2, y + 5); ctx.closePath(); ctx.fill();
        const cg = ctx.createRadialGradient(x + 2, y, 1, x + 2, y - 2, 11);
        cg.addColorStop(0, '#08060a'); cg.addColorStop(1, '#2a2028');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.moveTo(x - 9, y + 5); ctx.quadraticCurveTo(x - 8, y - 11, x + 2, y - 11); ctx.quadraticCurveTo(x + 11, y - 10, x + 11, y + 5); ctx.closePath(); ctx.fill();
        break;
      }
      case 'ruin': {
        const n = 1 + Math.floor(rr() * 2);
        for (let i = 0; i < n; i++) {
          const px = x + (rr() - 0.5) * R * 0.9, py = y + (rr() - 0.3) * R * 0.4;
          const h = 10 + rr() * 16;
          ctx.fillStyle = 'rgba(60,40,20,0.2)'; ctx.beginPath(); ctx.ellipse(px + 3, py + 1, 6, 2.4, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#d9ccb3'; ctx.fillRect(px - 3.5, py - h, 7, h);
          ctx.fillStyle = '#b4a486'; ctx.fillRect(px + 1, py - h, 2.5, h);
          ctx.fillStyle = '#e7dcc7'; ctx.fillRect(px - 5, py - h - 3, 10, 3.5);
          ctx.strokeStyle = 'rgba(120,100,80,0.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(px - 3.5, py - h * 0.5); ctx.lineTo(px + 3.5, py - h * 0.45); ctx.stroke();
        }
        stone(ctx, x + R * 0.35, y + 6, 5, 3, '#cbbd9f');
        break;
      }
      case 'oasis':
        ctx.strokeStyle = '#5d8a40'; ctx.lineWidth = 1.4;
        for (let i = 0; i < 5; i++) { const px = x + R * 0.38 + i * 2, py = y - 2 + i; ctx.beginPath(); ctx.moveTo(px, py + 6); ctx.quadraticCurveTo(px + 2, py - 6, px + 4 - i, py - 12); ctx.stroke(); }
        break;
      case 'home':
        break;
    }
  }

  // ---- 霧 -------------------------------------------------------------------
  // 霧：砂ぼこりの雲。ふちに影を落とし、中にうずまく筋を描く
  // 霧の影と雲は、ぼかした形を「はんこ」にして押していく。
  // 形ひとつずつに canvas の filter でぼかしをかけると、霧が晴れるたびに GPU で何百回もぼかすことになり、
  // 大きな画面では一歩ごとに画面が止まっていた。同じ形のぼかしは一度だけ作り、あとは貼るだけにする。
  const stamps = new Map();
  function stamp(key, hw, hh, blurPx, draw) {
    const k = key + '|' + blurPx + '|' + scale;
    let st = stamps.get(k);
    if (!st) {
      const m = blurPx * 3 + 2; // ぼかしのにじむ分の余白（ステージの単位）
      const cw = Math.ceil((hw + m) * 2 * scale), ch = Math.ceil((hh + m) * 2 * scale);
      const cv = A.mkCanvas(cw, ch);
      const c = cv.getContext('2d');
      c.setTransform(scale, 0, 0, scale, 0, 0);
      c.filter = 'blur(' + blurPx + 'px)';
      c.translate(cw / scale / 2, ch / scale / 2);
      draw(c);
      st = { cv, w: cw / scale, h: ch / scale };
      if (stamps.size > 200) stamps.clear();
      stamps.set(k, st);
    }
    return st;
  }
  function putStamp(ctx, st, x, y) { ctx.drawImage(st.cv, x - st.w / 2, y - st.h / 2, st.w, st.h); }
  // 霧の影（霧のふちが少し沈んで、晴れた土地が浮かぶ）
  function fogShadow(ctx, cell, blurPx) {
    const R = W.R, p = W.base(cell.id);
    const st = stamp('shadow', R * 0.98, R * 0.86, blurPx, (c) => {
      c.fillStyle = 'rgba(92,62,36,0.38)'; c.beginPath(); c.ellipse(0, 0, R * 0.98, R * 0.86, 0, 0, TAU); c.fill();
    });
    putStamp(ctx, st, p.x + 2, p.y + 8);
  }
  // 霧の雲ひとつ（a は濃さ）
  function fogPuff(ctx, cell, a, blurPx) {
    const p = W.base(cell.id);
    const rr = U.hrand('fog', cell.id);
    const R = W.R;
    ctx.save();
    ctx.globalAlpha *= a;
    const body = stamp('puff', R * 0.98, R * 0.9, blurPx, (c) => {
      c.fillStyle = 'rgba(203,184,154,0.97)'; c.beginPath(); c.ellipse(0, 0, R * 0.98, R * 0.9, 0, 0, TAU); c.fill();
    });
    putStamp(ctx, body, p.x, p.y - 2);
    for (let i = 0; i < 2; i++) {
      const x = p.x + (rr() - 0.5) * R, y = p.y - 8 + (rr() - 0.5) * R * 0.5;
      const r = Math.round(R * (0.42 + rr() * 0.25) * 2) / 2; // 半ピクセル刻みで、はんこを使い回す
      const bump = stamp('bump' + r, r, r, blurPx, (c) => {
        c.fillStyle = 'rgba(219,203,176,0.9)'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
      });
      putStamp(ctx, bump, x, y);
    }
    ctx.restore();
  }
  W.fogPuff = fogPuff;

  W.renderFog = function (S, wPx, hPx) {
    if (!fogCv) fogCv = A.mkCanvas(2, 2);
    const cw = Math.round(wPx * scale), ch = Math.round(hPx * scale);
    if (fogCv.width !== cw || fogCv.height !== ch) { fogCv.width = cw; fogCv.height = ch; }
    const ctx = fogCv.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, wPx, hPx);
    const R = W.R, blur = Math.round(R * 0.24);
    const fogged = M.cells.filter((c) => !S.map.rev[c.id]);
    for (const cell of fogged) fogShadow(ctx, cell, blur);
    // 雲
    for (const cell of fogged) fogPuff(ctx, cell, 1, blur);
    // うずまく筋（雲の上だけに描く）
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.lineCap = 'round';
    for (const cell of fogged) {
      const p = W.base(cell.id);
      const rr = U.hrand('swirl', cell.id);
      ctx.strokeStyle = 'rgba(140,108,74,0.38)'; ctx.lineWidth = 1.3;
      const n = 1 + Math.floor(rr() * 2);
      for (let i = 0; i < n; i++) {
        const cx = p.x + (rr() - 0.5) * R * 1.1, cy = p.y - 4 + (rr() - 0.5) * R * 0.8;
        const r0 = R * (0.22 + rr() * 0.2), a0 = rr() * TAU;
        ctx.beginPath();
        for (let k = 0; k <= 16; k++) {
          const a = a0 + k / 16 * Math.PI * 1.6;
          const rad = r0 * (1 - k / 16 * 0.55);
          const x = cx + Math.cos(a) * rad * 1.5, y = cy + Math.sin(a) * rad * 0.8;
          if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(250,240,220,0.22)';
      ctx.beginPath(); ctx.ellipse(p.x - R * 0.2, p.y - R * 0.45, R * 0.45, R * 0.16, -0.1, 0, TAU); ctx.fill();
    }
    ctx.restore();
    W.fogDirty = false;
  };
  W.drawTerrain = function (ctx, S, wPx, hPx) {
    if (W.dirty || !terrCv) W.renderTerrain(S, wPx, hPx);
    ctx.drawImage(terrCv, 0, 0, wPx, hPx);
  };
  W.drawFog = function (ctx, S, wPx, hPx, t, fading) {
    if (W.fogDirty || !fogCv) W.renderFog(S, wPx, hPx);
    ctx.drawImage(fogCv, 0, 0, wPx, hPx);
    // ゆらぐ霧
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.drawImage(fogCv, Math.sin(t * 0.25) * 6, Math.cos(t * 0.2) * 3, wPx, hPx);
    ctx.restore();
    // 晴れていく霧（ぼかした雲のはんこを、薄くしながら上へ逃がす）
    if (fading && fading.length) {
      const blur = Math.round(W.R * 0.28);
      for (const f of fading) {
        const a = 1 - U.clamp((t - f.t0) / 0.7, 0, 1);
        if (a <= 0) continue;
        ctx.save();
        ctx.translate(0, -(1 - a) * 10);
        fogPuff(ctx, M.cells[f.id], a, blur);
        ctx.restore();
      }
    }
  };

  // ---- 地図の上のもの ---------------------------------------------------------
  W.drawTrails = function (ctx, S) {
    const edges = S.map.edges || {};
    ctx.save();
    ctx.lineCap = 'round';
    for (const k in edges) {
      const [a, b] = k.split('-').map(Number);
      const n = edges[k];
      const pa = W.center(a), pb = W.center(b);
      if (M.shaft[a] && M.shaft[a].to === b) continue;
      const d = Math.hypot(pb.x - pa.x, pb.y - pa.y);
      if (d > W.R * 2.2) continue; // 飛びこえは線にしない
      ctx.strokeStyle = n >= 3 ? 'rgba(150,108,62,0.55)' : n === 2 ? 'rgba(150,108,62,0.42)' : 'rgba(150,108,62,0.3)';
      ctx.lineWidth = n >= 3 ? 4 : n === 2 ? 3 : 2;
      ctx.setLineDash(n >= 2 ? [] : [3, 5]);
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y + 3); ctx.lineTo(pb.x, pb.y + 3); ctx.stroke();
    }
    ctx.restore();
  };

  W.drawDrop = function (ctx, x, y, n, t, ph) {
    const bob = Math.sin(t * 3 + ph) * 1.5;
    const s = n >= 3 ? 1.5 : n === 2 ? 1.25 : 1;
    ctx.fillStyle = 'rgba(40,80,110,0.18)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 5 * s, 2 * s, 0, 0, TAU); ctx.fill();
    const g = ctx.createRadialGradient(x, y - 8 + bob, 1, x, y - 8 + bob, 12 * s);
    g.addColorStop(0, 'rgba(200,245,255,0.55)'); g.addColorStop(1, 'rgba(200,245,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 8 + bob, 12 * s, 0, TAU); ctx.fill();
    A.dropShape(ctx, x, y - 8 + bob, 4.2 * s);
    if (n >= 2) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(30,70,100,0.8)'; ctx.lineWidth = 2.5;
      ctx.strokeText('×' + n, x + 10, y - 14 + bob); ctx.fillText('×' + n, x + 10, y - 14 + bob);
    }
    // きらめき
    const sp = (t * 0.7 + ph) % 1;
    if (sp < 0.2) {
      ctx.fillStyle = 'rgba(255,255,255,' + (1 - sp * 5) + ')';
      ctx.save(); ctx.translate(x + 4 * s, y - 13 * s + bob); ctx.rotate(sp * 3);
      ctx.fillRect(-3, -0.5, 6, 1); ctx.fillRect(-0.5, -3, 1, 6); ctx.restore();
    }
  };
  W.drawTablet = function (ctx, x, y, read) {
    ctx.fillStyle = 'rgba(40,25,10,0.25)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 1, 9, 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = read ? '#9d9282' : '#b3a794';
    ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x - 7, y - 16); ctx.quadraticCurveTo(x, y - 24, x + 7, y - 16); ctx.lineTo(x + 7, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d1c6b2'; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x - 7, y - 16); ctx.quadraticCurveTo(x - 4, y - 21, x - 2, y - 21); ctx.lineTo(x - 3, y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6f6455'; ctx.lineWidth = 1;
    for (const yy of [-14, -10, -6]) { ctx.beginPath(); ctx.moveTo(x - 3, y + yy); ctx.lineTo(x + 4, y + yy); ctx.stroke(); }
    if (!read) {
      ctx.fillStyle = 'rgba(255,240,180,0.9)'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText("!", x + 10, y - 20);
    }
  };
  W.SEEDCOL = { fluff: [255, 210, 110], glow: [120, 205, 255], thorn: [255, 120, 100] };
  W.drawSeedGlint = function (ctx, x, y, trait, t, inFog) {
    const c = W.SEEDCOL[trait] || [255, 240, 200];
    const pulse = 0.7 + Math.sin(t * 2.4) * 0.25;
    ctx.save();
    // 光の柱（霧の上からでも見える）
    const bh = inFog ? 96 : 46;
    const bg = ctx.createLinearGradient(0, y - bh, 0, y);
    bg.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0)`);
    bg.addColorStop(0.7, `rgba(${c[0]},${c[1]},${c[2]},${0.4 * pulse})`);
    bg.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},${0.8 * pulse})`);
    ctx.fillStyle = bg; ctx.fillRect(x - 5, y - bh, 10, bh);
    ctx.fillStyle = `rgba(255,255,255,${0.35 * pulse})`; ctx.fillRect(x - 1.2, y - bh * 0.8, 2.4, bh * 0.8);
    const g = ctx.createRadialGradient(x, y - 6, 1, x, y - 6, 28);
    g.addColorStop(0, `rgba(255,255,245,${0.95 * pulse})`);
    g.addColorStop(0.3, `rgba(${c[0]},${c[1]},${c[2]},${0.75 * pulse})`);
    g.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 6, 28, 0, TAU); ctx.fill();
    // 小さなきらめき
    for (let i = 0; i < 3; i++) {
      const a = t * 0.9 + i * 2.1;
      const yy = y - 10 - ((t * 14 + i * 23) % (bh * 0.9));
      ctx.fillStyle = `rgba(255,255,240,${0.5 * pulse})`;
      ctx.beginPath(); ctx.arc(x + Math.sin(a) * 6, yy, 1.4, 0, TAU); ctx.fill();
    }
    ctx.restore();
    if (!inFog) {
      ctx.fillStyle = '#7d4f2c'; ctx.beginPath(); ctx.ellipse(x, y - 6, 4, 6, 0.3, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.beginPath(); ctx.ellipse(x - 1, y - 8, 1.4, 2.6, 0.3, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = `rgba(255,255,255,${0.85 * pulse})`; ctx.beginPath(); ctx.arc(x, y - 6, 3.4, 0, TAU); ctx.fill();
    }
  };
  W.drawStash = function (ctx, x, y, t) {
    ctx.fillStyle = '#8a6a48'; ctx.beginPath(); ctx.ellipse(x + 10, y - 3, 6, 5, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5e4630'; ctx.lineWidth = 1; ctx.stroke();
    A.dropShape(ctx, x + 10, y - 10 + Math.sin(t * 3) * 1, 3);
  };
  // 丘（地図のふち）
  W.drawHomeHill = function (ctx, S, t) {
    const p = W.center(M.home);
    const R = W.R;
    ctx.save();
    const g = ctx.createRadialGradient(p.x, p.y + R * 0.6, 4, p.x, p.y + R * 0.6, R * 2.4);
    g.addColorStop(0, '#9cc46a'); g.addColorStop(0.7, '#86b05a'); g.addColorStop(1, 'rgba(134,176,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + R * 0.9, R * 2.1, R * 1.2, 0, Math.PI, TAU); ctx.fill();
    // 丘の森（植えた木の数だけ）
    const trees = [];
    for (let i = 0; i < S.plots.length; i++) if (S.plots[i]) trees.push(S.kids[S.plots[i]]);
    const n = Math.min(trees.length, 14);
    const rr = U.hrand('homehill');
    const spots = [];
    for (let i = 0; i < n; i++) {
      const a = Math.PI + 0.25 + (i / Math.max(1, n - 1)) * (Math.PI - 0.5);
      const d = R * (0.55 + rr() * 0.9);
      spots.push([p.x + Math.cos(a) * d * 1.3, p.y + R * 0.75 + Math.sin(a) * d * 0.55, trees[i]]);
    }
    spots.sort((a, b) => a[1] - b[1]);
    for (const [x, y, k] of spots) A.tree(ctx, k, x, y, 0.28, { growth: 0.85, t });
    ctx.restore();
  };

  // 地図上の荒野の木
  W.drawWildTree = function (ctx, S, k, x, y, t, i) {
    const age = E.treeAge(S, k);
    const g = A.treeGrowth(age, true);
    A.tree(ctx, k, x + (i || 0) * 10 - (i ? 5 : 0), y, 0.42, { growth: g, t });
  };

  // ---- 地図の上の小さな演出（粒・浮かぶ文字）------------------------------
  const FX = W.FX = { parts: [], texts: [] };
  FX.burst = function (x, y, n, col, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const a = (o.dir !== undefined ? o.dir : -Math.PI / 2) + (Math.random() - 0.5) * (o.spread || TAU);
      const sp = (o.speed || 60) * (0.4 + Math.random() * 0.8);
      FX.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: (o.life || 0.8) * (0.6 + Math.random() * 0.6), t: 0, col, r: (o.r || 2) * (0.6 + Math.random() * 0.8), g: o.g === undefined ? 60 : o.g, kind: o.kind || 'dot' });
    }
  };
  FX.text = function (x, y, txt, col, o) {
    o = o || {};
    FX.texts.push({ x, y, txt, col: col || '#fff', t: 0, life: o.life || 1.4, size: o.size || 15, rise: o.rise === undefined ? 26 : o.rise });
  };
  FX.update = function (dt) {
    for (const p of FX.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= 0.98; }
    FX.parts = FX.parts.filter((p) => p.t < p.life);
    for (const q of FX.texts) q.t += dt;
    FX.texts = FX.texts.filter((q) => q.t < q.life);
  };
  FX.draw = function (ctx) {
    for (const p of FX.parts) {
      const a = 1 - p.t / p.life;
      ctx.globalAlpha = a;
      if (p.kind === 'leaf') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 4 + p.r);
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.6, p.r * 0.7, 0, 0, TAU); ctx.fill(); ctx.restore();
      } else if (p.kind === 'star') {
        ctx.fillStyle = p.col; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 3);
        ctx.fillRect(-p.r * 1.5, -0.6, p.r * 3, 1.2); ctx.fillRect(-0.6, -p.r * 1.5, 1.2, p.r * 3); ctx.restore();
      } else {
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const q of FX.texts) {
      const k = q.t / q.life;
      const a = k < 0.15 ? k / 0.15 : k > 0.7 ? (1 - k) / 0.3 : 1;
      ctx.globalAlpha = a;
      ctx.font = `bold ${q.size}px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(40,25,15,0.75)';
      const y = q.y - U.easeOut(k) * q.rise;
      ctx.strokeText(q.txt, q.x, y); ctx.fillStyle = q.col; ctx.fillText(q.txt, q.x, y);
    }
    ctx.globalAlpha = 1;
  };
  FX.clear = function () { FX.parts = []; FX.texts = []; };
})(typeof window !== 'undefined' ? window : globalThis);
