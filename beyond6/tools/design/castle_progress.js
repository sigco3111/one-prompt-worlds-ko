// 設計検証。12〜24面時代の合成記録を現行の Progress に渡す。
// 第4章の追加3面はクリア記録だけを合成し、協力者の手は扱わない。
'use strict';
const A=require('node:assert/strict'), R=require('../../rules.js');
const boards=require('./boards.js'), castle=require('./castle_boards.js'), levels=require('../../levels.js');
const old=require('./v120/levels110.js');
require('../../progress.js');
const added=castle.map(l=>l.id), guards=['N06','N12','N18'];
A.deepEqual(added,['N20','N22','N24']);
const all=boards.map(b=>castle.find(l=>l.id===b.id)||old.find(l=>l.id===b.id));
A.equal(new Set(all.map(l=>l.id)).size,24);
const db=new Map(), key='onePromptWorlds.beyond6.v2', legacy='onePromptWorlds.beyond6.v1', current='onePromptWorlds.beyond6.v3';
Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}});
function open(){
  const p=Progress.open(levels,R);
  A.ok(p.writable);
  return p;
}
const record={}, paths={};
for(const {id,path} of boards.filter(l=>!added.includes(l.id))){
  paths[id]=path.match(/../g).map(c=>[...c].map(Number));
  const l=all.find(b=>b.id===id);
  const s=paths[id].reduce((s,[src,d])=>R.play(s,src,d,false).s,R.start(l));
  A.ok(s.out==='win'&&s.turn===l.par&&s.cross>0,id);
  record[id]={steps:s.turn,gold:true};
}
const keys=Object.keys(record), common={started:true,ended:true,path:paths.O12,sound:false,fast:true};
const history=(...sizes)=>({clear:sizes,gold:sizes});
const freed=d=>guards.filter(id=>d.record[id]);
const gold=l=>({steps:l.par,gold:true,revision:l.revision??1});
function finish(d){
  for(const l of levels)if(!d.record[l.id])d.record[l.id]=gold(l);
}
function checkRecords(d,before){
  const active={},archive={};
  for(const [id,r] of Object.entries(before)){
    if(id==='O07'||id==='N10')archive[id]={1:r};
    else active[id]={...r,revision:1};
  }
  A.deepEqual(d.record,active);
  A.deepEqual(d.archive,archive);
}
// 旧12面は v0.3.1 の番号保存。以降は固定ID。各版で収録済みだった面だけを選ぶ。
for(const [n,last,seen] of [[12,0,0],[13,4,0],[15,6,1],[18,12,2],[21,18,3]]){
  const ids=keys.filter(id=>id.startsWith('O')||Number(id.slice(1))<=last);
  A.equal(ids.length,n);
  const before=Object.fromEntries(ids.map(id=>[id,record[id]]));
  const raw=n===12?{...common,index:11,record:{...Object.values(before)}}:
    {...common,id:'O12',ending:true,record:before,unlocked:ids,honors:history(n)};
  db.clear();
  db.set(n===12?legacy:key,JSON.stringify(raw));
  const p=open(), d=p.data, saved=db.get(current);
  A.deepEqual(open().data,d);
  A.equal(db.get(current),saved);
  A.equal(db.get(n===12?legacy:key),JSON.stringify(raw));
  checkRecords(d,before);
  A.deepEqual(d.honors,history(n));
  A.deepEqual(freed(d),guards.slice(0,seen));
  A.ok(d.ending&&d.ended&&d.id==='O12'&&!d.sound&&d.fast);
  A.deepEqual(d.path,paths.O12);
  A.ok([...ids,...added].every(id=>d.unlocked.includes(id)));
  // 旧終幕の権利を持つ人は新3面のどれからでも遊べる。王だけ先に倒しても全制覇にはならない。
  d.record.N24=gold(all.at(-1));
  p.save();
  A.deepEqual(open().data.honors,history(n));
  A.deepEqual(freed(d),guards.slice(0,seen));
  finish(d);
  p.save();
  A.deepEqual(open().data.honors,history(n,30));
  console.log(n+'面版から直接更新。新3面は未攻略・開放済み、解放済み番人'+seen+'人、達成履歴を維持');
}
// 旧24面で全金なら、過去の履歴を保ち、現行30面の達成だけを別に記録する。
{
  const full=Object.fromEntries(all.map(l=>[l.id,{steps:l.par,gold:true}]));
  db.clear();
  db.set(key,JSON.stringify({...common,id:'O12',ending:true,record:full,unlocked:Object.keys(full),honors:history(21)}));
  const p=open();
  checkRecords(p.data,full);
  A.deepEqual(p.data.honors,history(21,24));
  finish(p.data);
  p.save();
  A.deepEqual(open().data.honors,history(21,24,30));
}
// O12の挑戦中、勝利手を入力した直後（結果記録前）、結果記録後を分ける。
const prior={...record};
delete prior.O12;
// 広場を4手で通過した人もアルクを解放済み。
prior.N06={steps:4,gold:false};
for(const path of [paths.O12.slice(0,-1),paths.O12]){
  db.clear();
  db.set(key,JSON.stringify({...common,id:'O12',ended:false,ending:false,path,
    record:prior,unlocked:keys,honors:history()}));
  const p=open(), d=p.data;
  A.deepEqual(d.path,path);
  A.ok(!d.ending&&!d.unlocked.includes('N24')&&d.unlocked.includes('O12'));
  if(path.length!==paths.O12.length)continue;
  d.record.O12={...record.O12,revision:1};
  p.save();
  A.ok(!d.ending&&d.unlocked.includes('N24'));
  d.record.N24=gold(all.at(-1));
  p.save();
  A.ok(open().data.ending&&!d.ended);
  finish(d);
  p.save();
  A.deepEqual(freed(open().data),guards);
  A.deepEqual(open().data.honors,{clear:[30],gold:[]});
}
// 旧版からの寄り道で開放済みの番人を任意の順に倒す。解放判定に番号や開放だけを用いない。
for(let bits=0;bits<8;bits++){
  const seen=guards.filter((_,i)=>bits&(1<<i)), partial={...record};
  delete partial.N14; // 全員と再会しても、まだ第3章を全クリアしていない例。
  for(const id of guards)if(!seen.includes(id))delete partial[id];
  db.clear();
  db.set(key,JSON.stringify({...common,id:'O12',path:paths.O12.slice(0,2),ended:false,
    ending:true,record:partial,unlocked:keys,honors:history(12)}));
  const d=open().data;
  A.deepEqual(freed(d),seen);
  A.ok(d.ending&&!d.ended&&[...guards,...added].every(id=>d.unlocked.includes(id)));
}
console.log('既存21面の金手順、O12の途中再開・結果前後、新終幕の開放、全クリアと全金の区別を確認');
console.log('番人の解放記録8通りで旧終幕・王城への導線を保持。地図と見送りの描画は対象外');
