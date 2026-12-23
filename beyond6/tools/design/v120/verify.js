// 製品の全30面を旧24面の固定データと改訂・追加8面の設計値に照合する。
// node beyond6/tools/design/v120/verify.js [--trace]
'use strict';
const assert = require('node:assert/strict');
const R = require('../../../rules.js');
const real = require('../../../levels.js');
const base = require('./levels110.js');
const plans = require('./boards.js');
const M = require('../model.js');
const {choices} = require('../castle_moves.js');
const {search, readHint} = require('../../search.js');

const suggest = readHint();
const code = m => '' + m.source + m.d;
const first = list => [...new Set(list.map(w => w.path.slice(0, 2)))].sort();
const noSource = (w, id) => w.path.match(/../g).every(x => +x[0] !== id);
const take = (s, c) => R.play(s, +c[0], +c[1]);
function replay(l, path) {
  let s = R.start(l);
  return path.match(/../g).map(c => {
    const r = take(s, c);
    s = r.s;
    return r;
  });
}
function checkPosition(l) {
  const points = [l.cat, ...l.enemies.map(u => u[1]), ...l.walls];
  assert.equal(new Set(points).size, points.length);
  if (l.pair) {
    assert.equal(new Set(l.pair).size, 2);
    assert.ok(!l.pair.some(p => l.walls.includes(p)));
  }
  assert.ok([...points, ...(l.pair || [])].every(n => Number.isInteger(n) && n >= 0 && n < 25));
  assert.equal(R.king(R.start(l)).id, l.enemies.length);
}
function compare(actual, expected) {
  const {s, events} = actual, b = expected.s;
  assert.deepEqual([s.turn, s.stolen, s.cross, s.out, s.units.map(u => u.hp ? u.p : -1), s.units.map(u => u.hp)],
    [b.t, b.ban, b.cross, b.out, b.p, b.h]);
  if (s.memory) assert.deepEqual(s.memory, b.memory);
  assert.deepEqual(events.map(a => [a.actor,a.kind,a.d,a.from,a.cells,a.other ?? -1,
    a.hits.map(h => [h.id,h.p,h.to,h.damage,!!h.via])]),
    expected.log.map(a => [a.id,a.k,a.d,a.from,a.cells,a.other,
      a.hits.map(h => [h.target,h.q,h.to,h.damage,h.via])]));
}

function solve(l, audit = false) {
  checkPosition(l);
  const cache = new Map(), start = R.start(l), boss = R.king(start).id;
  const stats = {nodes:0, edges:0, actions:0, stuck:0, goldPossible:0};
  function visit(s, model) {
    if (s.out) return s.out !== 'win' ? [] : [{
      path:'', gold:s.turn <= l.par && s.cross > 0, hp:s.units[0].hp, cross:s.cross,
      damage:'', greedy:true, via:false, self:false
    }];
    // 面内で同一の局面だけをまとめる。退場位置も保持し、そこに至る入力列は別々に数える。
    const key = JSON.stringify(s);
    if (cache.has(key)) return cache.get(key);
    stats.nodes++;
    const moves = R.moves(s);
    assert.ok(moves.length, l.id + ' 行動不能');
    const other = audit && choices(l, model);
    if (audit) assert.deepEqual(moves.map(m => [code(m),m.kind,m.cells]), other.map(m => [m.code,m.k,m.cells]));
    const edges = moves.map((m,i) => {
      const r = R.play(s, m.source, m.d);
      stats.edges++;
      stats.actions += r.events.length;
      const alt = audit && M.play(l, model, other[i]);
      if (audit) {
        compare(r, alt);
        assert.deepEqual(R.preview(s,m), r.events[0].after);
      }
      return {code:code(m), next:r.s, model:alt?.s, damage:R.king(s).hp - R.king(r.s).hp,
        via:r.events.some(a => a.hits.some(h => h.id === boss && h.via)),
        self:r.events.some(a => a.actor === boss && a.hits.some(h => h.id === boss && h.damage))};
    });
    const best = Math.max(...edges.map(e => e.damage)), wins = [];
    for (const e of edges) {
      for (const w of visit(e.next, e.model)) {
        wins.push({...w, path:e.code + w.path, damage:e.damage + w.damage,
          greedy:w.greedy && e.damage === best, via:w.via || e.via, self:w.self || e.self});
      }
    }
    wins.sort((a,b) => a.path.length - b.path.length);
    if (!wins.length) stats.stuck++;
    const gold = wins.filter(w => w.gold);
    if (gold.length) stats.goldPossible++;
    if (audit) {
      for (const [answer,par,goal] of [[wins,undefined,'通常'],[gold,l.par,'金']]) {
        const hint = suggest(R, s, par);
        if (!answer.length) {
          assert.equal(hint, undefined, l.id + ' ' + goal + 'に届かない局面でヒント');
        } else {
          assert.ok(hint && answer.some(w => w.path.length === answer[0].path.length && w.path.startsWith(code(hint))),
            l.id + ' ' + goal + 'の最短ヒント');
        }
      }
    }
    cache.set(key, wins);
    return wins;
  }
  const wins = visit(start, audit && M.start(l));
  const gold = wins.filter(w => w.gold);
  const min = wins.length ? wins[0].path.length / 2 : null;
  const best = wins.filter(w => w.path.length === min * 2);
  return {l, wins, gold, min, best, stats, legal:R.moves(start).length};
}

function summary(a) {
  const {l, wins:w, gold:g, min, best, stats, legal} = a;
  return {
    id:l.id, 最短:min, 勝:w.length, 最短列:best.length, 金:g.length, 初手:legal,
    勝初:first(w).join(' '), 金初:first(g).join(' '), 歩行:w.filter(v => /^(0.)+$/.test(v.path)).length,
    即効勝:w.filter(v => v.greedy).length, 即効金:g.filter(v => v.greedy).length,
    無傷:w.filter(v => v.hp === 2).length, 同士討ちなし:w.filter(v => !v.cross).length,
    紋で主に命中:w.filter(v => v.via).length, 主自身:w.filter(v => v.self).length,
    初手削れず:w.length > 0 && w.every(v => v.damage[0] === '0'), ...stats
  };
}
function inspect({path,alt,...plan}) {
  const l = real.find(l => l.id === plan.id);
  // 答えの手順は設計表だけに置き、検査には製品の実データを使う。
  const {bgm,revision,scene,note,goldNote,...data} = l;
  assert.deepEqual(data,plan,plan.id);
  assert.ok(scene && note && goldNote && note !== goldNote);
  const old = base.find(b => b.id === l.id);
  if (old) {
    assert.deepEqual([revision,bgm,scene],[2,old.bgm,old.scene]);
    assert.notEqual(note,old.note);
  } else {
    assert.equal(revision,undefined);
    assert.equal(bgm,{X21:6,X31:7,X32:8,X41:10,X42:11,X43:11}[l.id]);
  }
  const a = solve(l, true);
  assert.equal(a.min, l.par);
  assert.equal(search(l).fast.steps, l.par);
  assert.equal(search(l,{gold:true}).fast.steps, l.par);
  assert.ok(a.gold.some(v => v.path === path));
  assert.ok(a.wins.some(v => v.path === alt && !v.gold));
  assert.ok(!a.wins.some(v => /^(0.)+$/.test(v.path)));
  if (l.pair) assert.equal(solve({...l,pair:undefined}).wins.length, 0);
  console.log(l.id, '金と各手の主ダメージ', a.gold.map(v => v.path + '/' + v.damage).join(' '),
    '通常例', alt, '札を使わない勝ち', l.loan ? a.wins.filter(w => noSource(w,5)).length : '対象外');
  let s = R.start(l), example = '';
  while (!s.out) {
    const step = code(suggest(R,s));
    example += step;
    s = take(s,step).s;
  }
  console.log('連続ヒント', example, s.cross ? '同士討ちあり' : '同士討ちなし');
  assert.ok(a.gold.some(w => w.path === example));
  const used = a.wins.map(w => replay(l,w.path).map(({events:[e]}) => e.kind));
  const single = used.filter(seq => new Set(seq).size===1 && !['cat','hook','swap'].includes(seq[0]));
  console.log('同じ実効攻撃技だけ', single.length, '種類', [...new Set(single.map(seq => seq[0]))]);
  if (process.argv.includes('--trace')) for (const p of [path,alt]) {
    const pos = n => 'ABCDE'[n%5] + (1+Math.floor(n/5));
    for (const [i,{events,s}] of replay(l,p).entries()) {
      console.log(p.slice(i*2,i*2+2),events.map(e => e.actor + R.info[e.kind][1] + (R.dirs[e.d] || '') +
        pos(e.from) + '→' + (e.kind === 'cat' ? pos(e.cells[0]) : e.hits.map(h =>
          (h.via ? '紋' : '') + pos(h.p) + (h.damage ? '命中' : pos(h.to))).join('/'))).join(' '),
      '主',R.king(s).hp,'リラ',s.units[0].hp,'同士討ち',s.cross,s.out);
    }
  }
  return a;
}

const order = base.flatMap(({id}) => {
  const add = {N10:'X21', N14:'X31', N16:'X32', N20:'X41', O11:'X42', N22:'X43'}[id];
  return add ? [id,add] : [id];
});
assert.deepEqual(real.map(l => l.id),order);
assert.deepEqual(real.filter(l => l.revision).map(l => l.id),['N10','O07']);
assert.deepEqual(real.legacy,{N10:base[9],O07:base[12]});
assert.equal(Object.getOwnPropertyDescriptor(real,'legacy').enumerable,false);
const untouched = l => !plans.some(p => p.id === l.id);
assert.equal(real.filter(untouched).length,22);
assert.deepEqual(real.filter(untouched),base.filter(untouched));

const current = base.map(l => solve(l));
const candidates = plans.map(inspect);
const byID = Object.fromEntries(candidates.map(a => [a.l.id, a]));
const next = real.map(l => byID[l.id] ?? solve(l));
assert.deepEqual(next.filter(a => untouched(a.l)),current.filter(a => untouched(a.l)));
assert.equal(new Set(next.map(a => a.l.id)).size, 30);
assert.deepEqual(next.map(a => a.l.chapter), [1,2,3,4].flatMap(c => Array(5+c).fill(c)));
for (const group of [current, next]) {
  const index = group.map(a => a.l.id).join(' ');
  console.log(index);
  for (const ch of [1,2,3,4]) {
    const levels = group.filter(a => a.l.chapter === ch);
    assert.ok(levels.every(a => a.min === a.l.par && a.gold.length));
    console.log('章',ch,'最短計',levels.reduce((n,a) => n+a.min,0),
      '全勝利で初手準備',levels.filter(a => summary(a).初手削れず).length,
      '同士討ち必須',levels.filter(a => !summary(a).同士討ちなし).length);
  }
}
for (const group of [current,candidates]) {
  console.table(group.map(summary));
  for (const key of ['nodes','edges','actions','stuck','goldPossible']) {
    console.log(key, group.reduce((n,a) => n+a.stats[key],0));
  }
}

// 旧8・10の重複は番号が異なる技も実効技名と方向で突き合わせる。
const series = (a,w) => replay(a.l,w.path).map(({events:[e]}) => e.kind + e.d).join('/');
const lake = new Set(current[7].gold.map(w => series(current[7],w)));
assert.equal(current[9].gold.filter(w => lake.has(series(current[9],w))).length,4);
assert.equal(current[9].wins.filter(w => w.via).length,24);
assert.ok(current[17].wins.every(w => w.damage === '00022'));
assert.ok(current[23].wins.every(w => w.path.slice(4,6) === '54'));
assert.equal(current[21].wins.filter(w => noSource(w,5)).length,2);
assert.equal(current[19].wins.filter(w => w.path.startsWith('20')).length,0);

// 対照盤は必ずコピー。各変更に対する通常勝利列・金の列を独立に数え直す。
function trial(name, l, change, expected) {
  const t = structuredClone(l);
  change(t);
  const a = solve(t), res = [a.wins.length,a.gold.length];
  console.log(name,'勝／金',res,'最短',a.min,'勝初／合法',first(a.wins).length,a.legal,
    '歩行のみ',summary(a).歩行,'勝利時HP0',a.wins.filter(w => !w.hp).length);
  assert.deepEqual(res, expected, name);
}
for (const par of [1,2]) trial('旧13 魔女D4 目標'+par, base[12], l => {
  l.enemies[2][1] = 18;
  l.par = par;
}, [495,par === 1 ? 0 : 21]);
trial('旧13 研究室案', base[12], l => {
  l.cat = 12;
  l.enemies = [['push',11,'1'],['gun',3,'2'],['gun',18,'0'],['swap',21,'0'],['king',2,'',3]];
}, [1,1]);
trial('新10 槍右だけ',byID.N10.l,l => {l.enemies[1][2]='1'},[54,2]);
trial('新11 魔女を先に',byID.X21.l,l => {l.enemies.unshift(l.enemies.splice(1,1)[0])},[0,0]);
trial('新11 蜘蛛右',byID.X21.l,l => {l.enemies[2][2]='1'},[2,0]);
trial('新14 鏡を自分で借りる初案',byID.O07.l,l => {
  l.cat=12;
  l.enemies[2]=['swap',22,'0'];
  l.enemies[3][1]=13;
},[1,1]);
trial('新16 C4を開く',byID.X31.l,l => {l.walls=[21]},[96,5]);
trial('新19 狐を左上交互',byID.X32.l,l => {l.enemies[1][2]='30'},[22,1]);
trial('新19 B1を開く',byID.X32.l,l => {l.walls=[16]},[431,14]);
trial('新26 D4を塞ぐ初案',byID.X42.l,l => {l.walls=[18,6];l.limit=4},[1,1]);
trial('新26 制限4',byID.X42.l,l => {l.limit=4},[2,2]);
trial('新28 制限4',byID.X43.l,l => {l.limit=4},[1,1]);
assert.ok(byID.N10.wins.some(w => w.path==='10342034' && w.cross===0));
assert.equal(byID.O07.wins.filter(w => w.hp===2).length,22);
assert.ok(byID.X31.wins.every(w => w.path.startsWith('31')));
assert.deepEqual(byID.X32.best.map(w => [w.path,w.cross]),[['22114414',2],['32123212',0]]);
assert.ok(byID.X32.wins.some(v => v.path==='2230203202' && v.hp===2));
// 新24。2手後のリラは同じ位置・体力でも、初手で兎を守れたかで3手目の連撃が変わる。
const rabbit = {退場:0,生存非金:0,生存金:0};
for (const w of byID.X41.wins) {
  const turns = replay(byID.X41.l,w.path);
  const alive = !!turns[0].s.units[2].hp, cat = turns[1].s.units[0];
  assert.deepEqual([cat.p,cat.hp],[12,1]);
  assert.ok(turns.every(t => !!t.s.units[2].hp === alive));
  assert.equal(w.path.slice(0,6),alive?'010033':'000133');
  assert.equal(w.damage[2],alive?'2':'1');
  if (!alive) assert.ok(!w.gold);
  rabbit[!alive?'退場':w.gold?'生存金':'生存非金']++;
}
assert.deepEqual(rabbit,{退場:4,生存非金:38,生存金:2});
console.log('新24 月兎',rabbit);
assert.ok(byID.X42.wins.some(w => w.path==='0300102030'));
assert.equal(byID.X42.wins.filter(w => noSource(w,5)).length,22);
assert.ok(byID.X42.gold.every(w => w.damage==='0014' && w.path.endsWith('1054')));
// 新26。第4手で主に命中した行動を直接数え、金の直撃・波・直撃・波を確かめる。
const chains = {3:0,4:0};
for (const w of byID.X42.wins) {
  const hits = replay(byID.X42.l,w.path)[3].events.flatMap(e =>
    e.hits.filter(h => h.id === 4 && h.damage).map(h => [e.actor,!!h.via]));
  assert.equal(hits.length,w.gold?4:3);
  if (w.gold) assert.deepEqual(hits,[[0,false],[1,true],[2,false],[3,true]]);
  chains[hits.length]++;
}
assert.deepEqual(chains,{3:38,4:2});
console.log('新26 第4手の主への連撃数別の勝利列',chains);
assert.ok(byID.X43.wins.every(w => !noSource(w,5)));
const twins = replay(byID.X43.l,byID.X43.gold[0].path);
assert.deepEqual(twins[1].events.slice(0,2).map(e => [e.actor,e.kind,e.d,e.hits[0].id]),
  [[0,'swap',2,2],[1,'swap',3,4]]);
assert.deepEqual(twins[3].events.map(e => [e.actor,e.kind,e.d,e.hits.length]),
  [[0,'jump',1,1],[1,'jump',1,1],[2,'swap',3,0],[3,'jump',0,1]]);
for (const a of next.slice(-7)) {
  assert.ok(a.wins.every(w => w.hp === 1),a.l.id+' すべての勝利で1被弾');
}
console.log('新24〜30の全勝利列でリラの被弾1回',next.slice(-7).reduce((n,a) => n+a.wins.length,0),'列');
assert.equal(replay(byID.X32.l,'22114433').at(-1).s.out,'ko');
assert.equal(R.king(replay(byID.X43.l,'23523111').at(-1).s).hp,1);
// 同じ符号が通っても旧版と同じ手とは限らない。ストレージは使わず初手で実証。
assert.equal(replay(base[9],'11')[0].events[0].kind,'swap');
assert.equal(replay(byID.N10.l,'11')[0].events[0].kind,'hook');
assert.equal(replay(base[12],'11')[0].s.out,'win');
assert.ok(!R.moves(R.start(byID.O07.l)).some(m => code(m)==='11'));
assert.equal(current[18].gold.filter(w => w.cross < 2).length,0);
for (const [id,counts] of Object.entries({
  N10:[5,1], X21:[22,1], O07:[23,1], X31:[51,1],
  X32:[38,1], X41:[44,2], X42:[40,2], X43:[26,1]
})) {
  const a = byID[id];
  assert.deepEqual([a.wins.length,a.gold.length],counts,id);
}
for (const [group,expected] of [
  [current,[23185,212174,830323,76,733,115]],
  [candidates,[3573,30785,105624,28,135,29]],
  [next,[26457,240744,929147,100,836,139]]
]) {
  const sum = key => group.reduce((n,a) => n+a.stats[key],0);
  const totals = [sum('nodes'),sum('edges'),sum('actions'),group.reduce((n,a) => n+a.min,0),
    sum('nodes')-sum('stuck'),sum('goldPossible')];
  assert.deepEqual(totals,expected);
  console.log(group.length+'面 未決着局面・合法入力・行動・最短計・勝利可能局面・金可能局面',...totals);
}
console.log('検証完了');
