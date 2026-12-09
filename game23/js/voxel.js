// REALMFORGE I — TOWN ／ ボクセルの組み立てと、積層描画（スプライトスタッキング）用の断面づくり。
// 立体を高さごとの水平断面に分け、断面の画像を1枚のアトラスに焼く。描画は render.js。
(function (root) {
  'use strict';
  const RF = root.RF;
  const SOLID = 0x1000000, EMIS = 0x2000000, GLOW = 0x4000000;
  RF.EMIS = EMIS; RF.GLOW = GLOW;

  // 太陽の向き（世界に固定）。西南西の空から照らす。
  const LX = -0.8, LY = 0.6;
  const SHX = 0.6, SHY = -0.45;      // 高さ1あたりの影のずれ
  RF.SUN = { LX, LY, SHX, SHY };

  function Vox(w, d, h) {
    this.w = w; this.d = d; this.h = h;
    this.a = new Uint32Array(w * d * h);
    this.meta = { smoke: [], lights: [], spray: [] };
  }
  const P = Vox.prototype;
  P.set = function (x, y, z, c) {
    x |= 0; y |= 0; z |= 0;
    if (x < 0 || y < 0 || z < 0 || x >= this.w || y >= this.d || z >= this.h) return;
    this.a[(z * this.d + y) * this.w + x] = c ? (c | SOLID) : 0;
  };
  P.get = function (x, y, z) {
    if (x < 0 || y < 0 || z < 0 || x >= this.w || y >= this.d || z >= this.h) return 0;
    return this.a[(z * this.d + y) * this.w + x];
  };
  // 箱（両端を含む）。c は色か、(x,y,z)=>色 の関数。
  P.box = function (x0, y0, z0, x1, y1, z1, c) {
    const f = typeof c === 'function';
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, z, f ? c(x, y, z) : c);
    return this;
  };
  // 円柱。中心は .5 刻みでもよい。
  P.cyl = function (cx, cy, r, z0, z1, c) {
    const f = typeof c === 'function', r2 = r * r;
    for (let z = z0; z <= z1; z++) for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= r2) this.set(x, y, z, f ? c(x, y, z) : c);
    }
    return this;
  };
  // 輪（外径 r・内径 ri）
  P.ring = function (cx, cy, r, ri, z0, z1, c) {
    const f = typeof c === 'function';
    for (let z = z0; z <= z1; z++) for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, q = dx * dx + dy * dy;
      if (q <= r * r && q > ri * ri) this.set(x, y, z, f ? c(x, y, z) : c);
    }
    return this;
  };
  // 円すい（とんがり屋根）
  P.cone = function (cx, cy, r, z0, h, c) {
    const f = typeof c === 'function';
    for (let k = 0; k < h; k++) {
      const rr = r * (1 - k / h), z = z0 + k;
      for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        if (dx * dx + dy * dy <= rr * rr + 0.3) this.set(x, y, z, f ? c(x, y, z) : c);
      }
    }
    return this;
  };
  // だ円体（木の葉や岩）。wob で表面をでこぼこにする。
  P.blob = function (cx, cy, cz, rx, ry, rz, c, wob, seed) {
    const f = typeof c === 'function';
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z++) for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, dz = (z + 0.5 - cz) / rz;
      const n = wob ? (RF.hash3(x >> 1, y >> 1, z >> 1, seed | 0) - 0.5) * wob : 0;
      if (dx * dx + dy * dy + dz * dz <= 1 + n) this.set(x, y, z, f ? c(x, y, z) : c);
    }
    return this;
  };
  // 切妻屋根。axis='x' なら棟が x 方向。o: { ov:妻側のはね出し, gc:妻壁の色, rise:勾配(1段あたりの高さ), run:1段の奥行 }
  P.gable = function (x0, y0, x1, y1, z0, axis, c, o) {
    o = o || {};
    const f = typeof c === 'function', ov = o.ov === undefined ? 1 : o.ov, rise = o.rise || 1, run = o.run || 1;
    const W = (axis === 'x' ? y1 - y0 : x1 - x0) + 1, A0 = axis === 'x' ? x0 : y0, A1 = axis === 'x' ? x1 : y1, P0 = axis === 'x' ? y0 : x0;
    let top = z0;
    for (let L = 0; ; L++) {
      const k = Math.floor(L / rise) * run;
      if (W - 2 * k <= 0) break;
      const z = z0 + L; top = z;
      const closing = W - 2 * (k + run) <= 0;
      for (let p = k; p <= W - 1 - k; p++) {
        const shell = p - k < run || (W - 1 - k - p) < run || closing;
        for (let a = A0; a <= A1; a++) {
          const inOv = a < A0 + ov || a > A1 - ov;
          const wallPl = a === A0 + ov || a === A1 - ov;
          let col;
          if (shell) col = f ? c(axis === 'x' ? a : P0 + p, axis === 'x' ? P0 + p : a, z) : c;
          else if (inOv) continue;
          else if (wallPl && o.gc) col = typeof o.gc === 'function' ? o.gc(axis === 'x' ? a : P0 + p, axis === 'x' ? P0 + p : a, z) : o.gc;
          else col = f ? c(axis === 'x' ? a : P0 + p, axis === 'x' ? P0 + p : a, z) : c;
          if (axis === 'x') this.set(a, P0 + p, z, col); else this.set(P0 + p, a, z, col);
        }
      }
    }
    return top;
  };
  // 寄棟（四方から寄せる屋根・とがり屋根）
  P.hip = function (x0, y0, x1, y1, z0, c, rise) {
    const f = typeof c === 'function'; rise = rise || 1;
    let top = z0;
    for (let L = 0; ; L++) {
      const k = Math.floor(L / rise);
      if (x1 - x0 - 2 * k < 0 || y1 - y0 - 2 * k < 0) break;
      const z = z0 + L; top = z;
      for (let y = y0 + k; y <= y1 - k; y++) for (let x = x0 + k; x <= x1 - k; x++) this.set(x, y, z, f ? c(x, y, z) : c);
    }
    return top;
  };
  // 別のボクセルを、90°単位で回して貼る
  P.stamp = function (s, ox, oy, oz, r) {
    r = (r | 0) & 3;
    for (let z = 0; z < s.h; z++) for (let y = 0; y < s.d; y++) for (let x = 0; x < s.w; x++) {
      const c = s.a[(z * s.d + y) * s.w + x];
      if (!c) continue;
      let tx = x, ty = y;
      if (r === 1) { tx = s.d - 1 - y; ty = x; } else if (r === 2) { tx = s.w - 1 - x; ty = s.d - 1 - y; } else if (r === 3) { tx = y; ty = s.w - 1 - x; }
      this.set(ox + tx, oy + ty, oz + z, c);
    }
    return this;
  };
  // 全体を 90°×r 回す（南向きの戸口が r=1 で西を向く）
  P.rotated = function (r) {
    r = (r | 0) & 3;
    if (!r) return this;
    const sw = (r & 1) ? this.d : this.w, sd = (r & 1) ? this.w : this.d;
    const n = new Vox(sw, sd, this.h);
    n.stamp(this, 0, 0, 0, r);
    const tp = p => {
      let x = p[0], y = p[1];
      if (r === 1) { x = this.d - p[1]; y = p[0]; } else if (r === 2) { x = this.w - p[0]; y = this.d - p[1]; } else if (r === 3) { x = p[1]; y = this.w - p[0]; }
      return [x, y].concat(p.slice(2));
    };
    n.meta = { smoke: this.meta.smoke.map(tp), lights: this.meta.lights.map(tp), spray: this.meta.spray.map(tp) };
    return n;
  };
  RF.Vox = Vox;

  // 色の小道具
  RF.shade = function (c, f) {
    const r = Math.min(255, ((c >> 16) & 255) * f) | 0, g = Math.min(255, ((c >> 8) & 255) * f) | 0, b = Math.min(255, (c & 255) * f) | 0;
    return (r << 16) | (g << 8) | b;
  };
  RF.mix = function (a, b, t) {
    const r = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, bl = (a & 255) + ((b & 255) - (a & 255)) * t;
    return ((r | 0) << 16) | ((g | 0) << 8) | (bl | 0);
  };

  // ───────── 断面に焼く ─────────
  // side=側面用（壁の向きで明暗）、top=上面用、emis=夜に灯る部分（ほかは黒＝遮るだけ）
  RF.bake = function (v) {
    const w = v.w, d = v.d, h = v.h, a = v.a, wd = w * d;
    const cols = Math.ceil(Math.sqrt(h)), rows = Math.ceil(h / cols);
    const mk = () => { const c = document.createElement('canvas'); c.width = w * cols; c.height = d * rows; return c; };
    const cs = mk(), ct = mk();
    const xs = cs.getContext('2d'), xt = ct.getContext('2d');
    const is = xs.createImageData(cs.width, cs.height), it = xt.createImageData(cs.width, cs.height);
    const ps = new Uint32Array(is.data.buffer), pt = new Uint32Array(it.data.buffer);
    let ie = null, pe = null, hasEmis = false;
    for (let i = 0; i < a.length; i++) if (a[i] & (EMIS | GLOW)) { hasEmis = true; break; }
    let ce = null;
    if (hasEmis) { ce = mk(); ie = ce.getContext('2d').createImageData(cs.width, cs.height); pe = new Uint32Array(ie.data.buffer); }
    const layers = [];
    const sw = w + Math.ceil(h * SHX) + 1, sd = d + Math.ceil(h * -SHY) + 1, soy = Math.ceil(h * -SHY);
    const sm = new Uint8Array(sw * sd);
    const pack = (c, f) => {
      let r = ((c >> 16) & 255) * f, g = ((c >> 8) & 255) * f, b = (c & 255) * f;
      r = r > 255 ? 255 : r | 0; g = g > 255 ? 255 : g | 0; b = b > 255 ? 255 : b | 0;
      return 0xff000000 | (b << 16) | (g << 8) | r;
    };
    let maxZ = 0;
    for (let z = 0; z < h; z++) {
      const ox = (z % cols) * w, oy = ((z / cols) | 0) * d;
      let bx0 = w, by0 = d, bx1 = -1, by1 = -1;
      for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) {
        const i = z * wd + y * w + x, c = a[i];
        if (!c) continue;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        const o = (oy + y) * cs.width + ox + x;
        const top = z === h - 1 || !a[i + wd];
        const xm = x === 0 || !a[i - 1], xp = x === w - 1 || !a[i + 1], ym = y === 0 || !a[i - w], yp = y === d - 1 || !a[i + w];
        let nx = (xp ? 1 : 0) - (xm ? 1 : 0), ny = (yp ? 1 : 0) - (ym ? 1 : 0);
        const nl = Math.hypot(nx, ny);
        let lit = 0.5;
        if (nl > 0) lit = ((nx * LX + ny * LY) / nl) * 0.5 + 0.5;
        const nz = (RF.hash3(x, y, z, 5) - 0.5) * 0.05;
        if (c & GLOW) {
          ps[o] = pt[o] = pack(c, 1);
        } else {
          let fs = (nl > 0 ? 0.6 + 0.42 * lit : 0.8) + nz;
          if (z === 0) fs *= 0.9; else if (z === 1) fs *= 0.96;
          const ft = (top ? (nl > 0 ? 0.93 + 0.2 * lit : 1.06) : fs) + (top ? nz : 0);
          ps[o] = pack(c, fs); pt[o] = pack(c, ft);
        }
        if (pe) {
          if (c & GLOW) pe[o] = pack(c, 1.1);
          else if (c & EMIS) pe[o] = RF.hash3(x >> 1, y >> 1, z >> 1, 3) < 0.84 ? pack(0xffcc6e, 1) : pack(0x4a3a2a, 1);
          else pe[o] = 0xff000000;
        }
        if (z >= 1) {
          const sx = Math.floor(x + z * SHX), sy = Math.floor(y + z * SHY) + soy;
          sm[sy * sw + sx] = 1; if (sx + 1 < sw) sm[sy * sw + sx + 1] = 1;
        }
      }
      if (bx1 >= 0) { layers.push({ z, sx: ox + bx0, sy: oy + by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1, x: bx0, y: by0 }); maxZ = z; }
    }
    xs.putImageData(is, 0, 0); xt.putImageData(it, 0, 0);
    if (ce) ce.getContext('2d').putImageData(ie, 0, 0);
    // 影（地面に落ちる形）
    const sc = document.createElement('canvas'); sc.width = sw; sc.height = sd;
    const sx2 = sc.getContext('2d'), si = sx2.createImageData(sw, sd), sp = new Uint32Array(si.data.buffer);
    for (let i = 0; i < sm.length; i++) if (sm[i]) sp[i] = 0xff301820;
    sx2.putImageData(si, 0, 0);
    return { w, d, h: maxZ + 1, layers, side: cs, top: ct, emis: ce, shadow: { c: sc, oy: soy }, meta: v.meta, cache: null };
  };
})(typeof window !== 'undefined' ? window : globalThis);
