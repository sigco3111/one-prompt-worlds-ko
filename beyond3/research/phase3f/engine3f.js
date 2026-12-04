// LUMEN REEL Beyond — Phase 3F 研究用エンジン（Phase 2B の engine.js を読みこみ、プロセスの中でだけ拡張する）
// Phase 2B のファイルは書き換えない。ゲーム本体（beyond3/js/）からも読み込まれない。
//
// 足したもの（どれもルールセット R の設定で切り替える。設定がなければ Phase 2B＝現行 v0.3 と同じ計算）：
//   R.rot = { cost: 1, persist: false }  鏡の回転。スピンのあと照射の前に、窓に見えている鏡の向きを反転できる。
//                                         cost＝鏡 1 個あたりのゼンマイ。persist=true なら反転が部品に残る（A2 案）
//   R.mzoro = 'home' | 'any' | 'eff'      鏡のゾロ目の数え方。home＝工房で決めた向き（現行）、any＝鏡どうしは向きを問わずそろう、
//                                         eff＝回転したあとの見えている向きでそろう
//   R.mirrorMerged = true                 上向き・下向きを「鏡」1 種類として数える（同じ部品 4 つまで・持つほど値上がり）
//   R.colMul                              集光器の倍率（Phase 2B からある設定。1.5・2・2.5・3 を比べる）
//
// 回転の指定：flips＝ビットの集まり。列 c・段 r の鏡を反転するなら 1 << (c * 3 + r)。ずらしを確定したあとの窓の位置で指定する
'use strict';
const E = require('../phase2b/engine.js');
if (!E.base3f) {
  E.base3f = { compute: E.compute, fire: E.fire, price: E.price, placeOk: E.placeOk, swapOk: E.swapOk };

  const isMirror = t => t === 'up' || t === 'down';
  E.isMirror = isMirror;
  E.bit = (c, r) => 1 << (c * 3 + r);
  E.popcount = m => { let k = 0; while (m) { m &= m - 1; k++; } return k; };
  // 窓の中で回転できる鏡（カモメがとまっている鏡は回せない）。返り値はビット番号の配列
  E.flippable = function (win, R) {
    const out = [];
    if (!R || !R.rot) return out;
    for (let c = 0; c < win.length; c++) for (let r = 0; r < 3; r++) { const cell = win[c][r]; if (isMirror(cell.t) && !cell.gull) out.push(c * 3 + r); }
    return out;
  };
  // ゾロ目で比べる「種類」
  const zkind = (cell, mz, flipped) => {
    if (!isMirror(cell.t)) return cell.t;
    if (mz === 'any') return 'mirror';
    if (mz === 'eff') return flipped ? (cell.t === 'up' ? 'down' : 'up') : cell.t;
    return cell.t;
  };

  // ---------- 光の計算（Phase 2B の E.compute と同じ。flips と鏡のゾロ目の数え方だけを足した） ----------
  E.compute = function (win, src, R, flips) {
    flips = flips | 0;
    const mz = (R && R.mzoro) || 'home';
    let inp = [src, src, src];
    const cols = [], grow = [], shoo = [], glow = [];
    for (let c = 0; c < win.length; c++) {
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
        } else {
          let t = cell.t;
          if (isMirror(t) && (flips & (1 << (c * 3 + r)))) { t = t === 'up' ? 'down' : 'up'; op = '↻'; }
          switch (t) {
            case 'flame': o = p + cell.lv; op = '+' + cell.lv; break;
            case 'ember': o = p + cell.n; op = '+' + cell.n; if (p >= cell.n && cell.n < (R && R.emberMax || 9)) grow.push({ c: c, r: r }); break;
            case 'lens': o = p * (cell.lv + 1); op = p > 0 ? '×' + (cell.lv + 1) : ''; break;
            case 'up': o = p; if (r > 0) to = [r - 1]; break;
            case 'down': o = p; if (r < 2) to = [r + 1]; break;
            case 'prism': o = p; to = [r - 1, r, r + 1].filter(x => x >= 0 && x <= 2); break;
            case 'glow': o = p + (cell.g || 0); op = cell.g ? '+' + cell.g : ''; glow.push({ c: c, r: r, p: p }); break;
            case 'col': o = (R && R.colMul) ? Math.floor(p * R.colMul) : p; op = (R && R.colMul && p > 0) ? '×' + R.colMul : ''; break;
            default: o = p;
          }
        }
        if (o > 0) for (const t2 of to) out[t2] += o;
        links.push({ p: p, o: o, to: o > 0 ? to : [], op: op });
      }
      cols.push({ inp: inp, links: links, merges: merges });
      inp = out;
    }
    const zoro = [];
    for (let r = 0; r < 3; r++) {
      if (win.some(col => col[r].gull || col[r].t === 'blank')) continue;
      const kinds = [];
      for (let c = 0; c < win.length; c++) {
        const x = win[c][r];
        if (x.t === 'wild') continue;
        if (R && R.zoro && R.zoro.matchLv && (x.t === 'flame' || x.t === 'lens')) kinds.push(x.t + x.lv);
        else kinds.push(zkind(x, mz, flips & (1 << (c * 3 + r))));
      }
      if (!kinds.length) { if (R && R.wildAllZoro) zoro.push(r); continue; }
      if (kinds.every(t => t === kinds[0])) zoro.push(r);
    }
    const zmul = E.zoroTotal(R || {}, win.length, zoro.length);
    let exits = inp.map(v => v * zmul);
    if (R && R.zoro && R.zoro.scope === 'row' && zoro.length) { const m1 = E.zoroMult(R, win.length); exits = inp.map((v, r) => zoro.indexOf(r) >= 0 ? v * m1 : v); }
    return { exits: exits, raw: inp, cols: cols, grow: grow, shoo: shoo, glow: glow, zoro: zoro, zmul: zmul };
  };

  // ---------- 速い計算（探索と構築の評価用。配列を作らない。出る光・ゾロ目の列数・育つ種火の数だけを返す） ----------
  // E.compute と同じ結果になることを selftest.js で確かめている。蓄光石・万華鏡・ゾロ目の変更案（scope・matchLv）は扱わない
  E.fastOk = R => !(R.parts && (R.parts.glow || R.parts.wild)) && !(R.zoro && (R.zoro.scope || R.zoro.matchLv || R.zoro.stack === 'add' || R.zoro.cap));
  E.fast = function (win, src, R, flips, o) {
    let a0 = src, a1 = src, a2 = src, grow = 0;
    const nc = win.length, colMul = R.colMul || 0, emberMax = R.emberMax || 9;
    for (let c = 0; c < nc; c++) {
      const col = win[c];
      for (let r = 0; r < 3; r++) {
        const cell = col[r];
        if (cell.t !== 'col' || cell.gull) continue;
        if (r === 0) { if (a1 > 0) { a0 += a1; a1 = 0; } }
        else if (r === 1) { if (a0 > 0) { a1 += a0; a0 = 0; } if (a2 > 0) { a1 += a2; a2 = 0; } }
        else { if (a1 > 0) { a2 += a1; a1 = 0; } }
      }
      let b0 = 0, b1 = 0, b2 = 0;
      for (let r = 0; r < 3; r++) {
        const cell = col[r];
        if (cell.gull) continue;
        const p = r === 0 ? a0 : r === 1 ? a1 : a2, t = cell.t;
        let v = p, tr = r;
        if (t === 'flame') v = p + cell.lv;
        else if (t === 'lens') v = p * (cell.lv + 1);
        else if (t === 'ember') { v = p + cell.n; if (p >= cell.n && cell.n < emberMax) grow++; }
        else if (t === 'col') v = colMul ? Math.floor(p * colMul) : p;
        else if (t === 'prism') { if (p > 0) { if (r === 0) { b0 += p; b1 += p; } else if (r === 1) { b0 += p; b1 += p; b2 += p; } else { b1 += p; b2 += p; } } continue; }
        else if (t === 'up' || t === 'down') {
          let up = t === 'up'; if (flips & (1 << (c * 3 + r))) up = !up;
          if (up) { if (r > 0) tr = r - 1; } else if (r < 2) tr = r + 1;
        }
        if (v > 0) { if (tr === 0) b0 += v; else if (tr === 1) b1 += v; else b2 += v; }
      }
      a0 = b0; a1 = b1; a2 = b2;
    }
    const mz = R.mzoro || 'home';
    let zn = 0;
    for (let r = 0; r < 3; r++) {
      let k0 = null, ok = true;
      for (let c = 0; c < nc; c++) {
        const x = win[c][r];
        if (x.gull || x.t === 'blank') { ok = false; break; }
        const k = (x.t === 'up' || x.t === 'down') ? zkind(x, mz, flips & (1 << (c * 3 + r))) : x.t;
        if (k0 === null) k0 = k; else if (k !== k0) { ok = false; break; }
      }
      if (ok) zn++;
    }
    const zmul = zn ? Math.pow(E.zoroMult(R, nc), zn) : 1;
    o.r0 = a0; o.r1 = a1; o.r2 = a2;
    o.e0 = a0 * zmul; o.e1 = a1 * zmul; o.e2 = a2 * zmul; o.zn = zn; o.zmul = zmul; o.grow = grow;
    return o;
  };

  // ---------- 照射（ずらしと回転を確定し、光を放つ） ----------
  // flips は、ずらしたあとの窓の位置で指定する。回せない場所（鏡でない・カモメがいる）のビットは無視する
  // 鏡を k 個回すのに使うゼンマイ。rot.free 個までは無料（rotF 案）
  E.flipCost = function (R, k) { return R.rot ? Math.max(0, k - (R.rot.free || 0)) * R.rot.cost : 0; };
  E.fire = function (S, R, offs, flips) {
    let cost = 0;
    if (offs) S.reels.forEach((r, c) => { const n = r.strip.length; cost += Math.abs(offs[c] || 0); r.pos = (((r.pos + (offs[c] || 0)) % n) + n) % n; });
    const win = E.windowOf(S);
    let fl = 0, flipN = 0;
    if (flips && R.rot) for (const b of E.flippable(win, R)) if (flips & (1 << b)) { fl |= 1 << b; flipN++; }
    const flipCost = E.flipCost(R, flipN);
    cost += flipCost;
    S.tokens -= cost;
    const res = E.compute(win, S.src, R, fl);
    for (const g of res.grow) win[g.c][g.r].n++;
    for (const g of res.shoo) delete win[g.c][g.r].gull;
    for (const g of res.glow) { const cell = win[g.c][g.r]; cell.g = Math.min(R.glowCap || 999, Math.floor(g.p * (R.glowRate || 0.5))); }
    // A2 案：反転が部品に残る
    if (fl && R.rot && R.rot.persist) for (let c = 0; c < win.length; c++) for (let r = 0; r < 3; r++) if (fl & (1 << (c * 3 + r))) { const cell = win[c][r]; cell.t = cell.t === 'up' ? 'down' : 'up'; }
    const hit = E.hitLanes(S, res.exits, true);
    let coins = 0, cargo = 0, boats = 0;
    for (const sh of hit.guided) {
      coins += E.coinOf(R, sh);
      if (sh.type === 'cargo') cargo++;
      if (sh.type === 'liner') S.linerDone = true;
      boats += sh.type === 'flot' ? 0 : 1;
    }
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
    return { res: res, lanes: hit.lanes, guided: hit.guided, coins: coins, stars: hit.stars, used: hit.used, cargo: cargo, tokens: tok, total: total, boats: boats, cost: cost, flips: fl, flipN: flipN, flipCost: flipCost, win: win };
  };

  // ---------- 工房：鏡を 1 種類として数える変更案（R.mirrorMerged） ----------
  const same = (R, a, b) => a === b || (R && R.mirrorMerged && isMirror(a) && isMirror(b));
  E.sameKind = same;
  E.ownedK = (R, S, t) => { let k = 0; for (const r of S.reels) for (const c of r.strip) if (same(R, c.t, t)) k++; return k; };
  E.reelCountK = (R, S, c, t) => { let k = 0; for (const x of S.reels[c].strip) if (same(R, x.t, t)) k++; return k; };
  E.price = (R, t, S) => (R.ownScale && S) ? Math.round(R.price[t] * (1 + R.ownScale * E.ownedK(R, S, t))) : R.price[t];
  E.placeOk = (R, S, c, i, t) => { if (!R.capPerReel || t === 'blank') return true; const cur = S.reels[c].strip[i]; return same(R, cur.t, t) || E.reelCountK(R, S, c, t) < R.capPerReel; };
  E.swapOk = (R, S, c1, i1, c2, i2) => {
    if (!R.capPerReel || c1 === c2) return true;
    const a = S.reels[c1].strip[i1].t, b = S.reels[c2].strip[i2].t;
    if (same(R, a, b)) return true;
    return (b === 'blank' || E.reelCountK(R, S, c1, b) < R.capPerReel) && (a === 'blank' || E.reelCountK(R, S, c2, a) < R.capPerReel);
  };
}
module.exports = E;
