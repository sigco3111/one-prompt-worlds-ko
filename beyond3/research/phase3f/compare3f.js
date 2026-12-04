// 変更案どうしの比較表（方策 × 変更案）と、同じ種のゲームどうしの差（改修前後の対の比較）
//   node compare3f.js --tags exp1_base,exp2_mirror,exp3_col,exp4_both [--hard] [--out COMPARE_normal] [--variants rot1,col30,...] [--policies A,B]
// 出力：data/<out>.md
//   表 1：やり直し ／ 難破 ／ 初回突破率（方策ごとに、変更案を横に並べる）
//   表 2：現行（v0.3）との差。同じ種のゲームどうしを引き算した平均 ± 標準誤差（ゲームごとの記録 raw が要る）
// 注意：同じ種でも、ルールが変わると買い物も出目の使い方も変わるので、「同じ展開の比較」ではない。舟の出方の列が同じというだけ。
'use strict';
const fs = require('fs'), path = require('path');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const TAGS = opt('--tags', '').split(',').filter(Boolean), HARD = ARG.includes('--hard'), OUT = opt('--out', HARD ? 'COMPARE_hard' : 'COMPARE_normal');
const VSEL = opt('--variants', '').split(',').filter(Boolean), PSEL = opt('--policies', '').split(',').filter(Boolean);
const ORDER = ['basic', 'Hc', 'Mc', 'A', 'B', 'C', 'D', 'mixed', 'H', 'Dt', 'M', 'Mh', 'Mn', 'Mhn', 'K', 'Kh', 'X', 'Xh', 'Xo', 'Ho'];
const rows = [];
for (const tag of TAGS) {
  const dir = path.join(__dirname, 'data', tag);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter(f => /^v03.*\.json$/.test(f))) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (!!j.hard !== HARD) continue;
    const raw = path.join(dir, 'raw', f.replace(/\.json$/, '.games.json'));
    rows.push({ tag: tag, variant: j.variant || '', policy: j.policy, seed0: j.seed0, agg: j.agg, raw: fs.existsSync(raw) ? raw : null });
  }
}
let vars = []; for (const r of rows) if (vars.indexOf(r.variant) < 0) vars.push(r.variant);
if (VSEL.length) vars = [''].concat(VSEL.filter(v => vars.indexOf(v) >= 0));
vars.sort((a, b) => (a === '' ? -1 : b === '' ? 1 : 0));
let pols = ORDER.filter(p => rows.some(r => r.policy === p));
if (PSEL.length) pols = pols.filter(p => PSEL.indexOf(p) >= 0);
const get = (p, v) => rows.find(r => r.policy === p && r.variant === v);
const pc = x => Math.round(x * 100), f2 = x => (+x).toFixed(2), f1 = x => (+x).toFixed(1);
const vname = v => v || '現行';
const md = [`# 変更案の比較（${HARD ? '荒海' : '通常'}）`, '', `> \`node compare3f.js --tags ${TAGS.join(',')}${HARD ? ' --hard' : ''}\` が作る表。ボットの通しプレイ（各条件のゲーム数は表 2 の n）。`, ''];
md.push('## 表 1：やり直し ／ 難破 ／ 初回突破率（20 夜の平均）', '', '| 方策 | ' + vars.map(vname).join(' | ') + ' |', '|---|' + vars.map(() => '---:').join('|') + '|');
for (const p of pols) md.push(`| ${p} | ` + vars.map(v => { const r = get(p, v); if (!r) return '—'; const a = r.agg, ft = a.nights.reduce((s, n) => s + (n.firstTry || 0), 0) / a.nights.length; return `${f2(a.totals.retries)} ／ ${f1(a.totals.wrecks)} ／ ${pc(ft)}%${a.cleared < a.n ? '（完走 ' + a.cleared + '/' + a.n + '）' : ''}`; }).join(' | ') + ' |');
md.push('', '## 表 2：現行（v0.3）との差（同じ種のゲームどうしの差の平均 ± 標準誤差。マイナスは「減った」）', '', '| 方策 | 変更案 | n | やり直しの差 | 難破の差 | 最大の光の中央値（現行 → 変更案） | 減った／同じ／増えた（やり直し＋難破） |', '|---|---|---:|---:|---:|---|---|');
const loadRaw = r => { if (!r || !r.raw) return null; const g = JSON.parse(fs.readFileSync(r.raw, 'utf8')).games; const m = {}; for (const x of g) m[x.seed] = x; return m; };
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
for (const p of pols) {
  const b = loadRaw(get(p, ''));
  if (!b) continue;
  for (const v of vars) {
    if (v === '') continue;
    const a = loadRaw(get(p, v));
    if (!a) continue;
    const seeds = Object.keys(b).filter(s => a[s]);
    const dr = seeds.map(s => a[s].retries - b[s].retries), dw = seeds.map(s => a[s].wrecks - b[s].wrecks), n = seeds.length;
    const ms = d => { const m = d.reduce((x, y) => x + y, 0) / n, sd = Math.sqrt(d.reduce((x, y) => x + (y - m) * (y - m), 0) / Math.max(1, n - 1)); return [m, sd / Math.sqrt(n)]; };
    const [mr, sr] = ms(dr), [mw, sw] = ms(dw);
    const tot = seeds.map(s => (a[s].retries + a[s].wrecks) - (b[s].retries + b[s].wrecks));
    const sg = x => (x > 0 ? '+' : '') + x.toFixed(2);
    md.push(`| ${p} | ${vname(v)} | ${n} | ${sg(mr)} ± ${sr.toFixed(2)} | ${sg(mw)} ± ${sw.toFixed(2)} | ${med(seeds.map(s => b[s].bestShot))} → ${med(seeds.map(s => a[s].bestShot))} | ${tot.filter(x => x < 0).length}／${tot.filter(x => x === 0).length}／${tot.filter(x => x > 0).length} |`);
  }
}
md.push('', '差の絶対値が標準誤差の 2 倍に満たないものは、偶然の範囲と見てください。', '');
fs.writeFileSync(path.join(__dirname, 'data', OUT + '.md'), md.join('\n') + '\n');
console.log(`data/${OUT}.md（${md.length} 行、方策 ${pols.length}・変更案 ${vars.length}）`);
