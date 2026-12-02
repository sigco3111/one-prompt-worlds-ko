// 複数の条件を並列に走らせる（CPU のコア数に合わせて同時に動かす数を決める）
//   node batch.js 設定.json [--tag 実験ID] [--force] [--parallel 8]
// 設定：{ "tag": "zoro", "n": 24, "parallel": 14, "jobs": [ { "rules": "camp20A4", "calib": "try1", "variant": "upx+flotC+z_lv", "policies": ["A","B"], "hard": false, "seed0": 1000 } ] }
//   --tag：設定の中の tag をすべてこの実験 ID に置き換える（保存済みの結果を上書きせずに作り直して比べるとき）
//   --force：同じ名前の結果があっても上書きする（run.js へ渡す）
'use strict';
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const cfg = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const ARG = process.argv.slice(3);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const TAG = opt('--tag', null), FORCE = ARG.includes('--force');
const tasks = [];
for (const j of cfg.jobs) for (const p of j.policies) {
  const a = ['run.js', '--rules', j.rules, '--policies', p, '--n', String(j.n || cfg.n), '--tag', TAG || j.tag || cfg.tag, '--seed0', String(j.seed0 || cfg.seed0 || 1000)];
  if (j.calib) a.push('--calib', j.calib);
  if (j.variant) a.push('--variant', j.variant);
  if (j.hard) a.push('--hard');
  if (j.log) a.push('--log');
  if (FORCE) a.push('--force');
  tasks.push(a);
}
const PAR = +opt('--parallel', cfg.parallel || 12);
let next = 0, running = 0, done = 0;
const t0 = Date.now();
function launch() {
  while (running < PAR && next < tasks.length) {
    const a = tasks[next++]; running++;
    const ch = spawn(process.execPath, a, { cwd: __dirname, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    ch.stdout.on('data', d => out += d); ch.stderr.on('data', d => out += d);
    ch.on('close', () => { running--; done++; process.stdout.write(out.trim() + `  [${done}/${tasks.length} ${((Date.now() - t0) / 1000).toFixed(0)}秒]\n`); if (done === tasks.length) console.log('すべて終了'); else launch(); });
  }
}
launch();
