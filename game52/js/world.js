'use strict';
/* ほねおこし ― 地面の下のかたち。竜の背骨、地層、岩、化石、こはくの置き場所。 */
(function (root) {
  const HO = root.HO, U = HO.U;
  const W = HO.W = {};
  const CELL = W.CELL = 10, GY0 = W.GY0 = -400, GW = W.GW = 421, GH = W.GH = 421;
  W.X1 = (GW - 1) * CELL; W.Y1 = GY0 + (GH - 1) * CELL;

  W.surf = (x) => -150 * Math.exp(-Math.pow((x - 1500) / 330, 2)) - 70 * Math.exp(-Math.pow((x - 560) / 300, 2))
    - 60 * Math.exp(-Math.pow((x - 2950) / 420, 2)) - 12 * Math.sin(x / 170) + 6 * Math.sin(x / 61);

  /* ---- 節（ふし）＝竜の体の区切り。点は「骨の上の面」を通る線 ---- */
  W.SEC = [
    { id: 0, name: "꼬리 끝", layer: "풀뿌리층", dir: 1, gap: 74, thick: 20, count0: 0,
      pts: [[1480, -168], [1640, -146], [1900, -56], [2200, 62], [2550, 172], [2850, 292], [3100, 388], [3330, 430]] },
    { id: 1, name: "꼬리", layer: "붉은 흙층", dir: -1, gap: 84, thick: 25, headPt: 4,
      pts: [[3740, 200], [3745, 330], [3700, 440], [3590, 510], [3430, 534], [3250, 550], [2950, 622], [2600, 740], [2250, 802], [1900, 850], [1550, 960], [1250, 1080], [1000, 1122], [900, 1130]] },
    { id: 2, name: "허리", layer: "검은 바위층", dir: 1, gap: 92, thick: 31, headPt: 4,
      pts: [[470, 900], [465, 1030], [510, 1140], [620, 1212], [780, 1234], [960, 1246], [1250, 1292], [1600, 1400], [1950, 1500], [2250, 1540], [2600, 1640], [2950, 1770], [3200, 1826], [3300, 1836]] },
    { id: 3, name: "배", layer: "수정층", dir: -1, gap: 98, thick: 35, headPt: 4,
      pts: [[3740, 1590], [3745, 1730], [3700, 1850], [3590, 1922], [3430, 1946], [3290, 1954], [3100, 2010], [2850, 2180], [2600, 2292], [2400, 2272], [2200, 2182], [2000, 2202], [1750, 2342], [1500, 2424], [1300, 2394], [1120, 2342], [980, 2376], [880, 2402]] },
    { id: 4, name: "가슴", layer: "바람굴층", dir: 1, gap: 96, thick: 35, headPt: 4,
      pts: [[470, 2180], [465, 2310], [510, 2422], [620, 2492], [760, 2514], [900, 2520], [1200, 2592], [1480, 2702], [1620, 2690], [1770, 2608], [1880, 2602], [1990, 2642], [2200, 2722], [2480, 2842], [2630, 2830], [2770, 2752], [2880, 2744], [2980, 2776], [3150, 2852], [3330, 2886]],
      air: [[1500, 1945], [2500, 2945]] },
    { id: 5, name: "목", layer: "잔불층", dir: -1, gap: 90, thick: 31, headPt: 4,
      pts: [[3740, 2660], [3745, 2790], [3700, 2900], [3590, 2972], [3440, 2994], [3300, 3002], [3000, 3072], [2700, 3222], [2450, 3272], [2200, 3204], [2000, 3134], [1800, 3172], [1550, 3302], [1350, 3368], [1180, 3344], [1000, 3318], [820, 3350], [640, 3430], [500, 3482], [400, 3502]],
      gateX: 1500, skullX: 1262 }
  ];

  /* 掘れない岩盤（節と節のあいだ）。末尾は関門の手前まで、chamber は関門の上から部屋の天井 */
  W.BARS = [
    { a: [[0, 590], [700, 560], [1500, 500], [2300, 500], [2800, 505], [3110, 480]], b: [[3220, 280], [3290, 130], [3500, 76], [4200, 72]] },
    { a: [[4200, 1190], [3000, 1165], [2200, 1130], [1600, 1168], [1300, 1190], [1150, 1192]], b: [[1050, 960], [960, 830], [700, 770], [0, 765]] },
    { a: [[0, 1700], [1500, 1740], [2400, 1870], [2900, 1905], [3110, 1912]], b: [[3200, 1660], [3290, 1530], [3600, 1455], [4200, 1445]] },
    { a: [[4200, 2370], [3300, 2370], [2600, 2490], [2200, 2440], [1800, 2465], [1500, 2530], [1250, 2486], [1090, 2458]], b: [[1010, 2230], [950, 2110], [700, 2050], [0, 2045]] },
    { a: [[0, 2935], [900, 2850], [1500, 2905], [2000, 2960], [2480, 3040], [2750, 3010], [2960, 2952], [3130, 2952]], b: [[3225, 2710], [3300, 2590], [3600, 2520], [4200, 2510]] },
    { a: [[1510, 3800], [1510, 3420]], b: [[1500, 3160], [1500, 2900]] }
  ];

  /* はじめから空いている場所（円・だ円） */
  W.CAVES = [
    // 節の入口の部屋
    [3560, 330, 190, 190], [3420, 400, 150, 110], [3640, 250, 100, 120],
    [640, 1030, 185, 190], [790, 1110, 150, 105], [560, 950, 100, 120],
    [3560, 1720, 190, 200], [3420, 1800, 150, 110], [3640, 1650, 100, 120],
    [640, 2300, 185, 200], [790, 2380, 150, 105], [560, 2230, 100, 120],
    [3560, 2790, 190, 190], [3420, 2860, 150, 110], [3640, 2720, 100, 120],
    // 小さな洞
    [2350, 330, 120, 46], [2420, 350, 90, 40], [1050, 700, 150, 60], [1150, 730, 90, 50],
    [2900, 960, 140, 60], [2980, 990, 90, 40], [1500, 1560, 130, 56], [3050, 1430, 150, 60],
    // 水晶の広間
    [2630, 2090, 380, 160], [2320, 2070, 260, 110], [2900, 2020, 160, 80],
    [1560, 2270, 330, 120], [1760, 2230, 180, 90], [1300, 2250, 130, 80],
    // 風穴
    [1700, 2640, 190, 95], [1700, 2790, 90, 120], [1706, 2570, 96, 56], [2715, 2790, 200, 95], [2710, 2900, 86, 90],
    [2050, 3060, 160, 50]
  ];
  /* 竜の頭の広間（だ円） */
  W.HEADROOM = [[830, 3250, 480, 230], [560, 3420, 330, 220], [1150, 3280, 300, 140], [900, 3560, 420, 160], [400, 3560, 220, 150]];

  /* 吹き上げる風（竜のねいき） */
  W.WINDS = [{ x0: 1530, x1: 1870, y0: 2540, y1: 2900, sec: 4 }, { x0: 2550, x1: 2880, y0: 2680, y1: 2970, sec: 4 }];

  /* いっしょに起きる骨たち */
  W.PALS = [
    { id: 'mon', sec: 0, x: 1312, y: 0, onSurf: 30, a: 46, b: 40 },
    { id: 'chiki', sec: 0, x: 1960, y: 250, a: 56, b: 38 },
    { id: 'hyui', sec: 1, x: 1800, y: 640, a: 66, b: 46 },
    { id: 'gon', sec: 2, x: 1770, y: 1290, a: 68, b: 50 },
    { id: 'ruu', sec: 3, x: 2210, y: 2030, a: 80, b: 46 },
    { id: 'poro', sec: 4, x: 2230, y: 2580, a: 74, b: 50 }
  ];

  /* 掘りあてもの：層ごとに二つ。土の中で、ときどき小さく光る */
  W.FINDS = [
    { id: 'spade', sec: 0, x: 1532, y: 258 }, { id: 'vane', sec: 0, x: 2843, y: 32 },
    { id: 'bell', sec: 1, x: 2673, y: 1045 }, { id: 'scale', sec: 1, x: 1147, y: 963 },
    { id: 'dice', sec: 2, x: 1300, y: 1500 }, { id: 'gear', sec: 2, x: 2972, y: 1555 },
    { id: 'fish', sec: 3, x: 2908, y: 2349 }, { id: 'tablet', sec: 3, x: 1086, y: 2190 },
    { id: 'jar', sec: 4, x: 923, y: 2753 }, { id: 'print', sec: 4, x: 2611, y: 2580 },
    { id: 'lamp', sec: 5, x: 3573, y: 3119 }, { id: 'shell', sec: 5, x: 1646, y: 3020 }
  ];

  /* はずれた骨：節の何番目の骨が、どこに落ちているか */
  W.LOOSE = [
    { sec: 1, frac: 0.34, x: 2790, y: 880 },
    { sec: 1, frac: 0.70, x: 1460, y: 770 },
    { sec: 3, frac: 0.70, x: 1930, y: 2350 },
    { sec: 4, frac: 0.60, x: 1712, y: 2566, float: 1 },
    { sec: 5, frac: 0.22, x: 3060, y: 3300 },
    { sec: 5, frac: 0.70, x: 1950, y: 3330 }
  ];
  /* 背骨にのしかかる黒岩（節の割合, 大きさ） */
  W.ROCKDEF = [
    { sec: 2, frac: 0.27, r: 44 }, { sec: 2, frac: 0.58, r: 48 }, { sec: 2, frac: 0.86, r: 52 },
    { sec: 3, frac: 0.90, r: 46 },
    { sec: 5, frac: 0.40, r: 50 }, { sec: 5, frac: 0.88, r: 54 }
  ];
  /* 転がして割ると、こはくが出る玉石（任意） */
  W.GEODES = [[1180, 1420, 34], [2500, 1420, 34], [3960, 1720, 34], [820, 1560, 34], [2900, 2300, 34], [1050, 2730, 34], [3960, 2960, 34], [2380, 3400, 34], [3500, 3150, 34]];

  /* ---------------- 組み立て ---------------- */
  W.build = function () {
    const g = {};
    const N = GW * GH;
    const soil = g.soil = new Uint8Array(N), bed = g.bed = new Uint8Array(N), layer = g.layer = new Uint8Array(N).fill(255);
    const rnd = U.rng(5252);

    /* 背骨 */
    g.secs = W.SEC.map((d) => {
      const c = U.curve(d.pts, 6);
      const sg = d.dir;
      for (const p of c.pts) { p.nx = sg > 0 ? p.ty : -p.ty; p.ny = sg > 0 ? -p.tx : p.tx; p.air = false; }
      const S = { id: d.id, name: d.name, layer: d.layer, dir: d.dir, thick: d.thick, pts: c.pts, len: c.len, step: c.step, bones: [] };
      const headS = d.headPt ? c.knotS[d.headPt] : 0;
      let gateS = c.len - d.gap * 1.35;
      if (d.gateX) { let i = 0; while (d.dir < 0 ? c.pts[i].x > d.gateX : c.pts[i].x < d.gateX) i++; gateS = c.pts[i].s; }
      const nb = Math.round(c.len / d.gap), L = c.len / nb;
      S.gap = L;
      const inAir = (x, s) => (d.air || []).some((a) => x > a[0] && x < a[1]);
      for (const p of c.pts) p.air = inAir(p.x, p.s);
      let kk = 0;
      S.head = -1; S.gateS = gateS;
      for (let i = 0; i < nb; i++) {
        const s = (i + 0.5) * L;
        const p = S.at ? null : c.pts[Math.min(c.pts.length - 1, Math.round(s / c.step))];
        if (p.air) continue;
        if (d.skullX && p.x < d.skullX) continue;
        const counted = s > headS - L * 0.5 && s < gateS - L * 0.35;
        const b = { sec: d.id, i: S.bones.length, s, len: L, x: p.x, y: p.y, tx: p.tx, ty: p.ty, nx: p.nx, ny: p.ny, counted, k: counted ? kk++ : -1, missing: false, before: s <= headS - L * 0.5 };
        if (counted && S.head < 0) S.head = b.i;
        S.bones.push(b);
      }
      S.count = kk;
      S.headS = S.bones[S.head].s;
      const gp = c.pts[Math.min(c.pts.length - 1, Math.round(gateS / c.step))];
      S.gate = { x: gp.x + gp.nx * 46, y: gp.y + gp.ny * 46, r: 78, px: gp.x, py: gp.y, tx: gp.tx, ty: gp.ty, nx: gp.nx, ny: gp.ny };
      const e = c.pts[c.pts.length - 1];
      S.end = { x: e.x, y: e.y };
      return S;
    });
    g.counted = (S) => S.bones.filter((b) => b.counted);
    const boneAt = (sec, frac) => { const c = g.counted(g.secs[sec]); return c[Math.round(frac * (c.length - 1))]; };

    /* はずれた骨と岩 */
    g.loose = W.LOOSE.map((d, i) => { const b = boneAt(d.sec, d.frac); b.missing = true; return { i, sec: d.sec, bone: b.i, x: d.x, y: d.y, float: d.float || 0 }; });
    g.rocks = W.ROCKDEF.map((d, i) => { const b = boneAt(d.sec, d.frac); return { i, sec: d.sec, r: d.r, x: b.x + b.nx * (d.r - 8), y: b.y + b.ny * (d.r - 8), rail: true, kind: 'rock' }; });
    W.GEODES.forEach((q) => g.rocks.push({ i: g.rocks.length, sec: -1, r: q[2], x: q[0], y: q[1], rail: false, kind: 'geode' }));
    g.finds = W.FINDS.map((d, i) => Object.assign({ i }, d));
    g.pals = W.PALS.map((p) => Object.assign({}, p, p.onSurf !== undefined ? { y: W.surf(p.x) + p.onSurf } : {}));

    /* 岩盤を塗る */
    const field = (arr, x0, y0, x1, y1, f) => {
      const i0 = Math.max(0, Math.floor(x0 / CELL)), i1 = Math.min(GW - 1, Math.ceil(x1 / CELL));
      const j0 = Math.max(0, Math.floor((y0 - GY0) / CELL)), j1 = Math.min(GH - 1, Math.ceil((y1 - GY0) / CELL));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const v = f(i * CELL, j * CELL + GY0, arr[j * GW + i], j * GW + i);
        arr[j * GW + i] = v < 0 ? 0 : v > 255 ? 255 : v;
      }
    };
    g.field = field;
    const sd = (d) => 127.5 - d / 24 * 255;           // 境目からの距離 → 値（内側が大きい）
    g.sd = sd;
    const wob = (x, y) => 7 * Math.sin(x / 47 + y / 83) + 5 * Math.sin(x / 23 - y / 31);
    const line = (pts, half) => {
      for (let i = 0; i + 1 < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
        const m = half + 40;
        field(bed, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m,
          (x, y, v) => Math.max(v, sd(U.segDist(x, y, ax, ay, bx, by) - half - wob(x, y) * 0.7)));
      }
    };
    W.BARS.forEach((b, i) => {
      const G = g.secs[i].gate;
      line(b.a.concat([[G.px - G.nx * 34, G.py - G.ny * 34]]), 24);
      line([[G.px + G.nx * 122, G.py + G.ny * 122]].concat(b.b), 24);
    });
    field(bed, 0, GY0, W.X1, W.Y1, (x, y, v) => {
      const e = Math.min(x - 64, W.X1 - 64 - x) - wob(x, y) * 0.8;
      const deep = y - (W.surf(x) + 60);
      let q = Math.max(v, Math.min(sd(e), deep > 0 ? 255 : 0));
      return Math.max(q, sd(W.Y1 - 70 - y));
    });
    /* 関門の栓 */
    g.seals = g.secs.map((S) => {
      const list = [];
      const G = S.gate;
      const i0 = Math.floor((G.x - 120) / CELL), i1 = Math.ceil((G.x + 120) / CELL);
      const j0 = Math.floor((G.y - 120 - GY0) / CELL), j1 = Math.ceil((G.y + 120 - GY0) / CELL);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = i * CELL, y = j * CELL + GY0;
        const v = U.clamp(sd(U.hyp(x - G.x, y - G.y) - G.r), 0, 255) | 0;
        const id = j * GW + i;
        if (v > bed[id]) { list.push([id, v, bed[id]]); }
      }
      return list;
    });
    g.setSeal = (k, on) => { for (const q of g.seals[k]) bed[q[0]] = on ? q[1] : q[2]; };
    for (let k = 0; k < 6; k++) g.setSeal(k, true);

    /* 土 */
    field(soil, 0, GY0, W.X1, W.Y1, (x, y) => sd(W.surf(x) - y));
    const ell = (c, amp) => field(soil, c[0] - c[2] - 40, c[1] - c[3] - 40, c[0] + c[2] + 40, c[1] + c[3] + 40, (x, y, v) => {
      const dx = (x - c[0]) / c[2], dy = (y - c[1]) / c[3];
      const q = Math.hypot(dx, dy);
      const d = (q - 1) * Math.min(c[2], c[3]) + wob(x * 1.3, y * 1.3) * amp;
      return Math.min(v, sd(-d));
    });
    W.CAVES.forEach((c) => ell(c, 0.8));
    W.HEADROOM.forEach((c) => ell(c, 0.8));
    g.brush = (x, y, r) => {                          // 丸く削る。減った量を返す
      let cut = 0;
      field(soil, x - r - 14, y - r - 14, x + r + 14, y + r + 14, (cx, cy, v) => {
        const q = sd(r - U.hyp(cx - x, cy - y));
        if (q >= v) return v;
        const w = q < 0 ? 0 : q | 0;
        cut += v - w;
        return w;
      });
      return cut / 255;
    };
    /* 節の入口（先に出ている骨）と、関門の向こうの通り道 */
    g.secs.forEach((S, k) => {
      S.bones.forEach((b) => { b.pre = false; });
      const upto = k === 0 ? 3 : 1;
      for (const b of S.bones) if (b.before || (b.counted && b.k <= upto)) b.pre = true;
      for (const b of S.bones) if (!b.before && !b.counted) b.pre = true;
      for (const p of S.pts) {
        const pre = (p.s < S.headS + S.gap * (upto + 0.6)) || p.s > S.gateS - 10;
        if (pre && !p.air) g.brush(p.x + p.nx * 34, p.y + p.ny * 34, 40);
      }
      if (k > 0) for (const p of S.pts) if (p.s < S.headS) g.brush(p.x + p.nx * 70, p.y + p.ny * 70, 72);
      const E = S.end;
      if (k < 5) { g.brush(E.x + S.dir * 50, E.y - 20, 70); g.brush(E.x + S.dir * 130, E.y + 10, 80); }
    });
    // 岩盤のところの土は無いことにする（見た目と当たりを岩盤に任せる）
    for (let i = 0; i < N; i++) if (bed[i] > 127) soil[i] = 255;

    /* 層の番号（岩盤で仕切られた領域ごとに塗り広げる） */
    {
      const q = [];
      const put = (x, y, v) => { const id = Math.round((y - GY0) / CELL) * GW + Math.round(x / CELL); layer[id] = v; q.push(id); };
      g.secs.forEach((S, k) => { const b = S.bones[S.head + 2]; put(b.x + b.nx * 20, b.y + b.ny * 20, k); });
      put(800, 3300, 6);
      let h = 0;
      const spread = (cond) => {
        while (h < q.length) {
          const id = q[h++], x = id % GW, y = (id / GW) | 0, v = layer[id];
          const nb = [x > 0 ? id - 1 : -1, x < GW - 1 ? id + 1 : -1, y > 0 ? id - GW : -1, y < GH - 1 ? id + GW : -1];
          for (const n of nb) if (n >= 0 && layer[n] === 255 && cond(n)) { layer[n] = v; q.push(n); }
        }
      };
      spread((n) => bed[n] < 128);
      g.leak = null;
      h = 0; q.length = 0;
      for (let i = 0; i < N; i++) if (layer[i] !== 255) q.push(i);
      spread(() => true);
    }
    g.layerAt = (x, y) => layer[U.clamp(Math.round((y - GY0) / CELL), 0, GH - 1) * GW + U.clamp(Math.round(x / CELL), 0, GW - 1)];
    const samp = (a, x, y) => {
      let gx = x / CELL, gy = (y - GY0) / CELL;
      gx = gx < 0 ? 0 : gx > GW - 1.001 ? GW - 1.001 : gx; gy = gy < 0 ? 0 : gy > GH - 1.001 ? GH - 1.001 : gy;
      const i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j, k = j * GW + i;
      return (a[k] * (1 - fx) + a[k + 1] * fx) * (1 - fy) + (a[k + GW] * (1 - fx) + a[k + GW + 1] * fx) * fy;
    };
    g.sampSoil = (x, y) => samp(soil, x, y);
    g.sampBed = (x, y) => samp(bed, x, y);
    g.solid = (x, y) => { const a = samp(soil, x, y); if (a > 127.5) return a; const b = samp(bed, x, y); return b > a ? b : a; };

    /* 背骨からの距離（ものを置くとき用） */
    const railDist = (x, y) => { let m = 1e9; for (const S of g.secs) for (let i = 0; i < S.pts.length; i += 5) { const p = S.pts[i]; const d = U.hyp(p.x - x, p.y - y); if (d < m) m = d; } return m; };
    g.railDist = railDist;
    const clear = (x, y, r) => {
      if (samp(bed, x, y) > 20 || samp(bed, x + r, y) > 60 || samp(bed, x - r, y) > 60 || samp(bed, x, y + r) > 60 || samp(bed, x, y - r) > 60) return false;
      for (const k of g.rocks) if (U.hyp(k.x - x, k.y - y) < k.r + r + 6) return false;
      for (const k of g.pals) if (U.hyp(k.x - x, k.y - y) < k.a + r + 4) return false;
      for (const k of g.loose) if (U.hyp(k.x - x, k.y - y) < 40 + r) return false;
      for (const k of g.finds) if (U.hyp(k.x - x, k.y - y) < 34 + r) return false;
      return true;
    };

    /* 水晶（広間の壁ぞいと、背骨のそば） */
    g.crystals = [];
    const addCry = (x, y, r, ang, hue) => { g.crystals.push({ i: g.crystals.length, x, y, r, ang, hue }); };
    {
      const S = g.secs[3];
      const bands = [[0.10, 0.36], [0.40, 0.52], [0.56, 0.86]];
      for (const [a, b] of bands) {
        const cb = g.counted(S);
        const i0 = Math.round(a * cb.length), i1 = Math.round(b * cb.length);
        for (let i = i0; i < i1; i++) {
          const q = cb[i];
          if (q.missing) continue;
          if ((i - i0) % 5 === 4) continue;
          addCry(q.x + q.nx * (15 + (i % 2) * 5) + q.tx * 20, q.y + q.ny * (15 + (i % 2) * 5) + q.ty * 20, 17 + (i % 3) * 3, Math.atan2(q.ny, q.nx) + (rnd() - 0.5) * 0.4, i % 3);
        }
      }
      for (const c of [W.CAVES[23], W.CAVES[24], W.CAVES[26], W.CAVES[27]]) {
        const n = 13;
        for (let i = 0; i < n; i++) {
          const t = Math.PI + (i + 0.5) / n * Math.PI + (rnd() - 0.5) * 0.1;
          let x = c[0], y = c[1];
          const dx = Math.cos(t), dy = Math.sin(t);
          let k = 0;
          while (k < 600 && samp(soil, x, y) < 128) { x += dx * 6; y += dy * 6; k += 6; }
          if (k >= 600 || railDist(x, y) < 46 || !clear(x, y, 12)) continue;
          if (g.crystals.some((e) => U.hyp(e.x - x, e.y - y) < 34)) continue;
          addCry(x - dx * 6, y - dy * 6, 18 + rnd() * 12, t + Math.PI, (i + 1) % 3);
        }
      }
    }
    /* はじけ石 */
    g.blasts = [];
    {
      const S = g.secs[5], cb = g.counted(S);
      const put = (x, y) => { if (clear(x, y, 16)) g.blasts.push({ i: g.blasts.length, x, y, r: 20 }); };
      for (let i = 5; i < cb.length - 4; i += 1) {
        const q = cb[i];
        const phase = i % 9;
        if (phase < 5) put(q.x + q.nx * (62 + 14 * Math.sin(i * 1.7)), q.y + q.ny * (62 + 14 * Math.sin(i * 1.7)));
      }
      [[3250, 3200], [3350, 3260], [3440, 3330], [3150, 3260], [2350, 3370], [2250, 3420], [2150, 3380], [2050, 3420], [2500, 2990], [2380, 3080], [2700, 3110]].forEach((p) => put(p[0], p[1]));
    }

    /* こはく */
    g.amber = [];
    const addAm = (x, y, big) => { if (clear(x, y, 8) && samp(soil, x, y) > 200) { g.amber.push({ i: g.amber.length, x, y, big: big ? 1 : 0, v: big ? 5 : 1 }); return true; } return false; };
    for (const S of g.secs) for (const b of S.bones) if (b.counted && !b.pre && b.k % 3 === 1) addAm(b.x + b.nx * (30 + 14 * rnd()), b.y + b.ny * (30 + 14 * rnd()));
    // 化石・はずれた骨へ誘う、とびとびの粒
    const trail = (sec, x, y) => {
      const S = g.secs[sec];
      let best = null, bd = 1e9;
      for (const b of S.bones) if (b.counted) { const d = U.hyp(b.x - x, b.y - y); if (d < bd) { bd = d; best = b; } }
      const n = Math.floor(bd / 58);
      for (let i = 1; i < n; i++) { const t = i / n; addAm(best.x + (x - best.x) * t + (rnd() - 0.5) * 22, best.y + (y - best.y) * t + (rnd() - 0.5) * 22); }
    };
    g.pals.forEach((p, i) => { if (i) trail(p.sec, p.x, p.y); });
    g.loose.forEach((p) => { if (!p.float) trail(p.sec, p.x, p.y); });
    g.finds.forEach((p) => trail(p.sec, p.x, p.y));
    for (let t = 0; t < 900 && g.amber.length < 330; t++) {
      const x = 120 + rnd() * 3960, y = 60 + rnd() * 3500;
      if (railDist(x, y) < 60) continue;
      const n = 2 + (rnd() * 4 | 0);
      if (g.amber.some((a) => U.hyp(a.x - x, a.y - y) < 150)) continue;
      if (rnd() < 0.3) addAm(x, y, true);
      else for (let i = 0; i < n; i++) addAm(x + (rnd() - 0.5) * 70, y + (rnd() - 0.5) * 60);
    }
    return g;
  };
})(typeof window !== 'undefined' ? window : globalThis);
