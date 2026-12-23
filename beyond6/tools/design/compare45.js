// 開発資料用（攻略情報を含む）。両作の実際のルールで初手ごとに勝利までの距離を求める。
// リポジトリ直下で node beyond6/tools/design/compare45.js
'use strict';

const assert = require('node:assert/strict');
const A = require('../../../game45/js/rules.js');
const B = require('../../../game46/rules.js');

const game45 = {
  floors: require('../../../game45/js/floors.js'),
  // 定刻は勲章の目標。比較のため、探索は定刻の次の一手までとする。
  budget: f => f.par + 1,
  start: A.createState,
  moves: A.actions,
  key: A.key,
  won: s => s.status === 'win',
  captain: s => s.units.find(u => u.cap || u.k === 'boss'),
  play(s, action) {
    const {S, ev} = A.step(s, action);
    const id = this.captain(s).id;
    // st.ff は一般兵への攻撃も含むため使わない。衝突、誘爆、奈落は起因者で分ける。
    const cross = ev.some(e => (e.t === 'dmg' || e.t === 'die') && e.u === id &&
      e.by != null && e.by !== A.thiefOf(s).id);
    return {state: S, cross};
  }
};
const game46 = {
  floors: require('../../../game46/levels.js'),
  budget: f => f.limit,
  start: B.start,
  moves: B.moves,
  key: s => JSON.stringify(s),
  won: s => s.out === 'win',
  captain: B.king,
  play(s, action) {
    const state = B.play(s, action.source, action.d, false).s;
    return {state, cross: state.cross > s.cross};
  }
};

function measure(game, floor, forbidRepeat = false) {
  const start = game.start(floor);
  const memo = new Map();
  // ここから勝つまでの最短手数を、制約なし・以降隊長への同士討ちなしで別々に集計。
  // game45 では盤面が繰り返すため、残り探索手数も区別する。
  function distance(s, left, previous) {
    if (game.won(s)) return [0, 0];
    if (!left) return [Infinity, Infinity];
    const key = left + ':' + previous + ':' + game.key(s);
    if (memo.has(key)) return memo.get(key);
    let best = Infinity, solo = Infinity;
    for (const move of game.moves(s)) {
      if (forbidRepeat && move.type === 'steal' && move.target === previous) continue;
      const {state, cross} = game.play(s, move);
      const [normal, clean] = distance(state, left - 1, forbidRepeat ? move.target : null);
      best = Math.min(best, normal + 1);
      if (!cross) solo = Math.min(solo, clean + 1);
    }
    memo.set(key, [best, solo]);
    return [best, solo];
  }
  // 比較単位は最初の入力（行動・相手・方向）。同じ結果の別方向も一つずつ数える。
  const initial = game.moves(start).map(move => {
    const {state, cross} = game.play(start, move);
    const [normal, clean] = distance(state, game.budget(floor) - 1, forbidRepeat ? move.target : null);
    return {key: game.key(state), steps: normal + 1, solo: cross ? Infinity : clean + 1,
      hit: game.captain(state).hp < game.captain(start).hp};
  });
  const min = Math.min(...initial.map(i => i.steps));
  if (forbidRepeat) return Number.isFinite(min) ? min : '範囲内になし';
  assert(Number.isFinite(min), floor.name);
  if (game === game45) assert.equal(min, floor.par);
  const fastest = initial.filter(i => i.steps === min);
  const solo = Math.min(...initial.map(i => i.solo));
  const plus = initial.filter(i => i.steps <= min + 1);
  const unique = list => new Set(list.map(i => i.key)).size;
  return {
    面: floor.name, 最短: min, 探索上限: game.budget(floor), 合法初手: initial.length,
    最短初手: fastest.length, 一手猶予: plus.length,
    上限内: initial.filter(i => Number.isFinite(i.steps)).length,
    初手後局面: unique(initial), 猶予局面: unique(plus),
    最短初手で隊長被弾: fastest.filter(i => i.hit).length,
    同士討ちなし最短: Number.isFinite(solo) ? solo : '範囲内になし'
  };
}

// 参考実験。game45 の合法手一覧から同じ相手への連続盗みだけを除く。ゲーム本体には適用しない。
console.log('game45 連続盗みを除いた最短', game45.floors.map(f => measure(game45, f, true)));

for (const [name, game] of Object.entries({game45, game46})) {
  const rows = game.floors.map(f => measure(game, f));
  console.log(name);
  console.table(rows);
  for (const key of ['最短', '合法初手', '最短初手', '一手猶予', '上限内', '初手後局面', '猶予局面']) {
    console.log(key, rows.reduce((n, r) => n + r[key], 0));
  }
}
