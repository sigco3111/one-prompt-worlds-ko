// 内部状態を使った検査。ブラウザでの通常入力とは別に実行する。
const assert=require('node:assert/strict');
const G=require('../core.js');
const {shop}=require('./balance.cjs');
const buy=(index,pos,flip=false)=>({kind:'buy',index,pos,flip});
const move=(index,pos,flip=false)=>({kind:'move',index,pos,flip});
const battle=s=>{
  let hit=0,actions=0,n=0;
  const b=G.run(s,(kind,d)=>{
    if(kind==='fire'){hit+=d.d;actions++;}
    if(kind==='hit')n++;
  });
  while(!b.done&&b.t<180)b.step(1/60);
  assert(b.done);
  const damage=b.cars.reduce((v,a)=>v+(a.attack?a.value:0),0);
  assert.equal(damage,hit);
  if(b.done==='win'){
    const enemies=G.waves(s);
    assert.equal(b.kills,enemies.length);
    assert.equal(damage,enemies.reduce((v,e)=>v+e.max,0));
    assert.equal(n,actions);
  }
  assert(b.shield<=80&&b.shield>=0&&b.hp>=0&&b.hp<=s.max);
  return b;
};
const s=G.start(12),orig=JSON.stringify(s);
const p=G.plan(s,buy(0,1,true));
assert.equal(JSON.stringify(s),orig);
assert.deepEqual(p.next.pairs[1].cars,['dynamo','arc']);
assert(G.apply(s,buy(0,1)));
assert(!G.apply(s,buy(0,0)));
assert.equal(s.gold,5);
assert(G.plan(s,buy(1,0)).auto);
assert(!G.apply(s,buy(2,0)));
assert(G.apply(s,move(0,1,true)));
assert.deepEqual(s.pairs[1].cars,['bolt','coach']);
assert(G.apply(s,{kind:'up',index:0}));
assert.equal(s.heat,10);
assert(!G.apply(s,move(0,1)));
const combos=[];
for(const pos of [0,1])for(const flip of [false,true]){
  const x=G.start(12);G.apply(x,buy(0,pos,flip));
  const b=battle(x);
  combos.push(b.cars.find(a=>a.k==='dynamo').value);
  console.log('位置',pos,'反転',flip,'連携',b.links,'追加',combos.at(-1),'輝弓',b.cars.find(a=>a.k==='bolt').value,'秒',G.num(b.t));
}
assert(Math.max(...combos)>Math.min(...combos));
const fixture=(cars,n=2)=>({...G.start(44),stage:n,pairs:cars.map(c=>({cars:c,lv:1}))});
const bank=fixture([['lens','mint'],['bell','bolt'],['frost','flare'],['ward','repair']]);
bank.hp=31;
const b=battle(bank);
assert.equal(b.cars[1].mul,1.7);
assert(b.cars[1].extra>0);
assert(b.cars[5].shatter>0);
assert(b.healed>0&&b.cars[6].value>0);
assert(Math.abs(b.earned-(b.cars[1].uses-b.cars[1].extra*.45)*1.7)<1e-6);
console.log('複合試験',b.cars.map(a=>[a.k,G.num(a.value),a.extra,a.shatter]));
const x=G.start(88);x.hp=5;
assert(G.apply(x,{kind:'heal'}));assert.equal(x.hp,47);
assert(G.apply(x,{kind:'reroll'}));assert.equal(x.gold,8);
assert.equal(battle(fixture([['coach','bolt']],9)).done,'fail');
// 同一の旅の買い物途中で分岐。余った圧力で出発するか、購入可能な残りのセットで自動出発するかを比較する。
let high=0,low=0,same=0,faster=0,slower=0,total=0;
for(let seed=1;seed<=24;seed++){
  const x=G.start(seed);
  for(let j=0;j<10;j++){
    shop(x,'順番');
    const a=battle(x);
    for(let i=0;i<x.shop.length;i++){
      if(!x.shop[i])continue;
      const op=buy(i,0),p=G.plan(x,op);
      if(p.err||!p.auto)continue;
      const c=battle(p.next);
      total++;
      const diff=a.hp-c.hp;
      if(diff>0.01)low++;else if(diff<-.01)high++;else same++;
      if(a.done==='win'&&c.done==='win'){
        if(a.t<c.t-.01)faster++;
        if(c.t<a.t-.01)slower++;
      }
    }
    if(a.done!=='win')break;
    G.arrive(x,a);
  }
}
console.log('早発と追加購入',{total,low,high,same,faster,slower});
assert(low&&high);
console.log('検査完了');
