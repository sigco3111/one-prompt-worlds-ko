// 1人分の肖像SVGを組み立てる
'use strict';
const U = require('./util');
const F = require('./face');
const Hh = require('./hair');
const C = require('./costume');

let STYLES = null;
function styles() {
  if (!STYLES) STYLES = Object.assign({}, require('./styles_east'), require('./styles_west'));
  return STYLES;
}

// 髪の描き方（ctx.hairMode と ctx.hairOpt による）
function doHair(ctx) {
  const g = ctx.g;
  const mode = ctx.hairMode || 'short';
  const o = Object.assign({ hl: g.female ? -33 : -35, recede: g.recede, th: 3 }, ctx.hairOpt || {});
  let back = ctx.hairBack || '', front = '';
  switch (mode) {
    case 'none': break;
    case 'shaved':
      ctx.scalp = Hh.scalpTint(ctx, Object.assign({}, o, { th: 0, op: o.op || 0.22, k: 0.5 }));
      break;
    case 'sakayaki': { const r = Hh.sakayaki(ctx, o); back += r.back; front += r.front; break; }
    case 'woman': front += Hh.hairWoman(ctx, o); break;
    case 'temples': // 帽子で頭が隠れる：こめかみと生え際だけ
      front += Hh.hairShort(ctx, Object.assign({ count: 18 }, o));
      break;
    default: front += Hh.hairShort(ctx, o);
  }
  return { back, front };
}

function renderPortrait(g, opt = {}) {
  const doc = new U.Doc(g.id, opt.prefix);
  const ST = styles();
  const key = g.female && ST[g.style + 'f'] ? g.style + 'f' : g.style;
  const style = ST[key] || ST._default;
  const rng = U.makeRng(g.id + ':cos');
  // lite：容量が大きくなりすぎたときに毛の描線を減らす係数（1 が通常）
  const ctx = { doc, g, rng, hx: 100, hy: 100, S: 1, lite: opt.lite || 1 };
  ctx.G = F.geom(g);
  ctx.skinC = F.skinSet(g);
  ctx.bg = null;
  ctx.cos = {};
  // 個別調整（overrides.js）：g.ctx は描き分けの指定、g.cos は衣装の値の上書き
  if (g.ctx) Object.assign(ctx, g.ctx);
  if (style.prep) style.prep(ctx);
  if (g.ctx) Object.assign(ctx, g.ctx);
  if (g.cos) { Object.assign(ctx.cos, g.cos); if (style.fix) style.fix(ctx); }
  const lay = (style.layout && style.layout(g, rng, ctx)) || {};
  ctx.S = (lay.S || 1.16) * (g.child ? 0.94 : 1);
  ctx.hy = (lay.hy || 95) + (g.child ? 5 : 0);
  ctx.hx = (lay.hx || 100) - Math.sin(g.yaw) * 6;
  ctx.B = C.anchors(ctx);
  const T = 'translate(' + U.n(ctx.hx) + ' ' + U.n(ctx.hy) + ') scale(' + U.n2(ctx.S) + ')';
  const G = (inner) => (inner ? U.el('g', { transform: T }, inner) : '');
  const K = U.coarse;
  let out = K(() => C.background(ctx, style.bg || g.cult));
  const bgLen = out.length;
  // 髪（地肌の色を先に決める）
  const hair = U.coarse(() => doHair(ctx));
  out += G(K(() => (style.behind ? style.behind(ctx) : '')) + hair.back);
  if (style.collarBack) out += K(() => style.collarBack(ctx));
  out += G(F.drawNeck(ctx));
  const b0 = out.length;
  out += style.body ? K(() => style.body(ctx)) : '';
  if (opt.measure) { opt.measure.bgL = bgLen; opt.measure.back = b0 - bgLen; opt.measure.body = out.length - b0; }
  const M = opt.measure;
  const mark = (k, v) => { if (M) M[k] = (M[k] || 0) + v.length; return v; };
  let h = '';
  if (!ctx.noEars) h += mark('ears', K(() => F.drawEar(ctx, -1) + F.drawEar(ctx, 1)));
  h += mark('head', F.drawHeadBase(ctx));
  h += mark('stubble', Hh.stubble(ctx));
  h += mark('face', F.drawFace(ctx));
  h += mark('beard', Hh.beard(ctx) + Hh.mustache(ctx));
  h += mark('hairF', hair.front);
  if (style.hat) h += mark('hat', K(() => style.hat(ctx)));
  if (style.front) h += mark('front', K(() => style.front(ctx)));
  out += G(h);
  if (style.over) out += K(() => style.over(ctx));
  if (M) M.defs = doc.defs.join('').length;
  return doc.render(out, g.name);
}

module.exports = { renderPortrait, styles };
