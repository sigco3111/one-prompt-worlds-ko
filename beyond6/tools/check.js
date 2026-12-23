/* 開発用。node beyond6/tools/check.js で再検証する。出力には攻略情報を含む。 */
'use strict';
const assert = require('node:assert/strict');
const R = require('../rules.js');
const levels = require('../levels.js');
const {search} = require('./search.js');

function board(cat, enemies, walls = [], limit = 4) {
  return R.start({cat, enemies, walls, limit});
}

function checkBoard(s) {
  const used = new Set(s.walls);
  s.units.forEach((u, i) => {
    assert.equal(u.id, i);
    assert(u.hp >= 0 && u.hp <= u.max);
    if (!u.hp) return;
    assert(u.p >= 0 && u.p < 25 && !used.has(u.p), '駒の位置が盤外・壁・重複');
    used.add(u.p);
    assert.equal(R.at(s, u.p), u);
  });
}

// 記録ありとなしを照合。各演出の直前の盤面から予告を引き直して順番と命中先を確かめる。
let checks = 0;
function checkTurn(s, source, d) {
  const before = structuredClone(s);
  checkBoard(s);
  const action = R.moves(s).find(m => m.source === source && m.d === d);
  assert(action, '非合法手');
  const result = R.play(s, source, d);
  const {events, s: next} = result;
  assert.deepEqual(R.preview(s,action),events[0].after,'リラの操作直後の予告と実行');
  assert.deepEqual(R.play(s, source, d, false), {s: next, events: []});
  let prev = s, j = 0, cross = s.cross;
  for (const {id} of s.units) {
    if (prev.out) break;
    if (!prev.units[id].hp || (id && id === source)) continue;
    const {after, ...actual} = events[j++];
    assert.deepEqual(actual, id ? R.forecast(prev, id) : action);
    assert.deepEqual(after.memory, s.memory, '敵の行動中に記憶を更新しない');
    assert.notEqual(actual.kind, 'echo', 'こだまは具体的な技として解決する');
    checkBoard(after);
    for (const h of actual.hits) {
      assert.equal(after.units[h.id].hp, prev.units[h.id].hp - h.damage);
      const friendly = !!(id && h.id && id !== h.id && h.damage);
      assert.equal(R.friendly(actual,h), friendly);
      if (friendly && h.id === R.king(s).id) cross++;
    }
    assert.equal(after.cross, cross);
    prev = after;
  }
  assert.equal(j, events.length);
  assert.deepEqual(s, before, '一手戻し用の元盤面が変更された');
  assert.deepEqual(next, {...prev, turn: s.turn + 1, left: s.left - 1,
    ...(s.memory ? {memory: source ? [action.kind, d] : ['king', 4]} : {}),
    stolen: source || -1, out: prev.out || (s.left === 1 ? 'time' : '')});
  if (next.out) assert.deepEqual(R.moves(next), []);
  checks++;
  return result;
}

// 実際の面とは独立した回帰用の局面。跳ね針の期待値は step を使わず座標から求める。
for (let p = 0; p < 25; p++) {
  const x = p % 5, y = Math.floor(p / 5);
  [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy], d) => {
    const a = x + dx, b = y + dy;
    assert.equal(R.step(p, d), a < 0 || a > 4 || b < 0 || b > 4 ? -1 : a + b * 5);
    const tx = a + dx, ty = b + dy;
    const cells = tx < 0 || tx > 4 || ty < 0 || ty > 4 ? [] : [tx + 5 * ty];
    // リラと兎を入れ替え、同じ場所からの合法手、予告、空振りを調べる。
    const spare = [0,4,20,24].filter(q => q !== p && !cells.includes(q));
    const start = (cat, rabbit, walls) => board(cat, [['jump',rabbit,String(d)], ['king',spare[1]]], walls);
    const borrowed = walls => R.moves(start(p,spare[0],walls)).find(m => m.source === 1 && m.d === d);
    const enemy = walls => R.forecast(start(spare[0],p,walls),1);
    assert.deepEqual(enemy().cells, cells);
    assert.deepEqual(enemy().hits, []);
    if (!cells.length) {
      assert.equal(borrowed(), undefined);
      return;
    }
    const middle = [a + 5 * b];
    assert.deepEqual(borrowed().cells, cells);
    assert.deepEqual(borrowed(middle).cells, cells);
    assert.deepEqual(enemy(middle).cells, cells);
    assert.equal(borrowed(cells), undefined);
    assert.deepEqual(enemy(cells).cells, []);
  });
}
{
  const s = board(12, [['push',17,'0'], ['gun',4,'2'], ['king',13,'',2]]);
  assert.deepEqual(R.forecast(s, 2).cells, [9,14,19,24]);
  const a = checkTurn(s, 1, 1);
  assert.deepEqual(a.events.map(e => e.actor), [0,2]);
  assert.deepEqual(a.events[0].hits, [{id:3,p:13,to:14,damage:1}]);
  assert.deepEqual(a.events[1].cells, [9,14]);
  assert.deepEqual([a.s.out, a.s.cross, a.s.units[0].hp], ['win',1,2]);
  const b = checkTurn(s, 2, 1);
  assert.deepEqual(b.events.map(e => e.actor), [0,1,3]);
  assert.deepEqual([b.s.units[0].p, b.s.units[0].hp, R.king(b.s).hp], [7,1,1]);
  assert(checkTurn(s, 0, 0).events.every(e => !e.hits.length));
}
{
  // 右の射手が撃つ前に、左の射手が盾兵を倒す。弾は空いたマスを通る。
  const s = board(12, [['gun',10,'1'], ['push',11,'1'], ['gun',14,'3'], ['king',24]]);
  const {events} = checkTurn(s, 0, 0);
  assert.deepEqual(events.map(e => e.actor), [0,1,3,4]);
  assert.deepEqual(events[2].cells, [13,12,11,10]);
  assert.equal(events[2].hits[0].id, 1);
}
{
  const s = board(12, [['gun',10,'1'], ['king',14]], [7,11,13]);
  assert.deepEqual(R.forecast(s, 1).cells, []);
  assert.deepEqual(R.moves(s).map(m => [m.source,m.d]), [[0,2],[1,2],[2,4]]);
  assert.throws(() => R.play(s, 0, 3));
  assert.throws(() => R.play(s, 1, 1));
  assert.throws(() => R.play(board(12, [['king',13]]), 0, 1));
  // 突きの押し出し先が盤外、壁、別の駒ならダメージだけ発生。
  for (const fixture of [
    board(13, [['push',0,'1'], ['king',14,'',3]]),
    board(12, [['push',0,'1'], ['king',13,'',3]], [14]),
    board(12, [['push',0,'1'], ['king',13,'',3], ['gun',14,'0']])
  ]) {
    const first = checkTurn(fixture, 1, 1).events[0].after;
    assert.deepEqual([R.king(first).hp, R.king(first).p], [2, R.king(fixture).p]);
  }
}
{
  // 空撃ちで止めても方角は進む。同じ兵は次の一手だけ盗めない。
  const s = board(12, [['gun',10,'10'], ['king',24]]);
  const a = checkTurn(s, 1, 0).s;
  assert.equal(a.units[0].hp, 2);
  assert.equal(R.forecast(a, 1).d, 0);
  assert.throws(() => R.play(a, 1, 0));
  const b = checkTurn(a, 0, 0).s;
  assert(R.moves(b).some(m => m.source === 1));
  assert.equal(R.forecast(b, 1).d, 1);
}
{
  // 砲兵を入れ替えると銃口の位置だけが変わる。敵の入れ替えも両者が動く。
  const s = board(12, [['swap',22,'0'], ['gun',14,'3'], ['king',10,'',2]]);
  const a = checkTurn(s, 1, 1);
  assert.deepEqual(a.s.units.map(u => u.p), [14,22,12,10]);
  assert.deepEqual([a.events[1].from, a.events[1].d, a.s.cross], [12,3,1]);
  assert.deepEqual(checkTurn(s, 2, 0).s.units.map(u => u.p), [22,12,14,10]);
}
{
  const s = board(22, [['hook',20,'1'], ['gun',15,'1'], ['king',2,'',3]]);
  const a = checkTurn(s, 1, 0);
  assert.deepEqual(a.events[0].hits, [{id:3,p:2,to:17,damage:0}]);
  assert.deepEqual([R.king(a.s).hp, a.s.cross, a.s.units[0].hp], [2,1,1]);
  assert.equal(checkTurn(s, 2, 0).s.units[0].p, 21);
  const wall = board(22, [['hook',20,'1'], ['king',2]], [12]);
  assert.deepEqual(checkTurn(wall, 1, 0).events[0].cells, [17]);
}
{
  const s = board(12, [['push',7,'2'], ['hook',13,'3'], ['gun',17,'0'], ['swap',11,'1'], ['king',24]]);
  const {s: next, events} = checkTurn(s, 5, 4);
  assert.equal(events.length, 1);
  assert.deepEqual(next.units.map(u => u.hp), [2,0,0,0,0,1]);
  assert(R.moves(next).every(m => m.source === 0));
}
{
  // 最後の一手の撃破は手数切れより優先。決着後の敵は動かない。
  const win = checkTurn(board(12, [['gun',10,'1'], ['king',13]], [], 1), 2, 4);
  assert.deepEqual([win.s.out, win.events.length, win.s.units[0].hp], ['win',1,2]);
  const lose = checkTurn(board(12, [['gun',10,'1'], ['gun',14,'3'], ['gun',4,'2'], ['king',24]], [], 1), 4, 4);
  assert.deepEqual([lose.s.out, lose.events.length, lose.s.units[0].hp], ['ko',3,0]);
  const time = checkTurn(board(12, [['king',24]], [], 1), 0, 0).s;
  assert.equal(time.out, 'time');
  assert.throws(() => R.play(time, 0, 1));
}
console.log('既存の独立局面', checks, '手。一歩と跳ね針は各25マス×4方向を通過');

// 跳ね針は途中の駒を攻撃せず、隣や3マス先にも当たらない。
{
  const s = board(10, [['jump',4,'0'], ['gun',11,'0'], ['king',13]]);
  const {events} = checkTurn(s,1,1);
  assert.deepEqual([events[0].cells,events[0].hits], [[12],[]]);
  assert.deepEqual(events.map(e => e.actor), [0,2,3]);
  assert.deepEqual(events[1].cells, [6,1]); // 飛び越した魔女はその場で行動する
}
{
  const s = board(10, [['jump',11,'0'], ['king',12]], [], 1);
  const {s:next,events} = checkTurn(s,1,1);
  assert.deepEqual(events[0].hits, [{id:2,p:12,to:12,damage:1}]);
  assert.deepEqual([next.out,next.cross,next.units[1].hp,events.length], ['win',0,1,1]);
  // 提供者が着地点にいれば自身にも命中。ほかの月兎は行動できる。
  const self = checkTurn(board(10,[['jump',12,'0'],['jump',14,'3'],['king',24]],[11]),1,1);
  assert.deepEqual(self.events.map(e => e.actor), [0,2,3]);
  assert.deepEqual([self.s.units[1].hp,self.events[1].cells,self.events[1].hits], [0,[12],[]]);
}
{
  // 空振りでも提供者は休み、鍵のついた次の手でリラを撃つ。歩いた後は解錠。
  const s = board(7, [['jump',10,'1'], ['king',24]], [11]);
  const a = checkTurn(s,1,1);
  assert.deepEqual([a.events[0].hits,a.events.map(e => e.actor),a.s.stolen], [[],[0,2],1]);
  assert.throws(() => R.play(a.s,1,0));
  const b = checkTurn(a.s,0,2);
  assert.deepEqual(b.events[1].hits, [{id:0,p:12,to:12,damage:1}]);
  assert.equal(b.s.units[0].hp,1);
  assert(R.moves(b.s).some(m => m.source === 1));
  // 着地点が封晶または盤外のとき、敵は方向を変えず不発。
  for (const d of ['1','3']) {
    const miss = checkTurn(board(7,[['jump',10,d],['king',24]],[12]),0,0).events[1];
    assert.deepEqual([miss.d,miss.cells,miss.hits], [+d,[],[]]);
  }
}
{
  // リラのいるマスを飛び越して主を倒す。同士討ちは主への1回だけ。
  const a = checkTurn(board(6,[['jump',10,'1'],['king',12]],[],1),0,2);
  assert.deepEqual([a.s.out,a.s.cross,a.s.units[0].hp], ['win',1,2]);
  // 鏡渡りの直後に発動位置だけを取り直す。元の着地点はリラ、交換後は主。
  const s = board(12,[['swap',0,'0'],['jump',14,'3'],['king',10,'',2]]);
  assert.deepEqual(R.forecast(s,2).cells,[12]);
  const b = checkTurn(s,1,1);
  const jump = b.events[1];
  assert.deepEqual([jump.from,jump.d,jump.cells,b.s.cross],[12,3,[10],1]);
  // 別の敵が倒れた場合はその後の行動なし、主への同士討ちにも数えない。
  const c = checkTurn(board(5,[['jump',10,'1'],['gun',12,'1'],['king',24]]),0,0);
  assert.deepEqual([c.events.map(e => e.actor),c.s.units[2].hp,c.s.cross],[[0,1,3],0,0]);
}
console.log('跳ね針の独立局面を含む確認', checks, '手');

// 四方跳ねの全起点で、盤内の着地候補に置く封晶の組み合わせを総当たりする。
// 途中の全マスを塞いでも予告と借りる手の着地先は同じ。方向別に発動する手はない。
let patterns = 0;
for (let p = 0; p < 25; p++) {
  const x = p % 5, y = Math.floor(p / 5);
  const around = distance => [[x,y-distance],[x+distance,y],[x,y+distance],[x-distance,y]]
    .filter(([a,b]) => 0<=a && a<5 && 0<=b && b<5).map(([a,b]) => a+5*b);
  const middle = around(1), ends = around(2);
  const spare = [0,4,20,24].find(q => q!==p && !middle.includes(q) && !ends.includes(q));
  for (let mask = 0; mask < (1 << ends.length); mask++) {
    const blocked = ends.filter((_,i) => mask & (1 << i));
    const walls = middle.concat(blocked), cells = ends.filter(q => !blocked.includes(q));
    const enemy = board(spare,[['crown',p]],walls), me = board(p,[['crown',spare]],walls);
    const a = R.forecast(enemy,1);
    assert.deepEqual([a.d,a.cells,a.hits],[4,cells,[]]);
    const borrowed = R.moves(me).filter(m=>m.source===1);
    assert.deepEqual(borrowed.map(m=>[m.d,m.cells,m.hits]),cells.length ? [[4,cells,[]]] : []);
    patterns++;
  }
}
{
  // 借りた四方跳ねは主を含む四体に一斉に命中。隣の敵は飛び越えた後も動ける。
  const s = board(12,[['push',2,'0'],['jump',14,'3'],['hook',22,'0'],['gun',11,'0'],['crown',10,'',2]]);
  const a = checkTurn(s,5,4);
  assert.deepEqual(a.events.map(e=>e.actor),[0,4]);
  assert.deepEqual(a.events[0].hits.map(h=>h.id),[1,2,3,5]);
  assert.deepEqual(a.s.units.map(u=>u.hp),[2,0,0,0,1,1]);
  assert.equal(a.s.cross,0);
  assert.throws(()=>R.play(a.s,5,4));
  assert.throws(()=>R.play(s,5,0));
  // 主の攻撃はリラと敵を同時に巻き込む。仲間への命中だけでは金の印にならない。
  const b = checkTurn(board(1,[['push',14,'1'],['jump',22,'2'],['gun',10,'3'],['crown',12]], [7,11,13,17]),0,1);
  assert.deepEqual(b.events.at(-1).hits.map(h=>h.id),[0,1,2,3]);
  assert.deepEqual(b.s.units.map(u=>u.hp),[1,0,0,0,1]);
  assert.equal(b.s.cross,0);
}
{
  // 空振りで休み、次手は鍵が掛かっていても攻撃する。再び借りて主を倒せる。
  const a = checkTurn(board(1,[['crown',12]]),1,4);
  assert.deepEqual([a.events.length,a.events[0].hits,a.s.stolen],[1,[],1]);
  const b = checkTurn(a.s,0,1);
  assert.deepEqual([b.events[1].hits[0].id,b.s.units[0].hp],[0,1]);
  assert.equal(checkTurn(b.s,1,4).s.out,'win');
  // 着地が全て塞がっていると主の行動も不発。敵の攻撃で主を倒した場合は同士討ち。
  const none = checkTurn(board(0,[['crown',12]],[2,10,14,22]),0,1).events[1];
  assert.deepEqual([none.cells,none.hits],[[],[]]);
  const ff = checkTurn(board(0,[['jump',10,'1'],['crown',12]],[11]),0,1);
  assert.deepEqual([ff.s.out,ff.s.cross,ff.events.length],['win',1,2]);
}
console.log('四方跳ねの起点と封晶', patterns, '通り。独立局面合計', checks, '手');

// 合わせ紋。入口・遠端とも空の可能性があり、遠端が0番マスの場合もある。
{
  const cast = (pair,kind='gun',target=13,walls=[]) =>
    checkTurn(R.start({cat:10,pair,walls,limit:2,
      enemies:[[kind,20,'1'],['push',target,'1'],['king',0]]}),1,1).events[0];
  const a = cast([0,12]);
  assert.deepEqual([a.cells,a.other],[[11,12,13],0]);
  assert.deepEqual(a.hits,[{id:2,p:13,to:13,damage:1},{id:3,p:0,to:0,damage:1,via:true}]);
  assert.deepEqual([a.after.out,a.after.cross],['win',0]);
  assert.deepEqual(cast([12,0]).hits,a.hits);
  for(const f of [cast([12,0],'gun',11),cast([12,0],'gun',13,[12]),cast([11,12]),cast([12,13])]){
    assert.equal(f.other,undefined);
    assert(!f.hits.some(h=>h.via));
  }
  const empty = cast([12,1]);
  assert.equal(empty.other,1);
  assert.deepEqual(empty.hits,[a.hits[0]]);
  for(const kind of ['hook','swap']){
    const b = cast([12,0],kind);
    assert.equal(b.other,undefined);
    assert.deepEqual(b.hits.map(h=>h.damage),[0]);
  }
  assert.equal(cast([11,0],'jump').other,undefined);
  assert.equal(cast([12,0],'jump',13,[11]).hits[0].via,true);
  const s = R.start({cat:22,limit:2,pair:[21,12],enemies:[['gun',10,'1'],['king',0]]});
  const move = checkTurn(s,0,3);
  assert.equal(move.events[0].other,undefined);
  assert.equal(R.forecast(s,1).hits.length,0);
  assert.deepEqual(move.events[1].hits,[{id:0,p:21,to:21,damage:1,via:true}]);
}
{
  // 押す前に移動先の空きを判定し、紋の遠端では押さない。
  const push = (p,extra=[])=>checkTurn(R.start({cat:10,pair:[11,12],limit:2,
    enemies:[['push',20,'1'],...extra,['king',p,'',3]]}),1,1).events[0];
  const free=push(11), blocked=push(11,[['gun',12,'0']]), via=push(12);
  assert.deepEqual(free.hits,[{id:2,p:11,to:12,damage:1}]);
  assert.deepEqual(blocked.hits,[{id:3,p:11,to:11,damage:1},{id:2,p:12,to:12,damage:1,via:true}]);
  assert.deepEqual(via.hits,[{id:2,p:12,to:12,damage:1,via:true}]);
  // 同じ主を狙う槍でも、魔女の射線上に残す手がある。探索で統合してはいけない。
  const level={cat:12,pair:[13,7],limit:1,par:1,enemies:[['push',20,'1'],['gun',9,'3'],['king',7,'',2]]};
  assert.equal(checkTurn(R.start(level),1,0).s.out,'time');
  assert.equal(search(level,{gold:true,filter:(_,m)=>m.source===1}).fast.path,'11');
}
{
  // 主に戻った刃とリラの自傷は同士討ちに含めず、ほかの敵が紋越しに主を打てば数える。
  const s = R.start({cat:0,pair:[11,12],limit:1,enemies:[['king',12]]});
  const own = checkTurn(s,0,1);
  assert.equal(own.events[1].hits[0].via,true);
  assert.deepEqual([own.s.out,own.s.cross],['win',0]);
  const self = checkTurn(R.start({cat:0,pair:[0,1],limit:2,enemies:[['gun',4,'2'],['king',24]]}),1,1);
  assert.deepEqual(self.events[0].hits.at(-1),{id:0,p:0,to:0,damage:1,via:true});
  assert.deepEqual([self.s.units[0].hp,self.s.cross],[1,0]);
  const ff = checkTurn(R.start({cat:24,pair:[11,0],limit:1,enemies:[['gun',10,'1'],['king',0]]}),0,3);
  assert.deepEqual([ff.s.out,ff.s.cross,ff.events[1].other],['win',1,0]);
}
console.log('合わせ紋を含む独立局面合計',checks,'手');

// こだま。封晶で鳥が不発でも、借りたリラの位置で向きを選べる。
{
  const s = board(12,[['echo',0],['gun',21,'0'],['king',24]],[1]);
  const a = checkTurn(s,2,1).s;
  assert.deepEqual(R.forecast(a,1).cells,[]);
  assert.deepEqual(R.moves(a).filter(m=>m.source===1).map(m=>m.d),[0,1,2,3]);
  assert.deepEqual(checkTurn(a,1,1).events[0].cells,[13,14]);
}
{
  // 鏡狐に先に移された鳥。右火球の方向は変わらず、発動位置だけを取り直す。
  const s = board(15,[['swap',2,'02'],['echo',12],['gun',21,'2'],['king',24]]);
  const a = checkTurn(s,3,1).s;
  assert.deepEqual(R.forecast(a,2).cells,[13,14]);
  const b = checkTurn(a,0,0).events[2];
  assert.deepEqual([b.actor,b.kind,b.d,b.from,b.cells],[2,'gun',1,2,[3,4]]);
}
console.log('こだまを含む独立局面合計',checks,'手');

{
  const l = levels.find(l=>l.id==='N12');
  const start = R.start(l);
  assert.deepEqual([start.pair,R.king(start).kind,R.king(start).skin],[[17,18],'king','mio']);
  // 5手の相打ち別解。火球と紋がリラとミオを同時に倒す。
  let s=start,last;
  for(const [source,d] of [[0,0],[0,3],[1,3],[0,2],[0,1]]){
    last=checkTurn(s,source,d);
    s=last.s;
  }
  assert.deepEqual([s.out,s.left,s.cross,s.units[0].hp,R.king(s).hp],['win',0,2,0,0]);
  assert.deepEqual(last.events.at(-1).hits,[{id:0,p:22,to:22,damage:1},{id:4,p:18,to:18,damage:1,via:true}]);
  assert(s.turn>l.par);
}
{
  // N14。空振りが記憶され、歩いた手の敵番には前の火球が発動する。
  const s = R.start(levels.find(l=>l.id==='N14'));
  assert.deepEqual(s.memory,['king',4]);
  assert.equal(R.isLord(s.units[1]),false);
  assert.deepEqual(R.moves(s).filter(m=>m.source===1).map(m=>[m.kind,m.d]),[['king',4]]);
  const a = checkTurn(s,2,1);
  assert.deepEqual(a.events[0].hits,[]);
  assert.equal(a.events[1].kind,'king');
  assert.deepEqual(a.s.memory,['gun',1]);
  const b = checkTurn(a.s,0,1);
  assert.deepEqual([b.events[1].kind,b.events[1].d,b.s.memory,b.s.cross,b.s.out],['gun',1,['king',4],2,'win']);
  // 鳥から借りると反転でき、鳥は一手休む。次の手は鍵付きでも左を向き、盤外で不発。
  const c = checkTurn(a.s,1,3);
  assert(!c.events.some(e=>e.actor===1));
  assert.deepEqual(c.s.memory,['gun',3]);
  assert(!R.moves(c.s).some(m=>m.source===1));
  const echo = checkTurn(c.s,0,3).events[1];
  assert.deepEqual([echo.actor,echo.kind,echo.d,echo.cells],[1,'gun',3,[]]);
}
{
  // N16。上下左右の空振りを同じ手にまとめると唯一の金の列が消える。
  const level = levels.find(l=>l.id==='N16'), s = R.start(level);
  const up = checkTurn(s,3,0).s, left = checkTurn(s,3,3).s;
  assert.deepEqual({...up,memory:['gun',3]},left);
  assert.deepEqual(up.memory,['gun',0]);
  const first = d=>search(level,{filter:(s,m)=>s.turn>0||m.source===3&&m.d===d}).fast;
  assert.equal(first(0),undefined);
  assert.equal(first(3).path,'33234432');
  // 糸の持ち主が同じ手で退場しても、鳥は次に糸引きを返す。
  const second = checkTurn(left,2,3).s;
  assert.deepEqual([second.units[2].hp, second.memory],[0,['hook',3]]);
  const reply = checkTurn(second,4,4).events[1];
  assert.deepEqual([reply.kind,reply.d,reply.hits[0].to],['hook',3,23]);
}
{
  // N18。主の技が鏡渡り・槍突きに変わっても、判定と同士討ちの対象はシラベ。
  let s = R.start(levels.find(l=>l.id==='N18'));
  assert.deepEqual([R.king(s).kind,R.king(s).skin,R.king(s).id],['echo','shirabe',4]);
  s=checkTurn(s,0,0).s;
  s=checkTurn(s,3,3).s;
  s=checkTurn(s,0,2).s;
  assert.deepEqual([R.king(s).p,s.units[2].p,s.memory],[21,24,['king',4]]);
  s=checkTurn(s,1,2).s;
  assert.deepEqual([R.king(s).hp,s.cross,s.memory],[2,1,['push',2]]);
  const last=checkTurn(s,4,2);
  assert.equal(last.events[0].kind,'push');
  assert.deepEqual([last.s.out,R.king(last.s).hp,last.s.cross],['win',0,2]);
}

// 助けの札は盤外。旧面の5番を奪うと従来どおり休み、札を借りても敵は休まない。
{
  const l=levels.find(l=>l.id==='N20'), s=R.start(l);
  assert.throws(()=>R.start({...l,loan:'gun'}));
  assert.throws(()=>R.start({...l,enemies:l.enemies.slice(1)}));
  assert.throws(()=>R.start({...l,enemies:l.enemies.slice().reverse()}));
  const a=checkTurn(s,5,4);
  assert.deepEqual(a.events.map(e=>e.actor),[0,1,2,3]);
  assert.deepEqual(a.events.map(e=>R.king(e.after).hp),[3,2,1,0]);
  assert.deepEqual([a.events[0].source,a.events[0].from,a.s.out,a.s.cross],[5,21,'win',3]);
  const rabbit=checkTurn(s,2,0);
  assert.deepEqual(rabbit.events.map(e=>e.actor),[0,1,3,4]);
  assert.equal(R.king(rabbit.s).hp,1);
}
{
  // 同じ技でも、こだま鳥と助けの札では休みと鍵が変わる。
  const s=R.start(levels.find(l=>l.id==='N22')), step=checkTurn(s,2,1).s;
  assert.deepEqual(step.memory,['gun',1]);
  const bell=checkTurn(step,5,0), bird=checkTurn(step,1,0);
  assert.deepEqual(bell.events.map(e=>e.actor),[0,1,4]);
  assert.deepEqual(bird.events.map(e=>e.actor),[0,4]);
  assert.deepEqual({...bell.s,stolen:1},bird.s);
  assert.deepEqual(bell.s.memory,['gun',0]);
  for(const [state,locked,free] of [[bird.s,1,5],[bell.s,5,1]]){
    assert.equal(state.stolen,locked);
    assert.throws(()=>R.play(state,locked,0));
    const own=checkTurn(state,free,0).s, other=checkTurn(state,0,1).s;
    assert.deepEqual([own.out,own.cross,other.out,other.cross],['win',0,'win',1]);
  }
  // 鳥が消えた後も、札のこだまは前の手の記憶を使える。
  const sample=R.start({cat:12,loan:'echo',limit:3,
    enemies:[['echo',2],['gun',0,'1'],['push',20,'1'],['king',24,'',2]]});
  const alone=checkTurn(sample,2,0).s;
  assert.equal(alone.units[1].hp,0);
  assert.equal(checkTurn(alone,5,1).events[0].kind,'gun');
}
{
  let s=R.start(levels.at(-1));
  for(const [i,d] of [[2,3],[4,0],[5,4]])s=checkTurn(s,i,d).s;
  assert.deepEqual([s.memory,s.stolen,s.cross,s.units[0].hp],[['crown',4],5,2,1]);
  assert.throws(()=>R.play(s,5,4));
  assert.equal(checkTurn(s,4,4).events[0].kind,'crown');
  const {s:next,events}=checkTurn(s,3,0), last=events.at(-1);
  assert.deepEqual([last.kind,last.actor,last.from,last.cells],['crown',4,0,[2,10]]);
  assert.deepEqual(last.hits,[{id:4,p:0,to:0,damage:1,via:true}]);
  assert.deepEqual([R.king(next).hp,next.cross,next.memory],[1,2,['gun',0]]);
  for(const [i,ff] of [[4,2],[2,3]]){
    const win=checkTurn(next,i,0).s;
    assert.deepEqual([win.out,win.left,win.cross],['win',0,ff]);
  }
}

// 最短解の発見後も上限まで進め、失敗に向かう途中でも手を選べることを調べる。
// 各手数内で生存駒の位置・体力・直前の影の持ち主・こだまの記憶が一致すれば合法手は同じ。
function checkReachable(initial) {
  let states = [initial], count = 0;
  while (states.length) {
    const pool = new Map();
    for (const s of states) {
      checkBoard(s);
      count++;
      const all = R.moves(s);
      assert(all.length, '未決着で合法手がない ' + JSON.stringify(s));
      if (s.left === 1) continue;
      for (const m of all) {
        const next = R.play(s, m.source, m.d, false).s;
        if (next.out) continue;
        const key = next.units.map(u => u.hp ? u.p + u.hp * 26 : 0).concat(next.stolen,next.memory||[]).join('.');
        pool.set(key, next);
      }
    }
    states = [...pool.values()];
  }
  return count;
}

const independent=checks;
function inspectBoards(levels,old) {
  const paths = [], before=checks;
  assert.equal(new Set(levels.map(l=>l.id)).size, levels.length);
  const chapters = old ? [
    'O01 O02 O03 N04 N05 N06', 'O04 O05 N09 N10 O06 N12',
    'O07 N14 O08 N16 O09 N18', 'O10 N20 O11 N22 O12 N24'
  ] : [
    'O01 O02 O03 N04 N05 N06', 'O04 O05 N09 N10 X21 O06 N12',
    'O07 N14 X31 O08 N16 X32 O09 N18', 'O10 N20 X41 O11 X42 N22 X43 O12 N24'
  ];
  assert.deepEqual(levels.map(l=>[l.id,l.chapter]),chapters.flatMap((c,i)=>c.split(' ').map(id=>[id,i+1])));
  assert.deepEqual(levels.filter(l=>l.pair).map(l=>l.id),old?
    ['N09','N10','N12','N20','N22','N24']:['N09','N10','X21','N12','N20','X42','N22','X43','N24']);
  assert.deepEqual(levels.filter(l=>l.boss).map(l=>[l.id,l.boss]),[['N12','mio'],['N18','shirabe'],['N24','moon']]);
  assert.deepEqual(levels.filter(l=>l.enemies.some(([k])=>k==='echo')).map(l=>l.id),old?
    ['N14','N16','N18','N22','N24']:['N14','X31','N16','X32','N18','N22','X43','N24']);
  assert.deepEqual(levels.filter(l=>l.loan).map(l=>[l.id,l.loan]),old?
    [['N20','crown'],['N22','echo'],['N24','crown']]:
    [['N20','crown'],['X42','crown'],['N22','echo'],['X43','echo'],['N24','crown']]);
  for (const [i, l] of levels.entries()) {
    assert(/^[ONX]\d{2}$/.test(l.id) && l.name && l.scene && l.note, l.id);
    assert(Number.isInteger(l.par) && Number.isInteger(l.limit) && 1<=l.par && l.par<=l.limit && l.limit<=7);
    const slots=[l.cat,...l.walls,...l.enemies.map(e=>e[1])];
    if(l.pair){
      assert.equal(l.pair.length,2);
      assert.equal(new Set(l.pair).size,2);
      assert(l.pair.every(p=>Number.isInteger(p)&&p>=0&&p<25&&!l.walls.includes(p)));
      // 紋を無効化しても届くのは改訂前の N10 のみ。いずれも金は取れない。
      const plain={...l,pair:null};
      assert.equal(search(plain).fast?.steps,old && l.id==='N10'?4:undefined);
      assert.equal(search(plain,{gold:true}).fast,undefined);
    }
    assert(slots.every(p=>Number.isInteger(p) && p>=0 && p<25));
    assert.equal(new Set(slots).size,slots.length);
    const initial = R.start(l);
    assert(l.enemies.length<=5 && R.isLord(initial.units.at(-1)));
    if(l.loan){
      assert.equal(initial.units.length,5);
      assert.equal(R.king(initial).id,4);
      assert.deepEqual(R.provider(initial,5),{id:5,kind:l.loan,loan:true});
      assert.equal(R.isLord(R.provider(initial,5)),false);
    }else assert.equal(R.provider(initial,5),initial.units[5]);
    for (const [j,[k,,pattern,hp=1]] of l.enemies.entries()) {
      const lord=R.isLord(initial.units[j+1]);
      assert(R.info[k] && k!=='cat' && lord===(j===l.enemies.length-1));
      assert(Number.isInteger(hp) && (lord ? hp>0 : hp===1));
      assert(R.isFour(k)||k==='echo' ? pattern==='' : /^[0-3]{1,2}$/.test(pattern));
    }
    for (const m of R.moves(initial)) checkTurn(initial, m.source, m.d);
    const {fast} = search(l);
    const gold = search(l,{gold:true}).fast;
    for(const sol of [fast,gold]){
      assert(sol, l.id+' で通常または金の解が見つからない');
      let s = initial;
      for (let k = 0; k < sol.path.length; k += 2) s = checkTurn(s, +sol.path[k], +sol.path[k + 1]).s;
      assert.deepEqual([s.out, s.turn, s.cross, s.units[0].hp], ['win',sol.steps,sol.ff,sol.hp]);
    }
    assert.equal(fast.steps,l.par);
    assert(gold.ff>0 && gold.steps<=l.par);
    assert.deepEqual(initial, R.start(l));
    paths.push({面:i + 1, ID:l.id, 名称:l.name, 最短手数:fast.steps, 上限:l.limit, 最短:fast.path,
      金:gold.path, 同士討ち:gold.ff, 残り体力:gold.hp, 未決着盤面:checkReachable(initial)});
  }
  console.table(paths);
  const total=paths.reduce((sum,p)=>sum+p.最短手数,0);
  assert.equal(total,old?76:100);
  console.log('全'+paths.length+'面で金、最短合計', total, '手');
  console.log('初手全候補・探索解の再生を含む確認合計', checks-before+independent, '手');
  console.log('未決着盤面', paths.reduce((sum, p) => sum + p.未決着盤面, 0), '件に行動不能なし');
}
inspectBoards(require('./design/v120/levels110.js'),true);
inspectBoards(levels,false);

// 各方針は同じ合法手一覧と今の予告から判断する。探索結果も次のターンの敵の行動も見ない。
// 次手は、敵を動かさずに隊長へ直接ダメージを与えられる技の数だけ数える。
const strikes = s => R.moves(s).filter(m => direct(s, m)).length;
const direct = (s, m) => m.hits.some(h => h.id === R.king(s).id && h.damage);
const priorities = {
  砲撃: a => [a.m.kind === 'gun', a.direct],
  防御: a => [a.hp, a.intercept],
  直撃: a => [a.direct],
  同士討ち: a => [a.cross],
  布石: a => [a.m.kind === 'cat' && (a.cross > 0 || a.reach > a.current)]
};
function decide(s, rank) {
  const current = strikes(s);
  const options = R.moves(s).map(m => {
    const next = R.play(s, m.source, m.d, false).s;
    const a = {
      m, next, current, reach: strikes(next), hp: next.units[0].hp,
      direct: direct(s, m), cross: next.cross - s.cross,
      intercept: m.source && !!s.units[m.source] && R.forecast(s, m.source).hits.some(h => !h.id && h.damage)
    };
    a.rank = [...rank(a), next.out === 'win', -R.king(next).hp, a.hp, a.reach];
    return a;
  });
  options.sort((a, b) => {
    for (let i = 0; i < a.rank.length; i++) {
      const delta = b.rank[i] - a.rank[i];
      if (delta) return delta;
    }
    return 0; // 最後は初期配置、上右下左の順。
  });
  return options[0];
}
const summary = [];
for (const [name, rank] of Object.entries(priorities)) {
  const t = {方針:name, 勝利:0, 敗北:0, 手切れ:0, 砲撃:0, 移動:0, 直撃:0, 同士討ち:0, 被弾:0, 突破階:[]};
  for (const [i, l] of levels.entries()) {
    let s = R.start(l);
    while (!s.out) {
      const a = decide(s, rank);
      assert(a, (i + 1) + '階で行動不能');
      if (a.m.kind === 'gun') t.砲撃++;
      if (a.m.kind === 'cat') t.移動++;
      if (a.direct) t.直撃++;
      s = a.next;
    }
    if (s.out === 'win') { t.勝利++; t.突破階.push(i + 1); }
    else if (s.out === 'ko') t.敗北++;
    else t.手切れ++;
    t.同士討ち += s.cross;
    t.被弾 += 2 - s.units[0].hp;
  }
  t.突破階 = t.突破階.join(',');
  summary.push(t);
}
console.table(summary);
