// 研究用エンジンとゲーム本体のルールの一致（Phase 3A）
//   node beyond3/tools/engine_match.js [ゲーム数=6] [--policies basic,A,B,C,D,mixed] [--seed0 500000] [--hard]
// Phase 2B の研究用の通しプレイ（research/phase2b/runner.js と bots.js）を、そのまま 2 回走らせる：
//   ① 研究用エンジン（engine.js）に推奨案 recPlan（recA4 ＋ colOnly+col15+ease48）を渡したもの
//   ② engine.js の代わりに、ゲーム本体の js/sim.js を読ませたもの（下の「差しかえ」。ルールは js/campaign.js の値）
// 同じ種・同じ方策で、ゲームごとの記録（夜ごとの成否・手番・難破・貨幣・最後の構成など）と、各夜の終わりの状態がすべて同じかを比べる。
// 比べる条件：研究用エンジンは R.compat=false（乱数を用途ごと・夜ごと・挑戦ごとに分ける）。ゲーム本体も同じ乱数の分け方。
'use strict';
const path = require('path'), Module = require('module');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const N = +(ARG.find(a => /^\d+$/.test(a)) || 6), POLS = opt('--policies', 'basic,A,B,C,D,mixed').split(','), SEED0 = +opt('--seed0', 500000), HARD = ARG.includes('--hard');
const RDIR = path.join(__dirname, '..', 'research', 'phase2b');
const ENGINE = path.join(RDIR, 'engine.js');

// ---- ② のための差しかえ：engine.js と同じ形の関数を、ゲーム本体の sim.js で作る（R は使わず、ゲームの設定を使う）
function gameEngine() {
  delete require.cache[require.resolve('../js/sim.js')];
  const LR = require('../js/sim.js');
  const E = {};
  E.seedNight = (S, R, attempt) => LR.seedNight(S, attempt);
  E.seedShop = (S, R, tag) => LR.seedShop(S, tag);
  E.cell = (t, lv) => LR.cell(t, lv);
  E.strip = s => LR.strip(s);
  E.newGame = (R, seed, hard) => LR.newGame(seed, hard);
  E.startNight = (S, R, attempt) => LR.startNight(S, attempt);
  E.speed = (R, type) => LR.SHIP[type].speed;
  E.spawn = (S) => LR.spawn(S);
  E.cellAt = LR.cellAt; E.windowOf = LR.windowOf;
  E.spin = (S, R, holds) => LR.spin(S, holds);
  // 研究用の計算は蓄光石（glow）の欄も返す。ゲームにはないので空にする（推奨案では使われない）
  E.compute = (win, src) => Object.assign(LR.compute(win, src), { glow: [] });
  E.hitLanes = LR.hitLanes;
  E.coinOf = (R, sh) => LR.SHIP[sh.type].coin;
  E.fire = (S, R, offs) => { const ev = LR.fire(S, offs); ev.res.glow = []; return ev; };
  E.advance = (S) => LR.advance(S);
  E.owned = LR.owned;
  E.price = (R, t, S) => S ? LR.price(S, t) : LR.PRICE[t];
  E.reelCount = LR.reelCount;
  E.placeOk = (R, S, c, i, t) => LR.capOk(S, c, i, t);
  E.swapOk = (R, S, c1, i1, c2, i2) => LR.swapOk(S, c1, i1, c2, i2);
  E.placeCost = (R, S, cell, t) => LR.placeCost(S, cell, t);
  E.maxLv = (R, S, t) => LR.maxLv(t);
  E.wickPrice = (R, S) => LR.wickPrice(S);
  E.zenPrice = (R, S) => LR.zenPrice(S);
  E.removePrice = () => LR.REMOVE_PRICE;
  E.offerPool = (R, S) => LR.offerPool(S);
  E.rollOffers = (S, R, n) => LR.rollOffers(S, n);
  E.placeResult = (R, S, cell, t) => LR.placeResult(cell, t);
  E.place = (R, S, c, i, t) => LR.place(S, c, i, t);
  E.swap = LR.swap;
  E.canRemove = (R, S, c) => LR.canRemove(S, c);
  E.remove = LR.remove;
  E.nightBonus = (R, S) => LR.nightBonus(S);
  E.retryGift = (R, S) => LR.retryGift(S.tryN || 0);
  return E;
}

// 研究用のモジュール（engine・bots・runner・rulesets）を新しく読みこむ。engine を差しかえるときは require のキャッシュに入れておく
function loadResearch(useGame) {
  for (const k of Object.keys(require.cache)) if (k.startsWith(RDIR)) delete require.cache[k];
  if (useGame) {
    const m = new Module(ENGINE); m.filename = ENGINE; m.loaded = true; m.exports = gameEngine();
    require.cache[ENGINE] = m;
  }
  const RS = require(path.join(RDIR, 'rulesets.js'));
  const RN = require(path.join(RDIR, 'runner.js'));
  return { RS: RS, RN: RN };
}
const compact = g => JSON.stringify({ seed: g.seed, cleared: g.cleared, stuck: g.stuck, retries: g.retries, wrecks: g.wrecks, bestShot: g.bestShot, zoros: g.zoros, guided: g.guided, final: g.final,
  nights: g.nights.map(x => ({ n: x.night, ok: !!x.ok, att: x.attempts, wr: x.wrecks, tu: x.turns, cs: x.coinsShips, c0: x.coinsStart, c1: x.coinsAfterShop, end: x.end, sw: x.shop ? x.shop.swaps : 0, buys: x.shop ? x.shop.buys : 0, T: x.T ? x.T.map(t => [t.adj, t.zr, t.guided, t.boats, t.nudge, t.hold]) : null })) });

const A = loadResearch(false);
const R = A.RS.get('recA4', 'colOnly+col15+ease48');
const resA = {};
for (const pk of POLS) for (let g = 0; g < N; g++) resA[pk + ':' + g] = compact(A.RN.playGame(R, SEED0 + g * 7919, HARD, pk, {}));
const B = loadResearch(true);
let same = 0, diff = 0, turns = 0;
const t0 = Date.now();
for (const pk of POLS) for (let g = 0; g < N; g++) {
  const gb = B.RN.playGame(R, SEED0 + g * 7919, HARD, pk, {});
  turns += gb.nights.reduce((a, x) => a + (x.turns || 0), 0);
  const cb = compact(gb);
  if (cb === resA[pk + ':' + g]) same++;
  else {
    diff++;
    const ja = JSON.parse(resA[pk + ':' + g]), jb = JSON.parse(cb);
    const n = ja.nights.findIndex((x, k) => JSON.stringify(x) !== JSON.stringify(jb.nights[k]));
    console.log(`  不一致：方策 ${pk} ゲーム ${g}（種 ${SEED0 + g * 7919}）第 ${n + 1} 夜から`);
  }
}
console.log(`研究用エンジン（recPlan）とゲーム本体（js/sim.js）：${same}/${same + diff} ゲーム一致（方策 ${POLS.join(',')}、各 ${N} ゲーム、${HARD ? '荒海' : '通常'}、成功した挑戦の手番 ${turns}、${((Date.now() - t0) / 1000).toFixed(0)} 秒）`);
process.exit(diff ? 1 : 0);
