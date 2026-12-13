// 内部状態を読んで戦い方ごとの極端な偏りを点検する。人の操作時間を表すものではない。
global.window = global;
require('../weave.js');
const {Sky,count}=Weave;
const plans={
  fire:(e,n)=>[0,null],
  first:(e,n)=>[0,n?1:null],
  frost:(e,n)=>[7,n?2:null],
  thunder:(e,n)=>[14,n?0:null],
  flow:(e,n)=>[n>=1?18:0,n?13:null],
  stars:(e,n)=>[n>=3?28:14,n?20:null],
  cat:(e,n)=>[n>=6?35:7,n?4:null],
  adapt:(e,n,sky)=>[e.boss?(n>=6?35:n>=3?28:0):sky.foes.length>2?14:7,n?0:null],
  stillArc:(e,n)=>[12,n?13:null],
  stillStar:(e,n)=>n>=3?[27,26]:[14,null],
  aimCat:(e,n)=>n>=6?[35,34]:[0,null],
  stillCat:(e,n)=>n>=6?[35,34]:[0,null],
};
function play(n,plan,seed,stationary){
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let sky=new Sky(n,false);
  let mouse={x:1300,y:400},main=0,echo=null;
  for(let frame=0;frame<60*155&&!sky.ended;frame++){
    if(frame%15===0){
      const foe=sky.foes.filter(e=>e.x<=1550).sort((a,b)=>a.x-b.x)[0];
      if(foe){mouse=stationary?{x:980,y:405}:{x:foe.x,y:foe.y};[main,echo]=plan(foe,n,sky);}
    }
    if(sky.foes.length)sky.fire(mouse,main,echo,Math.min(count(n)**2,3+n*2),Weave.part(n));
    sky.update(1/60);
  }
  return [sky.ended?sky.hp:-1,Math.round(sky.time)];
}
const cycles=+(process.argv[2]||2);
for(const [key,plan] of Object.entries(plans)){
  const row=[];
  for(let n=0;n<12;n++){
    let hp=0,s=0;
    for(let i=0;i<cycles;i++){
      const [v,t]=play(n,plan,i+42,key.startsWith('still'));hp+=v;s+=t;
    }
    row.push(Math.round(hp/cycles)+'/'+Math.round(s/cycles));
  }
  console.log(key.padEnd(9),row.join(' '));
}
