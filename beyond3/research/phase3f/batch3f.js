// 複数の条件を並列に走らせる（Phase 2B の batch.js と同じ形。run3f.js を使う）
//   node batch3f.js jobs/設定.json [--tag 実験ID] [--force] [--parallel 14]
// 設定：{ "tag": "exp2", "n": 24, "seed0": 1000, "parallel": 14, "jobs": [ { "variant": "rot1", "policies": ["A","B","M"], "hard": false } ] }
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const cfg = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const ARG = process.argv.slice(3);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const TAG = opt('--tag', null), FORCE = ARG.includes('--force');
const tasks = [];
for (const j of cfg.jobs) for (const p of j.policies) {
  const a = ['run3f.js', '--policies', p, '--n', String(j.n || cfg.n), '--tag', TAG || j.tag || cfg.tag, '--seed0', String(j.seed0 || cfg.seed0 || 1000)];
  if (j.variant) a.push('--variant', j.variant);
  if (j.hard) a.push('--hard');
  if (j.log || cfg.log) a.push('--log');
  if (j.nights) a.push('--nights', String(j.nights));
  if (FORCE) a.push('--force');
  tasks.push(a);
}
const PAR = +opt('--parallel', cfg.parallel || 14);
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
