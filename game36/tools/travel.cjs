/* 描画を介さず、現在生きている実までの角度・距離だけを入力する進行試験。 */
const assert = require('node:assert/strict');
require('../world.js');
const W=SkyWorld;
function run(sun, resume=false) {
  let data={}, frames=0;
  for(let level=0;level<5;level++){
    let w=new W({...data,level});
    let count=0,flowers=0;
    for(;;){
      assert(++count<120*600,'進行停止');
      if(w.pending==='down')w.retry();
      if(w.pending==='gift')w.choose(0);
      if(w.pending==='gate')break;
      const p=w.p;
      const d=o=>Math.hypot(o.x-p.x,o.y-p.y);
      const target=w.exit||(!w.egg.found&&w.count>=2?w.egg:w.targets().filter(s=>s.hp).sort((a,b)=>d(a)-d(b))[0]);
      w.step(1/120,target?{a:W.dir(p,target),range:d(target),hold:true,sun:sun&&d(target)<400}:{});
      if(resume&&++frames%1019===0){
        const next=new W(JSON.parse(JSON.stringify(w.save())));
        assert.equal(w.count,next.count);
        assert.equal(w.pending,next.pending);
        w=next;
      }
      flowers=Math.max(flowers,w.count);
    }
    assert.equal(flowers,w.buds.length); assert.equal(w.pets.length,level+1);
    assert.equal(w.powers.length,Math.min(9,2+level*2));
    data={powers:w.powers,pets:w.pets,stats:w.stats};
  }
  console.log({sun,resume,...data.stats});
}
run(false);run(true);run(true,true);

// ここからは内部状態を用意して境界条件を個別に確認。
{
  const w=new W();
  const p=w.p;
  w.step(1/120,{press:true,a:0});
  assert.ok(p.x>330&&p.dash>0);
  for(let i=0;i<40;i++)w.step(1/120);
  assert.equal(w.seeds[0].hp,0);
  assert.equal(w.count,0);
  assert.equal(p.hp,w.maxHp);
  const previous=p.charge;
  w.step(1/120,{sun:true});
  assert.equal(p.charge,previous);
  p.inv=0;p.hp=1;w.hurt(p);
  assert.equal(w.pending,'down');
  const back=new W(JSON.parse(JSON.stringify(w.save())));
  back.retry();
  assert.equal(back.seeds[0].hp,0);
  assert.equal(back.p.charge,100);
  assert.equal(back.p.hp,back.maxHp);
  assert.equal(back.pending,null);
  back.step(1/120,{sun:true});
  assert.equal(back.stats.suns,1);
  assert.equal(back.p.charge,0);
}
{
  const w=new W({level:3});
  w.give();
  const back=new W(JSON.parse(JSON.stringify(w.save())));
  assert.deepEqual(w.options,back.options);
  back.choose(5);
  assert.equal(back.pending,'gift');
  back.choose(1);
  assert.deepEqual(back.powers,[w.options[1]]);
  const s=back.seeds[0];
  assert.equal(s.hp,2);
  back.hitSeed(s);back.hitSeed(s);
  assert.equal(s.hp,1);
  assert.ok(s.hit>0);
  back.summon();
  back.hitSeed(back.boss.orbs[0],true);
  const next=new W(JSON.parse(JSON.stringify(back.save())));
  assert.deepEqual(next.boss.orbs.map(s=>s.hp),back.boss.orbs.map(s=>s.hp));
}
console.log('個別の進行確認を完了');
