// 1 つの夜の U を変えたときの初回突破率（その夜の前までは推奨案のまま遊んだ状態から）
//   node night_sweep.js --rules recA4 --night 4 --us 10,12,13,14,16 [--games 30] [--policies simple,basic,A]
'use strict';
const RS = require('./rulesets.js');
const RN = require('./runner.js');
const B = require('./bots.js');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const R = RS.get(opt('--rules', 'recA4')), NIGHT = +opt('--night', 4), US = opt('--us', '10,12,14,16').split(',').map(Number);
const G = +opt('--games', 30), POLS = opt('--policies', 'simple,basic,A,mixed').split(','), SEED0 = +opt('--seed0', 700000);
const U0 = R.U.slice();
for (const pk of POLS) {
  const states = [];
  for (let g = 0; g < G; g++) {
    const seed = SEED0 + g * 7919, S = RN.newState(R, seed, false), rnd = RN.rndFor(seed, pk);
    let ok = true;
    for (let n = 1; n < NIGHT; n++) { const r = RN.playNight(S, R, pk, rnd, R.nights.length, null); if (r.stuck) { ok = false; break; } }
    if (ok) states.push({ S: S, seed: seed });
  }
  const line = [];
  for (const u of US) {
    const UU = U0.slice(); UU[NIGHT - 1] = u; RS.applyNights(R, UU);
    let first = 0, within3 = 0;
    for (const st of states) {
      const T = JSON.parse(JSON.stringify(st.S));
      const r = RN.playNight(T, R, pk, B.prng(st.seed * 31 + NIGHT), R.nights.length, null);
      if (r.ok && r.attempts === 1) first++;
      if (r.ok && r.attempts <= 3) within3++;
    }
    line.push(`U=${u}：初回 ${Math.round(100 * first / states.length)}%・3 回以内 ${Math.round(100 * within3 / states.length)}%`);
  }
  RS.applyNights(R, U0);
  console.log(`${pk}（到達 ${states.length}/${G}）第${NIGHT}夜 ` + line.join('　'));
}
