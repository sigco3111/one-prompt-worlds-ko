// LUMEN REEL Beyond — Phase 3F 研究用ボット
// Phase 2B の方策（basic・A・B・C・D・mixed）はそのまま使い、夜の操作にだけ「鏡の回転」を足す。
// 新しい方策（H・Dt・M・K・X）は、Phase 2B のボットの弱点を直したもの：
//   ・リールの圧縮：空きコマだけでなく、価値の低くなった部品も外す（removeAny）
//   ・埋まったリールでの置き換えに積極的（replaceAny）
//   ・構築の評価に「次の夜の船の並び」を使う（cover）。船のいない海路の光は価値がなく、足りない海路へ回せると価値がある。
//     鏡の回転（1 個）と 1 コマのずらしで届く分も数えるので、鏡・集光器・プリズムの「場面の価値」が評価に入る
//   ・固定は「固定したときの見こみ」を、自分の乱数で作った出目の見本で比べて決める（ゲームの乱数は先読みしない）
//
//   H  ：人間型。制作者の最終構築（レンズ 16・圧縮 4）を参考にしたレンズ特化＋圧縮。操作は限られた候補だけ（現実的な方策）
//   Dt ：Dots 型。Dots の最終構築（レンズ 11・種火 7・プリズム 4・集光器 2、圧縮 8）を参考にした光路制御＋圧縮。操作は限られた候補だけ
//   M  ：鏡の回転を積極的に使う。鏡を好んで買う
//   K  ：集光器を積極的に使う。集光器を好んで買う
//   X  ：適応型（混成）。部品の好みを持たず、次の夜の船の並びに対する値段あたりの伸びだけで選ぶ
//
// 操作の探索：
//   smart（研究用）：各リール −2〜+2 のずらしの全探索 × 回転（窓の中の鏡から 2 個まで）。画面に出ている情報だけを使う（乱数は先読みしない）
//   human（現実的）：何もしない／1 本を ±1・±2／2 本を ±1 ずつ／回転 1 個・2 個／ずらし 1 コマ＋回転 1 個、だけを比べる
'use strict';
const E = require('./engine3f.js');
const B = require('../phase2b/bots.js');
const B3 = {};
const TOK = 4;   // ゼンマイ 1 つの費用（Phase 2B と同じ：4 点＝船 1 隻を導く価値の 4 割）
B3.TOK = TOK;

// ---------- 夜の手番の価値（Phase 2B の B.value と同じ式。速い計算と回転を使う） ----------
const OUT = {};
function valueWin(S, R, win, zoroNudge, flips) {
  E.fast(win, S.src, R, flips | 0, OUT);
  const exits = [OUT.e0, OUT.e1, OUT.e2], raw = [OUT.r0, OUT.r1, OUT.r2], zn = OUT.zn, gn = OUT.grow;
  const hit = E.hitLanes(S, exits, false);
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
  v += gn * 2 + zn * (zoroNudge || 0);
  return { v: v, exits: exits, raw: raw, zn: zn, hit: hit, lost: lost, guided: hit.guided.length, used: hit.used };
}
B3.valueWin = valueWin;

// ---------- ずらしと回転の探索（研究用：全探索） ----------
B3.search = function (S, R, tokens, zoroNudge, range, opt) {
  opt = opt || {};
  const n = S.reels.length, cur = new Array(n).fill(0), lim = Math.min(tokens, R.nudgeCost || 6), rg = range || 2;
  const FC = k => E.flipCost(R, k), useF = !!R.rot && opt.flips !== false, maxF = opt.maxFlips || 2;
  const z = valueWin(S, R, E.windowOf(S, cur), zoroNudge, 0);
  let best = { v: z.v, offs: cur.slice(), flips: 0, ev: z, cost: 0, nudge: 0, flipN: 0 };
  let bestNF = best, evals = 1;
  const cand = (win, cost, f, k) => {
    const e = valueWin(S, R, win, zoroNudge, f), tc = cost + FC(k), v = e.v - tc * TOK; evals++;
    if (v > best.v) best = { v: v, offs: cur.slice(), flips: f, ev: e, cost: tc, nudge: cost, flipN: k };
  };
  const tryFlips = (win, cost) => {
    if (!useF) return;
    const m = E.flippable(win, R);
    if (!m.length) return;
    let kmax = 0; while (kmax < maxF && cost + FC(kmax + 1) <= tokens) kmax++;
    if (kmax < 1) return;
    for (let i = 0; i < m.length; i++) {
      cand(win, cost, 1 << m[i], 1);
      if (kmax >= 2) for (let j = i + 1; j < m.length; j++) {
        cand(win, cost, (1 << m[i]) | (1 << m[j]), 2);
        if (kmax >= 3) for (let k = j + 1; k < m.length; k++) cand(win, cost, (1 << m[i]) | (1 << m[j]) | (1 << m[k]), 3);
      }
    }
  };
  tryFlips(E.windowOf(S, cur), 0);
  const rec = (c, cost) => {
    if (c === n) {
      if (!cost) return;
      const win = E.windowOf(S, cur), e = valueWin(S, R, win, zoroNudge, 0), v = e.v - cost * TOK; evals++;
      if (v > bestNF.v) bestNF = { v: v, offs: cur.slice(), flips: 0, ev: e, cost: cost, nudge: cost, flipN: 0 };
      if (v > best.v) best = { v: v, offs: cur.slice(), flips: 0, ev: e, cost: cost, nudge: cost, flipN: 0 };
      tryFlips(win, cost);
      return;
    }
    for (let o = -rg; o <= rg; o++) { if (cost + Math.abs(o) > lim) continue; cur[c] = o; rec(c + 1, cost + Math.abs(o)); }
    cur[c] = 0;
  };
  rec(0, 0);
  best.zero = z; best.noFlip = bestNF; best.evals = evals;
  return best;
};

// ---------- ずらしと回転の探索（現実的：限られた候補だけ） ----------
B3.searchHuman = function (S, R, tokens, zoroNudge, opt) {
  opt = opt || {};
  const n = S.reels.length, zero = new Array(n).fill(0);
  const FC = k => E.flipCost(R, k), useF = !!R.rot && opt.flips !== false;
  const z = valueWin(S, R, E.windowOf(S, zero), zoroNudge, 0);
  let best = { v: z.v, offs: zero.slice(), flips: 0, ev: z, cost: 0, nudge: 0, flipN: 0 };
  let bestNF = best, evals = 1;
  const consider = (offs, cost, pairFlips) => {
    if (cost > tokens) return;
    const win = E.windowOf(S, offs);
    if (cost) {
      const e = valueWin(S, R, win, zoroNudge, 0), v = e.v - cost * TOK; evals++;
      if (v > bestNF.v) bestNF = { v: v, offs: offs.slice(), flips: 0, ev: e, cost: cost, nudge: cost, flipN: 0 };
      if (v > best.v) best = { v: v, offs: offs.slice(), flips: 0, ev: e, cost: cost, nudge: cost, flipN: 0 };
    }
    if (!useF) return;
    const m = E.flippable(win, R);
    let kmax = 0; while (kmax < 2 && cost + FC(kmax + 1) <= tokens) kmax++;
    if (!m.length || kmax < 1) return;
    for (let i = 0; i < m.length; i++) {
      const f1 = 1 << m[i];
      let e = valueWin(S, R, win, zoroNudge, f1), tc = cost + FC(1), v = e.v - tc * TOK; evals++;
      if (v > best.v) best = { v: v, offs: offs.slice(), flips: f1, ev: e, cost: tc, nudge: cost, flipN: 1 };
      if (pairFlips && kmax >= 2) for (let j = i + 1; j < m.length; j++) {
        const f2 = f1 | (1 << m[j]);
        e = valueWin(S, R, win, zoroNudge, f2); tc = cost + FC(2); v = e.v - tc * TOK; evals++;
        if (v > best.v) best = { v: v, offs: offs.slice(), flips: f2, ev: e, cost: tc, nudge: cost, flipN: 2 };
      }
    }
  };
  consider(zero, 0, true);
  for (let c = 0; c < n; c++) for (const o of [-1, 1, -2, 2]) { const offs = zero.slice(); offs[c] = o; consider(offs, Math.abs(o), Math.abs(o) === 1); }
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (const oa of [-1, 1]) for (const ob of [-1, 1]) { const offs = zero.slice(); offs[a] = oa; offs[b] = ob; consider(offs, 2, false); }
  best.zero = z; best.noFlip = bestNF; best.evals = evals;
  return best;
};

// 基本型（危ない舟がいるときだけ 1 コマずらす）。Phase 2B の casualOffs と同じ。回転があるときは「鏡を 1 個回す」も比べる
function casual(S, R) {
  const n = S.reels.length, zero = new Array(n).fill(0);
  const z = valueWin(S, R, E.windowOf(S, zero), 2, 0);
  const res = { v: z.v, offs: zero, flips: 0, ev: z, cost: 0, nudge: 0, flipN: 0, zero: z };
  res.noFlip = res;
  if (!S.ships.some(sh => B.urgent(R, sh)) || (S.tokens < 1 && !(R.rot && R.rot.free))) return res;
  let best = res, bestNF = res;
  if (S.tokens >= 1) for (let c = 0; c < n; c++) for (const o of [-1, 1]) {
    const offs = zero.slice(); offs[c] = o;
    const e = valueWin(S, R, E.windowOf(S, offs), 2, 0), v = e.v - TOK;
    if (v > best.v) best = { v: v, offs: offs, flips: 0, ev: e, cost: 1, nudge: 1, flipN: 0 };
    if (v > bestNF.v) bestNF = { v: v, offs: offs, flips: 0, ev: e, cost: 1, nudge: 1, flipN: 0 };
  }
  if (R.rot && S.tokens >= E.flipCost(R, 1)) {
    const f1 = E.flipCost(R, 1);
    const win = E.windowOf(S, zero);
    for (const b of E.flippable(win, R)) {
      const e = valueWin(S, R, win, 2, 1 << b), v = e.v - f1 * TOK;
      if (v > best.v) best = { v: v, offs: zero, flips: 1 << b, ev: e, cost: f1, nudge: 0, flipN: 1 };
    }
  }
  best.zero = z; best.noFlip = bestNF;
  return best;
}

// ---------- 構築の評価（cover）：次の夜の船の並びに、どれだけ光を届けられるか ----------
// 船の並びの見本：次の夜の予告（船の種類・必要光量・出てくる順）から、ある手番に海にいそうな船を作る。
//   手番 t を一様に選び、t までに現れた船のうち、1 手番ごとに 6 割が残っているとする（双胴船・ひかり丸は進みが遅いぶん長く残る）
function makeScen(R, night, hard, rnd, K) {
  const def = R.nights[Math.max(1, Math.min(night, R.nights.length)) - 1];
  const mul = hard ? (def.hardMul || R.hardMul || 1.5) : 1, ships = (hard && def.hardShips) || def.ships;
  const lastT = Math.max.apply(null, ships.map(e => e[0])), DIST = R.DIST || 6;
  const out = [];
  let guard = 0;
  while (out.length < K && guard++ < K * 30) {
    const t = Math.floor(rnd() * (lastT + 4)), list = [];
    for (const e of ships) {
      const age = t - e[0];
      if (age < 0) continue;
      const type = e[1], sp = E.speed(R, type), dist = DIST - age * sp;
      if (dist <= 0.01) continue;
      if (age > 0 && rnd() > Math.pow(0.6, age * (sp >= 1 ? 1 : 0.5))) continue;
      const need = Math.round(e[2] * mul), fr = age === 0 ? 1 : 0.35 + 0.65 * rnd();
      const sh = { type: type, dist: dist, w: 1, urg: dist - sp <= 0.01, _t: 0, _g: false };
      if (type === 'liner') { sh.lanes = [0, 1, 2]; sh.parts = [0, 1, 2].map(() => Math.ceil(need * fr)); sh.w = 3; sh.wu = 12; }
      else if (type === 'twin') { const l = rnd() < 0.5 ? 0 : 1; sh.lanes = [l, l + 1]; sh.parts = [0, 0, 0]; sh.parts[l] = Math.ceil(need * fr); sh.parts[l + 1] = Math.ceil(need * (age === 0 ? 1 : 0.35 + 0.65 * rnd())); sh.w = 2; sh.wu = 2; }
      else if (type === 'fog') { sh.lane = Math.floor(rnd() * 3); sh.thr = need; sh.wu = 1; }
      else if (type === 'flot') { const k = (e[3] && e[3].k) || 4; sh.lane = Math.floor(rnd() * 3); sh.need = Math.ceil(need * k * fr); sh.w = 1 + k / 4; sh.wu = 1; }
      else { sh.lane = Math.floor(rnd() * 3); sh.need = Math.ceil(need * fr); sh.wu = 1; }
      sh.tot = sh.lanes ? sh.lanes.reduce((a, l) => a + sh.parts[l], 0) : (sh.need || 1);
      sh._r = [0, 0, 0];
      list.push(sh);
    }
    if (!list.length) continue;
    list.sort((a, b) => a.dist - b.dist);
    out.push(list);
  }
  if (!out.length) out.push([]);
  return out;
}
B3.makeScen = makeScen;
// 見本の船の並びに光を当てたときの点数（光は手前の船から使われる。霧の船は届かない光を飲みこむ＝ゲームと同じ）
//   1 隻につき：届けた割合 × 6 ＋ 導けたら 8（双胴船 ×2、ひかり丸 ×3、船団は隻数に応じて）。次の手番で難破する船は ±10
function scoreScen(list, e0, e1, e2) {
  for (const sh of list) { sh._t = 0; sh._g = false; if (sh.lanes) { sh._r[0] = sh.parts[0]; sh._r[1] = sh.parts[1]; sh._r[2] = sh.parts[2]; } else sh._n = sh.need; }
  for (let l = 0; l < 3; l++) {
    let p = l === 0 ? e0 : l === 1 ? e1 : e2;
    for (const sh of list) {
      if (p <= 0) break;
      if (sh.lanes) {
        const cur = sh._r[l];
        if (cur <= 0 || sh.lanes.indexOf(l) < 0) continue;
        const take = p < cur ? p : cur;
        sh._r[l] = cur - take; sh._t += take; p -= take;
      } else if (sh.lane !== l) continue;
      else if (sh.type === 'fog') { if (p >= sh.thr) { sh._g = true; p -= sh.thr; } else p = 0; }
      else { const take = p < sh._n ? p : sh._n; sh._n -= take; sh._t += take; if (sh._n === 0) sh._g = true; p -= take; }
    }
  }
  let v = 0;
  for (const sh of list) {
    if (sh.lanes && sh._r[sh.lanes[0]] <= 0 && sh._r[sh.lanes[sh.lanes.length - 1]] <= 0 && (sh.lanes.length < 3 || sh._r[1] <= 0)) sh._g = true;
    const fr = sh.type === 'fog' ? (sh._g ? 1 : 0) : sh._t / sh.tot;
    v += sh.w * (6 * fr + (sh._g ? 8 : 0));
    if (sh.urg) v += sh._g ? 10 * sh.w : -10 * sh.wu;
  }
  return v;
}
B3.scoreScen = scoreScen;
B3.coverCtx = function (S, R, night, hard, rnd, K, ops) {
  return { K: K, ops: ops !== false, cap: B.capOf(R, night, hard), pos: Array.from({ length: K }, () => S.reels.map(() => Math.floor(rnd() * 840))), scen: makeScen(R, night, hard, rnd, K), W: S.reels.map(() => [null, null, null]) };
};
B3.cover = function (S, R, cx) {
  const n = S.reels.length, W = cx.W, fc = (R.rot && !R.rotCoverOff) ? E.flipCost(R, 1) : -1, src = S.src, o = OUT, cap3 = 3 * cx.cap;   // rotCoverOff：構築の評価では回転を数えない（botNC。ボットの癖の切り分け用）
  let sum = 0;
  for (let i = 0; i < cx.K; i++) {
    const ps = cx.pos[i], list = cx.scen[i % cx.scen.length];
    for (let c = 0; c < n; c++) { const s = S.reels[c].strip, m = s.length, p = ps[c] % m, w = W[c]; w[0] = s[p]; w[1] = s[(p + 1) % m]; w[2] = s[(p + 2) % m]; }
    E.fast(W, src, R, 0, o);
    let best = scoreScen(list, o.e0, o.e1, o.e2) + 0.3 * o.grow + 0.4 * Math.min(1, (o.e0 + o.e1 + o.e2) / cap3);
    if (cx.ops) {
      if (fc >= 0) for (let c = 0; c < n; c++) for (let r = 0; r < 3; r++) {
        const cell = W[c][r];
        if ((cell.t !== 'up' && cell.t !== 'down') || cell.gull) continue;
        E.fast(W, src, R, 1 << (c * 3 + r), o);
        const v = scoreScen(list, o.e0, o.e1, o.e2) + 0.3 * o.grow - fc * TOK;
        if (v > best) best = v;
      }
      for (let c = 0; c < n; c++) {
        const s = S.reels[c].strip, m = s.length, w = W[c], k0 = w[0], k1 = w[1], k2 = w[2];
        for (let d = -1; d <= 1; d += 2) {
          const p = (((ps[c] + d) % m) + m) % m;
          w[0] = s[p]; w[1] = s[(p + 1) % m]; w[2] = s[(p + 2) % m];
          E.fast(W, src, R, 0, o);
          const v = scoreScen(list, o.e0, o.e1, o.e2) + 0.3 * o.grow - TOK;
          if (v > best) best = v;
        }
        w[0] = k0; w[1] = k1; w[2] = k2;
      }
    }
    sum += best;
  }
  return sum / cx.K;
};

// ---------- 方策 ----------
const PREF_H = { flame: 1.0, lens: 2.0, ember: 1.0, up: 0.4, down: 0.4, prism: 0.8, col: 0.5 };
const PREF_DT = { flame: 0.9, lens: 1.2, ember: 1.3, up: 1.0, down: 1.0, prism: 1.5, col: 1.4 };
const PREF_M = { flame: 1.0, lens: 1.0, ember: 1.0, up: 2.5, down: 2.5, prism: 0.9, col: 1.0 };
const PREF_K = { flame: 1.0, lens: 1.1, ember: 1.0, up: 1.0, down: 1.0, prism: 1.2, col: 2.5 };
B3.POLICY = Object.assign({}, B.POLICY);
// 圧縮の回数の上限（次に挑む夜 n までの合計）。人間・Dots の実プレイに合わせた「ほどほど」と、上限なし（圧縮し尽くす）を分ける
const capHuman = n => n <= 13 ? 0 : Math.min(4, n - 13);          // 制作者：第 13 夜まで 0、最後に 4 コマ
const capMod = n => Math.min(8, Math.floor((n - 1) * 0.7));       // Dots：最後に 8 コマ（第 5 夜 2・第 8 夜 4・第 12 夜 7）
const GEN = { gen: true, place: 'smart', removeAny: true, replaceAny: true, reroll: true, holds: 'expect', swaps: 16, swapTries: 40, wick: 1.0, zen: 0.8, zoroNudge: 3 };
const COV = { obj: 'cover', swaps: 12, swapTries: 24 };
const P = (base, o) => Object.assign({}, base, o);
// 現実的な方策（操作は限られた候補だけ。圧縮は実プレイなみ）
B3.POLICY.H = P(GEN, { name: '人間型：レンズ特化＋圧縮 4', obj: 'stats', objFn: s => s.sumCap + 0.1 * s.raw, pref: PREF_H, night: 'human', zoroNudge: 2, wick: 1.2, removeCap: capHuman });
B3.POLICY.Hc = P(B3.POLICY.H, { name: '人間型（危ないときだけ操作）', night: 'casual', holds: false });
B3.POLICY.Dt = P(GEN, { name: 'Dots 型：光路制御＋圧縮 8', obj: 'stats', objFn: s => s.sumCap + 0.6 * s.minl + 0.5 * s.maxl, pref: PREF_DT, night: 'human', zoroNudge: 0, removeCap: capMod });
// 部品を決めて組む方策（その部品を quota 個までは手放さない）
B3.POLICY.M = P(GEN, P(COV, { name: '鏡の回転を使う型', pref: PREF_M, theme: ['up', 'down'], quota: 8, night: 'smart', zen: 1.2, removeCap: capMod }));
B3.POLICY.Mh = P(B3.POLICY.M, { name: '鏡の回転を使う型（現実的な操作）', night: 'human' });
B3.POLICY.Mc = P(B3.POLICY.M, { name: '鏡の回転を使う型（危ないときだけ操作）', night: 'casual', holds: false });
// 鏡を軸にして、集光器は足さない（集光器 2 倍の条件で、鏡の構築がプリズムを集光器に置きかえて弱くなる分を切り分ける）
B3.POLICY.Mn = P(B3.POLICY.M, { name: '鏡の回転を使う型（集光器は足さない）', pref: Object.assign({}, PREF_M, { col: 0.05 }) });
B3.POLICY.Mhn = P(B3.POLICY.Mn, { name: '鏡の回転を使う型（集光器は足さない・現実的な操作）', night: 'human' });
B3.POLICY.K = P(GEN, P(COV, { name: '集光器を使う型', pref: PREF_K, theme: ['col'], quota: 6, night: 'smart', removeCap: capMod }));
B3.POLICY.Kh = P(B3.POLICY.K, { name: '集光器を使う型（現実的な操作）', night: 'human' });
// 適応型（部品の好みなし）。X＝圧縮ほどほど、Xh＝その現実的な操作、Xo＝圧縮の上限なし（研究用の上限の目安）、Ho＝レンズ特化で圧縮の上限なし
B3.POLICY.X = P(GEN, P(COV, { name: '適応型（混成・圧縮 8）', pref: null, night: 'smart', removeCap: capMod }));
B3.POLICY.Xh = P(B3.POLICY.X, { name: '適応型（現実的な操作）', night: 'human' });
B3.POLICY.Xo = P(B3.POLICY.X, { name: '最適化型（圧縮の上限なし）', removeCap: null });
B3.POLICY.Ho = P(B3.POLICY.H, { name: 'レンズ特化（圧縮の上限なし）', night: 'smart', removeCap: null });
// 構築を固定した夜の試験用（操作だけ。工房・積み荷なし）：opS＝研究用の全探索、opH＝現実的な候補だけ、opC＝危ないときだけ、opN＝操作しない
const OPS = { gen: true, noCargo: true, zoroNudge: 3, holds: 'expect' };
B3.POLICY.opS = P(OPS, { name: '操作：全探索', night: 'smart' });
B3.POLICY.opH = P(OPS, { name: '操作：現実的', night: 'human' });
B3.POLICY.opC = P(OPS, { name: '操作：危ないときだけ', night: 'casual', holds: false });
B3.POLICY.opN = P(OPS, { name: '操作しない', night: 'none', holds: false });
B3.ORDER = B.ORDER.concat(['H', 'Dt', 'M', 'K', 'X', 'Mh', 'Xh', 'Hc', 'Mc', 'Kh', 'Xo', 'Ho', 'Mn', 'Mhn', 'opS', 'opH', 'opC', 'opN']);
const themeOwned = (P, S) => { let k = 0; if (P.theme) for (const r of S.reels) for (const c of r.strip) if (P.theme.indexOf(c.t) >= 0) k++; return k; };
const kept = (P, S, t) => !!P.theme && P.theme.indexOf(t) >= 0 && themeOwned(P, S) <= P.quota;   // 決めた部品は quota 個までは外さない・置き換えない
const prefOfG = (P, t, S) => !P.pref ? 1 : (P.theme && P.theme.indexOf(t) >= 0 && S && themeOwned(P, S) >= P.quota) ? 1 : (P.pref[t] || 1);

// ---------- 工房（新しい方策。Phase 2B の B.shop を一般化したもの） ----------
function rearrangeG(S, R, evalFn, rnd, maxSwaps, tries) {
  const cells = []; S.reels.forEach((r, c) => r.strip.forEach((x, i) => cells.push([c, i])));
  let cur = evalFn(), done = 0;
  for (let it = 0; it < maxSwaps; it++) {
    let best = null;
    const eps = 0.002 * Math.abs(cur) + 0.01;
    for (let k = 0; k < tries; k++) {
      const a = cells[Math.floor(rnd() * cells.length)], b = cells[Math.floor(rnd() * cells.length)];
      const A = S.reels[a[0]].strip[a[1]], Bc = S.reels[b[0]].strip[b[1]];
      if (A.t === Bc.t && A.lv === Bc.lv && (A.n || 0) === (Bc.n || 0)) continue;
      if (!E.swapOk(R, S, a[0], a[1], b[0], b[1])) continue;
      E.swap(S, a[0], a[1], b[0], b[1]);
      const v = evalFn();
      E.swap(S, a[0], a[1], b[0], b[1]);
      if (v > cur + eps && (!best || v > best.v)) best = { v: v, a: a, b: b };
    }
    if (!best) break;
    E.swap(S, best.a[0], best.a[1], best.b[0], best.b[1]); cur = best.v; done++;
  }
  return done;
}
function bestPlacementG(S, R, t, evalFn, base, P, budget) {
  const full = !S.reels.some(r => r.strip.some(x => x.t === 'blank'));
  let best = null;
  S.reels.forEach((r, c) => r.strip.forEach((cell, i) => {
    const kind = E.placeResult(R, S, cell, t);
    if (!kind) return;
    if (kind === 'replace' && cell.t === t) return;            // 同じ部品の置き直しは意味がない
    if (!E.placeOk(R, S, c, i, t)) return;
    const cost = E.placeCost(R, S, cell, t);
    if (budget != null && cost > budget) return;
    if (kind === 'replace' && cell.t !== 'blank' && !full) return;   // 空きコマがあるうちは空きへ置く
    if (kind === 'replace' && kept(P, S, cell.t)) return;
    const old = r.strip[i];
    r.strip[i] = kind === 'upgrade' ? Object.assign({}, old, { lv: old.lv + 1 }) : E.cell(t);
    const g = evalFn() - base;
    r.strip[i] = old;
    const key = g / cost;
    if (!best || key > best.key) best = { c: c, i: i, g: g, kind: kind, key: key, cost: cost, over: kind === 'replace' && cell.t !== 'blank' ? cell.t : null };
  }));
  if (best && best.over && best.g < 0.02 * Math.max(1, Math.abs(base))) return null;
  return best;
}
B3.rearrangeG = rearrangeG;
B3.shop = function (S, R, pk, ctx) {
  const P = B3.POLICY[pk];
  if (!P.gen) return B.shop(S, R, pk, ctx);
  const rnd = ctx.rnd, rec = ctx.rec, night = ctx.upcoming;
  const cap = B.capOf(R, night, S.hard);
  let evalFn;
  if (P.obj === 'cover') { const cx = B3.coverCtx(S, R, night, S.hard, rnd, P.K || 36, true); evalFn = () => B3.cover(S, R, cx); }
  else { const sample = B.makeSample(S, rnd, 56), f = P.objFn; evalFn = () => f(B.stats(S, R, sample, cap)); }
  if (P.swaps) rec.swaps += rearrangeG(S, R, evalFn, rnd, P.swaps, P.swapTries || 40);
  let rerolls = 0;
  for (let guard = 0; guard < 30; guard++) {
    const base = evalFn();
    let best = null;
    S.offers.forEach((o, k) => {
      if (o.sold) return;
      const b = bestPlacementG(S, R, o.t, evalFn, base, P, S.coins);
      if (!b || b.g <= 0.01) return;
      const v = b.key * prefOfG(P, o.t, S);
      if (!best || v > best.v) best = { v: v, k: k, b: b, t: o.t, price: b.cost };
    });
    if (S.src < B.wickCap(R, night) && E.wickPrice(R, S) <= S.coins && P.wick > 0) {
      S.src++; const g = evalFn() - base; S.src--;
      const v = g / E.wickPrice(R, S) * P.wick;
      if (g > 0.01 && (!best || v > best.v)) best = { v: v, wick: true };
    }
    if (P.zen > 0 && S.maxTokens < B.zenCap(R, night) && E.zenPrice(R, S) <= S.coins && night >= 3) {
      const v = 0.05 * Math.max(1, base) * P.zen / E.zenPrice(R, S);
      if (!best || v > best.v) best = { v: v, zen: true };
    }
    if (R.remove && (!P.removeCap || (S.removes || 0) < P.removeCap(night))) {
      const rp = E.removePrice(R, S);
      if (rp <= S.coins) S.reels.forEach((r, c) => {
        if (!E.canRemove(R, S, c)) return;
        for (let i = 0; i < r.strip.length; i++) {
          if (!P.removeAny && r.strip[i].t !== 'blank') continue;
          if (kept(P, S, r.strip[i].t)) continue;
          const saved = r.strip, pos = r.pos;
          r.strip = saved.slice(); r.strip.splice(i, 1);
          const g = evalFn() - base;
          r.strip = saved; r.pos = pos;
          const v = g / rp;
          if (g > 0.01 && g > 0.01 * Math.abs(base) && (!best || v > best.v)) best = { v: v, remove: [c, i], price: rp };
        }
      });
    }
    if (!best) {
      const rp = (R.reroll || 1) + rerolls;
      if (P.reroll && S.coins >= rp + 6 && rerolls < 2) { S.coins -= rp; rec.spentReroll += rp; rerolls++; E.rollOffers(S, R); continue; }
      break;
    }
    if (best.wick) { const p = E.wickPrice(R, S); S.coins -= p; S.src++; S.wickLv++; rec.spentWick += p; rec.wickBuys++; continue; }
    if (best.zen) { const p = E.zenPrice(R, S); S.coins -= p; S.maxTokens++; S.zenLv++; rec.spentZen += p; rec.zenBuys++; continue; }
    if (best.remove) {
      const t = S.reels[best.remove[0]].strip[best.remove[1]].t;
      S.coins -= best.price; E.remove(S, best.remove[0], best.remove[1]); rec.spentRemove += best.price; rec.removes++;
      rec.removedT = rec.removedT || {}; rec.removedT[t] = (rec.removedT[t] || 0) + 1;
      continue;
    }
    const kind = E.place(R, S, best.b.c, best.b.i, best.t);
    if (!kind) break;
    S.coins -= best.price; S.offers[best.k].sold = true;
    if (kind === 'upgrade') { rec.upgrades++; rec.spentUpg += best.price; }
    else {
      rec.buys++; rec.spentParts += best.price; rec.bought[best.t] = (rec.bought[best.t] || 0) + 1;
      if (best.b.over) { rec.replacedT = rec.replacedT || {}; rec.replacedT[best.b.over] = (rec.replacedT[best.b.over] || 0) + 1; }
    }
  }
  if (P.swaps) rec.swaps += rearrangeG(S, R, evalFn, rnd, P.swaps, P.swapTries || 40);
};
// 積み荷（貨物船）：3 つの中から無料で 1 つ
B3.cargo = function (S, R, pk, ctx, offers) {
  const P = B3.POLICY[pk];
  if (P.noCargo) return null;   // 構築を固定した夜の試験（nighttest.js）では積み荷を取らない
  if (!P.gen) return B.cargo(S, R, pk, ctx, offers);
  const rnd = ctx.rnd, night = S.night, cap = B.capOf(R, night, S.hard);
  let evalFn;
  if (P.obj === 'cover') { const cx = B3.coverCtx(S, R, night, S.hard, rnd, 20, true); evalFn = () => B3.cover(S, R, cx); }
  else { const sample = B.makeSample(S, rnd, 32), f = P.objFn; evalFn = () => f(B.stats(S, R, sample, cap)); }
  const base = evalFn();
  let best = null;
  offers.forEach(t => { const b = bestPlacementG(S, R, t, evalFn, base, P, null); if (b && b.g > 0 && (!best || b.g * prefOfG(P, t, S) > best.v)) best = { v: b.g * prefOfG(P, t, S), t: t, b: b }; });
  if (!best) return null;
  E.place(R, S, best.b.c, best.b.i, best.t);
  return best.t;
};

// ---------- 夜の手番 ----------
// 固定（回す前）。新しい方策は「1 本を固定したときの見こみ」を、自分の乱数で作った出目の見本で比べる
function holdsExpect(S, R, P, rnd) {
  const n = S.reels.length, holds = new Array(n).fill(false);
  if (S.tokens < 2 || !S.ships.length || S.turn === 0) return holds;
  const K = 6, fc = R.rot ? E.flipCost(R, 1) : -1;
  const sample = Array.from({ length: K }, () => S.reels.map(r => Math.floor(rnd() * r.strip.length)));
  const W = S.reels.map(() => [null, null, null]);
  const quick = (hold) => {
    let sum = 0;
    const tok = S.tokens - (hold >= 0 ? 1 : 0);
    for (const ps of sample) {
      for (let c = 0; c < n; c++) { const r = S.reels[c], s = r.strip, m = s.length, p = c === hold ? r.pos : ps[c]; W[c][0] = s[p % m]; W[c][1] = s[(p + 1) % m]; W[c][2] = s[(p + 2) % m]; }
      let best = valueWin(S, R, W, P.zoroNudge, 0).v;
      if (fc >= 0 && tok >= fc) for (const b of E.flippable(W, R)) { const v = valueWin(S, R, W, P.zoroNudge, 1 << b).v - fc * TOK; if (v > best) best = v; }
      sum += best;
    }
    return sum / K - (hold >= 0 ? TOK : 0);
  };
  const none = quick(-1);
  let bc = -1, bv = none + 2;   // 固定しない場合より 2 点以上よいときだけ
  for (let c = 0; c < n; c++) { const v = quick(c); if (v > bv) { bv = v; bc = c; } }
  if (bc >= 0) holds[bc] = true;
  return holds;
}
B3.holds = function (S, R, pk, ctx) {
  const P = B3.POLICY[pk];
  if (P.holds === 'expect') return holdsExpect(S, R, P, ctx.rnd);
  if (P.gen) return new Array(S.reels.length).fill(false);
  return B.holds(S, R, pk, ctx);
};
// ずらしと回転を決める。返り値：{ offs, flips, search }（search.zero＝何もしない場合、search.noFlip＝回転を使わない場合の最善）
B3.act = function (S, R, pk) {
  const P = B3.POLICY[pk], n = S.reels.length;
  if (P.night === 'none') return { offs: new Array(n).fill(0), flips: 0, search: null };
  if (P.night === 'casual') { const b = casual(S, R); return { offs: b.offs, flips: b.flips, search: b, casual: true }; }
  const b = P.night === 'human' ? B3.searchHuman(S, R, S.tokens, P.zoroNudge) : B3.search(S, R, S.tokens, P.zoroNudge, 2);
  // rotStrict（botStrict）：回転は「回さない最善より、導ける船が増える／難破を防げる」ときだけ使う。光が少し増えるだけなら回さない（ボットの回しすぎの切り分け用）
  if (R.rotStrict && b.flips && b.noFlip && !(b.ev.guided > b.noFlip.ev.guided || b.ev.lost < b.noFlip.ev.lost)) {
    const nf = b.noFlip; nf.zero = b.zero; nf.noFlip = nf; nf.evals = b.evals;
    return { offs: nf.offs, flips: 0, search: nf };
  }
  return { offs: b.offs, flips: b.flips, search: b };
};

module.exports = B3;
