// 家紋（単純化したベクター）。半径1の円に収まる形で描き、呼び出し側で拡大する。
'use strict';
const U = require('./util');
const { n, el, path, curve } = U;

const ring = (c, w = 0.13) => el('circle', { r: 1 - w / 2, fill: 'none', stroke: c, 'stroke-width': w });
const rot = (deg, s) => el('g', { transform: 'rotate(' + deg + ')' }, s);
// ハート形の葉（先が外向き）
const leaf = (c, s = 1) => path('M0 -0.05C' + n(-0.45 * s) + ' ' + n(-0.2 * s) + ' ' + n(-0.5 * s) + ' ' + n(-0.75 * s) + ' ' + n(-0.18 * s) + ' ' + n(-0.82 * s) +
  'C' + n(-0.05 * s) + ' ' + n(-0.85 * s) + ' 0 ' + n(-0.72 * s) + ' 0 ' + n(-0.68 * s) + 'C0 ' + n(-0.72 * s) + ' ' + n(0.05 * s) + ' ' + n(-0.85 * s) + ' ' + n(0.18 * s) + ' ' + n(-0.82 * s) +
  'C' + n(0.5 * s) + ' ' + n(-0.75 * s) + ' ' + n(0.45 * s) + ' ' + n(-0.2 * s) + ' 0 -0.05Z', c);

const MON = {
  // 織田木瓜
  mokko: (c) => {
    let s = '';
    for (let i = 0; i < 5; i++) s += rot(i * 72, el('ellipse', { cx: 0, cy: -0.58, rx: 0.42, ry: 0.4, fill: 'none', stroke: c, 'stroke-width': 0.13 }));
    for (let i = 0; i < 5; i++) s += rot(i * 72 + 36, el('ellipse', { cx: 0, cy: -0.22, rx: 0.1, ry: 0.2, fill: c }));
    return s + el('circle', { r: 0.1, fill: c });
  },
  // 三つ葉葵
  aoi: (c) => ring(c) + [0, 120, 240].map((d) => rot(d, leaf(c, 1.02))).join('') + el('circle', { r: 0.1, fill: c }),
  // 武田菱
  hishi: (c) => [[0, -0.47], [0.47, 0], [0, 0.47], [-0.47, 0]].map((q) => path('M' + n(q[0]) + ' ' + n(q[1] - 0.44) + 'L' + n(q[0] + 0.44) + ' ' + n(q[1]) + 'L' + n(q[0]) + ' ' + n(q[1] + 0.44) + 'L' + n(q[0] - 0.44) + ' ' + n(q[1]) + 'Z', c)).join(''),
  // 一文字に三つ星（毛利）
  mitsuboshi: (c) => el('rect', { x: -0.85, y: -0.82, width: 1.7, height: 0.32, rx: 0.08, fill: c }) + el('circle', { cx: 0, cy: -0.08, r: 0.3, fill: c }) + el('circle', { cx: -0.42, cy: 0.55, r: 0.3, fill: c }) + el('circle', { cx: 0.42, cy: 0.55, r: 0.3, fill: c }),
  // 三つ鱗（北条）
  uroko: (c) => path('M0 -0.9L0.46 -0.05L-0.46 -0.05Z M-0.47 0.02L-0.01 0.86L-0.93 0.86Z M0.47 0.02L0.93 0.86L0.01 0.86Z', c),
  // 丸に二つ引
  hikiryo2: (c) => ring(c) + el('rect', { x: -0.8, y: -0.4, width: 1.6, height: 0.26, fill: c }) + el('rect', { x: -0.8, y: 0.14, width: 1.6, height: 0.26, fill: c }),
  hikiryo3: (c) => ring(c) + [-0.48, -0.1, 0.28].map((y) => el('rect', { x: -0.78, y, width: 1.56, height: 0.2, fill: c })).join(''),
  // 丸に十字（島津）
  juji: (c) => ring(c) + el('rect', { x: -0.11, y: -0.82, width: 0.22, height: 1.64, fill: c }) + el('rect', { x: -0.82, y: -0.11, width: 1.64, height: 0.22, fill: c }),
  // 三つ盛亀甲（浅井）
  kikko: (c) => {
    const hex = (x, y, r) => { const p = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; p.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return U.poly(p, true); };
    return path(hex(0, -0.44, 0.42) + hex(-0.4, 0.26, 0.42) + hex(0.4, 0.26, 0.42), 'none', { stroke: c, 'stroke-width': 0.12 });
  },
  // 三つ巴（琉球・その他）
  tomoe: (c) => [0, 120, 240].map((d) => rot(d, path('M0 -0.42A0.36 0.36 0 1 1 0.34 0.04C0.5 -0.35 0.35 -0.78 -0.15 -0.9C0.2 -0.75 0.22 -0.5 0 -0.42Z', c))).join(''),
  // 隅立て四つ目結（六角）
  yotsume: (c) => [[0, -0.48], [0.48, 0], [0, 0.48], [-0.48, 0]].map((q) => path('M' + n(q[0]) + ' ' + n(q[1] - 0.38) + 'L' + n(q[0] + 0.38) + ' ' + n(q[1]) + 'L' + n(q[0]) + ' ' + n(q[1] + 0.38) + 'L' + n(q[0] - 0.38) + ' ' + n(q[1]) + 'Z', 'none', { stroke: c, 'stroke-width': 0.14 })).join(''),
  // 三階菱（三好）
  sangai: (c) => path('M0 -0.95L0.36 -0.62L0 -0.3L-0.36 -0.62Z M0 -0.42L0.62 0L0 0.42L-0.62 0Z M0 0.12L0.9 0.55L0 0.98L-0.9 0.55Z', c),
  // 下がり藤（本願寺）
  fuji: (c) => {
    let s = '';
    for (const sg of [-1, 1]) {
      s += path(curve([[0, -0.85], [sg * 0.62, -0.6], [sg * 0.85, 0], [sg * 0.55, 0.62], [sg * 0.12, 0.6]]), 'none', { stroke: c, 'stroke-width': 0.16, 'stroke-linecap': 'round' });
      for (let i = 0; i < 4; i++) s += el('circle', { cx: sg * (0.5 - i * 0.07), cy: -0.3 + i * 0.22, r: 0.09, fill: c });
    }
    return s;
  },
  // 七つ酢漿草を単純化（長宗我部）
  katabami: (c) => ring(c) + [0, 120, 240].map((d) => rot(d, leaf(c, 0.85))).join('') + [60, 180, 300].map((d) => rot(d, el('rect', { x: -0.04, y: -0.78, width: 0.08, height: 0.3, fill: c }))).join(''),
  // 日足（龍造寺）
  hiashi: (c) => {
    let s = el('circle', { r: 0.32, fill: c });
    for (let i = 0; i < 12; i++) s += rot(i * 30, path('M-0.07 -0.4L0.07 -0.4L0.02 -0.95L-0.02 -0.95Z', c));
    return s;
  },
  // 杏葉（大友）を単純化
  gyoyo: (c) => path('M-0.1 0.85C-0.75 0.5 -0.85 -0.3 -0.2 -0.85C-0.4 -0.2 -0.35 0.4 -0.1 0.85Z M0.1 0.85C0.75 0.5 0.85 -0.3 0.2 -0.85C0.4 -0.2 0.35 0.4 0.1 0.85Z', c) + el('circle', { cy: 0.05, r: 0.12, fill: c }),
  // 竹に雀を単純化（上杉・伊達）：笹の輪と二羽
  suzume: (c) => {
    let s = ring(c, 0.1);
    for (let i = 0; i < 10; i++) s += rot(i * 36, el('ellipse', { cx: 0.68, cy: 0, rx: 0.18, ry: 0.07, fill: c, transform: 'rotate(50 0.68 0)' }));
    s += el('ellipse', { cx: -0.2, cy: 0.05, rx: 0.2, ry: 0.15, fill: c }) + el('ellipse', { cx: 0.2, cy: 0.05, rx: 0.2, ry: 0.15, fill: c });
    return s;
  },
  // 笹竜胆を単純化（北畠）
  rindo: (c) => [0, 120, 240].map((d) => rot(d, el('ellipse', { cx: 0, cy: -0.5, rx: 0.2, ry: 0.36, fill: c }))).join('') + [60, 180, 300].map((d) => rot(d, el('ellipse', { cx: 0, cy: -0.55, rx: 0.12, ry: 0.32, fill: 'none', stroke: c, 'stroke-width': 0.1 }))).join(''),
  // 桔梗（明智）
  kikyo: (c) => {
    let s = '';
    for (let i = 0; i < 5; i++) s += rot(i * 72, path('M0 -0.12C-0.32 -0.3 -0.42 -0.75 -0.12 -0.95L0 -0.82L0.12 -0.95C0.42 -0.75 0.32 -0.3 0 -0.12Z', 'none', { stroke: c, 'stroke-width': 0.12 }));
    return s + el('circle', { r: 0.1, fill: c });
  },
  // 梅鉢（前田）
  umebachi: (c) => {
    let s = el('circle', { r: 0.2, fill: c });
    for (let i = 0; i < 5; i++) s += rot(i * 72, el('circle', { cx: 0, cy: -0.6, r: 0.3, fill: c })) + rot(i * 72 + 36, el('rect', { x: -0.04, y: -0.5, width: 0.08, height: 0.25, fill: c }));
    return s;
  },
  // 六文銭（真田）
  rokumon: (c) => {
    let s = '';
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) {
      const x = -0.6 + i * 0.6, y = -0.32 + r * 0.64;
      s += el('circle', { cx: x, cy: y, r: 0.27, fill: 'none', stroke: c, 'stroke-width': 0.1 }) + el('rect', { x: x - 0.07, y: y - 0.07, width: 0.14, height: 0.14, fill: c });
    }
    return s;
  },
  // 五三桐
  kiri: (c) => {
    let s = path('M0 0.9C-0.5 0.8 -0.85 0.45 -0.85 0.15C-0.55 0.35 -0.3 0.35 0 0.15C0.3 0.35 0.55 0.35 0.85 0.15C0.85 0.45 0.5 0.8 0 0.9Z', c);
    for (const [x, k] of [[-0.55, 3], [0, 5], [0.55, 3]]) for (let i = 0; i < k; i++) s += el('circle', { cx: x, cy: -0.05 - i * 0.18, r: 0.08, fill: c });
    return s;
  },
  // 鷹の羽（違い鷹の羽を単純化）
  takanoha: (c) => ring(c) + rot(35, el('ellipse', { rx: 0.17, ry: 0.78, fill: c })) + rot(-35, el('ellipse', { rx: 0.17, ry: 0.78, fill: 'none', stroke: c, 'stroke-width': 0.1 })),
  // 丸に一（ありふれた紋）
  maruichi: (c) => ring(c) + el('rect', { x: -0.72, y: -0.13, width: 1.44, height: 0.26, fill: c }),
};

// 大名家 → 紋
const CLAN = {
  oda: 'mokko', saito: 'kikko', matsudaira: 'aoi', imagawa: 'hikiryo2', takeda: 'hishi', uesugi: 'suzume', hojo: 'uroko', mori: 'mitsuboshi',
  amago: 'yotsume', urakami: 'takanoha', yamana: 'hikiryo2', miyoshi: 'sangai', ashikaga: 'hikiryo2', honganji: 'fuji', asai: 'kikko', asakura: 'mokko',
  rokkaku: 'yotsume', kitabatake: 'rindo', satake: 'maruichi', satomi: 'hikiryo2', date: 'suzume', mogami: 'hikiryo2', ashina: 'hikiryo3', nanbu: 'hishi',
  shimazu: 'juji', ito: 'mokko', otomo: 'gyoyo', ryuzoji: 'hiashi', chosokabe: 'katabami', ryukyu: 'tomoe',
};
// 人物ごとの紋（家臣など）
const PERSON = {
  mitsuhide: 'kikyo', toshiie: 'umebachi', yukitaka: 'rokumon', masayuki: 'rokumon', hideyoshi: 'kiri', tadakatsu: 'aoi', kanbei: 'tomoe', magoichi: 'takanoha',
  takakage: 'mitsuboshi', motoharu: 'mitsuboshi', katsuie: 'takanoha', nagahide: 'maruichi', hanbei: 'kikko', tadatsugu: 'katabami', kazumasa: 'rindo',
};
const GENERIC = ['tomoe', 'takanoha', 'maruichi', 'yotsume', 'katabami', 'hikiryo3', 'kikyo', 'rindo', 'kikko'];

function monFor(g, rng) {
  if (PERSON[g.id]) return PERSON[g.id];
  if (g.role || g.fac.startsWith('ind') || g.fac === 'ryukyu') {
    if (CLAN[g.fac]) return CLAN[g.fac];
  }
  // 家臣は主家の紋か、自家の紋（ありふれた形から選ぶ）
  if (CLAN[g.fac] && rng.chance(0.35)) return CLAN[g.fac];
  return rng.pick(GENERIC);
}

function drawMon(name, x, y, r, color, rotDeg = 0) {
  const f = MON[name] || MON.tomoe;
  return el('g', { transform: 'translate(' + n(x) + ' ' + n(y) + ') scale(' + U.nf(r) + ')' + (rotDeg ? ' rotate(' + n(rotDeg) + ')' : '') }, f(color));
}

module.exports = { MON, CLAN, monFor, drawMon };
