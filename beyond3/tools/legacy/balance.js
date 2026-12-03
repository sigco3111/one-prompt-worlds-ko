// バランス検証：工房の入れ替えの無料化（Phase 2A）が、遊びにどう影響するかを比べる
//   node beyond3/tools/balance.js [ゲーム数=16] [--hard] [--skill smart|casual] [--place smart|casual] [--strats A,B,C,D] [--conds NR,P1few,P1all,P2A] [--json 出力]
//
// 4 つの構築方針（A 光量増幅・B 光路制御・C ゾロ目特化・D 種火成長）を、4 つの条件で走らせる。
//   NR    ：組み替えをしない（部品を買って置くだけ）。比較の土台
//   P1few ：Phase 1 の決まり（入れ替え 1 貨）。部品を買ったあとに、入れ替えを 1 工房あたり 2 回まで（払うのをためらう遊び方）
//   P1all ：Phase 1 の決まり。まず思いどおりに組み替え（1 回 1 貨）、残りで部品を買う
//   P2A   ：Phase 2A の決まり（入れ替え無料）。組み替え → 買う → また組み替え
// 「P1all と P2A の差」＝無料化で浮いた貨幣の効果、「P1few と P1all の差」＝組み替えの自由の効果（どちらも Phase 1 の値段のまま）。
// 部品の値段・舟・報酬・ゾロ目の倍率などは、どの条件でも同じ（sim.js をそのまま使う）。
'use strict';
const LR = require('../../js/sim.js');
const F = require('../../js/flow.js');

const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const N = +(ARG.find(a => /^\d+$/.test(a)) || 16);
const HARD = ARG.includes('--hard');
const STRATS = opt('--strats', 'A,B,C,D').split(',');
const CONDS = opt('--conds', 'NR,P1few,P1all,P2A').split(',');
const OUT = opt('--json', null);
// 夜の腕前：smart（ずらしを全探索）／casual（危ない舟がいるときだけ、1 コマを試す。原版の検証ボットの「ふつう」と同じ）
const SKILL = opt('--skill', 'smart');
// 置き方：smart（買った部品を、いちばん良くなる場所へ）／casual（空いているコマか、同じ部品の上へ、適当に）
const PLACE = opt('--place', 'smart');

function prng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const CAP = [8, 12, 18, 30, 50].map(v => v * (HARD ? 1.5 : 1));

// ---------- 構築の評価（決まった停止位置の見本で計算する） ----------
function winAt(S, ps) { return S.reels.map((r, c) => { const n = r.strip.length, p = ps[c] % n; return [r.strip[p], r.strip[(p + 1) % n], r.strip[(p + 2) % n]]; }); }
function stats(S, sample) {
  let sumCap = 0, raw = 0, zoro = 0, grow = 0, maxl = 0, minl = 0;
  const night = Math.min(5, S.night), cap = CAP[night - 1];
  for (const ps of sample) {
    const res = LR.compute(winAt(S, ps), S.src), e = res.exits;
    sumCap += Math.min(e[0], cap) + Math.min(e[1], cap) + Math.min(e[2], cap);
    raw += e[0] + e[1] + e[2];
    zoro += res.zoro.length; grow += res.grow.length;
    maxl += Math.min(Math.max(e[0], e[1], e[2]), cap * 2);
    minl += Math.min(e[0], e[1], e[2], cap);
  }
  const k = sample.length;
  return { sumCap: sumCap / k, raw: raw / k, zoro: zoro / k, grow: grow / k, maxl: maxl / k, minl: minl / k, cap: cap };
}
const STRAT = {
  // A：光量増幅（足してから掛ける）
  A: { name: '光量増幅型', obj: s => s.sumCap + 0.03 * s.raw, pref: { flame: 1.3, lens: 1.4, ember: 0.8, up: 0.5, down: 0.5, prism: 0.7 }, wick: 1.2, zoroNudge: 3 },
  // B：光路制御（鏡で束ね、プリズムで配る。いちばん弱い海路と、いちばん強い海路の両方を見る）
  B: { name: '光路制御型', obj: s => s.sumCap + 0.6 * s.minl + 0.5 * s.maxl, pref: { flame: 1.0, lens: 1.0, ember: 0.8, up: 1.7, down: 1.7, prism: 1.8 }, wick: 1.0, zoroNudge: 3 },
  // C：ゾロ目特化（同じ部品を集め、横一列にそろう止まり方を増やす）
  C: { name: 'ゾロ目特化型', obj: s => s.sumCap + s.cap * 1.6 * s.zoro + 0.02 * s.raw, pref: null, wick: 0.8, zoroNudge: 10, holds: true },
  // D：種火成長（強い光が入る場所に種火を置いて育て、育ったら効く場所へ移す）
  D: { name: '種火成長型', obj: s => s.sumCap + 2.5 * s.grow + 0.03 * s.raw, pref: { flame: 1.0, lens: 1.1, ember: 2.2, up: 0.6, down: 0.6, prism: 0.8 }, wick: 1.0, zoroNudge: 3 },
};
function themeType(S) {
  // ゾロ目特化：いちばん多い（素通し以外の）部品の種類
  const cnt = {};
  for (const r of S.reels) for (const c of r.strip) if (c.t !== 'blank') cnt[c.t] = (cnt[c.t] || 0) + 1;
  let best = 'flame', bv = -1; for (const t in cnt) if (cnt[t] > bv) { bv = cnt[t]; best = t; }
  return best;
}
function prefOf(st, S, t) {
  if (st.pref) return st.pref[t] || 1;
  return t === themeType(S) ? 2.2 : (t === 'lens' || t === 'flame') ? 1.0 : 0.6;
}

// ---------- 組み替え（山登り：良くなる入れ替えを一つずつ探す） ----------
function planRearrange(S, st, sample, rnd, maxSwaps) {
  const T = JSON.parse(JSON.stringify({ reels: S.reels, src: S.src, night: S.night }));
  const cells = []; T.reels.forEach((r, c) => r.strip.forEach((x, i) => cells.push([c, i])));
  let cur = st.obj(stats(T, sample));
  const swaps = [];
  for (let it = 0; it < maxSwaps; it++) {
    let best = null;
    for (let k = 0; k < 48; k++) {
      const a = cells[Math.floor(rnd() * cells.length)], b = cells[Math.floor(rnd() * cells.length)];
      const A = T.reels[a[0]].strip[a[1]], B = T.reels[b[0]].strip[b[1]];
      if (A.t === B.t && A.lv === B.lv && (A.n || 0) === (B.n || 0)) continue;
      T.reels[a[0]].strip[a[1]] = B; T.reels[b[0]].strip[b[1]] = A;
      const v = st.obj(stats(T, sample));
      T.reels[a[0]].strip[a[1]] = A; T.reels[b[0]].strip[b[1]] = B;
      if (v > cur + 0.02 && (!best || v > best.v)) best = { v: v, a: a, b: b };
    }
    if (!best) break;
    const A = T.reels[best.a[0]].strip[best.a[1]];
    T.reels[best.a[0]].strip[best.a[1]] = T.reels[best.b[0]].strip[best.b[1]]; T.reels[best.b[0]].strip[best.b[1]] = A;
    swaps.push({ a: best.a, b: best.b, gain: best.v - cur }); cur = best.v;
  }
  return swaps;
}
// 計画した入れ替えを、進行のルール（flow.js）を通して行う（値段は決まりどおり）
function applySwaps(G, swaps, rec) {
  let done = 0;
  for (const s of swaps) {
    if (F.RULES.tapToMove) {
      F.dropHeld(G); F.cellAction(G, s.a[0], s.a[1]); const r = F.cellAction(G, s.b[0], s.b[1]);
      if (r.r !== 'moved') break;
    } else {
      if (G.S.coins < F.RULES.swapPrice) break;
      F.dropHeld(G); F.selectTool(G, 'swap'); F.cellAction(G, s.a[0], s.a[1]); const r = F.cellAction(G, s.b[0], s.b[1]); F.dropHeld(G);
      if (r.r !== 'swapped') break;
      rec.swapCoins += F.RULES.swapPrice;
    }
    done++;
  }
  F.dropHeld(G);
  rec.swaps += done;
  return done;
}

// ---------- 買いもの ----------
function bestPlacement(S, t, st, sample, base, rnd) {
  if (PLACE === 'casual' && rnd) {
    // 適当な置き方：空いているコマか、同じ部品の上（強化）を一つ選ぶ（得になるかどうかは見ない）
    const cand = [];
    S.reels.forEach((r, c) => r.strip.forEach((cell, i) => { const k = LR.placeResult(cell, t); if (k === 'upgrade' || cell.t === 'blank') cand.push([c, i, k]); }));
    if (!cand.length) return null;
    const [c, i, kind] = cand[Math.floor(rnd() * cand.length)];
    const old = S.reels[c].strip[i];
    S.reels[c].strip[i] = kind === 'upgrade' ? Object.assign({}, old, { lv: old.lv + 1 }) : LR.cell(t);
    const g = st.obj(stats(S, sample)) - base;
    S.reels[c].strip[i] = old;
    return { c: c, i: i, g: Math.max(g, 0.05), kind: kind };
  }
  let best = null;
  S.reels.forEach((r, c) => r.strip.forEach((cell, i) => {
    const kind = LR.placeResult(cell, t);
    if (!kind) return;
    if (kind === 'replace' && cell.t !== 'blank') return;      // 持っている部品は捨てない
    const old = r.strip[i];
    r.strip[i] = kind === 'upgrade' ? Object.assign({}, old, { lv: old.lv + 1 }) : LR.cell(t);
    const g = st.obj(stats(S, sample)) - base;
    r.strip[i] = old;
    if (!best || g > best.g) best = { c: c, i: i, g: g, kind: kind };
  }));
  return best;
}
function shop(G, st, sample, rnd, rec) {
  const S = G.S;
  for (let guard = 0; guard < 16; guard++) {
    const base = st.obj(stats(S, sample));
    let best = null;
    S.offers.forEach((o, k) => {
      if (o.sold || LR.PRICE[o.t] > S.coins) return;
      const b = bestPlacement(S, o.t, st, sample, base, rnd);
      if (!b || b.g <= 0.01) return;
      const v = b.g / LR.PRICE[o.t] * prefOf(st, S, o.t);
      if (!best || v > best.v) best = { v: v, k: k, b: b, t: o.t };
    });
    if (S.src < LR.MAX_SRC && LR.wickPrice(S) <= S.coins) {
      S.src++; const g = st.obj(stats(S, sample)) - base; S.src--;
      const v = g / LR.wickPrice(S) * st.wick;
      if (g > 0.01 && (!best || v > best.v)) best = { v: v, wick: true };
    }
    if (!best) {
      if (S.coins >= 6 && G.shop.rerolls < 3) { F.reroll(G); rec.reroll++; continue; }
      break;
    }
    if (best.wick) { const p = LR.wickPrice(S); if (F.buyWick(G) === 'ok') { rec.wick++; rec.partCoins += p; } continue; }
    F.dropHeld(G);
    if (F.selectOffer(G, best.k) !== 'on') break;
    const r = F.cellAction(G, best.b.c, best.b.i);
    if (r.r === 'placed' || r.r === 'upgraded') { rec.partCoins += LR.PRICE[best.t]; rec[r.r === 'upgraded' ? 'upgrades' : 'adds']++; }
    F.dropHeld(G);
  }
}
function makeSample(S, rnd, k) { return Array.from({ length: k }, () => S.reels.map(r => Math.floor(rnd() * 64))); }

// ---------- 夜の手番 ----------
const urgent = sh => sh.dist - LR.SHIP[sh.type].speed <= 0.01;
function valueOf(S, offs, st) {
  const res = LR.compute(LR.windowOf(S, offs), S.src), hit = LR.hitLanes(S, res.exits, false);
  let v = 0;
  const guided = new Set(hit.guided.map(x => x.id));
  for (const sh of S.ships) { if (guided.has(sh.id)) v += 10 + (urgent(sh) ? 30 : 0); else if (urgent(sh)) v -= 30; }
  for (const l of hit.lanes) for (const h of l.hits) { const sh = S.ships.find(x => x.id === h.id); v += h.take * (sh.type === 'fog' ? 0 : 1.2 / Math.max(1, sh.dist)); }
  v += res.grow.length * 2 + res.zoro.length * st.zoroNudge;
  return v;
}
function casualOffs(G, st) {
  const S = G.S, n = S.reels.length;
  if (!S.ships.some(urgent) || S.tokens < 1) return new Array(n).fill(0);
  let best = { v: valueOf(S, new Array(n).fill(0), st), offs: new Array(n).fill(0) };
  for (let c = 0; c < n; c++) for (const o of [-1, 1]) { const offs = new Array(n).fill(0); offs[c] = o; const v = valueOf(S, offs, st) - 4; if (v > best.v) best = { v: v, offs: offs }; }
  return best.offs;
}
function bestOffs(G, st) {
  if (SKILL === 'casual') return casualOffs(G, st);
  const S = G.S, n = S.reels.length, cur = new Array(n).fill(0);
  let best = { v: valueOf(S, cur, st), offs: cur.slice() };
  const rec = (c, cost) => {
    if (c === n) { if (!cost) return; const v = valueOf(S, cur, st) - cost * 4; if (v > best.v) best = { v: v, offs: cur.slice() }; return; }
    for (let o = -2; o <= 2; o++) { if (cost + Math.abs(o) > S.tokens) continue; cur[c] = o; rec(c + 1, cost + Math.abs(o)); }
    cur[c] = 0;
  };
  rec(0, 0);
  return best.offs;
}
function holdsFor(G, st) {
  if (!st.holds || SKILL === 'casual') return;
  const S = G.S, n = S.reels.length, th = themeType(S);
  let used = 0;
  for (let c = 0; c < n && used < n - 2 && used < S.tokens - 1; c++) {
    let k = 0; for (let r = 0; r < 3; r++) if (LR.cellAt(S.reels[c], r).t === th) k++;
    if (k >= 2 && F.toggleHold(G, c) === 'on') used++;
  }
}

// ---------- 1 ゲーム ----------
function play(seed, sk, cond) {
  F.setRules(cond === 'P2A' ? F.PHASE2A : F.PHASE1);
  const st = STRAT[sk], rnd = prng(seed * 13 + 5);
  const G = F.create({});
  G.S = LR.newGame(seed, HARD);
  F.beginNight(G); F.dismissIntro(G);
  const rec = { seed: seed, nights: [], wrecks: 0, retries: 0, swaps: 0, swapCoins: 0, partCoins: 0, adds: 0, upgrades: 0, wick: 0, reroll: 0, bestShot: 0, zoros: 0, cleared: false, shops: 0, swapShops: 0, gainSum: 0, example: null };
  let attempts = 1, turns = 0, w0 = 0;
  const doShop = () => {
    rec.shops++;
    const S = G.S;
    const sample = makeSample(S, rnd, 140);
    const before = cond === 'P2A' || cond === 'P1all' ? JSON.stringify(S.reels.map(r => r.strip.map(c => c.t[0] + (c.lv > 1 ? c.lv : '') + (c.t === 'ember' ? c.n : '')).join(''))) : null;
    if (cond === 'P2A' || cond === 'P1all') {
      const v0 = st.obj(stats(S, sample));
      const sw = planRearrange(S, st, sample, rnd, cond === 'P2A' ? 24 : Math.min(24, S.coins));
      const done = applySwaps(G, sw, rec);
      if (done) { rec.swapShops++; const v1 = st.obj(stats(G.S, sample)); rec.gainSum += v1 - v0; if (!rec.example && done >= 3) rec.example = { night: S.night, before: before, after: JSON.stringify(G.S.reels.map(r => r.strip.map(c => c.t[0] + (c.lv > 1 ? c.lv : '') + (c.t === 'ember' ? c.n : '')).join(''))), swaps: done, gain: +(v1 - v0).toFixed(2) }; }
    }
    shop(G, st, sample, rnd, rec);
    if (cond === 'P2A') { const sw = planRearrange(G.S, st, sample, rnd, 24); applySwaps(G, sw, rec); }
    if (cond === 'P1few') { const sw = planRearrange(G.S, st, sample, rnd, 2); if (applySwaps(G, sw, rec)) rec.swapShops++; }
  };
  for (let step = 0; step < 900; step++) {
    if (G.phase === 'ready') {
      holdsFor(G, st);
      F.spin(G); F.stopped(G);
      const offs = bestOffs(G, st);
      offs.forEach((o, c) => { const d = o > 0 ? 1 : -1; for (let k = 0; k < Math.abs(o); k++) F.nudge(G, c, d); });
      const ev = F.fire(G); turns++;
      if (ev.res.zoro.length) rec.zoros++;
      const adv = F.advance(G);
      F.afterAdvance(G, adv, ev);
    } else if (G.phase === 'shop' && G.shop.mode === 'cargo') {
      // 積み荷：いちばん良くなる置き場所へ
      const S = G.S, sample = makeSample(S, rnd, 80), base = st.obj(stats(S, sample));
      let best = null;
      G.shop.offers.forEach((o, k) => { const b = bestPlacement(S, o.t, st, sample, base); if (b && (!best || b.g * prefOf(st, S, o.t) > best.v)) best = { v: b.g * prefOf(st, S, o.t), k: k, b: b }; });
      if (best) { F.selectOffer(G, best.k); const r = F.cellAction(G, best.b.c, best.b.i); if (G.shop.busy) { F.cargoDone(G); continue; } void r; }
      F.leaveShop(G);
    } else if (G.phase === 'dawn') {
      rec.nights.push({ night: G.S.night, attempts: attempts, wrecks: G.S.wrecks - w0, turns: turns });
      attempts = 1; turns = 0;
      const r = F.dawnNext(G);
      if (r === 'ending') { rec.cleared = true; break; }
      doShop();
      F.leaveShop(G); F.dismissIntro(G); w0 = G.S.wrecks;
    } else if (G.phase === 'fail') {
      attempts++; turns = 0;
      if (attempts > 8) { rec.stuck = G.S.night; break; }
      F.retry(G); doShop(); F.leaveShop(G); F.dismissIntro(G); w0 = G.S.wrecks;
    } else if (G.phase === 'intro') F.dismissIntro(G);
    else break;
  }
  const S = G.S;
  rec.wrecks = S.wrecks; rec.retries = S.retries; rec.bestShot = S.bestShot; rec.stars = S.stars; rec.guided = S.guided;
  rec.final = {}; for (const r of S.reels) for (const c of r.strip) rec.final[c.t] = (rec.final[c.t] || 0) + 1;
  rec.lens = S.reels.map(r => r.strip.length).join('/');
  rec.src = S.src; rec.maxEmber = Math.max(0, ...S.reels.map(r => Math.max(0, ...r.strip.filter(c => c.t === 'ember').map(c => c.n))));
  return rec;
}

// ---------- 集計 ----------
const avg = (a, f) => a.length ? a.reduce((s, x) => s + f(x), 0) / a.length : 0;
const results = {};
const t0 = Date.now();
for (const sk of STRATS) for (const cond of CONDS) {
  const runs = [];
  for (let g = 0; g < N; g++) runs.push(play(1000 + g * 7919, sk, cond));
  results[sk + ':' + cond] = runs;
  const first = [1, 2, 3, 4, 5].map(n => { const ns = runs.map(r => r.nights.find(x => x.night === n)).filter(Boolean); return ns.length ? Math.round(100 * ns.filter(x => x.attempts === 1).length / ns.length) : null; });
  const fe = {}; for (const r of runs) for (const t in r.final) fe[t] = (fe[t] || 0) + r.final[t] / runs.length;
  const fes = ['flame', 'lens', 'up', 'down', 'prism', 'ember', 'blank'].map(t => t[0].toUpperCase() + (fe[t] || 0).toFixed(1)).join(' ');
  console.log(`${STRAT[sk].name}(${sk}) ${cond.padEnd(5)} | 完走 ${runs.filter(r => r.cleared).length}/${N} | 初回突破% ${first.map(x => x == null ? '-' : x).join('/')} | 難破 ${avg(runs, r => r.wrecks).toFixed(2)} やり直し ${avg(runs, r => r.retries).toFixed(2)} | 部品に使った貨 ${avg(runs, r => r.partCoins).toFixed(1)} 入れ替えに ${avg(runs, r => r.swapCoins).toFixed(1)} 回数 ${avg(runs, r => r.swaps).toFixed(1)} | 最大光 ${avg(runs, r => r.bestShot).toFixed(0)} ゾロ目 ${avg(runs, r => r.zoros).toFixed(1)} 星 ${avg(runs, r => r.stars).toFixed(0)} | 最終 ${fes} 種火最大 ${avg(runs, r => r.maxEmber).toFixed(1)}`);
}
console.log(`\n${HARD ? '荒海' : '通常'}・夜の腕前 ${SKILL}・置き方 ${PLACE}・各 ${N} ゲーム・${((Date.now() - t0) / 1000).toFixed(0)} 秒`);
if (OUT) require('fs').writeFileSync(OUT, JSON.stringify({ hard: HARD, skill: SKILL, place: PLACE, n: N, results: results }));
