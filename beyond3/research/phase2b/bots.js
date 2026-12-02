// LUMEN REEL Beyond — Phase 2B 研究用ボット（8 つの方策）
// どの方策も engine.js（研究用ルール）だけを使う。ゲーム本体のコードや保存データには触れない。
//
//   simple ：単純型。部品は空いたコマへ適当に置く。組み替え・固定・ずらしをしない
//   basic  ：基本型。部品は良い場所へ置き、組み替えは 1 工房 3 回まで。危ない舟がいるときだけ 1 コマずらす
//   A      ：光量増幅型。炎とレンズで「足してから掛ける」
//   B      ：光路制御型。鏡・プリズム（・集光器）で、いちばん弱い海路と強い海路の両方を育てる
//   C      ：ゾロ目特化型。いちばん多い種類を集め、固定とずらしで横一列をそろえる
//   D      ：種火成長型。強い光が入る場所に種火（・蓄光石）を置いて育てる
//   mixed  ：混成型。次の夜の予告（船の種類）を見て、評価の重みと組み替えを毎夜変える
//   opt    ：高度な最適化型。乱数の先読み（固定の候補ごとに出目を試す）と次の夜の船の一覧を使う。
//            通常のプレイヤーが使えない内部情報を使うので、他の方策とは分けて扱う
'use strict';
const E = require('./engine.js');
const B = {};

B.prng = function (seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---------- 夜の要求の目安（構築の評価で、使いきれない光を数えすぎないための上限） ----------
B.capOf = function (R, night, hard) {
  const def = R.nights[Math.max(1, Math.min(night, R.nights.length)) - 1];
  const mul = hard ? (def.hardMul || R.hardMul || 1.5) : 1;
  let m = 0;
  for (const e of (hard && def.hardShips) || def.ships) {
    const t = e[1], need = e[2], k = (e[3] && e[3].k) || 4;
    const v = t === 'liner' ? need / 5 : t === 'twin' ? need / 2 : t === 'flot' ? need * k / 1.5 : need;
    if (v > m) m = v;
  }
  return Math.max(4, m * mul);
};
// 夜の特徴（夜の予告に出る情報：船の種類と数、カモメ）
B.features = function (R, night) {
  const def = R.nights[Math.max(1, Math.min(night, R.nights.length)) - 1];
  const f = { boat: 0, fast: 0, fog: 0, cargo: 0, liner: 0, twin: 0, flot: 0, n: def.ships.length, gulls: (def.gulls || []).reduce((a, g) => a + g[1], 0) };
  for (const e of def.ships) f[e[1]]++;
  return f;
};

// ---------- 構築の評価（決まった止まり方の見本で計算する） ----------
B.makeSample = (S, rnd, k) => Array.from({ length: k }, () => S.reels.map(() => Math.floor(rnd() * 840)));   // 840 は 5〜8 の公倍数
function winAt(S, ps) { return S.reels.map((r, c) => { const s = r.strip, n = s.length, p = ps[c] % n; return [s[p], s[(p + 1) % n], s[(p + 2) % n]]; }); }
B.stats = function (S, R, sample, cap) {
  let sumCap = 0, raw = 0, zoro = 0, grow = 0, maxl = 0, minl = 0, glow = 0;
  for (const ps of sample) {
    const res = E.compute(winAt(S, ps), S.src, R), e = res.exits;
    const a = Math.min(e[0], cap), b = Math.min(e[1], cap), c = Math.min(e[2], cap);
    sumCap += a + b + c; raw += e[0] + e[1] + e[2];
    zoro += res.zoro.length; grow += res.grow.length;
    maxl += Math.min(Math.max(e[0], e[1], e[2]), cap * 2); minl += Math.min(a, b, c);
    for (const g of res.glow) glow += Math.min(g.p * (R.glowRate || 0.5), cap);
  }
  const k = sample.length;
  return { sumCap: sumCap / k, raw: raw / k, zoro: zoro / k, grow: grow / k, maxl: maxl / k, minl: minl / k, glow: glow / k, cap: cap };
};

// ---------- 方策 ----------
const PREF_A = { flame: 1.3, lens: 1.4, ember: 0.8, up: 0.5, down: 0.5, prism: 0.7, col: 0.7, glow: 1.0, wild: 0.3 };
const PREF_B = { flame: 1.0, lens: 1.0, ember: 0.8, up: 1.7, down: 1.7, prism: 1.8, col: 1.8, glow: 0.7, wild: 0.4 };
const PREF_D = { flame: 1.0, lens: 1.1, ember: 2.2, up: 0.6, down: 0.6, prism: 0.8, col: 0.9, glow: 1.6, wild: 0.3 };
B.POLICY = {
  simple: { name: '単純型', obj: s => s.sumCap, place: 'random', swaps: 0, night: 'none', pref: { flame: 1.2, lens: 1.2 }, wick: 1, zen: 0, remove: false, reroll: false, zoroNudge: 0 },
  basic: { name: '基本型', obj: s => s.sumCap + 0.02 * s.raw, place: 'smart', swaps: 3, night: 'casual', pref: null, wick: 1, zen: 0.4, remove: false, reroll: false, zoroNudge: 2 },
  A: { name: '光量増幅型', obj: s => s.sumCap + 0.03 * s.raw + 0.5 * s.glow, place: 'smart', swaps: 24, night: 'smart', pref: PREF_A, wick: 1.2, zen: 0.6, remove: true, reroll: true, zoroNudge: 3 },
  B: { name: '光路制御型', obj: s => s.sumCap + 0.6 * s.minl + 0.5 * s.maxl, place: 'smart', swaps: 24, night: 'smart', pref: PREF_B, wick: 1.0, zen: 0.6, remove: true, reroll: true, zoroNudge: 3 },
  C: { name: 'ゾロ目特化型', obj: s => s.sumCap + s.cap * 1.6 * s.zoro + 0.02 * s.raw, place: 'smart', swaps: 24, night: 'smart', pref: 'theme', wick: 0.8, zen: 1.0, remove: true, reroll: true, zoroNudge: 10, holds: true },
  D: { name: '種火成長型', obj: s => s.sumCap + 2.5 * s.grow + 0.03 * s.raw + 0.8 * s.glow, place: 'smart', swaps: 24, night: 'smart', pref: PREF_D, wick: 1.0, zen: 0.6, remove: true, reroll: true, zoroNudge: 3 },
  mixed: { name: '混成型', obj: null, adaptive: true, place: 'smart', swaps: 24, night: 'smart', pref: 'adaptive', wick: 1.1, zen: 0.7, remove: true, reroll: true, zoroNudge: 5, holds: 'adaptive' },
  opt: { name: '高度な最適化型（内部情報）', obj: null, adaptive: true, place: 'smart', swaps: 32, night: 'peek', pref: 'adaptive', wick: 1.1, zen: 0.8, remove: true, reroll: true, zoroNudge: 5, sample: 96 },
};
// 新部品の価値を調べるための派生（その部品を強く好む。通常の比較には入れない）
B.POLICY.Bcol = Object.assign({}, B.POLICY.B, { name: '光路制御型＋集光器を好む', pref: Object.assign({}, PREF_B, { col: 4.0 }), obj: s => s.sumCap + 0.4 * s.minl + 0.8 * s.maxl });
B.POLICY.Dglow = Object.assign({}, B.POLICY.D, { name: '種火成長型＋蓄光石を好む', pref: Object.assign({}, PREF_D, { glow: 4.0 }), obj: s => s.sumCap + 2.5 * s.grow + 0.03 * s.raw + 1.5 * s.glow });
B.POLICY.Cwild = Object.assign({}, B.POLICY.C, { name: 'ゾロ目特化型＋万華鏡を好む' });
B.ORDER = ['simple', 'basic', 'A', 'B', 'C', 'D', 'mixed', 'opt', 'Bcol', 'Dglow', 'Cwild'];

function themeType(S) {
  const cnt = {};
  for (const r of S.reels) for (const c of r.strip) if (c.t !== 'blank' && c.t !== 'wild') cnt[c.t] = (cnt[c.t] || 0) + 1;
  let best = 'flame', bv = -1; for (const t in cnt) if (cnt[t] > bv) { bv = cnt[t]; best = t; }
  return best;
}
// 混成型：次の夜の船を見て、評価の重みを決める（霧・船団＝一点集中、ひかり丸・双胴船＝配分、ふつう＝総量）
B.adaptiveMode = function (R, night) {
  const f = B.features(R, night), n = Math.max(1, f.n);
  const conc = (f.fog + 2 * f.flot) / n, dist = (3 * f.liner + 2 * f.twin) / n;
  if (dist >= 0.18) return 'dist';
  if (conc >= 0.3) return 'conc';
  return 'amp';
};
function objOf(P, R, night) {
  if (!P.adaptive) return P.obj;
  const m = B.adaptiveMode(R, night);
  if (m === 'dist') return s => s.sumCap + 1.0 * s.minl + 0.2 * s.maxl + 0.02 * s.raw + 0.4 * s.glow + s.cap * 0.4 * s.zoro;
  if (m === 'conc') return s => s.sumCap + 0.9 * s.maxl + 0.02 * s.raw + 0.5 * s.glow + s.cap * 0.4 * s.zoro;
  return s => s.sumCap + 0.3 * s.minl + 0.3 * s.maxl + 0.03 * s.raw + 0.6 * s.glow + 1.2 * s.grow + s.cap * 0.5 * s.zoro;
}
function prefOf(P, S, R, night, t) {
  if (P.pref === 'theme') return t === themeType(S) ? 2.2 : t === 'wild' ? 2.5 : (t === 'lens' || t === 'flame') ? 1.0 : 0.6;
  if (P.pref === 'adaptive') {
    const m = B.adaptiveMode(R, night);
    const base = m === 'dist' ? PREF_B : m === 'conc' ? { flame: 1.2, lens: 1.4, ember: 1.0, up: 1.2, down: 1.2, prism: 1.0, col: 1.6, glow: 1.2, wild: 0.6 } : PREF_A;
    return base[t] || 1;
  }
  if (P.pref) return P.pref[t] || 0.6;
  return 1;
}

// ---------- 工房 ----------
// 組み替え（山登り：良くなる入れ替えを一つずつ探す）。入れ替えは無料（Phase 2A の決まり）
function rearrange(S, R, obj, sample, cap, rnd, maxSwaps) {
  const cells = []; S.reels.forEach((r, c) => r.strip.forEach((x, i) => cells.push([c, i])));
  let cur = obj(B.stats(S, R, sample, cap)), done = 0;
  for (let it = 0; it < maxSwaps; it++) {
    let best = null;
    for (let k = 0; k < 40; k++) {
      const a = cells[Math.floor(rnd() * cells.length)], b = cells[Math.floor(rnd() * cells.length)];
      const A = S.reels[a[0]].strip[a[1]], Bc = S.reels[b[0]].strip[b[1]];
      if (A.t === Bc.t && A.lv === Bc.lv && (A.n || 0) === (Bc.n || 0)) continue;
      if (!E.swapOk(R, S, a[0], a[1], b[0], b[1])) continue;
      E.swap(S, a[0], a[1], b[0], b[1]);
      const v = obj(B.stats(S, R, sample, cap));
      E.swap(S, a[0], a[1], b[0], b[1]);
      if (v > cur + 0.02 && (!best || v > best.v)) best = { v: v, a: a, b: b };
    }
    if (!best) break;
    E.swap(S, best.a[0], best.a[1], best.b[0], best.b[1]); cur = best.v; done++;
  }
  return done;
}
function bestPlacement(S, R, t, obj, sample, cap, base, P, rnd, budget) {
  if (P.place === 'random') {
    const cand = [];
    S.reels.forEach((r, c) => r.strip.forEach((cell, i) => { const k = E.placeResult(R, S, cell, t); if ((k === 'upgrade' || (k && cell.t === 'blank')) && E.placeOk(R, S, c, i, t)) cand.push([c, i, k]); }));
    if (!cand.length) return null;
    const [c, i, kind] = cand[Math.floor(rnd() * cand.length)];
    return { c: c, i: i, g: 0.5, kind: kind };
  }
  const full = !S.reels.some(r => r.strip.some(x => x.t === 'blank'));
  let best = null;
  S.reels.forEach((r, c) => r.strip.forEach((cell, i) => {
    const kind = E.placeResult(R, S, cell, t);
    if (!kind) return;
    if (!E.placeOk(R, S, c, i, t)) return;
    const cost = E.placeCost(R, S, cell, t);
    if (budget != null && cost > budget) return;
    if (kind === 'replace' && cell.t !== 'blank' && !(full && cell.lv === 1 && !(cell.t === 'ember' && cell.n > 2) && !(cell.t === 'glow'))) return;
    const old = r.strip[i];
    r.strip[i] = kind === 'upgrade' ? Object.assign({}, old, { lv: old.lv + 1 }) : E.cell(t);
    const g = obj(B.stats(S, R, sample, cap)) - base;
    r.strip[i] = old;
    // 値段が場所で変わる（強化が高くなる決まり）ときは、値段あたりの伸びで選ぶ
    const key = R.upPrice ? g / cost : g;
    if (!best || key > best.key) best = { c: c, i: i, g: g, kind: kind, key: key };
  }));
  if (best && best.kind === 'replace' && S.reels[best.c].strip[best.i].t !== 'blank' && best.g < 0.05 * Math.max(1, base)) return null;
  return best;
}
const wickCap = (R, night) => typeof R.wick.cap === 'function' ? R.wick.cap(night) : R.wick.cap;
const zenCap = (R, night) => typeof R.zen.cap === 'function' ? R.zen.cap(night) : R.zen.cap;
B.wickCap = wickCap; B.zenCap = zenCap;

// 工房での買いもの一式。ctx = { rnd, upcoming（次に挑む夜）, rec（集計用） }
B.shop = function (S, R, pk, ctx) {
  const P = B.POLICY[pk], rnd = ctx.rnd, rec = ctx.rec, night = ctx.upcoming;
  const cap = B.capOf(R, night, S.hard), obj = objOf(P, R, night);
  const sample = B.makeSample(S, rnd, P.sample || (P.place === 'random' ? 24 : 56));
  if (P.swaps) rec.swaps += rearrange(S, R, obj, sample, cap, rnd, P.swaps);
  let rerolls = 0;
  for (let guard = 0; guard < 24; guard++) {
    const base = obj(B.stats(S, R, sample, cap));
    let best = null;
    S.offers.forEach((o, k) => {
      if (o.sold || E.price(R, o.t, S) > S.coins) return;
      const b = bestPlacement(S, R, o.t, obj, sample, cap, base, P, rnd, S.coins);
      if (!b || b.g <= 0.01) return;
      const price = E.placeCost(R, S, S.reels[b.c].strip[b.i], o.t);
      if (price > S.coins) return;
      const v = b.g / price * prefOf(P, S, R, night, o.t);
      if (!best || v > best.v) best = { v: v, k: k, b: b, t: o.t, price: price };
    });
    if (S.src < wickCap(R, night) && E.wickPrice(R, S) <= S.coins && P.wick > 0) {
      S.src++; const g = obj(B.stats(S, R, sample, cap)) - base; S.src--;
      const v = g / E.wickPrice(R, S) * P.wick;
      if (g > 0.01 && (!best || v > best.v)) best = { v: v, wick: true };
    }
    if (P.zen > 0 && S.maxTokens < zenCap(R, night) && E.zenPrice(R, S) <= S.coins && night >= 3) {
      const v = 0.05 * Math.max(1, base) * P.zen / E.zenPrice(R, S);
      if (!best || v > best.v) best = { v: v, zen: true };
    }
    if (P.remove && R.remove) {
      const rp = E.removePrice(R, S);
      if (rp <= S.coins) S.reels.forEach((r, c) => {
        if (!E.canRemove(R, S, c)) return;
        const i = r.strip.findIndex(x => x.t === 'blank');
        if (i < 0) return;
        const saved = JSON.stringify(r);
        E.remove(S, c, i); S.removes--;
        const g = obj(B.stats(S, R, sample, cap)) - base;
        S.reels[c] = JSON.parse(saved);
        const v = g / rp;
        if (g > 0.01 && (!best || v > best.v)) best = { v: v, remove: [c, i], price: rp };
      });
    }
    if (!best) {
      const rp = (R.reroll || 1) + rerolls;
      if (P.reroll && S.coins >= rp + 6 && rerolls < 2) { S.coins -= rp; rec.spentReroll += rp; rerolls++; E.rollOffers(S, R); continue; }
      break;
    }
    if (best.wick) { const p = E.wickPrice(R, S); S.coins -= p; S.src++; S.wickLv++; rec.spentWick += p; rec.wickBuys++; continue; }
    if (best.zen) { const p = E.zenPrice(R, S); S.coins -= p; S.maxTokens++; S.zenLv++; rec.spentZen += p; rec.zenBuys++; continue; }
    if (best.remove) { S.coins -= best.price; E.remove(S, best.remove[0], best.remove[1]); rec.spentRemove += best.price; rec.removes++; continue; }
    const kind = E.place(R, S, best.b.c, best.b.i, best.t);
    if (!kind) break;
    S.coins -= best.price; S.offers[best.k].sold = true;
    if (kind === 'upgrade') { rec.upgrades++; rec.spentUpg += best.price; } else { rec.buys++; rec.spentParts += best.price; rec.bought[best.t] = (rec.bought[best.t] || 0) + 1; }
  }
  if (P.swaps) rec.swaps += rearrange(S, R, obj, sample, cap, rnd, P.swaps);
};
// 積み荷（貨物船）：3 つの中から無料で 1 つ
B.cargo = function (S, R, pk, ctx, offers) {
  const P = B.POLICY[pk], rnd = ctx.rnd, night = S.night;
  const cap = B.capOf(R, night, S.hard), obj = objOf(P, R, night);
  const sample = B.makeSample(S, rnd, P.place === 'random' ? 16 : 32), base = obj(B.stats(S, R, sample, cap));
  let best = null;
  offers.forEach(t => { const b = bestPlacement(S, R, t, obj, sample, cap, base, P, rnd); if (b && (!best || b.g * prefOf(P, S, R, night, t) > best.v)) best = { v: b.g * prefOf(P, S, R, night, t), t: t, b: b }; });
  if (!best || (P.place !== 'random' && best.b.g <= 0)) return null;
  E.place(R, S, best.b.c, best.b.i, best.t);
  return best.t;
};

// ---------- 夜の手番 ----------
B.urgent = (R, sh) => sh.dist - E.speed(R, sh.type) <= 0.01;
// 手番の価値（舟を導く・危ない舟を守る・光を少しずつ届ける・種火を育てる・ゾロ目）
B.value = function (S, R, offs, zoroNudge) {
  const res = E.compute(E.windowOf(S, offs), S.src, R), hit = E.hitLanes(S, res.exits, false);
  let v = 0, lost = 0;
  const guided = new Set(hit.guided.map(x => x.id));
  for (const sh of S.ships) {
    const urg = B.urgent(R, sh), big = sh.type === 'liner' ? 8 : 1;
    if (guided.has(sh.id)) v += 10 + (urg ? 30 * big : 0);
    else if (urg) { v -= 30 * big; lost++; }
  }
  for (const l of hit.lanes) for (const h of l.hits) {
    const sh = S.ships.find(x => x.id === h.id);
    v += h.take * (sh.type === 'fog' ? 0 : 1.2 / Math.max(1, sh.dist));
    if (h.boats) v += 4 * h.boats;
  }
  v += res.grow.length * 2 + res.zoro.length * (zoroNudge || 0);
  for (const g of res.glow) v += 0.03 * g.p;
  return { v: v, res: res, hit: hit, lost: lost, guided: hit.guided.length };
};
// ずらしの全探索（各リール -2〜+2、使うゼンマイは手持ちまで、1 ゼンマイあたり 4 点の費用）
B.search = function (S, R, tokens, zoroNudge, range) {
  const n = S.reels.length, cur = new Array(n).fill(0), lim = Math.min(tokens, R.nudgeCost || 6), rg = range || 2;
  const z = B.value(S, R, cur, zoroNudge);
  let best = { v: z.v, offs: cur.slice(), ev: z };
  const rec = (c, cost) => {
    if (c === n) { if (!cost) return; const e = B.value(S, R, cur, zoroNudge), v = e.v - cost * 4; if (v > best.v) best = { v: v, offs: cur.slice(), ev: e }; return; }
    for (let o = -rg; o <= rg; o++) { if (cost + Math.abs(o) > lim) continue; cur[c] = o; rec(c + 1, cost + Math.abs(o)); }
    cur[c] = 0;
  };
  rec(0, 0);
  best.zero = z;
  return best;
};
function casualOffs(S, R) {
  const n = S.reels.length, zero = new Array(n).fill(0);
  if (!S.ships.some(sh => B.urgent(R, sh)) || S.tokens < 1) return zero;
  let best = { v: B.value(S, R, zero, 2).v, offs: zero };
  for (let c = 0; c < n; c++) for (const o of [-1, 1]) { const offs = zero.slice(); offs[c] = o; const v = B.value(S, R, offs, 2).v - 4; if (v > best.v) best = { v: v, offs: offs }; }
  return best.offs;
}
B.maxHolds = (R, S) => Math.min(S.tokens, S.reels.length - 1, R.maxHolds != null ? R.maxHolds : 9);
// 固定（回す前）。C はいちばん多い種類が 2 段以上見えているリールを、混成型はゾロ目の芽があるときだけ固定する
B.holds = function (S, R, pk, ctx) {
  const P = B.POLICY[pk], n = S.reels.length, holds = new Array(n).fill(false);
  if (P.night === 'peek') return peekHolds(S, R, P);
  const useHolds = P.holds === true || (P.holds === 'adaptive' && S.tokens >= 3);
  if (!useHolds || P.night !== 'smart') return holds;
  const th = themeType(S);
  let used = 0;
  const lim = Math.min(B.maxHolds(R, S), n - 2, S.tokens - 1);
  for (let c = 0; c < n && used < lim; c++) {
    let k = 0; for (let r = 0; r < 3; r++) { const t = E.cellAt(S.reels[c], r).t; if (t === th || t === 'wild') k++; }
    if (k >= (P.holds === true ? 2 : 3)) { holds[c] = true; used++; }
  }
  return holds;
};
// 最適化型：固定の候補（0〜2 本）ごとに、乱数を先読みして出目を試し、ずらしまで含めた最善を選ぶ
function peekHolds(S, R, P) {
  const n = S.reels.length, lim = B.maxHolds(R, S);
  const cands = [[]];
  for (let a = 0; a < n; a++) { if (lim >= 1) cands.push([a]); for (let b = a + 1; b < n; b++) if (lim >= 2) cands.push([a, b]); }
  let best = null;
  for (const hs of cands) {
    const T = { reels: S.reels.map(r => ({ strip: r.strip, pos: r.pos })), st: Object.assign({}, S.st), rs: S.rs, tokens: S.tokens, src: S.src, ships: S.ships };
    const holds = new Array(n).fill(false); hs.forEach(c => holds[c] = true);
    E.spin(T, R, holds);
    const b = B.search(T, R, T.tokens, P.zoroNudge, 2);
    const v = b.v - hs.length * 4;
    if (!best || v > best.v) best = { v: v, holds: holds };
  }
  return best.holds;
}
B.offs = function (S, R, pk) {
  const P = B.POLICY[pk], n = S.reels.length;
  if (P.night === 'none') return { offs: new Array(n).fill(0) };
  if (P.night === 'casual') return { offs: casualOffs(S, R) };
  const b = B.search(S, R, S.tokens, P.zoroNudge, 2);
  return { offs: b.offs, search: b };
};

module.exports = B;
