// 最終検証（別の種）の分析：方策ごとの成績・夜の種類ごとの得意不得意・船の種類ごとの難破率・構築の完成時期・実績の目安
//   node analyze_final.js --tag final --rules recA4 [--variant 変更案] [--hard]
'use strict';
const fs = require('fs'), path = require('path');
const RS = require('./rulesets.js');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const TAG = opt('--tag', 'final'), RULES = opt('--rules', 'recA4'), VARIANT = opt('--variant', null), MODE = ARG.includes('--hard') ? 'hard' : 'normal';
const POLS = ['simple', 'basic', 'A', 'B', 'C', 'D', 'mixed', 'opt'];
const NAME = { simple: '単純型', basic: '基本型', A: 'A 光量増幅', B: 'B 光路制御', C: 'C ゾロ目特化', D: 'D 種火成長', mixed: '混成', opt: '最適化（内部情報）' };
const R = RS.get(RULES, VARIANT);
const PRE = RULES + (VARIANT ? '-' + VARIANT : '');
const data = {};
// 夜ごとの集計は data/<tag>/<名前>.json、ゲームごとの記録は data/<tag>/raw/<名前>.games.json（GitHub には入れていない）
const missing = [];
for (const p of POLS) {
  const f = path.join(__dirname, 'data', TAG, `${PRE}_${MODE}_${p}.json`);
  if (!fs.existsSync(f)) continue;
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (!d.games) { const g = path.join(__dirname, 'data', TAG, 'raw', `${PRE}_${MODE}_${p}.games.json`); if (fs.existsSync(g)) d.games = JSON.parse(fs.readFileSync(g, 'utf8')).games; else { missing.push(p); continue; } }
  data[p] = d;
}
if (missing.length) { console.error(`ゲームごとの記録（data/${TAG}/raw/）がない：${missing.join(',')}。GitHub には入れていないので、先に最終検証を実行して作り直す（README の「再現の手順」）。`); process.exit(1); }
const have = POLS.filter(p => data[p]);
const q = (a, p) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; };
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const P = v => Math.round(v * 100) + '%';
const N = v => Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-US') : Math.abs(v) >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10);
const out = [];
out.push(`### ${PRE}・${MODE === 'hard' ? '荒海' : '通常'}（種 ${data[have[0]].seed0}＋7919g）\n`);
out.push('| 方策 | ゲーム数 | 完走 | 行き詰まった夜 | やり直し（平均・中央値・最大） | 公式の難破 | 最大照射（中央値） | 総手番 | 救助した船（平均） |');
out.push('|---|---:|---:|---|---|---:|---:|---:|---:|');
for (const p of have) {
  const d = data[p], g = d.games;
  const st = Object.entries(d.agg.stuckAt).map(([k, v]) => `夜${k}×${v}`).join('・') || '—';
  out.push(`| ${NAME[p]} | ${d.n} | ${d.agg.cleared}/${d.n} | ${st} | ${N(mean(g.map(x => x.retries)))}・${q(g.map(x => x.retries), 0.5)}・${Math.max(...g.map(x => x.retries))} | ${N(mean(g.map(x => x.wrecks)))} | ${N(q(g.map(x => x.bestShot), 0.5))} | ${N(d.agg.totals.turns)} | ${N(mean(g.map(x => x.guided)))} |`);
}
out.push('');
out.push('初回突破率（夜ごと）：\n');
out.push('| 方策 | ' + R.nights.map((_, i) => i + 1).join(' | ') + ' |');
out.push('|---|' + R.nights.map(() => '---:').join('|') + '|');
for (const p of have) out.push(`| ${NAME[p]} | ${data[p].agg.nights.map(r => r.reached ? Math.round(r.firstTry * 100) : '-').join(' | ')} |`);
out.push('');
// 夜の種類ごとの得意不得意
const groups = [
  ['霧が多い夜（7・17）', [7, 17]], ['ひかり丸（8・20）', [8, 20]], ['双胴船が多い夜（6・14）', [6, 14]], ['船団の夜（10・16・18）', [10, 16, 18]], ['嵐の夜（12・15・19）', [12, 15, 19]], ['解放の夜（5・9・13・16・18）', [5, 9, 13, 16, 18]],
];
out.push('夜の種類ごとの初回突破率（平均）：\n');
out.push('| 方策 | ' + groups.map(g => g[0]).join(' | ') + ' |');
out.push('|---|' + groups.map(() => '---:').join('|') + '|');
for (const p of have) out.push(`| ${NAME[p]} | ${groups.map(([, ns]) => P(mean(ns.map(n => data[p].agg.nights[n - 1].firstTry)))).join(' | ')} |`);
out.push('');
// 船の種類ごとの難破率（失敗した挑戦も含む）
const spawn = {}; R.nights.forEach((d, i) => { if (i < 3) return; d.ships.forEach(e => spawn[e[1]] = (spawn[e[1]] || 0) + 1); });
const types = Object.keys(spawn);
const JA = { boat: '小舟', fast: '早舟', fog: '霧の船', cargo: '貨物船', liner: 'ひかり丸', twin: '双胴船', flot: '船団' };
out.push('船の種類ごとの難破率（第 4〜20 夜、失敗した挑戦も含む。難破の数 ÷ 出現した数）：\n');
out.push('| 方策 | ' + types.map(t => JA[t] + `（${spawn[t]}）`).join(' | ') + ' |');
out.push('|---|' + types.map(() => '---:').join('|') + '|');
for (const p of have) {
  const w = {}; data[p].agg.nights.forEach((x, i) => { if (i < 3) return; for (const t in (x.wreckTypes || {})) w[t] = (w[t] || 0) + x.wreckTypes[t]; });
  out.push(`| ${NAME[p]} | ${types.map(t => (100 * (w[t] || 0) / spawn[t]).toFixed(1) + '%').join(' | ')} |`);
}
out.push('');
// 構築の完成時期と単調さ（構築型 5 方策の平均）
const B5 = ['A', 'B', 'C', 'D', 'mixed'].filter(p => data[p]);
const av = k => R.nights.map((_, i) => mean(B5.map(p => { const r = data[p].agg.nights[i]; return typeof k === 'function' ? k(r) : r[k]; })));
const buys = av(r => r.buys + r.upgrades), adj = av('adjMed'), mono = av('monotony'), blanks = av('blanks'), spend = av(r => r.spentParts + r.spentUpg + r.spentWick + r.spentZen + r.spentRemove);
out.push('構築の進み方（構築型 5 方策の平均）：\n');
out.push('| 項目 | ' + R.nights.map((_, i) => i + 1).join(' | ') + ' |');
out.push('|---|' + R.nights.map(() => '---:').join('|') + '|');
out.push(`| 空きコマ（夜のはじめ） | ${blanks.map(N).join(' | ')} |`);
out.push(`| 工房での購入＋強化（回、夜のあと） | ${buys.map((v, i) => i === R.nights.length - 1 ? '-' : N(v)).join(' | ')} |`);
out.push(`| 工房で使った貨幣（夜のあと） | ${spend.map((v, i) => i === R.nights.length - 1 ? '-' : N(v)).join(' | ')} |`);
out.push(`| 補正後の光（中央値） | ${adj.map(N).join(' | ')} |`);
out.push(`| 前の夜からの伸び | ${adj.map((v, i) => i ? (v / adj[i - 1]).toFixed(2) : '-').join(' | ')} |`);
out.push(`| 単調さの目安 | ${mono.map(P).join(' | ')} |`);
out.push('');
// 実績の目安
const allG = [].concat(...B5.map(p => data[p].games)).filter(g => g.cleared);
const best = allG.map(g => g.bestShot), guided = allG.map(g => g.guided), zor = allG.map(g => g.zoros);
const boats = B5.map(p => data[p].agg.nights.map(r => r.maxBoats));
const maxBoatsMed = R.nights.map((_, i) => mean(boats.map(b => b[i])));
out.push(`実績の目安（構築型 5 方策で完走したゲーム ${allG.length}）：最大照射 中央値 ${N(q(best, 0.5))}・上位 10% ${N(q(best, 0.9))}・最大 ${N(Math.max(...best))}／救助した船 中央値 ${q(guided, 0.5)}（船団は 1 隻と数える）／ゾロ目 中央値 ${q(zor, 0.5)} 回／1 回の照射で帰した舟（船団の小舟を含む）の最大の平均：${maxBoatsMed.map(N).join(' ')}`);
if (data.basic) { const gb = data.basic.games.filter(g => g.cleared); out.push(`基本型（完走 ${gb.length}）：最大照射 中央値 ${N(q(gb.map(g => g.bestShot), 0.5))}`); }
out.push('');
// 経済の総計と、構築の完成時期（使った貨幣の累計が 80%・90% に達した夜）
out.push('経済の総計（1 ゲームの平均）：' + String.fromCharCode(10));
out.push('| 方策 | 船の報酬 | 夜明け | 差し入れ | 部品 | 強化 | 灯芯 | ゼンマイ | 圧縮 | 品替え | 最後の残金 | 使った額の 80% に達した夜 | 90% |');
out.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const p of have) {
  const ns = data[p].agg.nights, sum = k => ns.reduce((a, r) => a + (r[k] || 0), 0);
  const per = ns.map(r => (r.spentParts || 0) + (r.spentUpg || 0) + (r.spentWick || 0) + (r.spentZen || 0) + (r.spentRemove || 0) + (r.spentReroll || 0));
  const tot = per.reduce((a, b) => a + b, 0); let c = 0, n80 = 0, n90 = 0;
  per.forEach((v, i) => { c += v; if (!n80 && c >= 0.8 * tot) n80 = i + 1; if (!n90 && c >= 0.9 * tot) n90 = i + 1; });
  out.push(`| ${NAME[p]} | ${N(sum('coinsShips'))} | ${N(sum('dawn'))} | ${N(sum('gift'))} | ${N(sum('spentParts'))} | ${N(sum('spentUpg'))} | ${N(sum('spentWick'))} | ${N(sum('spentZen'))} | ${N(sum('spentRemove'))} | ${N(sum('spentReroll'))} | ${N(ns[ns.length - 1].coinsEnd || 0)} | ${n80} | ${n90} |`);
}
out.push('');
// 最終構成
out.push('第 20 夜のあとの構成（平均）：\n');
out.push('| 方策 | 構成 | 灯芯 | ゼンマイ | 空き | コマ数 |');
out.push('|---|---|---:|---:|---:|---:|');
for (const p of have) { const t = data[p].agg.totals, f = t.final; out.push(`| ${NAME[p]} | ${Object.keys(f).sort((a, b) => f[b] - f[a]).map(k => k + ' ' + f[k].toFixed(1)).join('・')} | ${t.finalSrc.toFixed(1)} | ${t.finalTok.toFixed(1)} | ${t.finalBlanks.toFixed(1)} | ${t.finalCells.toFixed(0)} |`); }
process.stdout.write(out.join('\n') + '\n');
