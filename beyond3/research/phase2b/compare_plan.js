// 2 つの最終検証（同じ種・同じ試行数）を夜ごとに比べる表（Markdown）
//   node compare_plan.js [--a final:recA4] [--b final_plan:recA4-colOnly+col15+ease48] [--la recA4] [--lb recPlan] > 出力.md
//   --a / --b は「実験 ID:条件の名前の頭（ルールセット[-変更案]）」。読むのは data/<ID>/<頭>_<normal|hard>_<方策>.json の夜ごとの集計（agg）。
//   集光器を最後まで持っていたゲームの割合だけは、ゲームごとの記録（data/<ID>/raw/）があれば数える（GitHub には入れていない）。
//   プレイ時間は data/<ID>/playtime_<頭>.json（playtime.js の出力）があれば比べる。
'use strict';
const fs = require('fs'), path = require('path');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const [TA, PA] = opt('--a', 'final:recA4').split(':'), [TB, PB] = opt('--b', 'final_plan:recA4-colOnly+col15+ease48').split(':');
const LA = opt('--la', 'recA4'), LB = opt('--lb', 'recPlan');
const POLS = ['simple', 'basic', 'A', 'B', 'C', 'D', 'mixed', 'opt'];
const BUILD = ['A', 'B', 'C', 'D', 'mixed'];
const NAME = { simple: '単純型', basic: '基本型', A: 'A 光量増幅', B: 'B 光路制御', C: 'C ゾロ目特化', D: 'D 種火成長', mixed: '混成', opt: '最適化（内部情報）' };
const JA = { flame: '炎', lens: 'レンズ', up: '上の鏡', down: '下の鏡', prism: 'プリズム', ember: '種火', col: '集光器', glow: '蓄光石', wild: '万華鏡' };
const rd = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
const load = (tag, pre, mode) => Object.fromEntries(POLS.map(p => [p, rd(path.join(__dirname, 'data', tag, `${pre}_${mode}_${p}.json`))]).filter(x => x[1]));
const raw = (tag, pre, mode, p) => { const d = rd(path.join(__dirname, 'data', tag, 'raw', `${pre}_${mode}_${p}.games.json`)); return d ? d.games : null; };
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const pc = v => v == null ? '—' : Math.round(v * 100) + '%';
const f1 = v => v == null ? '—' : (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-US') : Math.abs(v) >= 100 ? String(Math.round(v)) : (Math.round(v * 10) / 10).toFixed(1));
const dpt = (a, b) => (a == null || b == null) ? '' : (Math.round((b - a) * 100) === 0 ? '±0' : (b > a ? '+' : '') + Math.round((b - a) * 100));
const dv = (a, b) => (a == null || b == null) ? '' : (Math.abs(b - a) < 0.05 ? '±0' : (b > a ? '+' : '') + f1(b - a));
// 方策の集まりの夜ごとの平均（その夜に着いたゲームがある方策だけ）
const nightAvg = (D, pols, i, k) => mean(pols.filter(p => D[p] && D[p].agg.nights[i] && D[p].agg.nights[i].reached > 0).map(p => D[p].agg.nights[i][k] || 0));
const out = [];
out.push(`# 最終検証の比較：${LA} と ${LB}`, '');
out.push(`> \`node compare_plan.js --a ${TA}:${PA} --b ${TB}:${PB} --la ${LA} --lb ${LB}\` が作った表です。両方とも同じ種（500000＋7919g）・同じ試行数。`);
out.push(`> ${LA}：\`data/${TA}/${PA}_*\`。${LB}：\`data/${TB}/${PB}_*\`。差は「${LB} − ${LA}」（突破率などはポイント）。構築型＝A・B・C・D・混成の平均。`, '');
for (const mode of ['normal', 'hard']) {
  const A = load(TA, PA, mode), B = load(TB, PB, mode);
  const pols = POLS.filter(p => A[p] && B[p]);
  if (!pols.length) continue;
  const NN = A[pols[0]].agg.nights.length, bp = BUILD.filter(p => A[p] && B[p]);
  out.push(`## ${mode === 'hard' ? '荒海' : '通常'}`, '');
  // 1. 完走・やり直し・難破
  out.push('### 完走・やり直し・難破（1 ゲームあたり）', '');
  out.push(`| 方策 | ゲーム数 | 完走 ${LA} → ${LB} | 行き詰まった夜（${LB}） | やり直し | 公式の難破 | 最大照射（中央値） |`, '|---|---:|---|---|---|---|---|');
  for (const p of pols) {
    const a = A[p].agg, b = B[p].agg;
    const st = Object.entries(b.stuckAt).map(([k, v]) => `夜${k}×${v}`).join('・') || '—';
    out.push(`| ${NAME[p]} | ${b.n} | ${a.cleared} → **${b.cleared}** | ${st} | ${f1(a.totals.retries)} → ${f1(b.totals.retries)} | ${f1(a.totals.wrecks)} → ${f1(b.totals.wrecks)} | ${f1(a.totals.bestShotMed)} → ${f1(b.totals.bestShotMed)} |`);
  }
  out.push('');
  // 2. 夜ごとの初回突破率
  out.push('### 夜ごとの初回突破率', '');
  const rowsFT = [['基本型', ['basic']], ['構築型の平均', bp]].concat(pols.includes('simple') ? [['単純型', ['simple']]] : []);
  out.push('| 夜 | ' + rowsFT.map(r => `${r[0]} ${LA} → ${LB}（差）`).join(' | ') + ' |', '|---:|' + rowsFT.map(() => '---').join('|') + '|');
  for (let i = 0; i < NN; i++) out.push(`| ${i + 1} | ` + rowsFT.map(([, ps]) => { const a = nightAvg(A, ps, i, 'firstTry'), b = nightAvg(B, ps, i, 'firstTry'); return `${pc(a)} → ${pc(b)}（${dpt(a, b)}）`; }).join(' | ') + ' |');
  out.push('');
  if (mode === 'hard') continue;
  // 3. 貨幣と構築（構築型の平均）
  out.push('### 貨幣・構築・光（構築型の平均、夜の開始時。工房は「その夜のあとの工房」）', '');
  out.push(`| 夜 | 手持ち（夜の開始） | 工房のあとの残金 | 空きコマ | 灯芯 | 光（中央値） | 基本型の手持ち |`, '|---:|---|---|---|---|---|---|');
  for (let i = 0; i < NN; i++) {
    const c = k => [nightAvg(A, bp, i, k), nightAvg(B, bp, i, k)];
    const cell = k => { const [a, b] = c(k); return `${f1(a)} → ${f1(b)}`; };
    const sa = nightAvg(A, ['basic'], i, 'coinsStart'), sb = nightAvg(B, ['basic'], i, 'coinsStart');
    out.push(`| ${i + 1} | ${cell('coinsStart')} | ${i < NN - 1 ? cell('coinsAfterShop') : '—'} | ${cell('blanks')} | ${cell('src')} | ${cell('adjMed')} | ${f1(sa)} → ${f1(sb)} |`);
  }
  out.push('');
  // 4. 部品構成
  const partsAt = (D, i) => { const ps = bp.filter(p => D[p].agg.nights[i].reached > 0); const o = {}; ps.forEach(p => { const pp = D[p].agg.nights[i].parts; for (const t in pp) o[t] = (o[t] || 0) + pp[t] / ps.length; }); return o; };
  out.push('### 部品構成（構築型の平均、夜の開始時の個数）', '');
  const TYPES = ['flame', 'lens', 'prism', 'ember', 'up', 'down', 'col', 'glow'];
  out.push('| 夜 | ' + TYPES.map(t => JA[t]).join(' | ') + ' |', '|---:|' + TYPES.map(() => '---').join('|') + '|');
  for (const n of [4, 5, 6, 8, 9, 10, 12, 13, 16, 20]) { if (n > NN) continue; const a = partsAt(A, n - 1), b = partsAt(B, n - 1); out.push(`| ${n} | ` + TYPES.map(t => `${f1(a[t] || 0)} → ${f1(b[t] || 0)}`).join(' | ') + ' |'); }
  out.push('');
  // 5. 集光器
  out.push('### 集光器の利用', '');
  out.push(`| 方策 | 第 10 夜 | 第 13 夜 | 第 16 夜 | 第 20 夜（夜の開始時） | 最後まで 1 つ以上持っていたゲーム（${LB}） |`, '|---|---|---|---|---|---|');
  for (const p of pols) {
    const g = (D, n) => D[p].agg.nights[n - 1].reached ? (D[p].agg.nights[n - 1].parts.col || 0) : null;
    const games = raw(TB, PB, mode, p);
    const share = games ? games.filter(x => x.cleared).length ? `${Math.round(100 * games.filter(x => x.cleared && x.final && x.final.parts && x.final.parts.col > 0).length / games.filter(x => x.cleared).length)}%（完走 ${games.filter(x => x.cleared).length} のうち）` : '—' : '（ゲームごとの記録なし）';
    out.push(`| ${NAME[p]} | ${[10, 13, 16, 20].map(n => `${f1(g(A, n))} → ${f1(g(B, n))}`).join(' | ')} | ${share} |`);
  }
  out.push('');
  // 6. ゾロ目と終盤の工房
  out.push('### ゾロ目と終盤の工房', '');
  out.push(`| 方策 | ゾロ目（第 13〜20 夜） | 2 列以上（第 13〜20 夜） | 購入／夜（第 13〜19 夜） | 強化／夜（第 13〜19 夜） | 第 19 夜のあとの残金 |`, '|---|---|---|---|---|---|');
  const rng = (D, ps, k, a, b) => mean(Array.from({ length: b - a + 1 }, (_, j) => nightAvg(D, ps, a - 1 + j, k)).filter(v => v != null));
  for (const [name, ps] of [['基本型', ['basic']]].concat(bp.map(p => [NAME[p], [p]])).concat([['**構築型の平均**', bp]])) {
    out.push(`| ${name} | ${pc(rng(A, ps, 'zoroRate', 13, 20))} → ${pc(rng(B, ps, 'zoroRate', 13, 20))} | ${pc(rng(A, ps, 'z2', 13, 20))} → ${pc(rng(B, ps, 'z2', 13, 20))} | ${f1(rng(A, ps, 'buys', 13, 19))} → ${f1(rng(B, ps, 'buys', 13, 19))} | ${f1(rng(A, ps, 'upgrades', 13, 19))} → ${f1(rng(B, ps, 'upgrades', 13, 19))} | ${f1(nightAvg(A, ps, 18, 'coinsAfterShop'))} → ${f1(nightAvg(B, ps, 18, 'coinsAfterShop'))} |`);
  }
  out.push('');
  // 7. プレイ時間（推定）
  const ptA = rd(path.join(__dirname, 'data', TA, `playtime_${PA}.json`)), ptB = rd(path.join(__dirname, 'data', TB, `playtime_${PB}.json`));
  if (ptA && ptB) {
    out.push('### 想定プレイ時間（推定。人間による実測ではない。`playtime.js`）', '');
    out.push('| 遊び方 | 合計（分） | 夜の手番 | 再挑戦 | 工房 | 演出・説明 |', '|---|---|---|---|---|---|');
    ptA.rows.forEach((r, k) => { const s = ptB.rows[k]; out.push(`| ${r.name} | ${f1(r.total)} → **${f1(s.total)}** | ${f1(r.play)} → ${f1(s.play)} | ${f1(r.retry)} → ${f1(s.retry)} | ${f1(r.shop)} → ${f1(s.shop)} | ${f1(r.show)} → ${f1(s.show)} |`); });
    out.push('');
  }
}
process.stdout.write(out.join('\n') + '\n');
