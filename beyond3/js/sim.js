// LUMEN REEL Beyond — ルール本体（描画や音に依存しない純粋なシミュレーション）
// Phase 3：全 20 夜。ルールの数値は js/campaign.js（LRC.RULES・LRC.NIGHTS）にまとめ、ここには書かない。
// 計算は Phase 2B の研究用エンジン（research/phase2b/engine.js）の推奨案 recPlan と同じ：
//   ・集光器（col）、双胴船（twin）、船団（flot）、同じ部品の上限（capPerReel）、持つほど値上がり（ownScale）、強化の値段×段階、
//     灯芯の上限の段（夜ごと）
//   ・乱数は用途ごと（舟の海路 lane・回転 spin・品ぞろえ shop・カモメ gull）に分け、夜と挑戦の回数ごとに種から作り直す
//     （研究用エンジンの R.compat=false と同じ。tools/engine_match.js で一致を確かめる）
// ブラウザでは window.LR、node では module.exports として使う。
(function (root) {
  'use strict';
  const C = root.LRC || (typeof require !== 'undefined' ? require('./campaign.js') : null);
  const RU = C.RULES;
  const LR = {};
  LR.RULES = RU; LR.NIGHTS = C.NIGHTS; LR.CHAPTERS = C.CHAPTERS;

  // ---------- 乱数（状態に種を持たせ、保存・再現できるようにする） ----------
  function step(o, k) {
    o[k] = (o[k] + 0x6D2B79F5) | 0;
    let t = o[k];
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function hash(a, b, c, d) { let h = 2166136261 ^ (a | 0); for (const x of [b, c, d]) { h = Math.imul(h ^ (x | 0), 16777619); h ^= h >>> 13; } return h | 0; }
  const STREAM = { lane: 1, spin: 2, shop: 3, gull: 4 };
  // stream を省くと、状態の rs（一本の乱数）を使う（試し照射の写しなど）
  LR.rand = (s, stream) => (stream && s.st) ? step(s.st, stream) : step(s, 'rs');
  LR.randInt = (s, n, stream) => Math.floor(LR.rand(s, stream) * n);
  LR.pick = (s, arr, stream) => arr[LR.randInt(s, arr.length, stream)];
  // 夜（と挑戦の回数）ごとに、舟の海路・回転・カモメの乱数を作り直す
  LR.seedNight = function (s, attempt) {
    s.st = s.st || { lane: 0, spin: 0, shop: 0, gull: 0 };
    for (const k of ['lane', 'spin', 'gull']) s.st[k] = hash(s.seed, s.night, attempt | 0, STREAM[k]);
  };
  // 工房の品ぞろえの乱数（夜明け 0、やり直し 100＋失敗の回数、積み荷 500＋挑戦×40＋その挑戦での順番）
  LR.seedShop = function (s, tag) { s.st = s.st || { lane: 0, spin: 0, shop: 0, gull: 0 }; s.st.shop = hash(s.seed, s.night, 1000 + (tag | 0), STREAM.shop); };

  // ---------- 部品 ----------
  LR.COMP = {
    blank: { name: '素通しガラス' }, flame: { name: '炎' }, lens: { name: 'レンズ' }, up: { name: '上向きの鏡' }, down: { name: '下向きの鏡' },
    prism: { name: 'プリズム' }, ember: { name: '種火' }, col: { name: '集光器' },
  };
  LR.MAXLV = RU.maxLv;
  LR.EMBER_MAX = RU.emberMax;
  LR.GULL_SHOO = RU.gullShoo;
  LR.MIN_STRIP = RU.minStrip;
  LR.LETTER = { _: 'blank', F: 'flame', L: 'lens', U: 'up', D: 'down', P: 'prism', E: 'ember', C: 'col' };

  LR.cell = function (t, lv) {
    const c = { t: t, lv: lv || 1 };
    if (t === 'ember') c.n = 1;
    return c;
  };
  LR.strip = str => str.split('').map(ch => LR.cell(LR.LETTER[ch]));

  // ---------- 船 ----------
  LR.SHIP = {
    boat: { name: '小舟' }, fast: { name: '早舟' }, fog: { name: '霧の船' }, cargo: { name: '貨物船' },
    liner: { name: '客船ひかり丸' }, twin: { name: '双胴船' }, flot: { name: '船団' },
  };
  for (const k in LR.SHIP) { LR.SHIP[k].speed = RU.speed[k]; LR.SHIP[k].coin = RU.coin[k]; }
  LR.DIST = RU.dist;
  LR.multiLane = sh => !!sh.lanes;   // ひかり丸・双胴船（海路ごとに必要光量がある）

  // ---------- 章 ----------
  LR.chapterOf = n => { for (const c of C.CHAPTERS) if (n >= c.from && n <= c.to) return c; return C.CHAPTERS[C.CHAPTERS.length - 1]; };
  LR.reelsAt = n => LR.NIGHTS[Math.min(n, LR.NIGHTS.length) - 1].reels;

  // ---------- ゲーム開始 ----------
  LR.newGame = function (seed, hard) {
    return {
      v: 1, rs: seed | 0, seed: seed | 0, st: { lane: 0, spin: 0, shop: 0, gull: 0 }, hard: !!hard, night: 1, src: RU.src0,
      tokens: RU.tokens.start, maxTokens: RU.tokens.start, hearts: RU.hearts, coins: RU.coins0, stars: 0,
      guided: 0, guidedBoats: 0, wrecks: 0, bestShot: 0, zoros: 0, retries: 0,
      reels: RU.startReels.map(s => ({ strip: LR.strip(s), pos: 0 })),
      ships: [], sched: [], gullSched: [], turn: 0, nextId: 1, offers: [], wickLv: 0, zenLv: 0, linerDone: false, removes: 0,
    };
  };

  // 夜のはじめ。attempt＝この夜の失敗の回数（やり直しのたびに舟の配置・出目が変わる）
  LR.startNight = function (s, attempt) {
    const def = LR.NIGHTS[s.night - 1];
    LR.seedNight(s, attempt);
    s.hearts = RU.hearts; s.tokens = s.maxTokens; s.wind = 0; s.turn = 0; s.ships = []; s.linerDone = false;
    while (s.reels.length < def.reels) s.reels.push({ strip: LR.strip(RU.addReel[s.reels.length] || '_F___L__'), pos: 0 });
    for (const r of s.reels) for (const c of r.strip) delete c.gull;
    const mul = s.hard ? RU.hardMul : 1;
    const byTurn = {};
    s.sched = def.ships.map(e => {
      const turn = e[0], type = e[1], need = e[2];
      const used = byTurn[turn] || (byTurn[turn] = []);
      let lane = 0;
      if (type === 'liner') lane = 0;
      else if (type === 'twin') {
        const free = [0, 1].filter(l => used.indexOf(l) < 0 && used.indexOf(l + 1) < 0);
        lane = LR.pick(s, free.length ? free : [0, 1], 'lane');
        used.push(lane, lane + 1);
      } else {
        const free = [0, 1, 2].filter(l => used.indexOf(l) < 0);
        lane = LR.pick(s, free.length ? free : [0, 1, 2], 'lane');
        used.push(lane);
      }
      return { turn: turn, type: type, lane: lane, need: Math.round(need * mul), k: e[3] || 0 };
    });
    s.gullSched = def.gulls.map(g => ({ turn: g[0], n: g[1] }));
    LR.spawn(s);
  };

  LR.spawn = function (s) {
    const out = [];
    for (const e of s.sched) {
      if (e.turn !== s.turn) continue;
      const sh = { id: s.nextId++, type: e.type, lane: e.lane, dist: LR.DIST };
      if (e.type === 'liner') { sh.lanes = [0, 1, 2]; sh.parts = [e.need, e.need, e.need]; sh.max = e.need; }
      else if (e.type === 'twin') { sh.lanes = [e.lane, e.lane + 1]; sh.parts = [0, 0, 0]; sh.parts[e.lane] = e.need; sh.parts[e.lane + 1] = e.need; sh.max = e.need; }
      else if (e.type === 'fog') sh.thr = e.need;
      else if (e.type === 'flot') { sh.k = e.k || 4; sh.per = e.need; sh.need = e.need * sh.k; sh.max = sh.need; }
      else { sh.need = e.need; sh.max = e.need; }
      s.ships.push(sh); out.push(sh);
    }
    s.sched = s.sched.filter(e => e.turn !== s.turn);
    return out;
  };
  // 船団の、まだ港へ帰っていない小舟の数
  LR.flotLeft = sh => Math.ceil(sh.need / sh.per);

  // ---------- リール ----------
  LR.cellAt = function (reel, row, off) {
    const n = reel.strip.length;
    return reel.strip[(((reel.pos + (off || 0) + row) % n) + n) % n];
  };
  LR.windowOf = function (s, offs) {
    return s.reels.map((r, c) => [0, 1, 2].map(row => LR.cellAt(r, row, offs ? offs[c] : 0)));
  };
  LR.spin = function (s, holds) {
    s.reels.forEach((r, c) => {
      if (holds && holds[c]) { s.tokens--; return; }
      r.pos = LR.randInt(s, r.strip.length, 'spin');
    });
  };

  // ---------- 鏡の回転（Phase 3F-2） ----------
  // RULES.rot = { cost, free }：狙いの段階で、窓に見えている鏡（上向き・下向き）の向きを、その照射だけ逆にできる。
  //   rot が無ければ回転なし。1 回の照射で free 個までは無料、それより多いぶんは 1 個ごとにゼンマイ cost。
  //   帯のデータ（部品の向き）は書き換えない。ゾロ目は工房で決めた向き（刻印）で数える（回してもゾロ目は変わらない）。
  // flips：ずらしを確定したあとの窓での、回す鏡のビットの集まり。列 c・段 r なら 1 << (c * 3 + r)
  //   （研究用エンジン research/phase3f/engine3f.js と同じ表し方）。
  LR.isMirror = t => t === 'up' || t === 'down';
  LR.flipBit = (c, r) => 1 << (c * 3 + r);
  LR.canFlip = cell => !!RU.rot && !!cell && LR.isMirror(cell.t) && !cell.gull;   // カモメがとまった鏡は回せない
  LR.flippable = function (win) {
    const out = [];
    if (!RU.rot) return out;
    for (let c = 0; c < win.length; c++) for (let r = 0; r < 3; r++) if (LR.canFlip(win[c][r])) out.push(c * 3 + r);
    return out;
  };
  // 鏡を k 個回すのに使うゼンマイ（研究用エンジンの E.flipCost と同じ）
  LR.flipCost = k => RU.rot ? Math.max(0, k - (RU.rot.free || 0)) * RU.rot.cost : 0;

  // ---------- 光の計算 ----------
  // 返り値：exits（各海路へ出る光）、cols（各列の入力・行き先・集光器が集めた光）、grow / shoo（照射時に起きる変化）、zoro
  //   flips（省略可）：回す鏡（上の説明）。鏡でないコマ・カモメのいるコマのビットは無視する。回した鏡の links には flipped: true
  LR.zoroMult = n => RU.zoroMult[n] || RU.zoroMult[4] || 3;
  LR.compute = function (win, src, flips) {
    flips = flips | 0;
    let inp = [src, src, src];
    const cols = [], grow = [], shoo = [];
    for (let c = 0; c < win.length; c++) {
      // 集光器：同じ列の上下の段の光を、先に自分の段へ集める（上の段の集光器から順に）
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
        let o = 0, to = [r], op = '', t = cell.t, flipped = false;
        if (flips && LR.isMirror(t) && (flips & (1 << (c * 3 + r)))) { t = t === 'up' ? 'down' : 'up'; flipped = true; }
        if (cell.gull) {
          if (p >= LR.GULL_SHOO) shoo.push({ c: c, r: r });
          to = []; op = p > 0 ? 'x' : ''; flipped = false;
        } else switch (t) {
          case 'flame': o = p + cell.lv; op = '+' + cell.lv; break;
          case 'ember': o = p + cell.n; op = '+' + cell.n; if (p >= cell.n && cell.n < LR.EMBER_MAX) grow.push({ c: c, r: r }); break;
          case 'lens': o = p * (cell.lv + 1); op = p > 0 ? '×' + (cell.lv + 1) : ''; break;
          case 'up': o = p; if (r > 0) to = [r - 1]; break;
          case 'down': o = p; if (r < 2) to = [r + 1]; break;
          case 'prism': o = p; to = [r - 1, r, r + 1].filter(x => x >= 0 && x <= 2); break;
          case 'col': o = Math.floor(p * RU.colMul); op = p > 0 ? '×' + RU.colMul : ''; break;
          default: o = p;
        }
        if (o > 0) for (const q of to) out[q] += o;
        const lk = { p: p, o: o, to: o > 0 ? to : [], op: op };
        if (flipped) lk.flipped = true;
        links.push(lk);
      }
      cols.push({ inp: inp, links: links, merges: merges });
      inp = out;
    }
    // ゾロ目：横一列がすべて同じ種類（素通しガラスと、カモメのいる列は除く）
    const zoro = [];
    for (let r = 0; r < 3; r++) {
      if (win.some(col => col[r].gull || col[r].t === 'blank')) continue;
      const t0 = win[0][r].t;
      if (win.every(col => col[r].t === t0)) zoro.push(r);
    }
    const zmul = zoro.length ? Math.pow(LR.zoroMult(win.length), zoro.length) : 1;
    return { exits: inp.map(v => v * zmul), raw: inp, cols: cols, grow: grow, shoo: shoo, zoro: zoro, zmul: zmul };
  };

  // 船に光を当てた結果を調べる（mutate=false なら予測だけ）。光は手前の船から順に使われる
  //   双胴船・ひかり丸は海路ごとの残り（parts）、船団は 1 隻ぶん（per）たまるごとに先頭の小舟が帰る
  LR.hitLanes = function (s, exits, mutate) {
    const lanes = [], guided = [];
    let stars = 0, used = 0, boats = 0;
    const ships = s.ships.slice().sort((a, b) => a.dist - b.dist);
    const left = {}, flotLeft = {};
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
    for (const sh of s.ships) if (sh.lanes) {
      const parts = mutate ? sh.parts : (left[sh.id] || sh.parts);
      if (sh.lanes.every(l => parts[l] <= 0)) guided.push(sh);
    }
    return { lanes: lanes, guided: guided, stars: stars, used: used, flotBoats: boats };
  };

  // 照射：ずらしと鏡の回転を確定し、光を放つ。演出用のイベントを返す。
  //   guided：導いた船（船団は全隻が帰ったときに 1 隻。ゼンマイの回復もこの数で決まる）
  //   boats：港へ帰った隻数（船団の小舟を 1 隻ずつ数える。演出と、将来の実績用）
  //   flips：回す鏡（ずらしたあとの窓のビット）。回せないコマのビットは無視する。ゼンマイは ずらし＋回転 の合計
  LR.fire = function (s, offs, flips) {
    let cost = 0;
    if (offs) s.reels.forEach((r, c) => {
      const n = r.strip.length;
      cost += Math.abs(offs[c] || 0);
      r.pos = (((r.pos + (offs[c] || 0)) % n) + n) % n;
    });
    const win = LR.windowOf(s);
    let fl = 0, flipN = 0;
    if (flips && RU.rot) for (const b of LR.flippable(win)) if (flips & (1 << b)) { fl |= 1 << b; flipN++; }
    const flipCost = LR.flipCost(flipN);
    cost += flipCost;
    s.tokens -= cost;
    const res = LR.compute(win, s.src, fl);
    for (const g of res.grow) win[g.c][g.r].n++;
    for (const g of res.shoo) delete win[g.c][g.r].gull;
    const hit = LR.hitLanes(s, res.exits, true);
    let coins = 0, cargo = 0, boats = 0;
    for (const sh of hit.guided) {
      coins += RU.coin[sh.type];
      if (sh.type === 'cargo') cargo++;
      if (sh.type === 'liner') s.linerDone = true;
      boats += sh.type === 'flot' ? 0 : 1;
    }
    coins += hit.flotBoats * RU.coin.flotBoat; boats += hit.flotBoats;
    s.ships = s.ships.filter(sh => hit.guided.indexOf(sh) < 0);
    s.guided += hit.guided.length; s.guidedBoats += boats;
    s.coins += coins; s.stars += hit.stars;
    const total = res.exits[0] + res.exits[1] + res.exits[2];
    if (total > s.bestShot) s.bestShot = total;
    let tok = 0;
    if (hit.guided.length >= 2) tok += RU.tokens.multi;
    if (res.zoro.length) { tok += RU.tokens.zoro; s.zoros++; }
    tok = Math.min(tok, s.maxTokens - s.tokens);
    s.tokens += tok;
    return { res: res, lanes: hit.lanes, guided: hit.guided, coins: coins, stars: hit.stars, used: hit.used, cargo: cargo, tokens: tok, total: total, boats: boats, cost: cost,
      flips: fl, flipN: flipN, flipCost: flipCost, win: win };
  };

  // 船が進み、新しい船が現れる。
  LR.advance = function (s) {
    const moves = [], wrecks = [];
    for (const sh of s.ships) {
      const from = sh.dist;
      sh.dist -= RU.speed[sh.type];
      moves.push({ id: sh.id, from: from, to: sh.dist });
      if (sh.dist <= 0.01) wrecks.push(sh);
    }
    let linerLost = false, lostBoats = 0;
    for (const sh of wrecks) {
      s.wrecks++;
      if (sh.type === 'liner') { s.hearts = 0; linerLost = true; } else s.hearts--;
      if (sh.type === 'flot') lostBoats += LR.flotLeft(sh);
    }
    s.ships = s.ships.filter(sh => wrecks.indexOf(sh) < 0);
    s.turn++;
    // ゼンマイは一手ごとに半分ずつ巻き戻る
    let wound = false;
    if (s.tokens < s.maxTokens) { s.wind = (s.wind || 0) + 1; if (s.wind >= RU.tokens.windEvery) { s.wind = 0; s.tokens++; wound = true; } } else s.wind = 0;
    const spawns = LR.spawn(s);
    // カモメ：見えている窓のどこかに降りる
    const gulls = [];
    for (const g of s.gullSched) {
      if (g.turn !== s.turn) continue;
      for (let i = 0; i < g.n; i++) {
        for (let tries = 0; tries < 12; tries++) {
          const c = LR.randInt(s, s.reels.length, 'gull'), r = LR.randInt(s, 3, 'gull');
          const cell = LR.cellAt(s.reels[c], r);
          if (!cell.gull) { cell.gull = true; gulls.push({ c: c, r: r }); break; }
        }
      }
    }
    const failed = s.hearts <= 0;
    const over = !failed && s.ships.length === 0 && s.sched.length === 0;
    return { moves: moves, wrecks: wrecks, spawns: spawns, gulls: gulls, wound: wound, failed: failed, over: over, linerLost: linerLost, lostBoats: lostBoats };
  };

  LR.nightBonus = s => RU.dawn[0] + RU.dawn[1] * s.hearts;
  LR.retryGift = tryN => RU.retryGift[0] + RU.retryGift[1] * (tryN || 0);

  // ---------- 工房 ----------
  LR.PRICE = RU.price;
  LR.MAX_TOKENS = RU.zenCap;
  LR.REMOVE_PRICE = RU.removePrice;
  LR.REROLL_PRICE = RU.rerollPrice;
  LR.SWAP_PRICE = 1;   // Phase 1 の決まり（有料の入れ替え）でだけ使う
  LR.wickPrice = s => RU.wickPrice[0] + s.wickLv * RU.wickPrice[1];
  LR.zenPrice = s => RU.zenPrice[0] + s.zenLv * RU.zenPrice[1];
  // 灯芯の上限：その夜に挑む前の工房で、その夜の上限まで上げられる
  LR.wickCap = night => RU.wickCap[Math.max(1, Math.min(night, RU.wickCap.length)) - 1];
  LR.maxLv = t => LR.MAXLV[t];
  LR.owned = (s, t) => { let k = 0; for (const r of s.reels) for (const c of r.strip) if (c.t === t) k++; return k; };
  LR.reelCount = (s, c, t) => s.reels[c].strip.filter(x => x.t === t).length;
  // 新しく置くときの値段（同じ部品を多く持つほど高い）。RULES.ownScale が 0 なら基本の値段
  LR.price = (s, t) => RU.ownScale ? Math.round(LR.PRICE[t] * (1 + RU.ownScale * LR.owned(s, t))) : LR.PRICE[t];
  // 重ねて強化するときの値段（基本の値段 × 今の段階）
  LR.upgradePrice = (t, lv) => RU.upgradeByLevel ? LR.PRICE[t] * lv : LR.PRICE[t];
  LR.placeCost = (s, cell, t) => (cell && cell.t === t && LR.MAXLV[t]) ? LR.upgradePrice(t, cell.lv) : LR.price(s, t);
  // 1 本のリールに同じ部品は RULES.capPerReel まで（null で制限なし）。重ね強化は数が増えないので置ける
  LR.capOk = (s, c, i, t) => { if (!RU.capPerReel || t === 'blank') return true; const cur = s.reels[c].strip[i]; return cur.t === t || LR.reelCount(s, c, t) < RU.capPerReel; };
  LR.swapOk = (s, c1, i1, c2, i2) => {
    if (!RU.capPerReel || c1 === c2) return true;
    const a = s.reels[c1].strip[i1].t, b = s.reels[c2].strip[i2].t;
    if (a === b) return true;
    return (b === 'blank' || LR.reelCount(s, c1, b) < RU.capPerReel) && (a === 'blank' || LR.reelCount(s, c2, a) < RU.capPerReel);
  };

  LR.offerPool = function (s) {
    const pool = [];
    for (const p of RU.pool) if (s.night >= p.from) pool.push.apply(pool, p.add);
    return pool;
  };
  LR.rollOffers = function (s, n) {
    const pool = LR.offerPool(s), out = [];
    n = n || RU.offerCount;
    let guard = 0;
    while (out.length < n && guard++ < 200) {
      const t = LR.pick(s, pool, 'shop');
      if (out.filter(x => x === t).length >= (n > 3 ? 2 : 1)) continue;
      out.push(t);
    }
    s.offers = out.map(t => ({ t: t, sold: false }));
    return s.offers;
  };
  // 置けるか・置いたらどうなるか（上限の判定は capOk で別に行う）
  LR.placeResult = function (cell, t) {
    if (cell.t === t && LR.MAXLV[t]) {
      if (cell.lv >= LR.MAXLV[t]) return null;
      return 'upgrade';
    }
    return 'replace';
  };
  LR.place = function (s, c, i, t) {
    const cell = s.reels[c].strip[i];
    const kind = LR.placeResult(cell, t);
    if (!kind) return null;
    if (kind === 'upgrade') cell.lv++;
    else s.reels[c].strip[i] = LR.cell(t);
    return kind;
  };
  LR.swap = function (s, c1, i1, c2, i2) {
    const a = s.reels[c1].strip[i1];
    s.reels[c1].strip[i1] = s.reels[c2].strip[i2];
    s.reels[c2].strip[i2] = a;
  };
  LR.canRemove = (s, c) => s.reels[c].strip.length > LR.MIN_STRIP;
  LR.remove = function (s, c, i) {
    const r = s.reels[c];
    r.strip.splice(i, 1);
    r.pos = r.pos % r.strip.length;
    s.removes = (s.removes || 0) + 1;
  };

  // 夜 n に新しく加わるもの（予告と解放の表示用。研究用 rulesets.js の RS.unlocksOf と同じ求め方）
  //   reel：リールの本数／wick：灯芯の上限（その夜の前の工房から）／parts：工房に並び始める部品（その夜のあとの工房から）／ships：初めて現れる船
  LR.unlocksOf = function (n) {
    const at = k => LR.NIGHTS[k - 1], out = { reel: 0, wick: 0, parts: [], ships: [], gull: false };
    if (n > 1 && at(n).reels > at(n - 1).reels) out.reel = at(n).reels;
    if (n > 1 && LR.wickCap(n) > LR.wickCap(n - 1)) out.wick = LR.wickCap(n);
    const pool = k => { const s = { night: k }; return LR.offerPool(s); };
    const prev = new Set(n > 1 ? pool(n - 1) : []);
    out.parts = [...new Set(pool(n))].filter(t => !prev.has(t));
    const seen = new Set();
    for (let k = 1; k < n; k++) at(k).ships.forEach(e => seen.add(e[1]));
    out.ships = [...new Set(at(n).ships.map(e => e[1]))].filter(t => !seen.has(t));
    out.gull = at(n).gulls.length > 0 && !LR.NIGHTS.slice(0, n - 1).some(d => d.gulls.length);
    return out;
  };

  // 称号：全 20 夜の難破（成功した挑戦だけで数える）から
  LR.rank = function (s) {
    const w = s.wrecks;
    if (w === 0) return '伝説の灯台守';
    if (w <= 4) return '名うての灯台守';
    if (w <= 12) return '頼れる灯台守';
    return '見習い灯台守';
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = LR;
  else root.LR = LR;
})(typeof window !== 'undefined' ? window : globalThis);
