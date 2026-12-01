// 全組み合わせの CPU 対戦（同じ強さ）。行が勝った割合。
//   node tools/matrix.js [level] [matchesPerPair]
const HN = require('./hn_node.js');
const lv = +(process.argv[2] || 2), N = +(process.argv[3] || 12);
const ids = (process.argv[4] || 'hibana,garmund,ishka,rio').split(',');
function run(a, b, seed) {
  const bt = new HN.Battle(HN.CHARS[a], HN.CHARS[b], { skipIntro: true, koLen: 30, stage: { shape: 'circle', radius: 5.6 } });
  const ai = [new HN.AI(bt.F[0], lv, { seed: seed * 2 + 1 }), new HN.AI(bt.F[1], lv, { seed: seed * 2 + 2 })];
  let fr = 0;
  while (bt.phase !== 'over' && fr < 60 * 60 * 8) { bt.step([ai[0].think(bt), ai[1].think(bt)]); fr++; }
  return { w: bt.matchWinner, fr, st: bt.stats };
}
const res = {}, tot = {}, len = [];
let agg = { hits: 0, blocks: 0, parries: 0, throws: 0, ringouts: 0, clashes: 0, maxCombo: 0 };
for (const a of ids) for (const b of ids) {
  if (a >= b && a !== b) continue;
  let wa = 0;
  for (let s = 0; s < N; s++) {
    const r = s % 2 ? run(b, a, s + 100) : run(a, b, s + 100);
    const aw = s % 2 ? r.w === 1 : r.w === 0;
    if (aw) wa++;
    len.push(r.fr / 60);
    for (const k of ['hits', 'blocks', 'parries', 'throws', 'ringouts']) agg[k] += r.st[k][0] + r.st[k][1];
    agg.clashes += r.st.clashes; agg.maxCombo = Math.max(agg.maxCombo, ...r.st.maxCombo);
  }
  res[a + '>' + b] = wa / N; res[b + '>' + a] = 1 - wa / N;
}
console.log('Lv' + lv, 'x' + N, 'win rate (row vs col)');
console.log('        ' + ids.map((x) => x.padStart(8)).join(''));
for (const a of ids) {
  let row = a.padEnd(8), sum = 0, n = 0;
  for (const b of ids) { const v = a === b ? 0.5 : res[a + '>' + b]; row += (v * 100).toFixed(0).padStart(8); if (a !== b) { sum += v; n++; } }
  console.log(row + '   avg ' + (sum / n * 100).toFixed(0));
}
const M = len.length;
console.log('avg match sec', (len.reduce((s, x) => s + x, 0) / M).toFixed(1), 'per match: hits', (agg.hits / M).toFixed(1), 'blocks', (agg.blocks / M).toFixed(1), 'parries', (agg.parries / M).toFixed(2), 'throws', (agg.throws / M).toFixed(2), 'ringouts', (agg.ringouts / M).toFixed(2), 'clashes', (agg.clashes / M).toFixed(2), 'maxCombo', agg.maxCombo);
