'use strict';
globalThis.RF = {};
(() => {
const R = globalThis.RF;
R.goods = {
 grain:{name:'곡물',price:3,icon:'grain'}, wood:{name:'목재',price:4,icon:'wood'},
 iron:{name:'철광',price:5,icon:'iron'}, tools:{name:'도구',price:10,icon:'tools'},
 cloth:{name:'직물',price:8,icon:'cloth'}
};
R.keys = Object.keys(R.goods);
R.sites = [
 {name:'로완',en:'ROWAN',land:'강변의 가도',role:'도하령',mark:'bridge',color:'#a44d32',x:414,y:276,base:[4,2,0,0,0],initial:[17,16,0,3,7]},
 {name:'발덴',en:'VALDEN',land:'북방 국경의 산악',role:'광산후령',mark:'peak',color:'#586777',x:442,y:112,base:[0,1,7,0,0],initial:[10,6,24,3,0]},
 {name:'엘름',en:'ELM',land:'서쪽의 옛 숲',role:'삼림백령',mark:'tree',color:'#43694c',x:184,y:205,base:[2,7,0,0,0],initial:[11,25,0,1,2]},
 {name:'아우레아',en:'AUREA',land:'남부의 평야',role:'곡창령',mark:'wheat',color:'#a07733',x:253,y:402,base:[8,1,0,0,0],initial:[28,6,0,2,1]},
 {name:'마레아',en:'MAREA',land:'동쪽의 만',role:'자유항',mark:'ship',color:'#407981',x:648,y:302,base:[4,0,0,0,3],initial:[16,5,1,1,17]}
];
R.buildings = {
 farm:{name:'계단밭',cost:[14,4],icon:'grain',desc:'계절마다 곡물 +3. 평야에서는 +5.'},
 mill:{name:'제재소',cost:[18,5],icon:'wood',desc:'계절마다 목재 +2. 숲에서는 +4.'},
 mine:{name:'채광장',cost:[24,7],icon:'iron',desc:'산악의 광맥에서 계절마다 철광 +4.'},
 forge:{name:'대장간',cost:[26,8],icon:'tools',desc:'계절마다 철광 2와 목재 1로 도구 2를 만든다.'},
 loom:{name:'직조장',cost:[22,6],icon:'cloth',desc:'계절마다 곡물 2로 직물 2를 만든다.'},
 house:{name:'연립 주택',cost:[16,5],icon:'house',desc:'정착 가능한 세대 +12. 인구가 늘면 세수도 늘어난다.'},
 market:{name:'대상 여관',cost:[27,8],icon:'cart',desc:'교역 적재량 +2, 정기편 칸 +1. 계절마다 시장세 +1.'},
 fort:{name:'성채 병영',cost:[30,9],icon:'flag',desc:'수비력 +4. 도구 1과 곡물 1이 있으면 계절마다 1대를 모병.'}
};
R.projects=[
 {name:'석공 조합 회관',key:'tools',qty:12,build:'house'},
 {name:'직기 대시장',key:'cloth',qty:14,build:'market'},
 {name:'성문 개축',key:'wood',qty:20,build:'fort'},
 {name:'겨울나기 곡창',key:'grain',qty:24,build:'farm'},
 {name:'물레방아 톱니',key:'iron',qty:16,build:'mill'}
];
R.seasons=['봄','여름','가을','겨울'];
R.date=t=>`${Math.floor(t/4)+1}년차 ${R.seasons[t%4]}`;
R.values=(arr=[])=>Object.fromEntries(R.keys.map((k,i)=>[k,arr[i]||0]));
R.level=c=>Object.values(c.b).reduce((a,b)=>a+b,0);
R.plots=c=>c.plots||Object.entries(c.b).flatMap(([k,n])=>Array(n).fill(k));
R.addFacility=(s,c,k)=>{
 if(c.b[k]>=4)return;
 c.plots=R.plots(c);c.plots.push(k);c.b[k]++;
 c.lastChange={k,t:s.turn,index:c.plots.length-1};
};
R.clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
R.rand=s=>{s.rng=(Math.imul(1664525,s.rng)+1013904223)>>>0;return s.rng/4294967296};
R.pair=(a,b)=>[Math.min(a,b),Math.max(a,b)].join('-');
R.rel=(s,a,b)=>s.pairs[R.pair(a,b)];
R.enemy=(s,a,b)=>R.rel(s,a,b).war>s.turn;
R.log=(s,type,message,a=0,b=null,k=null,n=0)=>{
 const e={id:++s.serial,t:s.turn,type,message,a,b,k,n};
 s.events.unshift(e);if(s.events.length>120)s.events.pop();
 s.seasonEvents.push(e);return e;
};
R.setProject=(s,c,index)=>{
 const p=R.projects[index];c.project={index,key:p.key,need:p.qty+Math.min(12,c.works*2),paid:0,gift:0,age:0};
};
R.newGame=(seed=Date.now()>>>0)=>{
 const s={version:1,seed,rng:seed,turn:0,ap:2,serial:0,events:[],seasonEvents:[],pairs:{},routes:[],forces:[],rights:[],stage:0,path:null,won:false,
 renown:0,tradeVolume:0,crafted:0,expeditions:0,partners:{},history:[],gifts:[],reserve:false,weather:null,report:null};
 s.cities=R.sites.map((d,i)=>{
 const c={id:i,gold:i?100:85,pop:i?23:20,army:i===1?8:4,stock:R.values(d.initial),works:0,b:Object.fromEntries(Object.keys(R.buildings).map(b=>[b,0])),reason:'영지 내 대비를 갖추는 중',lastNet:R.values(),lastChange:null};
 c.b.house=1;c.b[['market','mine','mill','farm','loom'][i]]=1;
 if(i===1)c.b.forge=1;
 if(i){c.pop+=Math.floor(R.rand(s)*6);R.setProject(s,c,[0,1,0,2,4][i]);}
 return c;});
 for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)s.pairs[R.pair(a,b)]={trust:0,pact:false,war:0,truce:0,traffic:0};
 R.log(s,'civic','도하령의 영주에 취임. 다섯 영지를 잇는 대교의 터가 정해졌다.');
 return s;
};
R.change=(c,k,n)=>{if(!Number.isInteger(n)||!Number.isFinite(n)||c.stock[k]+n<0)throw Error('재고 계산 불일치');c.stock[k]+=n;};
R.canPay=(c,g,w=0)=>c.gold>=g&&c.stock.wood>=w;
R.charge=(c,g,w=0)=>{c.gold-=g;R.change(c,'wood',-w)};
R.result=(ok,msg,extra={})=>({ok,msg,...extra});
R.fail=msg=>R.result(false,msg);
R.work=(s,fn)=>{if(s.ap<=0)return R.fail('이번 계절의 정무는 끝났습니다. 계절을 넘기면 2회로 돌아옵니다.');let res=fn();if(res.ok)s.ap--;return res;};
R.name=i=>R.sites[i].name;
})();
