// 設計検証専用。ブラウザ側と依存関係のない、手数単位の小さなモデル。
'use strict';
const D = [-5, 1, 5, -1];
function step(p,d) {
  const q=p+D[d];
  return q<0||q>24||d%2&&Math.floor(p/5)!==Math.floor(q/5)?-1:q;
}
const four = k => k==='king'||k==='crown';
const aim = (s,u) => u[0]==='echo'?s.memory:[u[0],four(u[0])?4:+u[2][s.t%u[2].length]];
function start(l) {
  const units=[['cat',l.cat,'',2],...l.enemies];
  return {p:units.map(u=>u[1]),h:units.map(u=>u[3]??1),t:0,ban:-1,cross:0,memory:['king',4],out:''};
}
function key(l,s) {
  // 同じ面の同手数でのみ比較する。倒れた駒の位置は後続の判定に影響しない。
  return [s.t,s.ban,s.cross,...s.p.map((p,i)=>s.h[i]?s.h[i]*25+p:0),
    ...(l.enemies.some(u=>u[0]==='echo')?s.memory:[])].join('/');
}
function trace(l,s,id,k,d) {
  const cells=[], from=s.p[id], leap=k==='jump'||k==='crown';
  const ray=k==='gun'||k==='hook'||k==='swap';
  for(let i=four(k)?0:d;i<=(four(k)?3:d);i++) {
    let q=step(from,i);
    if(leap&&q>=0)q=step(q,i);
    while(q>=0&&!l.walls.includes(q)){
      cells.push(q);
      if(!ray||s.p.includes(q))break;
      q=step(q,i);
    }
  }
  return cells;
}
function moves(l,s) {
  const list=[];
  if(s.out)return list;
  for(let i=0;i<s.h.length;i++){
    if(!s.h[i]||(!l.unlock&&i===s.ban))continue;
    const k=i?aim(s,l.enemies[i-1])[0]:'cat';
    for(const d of four(k)?[4]:[0,1,2,3]){
      const cells=trace(l,s,0,k,d);
      if(cells.length&&(i||!s.p.includes(cells[0])))list.push({i,k,d,cells,code:''+i+d});
    }
  }
  return list;
}
function play(l,prev,m) {
  const {i,k,d}=m, b=l.enemies.length;
  const s={...prev,p:prev.p.slice(),h:prev.h.slice()}, log=[];
  function act(id,k,d,cells) {
    const from=s.p[id], hits=[];
    const attack=!['cat','swap','hook'].includes(k);
    // 紋への接触も命中先も移動前の一瞬で決める。片端だけなら他端を一度だけ追加。
    let other=-1;
    if(attack&&l.pair) {
      const [a,z]=l.pair,x=cells.includes(a),y=cells.includes(z);
      if(x!==y)other=x?z:a;
    }
    if(k==='cat')s.p[0]=cells[0];
    else for(const q of other<0?cells:cells.concat(other)){
      const target=s.p.indexOf(q);
      if(target<0)continue;
      const via=q===other;
      let to=q;
      if(k==='hook')to=step(from,d);
      if(k==='swap')to=from;
      if(k==='push'&&!via) {
        const dest=step(q,d);
        if(dest>=0&&!l.walls.includes(dest)&&!s.p.includes(dest))to=dest;
      }
      hits.push({target,q,to,via,damage:+attack});
    }
    for(const {target,q,to,damage} of hits) {
      if(k==='swap')s.p[id]=q;
      s.h[target]-=damage;
      s.p[target]=s.h[target]?to:-1;
      if(damage&&id>0&&id!==b&&target===b)s.cross++;
    }
    if(!s.h[b])s.out='win';
    else if(!s.h[0])s.out='ko';
    log.push({id,k,d,from,cells,other,hits});
  }
  act(0,k,d,m.cells);
  for(let n=1;n<=b&&!s.out;n++){
    if(n===i||!s.h[n])continue;
    const [skill,dir]=aim(prev,l.enemies[n-1]);
    act(n,skill,dir,trace(l,s,n,skill,dir));
  }
  s.memory=i?[k,d]:['king',4];
  s.ban=i||-1;
  if(++s.t===l.limit&&!s.out)s.out='time';
  return {s,log};
}
function replay(l,path) {
  let pos=start(l);
  const turns=[];
  for(let n=0;n<path.length;n+=2) {
    const m=moves(l,pos).find(m=>m.code===path.slice(n,n+2));
    if(!m)throw Error(l.name+' 不正な手 '+path.slice(0,n+2));
    const r=play(l,pos,m);
    turns.push({...r,m});
    pos=r.s;
  }
  return turns;
}
module.exports={start,key,moves,play,replay,aim};
