'use strict';
(() => {
const R=RF;
R.power=c=>c.army+2+c.b.fort*4;
R.status=(s,a,b)=>{const p=R.rel(s,a,b);return R.enemy(s,a,b)?'교전':p.pact?'통상 동맹':p.truce>s.turn?'휴전':p.trust>=5?'우호':p.trust<0?'긴장':'중립';};
R.diplomacy=(s,i,act)=>R.work(s,()=>{
 const h=s.cities[0],p=R.rel(s,0,i),war=R.enemy(s,0,i);
 if(act==='envoy'){
 if(war)return R.fail('교전 중입니다. 먼저 휴전을 맺으세요.');
 if(p.trust>=12)return R.fail('이미 최대 신뢰를 얻었습니다.');
 if(h.gold<15)return R.fail('사절 여비로 은화 15가 필요합니다.');
 h.gold-=15;p.trust=Math.min(12,p.trust+4);R.sign(s,i,1);
 }else if(act==='pact'){
 if(war||p.pact||p.trust<4||h.gold<20)return R.fail('체결 조건: 평시·신뢰 4 이상·은화 20');
 h.gold-=20;p.pact=true;s.renown+=4;R.sign(s,i,4);
 }else if(act==='withdraw'){
 if(!p.pact)return R.fail('해소할 수 있는 동맹이 없습니다.');
 p.pact=false;p.trust=-2;p.truce=s.turn+2;
 }else if(act==='peace'){
 if(!war||h.gold<12)return R.fail('교전 중에 은화 12로 휴전할 수 있습니다.');
 h.gold-=12;s.cities[i].gold+=12;p.war=0;p.truce=s.turn+6;p.trust=0;
 s.forces=s.forces.filter(f=>R.pair(f.a,f.b)!==R.pair(0,i));
 }else return R.fail('알 수 없는 조항입니다.');
 const msg=act==='pact'?`통상 동맹 체결: ${R.name(i)}. 통행세를 면제하고 수비를 지원.`:act==='withdraw'?`동맹 해소: ${R.name(i)}. 통행세가 부활하고 2계절 휴전으로 이행.`:act==='peace'?`휴전 체결: ${R.name(i)}, 6계절.`:`사절 도착: ${R.name(i)}. 신뢰 +4.`;
 R.log(s,'pact',msg,0,i);return R.result(true,msg);
});
R.strength=(s,a,b,attack=false)=>{
 let total=R.power(s.cities[a]);
 if(attack)total=s.cities[a].army+2+s.cities[a].b.fort;
 else for(const c of s.cities)if(c.id!==a&&c.id!==b&&R.rel(s,a,c.id).pact&&!R.rel(s,b,c.id).pact)total+=2;
 return total;
};
R.campaignIssue=(s,a,b,style)=>{
 const c=s.cities[a],p=R.rel(s,a,b),supply=style==='supply',food=supply?8:5,kit=supply?3:1;
 if(p.truce>s.turn||p.pact)return '휴전·동맹 기간에는 출정할 수 없습니다.';
 if(s.rights.some(r=>r.a===a&&r.b===b))return '징수권 이행 중입니다. 만료 후 다시 출정할 수 있습니다.';
 if(s.forces.some(f=>f.a===a||f.b===a||f.a===b||f.b===b))return '이 영지는 이미 전역 중입니다.';
 if(c.army<3||c.stock.grain<food||c.stock.tools<kit||c.gold<8)return `출정 조건: 3대·은화 8·곡물 ${food}·도구 ${kit}`;
 return '';
};
R.march=(s,a,b,style)=>{
 const issue=R.campaignIssue(s,a,b,style);if(issue)return R.fail(issue);
 const c=s.cities[a],p=R.rel(s,a,b),food=style==='supply'?8:5,kit=style==='supply'?3:1;
 c.gold-=8;R.change(c,'grain',-food);R.change(c,'tools',-kit);
 p.war=s.turn+4;p.trust=-7;p.pact=false;s.forces.push({a,b,style,t:s.turn+1});
 for(const other of s.cities)if(other.id!==a&&other.id!==b&&R.rel(s,b,other.id).pact){const rel=R.rel(s,a,other.id);rel.trust=Math.max(-9,rel.trust-3);rel.pact=false;}
 const msg=`${R.name(a)} 깃발 부대 출정, 목표 ${R.name(b)}. 가도가 막혔다.`;
 R.log(s,'march',msg,a,b);return R.result(true,msg);
};
R.sortie=(s,i,style)=>R.work(s,()=>R.march(s,0,i,style));
R.resolveBattles=s=>{
 for(const f of s.forces.filter(f=>f.t<=s.turn)){
 const a=s.cities[f.a],b=s.cities[f.b],atk=R.strength(s,f.a,f.b,true)+(f.style==='supply'?5:1),def=R.strength(s,f.b,f.a);
 const win=atk*(.82+R.rand(s)*.36)>=def*(.82+R.rand(s)*.36);
 const lostA=Math.min(a.army,win?1:3),lostB=Math.min(b.army,win?3:1);
 a.army-=lostA;b.army-=lostB;
 let detail='수비측이 가도를 지켰다.';
 if(win){const k=[...R.keys].sort((x,y)=>R.sites[f.b].base[R.keys.indexOf(y)]-R.sites[f.b].base[R.keys.indexOf(x)])[0];
 s.rights=s.rights.filter(r=>r.b!==f.b||r.k!==k);s.rights.push({a:f.a,b:f.b,k,left:6});
 const gold=Math.min(20,b.gold);b.gold-=gold;a.gold+=gold;detail=`배상 은화 ${gold} 및 ${R.goods[k].name} 징수권 6계절 획득.`;
 if(!f.a){s.expeditions++;s.renown+=6;R.sign(s,f.b,4);}
 }
 R.log(s,'battle',`${R.name(win?f.a:f.b)} 승리. 공세 ${atk}·수비 ${def}. ${R.name(f.a)} ${lostA}대, ${R.name(f.b)} ${lostB}대 손실. ${detail}`,f.a,f.b,null,win?1:-1);
 }
 s.forces=s.forces.filter(f=>f.t>s.turn);
 for(const r of s.rights){
 const a=s.cities[r.a],b=s.cities[r.b],q=Math.min(3,b.stock[r.k]);R.change(b,r.k,-q);R.change(a,r.k,q);r.left--;
 }
 s.rights=s.rights.filter(r=>r.left>0);
};
R.paths={
 guild:{name:'상인의 회랑',icon:'cart',desc:'교역량 120과 3개 영지의 후원 인장으로 대교에 큰 장을 엽니다.'},
 artisan:{name:'장인의 연교',icon:'tools',desc:'가공품 90과 공방·직조장 합계 4동으로 다리 위 공방을 세웁니다.'},
 banner:{name:'서약기의 성문',icon:'flag',desc:'동맹과 승전 합계 3건, 병력 8대로 다섯 영지의 길을 지킵니다.'}
};
R.seals=s=>Object.values(s.partners).filter(v=>v>=8).length;
R.allies=s=>s.cities.slice(1).filter(c=>R.rel(s,0,c.id).pact).length;
R.charter=s=>{
 const c=s.cities[0],base=[
 {name:'다리 어귀의 초석',cost:[42,12,0],req:[['영지 내 시설',R.level(c),5],['명성',s.renown,8]]},
 {name:'양안의 교각',cost:[85,20,5],req:[['영지 내 세대',c.pop,39],['명성',s.renown,27],['후원 인장',R.seals(s),1]]},
 {name:'새벽의 대교',cost:[175,32,10],req:[['명성',s.renown,55],...(s.path==='artisan'?[['영지 내 가공 누계',s.crafted,90],['공방과 직조장',c.b.forge+c.b.loom,4]]:s.path==='banner'?[['동맹과 승전',R.allies(s)+s.expeditions,3],['상비대',c.army,8]]:[['누적 교역량',s.tradeVolume,120],['후원 인장',R.seals(s),3]])]}
 ];return base[Math.min(2,s.stage)];
};
R.complete=(s,path)=>R.work(s,()=>{
 if(s.won)return R.fail('대교는 완성되었습니다.');
 if(s.stage===1&&!R.paths[path])return R.fail('다리 위에 쌓을 도시의 모습을 고르세요.');
 const p=R.charter(s),c=s.cities[0],[g,w,t]=p.cost;
 if(p.req.some(([,a,b])=>a<b)||!R.canPay(c,g,w)||c.stock.tools<t)return R.fail('건설 자재와 사업 조건을 확인하세요.');
 R.charge(c,g,w);R.change(c,'tools',-t);if(s.stage===1)s.path=path;s.stage++;
 const msg=`「${p.name}」 완공. ${s.stage===3?R.paths[s.path].name+'이(가) 열렸다!':'도하령의 풍경이 바뀌었다.'}`;
 s.won=s.stage===3;if(s.won)s.ending={t:s.turn,pop:c.pop,trade:s.tradeVolume,seals:R.seals(s)};
 s.history.push({t:s.turn,msg});R.log(s,'civic',msg);return R.result(true,msg);
});
})();
