// REALMFORGE I — TOWN ／ 描画。箱庭を好きな角度・倍率で映す。
// 立体物は「断面の積み重ね」を、いまの角度と倍率で1枚の絵にまとめて（キャッシュ）から並べる。
(function (root) {
  'use strict';
  const RF = root.RF, N = RF.N, VT = RF.VT, WS = N * VT, B = RF.B;
  const KY = 0.6, KZ = 0.8;          // 見下ろしの傾き（地面のつぶれ・高さののび）
  const SLAB = 24;                   // 箱庭の土台の厚み
  const R = RF.Render = { KY, KZ };
  const cam = R.cam = { x: WS / 2, y: WS / 2, th: 0, s: 2, tx: WS / 2, ty: WS / 2, tth: 0, ts: 2 };
  let cv, ctx, gc, gx, sc, sx, cos = 1, sin = 0;
  let scratch, scx;
  const hex = c => '#' + (c & 0xffffff).toString(16).padStart(6, '0');
  const M = () => RF.Models;

  R.stamp = 1; R.t = 0; R.night = { a: 0, r: 255, g: 255, b: 255, l: 0, key: 0 };
  R.parts = []; R.floats = []; R.fx = new Map(); R.anim = new Map(); R.dirty = []; R.opts = { night: true, px: 0 };
  R.stats = { items: 0, rebuilt: 0, ms: 0 };

  R.init = function (canvas) {
    cv = R.cv = canvas; ctx = R.ctx = cv.getContext('2d');
    gc = document.createElement('canvas'); gc.width = gc.height = WS; gx = gc.getContext('2d');
    sc = document.createElement('canvas'); sc.width = sc.height = WS; sx = sc.getContext('2d');
    scratch = document.createElement('canvas'); scx = scratch.getContext('2d');
    makeSprites();
    R.resize();
  };
  R.resize = function () {
    const w = window.innerWidth, h = window.innerHeight;
    R.px = R.opts.px || (w >= 2300 ? 3 : 2);
    R.W = Math.ceil(w / R.px); R.H = Math.ceil(h / R.px);
    cv.width = R.W; cv.height = R.H;
    cv.style.width = (R.W * R.px) + 'px'; cv.style.height = (R.H * R.px) + 'px';
    ctx.imageSmoothingEnabled = false;
    R.stamp++;
  };

  // ───────── 座標 ─────────
  R.w2s = function (wx, wy, wz) {
    const dx = wx - cam.x, dy = wy - cam.y;
    return [R.W / 2 + (dx * cos - dy * sin) * cam.s, R.H / 2 + (dx * sin + dy * cos) * cam.s * KY - (wz || 0) * cam.s * KZ];
  };
  R.s2g = function (px, py) {
    const rx = (px - R.W / 2) / cam.s, ry = (py - R.H / 2) / (cam.s * KY);
    return [cam.x + rx * cos + ry * sin, cam.y - rx * sin + ry * cos];
  };
  R.pickTile = function (px, py) { const g = R.s2g(px, py); return [Math.floor(g[0] / VT), Math.floor(g[1] / VT)]; };
  // 建物を選ぶ：視線を高さ方向にたどり、箱に当たるいちばん手前のものを返す
  R.pickBuilding = function (S, px, py) {
    const g0 = R.s2g(px, py), k = KZ / KY, dx = sin * k, dy = cos * k;
    let best = null, bd = -1e9;
    for (const b of S.blds) {
      const m = bldModel(b, S), hgt = (b.built < 1 ? 8 : m.h) * 0.92;
      const x0 = b.x * VT + 1, y0 = b.y * VT + 1, x1 = (b.x + b.size) * VT - 1, y1 = (b.y + b.size) * VT - 1;
      let t0 = 0, t1 = hgt, ok = true;
      for (const [p, d, lo, hi] of [[g0[0], dx, x0, x1], [g0[1], dy, y0, y1]]) {
        if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) { ok = false; break; } }
        else { let a = (lo - p) / d, c = (hi - p) / d; if (a > c) { const q = a; a = c; c = q; } t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) { ok = false; break; } }
      }
      if (!ok) continue;
      const cx = (b.x + b.size / 2) * VT - cam.x, cy = (b.y + b.size / 2) * VT - cam.y, dep = cx * sin + cy * cos;
      if (dep > bd) { bd = dep; best = b; }
    }
    return best;
  };
  R.pickWalker = function (S, px, py) {
    let best = null, bd = 9;
    for (const w of S.walkers) {
      const p = walkerPos(w), q = R.w2s(p[0], p[1], 0), s = Math.max(1, cam.s);
      const d = Math.max(Math.abs(px - q[0]) / (3.5 * s), Math.abs(py - (q[1] - 3.5 * s)) / (5 * s));
      if (d < 1 && d < bd) { bd = d; best = w; }
    }
    return best;
  };
  R.focus = function (wx, wy, s, snap) { cam.tx = wx; cam.ty = wy; if (s) cam.ts = s; if (snap) { cam.x = wx; cam.y = wy; if (s) cam.s = s; R.stamp++; } };

  // ───────── モデルの選び方 ─────────
  function wallMask(S, b) {
    const f = (x, y) => { const t = RF.Sim.at(S, x, y); return t && (t.type === 'wall' || t.type === 'tower' || t.type === 'gate' || t.type === 'castle') ? 1 : 0; };
    return f(b.x, b.y - 1) | (f(b.x + 1, b.y) << 1) | (f(b.x, b.y + 1) << 2) | (f(b.x - 1, b.y) << 3);
  }
  function waterSide(S, b) {
    let best = -1, bn = 0;
    const cnt = (x0, y0, x1, y1) => { let n = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < N && y < N && S.base[y * N + x] === 1) n++; return n; };
    const c = [cnt(b.x, b.y + 2, b.x + 1, b.y + 3), cnt(b.x - 2, b.y, b.x - 1, b.y + 1), cnt(b.x, b.y - 2, b.x + 1, b.y - 1), cnt(b.x + 2, b.y, b.x + 3, b.y + 1)];
    for (let k = 0; k < 4; k++) if (c[k] > bn) { bn = c[k]; best = k; }
    return best;
  }
  function working(b) { return b.built >= 1 && b.cyc && b.staff > 0 && b.on; }
  function bldModel(b, S, fr0) {
    const m = M();
    switch (b.type) {
      case 'house': return m.get('house', b.lvl, b.seed % 6, b.rot);
      case 'center': return m.get('center', S.tier, 0, 0);
      case 'castle': return m.get('castle', b.lvl || 1, 0, b.rot);
      case 'windmill': { const a = R.anim.get(b.id) || 0; return m.get('windmill', fr0 ? 0 : Math.floor(a * 7) % 6, 0, b.rot); }
      case 'sawmill': {
        if (b.cb && b.cb.indexOf('waterwheel') >= 0) {
          if (b._ws === undefined || b._wsS !== R.layoutStamp) { b._ws = waterSide(S, b); b._wsS = R.layoutStamp; }
          if (b._ws >= 0) { const a = R.anim.get(b.id) || 0; return m.get('sawmill', (b._ws - b.rot + 4) % 4, fr0 ? 0 : Math.floor(a * 6) % 4, b.rot); }
        }
        return m.get('sawmill', -1, 0, b.rot);
      }
      case 'wall': if (b._mk === undefined || b._mkS !== R.layoutStamp) { b._mk = wallMask(S, b); b._mkS = R.layoutStamp; } return m.get('wall', b._mk, 0, 0);
      case 'tower': return m.get('tower', b.seed & 1, 0, 0);
      case 'garden': return m.get('garden', b.seed % 3, 0, 0);
      case 'lamp': case 'well': case 'fountain': case 'statue': return m.get(b.type, 0, 0, 0);
      default: return m.get(b.type, 0, 0, b.rot);
    }
  }
  R.bldModel = bldModel;
  R.layoutStamp = 1;
  const BROAD = [0, 0, 1, 1, 2, 3, 7, 1], CONI = [4, 5, 6, 5];
  function featModel(S, i) {
    const f = S.feat[i], v = S.fvar[i], y = (i / N) | 0;
    if (f === 1) { const con = (v % 10) < (y < 15 ? 7 : y < 24 ? 3 : 1); return M().get('tree', con ? CONI[(v >> 3) & 3] : BROAD[(v >> 3) & 7], 0, 0); }
    if (f === 2) return M().get('rock', v % 3, 0, 0);
    if (f === 3) return M().get('ore', v % 2, 0, 0);
    return M().get('crystal', v % 3, 0, 0);
  }
  function featJit(S, i) { const v = S.fvar[i]; return S.feat[i] === 1 ? [((v >> 2) & 3) * 1.6 - 2.4, ((v >> 5) & 3) * 1.6 - 2.4] : [0, 0]; }

  // ───────── 積層描画 ─────────
  // 断面を下から順に、回転とつぶしをかけて重ねる。1段の厚みぶん、同じ断面を1ドットずつ繰り返す。
  function stack(x, m, th, s, ax, ay, kind, zmax) {
    const c = Math.cos(th), sn = Math.sin(th), a = s * c, b = s * KY * sn, cc = -s * sn, d = s * KY * c;
    const step = s * KZ, rep = Math.max(1, Math.ceil(step)), hw = m.w / 2, hd = m.d / 2;
    const img = kind ? m.emis : null;
    const skip = step < 0.55;
    for (const L of m.layers) {
      if (zmax !== undefined && L.z >= zmax) break;
      if (skip && (L.z & 1) && L.z < m.h - 1) continue;
      for (let j = 1; j <= rep; j++) {
        x.setTransform(a, b, cc, d, ax, ay - (L.z + j / rep) * step);
        x.drawImage(img || (j === rep ? m.top : m.side), L.sx, L.sy, L.w, L.h, L.x - hw, L.y - hd, L.w, L.h);
      }
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
  }
  function extent(m, th, s) {
    const c = Math.abs(Math.cos(th)), sn = Math.abs(Math.sin(th));
    const hw = (c * m.w + sn * m.d) / 2 * s, hh = (sn * m.w + c * m.d) / 2 * s * KY;
    return { w: Math.ceil(hw * 2) + 4, h: Math.ceil(hh * 2 + m.h * s * KZ) + 4, ax: Math.ceil(hw) + 2, ay: Math.ceil(hh * 2 + m.h * s * KZ) + 2 - Math.ceil(hh) };
  }
  // 絵の作り直しは重いので、
  //  ・角度は 128 等分、倍率は動いている間 5% きざみにまるめて、同じ絵を使い回す
  //  ・1こまに使える時間（deadline まで）を超えたぶんは古い絵のまま出し、次のこまに回す（古い順に作り直す）
  //    （1枚ごとの時間を足し合わせると時計の粗さで狂うので、こまの頭からの締め切り時刻で見る）
  let deadline = 0;
  R.sth = 0; R.ss = 2; R.frame = 0;
  function sprite(m, force) {
    let c = m.cache;
    if (!c) c = m.cache = { stamp: 0, c: document.createElement('canvas'), nk: -1, s: 1, fr: -1 };
    if (c.stamp !== R.stamp && (force || !c.stamp || performance.now() < deadline)) {
      const e = extent(m, R.sth, R.ss);
      c.c.width = e.w; c.c.height = e.h; c.w = e.w; c.h = e.h; c.ax = e.ax; c.ay = e.ay;
      const x = c.c.getContext('2d'); x.imageSmoothingEnabled = false;
      stack(x, m, R.sth, R.ss, e.ax, e.ay, 0);
      c.stamp = R.stamp; c.s = R.ss; c.es = 0; c.nk = -1; c.fr = R.frame;
      R.stats.rebuilt++;
    }
    return c;
  }
  // 夜の絵：昼の絵に色をかぶせ、灯る部分を足す
  function nightSprite(m) {
    const c = sprite(m), nt = R.night;
    if (c.nk === nt.key) return c.n;
    if (!c.n) c.n = document.createElement('canvas');
    c.n.width = c.w; c.n.height = c.h;
    const x = c.n.getContext('2d'); x.imageSmoothingEnabled = false;
    x.drawImage(c.c, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(' + nt.r + ',' + nt.g + ',' + nt.b + ',' + nt.a + ')';
    x.fillRect(0, 0, c.w, c.h);
    if (m.emis && nt.l > 0.02) {
      if (c.es !== c.stamp) {
        if (!c.e) c.e = document.createElement('canvas');
        c.e.width = c.w; c.e.height = c.h;
        const ex = c.e.getContext('2d'); ex.imageSmoothingEnabled = false;
        stack(ex, m, R.sth, c.s, c.ax, c.ay, 1);
        c.es = c.stamp;
      }
      x.globalCompositeOperation = 'lighter'; x.globalAlpha = nt.l;
      x.drawImage(c.e, 0, 0);
    }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    c.nk = nt.key;
    return c.n;
  }
  function img(m) { return R.night.a > 0.01 ? nightSprite(m) : sprite(m).c; }
  function drawModel(m, px, py, sxs, sys) {
    const im = img(m), c = m.cache, k = cam.s / c.s;
    if (k === 1 && (sxs === undefined || (sxs === 1 && sys === 1))) ctx.drawImage(im, Math.round(px - c.ax), Math.round(py - c.ay));
    else { sxs = (sxs || 1) * k; sys = (sys || 1) * k; ctx.drawImage(im, Math.round(px - c.ax * sxs), Math.round(py - c.ay * sys), Math.round(c.w * sxs), Math.round(c.h * sys)); }
  }
  // 途中の高さまで（建設中）
  function drawPartial(m, px, py, zmax) {
    const e = extent(m, R.sth, cam.s);
    if (scratch.width < e.w || scratch.height < e.h) { scratch.width = Math.max(scratch.width, e.w); scratch.height = Math.max(scratch.height, e.h); }
    scx.setTransform(1, 0, 0, 1, 0, 0); scx.clearRect(0, 0, e.w, e.h); scx.imageSmoothingEnabled = false;
    stack(scx, m, R.sth, cam.s, e.ax, e.ay, 0, zmax);
    const nt = R.night;
    if (nt.a > 0.01) { scx.globalCompositeOperation = 'source-atop'; scx.fillStyle = 'rgba(' + nt.r + ',' + nt.g + ',' + nt.b + ',' + nt.a + ')'; scx.fillRect(0, 0, e.w, e.h); scx.globalCompositeOperation = 'source-over'; }
    ctx.drawImage(scratch, 0, 0, e.w, e.h, Math.round(px - e.ax), Math.round(py - e.ay), e.w, e.h);
  }
  // 輪郭（選択・仮置き）
  let silC, silX;
  function silhouette(m, col) {
    const c = sprite(m, true);
    if (!silC) { silC = document.createElement('canvas'); silX = silC.getContext('2d'); }
    silC.width = c.w; silC.height = c.h;
    silX.drawImage(c.c, 0, 0); silX.globalCompositeOperation = 'source-in'; silX.fillStyle = col; silX.fillRect(0, 0, c.w, c.h); silX.globalCompositeOperation = 'source-over';
    return silC;
  }
  // 建設バーの見本絵
  R.thumb = function (m, size, th) {
    th = th === undefined ? -0.62 : th;
    let s = 4;
    for (; s > 0.4; s -= 0.1) { const e = extent(m, th, s); if (e.w <= size && e.h <= size) break; }
    const e = extent(m, th, s), c = document.createElement('canvas');
    c.width = size; c.height = size;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    stack(x, m, th, s, Math.round((size - e.w) / 2) + e.ax, size - (e.h - e.ay) - Math.max(0, ((size - e.h) / 2) | 0));
    return c;
  };

  // ───────── 地面 ─────────
  let Wf = null, Ff = null, DL = null, gSeed = -1;
  function prepGround(S) {
    if (gSeed === S.seed && Wf) return;
    gSeed = S.seed; Wf = new Float32Array(N * N); DL = RF.World.landDist(S.base, 6);
    Ff = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) { Wf[i] = S.base[i] === 1 ? 1 : 0; Ff[i] = S.base[i] === 2 ? 1 : 0; }
  }
  function bil(F, wx, wy) {
    const fx = (wx - 7.5) / 16, fy = (wy - 7.5) / 16;
    let x0 = Math.floor(fx), y0 = Math.floor(fy); const tx = fx - x0, ty = fy - y0;
    const xa = x0 < 0 ? 0 : x0 > N - 1 ? N - 1 : x0, xb = x0 + 1 < 0 ? 0 : x0 + 1 > N - 1 ? N - 1 : x0 + 1;
    const ya = y0 < 0 ? 0 : y0 > N - 1 ? N - 1 : y0, yb = y0 + 1 < 0 ? 0 : y0 + 1 > N - 1 ? N - 1 : y0 + 1;
    return (F[ya * N + xa] * (1 - tx) + F[ya * N + xb] * tx) * (1 - ty) + (F[yb * N + xa] * (1 - tx) + F[yb * N + xb] * tx) * ty;
  }
  const rgb = c => 0xff000000 | ((c & 255) << 16) | (c & 0xff00) | ((c >> 16) & 255);
  const G = [0x76ae4d, 0x7fb753, 0x88be59, 0x6fa648], GF = [0x8cc25a, 0x96c960, 0xa0cf68, 0x84ba54];
  const PAVE = { market: 1, chapel: 1, tavern: 1, cathedral: 1, mage: 1, trade: 1, smithy: 1, fountain: 2, statue: 2, well: 2 };
  const NOYARD = { garden: 1, lamp: 1, wall: 1, tower: 1, gate: 1, pasture: 1, castle: 1 };
  function groundPx(S, wx, wy, bm) {
    const tx = wx >> 4, ty = wy >> 4, i = ty * N + tx, lx = wx & 15, ly = wy & 15;
    const h = RF.hash2(wx, wy, 31);
    let c;
    const wv = bil(Wf, wx, wy);
    if (wv > 0.5) {
      const d = bil(DL, wx, wy) + (RF.noise(wx, wy, 9, 3) - 0.5) * 0.8;
      c = d < 0.75 ? 0x7fd0e2 : d < 1.5 ? 0x62bcd9 : d < 2.4 ? 0x4eaad0 : 0x4199c4;
      if (wv < 0.55) c = 0xd5f2f4;
      else if (h < 0.012) c = 0x8fd8e8;
    } else if (wv > 0.34) {
      c = h < 0.12 ? 0xd9c690 : 0xe6d6a2;
    } else {
      // 肥えた土は、マスの角を丸めて草むらになじませる
      const fert = bil(Ff, wx, wy) + (RF.noise(wx, wy, 6, 12) - 0.5) * 0.7 > 0.5;
      const n = RF.noise(wx, wy, 38, 7) * 0.55 + RF.noise(wx, wy, 11, 8) * 0.45 + (fert ? 0.02 : 0);
      const pal = fert ? GF : G;
      c = n < 0.4 ? pal[3] : n < 0.52 ? pal[0] : n < 0.64 ? pal[1] : pal[2];
      const patch = RF.noise(wx, wy, 22, 15);
      if (h < 0.035) c = RF.shade(c, 0.88);
      else if (h > 0.985) c = fert ? (h > 0.991 ? [0xf5f0e0, 0xf0d860, 0xf0a0c0][(wx + wy) % 3] : RF.shade(c, 1.1)) : (h > 0.9965 && patch > 0.55 ? 0xf5f0e0 : RF.shade(c, 1.1));
    }
    if (S.field[i]) {
      const fert = S.base[i] === 2, row = ly % 3;
      c = row === 0 ? (fert ? 0x7a4f2c : 0x8a5d35) : (fert ? 0x93643a : 0xa27245);
      if (h < 0.06) c = RF.shade(c, 0.9);
      if ((lx === 0 && !fl(S, tx - 1, ty)) || (lx === 15 && !fl(S, tx + 1, ty)) || (ly === 0 && !fl(S, tx, ty - 1)) || (ly === 15 && !fl(S, tx, ty + 1))) c = 0x6d8f45;
    }
    const id = S.bld[i];
    if (id) {
      const b = bm.get(id);
      if (b && !NOYARD[b.type]) {
        const x0 = b.x * 16, y0 = b.y * 16, sz = b.size * 16;
        const pv = PAVE[b.type];
        if (pv === 2) {
          if (Math.hypot(wx + 0.5 - x0 - 8, wy + 0.5 - y0 - 8) < 7.6) c = ((wx + (wy >> 2 & 1) * 2) % 4 === 0 || wy % 4 === 0) ? 0x99948b : (h < 0.3 ? 0xb9b4a9 : 0xaea99e);
        } else {
          const e = Math.min(wx - x0, wy - y0, x0 + sz - 1 - wx, y0 + sz - 1 - wy), lim = b.type === 'center' ? 1 : 2;
          if (e > lim || (e === lim && h < 0.5)) {
            if (pv) c = ((wx + ((wy >> 2) & 1) * 2) % 4 === 0 || wy % 4 === 0) ? 0x99948b : (h < 0.3 ? 0xb9b4a9 : 0xaea99e);
            else { c = b.type === 'center' ? 0xc9aa78 : 0xbfa272; if (h < 0.08) c = 0xae915f; else if (h > 0.95) c = 0xd4b98a; }
          }
        }
      }
    }
    const r = S.road[i];
    if (r === 1 || r === 2) {
      const k = R._conn[i];
      const inR = (x, y) => {
        if (x >= 3 && x <= 12 && y >= 3 && y <= 12) {
          if ((x === 3 || x === 12) && (y === 3 || y === 12)) { const nn = y === 3 ? (k & 1) : (k & 4), ww = x === 3 ? (k & 8) : (k & 2); return !!(nn || ww); }
          return true;
        }
        if (x >= 3 && x <= 12) return y < 3 ? !!(k & 1) : !!(k & 4);
        if (y >= 3 && y <= 12) return x < 3 ? !!(k & 8) : !!(k & 2);
        return false;
      };
      if (inR(lx, ly)) {
        const edge = !inR(lx - 1, ly) || !inR(lx + 1, ly) || !inR(lx, ly - 1) || !inR(lx, ly + 1);
        if (r === 1) { c = edge ? 0xb08c56 : 0xcaa66e; if (!edge) { if (h < 0.05) c = 0xb99560; else if (h > 0.96) c = 0xdcc08e; } }
        else {
          const mort = ((wx + ((wy >> 2) & 1) * 2) & 3) === 0 || (wy & 3) === 0;
          const st = RF.hash2((wx + ((wy >> 2) & 1) * 2) >> 2, wy >> 2, 5);
          c = edge ? 0x827d75 : mort ? 0x8f8a81 : st < 0.3 ? 0xb5b0a5 : st > 0.8 ? 0xa29d93 : 0xaba69b;
        }
      }
    }
    return rgb(c);
  }
  function fl(S, x, y) { return x >= 0 && y >= 0 && x < N && y < N && S.field[y * N + x]; }
  function connBits(S, bm) {
    const k = R._conn = new Uint8Array(N * N);
    const doors = new Map();
    for (const b of S.blds) if (b.door >= 0 && !B[b.type].noroad) { if (!doors.has(b.door)) doors.set(b.door, []); doors.get(b.door).push(b); }
    for (let i = 0; i < N * N; i++) {
      if (!S.road[i]) continue;
      const x = i % N, y = (i / N) | 0;
      let v = 0;
      if (y > 0 && S.road[i - N]) v |= 1; if (x < N - 1 && S.road[i + 1]) v |= 2; if (y < N - 1 && S.road[i + N]) v |= 4; if (x > 0 && S.road[i - 1]) v |= 8;
      if (y === N - 1) v |= 4;
      const ds = doors.get(i);
      if (ds) for (const b of ds) {
        if (y > 0 && S.bld[i - N] === b.id) v |= 1; if (x < N - 1 && S.bld[i + 1] === b.id) v |= 2; if (y < N - 1 && S.bld[i + N] === b.id) v |= 4; if (x > 0 && S.bld[i - 1] === b.id) v |= 8;
      }
      k[i] = v;
    }
  }
  function redraw(S, x0, y0, x1, y1) {
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(N - 1, x1); y1 = Math.min(N - 1, y1);
    if (x1 < x0 || y1 < y0) return;
    const w = (x1 - x0 + 1) * 16, h = (y1 - y0 + 1) * 16;
    const im = gx.createImageData(w, h), p = new Uint32Array(im.data.buffer), bm = R.bmap;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) p[py * w + px] = groundPx(S, x0 * 16 + px, y0 * 16 + py, bm);
    gx.putImageData(im, x0 * 16, y0 * 16);
    // 影
    sx.save(); sx.beginPath(); sx.rect(x0 * 16, y0 * 16, w, h); sx.clip(); sx.clearRect(x0 * 16, y0 * 16, w, h);
    const seen = new Set();
    for (let y = Math.max(0, y0 - 1); y <= Math.min(N - 1, y1 + 4); y++) for (let x = Math.max(0, x0 - 5); x <= Math.min(N - 1, x1 + 1); x++) {
      const i = y * N + x;
      if (S.feat[i]) { const m = featModel(S, i), j = featJit(S, i); sx.drawImage(m.shadow.c, x * 16 + j[0], y * 16 + j[1] - m.shadow.oy); }
      if (S.road[i] === 3) { const m = M().get('bridge', 0, 0, bridgeRot(S, i)); sx.drawImage(m.shadow.c, x * 16, y * 16 - m.shadow.oy); }
      const id = S.bld[i];
      if (id && !seen.has(id)) { seen.add(id); const b = bm.get(id); if (b && b.built >= 1) { const m = bldModel(b, S, true); sx.drawImage(m.shadow.c, b.x * 16, b.y * 16 - m.shadow.oy); } }
    }
    sx.restore();
  }
  function bridgeRot(S, i) { const x = i % N; return ((x > 0 && S.road[i - 1]) || (x < N - 1 && S.road[i + 1])) && !(S.road[i - N] || S.road[i + N]) ? 1 : 0; }
  R.markDirty = function (x0, y0, x1, y1) { R.dirty.push([x0, y0, x1, y1]); };
  R.rebuildAll = function (S) {
    prepGround(S);
    R.bmap = new Map(); for (const b of S.blds) R.bmap.set(b.id, b);
    connBits(S, R.bmap);
    redraw(S, 0, 0, N - 1, N - 1);
    makeSides(S);
    R.dirty.length = 0; R.layoutStamp++;
    glints = [];
    for (let i = 0; i < N * N; i++) if (S.base[i] === 1 && RF.hash2(i, 3, 9) < 0.55) glints.push([(i % N) * 16 + RF.hash2(i, 1, 2) * 16, ((i / N) | 0) * 16 + RF.hash2(i, 2, 2) * 16, RF.hash2(i, 5, 2) * 6.28]);
  };

  // 土台の側面（土の断面と、端から落ちる滝）
  let sides = [], falls = [[], [], [], []], glints = [];
  function makeSides(S) {
    sides = []; falls = [[], [], [], []];
    for (let e = 0; e < 4; e++) {
      const c = document.createElement('canvas'); c.width = WS; c.height = SLAB + 10;
      const x = c.getContext('2d'), im = x.createImageData(WS, SLAB + 10), p = new Uint32Array(im.data.buffer);
      for (let u = 0; u < WS; u++) {
        const t = u >> 4, ti = e === 0 ? t : e === 1 ? (N - 1) + t * N : e === 2 ? (N - 1) * N + (N - 1 - t) : (N - 1 - t) * N;
        const water = S.base[ti] === 1;
        if (water && (u & 15) === 0) falls[e].push(u);
        const dep = SLAB - 5 + RF.noise(u, e * 50, 14, 3) * 9 + RF.noise(u, e * 50, 4, 4) * 4;
        for (let v = 0; v < SLAB + 10; v++) {
          if (v > dep) break;
          let c2;
          if (water && v < SLAB + 8) c2 = v < 2 ? 0x8fd8e8 : (RF.hash2(u, v >> 2, 5) < 0.3 ? 0x9fdcec : 0x5fb6d6);
          else if (v < 2) c2 = 0x5f9a40;
          else if (v < 4) c2 = RF.hash2(u, v, 3) < 0.5 ? 0x6d8f45 : 0x7a5a3a;
          else { const n = RF.noise(u, v * 2.2, 6, e + 9); c2 = v > dep - 3 ? 0x4a3a30 : n < 0.3 ? 0x6b4c33 : n > 0.72 ? 0x8a6a48 : 0x7a5a3c; if (RF.hash2(u >> 1, v >> 1, 6) < 0.05) c2 = 0x9a948a; if (v > 14 && RF.noise(u, v, 5, 2) > 0.62) c2 = 0x6f6a66; }
          p[v * WS + u] = rgb(c2);
        }
      }
      x.putImageData(im, 0, 0);
      sides.push(c);
    }
  }

  // ───────── 小さな絵（住民・光・雲・数字） ─────────
  const TUNIC = [0xc9544a, 0x4f7fc7, 0x5aa456, 0xe0b84a, 0x9b6fc0, 0xd98a4a, 0x4aa8a8, 0xb8b0a0];
  const HAIR = [0x5a3a22, 0x2e2a28, 0xc9a35a, 0x8a4a2a, 0xd8d0c0, 0x7a5a3a];
  const CARRY = { wood: 0x8a5f38, plank: 0xd9ad74, stone: 0xb5afa2, tool: 0x8c96a8, fish: 0x9fc0d8, wheat: 0xe3c552, flour: 0xf3f0e7, bread: 0xd9a05a, ore: 0xb8623a, wool: 0xf3f0e7, cloth: 0x6f8fd8, ale: 0xd9a03a };
  let folk, folkN, folkKey = -1, glow = [], clouds = [], stars = [];
  function makeSprites() {
    folk = document.createElement('canvas'); folk.width = TUNIC.length * 6 * 2; folk.height = 8 * HAIR.length;
    const x = folk.getContext('2d');
    const rows = ['.hhh.', '.sss.', 'ttttt', 'ttttt', '.ttt.', '.l.l.', '.l.l.'], rowsB = ['.hhh.', '.sss.', 'ttttt', 'ttttt', '.ttt.', '.ll..', '..l.l'];
    for (let hi = 0; hi < HAIR.length; hi++) for (let ti = 0; ti < TUNIC.length; ti++) for (let f = 0; f < 2; f++) {
      const rr = f ? rowsB : rows;
      for (let y = 0; y < 7; y++) for (let xx = 0; xx < 5; xx++) {
        const ch = rr[y][xx]; if (ch === '.') continue;
        x.fillStyle = hex(ch === 'h' ? HAIR[hi] : ch === 's' ? 0xf0c8a0 : ch === 't' ? (y === 3 ? RF.shade(TUNIC[ti], 0.85) : TUNIC[ti]) : 0x4a3a30);
        x.fillRect((ti * 2 + f) * 6 + xx, hi * 8 + y, 1, 1);
      }
    }
    folkN = document.createElement('canvas'); folkN.width = folk.width; folkN.height = folk.height;
    for (const col of [[255, 214, 140], [120, 220, 255], [255, 150, 70]]) {
      const g = document.createElement('canvas'); g.width = g.height = 64;
      const gx2 = g.getContext('2d'), gr = gx2.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(' + col + ',0.9)'); gr.addColorStop(0.35, 'rgba(' + col + ',0.42)'); gr.addColorStop(1, 'rgba(' + col + ',0)');
      gx2.fillStyle = gr; gx2.fillRect(0, 0, 64, 64);
      glow.push(g);
    }
    const r = RF.rng(5);
    for (let i = 0; i < 9; i++) {
      const c = document.createElement('canvas'); c.width = 96; c.height = 28;
      const cx = c.getContext('2d');
      cx.fillStyle = '#fff';
      for (let k = 0; k < 9; k++) { const w = 14 + r() * 30, h2 = 5 + r() * 9, px = r() * (96 - w), py = 12 - h2 / 2 + r() * 8; cx.fillRect(px | 0, py | 0, w | 0, h2 | 0); cx.fillRect((px + 3) | 0, (py - 2) | 0, (w - 6) | 0, (h2 + 4) | 0); }
      clouds.push({ c, x: r(), y: r(), sp: 0.3 + r() * 0.7, sc: 1 + ((r() * 3) | 0) });
    }
    for (let i = 0; i < 90; i++) stars.push([r(), r() * 0.7, r()]);
  }
  const DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001001001', '8': '111101111101111', '9': '111101111001111', '+': '000010111010000', '-': '000000111000000', '%': '101001010100101' };
  function drawNum(str, px, py, col, sh) {
    px = Math.round(px - str.length * 2); py = Math.round(py);
    for (let pass = sh ? 0 : 1; pass < 2; pass++) {
      ctx.fillStyle = pass ? col : sh;
      for (let k = 0; k < str.length; k++) { const d = DIG[str[k]]; if (!d) continue; for (let i = 0; i < 15; i++) if (d[i] === '1') ctx.fillRect(px + k * 4 + (i % 3) + (pass ? 0 : 1), py + ((i / 3) | 0) + (pass ? 0 : 1), 1, 1); }
    }
  }
  R.drawNum = drawNum;

  // ───────── 昼と夜 ─────────
  const DAY = 300;
  const KEYS = [[0, 255, 255, 255, 0, 0], [0.5, 255, 255, 255, 0, 0], [0.585, 255, 150, 90, 0.2, 0.25], [0.66, 70, 56, 126, 0.38, 0.9], [0.71, 30, 38, 92, 0.45, 1], [0.9, 30, 38, 92, 0.45, 1], [0.95, 235, 140, 150, 0.24, 0.35], [1, 255, 255, 255, 0, 0]];
  const SKY = [[0, 0x8fd2f2, 0xdaf2f4], [0.5, 0x8fd2f2, 0xdaf2f4], [0.585, 0x7a8fd0, 0xf6b878], [0.66, 0x3a3a7a, 0xc0707a], [0.71, 0x0e1436, 0x2c3c70], [0.9, 0x0e1436, 0x2c3c70], [0.95, 0x6a7ac0, 0xf4b0a8], [1, 0x8fd2f2, 0xdaf2f4]];
  function setTime(S) {
    let t = ((S.time / DAY) + 0.12) % 1;
    if (!R.opts.night) t = 0.2;
    if (R.forceT !== undefined && R.forceT !== null) t = R.forceT;
    R.dayT = t;
    let k = 0; while (k < KEYS.length - 2 && KEYS[k + 1][0] <= t) k++;
    const a = KEYS[k], b = KEYS[k + 1], f = (t - a[0]) / (b[0] - a[0]);
    const nt = R.night;
    nt.r = Math.round(a[1] + (b[1] - a[1]) * f); nt.g = Math.round(a[2] + (b[2] - a[2]) * f); nt.b = Math.round(a[3] + (b[3] - a[3]) * f);
    nt.a = Math.round((a[4] + (b[4] - a[4]) * f) * 50) / 50; nt.l = Math.round((a[5] + (b[5] - a[5]) * f) * 20) / 20;
    nt.r = (nt.r >> 3) << 3; nt.g = (nt.g >> 3) << 3; nt.b = (nt.b >> 3) << 3;
    nt.key = nt.a > 0.01 ? ((nt.r << 16) ^ (nt.g << 8) ^ nt.b) * 64 + nt.a * 50 + nt.l * 2000 : 0;
    const sa = SKY[k], sb = SKY[k + 1];
    R.sky = [RF.mix(sa[1], sb[1], f), RF.mix(sa[2], sb[2], f)];
  }

  // ───────── 効果 ─────────
  function part(x, y, z, vx, vy, vz, life, c, sz, kind) { if (R.parts.length < 900) R.parts.push({ x, y, z, vx, vy, vz, life, max: life, c, sz, kind }); }
  R.burst = function (wx, wy, wz, n, kind, spread) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, sp = (spread || 10) * (0.3 + Math.random());
      if (kind === 'dust') part(wx + Math.cos(a) * 3, wy + Math.sin(a) * 3, 0.5, Math.cos(a) * sp, Math.sin(a) * sp, 3 + Math.random() * 5, 0.5 + Math.random() * 0.4, 0xd8c8a0, 2, 'dust');
      else if (kind === 'spark') part(wx + (Math.random() - 0.5) * (spread || 10), wy + (Math.random() - 0.5) * (spread || 10), wz + Math.random() * 6, 0, 0, 10 + Math.random() * 14, 0.6 + Math.random() * 0.6, Math.random() < 0.5 ? 0xfff2b0 : 0xffffff, 1, 'spark');
      else if (kind === 'fire') { const el = Math.random() * 1.2 + 0.3; part(wx, wy, wz, Math.cos(a) * sp * Math.cos(el), Math.sin(a) * sp * Math.cos(el), sp * Math.sin(el) * 1.3, 0.9 + Math.random() * 0.7, spread && spread.c ? spread.c : 0xffd060, 1, 'fire'); }
    }
  };
  R.firework = function (wx, wy, wz, col) {
    for (let i = 0; i < 46; i++) {
      const a = Math.random() * 6.283, el = (Math.random() - 0.3) * 1.5, sp = 22 + Math.random() * 14;
      part(wx, wy, wz, Math.cos(a) * Math.cos(el) * sp, Math.sin(a) * Math.cos(el) * sp, Math.sin(el) * sp + 6, 1.0 + Math.random() * 0.7, col, 1, 'fire');
    }
  };
  R.float = function (wx, wy, wz, icon, text, col) { R.floats.push({ x: wx, y: wy, z: wz, icon, text, col: col || '#fff', t: 0 }); };
  R.bounce = function (id, kind) { R.fx.set(id, { t: 0, kind: kind || 'pop' }); };

  function walkerPos(w) {
    const lane = w.k === 'stroll' ? 0.12 : 0.2;
    return [(w.x - w.dy * lane) * VT, (w.y + w.dx * lane) * VT];
  }

  // ───────── 1こま描く ─────────
  const pool = [];
  let nItems = 0;
  function push(d, k, a, px, py, b) { let o = pool[nItems]; if (!o) o = pool[nItems] = {}; o.d = d; o.k = k; o.a = a; o.px = px; o.py = py; o.b = b; nItems++; }

  R.draw = function (S, ui, dt) {
    const t0 = performance.now();
    R.t += dt;
    // カメラ
    const kk = 1 - Math.exp(-dt * 11);
    const ps = cam.s, pth = cam.th;
    cam.x += (cam.tx - cam.x) * kk; cam.y += (cam.ty - cam.y) * kk;
    cam.s += (cam.ts - cam.s) * kk; cam.th += (cam.tth - cam.th) * kk;
    if (Math.abs(cam.ts - cam.s) < 0.004) cam.s = cam.ts;
    if (Math.abs(cam.tth - cam.th) < 0.0015) cam.th = cam.tth;
    // 絵づくりに使う角度と倍率（段階にまるめる）
    const sth = Math.round(cam.th / (6.283185307 / 128)) * (6.283185307 / 128);
    let ss = cam.s === cam.ts ? cam.s : Math.exp(Math.round(Math.log(cam.s) / 0.05) * 0.05);
    // 回している間だけ、絵を半分の細かさで作る（止まったら元の細かさで作り直す）
    if (sth !== R.sth) R.spin = 0.22; else R.spin = Math.max(0, (R.spin || 0) - dt);
    if (R.spin > 0 && ss >= 1.5) ss *= 0.5;
    if (sth !== R.sth || ss !== R.ss) { R.sth = sth; R.ss = ss; R.stamp++; }
    R.frame++; deadline = t0 + (R.budget || 6);
    cos = Math.cos(cam.th); sin = Math.sin(cam.th);
    const s = cam.s, W = R.W, H = R.H;
    R.stats.rebuilt = 0;
    setTime(S);
    ui_photo = !!(ui && ui.photo);
    const nt = R.night, isNight = nt.a > 0.01;

    // 地面の描き直し
    R.bmap = new Map(); for (const b of S.blds) R.bmap.set(b.id, b);
    if (R.dirty.length) {
      connBits(S, R.bmap); R.layoutStamp++;
      let n = 0;
      for (const d of R.dirty) { if (n++ > 40) { redraw(S, 0, 0, N - 1, N - 1); break; } redraw(S, d[0] - 1, d[1] - 1, d[2] + 1, d[3] + 1); }
      R.dirty.length = 0;
    }

    // 空
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, hex(R.sky[0])); g.addColorStop(1, hex(R.sky[1]));
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (nt.l > 0.3) { ctx.fillStyle = '#fff'; for (const st of stars) { ctx.globalAlpha = (nt.l - 0.3) * (0.4 + 0.6 * Math.abs(Math.sin(R.t * (0.5 + st[2]) + st[2] * 9))); ctx.fillRect((st[0] * W + cam.th * 40) % W | 0, (st[1] * H) | 0, 1, 1); } ctx.globalAlpha = 1; }
    for (const c of clouds) {
      const xx = (((c.x * (W + 300) + R.t * c.sp * 3 - cam.th * 120 * c.sp) % (W + 300)) + (W + 300)) % (W + 300) - 150;
      ctx.globalAlpha = isNight ? 0.12 : 0.5; ctx.drawImage(c.c, xx | 0, (c.y * H * 0.9) | 0, 96 * c.sc, 28 * c.sc);
    }
    ctx.globalAlpha = 1;

    // 土台の側面
    const cor = [[0, 0], [WS, 0], [WS, WS], [0, WS]], nrm = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (let e = 0; e < 4; e++) {
      if (nrm[e][0] * sin + nrm[e][1] * cos <= 0.001) continue;
      const A = R.w2s(cor[e][0], cor[e][1], 0), Bp = R.w2s(cor[(e + 1) % 4][0], cor[(e + 1) % 4][1], 0);
      ctx.setTransform((Bp[0] - A[0]) / WS, (Bp[1] - A[1]) / WS, 0, s * KZ, A[0], A[1]);
      ctx.drawImage(sides[e], 0, 0);
      const lit = 0.5 + 0.5 * (nrm[e][0] * RF.SUN.LX + nrm[e][1] * RF.SUN.LY);
      ctx.fillStyle = 'rgba(20,10,30,' + (0.34 * (1 - lit)).toFixed(3) + ')'; ctx.fillRect(0, 0, WS, SLAB - 5);
      ctx.fillStyle = '#e8f8fc';
      for (const u of falls[e]) for (let k = 0; k < 5; k++) { const v = ((R.t * 26 + k * 9 + u * 0.37) % (SLAB + 26)); ctx.globalAlpha = v > SLAB ? Math.max(0, 0.7 - (v - SLAB) / 26) : 0.7; ctx.fillRect(u + ((k * 5 + 2) % 15), v, 1.4, 4); }
      ctx.globalAlpha = 1;
      if (isNight) { ctx.fillStyle = 'rgba(' + nt.r + ',' + nt.g + ',' + nt.b + ',' + nt.a + ')'; ctx.fillRect(0, 0, WS, SLAB + 4); }
    }

    // 地面と影
    const o = R.w2s(0, 0, 0);
    const ga = s * cos, gb = s * KY * sin, gcc = -s * sin, gd = s * KY * cos;
    ctx.setTransform(ga, gb, gcc, gd, o[0], o[1]);
    ctx.drawImage(gc, 0, 0);
    ctx.globalAlpha = 0.3; ctx.drawImage(sc, 0, 0); ctx.globalAlpha = 1;
    if (isNight) { ctx.fillStyle = 'rgba(' + nt.r + ',' + nt.g + ',' + nt.b + ',' + nt.a + ')'; ctx.fillRect(0, 0, WS, WS); }

    // 見えている範囲（マス）
    const tall = 80 * s * KZ, mg = 20;
    const c1 = R.s2g(-mg, -mg), c2 = R.s2g(W + mg, -mg), c3 = R.s2g(-mg, H + mg + tall), c4 = R.s2g(W + mg, H + mg + tall);
    const vx0 = Math.max(0, Math.floor(Math.min(c1[0], c2[0], c3[0], c4[0]) / VT)), vx1 = Math.min(N - 1, Math.floor(Math.max(c1[0], c2[0], c3[0], c4[0]) / VT));
    const vy0 = Math.max(0, Math.floor(Math.min(c1[1], c2[1], c3[1], c4[1]) / VT)), vy1 = Math.min(N - 1, Math.floor(Math.max(c1[1], c2[1], c3[1], c4[1]) / VT));

    // 灯りの輪（地面に落ちる光）
    if (nt.l > 0.05) {
      ctx.globalCompositeOperation = 'lighter';
      for (const b of S.blds) {
        if (b.built < 1) continue;
        if (b.type === 'house') { if (b.res > 0) { ctx.globalAlpha = nt.l * 0.34; ctx.drawImage(glow[0], b.x * VT - 6, b.y * VT - 6, 28, 28); } continue; }
        const m = bldModel(b, S, true);
        for (const L of m.meta.lights) { ctx.globalAlpha = nt.l * (L[4] === 2 ? 0.55 + 0.1 * Math.sin(R.t * 9 + b.id) : 0.5); ctx.drawImage(glow[L[4] || 0], b.x * VT + L[0] - L[3] / 2, b.y * VT + L[1] - L[3] / 2, L[3], L[3]); }
      }
      for (let y = vy0; y <= vy1; y++) for (let x = vx0; x <= vx1; x++) if (S.feat[y * N + x] === 4) { ctx.globalAlpha = nt.l * 0.5; ctx.drawImage(glow[1], x * VT - 7, y * VT - 7, 30, 30); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    } else if (S.tier === 0 && S.center) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 + 0.04 * Math.sin(R.t * 9);
      ctx.drawImage(glow[2], S.center.x * VT + 24 - 14, S.center.y * VT + 24 - 14, 28, 28);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }

    // 地面の上の案内（範囲・マス・つながり）
    if (ui) drawGroundUi(S, ui, vx0, vy0, vx1, vy1);

    // 水のきらめき
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = isNight ? '#8fa8e0' : '#eafcff';
    for (const gl of glints) {
      const a = Math.sin(R.t * 1.6 + gl[2]);
      if (a < 0.55) continue;
      const p = R.w2s(gl[0], gl[1], 0);
      if (p[0] < 0 || p[1] < 0 || p[0] > W || p[1] > H) continue;
      ctx.fillRect(p[0] | 0, p[1] | 0, a > 0.85 ? Math.max(2, s) : Math.max(1, s * 0.6), 1);
    }

    // 立体物を集めて、奥から順に
    nItems = 0;
    const hwS = W / 2, hhS = H / 2;
    const proj = (wx, wy) => { const dx = wx - cam.x, dy = wy - cam.y; return [hwS + (dx * cos - dy * sin) * s, hhS + (dx * sin + dy * cos) * s * KY, dx * sin + dy * cos]; };
    for (let y = vy0; y <= vy1; y++) for (let x = vx0; x <= vx1; x++) {
      const i = y * N + x;
      if (S.feat[i]) {
        const j = featJit(S, i), p = proj(x * VT + 8 + j[0], y * VT + 8 + j[1]);
        if (p[0] > -30 * s && p[0] < W + 30 * s && p[1] > -10 * s && p[1] < H + 30 * s) push(p[2], 0, i, p[0], p[1]);
      }
      if (S.field[i]) {
        const own = S._fown ? S._fown[i] : 0, f = own ? R.bmap.get(own) : null;
        const st = f && f.built >= 1 ? (f.cyc ? 1 + Math.min(2, Math.floor(f.prog * 3)) : (f.buf > 0 || f.out ? 0 : 1)) : 0;
        if (st) { const p = proj(x * VT + 8, y * VT + 8); if (p[0] > -20 * s && p[0] < W + 20 * s && p[1] > -10 * s && p[1] < H + 12 * s) push(p[2] - 0.5, 1, st, p[0], p[1]); }
      }
      if (S.road[i] === 3) { const p = proj(x * VT + 8, y * VT + 8); push(p[2] - 2, 2, i, p[0], p[1]); }
    }
    for (const b of S.blds) {
      const p = proj((b.x + b.size / 2) * VT, (b.y + b.size / 2) * VT), rad = b.size * 12 * s;
      if (p[0] < -rad || p[0] > W + rad || p[1] < -rad || p[1] > H + rad + 80 * s * KZ) continue;
      push(p[2], 3, 0, p[0], p[1], b);
    }
    for (const w of S.walkers) {
      const q = walkerPos(w), p = proj(q[0], q[1]);
      if (p[0] < -10 || p[0] > W + 10 || p[1] < -10 || p[1] > H + 20) continue;
      const ti = w.path[w.i], gate = S.bld[ti] ? 1 : 0;
      push(p[2] + (gate ? -9 : 0.6), 4, 0, p[0], p[1], w);
    }
    const items = pool.slice(0, nItems);
    items.sort((a, b) => a.d - b.d);
    R.stats.items = nItems;

    // 動く模型のこま送り
    for (const b of S.blds) if ((b.type === 'windmill' || b.type === 'sawmill') && working(b)) R.anim.set(b.id, (R.anim.get(b.id) || 0) + dt * (ui && ui.speed ? Math.min(2, ui.speed) : 1));

    const selId = ui ? ui.sel : 0, hovId = ui ? ui.hover : 0;
    // 作り直しのいる絵を、古い順に（時間の許すかぎり）作り直す
    const tA = performance.now();
    const stale = [];
    for (const it of items) {
      let m = null;
      if (it.k === 0) m = featModel(S, it.a);
      else if (it.k === 1) m = M().get('crop', it.a, 0, 0);
      else if (it.k === 2) m = M().get('bridge', 0, 0, bridgeRot(S, it.a));
      else if (it.k === 3 && it.b.built >= 1 && !(it.b.upT > 0)) m = bldModel(it.b, S);
      it.m = m;
      if (m && (!m.cache || m.cache.stamp !== R.stamp) && stale.indexOf(m) < 0) stale.push(m);
    }
    if (stale.length) {
      stale.sort((a, b) => (a.cache ? a.cache.fr : -1) - (b.cache ? b.cache.fr : -1));
      for (const m of stale) { if (performance.now() >= deadline) break; sprite(m); if (isNight) nightSprite(m); }
    }
    R.stats.stale = stale.length;
    const tB = performance.now(); R.stats.tPre = tB - tA; R.stats.tGround = tA - t0;
    for (const it of items) {
      if (it.k <= 2) drawModel(it.m, it.px, it.py);
      else if (it.k === 3) drawBuilding(S, it.b, it.px, it.py, selId, hovId);
      else drawWalker(S, it.b, it.px, it.py);
    }

    R.stats.tItems = performance.now() - tB;
    // 煙・しぶき
    spawnAmbient(S, dt, ui);
    drawParts(dt);
    // 家のふきだし（ほしいもの）
    if (ui && !ui.photo) drawBubbles(S, ui);
    // 仮置きの建物
    if (ui && ui.ghost && !ui.ghost.just) drawGhost(S, ui.ghost);
    // 浮かぶしるし
    for (let n = R.floats.length - 1; n >= 0; n--) {
      const f = R.floats[n]; f.t += dt;
      if (f.t > 1.5) { R.floats.splice(n, 1); continue; }
      const p = R.w2s(f.x, f.y, f.z + f.t * 9);
      ctx.globalAlpha = f.t > 1.1 ? (1.5 - f.t) / 0.4 : 1;
      let xx = p[0];
      if (f.icon && RF.Icons) { const ic = RF.Icons.canvas(f.icon); ctx.drawImage(ic, Math.round(xx - (f.text ? 9 : 5)), Math.round(p[1] - 5)); xx += 6; }
      if (f.text) drawNum(f.text, xx + (f.icon ? 4 : 0), p[1] - 3, f.col, '#3a2a1e');
      ctx.globalAlpha = 1;
    }
    R.stats.ms = performance.now() - t0;
  };

  function drawBuilding(S, b, px, py, selId, hovId) {
    const d = B[b.type];
    let m;
    if (b.built < 1) {
      drawModel(M().get('site', b.size, 0, 0), px, py);
      m = bldModel(b, S, true);
      drawPartial(m, px, py, Math.max(1, b.built * m.h));
      return;
    }
    if (b.upT > 0) {
      const f = 1 - b.upT / b.upDur;
      if (b.type === 'center') {
        drawModel(M().get('site', 3, 0, 0), px, py);
        const nm = M().get('center', S.tier + 1, 0, 0);
        drawPartial(nm, px, py, Math.max(1, f * nm.h));
      } else {
        drawModel(M().get('castle', b.lvl, 0, b.rot), px, py);
        const nm = M().get('castle', b.lvl + 1, 0, b.rot);
        drawPartial(nm, px, py, Math.max(1, f * nm.h));
      }
      return;
    }
    m = bldModel(b, S);
    let sxs = 1, sys = 1;
    const fx = R.fx.get(b.id);
    if (fx) {
      const t = fx.t, e = Math.exp(-t * 7) * Math.cos(t * 19);
      sys = 1 + 0.2 * e; sxs = 1 - 0.1 * e;
      if (t > 0.9) R.fx.delete(b.id);
    }
    if (b.id === selId || b.id === hovId) {
      const sil = silhouette(m, b.id === selId ? '#fff8d0' : 'rgba(255,255,255,0.75)'), c = m.cache;
      const x0 = Math.round(px - c.ax), y0 = Math.round(py - c.ay);
      if (c.s !== cam.s) { const k = cam.s / c.s; ctx.drawImage(sil, Math.round(px - c.ax * k) - 1, Math.round(py - c.ay * k) - 1, Math.round(c.w * k) + 2, Math.round(c.h * k) + 2); } else {
      ctx.drawImage(sil, x0 - 1, y0); ctx.drawImage(sil, x0 + 1, y0); ctx.drawImage(sil, x0, y0 - 1); ctx.drawImage(sil, x0, y0 + 1); }
    }
    drawModel(m, px, py, sxs, sys);
    if (fx && fx.kind === 'evolve' && fx.t < 0.35) {
      const sil = silhouette(m, '#fffbe0'), c = m.cache;
      ctx.globalAlpha = 0.8 * (1 - fx.t / 0.35); ctx.drawImage(sil, Math.round(px - c.ax * sxs), Math.round(py - c.ay * sys), Math.round(c.w * sxs), Math.round(c.h * sys)); ctx.globalAlpha = 1;
    }
    // 働いていない建物のしるし
    if (!ui_photo && d.cat !== 'none') {
      const st = RF.Sim.statusText(S, b);
      if (st.k === 'bad' || (st.k === 'warn' && (st.low || b.st === 'noin' || b.st === 'full' || (d.uses && b.dry)))) {
        if (st.k === 'bad' || Math.sin(R.t * 3 + b.id) > -0.2) {
          const ic = RF.Icons && RF.Icons.canvas(st.k === 'bad' ? (b.conn || d.noroad ? (b.st === 'nostaff' || (d.workers && b.staff <= 0) ? 'i_staff' : 'i_warn') : 'i_road') : (st.low ? 'i_warn' : b.st === 'full' ? 'i_full' : (b.st === 'noin' ? b.miss : d.uses)));
          if (cam.s < 1.15) {
            const yy = py - m.h * cam.s * KZ - 6;
            ctx.fillStyle = '#3a2a1e'; ctx.fillRect(Math.round(px - 3), Math.round(yy - 1), 6, 6);
            ctx.fillStyle = st.k === 'bad' ? '#e0503c' : '#f2c84b'; ctx.fillRect(Math.round(px - 2), Math.round(yy), 4, 4);
          } else if (ic) {
            const yy = py - m.h * cam.s * KZ - 12 + Math.sin(R.t * 4 + b.id) * 1.2;
            ctx.fillStyle = st.k === 'bad' ? '#c0392b' : '#f3e7c9'; ctx.fillRect(Math.round(px - 7), Math.round(yy - 1), 14, 13);
            ctx.fillStyle = '#3a2a1e'; ctx.fillRect(Math.round(px - 7), Math.round(yy + 11), 14, 1); ctx.fillRect(Math.round(px - 1), Math.round(yy + 12), 2, 2);
            ctx.drawImage(ic, Math.round(px - 5), Math.round(yy));
          }
        }
      }
    }
  }
  let ui_photo = false;

  function drawWalker(S, w, px, py) {
    const s = Math.max(1, Math.round(cam.s * 0.92)), nt = R.night;
    let sheet = folk;
    if (nt.a > 0.01) {
      if (folkKey !== nt.key) { const x = folkN.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(folk, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(' + nt.r + ',' + nt.g + ',' + nt.b + ',' + (nt.a * 0.8) + ')'; x.fillRect(0, 0, folkN.width, folkN.height); folkKey = nt.key; }
      sheet = folkN;
    }
    const moving = !(w.wait > 0), fr = moving ? (Math.floor(R.t * 7 + w.id) & 1) : 0;
    const ti = w.look % TUNIC.length, hi = (w.look >> 4) % HAIR.length;
    const z = S.road[w.path[w.i]] === 3 ? 2 * cam.s * KZ : 0;
    const x0 = Math.round(px - 2.5 * s), y0 = Math.round(py - 7 * s - z - (fr && moving ? 1 : 0));
    ctx.fillStyle = 'rgba(30,20,40,0.28)'; ctx.fillRect(Math.round(px - 2 * s), Math.round(py - z - 1), 4 * s, Math.max(1, s >> 1));
    ctx.drawImage(sheet, (ti * 2 + fr) * 6, hi * 8, 5, 7, x0, y0, 5 * s, 7 * s);
    if (w.k === 'haul' && w.carry) {
      let g = null; for (const k in w.carry) { g = k; break; }
      ctx.fillStyle = '#3a2a1e'; ctx.fillRect(x0 + s - 1, y0 - 3 * s - 1, 3 * s + 2, 3 * s + 1);
      ctx.fillStyle = hex(CARRY[g] || 0xcccccc); ctx.fillRect(x0 + s, y0 - 3 * s, 3 * s, 3 * s - 1);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x0 + s, y0 - 3 * s, 3 * s, Math.max(1, s >> 1));
    } else if (w.k === 'settler') {
      ctx.fillStyle = '#6f4a2a'; ctx.fillRect(x0 + 4 * s, y0 - 2 * s, 1, 5 * s);
      ctx.fillStyle = '#c9544a'; ctx.fillRect(x0 + 4 * s - s, y0 - 3 * s, 2 * s + 1, 2 * s);
    }
  }

  function spawnAmbient(S, dt, ui) {
    R._amb = (R._amb || 0) + dt;
    if (R._amb < 0.14) return;
    R._amb = 0;
    const W = R.W, H = R.H;
    for (const b of S.blds) {
      if (b.built < 1) { if (Math.random() < 0.5) { const cx = (b.x + b.size / 2) * VT, cy = (b.y + b.size / 2) * VT; R.burst(cx + (Math.random() - 0.5) * b.size * 10, cy + (Math.random() - 0.5) * b.size * 10, 0, 1, 'dust', 4); } continue; }
      const d = B[b.type];
      const act = b.type === 'house' ? (b.res > 0 && b.lvl >= 1) : b.type === 'center' ? true : d.out ? working(b) : d.svc ? b.staff > 0 || !d.workers : false;
      if (!act) continue;
      const p = R.w2s((b.x + b.size / 2) * VT, (b.y + b.size / 2) * VT, 0);
      if (p[0] < -40 || p[0] > W + 40 || p[1] < -40 || p[1] > H + 120) continue;
      const m = bldModel(b, S, true);
      for (const sm of m.meta.smoke) {
        const heavy = sm[3] === 2, thin = sm[3] === 1 || b.type === 'house';
        if (Math.random() < (heavy ? 0.9 : thin ? 0.22 : 0.5)) part(b.x * VT + sm[0], b.y * VT + sm[1], sm[2], 1.2 + Math.random() * 1.5, -0.6 + Math.random(), 5 + Math.random() * 3, heavy ? 2.6 : 2, heavy ? 0x6a6a72 : 0xe8e4dc, heavy ? 2 : 1, 'smoke');
      }
      for (const sp of m.meta.spray) for (let k = 0; k < 2; k++) { const a = Math.random() * 6.28; part(b.x * VT + sp[0], b.y * VT + sp[1], sp[2], Math.cos(a) * 4, Math.sin(a) * 4, 9 + Math.random() * 4, 0.7, 0xd8f4ff, 1, 'drop'); }
      if (b.type === 'center' && S.tier === 0 && Math.random() < 0.5) part(b.x * VT + 24 + (Math.random() - 0.5) * 2, b.y * VT + 24 + (Math.random() - 0.5) * 2, 6, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, 10 + Math.random() * 8, 0.6, 0xffc04a, 1, 'spark');
      if (b.mage && Math.random() < 0.25) part((b.x + Math.random() * b.size) * VT, (b.y + Math.random() * b.size) * VT, 2 + Math.random() * 10, 0, 0, 6, 0.9, 0x9fe8ff, 1, 'spark');
    }
  }
  function drawParts(dt) {
    const ps = R.parts, s = cam.s, nt = R.night;
    for (let n = ps.length - 1; n >= 0; n--) {
      const p = ps[n]; p.life -= dt;
      if (p.life <= 0) { ps[n] = ps[ps.length - 1]; ps.pop(); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.kind === 'drop' || p.kind === 'fire' || p.kind === 'dust') { p.vz -= (p.kind === 'fire' ? 14 : 30) * dt; if (p.z < 0) { p.z = 0; if (p.kind !== 'fire') p.life = Math.min(p.life, 0.1); } }
      if (p.kind === 'fire') { p.vx *= 0.985; p.vy *= 0.985; }
      const q = R.w2s(p.x, p.y, p.z), f = p.life / p.max;
      let sz = p.sz * Math.max(1, s * 0.6);
      if (p.kind === 'smoke') { sz = (p.sz + (1 - f) * 2.2) * Math.max(1, s * 0.55); ctx.globalAlpha = Math.min(0.55, f * 0.8) * (nt.a > 0.2 ? 0.6 : 1); }
      else ctx.globalAlpha = Math.min(1, f * 2.5);
      ctx.fillStyle = hex(p.c);
      ctx.fillRect(Math.round(q[0] - sz / 2), Math.round(q[1] - sz / 2), Math.ceil(sz), Math.ceil(sz));
    }
    ctx.globalAlpha = 1;
  }

  // 家の上に、ほしいものを時々うかべる
  function drawBubbles(S, ui) {
    if (!RF.Icons) return;
    const s = cam.s;
    for (const h of S.blds) {
      if (h.type !== 'house' || h.built < 1) continue;
      const k = h.warn || h.want;
      if (!k) continue;
      const ph = (R.t * 0.16 + (h.id * 0.37) % 1) % 1;
      if (!h.warn && !ui.showNeeds && (ph > 0.3 || s < 1.15)) continue;
      const m = bldModel(h, S, true);
      const p = R.w2s((h.x + 0.5) * VT, (h.y + 0.5) * VT, m.h + 2);
      if (p[0] < 0 || p[0] > R.W || p[1] < 0 || p[1] > R.H) continue;
      if (s < 1.15) { ctx.fillStyle = '#3a2a1e'; ctx.fillRect(Math.round(p[0] - 3), Math.round(p[1] - 7), 6, 6); ctx.fillStyle = h.warn ? '#e0503c' : '#fbf3dc'; ctx.fillRect(Math.round(p[0] - 2), Math.round(p[1] - 6), 4, 4); continue; }
      const yy = p[1] - 11 + Math.sin(R.t * 3 + h.id) * 1.2, bad = !!h.warn;
      ctx.fillStyle = '#3a2a1e'; ctx.fillRect(Math.round(p[0] - 8), Math.round(yy - 2), 16, 15); ctx.fillRect(Math.round(p[0] - 1), Math.round(yy + 13), 3, 2);
      ctx.fillStyle = bad ? '#f4b8a8' : '#fbf3dc'; ctx.fillRect(Math.round(p[0] - 7), Math.round(yy - 1), 14, 13); ctx.fillRect(Math.round(p[0]), Math.round(yy + 12), 1, 2);
      ctx.drawImage(RF.Icons.canvas('n_' + k), Math.round(p[0] - 5), Math.round(yy));
    }
  }

  // 地面の座標系で描く案内
  function drawGroundUi(S, ui, vx0, vy0, vx1, vy1) {
    const gh = ui.ghost, lw = Math.max(0.6, 1.2 / cam.s);
    // 景観の色分け
    if (ui.overlay && S._appeal) {
      for (let y = vy0; y <= vy1; y++) for (let x = vx0; x <= vx1; x++) {
        const i = y * N + x, v = S._appeal[i];
        if (S.base[i] === 1 || Math.abs(v) < 0.5) continue;
        ctx.fillStyle = v >= 4 ? 'rgba(255,214,90,0.5)' : v >= 2 ? 'rgba(150,220,110,0.4)' : v > 0 ? 'rgba(150,220,110,0.2)' : 'rgba(210,70,60,0.36)';
        ctx.fillRect(x * VT, y * VT, VT, VT);
      }
    }
    const circle = (cx, cy, r, col, fill) => { ctx.beginPath(); ctx.arc(cx * VT, cy * VT, r * VT, 0, 6.283); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = col; ctx.lineWidth = lw * 1.6; ctx.setLineDash([4, 3]); ctx.lineDashOffset = -R.t * 6; ctx.stroke(); ctx.setLineDash([]); };
    const sel = ui.sel ? R.bmap.get(ui.sel) : null;
    if (sel) {
      const d = B[sel.type], cx = sel.x + sel.size / 2, cy = sel.y + sel.size / 2;
      if (d.svc) { circle(cx, cy, d.rad + (sel.radB || 0), 'rgba(255,248,208,0.9)', 'rgba(255,248,208,0.1)'); markHouses(S, cx, cy, d.rad + (sel.radB || 0), d.svc); }
      else if (d.res) circle(cx, cy, d.rad, 'rgba(255,248,208,0.7)');
      else if (d.aura) circle(cx, cy, d.aura + (sel.radB || 0), 'rgba(140,230,255,0.9)', 'rgba(140,230,255,0.1)');
      ctx.strokeStyle = 'rgba(255,248,208,0.9)'; ctx.lineWidth = lw * 1.4; ctx.strokeRect(sel.x * VT + 0.5, sel.y * VT + 0.5, sel.size * VT - 1, sel.size * VT - 1);
      for (const id of sel.cb || []) { const c = RF.COMBOS.find(q => q.id === id); const pp = RF.Sim.preview ? null : null; linkTo(S, sel, c); }
      if (sel.type === 'house' && sel.door >= 0) { }
    }
    if (gh && !gh.just) {
      const p = gh.prev, d = gh.type ? B[gh.type] : null;
      if (d) {
        const cx = gh.x + d.size / 2, cy = gh.y + d.size / 2;
        if (p) {
          ctx.fillStyle = 'rgba(190,255,140,0.42)';
          for (const i of p.tiles) ctx.fillRect((i % N) * VT + 2, ((i / N) | 0) * VT + 2, VT - 4, VT - 4);
          if (d.res) circle(cx, cy, d.rad, 'rgba(230,255,200,0.8)');
          if (p.rad) { circle(cx, cy, p.rad, d.aura ? 'rgba(140,230,255,0.9)' : 'rgba(255,248,208,0.9)', d.aura ? 'rgba(140,230,255,0.1)' : 'rgba(255,248,208,0.1)'); if (d.svc) markHouses(S, cx, cy, p.rad, d.svc); }
          for (const c of p.combos) { ctx.strokeStyle = 'rgba(255,214,90,0.95)'; ctx.lineWidth = lw * 2.2; ctx.setLineDash([3, 2]); ctx.lineDashOffset = -R.t * 8; ctx.beginPath(); ctx.moveTo(cx * VT, cy * VT); ctx.lineTo(c.p.x * VT, c.p.y * VT); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = 'rgba(255,214,90,0.9)'; ctx.fillRect(c.p.x * VT - 2, c.p.y * VT - 2, 4, 4); }
        }
        ctx.fillStyle = gh.ok ? 'rgba(120,230,120,0.3)' : 'rgba(230,70,60,0.36)';
        ctx.fillRect(gh.x * VT, gh.y * VT, d.size * VT, d.size * VT);
        ctx.strokeStyle = gh.ok ? 'rgba(220,255,200,0.95)' : 'rgba(255,170,160,0.95)'; ctx.lineWidth = lw * 1.4;
        ctx.strokeRect(gh.x * VT + 0.5, gh.y * VT + 0.5, d.size * VT - 1, d.size * VT - 1);
      } else if (gh.paint) {
        const er = gh.paint === 'erase';
        const warnF = gh.fi && !(gh.fi.near && gh.fi.room);
        ctx.fillStyle = gh.same ? 'rgba(255,255,255,0.12)' : !gh.ok ? 'rgba(230,70,60,0.3)' : er ? 'rgba(255,120,90,0.4)' : warnF ? 'rgba(255,200,90,0.4)' : 'rgba(255,255,255,0.34)';
        ctx.fillRect(gh.x * VT, gh.y * VT, VT, VT);
        ctx.strokeStyle = er ? 'rgba(255,190,170,0.95)' : 'rgba(255,255,255,0.9)'; ctx.lineWidth = lw * 1.3; ctx.strokeRect(gh.x * VT + 0.5, gh.y * VT + 0.5, VT - 1, VT - 1);
        if (gh.paint === 'field') for (const f of S.blds) if (f.type === 'farm') circle(f.x + 1, f.y + 1, B.farm.rad, 'rgba(240,220,140,0.9)', 'rgba(240,220,140,0.1)');
      }
    }
  }
  function linkTo(S, b, c) {
    if (!c) return;
    let px, py;
    if (typeof c.near === 'string') return;
    for (const t of S.blds) if (t.id !== b.id && c.near.indexOf(t.type) >= 0 && t.built >= 1) {
      const dx = Math.max(0, t.x - (b.x + b.size), b.x - (t.x + t.size)), dy = Math.max(0, t.y - (b.y + b.size), b.y - (t.y + t.size));
      if (Math.max(dx, dy) <= c.r) { px = t.x + t.size / 2; py = t.y + t.size / 2; break; }
    }
    if (px === undefined) return;
    ctx.strokeStyle = 'rgba(255,214,90,0.9)'; ctx.lineWidth = Math.max(0.8, 2 / cam.s); ctx.setLineDash([3, 2]); ctx.lineDashOffset = -R.t * 8;
    ctx.beginPath(); ctx.moveTo((b.x + b.size / 2) * VT, (b.y + b.size / 2) * VT); ctx.lineTo(px * VT, py * VT); ctx.stroke(); ctx.setLineDash([]);
  }
  function markHouses(S, cx, cy, r, svc) {
    for (const h of S.blds) if (h.type === 'house') {
      const inr = Math.hypot(cx - h.x - 0.5, cy - h.y - 0.5) <= r;
      ctx.fillStyle = inr ? 'rgba(255,236,140,0.6)' : 'rgba(120,120,130,0.3)';
      ctx.fillRect(h.x * VT + 1, h.y * VT + 1, VT - 2, VT - 2);
    }
  }
  function drawGhost(S, gh) {
    if (!gh.type) return;
    const d = B[gh.type];
    let m;
    if (gh.type === 'house') m = M().get('house', 1, gh.seed % 6, gh.rot);
    else if (gh.type === 'castle') m = M().get('castle', 1, 0, gh.rot);
    else if (gh.type === 'wall') m = M().get('wall', 0, 0, 0);
    else if (gh.type === 'sawmill') m = M().get('sawmill', -1, 0, gh.rot);
    else if (gh.type === 'tower' || gh.type === 'garden' || gh.type === 'lamp' || gh.type === 'well' || gh.type === 'fountain' || gh.type === 'statue') m = M().get(gh.type, 0, 0, 0);
    else m = M().get(gh.type, 0, 0, gh.rot);
    const p = R.w2s((gh.x + d.size / 2) * VT, (gh.y + d.size / 2) * VT, 0), c = sprite(m, true);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const yb = Math.sin(R.t * 5) * 0.8 - 2;
    if (gh.ok) {
      ctx.globalAlpha = 0.82; ctx.drawImage(c.c, Math.round(p[0] - c.ax), Math.round(p[1] - c.ay + yb));
      // 道に面していない（このままでは働かない）ときは、橙がかった影にする
      if (gh.prev && !gh.prev.road && (d.workers || d.svc || d.store || gh.type === 'house')) { ctx.globalAlpha = 0.3; ctx.drawImage(silhouette(m, 'rgba(255,160,50,1)'), Math.round(p[0] - c.ax), Math.round(p[1] - c.ay + yb)); }
    }
    else { const sil = silhouette(m, 'rgba(225,70,60,1)'); ctx.globalAlpha = 0.4; ctx.drawImage(c.c, Math.round(p[0] - c.ax), Math.round(p[1] - c.ay + yb)); ctx.globalAlpha = 0.4; ctx.drawImage(sil, Math.round(p[0] - c.ax), Math.round(p[1] - c.ay + yb)); }
    ctx.globalAlpha = 1;
  }

  // ───────── 出来事を見た目に ─────────
  R.onEvent = function (S, e) {
    const bOf = id => R.bmap ? R.bmap.get(id) || RF.Sim.byId(S, id) : RF.Sim.byId(S, id);
    switch (e.t) {
      case 'tiles': R.markDirty(e.x0, e.y0, e.x1, e.y1); break;
      case 'place': { const b = RF.Sim.byId(S, e.id); if (b) R.burst((b.x + b.size / 2) * VT, (b.y + b.size / 2) * VT, 0, 6 + b.size * 6, 'dust', 10 + b.size * 6); break; }
      case 'built': { const b = bOf(e.id); if (b) { R.bounce(b.id); R.burst((b.x + b.size / 2) * VT, (b.y + b.size / 2) * VT, 4, 8 + b.size * 5, 'spark', b.size * 14); } break; }
      case 'evolve': { const b = bOf(e.id); if (b) { R.bounce(b.id, 'evolve'); R.burst((b.x + 0.5) * VT, (b.y + 0.5) * VT, 6, 16, 'spark', 16); R.burst((b.x + 0.5) * VT, (b.y + 0.5) * VT, 0, 8, 'dust', 12); R.float((b.x + 0.5) * VT, (b.y + 0.5) * VT, 22 + b.lvl * 4, 'i_up', '', '#fff'); } break; }
      case 'devolve': { const b = bOf(e.id); if (b) { R.bounce(b.id); R.burst((b.x + 0.5) * VT, (b.y + 0.5) * VT, 0, 10, 'dust', 12); } break; }
      case 'turn': { const b = bOf(e.id); if (b) R.bounce(b.id); break; }
      case 'deliver': { let g = null, n = 0; for (const k in e.got) { g = k; n = e.got[k]; break; } if (g && n > 0) R.float((e.x + 0.5) * VT, (e.y + 0.5) * VT, 14, g, '+' + n, '#fff'); break; }
      case 'arrive': { const b = bOf(e.id); if (b) R.float((b.x + 0.5) * VT, (b.y + 0.5) * VT, 16, 'i_pop', '+1', '#fff'); break; }
      case 'remove': R.burst((e.x + e.size / 2) * VT, (e.y + e.size / 2) * VT, 0, 8 + e.size * 6, 'dust', 10 + e.size * 6); break;
      case 'paint': if (e.kind === 'road' || e.kind === 'cobble' || e.kind === 'field') R.burst((e.x + 0.5) * VT, (e.y + 0.5) * VT, 0, 3, 'dust', 6); else if (e.kind === 'tree') R.burst((e.x + 0.5) * VT, (e.y + 0.5) * VT, 4, 5, 'spark', 8); break;
      case 'erase': R.burst((e.x + 0.5) * VT, (e.y + 0.5) * VT, 0, 5, 'dust', 8); break;
      case 'disc': { const b = bOf(e.b); if (b) { R.bounce(b.id, 'evolve'); R.burst((b.x + b.size / 2) * VT, (b.y + b.size / 2) * VT, 8, 26, 'spark', b.size * 16); } break; }
      case 'tier': case 'stage': { const b = e.t === 'tier' ? S.center : bOf(e.id); if (b) { R.bounce(b.id, 'evolve'); const cx = (b.x + b.size / 2) * VT, cy = (b.y + b.size / 2) * VT; R.burst(cx, cy, 10, 60, 'spark', b.size * 16); for (let k = 0; k < 4; k++) R.firework(cx + (Math.random() - 0.5) * 40, cy + (Math.random() - 0.5) * 40, 50 + Math.random() * 30, [0xffd060, 0xff8a8a, 0x8ad0ff, 0xb0ff9a][k]); } break; }
      case 'trade': { const b = bOf(e.id); if (b) R.float((b.x + 1) * VT, (b.y + 1) * VT, 18, e.n < 0 ? 'gold' : e.g, e.n < 0 ? '+' : '+' + e.n, '#fff'); break; }
    }
  };
  R.tick = function (dt) { for (const f of R.fx.values()) f.t += dt; };
  R.setPhoto = function (v) { ui_photo = !!v; };
})(typeof window !== 'undefined' ? window : globalThis);
