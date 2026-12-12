// 天下大洋 1565 ― 世界地図の描画（Canvas 2D）
// 下地（手描き風の海図）は mapgen.js で一度だけ作り、その上に領土・交易路・都市・軍を毎フレーム重ねる。
(function (G) {
  const TT = G.TT;
  const W = TT.W, GEO = TT.GEO;
  const R = TT.R = {};
  const BASE_S = 24; // 下地の画素/単位

  R.cam = { x: 120, y: 30, z: 20 };
  R.sel = null;      // { type:'city'|'army', id }
  R.hover = null;
  R.preview = null;  // 移動先の候補 { nodes:[], t }
  R.anim = null;     // 季の解決の動き
  R.fx = [];         // 戦い・攻城の印
  R.dirty = true;
  R.showRoutes = true;

  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const rgba = (c, a) => { const h = hex(c); return `rgba(${h[0]},${h[1]},${h[2]},${a})`; };
  const shade = (c, k) => { const h = hex(c); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(h[0])},${f(h[1])},${f(h[2])})`; };
  R.rgba = rgba; R.shade = shade;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };

  // ---------- 初期化 ----------
  R.init = function (canvas) {
    R.cv = canvas; R.g = canvas.getContext('2d');
    R.resize();
  };
  R.buildBase = function () {
    const GR = TT.GRAPH;
    R.base = TT.MapGen.build(GR.geo, BASE_S);
    // 縮小した下地（引いて見るとき用。拡大縮小のちらつきを防ぐ）
    const s2 = mk(Math.ceil(R.base.width / 3), Math.ceil(R.base.height / 3));
    const g2 = s2.getContext('2d'); g2.imageSmoothingQuality = 'high';
    g2.drawImage(R.base, 0, 0, s2.width, s2.height);
    R.baseSmall = s2;
  };
  R.resize = function () {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    R.dpr = dpr;
    R.vw = window.innerWidth; R.vh = window.innerHeight;
    R.cv.width = Math.round(R.vw * dpr); R.cv.height = Math.round(R.vh * dpr);
    R.cv.style.width = R.vw + 'px'; R.cv.style.height = R.vh + 'px';
    R.clampCam();
    R.dirty = true;
  };
  R.minZ = () => Math.max(R.vw / GEO.W, R.vh / GEO.H) * 0.98;
  R.slack = 0; // 地図の端の外まで見せてよい幅（画面の点）。家選びで一覧に隠れないように使う
  R.clampCam = function () {
    const c = R.cam;
    c.z = Math.max(R.minZ(), Math.min(80, c.z));
    const hw = R.vw / 2 / c.z - R.slack / c.z, hh = R.vh / 2 / c.z;
    c.x = Math.max(hw, Math.min(GEO.W - hw, c.x));
    c.y = Math.max(hh, Math.min(GEO.H - hh, c.y));
    if (hw * 2 > GEO.W) c.x = GEO.W / 2;
    if (hh * 2 > GEO.H) c.y = GEO.H / 2;
  };
  R.sx = (x) => (x - R.cam.x) * R.cam.z + R.vw / 2;
  R.sy = (y) => (y - R.cam.y) * R.cam.z + R.vh / 2;
  R.wx = (sx) => (sx - R.vw / 2) / R.cam.z + R.cam.x;
  R.wy = (sy) => (sy - R.vh / 2) / R.cam.z + R.cam.y;
  R.zoomAt = function (sx, sy, k) {
    const wx = R.wx(sx), wy = R.wy(sy);
    R.cam.z *= k; R.clampCam();
    R.cam.x = wx - (sx - R.vw / 2) / R.cam.z; R.cam.y = wy - (sy - R.vh / 2) / R.cam.z;
    R.clampCam(); R.dirty = true;
  };
  R.flyTo = function (x, y, z) {
    const c = R.cam;
    R.fly = { x0: c.x, y0: c.y, z0: c.z, x1: x, y1: y, z1: z || c.z, t0: performance.now(), d: 650 };
    R.dirty = true;
  };
  R.focusNode = function (n, z) { const GR = TT.GRAPH; R.flyTo(GR.nx[n], GR.ny[n], z || Math.max(R.cam.z, 26)); };

  // ---------- 領土の層 ----------
  // 格子の各マスは、いちばん近い都市（地形の重みつき）に属する。都市の持ち主の色で塗る
  R.buildTerritory = function (S) {
    const geo = TT.GRAPH.geo;
    const w = geo.w, h = geo.h, own = geo.owner;
    if (!R.terr) { R.terr = mk(w, h); R.terrCtx = R.terr.getContext('2d'); R.terrImg = R.terrCtx.createImageData(w, h); }
    const d = R.terrImg.data;
    // 都市ごとの色（勢力の色。臣従国は宗主の色を薄く混ぜる）
    const NC = S.cities.length;
    const col = new Array(NC), fid = new Array(NC), al = new Float32Array(NC);
    for (let i = 0; i < NC; i++) {
      const c = S.cities[i];
      const f = S.factions[c.owner];
      fid[i] = W.top(S, c.owner);
      let cc = hex(f.c);
      if (f.over) { const o = hex(S.factions[W.top(S, c.owner)].c); cc = [(cc[0] + o[0] * 2) / 3, (cc[1] + o[1] * 2) / 3, (cc[2] + o[2] * 2) / 3]; }
      col[i] = cc;
      al[i] = f.ind ? 0.16 : (fid[i] === S.player ? 0.46 : 0.34);
    }
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = j * w + i, o = own[k], p = k * 4;
        if (o < 0 || !geo.land[k]) { d[p + 3] = 0; continue; }
        const c = col[o];
        let a = al[o];
        // 境界：隣のマスが別の勢力（または海）なら濃く
        const r = i + 1 < w ? own[k + 1] : o, b = j + 1 < h ? own[k + w] : o, l = i > 0 ? own[k - 1] : o, u = j > 0 ? own[k - w] : o;
        let edge = 0;
        for (const q of [r, b, l, u]) {
          if (q < 0) continue;
          if (fid[q] !== fid[o]) { edge = 2; break; }
          if (q !== o) edge = 1;
        }
        let m = 1;
        if (edge === 2) { a = Math.min(0.95, a + 0.5); m = 0.55; } else if (edge === 1) { a += 0.07; m = 0.8; }
        d[p] = c[0] * m; d[p + 1] = c[1] * m; d[p + 2] = c[2] * m; d[p + 3] = a * 255;
      }
    }
    R.terrCtx.putImageData(R.terrImg, 0, 0);
    R.dirty = true;
  };

  // ---------- 都市の絵（文化ごと・大きさごとに一度だけ描いて使い回す） ----------
  const SPR = {};
  const SP = 96; // 絵の大きさ（画素）
  function sizeOf(c) { return c.pop >= 30 ? 3 : c.pop >= 16 ? 2 : c.pop >= 8 ? 1 : 0; }
  R.sizeOf = sizeOf;
  function sprite(bld, s) {
    const key = bld + s;
    if (SPR[key]) return SPR[key];
    const cv = mk(SP, SP), g = cv.getContext('2d');
    g.translate(SP / 2, SP * 0.74);
    const k = [0.55, 0.72, 0.88, 1.0][s];
    g.scale(k, k);
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = '#2d2a22'; g.lineWidth = 2.2;
    const P = (pts, fill) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
    const R2 = (x, y, w, h, fill) => { g.fillStyle = fill; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); };
    const dome = (x, y, r, fill) => { g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x - r, y - r * 1.5, x, y - r * 1.7); g.quadraticCurveTo(x + r, y - r * 1.5, x + r, y); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
    const wall = (w, h, fill, cren) => {
      R2(-w / 2, -h, w, h, fill);
      if (cren) { g.fillStyle = fill; for (let x = -w / 2; x < w / 2 - 2; x += 7) { g.fillRect(x, -h - 4, 4, 4); g.strokeRect(x, -h - 4, 4, 4); } }
    };
    // 影
    g.save(); g.fillStyle = 'rgba(40,30,20,0.25)'; g.beginPath(); g.ellipse(0, 2, 34, 7, 0, 0, 7); g.fill(); g.restore();
    if (bld === 'jp') {
      // 石垣と天守
      P([-30, 0, 30, 0, 22, -14, -22, -14], '#9c968a');
      const tiers = 1 + Math.min(3, s);
      let y = -14, w = 34;
      for (let t = 0; t < tiers; t++) {
        const h = 9;
        R2(-w / 2 + 3, y - h, w - 6, h, '#f2eee2');
        // 反りのある屋根
        g.beginPath(); g.moveTo(-w / 2 - 4, y - h + 1); g.quadraticCurveTo(-w / 4, y - h - 2, 0, y - h - 8); g.quadraticCurveTo(w / 4, y - h - 2, w / 2 + 4, y - h + 1); g.closePath();
        g.fillStyle = '#3b4350'; g.fill(); g.stroke();
        y -= h + 6; w *= 0.74;
      }
      g.fillStyle = '#c9a43a'; g.beginPath(); g.arc(-3, y + 4, 1.6, 0, 7); g.arc(3, y + 4, 1.6, 0, 7); g.fill();
      if (s >= 2) { R2(-38, -8, 9, 8, '#f2eee2'); P([-40, -8, -27, -8, -33, -14], '#3b4350'); R2(29, -8, 9, 8, '#f2eee2'); P([27, -8, 40, -8, 33, -14], '#3b4350'); }
    } else if (bld === 'cn' || bld === 'kr') {
      const roof = bld === 'kr' ? '#4a5a52' : '#6b3a2e';
      wall(60 + s * 6, 16, '#a99a7d', true);
      R2(-6, -12, 12, 12, '#5a4632');
      // 門楼（二重の屋根）
      R2(-14, -30, 28, 12, '#b5452f');
      g.beginPath(); g.moveTo(-24, -29); g.quadraticCurveTo(0, -36, 24, -29); g.lineTo(18, -36); g.quadraticCurveTo(0, -40, -18, -36); g.closePath(); g.fillStyle = roof; g.fill(); g.stroke();
      if (s >= 2) { R2(-10, -46, 20, 9, '#b5452f'); g.beginPath(); g.moveTo(-18, -45); g.quadraticCurveTo(0, -51, 18, -45); g.lineTo(12, -51); g.quadraticCurveTo(0, -55, -12, -51); g.closePath(); g.fillStyle = roof; g.fill(); g.stroke(); }
      if (s >= 3) { R2(-36, -26, 10, 10, '#a99a7d'); R2(26, -26, 10, 10, '#a99a7d'); }
    } else if (bld === 'is' || bld === 'af') {
      const wc = bld === 'af' ? '#c79f6c' : '#d8c49a';
      wall(56 + s * 6, 14, wc, true);
      R2(-14, -30, 28, 16, wc);
      dome(0, -30, 13, bld === 'af' ? '#b98b55' : '#6d9aa0');
      // ミナレット
      const mh = 30 + s * 8;
      R2(18, -14 - mh, 6, mh, wc); P([16, -14 - mh, 26, -14 - mh, 21, -24 - mh], '#6d9aa0');
      if (s >= 2) { R2(-24, -14 - mh, 6, mh, wc); P([-26, -14 - mh, -16, -14 - mh, -21, -24 - mh], '#6d9aa0'); }
      if (s >= 3) { dome(-30, -14, 7, '#6d9aa0'); dome(30, -14, 7, '#6d9aa0'); }
    } else if (bld === 'in') {
      wall(56 + s * 6, 14, '#c27a5a', true);
      R2(-16, -28, 32, 14, '#e8dcc6');
      dome(0, -28, 13, '#f3ede0');
      g.fillStyle = '#c9a43a'; g.fillRect(-1, -54, 2, 6);
      if (s >= 1) { dome(-20, -28, 6, '#f3ede0'); dome(20, -28, 6, '#f3ede0'); }
      if (s >= 3) { R2(-36, -34, 7, 20, '#c27a5a'); R2(29, -34, 7, 20, '#c27a5a'); }
    } else if (bld === 'eu' || bld === 'ru') {
      wall(56 + s * 6, 14, '#a8a29a', true);
      // 教会と尖塔
      R2(-10, -30, 26, 16, '#d7cfbf');
      P([-12, -30, 18, -30, 3, -40], '#6a5547');
      const th = 24 + s * 8;
      R2(-22, -14 - th, 10, th, '#d7cfbf');
      if (bld === 'ru') { g.beginPath(); g.moveTo(-23, -14 - th); g.quadraticCurveTo(-27, -22 - th, -17, -30 - th); g.quadraticCurveTo(-7, -22 - th, -11, -14 - th); g.closePath(); g.fillStyle = '#4c8a5a'; g.fill(); g.stroke(); }
      else P([-24, -14 - th, -10, -14 - th, -17, -34 - th], '#4a5a72');
      if (s >= 2) { R2(22, -30, 10, 16, '#a8a29a'); P([20, -30, 34, -30, 27, -40], '#8a4a3a'); }
      if (s >= 3) { R2(-36, -26, 9, 12, '#a8a29a'); }
    } else if (bld === 'mn') {
      const ger = (x, r) => { g.beginPath(); g.moveTo(x - r, 0); g.lineTo(x - r, -r * 0.8); g.quadraticCurveTo(x, -r * 1.7, x + r, -r * 0.8); g.lineTo(x + r, 0); g.closePath(); g.fillStyle = '#efe6d2'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - r, -r * 0.8); g.lineTo(x + r, -r * 0.8); g.stroke(); };
      ger(0, 14);
      if (s >= 1) ger(-24, 10);
      if (s >= 2) ger(24, 10);
      if (s >= 3) { R2(-6, -50, 12, 22, '#b5452f'); P([-10, -50, 10, -50, 0, -58], '#6b3a2e'); }
      g.beginPath(); g.moveTo(0, -24); g.lineTo(0, -40); g.stroke();
    } else { // se：仏塔
      wall(48 + s * 6, 12, '#b9a27a', false);
      const st = (x, r) => { g.beginPath(); g.moveTo(x - r, -12); g.quadraticCurveTo(x - r, -12 - r * 1.4, x, -12 - r * 2.6); g.quadraticCurveTo(x + r, -12 - r * 1.4, x + r, -12); g.closePath(); g.fillStyle = '#d9b54a'; g.fill(); g.stroke(); };
      st(0, 12 + s * 2);
      if (s >= 1) st(-22, 7);
      if (s >= 2) st(22, 7);
    }
    SPR[key] = cv;
    return cv;
  }
  R.sprite = sprite;

  // 施設の小さな絵（都市のまわりに並べる）
  const ICON = {};
  function icon(b) {
    if (ICON[b]) return ICON[b];
    const cv = mk(32, 32), g = cv.getContext('2d');
    g.translate(16, 16);
    g.lineWidth = 1.6; g.strokeStyle = '#2d2a22'; g.lineJoin = 'round';
    const box = (fill) => { g.fillStyle = fill; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.stroke(); };
    const under = b[0] === '_';
    const k = under ? b.slice(1) : b;
    box(under ? 'rgba(240,232,210,0.85)' : '#f1e7cf');
    g.save();
    if (under) g.globalAlpha = 0.45;
    g.fillStyle = '#2d2a22';
    switch (k) {
      case 'farm': g.fillStyle = '#7a9a4a'; g.fillRect(-8, -6, 16, 12); g.strokeStyle = '#e5e0b0'; for (let i = -4; i <= 4; i += 4) { g.beginPath(); g.moveTo(-8, i); g.lineTo(8, i); g.stroke(); } break;
      case 'pasture': g.strokeRect(-8, -3, 16, 8); g.beginPath(); g.moveTo(-8, 1); g.lineTo(8, 1); g.stroke(); g.fillStyle = '#7a5a3a'; g.beginPath(); g.ellipse(1, -6, 5, 3, 0, 0, 7); g.fill(); break;
      case 'market': g.fillStyle = '#c9553a'; g.beginPath(); g.moveTo(-9, -2); g.lineTo(0, -9); g.lineTo(9, -2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e8c070'; g.fillRect(-7, -2, 14, 8); g.strokeRect(-7, -2, 14, 8); break;
      case 'workshop': g.fillStyle = '#8a7a6a'; g.fillRect(-8, -4, 16, 10); g.strokeRect(-8, -4, 16, 10); g.fillRect(3, -10, 3, 6); g.fillStyle = 'rgba(120,120,120,0.6)'; g.beginPath(); g.arc(5, -12, 3, 0, 7); g.fill(); break;
      case 'smithy': g.fillStyle = '#4a4a50'; g.fillRect(-8, 0, 16, 4); g.fillRect(-4, -4, 8, 4); g.fillStyle = '#e8902a'; g.beginPath(); g.arc(5, -7, 2.5, 0, 7); g.fill(); break;
      case 'foundry': g.fillStyle = '#3a3a40'; g.save(); g.rotate(-0.35); g.fillRect(-9, -3, 16, 6); g.restore(); g.beginPath(); g.arc(-2, 5, 4, 0, 7); g.stroke(); break;
      case 'barracks': g.fillStyle = '#b9a27a'; for (const x of [-6, 4]) { g.beginPath(); g.moveTo(x - 5, 6); g.lineTo(x, -6); g.lineTo(x + 5, 6); g.closePath(); g.fill(); g.stroke(); } break;
      case 'castle': g.fillStyle = '#9c968a'; g.fillRect(-7, -2, 14, 9); g.strokeRect(-7, -2, 14, 9); g.fillStyle = '#f2eee2'; g.fillRect(-4, -8, 8, 6); g.strokeRect(-4, -8, 8, 6); g.fillStyle = '#3b4350'; g.beginPath(); g.moveTo(-7, -8); g.lineTo(0, -12); g.lineTo(7, -8); g.closePath(); g.fill(); break;
      case 'citadel': g.fillStyle = '#f2eee2'; g.fillRect(-6, -4, 12, 10); g.strokeRect(-6, -4, 12, 10); g.fillStyle = '#c9a43a'; g.beginPath(); g.moveTo(-9, -4); g.lineTo(0, -11); g.lineTo(9, -4); g.closePath(); g.fill(); g.stroke(); break;
      case 'port': g.strokeStyle = '#2d4a5a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -9); g.lineTo(0, 7); g.moveTo(-6, 2); g.quadraticCurveTo(0, 10, 6, 2); g.moveTo(-4, -5); g.lineTo(4, -5); g.stroke(); break;
      case 'shipyard': g.fillStyle = '#7a5a3a'; g.beginPath(); g.moveTo(-9, 2); g.lineTo(9, 2); g.lineTo(6, 7); g.lineTo(-6, 7); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -9); g.stroke(); g.fillStyle = '#efe6d2'; g.beginPath(); g.moveTo(1, -8); g.lineTo(7, -1); g.lineTo(1, -1); g.closePath(); g.fill(); break;
      case 'academy': g.fillStyle = '#e8dcc0'; g.fillRect(-8, -6, 16, 11); g.strokeRect(-8, -6, 16, 11); g.beginPath(); g.moveTo(0, -6); g.lineTo(0, 5); g.stroke(); g.beginPath(); g.moveTo(-6, -2); g.lineTo(-2, -2); g.moveTo(2, -2); g.lineTo(6, -2); g.stroke(); break;
      case 'temple': g.strokeStyle = '#b5452f'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-9, -6); g.lineTo(9, -6); g.moveTo(-7, -2); g.lineTo(7, -2); g.moveTo(-5, -6); g.lineTo(-5, 8); g.moveTo(5, -6); g.lineTo(5, 8); g.stroke(); break;
      case 'stable_e': g.fillStyle = '#8a8a8e'; g.beginPath(); g.ellipse(0, 0, 8, 5, 0, 0, 7); g.fill(); g.fillRect(-7, 3, 3, 5); g.fillRect(4, 3, 3, 5); g.beginPath(); g.moveTo(8, -1); g.quadraticCurveTo(12, 4, 9, 8); g.stroke(); break;
      case 'town': g.fillStyle = '#d6c6a6'; for (const [x, y] of [[-6, 1], [2, -3], [4, 4]]) { g.fillRect(x - 3, y - 2, 6, 5); g.strokeRect(x - 3, y - 2, 6, 5); } g.fillStyle = '#6b3a2e'; for (const [x, y] of [[-6, 1], [2, -3], [4, 4]]) { g.beginPath(); g.moveTo(x - 4, y - 2); g.lineTo(x, y - 5); g.lineTo(x + 4, y - 2); g.closePath(); g.fill(); } break;
      default: g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill();
    }
    g.restore();
    if (under) { g.strokeStyle = '#7a6a4a'; g.setLineDash([2, 2]); g.beginPath(); g.arc(0, 0, 13, 0, 7); g.stroke(); }
    ICON[b] = cv;
    return cv;
  }
  R.icon = icon;

  // ---------- 位置 ----------
  // 軍の今の位置（辺の途中なら内分）
  R.armyPos = function (S, a) {
    const GR = TT.GRAPH;
    if (R.anim && R.anim.tracks[a.id]) {
      const tr = R.anim.tracks[a.id];
      const u = Math.max(0, Math.min(1, (performance.now() - R.anim.t0) / R.anim.d));
      if (tr.length === 1) return tr[0];
      const f = u * (tr.length - 1), i = Math.min(tr.length - 2, Math.floor(f)), k = f - i;
      return [tr[i][0] + (tr[i + 1][0] - tr[i][0]) * k, tr[i][1] + (tr[i + 1][1] - tr[i][1]) * k];
    }
    let x = GR.nx[a.at], y = GR.ny[a.at];
    if (a.prog > 0 && a.path.length) { const n = a.path[0]; x += (GR.nx[n] - x) * a.prog; y += (GR.ny[n] - y) * a.prog; }
    return [x, y];
  };
  // 季を進める前の位置を覚え、進めた後の足跡で動かす
  R.snapshot = function (S) {
    const m = {};
    for (const id in S.armies) m[id] = R.armyPos(S, S.armies[id]);
    return m;
  };
  R.playMoves = function (S, before, ms) {
    const GR = TT.GRAPH;
    const tracks = {};
    let any = false;
    for (const id in S.armies) {
      const a = S.armies[id];
      const b = before[id];
      if (!b) continue;
      const tr = [b];
      const trail = a.trail || [];
      for (let i = 1; i < trail.length; i++) tr.push([GR.nx[trail[i]], GR.ny[trail[i]]]);
      let x = GR.nx[a.at], y = GR.ny[a.at];
      if (a.prog > 0 && a.path.length) { const n = a.path[0]; x += (GR.nx[n] - x) * a.prog; y += (GR.ny[n] - y) * a.prog; }
      tr.push([x, y]);
      if (tr.length > 2 || Math.hypot(tr[1][0] - b[0], tr[1][1] - b[1]) > 0.01) any = true;
      tracks[id] = tr;
    }
    R.anim = any ? { t0: performance.now(), d: ms || 1100, tracks } : null;
    R.dirty = true;
    return any ? (ms || 1100) : 0;
  };
  R.addFx = function (kind, node, extra) {
    const GR = TT.GRAPH;
    R.fx.push(Object.assign({ kind, x: GR.nx[node], y: GR.ny[node], t0: performance.now(), d: kind === 'capture' ? 2600 : 2200 }, extra || {}));
    R.dirty = true;
  };

  // ---------- 交易路の道筋 ----------
  const routeCache = {};
  R.routePath = function (r) {
    const key = r.id + ':' + r.a + ':' + r.b;
    if (routeCache[key]) return routeCache[key];
    const GR = TT.GRAPH;
    const src = r.a, dst = typeof r.b === 'number' ? r.b : GR.index[r.b];
    const sea = r.kind !== 'land';
    const d = new Float64Array(GR.N).fill(Infinity), prev = new Int32Array(GR.N).fill(-1);
    d[src] = 0;
    const q = [src];
    while (q.length) {
      let bi = 0; for (let i = 1; i < q.length; i++) if (d[q[i]] < d[q[bi]]) bi = i;
      const n = q.splice(bi, 1)[0];
      if (n === dst) break;
      for (const e of GR.adj[n]) {
        if (!sea && e.k !== 'land' && e.k !== 'strait') continue;
        if (sea && (e.k === 'land' || e.k === 'strait')) continue;
        if (sea && n !== src && n < GR.NC && n !== dst) continue;
        const nd = d[n] + e.len;
        if (nd < d[e.to]) { if (d[e.to] === Infinity) q.push(e.to); d[e.to] = nd; prev[e.to] = n; }
      }
    }
    const out = [];
    if (prev[dst] < 0 && dst !== src) { out.push(src, dst); }
    else { for (let n = dst; n >= 0; n = prev[n]) { out.push(n); if (n === src) break; } out.reverse(); }
    routeCache[key] = out;
    return out;
  };

  // ---------- 描画 ----------
  const FONT_SERIF = '"Yu Mincho","YuMincho","Hiragino Mincho ProN","Noto Serif JP","MS PMincho",serif';
  R.FONT_SERIF = FONT_SERIF;
  R.draw = function (S) {
    const g = R.g, z = R.cam.z;
    const now = performance.now();
    if (R.fly) {
      const f = R.fly, u = Math.min(1, (now - f.t0) / f.d), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      R.cam.x = f.x0 + (f.x1 - f.x0) * e; R.cam.y = f.y0 + (f.y1 - f.y0) * e; R.cam.z = f.z0 * Math.pow(f.z1 / f.z0, e);
      R.clampCam();
      if (u >= 1) R.fly = null;
    }
    if (R.anim && now - R.anim.t0 > R.anim.d) R.anim = null;
    R.fx = R.fx.filter(f => now - f.t0 < f.d);
    g.setTransform(R.dpr, 0, 0, R.dpr, 0, 0);
    // 下地
    const x0 = R.wx(0), y0 = R.wy(0), x1 = R.wx(R.vw), y1 = R.wy(R.vh);
    g.fillStyle = '#55818a'; g.fillRect(0, 0, R.vw, R.vh);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const useSmall = z * R.dpr < BASE_S / 2.2 && R.baseSmall;
    const img = useSmall ? R.baseSmall : R.base, sc = useSmall ? BASE_S / 3 : BASE_S;
    if (img) g.drawImage(img, x0 * sc, y0 * sc, (x1 - x0) * sc, (y1 - y0) * sc, 0, 0, R.vw, R.vh);
    // 領土
    if (R.terr) {
      const res = TT.GRAPH.geo.res;
      g.drawImage(R.terr, x0 * res, y0 * res, (x1 - x0) * res, (y1 - y0) * res, 0, 0, R.vw, R.vh);
    }
    const inView = (x, y, m) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m;
    const GR = TT.GRAPH;
    // 交易路
    if (R.showRoutes) {
      g.save();
      g.lineCap = 'round';
      for (const r of S.routes) {
        const mine = r.fac === S.player;
        if (!mine && z < 14) continue;
        const nodes = R.routePath(r);
        const f = S.factions[r.fac];
        g.strokeStyle = r.paused ? 'rgba(80,60,50,0.35)' : rgba(f.c, mine ? 0.9 : 0.4);
        g.lineWidth = mine ? Math.max(1.5, z * 0.09) : 1.2;
        g.setLineDash(r.kind === 'land' ? [6, 4] : [2, 5]);
        g.lineDashOffset = -now / 60;
        g.beginPath();
        for (let i = 0; i < nodes.length; i++) { const sx = R.sx(GR.nx[nodes[i]]), sy = R.sy(GR.ny[nodes[i]]); if (i) g.lineTo(sx, sy); else g.moveTo(sx, sy); }
        g.stroke();
      }
      g.restore();
    }
    // 地図の外の交易地
    for (let k = 0; k < GR.NO; k++) {
      const n = GR.NC + GR.NS + k;
      if (!inView(GR.nx[n], GR.ny[n], 4)) continue;
      const sx = R.sx(GR.nx[n]), sy = R.sy(GR.ny[n]);
      g.save();
      g.font = `bold ${Math.max(11, Math.min(15, z * 0.7))}px ${FONT_SERIF}`;
      const t = GR.names[n] + ' →';
      const w = g.measureText(t).width + 14;
      g.fillStyle = 'rgba(244,234,208,0.9)'; g.strokeStyle = '#5a4a32'; g.lineWidth = 1.2;
      g.beginPath(); g.rect(sx - w / 2, sy - 11, w, 22); g.fill(); g.stroke();
      g.fillStyle = '#3a2e20'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, sx, sy + 1);
      g.restore();
    }
    // 移動の予定
    const drawPath = (from, nodes, color, dash) => {
      g.save();
      g.strokeStyle = color; g.lineWidth = 2.5; g.setLineDash(dash || [7, 5]); g.lineDashOffset = -now / 40;
      g.beginPath(); g.moveTo(R.sx(from[0]), R.sy(from[1]));
      for (const n of nodes) g.lineTo(R.sx(GR.nx[n]), R.sy(GR.ny[n]));
      g.stroke();
      if (nodes.length) {
        const n = nodes[nodes.length - 1];
        g.setLineDash([]); g.fillStyle = color; g.beginPath(); g.arc(R.sx(GR.nx[n]), R.sy(GR.ny[n]), 5, 0, 7); g.fill();
      }
      g.restore();
    };
    for (const id in S.armies) {
      const a = S.armies[id];
      if (a.fac !== S.player || !a.path.length || R.anim) continue;
      drawPath(R.armyPos(S, a), a.path, R.sel && R.sel.id === id ? 'rgba(255,240,180,0.95)' : 'rgba(255,240,200,0.6)');
    }
    if (R.preview && R.sel && R.sel.type === 'army' && S.armies[R.sel.id]) drawPath(R.armyPos(S, S.armies[R.sel.id]), R.preview.nodes, R.preview.bad ? 'rgba(220,80,60,0.9)' : 'rgba(120,230,140,0.95)', [3, 4]);
    // 都市
    const labels = [];
    const D = Math.max(8, Math.min(64, z * 1.15)) * 1.37;
    const showIcons = z >= 44;
    const order = S.cities.slice().sort((a, b) => GR.ny[a.i] - GR.ny[b.i]);
    for (const c of order) {
      const x = GR.nx[c.i], y = GR.ny[c.i];
      if (!inView(x, y, 3)) continue;
      const sx = R.sx(x), sy = R.sy(y);
      const f = S.factions[c.owner];
      const isCap = f.cap === c.i && !f.ind;
      const s = sizeOf(c);
      const sel = R.sel && R.sel.type === 'city' && R.sel.id === c.i;
      if (z < 9 && !isCap && s < 3) {
        g.fillStyle = rgba(f.c, 0.95); g.strokeStyle = '#2d2a22'; g.lineWidth = 1;
        g.beginPath(); g.arc(sx, sy, 2.2 + s * 0.4, 0, 7); g.fill(); g.stroke();
        continue;
      }
      // 足もと：勢力の色の台座
      g.save();
      g.fillStyle = rgba(f.c, f.ind ? 0.55 : 0.85); g.strokeStyle = sel ? '#fff6c8' : 'rgba(40,32,22,0.9)'; g.lineWidth = sel ? 3 : 1.2;
      g.beginPath(); g.ellipse(sx, sy + D * 0.02, D * (0.24 + s * 0.04), D * (0.07 + s * 0.01), 0, 0, 7); g.fill(); g.stroke();
      g.restore();
      const spr = sprite((TT.CULTURES[c.cul] || TT.CULTURES.eu).bld, s);
      g.drawImage(spr, sx - D / 2, sy - D * 0.74, D, D);
      // 本拠の旗
      if (isCap) {
        const ph = D * 0.55, px = sx + D * 0.22, py = sy - D * 0.38;
        g.strokeStyle = '#2d2a22'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - ph); g.stroke();
        g.fillStyle = f.c; g.beginPath(); g.moveTo(px, py - ph); g.lineTo(px + ph * 0.55, py - ph * 0.82); g.lineTo(px, py - ph * 0.62); g.closePath(); g.fill(); g.stroke();
      }
      // 包囲
      if (c.siege) {
        const t = now / 300;
        g.save(); g.strokeStyle = 'rgba(200,40,30,0.85)'; g.lineWidth = 2.5; g.setLineDash([5, 4]); g.lineDashOffset = t * 4;
        g.beginPath(); g.arc(sx, sy - D * 0.2, D * 0.45, 0, 7); g.stroke(); g.restore();
      }
      // 建設中
      if (c.build && c.owner === S.player && z >= 14) {
        g.fillStyle = '#f0d070'; g.strokeStyle = '#2d2a22'; g.lineWidth = 1;
        g.beginPath(); g.arc(sx - D * 0.3, sy - D * 0.45, 4, 0, 7); g.fill(); g.stroke();
      }
      // 施設
      if (showIcons) {
        const built = c.slots.filter(b => b);
        const isz = Math.max(14, Math.min(26, z * 0.4));
        const rr = D * 0.52;
        const n = built.length;
        for (let i = 0; i < n; i++) {
          const ang = Math.PI * (0.92 + (n === 1 ? 0.5 : i / (n - 1)) * 1.16) + Math.PI;
          const ix = sx + Math.cos(ang) * rr * 1.05, iy = sy - D * 0.18 - Math.sin(ang) * rr * 0.62;
          g.drawImage(icon(built[i]), ix - isz / 2, iy - isz / 2, isz, isz);
        }
      }
      // 名前
      const imp = (isCap ? 100 : 0) + c.pop + (c.owner === S.player ? 15 : 0) + (sel ? 1000 : 0);
      const need = isCap ? 11 : s >= 2 ? 16 : s >= 1 ? 22 : 28;
      if (z >= need || sel) labels.push({ t: c.n, x: sx, y: sy + D * 0.1 + 2, imp, cap: isCap, f, mine: c.owner === S.player });
    }
    // 戦い・奪取の印
    for (const fx of R.fx) {
      if (!inView(fx.x, fx.y, 3)) continue;
      const u = (now - fx.t0) / fx.d;
      const sx = R.sx(fx.x), sy = R.sy(fx.y) - D * 0.3;
      g.save();
      g.globalAlpha = Math.max(0, 1 - u);
      if (fx.kind === 'battle') {
        const r = 10 + u * 22;
        g.strokeStyle = '#ffe9a0'; g.lineWidth = 3;
        g.beginPath(); g.arc(sx, sy, r, 0, 7); g.stroke();
        g.strokeStyle = '#3a2a1a'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(sx - 9, sy - 9); g.lineTo(sx + 9, sy + 9); g.moveTo(sx + 9, sy - 9); g.lineTo(sx - 9, sy + 9); g.stroke();
      } else if (fx.kind === 'capture') {
        g.fillStyle = fx.c || '#fff'; g.strokeStyle = '#2d2a22'; g.lineWidth = 1.5;
        const r = 8 + u * 30;
        g.beginPath(); g.arc(sx, sy, r, 0, 7); g.globalAlpha *= 0.35; g.fill(); g.globalAlpha = Math.max(0, 1 - u); g.stroke();
      } else if (fx.kind === 'naval') {
        g.strokeStyle = '#e8f4ff'; g.lineWidth = 2;
        for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(sx, sy + 8, 6 + u * 20 + k * 6, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      }
      g.restore();
    }
    // 軍
    const stack = {};
    const ids = Object.keys(S.armies);
    for (const id of ids) {
      const a = S.armies[id];
      const p = R.armyPos(S, a);
      if (!inView(p[0], p[1], 3)) continue;
      const f = S.factions[a.fac];
      if (!f) continue;
      const mine = a.fac === S.player;
      if (R.noArmies && !mine) continue;
      if (z < 14 && !mine && W.men(a) < 30) continue;
      const key = Math.round(p[0] * 4) + ':' + Math.round(p[1] * 4);
      const k = stack[key] = (stack[key] || 0) + 1;
      const sx = R.sx(p[0]) + (k - 1) * 15 + 10, sy = R.sy(p[1]) - 4 - (k - 1) * 4;
      a._sx = sx; a._sy = sy;
      R.drawArmy(g, S, a, f, sx, sy, mine, R.sel && R.sel.type === 'army' && R.sel.id === id, mine || z >= 48 || W.hostile(S, S.player, a.fac));
    }
    // 名前（重ならないように）
    labels.sort((a, b) => b.imp - a.imp);
    const placed = [];
    g.textAlign = 'center'; g.textBaseline = 'top';
    for (const l of labels) {
      const fs = l.cap ? Math.max(12, Math.min(17, z * 0.55)) : Math.max(11, Math.min(15, z * 0.48));
      g.font = `${l.cap ? 'bold ' : ''}${fs}px ${FONT_SERIF}`;
      const w = g.measureText(l.t).width;
      const r = [l.x - w / 2 - 2, l.y, l.x + w / 2 + 2, l.y + fs + 2];
      if (placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) continue;
      placed.push(r);
      g.lineWidth = 3.5; g.strokeStyle = 'rgba(244,236,214,0.92)'; g.lineJoin = 'round';
      g.strokeText(l.t, l.x, l.y);
      g.fillStyle = l.mine ? '#5a1a0e' : '#2a2218';
      g.fillText(l.t, l.x, l.y);
    }
    // 引いて見たときは勢力の名を大きく
    if (z < 20) {
      const alpha = Math.min(1, (20 - z) / 6);
      R.drawRealmNames(g, S, alpha, placed);
    }
    R.dirty = !!(R.fly || R.anim || R.fx.length || R.preview || S.routes.some(r => r.fac === S.player) || S.cities.some(c => c.siege) || Object.values(S.armies).some(a => a.fac === S.player && a.path.length));
  };
  R.drawArmy = function (g, S, a, f, sx, sy, mine, sel, plate) {
    const GR = TT.GRAPH;
    const atSea = GR.kind[a.at] !== 'c' || (a.prog > 0 && a.path.length && GR.kind[a.path[0]] !== 'c' && GR.kind[a.at] !== 'c');
    const men = W.men(a);
    const h = Math.max(16, Math.min(28, R.cam.z * 0.75)) * (plate ? 1 : 0.75);
    g.save();
    g.lineWidth = 1.4; g.strokeStyle = '#1e1a14';
    if (atSea) {
      // 船
      g.fillStyle = '#6a4a2a';
      g.beginPath(); g.moveTo(sx - h * 0.6, sy); g.lineTo(sx + h * 0.6, sy); g.lineTo(sx + h * 0.42, sy + h * 0.3); g.lineTo(sx - h * 0.42, sy + h * 0.3); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, sy - h); g.stroke();
      g.fillStyle = f.c; g.beginPath(); g.moveTo(sx + 1, sy - h * 0.95); g.quadraticCurveTo(sx + h * 0.55, sy - h * 0.55, sx + 1, sy - h * 0.12); g.closePath(); g.fill(); g.stroke();
    } else {
      // 旗（日本は幟、ほかは燕尾の旗）
      g.beginPath(); g.moveTo(sx, sy + 2); g.lineTo(sx, sy - h); g.stroke();
      g.fillStyle = f.c;
      if (f.cul === 'jp') { g.fillRect(sx + 1, sy - h + 2, h * 0.32, h * 0.7); g.strokeRect(sx + 1, sy - h + 2, h * 0.32, h * 0.7); }
      else { g.beginPath(); g.moveTo(sx + 1, sy - h); g.lineTo(sx + h * 0.62, sy - h); g.lineTo(sx + h * 0.45, sy - h * 0.8); g.lineTo(sx + h * 0.62, sy - h * 0.6); g.lineTo(sx + 1, sy - h * 0.6); g.closePath(); g.fill(); g.stroke(); }
    }
    if (!plate) { g.restore(); return; }
    // 兵数の札
    const t = men >= 10 ? (men / 10).toFixed(men >= 100 ? 0 : 1) + '만' : men >= 0.95 ? men.toFixed(0) + '천' : Math.round(men * 1000) + '';
    g.font = `bold ${Math.max(10, Math.min(13, R.cam.z * 0.45))}px ${R.FONT_SERIF}`;
    const w = g.measureText(t).width + 8;
    g.fillStyle = mine ? '#fff4d6' : 'rgba(250,244,230,0.9)'; g.strokeStyle = sel ? '#e8b020' : mine ? '#8a1a10' : '#3a3024'; g.lineWidth = sel ? 2.6 : mine ? 1.8 : 1;
    g.beginPath(); g.rect(sx - w / 2, sy + 3, w, 15); g.fill(); g.stroke();
    g.fillStyle = '#1e1a14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, sx, sy + 11);
    if (a.hold && mine) { g.fillStyle = '#2a4a8a'; g.beginPath(); g.arc(sx - w / 2 - 4, sy + 10, 3.5, 0, 7); g.fill(); }
    g.restore();
  };
  R.drawRealmNames = function (g, S, alpha, placed) {
    const GR = TT.GRAPH;
    const acc = {};
    // 名は本拠のまわり（実距離14以内）の都市だけで位置を決める。海の向こうに散らばった領地で名がずれないように
    const core = {};
    for (const c of S.cities) {
      const f = S.factions[c.owner];
      if (f.ind || core[c.owner] !== undefined) continue;
      core[c.owner] = f.cap >= 0 && S.cities[f.cap] && S.cities[f.cap].owner === c.owner ? f.cap : c.i;
    }
    for (const c of S.cities) {
      const f = S.factions[c.owner];
      if (f.ind) continue;
      const k = c.owner, q = core[k];
      if (Math.hypot(GR.rx[c.i] - GR.rx[q], GR.ry[c.i] - GR.ry[q]) > 14) continue;
      const o = acc[k] || (acc[k] = { x: 0, y: 0, w: 0, n: 0 });
      const w = c.pop + 5;
      o.x += GR.nx[c.i] * w; o.y += GR.ny[c.i] * w; o.w += w; o.n++;
    }
    g.save();
    g.globalAlpha = alpha * 0.9;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const list = Object.keys(acc).filter(k => acc[k].n >= 2 || k === S.player).sort((a, b) => acc[b].w - acc[a].w);
    for (const k of list) {
      const o = acc[k], f = S.factions[k];
      const x = R.sx(o.x / o.w), y = R.sy(o.y / o.w);
      if (x < -100 || y < -50 || x > R.vw + 100 || y > R.vh + 50) continue;
      const fs = Math.max(11, Math.min(30, (6 + Math.sqrt(o.n) * 4) * R.cam.z / 12));
      g.font = `bold ${fs}px ${R.FONT_SERIF}`;
      const t = f.s.split('').join(fs > 16 ? ' ' : '');
      const w = g.measureText(t).width;
      const r = [x - w / 2, y - fs / 2, x + w / 2, y + fs / 2];
      if (placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) continue;
      placed.push(r);
      g.lineWidth = 4; g.strokeStyle = 'rgba(246,238,216,0.85)'; g.strokeText(t, x, y);
      g.fillStyle = shade(f.c, 0.55); g.fillText(t, x, y);
    }
    g.restore();
  };

  // ---------- 当たり判定 ----------
  R.pick = function (S, sx, sy) {
    let best = null, bd = 1e9;
    for (const id in S.armies) {
      const a = S.armies[id];
      if (a._sx === undefined) continue;
      const d = Math.hypot(a._sx - sx, a._sy - sy + 6);
      if (d < 16 && d < bd) { bd = d; best = { type: 'army', id }; }
    }
    if (best) return best;
    const GR = TT.GRAPH, z = R.cam.z;
    const D = Math.max(8, Math.min(64, z * 1.15)) * 1.37;
    for (const c of S.cities) {
      const x = R.sx(GR.nx[c.i]), y = R.sy(GR.ny[c.i]) - D * 0.25;
      const d = Math.hypot(x - sx, y - sy);
      const rr = Math.max(9, D * 0.4);
      if (d < rr && d < bd) { bd = d; best = { type: 'city', id: c.i }; }
    }
    if (best) return best;
    for (let k = 0; k < GR.NO; k++) {
      const n = GR.NC + GR.NS + k;
      if (Math.abs(R.sx(GR.nx[n]) - sx) < 50 && Math.abs(R.sy(GR.ny[n]) - sy) < 12) return { type: 'off', id: n };
    }
    // 海域
    for (let s = 0; s < GR.NS; s++) {
      const n = GR.NC + s;
      if (Math.hypot(R.sx(GR.nx[n]) - sx, R.sy(GR.ny[n]) - sy) < 14) return { type: 'sea', id: n };
    }
    return null;
  };
  // 都市・海域の近いもの（移動先の指定用。少し広め）
  R.pickNode = function (S, sx, sy) {
    const p = R.pick(S, sx, sy);
    if (p && (p.type === 'city' || p.type === 'sea' || p.type === 'off')) return p.id;
    if (p && p.type === 'army') { const a = S.armies[p.id]; return a.at; }
    const GR = TT.GRAPH;
    let best = -1, bd = 1e9;
    for (let n = 0; n < GR.N; n++) {
      const d = Math.hypot(R.sx(GR.nx[n]) - sx, R.sy(GR.ny[n]) - sy);
      if (d < bd) { bd = d; best = n; }
    }
    return bd < 40 ? best : -1;
  };
})(typeof window !== 'undefined' ? window : globalThis);
