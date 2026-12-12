// 様式：日本・琉球・明・朝鮮・大越・モンゴル・中央アジア・ビルマ・タイ・マレー
'use strict';
const U = require('./util');
const { n, clamp, lerp, mix, lighten, shade, INK, INK2, curve, poly, taper, el, path, line } = U;
const C = require('./costume');
const Hh = require('./hats');
const M = require('./mon');

const pickC = (ctx, arr) => ctx.rng.pick(arr);

// ---------- 日本 ----------
const JP_OUTER = ['#33414f', '#4f5236', '#5e4129', '#2d3a33', '#4d4741', '#b9a47c', '#6d5c44', '#3e3550', '#7a6a4a', '#2a2a2e', '#5a2e2a', '#62676b', '#33535e', '#8c7f5e', '#c6bea6'];
const JP_INNER = ['#e6dcc6', '#9eb0b4', '#b99b6c', '#7b8a6b', '#a45d4b', '#c9b78f', '#6e7f8c'];

function kataginuBody(ctx) {
  const { B, doc, rng, g } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx);
  let s = C.cloth(ctx, t.d, o.inner);
  s += C.crossCollar(ctx, o.layers, { depth: 30 }).front;
  // 肩衣の左右の身頃（肩が張り出す）
  const light = U.hex2rgb(o.outer).reduce((a, b) => a + b, 0) > 420;
  const monC = light ? '#2b2420' : '#ece4cf';
  for (const sd of [-1, 1]) {
    const nx = B.bx + sd * (B.nwA - 0.5);
    const edge = sd < 0 ? -14 : 214;
    const topY = B.ny - 3;
    const pts = [[nx, B.ny - 9], [B.bx + sd * (B.nwA + 10), topY - 1.5], [B.bx + sd * 60, topY - 3.5], [edge, topY - 6], [edge, 252], [B.bx + sd * 15 + B.turn * 4, 252], [B.bx + sd * (B.nwA * 0.6) + B.turn * 2, B.ny + 28]];
    const d = poly(pts.slice(0, 4)) + curve(pts.slice(3), false, 0.7).replace(/^M[^C]*/, 'L' + n(pts[3][0]) + ' ' + n(pts[3][1])) + 'Z';
    s += path(d, doc.fab(o.outer), { stroke: INK, 'stroke-width': 0.8 });
    // 肩の折り目の光
    s += line(poly([[B.bx + sd * (B.nwA + 9), topY + 0.8], [edge, topY - 3.4]]), lighten(o.outer, 0.45), 1, { opacity: 0.5 });
    // ひだ
    for (let i = 0; i < 3; i++) {
      const x = B.bx + sd * (26 + i * 13) + B.turn * 3;
      s += line(curve([[x, B.ny + 22 + i * 4], [x + sd * 1.5, B.ny + 50], [x + sd * 3, 252]]), shade(o.outer, 0.5), 1.4, { opacity: 0.3 });
    }
    // 家紋
    s += M.drawMon(o.mon, B.bx + sd * 33 + B.turn * 4, B.ny + 22, 6.4, monC);
  }
  s += path(t.d, doc.lin([[0, '#1a0f08', 0], [0.55, '#1a0f08', 0], [1, '#1a0f08', 0.3]], 0, 0, 1, 0.1));
  s += C.headShadow(ctx, 0.3);
  return s;
}
function hitatareBody(ctx) {
  const { B, doc } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx, { shW: B.shW + 6 });
  let s = C.cloth(ctx, t.d, o.outer, { pattern: o.pat, patOp: 0.25 });
  s += C.crossCollar(ctx, o.layers, { depth: 34 }).front;
  const light = U.hex2rgb(o.outer).reduce((a, b) => a + b, 0) > 420;
  const monC = light ? '#3a2c22' : '#ece4cf';
  for (const sd of [-1, 1]) {
    s += M.drawMon(o.mon, B.bx + sd * 40 + B.turn * 4, B.ny + 16, 6.8, monC);
    // 胸紐
    const kx = B.bx + sd * 22 + B.turn * 3, ky = B.ny + 46;
    s += line(curve([[kx, ky - 6], [kx + sd * 1.5, ky], [kx - sd * 1, ky + 7]]), o.cord, 1.6) + el('circle', { cx: kx + sd * 1.2, cy: ky, r: 1.9, fill: o.cord, stroke: INK, 'stroke-width': 0.4 });
    s += line(curve([[B.bx + sd * 64, B.shY + 4], [B.bx + sd * 66, B.shY + 40], [B.bx + sd * 67, 252]]), shade(o.outer, 0.5), 1.2, { opacity: 0.4 });
  }
  s += C.headShadow(ctx, 0.3);
  return s;
}
function eboshi(ctx) {
  const { G, doc, rng } = ctx;
  const sk = G.sk, cr = G.crown;
  const b = Hh.band(ctx, sk + 1.2, [-36, -24], [-46, -40]);
  const ty = ctx.cos.ebType || 'tate';
  // tate：高く立った烏帽子、ori：頂を横に折った侍烏帽子、low：低くかぶった烏帽子
  const lean = ctx.cos.ebLean * (ty === 'ori' ? 2.2 : 1);
  const top = cr - (ty === 'tate' ? 26 : ty === 'ori' ? 15 : 12);
  const body = ty === 'ori'
    ? [b.L[0], [-sk * 1.02, -44], [-sk * 0.85, cr - 4], [-sk * 0.3 + lean, top + 2], [sk * 0.35 + lean, top], [sk * 0.75 + lean * 0.4, cr - 6], [sk * 0.98, -48], b.L[b.L.length - 1]]
    : [b.L[0], [-sk * 1.02, -44], [-sk * 0.8, cr - 6], [-sk * 0.25 + lean, top + 3], [sk * 0.15 + lean, top], [sk * 0.6 + lean * 0.5, cr - 12], [sk * 0.98, -48], b.L[b.L.length - 1]];
  const d = curve(body, false, 0.8) + curve(b.L.slice().reverse(), false, 0.9).replace(/^M[^C]*/, '') + 'Z';
  const blk = '#1e1c1a';
  let s = path(d, doc.lin([[0, '#5a5650'], [0.35, '#2a2724'], [1, '#0f0e0d']], 0, 0, 1, 0.6), { stroke: '#0a0908', 'stroke-width': 0.8 });
  // 折り目としぼ
  s += line(curve([[sk * 0.55, cr - 2], [0, cr - 10], [-sk * 0.5 + lean, top + 8]]), '#77716a', 0.8, { opacity: 0.6 });
  s += line(curve([[-sk * 0.7, -46], [-sk * 0.3, cr + 2], [sk * 0.2, cr - 3]]), '#77716a', 0.6, { opacity: 0.4 });
  let w = '';
  for (let i = 0; i < Math.round(14 * (ctx.lite || 1)); i++) { const x = rng.range(-sk * 0.8, sk * 0.8), y = rng.range(cr - 18, -40); w += 'M' + n(x) + ' ' + n(y) + 'q1.5 -1 3 0'; }
  s += line(w, '#8a847c', 0.4, { opacity: 0.35 });
  if (ty === 'ori') {
    // 頂を横に折り伏せた侍烏帽子：折り返しの耳
    const dir = lean < 0 ? -1 : 1;
    const a = [-sk * 0.3 + lean, top + 2], c = [sk * 0.35 + lean, top];
    const tip = [dir * sk * 0.95, cr + 6];
    const fd = curve([a, [lerp(a[0], c[0], 0.5), top - 3], c], false, 0.9) + 'Q' + n((dir > 0 ? c[0] : a[0]) + dir * 10) + ' ' + n(top + 4) + ' ' + n(tip[0]) + ' ' + n(tip[1]) + 'Q' + n(lerp(a[0], c[0], 0.5)) + ' ' + n(top + 10) + ' ' + n(dir > 0 ? a[0] : c[0]) + ' ' + n(dir > 0 ? a[1] : c[1]) + 'Z';
    s += path(fd, doc.lin([[0, '#4a4640'], [1, '#141312']], 0, 0, 0.4, 1), { stroke: '#0a0908', 'stroke-width': 0.7 });
    s += line(curve([[lerp(a[0], c[0], 0.5), top + 1], [lerp(a[0], tip[0], 0.6), top + 6], tip]), '#8a847c', 0.6, { opacity: 0.5 });
  }
  s += line(curve(b.L), '#0a0908', 1, { opacity: 0.7 });
  // 懸緒（あごひも）
  const L = b.L[1], R = b.L[b.L.length - 2];
  s += Hh.chinCord(ctx, [L[0] + 1, L[1]], [G.O(-G.cw, G.chinY)[0] + 2, G.chinY + 2], '#e8e2d4', 0.7);
  s += Hh.chinCord(ctx, [R[0] - 1, R[1]], [G.O(G.cw, G.chinY)[0] - 2, G.chinY + 2], '#e8e2d4', 0.7);
  return s;
}
// 頭巾（宗匠頭巾・大黒頭巾・利休帽）
function zukin(ctx, kind, color) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const b = Hh.band(ctx, sk + 1.6, [-31, -18], [-36, -26]);
  let s = '';
  if (kind === 'daikoku') {
    const d = Hh.dome(ctx, b.L, cr - 12, { bulge: 1.12, topW: 1.05, shoulder: 0.7 });
    s += path(d, doc.fab(color), { stroke: INK, 'stroke-width': 0.8 });
    s += line(curve([[-sk * 0.9, -34], [0, cr - 4], [sk * 0.9, -34]]), shade(color, 0.5), 1, { opacity: 0.4 });
  } else if (kind === 'rikyu') {
    const d = Hh.dome(ctx, b.L, cr - 4, { bulge: 1.05, topW: 0.95 });
    s += path(d, doc.fab(color), { stroke: INK, 'stroke-width': 0.8 });
    s += line(curve(b.L.map((q) => [q[0], q[1] - 2.5])), lighten(color, 0.3), 0.8, { opacity: 0.4 });
  } else { // 宗匠頭巾：角ばった頂
    const pts = [b.L[0], [-sk * 1.03, -42], [-sk * 0.9, cr - 6], [-sk * 0.2, cr - 9], [sk * 0.3, cr - 8], [sk * 0.92, cr - 4], [sk * 1.03, -42], b.L[b.L.length - 1]];
    const d = curve(pts, false, 0.7) + curve(b.L.slice().reverse()).replace(/^M[^C]*/, '') + 'Z';
    s += path(d, doc.fab(color), { stroke: INK, 'stroke-width': 0.8 });
    s += line(curve([[-sk * 0.8, cr - 4], [0, cr - 1], [sk * 0.85, cr - 1]]), shade(color, 0.5), 1, { opacity: 0.45 });
    s += line(curve([[sk * 0.2, cr - 7], [sk * 0.1, -42], [sk * 0.3, -33]]), shade(color, 0.5), 0.9, { opacity: 0.35 });
  }
  s += line(curve(b.L), shade(color, 0.6), 0.9, { opacity: 0.6 });
  return s;
}
// 上杉謙信の白い行人包
function gyoninHood(ctx, part) {
  const { G, doc, g } = ctx;
  const sk = G.sk, cr = G.crown;
  const c = '#ece8de';
  const sh = G.sinY;
  const outer = [[0, cr - 7], [sk * 0.75, cr - 3], [sk + 7, -34], [sk + 9, -6], [sk + 7, 26], [sk + 12, 60], [sk + 30, 96], [-sk - 30, 96], [-sk - 12, 60], [-sk - 7, 26], [-sk - 9, -6], [-sk - 7, -34], [-sk * 0.75, cr - 3]];
  if (part === 'back') return path(curve(outer, true, 0.85), doc.lin([[0, lighten(c, 0.2)], [0.6, c], [1, shade(c, 0.35)]], 0, 0, 0.9, 1), { stroke: INK, 'stroke-width': 0.8 });
  // 顔の開き（額の上から顎の下まで）
  const op = [G.P(0, -15.5), G.P(g.eye.sep + 10, -13), G.P(G.W * 0.92, 4), G.O(G.jw * 0.96, G.jy + 1), G.O(G.cw * 1.2, G.chinY + 2), G.O(0, G.chinY + 4.5), G.O(-G.cw * 1.2, G.chinY + 2), G.O(-G.jw * 0.96, G.jy + 1), G.P(-G.W * 0.92, 4), G.P(-g.eye.sep - 10, -13)];
  void g;
  const d = curve(outer, true, 0.85) + curve(op, true, 0.85);
  let s = path(d, doc.lin([[0, lighten(c, 0.25)], [0.55, c], [1, shade(c, 0.3)]], 0, 0, 0.9, 1), { 'fill-rule': 'evenodd', stroke: INK, 'stroke-width': 0.8 });
  // 布のひだ
  const f = shade(c, 0.3);
  s += line(curve([[-sk * 0.6, cr + 3], [-sk * 0.95, -20], [-sk - 3, 20]]), f, 1.2, { opacity: 0.45 });
  s += line(curve([[sk * 0.5, cr + 4], [sk * 0.95, -18], [sk + 4, 22]]), f, 1.4, { opacity: 0.5 });
  s += line(curve([G.O(-G.cw * 1.5, G.chinY + 6), [sh * 6, G.chinY + 14], G.O(G.cw * 1.5, G.chinY + 6)]), f, 1.2, { opacity: 0.45 });
  s += line(curve([[-sk - 4, 40], [-sk - 14, 70], [-sk - 18, 95]]), f, 1.2, { opacity: 0.35 });
  s += line(curve([[sk + 5, 42], [sk + 16, 72], [sk + 20, 95]]), f, 1.2, { opacity: 0.4 });
  s += line(curve(op.slice(0, 3)), lighten(c, 0.4), 0.8, { opacity: 0.5 });
  return s;
}
// 法衣と袈裟
function monkRobe(ctx) {
  const { B, doc, rng } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx, { shW: B.shW + 2 });
  let s = C.cloth(ctx, t.d, o.robe);
  s += C.crossCollar(ctx, o.layers, { depth: 32 }).front;
  if (o.kesa) {
    // 袈裟：見る人の右肩から左下へ
    const a0 = [B.bx + B.nwA + 10, B.ny - 4], a1 = [214, B.ny + 6], b1 = [-14, 230], b0 = [-14, 252];
    const pts = [a0, a1, [214, B.ny + 34], [B.bx + 10, B.ny + 92], [40, 252], b0, b1, [B.bx - 30, B.ny + 70]];
    const d = poly(pts, true);
    const kp = C.pattern(ctx, 'diamond', shade(o.kesa, 0.4), null, 9, 0);
    s += path(d, doc.fab(o.kesa), { stroke: INK, 'stroke-width': 0.8 });
    s += path(d, kp, { opacity: 0.4 });
    // 継ぎ目（田相）
    let ln = '';
    for (let i = 1; i < 5; i++) { const t2 = i / 5; ln += 'M' + n(lerp(a0[0], -14, t2)) + ' ' + n(lerp(a0[1] + 4, 236, t2)) + 'L' + n(lerp(214, 40, t2) - 6) + ' ' + n(lerp(B.ny + 34, 252, t2) - 4); }
    s += line(ln, shade(o.kesa, 0.5), 1.3, { opacity: 0.6 });
    s += line(poly([a0, [B.bx - 30, B.ny + 70], b1]), lighten(o.kesa, 0.4), 0.8, { opacity: 0.5 });
    // 環
    const rx = B.bx + 26 + B.turn * 4, ry = B.ny + 24;
    s += el('circle', { cx: rx, cy: ry, r: 4.6, fill: 'none', stroke: doc.metal('#c8b07a'), 'stroke-width': 1.8 });
  }
  s += C.headShadow(ctx, 0.3);
  return s;
}

const ccBack = (depth) => (ctx) => (ctx.cos.layers ? C.crossCollar(ctx, ctx.cos.layers, { depth }).back : '');
const JP = {
  layout(g, r, ctx) { return ctx.cos.variant === 'hitatare' && !g.monk ? { S: 1.07, hy: 106 } : ctx.cos.eboshi && !g.monk ? { S: 1.1, hy: 103 } : { S: 1.16, hy: 96 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.variant = ctx.forceVariant || (rng.chance(0.36) ? 'hitatare' : 'kataginu');
    o.outer = pickC(ctx, JP_OUTER); o.inner = pickC(ctx, JP_INNER); o.inner2 = shade(o.inner, 0.1);
    o.cord = rng.pick(['#e9e2d2', '#8a3a2a', '#4a5a7a']);
    o.mon = M.monFor(g, rng);
    o.ebLean = rng.range(-6, 3);
    o.ebType = rng.wpick({ tate: 3, ori: 2, low: 1.5 });
    o.pat = rng.chance(0.4) ? C.pattern(ctx, rng.pick(['flower', 'diamond', 'wave']), lighten(o.outer, 0.35), null, 10) : null;
    o.layers = o.variant === 'hitatare' ? [{ color: '#f1eadb', w: 3.4 }, { color: o.inner, w: 3 }, { color: shade(o.outer, 0.12), w: 6 }] : [{ color: '#f1eadb', w: 3.6 }, { color: o.inner2, w: 5 }];
    ctx.hairMode = g.monk ? 'shaved' : 'sakayaki';
  },
  // 個別調整で色を変えたときに襟の重ねを作り直す
  fix(ctx) {
    const o = ctx.cos;
    o.inner2 = shade(o.inner, 0.1);
    o.layers = o.variant === 'hitatare' ? [{ color: '#f1eadb', w: 3.4 }, { color: o.inner, w: 3 }, { color: shade(o.outer, 0.12), w: 6 }] : [{ color: '#f1eadb', w: 3.6 }, { color: o.inner2, w: 5 }];
  },
  collarBack: ccBack(30),
  body(ctx) { return ctx.cos.variant === 'hitatare' ? hitatareBody(ctx) : kataginuBody(ctx); },
  hat(ctx) { const o = ctx.cos; return (o.variant === 'hitatare' || o.eboshi) && o.eboshi !== false && !ctx.g.monk ? eboshi(ctx) : ''; },
};

const JPMONK = {
  layout(g, r, ctx) { return ctx.cos.hood === 'gyonin' ? { S: 1.08, hy: 102 } : ctx.cos.hood ? { S: 1.12, hy: 100 } : { S: 1.16, hy: 96 }; },
  collarBack: ccBack(32),
  bg: 'jp',
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.robe = rng.pick(['#2a2624', '#3a332e', '#4a3e52', '#2f3a3a', '#5a4a3a', '#6a5a44']);
    o.kesa = rng.pick(['#a8823e', '#8a6a3a', '#7a4a2a', '#9a7a4a', '#5a4a6a']);
    o.hood = ctx.forceHood || (rng.chance(0.35) ? rng.pick(['sosho', 'daikoku']) : null);
    o.hoodC = rng.pick(['#2a2420', '#4a3a2a', '#6a5a46', '#3a3a3a']);
    o.layers = [{ color: '#f1eadb', w: 3.6 }, { color: shade(o.robe, 0.1), w: 7 }];
    ctx.hairMode = 'shaved';
  },
  fix(ctx) { const o = ctx.cos; o.layers = [{ color: '#f1eadb', w: 3.6 }, { color: shade(o.robe, 0.1), w: 7 }]; },
  behind(ctx) { return ctx.cos.hood === 'gyonin' ? gyoninHood(ctx, 'back') : ''; },
  body: monkRobe,
  hat(ctx) {
    const h = ctx.cos.hood;
    if (h === 'gyonin') return gyoninHood(ctx, 'front');
    if (h) return zukin(ctx, h, ctx.cos.hoodC);
    return '';
  },
};

const JPMER = {
  layout() { return { S: 1.13, hy: 99 }; },
  collarBack: ccBack(30),
  bg: 'jp',
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.inner = rng.pick(['#8a7a5a', '#6a6050', '#7a6a58', '#5a5a4a']);
    o.jittoku = rng.pick(['#2a2622', '#3a3028', '#2e2a2e']);
    o.cap = g.monk ? 'rikyu' : 'sosho';
    o.layers = [{ color: '#efe8d8', w: 3.4 }, { color: shade(o.inner, 0.15), w: 5 }];
    ctx.hairMode = g.monk ? 'shaved' : 'sakayaki';
  },
  body(ctx) {
    const { B, doc } = ctx;
    const o = ctx.cos;
    const t = C.torso(ctx);
    let s = C.cloth(ctx, t.d, o.inner);
    s += C.crossCollar(ctx, o.layers, { depth: 30 }).front;
    // 十徳（前が開いた羽織）
    for (const sd of [-1, 1]) {
      const pts = [[B.bx + sd * (B.nwA + 1), B.ny - 10], [B.bx + sd * (B.nwA + 16), B.ny - 2], [sd < 0 ? -14 : 214, B.shY + 18], [sd < 0 ? -14 : 214, 252], [B.bx + sd * 26, 252], [B.bx + sd * (B.nwA + 3), B.ny + 30]];
      s += path(curve(pts, true, 0.6), doc.fab(o.jittoku), { stroke: INK, 'stroke-width': 0.8, opacity: 0.94 });
      s += line(curve([[B.bx + sd * (B.nwA + 2), B.ny - 6], [B.bx + sd * (B.nwA + 5), B.ny + 30], [B.bx + sd * 26, 252]]), lighten(o.jittoku, 0.3), 2.6, { opacity: 0.6 });
      s += line('M' + n(B.bx + sd * 24) + ' ' + n(B.ny + 52) + 'l' + n(-sd * 9) + ' 4', '#d8cfbc', 1.2);
    }
    s += C.headShadow(ctx, 0.3);
    return s;
  },
  hat(ctx) { return zukin(ctx, ctx.cos.cap, ctx.g.monk ? '#1f1c1a' : '#2a2420'); },
};

// ---------- 琉球 ----------
function hachimachi(ctx, color) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const b = Hh.band(ctx, sk + 2.5, [-31, -22], [-46, -40]);
  const d = Hh.dome(ctx, b.H, cr - 6, { bulge: 1.04, topW: 1.0, shoulder: 0.8 });
  let s = path(b.d, doc.fab(color), { stroke: INK, 'stroke-width': 0.8 }) + path(d, doc.fab(lighten(color, 0.06)), { stroke: INK, 'stroke-width': 0.8 });
  // 巻き重ねたひだ
  let ln = '';
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const a = b.L[Math.round(t * (b.L.length - 1))], c = b.H[Math.round(clamp(t + 0.1, 0, 1) * (b.H.length - 1))];
    ln += 'M' + n(a[0]) + ' ' + n(a[1]) + 'L' + n(c[0]) + ' ' + n(c[1]);
  }
  s += line(ln, shade(color, 0.45), 0.8, { opacity: 0.55 });
  s += line(curve(b.H), lighten(color, 0.4), 0.8, { opacity: 0.5 });
  return s;
}
function pibyeon(ctx) { // 皮弁冠（琉球国王）
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const b = Hh.band(ctx, sk + 1.5, [-33, -22], [-38, -28]);
  const d = Hh.dome(ctx, b.H, cr - 22, { bulge: 1.0, topW: 0.85, shoulder: 0.85 });
  let s = path(b.d, '#1a1816', { stroke: INK }) + path(d, doc.lin([[0, '#4a4640'], [0.4, '#201e1c'], [1, '#0e0d0c']], 0, 0, 1, 0.6), { stroke: '#0a0908', 'stroke-width': 0.8 });
  // 縫い目の玉飾り
  const cols = ['#d0a840', '#b8443a', '#3e7a5a', '#e8e0d0', '#4a6aa8'];
  for (let k = -3; k <= 3; k++) {
    const x0 = k * sk * 0.27 + G.sinY * 10;
    for (let j = 0; j < 6; j++) {
      const t = j / 6;
      const y = lerp(-40, cr - 18, t);
      const x = x0 * (1 - t * 0.45);
      s += el('circle', { cx: x, cy: y, r: 1.1, fill: cols[(j + k + 7) % cols.length] });
    }
  }
  s += line(poly([[-sk - 8, -34], [sk + 8, -36]]), '#d8b860', 1.4);
  return s;
}
function ryRobe(ctx) {
  const { B, doc, g } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx);
  let s = C.cloth(ctx, t.d, o.robe, { pattern: o.pat, patOp: 0.5 });
  if (o.king) {
    const rn = C.roundNeck(ctx, shade(o.robe, 0.2), { inner: '#efe8d8' });
    s += rn.inner + rn.s;
    s += dragonRoundel(ctx, B.bx + B.turn * 5, B.ny + 40, 14, o.robe);
  } else {
    s += C.crossCollar(ctx, o.layers, { depth: 30 }).front;
  }
  s += C.headShadow(ctx, 0.3);
  return s;
}
const RY = {
  layout(g, r, ctx) { return ctx.cos.king ? { S: 1.04, hy: 110 } : { S: 1.08, hy: 104 }; },
  collarBack(ctx) { return ctx.cos.king ? '' : C.crossCollar(ctx, ctx.cos.layers, { depth: 30 }).back; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.king = g.role === 'R' || g.role === 'H';
    o.robe = o.king ? '#9a3226' : rng.pick(['#2e3a52', '#4a3a5a', '#3a4a3a', '#b8a882']);
    o.hat = rng.pick(['#5a3a6a', '#c9a040', '#9a3a30', '#5a6a8a']);
    o.layers = [{ color: '#efe8d8', w: 3.2 }, { color: shade(o.robe, 0.2), w: 6 }];
    o.pat = o.king ? C.pattern(ctx, 'cloud', '#d8b060', null, 12) : C.pattern(ctx, 'wave', lighten(o.robe, 0.3), null, 9);
    ctx.hairMode = 'temples';
    ctx.hairOpt = { hl: -32 };
  },
  body: ryRobe,
  hat(ctx) { return ctx.cos.king ? pibyeon(ctx) : hachimachi(ctx, ctx.cos.hat); },
};

// ---------- 中国・朝鮮・大越 ----------
function dragonRoundel(ctx, x, y, r, field) {
  const { doc } = ctx;
  let s = el('circle', { cx: x, cy: y, r: r + 1.2, fill: doc.metal('#caa24c'), stroke: INK, 'stroke-width': 0.5 });
  s += el('circle', { cx: x, cy: y, r, fill: doc.fab(shade(field, 0.15)) });
  // 龍（S字の胴・頭・爪・宝珠）
  const k = r / 14;
  const P = (a, b) => [x + a * k, y + b * k];
  const body = [P(-9, 8), P(-4, 2), P(2, 6), P(7, 1), P(4, -5), P(-2, -4), P(-5, -9)];
  s += path(taper(body, (t) => (4.2 - t * 3) * k), doc.metal('#d8b24a'), { stroke: shade('#a07a2a', 0.3), 'stroke-width': 0.4 });
  s += el('ellipse', { cx: P(-6, -10)[0], cy: P(-6, -10)[1], rx: 2.6 * k, ry: 2 * k, fill: doc.metal('#d8b24a'), stroke: shade('#a07a2a', 0.3), 'stroke-width': 0.4 });
  let cl = '';
  for (const q of [[-4, 2], [7, 1], [2, 6]]) { const p = P(q[0], q[1]); cl += 'M' + n(p[0]) + ' ' + n(p[1]) + 'l' + n(2 * k) + ' ' + n(2.2 * k) + 'm0 0l' + n(1.2 * k) + ' ' + n(-0.6 * k); }
  s += line(cl, '#e0bc5a', 0.8 * k);
  s += el('circle', { cx: P(6, -8)[0], cy: P(6, -8)[1], r: 1.8 * k, fill: '#c84a3a' });
  return s;
}
function buzi(ctx, x, y, w, h, kind, field) {
  const { doc } = ctx;
  let s = el('rect', { x: x - w / 2 - 1, y: y - h / 2 - 1, width: w + 2, height: h + 2, fill: doc.metal('#c09a48') });
  s += el('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, fill: doc.fab(field) });
  const k = w / 30;
  const P = (a, b) => [x + a * k, y + b * k];
  if (kind === 'crane') {
    s += path(curve([P(-7, 2), P(0, -2), P(8, 1), P(2, 4)], true), '#f2ede2', { stroke: '#8a8478', 'stroke-width': 0.3 });
    s += path(curve([P(-2, -1), P(-9, -9), P(-12, -6), P(-5, 1)], true), '#ece6da', { stroke: '#8a8478', 'stroke-width': 0.3 });
    s += path(curve([P(2, -1), P(9, -10), P(12, -7), P(6, 1)], true), '#e4ded2', { stroke: '#8a8478', 'stroke-width': 0.3 });
    s += line(curve([P(-6, 1), P(-10, 4), P(-11, 8)]), '#1e1a18', 0.9 * k);
    s += el('circle', { cx: P(-11, 8)[0], cy: P(-11, 8)[1], r: 1 * k, fill: '#c83a2a' });
    s += line(curve([P(6, 3), P(9, 7), P(12, 10)]), '#2a2420', 0.6 * k);
  } else { // 獅子
    s += path(curve([P(-9, 4), P(-6, -4), P(4, -5), P(9, 0), P(7, 6), P(-4, 7)], true), '#d89a3a', { stroke: '#7a4a1a', 'stroke-width': 0.4 });
    s += el('circle', { cx: P(-6, -3)[0], cy: P(-6, -3)[1], r: 4 * k, fill: '#c8782a', stroke: '#7a4a1a', 'stroke-width': 0.4 });
    s += line(curve([P(8, 0), P(12, -5), P(10, -9)]), '#c8782a', 1.2 * k);
  }
  // 雲と波
  s += line(curve([P(-13, 11), P(-7, 9), P(0, 11), P(7, 9), P(13, 11)]), lighten(field, 0.45), 0.7, { opacity: 0.7 });
  return s;
}
// 烏紗帽（翼は横に張る）。wing: 'flat' | 'round'
function wushaMao(ctx, o = {}) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const blk = '#181614';
  let s = '';
  const wy = cr + 7;
  const wl = o.wing === 'round' ? 22 : 34;
  for (const sd of [-1, 1]) {
    const near = sd * G.sinY < 0 ? 1.1 : 0.86;
    const x0 = sd * sk * 0.45, x1 = sd * (sk * 0.62 + wl * near);
    if (o.wing === 'round') {
      s += path(curve([[x0, wy - 1.5], [lerp(x0, x1, 0.6), wy - 4.5], [x1, wy - 9], [x1 + sd * 3, wy - 4], [lerp(x0, x1, 0.6), wy + 3.5], [x0, wy + 2.5]], true, 0.7), blk, { 'fill-opacity': 0.9, stroke: '#4a4640', 'stroke-width': 0.6 });
    } else {
      s += path(curve([[x0, wy - 2.4], [x1 - sd * 2.5, wy - 3.2], [x1, wy - 0.4], [x1 - sd * 2.5, wy + 2.6], [x0, wy + 2.2]], true, 0.6), blk, { 'fill-opacity': 0.92, stroke: '#4a4640', 'stroke-width': 0.6 });
    }
  }
  const back = Hh.band(ctx, sk * 0.9, [-44, -44], [cr - 3, cr - 3], { rTop: sk * 0.86 });
  s += path(Hh.dome(ctx, back.H, cr - 10, { bulge: 1, topW: 0.95, shoulder: 0.8 }), doc.lin([[0, '#56524c'], [0.4, '#24211e'], [1, '#0c0b0a']], 0, 0, 1, 0.5), { stroke: '#080706', 'stroke-width': 0.7 });
  s += path(back.d, '#1e1c1a');
  const fr = Hh.band(ctx, sk + 1.5, [-34, -23], [-44, -38]);
  s += path(Hh.dome(ctx, fr.H, cr + 2, { bulge: 1.02, topW: 0.95, shoulder: 0.7 }), doc.lin([[0, '#5a564f'], [0.4, '#26231f'], [1, '#0e0d0c']], 0, 0, 1, 0.5), { stroke: '#080706', 'stroke-width': 0.7 });
  s += path(fr.d, doc.lin([[0, '#3a3632'], [1, '#121110']], 0, 0, 1, 0.3), { stroke: '#080706', 'stroke-width': 0.7 });
  s += line(curve(fr.H), '#6a665e', 0.6, { opacity: 0.6 });
  return s;
}
// 翼善冠（翼が上に立つ）
function yishanGuan(ctx, o = {}) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  let s = '';
  const blk = o.color || '#151311';
  for (const sd of [-1, 1]) {
    const cx = sd * sk * (o.wx || 0.42), cy = cr - (o.wy || 16);
    s += el('ellipse', { cx, cy, rx: o.wrx || 7.5, ry: o.wry || 12, transform: 'rotate(' + n(sd * (o.wa || 22)) + ' ' + n(cx) + ' ' + n(cy) + ')', fill: blk, 'fill-opacity': 0.92, stroke: o.trim || '#5a544a', 'stroke-width': 0.8 });
  }
  const back = Hh.band(ctx, sk * 0.85, [-40, -40], [cr - 10, cr - 10], { rTop: sk * 0.8 });
  s += path(Hh.dome(ctx, back.H, cr - 15, { bulge: 1, topW: 0.9 }), doc.lin([[0, '#5a554e'], [0.4, '#24211d'], [1, '#0c0b0a']], 0, 0, 1, 0.5), { stroke: '#080706', 'stroke-width': 0.7 });
  const fr = Hh.band(ctx, sk + 1.5, [-34, -23], [-43, -37]);
  s += path(Hh.dome(ctx, fr.H, cr + 2, { bulge: 1, topW: 0.9 }), doc.lin([[0, '#5a564f'], [0.4, '#26231f'], [1, '#0e0d0c']], 0, 0, 1, 0.5), { stroke: '#080706', 'stroke-width': 0.7 });
  s += path(fr.d, doc.lin([[0, '#3a3632'], [1, '#121110']], 0, 0, 1, 0.3), { stroke: '#080706', 'stroke-width': 0.7 });
  if (o.gold) { s += line(curve(fr.H), '#c8a24a', 1, { opacity: 0.8 }); s += line(curve(back.H), '#c8a24a', 0.8, { opacity: 0.6 }); }
  return s;
}
function officialRobe(ctx) {
  const { B, doc } = ctx;
  const o = ctx.cos;
  const rn = C.roundNeck(ctx, shade(o.robe, 0.25), { inner: '#efe8d8', up: 6 });
  const t = C.torso(ctx, { neck: rn.neck, shW: B.shW + 4 });
  let s = C.cloth(ctx, t.d, o.robe, { pattern: o.pat, patOp: o.patOp || 0.35 });
  s += rn.inner + rn.s;
  if (o.emblem === 'dragon') {
    s += dragonRoundel(ctx, B.bx + B.turn * 5, B.ny + 44, 15, o.robe);
    s += dragonRoundel(ctx, B.bx - B.shW * 0.72, B.shY + 10, 10, o.robe);
    s += dragonRoundel(ctx, B.bx + B.shW * 0.74, B.shY + 10, 10, o.robe);
  } else if (o.emblem === 'sunmoon') {
    s += dragonRoundel(ctx, B.bx + B.turn * 5, B.ny + 44, 15, o.robe);
    s += el('circle', { cx: B.bx - B.shW * 0.7, cy: B.shY + 8, r: 7, fill: doc.rad([[0, '#e0603a'], [1, '#a8301e']]), stroke: '#c8a24a', 'stroke-width': 1 });
    s += el('circle', { cx: B.bx + B.shW * 0.72, cy: B.shY + 8, r: 7, fill: doc.rad([[0, '#fbf8ee'], [1, '#cfc8b4']]), stroke: '#c8a24a', 'stroke-width': 1 });
  } else if (o.emblem) {
    s += buzi(ctx, B.bx + B.turn * 5, B.ny + 50, 34, 30, o.emblem, o.field || '#2a3a5a');
  }
  s += C.autoFolds(ctx, o.robe, 3, [20, 180, B.shY + 26]);
  s += C.headShadow(ctx, 0.3);
  return s;
}
// 明の兜と甲冑（武官）
function mingHelmet(ctx, o = {}) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const steel = o.steel || '#8a8a86';
  let s = '';
  // しころ（頬と首の垂れ）
  for (const sd of [-1, 1]) {
    s += path(curve([[sd * (sk + 1), -30], [sd * (sk + 5), -4], [sd * (sk + 9), 30], [sd * (sk - 2), 34], [sd * (sk - 4), 0], [sd * (sk - 5), -28]], true, 0.8), doc.fab(o.flap || '#7a2a22'), { stroke: INK, 'stroke-width': 0.7 });
    let st = '';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) st += 'M' + n(sd * (sk + 0.5 + j * 3 + i * 0.8)) + ' ' + n(-22 + i * 11) + 'h0.1';
    s += line(st, '#d8b860', 1.6);
  }
  const b = Hh.band(ctx, sk + 2, [-35, -26], [-40, -32]);
  s += path(Hh.dome(ctx, b.H, cr - 8, { bulge: 1.02, topW: 0.8, shoulder: 0.7 }), doc.metal(steel), { stroke: INK, 'stroke-width': 0.8 });
  s += path(b.d, doc.metal('#b8963e'), { stroke: INK, 'stroke-width': 0.7 });
  // 鉢の筋
  for (const k of [-0.5, 0, 0.5]) s += line(curve([[k * sk * 1.6 + G.sinY * 6, -40], [k * sk * 1.1 + G.sinY * 5, cr - 2], [k * sk * 0.3, cr - 7]]), shade(steel, 0.4), 0.8, { opacity: 0.6 });
  // 頂の槍と纓
  const tx = 0;
  s += line('M' + n(tx) + ' ' + n(cr - 8) + 'L' + n(tx) + ' ' + n(cr - 30), '#b8963e', 1.8);
  s += path(curve([[tx - 2, cr - 22], [tx - 7, cr - 14], [tx - 4, cr - 9], [tx + 4, cr - 9], [tx + 7, cr - 14], [tx + 2, cr - 22]], true), doc.fab('#b8302a'), { stroke: INK, 'stroke-width': 0.5 });
  s += el('circle', { cx: tx, cy: cr - 31, r: 1.6, fill: doc.metal('#d8b860') });
  return s;
}
function lamellar(ctx, o = {}) {
  const { B, doc, rng } = ctx;
  const t = C.torso(ctx, { shW: B.shW + 6, gap: 3 });
  const c = o.color || '#7a2a22';
  const pat = C.pattern(ctx, 'dots', '#d8b860', null, 6);
  let s = C.cloth(ctx, t.d, c, { pattern: pat, patOp: 0.9 });
  // 肩当て
  for (const sd of [-1, 1]) {
    const x = B.bx + sd * (B.shW * 0.72);
    s += path(curve([[x - sd * 22, B.shY - 6], [x + sd * 8, B.shY - 10], [x + sd * 22, B.shY + 6], [x + sd * 18, B.shY + 34], [x - sd * 10, B.shY + 30]], true, 0.7), doc.metal(o.steel || '#8a8a86'), { stroke: INK, 'stroke-width': 0.8 });
    for (let i = 0; i < 3; i++) s += line(curve([[x - sd * 14, B.shY + 2 + i * 9], [x + sd * 6, B.shY - 1 + i * 9], [x + sd * 19, B.shY + 10 + i * 9]]), shade(o.steel || '#8a8a86', 0.45), 0.8, { opacity: 0.7 });
  }
  // 護心鏡
  s += el('circle', { cx: B.bx + B.turn * 5, cy: B.ny + 46, r: 11, fill: doc.metal('#b8b8b0'), stroke: INK, 'stroke-width': 0.8 });
  s += el('circle', { cx: B.bx + B.turn * 5, cy: B.ny + 46, r: 7.5, fill: 'none', stroke: '#d8b860', 'stroke-width': 1.2 });
  // 首の布
  s += line(curve([[B.bx - B.nwA - 3, B.ny - 6], [B.bx, B.ny + 2], [B.bx + B.nwA + 3, B.ny - 6]]), '#c8b890', 4);
  s += C.headShadow(ctx, 0.35);
  return s;
}

const CN_ROBES = ['#8e3426', '#3a4a68', '#4a6448', '#6a3a5a'];
const CN = {
  layout() { return { S: 1.1, hy: 106 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.robe = rng.pick(CN_ROBES);
    o.emblem = 'crane';
    o.field = rng.pick(['#2a3a5a', '#3a2a2a', '#1e3a3a']);
    o.pat = C.pattern(ctx, 'cloud', lighten(o.robe, 0.22), null, 13);
    ctx.hairMode = 'temples'; ctx.hairOpt = { hl: -33 };
  },
  body: officialRobe,
  hat(ctx) { return wushaMao(ctx); },
};
const CNMIL = {
  layout() { return { S: 1.1, hy: 106 }; },
  bg: 'cn',
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.armor = rng.chance(0.6);
    o.robe = rng.pick(['#8e3426', '#3a4a68', '#4a3a2a']);
    o.emblem = 'lion'; o.field = '#2a3a5a';
    o.pat = C.pattern(ctx, 'cloud', lighten(o.robe, 0.22), null, 13);
    o.arm = rng.pick(['#7a2a22', '#2a3a5a', '#3a3a2a']);
    ctx.hairMode = o.armor ? 'none' : 'temples'; ctx.hairOpt = { hl: -33 };
  },
  body(ctx) { return ctx.cos.armor ? lamellar(ctx, { color: ctx.cos.arm }) : officialRobe(ctx); },
  hat(ctx) { return ctx.cos.armor ? mingHelmet(ctx, { flap: ctx.cos.arm }) : wushaMao(ctx); },
};
const CNEMP = {
  layout() { return { S: 1.08, hy: 108 }; },
  bg: 'cn',
  prep(ctx) {
    const o = ctx.cos = {};
    o.robe = '#c49a2e';
    o.emblem = ctx.g.key ? 'sunmoon' : 'dragon';
    o.pat = C.pattern(ctx, 'cloud', '#e2c06a', null, 13);
    o.patOp = 0.45;
    ctx.hairMode = 'temples'; ctx.hairOpt = { hl: -33 };
  },
  body: officialRobe,
  hat(ctx) { return yishanGuan(ctx, { gold: true }); },
};
const KRKING = {
  layout() { return { S: 1.08, hy: 108 }; },
  bg: 'kr',
  prep(ctx) {
    const o = ctx.cos = {};
    o.robe = '#a3302a'; o.emblem = 'dragon';
    o.pat = C.pattern(ctx, 'cloud', '#c85a48', null, 13); o.patOp = 0.4;
    ctx.hairMode = 'temples'; ctx.hairOpt = { hl: -33 };
  },
  body: officialRobe,
  hat(ctx) { return yishanGuan(ctx, { wx: 0.38, wy: 12, wrx: 6, wry: 10, wa: 12 }); },
};
// 朝鮮の黒笠
function gat(ctx, o = {}) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const by = o.brimY || -40;
  const cx = G.sinY * 4;
  let s = '';
  // 網巾
  s += path(Hh.band(ctx, sk + 0.6, [-33, -22], [-37, -27]).d, '#1a1816', { opacity: 0.9 });
  // 帽子の筒（半透明の馬毛）
  const top = by - (o.crownH || 26);
  const cw0 = sk * 0.62, cw1 = sk * 0.55;
  const cd = curve([[cx - cw0, by + 2], [cx - cw1 - 0.5, top + 4], [cx - cw1 + 2, top], [cx + cw1 - 2, top], [cx + cw1 + 0.5, top + 4], [cx + cw0, by + 2]], false, 0.6) + 'Z';
  s += path(cd, '#121110', { 'fill-opacity': o.dome ? 0.95 : 0.72, stroke: '#0a0908', 'stroke-width': 0.7 });
  if (!o.dome) s += el('ellipse', { cx, cy: by - 10, rx: sk * 0.3, ry: 8, fill: '#1e1814', opacity: 0.8 });
  s += el('ellipse', { cx, cy: top + 0.5, rx: cw1 - 1.5, ry: 2.2, fill: '#2a2724', stroke: '#0a0908', 'stroke-width': 0.5 });
  // つば
  const R = o.brimR || 58;
  s += el('ellipse', { cx, cy: by + 1, rx: R, ry: 8.5, fill: '#121110', 'fill-opacity': o.dome ? 0.92 : 0.6, stroke: '#0a0908', 'stroke-width': 0.8 });
  s += el('ellipse', { cx, cy: by + 1, rx: R - 2, ry: 6.5, fill: 'none', stroke: '#4a4640', 'stroke-width': 0.5, opacity: 0.6 });
  s += el('ellipse', { cx, cy: by + 1.5, rx: cw0 + 2, ry: 2.5, fill: '#0e0d0c' });
  // 笠紐（玉）
  for (const sd of [-1, 1]) {
    const a = [cx + sd * (cw0 + 1), by + 3], b = [G.O(sd * G.cw, G.chinY)[0] + sd * 4, G.chinY + 24];
    const pts = [a, [a[0] + sd * 8, lerp(a[1], b[1], 0.4)], [b[0] + sd * 3, lerp(a[1], b[1], 0.75)], b];
    s += line(curve(pts), o.cord || '#3a2a24', 0.8);
    if (o.beads) for (let i = 1; i < 9; i++) { const p = U.qpt(a, [a[0] + sd * 10, lerp(a[1], b[1], 0.55)], b, i / 9); s += el('circle', { cx: p[0], cy: p[1], r: 1.2, fill: o.beads }); }
  }
  if (o.plume) {
    s += Hh.plume(ctx, [cx + 4, top + 2], 30, 35, '#2a5a6a', { w: 5 });
    s += path(curve([[cx - 4, top], [cx - 6, top - 7], [cx, top - 10], [cx + 6, top - 7], [cx + 4, top]], true), doc.fab('#b8302a'), { stroke: INK, 'stroke-width': 0.4 });
  }
  return s;
}
function bokgeon(ctx) { // 幅巾（黒い頭巾）
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const b = Hh.band(ctx, sk + 2, [-30, -16], [-34, -24]);
  let s = path(Hh.dome(ctx, b.L, cr - 6, { bulge: 1.08, topW: 1.0, shoulder: 0.6 }), doc.fab('#1e1c1e'), { stroke: '#0a0908', 'stroke-width': 0.8 });
  s += line(curve([[-sk * 0.85, -36], [0, cr], [sk * 0.85, -36]]), '#4a4648', 1, { opacity: 0.5 });
  for (const sd of [-1, 1]) s += path(curve([[sd * (sk + 1), -16], [sd * (sk + 6), 20], [sd * (sk + 9), 60], [sd * (sk + 3), 62], [sd * (sk - 2), 10]], true), '#1e1c1e', { stroke: '#0a0908', 'stroke-width': 0.6 });
  return s;
}
function dopo(ctx) {
  const { B, doc } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx, { shW: B.shW + 4 });
  let s = C.cloth(ctx, t.d, o.robe, { k: 0.7 });
  s += C.crossCollar(ctx, o.layers, { depth: 34 }).front;
  s += C.autoFolds(ctx, o.robe, 4, [14, 186, B.shY + 20]);
  s += C.headShadow(ctx, 0.25);
  return s;
}
const KR = {
  layout() { return { S: 1.04, hy: 112 }; },
  collarBack: ccBack(34),
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.robe = rng.pick(['#e8e4d6', '#cfd8d2', '#d6dade', '#e6dfcc', '#b8c8c4']);
    o.elder = g.age >= 55;
    o.edge = o.elder ? '#1e1c1e' : shade(o.robe, 0.12);
    o.layers = [{ color: '#f6f2e8', w: 2.6 }, { color: o.edge, w: 7 }, { color: '#f8f5ec', w: 2.4 }];
    ctx.hairMode = 'temples'; ctx.hairOpt = { hl: -33 };
  },
  body: dopo,
  hat(ctx) { return ctx.cos.elder ? bokgeon(ctx) : gat(ctx, { beads: ctx.g.age > 40 ? '#3a2a1e' : null }); },
};
const KRMIL = {
  layout() { return { S: 1.04, hy: 112 }; },
  collarBack: ccBack(30),
  bg: 'kr',
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.robe = rng.pick(['#2a3448', '#3a2e3a', '#2e3a34']);
    o.sleeve = '#a8342a';
    o.layers = [{ color: '#f2eee4', w: 2.8 }, { color: shade(o.robe, 0.2), w: 6 }];
    ctx.hairMode = 'temples'; ctx.hairOpt = { hl: -33 };
  },
  body(ctx) {
    const { B, doc } = ctx;
    const o = ctx.cos;
    const t = C.torso(ctx, { shW: B.shW + 4 });
    let s = path(t.d, doc.fab(o.sleeve), { stroke: INK, 'stroke-width': 0.8 });
    // 戦服（袖なしの上着）
    const v = [[B.bx - B.nwA - 2, B.ny - 8], [B.bx - B.nwA - 16, B.ny], [B.bx - B.shW * 0.62, B.shY + 4], [B.bx - B.shW * 0.68, 252], [B.bx + B.shW * 0.7, 252], [B.bx + B.shW * 0.64, B.shY + 4], [B.bx + B.nwA + 16, B.ny], [B.bx + B.nwA + 2, B.ny - 8]];
    s += cloth2(ctx, curve(v, true, 0.6), o.robe);
    s += C.crossCollar(ctx, o.layers, { depth: 30 }).front;
    s += line(curve([[B.bx - 40, B.ny + 74], [B.bx, B.ny + 78], [B.bx + 42, B.ny + 72]]), '#3a5a9a', 5);
    s += C.headShadow(ctx, 0.3);
    return s;
  },
  hat(ctx) { return gat(ctx, { dome: true, crownH: 20, brimR: 50, plume: true, beads: '#c8a24a', cord: '#6a4a2a' }); },
};
function cloth2(ctx, d, c) { return path(d, ctx.doc.fab(c), { stroke: INK, 'stroke-width': 0.8 }); }

const VN = {
  layout() { return { S: 1.1, hy: 106 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.robe = rng.pick(['#7a3a5a', '#8e3426', '#3a4a68', '#4a5a3a']);
    o.emblem = rng.chance(0.6) ? 'crane' : null;
    o.field = '#2a2a4a';
    o.pat = C.pattern(ctx, 'flower', lighten(o.robe, 0.2), null, 11);
    ctx.hairMode = 'temples'; ctx.hairOpt = { hl: -33 };
  },
  body: officialRobe,
  hat(ctx) { return wushaMao(ctx, { wing: 'round' }); },
};
const VNEMP = {
  layout() { return { S: 1.06, hy: 110 }; },
  bg: 'vn',
  prep(ctx) {
    const o = ctx.cos = {};
    o.robe = '#c09a32'; o.emblem = 'dragon';
    o.pat = C.pattern(ctx, 'wave', '#e0c070', null, 10); o.patOp = 0.4;
    ctx.hairMode = 'temples'; ctx.hairOpt = { hl: -33 };
  },
  body: officialRobe,
  hat(ctx) { return yishanGuan(ctx, { wx: 0.3, wy: 22, wrx: 5.5, wry: 15, wa: 6, gold: true }); },
};

// ---------- モンゴル ----------
function mongolHat(ctx, o = {}) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  let s = '';
  const cTop = cr - (o.tall || 22);
  const w = sk * 0.94;
  const crownD = curve([[-w, -44], [-w * 0.86, cr - 4], [-w * 0.3, cTop + 3], [0, cTop], [w * 0.3, cTop + 3], [w * 0.86, cr - 4], [w, -44]], false, 0.8) + 'Z';
  const cc = o.crown || '#8a2a22';
  s += path(crownD, doc.fab(cc), { stroke: INK, 'stroke-width': 0.8 });
  if (o.seams !== false) for (const k of [-0.5, 0, 0.5]) s += line(curve([[k * w * 1.6, -44], [k * w * 0.75, cr - 8], [0, cTop + 1]]), shade(cc, 0.45), 0.8, { opacity: 0.5 });
  if (o.tassel !== false) {
    s += el('circle', { cx: 0, cy: cTop - 2, r: 3, fill: doc.fab('#b8302a'), stroke: INK, 'stroke-width': 0.5 });
    let tl = '';
    for (let i = -4; i <= 4; i++) tl += 'M' + n(i * 0.6) + ' ' + n(cTop) + 'q' + n(i * 2.2) + ' 7 ' + n(i * 3.6) + ' ' + n(15 - Math.abs(i));
    s += line(tl, '#a8281e', 0.9);
  }
  const ring = G.ring(sk + 9, -33, -20, 16);
  const ringTop = G.ring(sk + 9.5, -52, -40, 16);
  const pts = ring.map((q, i) => [(q[0] + ringTop[i][0]) / 2, (q[1] + ringTop[i][1]) / 2]);
  s += C.fur(ctx, pts, 17, o.fur || '#5a3e28', { n: 60 });
  return s;
}
function deel(ctx) {
  const { B, doc } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx, { shW: B.shW + (o.puff ? -4 : 2) });
  let s = C.cloth(ctx, t.d, o.robe, { pattern: o.pat, patOp: 0.35 });
  // 立ち襟
  const nk = [[B.bx - B.nwA - 3, B.ny - 12], [B.bx, B.ny - 6], [B.bx + B.nwA + 3, B.ny - 12]];
  s += line(curve(nk), o.trim, 6, { 'stroke-linecap': 'butt' }) + line(curve(nk.map((q) => [q[0], q[1] + 3.4])), INK, 0.5, { opacity: 0.6 });
  // 打ち合わせ（首から見る人の左の脇へ）
  const op = [[B.bx - 2, B.ny - 4], [B.bx - 16, B.ny + 16], [B.bx - 46, B.ny + 26], [-14, B.ny + 30]];
  s += line(curve(op), o.trim, 7, { 'stroke-linecap': 'butt' }) + line(curve(op.map((q) => [q[0], q[1] + 4])), INK, 0.5, { opacity: 0.6 });
  s += line(curve(op.map((q) => [q[0], q[1] - 3.6])), lighten(o.trim, 0.4), 0.6, { opacity: 0.6 });
  // 留め具
  for (const q of [[B.bx - 12, B.ny + 13], [B.bx - 34, B.ny + 25]]) s += el('circle', { cx: q[0], cy: q[1], r: 1.6, fill: doc.metal('#c8a24a') });
  if (o.furCollar) s += C.fur(ctx, [[B.bx - B.nwA - 26, B.ny + 6], [B.bx - B.nwA - 6, B.ny - 6], [B.bx, B.ny - 2], [B.bx + B.nwA + 6, B.ny - 6], [B.bx + B.nwA + 26, B.ny + 6]], 9, o.furC || '#5a3e28');
  s += C.autoFolds(ctx, o.robe, 4, [10, 190, B.shY + 22]);
  s += C.headShadow(ctx, 0.3);
  return s;
}
const MN = {
  layout() { return { S: 1.06, hy: 108 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.robe = rng.pick(['#3a4a6a', '#6a4a2a', '#7a2a24', '#3a5a4a', '#5a3a5a']);
    o.trim = rng.pick(['#c8a24a', '#2a3a5a', '#8a2a22', '#e0d4b0']);
    o.pat = rng.chance(0.5) ? C.pattern(ctx, 'cloud', lighten(o.robe, 0.25), null, 13) : null;
    o.crown = rng.pick(['#8a2a22', '#2a3a6a', '#6a2a3a']);
    o.fur = rng.pick(['#5a3e28', '#6e5034', '#4a3424', '#8a6a46']);
    o.furCollar = g.role === 'R' || rng.chance(0.3);
    o.furC = o.fur;
    ctx.hairMode = 'none';
  },
  behind(ctx) { // 耳の後ろの編んだ輪
    const { G, g } = ctx;
    let s = '';
    for (const sd of [-1, 1]) {
      const x = sd * (G.sk + 2), y = -2;
      s += path(curve([[x, -20], [x + sd * 6, y], [x + sd * 4, y + 14], [x - sd * 1, y + 12], [x + sd * 1, y], [x - sd * 1, -16]], true), g.hairC, { stroke: '#0a0806', 'stroke-width': 0.6 });
    }
    return s;
  },
  body: deel,
  hat(ctx) { return mongolHat(ctx, { crown: ctx.cos.crown, fur: ctx.cos.fur }); },
};
const MNF = {
  layout() { return { S: 1.0, hy: 120 }; },
  bg: 'mn',
  prep(ctx) {
    const { rng } = ctx;
    const o = ctx.cos = {};
    o.robe = rng.pick(['#7a2a3a', '#2a4a6a', '#5a3a6a']);
    o.over = rng.pick(['#2a3a2a', '#3a2a1e', '#1e2a3a']);
    o.trim = '#c8a24a';
    o.pat = C.pattern(ctx, 'cloud', lighten(o.robe, 0.25), null, 12);
    o.puff = true;
    ctx.hairMode = 'woman'; ctx.hairOpt = { hl: -31 };
  },
  behind(ctx) { // 髪の翼
    const { G, g, doc } = ctx;
    let s = '';
    for (const sd of [-1, 1]) s += path(curve([[sd * (G.sk - 2), -20], [sd * (G.sk + 16), -14], [sd * (G.sk + 22), 6], [sd * (G.sk + 10), 18], [sd * (G.sk + 2), 10]], true), Hh.front ? doc.fab(g.hairC) : g.hairC, { stroke: '#0a0806', 'stroke-width': 0.6 });
    return s;
  },
  body(ctx) {
    const { B, doc } = ctx;
    let s = deel(ctx);
    // 袖なしの上着
    for (const sd of [-1, 1]) s += path(curve([[B.bx + sd * (B.nwA + 4), B.ny - 6], [B.bx + sd * 44, B.ny + 4], [B.bx + sd * 50, 252], [B.bx + sd * 20, 252], [B.bx + sd * (B.nwA + 2), B.ny + 30]], true, 0.6), doc.fab(ctx.cos.over), { stroke: INK, 'stroke-width': 0.7 });
    return s;
  },
  hat(ctx) {
    const { G, doc } = ctx;
    let s = mongolHat(ctx, { crown: '#7a2232', fur: '#3a2a20', tall: 34, tassel: false });
    // 頂の飾りと垂れ飾り（珊瑚と銀）
    const top = G.crown - 36;
    s += C.jewel(ctx, 0, top, 3, '#c84a3a') + C.jewel(ctx, 0, -46, 2.6, '#3a8a8a');
    for (const sd of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const x = sd * (G.sk + 6 + k * 5);
        let pts = [];
        for (let i = 0; i < 9; i++) pts.push([x + sd * i * 0.3, -30 + i * 6.5]);
        s += line(poly(pts), '#b8b8b0', 0.6);
        for (let i = 0; i < 9; i++) s += el('circle', { cx: pts[i][0], cy: pts[i][1], r: i % 3 === 2 ? 1.7 : 1.1, fill: i % 3 === 2 ? '#c84a3a' : doc.metal('#c8c8c0') });
      }
    }
    return s;
  },
};

// ---------- 中央アジア・テュルク ----------
function stHat(ctx, kind) {
  const { G, doc, rng } = ctx;
  const o = ctx.cos;
  const sk = G.sk, cr = G.crown;
  let s = '';
  if (kind === 'fur') { // 高い毛皮の帽子（カザフ・シビル）
    s += mongolHat(ctx, { crown: o.crown, fur: o.fur, tall: 24, tassel: false });
    if (o.owl) s += Hh.plume(ctx, [G.sinY * 8 + 3, G.crown - 18], 24, 18, '#d8ccb0', { w: 6 });
  } else if (kind === 'turban') { // 先の尖った帽子に巻いたターバン（ブハラ・ヤルカンド）
    const tc = o.turbanC;
    const kul = curve([[-sk * 0.45, cr - 2], [-sk * 0.25, cr - 22], [0, cr - 30], [sk * 0.25, cr - 22], [sk * 0.45, cr - 2]], false) + 'Z';
    s += path(kul, doc.fab(o.crown), { stroke: INK, 'stroke-width': 0.7 });
    const t = Hh.turban(ctx, { color: tc, r: sk + 7, rTop: sk * 0.86, lo: [-34, -22], hi: [cr + 2, cr + 4], rows: 4, crown: 0, slant: 0.6 });
    s += t.s;
    if (o.stripe) s += path(t.base.d, C.pattern(ctx, 'stripe', shade(tc, 0.3), null, 7, 35), { opacity: 0.3 });
  } else { // クリミア：毛皮の縁の高い帽子と羽根飾り
    const b = Hh.band(ctx, sk + 3, [-35, -24], [-48, -38], { rTop: sk * 0.85 });
    const d = Hh.dome(ctx, b.H, cr - 18, { bulge: 0.95, topW: 0.85, shoulder: 0.9 });
    s += path(d, doc.fab(o.crown), { stroke: INK, 'stroke-width': 0.8 });
    const ring = G.ring(sk + 5, -34, -24, 16), rt = G.ring(sk + 5, -46, -36, 16);
    s += C.fur(ctx, ring.map((q, i) => [(q[0] + rt[i][0]) / 2, (q[1] + rt[i][1]) / 2]), 11, o.fur, { n: 60 });
    const f = Hh.front(ctx, -46, 6);
    s += Hh.plume(ctx, [f[0] + 2, f[1] - 2], 26, 12, '#e8e2d6', { w: 6 }) + C.jewel(ctx, f[0], f[1] + 2, 2.6, '#3a8a5a');
  }
  return s;
}
const ST = {
  layout() { return { S: 1.06, hy: 108 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    const fac = g.fac;
    o.kind = fac === 'crimea' ? 'crimea' : (fac === 'bukhara' || fac === 'yarkand') ? 'turban' : (fac === 'kazakh' || fac === 'sibir') ? 'fur' : rng.pick(['fur', 'turban']);
    o.robe = rng.pick(['#5a2a2a', '#2a4a5a', '#4a5a2a', '#6a4a2a', '#3a2a4a']);
    o.trim = rng.pick(['#c8a24a', '#e0d4b0', '#2a2a3a']);
    o.pat = rng.chance(0.6) ? C.pattern(ctx, 'stripe', lighten(o.robe, 0.3), null, 8) : C.pattern(ctx, 'ogee', lighten(o.robe, 0.25), null, 14);
    o.crown = rng.pick(['#7a2a22', '#2a4a3a', '#2a3a6a', '#6a5a2a']);
    o.fur = rng.pick(['#5a3e28', '#6e5034', '#3a2a20', '#8a7058']);
    o.turbanC = rng.pick(['#ece6d8', '#e4dcc4', '#d8cfb8']);
    o.stripe = rng.chance(0.4);
    o.owl = fac === 'kazakh' && g.role === 'R';
    o.furCollar = g.role === 'R';
    o.furC = o.fur;
    ctx.hairMode = 'none';
  },
  body: deel,
  hat(ctx) { return stHat(ctx, ctx.cos.kind); },
};

// ---------- ビルマ・タイ・ラオ・クメール ----------
function spireCrown(ctx, o) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const gold = '#c9a03e';
  let s = '';
  // 耳の上の飾り（炎形）
  for (const sd of [-1, 1]) {
    const x = sd * (sk + 1);
    s += path(curve([[x, -30], [x + sd * 10, -24], [x + sd * 16, -34], [x + sd * 12, -44], [x + sd * 15, -54], [x + sd * 6, -48], [x, -40]], true, 0.8), doc.metal(gold), { stroke: INK, 'stroke-width': 0.6 });
  }
  // 冠の胴
  const b = Hh.band(ctx, sk + 2, [-34, -26], [-42, -35]);
  s += path(b.d, doc.metal(gold), { stroke: INK, 'stroke-width': 0.7 });
  for (let i = 0; i < 7; i++) { const p = b.L[2 + i]; if (p) s += C.jewel(ctx, p[0], (p[1] + b.H[2 + i][1]) / 2, 1.3, i % 2 ? '#b8302a' : '#2a7a5a', { setting: false }); }
  // 尖塔（段を重ねる）
  const tiers = o.tiers || 5;
  const H = o.h || 46;
  const base = -42;
  let w = sk * 0.95;
  for (let i = 0; i < tiers; i++) {
    const y0 = base - (H * i) / tiers, y1 = base - (H * (i + 1)) / tiers;
    const w1 = w * 0.78;
    const d = curve([[-w, y0], [-w * 0.95, lerp(y0, y1, 0.5)], [-w1, y1 + 1], [0, y1 - 1], [w1, y1 + 1], [w * 0.95, lerp(y0, y1, 0.5)], [w, y0]], false, 0.7) + 'Z';
    s += path(d, doc.metal(gold), { stroke: INK, 'stroke-width': 0.6 });
    s += line(curve([[-w * 0.9, y0 - 1.5], [0, y0 - 3], [w * 0.9, y0 - 1.5]]), shade(gold, 0.5), 0.7, { opacity: 0.6 });
    w = w1;
  }
  const tipY = base - H;
  s += path(curve([[-w, tipY + 2], [-w * 0.4, tipY - 8], [0, tipY - (o.spike || 22)], [w * 0.4, tipY - 8], [w, tipY + 2]], false) + 'Z', doc.metal(gold), { stroke: INK, 'stroke-width': 0.6 });
  return s;
}
function lomphok(ctx) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const b = Hh.band(ctx, sk + 2, [-34, -24], [-40, -31]);
  let s = path(curve([b.H[0], [-sk * 0.7, cr - 10], [-sk * 0.2, cr - 40], [0, cr - 50], [sk * 0.2, cr - 40], [sk * 0.7, cr - 10], b.H[b.H.length - 1]], false, 0.8) + 'Z', doc.fab('#ece6d8'), { stroke: INK, 'stroke-width': 0.8 });
  s += line(curve([[-sk * 0.35, cr - 28], [0, cr - 26], [sk * 0.35, cr - 28]]), '#b8ae98', 0.7, { opacity: 0.7 });
  s += path(b.d, doc.metal('#c9a03e'), { stroke: INK, 'stroke-width': 0.6 });
  return s;
}
function gaungBaung(ctx, color) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const b = Hh.band(ctx, sk + 3, [-32, -20], [-44, -36]);
  let s = path(Hh.dome(ctx, b.H, cr - 2, { bulge: 1.02, topW: 0.9 }), doc.fab(color), { stroke: INK, 'stroke-width': 0.7 });
  s += path(b.d, doc.fab(shade(color, 0.05)), { stroke: INK, 'stroke-width': 0.7 });
  s += line(curve(G.ring(sk + 3, -38, -28, 12)), shade(color, 0.35), 1, { opacity: 0.5 });
  // 横の結び目とたれ
  const sd = 1;
  s += path(curve([[sd * (sk - 2), -36], [sd * (sk + 12), -44], [sd * (sk + 20), -40], [sd * (sk + 14), -32], [sd * (sk + 2), -28]], true), doc.fab(color), { stroke: INK, 'stroke-width': 0.7 });
  s += path(curve([[sd * (sk + 12), -36], [sd * (sk + 22), -28], [sd * (sk + 24), -14], [sd * (sk + 16), -18], [sd * (sk + 10), -30]], true), doc.fab(shade(color, 0.08)), { stroke: INK, 'stroke-width': 0.6 });
  return s;
}
function seaRoyalBody(ctx) {
  const { B, doc } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx, { shW: B.shW + 2 });
  let s = C.cloth(ctx, t.d, o.robe, { pattern: o.pat, patOp: 0.55 });
  // 胸の大きな金の首飾り
  const pts = [[B.bx - B.nwA - 16, B.ny - 4], [B.bx - 20, B.ny + 22], [B.bx + B.turn * 4, B.ny + 30], [B.bx + 20, B.ny + 22], [B.bx + B.nwA + 16, B.ny - 4]];
  const inner = [[B.bx + B.nwA + 4, B.ny - 8], [B.bx + 10, B.ny + 10], [B.bx, B.ny + 14], [B.bx - 10, B.ny + 10], [B.bx - B.nwA - 4, B.ny - 8]];
  s += path(curve(pts, false) + curve(inner, false).replace(/^M/, 'L') + 'Z', doc.metal('#c9a03e'), { stroke: INK, 'stroke-width': 0.7 });
  for (let i = 0; i < 9; i++) { const p = C.sampleCurve(pts, 4)[2 + i * 3]; if (p) s += C.jewel(ctx, p[0], p[1] - 3, 1.4, i % 2 ? '#b8302a' : '#2a6a8a', { setting: false }); }
  if (o.sash) s += path(poly([[B.bx + B.nwA + 14, B.ny - 2], [B.bx + B.nwA + 26, B.ny + 2], [B.bx - 34, 252], [B.bx - 48, 252]], true), doc.metal('#c9a03e'), { stroke: INK, 'stroke-width': 0.6 });
  // 肩の飾り（とがった肩章）
  if (o.epaulet) for (const sd of [-1, 1]) {
    const x = B.bx + sd * B.shW * 0.78;
    s += path(curve([[x - sd * 20, B.shY - 4], [x + sd * 6, B.shY - 12], [x + sd * 26, B.shY - 22], [x + sd * 20, B.shY + 2], [x - sd * 8, B.shY + 14]], true, 0.7), doc.metal('#c9a03e'), { stroke: INK, 'stroke-width': 0.7 });
  }
  s += C.headShadow(ctx, 0.3);
  return s;
}
function seaPlainBody(ctx) {
  const { B, doc } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx);
  let s = C.cloth(ctx, t.d, o.robe, { pattern: o.pat, patOp: 0.3 });
  // 立ち襟と前の合わせ
  s += line(curve([[B.bx - B.nwA - 2, B.ny - 10], [B.bx, B.ny - 3], [B.bx + B.nwA + 2, B.ny - 10]]), shade(o.robe, 0.2), 4.5, { 'stroke-linecap': 'butt' });
  s += line(poly([[B.bx + B.turn * 4, B.ny - 2], [B.bx + B.turn * 6, 252]]), shade(o.robe, 0.45), 1, { opacity: 0.7 });
  s += C.buttons(ctx, B.bx + B.turn * 4 + 2, B.ny + 6, B.bx + B.turn * 6 + 2, B.ny + 66, 5, '#c9a03e');
  s += C.headShadow(ctx, 0.3);
  return s;
}
const BU = {
  layout(g) { return (g.role === 'R' || g.role === 'H') ? { S: 0.94, hy: 128 } : { S: 1.1, hy: 102 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.royal = g.role === 'R' || g.role === 'H';
    o.robe = o.royal ? rng.pick(['#6a1e22', '#2a3a2a']) : rng.pick(['#e8e2d4', '#c8b89a', '#6a4a5a']);
    o.pat = o.royal ? C.pattern(ctx, 'flower', '#c9a03e', null, 9) : null;
    o.epaulet = o.royal; o.sash = false;
    o.cloth = rng.pick(['#ece6d8', '#e8c8c0', '#e0d8b8']);
    ctx.hairMode = 'none';
  },
  body(ctx) { return ctx.cos.royal ? seaRoyalBody(ctx) : seaPlainBody(ctx); },
  hat(ctx) { return ctx.cos.royal ? spireCrown(ctx, { tiers: 5, h: 50, spike: 16 }) : gaungBaung(ctx, ctx.cos.cloth); },
};
const TH = {
  layout(g) { return (g.role === 'R' || g.role === 'H') ? { S: 0.9, hy: 134 } : { S: 0.98, hy: 124 }; },
  bg: 'sea',
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.royal = g.role === 'R' || g.role === 'H';
    o.robe = o.royal ? rng.pick(['#5a1e3a', '#1e3a4a', '#6a3a1e']) : rng.pick(['#e8e2d4', '#7a3a2a', '#3a4a5a']);
    o.pat = C.pattern(ctx, 'diamond', '#c9a03e', null, 9);
    o.sash = o.royal; o.epaulet = false;
    ctx.hairMode = 'none';
  },
  body(ctx) { return ctx.cos.royal ? seaRoyalBody(ctx) : seaPlainBody(ctx); },
  hat(ctx) { return ctx.cos.royal ? spireCrown(ctx, { tiers: 6, h: 54, spike: 26 }) : lomphok(ctx); },
};
const THMONK = {
  layout() { return { S: 1.16, hy: 96 }; },
  bg: 'sea',
  prep(ctx) { ctx.hairMode = 'shaved'; ctx.hairOpt = { hl: -36, op: 0.18 }; ctx.g.brow.none = true; },
  body(ctx) {
    const { B, doc, g } = ctx;
    const t = C.torso(ctx, { shW: B.shW - 4 });
    let s = path(t.d, doc.fab(g.skin), { stroke: INK, 'stroke-width': 0.8 });
    const robe = '#c0782e';
    // 衣：見る人の右肩を覆い、左肩は肌
    const d = curve([[B.bx + B.nwA + 2, B.ny - 6], [B.bx + 40, B.ny - 4], [214, B.shY + 10], [214, 252], [-14, 252], [-14, B.shY + 64], [B.bx - 40, B.ny + 40], [B.bx - 4, B.ny + 22]], true, 0.6);
    s += path(d, doc.fab(robe), { stroke: INK, 'stroke-width': 0.8 });
    s += C.folds(ctx, [{ pts: [[B.bx + 10, B.ny + 30], [B.bx - 20, B.ny + 70], [B.bx - 50, 252]], op: 0.35 }, { pts: [[B.bx + 34, B.ny + 20], [B.bx + 10, B.ny + 80], [B.bx - 10, 252]], op: 0.3 }, { pts: [[B.bx + 60, B.ny + 14], [B.bx + 50, B.ny + 90], [B.bx + 40, 252]], op: 0.25 }], robe);
    s += C.headShadow(ctx, 0.3);
    return s;
  },
};
// マレー・ジャワ
function msHat(ctx) {
  const { G, doc } = ctx;
  const o = ctx.cos;
  const sk = G.sk, cr = G.crown;
  let s = '';
  if (o.kind === 'aceh') { // 色の帯を重ねた円錐の帽子
    const cols = ['#8a2a22', '#c9a03e', '#2a5a3a', '#1a1816', '#c9a03e'];
    let w = sk + 3, y = -30;
    for (let i = 0; i < 5; i++) {
      const h = 7.5, w1 = w * 0.86;
      s += path(curve([[-w, y], [-w1, y - h], [0, y - h - 2], [w1, y - h], [w, y]], false, 0.6) + 'Q0 ' + n(y + 3) + ' ' + n(-w) + ' ' + n(y) + 'Z', doc.fab(cols[i]), { stroke: INK, 'stroke-width': 0.6 });
      y -= h; w = w1;
    }
    s += path(curve([[-w, y], [0, y - 12], [w, y]], false) + 'Z', doc.metal('#c9a03e'), { stroke: INK, 'stroke-width': 0.6 });
    s += C.jewel(ctx, G.sinY * 10, -38, 2.4, '#b8302a');
  } else if (o.kind === 'kuluk') { // 高い円筒（ジャワ）
    const b = Hh.band(ctx, sk + 2, [-33, -24], [cr - 14, cr - 14], { rTop: sk * 1.02 });
    s += path(b.d, doc.fab(o.hatC), { stroke: INK, 'stroke-width': 0.8 });
    s += el('ellipse', { cx: 0, cy: cr - 14, rx: sk * 1.02, ry: 3, fill: lighten(o.hatC, 0.15), stroke: INK, 'stroke-width': 0.6 });
    s += line(curve(G.ring(sk + 2, -38, -29, 12)), '#c9a03e', 2);
  } else { // 頭布（テンコロッ）
    const b = Hh.band(ctx, sk + 3, [-34, -22], [-46, -38]);
    s += path(Hh.dome(ctx, b.H, cr - 2, { bulge: 1, topW: 0.9 }), doc.fab(o.hatC), { stroke: INK, 'stroke-width': 0.7 });
    s += path(b.d, doc.fab(o.hatC), { stroke: INK, 'stroke-width': 0.7 });
    s += path(b.d, C.pattern(ctx, 'diamond', '#c9a03e', null, 6), { opacity: 0.6 });
    const f = Hh.front(ctx, -40, 4);
    s += path(curve([[f[0] - 9, -36], [f[0] - 2, cr - 14], [f[0] + 4, cr - 18], [f[0] + 9, -38]], true), doc.fab(shade(o.hatC, 0.05)), { stroke: INK, 'stroke-width': 0.6 });
  }
  return s;
}
const MS = {
  layout() { return { S: 1.08, hy: 106 }; },
  bg: 'ms',
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos = {};
    o.kind = g.fac === 'aceh' ? 'aceh' : g.fac === 'banten' ? 'kuluk' : 'tengkolok';
    o.robe = rng.pick(['#6a1e2a', '#1e4a3a', '#3a2a5a', '#7a5a1e']);
    o.hatC = rng.pick(['#1a1816', '#5a1e22', '#2a3a2a', '#e8e2d4']);
    o.pat = C.pattern(ctx, 'diamond', '#c9a03e', null, 8);
    ctx.hairMode = 'none';
  },
  body(ctx) {
    const { B, doc } = ctx;
    let s = seaPlainBody(ctx);
    // クリスの柄
    const x = B.bx - 34, y = 236;
    s += path(curve([[x - 3, 252], [x - 2, y], [x + 4, y - 10], [x + 10, y - 9], [x + 4, y - 4], [x + 3, 252]], true), doc.fab('#5a3a22'), { stroke: INK, 'stroke-width': 0.6 });
    s += line('M' + n(x - 3) + ' ' + n(y + 2) + 'h7', '#c9a03e', 2);
    return s;
  },
  hat: msHat,
};

module.exports = {
  jp: JP, jpmonk: JPMONK, jpmer: JPMER, ry: RY, cn: CN, cnmil: CNMIL, cnemp: CNEMP, krking: KRKING, kr: KR, krmil: KRMIL, vn: VN, vnemp: VNEMP,
  mn: MN, mnf: MNF, st: ST, bu: BU, th: TH, thmonk: THMONK, ms: MS,
  _east: { kataginuBody, hitatareBody, eboshi, zukin, gyoninHood, monkRobe, dragonRoundel, buzi, wushaMao, yishanGuan, officialRobe, deel, mongolHat, spireCrown },
};
