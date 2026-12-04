// Phase 3F の通しプレイが、変更案なし（v03）のとき Phase 2B の通しプレイ（recPlan）と同じ結果になることの検証
//   node verify3f.js [ゲーム数=4] [--policies basic,A,B,C,D,mixed] [--seed0 500000] [--hard]
// Phase 2B 側は別のプロセスで動かす（このプロセスでは engine.js を拡張しているため。拡張していないエンジンと比べる）。
// 比べるもの：ゲームごとの成否・やり直し・難破・最大の光・ゾロ目・救助数・最後の構成と、
//             夜ごとの成否・挑戦回数・手番・難破・貨幣、成功した挑戦の手番ごとの光・ゾロ目・救助・ずらし・固定
// あわせて、ゲーム本体（js/sim.js）と研究用エンジンの一致は beyond3/tools/engine_match.js で確かめる（README の手順）
'use strict';
const cp = require('child_process'), path = require('path');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const N = +(ARG.find(a => /^\d+$/.test(a)) || 4), POLS = opt('--policies', 'basic,A,B,C,D,mixed').split(','), SEED0 = +opt('--seed0', 500000), HARD = ARG.includes('--hard');
const SIG = `g => JSON.stringify({ seed: g.seed, cleared: g.cleared, stuck: g.stuck, retries: g.retries, wrecks: g.wrecks, bestShot: g.bestShot, zoros: g.zoros, guided: g.guided,
  final: { cells: g.final.cells, blanks: g.final.blanks, parts: g.final.parts, lvUps: g.final.lvUps, src: g.final.src, maxTokens: g.final.maxTokens, emberMax: g.final.emberMax },
  nights: g.nights.map(x => ({ n: x.night, ok: !!x.ok, att: x.attempts, wr: x.wrecks, tu: x.turns, cs: x.coinsShips, c0: x.coinsStart, c1: x.coinsAfterShop, sw: x.shop ? x.shop.swaps : 0, buys: x.shop ? x.shop.buys : 0,
    T: x.T ? x.T.map(t => [t.adj, t.zr, t.guided, t.boats, t.nudge, t.hold, t.used, t.short]) : null })) })`;
const child = `
const RS = require('./rulesets.js'), RN = require('./runner.js');
const R = RS.get('recA4', 'colOnly+col15+ease48'), sig = ${SIG};
const out = {};
for (const pk of ${JSON.stringify(POLS)}) for (let g = 0; g < ${N}; g++) out[pk + ':' + g] = sig(RN.playGame(R, ${SEED0} + g * 7919, ${HARD}, pk, {}));
process.stdout.write(JSON.stringify(out));`;
const t0 = Date.now();
const A = JSON.parse(cp.execFileSync(process.execPath, ['-e', child], { cwd: path.join(__dirname, '..', 'phase2b'), maxBuffer: 1 << 28 }).toString());
const RS = require('./rules3f.js'), R3 = require('./runner3f.js');
const R = RS.get3f(''), sig = eval(SIG);
let same = 0, diff = 0;
for (const pk of POLS) for (let g = 0; g < N; g++) {
  const b = sig(R3.playGame(R, SEED0 + g * 7919, HARD, pk, {}));
  if (b === A[pk + ':' + g]) same++;
  else {
    diff++;
    const ja = JSON.parse(A[pk + ':' + g]), jb = JSON.parse(b);
    const n = ja.nights.findIndex((x, k) => JSON.stringify(x) !== JSON.stringify(jb.nights[k]));
    console.log(`  不一致：方策 ${pk} ゲーム ${g}（種 ${SEED0 + g * 7919}）第 ${n + 1} 夜から`);
  }
}
console.log(`Phase 2B の通しプレイ（recPlan）と Phase 3F の通しプレイ（v03・変更案なし）：${same}/${same + diff} ゲーム一致（方策 ${POLS.join(',')}、各 ${N} ゲーム、${HARD ? '荒海' : '通常'}、種 ${SEED0}＋7919g、${((Date.now() - t0) / 1000).toFixed(0)} 秒）`);
process.exit(diff ? 1 : 0);
