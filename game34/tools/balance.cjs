// node tools/balance.cjs [試行数]  店頭と自分の編成だけを見て決める。戦闘は通常の自動汽笛。
const G=require('../core.js');
const count=Number(process.argv[2]||24);
function score(s,mode){
  const a=G.lineup(s);
  return a.reduce((sum,c,i)=>{
    const value={engine:0.7,bolt:0.9,frost:1.05,arc:1.1,flare:1.35,sun:1.3,repair:0.95,ward:1.12,mint:0.48};
    const weight=mode==='護り'&&!c.attack?1.65:1;
    const r=value[c.k]*weight;
    if(c.active)return sum+r*c.mul*(1+0.55*(c.lv-1));
    if(c.k==='dynamo'||c.k==='bell')return sum+c.links.reduce((v,o)=>v+value[a[o.j].k]*(c.k==='bell'?0.43:0.57)*c.mul,0);
    return sum;
  },0);
}
function shop(s,mode,repeat=false){
  const options=[];
  s.shop.forEach((o,index)=>{
    if(!o||s.gold<o.cost)return;
    for(let pos=0;pos<=s.pairs.length;pos++)for(let flip of [false,true]){
      const op={kind:'buy',index,pos,flip};
      const rank=mode==='攻撃数'?o.cars.filter(k=>G.types[k].attack).length:mode==='順番'?0:score(G.plan(s,op).next,mode);
      options.push({op,rank});
    }
  });
  options.sort((a,b)=>b.rank-a.rank);
  if(options.length)G.apply(s,options[0].op);
  if(mode==='拡張'&&!repeat&&s.heat<10){
    shop(s,mode,true);
  }
}
function sim(mode,seed){
  const s=G.start(seed);
  const record=[];
  while(s.stage<10){
    if(mode!=='無購入')shop(s,mode);
    const b=G.run(s);
    while(!b.done&&b.t<200)b.step(1/60);
    record.push([b.hp,b.taken+b.blocked,b.shield,b.t,b.links,s.pairs.length]);
    if(b.done!=='win')break;
    G.arrive(s,b);
  }
  return {stage:s.stage,record};
}
if(require.main===module){
  for(const m of ['無購入','順番','攻撃数','連携','護り','拡張']){
    const runs=Array.from({length:count},(_,i)=>sim(m,i+1));
    const avg=j=>Array.from({length:10},(_,i)=>{
      const rows=runs.map(r=>r.record[i]).filter(Boolean);
      return rows.length?Math.round(rows.reduce((v,x)=>v+x[j],0)/rows.length):'-';
    }).join(' ');
    console.log(m,runs.filter(r=>r.stage===10).length+'/'+count,'到達',runs.map(r=>r.stage).join(','),'\n耐久',avg(0),'\n攻撃受',avg(1),'\n残壁',avg(2),'\n秒',avg(3));
  }
}
module.exports={shop,sim};
