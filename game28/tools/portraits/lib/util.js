// 肖像生成器の共通部品：乱数・色・数値の書式・パス・SVG文書（defs の管理）
'use strict';

// ---- 乱数（人物IDから決まる） ----
function hashStr(s) {
  let h = 2166136261 >>> 0;
  for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function makeRng(seed) {
  const r = mulberry32(hashStr(seed));
  const api = {
    f: () => r(),
    range: (a, b) => a + (b - a) * r(),
    int: (a, b) => a + Math.floor((b - a + 1) * r()),
    pick: (arr) => arr[Math.floor(r() * arr.length) % arr.length],
    chance: (p) => r() < p,
    // 重み付き選択 { key: weight }
    wpick: (obj) => {
      const ks = Object.keys(obj); let tot = 0;
      for (const k of ks) tot += obj[k];
      let x = r() * tot;
      for (const k of ks) { x -= obj[k]; if (x <= 0) return k; }
      return ks[ks.length - 1];
    },
    // 平均0・おおむね -1..1 の山形
    tri: () => (r() + r() + r() - 1.5) / 1.5,
  };
  return api;
}

// ---- 数値の書式（小数1桁） ----
// 数値の書式。粗い指定の間（衣装・背景・毛筋など）は 4 以上を整数にする
let COARSE = 0;
function n(v) {
  const a = Math.abs(v);
  const r = a < 1 ? Math.round(v * 100) / 100 : (COARSE && a >= 4) ? Math.round(v) : Math.round(v * 10) / 10;
  return (Object.is(r, -0) ? 0 : r).toString();
}
// パスの座標用（0.1 単位。粗い指定の間は 4 以上を整数）
function np(v) {
  const r = (COARSE && Math.abs(v) >= 4) ? Math.round(v) : Math.round(v * 10) / 10;
  return (Object.is(r, -0) ? 0 : r).toString();
}
function nf(v) { const c = COARSE; COARSE = 0; const r = n(v); COARSE = c; return r; }
function coarse(fn) { COARSE++; try { return fn(); } finally { COARSE--; } }
function fine(fn) { const c = COARSE; COARSE = 0; try { return fn(); } finally { COARSE = c; } }
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// ---- 色 ----
function hex2rgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function rgb2hex(r, g, b) {
  const t = (x) => clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0');
  return '#' + t(r) + t(g) + t(b);
}
function mix(a, b, t) {
  const A = hex2rgb(a), B = hex2rgb(b);
  return rgb2hex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t));
}
function hsl(h, s, l) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0]; else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x]; else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x];
  return rgb2hex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}
const WARM_DARK = '#2a1a12';
const WARM_LIGHT = '#fff3df';
const lighten = (c, t) => mix(c, WARM_LIGHT, t);
const shade = (c, t) => mix(c, WARM_DARK, t);
const INK = '#3b2417';      // 輪郭線（細い焦げ茶）
const INK2 = '#5a3a26';     // 細部の線

// ---- パス ----
// 点列を Catmull-Rom で滑らかな3次ベジェにする
function curve(pts, closed = false, tension = 1) {
  if (pts.length < 2) return '';
  const p = pts;
  const N = p.length;
  const get = (i) => (closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]);
  let d = 'M' + np(p[0][0]) + ' ' + np(p[0][1]);
  let cx = 0, cy = 0;
  const segs = closed ? N : N - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const k = tension / 6;
    const c1 = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2 = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    // 最初の区間は絶対座標の C。2つ目以降は前の制御点の鏡像になるので、相対座標の s で短く書く
    // （相対量は書き出した位置から測るので、丸めの誤差はたまらない）
    if (i === 0) {
      const ex = np(p2[0]), ey = np(p2[1]);
      d += 'C' + np(c1[0]) + ' ' + np(c1[1]) + ' ' + np(c2[0]) + ' ' + np(c2[1]) + ' ' + ex + ' ' + ey;
      cx = +ex; cy = +ey;
    } else {
      const ex = np(p2[0] - cx), ey = np(p2[1] - cy);
      d += 's' + np(c2[0] - cx) + ' ' + np(c2[1] - cy) + ' ' + ex + ' ' + ey;
      cx += +ex; cy += +ey;
    }
  }
  return closed ? d + 'Z' : d;
}
// 折れ線
function poly(pts, closed = false) {
  // 2点目からは相対座標 l
  let x = +np(pts[0][0]), y = +np(pts[0][1]);
  let d = 'M' + x + ' ' + y + (pts.length > 1 ? 'l' : '');
  for (let i = 1; i < pts.length; i++) {
    const dx = np(pts[i][0] - x), dy = np(pts[i][1] - y);
    d += (i > 1 ? ' ' : '') + dx + ' ' + dy;
    x += +dx; y += +dy;
  }
  return d + (closed ? 'Z' : '');
}
// 太さが変わる線（中心線の点列と太さの配列）を塗りの形にする
function taper(pts, widths) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const w = (typeof widths === 'function' ? widths(i / (pts.length - 1)) : widths[i]) / 2;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
    R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  return curve(L.concat(R.reverse()), true, 0.9);
}
// 2次ベジェ上の点
function qpt(a, c, b, t) {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
}
function ellipsePts(cx, cy, rx, ry, k = 12, rot = 0) {
  const out = [];
  const cr = Math.cos(rot), sr = Math.sin(rot);
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    out.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
  }
  return out;
}

// ---- SVG 文書 ----
class Doc {
  constructor(prefix, raw) {
    // id の接頭辞（同じページに複数の肖像を埋め込んでも衝突しないように、人物ごとに変える）
    // 生成器からは人物の通し番号による短い接頭辞（raw）を渡す。なければ人物IDのハッシュから作る
    this.p = raw || 'p' + hashStr(prefix).toString(36).slice(0, 5);
    this.k = 0;
    this.defs = [];
    this.cache = new Map();
  }
  id() { return this.p + (this.k++).toString(36); }
  add(s) { this.defs.push(s); }
  _cached(key, make) {
    if (this.cache.has(key)) return this.cache.get(key);
    const id = this.id();
    this.add(make(id));
    const u = 'url(#' + id + ')';
    this.cache.set(key, u);
    return u;
  }
  // 線形グラデーション。stops: [[offset, color, opacity?], ...]
  lin(stops, x1 = 0, y1 = 0, x2 = 0.6, y2 = 1, user = false) {
    const key = 'L' + JSON.stringify([stops, x1, y1, x2, y2, user]);
    const at = (k, v, d) => (v === d ? '' : ' ' + k + '="' + n2(v) + '"');
    return this._cached(key, (id) => '<linearGradient id="' + id + '"' + at('x1', x1, 0) + at('y1', y1, 0) + at('x2', x2, 1) + at('y2', y2, 0) +
      (user ? ' gradientUnits="userSpaceOnUse"' : '') + '>' + stopsStr(stops) + '</linearGradient>');
  }
  rad(stops, cx = 0.5, cy = 0.5, r = 0.5, fx, fy, user = false) {
    const key = 'R' + JSON.stringify([stops, cx, cy, r, fx, fy, user]);
    const at = (k, v) => (v === 0.5 ? '' : ' ' + k + '="' + n2(v) + '"');
    return this._cached(key, (id) => '<radialGradient id="' + id + '"' + at('cx', cx) + at('cy', cy) + at('r', r) +
      (fx !== undefined ? ' fx="' + n2(fx) + '" fy="' + n2(fy) + '"' : '') +
      (user ? ' gradientUnits="userSpaceOnUse"' : '') + '>' + stopsStr(stops) + '</radialGradient>');
  }
  // 布：左上が明るく右下が暗い
  fab(c, k = 1) {
    return this.lin([[0, lighten(c, 0.15 * k)], [1, shade(c, 0.36 * k)]], 0.1, 0, 0.75, 1);
  }
  // 金属（金・銀）
  metal(c) {
    return this.lin([[0, lighten(c, 0.5)], [0.4, c], [0.7, shade(c, 0.35)], [1, lighten(c, 0.1)]], 0, 0, 0.8, 1);
  }
  // ぼかしの塊（中心が濃く外が透明）
  blob(c) {
    return this.rad([[0, c, 1], [1, c, 0]]);
  }
  clip(inner) {
    const id = this.id();
    this.add('<clipPath id="' + id + '">' + inner + '</clipPath>');
    return 'url(#' + id + ')';
  }
  render(body, title) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250" width="200" height="250">' +
      (title ? '<title>' + esc(title) + '</title>' : '') +
      dedupe(minify('<defs><style>.tdL{fill:none;stroke-linecap:round;stroke-linejoin:round}.tdK{stroke:#3b2417}</style>' + this.defs.join('') + '</defs>' + body), this.p) + '</svg>\n';
  }
}
// パスの数字列を短くする（負号の前の空白と、先頭の 0 を省く）
function minify(s) {
  s = s.replace(/ d="([^"]*)"/g, (m, d) => ' d="' + d.replace(/ -/g, '-').replace(/(^|[^\d.])0\./g, '$1.').replace(/([MLCSQTHVZmlcsqthvz]) /g, '$1') + '"');
  return s.replace(/="(-?)0\.(\d)/g, '="$1.$2');
}
// 同じ形のパスが2回以上出るときは defs に1つ置いて <use> で参照する
function dedupe(s, pfx) {
  const cnt = new Map(), withId = new Set();
  s.replace(/<path d="([^"]{60,})"([^>]*)>/g, (m, d, rest) => { cnt.set(d, (cnt.get(d) || 0) + 1); if (/ id="/.test(rest)) withId.add(d); return m; });
  let k = 0, defs = '';
  for (const [d, c] of cnt) {
    if (c < 2 || withId.has(d)) continue;
    const id = pfx + 'u' + (k++).toString(36);
    defs += '<path id="' + id + '" d="' + d + '"/>';
    s = s.split('<path d="' + d + '"').join('<use href="#' + id + '"');
  }
  return defs ? s.replace('<defs>', '<defs>' + defs) : s;
}
function n2(v) { return (Math.round(v * 100) / 100).toString(); }
function stopsStr(stops) {
  return stops.map((s) => '<stop' + (s[0] ? ' offset="' + n2(s[0]) + '"' : '') + ' stop-color="' + s[1] + '"' +
    (s[2] !== undefined && s[2] !== 1 ? ' stop-opacity="' + n2(s[2]) + '"' : '') + '/>').join('');
}
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// 要素の文字列
// 単色の塗りか線だけの要素は、opacity を色の透明度（#rrggbbaa）にまとめて短くする
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
function foldAlpha(attrs) {
  const op = attrs.opacity;
  if (op === undefined || op === null || attrs['fill-opacity'] !== undefined || attrs['stroke-opacity'] !== undefined) return attrs;
  const isL = attrs.class === 'tdL';
  const fillP = !isL && attrs.fill !== undefined && attrs.fill !== 'none';
  const strokeP = attrs.stroke !== undefined && attrs.stroke !== 'none';
  if (fillP === strokeP) return attrs;
  const k = fillP ? 'fill' : 'stroke';
  const c = attrs[k];
  if (typeof c !== 'string' || !HEX.test(c)) return attrs;
  const a = Math.round(clamp(parseFloat(op), 0, 1) * 255);
  const full = c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c;
  const out = Object.assign({}, attrs);
  delete out.opacity;
  out[k] = a >= 255 ? full : full + a.toString(16).padStart(2, '0');
  return out;
}
function el(tag, attrs, inner) {
  if (inner === undefined && tag !== 'g') attrs = foldAlpha(attrs);
  let s = '<' + tag;
  // 線の既定値（塗りなし・丸い端）と標準の輪郭色は class で短く書く（class は属性より強いので、上書きは style に回す）
  let cls = attrs.class || '', sty = '';
  const isL = cls === 'tdL';
  for (const k in attrs) {
    const v = attrs[k];
    if (v === undefined || v === null || v === false || k === 'class') continue;
    if (k === 'stroke' && v === INK) { cls = cls ? cls + ' tdK' : 'tdK'; continue; }
    if (isL && (k === 'stroke-linecap' || k === 'stroke-linejoin' || k === 'fill')) { sty += k + ':' + v + ';'; continue; }
    s += ' ' + k + '="' + (typeof v === 'number' ? nf(v) : v) + '"';
  }
  if (cls) s += ' class="' + cls + '"';
  if (sty) s += ' style="' + sty + '"';
  return inner === undefined ? s + '/>' : s + '>' + inner + '</' + tag + '>';
}
const path = (d, fill, extra) => el('path', Object.assign({ d, fill: fill || 'none' }, extra || {}));
const line = (d, stroke, w, extra) => (d ? el('path', Object.assign({ d, class: 'tdL', stroke: stroke || INK, 'stroke-width': w || 0.8 }, extra || {})) : '');

module.exports = {
  hashStr, makeRng, n, np, nf, n2, coarse, fine, clamp, lerp, smooth, hex2rgb, rgb2hex, mix, hsl, lighten, shade,
  INK, INK2, WARM_DARK, WARM_LIGHT, curve, poly, taper, qpt, ellipsePts, Doc, el, path, line, esc,
};
