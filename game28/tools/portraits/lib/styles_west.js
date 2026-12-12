// 様式：オスマン・サファヴィー・マグリブ・ジョージア・インド・ソンガイ・ヨーロッパ・ロシア
'use strict';
const U = require('./util');
const { n, clamp, lerp, mix, lighten, shade, INK, INK2, curve, poly, taper, el, path, line } = U;
const C = require('./costume');
const Hh = require('./hats');

// ================= 共通：ターバン =================
// kind: 'round'（大きな丸いターバン）, 'cyl'（筒形・上が広い）, 'cap'（帽子の頂が出る）, 'qizil'（赤い心棒）, 'flat'（デカンの平たい形）, 'mughal'（傾いた形）, 'rajput', 'wrap'（小さめ）
function wrapTurban(ctx, o) {
  const { G, doc, rng } = ctx;
  const sk = G.sk, cr = G.crown;
  const c = o.color || '#eee8da';
  let s = '';
  const top = o.top || '#a8302a';
  if (o.kind === 'qizil' || o.kind === 'cap') {
    // 中の帽子（赤い頂）
    const h = o.kind === 'qizil' ? 18 : 22;
    s += path(curve([[-sk * 0.55, cr + 4], [-sk * 0.5, cr - h * 0.6], [-sk * 0.2, cr - h], [sk * 0.2, cr - h], [sk * 0.5, cr - h * 0.6], [sk * 0.55, cr + 4]], false) + 'Z', doc.fab(top), { stroke: INK, 'stroke-width': 0.7 });
    if (o.kind === 'qizil') {
      s += path(poly([[-2.2, cr - h + 1], [-1.6, cr - h - 30], [1.6, cr - h - 30], [2.2, cr - h + 1]], true), doc.fab(top), { stroke: INK, 'stroke-width': 0.6 });
      s += el('ellipse', { cx: 0, cy: cr - h - 30, rx: 1.8, ry: 1, fill: lighten(top, 0.2), stroke: INK, 'stroke-width': 0.4 });
    } else {
      for (const k of [-0.25, 0.25]) s += line(curve([[k * sk * 1.6, cr + 2], [k * sk * 0.9, cr - h * 0.7], [0, cr - h]]), shade(top, 0.4), 0.7, { opacity: 0.6 });
    }
  }
  let r = sk + (o.r || 8), rTop = o.rTop || r * 0.9, lo = o.lo || [-34, -20], hi = o.hi || [cr + 2, cr + 6];
  if (o.kind === 'round') { r = sk + (o.r || 14); rTop = r * 0.78; hi = [cr - 6, cr]; }
  if (o.kind === 'cyl') { rTop = r * 1.12; hi = [cr - 22, cr - 20]; }
  if (o.kind === 'flat') { r = sk + 16; rTop = r * 1.02; lo = [-32, -22]; hi = [cr + 6, cr + 4]; }
  if (o.kind === 'mughal' || o.kind === 'rajput') { r = sk + 6; rTop = r * 0.94; lo = [-34, -24]; hi = [cr - 2, cr + 6]; }
  let t = null;
  if (o.kind === 'round') {
    // 玉ねぎ形の大きなターバン：額にそって巻き始め、上でふくらみ、頂に赤い帽子がのぞく
    const H = o.h || 40;
    const ring = G.ring(sk + 2.5, -34, -18, 16);
    const top = cr - H;
    const d = Hh.dome(ctx, ring, top, { bulge: 1.5, topW: 1.15, shoulder: 0.75 });
    s += path(d, doc.rad([[0, lighten(c, 0.35)], [0.55, c], [1, shade(c, 0.3)]], 0.38, 0.3, 0.8), { stroke: INK, 'stroke-width': 0.8 });
    // 斜めの巻き目（左下から右上へ）
    const w0 = ring[ring.length - 1][0] - ring[0][0];
    let ln = '', lh = '';
    for (let i = 0; i < 7; i++) {
      const tt = (i + 0.6) / 7.5, y = lerp(-30, top + 8, tt);
      const ww = w0 * 0.5 * (1 + 0.5 * Math.sin(Math.PI * Math.min(1, tt * 1.15))) * (tt > 0.8 ? 1 - (tt - 0.8) * 2.2 : 1);
      const sl = 7 + tt * 3;
      ln += 'M' + n(-ww) + ' ' + n(y + sl) + 'Q' + n(G.sinY * 6) + ' ' + n(y + sl * 0.15 + 3) + ' ' + n(ww) + ' ' + n(y - sl);
      lh += 'M' + n(-ww + 1) + ' ' + n(y + sl - 1.6) + 'Q' + n(G.sinY * 6) + ' ' + n(y + sl * 0.15 + 1.2) + ' ' + n(ww - 1) + ' ' + n(y - sl - 1.6);
    }
    s += line(ln, shade(c, 0.32), 1.1, { opacity: 0.45 }) + line(lh, '#ffffff', 0.7, { opacity: 0.4 });
    if (o.redTop) s += path(Hh.dome(ctx, G.ring(w0 * 0.16, top + 5, top + 5, 8), top - 3, { bulge: 1.05 }), doc.fab('#a8302a'), { stroke: INK, 'stroke-width': 0.6 });
  } else {
    t = Hh.turban(ctx, { color: c, r, rTop, lo, hi, rows: o.rows || 5, crown: o.kind === 'cyl' || o.kind === 'flat' ? 2 : (o.crownH !== undefined ? o.crownH : 9), slant: o.slant || 0.5, creases: 10 });
    s += t.s;
  }
  if (o.pattern && t) s += path(t.base.d, o.pattern, { opacity: 0.45 });
  // 布の端（ラージプート・ムガルの尾）
  if (o.kind === 'mughal' || o.kind === 'rajput') {
    const sd = o.kind === 'rajput' ? -1 : 1;
    s += path(curve([[sd * r * 0.2, cr + 2], [sd * r * 0.6, cr - 8], [sd * r * 0.95, cr - 4], [sd * r * 0.8, cr + 6]], true), doc.fab(c), { stroke: INK, 'stroke-width': 0.7 });
  }
  // 飾り（宝石と羽根）
  if (o.jewel) {
    const f = o.kind === 'round' ? Hh.front(ctx, -46, 10) : Hh.front(ctx, lerp(lo[0], hi[0], 0.45), 4);
    const jx = f[0] + (o.jewelDx || 0);
    if (o.plume) s += Hh.plume(ctx, [jx + 1, f[1] - 4], o.plumeLen || 26, o.plumeAng !== undefined ? o.plumeAng : 14, o.plumeC || '#2a2a2a', { w: 4.5, bend: 0.3 });
    s += C.jewel(ctx, jx, f[1], 2.8, o.jewel);
    s += line('M' + n(jx) + ' ' + n(f[1] + 3) + 'l0 4', '#c9a24a', 1.2);
    s += el('circle', { cx: jx, cy: f[1] + 7.5, r: 1.2, fill: '#efe6d0' });
  }
  return s;
}

// ================= オスマン =================
function kaftan(ctx) {
  const { B, doc } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx, { shW: B.shW + 4 });
  let s = cloth(ctx, t.d, o.inner, o.innerPat);
  // 内側の長衣（ボタンの列）
  s += C.buttons(ctx, B.bx + B.turn * 5, B.ny + 2, B.bx + B.turn * 8, B.ny + 70, 9, '#c9a24a');
  let fr = '';
  for (let i = 0; i < 7; i++) { const y = B.ny + 4 + i * 9; fr += 'M' + n(B.bx + B.turn * 5 - 7) + ' ' + n(y) + 'h14'; }
  s += line(fr, shade(o.inner, 0.45), 1.1, { opacity: 0.55 });
  // 外の長衣（前が開く）
  for (const sd of [-1, 1]) {
    const pts = [[B.bx + sd * (B.nwA + 4), B.ny - 8], [B.bx + sd * (B.nwA + 22), B.ny - 3], [sd < 0 ? -14 : 214, B.shY + 12], [sd < 0 ? -14 : 214, 252], [B.bx + sd * 30 + B.turn * 6, 252], [B.bx + sd * 17 + B.turn * 5, B.ny + 30]];
    const d = curve(pts, true, 0.6);
    s += path(d, doc.fab(o.outer), { stroke: INK, 'stroke-width': 0.8 });
    if (o.pat) s += path(d, o.pat, { opacity: 0.55 });
    if (o.fur) s += C.fur(ctx, [[B.bx + sd * (B.nwA + 8), B.ny - 10], [B.bx + sd * (B.nwA + 14), B.ny + 10], [B.bx + sd * 22 + B.turn * 5, B.ny + 40], [B.bx + sd * 30 + B.turn * 6, 252]], o.furW || 13, o.furC);
  }
  if (o.fur) s += C.fur(ctx, [[B.bx - B.nwA - 10, B.ny - 8], [B.bx, B.ny - 15], [B.bx + B.nwA + 10, B.ny - 8]], 8, o.furC, { n: 16 });
  s += C.headShadow(ctx, 0.3);
  return s;
}
function cloth(ctx, d, c, pat) { return C.cloth(ctx, d, c, { pattern: pat, patOp: 0.55 }); }
const OT_COLORS = ['#7a1e22', '#1e4a3a', '#2a3a6a', '#8a6a2a', '#5a2a4a', '#3a5a2a'];
const OT = {
  layout(g, r, ctx) { const k = ctx.cos.turban; return k === 'round' ? { S: 0.96, hy: 124 } : k === 'cyl' ? { S: 1.0, hy: 120 } : { S: 1.04, hy: 114 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos;
    const sultan = g.role === 'R' || g.role === 'H' || g.id === 'murad3' || g.id.startsWith('_gen');
    const pasha = /pasha|sokollu|piyale|semizali|lalamustafa|ozdemir/.test(g.id);
    o.turban = sultan ? 'round' : pasha ? 'cyl' : rng.pick(['cap', 'cap', 'wrap']);
    o.outer = rng.pick(OT_COLORS); o.inner = rng.pick(['#c8b48a', '#e0d6c0', '#8a3a2a', '#3a4a5a']);
    o.pat = C.pattern(ctx, rng.pick(['cintamani', 'ogee', 'flower']), '#d8b45a', null, rng.pick([14, 16, 18]));
    o.innerPat = rng.chance(0.4) ? C.pattern(ctx, 'stripe', shade(o.inner, 0.2), null, 6) : null;
    o.fur = sultan || pasha || rng.chance(0.3);
    o.furC = rng.pick(['#5a3e28', '#4a3424', '#6e5034']);
    ctx.hairMode = 'none';
  },
  body: kaftan,
  hat(ctx) {
    const o = ctx.cos;
    if (o.turban === 'round') return wrapTurban(ctx, { kind: 'round', h: 42, redTop: true, jewel: '#2a7a4a', plume: true, plumeC: '#1e1c1a', plumeLen: 30, plumeAng: 16, jewelDx: 3 });
    if (o.turban === 'cyl') return wrapTurban(ctx, { kind: 'cyl', r: 6, rows: 6, slant: 0.8 });
    if (o.turban === 'cap') return wrapTurban(ctx, { kind: 'cap', r: 9, rows: 4, top: '#a8302a' });
    return wrapTurban(ctx, { kind: 'wrap', r: 7, rows: 4, crownH: 6 });
  },
};

// ================= サファヴィー =================
function qaba(ctx) {
  const { B, doc } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx);
  let s = cloth(ctx, t.d, o.robe, o.pat);
  // 打ち合わせ（右へ曲がる縁）
  const op = [[B.bx - B.nwA * 0.6, B.ny - 10], [B.bx + 6, B.ny + 10], [B.bx + 22, B.ny + 26], [B.bx + 34, B.ny + 62], [B.bx + 36, 252]];
  s += line(curve(op), o.trim, 4, { 'stroke-linecap': 'butt' }) + line(curve(op.map((q) => [q[0] + 2.2, q[1]])), INK, 0.5, { opacity: 0.5 });
  s += line(curve([[B.bx - B.nwA - 3, B.ny - 12], [B.bx, B.ny - 7], [B.bx + B.nwA + 3, B.ny - 12]]), o.trim, 3.5);
  if (o.over) for (const sd of [-1, 1]) s += path(curve([[B.bx + sd * (B.nwA + 6), B.ny - 6], [B.bx + sd * 50, B.ny + 2], [sd < 0 ? -14 : 214, B.shY + 18], [sd < 0 ? -14 : 214, 252], [B.bx + sd * 44, 252], [B.bx + sd * (B.nwA + 12), B.ny + 30]], true, 0.6), doc.fab(o.over), { stroke: INK, 'stroke-width': 0.8 });
  s += C.headShadow(ctx, 0.3);
  return s;
}
const PE = {
  layout() { return { S: 1.02, hy: 120 }; },
  prep(ctx) {
    const { rng } = ctx;
    const o = ctx.cos;
    o.robe = rng.pick(['#2a4a7a', '#c87a2a', '#3a6a3a', '#8a2a3a', '#6a3a6a']);
    o.trim = rng.pick(['#c9a24a', '#e8dcc0', '#2a2a3a']);
    o.pat = C.pattern(ctx, rng.pick(['flower', 'ogee']), lighten(o.robe, 0.35), null, 12);
    o.over = rng.chance(0.5) ? rng.pick(['#5a3a2a', '#2a3a2a', '#c8a050']) : null;
    ctx.hairMode = 'none';
  },
  body: qaba,
  hat(ctx) { return wrapTurban(ctx, { kind: 'qizil', r: 9, rows: 4, top: '#b0281e', color: ctx.rng.pick(['#eee8da', '#e8dcc0']) }); },
};
const PEF = {
  layout() { return { S: 1.1, hy: 102 }; },
  bg: 'pe',
  prep(ctx) {
    const { rng } = ctx;
    const o = ctx.cos;
    o.robe = rng.pick(['#8a2a3a', '#2a4a7a', '#3a6a4a', '#c87a2a']);
    o.trim = '#c9a24a';
    o.pat = C.pattern(ctx, 'flower', lighten(o.robe, 0.35), null, 10);
    ctx.noEars = true;
    ctx.hairMode = 'woman'; ctx.hairOpt = { hl: -30 };
  },
  behind(ctx) { return veilBack(ctx, '#f2eee4', 0.95) + locks(ctx); },
  body(ctx) { let s = qaba(ctx); s += C.pearls(ctx, C.sampleCurve([[ctx.B.bx - 18, ctx.B.ny - 4], [ctx.B.bx, ctx.B.ny + 16], [ctx.B.bx + 18, ctx.B.ny - 4]], 6), { r: 1.2 }); return s; },
  hat(ctx) {
    const { G, doc } = ctx;
    let s = veilFront(ctx, '#f2eee4', 0.92);
    const b = Hh.band(ctx, G.sk + 1, [-31, -22], [-35, -26]);
    s += path(b.d, doc.metal('#c9a24a'), { stroke: INK, 'stroke-width': 0.5 });
    const f = Hh.front(ctx, -33, 3);
    s += C.jewel(ctx, f[0], f[1], 2.6, '#b8302a');
    s += Hh.plume(ctx, [f[0], f[1] - 4], 16, 6, '#1e1c1a', { w: 3 });
    return s;
  },
};
// ヴェール（頭から肩へ）
function veilBack(ctx, c, op = 1) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const d = curve([[0, cr - 6], [sk + 6, cr + 6], [sk + 12, -20], [sk + 16, 30], [sk + 34, 100], [-sk - 34, 100], [-sk - 16, 30], [-sk - 12, -20], [-sk - 6, cr + 6]], true, 0.85);
  return path(d, doc.lin([[0, lighten(c, 0.2)], [0.6, c], [1, shade(c, 0.3)]], 0, 0, 1, 1), { stroke: INK, 'stroke-width': 0.7, 'fill-opacity': op });
}
function veilFront(ctx, c, op = 0.9, edge) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const d = curve([[0, cr - 6], [sk * 0.8, cr - 2], [sk + 7, -30], [sk + 9, 0], [sk + 4, 4], [sk - 1, -26], [sk * 0.55, -36], [0, -38], [-sk * 0.55, -36], [-sk + 1, -26], [-sk - 4, 4], [-sk - 9, 0], [-sk - 7, -30], [-sk * 0.8, cr - 2]], true, 0.85);
  let s = path(d, doc.lin([[0, lighten(c, 0.25)], [0.6, c], [1, shade(c, 0.3)]], 0, 0, 1, 1), { stroke: INK, 'stroke-width': 0.7, 'fill-opacity': op });
  if (edge) s += line(curve([[-sk - 4, 4], [-sk + 1, -26], [-sk * 0.55, -36], [0, -38], [sk * 0.55, -36], [sk - 1, -26], [sk + 4, 4]]), edge, 1.6, { opacity: 0.9 });
  s += line(curve([[-sk * 0.6, cr + 4], [-sk - 4, -20], [-sk - 6, 0]]), shade(c, 0.35), 0.9, { opacity: 0.4 });
  s += line(curve([[sk * 0.6, cr + 4], [sk + 4, -20], [sk + 6, 0]]), shade(c, 0.35), 0.9, { opacity: 0.45 });
  return s;
}
function locks(ctx) { // 頬にかかる巻き毛
  const { G, g } = ctx;
  let s = '';
  for (const sd of [-1, 1]) s += path(taper([[sd * (G.sk - 3), -14], [sd * (G.sk - 1), 6], [sd * (G.sk - 3), 22], [sd * (G.sk + 1), 36]], (t) => 4 * (1 - t * 0.6)), g.hairC, { stroke: '#0a0806', 'stroke-width': 0.4 });
  return s;
}

// ================= マグリブ・ジョージア =================
const AR = {
  layout() { return { S: 1.06, hy: 112 }; },
  prep(ctx) {
    const { rng } = ctx;
    const o = ctx.cos;
    o.robe = rng.pick(['#3a5a3a', '#7a2a22', '#2a3a5a', '#c8b48a']);
    o.burnous = rng.pick(['#ece4d2', '#e2d6bc', '#d8ccb0']);
    ctx.hairMode = 'none';
  },
  behind(ctx) { // 頭巾（フード）を背中に
    const { G, doc } = ctx;
    const c = ctx.cos.burnous;
    return path(curve([[-G.sk - 10, -10], [-G.sk - 16, 40], [-G.sk - 10, 90], [G.sk + 10, 90], [G.sk + 16, 40], [G.sk + 10, -10], [0, -20]], true), doc.fab(shade(c, 0.1)), { stroke: INK, 'stroke-width': 0.7 });
  },
  body(ctx) {
    const { B, doc } = ctx;
    const o = ctx.cos;
    const t = C.torso(ctx);
    let s = cloth(ctx, t.d, o.robe);
    s += line(poly([[B.bx + B.turn * 4, B.ny - 4], [B.bx + B.turn * 6, 252]]), shade(o.robe, 0.5), 1);
    s += C.buttons(ctx, B.bx + B.turn * 4, B.ny + 2, B.bx + B.turn * 6, B.ny + 60, 7, shade(o.robe, 0.3));
    for (const sd of [-1, 1]) {
      const d = curve([[B.bx + sd * (B.nwA + 2), B.ny - 12], [B.bx + sd * (B.nwA + 22), B.ny - 6], [sd < 0 ? -14 : 214, B.shY + 8], [sd < 0 ? -14 : 214, 252], [B.bx + sd * 26, 252], [B.bx + sd * (B.nwA + 4), B.ny + 24]], true, 0.6);
      s += path(d, doc.fab(o.burnous), { stroke: INK, 'stroke-width': 0.8 });
      s += line(curve([[B.bx + sd * 40, B.ny + 10], [B.bx + sd * 46, B.ny + 60], [B.bx + sd * 44, 252]]), shade(o.burnous, 0.4), 1.4, { opacity: 0.35 });
    }
    s += C.headShadow(ctx, 0.3);
    return s;
  },
  hat(ctx) { return wrapTurban(ctx, { kind: 'wrap', r: 9, rows: 5, crownH: 8, color: ctx.rng.pick(['#f2ede2', '#e8e0cc']) }); },
};
const KA = {
  layout() { return { S: 1.08, hy: 108 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos;
    o.robe = rng.pick(['#6a1e22', '#2a3a5a', '#3a2a2a']);
    o.turban = g.id === 'david_k';
    o.crown = rng.pick(['#7a1e22', '#2a3a2a']);
    o.fur = '#4a3424';
    ctx.hairMode = 'none';
  },
  body(ctx) {
    const { B, doc } = ctx;
    const o = ctx.cos;
    const t = C.torso(ctx);
    let s = cloth(ctx, t.d, o.robe);
    // 胸の飾り紐
    let fr = '';
    for (let i = 0; i < 6; i++) { const y = B.ny + 8 + i * 9; fr += 'M' + n(B.bx - 14) + ' ' + n(y) + 'h28'; }
    s += line(fr, '#c9a24a', 1.6);
    s += C.buttons(ctx, B.bx - 14, B.ny + 8, B.bx - 14, B.ny + 53, 6, '#c9a24a') + C.buttons(ctx, B.bx + 14, B.ny + 8, B.bx + 14, B.ny + 53, 6, '#c9a24a');
    s += line(curve([[B.bx - B.nwA - 3, B.ny - 12], [B.bx, B.ny - 7], [B.bx + B.nwA + 3, B.ny - 12]]), shade(o.robe, 0.3), 5);
    s += C.headShadow(ctx, 0.3);
    return s;
  },
  hat(ctx) {
    if (ctx.cos.turban) return wrapTurban(ctx, { kind: 'cap', r: 8, rows: 4, top: '#2a5a3a' });
    const { G, doc } = ctx;
    const sk = G.sk, cr = G.crown;
    const b = Hh.band(ctx, sk + 3, [-35, -24], [-46, -38], { rTop: sk * 0.9 });
    let s = path(Hh.dome(ctx, b.H, cr - 12, { bulge: 0.98, topW: 0.9 }), doc.fab(ctx.cos.crown), { stroke: INK, 'stroke-width': 0.8 });
    const ring = G.ring(sk + 6, -34, -24, 16), rt = G.ring(sk + 6, -47, -37, 16);
    s += C.fur(ctx, ring.map((q, i) => [(q[0] + rt[i][0]) / 2, (q[1] + rt[i][1]) / 2]), 12, ctx.cos.fur, { n: 55 });
    const f = Hh.front(ctx, -42, 6);
    s += C.jewel(ctx, f[0], f[1], 2.6, '#b8302a');
    return s;
  },
};

// ================= インド =================
function jama(ctx) {
  const { B, doc, g } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx);
  let s = '';
  // 薄い布：下の肌を少し透かす
  s += path(t.d, doc.fab(g.skin), { stroke: INK, 'stroke-width': 0.8 });
  s += path(t.d, doc.fab(o.robe), { 'fill-opacity': o.sheer ? 0.82 : 1 });
  if (o.pat) s += path(t.d, o.pat, { opacity: 0.45 });
  s += path(t.d, doc.lin([[0, '#1a0f08', 0], [0.55, '#1a0f08', 0], [1, '#1a0f08', 0.3]], 0, 0, 1, 0.1));
  // 胸の打ち合わせ（ムスリムは見る人の左、ヒンドゥーは右へ結ぶ）
  const sd = o.tieRight ? 1 : -1;
  const op = [[B.bx - sd * B.nwA * 0.5, B.ny - 9], [B.bx + sd * 8, B.ny + 14], [B.bx + sd * 30, B.ny + 30], [B.bx + sd * 52, B.ny + 34]];
  s += line(curve(op), shade(o.robe, 0.35), 1.6, { opacity: 0.8 }) + line(curve(op.map((q) => [q[0] + sd * 1.5, q[1] - 1.5])), lighten(o.robe, 0.5), 0.6, { opacity: 0.6 });
  // 結び紐
  const k = op[3];
  s += line('M' + n(k[0]) + ' ' + n(k[1]) + 'l' + n(sd * 3) + ' 10M' + n(k[0]) + ' ' + n(k[1]) + 'l' + n(sd * 7) + ' 8', shade(o.robe, 0.3), 1.1);
  s += line(curve([[B.bx - B.nwA - 2, B.ny - 12], [B.bx, B.ny - 6], [B.bx + B.nwA + 2, B.ny - 12]]), shade(o.robe, 0.25), 2);
  // 真珠の首飾り
  const nk = (dy, w) => C.sampleCurve([[B.bx - B.nwA - 4, B.ny - 6], [B.bx - w, B.ny + dy * 0.7], [B.bx + B.turn * 4, B.ny + dy], [B.bx + w, B.ny + dy * 0.7], [B.bx + B.nwA + 4, B.ny - 6]], 5);
  s += C.pearls(ctx, nk(o.neck1 || 26, 18), { r: 1.2 });
  if (o.neck2) s += C.pearls(ctx, nk(o.neck2, 24), { r: 1.25 }) + C.jewel(ctx, B.bx + B.turn * 4, B.ny + o.neck2 + 3, 3, '#2a7a4a');
  s += C.headShadow(ctx, 0.3);
  return s;
}
const IN_ROBES = ['#ece6d6', '#d8902a', '#a8b888', '#d89a9a', '#c8a050', '#e6d6b0', '#6a8a9a'];
const INMU = {
  layout(g, r, ctx) { return ctx.cos.turban === 'flat' ? { S: 1.06, hy: 110 } : { S: 1.1, hy: 106 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos;
    o.turban = /bijapur|golconda|ahmadnagar/.test(g.fac) ? 'flat' : 'mughal';
    o.robe = rng.pick(IN_ROBES); o.sheer = o.robe === '#ece6d6' || o.robe === '#e6d6b0';
    o.pat = o.sheer ? null : (rng.chance(0.5) ? C.pattern(ctx, 'flower', lighten(o.robe, 0.4), null, 9) : null);
    o.tieRight = false;
    o.turbanC = rng.pick(['#ece6d6', '#d8b45a', '#c86a3a', '#e8d8b0', '#a83a3a']);
    o.royal = g.role === 'R' || g.role === 'H' || g.role === 'G';
    o.neck2 = o.royal ? 40 : 0;
    ctx.hairMode = 'none';
  },
  body: jama,
  hat(ctx) {
    const o = ctx.cos;
    return wrapTurban(ctx, { kind: o.turban, color: o.turbanC, rows: o.turban === 'flat' ? 6 : 5, slant: 0.7,
      jewel: o.royal ? '#2a7a4a' : (ctx.rng.chance(0.4) ? '#b8302a' : null), plume: o.royal, plumeC: '#e8e4dc', plumeLen: 24, plumeAng: 18, jewelDx: 6,
      pattern: ctx.rng.chance(0.4) ? C.pattern(ctx, 'stripe', shade(o.turbanC, 0.25), null, 5, 40) : null });
  },
};
const INHI = {
  layout(g, r, ctx) { return ctx.cos.kulavi ? { S: 1.0, hy: 118 } : { S: 1.1, hy: 106 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos;
    o.kulavi = g.fac === 'vijayanagara';
    o.robe = o.kulavi ? rng.pick(['#ece6d6', '#e6d6b0']) : rng.pick(IN_ROBES);
    o.sheer = !o.kulavi && (o.robe === '#ece6d6' || o.robe === '#e6d6b0');
    o.tieRight = true;
    o.turbanC = rng.pick(['#d8902a', '#c83a2a', '#e0c040', '#4a7a3a', '#d86a8a']);
    o.royal = g.role === 'R' || g.role === 'H' || g.role === 'G';
    o.neck2 = 38;
    ctx.hairMode = 'none';
  },
  body: jama,
  hat(ctx) {
    const o = ctx.cos;
    const { G, doc } = ctx;
    let s = '';
    if (o.kulavi) { // 高い円錐の帽子
      const sk = G.sk, cr = G.crown;
      const b = Hh.band(ctx, sk + 2, [-35, -24], [-41, -32]);
      const tip = [sk * 0.2, cr - 52];
      const d = curve([b.H[0], [-sk * 0.85, cr - 6], [-sk * 0.35, cr - 34], tip, [sk * 0.55, cr - 30], [sk * 0.9, cr - 6], b.H[b.H.length - 1]], false, 0.8) + 'Z';
      s += path(d, doc.fab('#d8b45a'), { stroke: INK, 'stroke-width': 0.8 }) + path(d, C.pattern(ctx, 'diamond', '#8a6a2a', null, 7), { opacity: 0.5 });
      s += path(b.d, doc.metal('#c9a24a'), { stroke: INK, 'stroke-width': 0.6 });
      const f = Hh.front(ctx, -38, 4);
      s += C.jewel(ctx, f[0], f[1], 2.4, '#b8302a');
    } else {
      s += wrapTurban(ctx, { kind: 'rajput', color: o.turbanC, rows: 6, slant: 0.9, jewel: o.royal ? '#e8e2d4' : null, plume: o.royal, plumeC: '#e8e4dc', plumeLen: 20, jewelDx: -6, pattern: C.pattern(ctx, 'stripe', shade(o.turbanC, 0.3), null, 5, -35) });
    }
    // ティラカ（額の印）
    const a = G.P(0, -24), b2 = G.P(0, -15);
    s += line('M' + n(a[0]) + ' ' + n(a[1]) + 'L' + n(b2[0]) + ' ' + n(b2[1]), '#c8302a', 1.4, { opacity: 0.85 });
    // 耳飾り
    for (const sd of [-1, 1]) {
      const x = sd * (G.sk * G.cosY + 1) - 3 * G.sinY, y = ctx.g.earBot;
      s += el('circle', { cx: x, cy: y + 1.5, r: 2.2, fill: 'none', stroke: doc.metal('#d8b45a'), 'stroke-width': 0.9 }) + el('circle', { cx: x, cy: y + 4, r: 1.3, fill: '#efe6d0' });
    }
    return s;
  },
};
const INMUF = {
  layout() { return { S: 1.12, hy: 100 }; },
  bg: 'inm',
  prep(ctx) {
    const { rng } = ctx;
    const o = ctx.cos;
    o.robe = rng.pick(['#3a6a4a', '#8a2a3a', '#c8902a', '#4a4a7a']);
    o.pat = C.pattern(ctx, 'flower', '#d8b45a', null, 9);
    o.veil = rng.pick(['#f2eee4', '#f0d8d0', '#e8e0c8']);
    o.neck1 = 22; o.neck2 = 34;
    ctx.hairMode = 'woman'; ctx.hairOpt = { hl: -30 };
  },
  behind(ctx) { return veilBack(ctx, ctx.cos.veil, 0.75); },
  body: jama,
  hat(ctx) {
    const { G, doc } = ctx;
    let s = veilFront(ctx, ctx.cos.veil, 0.6, '#c9a24a');
    const f = G.P(0, -30);
    s += line('M' + n(f[0]) + ' ' + n(f[1] - 8) + 'L' + n(f[0]) + ' ' + n(f[1]), '#c9a24a', 0.8) + C.jewel(ctx, f[0], f[1] + 1.5, 1.8, '#b8302a');
    for (const sd of [-1, 1]) { const x = sd * (G.sk * G.cosY + 1) - 3 * G.sinY; s += el('circle', { cx: x, cy: ctx.g.earBot + 4, r: 2.4, fill: ctx.doc.rad([[0, '#fffdf6'], [1, '#b8ae9a']]) }); }
    return s;
  },
};

// ================= ソンガイ =================
const AF = {
  layout() { return { S: 1.04, hy: 114 }; },
  prep(ctx) {
    const { rng } = ctx;
    const o = ctx.cos;
    o.robe = rng.pick(['#ece6d8', '#2a3a6a', '#3a3a5a']);
    o.embro = o.robe === '#ece6d8' ? '#6a5a3a' : '#e8dcc0';
    ctx.hairMode = 'none';
  },
  body(ctx) {
    const { B, doc } = ctx;
    const o = ctx.cos;
    const t = C.torso(ctx, { shW: B.shW + 8 });
    let s = cloth(ctx, t.d, o.robe);
    // 胸の刺繍（渦と四角）
    const cx = B.bx + 14 + B.turn * 5, cy = B.ny + 34;
    s += path(poly([[cx - 12, cy - 16], [cx + 12, cy - 16], [cx + 12, cy + 18], [cx - 12, cy + 18]], true), 'none', { stroke: o.embro, 'stroke-width': 1.2 });
    s += line(curve([[cx, cy], [cx + 5, cy - 3], [cx + 4, cy + 5], [cx - 5, cy + 4], [cx - 6, cy - 7], [cx + 8, cy - 9]]), o.embro, 1.1);
    s += line(curve([[B.bx - B.nwA - 4, B.ny - 10], [B.bx, B.ny + 6], [B.bx + B.nwA + 4, B.ny - 10]]), o.embro, 1.4);
    s += C.autoFolds(ctx, o.robe, 5, [6, 194, B.shY + 14]);
    s += C.headShadow(ctx, 0.3);
    return s;
  },
  hat(ctx) {
    const { G, doc } = ctx;
    let s = wrapTurban(ctx, { kind: 'wrap', r: 11, rows: 6, crownH: 12, color: '#efeae0' });
    // 首に回る布
    s += path(curve([G.O(-G.jw - 3, G.jy - 4), G.O(-G.cw * 1.4, G.chinY + 6), [G.dd(G.chinY) * G.sinY, G.chinY + 10], G.O(G.cw * 1.4, G.chinY + 6), G.O(G.jw + 3, G.jy - 4), G.O(G.jw + 8, G.jy + 14), [0, G.chinY + 22], G.O(-G.jw - 8, G.jy + 14)], true), doc.fab('#e8e2d6'), { stroke: INK, 'stroke-width': 0.7 });
    return s;
  },
};

// ================= ヨーロッパ =================
// 胴衣（ダブレット）＋立ち襟＋ボタン、上に長衣や毛皮の襟
function doublet(ctx) {
  const { B, doc, rng } = ctx;
  const o = ctx.cos;
  const neck = [[B.bx - B.nwA - 0.5, B.ny - 13], [B.bx - B.nwA * 0.4, B.ny - 9], [B.bx + B.turn * 3, B.ny - 8], [B.bx + B.nwA * 0.4, B.ny - 9], [B.bx + B.nwA + 0.5, B.ny - 13]];
  const t = C.torso(ctx, { neck });
  let s = C.cloth(ctx, t.d, o.color, { pattern: o.pat, patOp: 0.4 });
  // 前の合わせとボタン
  const fx0 = B.bx + B.turn * 4, fx1 = B.bx + B.turn * 9;
  s += line(poly([[fx0, B.ny - 8], [fx1, 252]]), shade(o.color, 0.6), 0.9);
  if (o.guards) for (const sd of [-1, 1]) s += line(poly([[fx0 + sd * 5, B.ny - 6], [fx1 + sd * 7, 252]]), o.guards, 1.6, { opacity: 0.9 });
  s += C.buttons(ctx, fx0 + 1.5, B.ny - 2, fx1 + 1.5, 246, 10, o.btn || '#c9a24a');
  // 肩の飾り（ウィング）
  for (const sd of [-1, 1]) {
    const x = B.bx + sd * B.shW * 0.82;
    s += path(curve([[x - sd * 14, B.shY - 3], [x + sd * 2, B.shY - 7], [x + sd * 13, B.shY + 2], [x + sd * 11, B.shY + 10], [x - sd * 10, B.shY + 4]], true), doc.fab(shade(o.color, 0.05)), { stroke: INK, 'stroke-width': 0.6 });
    let sl = '';
    for (let i = -2; i <= 2; i++) sl += 'M' + n(x + i * 4) + ' ' + n(B.shY - 4 + Math.abs(i) * 0.8) + 'l' + n(sd * 1.5) + ' 9';
    s += line(sl, o.guards || lighten(o.color, 0.3), 0.9, { opacity: 0.7 });
  }
  // 長衣と毛皮の襟
  if (o.gown) {
    for (const sd of [-1, 1]) {
      const pts = [[B.bx + sd * (B.nwA + 9), B.ny - 7], [B.bx + sd * (B.nwA + 26), B.ny - 2], [sd < 0 ? -14 : 214, B.shY + 8], [sd < 0 ? -14 : 214, 252], [B.bx + sd * 40 + B.turn * 6, 252], [B.bx + sd * (B.nwA + 16), B.ny + 30]];
      s += path(curve(pts, true, 0.6), doc.fab(o.gown), { stroke: INK, 'stroke-width': 0.8 });
      if (o.furC) s += C.fur(ctx, [[B.bx + sd * (B.nwA + 8), B.ny - 9], [B.bx + sd * (B.nwA + 18), B.ny + 6], [B.bx + sd * (B.nwA + 24), B.ny + 50], [B.bx + sd * 44 + B.turn * 6, 252]], o.furW || 16, o.furC);
    }
  }
  // 立ち襟
  const col = neck.map((q) => [q[0], q[1] - 4.5]);
  s += path(curve(neck, false) + curve(col.slice().reverse(), false).replace(/^M/, 'L') + 'Z', doc.fab(o.color), { stroke: INK, 'stroke-width': 0.6 });
  s += C.headShadow(ctx, 0.3);
  // 鎖と勲章
  if (o.chain) s += C.chain(ctx, [[B.bx - 34, B.ny + 2], [B.bx - 20, B.ny + 40], [B.bx + B.turn * 6, B.ny + 54], [B.bx + 22, B.ny + 38], [B.bx + 36, B.ny + 2]], { w: 1.8 });
  if (o.order) s += order(ctx, o.order, B.bx + B.turn * 6, o.chain ? B.ny + 58 : B.ny + 26, !o.chain);
  return s;
}
// 甲冑
function armor(ctx) {
  const { B, doc } = ctx;
  const o = ctx.cos;
  const steel = o.steel || '#8e9296';
  const t = C.torso(ctx, { shW: B.shW + 4 });
  let s = path(t.d, doc.metal(steel), { stroke: INK, 'stroke-width': 0.9 });
  s += path(t.d, doc.lin([[0, '#000', 0], [0.6, '#000', 0], [1, '#000', 0.35]], 0, 0, 1, 0.2));
  // 胸の稜線
  const cx = B.bx + B.turn * 6;
  s += line(curve([[cx, B.ny + 10], [cx + 1, B.ny + 60], [cx + 2, 252]]), lighten(steel, 0.6), 1.4, { opacity: 0.7 }) + line(curve([[cx + 2, B.ny + 10], [cx + 3, B.ny + 60], [cx + 4, 252]]), shade(steel, 0.5), 1, { opacity: 0.6 });
  // 喉当て
  for (let i = 0; i < 3; i++) {
    const y = B.ny - 8 + i * 6, w = B.nwA + 6 + i * 7;
    s += path(curve([[cx - w, y - 3], [cx, y + 6], [cx + w, y - 3], [cx + w + 2, y + 2], [cx, y + 11], [cx - w - 2, y + 2]], true, 0.8), doc.metal(steel), { stroke: INK, 'stroke-width': 0.6 });
    if (o.gilt) s += line(curve([[cx - w, y - 1.8], [cx, y + 7], [cx + w, y - 1.8]]), '#c9a24a', 0.8, { opacity: 0.9 });
  }
  // 肩当て
  for (const sd of [-1, 1]) {
    const x = B.bx + sd * B.shW * 0.78;
    for (let i = 0; i < 3; i++) {
      const y = B.shY - 6 + i * 10;
      s += path(curve([[x - sd * 22, y + 2], [x, y - 6], [x + sd * 22, y + 4], [x + sd * 20, y + 12], [x, y + 4], [x - sd * 20, y + 10]], true, 0.8), doc.metal(steel), { stroke: INK, 'stroke-width': 0.6 });
      if (o.gilt) s += line(curve([[x - sd * 20, y + 3], [x, y - 4], [x + sd * 20, y + 5]]), '#c9a24a', 0.7);
    }
  }
  if (o.sash) s += path(poly([[B.bx + 30, B.ny + 4], [B.bx + 44, B.ny + 10], [B.bx - 30, 252], [B.bx - 50, 252]], true), doc.fab(o.sash), { stroke: INK, 'stroke-width': 0.6 });
  s += C.headShadow(ctx, 0.35);
  if (o.order) s += order(ctx, o.order, cx, B.ny + 30, true);
  return s;
}
// 勲章：fleece（金羊毛）, george（ガーター）, michael（聖ミシェル）, christ（キリスト騎士団）, santiago
function order(ctx, kind, x, y, ribbon) {
  const { doc } = ctx;
  let s = '';
  if (kind === 'fleece') {
    if (ribbon) s += line(curve([[x - 16, y - 30], [x, y - 4], [x + 16, y - 30]]), '#a8281e', 3);
    s += path(curve([[x - 6, y], [x - 2, y + 2], [x + 4, y + 1], [x + 6, y + 4], [x + 3, y + 8], [x - 4, y + 7], [x - 7, y + 4]], true), doc.metal('#d8b24a'), { stroke: shade('#a07a2a', 0.3), 'stroke-width': 0.4 });
    s += el('circle', { cx: x, cy: y - 1.5, r: 1.6, fill: doc.metal('#d8b24a') });
  } else if (kind === 'george') {
    if (ribbon) s += line(curve([[x - 16, y - 30], [x, y - 4], [x + 16, y - 30]]), '#2a3a7a', 3);
    s += el('ellipse', { cx: x, cy: y + 4, rx: 5, ry: 6, fill: doc.metal('#d8b24a'), stroke: INK, 'stroke-width': 0.4 }) + el('ellipse', { cx: x, cy: y + 4, rx: 3, ry: 4, fill: '#2a3a7a' });
  } else if (kind === 'michael') {
    s += C.chain(ctx, [[x - 30, y - 26], [x - 14, y - 4], [x, y], [x + 14, y - 4], [x + 30, y - 26]], { w: 2.4, dash: '3 1.2' });
    s += el('circle', { cx: x, cy: y + 4, r: 4, fill: doc.metal('#d8b24a'), stroke: INK, 'stroke-width': 0.4 });
  } else if (kind === 'christ' || kind === 'santiago') {
    const c = '#b0241c';
    if (kind === 'christ') s += path('M' + n(x - 6) + ' ' + n(y - 6) + 'L' + n(x + 6) + ' ' + n(y - 6) + 'L' + n(x + 2) + ' ' + n(y - 1) + 'L' + n(x + 2) + ' ' + n(y + 8) + 'L' + n(x - 2) + ' ' + n(y + 8) + 'L' + n(x - 2) + ' ' + n(y - 1) + 'Z', c) + line('M' + n(x) + ' ' + n(y - 4) + 'v10', '#f2ece0', 0.8);
    else s += line('M' + n(x) + ' ' + n(y - 8) + 'v18M' + n(x - 6) + ' ' + n(y - 3) + 'h12', c, 2.4);
  }
  return s;
}
// マルタ騎士団の八端十字
function maltese(ctx, x, y, r, c) {
  let s = '';
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const P = (dx, dy) => [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)];
    s += poly([P(0, 0), P(-r * 0.5, -r), P(0, -r * 0.72), P(r * 0.5, -r)], true);
  }
  return path(s, c, { stroke: shade(c, 0.4), 'stroke-width': 0.4 });
}

// ---- 帽子 ----
function flatCap(ctx, kind, color, o = {}) {
  const { G, doc, rng } = ctx;
  const sk = G.sk, cr = G.crown;
  let s = '';
  const tilt = o.tilt !== undefined ? o.tilt : rng.range(-5, 5);
  if (kind === 'gorra') { // スペインの帽子：やや高い柔らかい頂と小さなつば
    const b = Hh.band(ctx, sk + 3, [-40, -30], [-44, -36]);
    s += path(Hh.dome(ctx, b.H, cr - 14, { bulge: 1.02, topW: 0.95, shoulder: 0.85, dx: tilt * 0.3 }), doc.fab(color), { stroke: INK, 'stroke-width': 0.8 });
    s += path(b.d, doc.fab(shade(color, 0.1)), { stroke: INK, 'stroke-width': 0.6 });
    // 宝石の帯
    for (let i = 2; i < b.L.length - 2; i += 2) s += el('circle', { cx: (b.L[i][0] + b.H[i][0]) / 2, cy: (b.L[i][1] + b.H[i][1]) / 2, r: 0.9, fill: i % 4 ? '#e8e0cc' : '#d8b24a' });
    if (o.plume) s += Hh.plume(ctx, [sk * 0.6, -46], 22, 60, o.plume, { w: 5, bend: -0.3 });
  } else if (kind === 'toque') { // フランス：小さく高めで羽根つき
    const b = Hh.band(ctx, sk + 1.5, [-42, -32], [-47, -39]);
    s += path(Hh.dome(ctx, b.H, cr - 8, { bulge: 1.08, topW: 1.05, shoulder: 0.75, dx: tilt * 0.4 }), doc.fab(color), { stroke: INK, 'stroke-width': 0.8 });
    let pl = '';
    for (let i = -3; i <= 3; i++) pl += 'M' + n(i * sk * 0.22) + ' ' + n(-46) + 'Q' + n(i * sk * 0.26) + ' ' + n(cr - 2) + ' ' + n(i * sk * 0.18 + tilt * 0.3) + ' ' + n(cr - 6);
    s += line(pl, shade(color, 0.5), 0.6, { opacity: 0.5 });
    s += path(b.d, doc.fab(shade(color, 0.1)), { stroke: INK, 'stroke-width': 0.6 });
    for (let i = 1; i < b.L.length - 1; i += 2) s += el('circle', { cx: (b.L[i][0] + b.H[i][0]) / 2, cy: (b.L[i][1] + b.H[i][1]) / 2, r: 1, fill: i % 4 === 1 ? '#efe8d8' : '#d8b24a' });
    s += Hh.plume(ctx, [sk * 0.5, -46], 22, 70, o.plume || '#efe8dc', { w: 5, bend: -0.35 });
  } else { // 平たい帽子（bonnet / barett）
    const wide = kind === 'barett' ? 15 : 8;
    const by = -42 + tilt * 0.4;
    const cx = G.sinY * 4 + tilt;
    // 頂の柔らかいふくらみ
    s += path(curve([[cx - sk - wide + 4, by - 1], [cx - sk * 0.8, cr - 2], [cx, cr - 8 - (kind === 'barett' ? 0 : 3)], [cx + sk * 0.8, cr - 2], [cx + sk + wide - 4, by - 1]], false) + 'Z', doc.fab(color), { stroke: INK, 'stroke-width': 0.8 });
    // つば
    s += el('ellipse', { cx, cy: by, rx: sk + wide, ry: kind === 'barett' ? 7 : 5.5, fill: doc.fab(shade(color, 0.05)), stroke: INK, 'stroke-width': 0.7, transform: 'rotate(' + n(tilt * 0.8) + ' ' + n(cx) + ' ' + n(by) + ')' });
    if (kind === 'barett') {
      let sl = '';
      for (let i = 0; i < 14; i++) { const a = Math.PI * (0.05 + i * 0.065); sl += 'M' + n(cx - Math.cos(a) * (sk + wide - 4)) + ' ' + n(by + Math.sin(a) * 4) + 'l' + n(-Math.cos(a) * 4) + ' ' + n(Math.sin(a) * 2.5); }
      s += line(sl, lighten(color, 0.35), 0.8, { opacity: 0.6 });
    }
    if (o.plume) s += Hh.plume(ctx, [cx + sk * 0.6, by - 2], 24, 75, o.plume, { w: 5.5, bend: -0.35 });
    if (o.badge) s += C.jewel(ctx, cx - sk * 0.4, by - 2, 2.2, o.badge);
  }
  return s;
}
// 帽子なしの人の短髪・はげ
function euHair(ctx) {
  const g = ctx.g;
  if (g.recede > 0.62 && !ctx.cos.hat) { ctx.hairMode = 'short'; ctx.hairOpt = { hl: -35, recede: 1.4, th: 2.5, flow: 'forward', ragged: 1.5 }; }
  else {
    const flow = ctx.rng.pick(['down', 'forward', 'back']);
    ctx.hairMode = 'short'; ctx.hairOpt = { hl: flow === 'forward' ? -33 : -35, th: 3 + ctx.rng.range(0, 2.5), puff: ctx.rng.range(0, 2.5), flow, ragged: flow === 'forward' ? 3 : 1.5 };
  }
}

const EU_PAL = {
  eues: { color: ['#1c1a18', '#1c1a18', '#2a2420', '#3a2a22'], hats: { none: 5, gorra: 4 } },
  eupt: { color: ['#1c1a18', '#2a2420', '#3a2a22', '#2a3040'], hats: { none: 5, gorra: 3 } },
  euit: { color: ['#1c1a18', '#5a1e22', '#2a3a2a', '#3a2a40', '#4a3a22'], hats: { none: 4, bonnet: 3 } },
  eude: { color: ['#1c1a18', '#3a2a1e', '#2a2a2a', '#4a3a2a'], hats: { none: 3, barett: 5 } },
  euen: { color: ['#1c1a18', '#5a1e22', '#3a2a22', '#2a2a3a'], hats: { none: 4, bonnet: 5 } },
  eusc: { color: ['#1c1a18', '#2a3a2a', '#3a2a22', '#2a2a3a'], hats: { none: 4, bonnet: 5 } },
  eufr: { color: ['#1c1a18', '#2a2420', '#3a2a40', '#e8e2d4'], hats: { none: 4, toque: 5 } },
  eusw: { color: ['#1c1a18', '#5a1e22', '#2a2a3a', '#3a2a22'], hats: { none: 4, barett: 3, bonnet: 2 } },
};
const ARMORED = new Set(['alba', 'bazan', 'garcia', 'menendez', 'donjuan', 'vitelli', 'colonna', 'farnese', 'bragadin', 'gadoria', 'emanuele', 'schwendi', 'egmont', 'karl_a', 'ataide', 'barreto', 'noronha', 'cosimo1', 'montmorency', 'conde', 'zamoyski', 'chodkiewicz', 'delagardie', 'rantzau', 'frobisher', 'yermak', 'mstislavsky', 'vorotynsky', 'barbarigo']);
const FLEECE = new Set(['philip2', 'alba', 'egmont', 'orange', 'maximilian2', 'karl_a', 'ferdinand_a', 'emanuele', 'cosimo1', 'garcia', 'donjuan']);
const ORDERS = { dudley: 'george', montmorency: 'michael', coligny: 'michael', conde: 'michael', guise: 'michael', ataide: 'christ', noronha: 'christ', barreto: 'christ', menendez: 'santiago', bazan: 'santiago', legazpi: 'santiago' };
function euStyle(key) {
  const pal = EU_PAL[key];
  return {
    bg: key === 'euen' || key === 'eusc' || key === 'eude' || key === 'eusw' ? 'eun' : key === 'eufr' ? 'euc' : 'eus',
    layout(g, r, ctx) { return ctx.cos.hat ? { S: 1.12, hy: 102 } : { S: 1.18, hy: 96 }; },
    prep(ctx) {
      const { g, rng } = ctx;
      const o = ctx.cos;
      o.armor = ARMORED.has(g.id) || (g.id.startsWith('_gen') && g.id.endsWith('_2') && rng.chance(0.5));
      o.color = rng.pick(pal.color);
      o.btn = rng.pick(['#c9a24a', '#1c1a18', '#e8e0cc']);
      o.guards = rng.chance(0.5) ? rng.pick(['#c9a24a', '#5a4a3a', '#8a2a22']) : null;
      o.gown = !o.armor && (g.age > 40 || rng.chance(0.3)) ? rng.pick(['#1c1a18', '#2a2420', '#3a2a1e', '#4a1e22']) : null;
      o.furC = o.gown ? rng.pick(['#5a3e28', '#4a3424', '#6e5034', '#2a221c']) : null;
      o.chain = !o.armor && (g.role === 'R' || g.age > 35) && rng.chance(0.6);
      o.order = FLEECE.has(g.id) ? 'fleece' : ORDERS[g.id] || null;
      o.ruff = rng.chance(0.8);
      o.ruffSize = rng.range(4, 7);
      o.sash = o.armor && rng.chance(0.5) ? rng.pick(['#a8281e', '#e8e2d4', '#2a5a3a']) : null;
      o.gilt = rng.chance(0.6);
      o.hat = rng.wpick(pal.hats); if (o.hat === 'none') o.hat = null;
      if (o.armor) o.hat = null;
      o.hatC = rng.pick(['#1c1a18', '#1c1a18', '#2a2420', '#4a1e22']);
      o.plume = rng.chance(0.5) ? rng.pick(['#efe8dc', '#1c1a18', '#a8281e']) : null;
      o.pat = o.color !== '#1c1a18' && rng.chance(0.3) ? C.pattern(ctx, 'diamond', lighten(o.color, 0.25), null, 8) : null;
      euHair(ctx);
    },
    collarBack(ctx) { return ctx.cos.ruff ? C.ruff(ctx, { size: ctx.cos.ruffSize }).back : ''; },
    body(ctx) {
      let s = ctx.cos.armor ? armor(ctx) : doublet(ctx);
      if (ctx.cos.ruff) s += C.ruff(ctx, { size: ctx.cos.ruffSize }).front;
      else s += fallingCollar(ctx);
      return s;
    },
    hat(ctx) { const o = ctx.cos; return o.hat ? flatCap(ctx, o.hat, o.hatC, { plume: o.plume, badge: o.hat !== 'gorra' && ctx.rng.chance(0.5) ? '#c9a24a' : null }) : ''; },
  };
}
function fallingCollar(ctx) {
  const { B, doc } = ctx;
  const c = '#f2ede2';
  let s = '';
  for (const sd of [-1, 1]) s += path(curve([[B.bx + sd * 1, B.ny - 8], [B.bx + sd * (B.nwA + 4), B.ny - 13], [B.bx + sd * (B.nwA + 16), B.ny - 4], [B.bx + sd * (B.nwA + 10), B.ny + 8], [B.bx + sd * 3, B.ny + 4]], true, 0.7), doc.fab(c, 0.6), { stroke: INK, 'stroke-width': 0.6 });
  return s;
}

// ---- 女性（エリザベス朝・スコットランド・フランス・ポーランド） ----
function gownWoman(ctx) {
  const { B, doc, g } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx, { neck: [[B.bx - B.nwA - 1, B.ny - 13], [B.bx, B.ny - 8], [B.bx + B.nwA + 1, B.ny - 13]] });
  let s = C.cloth(ctx, t.d, o.dress, { pattern: o.pat, patOp: 0.45 });
  // 胸元の四角い襟ぐりと胸当て（パートレット）
  const nx0 = B.bx - 30, nx1 = B.bx + 30, ny0 = B.ny + 22;
  const part = curve([[B.bx - B.nwA - 1, B.ny - 12], [nx0, ny0 - 6], [nx0 + 2, ny0], [nx1 - 2, ny0], [nx1, ny0 - 6], [B.bx + B.nwA + 1, B.ny - 12], [B.bx, B.ny - 8]], true, 0.4);
  s += path(part, doc.fab(o.partlet || '#ece6d8', 0.6), { stroke: INK, 'stroke-width': 0.5 });
  if (o.partPat) s += path(part, o.partPat, { opacity: 0.6 });
  // 縁の宝石（ビリメント）
  if (o.jewels) {
    const edge = [[nx0 - 1, ny0 - 7], [nx0 + 1, ny0 + 1], [nx1 - 1, ny0 + 1], [nx1 + 1, ny0 - 7]];
    s += line(poly(edge), doc.metal('#c9a24a'), 3);
    const st = (nx1 - nx0 - 4) / 10, bd = 'M' + n(nx0 + 2) + ' ' + n(ny0 + 0.5) + 'h' + n(nx1 - nx0 - 3.9);
    s += C.beads(bd, st * 2, 1.4, '#a8281e') + C.beads(bd, st * 2, 1, '#efe8d8', { offset: -st });
  } else s += line(poly([[nx0, ny0 - 6], [nx0 + 2, ny0], [nx1 - 2, ny0], [nx1, ny0 - 6]]), shade(o.dress, 0.4), 1.4);
  // 肩のふくらみ
  for (const sd of [-1, 1]) s += path(curve([[B.bx + sd * 42, B.shY - 4], [B.bx + sd * 56, B.shY - 7], [B.bx + sd * 68, B.shY + 2], [B.bx + sd * 64, B.shY + 11], [B.bx + sd * 46, B.shY + 6]], true), doc.fab(shade(o.dress, 0.05)), { stroke: INK, 'stroke-width': 0.6 });
  if (o.pearls) s += C.pearls(ctx, C.sampleCurve([[B.bx - 24, B.ny - 2], [B.bx - 12, B.ny + 16], [B.bx + B.turn * 3, B.ny + 19], [B.bx + 12, B.ny + 16], [B.bx + 24, B.ny - 2]], 6), { r: 1.15 });
  if (o.pendant) s += C.jewel(ctx, B.bx + B.turn * 3, ny0 - 2, 2.8, o.pendant);
  s += C.headShadow(ctx, 0.25);
  return s;
}
// フランス風フード
function frenchHood(ctx, part) {
  const { G, doc } = ctx;
  const o = ctx.cos;
  const sk = G.sk, cr = G.crown;
  if (part === 'back') return path(curve([[0, cr - 4], [sk + 8, cr + 8], [sk + 14, -10], [sk + 18, 40], [sk + 26, 96], [-sk - 26, 96], [-sk - 18, 40], [-sk - 14, -10], [-sk - 8, cr + 8]], true, 0.85), doc.lin([[0, '#3a3634'], [1, '#0e0c0b']], 0, 0, 1, 1), { stroke: '#060505', 'stroke-width': 0.7 });
  let s = '';
  const arc = (r, vc, vs) => { const a = G.ring(r, vc, vs, 16); return a; };
  // 三日月の後ろで頭頂を覆う黒い布（フードの後ろの部分）
  const cap = Hh.band(ctx, sk + 5, [-48, -9], [-52, -12]);
  s += path(Hh.dome(ctx, cap.H, cr - 5, { bulge: 1.04, topW: 1 }), doc.lin([[0, '#3a3634'], [1, '#0e0c0b']], 0, 0, 0.6, 1), { stroke: '#060505', 'stroke-width': 0.7 });
  s += path(cap.d, '#1a1716');
  const lay = [[sk + 1.5, -38, -2, o.hoodC || '#1c1a18', 7], [sk + 2.5, -42, -4, '#c9a24a', 3.2], [sk + 3.5, -46, -6, o.hoodBand || '#8a1e22', 4.5], [sk + 4.5, -51, -8, '#c9a24a', 3]];
  for (let i = lay.length - 1; i >= 0; i--) {
    const [r, vc, vs, c, w] = lay[i];
    s += line(curve(arc(r, vc, vs)), shade(c, 0.4), w + 1, { 'stroke-linecap': 'round' }) + line(curve(arc(r, vc, vs)), c, w, { 'stroke-linecap': 'round' });
  }
  // 真珠（上と下のビリメント）
  for (const k of [1, 3]) {
    const pts = arc(lay[k][0], lay[k][1], lay[k][2]).slice(1, -1);
    s += C.pearls(ctx, C.sampleCurve(pts, 4), { r: 1 });
  }
  // 顔のまわりの白いひだ（クレピーヌ）
  s += line(curve(arc(sk + 0.5, -35, 0)), '#f2ede2', 2.2, { opacity: 0.95 });
  return s;
}
// アティフェ（ハート形の頭飾り）。widow=true で白い寡婦帽
function attifet(ctx, part) {
  const { G, doc } = ctx;
  const o = ctx.cos;
  const sk = G.sk, cr = G.crown;
  if (part === 'back') {
    if (!o.veil) return '';
    return path(curve([[0, cr - 8], [sk + 10, cr + 2], [sk + 16, -10], [sk + 22, 40], [sk + 34, 100], [-sk - 34, 100], [-sk - 22, 40], [-sk - 16, -10], [-sk - 10, cr + 2]], true, 0.85), doc.lin([[0, '#34302e'], [1, '#0c0a09']], 0, 0, 1, 1), { stroke: '#060505', 'stroke-width': 0.7 });
  }
  const c = o.capC;
  const f = G.P(0, -30);
  const pts = [[-sk - 3, 2], [-sk - 2, -30], [-sk * 0.62, -48], [-sk * 0.2, -44], [f[0], -31], [sk * 0.2, -44], [sk * 0.62, -48], [sk + 2, -30], [sk + 3, 2]];
  const cap = curve(pts, false, 0.8) + curve([[sk + 6, 4], [sk + 8, -32], [sk * 0.7, cr - 6], [0, cr - 10], [-sk * 0.7, cr - 6], [-sk - 8, -32], [-sk - 6, 4]], false, 0.8).replace(/^M/, 'L') + 'Z';
  let s = path(cap, doc.fab(c), { stroke: INK, 'stroke-width': 0.7 });
  s += line(curve(pts), o.edgeC || '#f4f0e6', 2.4);
  if (o.edgePearls) s += C.pearls(ctx, C.sampleCurve(pts.slice(1, -1), 4), { r: 0.95 });
  if (o.veil) s += line(curve([[-sk - 8, -30], [-sk * 0.7, cr - 6], [0, cr - 10], [sk * 0.7, cr - 6], [sk + 8, -30]]), '#2a2624', 3, { opacity: 0.9 });
  return s;
}
// 金の網の頭巾（ポーランド・ドイツ風）
function caul(ctx) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  const d = curve([[-sk - 2, -6], [-sk - 4, -30], [-sk * 0.7, cr - 2], [0, cr - 6], [sk * 0.7, cr - 2], [sk + 4, -30], [sk + 2, -6], [sk * 0.5, -40], [0, -42], [-sk * 0.5, -40]], true, 0.8);
  let s = path(d, doc.fab('#6a4a2a'), { stroke: INK, 'stroke-width': 0.7 });
  s += path(d, C.pattern(ctx, 'diamond', '#d8b24a', null, 6, 45), { opacity: 0.9 });
  s += C.pearls(ctx, C.sampleCurve([[-sk - 1, -10], [-sk * 0.6, -37], [0, -41], [sk * 0.6, -37], [sk + 1, -10]], 5), { r: 1.05 });
  return s;
}
function womanStyle(kind) {
  return {
    bg: kind === 'fr' ? 'euc' : kind === 'pl' ? 'eue' : 'eun',
    layout() { return { S: 1.14, hy: 100 }; },
    prep(ctx) {
      const { g, rng } = ctx;
      const o = ctx.cos;
      o.dress = rng.pick(kind === 'fr' ? ['#1c1a18'] : ['#5a1e22', '#1c1a18', '#2a2a3a', '#3a2a40', '#2a3a2a']);
      o.partlet = '#ece6d8';
      o.partPat = C.pattern(ctx, 'diamond', '#b8a888', null, 5);
      o.jewels = kind !== 'fr';
      o.pearls = kind !== 'fr';
      o.pendant = kind === 'fr' ? null : rng.pick(['#a8281e', '#2a5a8a', '#2a7a4a']);
      o.pat = o.dress !== '#1c1a18' && rng.chance(0.5) ? C.pattern(ctx, 'ogee', lighten(o.dress, 0.25), null, 12) : null;
      o.ruffSize = 4.5;
      o.headdress = kind === 'en' ? 'hood' : kind === 'sc' ? 'attifet' : kind === 'fr' ? 'widow' : 'caul';
      o.hoodC = '#1c1a18'; o.hoodBand = rng.pick(['#8a1e22', '#1c1a18', '#2a3a5a']);
      o.capC = kind === 'fr' ? '#f2eee6' : rng.pick(['#1c1a18', '#2a2a3a']);
      o.edgeC = '#f4f0e6'; o.edgePearls = kind === 'sc';
      o.veil = kind === 'fr';
      ctx.noEars = kind !== 'pl';
      ctx.hairMode = 'woman'; ctx.hairOpt = { hl: -31 };
    },
    behind(ctx) { const h = ctx.cos.headdress; return h === 'hood' ? frenchHood(ctx, 'back') : (h === 'attifet' || h === 'widow') ? attifet(ctx, 'back') : ''; },
    collarBack(ctx) { return C.ruff(ctx, { size: ctx.cos.ruffSize, up: 10 }).back; },
    body(ctx) { return gownWoman(ctx) + C.ruff(ctx, { size: ctx.cos.ruffSize, up: 10 }).front; },
    hat(ctx) { const h = ctx.cos.headdress; return h === 'hood' ? frenchHood(ctx, 'front') : h === 'caul' ? caul(ctx) : attifet(ctx, 'front'); },
  };
}

// ---- ヴェネツィア・ジェノヴァの統領 ----
const EUVN = {
  bg: 'eus',
  layout() { return { S: 1.06, hy: 110 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos;
    o.venice = g.fac !== 'genoa';
    o.mantle = o.venice ? '#c9a24a' : '#8a1e22';
    o.pat = o.venice ? C.pattern(ctx, 'ogee', '#8a6a2a', null, 16) : null;
    ctx.hairMode = 'short'; ctx.hairOpt = { hl: -35, th: 2.5 };
  },
  body(ctx) {
    const { B, doc } = ctx;
    const o = ctx.cos;
    const t = C.torso(ctx, { shW: B.shW + 6 });
    let s = path(t.d, doc.metal(o.mantle), { stroke: INK, 'stroke-width': 0.8 });
    if (o.venice) s = path(t.d, doc.fab(o.mantle), { stroke: INK, 'stroke-width': 0.8 });
    if (o.pat) s += path(t.d, o.pat, { opacity: 0.5 });
    s += path(t.d, doc.lin([[0, '#1a0f08', 0], [0.55, '#1a0f08', 0], [1, '#1a0f08', 0.3]], 0, 0, 1, 0.1));
    // 白貂のケープ
    const cape = curve([[B.bx - B.nwA - 2, B.ny - 12], [B.bx - B.nwA - 30, B.ny - 2], [B.bx - 66, B.shY + 14], [B.bx - 40, B.shY + 30], [B.bx, B.shY + 36], [B.bx + 40, B.shY + 30], [B.bx + 66, B.shY + 14], [B.bx + B.nwA + 30, B.ny - 2], [B.bx + B.nwA + 2, B.ny - 12], [B.bx, B.ny - 6]], true, 0.8);
    s += path(cape, doc.fab('#f0ece2', 0.7), { stroke: INK, 'stroke-width': 0.7 });
    let sp = '';
    for (let i = 0; i < 14; i++) { const a = i / 13; const x = lerp(B.bx - 56, B.bx + 56, a), y = B.shY + 14 + Math.sin(a * Math.PI) * 14 - (i % 2) * 8; sp += 'M' + n(x) + ' ' + n(y) + 'l0.6 3.2l-1.2 0Z'; }
    s += path(sp, '#141210');
    s += C.buttons(ctx, B.bx + B.turn * 5, B.shY + 40, B.bx + B.turn * 6, 246, 4, '#d8b24a');
    s += C.headShadow(ctx, 0.25);
    return s;
  },
  hat(ctx) {
    const { G, doc } = ctx;
    const o = ctx.cos;
    const sk = G.sk, cr = G.crown;
    let s = '';
    if (o.venice) {
      // 白い内帽（顔のまわり）
      s += line(curve(G.ring(sk + 1, -34, -4, 14)), '#f4f0e6', 3);
      // 角帽（コルノ）
      const b = Hh.band(ctx, sk + 2.5, [-38, -26], [-44, -34]);
      const d = curve([b.H[0], [-sk * 0.95, cr], [-sk * 0.5, cr - 14], [sk * 0.1, cr - 26], [sk * 0.5, cr - 24], [sk * 0.75, cr - 10], [sk * 0.95, -46], b.H[b.H.length - 1]], false, 0.8) + 'Z';
      s += path(d, doc.fab('#c9a24a'), { stroke: INK, 'stroke-width': 0.8 }) + path(d, C.pattern(ctx, 'flower', '#8a6a2a', null, 8), { opacity: 0.6 });
      s += path(b.d, doc.metal('#d8b24a'), { stroke: INK, 'stroke-width': 0.7 });
      const f = Hh.front(ctx, -41, 4);
      s += C.jewel(ctx, f[0], f[1], 2.4, '#a8281e') + C.jewel(ctx, f[0], f[1] - 14, 2.2, '#2a5a8a');
    } else {
      const b = Hh.band(ctx, sk + 3, [-40, -30], [-46, -38]);
      s += path(Hh.dome(ctx, b.H, cr - 8, { bulge: 1.02, topW: 0.95 }), doc.fab('#8a1e22'), { stroke: INK, 'stroke-width': 0.8 }) + path(b.d, doc.fab('#7a1a1e'), { stroke: INK, 'stroke-width': 0.6 });
    }
    return s;
  },
};

// ---- 聖職者・教皇・騎士団 ----
function mozzetta(ctx, red, ermine) {
  const { B, doc } = ctx;
  const t = C.torso(ctx, { neck: [[B.bx - B.nwA - 1, B.ny - 12], [B.bx, B.ny - 6], [B.bx + B.nwA + 1, B.ny - 12]] });
  let s = path(t.d, doc.fab('#ece8de', 0.6), { stroke: INK, 'stroke-width': 0.8 });
  const cape = curve([[B.bx - B.nwA - 1, B.ny - 12], [B.bx - 60, B.shY - 2], [-14, B.shY + 22], [-14, 232], [B.bx - 10, 236], [B.bx + B.turn * 6, 238], [B.bx + 10, 236], [214, 232], [214, B.shY + 22], [B.bx + 60, B.shY - 2], [B.bx + B.nwA + 1, B.ny - 12], [B.bx, B.ny - 6]], true, 0.7);
  s += path(cape, doc.fab(red), { stroke: INK, 'stroke-width': 0.8 });
  s += C.buttons(ctx, B.bx + B.turn * 5, B.ny - 2, B.bx + B.turn * 6, 230, 9, shade(red, 0.2));
  if (ermine) s += line(curve([[-14, B.shY + 26], [B.bx - 30, 236], [B.bx, 240], [B.bx + 30, 236], [214, B.shY + 26]]), '#f2eee6', 5);
  s += C.folds(ctx, [{ pts: [[B.bx - 40, B.shY + 4], [B.bx - 46, B.shY + 40], [B.bx - 50, 234]], op: 0.3 }, { pts: [[B.bx + 42, B.shY + 4], [B.bx + 48, B.shY + 40], [B.bx + 52, 234]], op: 0.35 }], red);
  s += line(curve([[B.bx - B.nwA - 2, B.ny - 12], [B.bx, B.ny - 6], [B.bx + B.nwA + 2, B.ny - 12]]), shade(red, 0.15), 4);
  s += C.headShadow(ctx, 0.3);
  return s;
}
const EUCLERIC = {
  bg: 'eus',
  layout() { return { S: 1.14, hy: 100 }; },
  prep(ctx) { ctx.cos.biretta = true; ctx.hairMode = 'short'; ctx.hairOpt = { hl: -36, th: 2.5, recede: ctx.g.recede }; },
  body(ctx) { return mozzetta(ctx, '#a8201c', false); },
  hat(ctx) { // ビレッタ（四角い帽子に三つの峰）
    const { G, doc } = ctx;
    const sk = G.sk, cr = G.crown;
    const b = Hh.band(ctx, sk + 1.5, [-40, -30], [-44, -36]);
    let s = path(Hh.dome(ctx, b.H, cr - 2, { bulge: 1.0, topW: 1.0, shoulder: 0.9 }), doc.fab('#a8201c'), { stroke: INK, 'stroke-width': 0.8 });
    for (const k of [-0.55, 0, 0.55]) s += path(curve([[k * sk - 5 + G.sinY * 6, cr + 2], [k * sk + G.sinY * 6, cr - 9], [k * sk + 5 + G.sinY * 6, cr + 2]], false) + 'Z', doc.fab('#b8241e'), { stroke: INK, 'stroke-width': 0.6 });
    s += path(b.d, doc.fab('#98201a'), { stroke: INK, 'stroke-width': 0.6 });
    return s;
  },
};
const EUPOPE = {
  bg: 'eus',
  layout() { return { S: 1.14, hy: 100 }; },
  prep(ctx) { ctx.hairMode = 'short'; ctx.hairOpt = { hl: -36, th: 2.5 }; },
  body(ctx) {
    const { B, doc } = ctx;
    let s = mozzetta(ctx, '#a8201c', true);
    // ストラ
    for (const sd of [-1, 1]) s += path(poly([[B.bx + sd * 10, B.ny + 4], [B.bx + sd * 22, B.ny + 2], [B.bx + sd * 24, 252], [B.bx + sd * 12, 252]], true), doc.fab('#b8241e'), { stroke: '#c9a24a', 'stroke-width': 1 }) + C.jewel(ctx, B.bx + sd * 17, B.ny + 60, 2.4, '#c9a24a', { setting: false });
    return s;
  },
  hat(ctx) { // カマウロ
    const { G, doc } = ctx;
    const sk = G.sk, cr = G.crown;
    const b = Hh.band(ctx, sk + 2.5, [-34, -14], [-40, -22]);
    let s = path(Hh.dome(ctx, b.H, cr - 2, { bulge: 1.05, topW: 1 }), doc.fab('#a8201c'), { stroke: INK, 'stroke-width': 0.8 });
    s += path(b.d, doc.fab('#f2eee6', 0.6), { stroke: INK, 'stroke-width': 0.6 });
    let sp = '';
    for (let i = 1; i < b.L.length - 1; i += 2) sp += 'M' + n((b.L[i][0] + b.H[i][0]) / 2) + ' ' + n((b.L[i][1] + b.H[i][1]) / 2 - 1) + 'l0.5 2.5h-1Z';
    s += path(sp, '#141210');
    return s;
  },
};
const EUKNIGHT = {
  bg: 'eus',
  layout() { return { S: 1.16, hy: 98 }; },
  prep(ctx) { ctx.cos.steel = '#8e9296'; ctx.cos.gilt = false; ctx.hairMode = 'short'; ctx.hairOpt = { hl: -36, th: 2.5, recede: ctx.g.recede }; },
  body(ctx) {
    const { B, doc } = ctx;
    let s = armor(ctx);
    // 黒い外衣と白い十字
    const d = curve([[B.bx - B.nwA - 20, B.ny + 4], [B.bx - 60, B.shY + 26], [B.bx - 64, 252], [B.bx + 64, 252], [B.bx + 60, B.shY + 26], [B.bx + B.nwA + 20, B.ny + 4], [B.bx, B.ny + 14]], true, 0.6);
    s += path(d, doc.fab('#1c1a18'), { stroke: INK, 'stroke-width': 0.8 });
    s += maltese(ctx, B.bx + B.turn * 6, B.ny + 56, 17, '#f2eee6');
    s += fallingCollar(ctx);
    return s;
  },
};

// ---- ハンガリー・ポーランド ----
function dolman(ctx) {
  const { B, doc } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx, { neck: [[B.bx - B.nwA - 1, B.ny - 13], [B.bx, B.ny - 8], [B.bx + B.nwA + 1, B.ny - 13]] });
  let s = C.cloth(ctx, t.d, o.color);
  // 胸の飾り紐（横の金の紐）
  let fr = '';
  for (let i = 0; i < 7; i++) { const y = B.ny + 2 + i * 8.5; fr += 'M' + n(B.bx - 16 - i * 0.4) + ' ' + n(y) + 'q' + n(8) + ' -2 ' + n(16 + i * 0.4) + ' 0q8 2 ' + n(16 + i * 0.4) + ' 0'; }
  s += line(fr, '#c9a24a', 1.5);
  s += C.buttons(ctx, B.bx, B.ny + 2, B.bx + B.turn * 3, B.ny + 53, 7, '#d8b24a');
  s += line(curve([[B.bx - B.nwA - 1, B.ny - 13], [B.bx, B.ny - 8], [B.bx + B.nwA + 1, B.ny - 13]]), '#c9a24a', 4);
  // 肩にかけた上着（毛皮の襟）
  if (o.over) {
    for (const sd of [-1, 1]) s += path(curve([[B.bx + sd * (B.nwA + 10), B.ny - 6], [B.bx + sd * 50, B.ny], [sd < 0 ? -14 : 214, B.shY + 14], [sd < 0 ? -14 : 214, 252], [B.bx + sd * 46, 252], [B.bx + sd * (B.nwA + 22), B.ny + 30]], true, 0.6), doc.fab(o.over), { stroke: INK, 'stroke-width': 0.8 });
    s += C.fur(ctx, [[-14, B.shY + 16], [B.bx - B.nwA - 22, B.ny - 2], [B.bx - B.nwA - 4, B.ny - 12], [B.bx, B.ny - 16], [B.bx + B.nwA + 4, B.ny - 12], [B.bx + B.nwA + 22, B.ny - 2], [214, B.shY + 16]], 11, o.furC);
  }
  s += C.headShadow(ctx, 0.3);
  return s;
}
function furHat(ctx, kind) {
  const { G, doc } = ctx;
  const o = ctx.cos;
  const sk = G.sk, cr = G.crown;
  let s = '';
  const furBand = (b, topY) => {
    let r = path(b.d, doc.lin([[0, lighten(o.furC, 0.3)], [0.5, o.furC], [1, shade(o.furC, 0.45)]], 0, 0, 1, 0.3), { stroke: INK, 'stroke-width': 0.8 });
    let fl = '';
    for (let i = 0; i < 40; i++) { const x = ctx.rng.range(-sk - 6, sk + 6), y = ctx.rng.range(topY + 2, -34); fl += 'M' + n(x) + ' ' + n(y) + 'l' + n(ctx.rng.range(-0.6, 0.6)) + ' 3'; }
    r += line(fl, shade(o.furC, 0.5), 0.6, { opacity: 0.6 }) + line(fl.replace(/l/g, 'l0.4 0l'), lighten(o.furC, 0.4), 0.4, { opacity: 0.35 });
    return r;
  };
  if (kind === 'kalpag') { // 毛皮の円筒＋布の頂＋白鷺の羽根
    const b = Hh.band(ctx, sk + 4, [-36, -26], [cr - 14, cr - 12], { rTop: sk + 6 });
    s += path(Hh.dome(ctx, b.H, cr - 24, { bulge: 1, topW: 0.9 }), doc.fab(o.top), { stroke: INK, 'stroke-width': 0.7 });
    s += furBand(b, cr - 14);
    const f = Hh.front(ctx, -44, 8);
    s += Hh.plume(ctx, [f[0] + 4, f[1] - 6], 40, 10, '#f4f2ec', { w: 7, bend: 0.2 }) + C.jewel(ctx, f[0] + 4, f[1] - 3, 3, '#a8281e');
  } else if (kind === 'kolpak') { // 布の頂に毛皮の縁、羽根
    const b = Hh.band(ctx, sk + 3, [-36, -26], [-46, -38]);
    s += path(Hh.dome(ctx, b.H, cr - 14, { bulge: 1.02, topW: 0.9 }), doc.fab(o.top), { stroke: INK, 'stroke-width': 0.7 });
    const ring = G.ring(sk + 6, -34, -24, 14), rt = G.ring(sk + 6, -48, -38, 14);
    s += C.fur(ctx, ring.map((q, i) => [(q[0] + rt[i][0]) / 2, (q[1] + rt[i][1]) / 2]), 13, o.furC, { n: 55 });
    const f = Hh.front(ctx, -44, 6);
    s += Hh.plume(ctx, [f[0] + 3, f[1] - 4], 30, 20, '#1e1c1a', { w: 5 }) + C.jewel(ctx, f[0] + 3, f[1] - 1, 2.6, '#2a7a4a');
  } else if (kind === 'gorlat') { // ロシアの高い毛皮帽
    const b = Hh.band(ctx, sk + 4, [-36, -26], [cr - 30, cr - 28], { rTop: sk + 9 });
    s += el('ellipse', { cx: 0, cy: cr - 29, rx: sk + 9, ry: 4.5, fill: shade(o.furC, 0.25), stroke: INK, 'stroke-width': 0.6 });
    s += furBand(b, cr - 30);
    s += line(curve(G.ring(sk + 4, -37, -27, 12)), shade(o.furC, 0.5), 1, { opacity: 0.6 });
  } else if (kind === 'murmolka') { // 低い毛皮の帽子（コサック・商人）
    const b = Hh.band(ctx, sk + 3, [-36, -24], [-46, -36]);
    s += path(Hh.dome(ctx, b.H, cr - 6, { bulge: 1.02, topW: 0.95 }), doc.fab(o.top), { stroke: INK, 'stroke-width': 0.7 });
    const ring = G.ring(sk + 6, -34, -22, 14), rt = G.ring(sk + 6, -46, -34, 14);
    s += C.fur(ctx, ring.map((q, i) => [(q[0] + rt[i][0]) / 2, (q[1] + rt[i][1]) / 2]), 12, o.furC, { n: 50 });
  } else if (kind === 'monomakh') {
    s += monomakh(ctx);
  }
  return s;
}
function monomakh(ctx) {
  const { G, doc } = ctx;
  const sk = G.sk, cr = G.crown;
  let s = '';
  const top = cr - 22;
  const d = curve([[-sk - 2, -40], [-sk * 0.95, cr - 2], [-sk * 0.55, top + 6], [0, top], [sk * 0.55, top + 6], [sk * 0.95, cr - 2], [sk + 2, -40]], false, 0.8) + 'Z';
  s += path(d, doc.metal('#d0a840'), { stroke: INK, 'stroke-width': 0.8 });
  s += path(d, C.pattern(ctx, 'diamond', '#8a6a24', null, 5), { opacity: 0.55 });
  for (const k of [-0.66, -0.33, 0, 0.33, 0.66]) s += line(curve([[k * sk * 1.4 + G.sinY * 4, -40], [k * sk * 0.95 + G.sinY * 5, cr - 6], [k * sk * 0.2, top + 2]]), '#8a6a24', 1, { opacity: 0.8 });
  const jc = ['#b8302a', '#2a7a4a', '#2a4a8a', '#efe6d0'];
  for (let i = 0; i < 6; i++) { const k = -0.62 + i * 0.25; s += C.jewel(ctx, k * sk + G.sinY * 5, cr - 8 - Math.abs(k) * -6, 1.8, jc[i % 4], { setting: false }); }
  // 頂の飾りと十字
  s += el('circle', { cx: 0, cy: top - 3, r: 3.4, fill: doc.metal('#d0a840'), stroke: INK, 'stroke-width': 0.5 });
  s += line('M0 ' + n(top - 6) + 'v-12M-4.5 ' + n(top - 13) + 'h9', doc.metal('#d8b24a'), 2.2);
  // 黒貂の縁
  const ring = G.ring(sk + 5, -32, -22, 16), rt = G.ring(sk + 5, -46, -36, 16);
  s += C.fur(ctx, ring.map((q, i) => [(q[0] + rt[i][0]) / 2, (q[1] + rt[i][1]) / 2]), 14, '#4a3424', { n: 60 });
  return s;
}
const EUHU = {
  bg: 'euc',
  layout() { return { S: 1.04, hy: 116 }; },
  prep(ctx) {
    const { rng } = ctx;
    const o = ctx.cos;
    o.color = rng.pick(['#7a1e22', '#2a3a6a', '#2a4a2a', '#4a2a4a']);
    o.over = rng.chance(0.7) ? rng.pick(['#2a3a6a', '#7a1e22', '#1c1a18', '#3a4a2a']) : null;
    o.furC = rng.pick(['#5a3e28', '#4a3424', '#6e5034']);
    o.top = rng.pick(['#8a1e22', '#2a4a2a', '#2a3a6a']);
    ctx.hairMode = 'none';
  },
  body: dolman,
  hat(ctx) { return furHat(ctx, 'kalpag'); },
};
const EUPL = {
  bg: 'eue',
  layout(g, r, ctx) { return ctx.cos.western ? { S: 1.12, hy: 102 } : { S: 1.06, hy: 110 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos;
    o.western = g.id === 'sigismund2';
    o.color = rng.pick(['#7a1e22', '#2a3a6a', '#4a2a4a', '#c9a24a']);
    o.over = rng.pick(['#2a3a6a', '#7a1e22', '#1c1a18', '#3a2a1e']);
    o.furC = rng.pick(['#5a3e28', '#4a3424', '#2a221c']);
    o.top = rng.pick(['#8a1e22', '#2a3a6a', '#2a4a2a']);
    if (o.western) { o.gown = '#1c1a18'; o.furC = '#4a3424'; o.chain = true; o.ruff = false; o.hat = 'bonnet'; o.hatC = '#1c1a18'; }
    ctx.hairMode = o.western ? 'short' : 'none'; ctx.hairOpt = { hl: -35 };
  },
  body(ctx) { return ctx.cos.western ? doublet(ctx) + fallingCollar(ctx) : dolman(ctx); },
  hat(ctx) { return ctx.cos.western ? flatCap(ctx, 'bonnet', '#1c1a18', { tilt: 3 }) : furHat(ctx, 'kolpak'); },
};

// ---- ロシア ----
function kaftanRu(ctx) {
  const { B, doc } = ctx;
  const o = ctx.cos;
  const t = C.torso(ctx, { neck: [[B.bx - B.nwA - 2, B.ny - 12], [B.bx, B.ny - 6], [B.bx + B.nwA + 2, B.ny - 12]], shW: B.shW + 4 });
  let s = C.cloth(ctx, t.d, o.color, { pattern: o.pat, patOp: 0.5 });
  // 前の飾り紐
  let fr = '';
  for (let i = 0; i < 6; i++) { const y = B.ny + 10 + i * 10; fr += 'M' + n(B.bx - 10) + ' ' + n(y) + 'h20'; }
  s += line(fr, '#d8b24a', 2);
  if (o.shuba) {
    for (const sd of [-1, 1]) s += path(curve([[B.bx + sd * (B.nwA + 8), B.ny - 6], [B.bx + sd * 50, B.ny], [sd < 0 ? -14 : 214, B.shY + 10], [sd < 0 ? -14 : 214, 252], [B.bx + sd * 30, 252], [B.bx + sd * (B.nwA + 14), B.ny + 30]], true, 0.6), doc.fab(o.shuba), { stroke: INK, 'stroke-width': 0.8 });
    for (const sd of [-1, 1]) s += C.fur(ctx, [[B.bx + sd * (B.nwA + 10), B.ny - 8], [B.bx + sd * (B.nwA + 26), B.ny + 6], [sd < 0 ? -10 : 210, B.shY + 14]], 14, o.furC);
  }
  // 立ち襟（真珠の刺繍）
  const nk = [[B.bx - B.nwA - 3, B.ny - 12], [B.bx, B.ny - 6], [B.bx + B.nwA + 3, B.ny - 12]];
  const up = nk.map((q) => [q[0] * 1 + (q[0] < B.bx ? -2 : q[0] > B.bx ? 2 : 0), q[1] - 9]);
  s += path(curve(nk) + curve(up.slice().reverse()).replace(/^M/, 'L') + 'Z', doc.metal('#c9a24a'), { stroke: INK, 'stroke-width': 0.6 });
  s += C.pearls(ctx, C.sampleCurve(nk.map((q) => [q[0], q[1] - 4.5]), 5), { r: 0.9 });
  s += C.headShadow(ctx, 0.3);
  return s;
}
const EURU = {
  bg: 'eue',
  layout(g, r, ctx) { return ctx.cos.hatK === 'gorlat' ? { S: 1.02, hy: 116 } : { S: 1.08, hy: 106 }; },
  prep(ctx) {
    const { g, rng } = ctx;
    const o = ctx.cos;
    o.color = rng.pick(['#7a1e22', '#2a4a2a', '#c9a24a', '#2a3a6a', '#5a2a4a']);
    o.pat = C.pattern(ctx, rng.pick(['ogee', 'flower']), lighten(o.color, 0.3), null, 14);
    o.shuba = g.age > 30 && rng.chance(0.7) ? rng.pick(['#5a1e22', '#2a3a2a', '#3a2a1e']) : null;
    o.furC = rng.pick(['#4a3424', '#5a3e28', '#2a221c']);
    o.top = rng.pick(['#7a1e22', '#2a3a2a']);
    o.hatK = (g.id === 'yermak' || g.id === 'stroganov' || g.age < 22) ? 'murmolka' : 'gorlat';
    ctx.hairMode = 'short'; ctx.hairOpt = { hl: -35, th: 3, flow: 'down' };
  },
  body: kaftanRu,
  hat(ctx) { return furHat(ctx, ctx.cos.hatK); },
};
const EURUTS = {
  bg: 'eue',
  layout() { return { S: 1.04, hy: 114 }; },
  prep(ctx) {
    const o = ctx.cos;
    o.color = '#c9a24a';
    o.pat = C.pattern(ctx, 'ogee', '#8a5a1e', null, 14);
    ctx.hairMode = 'short'; ctx.hairOpt = { hl: -35, th: 3, flow: 'down' };
  },
  body(ctx) {
    const { B, doc } = ctx;
    let s = kaftanRu(ctx);
    // バルミ（肩の大きな襟と円い聖像）
    const cape = curve([[B.bx - B.nwA - 4, B.ny - 10], [B.bx - 58, B.shY - 4], [B.bx - 70, B.shY + 24], [B.bx - 30, B.shY + 44], [B.bx, B.shY + 48], [B.bx + 30, B.shY + 44], [B.bx + 70, B.shY + 24], [B.bx + 58, B.shY - 4], [B.bx + B.nwA + 4, B.ny - 10], [B.bx, B.ny - 4]], true, 0.8);
    s += path(cape, doc.metal('#d0a840'), { stroke: INK, 'stroke-width': 0.8 });
    s += path(cape, C.pattern(ctx, 'dots', '#efe6d0', null, 5), { opacity: 0.6 });
    const med = [[-50, 10], [-26, 30], [0, 36], [26, 30], [50, 10]];
    for (const m of med) {
      const x = B.bx + m[0] + B.turn * 4, y = B.shY + m[1];
      s += el('circle', { cx: x, cy: y, r: 6, fill: doc.metal('#d8b24a'), stroke: INK, 'stroke-width': 0.5 }) + el('circle', { cx: x, cy: y, r: 4.2, fill: '#2a3a6a' }) + el('ellipse', { cx: x, cy: y + 0.5, rx: 1.8, ry: 2.6, fill: '#c89a6a' });
    }
    // 胸の十字架
    const cx = B.bx + B.turn * 6, cy = B.shY + 62;
    s += line('M' + n(cx) + ' ' + n(cy - 8) + 'v18M' + n(cx - 6) + ' ' + n(cy - 2) + 'h12', doc.metal('#d8b24a'), 3) + C.jewel(ctx, cx, cy - 2, 1.6, '#a8281e', { setting: false });
    return s;
  },
  hat(ctx) { return monomakh(ctx); },
};

module.exports = {
  ot: OT, pe: PE, pef: PEF, ar: AR, ka: KA, inmu: INMU, inhi: INHI, inmuf: INMUF, af: AF,
  eues: euStyle('eues'), eupt: euStyle('eupt'), euit: euStyle('euit'), eude: euStyle('eude'), euen: euStyle('euen'), eusc: euStyle('eusc'), eufr: euStyle('eufr'), eusw: euStyle('eusw'),
  euenf: womanStyle('en'), euscf: womanStyle('sc'), eufrf: womanStyle('fr'), euplf: womanStyle('pl'),
  euvn: EUVN, eucleric: EUCLERIC, eupope: EUPOPE, euknight: EUKNIGHT, euhu: EUHU, eupl: EUPL, euru: EURU, euruts: EURUTS,
  _default: euStyle('eues'),
  _west: { wrapTurban, kaftan, doublet, armor, order, flatCap, frenchHood, attifet, caul, gownWoman, furHat, monomakh, mozzetta, veilBack, veilFront },
};
