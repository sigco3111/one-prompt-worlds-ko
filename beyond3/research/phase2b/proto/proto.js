// 5 本リールの画面試作（研究用・独立）
//   reel5.html?n=5&mode=cur  … 現行の配置計算のまま 5 本にした場合（縮小だけ）
//   reel5.html?n=5&mode=adj  … 5 本のために調整した配置案（光源と出口の列を細くし、余白を詰める。コマの高さは変えない）
//   reel5.html?n=4&mode=cur  … 現行の 4 本（比べるための基準）
//   &shop=1 で工房の盤（全コマの一覧）
// 画面に実寸（CSS px）を書き出す。window.MEASURE にも同じ値を入れる（撮影スクリプトが読む）
(function () {
  'use strict';
  const A = window.ART, LAY = window.LAYOUT;
  const P = new URLSearchParams(location.search);
  const n = +(P.get('n') || 5), mode = P.get('mode') || 'adj', shop = P.get('shop') === '1';
  const cv = document.getElementById('c'), g = cv.getContext('2d');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---- 5 本のために調整した配置（layout.js の portrait を写して、横方向だけ変えたもの） ----
  function portraitAdj(W, H, sf, n) {
    const L = LAY.play(W, H, sf, n);          // 縦方向（海・灯室・操作の帯）は現行のまま
    const mw = L.mw, mx = L.mx;
    const padX = Math.round(clamp(mw * 0.012, 4, 10));
    const srcW = Math.round(clamp(mw * 0.05, 16, 36));      // 現行 0.08（最小 26）
    const exitW = Math.round(clamp(mw * 0.1, 36, 60));      // 現行 0.13（最小 44）
    const colGap = 4;
    const availW = mw - 2 * padX - srcW - exitW;
    const cellW = Math.floor(Math.min((availW - colGap * (n + 1)) / n, L.cellH * 1.32));
    const reelsW = n * cellW + (n - 1) * colGap;
    const reelX0 = mx + padX + srcW + (availW - reelsW) / 2;
    Object.assign(L, { padX: padX, srcW: srcW, exitW: exitW, colGap: colGap, cellW: cellW, srcX: mx + padX + srcW * 0.5, exitX: mx + mw - padX - exitW * 0.5, reelX0: reelX0 });
    L.exitR = Math.round(Math.min(exitW * 0.42, L.cellH * 0.34));
    L.colX = c => reelX0 + c * (cellW + colGap);
    L.cx = c => reelX0 + c * (cellW + colGap) + cellW / 2;
    return L;
  }
  // 見本の部品（5 本目は第 13 夜の想定構成）
  const SAMPLE = [
    ['flame', 2], ['lens', 2], ['prism', 1], ['ember', 1, 6], ['col', 1], ['up', 1], ['flame', 3], ['lens', 3],
    ['down', 1], ['flame', 1], ['glow', 1], ['lens', 1], ['blank', 1], ['ember', 1, 9], ['flame', 2], ['prism', 1],
  ];
  function cellOf(c, i) {
    const s = SAMPLE[(c * 5 + i * 3) % SAMPLE.length];
    const t = (s[0] === 'col' || s[0] === 'glow') ? 'blank' : s[0];     // 新部品の絵はまだないので、枠だけ（印を描く）
    const cell = { t: t, lv: s[1] }; if (t === 'ember') cell.n = s[2]; cell.proto = s[0];
    return cell;
  }
  function protoMark(cell, x, y, w, h) {
    if (cell.proto !== 'col' && cell.proto !== 'glow') return;
    const s = Math.min(w, h);
    g.save(); g.translate(x + w / 2, y + h / 2);
    if (cell.proto === 'col') {
      // 集光器（案）：上下から中央へ寄る三本の光と、真鍮の漏斗
      g.strokeStyle = '#ffe3a0'; g.lineWidth = Math.max(1.5, s * 0.05); g.lineCap = 'round';
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(-s * 0.3, d * s * 0.3); g.quadraticCurveTo(-s * 0.05, d * s * 0.28, s * 0.05, 0); g.stroke(); }
      g.beginPath(); g.moveTo(-s * 0.3, 0); g.lineTo(s * 0.3, 0); g.stroke();
      g.fillStyle = '#c8963e'; g.beginPath(); g.moveTo(s * 0.02, -s * 0.16); g.lineTo(s * 0.3, -s * 0.06); g.lineTo(s * 0.3, s * 0.06); g.lineTo(s * 0.02, s * 0.16); g.closePath(); g.fill();
    } else {
      // 蓄光石（案）：淡い緑の結晶と、たまった光の目盛り
      const gr = g.createRadialGradient(0, 0, 1, 0, 0, s * 0.34); gr.addColorStop(0, 'rgba(190,255,220,0.95)'); gr.addColorStop(1, 'rgba(60,160,120,0.15)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, -s * 0.32); g.lineTo(s * 0.22, -s * 0.05); g.lineTo(s * 0.12, s * 0.3); g.lineTo(-s * 0.14, s * 0.3); g.lineTo(-s * 0.22, -s * 0.05); g.closePath(); g.fill();
      A.text(g, '+6', s * 0.24, s * 0.3, s * 0.24, '#d8ffe8', 'center', 900, { stroke: 'rgba(0,30,20,0.8)', sw: 3 });
    }
    g.restore();
  }
  function draw() {
    const dpr = window.devicePixelRatio || 1, W = window.innerWidth, H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sf = { l: 0, r: 0, t: +(P.get('st') || 0), b: +(P.get('sb') || 0) };
    g.fillStyle = '#05070f'; g.fillRect(0, 0, W, H);
    if (shop) return drawShop(W, H, sf);
    const L = mode === 'adj' ? portraitAdj(W, H, sf, n) : LAY.play(W, H, sf, n);
    // 海（簡略）
    const sea = g.createLinearGradient(0, L.sea.y, 0, L.sea.bottom); sea.addColorStop(0, '#0a1430'); sea.addColorStop(1, '#10264a');
    g.fillStyle = sea; g.fillRect(0, L.sea.y, W, L.sea.h);
    for (let r = 0; r < 3; r++) { g.strokeStyle = 'rgba(160,200,255,0.12)'; g.beginPath(); g.moveTo(L.reefX, L.laneY[r]); g.lineTo(W, L.laneY[r]); g.stroke(); }
    A.text(g, '（海・灯台は省略）', W / 2, L.sea.y + L.sea.h / 2, 13, 'rgba(255,255,255,0.35)', 'center', 600);
    // 灯室
    A.machineBack(g, L, 0);
    for (let c = 0; c < n; c++) {
      const x = L.colX(c);
      A.reelFrame(g, x, L.Y0, L.cellW, 3 * L.cellH, L.peek, false, 0);
      // ずらしボタン
      for (const [y, kind] of [[L.btnUpY, 'up'], [L.btnDnY, 'down']]) {
        A.rr(g, x, y, L.cellW, L.btnH, 8); g.fillStyle = '#3a2a14'; g.fill(); g.strokeStyle = '#b8893a'; g.lineWidth = 1.5; g.stroke();
        A.icon(g, kind, x + L.cellW / 2, y + L.btnH / 2, Math.min(22, L.cellW * 0.45), '#f3e2bc');
      }
      for (let r = -1; r <= 3; r++) {
        const y = L.Y0 + r * L.cellH, cell = cellOf(c, r + 1);
        if (r < 0 || r > 2) { g.save(); g.beginPath(); g.rect(x, L.Y0 - L.peek, L.cellW, 3 * L.cellH + 2 * L.peek); g.clip(); g.globalAlpha = 0.45; A.cell(g, cell, x, y, L.cellW, L.cellH, 0); g.restore(); continue; }
        A.cell(g, cell, x, y, L.cellW, L.cellH, 0, { lit: true }); protoMark(cell, x, y, L.cellW, L.cellH);
      }
    }
    // 光源と出口
    for (let r = 0; r < 3; r++) {
      A.burner(g, L.srcX, L.rowY(r), Math.min(L.srcW * 0.5, L.cellH * 0.34), 0, 4);
      const vals = [1280, 96, 3150];
      A.exitLens(g, L.exitX, L.rowY(r), L.exitR, P.get('k') === '1' ? null : vals[r], { lane: r });
    }
    // 実寸
    const M = { W: W, H: H, n: n, mode: mode, cellW: L.cellW, cellH: L.cellH, btnW: L.cellW, btnH: L.btnH, colGap: L.colGap, srcW: L.srcW, exitW: L.exitW, exitR: L.exitR, partPx: Math.round(Math.min(L.cellW, L.cellH) * 0.94), reelsW: n * L.cellW + (n - 1) * L.colGap };
    window.MEASURE = M;
    const label = `${W}×${H}・${n} 本・${mode === 'adj' ? '調整案' : '現行の計算'}｜コマ ${M.cellW}×${M.cellH}px・部品 ${M.partPx}px・ずらしボタン ${M.btnW}×${M.btnH}px・出口 半径${M.exitR}px`;
    const fs = W < 400 ? 11 : 14;
    g.fillStyle = 'rgba(0,0,0,0.7)'; g.fillRect(0, L.ctrl.y, W, fs * 4);
    A.para(g, label, 8, L.ctrl.y + 4, W - 16, fs, '#ffe8b8');
  }
  function drawShop(W, H, sf) {
    const L = LAY.shop(W, H, sf, n, false), gr = L.grid;
    A.wood(g, 0, 0, W, H, 3, true);
    for (let c = 0; c < n; c++) {
      A.text(g, ['I', 'II', 'III', 'IV', 'V'][c], gr.x + c * (gr.cellW + gr.gapX) + gr.cellW / 2, gr.y - gr.labelH / 2, 13, '#f3e2bc', 'center', 800);
      for (let i = 0; i < 8; i++) { const b = L.gridCell(c, i), cell = cellOf(c, i); A.cell(g, cell, b.x, b.y, b.w, b.h, 0); protoMark(cell, b.x, b.y, b.w, b.h); }
    }
    window.MEASURE = { W: W, H: H, n: n, shop: true, cellW: gr.cellW, cellH: gr.cellH, gapX: gr.gapX, partPx: Math.round(Math.min(gr.cellW, gr.cellH) * 0.94) };
    const fs = W < 400 ? 11 : 14;
    g.fillStyle = 'rgba(0,0,0,0.7)'; g.fillRect(0, L.info.y, W, fs * 3);
    A.para(g, `工房の盤 ${W}×${H}・${n} 本｜コマ ${gr.cellW}×${gr.cellH}px・部品 ${window.MEASURE.partPx}px`, 8, L.info.y + 4, W - 16, fs, '#ffe8b8');
  }
  window.addEventListener('resize', draw);
  draw();
})();
