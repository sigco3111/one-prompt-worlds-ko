// 仮説の再検査用。ゲームからは呼び出さない。node beyond6/tools/design/collision.js
// 槍突きが押せず、通常の1点で倒れないとき、突かれた駒にさらに1点。
// --both では game45/js/rules.js の push と同様、決着前なら衝突先の駒にも1点。
'use strict';
const assert = require('node:assert/strict');
const R = require('../../rules.js');
const levels = require('./v120/levels110.js').filter(l => /^O\d{2}$/.test(l.id));
const both = process.argv.includes('--both');

// 通常版の射程・予告・単発処理を共有。追加の1点は同じ命中に含め、
// 退場・決着・残りの敵の射線はその場で判定し直す。同士討ちは1回。
function trial(s, m, collisions) {
  function resolve(a) {
    const h = a.hits[0];
    if (a.kind === 'push' && h && h.to === h.p && s.units[h.id].hp > 1) {
      const q = R.step(h.p, a.d);
      const block = q < 0 ? '盤端' : s.walls.includes(q) ? '封晶' : '駒';
      s = R.preview(s, {...a, hits:[{...h, damage:2}]});
      const other = both && block === '駒' && !s.out ? R.at(s, q) : null;
      if (other) s = R.preview(s, {...a, hits:[{id:other.id, p:q, to:q, damage:1}]});
      collisions.push({block, target:h.id, other});
      return;
    }
    s = R.preview(s, a);
  }
  resolve(m);
  for (let id = 1; id < s.units.length && !s.out; id++) {
    if (id !== m.source && s.units[id].hp) resolve(R.forecast(s, id));
  }
  s.turn++;
  s.left--;
  s.stolen = m.source || -1;
  if (!s.out && !s.left) s.out = 'time';
  return s;
}

// 変更案の最短は変更案の初期盤面から探索。通常版で先に到達した局面に限定しない。
function shortest(level) {
  let layer = [R.start(level)];
  while (layer.length) {
    const next = new Map();
    for (const s of layer) for (const m of R.moves(s)) {
      const t = trial(s, m, []);
      if (t.out === 'win') return t.turn;
      if (!t.out) next.set(JSON.stringify(t), t);
    }
    layer = [...next.values()];
  }
  return null;
}

// 差の母数は通常版で到達できる未決着局面からの全入力。毎回同じ手の直前から分岐。
// 変更案の経路ではその局面に着けない場合も数える。最短の比較とは分ける。
const transitions = {};
function compare(l) {
  const row = {面:l.id, 通常:null, 変更案:shortest(l), 局面:0, 入力:0, 差のある局面:0,
    結果差:0, 決着差:0, 盤端:0, 封晶:0, 駒:0, 主が被弾:0, リラが被弾:0, 奥が被弾:0};
  let layer = [R.start(l)];
  while (layer.length) {
    const next = new Map();
    for (const s of layer) {
      row.局面++;
      const before = row.結果差;
      for (const m of R.moves(s)) {
        row.入力++;
        const a = R.play(s, m.source, m.d, false).s;
        const hits = [], b = trial(s, m, hits);
        if (!hits.length) assert.deepEqual(a, b);
        else {
          assert.notDeepEqual(a, b);
          row.結果差++;
          if (a.out !== b.out) {
            row.決着差++;
            const key = (a.out || '未決着') + '→' + (b.out || '未決着');
            transitions[key] = (transitions[key] || 0) + 1;
          }
          for (const h of hits) {
            row[h.block]++;
            row[h.target ? '主が被弾' : 'リラが被弾']++;
            if (h.other) row.奥が被弾++;
          }
        }
        if (a.out === 'win') row.通常 ??= a.turn;
        if (!a.out) next.set(JSON.stringify(a), a);
      }
      if (row.結果差 !== before) row.差のある局面++;
    }
    layer = [...next.values()];
  }
  return row;
}

assert.equal(levels.length, 12);
const rows = levels.map(compare);
const total = {面:'計'};
for (const key of Object.keys(rows[0]).slice(1)) total[key] = rows.reduce((n,r) => n+r[key], 0);
console.table([...rows, total]);
console.log('通常・変更案は最短手数。盤端以降は追加の1点の発生回数。', both ? '両方に適用' : '手前のみ');
console.log('決着差', transitions);
assert.deepEqual([total.局面,total.入力], [19182,180233]);
assert(rows.every(r => r.通常 && r.通常 === r.変更案));
assert(total.結果差 > 0);
