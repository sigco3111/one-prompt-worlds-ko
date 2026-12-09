'use strict';
// 現在の都市・相場・事業条件だけを読む。乱数の先読みや状態の書き換えはしない。
const assert=require('node:assert/strict');
for(const name of ['world','economy','politics','council'])require('../js/'+name+'.js');
const R=RF;
function decide(s,policy){
 const raid=policy==='raid',path=raid?'banner':policy;
 const h=s.cities[0],ch=R.charter(s),req=ch.req.every(([,a,b])=>a>=b),[gold,wood,tools]=ch.cost;
 const trade=(i,k,sell)=>({a:'trade',i,k,sell});
 const build=k=>({a:'build',k});
 const can=k=>R.canPay(h,...R.buildCost(h,k))&&h.b[k]<4;
 const buy=(k,atLeast=1)=>{
 const q=s.cities.slice(1).map(c=>R.quote(s,c.id,k,false)).filter(x=>x.qty>=atLeast).sort((a,b)=>a.unit-b.unit||b.qty-a.qty)[0];
 return q&&trade(q.other,k,false);
 };
 if(req&&h.gold>=gold&&h.stock.wood>=wood&&h.stock.tools>=tools)return {a:'complete',path};
 if(req&&h.stock.tools<tools){
 const offer=buy('tools');if(offer)return offer;
 if(!h.b.forge&&can('forge'))return build('forge');if(h.b.forge&&h.stock.iron<2){const ore=buy('iron');if(ore)return ore;}
 }
 if(!s.turn&&s.ap===2)return trade(1,'cloth',true);
 if(!h.b.mill&&can('mill'))return build('mill');
 if(!h.b.farm&&can('farm'))return build('farm');
 if(h.b.house<2&&can('house'))return build('house');
 if(!h.b.loom&&can('loom'))return build('loom');
 if(path==='artisan'){
 if(h.b.farm<2&&can('farm'))return build('farm');
 if(h.b.loom>=2&&!s.reserve&&h.pop<39)return {a:'reserve'};
 if(h.b.loom<4&&can('loom'))return build('loom');
 }
 if(path==='banner'){
 if(!h.b.fort&&can('fort'))return build('fort');
 if(h.army<8&&h.stock.tools<1){const tools=buy('tools');if(tools)return tools;}
 if(raid&&s.expeditions<2){
 const target=s.cities.slice(1).filter(c=>!R.campaignIssue(s,0,c.id,'supply')&&R.strength(s,0,c.id,true)+4>=R.strength(s,c.id,0)).sort((a,b)=>R.strength(s,a.id,0)-R.strength(s,b.id,0))[0];
 if(target)return {a:'sortie',i:target.id};
 if(h.stock.tools<3){const equip=buy('tools');if(equip)return equip;}
 }
 if(R.allies(s)<(raid?1:3)){
 const c=s.cities.slice(1).filter(c=>!R.enemy(s,0,c.id)&&!R.rel(s,0,c.id).pact).sort((a,b)=>R.rel(s,0,b.id).trust-R.rel(s,0,a.id).trust)[0];
 if(c&&h.gold>=30)return {a:R.rel(s,0,c.id).trust>=4?'pact':'envoy',i:c.id};
 }}
 if(req&&h.stock.wood<wood&&h.gold>gold+10){const o=buy('wood');if(o)return o;}
 const offers=[];
 for(const c of s.cities.slice(1)){
 for(const k of R.keys){
 const q=R.quote(s,c.id,k,true),reserve=k==='tools'?tools+1:k==='wood'?Math.min(wood,12):k==='grain'?6:0;
 if(q.qty<1||h.stock[k]-q.qty<reserve)continue;
 const wants=c.project.key===k,unsealed=(s.partners[c.id]||0)<8;
 offers.push({q,score:q.total+(wants?50:0)+(unsealed&&R.seals(s)<(path==='guild'?3:1)?45:0)});
 }}
 offers.sort((a,b)=>b.score-a.score);
 if(offers.length){const q=offers[0].q;return trade(q.other,q.k,true);}
 if(s.renown<55||R.seals(s)<1||path==='guild'&&R.seals(s)<3){
 const lacking=s.cities.slice(1).filter(c=>(s.partners[c.id]||0)<8&&!R.enemy(s,0,c.id)).sort((a,b)=>(s.partners[b.id]||0)-(s.partners[a.id]||0))[0];
 if(lacking&&h.gold>55&&!R.rel(s,0,lacking.id).pact)return {a:R.rel(s,0,lacking.id).trust>=4?'pact':'envoy',i:lacking.id};
 }
 return null;
}
function act(s,m){
 if(m.a==='trade')return R.trade(s,m.i,m.k,m.sell);
 if(m.a==='sortie')return R.sortie(s,m.i,'supply');
 if(m.a==='reserve'){s.reserve=true;return R.result(true,'穀物配分を変更');}
 if(m.a==='build')return R.buildHome(s,m.k);
 if(m.a==='complete')return R.complete(s,m.path);
 return R.diplomacy(s,m.i,m.a);
}
function check(s){
 assert(s.ap>=0&&s.ap<=2);for(const c of s.cities){assert(Number.isSafeInteger(c.gold)&&c.gold>=0);assert(c.army>=0&&c.pop>=8);
 for(const k of R.keys)assert(Number.isSafeInteger(c.stock[k])&&c.stock[k]>=0);
 for(const v of Object.values(c.b))assert(v>=0&&v<=4);
 if(c.id)assert(c.project.paid>=0&&c.project.paid<c.project.need);
 }
}
function run(seed,policy,horizon=64,stopAtWin=false){
 const s=R.newGame(seed),stats={trade:0,build:0,battle:0,pact:0,works:0,unrest:0};
 while(s.turn<horizon&&!(s.won&&stopAtWin)){
 if(policy!=='idle'&&!s.won){
 for(let n=0;n<2&&s.ap&&!s.won;n++){
 let m;if(policy==='fixed')m={a:'trade',i:1,k:'grain',sell:true};else m=decide(s,policy);
 if(!m)break;
 const res=act(s,m);if(policy!=='fixed')assert(res.ok,JSON.stringify(m)+res.msg);
 if(!res.ok)break;check(s);
 }}
 if(!s.won||!stopAtWin){R.nextSeason(s);for(const e of s.seasonEvents){if(e.a&&e.b&&e.type in stats)stats[e.type]++;if(e.a&&e.type==='civic')stats.works++;if(e.type==='battle')stats.unrest++;}}
 check(s);
 }
 return {s,stats};
}
function test(){
 const first=R.newGame(24),home=first.cities[0],partner=first.cities[1];
 const total=()=>home.gold+partner.gold,coin=total(),stock=home.stock.cloth+partner.stock.cloth;
 const sold=R.trade(first,1,'cloth',true);assert(sold.ok);assert.equal(total(),coin);assert.equal(home.stock.cloth+partner.stock.cloth+partner.project.paid,stock);
 assert.equal(first.ap,1);assert.equal(R.trade(first,1,'cloth',true).ok,false);assert.equal(first.ap,1);
 const clone=JSON.parse(JSON.stringify(first));for(let i=0;i<9;i++){R.nextSeason(first);R.nextSeason(clone);}assert.deepEqual(first,clone);
 // 季節生産を一段ずつ切り出し、加工・消費・徴税・在庫超過を手計算と照合する。
 const sample=R.newGame(1),v=sample.cities[0];sample.turn=1;
 v.b.loom=1;v.b.forge=1;v.stock.iron=2;R.produce(sample,v);
 assert.deepEqual(v.stock,{grain:16,wood:17,iron:0,tools:5,cloth:9});
 assert.equal(v.pop,21);assert.equal(v.gold,90);
 v.stock.wood=100;R.produce(sample,v);assert.equal(v.stock.wood,47);
 const r=R.newGame(21);assert(R.route(r,1,'iron',false).ok);
 const price=R.quote(r,1,'iron',false).unit,src=r.cities[1],dest=r.cities[0],prior=src.stock.iron;
 R.runRoutes(r);assert.equal(dest.stock.iron,4);assert.equal(src.stock.iron,prior-4);assert.equal(dest.gold,85-4*price);assert.equal(r.ap,1);
 R.rel(r,0,1).war=r.turn+2;R.runRoutes(r);assert.equal(dest.stock.iron,4);assert.equal(R.quote(r,1,'iron',true).qty,0);
 const g=R.newGame(21),mount=g.cities[1];assert(R.trade(g,1,'cloth',true).ok);
 R.change(mount,'cloth',7);R.offerProject(g,mount,7);
 assert.equal(g.gifts[0].k,'iron');const ore=mount.stock.iron;R.deliverGifts(g);
 assert.equal(g.cities[0].stock.iron,2);assert.equal(mount.stock.iron,ore-2);
 const battleResults=new Set();
 for(let seed=1;seed<=100;seed++){
 const ws=R.newGame(seed);assert(R.sortie(ws,3,'swift').ok);
 const a=ws.cities[0],b=ws.cities[3],money=a.gold+b.gold,grain=a.stock.grain+b.stock.grain;
 assert.equal(a.stock.grain,12);assert.equal(a.stock.tools,2);
 ws.turn++;R.resolveBattles(ws);assert.equal(a.gold+b.gold,money);assert.equal(a.stock.grain+b.stock.grain,grain);
 const e=ws.events.find(e=>e.type==='battle');battleResults.add(e.n);
 if(e.n>0){assert.equal(ws.rights[0].left,5);assert(R.campaignIssue(ws,0,3,'swift'));}
 }
 assert.equal(battleResults.size,2);
 const results=[];
 for(const policy of ['idle','fixed','guild','artisan','banner','raid']){
 const rows=Array.from({length:24},(_,i)=>run(i+1,policy,72,true));
 const wins=rows.filter(r=>r.s.won).map(r=>r.s.turn);
 const sum=fn=>rows.reduce((a,r)=>a+fn(r),0),avg=fn=>(sum(fn)/rows.length).toFixed(1);
 results.push({policy,wins:wins.length,turns:wins.length?Math.min(...wins)+'–'+Math.max(...wins):'—',renown:avg(r=>r.s.renown),trade:avg(r=>r.s.tradeVolume),victories:sum(r=>r.s.expeditions),foreignTrade:sum(r=>r.stats.trade),foreignBattle:sum(r=>r.stats.battle),foreignPact:sum(r=>r.stats.pact),publicWorks:sum(r=>r.stats.works)});
 }
 console.table(results);
 // 同じ期間、同じ設備投資の優先順で、売り先の選び方だけを変える。
 for(const adaptive of [false,true]){
 let volume=0,silver=0,projects=0,shipments=0;
 for(let seed=1;seed<=24;seed++){
 const w=R.newGame(seed),h=w.cities[0];
 for(let t=0;t<16;t++){
 for(let n=0;n<2;n++){
 const k=['loom','farm','mill','house'].find(b=>h.b[b]<(b==='house'?2:1));
 if(k&&R.canPay(h,...R.buildCost(h,k))){R.buildHome(w,k);continue;}
 const offers=w.cities.slice(1).filter(c=>adaptive||c.id===1).map(c=>R.quote(w,c.id,'cloth',true)).sort((a,b)=>b.total-a.total);
 if(!offers[0]?.qty)break;
 const deal=R.trade(w,offers[0].other,'cloth',true);volume+=deal.q.qty;silver+=deal.q.total;shipments++;
 }
 R.nextSeason(w);
 }
 projects+=w.history.length;
 }
 console.log(adaptive?'相場で輸出先を選択':'山岳へ固定輸出',{volume,silver,shipments,projects});
 }
 const s=run(24,'idle',48).s;console.table(s.cities.map(c=>({city:R.name(c.id),households:c.pop,facilities:R.level(c),works:c.works,gold:c.gold})));
 console.log('再現性・取引の銀と納入品の収支・政務の失敗時保持・各季在庫を確認');
}
module.exports={decide,act,run};
if(require.main===module){
 if(process.argv[2]==='move'){let data='';process.stdin.setEncoding('utf8');process.stdin.on('data',d=>data+=d);process.stdin.on('end',()=>console.log(JSON.stringify(decide(JSON.parse(data),process.argv[3]||'guild'))));}
 else test();
}
