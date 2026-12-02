// LUMEN REEL Beyond — Phase 2B 研究用ルールエンジン
// 現行の js/sim.js（原版と同一）を写して一般化したもの。ゲーム本体からは読み込まれない。
//   ・リール 3〜5 本、ゾロ目の倍率と重なり方、ゼンマイの回復、経済（報酬・値段・上限）を「ルールセット R」で切り替える
//   ・研究用の部品（集光器 col・万華鏡 wild・蓄光石 glow）と船（双胴船 twin・船団 flot）を追加できる
//   ・乱数：R.compat=true なら sim.js と同じ一本の乱数（S.rs）を同じ順で使う（現行ルールとの一致を検証するため）。
//     R.compat=false なら、舟の配置・回転・品ぞろえ・カモメの乱数を夜ごとに独立させる（条件をそろえた比較のため）
'use strict';
const E = {};

// ---------- 乱数 ----------
function step(o, k) {
  o[k] = (o[k] + 0x6D2B79F5) | 0;
  let t = o[k];
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function hash(a, b, c, d) { let h = 2166136261 ^ (a | 0); for (const x of [b, c, d]) { h = Math.imul(h ^ (x | 0), 16777619); h ^= h >>> 13; } return h | 0; }
const STREAM_ID = { lane: 1, spin: 2, shop: 3, gull: 4 };
E.rand = function (S, R, stream) { return R.compat ? step(S, 'rs') : step(S.st, stream); };
E.randInt = (S, R, stream, n) => Math.floor(E.rand(S, R, stream) * n);
E.pick = (S, R, stream, arr) => arr[E.randInt(S, R, stream, arr.length)];
// 夜（と挑戦の回数）ごとに独立した乱数を用意する
E.seedNight = function (S, R, attempt) {
  if (R.compat) return;
  for (const k in STREAM_ID) if (k !== 'shop') S.st[k] = hash(S.seed, S.night, attempt, STREAM_ID[k]);
};
E.seedShop = function (S, R, tag) { if (!R.compat) S.st.shop = hash(S.seed, S.night, 1000 + (tag | 0), STREAM_ID.shop); };

// ---------- 部品 ----------
const LETTER = { _: 'blank', F: 'flame', L: 'lens', U: 'up', D: 'down', P: 'prism', E: 'ember', C: 'col', W: 'wild', G: 'glow' };
E.cell = function (t, lv) { const c = { t: t, lv: lv || 1 }; if (t === 'ember') c.n = 1; if (t === 'glow') c.g = 0; return c; };
E.strip = s => s.split('').map(ch => E.cell(LETTER[ch]));

// ---------- 開始 ----------
E.newGame = function (R, seed, hard) {
  const S = {
    v: 1, rs: seed | 0, seed: seed | 0, st: { lane: 0, spin: 0, shop: 0, gull: 0 }, hard: !!hard, night: 1, src: R.src0 || 1,
    tokens: R.tokens0 || 3, maxTokens: R.tokens0 || 3, hearts: 3, coins: R.coins0 || 0, stars: 0,
    guided: 0, guidedBoats: 0, wrecks: 0, bestShot: 0, zoros: 0, retries: 0,
    reels: R.startReels.map(s => ({ strip: E.strip(s), pos: 0 })),
    ships: [], sched: [], gullSched: [], turn: 0, nextId: 1, offers: [], wickLv: 0, zenLv: 0, linerDone: false, removes: 0,
  };
  return S;
};

E.startNight = function (S, R, attempt) {
  const def = R.nights[S.night - 1];
  E.seedNight(S, R, attempt || 0);
  S.hearts = (S.hard && R.hardHearts) || def.hearts || 3; S.tokens = S.maxTokens; S.wind = 0; S.turn = 0; S.ships = []; S.linerDone = false;
  while (S.reels.length < (def.reels || 3)) S.reels.push({ strip: E.strip(R.addReel[S.reels.length] || '_F___L__'), pos: 0 });
  for (const r of S.reels) for (const c of r.strip) { delete c.gull; if (R.glowResetNight && c.t === 'glow') c.g = 0; }
  const mul = S.hard ? (def.hardMul || R.hardMul || 1.5) : 1;
  const ships = S.hard && def.hardShips ? def.hardShips : def.ships;
  const byTurn = {};
  S.sched = ships.map(e => {
    const turn = e[0], type = e[1], need = e[2], opt = e[3] || {};
    const used = byTurn[turn] || (byTurn[turn] = []);
    let lane = 0;
    if (type === 'liner') lane = 0;
    else if (type === 'twin') {
      const free = [0, 1].filter(l => used.indexOf(l) < 0 && used.indexOf(l + 1) < 0);
      lane = opt.lane != null ? opt.lane : E.pick(S, R, 'lane', free.length ? free : [0, 1]);
      used.push(lane, lane + 1);
    } else {
      const free = [0, 1, 2].filter(l => used.indexOf(l) < 0);
      lane = opt.lane != null ? opt.lane : E.pick(S, R, 'lane', free.length ? free : [0, 1, 2]);
      used.push(lane);
    }
    return { turn: turn, type: type, lane: lane, need: Math.round(need * mul), k: opt.k || 0 };
  });
  S.gullSched = (def.gulls || []).map(g => ({ turn: g[0], n: g[1] + (S.hard && R.hardGull ? R.hardGull : 0) }));
  E.spawn(S, R);
};

E.speed = (R, type) => (R.speed && R.speed[type] != null) ? R.speed[type] : ({ boat: 1, fast: 2, fog: 1, cargo: 1, liner: 0.5, twin: 0.5, flot: 1 })[type];

E.spawn = function (S, R) {
  const out = [];
  for (const e of S.sched) {
    if (e.turn !== S.turn) continue;
    const sh = { id: S.nextId++, type: e.type, lane: e.lane, dist: R.DIST || 6 };
    if (e.type === 'liner') { sh.lanes = [0, 1, 2]; sh.parts = [e.need, e.need, e.need]; sh.max = e.need; }
    else if (e.type === 'twin') { sh.lanes = [e.lane, e.lane + 1]; sh.parts = [0, 0, 0]; sh.parts[e.lane] = e.need; sh.parts[e.lane + 1] = e.need; sh.max = e.need; }
    else if (e.type === 'fog') sh.thr = e.need;
    else if (e.type === 'flot') { sh.k = e.k || 4; sh.per = e.need; sh.need = e.need * sh.k; sh.max = sh.need; }
    else { sh.need = e.need; sh.max = e.need; }
    S.ships.push(sh); out.push(sh);
  }
  S.sched = S.sched.filter(e => e.turn !== S.turn);
  return out;
};

// ---------- リール ----------
E.cellAt = function (reel, row, off) { const n = reel.strip.length; return reel.strip[(((reel.pos + (off || 0) + row) % n) + n) % n]; };
E.windowOf = function (S, offs) { return S.reels.map((r, c) => [0, 1, 2].map(row => E.cellAt(r, row, offs ? offs[c] : 0))); };
E.spin = function (S, R, holds) {
  S.reels.forEach((r, c) => {
    if (R.spinAll) { const p = E.randInt(S, R, 'spin', r.strip.length); if (holds && holds[c]) { S.tokens--; return; } r.pos = p; return; }
    if (holds && holds[c]) { S.tokens--; return; }
    r.pos = E.randInt(S, R, 'spin', r.strip.length);
  });
};

// ---------- ゾロ目 ----------
E.zoroMult = function (R, n) { const z = R.zoro || {}; return (z.mult || { 3: 2, 4: 3, 5: 3 })[n] || 2; };
E.zoroTotal = function (R, n, k) {
  if (!k) return 1;
  const z = R.zoro || {}, m = E.zoroMult(R, n);
  if (z.stack === 'add') return 1 + k * (m - 1);
  let v = Math.pow(m, k);
  if (z.cap) v = Math.min(v, z.cap);
  return v;
};

// ---------- 光の計算 ----------
// sim.js の LR.compute と同じ（col・wild・glow の扱いだけを加えた）
E.compute = function (win, src, R) {
  let inp = [src, src, src];
  const cols = [], grow = [], shoo = [], glow = [];
  for (let c = 0; c < win.length; c++) {
    // 集光器：同じ列の上下の段の光を、先に自分の段へ集める（上の段から順に）
    const merges = [];
    for (let r = 0; r < 3; r++) {
      const cell = win[c][r];
      if (cell.t !== 'col' || cell.gull) continue;
      inp = inp.slice();
      for (const q of [r - 1, r + 1]) if (q >= 0 && q <= 2 && inp[q] > 0) { merges.push({ from: q, to: r, p: inp[q] }); inp[r] += inp[q]; inp[q] = 0; }
    }
    const out = [0, 0, 0], links = [];
    for (let r = 0; r < 3; r++) {
      const p = inp[r], cell = win[c][r];
      let o = 0, to = [r], op = '';
      if (cell.gull) {
        if (p >= 3) shoo.push({ c: c, r: r });
        to = []; op = p > 0 ? 'x' : '';
      } else switch (cell.t) {
        case 'flame': o = p + cell.lv; op = '+' + cell.lv; break;
        case 'ember': o = p + cell.n; op = '+' + cell.n; if (p >= cell.n && cell.n < (R && R.emberMax || 9)) grow.push({ c: c, r: r }); break;
        case 'lens': o = p * (cell.lv + 1); op = p > 0 ? '×' + (cell.lv + 1) : ''; break;
        case 'up': o = p; if (r > 0) to = [r - 1]; break;
        case 'down': o = p; if (r < 2) to = [r + 1]; break;
        case 'prism': o = p; to = [r - 1, r, r + 1].filter(x => x >= 0 && x <= 2); break;
        case 'glow': o = p + (cell.g || 0); op = cell.g ? '+' + cell.g : ''; glow.push({ c: c, r: r, p: p }); break;
        case 'col': o = (R && R.colMul) ? Math.floor(p * R.colMul) : p; op = (R && R.colMul && p > 0) ? '×' + R.colMul : ''; break;   // 集光器：集めた光をそのまま（改訂案では R.colMul 倍）
        default: o = p;   // blank・wild はそのまま通す
      }
      if (o > 0) for (const t of to) out[t] += o;
      links.push({ p: p, o: o, to: o > 0 ? to : [], op: op });
    }
    cols.push({ inp: inp, links: links, merges: merges });
    inp = out;
  }
  // ゾロ目：横一列が同じ種類（万華鏡はどの種類とも合う。素通しガラスとカモメは不可）
  const zoro = [];
  for (let r = 0; r < 3; r++) {
    if (win.some(col => col[r].gull || col[r].t === 'blank')) continue;
    // R.zoro.matchLv：強化の段階まで同じでないとそろわない（研究用の変更案）
    const kinds = win.map(col => col[r]).filter(x => x.t !== 'wild').map(x => (R && R.zoro && R.zoro.matchLv && (x.t === 'flame' || x.t === 'lens')) ? x.t + x.lv : x.t);
    if (!kinds.length) { if (R && R.wildAllZoro) zoro.push(r); continue; }
    if (kinds.every(t => t === kinds[0])) zoro.push(r);
  }
  const zmul = E.zoroTotal(R || {}, win.length, zoro.length);
  let exits = inp.map(v => v * zmul);
  // scope 'row'：そろった列の海路だけが、その列の倍率（重ならない）を受ける
  if (R && R.zoro && R.zoro.scope === 'row' && zoro.length) { const m1 = E.zoroMult(R, win.length); exits = inp.map((v, r) => zoro.indexOf(r) >= 0 ? v * m1 : v); }
  return { exits: exits, raw: inp, cols: cols, grow: grow, shoo: shoo, glow: glow, zoro: zoro, zmul: zmul };
};

// 舟に光を当てる（mutate=false なら見こみだけ）。sim.js の LR.hitLanes と同じ順序（手前から）
E.hitLanes = function (S, exits, mutate) {
  const lanes = [], guided = [];
  let stars = 0, used = 0, boats = 0;
  const ships = S.ships.slice().sort((a, b) => a.dist - b.dist);
  const left = {};   // 見こみ用：多海路の舟の残り
  const flotLeft = {};
  for (let l = 0; l < 3; l++) {
    let p = exits[l];
    const hits = [];
    for (const sh of ships) {
      if (p <= 0) break;
      if (sh.lanes) {
        if (sh.lanes.indexOf(l) < 0) continue;
        const parts = mutate ? sh.parts : (left[sh.id] || (left[sh.id] = sh.parts.slice()));
        const cur = parts[l];
        if (cur <= 0) continue;
        const take = Math.min(p, cur);
        hits.push({ id: sh.id, take: take, before: cur, after: cur - take });
        parts[l] = cur - take; p -= take; used += take;
      } else if (sh.lane !== l) {
        continue;
      } else if (sh.type === 'fog') {
        if (p >= sh.thr) { hits.push({ id: sh.id, take: sh.thr, guided: true }); guided.push(sh); p -= sh.thr; used += sh.thr; }
        else { hits.push({ id: sh.id, take: 0, swallowed: p }); p = 0; }
      } else {
        const before = mutate ? sh.need : (flotLeft[sh.id] != null ? flotLeft[sh.id] : sh.need);
        const take = Math.min(p, before), after = before - take;
        const h = { id: sh.id, take: take, before: before, after: after, guided: after === 0 };
        if (sh.type === 'flot') { const done0 = sh.k - Math.ceil(before / sh.per), done1 = sh.k - Math.ceil(after / sh.per); h.boats = done1 - done0; boats += h.boats; }
        hits.push(h);
        if (mutate) sh.need = after; else flotLeft[sh.id] = after;
        if (after === 0) guided.push(sh);
        p -= take; used += take;
      }
    }
    stars += p;
    lanes.push({ power: exits[l], hits: hits, left: p });
  }
  for (const sh of S.ships) if (sh.lanes) {
    const parts = mutate ? sh.parts : (left[sh.id] || sh.parts);
    if (sh.lanes.every(l => parts[l] <= 0)) guided.push(sh);
  }
  return { lanes: lanes, guided: guided, stars: stars, used: used, flotBoats: boats };
};

E.coinOf = (R, sh) => (R.coin && R.coin[sh.type] != null) ? R.coin[sh.type] : ({ boat: 2, fast: 3, fog: 3, cargo: 2, liner: 0, twin: 4, flot: 0 })[sh.type];

// 照射（ずらしを確定し、光を放つ）
E.fire = function (S, R, offs) {
  let cost = 0;
  if (offs) S.reels.forEach((r, c) => { const n = r.strip.length; cost += Math.abs(offs[c] || 0); r.pos = (((r.pos + (offs[c] || 0)) % n) + n) % n; });
  S.tokens -= cost;
  const win = E.windowOf(S);
  const res = E.compute(win, S.src, R);
  for (const g of res.grow) win[g.c][g.r].n++;
  for (const g of res.shoo) delete win[g.c][g.r].gull;
  for (const g of res.glow) { const cell = win[g.c][g.r]; cell.g = Math.min(R.glowCap || 999, Math.floor(g.p * (R.glowRate || 0.5))); }
  const hit = E.hitLanes(S, res.exits, true);
  let coins = 0, cargo = 0, boats = 0;
  for (const sh of hit.guided) {
    coins += E.coinOf(R, sh);
    if (sh.type === 'cargo') cargo++;
    if (sh.type === 'liner') S.linerDone = true;
    boats += sh.type === 'flot' ? 0 : 1;
  }
  // 船団：港へ帰った小舟ごとに報酬（全部帰ったときの分は E.coinOf の flot で）
  const flotCoins = hit.flotBoats * ((R.coin && R.coin.flotBoat) != null ? R.coin.flotBoat : 1);
  coins += flotCoins; boats += hit.flotBoats;
  S.ships = S.ships.filter(sh => hit.guided.indexOf(sh) < 0);
  S.guided += hit.guided.length; S.guidedBoats += boats;
  S.coins += coins; S.stars += hit.stars;
  const total = res.exits[0] + res.exits[1] + res.exits[2];
  if (total > S.bestShot) S.bestShot = total;
  let tok = 0;
  const T = R.tokens || {};
  if (hit.guided.length >= 2) tok += T.multi != null ? T.multi : 1;
  if (res.zoro.length) { tok += T.zoro != null ? T.zoro : 1; S.zoros++; }
  if (T.bonusCap != null) tok = Math.min(tok, T.bonusCap);
  tok = Math.min(tok, S.maxTokens - S.tokens);
  S.tokens += tok;
  return { res: res, lanes: hit.lanes, guided: hit.guided, coins: coins, stars: hit.stars, used: hit.used, cargo: cargo, tokens: tok, total: total, boats: boats, cost: cost };
};

// 舟が進み、新しい舟が現れる
E.advance = function (S, R) {
  const wrecks = [];
  for (const sh of S.ships) { sh.dist -= E.speed(R, sh.type); if (sh.dist <= 0.01) wrecks.push(sh); }
  let linerLost = false, lostBoats = 0;
  for (const sh of wrecks) {
    S.wrecks++;
    if (sh.type === 'liner') { S.hearts = 0; linerLost = true; }
    else S.hearts--;
    if (sh.type === 'flot') lostBoats += Math.ceil(sh.need / sh.per);
  }
  S.ships = S.ships.filter(sh => wrecks.indexOf(sh) < 0);
  S.turn++;
  let wound = false;
  const T = R.tokens || {}, half = T.half != null ? T.half : 2;
  if (S.tokens < S.maxTokens) { S.wind = (S.wind || 0) + 1; if (S.wind >= half) { S.wind = 0; S.tokens++; wound = true; } } else S.wind = 0;
  const spawns = E.spawn(S, R);
  const gulls = [];
  for (const g of S.gullSched) {
    if (g.turn !== S.turn) continue;
    for (let i = 0; i < g.n; i++) for (let tries = 0; tries < 12; tries++) {
      const c = E.randInt(S, R, 'gull', S.reels.length), r = E.randInt(S, R, 'gull', 3);
      const cell = E.cellAt(S.reels[c], r);
      if (!cell.gull) { cell.gull = true; gulls.push({ c: c, r: r }); break; }
    }
  }
  const failed = S.hearts <= 0;
  const over = !failed && S.ships.length === 0 && S.sched.length === 0;
  return { wrecks: wrecks, spawns: spawns, gulls: gulls, wound: wound, failed: failed, over: over, linerLost: linerLost, lostBoats: lostBoats };
};

// ---------- 工房 ----------
E.owned = (S, t) => { let k = 0; for (const r of S.reels) for (const c of r.strip) if (c.t === t) k++; return k; };
// 値段。R.ownScale があれば「同じ部品を多く持つほど高くなる」（研究用の変更案）。S を渡さないときは基本の値段
E.price = (R, t, S) => (R.ownScale && S) ? Math.round(R.price[t] * (1 + R.ownScale * E.owned(S, t))) : R.price[t];
// R.capPerReel：1 本のリールに同じ部品を置ける数の上限（研究用の変更案）
E.reelCount = (S, c, t) => S.reels[c].strip.filter(x => x.t === t).length;
E.placeOk = (R, S, c, i, t) => { if (!R.capPerReel || t === 'blank') return true; const cur = S.reels[c].strip[i]; return cur.t === t || E.reelCount(S, c, t) < R.capPerReel; };
E.swapOk = (R, S, c1, i1, c2, i2) => {
  if (!R.capPerReel || c1 === c2) return true;
  const a = S.reels[c1].strip[i1].t, b = S.reels[c2].strip[i2].t;
  if (a === b) return true;
  return (b === 'blank' || E.reelCount(S, c1, b) < R.capPerReel) && (a === 'blank' || E.reelCount(S, c2, a) < R.capPerReel);
};
// 置く値段：新しく置くときは部品の値段、重ねて強化するときは R.upPrice(値段, 今の段階) があればそれ（現行は部品の値段のまま）
E.placeCost = (R, S, cell, t) => (cell && cell.t === t && E.maxLv(R, S, t) && R.upPrice) ? R.upPrice(R.price[t], cell.lv) : E.price(R, t, S);
E.maxLv = (R, S, t) => { const m = R.maxlv[t]; return typeof m === 'function' ? m(S.night) : m; };
E.wickPrice = (R, S) => R.wick.price(S.wickLv);
E.zenPrice = (R, S) => R.zen.price(S.zenLv);
E.removePrice = (R, S) => typeof R.remove.price === 'function' ? R.remove.price(S.removes || 0) : R.remove.price;
E.offerPool = (R, S) => R.pool(S.night);
E.rollOffers = function (S, R, n) {
  const pool = E.offerPool(R, S), out = [];
  n = n || R.offerCount || 4;
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const t = E.pick(S, R, 'shop', pool);
    if (out.filter(x => x === t).length >= (n > 3 ? 2 : 1)) continue;
    out.push(t);
  }
  S.offers = out.map(t => ({ t: t, sold: false }));
  return S.offers;
};
E.placeResult = function (R, S, cell, t) {
  const m = E.maxLv(R, S, t);
  if (cell.t === t && m) { if (cell.lv >= m) return null; return 'upgrade'; }
  return 'replace';
};
E.place = function (R, S, c, i, t) {
  const cell = S.reels[c].strip[i], kind = E.placeResult(R, S, cell, t);
  if (!kind) return null;
  if (kind === 'upgrade') cell.lv++; else S.reels[c].strip[i] = E.cell(t);
  return kind;
};
E.swap = function (S, c1, i1, c2, i2) { const a = S.reels[c1].strip[i1]; S.reels[c1].strip[i1] = S.reels[c2].strip[i2]; S.reels[c2].strip[i2] = a; };
E.canRemove = (R, S, c) => S.reels[c].strip.length > (R.remove.min || 5);
E.remove = function (S, c, i) { const r = S.reels[c]; r.strip.splice(i, 1); r.pos = r.pos % r.strip.length; S.removes = (S.removes || 0) + 1; };
E.nightBonus = (R, S) => R.dawn ? R.dawn(S) : 3 + S.hearts;
E.retryGift = (R, S) => R.retryGift ? R.retryGift(S.tryN || 0) : 5 + 3 * (S.tryN || 0);

if (typeof module !== 'undefined') module.exports = E;
