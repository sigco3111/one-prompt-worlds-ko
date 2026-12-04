// 構築を固定した夜の試験（data/nt_*/）を 1 枚の表にまとめる
//   node nt_summary.js            → data/NIGHTTEST_SUMMARY.md
// 行＝構築 × 操作 × 変更案、列＝夜。値は「突破率％（難破の平均）」。右端に、光の中央値とゾロ目の率（最後の夜）
'use strict';
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, 'data');
const OPN = { opH: '現実的', opS: '全探索', opC: '危ないときだけ', opN: '操作なし' };
const md = ['# 構築を固定した夜の試験のまとめ', '',
  '> `node nt_summary.js` が `data/nt_*/` から作る表。構築（`builds.js`）を固定し、同じ種（1000＋7919g、各 100 回）で、夜ごと・変更案ごとに 1 回の挑戦をさせた。',
  '> 並び順は、試験の前に夜ごと・変更案ごとに無料の入れ替えで整えている（※ のついた試験は、どの変更案も同じ並び）。値は **突破率％（難破の平均）**。',
  '> 変更案：base＝現行、rot1／rot2＝鏡の回転（毎回ゼンマイ 1／2）、rotF＝鏡の回転（1 手番に 1 個めは無料）、col20／col25／col30＝集光器 2／2.5／3 倍。', ''];
const dirs = fs.readdirSync(D).filter(x => /^nt_/.test(x) && fs.statSync(path.join(D, x)).isDirectory()).sort();
for (const d of dirs) {
  for (const f of fs.readdirSync(path.join(D, d)).filter(f => /\.json$/.test(f))) {
    const j = JSON.parse(fs.readFileSync(path.join(D, d, f), 'utf8'));
    const rows = Array.isArray(j) ? j : j.rows;
    if (!rows || !rows.length) continue;
    const nights = []; for (const r of rows) if (nights.indexOf(r.night) < 0) nights.push(r.night);
    nights.sort((a, b) => a - b);
    const last = nights[nights.length - 1];
    md.push(`## ${d}（${f.replace(/\.json$/, '')}）${j.arranged === false ? '　※ 並びは builds.js のまま（どの変更案も同じ並び）' : ''}`, '', '| 構築 | 値段 | コマ | 操作 | 変更案 | ' + nights.map(n => `第 ${n} 夜`).join(' | ') + ` | 光の中央値（第 ${last} 夜） | ゾロ目（第 ${last} 夜） | 回転した手番 | 集光器が効いた手番 |`,
      '|---|---:|---:|---|---|' + nights.map(() => '---:').join('|') + '|---:|---:|---:|---:|');
    const keys = [];
    for (const r of rows) { const k = [r.build, r.ops, r.variant || 'base'].join('|'); if (keys.indexOf(k) < 0) keys.push(k); }
    for (const k of keys) {
      const [b, o, v] = k.split('|');
      const rs = rows.filter(r => r.build === b && r.ops === o && (r.variant || 'base') === v);
      const cell = n => { const r = rs.find(x => x.night === n); return r ? `${Math.round(r.win * 100)}%（${r.wrecks.toFixed(1)}）` : '—'; };
      const L = rs.find(x => x.night === last) || rs[rs.length - 1];
      const tw = rs.reduce((s, r) => s + (r.turns || 0), 0);
      const share = k => (tw ? Math.round(100 * rs.reduce((s, r) => s + (r[k] || 0) * (r.turns || 0), 0) / tw) + '%' : '—');
      md.push(`| ${L.name} | ${L.cost} | ${L.cells} | ${OPN[o] || o} | ${v} | ` + nights.map(cell).join(' | ') + ` | ${Math.round(L.adjMed)} | ${Math.round((L.zoro || 0) * 100)}% | ${/rot/.test(v) ? share('flipTurns') : '—'} | ${share('colHelp')} |`);
    }
    md.push('');
  }
}
fs.writeFileSync(path.join(D, 'NIGHTTEST_SUMMARY.md'), md.join('\n') + '\n');
console.log(`data/NIGHTTEST_SUMMARY.md（${md.length} 行）`);
