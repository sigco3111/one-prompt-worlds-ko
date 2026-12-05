// 記録係（tools/recorder.js）が残した呼び出しの記録を、node の flow.js で再生し、
// ブラウザでの状態と一つずつ比べる。
//   node beyond3/tools/replay_check.js 記録.json
'use strict';
const fs = require('fs');
const F = require('../js/flow.js');
// Phase 3：新しいゲームは F.newGame（乱数の種と荒海）から再生する。積み荷は光を放った直後（舟が進む前）に開く

const log = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
let G = null, lastAdv = null, lastEv = null, n = 0;
const hooks = {};
for (const e of log) {
  if (e.f === 'newGame') {
    G = F.create(hooks); F.newGame(G, e.a[0], e.a[1]);
  } else if (e.f === 'beginNight') {
    G = F.create(hooks); G.S = JSON.parse(e.pre); F.beginNight(G);
  } else if (e.f === 'restore') {
    G = F.create(hooks); F.restore(G, e.pre);
  } else if (e.f === 'afterAdvance') {
    F.afterAdvance(G, lastAdv);
  } else {
    const r = F[e.f].apply(null, [G].concat(e.a));
    if (e.f === 'fire') lastEv = r;
    if (e.f === 'advance') lastAdv = r;
  }
  n++;
  const s = JSON.stringify(G.S);
  if (s !== e.s || G.phase !== e.ph) {
    console.log(`NG: ${n} 番目の呼び出し ${e.f}(${JSON.stringify(e.a)}) のあとで一致しない`);
    console.log('ブラウザ: ' + e.ph + ' ' + e.s.slice(0, 400));
    console.log('再生    : ' + G.phase + ' ' + s.slice(0, 400));
    process.exit(1);
  }
  // 鏡の回転の予約（Phase 3F-2。古い記録には fl が無い）
  if (e.fl != null && JSON.stringify(G.flips || []) !== e.fl) {
    console.log(`NG: ${n} 番目 ${e.f} の鏡の回転の予約が一致しない ${JSON.stringify(G.flips)} / ${e.fl}`); process.exit(1);
  }
  if (e.held != null && JSON.stringify(G.shop ? G.shop.held : null) !== e.held) {
    console.log(`NG: ${n} 番目 ${e.f} の工房の持ち物が一致しない`); process.exit(1);
  }
}
const counts = {};
for (const e of log) counts[e.f] = (counts[e.f] || 0) + 1;
console.log(`一致：${n} 回の呼び出しをすべて再生し、毎回の状態がブラウザと同じだった`);
console.log('内訳: ' + JSON.stringify(counts));
