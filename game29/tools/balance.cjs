// node tools/balance.cjs。公開規則だけで、異なる優先順位の行動を最後まで試す。
const assert=require('node:assert/strict');
require('../rules.js');
const R=global.Realm;
function campaign(mode){
 const s=R.start(),result=[];
 let seed=10;
 const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 for(const ch of [1,2]){
  const used={},start=s.month;
  let peace=0;
  for(let t=0;!R.done(s);t++){
   if(t>900)throw Error(JSON.stringify(s));
   const q=R.council(s);
   const candidates=R.cities(s).filter(c=>!R.home(s,c.id)&&R.path(s,c.id)).map(c=>({...c,...R.battle(s,c.id)}));
   const trading=mode.startsWith('通商');
   const rank=c=>trading&&R.deal(s,c.id)?-1e6+c.def:c.def;
   candidates.sort((a,b)=>rank(a)-rank(b));
   const target=candidates[0];
   const i=target.id;
   let action;
   if(q)action=['policy',0,q[trading?3:4][0]];
   else if(s.ap){
    const place=R.cities(s).filter(c=>s.land[c.id].status==='home'&&s.land[c.id].build.length<R.slots(s,c.id));
    const plans=ch===1?['market','camp','farm','camp']:['camp','market','farm','camp','market','camp','farm','camp'];
    const k=plans[used.build||0];
    if(mode!=='軍勢のみ'&&k&&place.length&&(!used.build||(!target.win||rnd()<.23))){
      const at=place.find(c=>c.good===k) || place[0];action=['build',at.id,k];
    }else if(trading&&R.deal(s,i)) action=[s.land[i].status==='trade'?'ally':'trade',i];
    else if(target.win)action=['attack',i];
    else if(mode==='通商＋大募兵'&&ch===2&&s.g>=R.recruit(s,true).g&&s.f>=R.recruit(s,true).f)action=['recruit',s.pos,'mass'];
    else action=['recruit',s.pos];
   }
   if(action&&R.order(s,...action))used[action[0]]=(used[action[0]]||0)+1;
   else {if(s.ap===2)peace++;assert.ok(R.next(s));}
   assert.ok(s.g>=0&&s.f>=0&&s.n>=1000);
  }
  result.push({mode,ch,months:s.month-start,peace,...used,g:s.g,f:s.f,n:s.n,inc:R.income(s)});
  if(ch===1){
    const x=R.income(s),n=s.n;
    assert.ok(R.cross(s));assert.equal(R.income(s).g,x.g);assert.equal(R.income(s).f,x.f);assert.equal(s.n,n+25000);
  }
 }
 assert.ok(R.done(s));return result;
}
for(const mode of ['軍勢のみ','開発','通商','通商＋大募兵'])console.log(campaign(mode));

