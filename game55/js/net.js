// 盤面は上から横一列ずつ並べる。海の変化は一投ごとに新しい文字列にする。
(() => {
  'use strict';
  const fish = ch => !!ch && 'abcdef~'.includes(ch);
  const pair = (a,b) => fish(a) && fish(b) && (a === b || a === '~' || b === '~');
  const count = s => s.split(/[*@]/).length - 1;

  // 網と波が重なる場所でも、同じ一投で二度すくうことはない。
  function cast(s,w,a,b) {
    if (a===b || !pair(s[a],s[b])) return null;
    const left=Math.min(a%w,b%w), right=Math.max(a%w,b%w);
    const top=Math.floor(Math.min(a,b)/w), bottom=Math.floor(Math.max(a,b)/w);
    const cells=[], blocks=[], waves=[], hit=new Set();
    function add(i,depth) {
      if(hit.has(i)) return;
      hit.add(i);
      if(s[i]==='+') waves.push({i,depth});
      if(s[i]!=='.') cells.push({i,depth});
    }
    for(let y=top;y<=bottom;y++) for(let x=left;x<=right;x++){
      const i=x+y*w;
      if(s[i]==='#') blocks.push(i);
      add(i,0);
    }
    const rect={left,right,top,bottom};
    if(blocks.length) return {a,b,rect,blocks};
    for(const {i,depth} of waves){
      for(let x=0;x<w;x++) add(i-i%w+x,depth+1);
      for(let j=i%w;j<s.length;j+=w) add(j,depth+1);
    }
    const next=s.split('');
    let stars=0, opened=0, caught=0;
    for(const {i} of cells){
      if(s[i]==='*') stars++;
      if(s[i]==='@') opened++;
      if(fish(s[i])) caught++;
      next[i]=s[i]==='@'?'*':'.';
    }
    return {a,b,rect,blocks,cells,waves,stars,opened,caught,next:next.join('')};
  }
  function actions(s,w,any=false) {
    const out=[];
    for(let a=0;a<s.length;a++) if(fish(s[a])){
      for(let b=a+1;b<s.length;b++) if(pair(s[a],s[b])){
        const m=cast(s,w,a,b);
        if(m.blocks.length===0 && (any || m.stars || m.opened || m.waves.length)) out.push(m);
      }
    }
    return out;
  }
  // 星、貝、波のどれにも触れない手は、選択肢を減らすだけなので探索から省く。
  function solve(s,w,limit=20) {
    const seen=new Map();
    function visit(s,n) {
      if(!count(s)) return [];
      if(!n || (seen.get(s)||0)>=n) return null;
      seen.set(s,n);
      const moves=actions(s,w);
      const value=m=>m.stars*100+m.opened*50+m.waves.length*20-m.caught;
      moves.sort((a,b)=>value(b)-value(a));
      for(const m of moves){
        const tail=visit(m.next,n-1);
        if(tail) return [m,...tail];
      }
      return null;
    }
    for(let n=1;n<=limit;n++){
      const found=visit(s,n);
      if(found) return found;
      if(seen.size && ![...seen.values()].includes(1)) break;
    }
    return null;
  }
  const api={fish,pair,count,cast,actions,solve};
  if(typeof module!=='undefined') module.exports=api;
  else window.Net=api;
})();
