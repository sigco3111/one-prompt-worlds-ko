// 収録面の全局面を実物と突き合わせ、将来の案を含む境界例も個別に検査する。
'use strict';
const M=require('./model.js'),R=require('../../rules.js'),A=require('node:assert/strict');
const levels=require('./boards.js'), real=require('../../levels.js');
const {search,readHint}=require('../search.js');
const castle=require('./castle_boards.js'), {choices}=require('./castle_moves.js');
const additions=require('./v120/boards.js');
const oldLevel=id=>real.legacy[id]??real.find(l=>l.id===id);
const suggest=readHint();

// 独立モデルは途中の空振りも省略せず、通常と金の最短の初手をそれぞれすべて残す。
function inspectHints(l){
  const normal=new Map(),golden=new Map();
  let solvable=0,stuck=0,goldCount=0;
  function best(s,gold){
    const cache=gold?golden:normal;
    const key=M.key(l,s);
    if(cache.has(key))return cache.get(key);
    const answer={steps:Infinity,first:[]};
    if(gold&&s.t>=l.par)return answer;
    for(const m of choices(l,s)){
      const t=M.play(l,s,m).s;
      const steps=t.out==='win'&&(!gold||t.cross>0)?1:t.out?Infinity:1+best(t,gold).steps;
      if(!Number.isFinite(steps)||steps>answer.steps)continue;
      if(steps<answer.steps){answer.steps=steps;answer.first=[]}
      answer.first.push(m.code);
    }
    cache.set(key,answer);
    return answer;
  }
  return {
    check(base,s){
      for(const gold of [false,true]){
        const {first}=best(s,gold),a=suggest(R,base,gold?l.par:undefined);
        if(first.length){
          A.ok(a&&first.includes(''+a.source+a.d),l.id+' '+M.key(l,s)+(gold?' 金':' 通常')+'の最短候補 '+first);
          if(gold)goldCount++;else solvable++;
        }else{
          A.equal(a,undefined,l.id+(gold?' 金':' 通常')+'に届かない局面');
          if(!gold)stuck++;
        }
      }
    },
    report(){
      console.log(l.id,'ヒント一致。勝利可能・手詰まり・うち金可能・設計上の局面数',solvable,stuck,goldCount,normal.size);
    }
  };
}
function compare(group,expected,getLevel=oldLevel){
  let states=0,edges=0,actions=0;
  for(const l of group){
    const level=getLevel(l.id);
    const echo=l.enemies.some(([kind])=>kind==='echo');
    for(const k of ['name','cat','walls','enemies','limit','par','pair','loan'])A.deepEqual(level[k],l[k],l.id+' '+k);
    if(l.loan)A.equal(level.boss,l.boss);
    const hints=inspectHints(l);
    let layer=[{base:R.start(level),s:M.start(l)}];
    A.deepEqual(layer[0].base.memory,echo?layer[0].s.memory:undefined);
    while(layer.length){
      const next=new Map();
      for(const {base,s} of layer){
        states++;
        hints.check(base,s);
        const list=choices(l,s);
        const offered=R.moves(base);
        A.ok(offered.length,l.id+' 未決着で操作できない');
        A.deepEqual(list.map(m=>[m.code,m.k,m.cells]),offered.map(a=>[''+a.source+a.d,a.kind,a.cells]));
        for(const [i,m] of list.entries()){
          const v=R.play(base,m.i,m.d),w=M.play(l,s,m);
          // 確定前の予告はリラの行動直後。敵は直前までの移動・退場を受けて順に狙い直す。
          A.equal(v.events[0].source,m.i);
          A.deepEqual(R.play(base,m.i,m.d,false).s,v.s);
          A.deepEqual(R.preview(base,offered[i]),v.events[0].after);
          for(let j=1;j<v.events.length;j++){
            const {after,...action}=v.events[j];
            A.deepEqual(R.forecast(v.events[j-1].after,action.actor),action);
          }
          edges++;
          actions+=w.log.length;
          const {units,turn,stolen,cross,out}=v.s;
          if(echo)A.deepEqual(v.s.memory,w.s.memory);
          A.deepEqual([w.s.t,l.limit-w.s.t,w.s.ban,w.s.cross,w.s.out,w.s.p,w.s.h],
            [turn,v.s.left,stolen,cross,out,units.map(u=>u.hp?u.p:-1),units.map(u=>u.hp)]);
          A.deepEqual(w.log.map(a=>[a.id,a.k,a.d,a.from,a.cells,a.other,a.hits.map(h=>[h.target,h.q,h.to,h.damage,h.via])]),
            v.events.map(a=>[a.actor,a.kind,a.d,a.from,a.cells,a.other??-1,a.hits.map(h=>[h.id,h.p,h.to,h.damage,!!h.via])]));
          if(!out)next.set(JSON.stringify(v.s),{base:v.s,s:w.s});
        }
      }
      layer=Array.from(next.values());
    }
    hints.report();
  }
  console.log(group.map(l=>l.id).join(' '),'未決着局面・入力・行動',states,edges,actions);
  A.deepEqual([states,edges,actions],expected);
}
function probes(){
  const test={cat:10,walls:[11],enemies:[['jump',15,'1'],['king',12,'',2]],limit:3};
  const mov=l=>M.moves(l,M.start(l)).filter(m=>m.i===1).map(m=>m.code);
  A.deepEqual(mov(test),['10','11','12']);
  A.deepEqual(mov({...test,walls:[12]}),['10','12']);
  A.deepEqual(M.replay(test,'11')[0].log[0].cells,[12]);
  const pair={...test,walls:[],pair:[11,12],enemies:[['gun',15,'1'],['king',12,'',2]]};
  const both=M.replay(pair,'11')[0];
  A.equal(both.log[0].other,-1);
  A.deepEqual(both.log[0].hits.map(h=>h.damage),[1]); // 両端を直接含んでも重複なし
  A.equal(both.s.h[2],0); // 主自身の次の攻撃で反射
  const push={...pair,enemies:[['push',15,'1'],['king',11,'',2]]};
  const a=M.replay(push,'11')[0];
  A.equal(a.log[1].from,12);
  A.equal(a.log[0].hits.length,1); // 着地で発火しない
  A.equal(a.log[1].hits[0].via,true);
  const echo=levels.find(l=>l.id==='N14');
  const t=M.replay(echo,'2101');
  A.equal(t[0].log[1].k,'king');
  A.deepEqual(t[0].s.memory,['gun',1]);
  A.deepEqual(t[1].s.memory,['king',4]);
  A.equal(t[1].s.cross,2);
  const v=M.replay(echo,'2113')[1];
  A.deepEqual(v.s.memory,['gun',3]); // 借りた実効技と選び直した方向
  A.equal(v.log.some(a=>a.id===1),false);
  const last=M.replay(levels.at(-1),levels.at(-1).path);
  A.deepEqual(last.map(r=>r.s.h[0]),[2,2,1,1,1]);
  A.deepEqual(last.map(r=>r.s.cross),[0,1,2,2,2]); // 王自身からの反射は除外
  A.equal(last[3].log.at(-1).hits[0].via,true);
  const tide=levels.find(l=>l.id==='N12');
  const tie=M.replay(tide,'0003130201').at(-1).s;
  A.deepEqual([tie.out,tie.h[0],tie.h.at(-1)],['win',0,0]);
  const wind=levels.find(l=>l.id==='N16');
  const left=M.replay(wind,'33')[0].s,up=M.replay(wind,'30')[0].s;
  A.deepEqual([left.p,left.h,left.ban],[up.p,up.h,up.ban]);
  A.notEqual(M.key(wind,left),M.key(wind,up));
  console.log('跳ね針、重複と移動、記憶、王の反射を確認');
}
probes();
compare(levels.filter(l=>l.id.startsWith('O')),[19182,180233,724037]);
// 実機の状態（退場した駒の元位置も含む）をキーにし、寄り道と全敗北も照合する。
for(const [id,expected] of [
  ['N04',[6,44,143]],['N05',[42,305,926]],['N06',[153,855,2047]],
  ['N09',[5,21,52]],['N10',[239,1722,5361]],['N12',[310,2369,7562]],
  ['N14',[30,188,628]],['N16',[1183,7890,23616]],['N18',[964,10809,42589]],
  ['N20',[8,72,293]],['N22',[88,749,2421]],['N24',[975,6917,20648]]
]){
  const plan=castle.find(l=>l.id===id)??levels.find(l=>l.id===id),level=oldLevel(id);
  compare([plan],expected);
  A.equal(search(level).fast.steps,plan.par);
  A.equal(search(level,{gold:true}).fast.steps,plan.par);
  let state=R.start(level);
  for(let i=0;i<plan.path.length;i+=2)state=R.play(state,+plan.path[i],+plan.path[i+1]).s;
  A.deepEqual([state.out,state.turn,state.cross>0],['win',plan.par,true]);
}
// 前段では未変更22面と旧版再開用2面を照合。ここで改訂後の2面と追加6面を調べる。
compare(additions,[3573,30785,105624],id=>real.find(l=>l.id===id));
