'use strict';
(() => {
const R=RF;
R.target=(c,k)=>{
 const home={grain:Math.ceil(c.pop/3)+4,wood:13,iron:2+c.b.forge*5,cloth:4+Math.floor(c.pop/12),tools:5+c.b.fort*2};
 return home[k]+(c.project?.key===k?Math.min(16,c.project.need-c.project.paid):0);
};
R.price=(c,k)=>Math.max(1,Math.round(R.goods[k].price*R.clamp(1.12+(R.target(c,k)-c.stock[k])/(R.target(c,k)+5),0.45,2.1)));
R.capacity=c=>6+c.b.market*2;
R.quote=(s,other,k,sell,limit=Infinity)=>{
 const h=s.cities[0],c=s.cities[other],p=R.rel(s,0,other),seller=sell?h:c,buyer=sell?c:h;
 const toll=p.pact?0:1,unit=Math.max(1,R.price(c,k)+(sell?-toll:toll));
 const qty=R.enemy(s,0,other)?0:Math.max(0,Math.min(R.capacity(h),seller.stock[k],Math.floor(buyer.gold/unit),limit));
 return {qty,unit,total:qty*unit,sell,k,other};
};
R.sign=(s,i,n)=>{
 if(!i)return;
 s.partners[i]=(s.partners[i]||0)+n;
};
R.exchange=(s,a,b,k,n,unit)=>{
 const seller=s.cities[a],buyer=s.cities[b];
 if(n<1||seller.stock[k]<n||buyer.gold<n*unit)return false;
 R.change(seller,k,-n);R.change(buyer,k,n);buyer.gold-=n*unit;seller.gold+=n*unit;
 const rel=R.rel(s,a,b);rel.traffic+=n;rel.trust=R.clamp(rel.trust+1,-9,12);
 return true;
};
R.trade=(s,i,k,sell,limit=Infinity,automatic=false)=>{
 function perform(){
 const q=R.quote(s,i,k,sell,limit);
 if(!q.qty)return R.fail(R.enemy(s,0,i)?'교전 중인 가도는 폐쇄되어 있습니다.':'재고 또는 구매자의 자금이 부족합니다.');
 const [a,b]=sell?[0,i]:[i,0];R.exchange(s,a,b,k,q.qty,q.unit);
 const commission=sell&&s.cities[i].project.key===k;
 if(commission)R.offerProject(s,s.cities[i],q.qty,true);
 s.tradeVolume+=q.qty;s.renown+=commission?2:1;R.sign(s,i,commission?3:1);
 const msg=`${R.name(a)} → ${R.name(b)} ${R.goods[k].name} ${q.qty}개. 영지 금고 ${sell?'+':'−'}${q.total}은화${commission?', 공사에 납입':''}.`;
 R.log(s,automatic?'route':'trade',msg,a,b,k,q.qty);return R.result(true,msg,{q});
 }
 return automatic?perform():R.work(s,perform);
};
R.route=(s,i,k,sell)=>{
 const idx=s.routes.findIndex(r=>r.i===i&&r.k===k&&r.sell===sell);
 if(idx>=0){s.routes.splice(idx,1);return R.result(true,'정기편을 해지했습니다.');}
 return R.work(s,()=>{
 if(R.enemy(s,0,i))return R.fail('교전이 끝나면 가도가 열립니다.');
 if(s.routes.length>=s.cities[0].b.market)return R.fail('대상 여관을 증축하면 정기편 칸이 늘어납니다.');
 const price=R.quote(s,i,k,sell).unit;
 s.routes.push({i,k,sell,price,remaining:6});return R.result(true,`6계절 정기편을 마련. 기준은 개당 ${price}은화.`);});
};
R.runRoutes=s=>{
 for(const r of s.routes){
 const q=R.quote(s,r.i,r.k,r.sell,4);
 if(q.qty&&(r.sell?q.unit>=r.price:q.unit<=r.price)&&(!r.sell||s.cities[0].stock[r.k]-q.qty>=(r.k==='grain'?6:2)))R.trade(s,r.i,r.k,r.sell,4,true);
 r.remaining--;
 }
 s.routes=s.routes.filter(r=>r.remaining>0);
};
R.buildCost=(c,k)=>R.buildings[k].cost.map((v,i)=>v+c.b[k]*(i?2:8));
R.build=(s,id,k)=>{
 const c=s.cities[id],b=R.buildings[k],[g,w]=R.buildCost(c,k);
 if(k==='mine'&&id!==1)return R.fail('이 땅에는 철 광맥이 없습니다.');
 if(c.b[k]>=4)return R.fail('이 시설은 최대 규모입니다.');
 if(!R.canPay(c,g,w))return R.fail(`건설 필요: 은화 ${g}·목재 ${w}`);
 R.charge(c,g,w);R.addFacility(s,c,k);
 const msg=`${R.name(id)}에 ${b.name} 완공(${c.b[k]}번째 동).`;
 if(id===0)s.renown++;R.log(s,'build',msg,id,null,k);return R.result(true,msg);
};
R.buildHome=(s,k)=>R.work(s,()=>R.build(s,0,k));
R.produce=(s,c)=>{
 const before={...c.stock},d=R.sites[c.id],b=c.b;
 const yieldByKey=R.values(d.base);
 yieldByKey.grain+=b.farm*(c.id===3?5:3)+(s.turn%4===2?3:0)-(s.turn%4===3?2:0);
 yieldByKey.wood+=b.mill*(c.id===2?4:2);yieldByKey.iron+=b.mine*4;
 if(s.weather?.i===c.id)yieldByKey[s.weather.k]+=s.weather.delta;
 for(const k of R.keys)R.change(c,k,Math.max(0,yieldByKey[k]));
 const need=Math.ceil(c.pop/8),food=Math.min(need,c.stock.grain);R.change(c,'grain',-food);
 const forge=Math.min(b.forge,Math.floor(c.stock.iron/2),c.stock.wood);
 R.change(c,'iron',-2*forge);R.change(c,'wood',-forge);R.change(c,'tools',2*forge);
 const grainForWork=Math.max(0,c.stock.grain-(!c.id&&s.reserve?need*2:0));
 const loom=Math.min(b.loom,Math.floor(grainForWork/2));R.change(c,'grain',-2*loom);R.change(c,'cloth',2*loom);
 if(!c.id)s.crafted+=2*(forge+loom);
 if(food<need)c.pop=Math.max(8,c.pop-2);
 else if(c.stock.grain>=2&&c.pop<22+b.house*12)c.pop++;
 if(c.stock.cloth>0&&s.turn%2===0)R.change(c,'cloth',-1);
 if(c.stock.tools>0&&s.turn%3===0)R.change(c,'tools',-1);
 const recruit=Math.min(b.fort,c.stock.tools,c.stock.grain,Math.max(0,6+b.fort*4-c.army));
 R.change(c,'tools',-recruit);R.change(c,'grain',-recruit);c.army+=recruit;
 c.gold+=Math.max(1,Math.floor(c.pop/5)+b.market-Math.floor(c.army/5));
 for(const k of R.keys){
 const cap=36+b.market*8+b.house*3;
 if(c.stock[k]>cap)R.change(c,k,-(c.stock[k]-cap));
 c.lastNet[k]=c.stock[k]-before[k];
 }
};
R.specialty=['grain','iron','wood','grain','cloth'];
R.offerProject=(s,c,n,fromHome=false)=>{
 const p=c.project,k=p.key,q=Math.min(n,c.stock[k],p.need-p.paid);
 if(fromHome)p.gift=(p.gift||0)+q;
 R.change(c,k,-q);p.paid+=q;
 if(p.paid<p.need)return;
 const def=R.projects[p.index];c.works++;R.addFacility(s,c,def.build);
 R.log(s,'civic',`${R.name(c.id)}에서 「${def.name}」 낙성. 다음 공사를 발주.`,c.id);
 if(p.gift>=Math.ceil(p.need/4)){
 const specialty=R.specialty[c.id],msg=`${R.name(c.id)}의 「${def.name}」에 ${R.goods[k].name} ${p.gift}개를 납입. 낙성 답례는 ${R.goods[specialty].name} 4계절분.`;
 (s.gifts||=[]).push({i:c.id,k:specialty,left:4});s.renown+=2;R.sign(s,c.id,2);
 s.history.push({t:s.turn,msg});R.log(s,'gift',msg,c.id,0,specialty);
 }
 const candidates=R.projects.map((v,i)=>({i,score:(c.stock[v.key]<R.target(c,v.key)?2:0)+R.rand(s)*5-(i===p.index?10:0)})).sort((a,b)=>b.score-a.score);
 R.setProject(s,c,candidates[0].i);
};
R.deliverGifts=s=>{
 for(const gift of s.gifts||[]){
 const c=s.cities[gift.i],q=R.enemy(s,0,gift.i)?0:Math.min(2,Math.max(0,c.stock[gift.k]-3));
 if(q){R.change(c,gift.k,-q);R.change(s.cities[0],gift.k,q);R.log(s,'gift',`${R.name(gift.i)}의 공사에서 답례품 ${R.goods[gift.k].name} ${q}개가 도착.`,gift.i,0,gift.k,q);}
 gift.left--;
 }
 s.gifts=(s.gifts||[]).filter(g=>g.left>0);
};
R.hints=s=>s.cities.slice(1).map(c=>{
 const k=c.project.key,q=R.quote(s,c.id,k,true,c.project.need-c.project.paid);
 return {i:c.id,k,q,need:c.project.need-c.project.paid,score:(q.qty?20:0)+q.unit/R.goods[k].price+c.project.age*.01};
}).sort((a,b)=>b.score-a.score);
})();
