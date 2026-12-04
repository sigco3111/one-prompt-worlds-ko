// 実験の集計表を作る：data/<tag>/*.json（run3f.js・batch3f.js の出力）→ data/<tag>/SUMMARY.md
//   node summarize3f.js --tags exp1_base,exp2_mirror [--base exp1_base] [--policies A,B,H]
//   --base：基準（変更案なし）の結果が別のタグにあるとき、そのタグの行を先頭に並べる
//   --merge NAME：タグごとに分けず、全部のタグを 1 枚にまとめて data/NAME.md に書く（最終の検証用。変更案は --tags に書いた順）
'use strict';
const fs = require('fs'), path = require('path');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const TAGS = opt('--tags', '').split(',').filter(Boolean), BASE = opt('--base', ''), POLS = opt('--policies', '').split(',').filter(Boolean);
const FOCUS = [4, 6, 8, 10, 12, 14, 15, 16, 18, 20];
const ORDER = ['basic', 'Hc', 'Mc', 'A', 'B', 'C', 'D', 'mixed', 'H', 'Dt', 'M', 'Mh', 'K', 'Kh', 'X', 'Xh', 'Xo', 'Ho'];
const pc = x => Math.round(x * 100), f1 = x => (+x).toFixed(1), f2 = x => (+x).toFixed(2);
const load = tag => {
  const dir = path.join(__dirname, 'data', tag);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => /^v03.*\.json$/.test(f)).map(f => Object.assign(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), { tag: tag, file: f }));
};
const wavg = (a, k) => { let s = 0, w = 0; for (const n of a.nights) if (n.ext && n.ext.turnsN) { s += (n.ext[k] || 0) * n.ext.turnsN; w += n.ext.turnsN; } return w ? s / w : 0; };
const sumT = (a, k) => { const p = {}; for (const n of a.nights) if (n.ext) for (const t in (n.ext[k] || {})) p[t] = (p[t] || 0) + n.ext[k][t]; return p; };
const JA = { flame: '炎', lens: 'レンズ', up: '鏡↑', down: '鏡↓', prism: 'プリズム', ember: '種火', col: '集光器', blank: '素通し' };
const partStr = p => Object.keys(p).filter(t => p[t] >= 0.05).sort((x, y) => p[y] - p[x]).map(t => `${JA[t] || t} ${f1(p[t])}`).join('・') || '—';
const MERGE = opt('--merge', '');
const SETS = MERGE ? [{ name: MERGE, tags: TAGS }] : TAGS.map(t => ({ name: t, tags: [t] }));
for (const set of SETS) {
  const tag = set.name;
  let rows = [].concat.apply([], set.tags.map(load));
  if (BASE && set.tags.indexOf(BASE) < 0) rows = load(BASE).filter(r => !r.variant).concat(rows);
  if (POLS.length) rows = rows.filter(r => POLS.indexOf(r.policy) >= 0);
  const md = [`# 集計：${tag}`, '', `> \`node summarize3f.js --tags ${set.tags.join(',')}${BASE ? ' --base ' + BASE : ''}${MERGE ? ' --merge ' + MERGE : ''}\` が作る表。数値はボットによる通しプレイの平均（人間の体感ではない）。`, ''];
  for (const hard of [false, true]) {
    const rs = rows.filter(r => !!r.hard === hard);
    if (!rs.length) continue;
    const vars = []; for (const r of rs) if (vars.indexOf(r.variant || '') < 0) vars.push(r.variant || '');
    const pols = ORDER.filter(p => rs.some(r => r.policy === p)).concat(rs.map(r => r.policy).filter((p, i, a) => ORDER.indexOf(p) < 0 && a.indexOf(p) === i));
    const each = f => { for (const p of pols) for (const v of vars) { const r = rs.find(x => x.policy === p && (x.variant || '') === v); if (r) f(r, r.agg, v || '現行（v0.3）', p); } };
    md.push(`## ${hard ? '荒海' : '通常'}（種 ${rs[0].seed0}＋${rs[0].seedStep}g）`, '');
    md.push('### 総括', '', '| 方策 | 変更案 | ゲーム | 完走 | 初回突破率（20 夜の平均） | やり直し | 難破 | 最大光 中央 | 上位 10% | 最大 | ゾロ目率 | 船に届いた割合 | 固定 | ずらし | 回転 | 回復 | 最終コマ | 圧縮 | レンズ | 鏡 | 集光器 | プリズム | 種火 | 炎 |', '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
    each((r, a, v, p) => {
      const t = a.totals, t3 = a.totals3f, fin = t.final || {};
      const ft = a.nights.reduce((s, n) => s + (n.firstTry || 0), 0) / a.nights.length;
      md.push(`| ${p} | ${v} | ${a.n} | ${a.cleared} | ${pc(ft)}% | ${f2(t.retries)} | ${f1(t.wrecks)} | ${Math.round(t.bestShotMed)} | ${Math.round(t3.bestShotP90)} | ${t3.bestShotMax} | ${pc(t3.zoroShots / Math.max(1, t3.shots))}% | ${pc(wavg(a, 'usedMean') / Math.max(1, wavg(a, 'adjMean')))}% | ${f2(wavg(a, 'tokHold'))} | ${f2(wavg(a, 'tokNudge'))} | ${f2(wavg(a, 'tokFlip'))} | ${f2(wavg(a, 'tokGain'))} | ${f1(t3.finalCells)} | ${f1(t3.removes)} | ${f1(fin.lens || 0)} | ${f1((fin.up || 0) + (fin.down || 0))} | ${f1(fin.col || 0)} | ${f1(fin.prism || 0)} | ${f1(fin.ember || 0)} | ${f1(fin.flame || 0)} |`);
    });
    md.push('', '固定・ずらし・回転・回復は、1 手番あたりのゼンマイの数。', '');
    md.push('### 夜ごとの初回突破率（％）', '', '| 方策 | 変更案 | 1〜3 | ' + FOCUS.join(' | ') + ' |', '|---|---|---:|' + FOCUS.map(() => '---:').join('|') + '|');
    each((r, a, v, p) => md.push(`| ${p} | ${v} | ${pc((a.nights[0].firstTry + a.nights[1].firstTry + a.nights[2].firstTry) / 3)} | ` + FOCUS.map(n => a.nights[n - 1] && a.nights[n - 1].reached ? pc(a.nights[n - 1].firstTry) : '—').join(' | ') + ' |'));
    md.push('', '### 夜ごとの光（1 手番の光の中央値 ／ 上位 10% ／ 余った光の中央値）', '', '| 方策 | 変更案 | ' + [4, 8, 12, 16, 20].map(n => `第 ${n} 夜`).join(' | ') + ' |', '|---|---|' + [4, 8, 12, 16, 20].map(() => '---:').join('|') + '|');
    each((r, a, v, p) => md.push(`| ${p} | ${v} | ` + [4, 8, 12, 16, 20].map(n => { const x = a.nights[n - 1]; return x && x.reached ? `${Math.round(x.adjMed)} ／ ${Math.round(x.adjP90)} ／ ${Math.round(x.surplusMed)}` : '—'; }).join(' | ') + ' |'));
    md.push('', '### 夜ごとの手番数・同時に助けた船・難破（第 8・12・16・20 夜）', '', '| 方策 | 変更案 | 手番 8 | 12 | 16 | 20 | 複数救助の手番% 8 | 12 | 16 | 20 | 難破 8 | 12 | 16 | 20 |', '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
    each((r, a, v, p) => { const N = [8, 12, 16, 20].map(n => a.nights[n - 1]); md.push(`| ${p} | ${v} | ` + N.map(x => f1(x.turns)).join(' | ') + ' | ' + N.map(x => pc(x.multiRescue)).join(' | ') + ' | ' + N.map(x => f2(x.wrecksOfficial + x.wrecksFailed)).join(' | ') + ' |'); });
    if (rs.some(r => /rot/.test(r.variant || ''))) {
      md.push('', '### 鏡の回転', '', '割合は、成功した挑戦の全手番に占める割合。', '', '| 方策 | 変更案 | 回転／ゲーム | 回せる鏡が窓にある | 回転した手番 | うち回転だけ | ずらし＋回転 | 導ける船が増えた | 難破を防いだ | ずらしより安い | 回転でゾロ目 | ゼンマイ不足で回せず | 鏡があるのに回さない | 鏡の所持（第 8・12・16・20 夜） |', '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|');
      each((r, a, v, p) => { if (!/rot/.test(r.variant || '')) return; md.push(`| ${p} | ${v} | ${f1(a.totals3f.flips)} | ${pc(wavg(a, 'mirrorSeen'))}% | ${f1(wavg(a, 'flipTurns') * 100)}% | ${f1(wavg(a, 'actFlip') * 100)}% | ${f1(wavg(a, 'actBoth') * 100)}% | ${f1(wavg(a, 'rotGuided') * 100)}% | ${f1(wavg(a, 'rotSaved') * 100)}% | ${f1(wavg(a, 'rotCheaper') * 100)}% | ${f1(wavg(a, 'rotZoro') * 100)}% | ${f1(wavg(a, 'rotMiss') * 100)}% | ${pc(wavg(a, 'rotNoGain'))}% | ${[8, 12, 16, 20].map(n => f1(a.nights[n - 1].ext.mirrors)).join('・')} |`); });
    }
    md.push('', '### 集光器', '', '「助けた／裏目」は、その手番の集光器を素通しガラスに置き換えたときと比べて、導ける船が増えた／減った手番の割合。', '', '| 方策 | 変更案 | 所持（第 8・12・16・20 夜） | 窓にある手番 | 助けた | 裏目 | 届く光が増えた | 減った | 集光→プリズム | 集光→レンズ |', '|---|---|---|---:|---:|---:|---:|---:|---:|---:|');
    each((r, a, v, p) => md.push(`| ${p} | ${v} | ${[8, 12, 16, 20].map(n => f1(a.nights[n - 1].ext.cols)).join('・')} | ${pc(wavg(a, 'colSeen'))}% | ${f1(wavg(a, 'colHelp') * 100)}% | ${f1(wavg(a, 'colHurt') * 100)}% | ${f1(wavg(a, 'colMoreUsed') * 100)}% | ${f1(wavg(a, 'colLessUsed') * 100)}% | ${f1(wavg(a, 'colToPrism') * 100)}% | ${f1(wavg(a, 'colToLens') * 100)}% |`));
    md.push('', '### 構築の推移（レンズの割合％・鏡・集光器・コマ数：第 4・8・12・16・20 夜の開始時）と、買った部品・外した部品（1 ゲームの合計）', '', '| 方策 | 変更案 | レンズの割合 | 鏡 | 集光器 | 1 本の平均コマ | 買った部品 | 積み荷でもらった部品 | 圧縮で外した部品 | 入れ替えで外した部品 |', '|---|---|---|---|---|---|---|---|---|---|');
    each((r, a, v, p) => { const N = [4, 8, 12, 16, 20].map(n => a.nights[n - 1].ext); md.push(`| ${p} | ${v} | ${N.map(x => pc(x.lensShare)).join('・')} | ${N.map(x => f1(x.mirrors)).join('・')} | ${N.map(x => f1(x.cols)).join('・')} | ${N.map(x => f1(x.stripLen)).join('・')} | ${partStr(sumT(a, 'boughtT'))} | ${partStr(sumT(a, 'cargoT'))} | ${partStr(sumT(a, 'removedT'))} | ${partStr(sumT(a, 'replacedT'))} |`); });
    md.push('');
  }
  const out = MERGE ? `data/${MERGE}.md` : `data/${tag}/SUMMARY.md`;
  fs.writeFileSync(path.join(__dirname, out), md.join('\n') + '\n');
  console.log(`${out}（${md.length} 行、${rows.length} 条件）`);
}
