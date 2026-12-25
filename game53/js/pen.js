/* 夜光図譜 — 銅版画のペン。ひとつの描画手順から「線画」「手彩色」「発光」の三枚を刷り分ける */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U, TAU = U.TAU;

  /*
   * mode 0 … 線画版。R=主線, G=細い彫り, B=灯の芯（ちいさな光点）, A=地（後ろを隠す）
   * mode 1 … 彩色版。手彩色の色と濃いインクの線
   * mode 2 … 発光版。黒地に光る所だけ
   */
  class Pen {
    constructor(ctx, mode, seed) { this.c = ctx; this.m = mode; this.rng = U.rng(seed || 1); this.ink = 'rgba(8,16,34,.72)'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }

    /** 塗りのある形。o: fill 色（文字列 or 関数）, lw 線の太さ, li 線の強さ, glow 発光色, cover 地の濃さ, ink 線色 */
    shape(build, o) {
      const c = this.c, m = this.m; o = o || {};
      c.beginPath(); build(c);
      if (m === 0) {
        c.fillStyle = 'rgba(0,0,0,' + (o.cover === undefined ? 1 : o.cover) + ')'; c.fill();
        if (o.lw !== 0) { c.strokeStyle = 'rgba(255,0,0,' + (o.li === undefined ? 1 : o.li) + ')'; c.lineWidth = o.lw || 1.3; c.stroke(); }
      } else if (m === 1) {
        if (o.fill) { c.fillStyle = typeof o.fill === 'function' ? o.fill(c) : o.fill; c.fill(); }
        if (o.lw !== 0) { c.strokeStyle = o.ink || this.ink; c.lineWidth = o.lw || 1.3; c.stroke(); }
      } else {
        c.fillStyle = 'rgba(0,0,0,' + (o.cover === undefined ? 1 : o.cover) + ')'; c.fill();
        if (o.glow) { c.fillStyle = typeof o.glow === 'function' ? o.glow(c) : o.glow; c.fill(); }
        if (o.glowLine) { c.strokeStyle = o.glowLine; c.lineWidth = o.lw || 1.3; c.stroke(); }
      }
    }
    /** 線だけ。o: lw, li（線画での強さ）, fine（細い彫り扱い）, col（彩色時の色）, glow */
    line(build, o) {
      const c = this.c, m = this.m; o = o || {};
      c.beginPath(); build(c); c.lineWidth = o.lw || 1;
      if (m === 0) { const a = o.li === undefined ? 1 : o.li; c.strokeStyle = o.fine ? 'rgba(0,255,0,' + a + ')' : 'rgba(255,0,0,' + a + ')'; this.lighter(() => c.stroke()); }
      else if (m === 1) { c.strokeStyle = o.col || this.ink; c.stroke(); }
      else if (o.glow) { c.strokeStyle = o.glow; this.lighter(() => c.stroke()); }
    }
    lighter(fn) { const c = this.c, g = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; fn(); c.globalCompositeOperation = g; }

    /** 灯の芯。線画では小さな光点、発光版ではやわらかい光 */
    lamp(x, y, r, col, o) {
      const c = this.c, m = this.m; o = o || {};
      if (m === 0) {
        c.fillStyle = '#000'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(255,0,0,.9)'; c.lineWidth = 1; c.stroke();
        const g = c.createRadialGradient(x, y, 0, x, y, r * 1.15); g.addColorStop(0, 'rgba(0,0,255,1)'); g.addColorStop(.35, 'rgba(0,0,255,.55)'); g.addColorStop(1, 'rgba(0,0,255,0)');
        this.lighter(() => { c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.15, 0, TAU); c.fill(); });
      } else if (m === 1) {
        const g = c.createRadialGradient(x - r * .25, y - r * .3, 0, x, y, r); g.addColorStop(0, '#fffef4'); g.addColorStop(.45, col); g.addColorStop(1, o.edge || col);
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = this.ink; c.lineWidth = .9; c.stroke();
      } else {
        const R = r * (o.halo || 2.4), g = c.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, '#fff'); g.addColorStop(.28, col); g.addColorStop(1, 'rgba(0,0,0,0)');
        this.lighter(() => { c.globalAlpha = o.a === undefined ? .95 : o.a; c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.globalAlpha = 1; });
      }
    }
    /** 発光版だけに置く柔らかい光 */
    halo(x, y, r, col, a) {
      if (this.m !== 2) return; const c = this.c, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      this.lighter(() => { c.globalAlpha = a === undefined ? .5 : a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1; });
    }
    /** 点（線画では線色、彩色では色、発光では光） */
    dot(x, y, r, o) {
      const c = this.c, m = this.m; o = o || {}; c.beginPath(); c.arc(x, y, r, 0, TAU);
      if (m === 0) { c.fillStyle = o.fine ? 'rgba(0,255,0,' + (o.li || .9) + ')' : 'rgba(255,0,0,' + (o.li || 1) + ')'; c.fill(); }
      else if (m === 1) { c.fillStyle = o.col || this.ink; c.fill(); }
      else if (o.glow) { c.fillStyle = o.glow; this.lighter(() => c.fill()); }
    }
    /** 太さの変わる線（折れ線 pts を w0→w1 の帯で塗る） */
    taper(pts, w0, w1, o) {
      const n = pts.length; if (n < 2) return;
      const L = [], R = [];
      for (let i = 0; i < n; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        const t = i / (n - 1), w = (typeof w1 === 'function' ? w1(t) : U.lerp(w0, w1, t)) * .5;
        L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
      }
      this.shape(c => { c.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n; i++) c.lineTo(L[i][0], L[i][1]); for (let i = n - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath(); }, o);
    }
    /**
     * 面の彫り。at(u,v)→[x,y]、shade(u,v)→0..1（明るいほど線が太い）。v 一定の線を n 本ひく。
     * 銅版画の「線の太さで陰影をつくる」やり方そのもの
     */
    engrave(at, shade, n, o) {
      const c = this.c, m = this.m; o = o || {}; const seg = o.seg || 26, wMax = o.w || 1.5, v0 = o.v0 || 0, v1 = o.v1 === undefined ? 1 : o.v1;
      if (m === 2 && !o.glow) return;
      c.lineCap = 'butt';
      for (let j = 0; j < n; j++) {
        const v = U.lerp(v0, v1, (j + .5) / n); let px = null;
        for (let i = 0; i <= seg; i++) {
          const u = i / seg, p = at(u, v), s = U.sat(shade(u, v));
          if (px && s > .04) {
            c.beginPath(); c.moveTo(px[0], px[1]); c.lineTo(p[0], p[1]); c.lineWidth = Math.max(.25, wMax * s);
            if (m === 0) c.strokeStyle = 'rgba(0,255,0,' + (.35 + .65 * s) * (o.li || 1) + ')';
            else if (m === 1) c.strokeStyle = o.col || this.ink; else c.strokeStyle = o.glow;
            c.stroke();
          }
          px = p;
        }
      }
      c.lineCap = 'round';
    }
    /** 重なる形をひとつの輪郭にまとめる（先に全部の線、あとから全部の地を置いて継ぎ目を消す） */
    union(parts, o) {
      const keep = o.lw || 1.3;
      for (const f of parts) this.shape(f, Object.assign({}, o, { lw: keep * 2, glow: null, glowLine: null }));
      for (const f of parts) this.shape(f, Object.assign({}, o, { lw: 0 }));
    }
    bez(x0, y0, x1, y1, x2, y2, n) { const o = []; n = n || 14; for (let i = 0; i <= n; i++) { const t = i / n, a = 1 - t; o.push([a * a * x0 + 2 * a * t * x1 + t * t * x2, a * a * y0 + 2 * a * t * y1 + t * t * y2]); } return o; }
    poly(pts, close) { return c => { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); if (close) c.closePath(); }; }
    grad(x0, y0, x1, y1, stops) { return c => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(s[1] === undefined ? i / (stops.length - 1) : s[1], s[0])); return g; }; }
    rad(x, y, r, stops) { return c => { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach((s, i) => g.addColorStop(s[1] === undefined ? i / (stops.length - 1) : s[1], s[0])); return g; }; }
    at(x, y, rot, sc, fn) { const c = this.c; c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sc) c.scale(sc, sc); fn(); c.restore(); }
  }

  /* ---------- 三枚一組の図版をまとめて刷る ---------- */
  class Atlas {
    constructor(w, h, ss) {
      this.w = w; this.h = h; this.ss = ss; this.rects = {}; this.x = 8; this.y = 8; this.row = 0;
      this.cv = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; });
      this.cx = this.cv.map(c => c.getContext('2d')); this.cx[2].fillStyle = '#000'; this.cx[2].fillRect(0, 0, w, h);
    }
    /** 大きさのばらつく大図版は、空き矩形の一覧から置き場所を選ぶ */
    usePacker() { this.free = [{ x: 8, y: 8, w: this.w - 8, h: this.h - 8 }]; }
    pack(w, h) {
      let b = null, bs = 1e9; for (const f of this.free) if (f.w >= w && f.h >= h) { const s = Math.min(f.w - w, f.h - h); if (s < bs) { bs = s; b = f; } }
      if (!b) return false; const X = b.x, Y = b.y, out = [];
      for (const f of this.free) {
        if (X >= f.x + f.w || X + w <= f.x || Y >= f.y + f.h || Y + h <= f.y) { out.push(f); continue; }
        if (X > f.x) out.push({ x: f.x, y: f.y, w: X - f.x, h: f.h }); if (X + w < f.x + f.w) out.push({ x: X + w, y: f.y, w: f.x + f.w - X - w, h: f.h });
        if (Y > f.y) out.push({ x: f.x, y: f.y, w: f.w, h: Y - f.y }); if (Y + h < f.y + f.h) out.push({ x: f.x, y: Y + h, w: f.w, h: f.y + f.h - Y - h });
      }
      this.free = out.filter((a, i) => !out.some((c, j) => j !== i && c.x <= a.x && c.y <= a.y && c.x + c.w >= a.x + a.w && c.y + c.h >= a.y + a.h && (j < i || c.w * c.h > a.w * a.h)));
      this.x = X; this.y = Y; return true;
    }
    /** w,h はワールド単位の枠。ax,ay は枠の中の原点 */
    add(key, w, h, ax, ay, seed, draw, ss) {
      ss = ss || this.ss; const pw = Math.ceil(w * ss), ph = Math.ceil(h * ss), pad = 10;
      if (this.free) { if (!this.pack(pw + pad, ph + pad)) { console.warn('図版が収まりません', key); return null; } }
      else {
        if (this.x + pw + pad > this.w) { this.x = 8; this.y += this.row + pad; this.row = 0; }
        if (this.y + ph + pad > this.h) { console.warn('図版が収まりません', key); return null; }
      }
      for (let m = 0; m < 3; m++) {
        const c = this.cx[m]; c.save(); c.beginPath(); c.rect(this.x, this.y, pw, ph); c.clip();
        c.translate(this.x + w * ax * ss, this.y + h * ay * ss); c.scale(ss, ss);
        draw(new Pen(c, m, seed)); c.restore();
      }
      const r = { u0: this.x / this.w, v0: this.y / this.h, u1: (this.x + pw) / this.w, v1: (this.y + ph) / this.h, w, h, ax, ay };
      this.rects[key] = r; if (!this.free) { this.x += pw + pad; this.row = Math.max(this.row, ph); }
      return r;
    }
  }
  YZ.Pen = Pen; YZ.Atlas = Atlas;
})(typeof window !== 'undefined' ? window : globalThis);
