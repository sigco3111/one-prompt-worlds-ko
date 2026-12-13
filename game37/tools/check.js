// 内部ルールを使う検算。選んだ手紙の道順は必ず守り、残りの枠だけ比較する。
const R=require('../rules.js'), assert=require('node:assert/strict');
function run(greedy,seed,verbose=false,inputs=[]){
  let s=R.fresh(), stages=[], combo=0,progress=[],random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const make=k=>R.build(s,k,Array.from({length:12},(_,i)=>i).find(i=>!Object.values(s.lots).some(l=>l[0]===i)));
  for(let i=0;i<400;i++){
    if(R.levelReady(s)){
      stages.push(s.day);
      const opt=random()<.5?1:0;inputs.push(['rank','ascend-'+opt]);R.ascend(s,opt);
      if(s.ended)break;
      continue;
    }
    const [w,n,c]=R.need[s.rank];
    const remaining=R.open(s);
    const a=remaining.find(i=>R.check(s,i).ready);
    if(a!==undefined&&w>s.done.length){inputs.push(['inbox','read-'+a,'deliver']);R.deliver(s,a);continue}
    const missing=R.types.filter(k=>!R.lv(s,k)&&R.available(s,k));
    const idx=remaining[0], q=R.letters[idx]?.[5]||{};
    const want=q.path?.find(k=>!R.lv(s,k))||q.place;
    let b;
    if(s.done.length<w&&q.max&&!R.check(s,idx).ok)b='farm';
    else if(s.done.length<w&&q.up&&!R.check(s,idx).ok)b=R.types.find(k=>R.lv(s,k)===1);
    else if(s.done.length<w&&want&&!R.lv(s,want))b=want;
    else if(missing.length&&(R.count(s)<n||s.rank===2&&!R.lv(s,'garden')))b=missing[0];
    if(b){const has=!!R.lv(s,b); if(make(b)){inputs.push(['build',...(has?['up']:[]),'inspect-'+b,'make-'+b,...(has?[]:['place-'+s.lots[b][0]])]);continue}}
    let cost=b?R.price(s,b):s.done.length<w?R.letters[idx][4]:c;
    let path=!b&&s.done.length<w&&!R.check(s,idx).ok?(q.path|| (q.combo?['farm','mill','market','inn'].slice(0,q.combo+1):[])):[];
    const r=path.slice();
    const score=route=>R.plan(s,route).total.reduce((v,x,j)=>v+x+Math.min(x,Math.max(0,(cost[j]||0)-s.stock[j]))*4,0);
    while(r.length<s.rank+1){
      const keys=Object.keys(s.lots).filter(k=>!r.includes(k));
      const choice=greedy?keys.sort((a,b)=>score([...r,b])-score([...r,a]))[0]:keys[Math.floor(random()*keys.length)];
      r.push(choice);
    }
    inputs.push([...r.map(k=>'@'+k),'go']);
    const p=R.trip(s,r);
    if(!p)throw new Error(JSON.stringify({s,r}));
    combo+=p.combos;
    if(verbose)progress.push([s.day,s.done.length,b||idx,r.join(' '),s.stock.join('/')]);
    assert(s.stock.every(x=>x>=0));
  }
  if(verbose)console.table(progress);
  assert(s.ended);
  return [...stages,combo];
}
const s=R.fresh();
assert.equal(R.trip(s,[]),false);
assert.equal(R.trip(s,['wood','wood']),false);
assert.equal(R.build(s,'mill',2),false);
assert.equal(R.trip(s,['farm']),false);
R.trip(s,['farm','wood']);
const breeze=R.wind(s);
R.deliver(s,0);
assert.equal(R.build(s,'mill',4),false);
assert.equal(R.build(s,'mill',2),true);
assert.deepEqual(R.wind(s),breeze);
assert.equal(R.plan(s,['farm','mill']).combos,1);
assert.equal(R.plan(s,['mill','farm']).combos,0);
if(process.argv.includes('--inputs')){
  const a=[];run(true,0,false,a);console.log(JSON.stringify(a));
}else for(let g=0;g<2;g++){
  let t=Array.from({length:50},(_,i)=>run(g,i,process.argv.includes('-v')&&i===0&&g));
  console.log(g?'予想収入を比較':'空き枠を無作為',t[0].map((_,i)=>t.reduce((v,x)=>v+x[i],0)/t.length),Math.min(...t.map(x=>x[3])),Math.max(...t.map(x=>x[3])));
}

// 達成済みの巡回条件が翌日以降も残り、最終段階で全通を返せるか。
// 進行とは分けて、ここだけ建設資金を直接与える。
const complete=R.fresh();
complete.stock=[5000,5000,5000,5000];
const sample=['farm','mill','market','inn','shrine','garden'];
for(let level=1;level<=5;level++){
  let i=0;
  for(const k of R.types){
    if(!R.available(complete,k))continue;
    while(R.lv(complete,k)<Math.min(3,level)){
      while(Object.values(complete.lots).some(l=>l[0]===i))i++;
      assert(R.build(complete,k,i));
    }
  }
  while(R.open(complete).length){
    const letter=R.open(complete)[0],q=R.letters[letter][5];
    const path=q.path||sample.slice(0,level+1);
    assert(R.trip(complete,path));
    assert(R.trip(complete,['wood']));
    assert(R.check(complete,letter).ready);
    assert(R.deliver(complete,letter));
    assert(!R.deliver(complete,letter));
  }
  if(level<5)assert(R.ascend(complete,level%2));
}
assert.equal(complete.done.length,R.letters.length);
assert.equal(complete.done.length,R.replies.length);
assert(!R.ascend(complete,1));
assert(!R.build(complete,'farm',0));
assert(R.trip(complete,sample));
assert.equal(complete.history.length,4);
