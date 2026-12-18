// 開発時の検証専用。ブラウザからは読み込まない。
const n=require('../rules.js'), assert=require('node:assert/strict');
// mode 0 は反撃が早い敵の中心、1 は全員の中心を比較する。
// 2 はさらに各敵の周辺方向、3 は半度刻みの全方位を候補にする。
function aim(s,mode) {
  const danger=e=>e.cd*10-e.atk;
  const target=s.enemies.filter(e=>e.hp).sort((a,b)=>danger(a)-danger(b))[0];
  const base=Math.atan2(target.y-s.y,target.x-s.x), power=s.charge===n.cap(s);
  if(mode===0)return put(s,base).a;
  const angles=[base];
  for(const e of s.enemies){
    if(!e.hp)continue;
    const direct=Math.atan2(e.y-s.y,e.x-s.x);
    angles.push(direct);
    if(mode===1)continue;
    for(let k=-4;k<=4;k++){
      const da=Math.asin(Math.min(1,(e.r+n.R)/Math.hypot(e.x-s.x,e.y-s.y)));
      angles.push(direct+k*da/5);
    }
  }
  if(mode===3)for(let a=0;a<360;a+=.5)angles.push(a*Math.PI/180);
  let best=-Infinity,result;
  for(let a of angles){
    a=put(s,a).a;
    const z=n.cast(s,a,power);
    assert(z.x>=n.R-.001&&z.x<=n.W-n.R+.001&&z.y>=n.R-.001&&z.y<=n.H-n.R+.001);
    const damage=s.enemies.reduce((sum,e)=>sum+e.hp-z.hp[e.id],0);
    const v=damage+z.hits*.3+z.kills*3-z.hurt*5;
    if(v>best){best=v;result=a;}
  }
  return result;
}
function put(s,a){
  const dx=Math.cos(a),dy=Math.sin(a);
  const l=Math.min(dx?((dx>0?996:4)-s.x)/dx:Infinity,dy?((dy>0?616:4)-s.y)/dy:Infinity);
  const x=Math.round(s.x+dx*l),y=Math.round(s.y+dy*l);
  return {x:x+46,y:y+108,a:Math.atan2(y-s.y,x-s.x)};
}
function play(mode,selection){
  let s=n.start(),log=[],fails=[],plan=[];
  for(let i=0;i<n.stages.length;i++){
   for(let boss of n.guards[i]?[false,true]:[false]){
    s=n.enter(s,i,false,boss);
    let shots=0,damage=0;
    let moves=[];
    while(shots++<60){
      const a=aim(s,mode);
      const z=n.cast(s,a,s.charge===n.cap(s));
      moves.push({...put(s,a),power:z.power,hits:z.hits,kill:z.kills,hurt:z.hurt});
      const r=n.resolve(s,z);
      damage+=z.hurt;
      if(r==='won'){plan.push({i,boss,moves});break;}
      if(r==='lost'){
        fails.push(i+1);
        plan.push({i,boss,moves,lost:true});moves=[];
        s=n.enter(s,i,true);
      }
    }
    assert(shots<=60,'同じ戦いの反復上限　'+(i+1));
    log.push([shots,damage]);
   }
    if(i%2===1&&i<17)n.equip(s,n.choices(s)[selection]);
  }
  assert.equal(plan.filter(p=>!p.lost).length,21);
  assert(s.lamps.every(v=>v>0));
  if(process.argv[2]==='plan')return plan;
  return {shots:s.stats.shots,fails,log:log.map(([a,b])=>a+'/'+b).join(' '),items:s.items.join(' ')};
}
function checks() {
  const initial=n.start();
  assert.equal(n.cast(initial,0).kills,1);
  assert.equal(n.cast(initial,Math.PI/2).hits,0);
  const board=n.enter(n.start(),7);
  board.items=['echo','toll','reap'];
  for(const [a,remaining,charge] of [[Math.atan2(-53,285),3,1],[28*Math.PI/180,0,2]]){
    const s=structuredClone(board);
    const z=n.cast(s,a);
    assert.deepEqual(s,board);
    assert.equal(z.hp[4],remaining);
    assert.equal(z.charge,charge);
    assert.equal(n.resolve(s,z),'play');
    assert.deepEqual(s.enemies.map(e=>e.hp),z.hp);
    assert.equal(s.fires.length,remaining?0:1);
  }
  const shield=n.start();
  n.equip(shield,'snow');
  let s=n.enter(shield,0);
  for(let i=0;i<36;i++){
    const z=n.cast(s,Math.PI/2);
    assert.equal(z.hurt,i>=7&&i%4===3?1:0);
    assert.equal(n.resolve(s,z),i===35?'lost':'play');
  }
  s=n.enter(s,0,true);
  assert.equal(s.hp,n.maxHp(s));assert.equal(s.charge,n.cap(s));
  assert.equal(n.resolve(s,n.cast(s,0,true)),'won');
  assert.equal(s.charge,1);
  // 全ての盤で座標の範囲、イベントの順序、初期状態からの連撃の可能性を調べる。
  for(let level=0;level<18;level++){
    for(const boss of n.guards[level]?[false,true]:[false]){
      const b=n.enter(n.start(),level,false,boss);
      let best=0;
      for(let i=0;i<7200;i++){
        const shot=n.cast(b,i*Math.PI/3600);
        best=Math.max(best,shot.hits);
        let d=0;
        for(const e of shot.events){
          assert(e.at>=d&&e.at<=1500.00001);
          assert(e.x>=n.R-.001&&e.x<=n.W-n.R+.001&&e.y>=n.R-.001&&e.y<=n.H-n.R+.001);
          d=e.at;
        }
        assert(shot.events.length<90);
      }
      assert(best>=n.goal(level));
    }
  }
}
if(process.argv[2]==='plan')console.log(JSON.stringify(play(+process.argv[3],+process.argv[4])));
else {
  checks();
  for(let m=0;m<=3;m++)for(let sel=0;sel<=2;sel++)console.log(m,sel,play(m,sel));
}
