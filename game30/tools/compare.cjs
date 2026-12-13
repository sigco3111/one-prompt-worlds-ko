// 再現用。画面外の兵数や所有者も参照する。ゲーム本体の命令を通し、セーブや戦闘結果を書き換えない。
for(const m of ['geo','era','world','game'])require('../js/'+m);
const verbose=process.argv.includes('--trace');
function campaign(commands=[]){
  const g=new Reign(),s=g.s;
  const month=()=>{commands.push(['end']);g.end();if(verbose)console.log(s.turn,g.events.map(e=>e.msg).join('、'))};
  const build=(i,k)=>{
    const t=g.sites(i,k)[0]; if(g.build(i,k,t.key))commands.push(['build',i,k,t.key]);
  };
  const draft=i=>{if(g.recruit(i))commands.push(['raise',i])};
  const push=(i,j,n)=>{
    const a=g.town(i).key,b=g.town(j).key;
    commands.push(['march',i,j,n??Math.floor(s.g[i]*.83),s.g[i]]);
    if(!g.own(i)||!g.march(a,b,n??Math.floor(s.g[i]*.83)))throw Error('進軍できない '+i+' '+j);
    while(g.troops().length&&s.turn<80)month();
    if(verbose)console.log(g.name(j),s.g[j],s.owners[j]);
  };
  build(0,'farm');draft(1);push(1,6);
  build(6,'barracks');draft(6);month();draft(6);push(6,7);
  draft(7);push(7,8);
  build(8,'barracks');draft(8);month();draft(8);month();draft(8);push(8,9);
  build(0,'market');draft(0);push(0,10);
  draft(10);month();draft(10);push(10,11);
  draft(11);month();draft(11);month();draft(11);push(11,13);
  build(4,'barracks');draft(4);month();draft(4);month();draft(4);push(4,12);
  if(s.outcome!=='united')throw Error('未統一 '+s.owners);
  return g;
}
module.exports={campaign};

function run(prev,style,limit=75,record=false){
  const g=new Reign(null,prev),s=g.s;
  const commands=[],at=n=>g.town(n).key;
  s.autodef=['split','diplomacy','mass+auto'].includes(style);
  const split=style==='split',dip=style==='diplomacy',idle=style==='idle';
  const first=[1,2,3,4,5,6,7,8,13,9,10,14,11,12,16,17,15];
  const dest=split?[[1,2,3,4,5,16,17,6],[13,9,8,7,11,10,14,15]]:dip?[[6,5,4,3,7,8,9,13,10,14,11,12,16,17,15]]:[first];
  const build=(i,k)=>{
    const t=g.sites(i,k)[0];
    if(t&&g.build(i,k,t.key))commands.push(['build',i,k,t.key])
  };
  const raise=i=>{if(g.recruit(i))commands.push(['raise',i])};
  const march=(a,b,n)=>{
    if(g.march(at(a),at(b),n)){commands.push(['march',a,b,n,s.g[a]+n]);return true}
    return false;
  };
  let at30,peak=0,near=0;
  while(s.turn<limit&&!s.outcome){
    if(!idle){
      if(dip&&s.turn===0&&g.open('joseon'))commands.push(['open','joseon']);
      if(dip&&s.turn===1&&g.pact('joseon'))commands.push(['pact','joseon']);

      if(dip&&s.turn>=3&&g.capacity()>1&&!s.trade.mongol&&g.open('mongol'))commands.push(['open','mongol']);
      if(s.turn===0){build(0,'market');build(0,'farm')}
      const enroute=g.troops().map(a=>g.f.tiles[g.target(a)].town);

      for(const [idx,order] of dest.entries()){
        const target=order.find(i=>!g.own(i)&&s.owners[i]!==s.ally);
        if(target==null||enroute.some(i=>order.includes(i)))continue;
        let nodes=g.cities().filter(i=>(order.includes(i)||i===0)&&!s.armies.some(a=>a.k===at(i)));
        if(idx===1&&s.turn===0)continue;
        if((split||dip)&&nodes.length>1)nodes=nodes.filter(i=>i!==0);
        if(!nodes.length)continue;
        if(dip&&!g.own(0)&&!enroute.includes(0)){
          const best=nodes.sort((i,j)=>s.g[j]-s.g[i])[0];
          if(s.g[best]>s.g[0]*1.8+50){march(best,0,Math.floor(.72*s.g[best]));continue}
        }
        const from=nodes.sort((i,j)=>s.g[j]-s.g[i])[0];
        if(!g.count('barracks','oda',from))build(from,'barracks');
        raise(from);
        if(dip&&g.capacity()<2&&s.turn>=1)build(from,'port');
        const enemy=s.g[target]+(s.armies.find(a=>a.k===at(target))?.n||0);
        let n=Math.floor(s.g[from]*(split?.78:.83));
        if(split&&from===0&&s.turn===0)n=Math.floor(s.g[from]*.5);
        if(n<enemy*1.44||n<200)continue;
        march(from,target,n);
      }
      if(split&&g.own(1)&&g.own(2)&&!near){
        const p=g.f.tiles.find(t=>g.town(1).around.includes(t)&&['forest','river','mountain'].includes(t.type)&&t.town==null);
        if(p&&s.g[1]>20&&g.march(at(1),p.key,s.g[1]-12)){near++;commands.push(['guard',1,p.key,s.g[1]])}
      }
    }
    peak=Math.max(peak,g.troops().length);
    g.end();commands.push(['end']);
    if(s.turn===30)at30={...g.goals(),loss:s.stats.lost,dead:s.stats.dead,orders:s.stats.orders,manual:s.stats.recruits-s.stats.auto,...g.cash};
    if(verbose&&s.turn<=limit)console.log(style,s.turn,g.events.map(e=>e.msg),g.cities(),g.troops().map(a=>[a.n,g.f.tiles[g.target(a)].town]));
  }
  const result={style,t:s.turn,status:s.outcome||'進行中',...g.goals(),peak,near,at30,...s.stats,...g.cash,strength:g.strength(),actions:commands.length};
  if(record)return commands;
  return result;
}
module.exports.run=run;
if(require.main===module){
 const prev=campaign();
 console.log('統一',prev.s.turn,prev.s.stats,prev.strength(),prev.cash,prev.income());
 for(const style of ['mass','mass+auto','split','diplomacy','idle'])console.log(JSON.stringify(run(prev,style)));
}
