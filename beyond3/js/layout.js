// LUMEN REEL Beyond — 画面配置の計算
// 画面の大きさと向きから、各領域・リール・灯台・海路・ボタンの位置を CSS px で求める。
// ゲームの状態には触れない（向きを変えても、配置を計算し直すだけ）。
(function (root) {
  'use strict';
  const LAY = root.LAYOUT = {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  LAY.clamp = clamp;
  LAY.isPortrait = (W, H) => H > W * 1.05;

  // 灯台・海路・舟の共通部分
  function seaGeometry(L, laneY, laneH, towerCx, towerW, top, base, x1) {
    L.laneY = laneY; L.laneH = laneH;
    const wr = Math.round(Math.min(laneH * 0.25, towerW * 0.3));
    L.tower = { cx: towerCx, w: towerW, winY: laneY, wr: wr, top: top, base: base, mouthX: towerCx + towerW * 0.5 + wr * 0.7 };
    L.beamX = L.tower.mouthX;
    L.ss = clamp(laneH / 96, 0.5, 1.3);              // 舟の大きさ
    L.reefX = L.beamX + clamp(laneH * 0.34, 14, 46);
    L.laneX1 = x1;
    const half = 40 * L.ss;
    L.stepW = (x1 - half - L.reefX - 6) / 6;
    L.shipX = d => L.reefX + 6 + d * L.stepW;
  }

  // ---------- 夜の海（プレイ画面） ----------
  LAY.play = function (W, H, sf, n) {
    return LAY.isPortrait(W, H) ? portrait(W, H, sf, n) : landscape(W, H, sf, n);
  };

  function portrait(W, H, sf, n) {
    const x0 = sf.l, x1 = W - sf.r, y0 = sf.t, y1 = H - sf.b, w = x1 - x0, h = y1 - y0;
    const u = clamp(Math.min(w / 390, h / 780), 0.85, 1.7);
    const L = { mode: 'portrait', W: W, H: H, u: u, x0: x0, x1: x1, y0: y0, y1: y1, w: w, h: h, n: n };
    const statusH = Math.round(clamp(h * 0.058, 44, 60));
    const ctrlH = Math.round(clamp(h * 0.19, 132, 184));
    L.status = { x: x0, y: y0, w: w, h: statusH };
    L.ctrl = { x: x0, y: y1 - ctrlH, w: w, h: ctrlH };
    const midTop = y0 + statusH, midBot = y1 - ctrlH, mid = midBot - midTop;
    const seaH = Math.round(mid * 0.435);
    L.sea = { x: 0, y: midTop, w: W, h: seaH, top: 0, bottom: midTop + seaH };
    L.mach = { x: x0, y: midTop + seaH, w: w, h: mid - seaH };

    // 海と灯台
    const skyH = Math.round(clamp(seaH * 0.25, 40, 110));
    const laneTop = midTop + skyH, laneBot = midTop + seaH - 3;
    const laneH = (laneBot - laneTop) / 3;
    const laneY = [0, 1, 2].map(r => laneTop + laneH * (r + 0.5));
    const towerW = Math.round(clamp(w * 0.165, 54, 104));
    seaGeometry(L, laneY, laneH, x0 + 8 + towerW * 0.62, towerW, midTop + 4, midTop + seaH + 2, x1);
    L.tower.inlet = 'bottom';

    // 灯室（光学装置）
    const m = L.mach;
    const mw = Math.min(w, 640 * u), mx = x0 + (w - mw) / 2;
    const padX = Math.round(clamp(mw * 0.022, 6, 16));
    const head = Math.round(clamp(m.h * 0.05, 10, 20));
    const btnH = Math.round(clamp(m.h * 0.125, 44, 56));
    const gap = 4;
    const peekK = 0.24;
    const cellH = Math.floor(clamp((m.h - head - 2 * btnH - 4 * gap - 6) / (3 + 2 * peekK), 44, 118));
    const peek = Math.round(cellH * peekK);
    const srcW = Math.round(clamp(mw * 0.08, 26, 52));
    const exitW = Math.round(clamp(mw * 0.13, 44, 72));
    const colGap = Math.round(clamp(mw * 0.014, 4, 9));
    const availW = mw - 2 * padX - srcW - exitW;
    const cellW = Math.floor(Math.min((availW - colGap * (n + 1)) / n, cellH * 1.32));
    const reelsW = n * cellW + (n - 1) * colGap;
    const reelX0 = mx + padX + srcW + (availW - reelsW) / 2;
    const colH = btnH + gap + peek + 3 * cellH + peek + gap + btnH;
    const colTop = Math.round(m.y + head + gap + (m.h - head - gap - colH) / 2);
    Object.assign(L, {
      mx: mx, mw: mw, padX: padX, head: head, btnH: btnH, gap: gap, cellW: cellW, cellH: cellH, peek: peek, colGap: colGap,
      srcX: mx + padX + srcW * 0.5, srcW: srcW, exitX: mx + mw - padX - exitW * 0.5, exitW: exitW,
      reelX0: reelX0, btnUpY: colTop, Y0: colTop + btnH + gap + peek,
    });
    L.btnDnY = L.Y0 + 3 * cellH + peek + gap;
    L.exitR = Math.round(Math.min(exitW * 0.42, cellH * 0.34));
    L.colX = c => reelX0 + c * (cellW + colGap);
    L.cx = c => reelX0 + c * (cellW + colGap) + cellW / 2;
    L.rowY = r => L.Y0 + cellH * (r + 0.5);

    // 操作の帯
    const c = L.ctrl, pad = Math.round(clamp(w * 0.03, 8, 18));
    const rowAH = Math.round(clamp(c.h * 0.22, 30, 40));
    const btnRowH = Math.round(clamp(c.h * 0.4, 54, 70));
    L.springs = { x: x0 + pad, y: c.y + 6, w: Math.round(w * 0.56), h: rowAH };
    L.fc = { x: x0 + pad + Math.round(w * 0.56) + 6, y: c.y + 6, w: w - 2 * pad - Math.round(w * 0.56) - 6, h: rowAH };
    const by = c.y + c.h - btnRowH - 6;
    L.hint = { x: x0 + pad, y: c.y + 6 + rowAH + 2, w: w - 2 * pad, h: by - (c.y + 6 + rowAH + 2) - 4 };
    const chartW = Math.round(clamp(w * 0.17, 56, 84));
    L.chartBtn = { x: x0 + pad, y: by, w: chartW, h: btnRowH };
    L.mainBtn = { x: x0 + pad + chartW + 8, y: by, w: w - 2 * pad - chartW - 8, h: btnRowH };
    return L;
  }

  function landscape(W, H, sf, n) {
    const x0 = sf.l, x1 = W - sf.r, y0 = sf.t, y1 = H - sf.b, w = x1 - x0, h = y1 - y0;
    const u = clamp(Math.min(w / 1280, h / 720), 0.5, 2.2);
    const L = { mode: 'landscape', W: W, H: H, u: u, x0: x0, x1: x1, y0: y0, y1: y1, w: w, h: h, n: n };
    const small = h < 520;
    const statusH = Math.round(clamp(h * 0.066, 38, 66));
    const ctrlH = Math.round(clamp(h * 0.155, 64, 150));
    L.status = { x: x0, y: y0, w: w, h: statusH };
    L.ctrl = { x: x0, y: y1 - ctrlH, w: w, h: ctrlH };
    const midTop = y0 + statusH, midBot = y1 - ctrlH, mid = midBot - midTop;
    const btnH = Math.round(clamp(mid * 0.1, 44, 62));
    const gap = 4;
    const peekK = small ? 0.16 : 0.26;
    let cellH = Math.floor(clamp((mid - 2 * btnH - 4 * gap - 8) / (3 + 2 * peekK), 44, 128 * u));
    const srcW = Math.round(clamp(cellH * 0.42, 26, 64));
    const exitW = Math.round(clamp(cellH * 0.54, 40, 76));
    const colGap = Math.round(clamp(cellH * 0.07, 4, 12));
    const padX = Math.round(clamp(w * 0.014, 6, 24));
    const budget = w * (small ? 0.46 : 0.41);
    const cell4 = Math.floor(Math.min(cellH * 1.02, (budget - 2 * padX - srcW - exitW - 5 * colGap) / 4));
    cellH = Math.floor(Math.min(cellH, Math.max(44, cell4 * 1.12)));
    const peek = Math.round(cellH * peekK);
    const mw = 2 * padX + srcW + exitW + 4 * cell4 + 5 * colGap;
    const cellW = n >= 4 ? cell4 : Math.floor(Math.min(cellH * 1.16, (mw - 2 * padX - srcW - exitW - 4 * colGap) / 3));
    const reelsW = n * cellW + (n - 1) * colGap;
    const availW = mw - 2 * padX - srcW - exitW;
    const reelX0 = x0 + padX + srcW + (availW - reelsW) / 2;
    const colH = btnH + gap + peek + 3 * cellH + peek + gap + btnH;
    const colTop = Math.round(midTop + (mid - colH) / 2);
    L.mach = { x: x0, y: midTop, w: mw, h: mid };
    Object.assign(L, {
      mx: x0, mw: mw, padX: padX, head: 0, btnH: btnH, gap: gap, cellW: cellW, cellH: cellH, peek: peek, colGap: colGap,
      srcX: x0 + padX + srcW * 0.5, srcW: srcW, exitX: x0 + mw - padX - exitW * 0.5, exitW: exitW,
      reelX0: reelX0, btnUpY: colTop, Y0: colTop + btnH + gap + peek,
    });
    L.btnDnY = L.Y0 + 3 * cellH + peek + gap;
    L.exitR = Math.round(Math.min(exitW * 0.42, cellH * 0.32));
    L.colX = c => reelX0 + c * (cellW + colGap);
    L.cx = c => reelX0 + c * (cellW + colGap) + cellW / 2;
    L.rowY = r => L.Y0 + cellH * (r + 0.5);

    // 灯台と海（灯室の三つの段と、海路の高さをそろえる）
    const laneY = [0, 1, 2].map(L.rowY);
    const towerW = Math.round(clamp(cellH * 0.86, 50, 140));
    const tcx = x0 + mw + towerW * 0.5 + Math.round(clamp(w * 0.012, 8, 26));
    seaGeometry(L, laneY, cellH, tcx, towerW, Math.max(y0 + 2, laneY[0] - cellH * 0.55 - towerW * 1.15), midBot + 2, x1);
    L.tower.inlet = 'left';
    L.sea = { x: x0 + mw, y: midTop, w: W - (x0 + mw), h: mid, top: 0, bottom: midBot };

    // 操作の帯
    const c = L.ctrl, pad = Math.round(clamp(w * 0.012, 8, 22));
    const mainW = Math.round(clamp(w * 0.22, 160, 420));
    const bh = c.h - 2 * Math.round(clamp(c.h * 0.1, 6, 14));
    L.mainBtn = { x: x1 - pad - mainW, y: c.y + (c.h - bh) / 2, w: mainW, h: bh };
    const chartW = Math.round(clamp(c.h * 0.9, 56, 110));
    const leftW = mw - pad;
    const sh = Math.round(clamp(c.h * 0.42, 30, 52));
    L.springs = { x: x0 + pad, y: c.y + (c.h - sh) / 2 - (small ? 0 : sh * 0.32), w: leftW - chartW - 10, h: sh };
    L.chartBtn = { x: x0 + mw - chartW - 4, y: c.y + (c.h - Math.min(bh, 56 * u + 10)) / 2, w: chartW, h: Math.min(bh, Math.max(44, 56 * u + 10)) };
    L.fc = small ? null : { x: x0 + pad, y: L.springs.y + sh + 4, w: leftW - chartW - 10, h: Math.round(sh * 0.7) };
    const hx = x0 + mw + 12;
    L.hint = { x: hx, y: c.y + 6, w: L.mainBtn.x - hx - 14, h: c.h - 12 };
    if (small) L.fcInHint = true;
    return L;
  }

  // ---------- タイトル・結末（海を大きく見せる） ----------
  LAY.scenic = function (W, H, sf) {
    const portraitMode = LAY.isPortrait(W, H);
    const x0 = sf.l, x1 = W - sf.r, y0 = sf.t, y1 = H - sf.b, w = x1 - x0, h = y1 - y0;
    const L = { mode: portraitMode ? 'portrait' : 'landscape', W: W, H: H, x0: x0, x1: x1, y0: y0, y1: y1, w: w, h: h };
    if (portraitMode) {
      L.u = clamp(Math.min(w / 390, h / 780), 0.85, 1.7);
      const laneTop = y0 + h * 0.33, laneH = h * 0.088;
      const laneY = [0, 1, 2].map(r => laneTop + laneH * (r + 0.5));
      const towerW = Math.round(clamp(w * 0.2, 64, 120));
      seaGeometry(L, laneY, laneH, x0 + 12 + towerW * 0.62, towerW, y0 + h * 0.19, laneTop + laneH * 3 + h * 0.06, x1);
      L.horizon = y0 + h * 0.31;
      L.logo = { x: x0 + w / 2, y: y0 + h * 0.115, w: w * 0.92 };
      L.menu = { x: x0 + w * 0.1, y: y0 + h * 0.66, w: w * 0.8, h: y1 - (y0 + h * 0.66) - 8 };
    } else {
      L.u = clamp(Math.min(w / 1280, h / 720), 0.5, 2.2);
      const laneTop = y0 + h * 0.36, laneH = h * 0.13;
      const laneY = [0, 1, 2].map(r => laneTop + laneH * (r + 0.5));
      const towerW = Math.round(clamp(h * 0.13, 50, 160));
      seaGeometry(L, laneY, laneH, x0 + w * 0.09 + towerW * 0.5, towerW, y0 + h * 0.08, y1 + 4, x1);
      L.horizon = y0 + h * 0.33;
      L.logo = { x: x0 + w * 0.6, y: y0 + h * 0.13, w: w * 0.7 };
      L.menu = { x: x0 + w * 0.6 - Math.min(w * 0.3, 190 * L.u), y: y0 + h * 0.27, w: Math.min(w * 0.6, 380 * L.u), h: h * 0.68 };
    }
    L.tower.inlet = null;
    L.sea = { x: 0, y: 0, w: W, h: H, top: 0, bottom: H };
    return L;
  };

  // ---------- 工房 ----------
  LAY.shop = function (W, H, sf, n, cargo) {
    const portraitMode = LAY.isPortrait(W, H);
    const x0 = sf.l, x1 = W - sf.r, y0 = sf.t, y1 = H - sf.b, w = x1 - x0, h = y1 - y0;
    const L = { mode: portraitMode ? 'portrait' : 'landscape', W: W, H: H, x0: x0, x1: x1, y0: y0, y1: y1, w: w, h: h, n: n };
    if (portraitMode) {
      const u = L.u = clamp(Math.min(w / 390, h / 780), 0.85, 1.7);
      const pad = Math.round(clamp(w * 0.03, 8, 20));
      const headH = Math.round(clamp(h * 0.062, 44, 60));
      const barH = Math.round(clamp(h * 0.072, 52, 66));
      const tabsH = cargo ? 0 : Math.round(clamp(h * 0.048, 36, 44));
      const panelH = Math.round(clamp(h * 0.135, 92, 140) + (cargo ? 20 : 0));
      const infoH = Math.round(clamp(h * 0.082, 52, 88));
      L.head = { x: x0, y: y0, w: w, h: headH };
      L.bar = { x: x0 + pad, y: y1 - barH, w: w - 2 * pad, h: barH - 8 };
      L.panel = { x: x0 + pad, y: L.bar.y - 6 - panelH, w: w - 2 * pad, h: panelH };
      L.tabs = cargo ? null : { x: x0 + pad, y: L.panel.y - tabsH - 4, w: w - 2 * pad, h: tabsH };
      L.info = { x: x0 + pad, y: (L.tabs ? L.tabs.y : L.panel.y) - 6 - infoH, w: w - 2 * pad, h: infoH };
      const boardTop = y0 + headH + 4, boardBot = L.info.y - 6;
      L.board = { x: x0 + pad, y: boardTop, w: w - 2 * pad, h: boardBot - boardTop };
      reelGrid(L, L.board, n, u, 18);
    } else {
      const u = L.u = clamp(Math.min(w / 1280, h / 720), 0.5, 2.2);
      const pad = Math.round(clamp(w * 0.014, 8, 26));
      const headH = Math.round(clamp(h * 0.09, 40, 72));
      L.head = { x: x0, y: y0, w: w, h: headH };
      const leftW = Math.round(w * 0.43);
      L.board = { x: x0 + pad, y: y0 + headH, w: leftW - pad, h: y1 - pad - (y0 + headH) };
      reelGrid(L, L.board, n, u, Math.round(clamp(18 * u, 16, 34)));
      const rx = x0 + leftW + pad, rw = x1 - pad - rx;
      const barH = Math.round(clamp(h * 0.12, 52, 96));
      L.bar = { x: rx, y: y1 - pad - barH, w: rw, h: barH };
      const infoH = Math.round(clamp(h * 0.17, 60, 150));
      L.info = { x: rx, y: L.bar.y - 8 - infoH, w: rw, h: infoH };
      L.tabs = null;
      const offersTop = y0 + headH;
      const avail = L.info.y - 8 - offersTop;
      L.offers = { x: rx, y: offersTop, w: rw, h: cargo ? avail : Math.round(avail * 0.56) };
      L.tools = cargo ? null : { x: rx, y: L.offers.y + L.offers.h + 8, w: rw, h: avail - L.offers.h - 8 };
    }
    return L;
  };
  // リールの全コマを縦に並べた盤
  function reelGrid(L, b, n, u, labelH) {
    const rows = 8;
    const gapX = Math.round(clamp(b.w * 0.03, 6, 18)), gapY = b.h < 420 ? 2 : 3;
    const cellH = Math.floor(Math.min((b.h - labelH - 6 - gapY * (rows - 1)) / rows, 86 * u));
    const cellW = Math.floor(Math.min((b.w - gapX * (n - 1) - 8) / n, cellH * 1.7, 120 * u));
    const gw = n * cellW + (n - 1) * gapX;
    const gx = b.x + (b.w - gw) / 2;
    const gh = labelH + rows * cellH + (rows - 1) * gapY;
    const gy = b.y + Math.max(0, (b.h - gh) / 2);
    L.grid = { x: gx, y: gy + labelH, cellW: cellW, cellH: cellH, gapX: gapX, gapY: gapY, labelH: labelH, w: gw, h: gh };
    L.gridCell = (c, i) => ({ x: gx + c * (cellW + gapX), y: gy + labelH + i * (cellH + gapY), w: cellW, h: cellH });
  }
})(typeof window !== 'undefined' ? window : globalThis);
