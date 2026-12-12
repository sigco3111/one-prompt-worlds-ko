// 天下大洋 1565 ― 世界地図の下絵を描く（ブラウザ専用、起動時に一度だけ）
// 画風：大航海時代の彩色海図。青緑の海に彫り線の波紋、羊皮紙色の陸に水彩の植生、墨の海岸線。
(function (G) {
  const TT = G.TT;
  const GEO = TT.GEO;
  const MG = TT.MapGen = {};

  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // 乱数（再現できるように固定の種）
  function rng(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function addPoly(ctx, p, s) {
    ctx.moveTo(p[0] * s, p[1] * s);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] * s, p[i + 1] * s);
    ctx.closePath();
  }
  function landPath(ctx, S, s) {
    ctx.beginPath();
    for (const o of S.land) addPoly(ctx, o.p, s);
  }
  function waterPath(ctx, S, s) {
    ctx.beginPath();
    for (const o of S.water) addPoly(ctx, o.p, s);
  }
  // なめらかな折れ線（川）
  function smoothLine(ctx, p, s) {
    ctx.beginPath();
    ctx.moveTo(p[0] * s, p[1] * s);
    const n = p.length / 2;
    for (let i = 1; i < n - 1; i++) {
      const xc = (p[i * 2] + p[i * 2 + 2]) / 2 * s, yc = (p[i * 2 + 1] + p[i * 2 + 3]) / 2 * s;
      ctx.quadraticCurveTo(p[i * 2] * s, p[i * 2 + 1] * s, xc, yc);
    }
    ctx.lineTo(p[(n - 1) * 2] * s, p[(n - 1) * 2 + 1] * s);
  }

  MG.PAL = {
    seaDeep: '#55818a', sea: '#6f979a', shallow: '#a3c2b5', ripple: 'rgba(36,66,74,', ink: '#3a3a30',
    tundra: '#cfcab2', taiga: '#9fa98a', temperate: '#bfbb8c', dry: '#d3c493', subtrop: '#b7b884', tropic: '#93ab76',
    desert: '#e3cb93', steppe: '#cdc58e', oasis: '#9fb37a', mountain: '#a58d68', river: '#5f8f9c',
  };

  // geo：GEO.build の結果（陸の格子つき）、S：1単位あたりの画素
  MG.build = function (geo, S) {
    const P = MG.PAL;
    const W = Math.ceil(GEO.W * S), H = Math.ceil(GEO.H * S);
    const cv = mk(W, H), g = cv.getContext('2d');
    const SH = GEO.shapes();
    const R = rng(1565);
    const hasFilter = typeof g.filter === 'string';

    // 1. 海：沖ほど深い色。浅瀬は陸の形をぼかして明るくする
    g.fillStyle = P.seaDeep; g.fillRect(0, 0, W, H);
    {
      const q = 6; // 縮小して処理
      const sw = Math.ceil(W / q), sh = Math.ceil(H / q);
      const m = mk(sw, sh), mg = m.getContext('2d');
      mg.fillStyle = '#fff'; landPath(mg, SH, S / q); mg.fill();
      const b1 = mk(sw, sh), bg = b1.getContext('2d');
      if (hasFilter) { bg.filter = 'blur(10px)'; bg.drawImage(m, 0, 0); bg.filter = 'blur(3px)'; bg.drawImage(m, 0, 0); bg.filter = 'none'; }
      else bg.drawImage(m, 0, 0);
      // 白の濃さ → 海の明るさ
      const id = bg.getImageData(0, 0, sw, sh), d = id.data;
      const c0 = hex(P.seaDeep), c1 = hex(P.sea), c2 = hex(P.shallow);
      for (let i = 0; i < d.length; i += 4) {
        const t = d[i + 3] / 255 * (d[i] / 255);
        let r, gg, b;
        if (t < 0.35) { const u = t / 0.35; r = lerp(c0[0], c1[0], u); gg = lerp(c0[1], c1[1], u); b = lerp(c0[2], c1[2], u); }
        else { const u = Math.min(1, (t - 0.35) / 0.5); r = lerp(c1[0], c2[0], u); gg = lerp(c1[1], c2[1], u); b = lerp(c1[2], c2[2], u); }
        d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255;
      }
      bg.putImageData(id, 0, 0);
      g.imageSmoothingEnabled = true;
      g.drawImage(b1, 0, 0, W, H);
    }
    // 海のかすれ（大きなむら）
    for (let i = 0; i < 160; i++) {
      const x = R() * W, y = R() * H, r = (0.06 + R() * 0.18) * W * 0.25;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const a = 0.05 + R() * 0.06;
      gr.addColorStop(0, R() < 0.5 ? `rgba(255,255,240,${a})` : `rgba(20,50,60,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // 2. 海岸の彫り線（同心の波紋）
    {
      const L = mk(W, H), lg = L.getContext('2d');
      lg.lineJoin = 'round';
      const rings = [22, 16, 11, 7];
      for (let k = 0; k < rings.length; k++) {
        const wpx = rings[k] * S / 24;
        landPath(lg, SH, S);
        lg.globalCompositeOperation = 'source-over';
        lg.strokeStyle = P.ripple + (0.16 + k * 0.06) + ')'; lg.lineWidth = wpx; lg.stroke();
        lg.globalCompositeOperation = 'destination-out';
        lg.strokeStyle = '#000'; lg.lineWidth = Math.max(1, wpx - 1.4 * S / 24); lg.stroke();
      }
      lg.globalCompositeOperation = 'source-over';
      g.drawImage(L, 0, 0);
    }

    // 3. 陸：緯度で色を変えた水彩の下地
    g.save();
    landPath(g, SH, S); g.clip();
    {
      const gr = g.createLinearGradient(0, 0, 0, H);
      const stop = (lat, c) => gr.addColorStop(Math.min(1, Math.max(0, (GEO.LATT - lat) / GEO.H)), c);
      stop(67, P.tundra); stop(62, P.taiga); stop(54, P.taiga); stop(46, P.temperate); stop(38, P.dry); stop(28, P.subtrop); stop(16, P.tropic); stop(-12, P.tropic);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    // 植生のむら
    for (let i = 0; i < 900; i++) {
      const x = R() * W, y = R() * H, r = (0.4 + R() * 2.2) * S;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const a = 0.05 + R() * 0.07;
      const pick = R();
      const col = pick < 0.4 ? `rgba(120,140,90,${a})` : pick < 0.7 ? `rgba(210,190,140,${a})` : `rgba(160,130,90,${a * 0.8})`;
      gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const blurFill = (arr, color, blurPx, alpha) => {
      if (hasFilter) g.filter = `blur(${blurPx}px)`;
      g.globalAlpha = alpha; g.fillStyle = color;
      g.beginPath(); for (const o of arr) addPoly(g, o.p, S); g.fill();
      g.globalAlpha = 1; if (hasFilter) g.filter = 'none';
    };
    blurFill(SH.steppes, P.steppe, 1.2 * S, 0.75);
    blurFill(SH.deserts, P.desert, 0.9 * S, 0.9);
    blurFill(SH.oases, P.oasis, 0.25 * S, 0.9);
    blurFill(SH.mountains.filter(o => o.h >= 2), P.mountain, 0.6 * S, 0.45);
    blurFill(SH.mountains.filter(o => o.h < 2), P.mountain, 0.6 * S, 0.25);
    g.restore();

    // 4. 湖・内海
    g.fillStyle = P.sea; waterPath(g, SH, S); g.fill();
    g.strokeStyle = 'rgba(36,66,74,0.35)'; g.lineWidth = 3 * S / 24; g.stroke();

    // 5. 川
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const r of SH.rivers) {
      smoothLine(g, r.p, S);
      g.strokeStyle = 'rgba(60,80,70,0.35)'; g.lineWidth = (r.w * 1.1 + 1.6) * S / 24; g.stroke();
      g.strokeStyle = P.river; g.lineWidth = (r.w * 1.1 + 0.6) * S / 24; g.stroke();
    }

    // 6. 植生の記号（森・砂丘）と山の記号
    MG.glyphs(g, geo, S, R);

    // 7. 墨の海岸線
    g.lineJoin = 'round';
    landPath(g, SH, S);
    g.strokeStyle = 'rgba(58,58,48,0.85)'; g.lineWidth = 1.7 * S / 24; g.stroke();
    waterPath(g, SH, S);
    g.strokeStyle = 'rgba(58,58,48,0.6)'; g.lineWidth = 1.2 * S / 24; g.stroke();

    // 8. 紙の質感
    {
      const n = mk(256, 256), ng = n.getContext('2d');
      const id = ng.createImageData(256, 256), d = id.data;
      for (let i = 0; i < d.length; i += 4) { const v = 128 + (R() - 0.5) * 70; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
      ng.putImageData(id, 0, 0);
      g.save(); g.globalAlpha = 0.07; g.globalCompositeOperation = 'overlay';
      g.fillStyle = g.createPattern(n, 'repeat'); g.fillRect(0, 0, W, H);
      g.restore();
    }
    // 9. 経緯線（日本の拡大図の部分は避ける）
    MG.graticule(g, S);
    MG.decor(g, S);
    return cv;
  };

  // 森・砂丘・山の記号
  MG.glyphs = function (g, geo, S, R) {
    const res = geo.res, w = geo.w;
    const SH = GEO.shapes();
    const cell = (x, y) => {
      const i = Math.floor(x * res), j = Math.floor(y * res);
      if (i < 0 || j < 0 || i >= w || j >= geo.h) return -1;
      return j * w + i;
    };
    // 森（緯度45〜62の冷温帯と、熱帯）
    g.save();
    for (let k = 0; k < 9000; k++) {
      const x = R() * GEO.W, y = R() * GEO.H;
      const c = cell(x, y);
      if (c < 0 || !geo.land[c] || geo.mtn[c] || geo.cost[c] > 1.05) continue;
      const lat = GEO.LATT - y;
      const lon = x / GEO.KX + GEO.LON0;
      let p = 0;
      if (lat > 47 && lat < 63) p = 0.55;
      if (lat > 63) p = 0.12;
      if (lat < 14) p = 0.5;
      if (lat > 22 && lat < 34 && lon > 103 && lon < 122) p = 0.25;
      if (lat > 36 && lat < 46 && lon > -10 && lon < 30) p = 0.12;
      if (lon > 120 && x > 120 * 0 && lat > 30) p = Math.max(p, 0.3);
      if (R() > p) continue;
      const px = x * S, py = y * S, s = (0.13 + R() * 0.06) * S;
      const tropic = lat < 14;
      g.fillStyle = tropic ? 'rgba(70,105,60,0.55)' : 'rgba(62,88,62,0.55)';
      g.beginPath();
      if (tropic) { g.arc(px, py, s * 0.6, 0, Math.PI * 2); }
      else { g.moveTo(px, py - s); g.lineTo(px + s * 0.55, py + s * 0.4); g.lineTo(px - s * 0.55, py + s * 0.4); g.closePath(); }
      g.fill();
    }
    // 砂丘
    g.strokeStyle = 'rgba(150,110,60,0.35)'; g.lineWidth = 1.1 * S / 24;
    for (let k = 0; k < 4000; k++) {
      const x = R() * GEO.W, y = R() * GEO.H;
      const c = cell(x, y);
      if (c < 0 || !geo.land[c] || geo.cost[c] < 1.5 || geo.mtn[c]) continue;
      if (R() > 0.5) continue;
      const px = x * S, py = y * S, s = (0.18 + R() * 0.1) * S;
      g.beginPath(); g.arc(px, py + s, s, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    }
    g.restore();
    // 山：多角形の中に格子状に散らす
    const peaks = [];
    for (const m of SH.mountains) {
      const p = m.p;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
      // 大陸の山脈は大きめ・まばらに（引いて見たときに毛虫のように見えないように）
      const size = m.jp ? (m.h === 3 ? 0.62 : m.h === 2 ? 0.48 : 0.34) : (m.h === 3 ? 0.9 : m.h === 2 ? 0.66 : 0.42);
      const step = size * (m.jp ? 0.75 : 1.25);
      for (let y = y0; y <= y1; y += step * (m.jp ? 0.6 : 0.72)) for (let x = x0; x <= x1; x += step) {
        const jx = x + (R() - 0.5) * step * 0.7, jy = y + (R() - 0.5) * step * 0.4;
        if (!GEO.inside(p, jx, jy)) continue;
        peaks.push([jx, jy, size * (0.75 + R() * 0.45), m.h]);
      }
    }
    peaks.sort((a, b) => a[1] - b[1]);
    for (const [x, y, s, h] of peaks) MG.peak(g, x * S, y * S, s * S, h);
    // 富士山（目印）
    const f = GEO.jxy(138.73, 35.36);
    MG.peak(g, f[0] * S, f[1] * S, 0.95 * S, 4);
  };

  // 山の記号（左が明るく右が陰）
  MG.peak = function (g, x, y, s, h) {
    const hw = s * (h === 1 ? 0.62 : 0.5), ht = s * (h === 1 ? 0.45 : h === 4 ? 0.85 : 0.75);
    if (h === 1) {
      g.beginPath(); g.moveTo(x - hw, y); g.quadraticCurveTo(x, y - ht * 1.6, x + hw, y);
      g.fillStyle = 'rgba(176,150,110,0.85)'; g.fill();
      g.strokeStyle = 'rgba(70,55,40,0.55)'; g.lineWidth = Math.max(0.6, s * 0.06); g.stroke();
      return;
    }
    g.beginPath(); g.moveTo(x - hw, y); g.lineTo(x - hw * 0.05, y - ht); g.lineTo(x + hw, y); g.closePath();
    g.fillStyle = h === 4 ? '#9a8f88' : 'rgba(150,122,88,0.95)'; g.fill();
    g.beginPath(); g.moveTo(x - hw * 0.05, y - ht); g.lineTo(x + hw, y); g.lineTo(x + hw * 0.15, y); g.closePath();
    g.fillStyle = 'rgba(80,60,45,0.45)'; g.fill();
    if (h >= 3) {
      g.beginPath(); g.moveTo(x - hw * 0.05, y - ht); g.lineTo(x - hw * 0.32, y - ht * 0.62); g.lineTo(x - hw * 0.1, y - ht * 0.7); g.lineTo(x + hw * 0.12, y - ht * 0.58); g.lineTo(x + hw * 0.3, y - ht * 0.66); g.closePath();
      g.fillStyle = 'rgba(250,250,245,0.92)'; g.fill();
    }
    g.beginPath(); g.moveTo(x - hw, y); g.lineTo(x - hw * 0.05, y - ht); g.lineTo(x + hw, y);
    g.strokeStyle = 'rgba(60,45,35,0.75)'; g.lineWidth = Math.max(0.7, s * 0.06); g.stroke();
  };

  // 経緯線：10度ごと。日本の拡大部分（レンズ）では引かない
  MG.graticule = function (g, S) {
    g.save();
    g.strokeStyle = 'rgba(40,60,70,0.12)'; g.lineWidth = 1;
    const lc = GEO.xy(GEO.LENS.toLon, GEO.LENS.toLat);
    const rx = 15 * GEO.KX, ry = 17;
    const inLens = (x, y) => ((x - lc[0]) / rx) ** 2 + ((y - lc[1]) / ry) ** 2 < 1;
    for (let lon = -20; lon <= 170; lon += 10) {
      g.beginPath();
      let pen = false;
      for (let lat = 67; lat >= -12; lat -= 0.5) {
        const q = GEO.xy(lon, lat);
        if (inLens(q[0], q[1])) { pen = false; continue; }
        if (!pen) { g.moveTo(q[0] * S, q[1] * S); pen = true; } else g.lineTo(q[0] * S, q[1] * S);
      }
      g.stroke();
    }
    for (let lat = 60; lat >= -10; lat -= 10) {
      g.beginPath();
      let pen = false;
      for (let lon = -20; lon <= 172; lon += 0.5) {
        const q = GEO.xy(lon, lat);
        if (inLens(q[0], q[1])) { pen = false; continue; }
        if (!pen) { g.moveTo(q[0] * S, q[1] * S); pen = true; } else g.lineTo(q[0] * S, q[1] * S);
      }
      g.stroke();
    }
    // 拡大図の囲み（点線の楕円）
    g.setLineDash([6 * S / 24, 6 * S / 24]);
    g.strokeStyle = 'rgba(120,40,30,0.28)'; g.lineWidth = 2 * S / 24;
    g.beginPath(); g.ellipse(lc[0] * S, lc[1] * S, rx * S, ry * S, 0, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    g.restore();
  };

  // 海の名前・方位図などの飾り
  MG.decor = function (g, S) {
    const seaName = (t, lon, lat, size, ls) => {
      const q = GEO.xy(lon, lat);
      g.save();
      g.font = `italic ${size * S / 24}px "Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif`;
      g.fillStyle = 'rgba(30,55,62,0.55)'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const sp = (ls || 0.3) * size * S / 24;
      let w = 0; for (const ch of t) w += g.measureText(ch).width + sp;
      let x = q[0] * S - w / 2;
      for (const ch of t) { const cw = g.measureText(ch).width; g.fillText(ch, x + cw / 2, q[1] * S); x += cw + sp; }
      g.restore();
    };
    seaName('대서양', -16, 45, 34, 0.8);
    seaName('지중해', 17, 35.2, 22, 0.6);
    seaName('흑해', 34, 43.4, 16, 0.4);
    seaName('카스피해', 50.7, 41.3, 14, 0.2);
    seaName('홍해', 38.6, 20.2, 12, 0.2);
    seaName('아라비아해', 63, 14, 26, 0.6);
    seaName('벵골만', 88.5, 13, 22, 0.5);
    seaName('인도양', 78, -5, 40, 1.0);
    seaName('남중국해', 114, 15.5, 22, 0.5);
    seaName('동중국해', 125.5, 29.5, 16, 0.4);
    seaName('태평양', 163, 18, 40, 1.0);
    seaName('기니만', 0, 1.5, 18, 0.4);
    seaName('북해', 3.5, 56, 16, 0.4);
    seaName('발트해', 19.5, 57.4, 13, 0.2);
    // 方位図
    MG.rose(g, GEO.xy(-12, 33), S, 2.2);
    MG.rose(g, GEO.xy(97, -6), S, 2.6);
    MG.rose(g, GEO.xy(165, 31), S, 2.4);
  };
  // 方位図（16方位の星形）
  MG.rose = function (g, q, S, ru) {
    const r = ru * S;
    g.save();
    g.translate(q[0] * S, q[1] * S);
    g.strokeStyle = 'rgba(60,50,35,0.45)'; g.lineWidth = 1.2 * S / 24;
    g.beginPath(); g.arc(0, 0, r * 0.8, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.7, 0, Math.PI * 2); g.stroke();
    for (let pass = 2; pass >= 0; pass--) {
      for (let k = 0; k < 16; k++) {
        const kind = k % 4 === 0 ? 0 : k % 2 === 0 ? 1 : 2;
        if (kind !== pass) continue;
        const a = k * Math.PI / 8 - Math.PI / 2;
        const len = kind === 0 ? r : kind === 1 ? r * 0.62 : r * 0.42;
        const wd = len * 0.14;
        const tx = Math.cos(a) * len, ty = Math.sin(a) * len;
        const nx = Math.cos(a + Math.PI / 2) * wd, ny = Math.sin(a + Math.PI / 2) * wd;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(nx, ny); g.lineTo(tx, ty); g.closePath();
        g.fillStyle = kind === 0 ? 'rgba(150,50,40,0.7)' : 'rgba(200,170,110,0.75)'; g.fill();
        g.beginPath(); g.moveTo(0, 0); g.lineTo(-nx, -ny); g.lineTo(tx, ty); g.closePath();
        g.fillStyle = kind === 0 ? 'rgba(240,228,200,0.85)' : 'rgba(90,70,45,0.6)'; g.fill();
        g.strokeStyle = 'rgba(60,45,30,0.6)'; g.lineWidth = 0.8 * S / 24;
        g.beginPath(); g.moveTo(nx, ny); g.lineTo(tx, ty); g.lineTo(-nx, -ny); g.stroke();
      }
    }
    g.fillStyle = 'rgba(60,40,30,0.75)';
    g.font = `bold ${r * 0.28}px "Yu Mincho","Hiragino Mincho ProN",serif`;
    g.textAlign = 'center'; g.textBaseline = 'bottom';
    g.fillText('북', 0, -r * 1.02);
    g.restore();
  };

  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  MG.hex = hex;
})(typeof window !== 'undefined' ? window : globalThis);
