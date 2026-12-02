// 夜ごとの「光の単位 U」の較正
//   node calibrate.js --rules camp20A4 [--variant 名前] [--games 12] [--policies basic,A,B,C,D,mixed] [--id 保存名] [--seed0 1000] [--force]
// 結果：data/calib/<保存名>.json（GitHub で追跡する。rulesets.js の loadU が読む）。
//   すでにあると止まる（上書きするときだけ --force）。計算の途中で別の較正が同じファイルを書いたときは、
//   上書きせずに <保存名>.conflict-<日時>.json に保存して知らせる（研究中、止めたはずの古い較正が結果を上書きしたことがあるため）。
// 方法：
//   1. 方策ごとに G ゲームの「集団」を用意し、第 1 夜から順に進める。
//   2. 第 n 夜の U を二分探索で決める：集団の各状態の写しで第 n 夜を 1 回だけ挑戦させ、初回突破率が
//      役割ごとの狙い（RS.ROLE_TARGET。例：解放 95%・挑戦 76%・最終夜 65%）に最も近い U を選ぶ。
//   3. 決めた U で集団に第 n 夜を（再挑戦と夜明けの工房まで）遊ばせ、第 n+1 夜へ進める。
//   夜 1〜3 は現行の数値のまま（較正しない）。U は 2 けたに丸め、船の必要光量はさらに見やすい数に丸める。
'use strict';
const fs = require('fs'), path = require('path');
const RS = require('./rulesets.js');
const RN = require('./runner.js');
const B = require('./bots.js');
const ARG = process.argv.slice(2);
const opt = (k, d) => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : d; };
const RULES = opt('--rules', 'camp20A4'), VARIANT = opt('--variant', null), G = +opt('--games', 12), SEED0 = +opt('--seed0', 1000);
const POLS = opt('--policies', 'basic,A,B,C,D,mixed').split(',');
const R = RS.get(RULES, VARIANT);
const ID = opt('--id', R.id + (VARIANT ? '-' + VARIANT : ''));
const NN = R.nights.length;
const FORCE = ARG.includes('--force');
const OUTF = path.join(__dirname, 'data', 'calib', ID + '.json');
if (fs.existsSync(OUTF) && !FORCE) { console.error(`data/calib/${ID}.json がすでにある。別の --id を使うか、上書きするなら --force をつける。`); process.exit(1); }
const mtime0 = fs.existsSync(OUTF) ? fs.statSync(OUTF).mtimeMs : null;
// 2 けたに丸める（切り捨て：狙いと下限を丸めで超えないように）
const sig2 = v => { const e = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.floor(v / e) * e; };
const t0 = Date.now();
const pop = [];
for (const pk of POLS) for (let g = 0; g < G; g++) { const seed = SEED0 + g * 7919; pop.push({ pk: pk, seed: seed, S: RN.newState(R, seed, false), rnd: RN.rndFor(seed, pk), dead: false }); }
const U = R.U.slice();
const report = [];
function trial(n, u) {
  const UU = U.slice(); UU[n - 1] = u; RS.applyNights(R, UU);
  let ok = 0, all = 0; const by = {};
  for (const p of pop) {
    if (p.dead) continue;
    const T = JSON.parse(JSON.stringify(p.S));
    const a = RN.playAttempt(T, R, p.pk, { rnd: B.prng(p.seed * 31 + n) }, 0, null);
    all++; if (a.ok) ok++;
    const b = by[p.pk] || (by[p.pk] = [0, 0]); b[1]++; if (a.ok) b[0]++;
  }
  return { rate: all ? ok / all : 0, by: by };
}
for (let n = 1; n <= NN; n++) {
  const tpl = RS.CAMP_TPL[n - 1], target = RS.ROLE_TARGET[tpl.role];
  let chosen = U[n - 1], res = null;
  if (!tpl.fixed) {
    const prev = U.slice(0, n - 1).filter(x => x != null).pop() || 8;
    let lo = Math.log(prev * 0.5), hi = Math.log(prev * 5);
    for (let it = 0; it < 9; it++) {
      const mid = (lo + hi) / 2, r = trial(n, Math.exp(mid));
      // 狙い：集団全体の初回突破率が役割の狙い以上、かつ基本型（初めての人に近い遊び方）が下限以上
      const bb = r.by.basic ? r.by.basic[0] / r.by.basic[1] : 1;
      if (r.rate > target && bb >= (RS.BASIC_FLOOR[tpl.role] || 0)) lo = mid; else hi = mid;
    }
    chosen = sig2(Math.exp((lo + hi) / 2));
    U[n - 1] = chosen;
  }
  res = trial(n, chosen);
  RS.applyNights(R, U);
  // 集団を進める（再挑戦・工房まで）
  const recs = [];
  for (const p of pop) {
    if (p.dead) continue;
    const nrec = RN.playNight(p.S, R, p.pk, p.rnd, NN, null);
    if (nrec.stuck) p.dead = true;
    recs.push({ pk: p.pk, att: nrec.attempts, ok: !!nrec.ok, adj: nrec.T ? RN.q(nrec.T.map(t => t.adj), 0.5) : 0, coins: nrec.coinsEnd, blanks: nrec.start.blanks, src: nrec.start.src });
  }
  const line = { night: n, name: tpl.name, role: tpl.role, target: target, U: chosen, firstTry: +res.rate.toFixed(3), by: Object.fromEntries(Object.entries(res.by).map(([k, v]) => [k, +(v[0] / v[1]).toFixed(2)])),
    attemptsMean: +RN.mean(recs.map(r => r.att)).toFixed(2), adjMed: RN.q(recs.map(r => r.adj), 0.5), blanks: +RN.mean(recs.map(r => r.blanks)).toFixed(1), src: +RN.mean(recs.map(r => r.src)).toFixed(2), alive: pop.filter(p => !p.dead).length, ships: R.nights[n - 1].ships };
  report.push(line);
  console.log(`夜${String(n).padStart(2)} ${tpl.name.padEnd(8, '　')} ${tpl.role.padEnd(9)} 狙い${Math.round(target * 100)}% U=${chosen == null ? '-' : chosen} 初回${Math.round(res.rate * 100)}% ${Object.entries(line.by).map(([k, v]) => k + ':' + Math.round(v * 100)).join(' ')} | 補正後の光(中央)${line.adjMed} 空き${line.blanks} 灯芯${line.src} 生存${line.alive} | ${((Date.now() - t0) / 1000).toFixed(0)}秒`);
}
fs.mkdirSync(path.join(__dirname, 'data', 'calib'), { recursive: true });
const meta = { command: 'node calibrate.js ' + process.argv.slice(2).join(' '), generatedAt: new Date().toISOString(), node: process.version, seconds: Math.round((Date.now() - t0) / 1000) };
const body = JSON.stringify({ id: ID, rules: RULES, variant: VARIANT, games: G, policies: POLS, seed0: SEED0, meta: meta, U: U, nights: report }, null, 1);
const mtime1 = fs.existsSync(OUTF) ? fs.statSync(OUTF).mtimeMs : null;
if (mtime1 !== mtime0) {
  const alt = path.join(__dirname, 'data', 'calib', ID + '.conflict-' + new Date().toISOString().replace(/[:.]/g, '-') + '.json');
  fs.writeFileSync(alt, body);
  console.error(`計算中に data/calib/${ID}.json が別の処理で書き換えられた。上書きせずに ${path.relative(__dirname, alt)} に保存した。どちらが正しい条件かを確かめること。`);
  process.exit(2);
}
fs.writeFileSync(OUTF, body);
console.log('保存：data/calib/' + ID + '.json');
