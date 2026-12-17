// Node単体で本編の固定フレーム処理を検査
global.window=global;
require('../vendor/three.min.js');
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
for(let file of ['motion','duel'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'..',file+'.js'),'utf8'));
function seed(i){return ()=>((i=(Math.imul(i,1664525)+1013904223)>>>0)/4294967296)}
function run(kind,level,i){
 let stat={chain:0,parry:0},duel=new Duel({level,rng:seed(i+548+77*i),notify:e=>{
   if(e.type==='parry'&&e.id===1)stat.parry++;
   if(e.count>stat.chain)stat.chain=e.count;
 }});
 let [p,c]=duel.fighters,next=0,order={},w=0;
 while(!duel.outcome&&w++<5400){
   const m=MOVES[1][c.act],d=distance(p,c);
   if(w>=next){
     next=w+6;
     order={fwd:d>1.52?1:0};
     if(kind==='guard')order={guard:true};
     else if(kind==='step'||kind==='read'){
       if(m&&c.u>=12&&c.u<m.beat+2&&d<2.7){
         if((c.act==='drop'||c.act==='thrust')&&kind==='step'){order={side:1,evade:true};next=w+18}
         else order={guard:true}
       }else if(c.act==='stagger'||c.act==='hurt'||(m&&c.u>m.beat+1)||d<1.26){
          order.key=c.act==='stagger'?'drop':p.act==='back'?'drop':d>1.92?'thrust':'cut'
       }else if(d>2.8)order.fwd=1;
       else order={fwd:d<1.68?-1:0};
     }else if(d<({kick:1.32,thrust:2.48,drop:2.15,sun:2.35}[kind]||1.96)){
       order.key=kind==='combo'?(p.act==='back'?'drop':'cut'):kind
     }
   }
   duel.step(order); order={fwd:order.fwd,side:order.side,guard:order.guard};
 }
 if(!duel.outcome) throw Error('進行停止');
 return {...stat,...duel.outcome,w}
}
for(let kind of ['cut','drop','thrust','kick','sun','combo','guard','step','read']){
 let summary={kind};
 for(let level of [0,1,2]){
  const a=Array.from({length:Number(process.argv[2]||20)},(_,i)=>run(kind,level,i));
  let wins=a.filter(s=>s.win===0).length;
  summary[level]=[wins,Math.max(...a.map(s=>s.chain)),a.filter(s=>s.reason==='RING OUT').length,Math.round(a.reduce((s,v)=>s+v.w,0)/a.length/60),a.reduce((s,v)=>s+v.parry,0)]
 }
 console.log(JSON.stringify(summary))
}
