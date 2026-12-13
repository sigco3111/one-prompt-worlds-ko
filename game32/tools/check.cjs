// 配置の答えを含む検証用データ。3桁は順に中心の x、y、時計回りの回転数。
'use strict';
const solutions = [
  '121 210 331 532 320 011',
  '220 363 020 430 110 513 150 040 300 202',
  '741 620 473 563 452 053 521 321 313 - 212 033 261',
  '450 583 641 151 300 420 513 212 763 - 030 342 720 - 221 - 673 382'
].map(row => row.split(' ').map(p => p === '-' ? null : {x:+p[0], y:+p[1], r:+p[2]}));
module.exports = solutions;

if (require.main !== module) return;
const T = require('../town.js');
const assert = require('node:assert/strict');

// 単純方針は全ピースを順番に検討し、接続軒数、次に強化数の多い場所へ。
// 同点なら x → y → 回転数の小さい順。置き直しや空地の予約はしない。
function greedy(s,g,i) {
  let choice = null, best = -1;
  for (const {x,y} of T.levels[s.level].tiles) for (let r=0; r<4; r++) {
    const p = {x,y,r};
    if (T.check(s,g,i,p)) continue;
    const view = T.graph(s,i,p), score = 100*view.connected + view.buffs;
    if (score>best) { best=score; choice=p; }
  }
  return choice;
}

function run(level, simple=false, dt=.05, stagger=false) {
  const l=T.levels[level];
  let s=T.create(level), g=T.graph(s);
  assert.equal(s.poses.length, solutions[level].length);
  for (let i=0; i<l.shapes.length; i++) {
    const p=simple ? greedy(s,g,i) : solutions[level][i];
    if (!p) continue;
    assert.equal(T.check(s,g,i,p),'');
    g=T.put(s,i,p);
    if (stagger) {
      // 設置間隔を空け、飛行中の状態を含む保存・復元を繰り返す。
      for (let j=0; j<4/dt; j++) T.step(s,g,dt);
      s=JSON.parse(JSON.stringify(s));
      g=T.rebuild(s);
    }
  }
  for (let j=0; j<90/dt && !g.clear; j++) T.step(s,g,dt);
  if (!simple) {
    assert(g.clear && g.gold && g.connected===l.houses.length, l.name);
    for (const h of l.houses) assert.equal(s.units[h.id].count, l.quota);
    if (level>0) assert(g.edges.some(([a,b])=>T.dist(a,b)===3 && Math.max(a.range,b.range)===3));
    if (level>=2) {
      const bees=g.nodes.filter(n=>n.t==='h');
      assert(bees.some(n=>n.ok) && bees.some(n=>!n.ok));
      for (const n of bees) assert.equal(n.ok, n.near.some(m=>m.t==='f'));
    }
    const i=l.houses.find(h=>h.piece>=0).piece;
    assert(!T.put(s,i,null).clear);
    g=T.undo(s);
    assert(g.gold);
  }
  return [l.name, simple?'順置き':'探索解', s.poses.filter(Boolean).length,
    g.nodes.filter(n=>T.home(n.t)).length, g.connected, g.served, g.buffs, g.gold, s.time.toFixed(2)];
}

// 第1島の最初のピースのみで、湧き水、焼成、発送、未達荷物の差し戻しを確認。
for (const boost of [false,true]) {
  const s=T.create(0), p=boost?{x:0,y:2,r:3}:{x:1,y:2,r:1};
  assert(T.check(s,T.graph(s),0,{x:0,y:0,r:0}));
  assert(T.check(s,T.graph(s),0,{x:2,y:2,r:0}));
  assert.equal(T.check(s,T.graph(s),0,p),'');
  let g=T.put(s,0,p);
  const events={};
  for (let j=0; j<240; j++) {
    T.step(s,g,.05, name=>{events[name]??=s.time;});
    if (s.flights.some(f=>f.t==='b')) break;
  }
  assert(Math.abs(events.harvest-(boost?2.6:5.2))<.051);
  assert(events.harvest<events.arrive && events.arrive<events.bake);
  assert.equal(s.flights.filter(f=>f.t==='b').length,1);
  g=T.put(s,0,null);
  assert.equal(s.flights.length,0);
  assert.equal(s.units['0-0'].stock,1);
  g=T.undo(s);
  for (let j=0; j<40; j++) T.step(s,g,.05);
  assert.equal(s.total,1);
}

console.log('島・方針・設置数・配置家・接続家・達成家・強化数・金・経過秒');
for (const level of solutions.keys()) {
  console.log(...run(level,true));
  console.log(...run(level));
  run(level,false,1/60,true);
  run(level,false,.1);
}
