// 第4章の設計比較専用。実装した助けの札と設計の照合は check.js。
'use strict';
const A=require('node:assert/strict');
const M=require('./model'), S=require('./search'), base=require('./boards');
const proposals=require('./castle_boards'), R=require('../../rules');
const byId=id=>base.find(b=>b.id===id);
const {source,choices}=require('./castle_moves');

// 検算。普通の手は本体の play。借りる手だけは既存の予測・敵予告から一手を合成する。
// 採用前の検算を再現するため、本体に渡す面から loan を外しておく。
function reference(l,s,m) {
  if(m.i!==source(l))return R.play(s,m.i,m.d);
  const events=[];
  const act=a=>{ s=R.preview(s,a); events.push(a); };
  act(R.trace(s,0,m.k,m.d));
  for(let id=1;!s.out&&id<s.units.length;id++)if(s.units[id].hp)act(R.forecast(s,id));
  if(s.memory)s.memory=R.remember(events[0]);
  s.turn++;s.stolen=m.i;
  s.left--;
  if(!s.left&&!s.out)s.out='time';
  return {s,events};
}
function compare(l,s,live,m,r) {
  const actual=reference(l,live,m), b=actual.s;
  A.deepEqual(r.log.map(a=>[a.id,a.k,a.d,a.from,a.cells,a.other,
    a.hits.map(h=>[h.target,h.q,h.to,h.damage,h.via])]),
    actual.events.map(a=>[a.actor,a.kind,a.d,a.from,a.cells,a.other??-1,
      a.hits.map(h=>[h.id,h.p,h.to,h.damage,!!h.via])]));
  A.deepEqual([r.s.t,l.limit-r.s.t,r.s.p,r.s.h,r.s.out,r.s.cross,r.s.ban],
    [b.turn,b.left,b.units.map(u=>u.hp?u.p:-1),b.units.map(u=>u.hp),b.out,b.cross,b.stolen]);
  if(live.memory)A.deepEqual(b.memory,r.s.memory);
  A.equal(s.t+1,b.turn);
  return b;
}

// 同じ状態から先の勝利列を共有。そこまでの入力が違えば別に数える。
function solve(l,verify=false) {
  const memo=new Map();
  let edges=0,events=0;
  function visit(s,live) {
    const key=M.key(l,s);
    if(memo.has(key))return memo.get(key);
    const list=choices(l,s),wins=[];
    A.ok(list.length>0);
    if(verify) {
      const legal=R.moves(live).map(a=>[''+a.source+a.d,a.kind,a.cells]);
      if(l.loan&&live.stolen!==source(l)) {
        const kind=R.skill(live,{kind:l.loan});
        for(const d of R.isFour(kind)?[4]:[0,1,2,3]){
          const a=R.trace(live,0,kind,d);
          if(a.cells.length)legal.push([''+source(l)+d,a.kind,a.cells]);
        }
      }
      A.deepEqual(list.map(m=>[m.code,m.k,m.cells]),legal);
    }
    for(const m of list) {
      const r=M.play(l,s,m);
      const child=verify?compare(l,s,live,m,r):null;
      edges++;events+=r.log.length;
      if(!r.s.out)for(const end of visit(r.s,child))wins.push(m.code+end);
      else if(r.s.out==='win')wins.push(m.code);
    }
    memo.set(key,wins);
    return wins;
  }
  const init=M.start(l),paths=visit(init,verify?R.start({...l,loan:null}):null).sort();
  return {paths,states:memo.size,edges,events,legal:choices(l,init).length};
}
function replay(l,path) {
  let s=M.start(l);
  const turns=[];
  for(const code of path.match(/../g)){
    const m=choices(l,s).find(m=>m.code===code);
    A.ok(m,l.id+' 不能な入力 '+code);
    const r=M.play(l,s,m);
    turns.push({before:s,m,...r});
    s=r.s;
  }
  return turns;
}
const returnsTo=(turns,id)=>turns.some(t=>t.log.some(a=>a.id===id&&
  a.hits.some(h=>h.target===id&&h.via&&h.damage)));
const redirects=(l,turns)=>turns.some(t=>
  (t.m.i===source(l)?l.loan:l.enemies[t.m.i-1]?.[0])==='echo'&&t.m.d!==t.before.memory[1]);
const distinct=paths=>new Set(paths.map(p=>p.slice(0,2))).size;
const at=(l,path)=>replay(l,path).at(-1).s;
const [forest,stars,moon]=proposals;
const required={
  N20:['0120','0154','54'],
  N22:['211001','211003','211050','215001','215003','215010'],
  N24:['2340543020','2340543040']
};
const counts={N20:[8,72,293,1],N22:[88,749,2421,4],N24:[829,5933,18003,2]};

let total=0;
for(const original of base){
  const l=proposals.find(b=>b.id===original.id)??original;
  if(l===original){
    const result=S.run(l,{firstOnly:true});
    A.equal(result.best.min,l.par);
    A.equal(result.withCross?.min,l.par);
    total+=result.best.min;
  }else{
    const cells=[l.cat,...l.walls,...l.enemies.map(u=>u[1])];
    A.equal(new Set(cells).size,cells.length);
    A.ok(cells.concat(l.pair).every(q=>Number.isInteger(q)&&q>=0&&q<25));
    A.ok(l.pair.length===2&&l.pair[0]!==l.pair[1]&&!l.pair.some(q=>l.walls.includes(q)));
    A.equal(l.enemies.length,4);
    const {paths,states,edges,events,legal}=solve(l,true);
    A.deepEqual(paths,required[l.id]);
    const min=Math.min(...paths.map(p=>p.length/2)),gold=paths.filter(p=>p.length<=l.par*2&&at(l,p).cross);
    A.equal(l.par,min); A.ok(gold.includes(l.path));
    A.deepEqual([states,edges,events,gold.length],counts[l.id]);
    total+=min;
    console.log(l.id,'局面・入力・行動',states,edges,events,'勝利列',paths.join(' / '),'金',gold.length,
      '初手（最短・上限・合法）',distinct(paths.filter(p=>p.length===min*2)),distinct(paths),legal);
    const turns=replay(l,l.path);
    for(const t of turns)console.log(' ',t.m.code,'リラ・主・同士討ち',t.s.h[0],t.s.h.at(-1),t.s.cross);
    A.equal(solve({...l,pair:null}).paths.length,0);
    if(l.loan){
      A.deepEqual(solve({...l,loan:null}).paths,l===forest?['0120']:l===stars?['211001','211003']:[]);
      const borrowed=at(l,'54');
      A.equal(borrowed.ban,5);
      A.ok(!choices(l,borrowed).some(m=>m.i===5));
    }
    if(l===stars||l===moon)for(const p of paths){
      const r=replay(l,p);
      A.ok(returnsTo(r,0)&&redirects(l,r));
      if(l===moon)A.ok(returnsTo(r,4)&&r.at(-1).s.cross>0);
      if(l===stars)A.equal(r.at(-1).s.cross,Number(r.at(-1).m.k==='cat'));
    }
  }
  if(l.chapter===4){
    const ref=S.run(original),b=ref.best;
    console.log(' 基準',original.id,'最短・最短列・金・全勝利列',b.min,b.ways,ref.withCross.ways,b.all,'初手（最短・上限・合法）',b.first.length,b.within,ref.legal);
  }
}
A.equal(total,76);
console.log('24面で金、最短合計',total,'手');

// 同じ火球を借りても、鳥が動くかと次に誰が貸せるかは異なる。
const bell=replay(stars,'2150').at(-1),bird=replay(stars,'2110').at(-1);
A.deepEqual(bell.log.map(a=>a.id),[0,1,4]);
A.deepEqual(bird.log.map(a=>a.id),[0,4]);
A.equal(bell.s.ban,5);
A.equal(bird.s.ban,1);
A.deepEqual(bell.s.memory,['gun',0]);
A.deepEqual({...bell.s,ban:1},bird.s);
A.deepEqual(at(moon,'234054').memory,['crown',4]);
A.equal(at(moon,'23405430').cross,2);
A.equal(at(moon,'2340543020').cross,3);

// 元の向きの試作と、表裏の関係にした配置で勝利列の対応を検算する。
const originalKing=byId('N24');
const early={...originalKing,enemies:originalKing.enemies.slice(1),loan:'crown'};
const flip=p=>p%5*5+Math.floor(p/5);
const turn=d=>d===4?4:3-d;
A.equal(flip(early.cat),moon.cat);
A.deepEqual(early.pair.map(flip),moon.pair);
A.deepEqual(early.walls.map(flip).sort((a,b)=>a-b),moon.walls);
A.deepEqual(early.enemies.map(([k,p,d,...hp])=>[k,flip(p),Array.from(d,x=>turn(+x)).join(''),...hp]),moon.enemies);
const flipPath=p=>p.match(/../g).map(([i,d])=>i+turn(+d)).join('');
A.deepEqual(solve(early).paths.map(flipPath).sort(),required.N24);

// 比較案。追加・削除した仕様と、勝利列から一部を除く集計を区別する。
for(const id of ['N20','N22','N24']){
  const l=byId(id);
  const extended=solve({...l,loan:'crown'}).paths;
  const shortest=Math.min(...extended.map(p=>p.length));
  A.equal(shortest,2*l.par);
  const best=extended.filter(p=>p.length===shortest);
  const aid=best.filter(p=>replay({...l,loan:'crown'},p).some(t=>t.m.i===source(l)));
  console.log(id,'基準に札を単純追加。最短列・うち援助あり',best.length,aid.length);
}
const prev=byId('N22'), old=solve(prev).paths.map(p=>replay(prev,p));
console.log('基準N22 勝利・自分への戻り・借りて向き変更',old.length,old.filter(t=>returnsTo(t,0)).length,old.filter(t=>redirects(prev,t)).length);
const narrow=solve({...forest,limit:3}).paths;
console.log('提案N20を3手に延長した場合の3手勝利',narrow.filter(p=>p.length===6).length);
A.equal(at(forest,'20').h.at(-1),1);
A.equal(at(forest,'54').cross,3);
const easy={...stars,walls:[],loan:null,enemies:[['echo',22,''],['gun',23,'12'],['swap',12,'0'],['king',4,'',3]],limit:4};
const extra=solve(easy).paths.map(p=>replay(easy,p));
console.log('初稿N22 勝利・自分への戻りなし・借りて向き変更なし',extra.length,extra.filter(t=>!returnsTo(t,0)).length,extra.filter(t=>!redirects(easy,t)).length);
const relaxed={...stars,limit:4};
const four=solve(relaxed).paths.filter(p=>p.length===8).map(p=>replay(relaxed,p));
console.log('提案N22の4手勝利・戻りも向き変更もなし・同士討ちなし',four.length,
  four.filter(t=>!returnsTo(t,0)&&!redirects(relaxed,t)).length,four.filter(t=>!t.at(-1).s.cross).length);
for(const loan of ['king','crown','echo']){
  const l={...stars,loan},p=solve(l).paths;
  console.log('提案N22の第5枠',loan,'勝利・うち札使用',p.length,p.filter(path=>replay(l,path).some(t=>t.m.i===5)).length);
}
const longer={...moon,limit:6};
const six=solve(longer).paths.filter(p=>p.length===12).map(p=>replay(longer,p));
console.log('提案N24の6手勝利・援助なし・自分への戻りなし・主の自傷なし・同士討ちなし',six.length,
 six.filter(t=>t.every(x=>x.m.i!==5)).length,six.filter(t=>!returnsTo(t,0)).length,
 six.filter(t=>!returnsTo(t,4)).length,six.filter(t=>!t.at(-1).s.cross).length);
