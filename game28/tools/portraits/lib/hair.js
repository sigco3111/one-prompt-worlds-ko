// 髪と髭の描画（頭部ローカル座標）
'use strict';
const U = require('./util');
const { n, clamp, lerp, mix, lighten, shade, INK, INK2, curve, taper, el, path, line } = U;
const { PP } = require('./face');

// 塊の中に毛筋を描く（クリップ付き）
function strands(ctx, clipD, opt) {
  const { doc, rng } = ctx;
  const N = Math.round((opt.count || 30) * 0.5 * (ctx.lite || 1));
  const c = opt.color;
  let dk = '', lt = '';
  for (let i = 0; i < N; i++) {
    const p = opt.start(rng.f(), rng.f());
    const dir = opt.dir(p);
    const L = opt.len * (0.6 + rng.f() * 0.8);
    const bend = (rng.f() - 0.5) * (opt.bend || 0.4);
    const ex = p[0] + dir[0] * L, ey = p[1] + dir[1] * L;
    const mx = p[0] + dir[0] * L * 0.5 - dir[1] * L * bend, my = p[1] + dir[1] * L * 0.5 + dir[0] * L * bend;
    const np = U.np;
    const seg = U.coarse(() => 'M' + np(p[0]) + ' ' + np(p[1]) + 'q' + np(mx - p[0]) + ' ' + np(my - p[1]) + ' ' + np(ex - p[0]) + ' ' + np(ey - p[1]));
    if (rng.f() < (opt.lightRatio || 0.35)) lt += seg; else dk += seg;
  }
  const cid = clipD ? doc.clip(path(clipD)) : null;
  let o = line(dk, shade(c, 0.45), opt.w || 0.5, { opacity: opt.op || 0.75 });
  o += line(lt, lighten(c, opt.lightK || 0.35), (opt.w || 0.5) * 0.9, { opacity: (opt.op || 0.75) * 0.8 });
  return cid ? el('g', { 'clip-path': cid }, o) : o;
}

// 髪の塊の塗り（左上に艶）
function hairFill(ctx, d, c, extra) {
  const { doc } = ctx;
  return path(d, doc.rad([[0, lighten(c, 0.24)], [0.5, c], [1, shade(c, 0.4)]], 0.35, 0.3, 0.75), Object.assign({ stroke: shade(c, 0.4), 'stroke-width': 0.5 }, extra || {}));
}

// ---- 前髪の生え際（投影済み点列：左のもみあげ下→額→右のもみあげ下） ----
function hairline(ctx, o) {
  const { g, G } = ctx;
  const sk = G.sk;
  const hl = o.hl, rec = o.recede || 0, sb = o.sideburn !== undefined ? o.sideburn : -2;
  const peak = o.peak || 0;
  const side = [[sk - 1.2, sb], [sk - 3.5, -7], [sk - 4.2, -15 - rec * 4], [sk * 0.74, hl + 7 - rec * 13], [12, hl + 1.5 - rec * 8]];
  let pts = [];
  for (const q of side) pts.push([-q[0], q[1]]);
  pts.push([0, hl - rec * 5 + peak]);
  for (let i = side.length - 1; i >= 0; i--) pts.push(side[i]);
  // 生え際を少し不揃いにする（前髪の房）
  if (o.ragged) {
    const R = U.makeRng(g.id + ':hl');
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      out.push(pts[i]);
      const a = pts[i], b = pts[i + 1];
      if (i >= 2 && i < pts.length - 3) {
        for (const t of [0.33, 0.66]) out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) + (R.f() - 0.35) * o.ragged]);
      }
    }
    out.push(pts[pts.length - 1]);
    pts = out;
  }
  return pts.map((q, i) => (i === 0 || i === pts.length - 1 ? [q[0] * G.cosY + G.sinY * -2, q[1]] : G.P(q[0], q[1], 0.5)));
}
// 頭の外側の輪郭（髪の厚み th）：右のもみあげ→頭頂→左
function skullOuter(ctx, th, sb, puff = 0) {
  const { G } = ctx;
  const sk = G.sk, cr = G.crown;
  const R = [[sk + th * 0.45, sb - 1], [sk + th + puff * 0.6, -12], [sk * 1.01 + th + puff, -28], [sk * 0.9 + th * 0.95 + puff * 0.5, -45], [sk * 0.58 + th * 0.8, cr + 4.5 - th * 0.85], [0, cr - th]];
  // 左右で少し違うふくらみ（ヘルメットのように見えないように）
  const J = U.makeRng(ctx.g.id + ':sk');
  const L = R.map((q, i) => (i === 0 || i === R.length - 1 ? q : [q[0] + (J.f() - 0.5) * th * 0.5, q[1] + (J.f() - 0.5) * 1.5]));
  const out = R.map((q, i) => (i === 0 || i === R.length - 1 ? q : [q[0] + (J.f() - 0.5) * th * 0.5, q[1]]));
  for (let i = L.length - 2; i >= 0; i--) out.push([-L[i][0], L[i][1]]);
  return out;
}
function capPath(ctx, o) {
  const front = hairline(ctx, o);
  const outer = skullOuter(ctx, o.th || 3, o.sideburn !== undefined ? o.sideburn : -2, o.puff || 0);
  // front は左→右。outer は右→左
  return curve(front.concat(outer), true, 0.85);
}

// ---- 髪型 ----
// 短髪（ヨーロッパ・中東など帽子の下からのぞく分も含む）
function hairShort(ctx, o) {
  const { g, G, rng } = ctx;
  const c = g.hairC;
  const d = capPath(ctx, o);
  let s = hairFill(ctx, d, c);
  const hl = o.hl;
  s += strands(ctx, d, {
    color: c, count: o.count || 46, len: 9, w: 0.5, bend: 0.5,
    start: (a, b) => [lerp(-G.sk - 2, G.sk + 2, a), lerp(G.crown - 2, hl + 2, b)],
    dir: (p) => {
      const f = o.flow || 'down';
      if (f === 'forward') { const k = p[0] / (G.sk + 3); return [k * 0.6, 0.8]; }
      if (f === 'back') { const k = p[0] / (G.sk + 3); return [k * 0.8, -0.6]; }
      const k = p[0] / (G.sk + 3); return [k * 0.9, 0.45];
    },
  });
  return s;
}
// 女性の髪（中央分け、こめかみにふくらみ）
function hairWoman(ctx, o) {
  const { g, G } = ctx;
  const c = g.hairC;
  const d = capPath(ctx, Object.assign({ th: 4, puff: 3.5, peak: 2.2 }, o));
  let s = hairFill(ctx, d, c);
  // 分け目
  const top = G.P(0, o.hl + 2);
  s += line('M' + n(top[0]) + ' ' + n(top[1]) + 'L' + n(top[0] * 0.6) + ' ' + n(G.crown + 4), shade(c, 0.5), 0.6, { opacity: 0.7 });
  s += strands(ctx, d, {
    color: c, count: 44, len: 14, w: 0.45, bend: 0.25, lightRatio: 0.45,
    start: (a, b) => { const x = lerp(-G.sk - 3, G.sk + 3, a); return [x, lerp(G.crown + 2, o.hl + 6, b)]; },
    dir: (p) => { const s0 = Math.sign(p[0] - top[0] * 0.7) || 1; return [s0 * 0.85, 0.5]; },
  });
  return s;
}
// 剃髪・月代の地肌（頭部クリップの中に入れる）
function scalpTint(ctx, o) {
  const { g, doc } = ctx;
  const d = capPath(ctx, o);
  const c = mix(g.skin, '#3d4c5a', o.k || 0.55);
  let s = path(d, c, { opacity: n(o.op || 0.32) });
  s += el('ellipse', { cx: -12, cy: ctx.G.crown + 14, rx: 13, ry: 8, fill: doc.blob('#fff6e8'), opacity: 0.4 });
  return s;
}
// 月代と髷
function sakayaki(ctx, o) {
  const { g, G, doc } = ctx;
  const c = g.hairC;
  const sk = G.sk, cr = G.crown;
  // 月代の剃り跡（剃った部分は生え際より上）
  ctx.scalp = scalpTint(ctx, { hl: -36, recede: 0, th: 0, op: 0.28, k: 0.45 });
  let back = '', front = '';
  // 横と後ろの髪：頭の輪郭の外に細く見える（頭頂へ向けて細くなる）
  {
    const et = g.earTop;
    const R = [[sk + 0.8, et + 3], [sk + 2.6, -12], [sk * 1.01 + 2.4, -28], [sk * 0.92 + 1.2, -44], [sk * 0.62, cr + 6], [0, cr + 4]];
    const pts = R.concat(R.slice(0, -1).reverse().map((q) => [-q[0], q[1]]));
    back += hairFill(ctx, curve(pts, true, 0.85), c);
  }
  // 鬢（びん）
  for (const s of [-1, 1]) {
    // こめかみから耳の上へ、頭の輪郭に沿う細い帯（後ろへ撫でつけた髪）
    const et = g.earTop;
    const pts = [[s * (sk - 5.2), -37], [s * (sk - 5.6), -23], [s * (sk - 3.8), -11], [s * (sk - 1.2), et + 0.6], [s * (sk + 1.2), et - 3], [s * (sk + 1.5), -24], [s * (sk + 0.4), -37], [s * (sk - 2.4), -41]];
    const pp = pts.map((q, i) => (i <= 3 ? G.P(q[0], q[1], -1) : [q[0], q[1]]));
    const d = curve(pp, true, 0.85);
    front += hairFill(ctx, d, c);
    front += strands(ctx, d, { color: c, count: 12, len: 11, w: 0.45, bend: 0.12, lightRatio: 0.55, lightK: 0.5,
      start: (a, b) => [lerp(pp[1][0], pp[5][0], a), lerp(et, -30, b)], dir: () => [s * 0.3, -1] });
  }
  // 髷（まげ）：頭頂に前へ折った髷
  const mx = G.P(0, cr + 6)[0] * 0.55;
  // 前へ倒した髷は、正面からは頭頂の短い房に見える
  const mk = o && o.mageLen ? o.mageLen : 8;
  const md = curve([[mx - 3.4, cr + 5], [mx - 3.8, cr - 1.5], [mx - 2.6, cr - mk + 1.2], [mx + 0.2, cr - mk - 0.6], [mx + 2.8, cr - mk + 1.4], [mx + 3.8, cr - 1.5], [mx + 3.2, cr + 5]], true, 0.8);
  front += path(curve([[-sk * 0.45, cr + 6], [0, cr - 1.6], [sk * 0.45, cr + 6], [0, cr + 3.5]], true), shade(c, 0.1));
  front += hairFill(ctx, md, c);
  front += line(curve([[mx - 1.4, cr + 2], [mx - 0.8, cr - mk + 2.5]]), lighten(c, 0.5), 0.7, { opacity: 0.5 });
  front += path(curve([[mx - 3.3, cr + 1.6], [mx + 3.3, cr + 1.6], [mx + 3.3, cr + 3.3], [mx - 3.3, cr + 3.3]], true, 0.3), '#efe7d6', { stroke: INK2, 'stroke-width': 0.4 });
  return { back, front };
}

// ---- 髭 ----
function mustache(ctx) {
  const { g, G, doc, rng } = ctx;
  const fh = g.fh;
  if (!fh.mus || fh.mus === 'none') return '';
  const c = fh.color;
  const no = g.nose, m = g.mouth;
  const mv = m.v, mw = m.w, ul = m.ul;
  const vs = no.len + 2.6;
  const lz = (u) => 2.5 * Math.max(0, 1 - (u / (mw + 4)) * (u / (mw + 4))) + 0.6;
  const Q = (u, v) => G.P(u, v, lz(u));
  let o = '';
  const dens = fh.density;
  if (fh.mus === 'thin' || fh.mus === 'long') {
    for (const s of [-1, 1]) {
      const pts = fh.mus === 'thin'
        ? [[s * 1.2, mv - ul - 1.4], [s * mw * 0.45, mv - ul - 1.0], [s * (mw + 1.2), mv - 0.6], [s * (mw + 3.8), mv + 1.6 + fh.droop]]
        : [[s * 1.2, mv - ul - 1.4], [s * mw * 0.5, mv - ul - 0.9], [s * (mw + 1.6), mv + 0.6], [s * (mw + 3), mv + 6 + fh.droop], [s * (mw + 3.2), mv + 12 + fh.droop * 2]];
      const pp = pts.map((q) => Q(q[0], q[1]));
      const wmax = (fh.mus === 'thin' ? 1.25 : 1.35) * (0.7 + dens * 0.5);
      o += path(taper(pp, (t) => wmax * (t < 0.15 ? 0.55 + t * 3 : 1 - (t - 0.15) * 0.85)), c, { opacity: 0.92 });
      o += line(curve(pp), lighten(c, 0.35), 0.35, { opacity: 0.45 });
    }
    return o;
  }
  // 豊かな口髭・垂れ髭・はね上げ
  const tip = fh.mus === 'droop' ? [mw + 3.2, mv + 11 + fh.droop * 2] : fh.mus === 'handlebar' ? [mw + 7.5, mv - 4.5] : [mw + 3.3, mv + 2.4 + fh.droop];
  const half = [[0, vs + 0.8], [no.w * 0.85, vs + 0.1], [mw * 0.78, mv - ul - 0.6], [mw + 2.4, mv - 0.4 + (fh.mus === 'handlebar' ? -1 : 0)], tip,
    fh.mus === 'handlebar' ? [mw + 3.6, mv + 1.2] : fh.mus === 'droop' ? [mw + 1.4, mv + 3.5] : [mw + 0.9, mv + 0.8], [mw * 0.55, mv - 0.2], [0, mv - 0.7]];
  const thick = 0.7 + dens * 0.5;
  const R = half.map((q, i) => [q[0], i === 0 ? q[1] : q[1] + (i >= 5 ? (thick - 1) * 0.8 : 0)]);
  const ring = R.concat(R.slice(1, -1).reverse().map((q) => [-q[0], q[1]]));
  // 右半分→左半分の順に一周させる
  const loop = [R[0], R[1], R[2], R[3], R[4], R[5], R[6], R[7], [-R[6][0], R[6][1]], [-R[5][0], R[5][1]], [-R[4][0], R[4][1]], [-R[3][0], R[3][1]], [-R[2][0], R[2][1]], [-R[1][0], R[1][1]]];
  void ring;
  const pp = loop.map((q) => Q(q[0], q[1]));
  const d = curve(pp, true, 0.85);
  o += path(d, doc.lin([[0, lighten(c, 0.15)], [1, shade(c, 0.3)]], 0, 0, 0.5, 1), { opacity: 0.94 });
  o += strands(ctx, d, { color: c, count: 26, len: 5, w: 0.45, bend: 0.3, lightRatio: 0.4,
    start: (a, b) => { const x = lerp(pp[10][0], pp[4][0], a); return [x, lerp(Q(0, vs)[1], mv + 1, b)]; },
    dir: (p) => { const cx = Q(0, mv)[0]; const s = Math.sign(p[0] - cx) || 1; return fh.mus === 'handlebar' ? [s * 0.95, 0.1] : [s * 0.7, 0.75]; } });
  return o;
}

function beard(ctx) {
  const { g, G, doc, rng } = ctx;
  const fh = g.fh;
  const t = fh.beard;
  if (!t || t === 'none') return '';
  const c = fh.color;
  const m = g.mouth, no = g.nose;
  const mv = m.v, mw = m.w, ll = m.ll;
  const sk = G.sk, W = G.W, jw = G.jw, cw = G.cw, jy = G.jy, cy = G.chinY;
  const L = fh.len;
  const th = 2 + fh.density * 3 + (t === 'full' || t === 'long' || t === 'forked' ? 2.5 : 0);
  const OO = (u, v, out) => { const s = Math.sign(u) || 1; return G.O(u + s * out, v); };
  let o = '';
  let d, pp;
  const chinDx = G.dd(cy) * G.sinY;
  if (t === 'tuft' || t === 'goatee' || t === 'thinlong') {
    const w = t === 'tuft' ? 2.3 : t === 'goatee' ? mw * 0.62 : 2.8;
    const top = mv + ll + 1.1;
    const bot = cy + L;
    const pts = [G.P(-w * 0.8, top, 1.5), G.P(0, top + 0.6, 2), G.P(w * 0.8, top, 1.5), G.P(w * 1.02, cy - 4, 0.5), [chinDx + w * 0.75, cy + 0.5], [chinDx + w * 0.3 + fh.curl, bot - 2.4], [chinDx + fh.curl * 1.5, bot], [chinDx - w * 0.3 + fh.curl, bot - 2.8], [chinDx - w * 0.75, cy + 0.5], G.P(-w * 1.02, cy - 4, 0.5)];
    d = curve(pts, true, 0.8);
    o += path(d, doc.lin([[0, lighten(c, 0.2), 0.35], [0.35, c, 0.85], [1, shade(c, 0.3), 0.95]], 0, 0, 0.1, 1));
    o += strands(ctx, d, { color: c, count: 16 + Math.round(L), len: Math.min(14, 4 + L * 0.4), w: 0.45, bend: 0.2,
      start: (a, b) => [lerp(-w - 1, w + 1, a) + chinDx * b, lerp(top, bot - 3, b)], dir: () => [fh.curl * 0.05, 1] });
    if (t === 'thinlong') {
      // 両頬から垂れる細い髭
      for (const s of [-1, 1]) {
        const a = OO(s * (jw - 1.5), jy + 1, -1.5);
        const sp = [a, [a[0] - s * 1.2, jy + 9], [a[0] - s * 2.8 + fh.curl, jy + 18 + L * 0.25]];
        o += path(taper(sp, (q) => 2.6 * (1 - q * 0.9)), c, { opacity: 0.85 });
      }
    }
    return o;
  }
  if (t === 'sparse') {
    // まばらな髭：薄い塗り＋毛筋
    const pts = [G.P(-(mw + 3), mv - 1, 1), G.P(-mw * 0.6, mv + ll + 1.5, 1.5), G.P(0, mv + ll + 2.2, 2), G.P(mw * 0.6, mv + ll + 1.5, 1.5), G.P(mw + 3, mv - 1, 1),
      OO(jw * 0.75, jy + 6, 0.5), [chinDx + cw * 0.8, cy + L * 0.6], [chinDx + 0.5, cy + L], [chinDx - cw * 0.8, cy + L * 0.6], OO(-jw * 0.75, jy + 6, 0.5)];
    d = curve(pts, true, 0.8);
    o += path(d, c, { opacity: 0.35 });
    o += strands(ctx, d, { color: c, count: 30, len: 5 + L * 0.3, w: 0.4, bend: 0.3, lightRatio: 0.3,
      start: (a, b) => [lerp(-mw - 4, mw + 4, a) + chinDx * b, lerp(mv + 1, cy + L - 2, b)], dir: () => [0.05, 1] });
    return o;
  }
  if (t === 'sideburn') {
    // 耳たぶの下から顎の線にそって口髭の端までつながる頬髭（ラージプートの髭）
    const gr = doc.lin([[0, lighten(c, 0.15), 0.3], [0.45, c, 0.8], [1, shade(c, 0.25), 0.95]], 0, 0, 0, 1);
    for (const s of [-1, 1]) {
      const pts = [G.P(s * (sk - 4), 3, 0), G.P(s * (W * 0.84), 14, 0), G.P(s * (mw + 3.5), mv - 1, 1), G.P(s * (mw + 2.5), mv + 2.5, 1), OO(s * (jw * 0.9), jy + 1.5, th * 0.45), OO(s * (W + 0.3), 11, th * 0.35), OO(s * (sk + 0.2), 3, 0)];
      const dd = curve(pts, true, 0.8);
      o += path(dd, gr);
      o += strands(ctx, dd, { color: c, count: 10, len: 5, w: 0.4, start: (a, b) => [s * lerp(mw + 3, sk + 1, a), lerp(3, jy + 2, b)], dir: () => [-s * 0.5, 0.85] });
    }
    return o;
  }
  // 頬から顎を覆う髭（short / pointed / full / long / forked）
  // cheek：頬をどこまで覆うか（1 で頬骨の下まで、小さいほど顎の線に沿った短い髭）
  const ck = fh.cheek !== undefined ? fh.cheek : 1;
  const upper = [
    G.P(-(sk - 5.2), -3.5, 0), G.P(-lerp(W * 0.95, W * 0.83, ck), lerp(24, 13.5, ck), 0), G.P(-(mw + lerp(3, 4.3, ck)), mv + lerp(1.5, -2.3, ck), 1), G.P(-mw * 0.72, mv + ll + 1.1, 1.5), G.P(0, mv + ll + 2.1, 2), G.P(mw * 0.72, mv + ll + 1.1, 1.5), G.P(mw + lerp(3, 4.3, ck), mv + lerp(1.5, -2.3, ck), 1), G.P(lerp(W * 0.95, W * 0.83, ck), lerp(24, 13.5, ck), 0), G.P(sk - 5.2, -3.5, 0),
  ];
  const bottom = [];
  const tipW = t === 'pointed' ? 1.5 : t === 'long' ? cw * 0.6 : t === 'forked' ? cw * 0.9 : cw * 0.95 + 1;
  const sway = fh.curl;
  bottom.push(OO(sk + 0.4, -3.5, 0), OO(W, 10, th * 0.45), OO(jw, jy, th), OO(lerp(jw, cw, 0.5), lerp(jy, cy, 0.6), th * 1.05));
  const cyb = cy + L;
  if (t === 'forked') {
    bottom.push([chinDx + cw + th * 0.9, cy + L * 0.5], [chinDx + tipW + 1 + sway, cyb], [chinDx + 0.6 + sway * 0.5, cy + L * 0.62], [chinDx - tipW - 1 + sway, cyb], [chinDx - cw - th * 0.9, cy + L * 0.5]);
  } else if (t === 'pointed') {
    bottom.push([chinDx + cw + th * 0.5, cy + L * 0.35], [chinDx + sway + 1, cyb], [chinDx - cw - th * 0.5, cy + L * 0.35]);
  } else {
    bottom.push([chinDx + cw + th * 0.8, cy + L * 0.55], [chinDx + tipW + sway, cyb - 1], [chinDx + sway * 0.7, cyb + 0.6], [chinDx - tipW + sway, cyb - 1], [chinDx - cw - th * 0.8, cy + L * 0.55]);
  }
  bottom.push(OO(-lerp(jw, cw, 0.5), lerp(jy, cy, 0.6), th * 1.05), OO(-jw, jy, th), OO(-W, 10, th * 0.45), OO(-(sk + 0.4), -3.5, 0));
  pp = upper.concat(bottom);
  d = curve(pp, true, 0.8);
  // ふちのぼかし（外へ薄く）と本体（頬の上は薄く、顎の下ほど濃い）
  const dk = 0.5 + 0.5 * clamp(fh.density, 0, 1); // 薄い（短く刈った）髭ほど肌が透ける
  o += line(d, c, 2.4, { opacity: 0.16 });
  o += path(d, doc.lin([[0, lighten(c, 0.22), 0.4 * dk], [0.28, lighten(c, 0.08), 0.8 * dk], [0.65, c, 0.94 * dk], [1, shade(c, 0.35), 0.96 * dk]], 0, 0, 0.12, 1));
  // 毛先の房（下のふちを不揃いにする）
  {
    let lk = '';
    const B = bottom.slice(2, bottom.length - 2);
    const sp = [];
    for (let i = 0; i < B.length - 1; i++) for (let k = 0; k < 3; k++) sp.push([lerp(B[i][0], B[i + 1][0], k / 3), lerp(B[i][1], B[i + 1][1], k / 3)]);
    sp.push(B[B.length - 1]);
    for (let i = 1; i < sp.length - 1; i++) {
      if (rng.f() < 0.25) continue;
      const q = sp[i], len = 2.2 + rng.f() * (2 + L * 0.08), dx = (q[0] - chinDx) * 0.06 + sway * 0.2 + (rng.f() - 0.5);
      // 房：上が太く先がとがる小さな三角（二次曲線で）
      const np = U.np;
      lk += U.coarse(() => 'M' + np(q[0] - 1.6) + ' ' + np(q[1] - 2.5) + 'q' + np(0.6 + dx * 0.4) + ' ' + np(len * 0.6 + 2.5) + ' ' + np(1.6 + dx) + ' ' + np(len + 2.5) +
        'q' + np(0.4 - dx * 0.3) + ' ' + np(-len * 0.5) + ' ' + np(1.6 - dx) + ' ' + np(-len - 2.5) + 'Z');
    }
    if (lk) o += path(lk, shade(c, 0.12), { opacity: 0.85 });
  }
  const cnt = Math.round(32 + Math.min(L, 16) * 1.2);
  o += strands(ctx, d, { color: c, count: cnt, len: 5 + L * 0.28, w: 0.48, bend: 0.35, lightRatio: 0.38,
    start: (a, b) => [lerp(-sk - 3, sk + 3, a) + chinDx * b, lerp(-2, cyb - 2, b * b * 0.5 + b * 0.5)],
    dir: (p) => { const s = p[0] - chinDx; const k = clamp(s / (sk + 3), -1, 1); return [-k * 0.35 + sway * 0.02, 1]; } });
  // 顎下の影の線
  o += line(curve(bottom.slice(2, -2)), shade(c, 0.6), 0.6, { opacity: 0.5 });
  return o;
}

// 青い剃り跡（髭の剃り跡）
function stubble(ctx) {
  const { g, G, doc } = ctx;
  if (!g.stubble) return '';
  const m = g.mouth;
  const pts = [G.P(-(G.sk - 5), -2), G.P(-(G.W * 0.82), 14), G.P(-(m.w + 4), m.v - 5), G.P(0, g.nose.len + 3, 2), G.P(m.w + 4, m.v - 5), G.P(G.W * 0.82, 14), G.P(G.sk - 5, -2), G.O(G.sk, 0), G.O(G.jw, G.jy), G.O(G.cw, G.chinY - 2), G.O(0, G.chinY), G.O(-G.cw, G.chinY - 2), G.O(-G.jw, G.jy), G.O(-G.sk, 0)];
  return el('g', { 'clip-path': ctx.headClip }, path(curve(pts, true, 0.8), mix(g.skin, '#2c3a48', 0.6), { opacity: n(g.stubble) }));
}

module.exports = { strands, hairFill, hairline, skullOuter, capPath, hairShort, hairWoman, scalpTint, sakayaki, mustache, beard, stubble };
