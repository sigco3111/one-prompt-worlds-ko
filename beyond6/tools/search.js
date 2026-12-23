/* 検証用の幅優先探索。同じ手数で位置、HP、直前の影の持ち主、同士討ちの有無、こだまの記憶を照合する。 */
const R=require('../rules.js');
function search(level,opts={}) {
  const start=R.start(level);
  let pool=[{s:start,path:''}],best=null,fast=null,n=0;
  const limit=opts.gold?level.par:level.limit;
  for(let t=0;t<limit;t++){
    const seen=new Set(),next=[];
    for(const {s,path} of pool){
      // こだまのある面では、空振りの方向違いも含めて全入力を残す。
      const effects=s.memory?null:new Set();
      for(const m of R.moves(s)){
        if(opts.filter&&!opts.filter(s,m))continue;
        if(effects){
          // 同じ主に槍が当たっても、紋を介した場合だけ押し出しがない。
          const e=[m.source,m.kind==='cat'?m.d:m.hits.map(h=>h.id+':'+h.to)].join(',');
          if(effects.has(e))continue;
          effects.add(e);
        }
        const state=R.play(s,m.source,m.d,false).s;
        n++;
        const p=path+m.source+m.d;
        if(opts.noCross&&state.cross)continue;
        if(opts.noHurt&&state.units[0].hp<2)continue;
        if(state.out==='win'){
          // 通常の最短解が金を満たさなくても、目標手数までは他の経路を探索する。
          if(opts.gold&&!state.cross)continue;
          const w={path:p,n,ff:state.cross,hp:state.units[0].hp,steps:t+1};
          if(!fast||fast.hp<w.hp||fast.hp===w.hp&&fast.ff<w.ff)fast=w;
          if(w.hp===2&&w.ff&&(!best||best.ff<w.ff))best=w;
          continue;
        }
        if(state.out)continue;
        const key=state.units.map(u=>u.hp?u.p+26*u.hp:0).concat(state.stolen,+(!!state.cross),state.memory||[]).join('.');
        if(seen.has(key))continue;
        seen.add(key);
        next.push({s:state,path:p});
      }
    }
    if(fast)return {fast,best,n};
    pool=next;
  }
  return {n};
}
function detail(l,path){
  let s=R.start(l);
  for(let i=0;i<path.length;i+=2) {
    const src=+path[i],d=+path[i+1],r=R.play(s,src,d);
    const action=a=>R.info[a.kind][1]+(R.dirs[a.d]||'');
    console.log(src+action(r.events[0]),r.events.map(a=>a.actor+':'+(s.units[a.actor].kind==='echo'?action(a):'')+a.hits.map(h=>h.p+'>'+h.to+'-'+h.damage)).join(' '),' 残りHP',r.s.units[0].hp,R.king(r.s).hp);
    s=r.s;
  }
}
// ブラウザの一手ヒント本体。検査用の入口を本編に足さず、通常と金を同じ関数で調べる。
function readHint(){
  const src=require('node:fs').readFileSync(require.resolve('../game.js'),'utf8');
  const fn=src.match(/^function suggest\([^)]*\)\s*\{[\s\S]*?^\}/m);
  if(!fn)throw Error('game.js 内の suggest() が見つかりません');
  return new Function('R','state','par',"'use strict';\n"+fn[0]+'\nreturn par===undefined?suggest():suggest(par)');
}
module.exports={search,detail,readHint};
if(require.main===module){
  // --v110 指定時は旧24面の番号・手順で照合する。
  const args=process.argv.slice(2), [id,path]=args.filter(a=>a!=='--v110');
  const levels=args.includes('--v110')?require('./design/v120/levels110.js'):require('../levels.js');
  for(let [i,l] of levels.entries()){
    if(id&&id!==l.id&&+id!==i+1)continue;
    const {fast,best,n}=search(l);
    const gold=search(l,{gold:true}).fast;
    const a=search(l,{noCross:true}).fast, b=best||search(l,{noHurt:true}).fast;
    console.log(i+1,l.id,l.name,'最短',fast?.path,fast?.ff,'金',gold?.path,'無傷',b?.path,b?.ff,'直接',a?.path,n);
    if(id&&fast)detail(l,path||fast.path);
  }
}
