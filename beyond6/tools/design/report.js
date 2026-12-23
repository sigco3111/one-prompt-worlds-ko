// 盤面ごとの解法、別解、仮に制約を外した場合の差を再計算する。
'use strict';
const M=require('./model.js'), A=require('node:assert/strict');
const {run,brief}=require('./search.js'),boards=require('./boards.js');
const shortest=(l,allow)=>run(l,{firstOnly:true,allow}).best?.min??null;
const fixed=l=>({...l,enemies:l.enemies.map(([k,...rest])=>[k==='echo'?'king':k,...rest])});
function analyse(l){
  const n=l.enemies.length;
  const slots=[l.cat,...l.enemies.map(e=>e[1]),...l.walls];
  A.ok(n<=5&&new Set(slots).size===slots.length);
  A.ok(slots.every(i=>Number.isInteger(i)&&i>=0&&i<25));
  if(l.pair)A.ok(new Set(l.pair).size===2&&l.pair.every(p=>p>=0&&p<25&&!l.walls.includes(p)));
  for(const [k,,d] of l.enemies)A.ok(['king','echo','crown'].includes(k)?d==='':/^[0123]{1,2}$/.test(d));
  const r=run(l),turns=M.replay(l,l.path),end=turns.at(-1).s;
  A.equal(end.out,'win');
  A.ok(end.cross>0&&end.t<=l.par);
  A.equal(r.best.min,l.par);
  A.equal(r.withCross.min,l.par);
  A.equal(r.stuck,0);
  const bySkill={};
  for(const k of new Set(turns.map(t=>t.m.k))){
    // 代表解に含まれない技は、すでにその技なしの最短解がある。
    bySkill[k]=shortest(l,m=>m.k!==k);
  }
  const z={id:l.id,...r,bySkill,
    merged:run(l,{firstOnly:true,mergeHits:true}).best?.min??null,
    unbound:shortest({...l,unlock:true}),
    every:shortest(l,(m,r)=>r.log[0].hits.some(h=>h.target===n&&h.damage)),
    auto:shortest(l,(m,r)=>!r.log[0].hits.some(h=>h.target===n&&h.damage)),
    strikes:shortest(l,m=>!['cat','hook','swap'].includes(m.k)),
    walk:shortest(l,m=>!m.i),
    tie:run(l,{allow:(m,r)=>r.s.out!=='win'||r.s.h[0]===0}).best};
  // 歩きだけで勝てる面は別記。ここでは選べる実効技を1種に限る。
  z.single={};
  if(!z.walk)for(const k of ['push','gun','hook','swap','king','jump','crown']){
    const min=shortest(l,m=>!m.i||m.k===k);
    if(min)z.single[k]=min;
  }
  if(l.pair){
    z.withoutPair=shortest({...l,pair:null});
    z.noVia=shortest(l,(m,r)=>r.log.every(e=>!e.hits.some(h=>h.via&&h.target===n)));
    z.noSelf=shortest(l,(m,r)=>r.log.every(e=>e.id!==n||!e.hits.some(h=>h.target===n)));
    z.noHurtSelf=shortest(l,(m,r)=>!r.log[0].hits.some(h=>h.target===0&&h.damage));
  }
  if(l.enemies.some(e=>e[0]==='jump')){
    z.noJump=shortest(l,m=>m.k!=='jump');
    z.noRabbit=shortest(l,(m,r)=>!r.log.some(e=>e.id&&e.k==='jump'&&e.hits.some(h=>h.target===n)));
  }
  if(l.enemies.some(e=>e[0]==='echo'))z.fixed=shortest(fixed(l));
  return z;
}
function trial(){
  const get=id=>boards.find(l=>l.id===id);
  const lines=[
    {...get('N10'),enemies:[['swap',2,'1'],['gun',10,'1'],['king',24,'',3]]},
    {...get('N14'),walls:[12,17]},
    {...get('N14'),walls:[17,7]},
    {...get('N16'),cat:17,walls:[11,13],enemies:[['echo',20,''],['hook',4,'2'],['gun',24,'0'],['king',0,'',3]]},
    {...get('N18'),limit:6,enemies:[['hook',5,'2'],...get('N18').enemies]},
    {...get('N18'),limit:6},
    {...get('N20'),limit:4,enemies:[...get('N20').enemies.slice(0,-1),['king',11,'',4]]},
    {...get('N24'),limit:6,enemies:[['jump',11,'21'],...get('N24').enemies.slice(1)]},
    {...get('N24'),limit:6}
  ];
  return lines.map(l=>{
    const r=run(l);
    const bypass={N18:'000122422242',N24:'305302000200'}[l.id];
    const end=bypass&&l.enemies.length===get(l.id).enemies.length?M.replay(l,bypass).at(-1).s:null;
    return {id:l.id,best:r.best,states:r.states,fixed:shortest(fixed(l)),noCross:r.noCross,
      merged:run(l,{firstOnly:true,mergeHits:true}).best?.min??null,bypass:end&&{path:bypass,end}};
  });
}
if(require.main===module){
  const id=process.argv[2];
  if(id==='--trial')console.log(JSON.stringify(trial(),null,2));
  else if(id&&id!=='--json'){
    const l=boards.find(l=>l.id===id);
    A.ok(l,'O01 または N04 など、盤面のIDを指定');
    console.log(l.name,analyse(l));
    console.log(brief(l,process.argv[3]||l.path));
  }else{
    const rows=boards.map(analyse);
    if(id)console.log(JSON.stringify(rows));
    else {
      console.table(rows.map((r,j)=>({面:j+1,ID:r.id,最短:r.best.min,金の例:boards[j].path,最短列:r.best.ways,
        初手:r.best.first.join(' '),上限内:r.best.all,同士討ちなし:r.noCross?.min??'×',無傷:r.safe?.min??'×',
        連続可:r.unbound,毎手主に命中:r.every??'×',未決着:r.states,合法手:r.edges})));
      console.log('金を確認した面数',rows.length,'最短合計',rows.reduce((sum,r)=>sum+r.best.min,0),'手');
    }
  }
}
module.exports={analyse,trial};
