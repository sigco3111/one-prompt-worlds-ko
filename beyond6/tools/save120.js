// node beyond6/tools/save120.js
// 本番の Progress と盤面を使う。保存先と他タブの操作はメモリ内だけで模擬する。
'use strict';
const A=require('node:assert/strict'),R=require('../rules.js'),levels=require('../levels.js');
const old=require('./design/v120/levels110.js'),original=old.filter(l=>l.id[0]==='O');
require('../progress.js');
const prefix='onePromptWorlds.beyond6.',[v1,v2,v3]=[1,2,3].map(n=>prefix+'v'+n);
const marks={[prefix+'story.prologue']:'1',[prefix+'story.N06']:'1',[prefix+'welcome.N24']:'111'};
const keys=Object.keys(marks),db=new Map(),writes=[];
let store;
Object.defineProperty(globalThis,'localStorage',{get:()=>store});
function seed(values={}){
  db.clear();writes.length=0;
  for(const [k,v] of Object.entries(values))db.set(k,v);
  store={
    getItem:k=>db.get(k)??null,
    setItem(k,v){writes.push(k);db.set(k,v)},
    removeItem(k){writes.push(k);db.delete(k)}
  }
}
const open=(rules=R)=>Progress.open(levels,rules);
const raw=value=>JSON.stringify(value,null,2);
const path=s=>(s.match(/../g)||[]).map(m=>[...m].map(Number));
const play=(l,moves)=>moves.reduce((s,[a,d])=>R.play(s,a,d,false).s,R.start(l));
const gold=l=>({steps:l.par,gold:true});
const history=(...sizes)=>({clear:sizes,gold:sizes});
const settings={started:true,ended:false,sound:false,fast:true};
const prior=(patch={})=>({...settings,id:'O01',record:{},path:[],unlocked:['O01'],honors:history(),...patch});
const twelve={...settings,index:6,path:path('11'),record:{...original.map(gold)}};
const complete=prior({id:'N24',record:Object.fromEntries(old.map(l=>[l.id,gold(l)])),
  path:path('2340543040'),ended:true,retold:['N06','O07','N24'],honors:history(12,13,15,18,21)});
const oldKeys={[v1]:raw(twelve),[v2]:raw(complete)};
function roundTrip(p){
  A.ok(p.writable);
  A.deepEqual(JSON.parse(db.get(v3)),p.data);
  const before=writes.length,q=open();
  A.ok(q.writable);A.deepEqual(q.data,p.data);
  q.save();A.equal(writes.length,before);
  return q
}

// 旧版で全クリアかつ22金。旧配置での未金を現行盤のクリアとして数えない。
{
  const partial=structuredClone(complete);
  partial.record.N10={steps:4,gold:false};
  partial.record.O07={steps:3,gold:false};
  partial.honors={clear:[24],gold:[]};
  seed({[v2]:raw(partial)});
  const {data:d}=roundTrip(open());
  A.deepEqual(d.honors,partial.honors);
  A.equal(Object.values(d.record).filter(r=>r.gold).length,22);
  A.equal(d.archive.N10[1].gold,false);A.equal(d.archive.O07[1].gold,false);
  A.ok(d.ending);A.equal(db.get(v2),raw(partial))
}

seed(marks);
const fresh=open(),initial=structuredClone(fresh.data);
A.deepEqual(Object.fromEntries(db),marks);
A.deepEqual(initial.unlocked,['O01']);A.equal(initial.migrated,false);
// 新規プレイでは、各面の通過前に次の面が開かない。
for(const [i,l] of levels.entries()){
  A.deepEqual(fresh.data.unlocked,levels.slice(0,i+1).map(b=>b.id));
  fresh.data.record[l.id]={...gold(l),revision:l.revision??1};
  fresh.save()
}
A.deepEqual(roundTrip(fresh).data.honors,history(30));
seed({[v1]:raw(twelve)});
const first=roundTrip(open()).data;
A.equal(first.id,'O07');A.equal(first.activeRevision,1);A.equal(first.migrated,true);
A.deepEqual(first.honors,history(12));A.ok(first.ending);
A.deepEqual(first.archive,{O07:{1:{steps:1,gold:true}}});
A.equal(Object.keys(first.record).length,11);
for(const id of ['O08','N14','N22','X42','N24'])A.ok(first.unlocked.includes(id),id);
A.equal(db.get(v1),raw(twelve));A.ok(!db.has(v2));
seed({[v1]:raw({...twelve,index:2,path:[],record:{2:gold(original[2])}})});
A.deepEqual(roundTrip(open()).data.unlocked,['O01','O03','O04','N04']);
console.log('新規30面の順次開放、しおりだけの起動、v1の番号変換・旧12面の栄誉・旧終幕を確認');

// 旧24面それぞれを単独で通過。挿入前後の次の面と、別途開放済みの場所が残る。
for(const [i,l] of old.entries()){
  const id=l.id,j=levels.findIndex(b=>b.id===id);
  const source=prior({id,record:{[id]:gold(l)},unlocked:['O04']});
  seed({[v2]:raw(source)});
  const d=roundTrip(open()).data;
  A.equal(d.id,id);A.equal(d.activeRevision,1);
  A.deepEqual(new Set(d.unlocked),new Set(['O01','O04',id,old[i+1]?.id,levels[j+1]?.id].filter(Boolean)));
  A.equal(db.get(v2),raw(source));A.equal(d.ending,id==='N24')
}
// 同じ手が別の動作になる旧10面、勝利手が新配置では選べない旧13面を実際に再生。
for(const [id,lines] of [['N10',['','11','110334','0111','00000001']],
                         ['O07',['','10','11','1020','000103']],['O11',['402054']]]){
  const before=old.find(b=>b.id===id);
  for(const line of lines){
    const moves=path(line),source=prior({id,path:moves,retold:['N06','O07']});
    seed({[v2]:raw(source)});
    let restored;
    for(let i=0;i<2;i++){
      const p=open({...R,start(l){restored=l;return R.start(l)}});
      A.ok(p.writable);A.equal(p.data.activeRevision,1);
      A.deepEqual(p.data.path,moves);A.deepEqual(p.data.retold,source.retold);
      A.deepEqual(play(restored,moves),play(before,moves));
      A.deepEqual(p.data.record,{});A.deepEqual(p.data.archive,{});
      A.equal(db.get(v2),raw(source))
    }
  }
}
seed({[v2]:raw(prior({id:'N10',path:path('110334')}))});
const won=open();
won.data.archive.N10={1:{steps:3,gold:true}};won.save();
A.ok(roundTrip(won).data.unlocked.includes('X21'));
A.deepEqual(won.data.record,{});
console.log('v2の24地点、旧10・13面の0手・途中・勝敗・時間切れと旧21面途中を旧配置で復元');

seed({...oldKeys,...marks});
const converted=open(),d=converted.data;
A.ok(d.migrated&&d.ending&&d.ended&&!d.sound&&d.fast);
A.deepEqual(d.retold,complete.retold);A.deepEqual(d.path,complete.path);
A.equal(d.unlocked.length,30);A.equal(Object.keys(d.record).length,22);
A.deepEqual(d.honors,history(12,13,15,18,21,24));
A.deepEqual(d.archive,{N10:{1:{steps:3,gold:true}},O07:{1:{steps:1,gold:true}}});
A.deepEqual(writes,[v3]);
const migrated=structuredClone(roundTrip(converted).data);
for(const l of levels.filter(l=>!d.record[l.id])){
  d.record[l.id]={...gold(l),revision:l.revision??1};
  if(l.id==='O07')d.record.O07.gold=false;
  converted.save()
}
A.deepEqual(d.honors.clear,[12,13,15,18,21,24,30]);A.deepEqual(d.honors.gold,migrated.honors.gold);
Object.assign(d,{id:'O07',activeRevision:2,path:path('0344'),ended:false});
d.record.O07.gold=true;converted.save();
A.deepEqual(roundTrip(converted).data.honors,history(12,13,15,18,21,24,30));
A.deepEqual(d.record.O07,{steps:2,gold:true,revision:2});A.deepEqual(d.archive,migrated.archive);
const retained=structuredClone(d);
A.ok(converted.restart());
A.deepEqual(roundTrip(converted).data,{...retained,id:'O01',activeRevision:1,path:[],retold:[]});
for(const [k,v] of Object.entries({...oldKeys,...marks}))A.equal(db.get(k),v);
const other=open();
A.ok(converted.reset(keys));A.deepEqual(roundTrip(converted).data,initial);
A.deepEqual(Object.fromEntries(db),{...oldKeys,[v3]:JSON.stringify(initial)});
other.data.fast=false;other.save();A.ok(other.conflict);A.deepEqual(open().data,initial);
console.log('旧24金→現行22金→30面通過と全金の区別、旧1手・現行2手の分離、再出発・初期化を確認');

const damaged=[
  {[v1]:'{'},{[v1]:raw({...twelve,index:12})},{[v1]:raw({...twelve,record:{12:gold(old[0])}})},
  ...['{',raw(prior({id:'X21'})),raw(prior({path:[[9,2]]})),raw(prior({path:path('1111')})),
    raw(prior({path:null})),raw(prior({record:[]})),raw(prior({retold:['X31']})),
    raw(prior({record:{O07:{steps:2,gold:true}}})),raw(prior({honors:history(24)}))
  ].map(v=>({[v1]:raw(twelve),[v2]:v})),
  ...['{',...[
    {activeRevision:2},{activeRevision:undefined},{migrated:'true'},{archive:undefined},
    {id:'O07',activeRevision:2,path:path('11')},{record:{N10:{steps:3,gold:true,revision:1}}},
    {record:{O01:{steps:1,gold:true}}},{archive:{O01:{1:gold(old[0])}}},{archive:{O07:{2:gold(old[0])}}},
    {archive:{O07:{1:{steps:4,gold:false}}}},{unlocked:['bad']},{honors:history(30)}
  ].map(change=>raw({...initial,...change}))].map(v=>({...oldKeys,[v3]:v}))
];
for(const values of damaged){
  seed(values);
  const p=open();A.ok(!p.writable,raw(values));A.deepEqual(p.data,initial);
  p.save();A.ok(!p.restart()&&!p.reset(keys));
  A.deepEqual(writes,[]);A.deepEqual(Object.fromEntries(db),values)
}
console.log('欠損・不正な手順・版違いなど'+damaged.length+'件で保存と旧形式への誤った切り替えを停止');

// 初回の読取直後に他タブが変更した場合。v1だけの時にv2が新設されるケースも含む。
for(const [values,key] of [[{[v1]:raw(twelve)},v1],[{[v1]:raw(twelve)},v2],[oldKeys,v2],[oldKeys,v3]]){
  seed(values);
  const read=store.getItem;
  store.getItem=k=>{const v=read(k);if(k===key)db.set(k,'別の記録');return v};
  const p=open();A.ok(!p.writable&&p.conflict);
  A.deepEqual(writes,[]);A.equal(db.get(key),'別の記録')
}
seed({...oldKeys,[v3]:raw(migrated)});
store.getItem=k=>{if(k!==v3)throw Error('旧キーを再参照');return db.get(k)};
const tab1=open(),tab2=open();
A.ok(tab1.writable&&tab2.writable);A.equal(db.get(v3),raw(migrated));
tab1.data.fast=false;tab1.save();const latest=db.get(v3);
tab2.data.sound=true;tab2.save();A.ok(!tab2.writable&&tab2.conflict);
A.ok(!tab2.reset(keys)&&!tab2.restart());A.equal(db.get(v3),latest);
A.deepEqual(open().data,tab1.data);
for(const failure of ['容量不足','書き込み無効','読戻し時の競合']){
  seed(oldKeys);
  store.setItem=k=>{
    if(failure==='容量不足')throw Error(failure);
    if(failure==='読戻し時の競合')db.set(k,'別の記録')
  };
  const p=open();A.ok(!p.writable);A.deepEqual(p.data,migrated);
  A.equal(p.conflict,failure==='読戻し時の競合');
  A.equal(db.get(v3),p.conflict?'別の記録':undefined);
  for(const [k,v] of Object.entries(oldKeys))A.equal(db.get(k),v)
}
seed();store.getItem=()=>{throw Error('利用不可')};
const memory=open();A.ok(!memory.writable);
memory.data.record.O01={steps:1,gold:true,revision:1};memory.save();
A.ok(memory.data.unlocked.includes('O02'));A.deepEqual(writes,[]);
for(const failure of ['削除拒否','削除無効']){
  const values={...oldKeys,...marks,[v3]:raw(migrated),'another.game':'別作品'};
  seed(values);
  const p=open();
  store.removeItem=k=>{
    if(k!==keys[1])db.delete(k);
    else if(failure==='削除拒否')throw Error(failure)
  };
  A.ok(!p.reset(keys)&&!p.writable);
  A.deepEqual(p.data,migrated);A.deepEqual(Object.fromEntries(db),values)
}
console.log('移行直前と保存後の競合、二重起動、容量不足、読取拒否、しおりの削除失敗と切り戻しを確認');
