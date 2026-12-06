// LUMEN REEL Beyond — 絵の部品（すべてコードで描く。外部の画像は使わない）
// 真鍮・木・石・ガラスでできた、あたたかいスチームパンクの灯台と、夜の海。
// どの関数も「中心・大きさ」を受け取って描くだけで、ゲームの状態は持たない。
(function (root) {
  'use strict';
  const A = root.ART = {};
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  A.lerp = lerp; A.clamp = clamp;

  // ---------- 色 ----------
  A.C = {
    ink: '#070d1c', navy: '#0b1830', navy2: '#122546', indigo: '#1b2152',
    brassL: '#f6dc98', brass: '#d0a04a', brassM: '#a77a30', brassD: '#6c4a1c', brassK: '#3e2a10',
    copper: '#c4703e', copperD: '#7c3f20', patina: '#5fae9c', patinaD: '#2f6f66',
    woodL: '#8a5a34', wood: '#653d22', woodD: '#3d2414',
    stoneL: '#f1e8d4', stone: '#d6c9ad', stoneD: '#9b8c70', stoneK: '#5d5444',
    brick: '#b6503e', brickD: '#7a2f25',
    light: '#ffe6a6', gold: '#ffc94d', hot: '#fff6da', cream: '#f6ecd6', parch: '#efe0bd',
    lens: '#9fe3ff', lensD: '#3f8fc8', ember: '#8dffb4', emberD: '#2fae74',
    red: '#ff5a3c', warn: '#ff7a45', good: '#9ff0b0',
    lane: ['#7fe2d2', '#ffd36a', '#c9aaff'],
  };
  const C = A.C;
  A.mix = function (c1, c2, t) {
    const p = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    const a = p(c1), b = p(c2);
    return 'rgb(' + [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], clamp(t, 0, 1)))).join(',') + ')';
  };
  A.rgba = function (hex, a) {
    return 'rgba(' + parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16) + ',' + a + ')';
  };

  // ---------- 文字 ----------
  A.FONT = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic","Hiragino Maru Gothic ProN","Zen Maru Gothic","BIZ UDPGothic","Yu Gothic UI","Meiryo","Segoe UI","Noto Sans JP","Noto Sans CJK JP",system-ui,sans-serif';
  A.SERIF = '"Noto Serif KR","AppleMyungjo","Palatino Linotype","Book Antiqua",Palatino,"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Noto Serif CJK JP",Georgia,serif';
  A.font = function (g, size, weight, serif) { g.font = (weight || 700) + ' ' + Math.max(1, size).toFixed(1) + 'px ' + (serif ? A.SERIF : A.FONT); };
  A.measure = function (g, s, size, weight, serif) { A.font(g, size, weight, serif); return g.measureText(s).width; };
  // 幅に収まる文字の大きさ
  A.fit = function (g, s, maxW, size, minSize, weight, serif) {
    let sz = size;
    while (sz > (minSize || 9) && A.measure(g, s, sz, weight, serif) > maxW) sz -= 0.5;
    return sz;
  };
  A.text = function (g, s, x, y, size, color, align, weight, o) {
    o = o || {};
    let sz = size;
    if (o.maxW) sz = A.fit(g, s, o.maxW, size, o.min || size * 0.6, weight, o.serif);
    A.font(g, sz, weight, o.serif);
    g.textAlign = align || 'center'; g.textBaseline = 'middle';
    if (o.stroke) { g.lineWidth = o.sw || Math.max(3, sz * 0.2); g.strokeStyle = o.stroke; g.lineJoin = 'round'; g.strokeText(s, x, y); }
    if (o.glow) { g.save(); g.shadowColor = o.glow; g.shadowBlur = o.blur || sz * 0.6; g.fillStyle = color; g.fillText(s, x, y); g.restore(); }
    g.fillStyle = color || '#fff'; g.fillText(s, x, y);
    return sz;
  };
  const NOHEAD = '。、，．）」』！？・…ー〜ぁぃぅぇぉっゃゅょァィゥェォッャュョ：；';
  // 折り返し（日本語は一文字ずつ・行頭禁則、英語は単語ごと）
  A.wrap = function (g, s, maxW, size, weight) {
    A.font(g, size, weight || 500);
    const out = [];
    for (const para of String(s).split('\n')) {
      const latin = !/[　-鿿＀-￯]/.test(para);
      if (latin) {
        let line = '';
        for (const word of para.split(' ')) {
          const tryL = line ? line + ' ' + word : word;
          if (line && g.measureText(tryL).width > maxW) { out.push(line); line = word; } else line = tryL;
        }
        out.push(line);
      } else {
        let line = '';
        for (const ch of para) {
          if (line && g.measureText(line + ch).width > maxW && NOHEAD.indexOf(ch) < 0) { out.push(line); line = ch; }
          else line += ch;
        }
        out.push(line);
      }
    }
    return out;
  };
  A.para = function (g, s, x, y, maxW, size, color, lh, o) {
    o = o || {};
    const lines = A.wrap(g, s, maxW, size, o.weight || 500);
    const shown = o.maxLines ? lines.slice(0, o.maxLines) : lines;
    if (o.maxLines && lines.length > o.maxLines) shown[shown.length - 1] = shown[shown.length - 1].replace(/.$/, '…');
    A.font(g, size, o.weight || 500);
    g.textAlign = o.align || 'left'; g.textBaseline = 'middle'; g.fillStyle = color;
    shown.forEach((ln, i) => g.fillText(ln, x, y + i * (lh || size * 1.45)));
    return { lines: shown.length, h: shown.length * (lh || size * 1.45), all: lines.length };
  };
  // 指定の高さに収まるよう、文字を小さくして折り返す
  A.paraFit = function (g, s, x, y, maxW, maxH, size, minSize, color, o) {
    let sz = size, r;
    for (;;) {
      const lines = A.wrap(g, s, maxW, sz, (o && o.weight) || 500);
      if (lines.length * sz * 1.4 <= maxH || sz <= minSize) break;
      sz -= 0.5;
    }
    const maxLines = Math.max(1, Math.floor(maxH / (sz * 1.4)));
    r = A.para(g, s, x, y + sz * 0.7, maxW, sz, color, sz * 1.4, Object.assign({ maxLines: maxLines }, o));
    return r;
  };

  // ---------- 形 ----------
  A.rr = function (g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  };
  function srand(seed) { let s = seed | 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  A.srand = srand;

  // ---------- 素材 ----------
  A.brassGrad = function (g, x, y, w, h, horiz) {
    const gr = horiz ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, C.brassL); gr.addColorStop(0.35, C.brass); gr.addColorStop(0.62, C.brassM); gr.addColorStop(0.85, C.brass); gr.addColorStop(1, C.brassD);
    return gr;
  };
  A.rivet = function (g, x, y, r) {
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    gr.addColorStop(0, '#fff2c4'); gr.addColorStop(0.5, C.brass); gr.addColorStop(1, C.brassK);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  };
  // 真鍮の板（角丸）。tone: brass / dark / wood / copper / enamel
  A.plate = function (g, x, y, w, h, r, o) {
    o = o || {};
    const tone = o.tone || 'brass';
    A.rr(g, x, y, w, h, r);
    if (tone === 'brass') g.fillStyle = A.brassGrad(g, x, y, w, h);
    else if (tone === 'copper') { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#e9a074'); gr.addColorStop(0.5, C.copper); gr.addColorStop(1, C.copperD); g.fillStyle = gr; }
    else if (tone === 'wood') { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, C.woodL); gr.addColorStop(1, C.woodD); g.fillStyle = gr; }
    else if (tone === 'enamel') { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#1d3157'); gr.addColorStop(1, '#0c1730'); g.fillStyle = gr; }
    else { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#182642'); gr.addColorStop(1, '#0a1226'); g.fillStyle = gr; }
    g.fill();
    if (o.edge !== false) {
      g.lineWidth = o.lw || Math.max(1.5, Math.min(w, h) * 0.05);
      g.strokeStyle = tone === 'brass' ? C.brassD : tone === 'copper' ? C.copperD : A.brassGrad(g, x, y, w, h);
      g.stroke();
    }
    // 上のふちの照り
    if (o.shine !== false) {
      g.save(); A.rr(g, x, y, w, h, r); g.clip();
      g.fillStyle = 'rgba(255,255,255,' + (tone === 'brass' ? 0.22 : 0.07) + ')';
      g.fillRect(x, y, w, Math.max(1.5, h * 0.12));
      g.restore();
    }
    if (o.rivets) { const rr = Math.max(1.6, Math.min(w, h) * 0.06); const m = rr * 2.2; [[x + m, y + m], [x + w - m, y + m], [x + m, y + h - m], [x + w - m, y + h - m]].forEach(p => A.rivet(g, p[0], p[1], rr)); }
  };
  A.gear = function (g, x, y, r, teeth, rot, fill, hole) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.beginPath();
    const n = teeth || 10, ri = r * 0.8;
    for (let i = 0; i < n * 2; i++) {
      const a0 = (i / (n * 2)) * TAU, a1 = ((i + 1) / (n * 2)) * TAU, rr = i % 2 ? ri : r;
      g.arc(0, 0, rr, a0 + 0.04, a1 - 0.04);
    }
    g.closePath(); g.fillStyle = fill || C.brassM; g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.arc(0, 0, r * (hole || 0.3), 0, TAU); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, r * 0.62, 0, TAU); g.stroke();
    g.restore();
  };
  // 木目の板
  A.wood = function (g, x, y, w, h, seed, dark) {
    const gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, dark ? '#3a2414' : C.wood); gr.addColorStop(1, dark ? '#24150b' : C.woodD);
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    const rnd = srand(seed || 3);
    const plank = Math.max(26, Math.min(70, h / 3));
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let py = y; py < y + h; py += plank) {
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x, py, w, 1.5);
      g.fillStyle = 'rgba(255,220,170,0.05)'; g.fillRect(x, py + 1.5, w, 1);
      g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1;
      for (let k = 0; k < 4; k++) {
        const yy = py + plank * (0.2 + rnd() * 0.65), ph = rnd() * 6;
        g.beginPath();
        for (let xx = x; xx <= x + w; xx += 24) { const v = yy + Math.sin(xx * 0.013 + ph) * 2.2; if (xx === x) g.moveTo(xx, v); else g.lineTo(xx, v); }
        g.stroke();
      }
      const jx = x + rnd() * w;
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(jx, py, 1.5, plank);
    }
    g.restore();
  };
  // 夜のガラス越しの暗い面
  A.glassWell = function (g, x, y, w, h, r) {
    A.rr(g, x, y, w, h, r);
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#16284c'); gr.addColorStop(1, '#0a142c');
    g.fillStyle = gr; g.fill();
  };

  // ---------- 小さな絵記号 ----------
  A.coin = function (g, x, y, r) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    gr.addColorStop(0, '#fff1b8'); gr.addColorStop(0.45, '#f2c454'); gr.addColorStop(1, '#a8761e');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = '#7a5214'; g.lineWidth = Math.max(1, r * 0.14); g.stroke();
    g.strokeStyle = 'rgba(122,82,20,0.75)'; g.lineWidth = Math.max(1, r * 0.12);
    g.beginPath(); g.arc(x, y, r * 0.56, 0, TAU); g.stroke();
    g.fillStyle = '#8a5e18'; g.fillRect(x - r * 0.12, y - r * 0.32, r * 0.24, r * 0.64);
  };
  A.star = function (g, x, y, r, col) {
    g.fillStyle = col || '#fff3a8'; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); g.fill();
  };
  // 信頼のしるし：小さな灯り（ともっている／消えている）
  A.trust = function (g, x, y, s, on, t) {
    const k = s / 24;
    g.save(); g.translate(x, y);
    if (on) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(0, -2 * k, 1, 0, -2 * k, 14 * k); gr.addColorStop(0, 'rgba(255,190,110,0.55)'); gr.addColorStop(1, 'rgba(255,150,80,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, -2 * k, 14 * k, 0, TAU); g.fill(); g.restore();
    }
    // ハート形のガラス
    g.beginPath(); g.moveTo(0, 8 * k);
    g.bezierCurveTo(-11 * k, 0, -9 * k, -10 * k, 0, -5 * k); g.bezierCurveTo(9 * k, -10 * k, 11 * k, 0, 0, 8 * k);
    if (on) { const gr = g.createLinearGradient(0, -9 * k, 0, 8 * k); gr.addColorStop(0, '#ffb08a'); gr.addColorStop(1, '#e2443a'); g.fillStyle = gr; }
    else g.fillStyle = 'rgba(160,170,200,0.18)';
    g.fill();
    g.lineWidth = 1.4 * k; g.strokeStyle = on ? '#ffe1c0' : 'rgba(200,210,240,0.35)'; g.stroke();
    if (on) { g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-3.6 * k, -3.5 * k, 2 * k, 1.3 * k, -0.6, 0, TAU); g.fill(); }
    g.restore();
  };
  // ゼンマイ（巻き鍵）。frac は巻けている割合（0〜1）、state: 'on' / 'used' / 'off'
  A.springKey = function (g, x, y, r, state, frac, t) {
    g.save(); g.translate(x, y);
    const on = state === 'on' || state === 'used';
    const col = state === 'used' ? '#ffb870' : on ? C.gold : 'rgba(220,225,245,0.22)';
    // 渦巻き
    g.strokeStyle = col; g.lineWidth = Math.max(1.6, r * 0.2); g.lineCap = 'round';
    const turns = 2.3, end = TAU * turns * (frac == null ? 1 : frac);
    g.beginPath();
    for (let a = 0; a <= end + 0.001; a += 0.22) { const rr = r * (0.18 + 0.82 * a / (TAU * turns)); const px = Math.cos(a - 1.6) * rr, py = Math.sin(a - 1.6) * rr; if (a === 0) g.moveTo(px, py); else g.lineTo(px, py); }
    g.stroke();
    if (frac != null && frac < 1) {
      g.strokeStyle = 'rgba(220,225,245,0.2)'; g.beginPath();
      for (let a = end; a <= TAU * turns; a += 0.22) { const rr = r * (0.18 + 0.82 * a / (TAU * turns)); g.lineTo(Math.cos(a - 1.6) * rr, Math.sin(a - 1.6) * rr); }
      g.stroke();
    }
    // 鍵の柄
    if (on) { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r * 0.2, 0, TAU); g.fill(); }
    g.restore();
  };
  A.icon = function (g, kind, x, y, s, col, o) {
    o = o || {};
    g.save(); g.translate(x, y);
    g.strokeStyle = col || C.cream; g.fillStyle = col || C.cream; g.lineCap = 'round'; g.lineJoin = 'round';
    const k = s / 24; g.lineWidth = Math.max(1.6, 2.2 * k);
    if (kind === 'gear') {
      A.gear(g, 0, 0, 10 * k, 8, 0.2, col || C.cream, 0.38);
    } else if (kind === 'help') {
      g.beginPath(); g.arc(0, 0, 10 * k, 0, TAU); g.stroke();
      A.text(g, '?', 0, 1 * k, 14 * k, col || C.cream, 'center', 800);
    } else if (kind === 'sound' || kind === 'mute') {
      g.beginPath(); g.moveTo(-9 * k, -4 * k); g.lineTo(-4 * k, -4 * k); g.lineTo(2 * k, -9 * k); g.lineTo(2 * k, 9 * k); g.lineTo(-4 * k, 4 * k); g.lineTo(-9 * k, 4 * k); g.closePath(); g.fill();
      if (kind === 'sound') { g.beginPath(); g.arc(3 * k, 0, 6 * k, -0.8, 0.8); g.stroke(); g.beginPath(); g.arc(3 * k, 0, 10 * k, -0.8, 0.8); g.stroke(); }
      else { g.beginPath(); g.moveTo(6 * k, -5 * k); g.lineTo(12 * k, 5 * k); g.moveTo(12 * k, -5 * k); g.lineTo(6 * k, 5 * k); g.stroke(); }
    } else if (kind === 'chart') {
      for (let i = 0; i < 3; i++) { A.rr(g, (-10 + i * 7.5) * k, -10 * k, 5.5 * k, 20 * k, 1.5 * k); g.stroke(); g.fillRect((-10 + i * 7.5) * k, (-3 + (i % 2) * 3) * k, 5.5 * k, 4 * k); }
    } else if (kind === 'lock' || kind === 'unlock') {
      A.rr(g, -7 * k, -2 * k, 14 * k, 11 * k, 2 * k); g.fill();
      g.beginPath(); if (kind === 'lock') g.arc(0, -3 * k, 5 * k, Math.PI, 0); else g.arc(0, -5 * k, 5 * k, Math.PI, -0.2); g.stroke();
      g.fillStyle = o.hole || 'rgba(0,0,0,0.5)'; g.beginPath(); g.arc(0, 3 * k, 1.8 * k, 0, TAU); g.fill();
    } else if (kind === 'up' || kind === 'down') {
      const d = kind === 'up' ? -1 : 1;
      g.beginPath(); g.moveTo(-9 * k, -d * 4 * k); g.lineTo(0, d * 5 * k); g.lineTo(9 * k, -d * 4 * k); g.closePath(); g.fill();
    } else if (kind === 'check') {
      g.lineWidth = Math.max(2, 3 * k); g.beginPath(); g.moveTo(-7 * k, 0); g.lineTo(-2 * k, 6 * k); g.lineTo(8 * k, -6 * k); g.stroke();
    } else if (kind === 'warn') {
      g.beginPath(); g.moveTo(0, -10 * k); g.lineTo(10 * k, 8 * k); g.lineTo(-10 * k, 8 * k); g.closePath(); g.fill();
      g.fillStyle = o.ink || '#2a0c06'; g.fillRect(-1.3 * k, -4 * k, 2.6 * k, 7 * k); g.fillRect(-1.3 * k, 4.6 * k, 2.6 * k, 2.2 * k);
    } else if (kind === 'swirl') {
      g.beginPath(); for (let a = 0; a < TAU * 1.7; a += 0.25) { const rr = 2 * k + a * 1.6 * k; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.75); } g.stroke();
    } else if (kind === 'ship') {
      g.beginPath(); g.moveTo(-11 * k, 2 * k); g.lineTo(11 * k, 2 * k); g.lineTo(7 * k, 8 * k); g.lineTo(-8 * k, 8 * k); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(1 * k, 0); g.lineTo(1 * k, -11 * k); g.lineTo(9 * k, -1 * k); g.closePath(); g.fill();
    } else if (kind === 'undo') {
      g.beginPath(); g.arc(1 * k, 1 * k, 8 * k, -2.6, 1.6); g.stroke();
      g.beginPath(); g.moveTo(-9 * k, -6 * k); g.lineTo(-6 * k, 0); g.lineTo(-1 * k, -5 * k); g.closePath(); g.fill();
    } else if (kind === 'redo') {
      g.save(); g.scale(-1, 1);
      g.beginPath(); g.arc(1 * k, 1 * k, 8 * k, -2.6, 1.6); g.stroke();
      g.beginPath(); g.moveTo(-9 * k, -6 * k); g.lineTo(-6 * k, 0); g.lineTo(-1 * k, -5 * k); g.closePath(); g.fill();
      g.restore();
    } else if (kind === 'beam') {
      g.beginPath(); g.arc(-6 * k, 0, 4 * k, 0, TAU); g.fill();
      g.lineWidth = Math.max(1.4, 1.8 * k);
      for (const d of [-5, 0, 5]) { g.beginPath(); g.moveTo(-1 * k, d * k * 0.7); g.lineTo(10 * k, d * k); g.stroke(); }
    } else if (kind === 'swap') {
      g.beginPath(); g.moveTo(-9 * k, -4 * k); g.lineTo(8 * k, -4 * k); g.moveTo(4 * k, -8 * k); g.lineTo(9 * k, -4 * k); g.lineTo(4 * k, 0); g.stroke();
      g.beginPath(); g.moveTo(9 * k, 4 * k); g.lineTo(-8 * k, 4 * k); g.moveTo(-4 * k, 0); g.lineTo(-9 * k, 4 * k); g.lineTo(-4 * k, 8 * k); g.stroke();
    } else if (kind === 'remove') {
      g.beginPath(); g.moveTo(-7 * k, -7 * k); g.lineTo(7 * k, 7 * k); g.moveTo(7 * k, -7 * k); g.lineTo(-7 * k, 7 * k); g.stroke();
    } else if (kind === 'reroll') {
      g.beginPath(); g.arc(0, 0, 8 * k, 0.4, 5.2); g.stroke();
      g.beginPath(); g.moveTo(9 * k, -6 * k); g.lineTo(9 * k, 2 * k); g.lineTo(2 * k, -1 * k); g.closePath(); g.fill();
    } else if (kind === 'wick') {
      g.beginPath(); g.moveTo(0, -10 * k); g.bezierCurveTo(7 * k, -3 * k, 6 * k, 6 * k, 0, 7 * k); g.bezierCurveTo(-6 * k, 6 * k, -7 * k, -3 * k, 0, -10 * k); g.fill();
      g.fillRect(-1.5 * k, 6 * k, 3 * k, 5 * k);
    } else if (kind === 'close') {
      g.beginPath(); g.moveTo(-7 * k, -7 * k); g.lineTo(7 * k, 7 * k); g.moveTo(7 * k, -7 * k); g.lineTo(-7 * k, 7 * k); g.stroke();
    } else if (kind === 'globe') {
      g.beginPath(); g.arc(0, 0, 9 * k, 0, TAU); g.stroke();
      g.beginPath(); g.ellipse(0, 0, 4 * k, 9 * k, 0, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(-9 * k, 0); g.lineTo(9 * k, 0); g.stroke();
    } else if (kind === 'home') {
      g.beginPath(); g.moveTo(-9 * k, 0); g.lineTo(0, -9 * k); g.lineTo(9 * k, 0); g.stroke();
      g.strokeRect(-6 * k, 0, 12 * k, 9 * k);
    }
    g.restore();
  };
  // 海路のしるし（I・II・III の宝石）
  A.laneGem = function (g, x, y, r, l, glow) {
    const col = C.lane[l];
    if (glow > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 1, x, y, r * 3); gr.addColorStop(0, A.rgba(col, 0.6 * glow)); gr.addColorStop(1, A.rgba(col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 3, 0, TAU); g.fill(); g.restore(); }
    g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.86, y); g.lineTo(x, y + r); g.lineTo(x - r * 0.86, y); g.closePath();
    const gr = g.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, col); gr.addColorStop(1, A.mix(col, '#000000', 0.45));
    g.fillStyle = gr; g.fill(); g.lineWidth = Math.max(1, r * 0.18); g.strokeStyle = C.brassD; g.stroke();
  };
  A.ROMAN = ['I', 'II', 'III', 'IV'];

  // ---------- ボタン ----------
  // kind: 'primary'（大きな主ボタン）/ 'brass' / 'dark' / 'ghost'
  A.button = function (g, x, y, w, h, o) {
    o = o || {};
    const kind = o.kind || 'dark', st = o.state || {};
    const r = o.r != null ? o.r : Math.min(h * 0.28, 14);
    const press = st.press && !o.disabled ? 1 : 0;
    g.save();
    if (o.disabled) g.globalAlpha = 0.42;
    const yy = y + press * 1.5;
    if (kind === 'primary') {
      // 真鍮の枠に、灯りのともったガラス
      const pulse = o.pulse ? 0.5 + 0.5 * Math.sin((o.t || 0) * 3.2) : 0;
      if (!o.disabled) {
        g.save(); g.globalCompositeOperation = 'lighter';
        const gr = g.createRadialGradient(x + w / 2, yy + h / 2, h * 0.2, x + w / 2, yy + h / 2, Math.max(w, h) * 0.75);
        gr.addColorStop(0, 'rgba(255,190,90,' + (0.22 + pulse * 0.18) + ')'); gr.addColorStop(1, 'rgba(255,170,60,0)');
        g.fillStyle = gr; g.fillRect(x - w * 0.3, yy - h * 0.6, w * 1.6, h * 2.2); g.restore();
      }
      A.rr(g, x, yy, w, h, r); g.fillStyle = A.brassGrad(g, x, yy, w, h); g.fill();
      g.lineWidth = 2; g.strokeStyle = C.brassK; g.stroke();
      const ins = Math.max(4, h * 0.09);
      A.rr(g, x + ins, yy + ins, w - ins * 2, h - ins * 2, Math.max(4, r - ins * 0.6));
      const tone = o.tone || 'gold';
      const gr = g.createLinearGradient(0, yy + ins, 0, yy + h - ins);
      if (tone === 'copper') { gr.addColorStop(0, '#ffb98a'); gr.addColorStop(1, '#c0582c'); }
      else if (tone === 'teal') { gr.addColorStop(0, st.hover ? '#d6fff6' : '#b4f4e8'); gr.addColorStop(0.55, '#62c9bb'); gr.addColorStop(1, '#2c7f78'); }
      else if (tone === 'calm') { gr.addColorStop(0, '#5b6a8c'); gr.addColorStop(1, '#2e3656'); }
      else { gr.addColorStop(0, st.hover ? '#fff0b8' : '#ffe196'); gr.addColorStop(0.55, '#ffbf4a'); gr.addColorStop(1, '#e48a26'); }
      g.fillStyle = gr; g.fill();
      g.save(); g.clip();
      g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.ellipse(x + w * 0.5, yy + ins, w * 0.46, h * 0.22, 0, 0, TAU); g.fill();
      if (pulse) { g.fillStyle = 'rgba(255,255,230,' + pulse * 0.18 + ')'; g.fillRect(x, yy, w, h); }
      g.restore();
      g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,248,220,0.7)'; g.stroke();
      // 四隅のびょう
      const rv = Math.max(1.8, h * 0.035);
      [[x + ins * 0.5, yy + ins * 0.5], [x + w - ins * 0.5, yy + ins * 0.5], [x + ins * 0.5, yy + h - ins * 0.5], [x + w - ins * 0.5, yy + h - ins * 0.5]].forEach(p => A.rivet(g, p[0], p[1], rv));
    } else if (kind === 'key') {
      A.rr(g, x, yy, w, h, r);
      const gr = g.createLinearGradient(0, yy, 0, yy + h);
      gr.addColorStop(0, st.hover ? '#7a5a2a' : '#6a4c22'); gr.addColorStop(0.5, '#4a3214'); gr.addColorStop(1, '#2c1c0a');
      g.fillStyle = gr; g.fill();
      g.lineWidth = 1.6; g.strokeStyle = A.brassGrad(g, x, yy, w, h); g.stroke();
      g.save(); A.rr(g, x, yy, w, h, r); g.clip(); g.fillStyle = 'rgba(255,230,170,0.12)'; g.fillRect(x, yy, w, h * 0.35); g.restore();
      o.fg = o.fg || (o.disabled ? '#c9a868' : '#ffd36a');
    } else if (kind === 'brass') {
      A.plate(g, x, yy, w, h, r, { tone: o.active ? 'copper' : 'brass', lw: 1.5 });
      if (st.hover && !o.disabled) { A.rr(g, x, yy, w, h, r); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill(); }
    } else if (kind === 'ghost') {
      A.rr(g, x, yy, w, h, r); g.fillStyle = st.hover ? 'rgba(255,240,200,0.12)' : 'rgba(255,240,200,0.04)'; g.fill();
      g.lineWidth = 1.2; g.strokeStyle = 'rgba(214,170,90,0.55)'; g.stroke();
    } else {
      A.rr(g, x, yy, w, h, r);
      const gr = g.createLinearGradient(0, yy, 0, yy + h);
      if (o.active) { gr.addColorStop(0, '#ffe39a'); gr.addColorStop(1, '#d99a36'); }
      else { gr.addColorStop(0, st.hover ? '#2f4170' : '#22325a'); gr.addColorStop(1, st.hover ? '#1b2850' : '#121c3a'); }
      g.fillStyle = gr; g.fill();
      g.lineWidth = 1.6; g.strokeStyle = o.active ? '#fff3c4' : A.brassGrad(g, x, yy, w, h); g.stroke();
      g.save(); A.rr(g, x, yy, w, h, r); g.clip(); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x, yy, w, h * 0.45); g.restore();
    }
    // 文字とアイコン
    const dark = (kind === 'primary' && o.tone !== 'calm') || kind === 'brass' || o.active;
    const fg = o.fg || (dark ? '#3a2206' : C.cream);
    const sz = o.size || Math.min(18, h * 0.42);
    let cx = x + w / 2;
    const cy = yy + h / 2;
    if (o.icon && o.label) {
      const iw = sz * 1.1, tw = A.measure(g, o.label, sz, 800, o.serif);
      const total = Math.min(w - 12, iw + 6 + tw);
      const ix = cx - total / 2 + iw / 2;
      A.icon(g, o.icon, ix, cy + (o.sub ? -sz * 0.4 : 0), iw, fg);
      A.text(g, o.label, ix + iw / 2 + 6, cy + (o.sub ? -sz * 0.4 : 0) + 1, sz, fg, 'left', 800, { maxW: w - iw - 20, serif: o.serif });
    } else if (o.icon && o.sub) {
      A.icon(g, o.icon, cx, cy - h * 0.13, o.iconSize || Math.min(w, h) * 0.42, fg);
      A.text(g, o.sub, cx, cy + h * 0.27, Math.max(10, sz * 0.78), dark ? 'rgba(58,34,6,0.85)' : 'rgba(246,236,214,0.85)', 'center', 700, { maxW: w - 8, min: 9 });
      g.restore(); return;
    } else if (o.icon) {
      A.icon(g, o.icon, cx, cy, o.iconSize || Math.min(w, h) * 0.5, fg);
    } else if (o.label) {
      A.text(g, o.label, cx, cy + (o.sub ? -sz * 0.42 : 1), sz, fg, 'center', 800, { maxW: w - 14, serif: o.serif, min: 10 });
    }
    if (o.sub) A.text(g, o.sub, cx, cy + sz * 0.55 + 3, Math.max(10, sz * (o.subK || 0.6)), dark ? 'rgba(58,34,6,0.78)' : 'rgba(246,236,214,0.72)', 'center', 700, { maxW: w - 12, min: 9 });
    g.restore();
  };

  // 枠つきの暗い板（あそびかた・夜明けなど）
  A.panel = function (g, x, y, w, h, o) {
    o = o || {};
    const r = o.r || Math.min(18, Math.min(w, h) * 0.08);
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 24; g.shadowOffsetY = 6;
    A.rr(g, x, y, w, h, r);
    const gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, o.warm ? 'rgba(46,32,22,0.96)' : 'rgba(16,28,56,0.95)'); gr.addColorStop(1, o.warm ? 'rgba(28,18,12,0.96)' : 'rgba(8,14,32,0.95)');
    g.fillStyle = gr; g.fill(); g.restore();
    g.lineWidth = 2.5; g.strokeStyle = A.brassGrad(g, x, y, w, h); A.rr(g, x, y, w, h, r); g.stroke();
    g.lineWidth = 1; g.strokeStyle = 'rgba(255,230,170,0.18)'; A.rr(g, x + 5, y + 5, w - 10, h - 10, Math.max(2, r - 4)); g.stroke();
    // 四隅の飾り
    const k = Math.min(16, Math.min(w, h) * 0.08);
    [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([px, py, sx, sy]) => {
      g.save(); g.translate(px + sx * 3, py + sy * 3); g.scale(sx, sy);
      g.fillStyle = A.brassGrad(g, 0, 0, k, k); g.beginPath(); g.moveTo(0, 0); g.lineTo(k, 0); g.quadraticCurveTo(k * 0.35, k * 0.35, 0, k); g.closePath(); g.fill();
      A.rivet(g, k * 0.28, k * 0.28, Math.max(1.5, k * 0.12));
      g.restore();
    });
  };

  // ---------- 光学部品 ----------
  function flameShape(g, h, w, t, ph) {
    const f = 1 + Math.sin(t * 9 + ph) * 0.05, s2 = Math.sin(t * 6.3 + ph) * 0.06;
    g.beginPath(); g.moveTo(w * s2, -h * f);
    g.bezierCurveTo(w * 0.75, -h * 0.35, w, h * 0.18, 0, h * 0.42);
    g.bezierCurveTo(-w, h * 0.18, -w * 0.75, -h * 0.3, -w * 0.15, -h * 0.55);
    g.quadraticCurveTo(-w * 0.05, -h * 0.82, w * s2, -h * f);
    g.closePath();
  }
  A.flame = function (g, x, y, h, t, ph, palette) {
    const p = palette || ['#ff6a2a', '#ffb43a', '#fff3c0'];
    g.save(); g.translate(x, y);
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr0 = g.createRadialGradient(0, -h * 0.2, 1, 0, -h * 0.2, h * 1.3);
    gr0.addColorStop(0, A.rgba(p[1].length === 7 ? p[1] : '#ffb43a', 0.35)); gr0.addColorStop(1, 'rgba(255,150,60,0)');
    g.fillStyle = gr0; g.beginPath(); g.arc(0, -h * 0.2, h * 1.3, 0, TAU); g.fill(); g.restore();
    flameShape(g, h, h * 0.42, t, ph || 0);
    const gr = g.createLinearGradient(0, -h, 0, h * 0.4); gr.addColorStop(0, p[1]); gr.addColorStop(1, p[0]);
    g.fillStyle = gr; g.fill();
    g.save(); g.translate(0, h * 0.12); g.scale(0.62, 0.62); flameShape(g, h, h * 0.42, t, (ph || 0) + 1.3); g.fillStyle = p[1]; g.fill(); g.restore();
    g.save(); g.translate(0, h * 0.24); g.scale(0.32, 0.34); flameShape(g, h, h * 0.42, t, (ph || 0) + 2.1); g.fillStyle = p[2]; g.fill(); g.restore();
    g.restore();
  };
  function badge(g, s, str, col, x, y) {
    const fs = Math.max(10.5, s * 0.2);
    A.font(g, fs, 800);
    const tw = g.measureText(str).width;
    const w = tw + fs * 0.7, h = fs * 1.28;
    const bx = x - w, by = y - h;
    A.rr(g, bx, by, w, h, h * 0.4); g.fillStyle = 'rgba(6,10,24,0.88)'; g.fill();
    g.lineWidth = 1; g.strokeStyle = A.rgba(col.length === 7 ? col : '#ffe6a6', 0.55); g.stroke();
    A.text(g, str, bx + w / 2, by + h / 2 + 0.5, fs, col, 'center', 800);
  }
  // 部品の絵（中心 0,0、s は一辺）
  const PART = {
    blank(g, s) {
      g.save(); g.globalAlpha = 0.55;
      g.strokeStyle = 'rgba(190,220,255,0.28)'; g.lineWidth = Math.max(1, s * 0.022);
      A.rr(g, -s * 0.24, -s * 0.3, s * 0.48, s * 0.6, s * 0.06); g.stroke();
      g.strokeStyle = 'rgba(220,240,255,0.35)'; g.lineWidth = Math.max(1, s * 0.03);
      g.beginPath(); g.moveTo(-s * 0.12, s * 0.16); g.lineTo(s * 0.08, -s * 0.18); g.stroke();
      g.beginPath(); g.moveTo(-s * 0.02, s * 0.2); g.lineTo(s * 0.12, -s * 0.04); g.stroke();
      g.restore();
    },
    flame(g, s, cell, t) {
      // 真鍮の火皿
      const by = s * 0.2;
      g.fillStyle = A.brassGrad(g, -s * 0.22, by, s * 0.44, s * 0.14);
      g.beginPath(); g.moveTo(-s * 0.24, by); g.quadraticCurveTo(0, by + s * 0.26, s * 0.24, by); g.closePath(); g.fill();
      g.fillStyle = C.brassL; g.beginPath(); g.ellipse(0, by, s * 0.25, s * 0.045, 0, 0, TAU); g.fill();
      g.fillStyle = C.brassD; g.fillRect(-s * 0.05, by + s * 0.1, s * 0.1, s * 0.08);
      A.flame(g, 0, by - s * 0.04, s * (0.27 + cell.lv * 0.045), t, cell.lv);
      badge(g, s, '+' + cell.lv, C.light, s * 0.5, s * 0.5);
    },
    ember(g, s, cell, t) {
      // 素焼きの小皿と、育つ緑の火
      const by = s * 0.2, k = Math.min(cell.n || 1, 9);
      g.fillStyle = '#a5643e'; g.beginPath(); g.moveTo(-s * 0.2, by); g.quadraticCurveTo(0, by + s * 0.2, s * 0.2, by); g.closePath(); g.fill();
      g.fillStyle = '#d18a5a'; g.beginPath(); g.ellipse(0, by, s * 0.21, s * 0.04, 0, 0, TAU); g.fill();
      A.flame(g, 0, by - s * 0.03, s * (0.17 + k * 0.024), t, 2.2, ['#1f9e6a', '#6dffaa', '#effff0']);
      for (let i = 0; i < Math.min(3, Math.ceil(k / 3)); i++) {
        const ph = (t * 0.8 + i * 0.37) % 1;
        g.fillStyle = 'rgba(170,255,200,' + (1 - ph) * 0.8 + ')';
        g.beginPath(); g.arc(Math.sin(i * 2.3 + t * 2) * s * 0.12, by - s * 0.1 - ph * s * 0.38, s * 0.018, 0, TAU); g.fill();
      }
      badge(g, s, '+' + cell.n, '#b6ffc8', s * 0.5, s * 0.5);
    },
    lens(g, s, cell) {
      // 灯台のフレネルレンズ
      const r = s * 0.29;
      g.save(); g.translate(-s * 0.02, -s * 0.03);
      g.fillStyle = A.brassGrad(g, -r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
      g.beginPath(); g.arc(0, 0, r * 1.16, 0, TAU); g.fill();
      g.strokeStyle = C.brassK; g.lineWidth = Math.max(1, s * 0.012); g.stroke();
      const gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, r);
      gr.addColorStop(0, '#f4ffff'); gr.addColorStop(0.45, '#9fe3ff'); gr.addColorStop(1, '#2f74b8');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = Math.max(0.8, s * 0.012);
      for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(0, 0, r * k / 4, 0, TAU); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = Math.max(1, s * 0.025);
      g.beginPath(); g.arc(0, 0, r * 0.78, 3.6, 4.6); g.stroke();
      // 強化の段（リベットの数）
      for (let k = 0; k < cell.lv; k++) { const a = -Math.PI / 2 + (k - (cell.lv - 1) / 2) * 0.5; A.rivet(g, Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, Math.max(1.2, s * 0.022)); }
      g.restore();
      badge(g, s, '×' + (cell.lv + 1), '#bdf0ff', s * 0.5, s * 0.5);
    },
    mirror(g, s, up, edge, o) {
      o = o || {};
      const d = up ? -1 : 1;
      // 鏡板の角度：左から来た光を反射して曲げる向きに傾ける（上向きは ／、下向きは ＼）。
      // いちばん端の段で光をまっすぐ通す鏡は、板を光と平行（水平）にする
      // 回す動き（Phase 3F-2）：板だけが、前の向きから今の向きへ真鍮の軸ごと回る（少し行き過ぎて戻る）。光の道すじは回り終わってから出る
      const p = o.rotP != null ? Math.max(0, Math.min(1, o.rotP)) : 1;
      const e = p >= 1 ? 1 : 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2);
      const a1 = edge ? 0 : d * Math.PI / 4, a0 = o.rotFromEdge ? 0 : -d * Math.PI / 4, ang = a0 + (a1 - a0) * e;
      // 光を通す鏡は、光の線のすぐ脇（台座の側）に寝かせて、光がその横を通るようにする（板を光の線に重ねると、光に隠れて見えない）
      const off1 = edge ? -d * s * 0.15 : 0, off0 = o.rotFromEdge ? d * s * 0.15 : 0, oy = off0 + (off1 - off0) * e;
      g.save();
      // 台座
      g.fillStyle = C.brassD; g.fillRect(-s * 0.03, s * 0.08 * -d, s * 0.06, s * 0.24 * -d);
      // 回した鏡：工房で決めた向き（刻印）を、左上に小さく残す
      if (o.flipped) {
        const k = s * 0.13, x = -s * 0.36, y = -s * 0.36;
        g.fillStyle = 'rgba(6,10,24,0.85)'; A.rr(g, x - k * 0.75, y - k * 0.75, k * 1.5, k * 1.5, k * 0.35); g.fill();
        g.lineWidth = 1; g.strokeStyle = 'rgba(214,170,90,0.7)'; g.stroke();
        const hd = o.home === 'up' ? -1 : 1;
        g.fillStyle = 'rgba(230,200,140,0.9)'; g.beginPath(); g.moveTo(x, y + hd * k * 0.5); g.lineTo(x - k * 0.42, y - hd * k * 0.25); g.lineTo(x + k * 0.42, y - hd * k * 0.25); g.closePath(); g.fill();
      }
      // 鏡板（／・＼・水平）
      g.save(); g.translate(0, oy); g.rotate(ang);
      g.fillStyle = '#3e4a62'; A.rr(g, -s * 0.3, -s * 0.05, s * 0.6, s * 0.1, s * 0.03); g.fill();
      const gr = g.createLinearGradient(-s * 0.3, 0, s * 0.3, 0); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#b9d0ea'); gr.addColorStop(0.55, '#e8f4ff'); gr.addColorStop(1, '#9ab4d6');
      g.fillStyle = gr; A.rr(g, -s * 0.29, -s * 0.05, s * 0.58, s * 0.055, s * 0.02); g.fill();
      g.fillStyle = A.brassGrad(g, -s * 0.33, -s * 0.07, s * 0.66, s * 0.14);
      g.fillRect(-s * 0.33, -s * 0.07, s * 0.05, s * 0.13); g.fillRect(s * 0.28, -s * 0.07, s * 0.05, s * 0.13);
      g.restore();
      g.translate(0, oy);
      if (o.knob || o.flipped) {
        // 回せる鏡の軸のつまみ（ぎざぎざの真鍮）。回した鏡は橙に灯る
        const kr = Math.max(3, s * 0.075);
        if (o.flipped) { g.fillStyle = 'rgba(255,154,60,0.35)'; g.beginPath(); g.arc(0, 0, kr * 1.9, 0, TAU); g.fill(); }
        g.fillStyle = o.flipped ? '#ffb15c' : C.brassL;
        g.beginPath();
        for (let i = 0; i < 16; i++) { const aa = ang + i * TAU / 16, rr = i % 2 ? kr : kr * 1.18; g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
        g.closePath(); g.fill();
        g.lineWidth = 1; g.strokeStyle = '#3a2206'; g.stroke();
        g.strokeStyle = '#3a2206'; g.lineWidth = Math.max(1, kr * 0.3); g.beginPath(); g.moveTo(-Math.cos(ang) * kr * 0.7, -Math.sin(ang) * kr * 0.7); g.lineTo(Math.cos(ang) * kr * 0.7, Math.sin(ang) * kr * 0.7); g.stroke();
      } else A.rivet(g, 0, 0, Math.max(1.5, s * 0.035));
      g.translate(0, -oy);
      g.lineCap = 'round'; g.lineJoin = 'round';
      if (p < 1) { g.restore(); return; }
      if (edge) {
        // いちばん端の段では曲げる先がないので、光はまっすぐ通る（鏡板は光と平行に寝ている）
        g.strokeStyle = 'rgba(255,190,80,0.35)'; g.lineWidth = s * 0.11;
        g.beginPath(); g.moveTo(-s * 0.42, 0); g.lineTo(s * 0.36, 0); g.stroke();
        g.strokeStyle = C.gold; g.lineWidth = s * 0.05;
        g.beginPath(); g.moveTo(-s * 0.42, 0); g.lineTo(s * 0.3, 0); g.stroke();
        g.fillStyle = C.gold; g.beginPath(); g.moveTo(s * 0.44, 0); g.lineTo(s * 0.28, -s * 0.09); g.lineTo(s * 0.28, s * 0.09); g.closePath(); g.fill();
        g.restore();
        return;
      }
      // 光の道すじ：左から来て、上（下）の段へ曲がる
      g.strokeStyle = 'rgba(255,190,80,0.35)'; g.lineWidth = s * 0.11;
      g.beginPath(); g.moveTo(-s * 0.42, 0); g.lineTo(0, 0); g.lineTo(0, d * s * 0.3); g.stroke();
      g.strokeStyle = C.gold; g.lineWidth = s * 0.05;
      g.beginPath(); g.moveTo(-s * 0.42, 0); g.lineTo(0, 0); g.lineTo(0, d * s * 0.27); g.stroke();
      g.fillStyle = C.gold;
      g.beginPath(); g.moveTo(0, d * s * 0.43); g.lineTo(-s * 0.1, d * s * 0.26); g.lineTo(s * 0.1, d * s * 0.26); g.closePath(); g.fill();
      g.restore();
    },
    up(g, s, cell) { PART.mirror(g, s, true, cell.edge, cell); },
    down(g, s, cell) { PART.mirror(g, s, false, cell.edge, cell); },
    prism(g, s) {
      g.save(); g.translate(-s * 0.06, s * 0.02);
      g.lineCap = 'round';
      // 入ってくる光
      g.strokeStyle = C.gold; g.lineWidth = s * 0.045;
      g.beginPath(); g.moveTo(-s * 0.4, 0); g.lineTo(-s * 0.1, 0); g.stroke();
      // 三方向へ分かれる光
      const rays = [['#ff9d7a', -1], ['#ffe08a', 0], ['#8fe2ff', 1]];
      for (const [col, d] of rays) {
        g.strokeStyle = col; g.lineWidth = s * 0.045;
        const ex = s * 0.44, ey = d * s * 0.3;
        g.beginPath(); g.moveTo(s * 0.08, d * s * 0.04); g.lineTo(ex, ey); g.stroke();
        const a = Math.atan2(ey - d * s * 0.04, ex - s * 0.08);
        g.save(); g.translate(ex, ey); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(s * 0.07, 0); g.lineTo(-s * 0.04, -s * 0.06); g.lineTo(-s * 0.04, s * 0.06); g.closePath(); g.fill(); g.restore();
      }
      // 結晶
      g.beginPath(); g.moveTo(0, -s * 0.28); g.lineTo(s * 0.22, s * 0.2); g.lineTo(-s * 0.22, s * 0.2); g.closePath();
      const gr = g.createLinearGradient(-s * 0.22, -s * 0.28, s * 0.22, s * 0.2);
      gr.addColorStop(0, 'rgba(250,255,255,0.95)'); gr.addColorStop(0.5, 'rgba(190,205,250,0.85)'); gr.addColorStop(1, 'rgba(150,130,235,0.9)');
      g.fillStyle = gr; g.fill(); g.lineWidth = Math.max(1, s * 0.025); g.strokeStyle = '#ffffff'; g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.moveTo(-s * 0.02, -s * 0.18); g.lineTo(-s * 0.12, s * 0.12); g.lineTo(-s * 0.06, s * 0.12); g.closePath(); g.fill();
      g.restore();
    },
    col(g, s, cell, t) {
      g.save(); g.lineCap = 'round';
      // 上下から寄ってくる光（脈打ちながら中心へ）
      const ph = (t * 1.4) % 1;
      for (const d of [-1, 1]) {
        g.strokeStyle = 'rgba(255,200,100,0.32)'; g.lineWidth = s * 0.1;
        g.beginPath(); g.moveTo(-s * 0.42, d * s * 0.36); g.quadraticCurveTo(-s * 0.2, d * s * 0.34, -s * 0.12, d * s * 0.08); g.stroke();
        g.strokeStyle = C.gold; g.lineWidth = s * 0.04;
        g.beginPath(); g.moveTo(-s * 0.42, d * s * 0.36); g.quadraticCurveTo(-s * 0.2, d * s * 0.34, -s * 0.12, d * s * 0.08); g.stroke();
        const q = ph, bx = -s * 0.42 + q * s * 0.3, by = d * s * (0.36 - q * 0.28);
        g.fillStyle = 'rgba(255,244,200,' + (1 - q) * 0.9 + ')'; g.beginPath(); g.arc(bx, by, s * 0.03, 0, TAU); g.fill();
      }
      // 真ん中の段から入る光
      g.strokeStyle = C.gold; g.lineWidth = s * 0.04; g.beginPath(); g.moveTo(-s * 0.42, 0); g.lineTo(-s * 0.14, 0); g.stroke();
      // 漏斗（真鍮の円錐を横向きに）
      g.beginPath(); g.moveTo(-s * 0.16, -s * 0.24); g.lineTo(s * 0.12, -s * 0.07); g.lineTo(s * 0.12, s * 0.07); g.lineTo(-s * 0.16, s * 0.24); g.closePath();
      g.fillStyle = A.brassGrad(g, -s * 0.16, -s * 0.24, s * 0.28, s * 0.48); g.fill();
      g.strokeStyle = C.brassK; g.lineWidth = Math.max(1, s * 0.015); g.stroke();
      g.fillStyle = 'rgba(255,240,200,0.35)'; g.beginPath(); g.moveTo(-s * 0.13, -s * 0.2); g.lineTo(s * 0.08, -s * 0.06); g.lineTo(s * 0.06, -s * 0.03); g.lineTo(-s * 0.14, -s * 0.15); g.closePath(); g.fill();
      // 口金
      g.fillStyle = C.brassD; A.rr(g, -s * 0.2, -s * 0.27, s * 0.06, s * 0.54, s * 0.02); g.fill();
      A.rivet(g, -s * 0.17, -s * 0.2, Math.max(1.2, s * 0.022)); A.rivet(g, -s * 0.17, s * 0.2, Math.max(1.2, s * 0.022));
      // 出ていく、太く明るい一本の光
      g.strokeStyle = 'rgba(255,210,110,0.4)'; g.lineWidth = s * 0.16; g.beginPath(); g.moveTo(s * 0.12, 0); g.lineTo(s * 0.4, 0); g.stroke();
      g.strokeStyle = '#fff1c4'; g.lineWidth = s * 0.075; g.beginPath(); g.moveTo(s * 0.12, 0); g.lineTo(s * 0.36, 0); g.stroke();
      g.fillStyle = '#fff1c4'; g.beginPath(); g.moveTo(s * 0.46, 0); g.lineTo(s * 0.33, -s * 0.08); g.lineTo(s * 0.33, s * 0.08); g.closePath(); g.fill();
      g.restore();
      badge(g, s, '×' + (root.LR ? root.LR.RULES.colMul : ''), '#ffe6a6', s * 0.5, s * 0.5);   // 倍率は設定（RULES.colMul）から
    },
  };
  A.gull = function (g, s, t) {
    g.save(); g.translate(0, s * 0.02 + Math.sin(t * 3) * s * 0.012);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(0, s * 0.3, s * 0.26, s * 0.05, 0, 0, TAU); g.fill();
    g.fillStyle = '#f4f7ff'; g.beginPath(); g.ellipse(0, s * 0.1, s * 0.25, s * 0.18, 0, 0, TAU); g.fill();
    g.beginPath(); g.arc(-s * 0.15, -s * 0.11, s * 0.12, 0, TAU); g.fill();
    g.fillStyle = '#8f9cb8'; g.beginPath(); g.ellipse(s * 0.08, s * 0.08, s * 0.2, s * 0.11, -0.2, 0, TAU); g.fill();
    g.fillStyle = '#2a3146'; g.beginPath(); g.moveTo(s * 0.2, s * 0.04); g.lineTo(s * 0.34, s * 0.0); g.lineTo(s * 0.26, s * 0.12); g.closePath(); g.fill();
    g.fillStyle = '#f6a623'; g.beginPath(); g.moveTo(-s * 0.25, -s * 0.11); g.lineTo(-s * 0.4, -s * 0.07); g.lineTo(-s * 0.25, -s * 0.04); g.closePath(); g.fill();
    g.fillStyle = '#1a2038'; g.beginPath(); g.arc(-s * 0.18, -s * 0.14, s * 0.02, 0, TAU); g.fill();
    g.fillStyle = '#f6a623'; g.fillRect(-s * 0.04, s * 0.26, s * 0.02, s * 0.05); g.fillRect(s * 0.04, s * 0.26, s * 0.02, s * 0.05);
    g.restore();
  };
  A.part = function (g, cell, x, y, s, t) {
    g.save(); g.translate(x, y);
    (PART[cell.t] || PART.blank)(g, s, cell, t || 0);
    if (cell.gull) A.gull(g, s, t || 0);
    g.restore();
  };
  // 部品を入れる窓（真鍮の縁と、暗いガラス）
  A.cell = function (g, cell, x, y, w, h, t, o) {
    o = o || {};
    const r = Math.min(w, h) * 0.13;
    A.rr(g, x + 1.5, y + 1.5, w - 3, h - 3, r);
    const gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, o.lit ? '#2a3a5e' : '#182a50'); gr.addColorStop(1, '#0b1530');
    g.fillStyle = gr; g.fill();
    g.lineWidth = Math.max(1.5, Math.min(w, h) * 0.035);
    g.strokeStyle = o.hl || (o.dim ? 'rgba(160,120,60,0.45)' : A.brassGrad(g, x, y, w, h));
    g.stroke();
    if (cell.t !== 'blank' || cell.gull) A.part(g, cell, x + w / 2, y + h / 2, Math.min(w, h) * (o.k || 0.94), t);
    else A.part(g, cell, x + w / 2, y + h / 2, Math.min(w, h) * 0.9, t);
    if (o.flash > 0) { A.rr(g, x + 1.5, y + 1.5, w - 3, h - 3, r); g.fillStyle = 'rgba(255,236,180,' + (o.flash * 0.55) + ')'; g.fill(); }
    if (o.hl) { g.lineWidth = 3; g.strokeStyle = o.hl; A.rr(g, x + 1, y + 1, w - 2, h - 2, r); g.stroke(); }
  };

  // ---------- 舟 ----------
  // 舟は左（灯台の側）を向いている。原点は喫水線の中央。s は大きさ。
  function hullPath(g, w, h, bow, stern) {
    g.beginPath();
    g.moveTo(-w / 2 - bow, -h);
    g.lineTo(w / 2 + stern * 0.3, -h);
    g.quadraticCurveTo(w / 2 + stern, -h * 0.5, w / 2 - h * 0.2, 0);
    g.lineTo(-w / 2 + h * 0.6, 0);
    g.quadraticCurveTo(-w / 2 - bow * 0.4, -h * 0.25, -w / 2 - bow, -h);
    g.closePath();
  }
  function lantern(g, x, y, r, lit, t, cold) {
    if (lit > 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(x, y, 0.5, x, y, r * 5); gr.addColorStop(0, cold ? 'rgba(170,210,255,' + 0.6 * lit + ')' : 'rgba(255,200,110,' + 0.7 * lit + ')'); gr.addColorStop(1, 'rgba(255,190,90,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 5, 0, TAU); g.fill(); g.restore();
    }
    g.fillStyle = C.brassD; g.fillRect(x - r * 0.9, y - r * 1.5, r * 1.8, r * 0.4);
    g.fillStyle = lit > 0 ? (cold ? '#d8ecff' : A.mix('#6a5a40', '#fff0b0', lit)) : '#4a4a58';
    A.rr(g, x - r * 0.7, y - r * 1.1, r * 1.4, r * 2, r * 0.4); g.fill();
  }
  A.ship = function (g, type, x, y, s, t, o) {
    o = o || {};
    const lit = clamp(o.lit || 0, 0, 1);
    const bob = Math.sin(t * 2 + x * 0.05) * 2 * s, rock = Math.sin(t * 1.6 + x * 0.03) * 0.035;
    g.save(); g.translate(x, y + bob); g.rotate(rock); g.scale(s, s);
    // 照らされている／導けそう／危ない の光
    const halo = Math.max(o.glow || 0, o.will ? 0.45 + 0.18 * Math.sin(t * 5) : 0);
    if (halo > 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(0, -22, 4, 0, -22, 78); gr.addColorStop(0, 'rgba(255,214,120,' + halo + ')'); gr.addColorStop(1, 'rgba(255,200,100,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, -22, 78, 0, TAU); g.fill(); g.restore();
    }
    if (o.danger) {
      const a = 0.35 + 0.3 * Math.sin(t * 8);
      g.save(); g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(0, -14, 4, 0, -14, 62); gr.addColorStop(0, 'rgba(255,80,50,' + a + ')'); gr.addColorStop(1, 'rgba(255,60,40,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, -14, 62, 0, TAU); g.fill(); g.restore();
    }
    // 水面の影と波しぶき
    g.fillStyle = 'rgba(0,10,30,0.35)'; g.beginPath(); g.ellipse(0, 2, 40, 5, 0, 0, TAU); g.fill();
    if (type === 'boat') {
      hullPath(g, 50, 13, 10, 6);
      let gr = g.createLinearGradient(0, -13, 0, 0); gr.addColorStop(0, '#a26a3c'); gr.addColorStop(1, '#4d2c16'); g.fillStyle = gr; g.fill();
      g.strokeStyle = 'rgba(255,210,150,0.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-32, -11.5); g.lineTo(28, -11.5); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.moveTo(-26, -6); g.lineTo(26, -6); g.stroke();
      g.fillStyle = '#4a2e1a'; g.fillRect(2, -60, 3, 48);
      // 帆（光を浴びるほど、白く温かくなる）
      g.fillStyle = A.mix('#7d8aa6', '#fff4d4', lit);
      g.beginPath(); g.moveTo(6, -58); g.quadraticCurveTo(22, -40, 26, -15); g.lineTo(6, -15); g.closePath(); g.fill();
      g.fillStyle = A.mix('#6c7894', '#ffe9b8', lit);
      g.beginPath(); g.moveTo(0, -56); g.lineTo(0, -16); g.lineTo(-22, -16); g.closePath(); g.fill();
      lantern(g, 22, -20, 3, lit, t);
    } else if (type === 'fast') {
      hullPath(g, 60, 10, 14, 4);
      let gr = g.createLinearGradient(0, -10, 0, 0); gr.addColorStop(0, '#3d6aa6'); gr.addColorStop(1, '#1a2f55'); g.fillStyle = gr; g.fill();
      g.fillStyle = '#e9eef8'; g.fillRect(-36, -8.5, 66, 2);
      g.fillStyle = '#233353'; g.save(); g.translate(8, -10); g.rotate(-0.12); g.fillRect(-1.5, -48, 3, 48); g.restore();
      g.fillStyle = A.mix('#9a5a52', '#ff8a5c', 0.3 + lit * 0.7);
      g.beginPath(); g.moveTo(10, -57); g.quadraticCurveTo(-8, -40, -30, -13); g.lineTo(12, -13); g.closePath(); g.fill();
      g.fillStyle = A.mix('#c8ccd8', '#fff6e0', lit); g.beginPath(); g.moveTo(10, -40); g.lineTo(-12, -24); g.lineTo(11, -24); g.closePath(); g.fill();
      // しぶき
      g.strokeStyle = 'rgba(220,240,255,0.55)'; g.lineWidth = 2; g.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const k = ((t * 1.6 + i / 3) % 1); g.globalAlpha = 1 - k; g.beginPath(); g.moveTo(38 + k * 24, -3 - i * 6); g.lineTo(52 + k * 24, -3 - i * 6); g.stroke(); }
      g.globalAlpha = 1;
      lantern(g, 26, -16, 2.6, lit, t);
    } else if (type === 'fog') {
      hullPath(g, 52, 13, 9, 6);
      g.fillStyle = '#4c536b'; g.fill();
      g.fillStyle = '#383e54'; g.fillRect(2, -56, 3, 44);
      g.fillStyle = 'rgba(170,180,205,0.85)';
      g.beginPath(); g.moveTo(5, -54); g.lineTo(5, -16); g.lineTo(24, -16); g.lineTo(18, -34); g.lineTo(23, -46); g.closePath(); g.fill();
      lantern(g, -20, -18, 2.8, 0.7, t, true);
      for (let i = 0; i < 7; i++) {
        const a = t * 0.6 + i * 0.9, px = Math.cos(a) * 34, py = -24 + Math.sin(a * 1.3) * 16;
        const gr = g.createRadialGradient(px, py, 1, px, py, 20 + Math.sin(a * 2) * 4); gr.addColorStop(0, 'rgba(215,225,245,0.5)'); gr.addColorStop(1, 'rgba(215,225,245,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(px, py, 24, 0, TAU); g.fill();
      }
    } else if (type === 'cargo') {
      hullPath(g, 82, 17, 10, 8);
      let gr = g.createLinearGradient(0, -17, 0, 0); gr.addColorStop(0, '#2f6a76'); gr.addColorStop(1, '#16343e'); g.fillStyle = gr; g.fill();
      g.fillStyle = C.copper; g.fillRect(-48, -15.5, 92, 2.4);
      // 積み荷
      const crates = [['#c96f3b', -34, -29, 16, 13], ['#e0a94e', -16, -31, 17, 15], ['#7fb069', -27, -42, 15, 12], ['#c96f3b', 2, -28, 13, 12]];
      for (const [col, cx, cy, cw, ch] of crates) { g.fillStyle = col; g.fillRect(cx, cy, cw, ch); g.strokeStyle = 'rgba(40,20,10,0.6)'; g.lineWidth = 1; g.strokeRect(cx + 0.5, cy + 0.5, cw - 1, ch - 1); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + cw, cy + ch); g.stroke(); }
      // 操舵室と煙突
      g.fillStyle = '#e9dcc0'; g.fillRect(18, -36, 20, 20);
      g.fillStyle = C.brassD; g.fillRect(17, -38, 22, 3);
      g.fillStyle = A.mix('#4a5468', '#ffe7a6', lit); g.fillRect(21, -31, 5, 5); g.fillRect(29, -31, 5, 5);
      g.fillStyle = '#2a2f3e'; g.fillRect(30, -54, 7, 18); g.fillStyle = C.copper; g.fillRect(30, -54, 7, 3);
      for (let i = 0; i < 3; i++) { const k = (t * 0.35 + i / 3) % 1; g.fillStyle = 'rgba(200,205,220,' + (0.35 * (1 - k)) + ')'; g.beginPath(); g.arc(34 + k * 18, -58 - k * 22, 4 + k * 7, 0, TAU); g.fill(); }
      // 起重機
      g.strokeStyle = '#3a3a48'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, -16); g.lineTo(-6, -48); g.lineTo(-36, -44); g.stroke();
    }
    g.restore();
  };
  // ひかり丸（三つの海路にまたがる客船）
  A.liner = function (g, x, yTop, yBot, s, t, o) {
    o = o || {};
    const lit = clamp(o.lit || 0, 0, 1);
    const H = yBot - yTop, cy = yTop + H * 0.62, bob = Math.sin(t * 1.3) * 1.5 * s;
    const k = H / 260;
    g.save(); g.translate(x, cy + bob); g.scale(k, k);
    if (o.glow > 0 || o.will) {
      const a = Math.max(o.glow || 0, o.will ? 0.3 : 0);
      g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, -30, 10, 0, -30, 230); gr.addColorStop(0, 'rgba(255,220,140,' + a + ')'); gr.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, -30, 230, 0, TAU); g.fill(); g.restore();
    }
    if (o.danger) { const a = 0.25 + 0.2 * Math.sin(t * 8); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(-60, 0, 10, -60, 0, 200); gr.addColorStop(0, 'rgba(255,80,50,' + a + ')'); gr.addColorStop(1, 'rgba(255,60,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(-60, 0, 200, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = 'rgba(0,10,30,0.4)'; g.beginPath(); g.ellipse(0, 62, 170, 10, 0, 0, TAU); g.fill();
    // 船体
    g.beginPath(); g.moveTo(-175, -6); g.lineTo(150, -6); g.quadraticCurveTo(162, 30, 140, 60); g.lineTo(-138, 60); g.quadraticCurveTo(-165, 30, -175, -6); g.closePath();
    let gr = g.createLinearGradient(0, -6, 0, 60); gr.addColorStop(0, '#24345e'); gr.addColorStop(1, '#0e1832'); g.fillStyle = gr; g.fill();
    g.fillStyle = '#c84a38'; g.beginPath(); g.moveTo(-150, 46); g.lineTo(152, 46); g.lineTo(146, 60); g.lineTo(-138, 60); g.closePath(); g.fill();
    g.fillStyle = C.brass; g.fillRect(-170, -8, 318, 4);
    for (let i = 0; i < 14; i++) { g.fillStyle = (i / 14) < lit ? '#ffe08a' : '#3a4a70'; g.beginPath(); g.arc(-140 + i * 21, 16, 3.5, 0, TAU); g.fill(); }
    // 上部構造
    g.fillStyle = '#efe6d2'; g.fillRect(-120, -52, 230, 46); g.fillRect(-90, -88, 170, 36); g.fillRect(-56, -114, 100, 26);
    g.fillStyle = 'rgba(0,0,30,0.12)'; g.fillRect(40, -114, 70, 108);
    const rows = [[-112, -42, 11], [-84, -78, 8], [-50, -106, 5]];
    let idx = 0; const total = 24;
    for (const [sx, sy, cnt] of rows) for (let i = 0; i < cnt; i++) { const on = (idx++ / total) < lit; g.fillStyle = on ? '#ffd86b' : '#56658a'; g.fillRect(sx + i * 20, sy, 11, on ? 13 : 12); }
    // 煙突
    for (const fx of [-36, 18]) {
      g.fillStyle = '#c84a38'; g.fillRect(fx, -170, 28, 58); g.fillStyle = '#1d2a4a'; g.fillRect(fx, -170, 28, 11); g.fillStyle = C.brass; g.fillRect(fx, -136, 28, 4);
      for (let i = 0; i < 3; i++) { const kk = (t * 0.25 + i / 3 + fx * 0.01) % 1; g.fillStyle = 'rgba(210,215,230,' + 0.32 * (1 - kk) + ')'; g.beginPath(); g.arc(fx + 14 + kk * 40, -178 - kk * 40, 8 + kk * 14, 0, TAU); g.fill(); }
    }
    g.strokeStyle = '#2a3048'; g.lineWidth = 2; g.beginPath(); g.moveTo(-150, -8); g.lineTo(-130, -150); g.lineTo(130, -150); g.lineTo(140, -8); g.stroke();
    g.restore();
  };

  // 双胴船：隣り合う二つの海路に一つずつ船体があり、真鍮の梁でつながる。y1・y2 はそれぞれの喫水線
  // o：{ lit1, lit2（海路ごとの浴びた割合）, done1, done2（その海路は満たした）, glow, will, danger }
  A.twin = function (g, x, y1, y2, s, t, o) {
    o = o || {};
    const bob = Math.sin(t * 1.6 + x * 0.04) * 1.6 * s;
    g.save(); g.translate(x, bob);
    const halo = Math.max(o.glow || 0, o.will ? 0.4 + 0.15 * Math.sin(t * 5) : 0);
    if (halo > 0 || o.danger) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const bad = o.danger && !o.will, col = bad ? 'rgba(255,80,50,' : 'rgba(255,214,120,';
      const a = bad ? 0.3 + 0.25 * Math.sin(t * 8) : halo, cy = (y1 + y2) / 2 - 20 * s, rad = (y2 - y1) * 0.9 + 40 * s;
      const gr = g.createRadialGradient(0, cy, 6, 0, cy, rad); gr.addColorStop(0, col + a + ')'); gr.addColorStop(1, col + '0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, cy, rad, 0, TAU); g.fill(); g.restore();
    }
    // 二つの船体をつなぐ真鍮の梁
    g.strokeStyle = C.brassD; g.lineWidth = 3.2 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-14 * s, y1 - 10 * s); g.lineTo(-10 * s, y2 - 12 * s); g.stroke();
    g.beginPath(); g.moveTo(18 * s, y1 - 10 * s); g.lineTo(22 * s, y2 - 12 * s); g.stroke();
    g.strokeStyle = 'rgba(255,214,150,0.35)'; g.lineWidth = 1.2 * s;
    g.beginPath(); g.moveTo(-14 * s, y1 - 10 * s); g.lineTo(22 * s, y2 - 12 * s); g.stroke();
    g.beginPath(); g.moveTo(18 * s, y1 - 10 * s); g.lineTo(-10 * s, y2 - 12 * s); g.stroke();
    const hull = (y, lit, done) => {
      g.save(); g.translate(0, y); g.scale(s, s);
      g.fillStyle = 'rgba(0,10,30,0.35)'; g.beginPath(); g.ellipse(0, 2, 40, 5, 0, 0, TAU); g.fill();
      hullPath(g, 58, 12, 12, 6);
      const gr = g.createLinearGradient(0, -12, 0, 0); gr.addColorStop(0, '#8a5a8e'); gr.addColorStop(1, '#3a2240'); g.fillStyle = gr; g.fill();
      g.fillStyle = C.brass; g.fillRect(-34, -11.5, 66, 2);
      g.fillStyle = '#3a2a40'; g.fillRect(4, -50, 3, 40);
      g.fillStyle = A.mix('#7d7aa0', '#fff1d0', lit);
      g.beginPath(); g.moveTo(8, -48); g.quadraticCurveTo(24, -32, 26, -14); g.lineTo(8, -14); g.closePath(); g.fill();
      lantern(g, -22, -16, 3, done ? 1 : lit * 0.6, t);
      if (done) { g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(-22, -30, 3.2, 0, TAU); g.fill(); }
      g.restore();
    };
    hull(y1, clamp(o.lit1 || 0, 0, 1), o.done1);
    hull(y2, clamp(o.lit2 || 0, 0, 1), o.done2);
    g.restore();
  };
  // 船団：同じ海路に小舟が一列に並ぶ。left＝まだ帰っていない隻数、frac＝先頭の小舟が浴びた割合、gap＝小舟の間隔
  A.flot = function (g, x, y, s, t, o) {
    o = o || {};
    const n = Math.max(0, o.left | 0), gap = (o.gap || 15) * s;
    if (o.danger || o.will || o.glow > 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const bad = o.danger && !o.will, col = bad ? 'rgba(255,80,50,' : 'rgba(255,214,120,';
      const a = bad ? 0.3 + 0.25 * Math.sin(t * 8) : Math.max(o.glow || 0, o.will ? 0.4 : 0);
      const w = gap * Math.max(1, n) + 40 * s;
      const gr = g.createLinearGradient(x - 20 * s, 0, x + w, 0); gr.addColorStop(0, col + a + ')'); gr.addColorStop(1, col + '0)');
      g.fillStyle = gr; A.rr(g, x - 30 * s, y - 52 * s, w + 20 * s, 58 * s, 26 * s); g.fill(); g.restore();
    }
    // 後ろの小舟から描く（先頭がいちばん手前）
    for (let i = n - 1; i >= 0; i--) {
      const bx = x + i * gap, by = y - (i % 2) * 3 * s;
      A.ship(g, 'boat', bx, by, s * 0.62, t + i * 0.37, { lit: i === 0 ? clamp(o.frac || 0, 0, 1) : 0.1, glow: i === 0 ? o.glow : 0 });
    }
    if (n > 0) { g.fillStyle = '#e0a94e'; g.beginPath(); g.moveTo(x + 2 * s, y - 40 * s); g.lineTo(x + 14 * s, y - 36 * s); g.lineTo(x + 2 * s, y - 32 * s); g.closePath(); g.fill(); }
  };

  // 舟の上に出す札（必要な光など）
  // o: {num, ge(霧は ≥), frac(すでに浴びた割合), prev(この照射で浴びる割合), danger, will, swallow, short, tone}
  A.shipLabel = function (g, x, y, k, t, o) {
    const fs = Math.max(12, 15 * k);
    const str = (o.ge ? '≥' : '') + o.num;
    A.font(g, fs, 800);
    const tw = g.measureText(str).width;
    const icon = o.will || o.danger || o.swallow ? fs * 0.95 : 0;
    const w = Math.max(fs * 2.1, tw + fs * 0.9 + icon), h = fs * 1.55;
    const bx = x - w / 2, by = y - h;
    const danger = o.danger && !o.will;
    g.save();
    if (danger) { g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = 'rgba(255,80,50,0.9)'; g.shadowBlur = 10 + 6 * Math.sin(t * 8); A.rr(g, bx, by, w, h, h * 0.45); g.fillStyle = 'rgba(255,70,40,0.25)'; g.fill(); g.restore(); }
    A.rr(g, bx, by, w, h, h * 0.45);
    if (o.will) { const gr = g.createLinearGradient(0, by, 0, by + h); gr.addColorStop(0, '#ffe7a0'); gr.addColorStop(1, '#f0a634'); g.fillStyle = gr; }
    else g.fillStyle = o.tone === 'fog' ? 'rgba(30,38,60,0.94)' : o.tone === 'twin' ? 'rgba(30,16,40,0.93)' : 'rgba(8,14,32,0.92)';
    g.fill();
    g.lineWidth = danger ? 2.4 : 1.4;
    g.strokeStyle = danger ? 'rgba(255,' + Math.round(110 + 60 * Math.sin(t * 8)) + ',70,1)' : o.will ? '#fff4cc' : o.tone === 'cargo' ? '#ffb86a' : o.tone === 'fog' ? '#cbd6f0' : o.tone === 'twin' ? '#d8b0ff' : o.tone === 'flot' ? '#ffe08a' : 'rgba(240,200,120,0.8)';
    g.stroke();
    // 浴びた光のゲージ
    if (!o.ge && o.frac != null && !o.will) {
      const gx = bx + h * 0.35, gw = w - h * 0.7, gy = by + h - 3.2;
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(gx, gy, gw, 2.2);
      g.fillStyle = C.gold; g.fillRect(gx, gy, gw * clamp(o.frac, 0, 1), 2.2);
      if (o.prev > 0) { g.fillStyle = 'rgba(255,246,200,' + (0.55 + 0.4 * Math.sin(t * 6)) + ')'; g.fillRect(gx + gw * clamp(o.frac, 0, 1), gy, gw * clamp(o.prev, 0, 1 - o.frac), 2.2); }
    }
    let tx = x;
    if (icon) {
      const ix = bx + fs * 0.62;
      if (o.will) A.icon(g, 'check', ix, by + h / 2, fs * 0.95, '#4a2a06');
      else if (danger) A.icon(g, 'warn', ix, by + h / 2, fs * 0.9, '#ff7a55', { ink: '#1a0604' });
      else if (o.swallow) A.icon(g, 'swirl', ix, by + h / 2, fs * 0.9, '#cbd6f0');
      tx = x + icon * 0.42;
    }
    const col = o.will ? '#3a2206' : o.tone === 'cargo' ? '#ffd29a' : o.tone === 'fog' ? '#e4ecff' : C.light;
    A.text(g, str, tx, by + h / 2 + 0.5, fs, col, 'center', 800);
    if (o.sub && !danger) {
      const ss = Math.max(10, fs * 0.66);
      A.text(g, o.sub, x, by + h + ss * 0.72, ss, '#ffe6a6', 'center', 800, { stroke: 'rgba(6,8,20,0.85)', sw: 3 });
    }
    if (o.short && danger) {
      const ss = Math.max(11, fs * 0.72);
      A.text(g, o.short, x, by + h + ss * 0.75, ss, '#ff9a7a', 'center', 800, { stroke: 'rgba(10,4,4,0.85)', sw: 3 });
    }
    g.restore();
    return { x: bx, y: by, w: w, h: h };
  };

  // ---------- 空と海 ----------
  const STARS = [];
  (function () { const r = srand(11); for (let i = 0; i < 160; i++) STARS.push([r(), r(), r() * 1.5 + 0.4, r() * 6]); })();
  const SKY = [
    ['#08102a', '#1a2c62', '#174a66', '#0b2a4a', '#06142c'],
    ['#0a1232', '#22386e', '#145466', '#0c2e4e', '#061630'],
    ['#151c34', '#36456a', '#2c4c5c', '#16304a', '#0a1a30'],
    ['#0d1236', '#2c2f70', '#1a4666', '#0f2c50', '#071631'],
    ['#06081a', '#171c40', '#10304a', '#0a2036', '#040c1e'],
  ];
  const DAWN = ['#3a2a60', '#ff9a6b', '#4a90a0', '#245a78', '#123650'];
  A.skyColors = function (night, dawn) {
    const p = SKY[clamp(night - 1, 0, 4)];
    return p.map((c, i) => dawn > 0 ? A.mix(c, DAWN[i], dawn) : c);
  };
  // 空（0 から horizon まで）
  A.sky = function (g, W, horizon, night, t, dawn, top, moonX) {
    top = top || 0;
    const c = A.skyColors(night, dawn);
    const gr = g.createLinearGradient(0, 0, 0, horizon); gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]);
    g.fillStyle = gr; g.fillRect(0, 0, W, horizon + 1);
    const dim = (1 - dawn) * (night === 5 ? 0.25 : night === 3 ? 0.45 : 1);
    if (dim > 0.01) for (const s of STARS) {
      const a = (0.4 + 0.45 * Math.sin(t * 1.3 + s[3])) * dim;
      g.fillStyle = 'rgba(255,250,225,' + a + ')'; g.fillRect(s[0] * W, s[1] * horizon * 0.95, s[2], s[2]);
    }
    if (dawn > 0) {
      const sx = W * 0.78, sy = horizon + 30 - dawn * Math.min(90, horizon * 0.55);
      const sg = g.createRadialGradient(sx, sy, 6, sx, sy, Math.max(160, W * 0.3));
      sg.addColorStop(0, 'rgba(255,240,190,' + dawn + ')'); sg.addColorStop(0.25, 'rgba(255,190,120,' + dawn * 0.5 + ')'); sg.addColorStop(1, 'rgba(255,170,110,0)');
      g.fillStyle = sg; g.fillRect(0, 0, W, horizon);
      g.fillStyle = 'rgba(255,246,214,' + dawn + ')'; g.beginPath(); g.arc(sx, sy, Math.min(40, horizon * 0.22), 0, TAU); g.fill();
    } else if (night !== 5) {
      const mx = moonX || W * 0.86, mr = clamp((horizon - top) * 0.16, 9, 26), my = top + Math.max(mr + 6, Math.min((horizon - top) * 0.42, 90));
      g.save(); g.globalCompositeOperation = 'lighter';
      const mg = g.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4); mg.addColorStop(0, 'rgba(255,240,200,0.25)'); mg.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = mg; g.beginPath(); g.arc(mx, my, mr * 4, 0, TAU); g.fill(); g.restore();
      g.fillStyle = 'rgba(255,246,214,0.95)'; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
      g.fillStyle = c[0]; g.globalAlpha = 0.9; g.beginPath(); g.arc(mx - mr * 0.45, my - mr * 0.3, mr * 0.88, 0, TAU); g.fill(); g.globalAlpha = 1;
    }
    if ((night >= 4 || night === 2) && dawn < 1) {
      g.fillStyle = night === 5 ? 'rgba(40,44,78,0.8)' : night === 4 ? 'rgba(100,104,160,0.28)' : 'rgba(120,140,190,0.14)';
      const sp = night === 5 ? 34 : night === 4 ? 22 : 8;
      for (let i = 0; i < 7; i++) {
        const x = ((i * 290 - t * sp) % (W + 400) + W + 400) % (W + 400) - 200, y = horizon * (0.25 + (i % 3) * 0.2);
        g.globalAlpha = 1 - dawn;
        g.beginPath(); g.ellipse(x, y, 150, horizon * 0.09 + 8, 0, 0, TAU); g.ellipse(x + 70, y - horizon * 0.06, 90, horizon * 0.08 + 6, 0, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
    }
  };
  // 海（horizon から下）。lanes: 海路の中心の y と高さ
  A.sea = function (g, x0, horizon, W, bottom, night, t, dawn, lanes) {
    const c = A.skyColors(night, dawn);
    const gr = g.createLinearGradient(0, horizon, 0, bottom); gr.addColorStop(0, c[2]); gr.addColorStop(0.45, c[3]); gr.addColorStop(1, c[4]);
    g.fillStyle = gr; g.fillRect(x0, horizon, W - x0, bottom - horizon);
    // 水平線のきらめき
    g.fillStyle = 'rgba(200,235,255,0.18)'; g.fillRect(x0, horizon, W - x0, 1.2);
    if (night !== 5 && dawn < 1) {
      const mx = W * 0.86;
      for (let i = 0; i < 9; i++) {
        const yy = horizon + 6 + i * 7, ww = 30 - i * 2.5 + Math.sin(t * 2 + i) * 6;
        g.fillStyle = 'rgba(255,240,200,' + (0.18 - i * 0.017) * (1 - dawn) + ')'; g.fillRect(mx - ww / 2 + Math.sin(t + i) * 4, yy, ww, 1.5);
      }
    }
    // 波
    const amp = night === 5 ? 4.5 : night === 4 ? 3.5 : night === 2 ? 3.2 : 2;
    g.lineWidth = 1.4;
    for (let y = horizon + 10, k = 0; y < bottom; y += 14 + k * 0.6, k++) {
      g.strokeStyle = 'rgba(190,230,255,' + (0.035 + 0.04 * ((k * 7) % 3) / 2) + ')';
      g.beginPath();
      for (let x = x0; x <= W + 20; x += 24) {
        const yy = y + Math.sin(x * 0.02 + t * 1.1 + k * 1.7) * amp * (0.5 + k * 0.05);
        if (x === x0) g.moveTo(x, yy); else g.lineTo(x, yy);
      }
      g.stroke();
    }
  };
  // 海路のしきり（浮きをつないだ綱）と、進む目安の点
  A.laneMarks = function (g, L, t) {
    const x0 = L.reefX + 10, x1 = L.laneX1;
    for (let k = 1; k <= 2; k++) {
      const y = (L.laneY[k - 1] + L.laneY[k]) / 2;
      g.strokeStyle = 'rgba(220,235,255,0.12)'; g.lineWidth = 1; g.setLineDash([3, 5]);
      g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.setLineDash([]);
      for (let d = 1; d <= 6; d++) {
        const bx = L.shipX(d - 0.5), by = y + Math.sin(t * 2 + d) * 1.6;
        const r = clamp(L.laneH * 0.035, 2, 4.5);
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(bx, by + r * 0.9, r * 1.6, r * 0.5, 0, 0, TAU); g.fill();
        g.fillStyle = d % 2 ? '#c8563e' : '#e8dcc0'; g.beginPath(); g.arc(bx, by, r, Math.PI, 0); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(bx - r * 0.5, by - r * 0.7, r * 0.4, r * 0.3);
      }
    }
  };
  // 岩礁（ここまで来ると難破する）
  A.reef = function (g, x, y, s, t, warn, seed) {
    const r = srand(seed || 5);
    g.save(); g.translate(x, y); g.scale(s, s);
    if (warn) { g.save(); g.globalCompositeOperation = 'lighter'; const a = 0.3 + 0.25 * Math.sin(t * 8); const gr = g.createRadialGradient(0, -6, 2, 0, -6, 46); gr.addColorStop(0, 'rgba(255,80,50,' + a + ')'); gr.addColorStop(1, 'rgba(255,60,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, -6, 46, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = 'rgba(255,255,255,' + (0.22 + 0.12 * Math.sin(t * 2.6 + (seed || 0))) + ')';
    g.beginPath(); g.ellipse(0, 4, 26, 5, 0, 0, TAU); g.fill();
    const pts = [[-22, 4], [-16, -14 - r() * 6], [-8, -6], [-2, -24 - r() * 6], [8, -10], [14, -18 - r() * 4], [22, 4]];
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    const gr = g.createLinearGradient(-20, -24, 20, 4); gr.addColorStop(0, '#4a5470'); gr.addColorStop(1, '#151b2e');
    g.fillStyle = gr; g.fill();
    g.fillStyle = 'rgba(150,170,210,0.25)'; g.beginPath(); g.moveTo(-16, -14); g.lineTo(-8, -6); g.lineTo(-12, 4); g.lineTo(-20, 4); g.closePath(); g.fill();
    g.restore();
  };
  A.weather = function (g, W, H, night, t, dawn, top) {
    if (dawn >= 1) return;
    if (night === 3) {
      for (let i = 0; i < 6; i++) {
        const x = ((i * 330 + t * 14) % (W + 500)) - 250, y = (top || 0) + (H - (top || 0)) * (0.12 + i * 0.15);
        const gr = g.createRadialGradient(x, y, 10, x, y, 240); gr.addColorStop(0, 'rgba(200,210,230,' + 0.12 * (1 - dawn) + ')'); gr.addColorStop(1, 'rgba(200,210,230,0)');
        g.fillStyle = gr; g.fillRect(x - 240, y - 120, 480, 240);
      }
    }
    if (night === 5) {
      g.strokeStyle = 'rgba(190,210,255,' + 0.2 * (1 - dawn) + ')'; g.lineWidth = 1.3; g.beginPath();
      for (let i = 0; i < 80; i++) {
        const x = ((i * 97 - t * 420) % (W + 120) + W + 120) % (W + 120) - 60, y = ((i * 53 + t * 900) % (H + 40)) - 20;
        g.moveTo(x, y); g.lineTo(x - 8, y + 22);
      }
      g.stroke();
    }
  };

  // ---------- 灯台 ----------
  // T: {cx, w, winY[3], wr, top, base, mouthX, inlet}  o: {glow[3], shaft, night, t}
  A.lighthouse = function (g, T, t, o) {
    o = o || {};
    const cx = T.cx, w = T.w, y0 = T.winY[0], y2 = T.winY[2], step = T.winY[1] - T.winY[0];
    const galY = y0 - step * 0.62;
    const baseTop = Math.min(T.base - w * 0.25, y2 + step * 0.62);
    const topW = w * 0.84, botW = w * 1.14;
    const half = y => lerp(topW, botW, clamp((y - galY) / Math.max(1, baseTop - galY), 0, 1)) / 2;
    // 塔の本体
    g.save();
    g.beginPath(); g.moveTo(cx - topW / 2, galY); g.lineTo(cx + topW / 2, galY); g.lineTo(cx + botW / 2, baseTop); g.lineTo(cx - botW / 2, baseTop); g.closePath();
    const body = g.createLinearGradient(cx - botW / 2, 0, cx + botW / 2, 0);
    body.addColorStop(0, C.stoneK); body.addColorStop(0.18, C.stoneD); body.addColorStop(0.42, C.stoneL); body.addColorStop(0.7, C.stone); body.addColorStop(1, '#6e6450');
    g.fillStyle = body; g.fill();
    g.clip();
    // 赤い帯（窓と窓のあいだ）
    for (let k = 0; k < 2; k++) {
      const by = (T.winY[k] + T.winY[k + 1]) / 2, bh = step * 0.3;
      const bg = g.createLinearGradient(cx - botW / 2, 0, cx + botW / 2, 0);
      bg.addColorStop(0, '#5a221a'); bg.addColorStop(0.42, C.brick); bg.addColorStop(1, '#4a1c16');
      g.fillStyle = bg; g.fillRect(cx - botW, by - bh / 2, botW * 2, bh);
    }
    // 石積みの目地
    g.strokeStyle = 'rgba(60,48,30,0.16)'; g.lineWidth = 1;
    const rowH = Math.max(7, w * 0.11);
    for (let y = galY + rowH, i = 0; y < baseTop; y += rowH, i++) {
      g.beginPath(); g.moveTo(cx - botW, y); g.lineTo(cx + botW, y); g.stroke();
      const hw = half(y), off = (i % 2) * 0.5;
      for (let j = -3; j <= 3; j++) { const xx = cx + (j + off) * hw * 0.42; g.beginPath(); g.moveTo(xx, y - rowH); g.lineTo(xx, y); g.stroke(); }
    }
    // 内側の光の筒（照射のとき、下から窓へ光がのぼる）
    if (o.shaft > 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const top = lerp(baseTop, y0, clamp(o.shaft, 0, 1));
      const sg = g.createLinearGradient(0, baseTop, 0, top);
      sg.addColorStop(0, 'rgba(255,200,110,0)'); sg.addColorStop(1, 'rgba(255,230,160,0.55)');
      g.fillStyle = sg; g.fillRect(cx - w * 0.08, top, w * 0.16, baseTop - top);
      g.restore();
    }
    g.restore();
    // 塔のふちの影
    g.strokeStyle = 'rgba(30,22,12,0.5)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(cx - topW / 2, galY); g.lineTo(cx - botW / 2, baseTop); g.moveTo(cx + topW / 2, galY); g.lineTo(cx + botW / 2, baseTop); g.stroke();
    // 真鍮の輪
    for (const yy of [galY + 3, baseTop - 3]) { const hw = half(yy); g.fillStyle = A.brassGrad(g, cx - hw, yy - 2.5, hw * 2, 5, true); g.fillRect(cx - hw - 1, yy - 2.5, hw * 2 + 2, 5); }

    // 照射窓（三つ）：塔の正面のレンズ窓と、右へ光を送り出す短い真鍮の鏡筒
    for (let r = 0; r < 3; r++) {
      const y = T.winY[r], wr = T.wr, glow = (o.glow && o.glow[r]) || 0;
      const hw = half(y);
      const px = cx + hw * 0.12, mouth = T.mouthX;
      const ch = wr * 1.18;
      // 鏡筒
      const bg = g.createLinearGradient(0, y - ch / 2, 0, y + ch / 2);
      bg.addColorStop(0, C.brassL); bg.addColorStop(0.35, C.brass); bg.addColorStop(0.75, C.brassM); bg.addColorStop(1, C.brassK);
      g.fillStyle = bg; A.rr(g, px, y - ch / 2, mouth - px, ch, ch * 0.2); g.fill();
      g.strokeStyle = 'rgba(40,24,6,0.7)'; g.lineWidth = 1; g.stroke();
      g.fillStyle = 'rgba(60,36,10,0.55)'; g.fillRect(mouth - wr * 0.42, y - ch / 2, wr * 0.12, ch);
      A.rivet(g, (px + mouth) / 2 + wr * 0.3, y - ch * 0.32, Math.max(1.3, wr * 0.08));
      A.rivet(g, (px + mouth) / 2 + wr * 0.3, y + ch * 0.32, Math.max(1.3, wr * 0.08));
      // 筒の口のレンズ
      g.save(); g.translate(mouth, y);
      const lg = g.createRadialGradient(-wr * 0.05, 0, 1, 0, 0, ch * 0.5);
      lg.addColorStop(0, A.mix('#cfe2f0', '#fffbe8', 0.3 + glow * 0.7)); lg.addColorStop(1, A.mix('#3c6c96', '#ffc35a', glow));
      g.fillStyle = lg; g.beginPath(); g.ellipse(0, 0, wr * 0.2, ch * 0.5, 0, 0, TAU); g.fill();
      g.strokeStyle = C.brassL; g.lineWidth = Math.max(1.2, wr * 0.09); g.stroke();
      g.restore();
      // 正面のレンズ窓（フレネルの輪）
      g.fillStyle = A.brassGrad(g, px - wr, y - wr, wr * 2, wr * 2);
      g.beginPath(); g.arc(px, y, wr, 0, TAU); g.fill();
      g.strokeStyle = C.brassK; g.lineWidth = 1; g.stroke();
      const ig = g.createRadialGradient(px - wr * 0.2, y - wr * 0.2, 1, px, y, wr * 0.8);
      ig.addColorStop(0, A.mix('#8aa6c0', '#fff6d0', 0.25 + glow * 0.75)); ig.addColorStop(1, A.mix('#1c2c48', '#ffae40', 0.15 + glow * 0.7));
      g.fillStyle = ig; g.beginPath(); g.arc(px, y, wr * 0.78, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,' + (0.25 + glow * 0.3) + ')'; g.lineWidth = Math.max(0.8, wr * 0.05);
      for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(px, y, wr * 0.78 * k / 4, 0, TAU); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = Math.max(1, wr * 0.07); g.beginPath(); g.arc(px, y, wr * 0.6, 3.7, 4.5); g.stroke();
      // 窓の上の飾り
      g.strokeStyle = A.brassGrad(g, px - wr, y - wr * 1.4, wr * 2, wr * 0.4); g.lineWidth = Math.max(1.5, wr * 0.12);
      g.beginPath(); g.arc(px, y, wr * 1.25, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      // 海路の宝石
      A.laneGem(g, cx - hw * 0.62, y, Math.max(3.2, wr * 0.26), r, glow);
      // 光
      if (glow > 0) {
        g.save(); g.globalCompositeOperation = 'lighter';
        const gg = g.createRadialGradient(mouth, y, 1, mouth, y, wr * 3);
        gg.addColorStop(0, 'rgba(255,240,190,' + 0.8 * glow + ')'); gg.addColorStop(0.4, 'rgba(255,200,110,' + 0.35 * glow + ')'); gg.addColorStop(1, 'rgba(255,180,80,0)');
        g.fillStyle = gg; g.beginPath(); g.arc(mouth, y, wr * 3, 0, TAU); g.fill();
        const wg = g.createRadialGradient(px, y, 1, px, y, wr * 1.6);
        wg.addColorStop(0, 'rgba(255,230,170,' + 0.5 * glow + ')'); wg.addColorStop(1, 'rgba(255,200,120,0)');
        g.fillStyle = wg; g.beginPath(); g.arc(px, y, wr * 1.6, 0, TAU); g.fill();
        g.restore();
      }
    }

    // 回廊と灯室と屋根（上の余白に合わせて大きさを決める）
    const room = Math.max(10, galY - T.top);
    const railH = room * 0.14, lanH = room * 0.38, domeH = room * 0.3;
    const galW = topW * 1.28;
    g.fillStyle = '#2b2a36'; g.fillRect(cx - galW / 2, galY - 3, galW, 5);
    g.fillStyle = C.brassD; g.fillRect(cx - galW / 2, galY + 2, galW, 2);
    g.strokeStyle = '#3a3846'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(cx - galW / 2, galY - 3 - railH); g.lineTo(cx + galW / 2, galY - 3 - railH); g.stroke();
    for (let i = 0; i <= 8; i++) { const xx = cx - galW / 2 + galW * i / 8; g.beginPath(); g.moveTo(xx, galY - 3); g.lineTo(xx, galY - 3 - railH); g.stroke(); }
    const lanW = topW * 0.72, lanY = galY - 3 - lanH;
    // 灯室（ガラス）
    g.save(); g.globalCompositeOperation = 'lighter';
    const halo = g.createRadialGradient(cx, lanY + lanH / 2, 2, cx, lanY + lanH / 2, lanW * 1.6);
    halo.addColorStop(0, 'rgba(255,220,150,0.45)'); halo.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(cx, lanY + lanH / 2, lanW * 1.6, 0, TAU); g.fill(); g.restore();
    const lgr = g.createLinearGradient(cx - lanW / 2, 0, cx + lanW / 2, 0);
    lgr.addColorStop(0, '#7a5a30'); lgr.addColorStop(0.45, '#ffe7a8'); lgr.addColorStop(1, '#a06e30');
    g.fillStyle = lgr; g.fillRect(cx - lanW / 2, lanY, lanW, lanH);
    g.fillStyle = 'rgba(255,255,240,0.8)'; g.beginPath(); g.ellipse(cx, lanY + lanH * 0.55, lanW * 0.16, lanH * 0.26, 0, 0, TAU); g.fill();
    g.strokeStyle = C.brassK; g.lineWidth = 1.4;
    for (let i = 0; i <= 4; i++) { const xx = cx - lanW / 2 + lanW * i / 4; g.beginPath(); g.moveTo(xx, lanY); g.lineTo(xx, lanY + lanH); g.stroke(); }
    g.strokeRect(cx - lanW / 2, lanY, lanW, lanH);
    // 丸屋根（緑青の銅）
    const domeW = lanW * 1.2;
    g.beginPath(); g.moveTo(cx - domeW / 2, lanY + 1); g.quadraticCurveTo(cx - domeW * 0.45, lanY - domeH * 1.1, cx, lanY - domeH); g.quadraticCurveTo(cx + domeW * 0.45, lanY - domeH * 1.1, cx + domeW / 2, lanY + 1); g.closePath();
    const dg = g.createLinearGradient(cx - domeW / 2, 0, cx + domeW / 2, 0); dg.addColorStop(0, C.patinaD); dg.addColorStop(0.4, '#86d0bd'); dg.addColorStop(1, '#245a52');
    g.fillStyle = dg; g.fill(); g.strokeStyle = '#1c4640'; g.lineWidth = 1; g.stroke();
    g.fillStyle = A.brassGrad(g, cx - domeW / 2, lanY - 2, domeW, 4); g.fillRect(cx - domeW / 2 - 2, lanY - 1, domeW + 4, 3);
    // 尖塔と風見
    const fy = lanY - domeH;
    g.fillStyle = C.brass; g.fillRect(cx - 1.2, fy - room * 0.13, 2.4, room * 0.13);
    A.rivet(g, cx, fy - room * 0.13, Math.max(2, room * 0.03));
    g.save(); g.translate(cx, fy - room * 0.1); g.rotate(Math.sin(t * 0.4) * 0.25);
    g.fillStyle = C.brassM; g.beginPath(); g.moveTo(-room * 0.09, 0); g.lineTo(room * 0.07, -room * 0.025); g.lineTo(room * 0.07, room * 0.025); g.closePath(); g.fill();
    g.restore();

    // 土台と岩
    const bw = botW * 1.35, bH = T.base - baseTop;
    const bgx = g.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0); bgx.addColorStop(0, '#3e3a40'); bgx.addColorStop(0.45, '#8a8278'); bgx.addColorStop(1, '#3a3538');
    g.fillStyle = bgx; A.rr(g, cx - bw / 2, baseTop, bw, bH + 4, 3); g.fill();
    g.strokeStyle = 'rgba(20,16,12,0.35)'; g.lineWidth = 1;
    for (let y = baseTop + bH * 0.33; y < T.base; y += bH * 0.33) { g.beginPath(); g.moveTo(cx - bw / 2, y); g.lineTo(cx + bw / 2, y); g.stroke(); }
    // 扉
    const dw = Math.min(w * 0.22, bH * 0.5), dh = Math.min(bH * 0.7, dw * 1.6);
    if (dh > 6) { g.fillStyle = '#2a1c14'; g.beginPath(); g.moveTo(cx - dw / 2, baseTop + bH); g.lineTo(cx - dw / 2, baseTop + bH - dh + dw / 2); g.arc(cx, baseTop + bH - dh + dw / 2, dw / 2, Math.PI, 0); g.lineTo(cx + dw / 2, baseTop + bH); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,200,120,0.6)'; g.fillRect(cx - dw * 0.15, baseTop + bH - dh * 0.6, dw * 0.3, dw * 0.25); }
    // 光の入り口（灯室の装置からの管）
    if (T.inlet === 'left') {
      for (let r = 0; r < 3; r++) { const y = T.winY[r], hw = half(y); g.fillStyle = A.brassGrad(g, cx - hw - 6, y - 7, 10, 14); g.fillRect(cx - hw - 5, y - 6, 8, 12); A.rivet(g, cx - hw - 1, y - 3.5, 1.6); A.rivet(g, cx - hw - 1, y + 3.5, 1.6); }
    }
  };

  // ---------- 光学実験室 ----------
  // 受光柱：実験台の上の真鍮の柱。灯台の窓と同じ高さに三つの受光レンズを持つ
  A.receiver = function (g, T, t, glow) {
    const cx = T.cx, w = T.w * 0.62, y0 = T.winY[0], y2 = T.winY[2], step = T.winY[1] - T.winY[0];
    const top = y0 - step * 0.7, bot = Math.min(T.base, y2 + step * 0.75);
    // 柱
    const bg = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    bg.addColorStop(0, C.brassK); bg.addColorStop(0.25, C.brassM); bg.addColorStop(0.45, C.brassL); bg.addColorStop(0.7, C.brass); bg.addColorStop(1, C.brassD);
    g.fillStyle = bg; A.rr(g, cx - w / 2, top, w, bot - top, w * 0.18); g.fill();
    g.strokeStyle = C.brassK; g.lineWidth = 1; g.stroke();
    for (let k = 0; k < 2; k++) { const by = (T.winY[k] + T.winY[k + 1]) / 2; g.fillStyle = 'rgba(40,24,6,0.45)'; g.fillRect(cx - w / 2, by - 2, w, 4); A.rivet(g, cx - w * 0.3, by, 2); A.rivet(g, cx + w * 0.3, by, 2); }
    // 頭のガラス球
    const orb = Math.max(6, w * 0.36), oy = top - orb * 0.7;
    g.fillStyle = A.brassGrad(g, cx - w * 0.4, top - 6, w * 0.8, 8); A.rr(g, cx - w * 0.42, top - 6, w * 0.84, 8, 3); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter';
    const og = g.createRadialGradient(cx, oy, 1, cx, oy, orb * 2.6); og.addColorStop(0, 'rgba(255,230,160,0.55)'); og.addColorStop(1, 'rgba(255,200,110,0)');
    g.fillStyle = og; g.beginPath(); g.arc(cx, oy, orb * 2.6, 0, TAU); g.fill(); g.restore();
    const gl = g.createRadialGradient(cx - orb * 0.3, oy - orb * 0.3, 1, cx, oy, orb);
    gl.addColorStop(0, '#fffbe8'); gl.addColorStop(0.5, 'rgba(255,224,150,0.85)'); gl.addColorStop(1, 'rgba(190,140,70,0.6)');
    g.fillStyle = gl; g.beginPath(); g.arc(cx, oy, orb, 0, TAU); g.fill();
    g.strokeStyle = C.brassL; g.lineWidth = 1.2; g.stroke();
    // 台座
    g.fillStyle = A.brassGrad(g, cx - w * 0.75, bot - 4, w * 1.5, 8); A.rr(g, cx - w * 0.75, bot - 4, w * 1.5, 8, 3); g.fill();
    // 受光レンズ（三つ）
    for (let r = 0; r < 3; r++) {
      const y = T.winY[r], wr = T.wr, gw = (glow && glow[r]) || 0, mouth = T.mouthX, px = cx + w * 0.1;
      const ch = wr * 1.1;
      const cg = g.createLinearGradient(0, y - ch / 2, 0, y + ch / 2); cg.addColorStop(0, C.brassL); cg.addColorStop(0.4, C.brass); cg.addColorStop(1, C.brassK);
      g.fillStyle = cg; A.rr(g, px, y - ch / 2, mouth - px, ch, ch * 0.2); g.fill();
      g.fillStyle = A.brassGrad(g, px - wr, y - wr, wr * 2, wr * 2); g.beginPath(); g.arc(px, y, wr, 0, TAU); g.fill();
      const ig = g.createRadialGradient(px - wr * 0.2, y - wr * 0.2, 1, px, y, wr * 0.8);
      ig.addColorStop(0, A.mix('#8aa6c0', '#fff6d0', 0.25 + gw * 0.75)); ig.addColorStop(1, A.mix('#1c2c48', '#ffae40', 0.15 + gw * 0.7));
      g.fillStyle = ig; g.beginPath(); g.arc(px, y, wr * 0.76, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1; for (let k = 1; k <= 2; k++) { g.beginPath(); g.arc(px, y, wr * 0.76 * k / 3, 0, TAU); g.stroke(); }
      A.laneGem(g, cx - w * 0.5 - Math.max(3, wr * 0.3), y, Math.max(3.2, wr * 0.26), r, gw);
      if (gw > 0) {
        g.save(); g.globalCompositeOperation = 'lighter';
        const gg = g.createRadialGradient(mouth, y, 1, mouth, y, wr * 2.6); gg.addColorStop(0, 'rgba(255,240,190,' + 0.75 * gw + ')'); gg.addColorStop(1, 'rgba(255,190,90,0)');
        g.fillStyle = gg; g.beginPath(); g.arc(mouth, y, wr * 2.6, 0, TAU); g.fill(); g.restore();
      }
    }
  };
  // 光量計：真鍮の口金のついたガラス管。光の量に応じて金色の光が満ちる（目盛りは対数）
  A.FULL = 1024;
  A.meterFrac = v => v > 0 ? clamp(Math.log2(1 + v) / Math.log2(1 + A.FULL), 0.035, 1) : 0;
  A.meterTube = function (g, x0, x1, y, h, o) {
    o = o || {};
    const w = x1 - x0, r = h / 2;
    // 管（ガラス）
    A.rr(g, x0, y - r, w, h, r);
    const gg = g.createLinearGradient(0, y - r, 0, y + r); gg.addColorStop(0, 'rgba(40,60,90,0.65)'); gg.addColorStop(0.5, 'rgba(10,16,32,0.85)'); gg.addColorStop(1, 'rgba(30,44,70,0.7)');
    g.fillStyle = gg; g.fill();
    // 目盛り（1・10・100・1000）
    g.fillStyle = 'rgba(246,236,214,0.35)';
    for (const v of [1, 10, 100, 1000]) { const fx = x0 + w * A.meterFrac(v); g.fillRect(fx, y + r - Math.max(3, h * 0.22), 1.2, Math.max(3, h * 0.22)); }
    // 満ちる光
    const fr = clamp(o.frac || 0, 0, 1);
    if (fr > 0) {
      g.save(); A.rr(g, x0, y - r, w, h, r); g.clip();
      const fg = g.createLinearGradient(0, y - r, 0, y + r);
      if (o.dim) { fg.addColorStop(0, 'rgba(255,220,140,0.5)'); fg.addColorStop(1, 'rgba(220,150,60,0.32)'); }
      else { fg.addColorStop(0, '#fff3c4'); fg.addColorStop(0.45, '#ffc94d'); fg.addColorStop(1, '#d8892a'); }
      g.fillStyle = fg; g.fillRect(x0, y - r, w * fr, h);
      if (!o.dim) {
        g.globalCompositeOperation = 'lighter';
        const hx = x0 + w * fr;
        const hg = g.createRadialGradient(hx, y, 1, hx, y, h * 1.4); hg.addColorStop(0, 'rgba(255,250,220,0.9)'); hg.addColorStop(1, 'rgba(255,200,100,0)');
        g.fillStyle = hg; g.fillRect(hx - h * 1.4, y - r, h * 1.4, h);
        g.fillStyle = 'rgba(255,250,230,0.5)';
        for (let i = 0; i < 4; i++) { const k = ((o.t || 0) * 0.7 + i / 4) % 1; g.beginPath(); g.arc(x0 + w * fr * k, y + Math.sin(i * 2 + (o.t || 0) * 3) * h * 0.18, Math.max(1, h * 0.08), 0, TAU); g.fill(); }
      }
      g.restore();
    }
    // 変更前の目印
    if (o.before != null && o.before > 0) {
      const bx = x0 + w * clamp(o.before, 0, 1);
      g.strokeStyle = 'rgba(190,220,255,0.95)'; g.lineWidth = 2; g.setLineDash([3, 3]);
      g.beginPath(); g.moveTo(bx, y - r - 3); g.lineTo(bx, y + r + 3); g.stroke(); g.setLineDash([]);
    }
    // ガラスの照りと口金
    g.fillStyle = 'rgba(255,255,255,0.16)'; A.rr(g, x0 + r * 0.6, y - r * 0.75, w - r * 1.2, Math.max(1.5, h * 0.14), h * 0.07); g.fill();
    g.strokeStyle = 'rgba(214,170,90,0.75)'; g.lineWidth = 1.2; A.rr(g, x0, y - r, w, h, r); g.stroke();
    for (const ex of [x0, x1]) { g.fillStyle = A.brassGrad(g, ex - 4, y - r - 3, 8, h + 6); A.rr(g, ex - 4, y - r - 3, 8, h + 6, 3); g.fill(); }
  };

  // ---------- 光 ----------
  // 海へ伸びる光（水平）。p は光の量、laneH は海路の高さ
  A.seaBeam = function (g, x1, x2, y, p, alpha, laneH, t, dashed) {
    if (x2 <= x1 + 1 || alpha <= 0) return;
    const core = clamp(1.6 + 1.9 * Math.log2(1 + p), 2, laneH * 0.22);
    const gh = Math.min(laneH * 0.86, core * 4.2);
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    if (dashed) {
      g.setLineDash([8, 7]); g.lineDashOffset = -t * 30;
      g.strokeStyle = 'rgba(255,225,150,' + 0.75 * alpha + ')'; g.lineWidth = Math.max(2.5, core * 0.55);
      g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke();
      g.restore(); return;
    }
    // ふくらみのある光の帯
    const vg = g.createLinearGradient(0, y - gh / 2, 0, y + gh / 2);
    vg.addColorStop(0, 'rgba(255,190,90,0)'); vg.addColorStop(0.5, 'rgba(255,205,120,' + 0.4 * alpha + ')'); vg.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = vg; g.fillRect(x1, y - gh / 2, x2 - x1, gh);
    g.strokeStyle = 'rgba(255,225,150,' + 0.85 * alpha + ')'; g.lineWidth = core;
    g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke();
    g.strokeStyle = 'rgba(255,255,240,' + alpha + ')'; g.lineWidth = Math.max(1.2, core * 0.36);
    g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke();
    // 光の粒
    const len = x2 - x1;
    g.fillStyle = 'rgba(255,250,220,' + 0.8 * alpha + ')';
    for (let i = 0; i < 6; i++) { const k = ((t * 0.9 + i / 6) % 1); g.beginPath(); g.arc(x1 + k * len, y + Math.sin(i * 3 + t * 4) * core * 0.6, Math.max(1, core * 0.18), 0, TAU); g.fill(); }
    g.restore();
  };
  // 灯室の中の光の道（斜めにもなる）
  A.beamLine = function (g, x1, y1, x2, y2, p, alpha, dashed, tint) {
    const w = Math.min(16, 2 + 2.2 * Math.log2(1 + p));
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    if (dashed) { g.setLineDash(tint ? [3, 7] : [6, 6]); g.lineWidth = Math.max(tint ? 2 : 3, w * (tint ? 0.35 : 0.5)); g.strokeStyle = (tint || 'rgba(255,225,150,') + alpha + ')'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); return; }
    g.strokeStyle = 'rgba(255,190,80,' + alpha * 0.35 + ')'; g.lineWidth = w * 2.6; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = 'rgba(255,225,150,' + alpha * 0.8 + ')'; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = 'rgba(255,255,240,' + alpha + ')'; g.lineWidth = Math.max(1.5, w * 0.4); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.restore();
  };

  // ---------- 灯室の装置 ----------
  // 光源（油の火口）
  A.burner = function (g, x, y, s, t, k) {
    g.save(); g.translate(x, y);
    // 後ろの反射鏡
    const rg = g.createRadialGradient(-s * 0.1, 0, 1, 0, 0, s * 0.5);
    rg.addColorStop(0, 'rgba(255,236,190,0.55)'); rg.addColorStop(0.6, 'rgba(200,150,70,0.35)'); rg.addColorStop(1, 'rgba(120,80,30,0.0)');
    g.fillStyle = rg; g.beginPath(); g.arc(0, 0, s * 0.5, 0, TAU); g.fill();
    g.strokeStyle = A.brassGrad(g, -s * 0.5, -s * 0.5, s, s); g.lineWidth = Math.max(1.5, s * 0.06);
    g.beginPath(); g.arc(0, 0, s * 0.46, Math.PI * 0.55, Math.PI * 1.45); g.stroke();
    // 台
    g.fillStyle = A.brassGrad(g, -s * 0.2, s * 0.14, s * 0.4, s * 0.16);
    g.beginPath(); g.ellipse(0, s * 0.22, s * 0.2, s * 0.08, 0, 0, TAU); g.fill();
    g.fillRect(-s * 0.06, s * 0.08, s * 0.12, s * 0.14);
    // ガラスの火屋
    g.fillStyle = 'rgba(220,240,255,0.16)'; A.rr(g, -s * 0.13, -s * 0.3, s * 0.26, s * 0.4, s * 0.1); g.fill();
    g.strokeStyle = 'rgba(230,245,255,0.45)'; g.lineWidth = 1; g.stroke();
    A.flame(g, 0, s * 0.04, s * 0.2 * (k || 1), t, x * 0.1 + y * 0.03);
    g.restore();
  };
  // 出口のレンズ（海路へ出ていく光の量を見せる）
  A.exitLens = function (g, x, y, r, val, o) {
    o = o || {};
    const hot = o.hot || 0;
    g.save();
    if (hot > 0 || (val != null && val > 0)) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const a = 0.25 + hot * 0.55;
      const gr = g.createRadialGradient(x, y, r * 0.5, x, y, r * 2.2); gr.addColorStop(0, 'rgba(255,210,120,' + a + ')'); gr.addColorStop(1, 'rgba(255,190,90,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.2, 0, TAU); g.fill(); g.restore();
    }
    g.fillStyle = A.brassGrad(g, x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
    g.beginPath(); g.arc(x, y, r * 1.14, 0, TAU); g.fill();
    g.strokeStyle = C.brassK; g.lineWidth = 1; g.stroke();
    const lg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
    const lit = val ? clamp(0.35 + Math.log2(1 + val) * 0.1, 0, 1) : 0;
    lg.addColorStop(0, A.mix('#1e2c4c', '#fff4d0', Math.max(lit, hot))); lg.addColorStop(1, A.mix('#0b1428', '#c87a26', Math.max(lit * 0.7, hot)));
    g.fillStyle = lg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 1;
    g.beginPath(); g.arc(x, y, r * 0.66, 0, TAU); g.stroke();
    // 番号の宝石
    A.laneGem(g, x - r * 0.95, y - r * 0.95, Math.max(3, r * 0.24), o.lane || 0, hot);
    const str = val == null ? '·' : (val >= 10000 && typeof I18N !== 'undefined' && I18N.big ? I18N.big(val) : String(val));
    const fs = Math.min(r * 0.95, (r * 1.75) / Math.max(1, str.length * 0.62));
    A.text(g, str, x, y + 1, fs * (1 + hot * 0.15), val ? (hot ? '#3a1c02' : '#fff6da') : 'rgba(255,255,255,0.35)', 'center', 900, val && !hot ? { stroke: 'rgba(40,20,0,0.65)', sw: 3 } : null);
    g.restore();
  };
  // 灯室の背景（木の壁、真鍮の枠、歯車）
  A.machineBack = function (g, L, t) {
    const m = L.mach, x = L.mx, w = L.mw;
    // 壁
    A.wood(g, m.x, m.y, m.w, m.h, 7, true);
    // 装置の筐体
    const hx = x + L.padX * 0.4, hy = L.btnUpY - 6, hw = w - L.padX * 0.8, hh = (L.btnDnY + L.btnH + 6) - hy;
    g.save(); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 14; g.shadowOffsetY = 4;
    A.rr(g, hx, hy, hw, hh, 12); g.fillStyle = '#20150c'; g.fill(); g.restore();
    A.rr(g, hx, hy, hw, hh, 12); g.lineWidth = 3; g.strokeStyle = A.brassGrad(g, hx, hy, hw, hh); g.stroke();
    // 窓の奥（暗い光路）
    const wy = L.Y0 - L.peek - 2, wh = 3 * L.cellH + 2 * L.peek + 4;
    A.rr(g, hx + 4, wy, hw - 8, wh, 8);
    const gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, '#060b18'); gr.addColorStop(0.5, '#0d1830'); gr.addColorStop(1, '#060b18');
    g.fillStyle = gr; g.fill();
    // 段の境目（三つの海路に対応）
    for (let r = 0; r < 3; r++) {
      const y = L.rowY(r);
      g.fillStyle = A.rgba(C.lane[r], 0.05); g.fillRect(hx + 4, y - L.cellH / 2, hw - 8, L.cellH);
    }
    // 四隅の歯車
    const gr0 = Math.max(8, Math.min(L.btnH * 0.42, 22));
    [[hx + 6, hy + 6, 1], [hx + hw - 6, hy + 6, -1], [hx + 6, hy + hh - 6, -1], [hx + hw - 6, hy + hh - 6, 1]].forEach(([gx, gy, d], i) => {
      A.gear(g, gx, gy, gr0, 9, (t || 0) * 0.3 * d + i, A.rgba('#b8893a', 0.55), 0.32);
    });
    // びょう
    for (let k = 0; k < 6; k++) { A.rivet(g, hx + hw * (k + 0.5) / 6, hy + 3, 1.8); A.rivet(g, hx + hw * (k + 0.5) / 6, hy + hh - 3, 1.8); }
  };
  // リールの枠（上下の軸受け）。held なら留め金を下ろす
  A.reelFrame = function (g, x, y0, w, h, peek, held, t) {
    const top = y0 - peek, bot = y0 + h + peek;
    g.fillStyle = A.brassGrad(g, x - 2, top - 6, w + 4, 6); g.fillRect(x - 2, top - 5, w + 4, 5);
    g.fillStyle = A.brassGrad(g, x - 2, bot, w + 4, 6); g.fillRect(x - 2, bot, w + 4, 5);
    // 軸
    A.rivet(g, x + w / 2, top - 2.5, 3); A.rivet(g, x + w / 2, bot + 2.5, 3);
    // 側面のレール
    g.fillStyle = 'rgba(210,160,74,0.35)'; g.fillRect(x - 2, top, 1.5, bot - top); g.fillRect(x + w + 0.5, top, 1.5, bot - top);
    if (held) {
      // 留め金（リールを押さえる真鍮の棒）
      const a = 0.85 + 0.15 * Math.sin(t * 4);
      g.save(); g.globalAlpha = a;
      for (const yy of [y0 - 3, y0 + h - 3]) {
        g.fillStyle = A.brassGrad(g, x - 4, yy, w + 8, 6); A.rr(g, x - 5, yy, w + 10, 6, 3); g.fill();
        g.strokeStyle = C.brassK; g.lineWidth = 1; g.stroke();
      }
      g.restore();
      g.lineWidth = 3; g.strokeStyle = C.gold; A.rr(g, x - 1, y0 - 1, w + 2, h + 2, 8); g.stroke();
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
