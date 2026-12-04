// 構築を固定した夜の試験：同じ構築・同じ種（同じ舟の配置と出目の流れ）で、ルールの変更案だけを変えて比べる
//   node nighttest.js --set late --nights 14,15,16,18,20 --variants base,rot1,col30,rot1+col30 --ops opH,opS --n 100 [--hard] [--seed0 1000] [--tag nt_late] [--builds C1,C5] [--noarr]
//   --set：builds.js の見本の組（late・len・mid・early）。--builds で個別に選ぶ
//   構築の並び順は、試験の前に夜ごと・変更案ごとに、無料の入れ替え（同じ部品 4 つまでの中で）で整える（--noarr で整えない）。
//   どの夜も 1 回だけ挑む（やり直しなし）。積み荷は取らない（構築を固定するため）。種火は夜の中で育つ
// 結果：data/<tag>/<set>_<normal|hard>.json と .md（表）
'use strict';
const fs = require('fs'), path = require('path');
const E = require('./engine3f.js');
const RS = require('./rules3f.js');
const B3 = require('./bots3f.js');
const B = require('../phase2b/bots.js');
const R3 = require('./runner3f.js');
const RN = require('../phase2b/runner.js');
const BU = require('./builds.js');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const SET = opt('--set', 'late'), N = +opt('--n', 100), SEED0 = +opt('--seed0', 1000), HARD = ARG.includes('--hard'), TAG = opt('--tag', 'nt'), NOARR = ARG.includes('--noarr');
const NIGHTS = opt('--nights', '14,15,16,18,20').split(',').map(Number);
const VARS = opt('--variants', 'base,rot1,col30,rot1+col30').split(',');
const OPS = opt('--ops', 'opH').split(',');
const SETS = { late: BU.LATE, len: BU.LEN, mid: BU.MID, early: BU.EARLY };
const pool = SETS[SET] || BU.ALL;
const names = opt('--builds', Object.keys(pool).join(',')).split(',');
const dir = path.join(__dirname, 'data', TAG);
fs.mkdirSync(dir, { recursive: true });
const mean = RN.mean, q = RN.q;

function makeState(R, build, night, seed) {
  const S = E.newGame(R, seed, HARD);
  S.reels = BU.reels(build).slice(0, R.nights[night - 1].reels);
  S.src = build.src; S.maxTokens = build.tok; S.tokens = build.tok; S.night = night;
  return S;
}
// 無料の入れ替えで並びを整える（次の夜の船の並びに対する評価 cover の山登り）
function arrange(R, build, night) {
  const S = makeState(R, build, night, 4242);
  if (NOARR) return S.reels;
  const rnd = B.prng(night * 7717 + 13);
  const cx = B3.coverCtx(S, R, night, HARD, rnd, 64, true);
  B3.rearrangeG(S, R, () => B3.cover(S, R, cx), rnd, 80, 60);
  return S.reels;
}
const rows = [];
const t0 = Date.now();
for (const bn of names) {
  const build = BU.ALL[bn];
  if (!build) { console.error('構築がない：' + bn); continue; }
  for (const night of NIGHTS) for (const vn of VARS) {
    const R = RS.get3f(vn === 'base' ? '' : vn);
    if (build.reels.length < R.nights[night - 1].reels) continue;
    const reels = arrange(R, build, night);
    const arranged = JSON.stringify(reels);
    for (const op of OPS) {
      const res = [];
      for (let g = 0; g < N; g++) {
        const seed = SEED0 + g * 7919;
        const S = makeState(R, build, night, seed);
        S.reels = JSON.parse(arranged);
        const a = R3.playAttempt(S, R, op, { rnd: B.prng(seed * 13 + 5) }, 0, null);
        res.push(a);
      }
      const T = [].concat(...res.map(a => a.T)), L = Math.max(1, T.length), fl = T.filter(t => t.fl > 0), mvT = T.filter(t => t.mv > 0);
      const cnt = f => T.filter(f).length / L;
      rows.push({
        build: bn, name: build.name, night: night, variant: vn, ops: op, n: N, cost: BU.cost(R, build).coins, cells: BU.cost(R, build).cells,
        strips: reels.map(R3.stripStr),
        win: res.filter(a => a.ok).length / N, wrecks: mean(res.map(a => a.wrecks)), guided: mean(res.map(a => a.guided)), boats: mean(res.map(a => a.boats)), turns: mean(res.map(a => a.turns)),
        adjMed: q(T.map(t => t.adj), 0.5), adjP90: q(T.map(t => t.adj), 0.9), adjMax: T.length ? Math.max.apply(null, T.map(t => t.adj)) : 0, minMed: q(T.map(t => t.min), 0.5), maxMed: q(T.map(t => t.max), 0.5),
        usedMean: mean(T.map(t => t.used)), usedShare: T.reduce((a, t) => a + t.used, 0) / Math.max(1, T.reduce((a, t) => a + t.adj, 0)),
        zoro: cnt(t => t.zr > 0), z2: cnt(t => t.zr >= 2),
        tokHold: mean(T.map(t => t.hold)), tokNudge: mean(T.map(t => t.nudge)), tokFlip: mean(T.map(t => t.flTok)), tokGain: mean(T.map(t => t.gain)), short: cnt(t => t.short > 0),
        actNone: cnt(t => !t.nudge && !t.fl), actNudge: cnt(t => t.nudge > 0 && !t.fl), actFlip: cnt(t => !t.nudge && t.fl > 0), actBoth: cnt(t => t.nudge > 0 && t.fl > 0), actHold: cnt(t => t.hold > 0),
        mirrorSeen: mvT.length / L, flipTurns: fl.length / L, flips: mean(T.map(t => t.fl)),
        rotGuided: cnt(t => t.rg > 0), rotSaved: cnt(t => t.rl > 0), rotCheaper: cnt(t => t.rc > 0), rotZoro: cnt(t => t.rz > 0), rotMiss: cnt(t => t.rmiss > 0), rotNoGain: mvT.length ? mvT.filter(t => !t.fl).length / mvT.length : 0,
        colSeen: cnt(t => t.cw > 0), colHelp: cnt(t => t.cg > 0), colHurt: cnt(t => t.cg < 0), colMoreUsed: cnt(t => t.cw > 0 && t.cg === 0 && t.cu > 0), colLessUsed: cnt(t => t.cw > 0 && t.cg === 0 && t.cu < 0), colToPrism: cnt(t => t.c2p > 0), colToLens: cnt(t => t.c2l > 0),
        wt: (() => { const p = {}; for (const a of res) for (const t in a.wt) p[t] = (p[t] || 0) + a.wt[t] / N; return p; })(),
      });
    }
    process.stderr.write(`${bn} 第${night}夜 ${vn} [${((Date.now() - t0) / 1000).toFixed(0)}秒]\n`);
  }
}
const file = path.join(dir, `${SET}_${HARD ? 'hard' : 'normal'}`);
fs.writeFileSync(file + '.json', JSON.stringify({ set: SET, hard: HARD, n: N, seed0: SEED0, seedStep: 7919, nights: NIGHTS, variants: VARS, ops: OPS, arranged: !NOARR, command: 'node nighttest.js ' + ARG.join(' '), generatedAt: new Date().toISOString(), rows: rows }));
// 表：構築 × 夜ごとに、変更案を横に並べる（突破率％／難破）
const pc = x => Math.round(x * 100);
const md = [`# 構築を固定した夜の試験：${SET}（${HARD ? '荒海' : '通常'}、各 ${N} 回、種 ${SEED0}＋7919g）`, '', '突破率（1 回の挑戦で夜を越えた割合）％ ／ 難破の平均。' + (NOARR ? '並びは builds.js に書いた順のまま（どの変更案も同じ並び）。' : '並びは夜ごと・変更案ごとに無料の入れ替えで整えた。') + '', ''];
for (const op of OPS) {
  md.push(`## 操作：${B3.POLICY[op].name}`, '', '| 構築 | 値段 | コマ | 夜 | ' + VARS.join(' | ') + ' |', '|---|---:|---:|---:|' + VARS.map(() => '---:').join('|') + '|');
  for (const bn of names) for (const night of NIGHTS) {
    const rs = VARS.map(v => rows.find(r => r.build === bn && r.night === night && r.variant === v && r.ops === op));
    if (!rs[0]) continue;
    md.push(`| ${rs[0].name} | ${rs[0].cost} | ${rs[0].cells} | ${night} | ` + rs.map(r => r ? `${pc(r.win)}% ／ ${r.wrecks.toFixed(1)}` : '—').join(' | ') + ' |');
  }
  md.push('');
}
fs.writeFileSync(file + '.md', md.join('\n') + '\n');
console.log(`${file}.json に ${rows.length} 行（${((Date.now() - t0) / 1000).toFixed(0)} 秒）`);
