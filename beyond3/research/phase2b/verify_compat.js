// 研究用エンジン（engine.js）が、現行ルールの設定では現行の sim.js と「完全に同じ」結果を出すことを確かめる
//   node beyond3/research/phase2b/verify_compat.js [ゲーム数=30]
// 同じ種・同じ（でたらめな）判断で、sim.js（＋flow.js と同じ進行の決まり）と engine.js を並べて動かし、操作のたびに状態を比べる。
'use strict';
const path = require('path');
const LR = require(path.join(__dirname, '../../js/sim.js'));
const E = require('./engine.js');
const RS = require('./rulesets.js');
const N = +process.argv[2] || 30;
const R = RS.current(true);
function prng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// 比べる中身（研究用だけの欄は除く）
const proj = S => JSON.stringify({ rs: S.rs, night: S.night, src: S.src, tokens: S.tokens, maxTokens: S.maxTokens, hearts: S.hearts, coins: S.coins, stars: S.stars, guided: S.guided, wrecks: S.wrecks, bestShot: S.bestShot, zoros: S.zoros, retries: S.retries, turn: S.turn, wind: S.wind,
  reels: S.reels, ships: S.ships.map(s => ({ id: s.id, type: s.type, lane: s.lane, dist: s.dist, need: s.need, thr: s.thr, parts: s.parts })), sched: S.sched.map(e => [e.turn, e.type, e.lane, e.need]), gull: S.gullSched, offers: S.offers });
let compares = 0, games = 0;
function fail(msg, a, b) { console.log('NG ' + msg); console.log(' sim.js : ' + a.slice(0, 500)); console.log(' engine : ' + b.slice(0, 500)); process.exit(1); }
for (let g = 0; g < N; g++) {
  const seed = 101 + g * 7919, hard = g % 4 === 3, rnd = prng(seed * 7 + 1), ri = n => Math.floor(rnd() * n);
  const A = LR.newGame(seed, hard), B = E.newGame(R, seed, hard);
  const cmp = w => { compares++; const a = proj(A), b = proj(B); if (a !== b) fail(w + ' (game ' + g + ')', a, b); };
  for (let night = 1; night <= 5; night++) {
    let snapA = JSON.stringify(A), snapB = JSON.stringify(B), tryN = 0, done = false;
    for (let attempt = 0; attempt < 12 && !done; attempt++) {
      LR.startNight(A); E.startNight(B, R, 0); cmp('startNight');
      for (let turn = 0; turn < 80; turn++) {
        // 固定（ゼンマイと本数の範囲で）
        const n = A.reels.length, holds = new Array(n).fill(false);
        let cnt = 0; for (let c = 0; c < n; c++) if (rnd() < 0.2 && cnt + 1 <= A.tokens && cnt + 1 < n) { holds[c] = true; cnt++; }
        LR.spin(A, holds); E.spin(B, R, holds); cmp('spin');
        const offs = new Array(n).fill(0); let cost = 0;
        for (let k = 0; k < 3; k++) { const c = ri(n), d = rnd() < 0.5 ? 1 : -1; if (Math.abs(offs[c] + d) <= 3 && cost + 1 <= A.tokens) { offs[c] += d; cost = offs.reduce((a, b) => a + Math.abs(b), 0); } }
        const ea = LR.fire(A, offs), eb = E.fire(B, R, offs); cmp('fire');
        if (JSON.stringify(ea.res.exits) !== JSON.stringify(eb.res.exits) || ea.coins !== eb.coins || ea.tokens !== eb.tokens || ea.cargo !== eb.cargo) fail('fire の結果', JSON.stringify([ea.res.exits, ea.coins, ea.tokens]), JSON.stringify([eb.res.exits, eb.coins, eb.tokens]));
        for (let k = 0; k < ea.cargo; k++) {
          const ka = A.offers; const oa = LR.rollOffers(A, 3).map(o => o.t); A.offers = ka;
          const kb = B.offers; const ob = E.rollOffers(B, R, 3).map(o => o.t); B.offers = kb;
          const kk = ri(3), c = ri(n), i = ri(A.reels[c].strip.length);
          LR.place(A, c, i, oa[kk]); E.place(R, B, c, i, ob[kk]); cmp('cargo');
        }
        const aa = LR.advance(A), ab = E.advance(B, R); cmp('advance');
        if (aa.failed !== ab.failed || aa.over !== ab.over) fail('advance の結果', JSON.stringify(aa.failed), JSON.stringify(ab.failed));
        if (aa.failed) break;
        if (aa.over) { done = true; break; }
      }
      if (!done) {
        // やり直し（flow.js の F.retry と同じ）
        const tries = A.retries + 1, gift = LR.RETRY_GIFT + 3 * (A.tryN || 0);
        const restore = (snap) => { const S = JSON.parse(snap); S.rs = (S.rs + 7919 * tries) | 0; S.retries = tries; S.tryN = (S.tryN || 0) + 1; S.coins += gift; return S; };
        const nA = restore(snapA), nB = restore(snapB);
        Object.keys(A).forEach(k => delete A[k]); Object.assign(A, nA); Object.keys(B).forEach(k => delete B[k]); Object.assign(B, nB);
        LR.rollOffers(A); E.rollOffers(B, R); cmp('retry');
        snapA = JSON.stringify(A); snapB = JSON.stringify(B); tryN++;
      }
    }
    if (!done) break;
    A.coins += LR.nightBonus(A); B.coins += E.nightBonus(R, B); cmp('dawn');
    if (night === 5) break;
    LR.rollOffers(A); E.rollOffers(B, R); cmp('rollOffers');
    // 工房：でたらめな購入・強化・入れ替え・コマを外す・灯芯・ゼンマイ
    for (let k = 0; k < 8; k++) {
      const roll = rnd(), n = A.reels.length, c = ri(n), i = ri(A.reels[c].strip.length);
      if (roll < 0.5) { const o = ri(A.offers.length), t = A.offers[o].t; if (A.coins >= LR.PRICE[t]) { const ra = LR.place(A, c, i, t), rb = E.place(R, B, c, i, t); if (ra) { A.coins -= LR.PRICE[t]; B.coins -= R.price[t]; } if (ra !== rb) fail('place', String(ra), String(rb)); } }
      else if (roll < 0.7) { const c2 = ri(n), i2 = ri(A.reels[c2].strip.length); LR.swap(A, c, i, c2, i2); E.swap(B, c, i, c2, i2); }
      else if (roll < 0.8) { if (LR.canRemove(A, c) && A.coins >= 4) { LR.remove(A, c, i); E.remove(B, c, i); A.coins -= 4; B.coins -= 4; } }
      else if (roll < 0.9) { if (A.src < 4 && A.coins >= LR.wickPrice(A)) { A.coins -= LR.wickPrice(A); B.coins -= E.wickPrice(R, B); A.src++; A.wickLv++; B.src++; B.wickLv++; } }
      else { LR.rollOffers(A); E.rollOffers(B, R); }
      cmp('shop');
    }
    A.night++; A.tryN = 0; B.night++; B.tryN = 0;
  }
  games++;
}
console.log(`一致：${games} ゲーム、${compares} 回の比較で、研究用エンジン（現行ルールの設定）と sim.js の状態がすべて同じ`);
