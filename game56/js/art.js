/* 切り絵と影の描画。画像素材は使わず、すべてここに書いた座標から描く。
 * 黒い紙（body/taper）を重ね、cut で穴をあけ、gel で色紙を貼る。 */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;

  /* ---------- 道具 ---------- */
  function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function smooth(ctx, pts) { /* 閉じたなめらかな輪郭。[x,y,1] は角を立てる */
    const n = pts.length, P = i => pts[(i + n) % n];
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
      const k = 1 / 6, bs = b[2] ? 0 : k, cs = c[2] ? 0 : k;
      ctx.bezierCurveTo(b[0] + (c[0] - a[0]) * bs, b[1] + (c[1] - a[1]) * bs, c[0] - (d[0] - b[0]) * cs, c[1] - (d[1] - b[1]) * cs, c[0], c[1]);
    }
    ctx.closePath();
  }
  function spline(pts, step) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
      const m = Math.max(4, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / (step || 3)));
      for (let j = 0; j < m; j++) {
        const t = j / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(pts[pts.length - 1].slice()); return out;
  }
  function taperPath(ctx, pts) { /* 太さの変わる線 [x,y,半径] */
    const s = spline(pts), L = [], R = [];
    for (let i = 0; i < s.length; i++) {
      const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = Math.max(0.2, s[i][2]);
      L.push([s[i][0] - dy / l * r, s[i][1] + dx / l * r]); R.push([s[i][0] + dy / l * r, s[i][1] - dx / l * r]);
    }
    ctx.beginPath(); L.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    R.reverse().forEach(p => ctx.lineTo(p[0], p[1])); ctx.closePath();
    const a = s[0], b = s[s.length - 1];
    ctx.moveTo(a[0] + a[2], a[1]); ctx.arc(a[0], a[1], Math.max(.2, a[2]), 0, TAU, true);
    ctx.moveTo(b[0] + b[2], b[1]); ctx.arc(b[0], b[1], Math.max(.2, b[2]), 0, TAU, true);
  }
  /* 切り絵を組み立てる台。ink は紙の色 */
  function bench(ctx, ink) {
    const fill = c => { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = c; ctx.fill('nonzero'); };
    const hole = () => { ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000'; ctx.fill('nonzero'); ctx.globalCompositeOperation = 'source-over'; };
    const g = {
      ctx, ink,
      body: p => { smooth(ctx, p); fill(ink); }, taper: p => { taperPath(ctx, p); fill(ink); },
      poly: p => { ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); fill(ink); },
      oval: (x, y, a, b, r) => { ctx.beginPath(); ctx.ellipse(x, y, a, b === undefined ? a : b, r || 0, 0, TAU); fill(ink); },
      cut: p => { smooth(ctx, p); hole(); }, cutTaper: p => { taperPath(ctx, p); hole(); },
      cutOval: (x, y, a, b, r) => { ctx.beginPath(); ctx.ellipse(x, y, a, b === undefined ? a : b, r || 0, 0, TAU); hole(); },
      cutPoly: p => { ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); hole(); },
      gel: (p, col) => { smooth(ctx, p); hole(); smooth(ctx, p); fill(col); },
      gelTaper: (p, col) => { taperPath(ctx, p); hole(); taperPath(ctx, p); fill(col); },
      gelOval: (x, y, a, b, r, col) => { g.cutOval(x, y, a, b, r); ctx.beginPath(); ctx.ellipse(x, y, a, b, r || 0, 0, TAU); fill(col); }
    };
    return g;
  }

  /* ---------- 九体の影絵人形（200×200、地面は y=184） ---------- */
  const CREATURES = {
    1: g => { /* ねずみ */
      g.taper([[50, 168, 7], [22, 174, 5.5], [6, 150, 4.2], [20, 122, 3.2], [8, 96, 1.6]]);
      g.body([[172, 146, 1], [156, 122], [134, 108], [104, 96], [68, 104], [44, 134], [44, 170], [70, 184], [120, 184], [146, 172], [160, 158]]);
      g.oval(112, 92, 25, 28, .2); g.oval(138, 100, 14, 19, .5);
      g.cutOval(112, 93, 14, 17, .2);
      g.taper([[134, 158, 7], [150, 166, 5], [158, 158, 3.5]]); g.taper([[92, 182, 6], [124, 184, 4.5]]);
      g.cutOval(148, 132, 4.6, 5.4); g.cutTaper([[70, 124, .6], [58, 148, 2.4], [72, 172, .6]]);
      for (const a of [-14, -3, 9]) g.taper([[166, 146, 1.1], [182, 144 + a * .5, .9], [197, 140 + a, .4]]);
    },
    2: g => { /* かえる */
      g.body([[178, 112], [160, 92], [130, 88], [92, 104], [54, 138], [38, 172], [60, 184], [120, 182], [150, 160], [170, 134]]);
      g.oval(134, 82, 17, 17); g.oval(158, 86, 11, 12);
      g.taper([[62, 156, 24], [100, 142, 15], [64, 174, 9], [106, 183, 6], [122, 184, 3]]);
      g.taper([[142, 142, 10], [148, 166, 7], [168, 184, 4]]); g.taper([[158, 184, 3.4], [178, 182, 2.6]]);
      g.cutOval(136, 80, 9, 9); g.oval(139, 81, 4.4, 6);
      g.cutTaper([[176, 114, 1], [158, 120, 1.8], [136, 114, .8]]);
      g.cutOval(92, 122, 8, 5, -.5); g.cutOval(72, 140, 6, 4, -.6); g.cutOval(112, 108, 6, 4, -.4);
      g.cutTaper([[56, 166, .6], [82, 158, 2.2], [100, 152, .8]]);
    },
    3: g => { /* うさぎ */
      g.oval(38, 154, 14, 13);
      g.body([[146, 112], [116, 98], [74, 112], [46, 144], [48, 178], [84, 184], [136, 184], [156, 154]]);
      g.body([[178, 96], [164, 74], [140, 68], [120, 82], [120, 104], [140, 118], [166, 114]]);
      g.taper([[136, 78, 8], [118, 42, 11], [98, 8, 3]]); g.taper([[150, 74, 8], [146, 34, 11], [142, -4 + 6, 3]]);
      g.cutTaper([[132, 68, 1.5], [118, 40, 4.6], [105, 18, .8]]); g.cutTaper([[148, 62, 1.5], [145, 34, 4.6], [143, 12, .8]]);
      g.taper([[142, 146, 11], [148, 170, 8], [160, 183, 5]]); g.taper([[76, 182, 7], [116, 184, 5]]);
      g.cutOval(156, 90, 5, 6); g.cutTaper([[82, 128, .6], [62, 150, 2.6], [84, 176, .6]]);
    },
    4: g => { /* きつね */
      g.taper([[92, 172, 9], [54, 178, 19], [24, 146, 23], [30, 104, 17], [54, 76, 2]]);
      g.cutPoly([[24, 104], [32, 112], [38, 102], [46, 110], [56, 96], [58, 74], [38, 86]]);
      g.taper([[31, 94, 10], [42, 82, 6], [54, 74, 1]]);
      g.body([[148, 92], [124, 92], [100, 118], [84, 152], [84, 182], [140, 184], [154, 176], [150, 130]]);
      g.body([[186, 98, 1], [166, 78], [156, 62], [158, 26, 1], [138, 50], [128, 52], [110, 28, 1], [108, 66], [100, 92, 1], [122, 104], [136, 112], [160, 106]]);
      g.taper([[146, 140, 10], [150, 168, 7], [160, 184, 4.5]]);
      g.cutTaper([[138, 78, .8], [147, 81, 3.2], [156, 80, .6]]); g.cutPoly([[114, 42], [115, 60], [124, 56]]); g.cutPoly([[153, 40], [143, 54], [153, 60]]);
      g.cutTaper([[112, 126, .6], [98, 152, 2.6], [112, 176, .6]]);
    },
    5: g => { /* しか */
      for (const l of [[[58, 116, 14], [48, 146, 6], [54, 184, 3.6]], [[72, 122, 11], [72, 150, 5.4], [80, 184, 3.6]], [[122, 120, 11], [118, 150, 5.4], [112, 184, 3.6]], [[134, 116, 11], [142, 148, 5.2], [140, 184, 3.6]]]) g.taper(l);
      g.taper([[52, 108, 18], [88, 108, 19], [128, 108, 21]]);
      g.taper([[126, 104, 18], [144, 80, 11], [152, 62, 9]]);
      g.taper([[150, 60, 10], [168, 66, 7], [184, 74, 4]]);
      g.taper([[46, 98, 6], [36, 104, 4], [32, 114, 1]]); g.taper([[146, 56, 4], [130, 56, 5], [120, 52, 1]]);
      g.taper([[150, 52, 3.6], [136, 34, 3.4], [138, 12, 2.6], [150, -2 + 6, 1]]); g.taper([[137, 32, 2.8], [120, 26, 2.2], [112, 14, .8]]); g.taper([[138, 16, 2.4], [126, 8, 1.8], [122, 0, .8]]);
      g.taper([[158, 52, 3.6], [168, 34, 3.4], [166, 14, 2.6], [178, 4, 1]]); g.taper([[168, 34, 2.8], [184, 28, 2.2], [190, 16, .8]]);
      g.cutOval(160, 62, 3.4, 3.8); for (const p of [[64, 100], [80, 96], [96, 101], [112, 96], [72, 112], [90, 114], [106, 111]]) g.cutOval(p[0], p[1], 3.4, 2.8, .3);
    },
    6: g => { /* おおかみ */
      g.taper([[66, 172, 10], [34, 180, 13], [4, 164, 2]]);
      g.body([[150, 104], [126, 72], [104, 84], [82, 116], [60, 156], [62, 184], [136, 184], [156, 150]]);
      g.taper([[126, 100, 26], [138, 72, 18], [146, 58, 14]]);
      g.taper([[144, 60, 14], [160, 36, 8.5], [172, 12, 3.6]]); g.taper([[150, 66, 10], [172, 46, 5], [186, 34, 1.6]]);
      g.poly([[134, 46], [104, 34], [122, 68]]); g.poly([[128, 58], [98, 54], [120, 80]]);
      g.taper([[140, 140, 11], [148, 168, 7], [160, 184, 4.5]]);
      for (let i = 0; i < 5; i++) g.poly([[150 + i * 1.5, 92 + i * 12], [166 + (i % 2) * 3, 108 + i * 12], [148 + i, 108 + i * 12]]);
      for (let i = 0; i < 5; i++) g.poly([[106 - i * 10, 82 + i * 17], [88 - i * 9, 84 + i * 17], [98 - i * 9, 100 + i * 17]]);
      g.cutTaper([[140, 54, .6], [148, 50, 2.8], [150, 42, .5]]); g.cutTaper([[96, 126, .6], [80, 156, 3], [96, 180, .6]]);
      g.cutTaper([[124, 96, .5], [132, 112, 2], [130, 132, .5]]);
    },
    7: g => { /* くま */
      g.taper([[66, 100, 21], [34, 78, 16], [26, 42, 14]]); g.taper([[142, 100, 21], [170, 78, 16], [178, 42, 14]]);
      for (const [x, d] of [[26, -1], [178, 1]]) for (let i = -1.5; i < 2; i++) g.taper([[x + i * 7, 34, 3.4], [x + i * 9 + d * 2, 20, 2.2], [x + i * 9 + d * 5, 10, .6]]);
      g.body([[104, 62], [62, 82], [46, 130], [48, 170], [66, 186], [92, 180], [104, 172], [116, 180], [142, 186], [160, 170], [162, 130], [146, 82]]);
      g.oval(104, 56, 35, 30); g.oval(76, 32, 12, 12); g.oval(132, 32, 12, 12);
      g.cutOval(76, 33, 5.5, 5.5); g.cutOval(132, 33, 5.5, 5.5);
      g.cutTaper([[86, 50, .8], [93, 53, 3.2], [98, 56, .8]]); g.cutTaper([[122, 50, .8], [115, 53, 3.2], [110, 56, .8]]);
      g.cut([[92, 66], [104, 62], [116, 66], [118, 78], [104, 86], [90, 78]]); g.oval(104, 67, 6, 4); g.taper([[96, 78, 1], [104, 81, 1.6], [112, 78, 1]]);
      g.cutTaper([[72, 104, .8], [86, 120, 5], [104, 126, 6.4], [122, 120, 5], [136, 104, .8]]);
    },
    8: g => { /* とら */
      g.taper([[40, 108, 9], [12, 100, 7.5], [2 + 4, 66, 6.6], [24, 40, 6.6], [44, 48, 6]]);
      for (const l of [[[52, 122, 19], [38, 152, 9], [48, 182, 6]], [[72, 128, 14], [80, 156, 8], [74, 183, 6]], [[126, 126, 15], [116, 156, 8.5], [104, 183, 6]], [[142, 120, 16], [158, 148, 9], [156, 182, 6.5]]]) g.taper(l);
      for (const x of [54, 80, 98, 164]) g.taper([[x - 6, 183, 4], [x + 8, 184, 3.4]]);
      g.taper([[48, 114, 24], [92, 112, 23], [134, 106, 28]]);
      g.body([[196, 88], [184, 70], [164, 58], [140, 64], [130, 86], [140, 112], [162, 122], [178, 116], [174, 104, 1], [194, 100]]);
      g.oval(142, 60, 11, 11); g.oval(166, 55, 9, 9); g.cutOval(142, 61, 5, 5);
      g.cutTaper([[162, 82, .8], [171, 84, 3.4], [180, 79, .6]]);
      g.cutPoly([[176, 104], [172, 111], [170, 104]]);
      for (const [x, y, h, k] of [[42, 94, 24, 7], [58, 91, 30, 7], [75, 90, 26, 5], [92, 90, 30, 4], [108, 87, 26, 1]]) g.cutTaper([[x, y, .8], [x + k, y + h * .5, 3.6], [x + k * .4, y + h, .5]]);
      for (const [x, y] of [[8, 86], [7, 70], [14, 54], [28, 41]]) g.cutTaper([[x - 6, y - 2, 1.6], [x + 7, y + 3, 1.6]]);
      g.cutTaper([[128, 78, .8], [138, 84, 2.8], [146, 84, .5]]); g.cutTaper([[128, 94, .8], [140, 97, 2.8], [150, 93, .5]]); g.cutTaper([[152, 64, .6], [155, 72, 2.2], [156, 78, .5]]);
      g.cutTaper([[40, 132, 1.8], [54, 138, .6]]); g.cutTaper([[150, 136, 1.8], [164, 132, .6]]);
    },
    9: g => { /* りゅう */
      const sp = [[14, 176, 2], [44, 186, 8], [86, 176, 14], [92, 144, 17], [58, 122, 18], [34, 92, 18.5], [56, 58, 18.5], [98, 56, 17], [132, 66, 15]];
      const s = spline(sp, 3);
      for (let i = 10; i < s.length - 8; i += 6) { const a = s[i - 2], b = s[i + 2], q = s[i]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); const nx = dy / l, ny = -dx / l; g.poly([[q[0] + nx * q[2] * .8 - dx / l * 5, q[1] + ny * q[2] * .8 - dy / l * 5], [q[0] + nx * (q[2] + 10) - dx / l * 5, q[1] + ny * (q[2] + 10) - dy / l * 5], [q[0] + nx * q[2] * .8 + dx / l * 5, q[1] + ny * q[2] * .8 + dy / l * 5]]); }
      g.taper(sp);
      g.taper([[74, 130, 9], [104, 120, 6], [118, 134, 4.4]]); for (const a of [-.3, .5, 1.2]) g.taper([[118, 134, 3.4], [118 + Math.cos(a) * 11, 134 + Math.sin(a) * 11, 2], [118 + Math.cos(a + .4) * 18, 134 + Math.sin(a + .4) * 18, .5]]);
      g.taper([[92, 70, 9], [100, 92, 6], [122, 98, 4.4]]); for (const a of [-.6, .2, 1]) g.taper([[122, 98, 3.4], [122 + Math.cos(a) * 11, 98 + Math.sin(a) * 11, 2], [122 + Math.cos(a + .4) * 18, 98 + Math.sin(a + .4) * 18, .5]]);
      g.body([[196, 48], [180, 38], [162, 36], [146, 28], [128, 40], [120, 64], [134, 84], [152, 84], [186, 88, 1], [170, 74], [160, 66, 1], [182, 64], [198, 58]]);
      g.taper([[140, 34, 5], [120, 18, 3.6], [98, 14, 1]]); g.taper([[118, 18, 2.6], [112, 6, .8]]); g.taper([[150, 30, 4], [140, 12, 3], [124, 2, .8]]);
      for (const [x, y, a] of [[124, 48, 2.9], [122, 60, 3.2], [124, 74, 2.7], [132, 84, 2.2]]) g.taper([[x, y, 6], [x + Math.cos(a) * 14, y + Math.sin(a) * 14, 3.4], [x + Math.cos(a + .3) * 26, y + Math.sin(a + .3) * 24, .5]]);
      g.taper([[188, 58, 1.8], [196, 76, 1.5], [184, 100, 1.2], [194, 122, .5]]); g.taper([[190, 44, 1.8], [196, 28, 1.4], [184, 14, .5]]);
      g.cutTaper([[150, 48, .8], [159, 50, 3.6], [168, 46, .6]]); g.cutOval(188, 50, 2, 1.6);
      for (let i = 14; i < s.length - 14; i += 7) { const q = s[i], a = s[i - 2], b = s[i + 2], t = Math.atan2(b[1] - a[1], b[0] - a[0]); const p = d => [q[0] + Math.cos(t + d) * q[2] * .55, q[1] + Math.sin(t + d) * q[2] * .55]; const u = p(2.4), v = p(0), w = p(-2.4); g.cutTaper([[u[0], u[1], .6], [v[0], v[1], 1.6], [w[0], w[1], .6]]); }
    }
  };

  const cache = {};
  const SC = 3, PAD = 14;
  /* 影絵人形の絵。soft>0 でぼかした影になる */
  function creature(r, col, soft) {
    const key = r + '|' + col + '|' + (soft || 0);
    if (cache[key]) return cache[key];
    const c = mk((200 + PAD * 2) * SC, (200 + PAD * 2) * SC), x = c.getContext('2d');
    x.scale(SC, SC); x.translate(PAD, PAD); CREATURES[r](bench(x, col));
    return (cache[key] = soft ? blur(c, soft * SC) : c);
  }
  /* 縮めて伸ばすぼかし（ctx.filter のない環境でも同じ絵になる） */
  function blur(src, px) {
    const k = Math.max(1, px / 1.6); let c = src;
    let w = src.width, h = src.height; const tw = Math.max(8, w / k), th = Math.max(8, h / k);
    while (w > tw * 1.9) { w = Math.max(tw, w / 2); h = Math.max(th, h / 2); const d = mk(w, h), x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, d.width, d.height); c = d; }
    while (w < src.width) { w = Math.min(src.width, w * 1.8); h = Math.min(src.height, h * 1.8); const d = mk(w, h), x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, d.width, d.height); c = d; }
    return c;
  }
  /* 足もと中央 (x,y) を基準に、高さ h で描く */
  function drawCreature(ctx, r, x, y, h, o) {
    o = o || {};
    const im = creature(r, o.col || '#140d14', o.soft || 0), k = h / 190;
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(o.flip ? -k : k, k * (o.sy || 1)); ctx.globalAlpha *= o.a === undefined ? 1 : o.a;
    ctx.drawImage(im, -100 - PAD, -184 - PAD, 200 + PAD * 2, 200 + PAD * 2); ctx.restore();
  }

  root.Art = { mk, smooth, spline, taperPath, bench, blur, creature, drawCreature, CREATURES, TAU };
})(window);
