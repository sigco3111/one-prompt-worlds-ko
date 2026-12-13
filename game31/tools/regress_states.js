// まちかけら：ブラウザの回帰テスト（tools/regress_browser.py）で読み込む街をつくる
// 使い方: node tools/regress_states.js > states.json
//   pre1〜pre3 : 章を終える一歩手前の街（家の段階を1つ上げると、第2→3／第3→4／第4→5章へ進む）
//   nat1〜nat3 : smart ボットが育てた、章を終える少し前の街（そのまま時間を進めると章が進む）
//   stuckReroll: 新しいゲームで入れ替えを10回して、残高0・人口0
//   stuck8     : シード8で、家のないかけら（麦畑×2・風車、麦畑×2・風車、麦畑×2・池）だけを買って残高0
//   lastHouse  : 家のかけらが1つだけ、残高0（取り壊すと家がなくなる）
//   housePoor  : 家があり残高0（翌朝の家賃で戻る、ふつうのお金不足）
'use strict';
const path = require('path');
const D = require(path.join(__dirname, '../js/data.js'));
const SIM = require(path.join(__dirname, '../js/sim.js'));
const bot = require(path.join(__dirname, 'bot.js'));

function setOffer(S, k, tpl) { S.offers[k] = { tpl, rot: 0, price: SIM.priceOf(S, SIM.TPL[tpl]) }; }
function spot(S, tpl, rot, x0, y0) {
  for (let r = 0; r < 14; r++) for (let y = y0 - r; y <= y0 + r; y++) for (let x = x0 - r; x <= x0 + r; x++) {
    if (SIM.canPlace(S, SIM.cellsAt(tpl, rot, x, y)).ok) return [x, y];
  }
  return null;
}
function run(S, sec) { for (let t = 0; t < sec; t += 0.05) SIM.step(S, 0.05); S.ev.length = 0; }
function houses(S) { return Object.values(S.bs).filter(b => b.t === 'house').sort((a, b) => a.id - b.id); }
function addHH(S, n) { for (let k = 0; k < n; k++) { setOffer(S, 0, 'HH'); const p = spot(S, 'HH', 0, 15, 14); SIM.place(S, 0, 0, p[0], p[1]); } }

function preChapter(idx) {
  const S = SIM.create({ seed: 20 + idx });
  S.ch = idx; S.coins = 500;
  for (let r = 1; r < idx; r++) S.unlocked[r] = true;
  SIM.rebuild(S);
  let trig;
  if (idx === 1) { addHH(S, 5); houses(S).forEach((b, i) => { b.lv = i < 9 ? 2 : 1; }); trig = { i: 9, lv: 2 }; }
  else if (idx === 2) { addHH(S, 3); const hs = houses(S); hs[0].lv = 3; hs[1].lv = 3; trig = { i: 2, lv: 3 }; }
  else { addHH(S, 10); houses(S).forEach((b, i) => { b.lv = i < 18 ? 4 : 1; }); trig = { i: 18, lv: 4 }; }
  S.bought = 12;
  S.offers = [null, null, null]; SIM.refillOffers(S);
  run(S, 0.1);
  trig.id = houses(S)[trig.i].id;
  return { save: SIM.save(S), trig, ch: S.ch };
}

// smart ボットで、章を終える少し前まで育てる
function natural(idx) {
  const stop = {
    1: S => S.ch === 1 && S.pop >= 54,
    2: S => S.ch === 2 && houses(S).filter(b => b.lv >= 3).length >= 2,
    3: S => S.ch === 3 && S.pop >= 288,
  }[idx];
  for (const seed of [3, 1, 7, 2, 6]) {
    const r = bot.run('smart', seed, { days: 60, stop });
    const S = r.S;
    if (!stop(S)) continue;
    // そのまま時間を進めて、3日以内に章が進むか（ボットはもう置かない）
    const T = SIM.load(SIM.save(S));
    let t = 0;
    while (T.ch === idx && t < 90) { SIM.step(T, 0.05); T.ev.length = 0; t += 0.05; }
    // ブラウザで選び直して置くためのコイン（ボットはもう置かないので、育ち方は変わらない）
    if (T.ch === idx + 1) { S.coins = Math.max(S.coins, 300); return { save: SIM.save(S), seed, wait: +t.toFixed(1), ch: S.ch, pop: S.pop }; }
  }
  return null;
}

function stuckReroll() {
  const S = SIM.create({ seed: 1 });
  while (SIM.reroll(S)) { /* 使い切る */ }
  return SIM.save(S);
}
function stuck8() {
  const S = SIM.create({ seed: 8 });
  for (const tpl of ['FFM', 'FFM', 'FoF']) {
    const k = S.offers.findIndex(o => o && o.tpl === tpl);
    const p = spot(S, tpl, 0, 14, 9);
    SIM.place(S, k, 0, p[0], p[1]);
  }
  return SIM.save(S);
}
function lastHouse() {
  const S = SIM.create({ seed: 4 });
  setOffer(S, 0, 'HH');
  const p = spot(S, 'HH', 0, 15, 11);
  SIM.place(S, 0, 0, p[0], p[1]);
  S.coins = 0;
  return { save: SIM.save(S), at: p };
}
function housePoor() {
  const S = SIM.create({ seed: 4 });
  setOffer(S, 0, 'HH');
  const p = spot(S, 'HH', 0, 15, 11);
  SIM.place(S, 0, 0, p[0], p[1]);
  S.coins = 0;
  S.dayT = 25; // もうすぐ朝
  return SIM.save(S);
}

if (require.main === module) {
  const out = {
    pre1: preChapter(1), pre2: preChapter(2), pre3: preChapter(3),
    nat1: natural(1), nat2: natural(2), nat3: natural(3),
    stuckReroll: stuckReroll(), stuck8: stuck8(), lastHouse: lastHouse(), housePoor: housePoor(),
    rewards: D.CHAPTERS.map(c => c.reward),
  };
  process.stdout.write(JSON.stringify(out));
}
module.exports = { preChapter, natural, stuckReroll, stuck8, lastHouse, housePoor };
