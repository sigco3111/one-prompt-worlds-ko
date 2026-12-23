/* 一手の演出時計。行動は rules.js で確定済み。時間はすべて等速でのミリ秒。 */
window.Motion=(()=>{
'use strict';
const clamp=x=>Math.max(0,Math.min(x,1));
const smooth=x=>x*x*(3-2*x);
const span=(ms,from,to)=>clamp((ms-from)/(to-from));

// 技ごとの予備動作、最初の1マス、以降の1マス、接触後の余韻。
const beats={
  push:[158,84,0,235],
  gun: [168,105,30,206],
  jump:[140,125,0,200], // 途中は射程外。着地点ひとつで飛行全体を計る。
  crown:[172,148,0,204], // 光の数にかかわらず、四方の角先が同じ拍に着地。
  hook:[158,96,24,240],
  swap:[162,105,14,246],
  king:[185,106,0,232]
};
// 同じタイミングで二つ目の波と返事の音を出す。敵の空振りでも予備（56 ms）に収める。
const reply=a=>a.actor===0?64:a.hits.length?42:25;
function plan(a){
  if(!a)return {kind:'thread',total:340};
  if(a.kind==='cat')return {kind:'cat',total:248};
  const [prep,first,step,tail]=beats[a.kind];
  const stolen=a.actor===0, hit=a.hits.length>0;
  const damage=a.hits.some(h=>h.damage);
  const friendly=a.hits.some(h=>ClockRules.friendly(a,h));
  const broken=a.hits.some(h=>!a.after.units[h.id].hp);
  const launch=stolen?prep:hit?92:56;
  const travel=first+step*Math.max(0,a.cells.length-1);
  const impact=launch+(stolen||hit?travel:Math.min(102,travel));
  const stop=damage?(a.kind==='push'||broken?34:22):a.kind==='hook'?46:0;
  // 誰もいなくても、合わせ紋が応えたときだけ水面が静まる一拍を確保。
  let finish=hit?tail:stolen?154:a.other!=null?128:51;
  if(hit)finish+=broken?36:0;
  if(friendly)finish+=42;
  if(a.after.out==='win')finish+=176;
  if(a.after.out==='ko')finish+=104;
  const bell=a.after.out==='win'&&['shirabe','moon'].includes(ClockRules.king(a.after).skin)?
    impact+Math.round(finish*.4):undefined;
  return {kind:a.kind,launch,impact,stop,bell,total:impact+finish};
}
function sample(plan,ms,fast){
  const {kind,launch,impact,stop,bell,total}=plan;
  const progress=clamp(ms/total);
  if(kind==='thread'||kind==='cat')return {ms,total,fast,progress,move:smooth(progress)};
  const charge=clamp(ms/launch),flight=span(ms,launch,impact);
  const after=span(ms,impact,total);
  const moveTime=kind==='swap'?210:kind==='hook'?166:160;
  const k=span(ms,impact+stop,impact+stop+moveTime);
  const move=kind==='push'?1-(1-k)**3:smooth(k);
  const release=smooth(span(ms,impact+stop,impact+Math.min(222,total-impact-12)));
  const wind=smooth(span(ms,0,launch*.77))*(1-smooth(span(ms,launch*.77,launch+32)));
  const drive=smooth(span(ms,launch-24,launch+42))*(1-smooth(span(ms,impact+stop,Math.min(total,impact+stop+138))));
  return {ms,total,progress,fast,launch,impact,stop,bell,charge,flight,after,move,release,wind,drive};
}
return {plan,sample,reply};
})();
