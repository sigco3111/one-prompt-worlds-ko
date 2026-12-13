// ゲーム画面を開かず、戦闘ルールと再発しやすい条件だけを確認する。
const assert = require('node:assert/strict');
global.window=global;
require('../weave.js');
const {Sky,names,notes,nights,constellation}=Weave;
const dt=1/60;
function run(s,frames){
  for(let i=0;i<frames&&!s.ended;i++)s.update(dt);
}
assert.equal(new Set(names).size,36);
assert.equal(notes.length,names.length);
for(let i=0;i<36;i++){
  const sky=new Sky(0,true);
  const e=sky.foes[2];
  sky.cast(i,{x:e.x,y:e.y});
  run(sky,150);
  assert(sky.total>0,names[i]);
}
for(let i=0;i<3;i++){
  const events=[];
  const sky=new Sky(7,true,(name,index)=>{if(name==='reaction')events.push(index);});
  const e=sky.foes[2];
  sky.hit(e,0,i*2,1);
  sky.hit(e,0,i*2+1,1);
  assert.deepEqual(events,[i]);
}
[[1,6],[2,3],[1,17],[0,7]].forEach(([id,echo],i)=>{
  assert.equal(constellation(id,echo,i),-1);
  assert.equal(constellation(id,echo,i+1),i);
  const seen=[];
  const sky=new Sky(0,true,(name,k)=>{if(name==='summon')seen.push(k);});
  const p={x:1040,y:505};
  for(let hit=0;hit<4;hit++){
    sky.fire(p,id,echo,36,4);
    run(sky,80);
  }
  assert.deepEqual(seen,[i,i]);
});
let waves=0;
for(const value of [0,.5,.999999]){
  Math.random=()=>value;
  nights.forEach((night,n)=>{
    const s=new Sky(n,false);
    run(s,60*150);
    assert(s.ended && s.hp===0,'放置時に敗北する');
    for(let i=0;i<s.groups.length;i++){
      const w=new Sky(n,false);
      w.wave=i;w.group();w.next=999;w.wave=w.groups.length;
      for(let f=0;f<570;f++){
        w.update(dt);
        for(const e of w.foes){
          assert(Number.isFinite(e.x+e.y+e.hp));
          if(['eye','lance','boss'].includes(e.kind))assert(e.attack>=0);
        }
      }
      waves++;
    }
  });
}
for(const n of [2,11]){
  const s=new Sky(n,false);
  s.wave=s.groups.length-1;
  s.group();
  for(let f=0;f<60*125&&!s.ended;f++){
    s.fire({x:1560,y:355},19,19,12,0);
    s.update(dt);
  }
  assert(s.boss.x<1280&&s.boss.volley>0);
}
console.log('術式・共鳴・召喚・敗北・予告・登場を確認。波の検査条件数',waves);
