// 各深さで等価な盤面を一度だけ展開し、そこへ至る操作列の本数を合算する。
'use strict';
const M=require('./model.js');
function run(l,{allow=()=>true,firstOnly=false,mergeHits=false}={}) {
  const start=M.start(l),init=M.moves(l,start),b=l.enemies.length;
  let frontier=[{s:start,n:1,path:'',bits:0}];
  let states=0,edges=0,stuck=0;
  const wins=[],gold=[],direct=[],safe=[],opening={};
  function record(list,s,bits,n,path){
    const row=list[s.t]??={ways:0,bits:0,path,cross:s.cross,hp:s.h[0]};
    row.bits|=bits;
    row.ways+=n;
    if(!Number.isSafeInteger(row.ways))throw Error('手順数の桁あふれ');
  }
  for(let t=0;t<l.limit&&frontier.length;t++) {
    const map=new Map();
    for(const {s,n,path,bits} of frontier){
      states++;
      const moves=t?M.moves(l,s):init;
      const seen=mergeHits?new Set():null;
      if(!moves.length)stuck++;
      for(const [j,m] of moves.entries()){
        edges++;
        const r=M.play(l,s,m),u=r.s;
        if(seen){
          // 現行ヒントの同じ提供元・同じ命中先を省く処理だけを仮に適用する。
          const effect=m.i+':'+(m.i?r.log[0].hits.map(h=>h.target).join(','):m.d);
          if(seen.has(effect))continue;
          seen.add(effect);
        }
        if(!allow(m,r,s,b))continue;
        const mask=t?bits:1<<j;
        if(!t)opening[m.code]=M.key(l,u);
        if(u.out==='win') {
          record(wins,u,mask,n,path+m.code);
          if(u.cross)record(gold,u,mask,n,path+m.code);
          else record(direct,u,mask,n,path+m.code);
          if(u.h[0]===2)record(safe,u,mask,n,path+m.code);
        } else if(!u.out){
          const key=M.key(l,u), node=map.get(key);
          if(node){
            node.bits|=mask;
            node.n+=n;
            if(!Number.isSafeInteger(node.n))throw Error('手順数の桁あふれ');
          }else map.set(key,{s:u,n,path:path+m.code,bits:mask});
        }
      }
    }
    if(firstOnly&&wins.length)break;
    frontier=Array.from(map.values());
  }
  function digest(list) {
    const min=list.findIndex(Boolean);
    if(min<0)return null;
    const row=list[min], first=init.filter((_,j)=>row.bits&(1<<j)).map(m=>m.code);
    const openings=cap=>init.filter((_,j)=>list.some((r,i)=>i<=cap&&(r.bits&(1<<j)))).length;
    return {min,path:row.path,ways:row.ways,first,distinct:new Set(first.map(c=>opening[c])).size,
      plus:openings(min+1),within:openings(l.limit),
      cross:row.cross,hp:row.hp,all:list.reduce((n,e)=>n+e.ways,0)};
  }
  return {best:digest(wins),withCross:digest(gold),noCross:digest(direct),safe:digest(safe),
    states,edges,stuck,legal:init.length};
}
function brief(l,path) {
  const name={cat:'一歩',push:'槍突き',gun:'火球',hook:'糸引き',swap:'鏡渡り',
    king:'影の刃',jump:'跳ね針',crown:'四方跳ね'};
  const unit=i=>i===0?'リラ':'①②③④⑤'[i-1]+(i===l.enemies.length?'主':'');
  const sq=p=>'ABCDE'[p%5]+(1+Math.floor(p/5));
  const end={win:'勝利',ko:'敗北',time:'手数切れ','':''};
  const hp=M.start(l).h;
  return M.replay(l,path).map(({m,log,s})=>{
    const rows=[s.t+'手目　'+m.code+'　'+(m.i?unit(m.i)+'の影を奪う':'移動')];
    for(const a of log){
      const results=a.hits.map(h=>{
        hp[h.target]-=h.damage;
        const move=hp[h.target]&&h.to!==h.q?'→'+sq(h.to):'';
        return (h.via?'紋経由 ':'')+unit(h.target)+'('+sq(h.q)+move+')'+(h.damage?' −1':'');
      });
      rows.push('  '+unit(a.id)+' '+sq(a.from)+' '+name[a.k]+'↑→↓←✛'[a.d]+' '+
        (a.k==='cat'?sq(a.cells[0]):results.join('、')||'空振り'));
    }
    rows.push('  残り体力　リラ '+s.h[0]+'／主 '+s.h.at(-1)+'　同士討ち '+s.cross+'回　'+end[s.out]);
    return rows.join('\n');
  }).join('\n');
}
module.exports={run,brief};
