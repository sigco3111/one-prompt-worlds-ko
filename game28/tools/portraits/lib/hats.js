// 被り物の共通部品（頭部ローカル座標）
'use strict';
const U = require('./util');
const { n, clamp, lerp, mix, lighten, shade, INK, INK2, curve, poly, taper, el, path, line } = U;

// 頭を一周する帯（見えている前半分）。lo/hi はそれぞれ [正面の高さ, 側面の高さ]
function band(ctx, r, lo, hi, o = {}) {
  const G = ctx.G;
  const L = G.ring(r, lo[0], lo[1], o.k || 14, o.rz);
  const H = G.ring(o.rTop || r, hi[0], hi[1], o.k || 14, o.rzTop || o.rz);
  const d = curve(L, false, 0.9) + 'L' + n(H[H.length - 1][0]) + ' ' + n(H[H.length - 1][1]) + curve(H.slice().reverse(), false, 0.9).replace(/^M[^C]*/, '') + 'Z';
  return { d, L, H };
}
// 帯の上にかぶさるドーム。ring は左→右の点列、top は頂点の高さ
function dome(ctx, ring, top, o = {}) {
  const a = ring[0], b = ring[ring.length - 1];
  const cx = (a[0] + b[0]) / 2 + (o.dx || 0);
  const w = (b[0] - a[0]) / 2;
  const sh = o.shoulder !== undefined ? o.shoulder : 0.55;
  const pts = [b, [cx + w * (o.bulge || 1.02), lerp(b[1], top, sh * 0.6)], [cx + w * 0.72 * (o.topW || 1), lerp(b[1], top, 0.9)], [cx, top], [cx - w * 0.72 * (o.topW || 1), lerp(a[1], top, 0.9)], [cx - w * (o.bulge || 1.02), lerp(a[1], top, sh * 0.6)], a];
  return curve(ring, false, 0.9) + curve(pts, false, 0.85).replace(/^M[^C]*/, '') + 'Z';
}
// 正面の中心（帽子の飾りの位置）
function front(ctx, v, z = 0) { return ctx.G.P(0, v, z); }

// 羽根飾り
function plume(ctx, base, len, ang, color, o = {}) {
  const { rng } = ctx;
  const a = (ang * Math.PI) / 180;
  const bend = o.bend || 0.25;
  const tip = [base[0] + Math.sin(a) * len, base[1] - Math.cos(a) * len];
  const mid = [lerp(base[0], tip[0], 0.5) + Math.cos(a) * len * bend, lerp(base[1], tip[1], 0.5) + Math.sin(a) * len * bend];
  const pts = [base, mid, tip];
  const w = o.w || 5;
  let s = path(taper(U.sampleLike ? pts : [base, U.qpt(base, mid, tip, 0.35), U.qpt(base, mid, tip, 0.7), tip], (t) => w * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.95))), ctx.doc.lin([[0, lighten(color, 0.3)], [1, shade(color, 0.3)]], 0, 0, 1, 1), { stroke: shade(color, 0.4), 'stroke-width': 0.4 });
  let d = '';
  for (let i = 1; i < 10; i++) {
    const t = i / 10;
    const p = U.qpt(base, mid, tip, t);
    const side = i % 2 ? 1 : -1;
    d += 'M' + n(p[0]) + ' ' + n(p[1]) + 'l' + n(side * w * 0.5 * Math.cos(a) + rng.range(-0.5, 0.5)) + ' ' + n(side * w * 0.5 * Math.sin(a) + 1.2);
  }
  s += line(d, shade(color, 0.35), 0.4, { opacity: 0.6 });
  s += line(curve([base, U.qpt(base, mid, tip, 0.5), tip]), lighten(color, 0.5), 0.45, { opacity: 0.7 });
  return s;
}

// ターバンの巻き（帯を何段か重ね、斜めのひだを入れる）
function turban(ctx, o) {
  const { doc, rng, G } = ctx;
  const c = o.color;
  const r = o.r, rows = o.rows || 4;
  let s = '';
  const vlo = o.lo, vhi = o.hi; // [正面, 側面]
  // 全体の塊
  const base = band(ctx, r, vlo, vhi, { rTop: o.rTop || r * 0.92 });
  const topD = dome(ctx, base.H, vhi[0] - (o.crown || 8), { bulge: 1.0, topW: 0.9 });
  s += path(base.d, doc.fab(c), { stroke: INK, 'stroke-width': 0.8 });
  if (o.crown !== 0) s += path(topD, doc.fab(lighten(c, 0.05)), { stroke: INK, 'stroke-width': 0.8 });
  // 巻きの段
  const fold = shade(c, 0.35), hl = lighten(c, 0.5);
  for (let i = 1; i < rows; i++) {
    const t = i / rows;
    const sk = (o.slant || 0.4) * (i % 2 ? 1 : -1);
    const pts = G.ring(lerp(r, o.rTop || r * 0.92, t), lerp(vlo[0], vhi[0], t) + sk * 3, lerp(vlo[1], vhi[1], t) - sk * 3, 12);
    s += line(curve(pts), fold, 1.1, { opacity: 0.5 });
    s += line(curve(pts.map((q) => [q[0] - 0.6, q[1] - 1.2])), hl, 0.6, { opacity: 0.35 });
  }
  // 斜めのひだ
  let d = '';
  for (let i = 0; i < (o.creases || 9); i++) {
    const t = (i + 0.5) / (o.creases || 9);
    const L = base.L[Math.round(t * (base.L.length - 1))], H = base.H[Math.round(clamp(t + 0.12, 0, 1) * (base.H.length - 1))];
    d += 'M' + n(L[0]) + ' ' + n(L[1] - 1) + 'Q' + n(lerp(L[0], H[0], 0.5) + 2) + ' ' + n(lerp(L[1], H[1], 0.5)) + ' ' + n(H[0]) + ' ' + n(H[1] + 1);
  }
  s += line(d, fold, 0.7, { opacity: 0.35 });
  return { s, base, topD };
}

// 顎ひも
function chinCord(ctx, from, to, color, w = 0.8) {
  return line(curve([from, [lerp(from[0], to[0], 0.4) + 2, lerp(from[1], to[1], 0.6)], to]), color, w, { opacity: 0.85 });
}

module.exports = { band, dome, front, plume, turban, chinCord };
