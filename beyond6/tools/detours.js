// 「一手だけ見る」の経路上で、各手の全合法入力（提示手を含む）を一度ずつ試す。
// 操作の違いはすべて1件ずつ数え、同じ結果でもまとめない。人の試行回数ではない。
'use strict';
const assert = require('node:assert/strict');
const R = require('../rules.js');
const suggest = require('./search.js').readHint();

function examine(level) {
  // 同じ規則で、ヒント探索の手の省略を使わず、勝利までの残り手数を確かめる。
  const memo = new Map();
  function distance(s) {
    if (s.out) return s.out === 'win' ? 0 : Infinity;
    const key = JSON.stringify(s);
    if (memo.has(key)) return memo.get(key);
    let best = Infinity;
    for (const m of R.moves(s)) {
      best = Math.min(best, 1 + distance(R.play(s, m.source, m.d, false).s));
    }
    memo.set(key, best);
    return best;
  }
  const step = s => {
    const a = suggest(R, s), d = distance(s);
    assert.equal(!!a, Number.isFinite(d), level.id);
    if (!a) return;
    const next = R.play(s, a.source, a.d, false).s;
    assert.equal(distance(next), d - 1, level.id + ' ヒントは最短の一手');
    return next;
  };
  const counts = {入力:0, 即勝:0, 即敗:0, 続行可:0, 戻し案内:0};
  const ratio = [];
  let s = R.start(level);
  while (!s.out) {
    const moves = R.moves(s), before = counts.戻し案内;
    for (const m of moves) {
      const t = R.play(s, m.source, m.d, false).s;
      counts.入力++;
      if (t.out === 'win') counts.即勝++;
      else if (t.out) counts.即敗++;
      else if (step(t)) counts.続行可++;
      else counts.戻し案内++;
    }
    ratio.push((counts.戻し案内 - before) + '/' + moves.length);
    s = step(s);
    assert.ok(s, level.id + ' のヒント経路で行き止まり');
  }
  assert.equal(s.out, 'win');
  assert.equal(s.turn, level.par);
  assert.ok(s.cross > 0, level.id + ' 金の印');
  return {章:level.chapter, 面:level.name, 手数:s.turn, ...counts, 各手の戻し案内と入力:ratio.join('  ')};
}

function sum(label, group) {
  const summary = {章:label};
  for (const key of ['手数','入力','即勝','即敗','続行可','戻し案内']) {
    summary[key] = group.reduce((n, row) => n + row[key], 0);
  }
  return summary;
}
function check(levels, count, expected) {
  const rows = levels.map(examine);
  const total = sum('計', rows);
  assert.equal(rows.length, count);
  assert.deepEqual(total, expected);
  console.table(rows);
  console.table([...new Set(levels.map(l => l.chapter))].map(n => sum(n, rows.filter(r => r.章 === n))).concat(total));
  console.log('全'+count+'面で金。分岐後の未決着'+(total.続行可+total.戻し案内)+'入力で、勝てるかどうかとヒントの最短性が一致。');
}
check(require('./design/v120/levels110.js'),24,{章:'計', 手数:76, 入力:773, 即勝:46, 即敗:125, 続行可:239, 戻し案内:363});
check(require('../levels.js'),30,{章:'計', 手数:100, 入力:1024, 即勝:53, 即敗:173, 続行可:301, 戻し案内:497});
