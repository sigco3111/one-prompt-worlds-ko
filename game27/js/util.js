// MAPPA MUNDI ― 1206 ユーラシア諸王記 ／ 共通の道具（乱数・ノイズ・色・数の書き方）
// ブラウザでは window.MM、node では globalThis.MM に載せる。
(function (root) {
  'use strict';
  const MM = root.MM = root.MM || {};

  // ---- 乱数（状態を数値ひとつで持てるもの。保存・再現のため） ----
  function mulberry(a) {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return [((t ^ (t >>> 14)) >>> 0) / 4294967296, a];
  }
  // 状態を持つ乱数。st.r を書き換える。
  MM.rand = function (st) { const r = mulberry(st.r); st.r = r[1]; return r[0]; };
  MM.randInt = function (st, n) { return Math.floor(MM.rand(st) * n); };
  MM.randRange = function (st, a, b) { return a + MM.rand(st) * (b - a); };
  MM.pick = function (st, arr) { return arr[Math.floor(MM.rand(st) * arr.length)]; };
  MM.shuffle = function (st, arr) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(MM.rand(st) * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  };

  // ---- ハッシュとノイズ（地形・配置用。状態なし） ----
  function hash2(x, y, s) {
    let h = (x * 374761393 + y * 668265263 + (s | 0) * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  MM.hash2 = hash2;
  MM.hash1 = function (x, s) { return hash2(x | 0, 7919, s); };
  MM.hashStr = function (str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  function vnoise(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  MM.vnoise = vnoise;
  MM.fbm = function (x, y, oct, s) {
    let a = 0, amp = 0.5, f = 1, tot = 0;
    for (let i = 0; i < oct; i++) { a += vnoise(x * f, y * f, s + i * 31) * amp; tot += amp; amp *= 0.5; f *= 2.03; }
    return a / tot;
  };

  // ---- 数学 ----
  MM.clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
  MM.lerp = (a, b, t) => a + (b - a) * t;
  MM.smooth = (e0, e1, x) => { const t = MM.clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  MM.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  // ---- 色 ----
  MM.hex = function (h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  MM.rgbStr = (c, a) => a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  MM.mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  MM.shade = (c, k) => [MM.clamp(c[0] * k, 0, 255), MM.clamp(c[1] * k, 0, 255), MM.clamp(c[2] * k, 0, 255)];
  MM.toHex = c => '#' + c.map(v => (MM.clamp(Math.round(v), 0, 255) | 256).toString(16).slice(1)).join('');

  // ---- 地図の座標（経度・緯度 → 世界座標）。緯度方向を少し伸ばして、中緯度の形を保つ ----
  MM.KY = 1.25;
  MM.LON0 = -12; MM.LON1 = 146; MM.LAT0 = -10; MM.LAT1 = 62;
  MM.wx = lon => lon;
  MM.wy = lat => -lat * MM.KY;
  MM.lonOf = wx => wx;
  MM.latOf = wy => -wy / MM.KY;

  // ---- 数と暦の書き方 ----
  MM.SEASONS = ['봄', '여름', '가을', '겨울'];
  MM.dateOf = function (turn) { return { year: 1206 + Math.floor(turn / 4), season: turn % 4 }; };
  MM.dateStr = function (turn) { const d = MM.dateOf(turn); return d.year + '년 ' + MM.SEASONS[d.season]; };
  MM.fmt = function (v) { v = Math.round(v); return v.toLocaleString('ja-JP'); };
  MM.fmt1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ''); };
  MM.sgn = function (v) { v = Math.round(v); return (v >= 0 ? '+' : '−') + Math.abs(v).toLocaleString('ja-JP'); };
  MM.popStr = function (p) { return p >= 10 ? Math.round(p) + '만' : MM.fmt1(p) + '만'; };
  MM.troopStr = function (k) { return MM.fmt(Math.round(k * 1000)); };      // 千人単位 → 人
  MM.troopK = function (k) { return (k >= 10 ? Math.round(k) : MM.fmt1(k)) + '천'; };

  MM.byId = function (arr) { const m = {}; for (const x of arr) m[x.id] = x; return m; };
  MM.sum = (arr, f) => { let s = 0; for (const x of arr) s += f ? f(x) : x; return s; };
  MM.deepCopy = o => JSON.parse(JSON.stringify(o));
})(typeof window !== 'undefined' ? window : globalThis);
