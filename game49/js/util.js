// ふみあと崖町 ― 共通ユーティリティ（DOMに依存しない。node でも読み込める）
(function (G) {
  'use strict';
  const FM = G.FM = G.FM || {};

  function mulberry32(seed) {
    let a = seed >>> 0;
    const f = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.state = function () { return a; };
    f.setState = function (s) { a = s >>> 0; };
    return f;
  }

  // 座標から決まる疑似乱数（描画の細部用。保存不要）
  function hash2(x, y, s) {
    let h = (x | 0) * 374761393 + (y | 0) * 668265263 + ((s | 0) * 2147483647 | 0);
    h = (h ^ (h >>> 13)) * 1274126177;
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967296;
  }

  function smooth(t) { return t * t * (3 - 2 * t); }

  function vnoise(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s);
    const c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
    const u = smooth(xf), v = smooth(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function fbm(x, y, s, oct) {
    let sum = 0, amp = 0.5, f = 1, norm = 0;
    for (let i = 0; i < (oct || 3); i++) {
      sum += vnoise(x * f, y * f, s + i * 17) * amp;
      norm += amp; amp *= 0.5; f *= 2;
    }
    return sum / norm;
  }

  // 最小ヒープ（A* 用。値は数値の id、優先度は別配列）
  class Heap {
    constructor(cap) {
      this.ids = new Int32Array(cap || 1024);
      this.pr = new Float32Array(cap || 1024);
      this.n = 0;
    }
    clear() { this.n = 0; }
    grow() {
      const ids = new Int32Array(this.ids.length * 2); ids.set(this.ids); this.ids = ids;
      const pr = new Float32Array(this.pr.length * 2); pr.set(this.pr); this.pr = pr;
    }
    push(id, p) {
      if (this.n >= this.ids.length) this.grow();
      let i = this.n++;
      const ids = this.ids, pr = this.pr;
      while (i > 0) {
        const par = (i - 1) >> 1;
        if (pr[par] <= p) break;
        ids[i] = ids[par]; pr[i] = pr[par]; i = par;
      }
      ids[i] = id; pr[i] = p;
    }
    pop() {
      const ids = this.ids, pr = this.pr;
      const top = ids[0];
      const n = --this.n;
      if (n > 0) {
        const id = ids[n], p = pr[n];
        let i = 0;
        for (;;) {
          let l = i * 2 + 1;
          if (l >= n) break;
          const r = l + 1;
          if (r < n && pr[r] < pr[l]) l = r;
          if (pr[l] >= p) break;
          ids[i] = ids[l]; pr[i] = pr[l]; i = l;
        }
        ids[i] = id; pr[i] = p;
      }
      return top;
    }
    topPr() { return this.pr[0]; }
  }

  // Uint8 配列の簡易 RLE → base64（保存用）
  function rleEncode(u8) {
    const out = [];
    let i = 0;
    while (i < u8.length) {
      const v = u8[i];
      let run = 1;
      while (i + run < u8.length && u8[i + run] === v && run < 255) run++;
      out.push(run, v);
      i += run;
    }
    return b64(new Uint8Array(out));
  }
  function rleDecode(str, len) {
    const bytes = unb64(str);
    const u8 = new Uint8Array(len);
    let o = 0;
    for (let i = 0; i + 1 < bytes.length; i += 2) {
      const run = bytes[i], v = bytes[i + 1];
      for (let k = 0; k < run && o < len; k++) u8[o++] = v;
    }
    return u8;
  }
  function b64(u8) {
    if (typeof Buffer !== 'undefined' && !G.document) return Buffer.from(u8).toString('base64');
    let s = '';
    for (let i = 0; i < u8.length; i += 4096) s += String.fromCharCode.apply(null, u8.subarray(i, i + 4096));
    return G.btoa(s);
  }
  function unb64(str) {
    if (typeof Buffer !== 'undefined' && !G.document) return new Uint8Array(Buffer.from(str, 'base64'));
    const s = G.atob(str);
    const u8 = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i);
    return u8;
  }

  FM.U = {
    mulberry32, hash2, vnoise, fbm, Heap, rleEncode, rleDecode,
    clamp: (v, a, b) => v < a ? a : v > b ? b : v,
    lerp: (a, b, t) => a + (b - a) * t,
    pick: (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length],
    shuffle(rng, arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    },
    fmtTime(h) {
      const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60);
      return hh + ':' + (mm < 10 ? '0' : '') + mm;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
