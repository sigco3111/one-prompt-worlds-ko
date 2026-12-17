// ゲーム本体の固定時間処理を呼ぶ。相手の操作を明示し乱数の影響を外す。
global.window=global;require('../vendor/three.min.js');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ok=require('node:assert/strict');
for(let s of ['motion','duel'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'..',s+'.js'),'utf8'));
function trial(dist,frames,script,prep=()=>{}){
 let events=[],duel=new Duel({dist,notify:e=>events.push([t,e.type,e.id,e.count])}),t=0;
 let [a,b]=duel.fighters;prep(a,b,duel);
 for(;t<frames;t++){
   let [p={},c={}]=script(t,a,b,duel);
   duel.step(p,c);
   for(let f of [a,b])if(!pose(f).head.toArray().every(Number.isFinite))throw Error('非数値')
 }
 return {a,b,events,duel,types:events.map(e=>e[1])}
}
for(let act of ['cut','drop','thrust','kick','sun']){
 for(let side of [0,1]){
  let cast=dist=>trial(dist,95,t=>side?[{},{key:t===0?act:null}]:[{key:t===0?act:null}]);
  const near=cast(act==='kick'?1.13:1.7);
  ok(near.types.includes('hit'),act);
  ok.equal(near.types.filter(t=>t==='hit').length,1);
  ok(!cast(3.7).types.includes('hit'))
 }
}
let attack=(key,controller,d=1.86)=>trial(d,115,t=>[controller(t),t?{}:{key}]);
let guard=attack('drop',()=>({guard:true}));ok(guard.types.includes('block'));ok.equal(guard.a.hp,100);
const rep=attack('drop',t=>({guard:t===30,key:t===37?'drop':null}));
console.log('弾きから反撃',rep.events);ok(rep.types.includes('parry'));ok(rep.types.includes('reply'));
for(let move of ['drop','thrust','cut']){
 let r=attack(move,t=>({evade:t===10,side:t===10?1:0}));
 console.log('軸',move,r.events);ok.equal(r.types.includes('hit'),move==='cut')
}
ok(attack('kick',()=>({guard:true}),1.1).types.includes('break'));
ok(attack('sun',()=>({guard:true})).types.includes('break'));
let combo=trial(1.5,105,t=>[{key:[0,16].includes(t)?'cut':null}]);
console.log('連係',combo.events);ok(combo.events.some(e=>e[3]===2));
let clash=false;for(let n=2;n<=14;n++){
 const r=trial(1.75,65,t=>[{key:n===t?'cut':null},{key:t===0?'cut':null}]);
 if(r.types.includes('clash'))clash=true
}
ok(clash);
for(let cause of ['RING OUT','K.O.','TIME UP']){
 let d=trial(1.87,112,t=>[{key:!t?'drop':null}],(a,b,duel)=>{
   if(cause==='RING OUT'){b.x=4.31;a.x=2.44}
   if(cause==='K.O.')b.hp=1;
   if(cause==='TIME UP'){duel.time=5;b.hp=69}
 });
 ok.deepEqual(d.duel.outcome,{reason:cause,win:0})
}
let raw=trial(2,800,t=>[{fwd:-1},{fwd:-1}]);ok(!raw.duel.outcome);
console.log('基本判定 OK')
