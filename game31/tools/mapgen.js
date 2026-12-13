// 地形マップを作る（制作用）。出力した ASCII を js/data.js の MAP に貼る。
// 使い方: node tools/mapgen.js
// 記号: . 草地  , 高原の草地  T 森  ~ 水  ^ 岩  s 砂浜  = 石橋  P 広場
//       A 湧き水  B 大樫  C 魚だまり  D 白い岩肌  E 風の丘  F 羊飼いの石塚
'use strict';
const W = 40, H = 26;
let seed = 3107;
function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
const G = [];
for (let i = 0; i < 64 * 64; i++) G.push(rnd());
function vn(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const g = (a, b) => G[(((a % 64) + 64) % 64) * 64 + (((b % 64) + 64) % 64)];
  const s = t => t * t * (3 - 2 * t);
  const top = g(xi, yi) + (g(xi + 1, yi) - g(xi, yi)) * s(fx);
  const bot = g(xi, yi + 1) + (g(xi + 1, yi + 1) - g(xi, yi + 1)) * s(fx);
  return top + (bot - top) * s(fy);
}
function noise(x, y) { return vn(x / 3.5, y / 3.5) * 0.65 + vn(x / 1.7 + 20, y / 1.7) * 0.35; }

const reg = new Array(W * H).fill(0), ter = new Array(W * H).fill('.');
const I = (x, y) => y * W + x;
const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const wobX = Math.round((vn(x / 3 + 10, y / 3) - 0.5) * 2.4);
  const wobY = Math.round((vn(x / 3, y / 3 + 30) - 0.5) * 2.4);
  let r = 0;
  if (y >= 20 + wobY) r = 2;
  else if (x <= 11 + wobX) r = 4;
  else if (x >= 28 + wobX) r = 1;
  else if (y <= 5 + wobY) r = 3;
  reg[I(x, y)] = r;
}
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const r = reg[I(x, y)], n = noise(x, y);
  let t = '.';
  if (r === 1) t = n > 0.40 ? 'T' : '.';
  else if (r === 3) t = n > 0.52 ? '^' : (n < 0.26 ? 'T' : '.');
  else if (r === 4) t = n > 0.74 ? 'T' : ',';
  else if (r === 2) {
    const shore = 23 + Math.round((vn(x / 4, 40) - 0.5) * 2.5);
    t = y >= shore ? '~' : (y >= shore - 1 ? 's' : '.');
  } else t = n > 0.70 ? 'T' : '.';
  ter[I(x, y)] = t;
}
function line(pts, ch, width) {
  for (let k = 0; k < pts.length - 1; k++) {
    const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 3;
    for (let s = 0; s <= n; s++) {
      const x = Math.round(x0 + (x1 - x0) * s / n), y = Math.round(y0 + (y1 - y0) * s / n);
      for (let w = 0; w < (width || 1); w++) if (inb(x + w, y)) ter[I(x + w, y)] = ch;
    }
  }
}
function rect(x0, y0, x1, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inb(x, y)) ter[I(x, y)] = ch; }
function blob(cx, cy, r, ch) {
  for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
    if (!inb(x, y)) continue;
    const d = Math.hypot(x - cx, (y - cy) * 1.1) + (vn(x, y + 50) - 0.5) * 1.2;
    if (d <= r) ter[I(x, y)] = ch;
  }
}
// 中央の谷：森の小島をいくつか、ほかは草地
for (let y = 6; y < 20; y++) for (let x = 12; x < 28; x++) if (reg[I(x, y)] === 0) ter[I(x, y)] = '.';
blob(13, 8, 1.6, 'T');
blob(26, 16, 1.4, 'T');
blob(14, 18, 1.2, 'T');
// 東の森：湖と開けた場所
blob(34, 9, 1.8, '~');
blob(31, 14, 1.8, '.');
blob(36, 4, 1.5, '.');
// 北の岩山
blob(16, 2, 1.6, '^');
blob(25, 3, 1.8, '^');
// 西の高原：小さな池
blob(4, 12, 1.1, '~');
// 南の入り江
blob(26, 23, 2.0, '~');
// 川（北の泉から南の海へ）
line([[21, 0], [21, 3], [20, 6], [19, 9], [20, 12], [21, 14], [20, 17], [18, 20], [17, 22], [16, 25]], '~');
// 名所と広場と石橋
const put = (x, y, ch) => { ter[I(x, y)] = ch; };
put(16, 12, 'P');
put(20, 12, '=');
put(23, 9, 'A');
put(31, 14, 'B');
put(27, 23, 'C');
put(16, 2, 'D');
put(5, 8, 'E');
put(7, 16, 'F');

let out = 'TERRAIN\n';
for (let y = 0; y < H; y++) out += "'" + ter.slice(y * W, y * W + W).join('') + "',\n";
out += '\nREGION\n';
for (let y = 0; y < H; y++) out += "'" + reg.slice(y * W, y * W + W).join('') + "',\n";
console.log(out);
