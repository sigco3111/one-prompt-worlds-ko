// 実験の要約を作る（GitHub に残す小さな表）
//   node summarize.js --tag rec        → data/rec/SUMMARY.md と data/rec/nightly.csv
//   node summarize.js --all            → experiments.json に載っている全実験 ＋ data/INDEX.md
// 読むもの：data/<tag>/<条件>.json の夜ごとの集計（agg）。ゲームごとの記録（data/<tag>/raw/）は使わない。
// 元の JSON がない実験（GitHub から取り出した直後など）は、既存の SUMMARY.md・nightly.csv をそのまま残す。
'use strict';
const fs = require('fs'), path = require('path');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const D = path.join(__dirname, 'data');
const EXP = JSON.parse(fs.readFileSync(path.join(__dirname, 'experiments.json'), 'utf8'));
const ORDER = ['simple', 'basic', 'A', 'B', 'C', 'D', 'mixed', 'opt', 'Bcol', 'Dglow', 'Cwild'];
const BUILD = ['A', 'B', 'C', 'D', 'mixed'];
const PNAME = { simple: '単純型', basic: '基本型', A: 'A 光量増幅', B: 'B 光路制御', C: 'C ゾロ目特化', D: 'D 種火成長', mixed: '混成', opt: '最適化（内部情報）', Bcol: 'B（集光器を好む）', Dglow: 'D（蓄光石を好む）', Cwild: 'C（万華鏡を好む）' };
const RULES = { current5: '現行 5 夜', camp20A4: '全 20 夜の初案・4 本', camp20B5: '全 20 夜の初案・5 本', recA4: '推奨の経済・4 本', recB5: '推奨の経済・5 本' };
// nightly.csv に残す列（夜ごと。run.js の CSV の 55 列から主要なもの）
const NCOLS = ['reached', 'firstTry', 'retries', 'wrecksOfficial', 'turns', 'coinsShips', 'coinsAfterShop', 'spentParts', 'spentUpg', 'buys', 'upgrades', 'swaps',
  'cells', 'blanks', 'src', 'adjMed', 'adjP10', 'adjP90', 'adjMax', 'zoroRate', 'z2', 'zMulMed', 'nudgeRate', 'holdRate', 'usedShare', 'multiRescue', 'maxSimul', 'monotony'];
const num = v => v == null || Number.isNaN(v) ? '' : (Number.isInteger(v) ? String(v) : String(+v.toFixed(6)));
const pct = v => Math.round(v * 100) + '%';
const f1 = v => Math.abs(v) >= 100 ? Math.round(v).toLocaleString('en-US') : (Math.round(v * 10) / 10).toFixed(1);
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;

// 変更案の説明（rulesets.js の注釈）
const vdesc = {};
for (const line of fs.readFileSync(path.join(__dirname, 'rulesets.js'), 'utf8').split(/\r?\n/)) { const m = line.match(/^\s+(\w+): R => \{(.*)\},?\s*(?:\/\/\s*(.*))?$/); if (m) vdesc[m[1]] = (m[3] || '').trim() || '`' + m[2].trim() + '`'; }

function loadTag(tag) {
  const dir = path.join(D, tag);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).filter(d => d.agg && d.policy);
}
const condOf = d => `${d.rules}${d.variant ? '-' + d.variant : ''}_${d.hard ? 'hard' : 'normal'}`;
function cmdOf(ds, tag) {
  const d = ds[0], [rules, calib] = d.rules.split('@');
  const pols = ds.map(x => x.policy).join(',');
  return `node run.js --rules ${rules}${calib ? ' --calib ' + calib : ''}${d.variant ? ' --variant ' + d.variant : ''} --policies ${pols} --n ${d.n} --seed0 ${d.seed0}${d.hard ? ' --hard' : ''} --tag ${tag}`;
}

function summarize(tag) {
  const files = loadTag(tag);
  if (!files.length) { console.log(`${tag}：元の JSON がないので要約は作り直さない`); return null; }
  // 大文字・小文字を区別しないファイルシステム（Windows）で、別の名前の summary.md を上書きしないように
  const clashName = fs.readdirSync(path.join(D, tag)).find(f => f.toLowerCase() === 'summary.md' && f !== 'SUMMARY.md');
  if (clashName) { console.error(`data/${tag}/${clashName} があるので SUMMARY.md を書けない（Windows では同じファイルになる）。名前を変えてから実行する。`); return null; }
  const e = EXP.find(x => x.id === tag) || { id: tag, title: '(experiments.json に説明なし)', status: '', purpose: '' };
  const groups = {};
  for (const d of files) (groups[condOf(d)] = groups[condOf(d)] || []).push(d);
  const conds = Object.keys(groups).sort();
  for (const c of conds) groups[c].sort((a, b) => ORDER.indexOf(a.policy) - ORDER.indexOf(b.policy));
  // nightly.csv
  const rows = [['condition', 'rules', 'variant', 'mode', 'policy', 'n', 'seed0', 'cleared', 'night', ...NCOLS].join(',')];
  for (const c of conds) for (const d of groups[c]) d.agg.nights.forEach((r, i) => rows.push([c, d.rules, d.variant || '', d.hard ? 'hard' : 'normal', d.policy, d.n, d.seed0, d.agg.cleared, i + 1, ...NCOLS.map(k => num(r[k]))].join(',')));
  fs.writeFileSync(path.join(D, tag, 'nightly.csv'), rows.join('\n') + '\n');
  // SUMMARY.md
  const NN = files[0].agg.nights.length;
  const late = NN === 20 ? [13, 20] : [Math.min(4, NN), NN];
  const ftFrom = NN === 20 ? 4 : 1;
  const L = [];
  L.push(`# 実験 \`${tag}\`：${e.title}`, '');
  L.push(`> \`node summarize.js --tag ${tag}\` が作った要約です。${e.status ? '**区分：' + e.status + '**。' : ''}`,
    `> 夜ごとの主要な値は同じフォルダの \`nightly.csv\`（1 行＝条件・方策・夜）。${e.keepJson ? '条件ごとの夜ごとの集計（`<条件>.json`）も GitHub に入れている。' : '条件ごとの詳しい集計（`<条件>.json`・`.csv`）は GitHub に入れていない（下のコマンドで作り直せる）。'}ゲームごとの記録（\`raw/\`）は GitHub に入れていない。`, '');
  if (e.purpose) L.push(e.purpose, '');
  L.push('## 条件', '', '| 条件 | ルールセット | U（較正） | 変更案 | モード | 方策 | ゲーム数 | 種 |', '|---|---|---|---|---|---|---:|---|');
  for (const c of conds) {
    const d = groups[c][0], [rules, calib] = d.rules.split('@');
    L.push(`| \`${c}\` | ${RULES[rules] || rules}（\`${rules}\`） | ${calib ? '`data/calib/' + calib + '.json`' : (/^rec/.test(rules) ? '`data/calib/' + rules + '.json`' : '現行の数値')} | ${d.variant ? '`' + d.variant + '`' : '—'} | ${d.hard ? '荒海' : '通常'} | ${groups[c].map(x => x.policy).join('・')} | ${[...new Set(groups[c].map(x => x.n))].join('・')} | ${d.seed0}＋7919g |`);
  }
  const vs = [...new Set(files.flatMap(d => (d.variant || '').split('+').filter(Boolean)))];
  if (vs.length) { L.push('', '## 変更案の説明（`rulesets.js` の `RS.VARIANTS`）', '', '| 変更案 | 内容 |', '|---|---|'); for (const v of vs) L.push(`| \`${v}\` | ${vdesc[v] || '—'} |`); }
  L.push('', '## 主な結果', '');
  L.push(`- 初回突破率：第 ${ftFrom}〜${NN} 夜の平均。ゾロ目・2 列以上：第 ${late[0]}〜${late[1]} 夜の照射に占める割合の平均。残金：第 ${NN - 1} 夜のあとの工房を出たときの貨幣。光：第 ${NN} 夜の 1 回の照射（ずらし・固定のあと、三海路の合計）の中央値。単調さ：調整しても結果が変わらず、しかも光の 65% 以上が余る手番の割合（全夜の平均）。どれも、その夜に着いたゲームがある夜だけで平均した（どの方策も着いていなければ —）。やり直し・公式の難破は 1 ゲーム（全夜）あたり。`);
  L.push('- 「構築型の平均」は A・B・C・D・混成のうち、その条件で走らせた方策の平均。', '');
  L.push('| 条件 | 方策 | 完走 | 初回突破率 | やり直し | 公式の難破 | ゾロ目 | 2 列以上 | 残金 | 光 | 単調さ |', '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
  const stat = ds => {
    // その夜に着いたゲームがある夜だけで平均する（着いていない夜は数えない。どの方策も着いていなければ —）
    const avgN = (k, a, b) => { const per = ds.map(d => d.agg.nights.slice(a - 1, b).filter(r => r.reached > 0).map(r => r[k] || 0)).filter(v => v.length).map(mean); return per.length ? mean(per) : null; };
    return {
      cleared: ds.reduce((a, d) => a + d.agg.cleared, 0) + '/' + ds.reduce((a, d) => a + d.agg.n, 0),
      ft: avgN('firstTry', ftFrom, NN), retries: mean(ds.map(d => d.agg.totals.retries)), wrecks: mean(ds.map(d => d.agg.totals.wrecks)),
      zoro: avgN('zoroRate', late[0], late[1]), z2: avgN('z2', late[0], late[1]), surplus: avgN('coinsAfterShop', NN - 1, NN - 1), adj: avgN('adjMed', NN, NN), mono: avgN('monotony', 1, NN),
    };
  };
  for (const c of conds) {
    const ds = groups[c], b = ds.filter(d => BUILD.includes(d.policy));
    const lines = ds.map(d => [PNAME[d.policy] || d.policy, stat([d])]);
    if (b.length >= 2) lines.push([`**構築型の平均**（${b.map(d => d.policy).join('・')}）`, stat(b)]);
    const P = v => v == null ? '—' : pct(v), F = v => v == null ? '—' : f1(v);
    for (const [name, s] of lines) L.push(`| \`${c}\` | ${name} | ${s.cleared} | ${P(s.ft)} | ${F(s.retries)} | ${F(s.wrecks)} | ${P(s.zoro)} | ${P(s.z2)} | ${F(s.surplus)} | ${F(s.adj)} | ${P(s.mono)} |`);
  }
  L.push('', '## 再生成のコマンド', '', '作業フォルダ `beyond3/research/phase2b/`。結果は `data/' + tag + '/` に書かれる（同じ名前の結果があると止まる。上書きするときは `--force`）。', '', '```powershell');
  for (const c of conds) L.push(cmdOf(groups[c], tag));
  L.push('```', '', `そのあと \`node summarize.js --tag ${tag}\` でこの要約と nightly.csv を作り直す。`, '');
  fs.writeFileSync(path.join(D, tag, 'SUMMARY.md'), L.join('\n'));
  console.log(`${tag}：条件 ${conds.length}・結果 ${files.length} → data/${tag}/SUMMARY.md、nightly.csv（${rows.length - 1} 行）`);
  return { conds: conds.length, files: files.length };
}

function index() {
  const L = ['# 実験の一覧（data/）', '', '> `node summarize.js --all` が `experiments.json` から作る一覧です。新しい実験は `experiments.json` に 1 件足し、`--tag` にその ID を使う。', ''];
  L.push('| 実験 ID | 内容 | 区分 | 種 | ゲーム数 | 実行の設定 | 要約 |', '|---|---|---|---|---|---|---|');
  for (const e of EXP) {
    const has = fs.existsSync(path.join(D, e.id, 'SUMMARY.md'));
    L.push(`| \`${e.id}\` | ${e.title} | ${e.status} | ${e.seed || ''} | ${e.games || ''} | ${e.jobs || ''} | ${has ? `[SUMMARY.md](${e.id}/SUMMARY.md)` : (e.files || '—')} |`);
  }
  L.push('');
  fs.writeFileSync(path.join(D, 'INDEX.md'), L.join('\n'));
  console.log('data/INDEX.md');
}

if (ARG.includes('--all')) { for (const e of EXP) if (e.summarize !== false) summarize(e.id); index(); }
else summarize(opt('--tag', 'misc'));
