// 重点の夜（第 1〜3・4・6・8・10・12・14・15・16・18・20 夜）ごとの表を作る
//   node focus3f.js --tags final_base,final,final_alt [--hard] [--out FOCUS_final] [--policies basic,Hc,H,M,Mh,K,X] [--variants rot1+col20,rot1+col30]
// 出力：data/<out>.md
//   表 1：初回突破率％　表 2：難破（成功した挑戦の公式の難破）　表 3：1 手番の光の中央値　表 4：鏡の所持　表 5：集光器の所持
//   表 6：ゼンマイ（使った ／ 回復 ／ 足りなかった手番）　表 7：船に届いた光の割合 ／ 余った光の中央値
'use strict';
const fs = require('fs'), path = require('path');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const TAGS = opt('--tags', '').split(',').filter(Boolean), HARD = ARG.includes('--hard'), OUT = opt('--out', HARD ? 'FOCUS_hard' : 'FOCUS_normal');
const PSEL = opt('--policies', 'basic,Hc,H,Dt,M,Mh,K,X').split(','), VSEL = opt('--variants', '').split(',').filter(Boolean);
const rows = [];
for (const tag of TAGS) {
  const dir = path.join(__dirname, 'data', tag);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter(f => /^v03.*\.json$/.test(f))) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (!!j.hard !== HARD) continue;
    rows.push({ variant: j.variant || '', policy: j.policy, n: j.n, agg: j.agg });
  }
}
let vars = []; for (const r of rows) if (vars.indexOf(r.variant) < 0) vars.push(r.variant);
if (VSEL.length) vars = [''].concat(VSEL.filter(v => vars.indexOf(v) >= 0));
vars.sort((a, b) => (a === '' ? -1 : b === '' ? 1 : 0));
const pols = PSEL.filter(p => rows.some(r => r.policy === p));
const COLS = [[1, 2, 3], [4], [6], [8], [10], [12], [14], [15], [16], [18], [20]];
const head = COLS.map(c => (c.length > 1 ? `第 ${c[0]}〜${c[c.length - 1]} 夜` : `第 ${c[0]} 夜`));
const vname = v => v || '現行';
const md = [`# 重点の夜ごとの結果（${HARD ? '荒海' : '通常'}）`, '', `> \`node focus3f.js --tags ${TAGS.join(',')}${HARD ? ' --hard' : ''}\` が作る表。その夜まで進んだゲームの平均。`, ''];
function table(title, fn, note) {
  md.push(`## ${title}`, '');
  if (note) md.push(note, '');
  md.push('| 方策 | 変更案 | n | ' + head.join(' | ') + ' |', '|---|---|---:|' + head.map(() => '---:').join('|') + '|');
  for (const p of pols) for (const v of vars) {
    const r = rows.find(x => x.policy === p && x.variant === v);
    if (!r) continue;
    md.push(`| ${p} | ${vname(v)} | ${r.n} | ` + COLS.map(c => {
      const ns = c.map(n => r.agg.nights[n - 1]).filter(x => x && x.reached > 0);
      if (!ns.length) return '—';
      return fn(ns);
    }).join(' | ') + ' |');
  }
  md.push('');
}
const avg = (ns, f) => ns.reduce((s, x) => s + (f(x) || 0), 0) / ns.length;
table('表 1：初回突破率（％）', ns => Math.round(100 * avg(ns, x => x.firstTry)));
table('表 2：難破（1 夜あたり。成功した挑戦）', ns => avg(ns, x => x.wrecksOfficial).toFixed(2));
table('表 3：やり直し（1 夜あたり）', ns => avg(ns, x => x.retries).toFixed(2));
table('表 4：1 手番の光の中央値（ゾロ目の倍率を含む）', ns => Math.round(avg(ns, x => x.adjMed)));
table('表 5：鏡の所持（上向き＋下向き）', ns => avg(ns, x => ((x.parts || {}).up || 0) + ((x.parts || {}).down || 0)).toFixed(1));
table('表 6：集光器の所持', ns => avg(ns, x => (x.parts || {}).col || 0).toFixed(1));
table('表 7：ゼンマイ（1 手番に使った数 ／ 回復した数 ／ 足りなかった手番％）', ns => `${avg(ns, x => x.tokensSpent).toFixed(2)} ／ ${avg(ns, x => x.tokensGain).toFixed(2)} ／ ${Math.round(100 * avg(ns, x => x.shortRate))}`);
table('表 8：船に届いた光の割合％ ／ 余った光の中央値', ns => `${Math.round(100 * avg(ns, x => x.usedShare))} ／ ${Math.round(avg(ns, x => x.surplusMed))}`);
table('表 9：同時に導いた船の最大（1 夜の中で）', ns => avg(ns, x => x.maxSimul).toFixed(1));
fs.writeFileSync(path.join(__dirname, 'data', OUT + '.md'), md.join('\n') + '\n');
console.log(`data/${OUT}.md（${md.length} 行、方策 ${pols.length}・変更案 ${vars.length}）`);
