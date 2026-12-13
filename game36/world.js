// 世界座標の単位は等倍表示時のピクセル。時間はすべて秒。
(() => {
  "use strict";
  const TAU = Math.PI * 2, T = 88;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const near = (a,b,r) => (a.x-b.x)**2+(a.y-b.y)**2 < r*r;
  const dir = (a,b) => Math.atan2(b.y-a.y,b.x-a.x);
  const diff = a => Math.atan2(Math.sin(a),Math.cos(a));
  function rand(seed) {
    return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296);
  }
  const gifts = [
    ["별 깨기","돌진으로 부수는 범위가 넓어져 황금 열매에 닿기 쉬워진다."],
    ["꽃의 심장","최대 체력이 2 늘어나고 체력을 모두 회복한다."],
    ["양지","해의 고리에 빛이 모이는 속도가 1.6배가 된다."],
    ["봄의 천둥","해의 고리가 더 멀리 닿는다. 이중 껍질도 한 번에 부순다."],
    ["별똥별","돌진한 뒤 무적 상태가 조금 더 오래 이어진다."],
    ["달의 고치","해의 고리를 쓸 때마다 체력이 1 회복된다."],
    ["순풍","활공 속도가 빨라지고 다음 돌진까지의 대기 시간이 줄어든다."],
    ["별비","황금 열매를 부수면 근처 적에게 빛이 날아간다."],
    ["꽃보라","꽃이 필 때마다 해의 고리가 가득 찬다."],
    ["아침 이슬","적을 4마리 쓰러뜨릴 때마다 체력이 1 회복된다."],
  ];
  const lands = [
    ["빛이끼 숲","구름 아래 또 하나의 하늘이 있었다.",[[970,0,3],[2930,-600,5],[4900,430,6],[6950,-420,6]]],
    ["노을빛 산호 골짜기","바다가 사라진 골짜기를 산호 떼가 헤엄쳐 간다.",[[1100,0,5],[2970,880,7],[4000,-890,6],[6210,130,8]]],
    ["거꾸로 된 호수","하늘을 올려다보니 물 밑으로 별이 내리고 있었다.",[[1100,0,6],[2850,-950,7],[3630,1000,7],[5450,-680,8],[7050,760,8]]],
    ["잉걸불의 도시","한때 태양을 만들려 했던 돌의 도시.",[[1090,0,6],[3000,790,7],[3560,-1150,7],[5640,730,8],[6810,-1030,8]]],
    ["뿌리의 하늘","모든 뿌리는 이 작은 빛으로 이어져 있었다.",[[1170,0,7],[2980,-1040,8],[3460,1020,8],[5490,-880,8],[6850,900,9]]]
  ];
  const bossNames = ['',"날개를 빼앗긴 해파리",'',"화로를 품은 석상","해를 삼키는 고치"];
  const pets = ["버섯 귀 미미","산호 네네","물방울 리리","잿빛 날개 카카","가지 뿔 노노"];
  class World {
    constructor(data={},emit=()=>{}) {
      this.level=data.level||0; this.time=0; this.emit=emit;
      this.powers=[...(data.powers||[])]; this.pets=[...(data.pets||[])];
      this.stats={seconds:0,deaths:0,stones:0,enemies:0,combo:0,suns:0,...data.stats};
      this.w=8100; this.h=3560;
      this.p={x:330,y:1780,a:0,face:0,turn:0,hp:5,dash:0,cd:0,inv:0,charge:0,combo:0,life:0,buffer:0};
      this.buds=[];this.seeds=[];this.grid={};this.foes=[];this.shots=[];this.rings=[];this.boss=null;
      this.broken=[];this.turns=0;this.options=[];this.spirits=[];this.eruptions=[];
      this.exit=null;this.pending=null;this.delay=0;this.checkpoint={x:330,y:1780};
      this.make();
      Object.assign(this.p,{hp:this.maxHp},data.player);
      this.restore(data);
    }
    has(n){return this.powers.includes(n)}
    get maxHp(){return this.has(1)?7:5}
    get count(){return this.buds.filter(b=>b.open).length}
    get light(){return this.count/this.buds.length}
    get over(){return this.p.hp<=0}
    make(){
      const rng=rand(66+this.level*777);
      for(const [i,[x,y0,n]] of lands[this.level][2].entries()){
        const y=y0+1780;
        const easy=this.level===0&&i===0;
        const b={x,y,i,n,open:false,seeds:[],age:0};
        this.buds.push(b);
        for(let j=0;j<n;j++){
          const a=Math.PI+j*TAU/n;
          let r=easy?(j?252:334):350+((i+j)%2)*192+rng()*123;
          if(this.level===1)r=315+405*j/(n-1);
          if(this.level===4)r+=65;
          // 珊瑚谷の螺旋、逆さ湖の波、都の上下二段の回廊。
          let sx=x+r*Math.cos(a),sy=y+Math.sin(a)*r*(easy?.85:1);
          if(this.level===2){
            sx=x+1580*(j/(n-1)-.5);
            sy=y+Math.sin(j*1.7+i)*395;
          }else if(this.level===3){
            sx=x+1440*(j%Math.ceil(n/2)/(Math.ceil(n/2)-1)-.5);
            sy=y+(j<n/2?-1:1)*(304+Math.sin(j*2.6)*138);
          }
          sy=clamp(sy,184,this.h-184);
          const drift=this.level>=2&&(this.level===2||j%3===1);
          const shell=this.level>=3&&j%3===0;
          const s={x:sx,y:sy,ox:sx,oy:sy,hp:shell?2:1,hit:0,b,j,drift};
          b.seeds.push(s);this.seeds.push(s);
          if(!easy||!j)this.rock(sx,sy,easy?114:140+rng()*114,125+rng()*84,rng);
          if(!easy){
            const k=(j+this.level+i);
            if(k%3===1||this.level>=1&&k%3===2){
              const type=this.level===0?'thorn':['manta','eye','thorn','manta','eye'][k%5];
              this.foes.push({x:sx,y:sy,ox:sx,oy:sy,b,type,phase:rng()*TAU,wait:1+rng()*2});
            }
            if(k%2===0){
              for(let d=180;d<r-90;d+=90)this.rock(x+(sx-x)*d/r,y+(sy-y)*d/r,95,105,rng);
            }
          }
        }
      }
      // 各層の寄り道にひとつだけ、眠る子竜。
      const [ex,ey]=[[3560,2940],[5250,440],[5100,3040],[2180,370],[7500,1030]][this.level];
      this.egg={x:ex,y:ey,found:this.pets.includes(this.level)};
      this.rock(ex,ey,310,260,rng);
      for(let j=0;j<65;j++){
        const x=1350+rng()*6600,y=80+rng()*3350;
        if(!this.buds.some(b=>near(b,{x,y},675)))this.rock(x,y,98+rng()*215,68+rng()*110,rng);
      }
      for(let i=0;i<=92;i++)for(let j=0;j<=40;j++){
        const t=this.grid[i+j*128];
        if(t)t.gem=rng()<.15;
      }
      for(const b of this.buds)this.around(b,162,t=>delete this.grid[t.k]);
    }
    rock(x,y,w,h,rng) {
      for(let i=Math.floor((x-w)/T);i<=(x+w)/T;i++)for(let j=Math.floor((y-h)/T);j<=(y+h)/T;j++){
        const cx=(i+.5)*T, cy=(j+.5)*T;
        if(((cx-x)/w)**2+((cy-y)/h)**2 < .8+rng()*.5)
          this.grid[i+j*128]={x:cx,y:cy,i,j,k:i+j*128};
      }
    }
    save(){
      const p=this.p,bo=this.boss;
      return {level:this.level,powers:this.powers,pets:this.pets,stats:this.stats,
        player:{x:p.x,y:p.y,hp:p.hp,charge:p.charge,face:p.face,inv:1.5},
        hp:this.seeds.map(s=>s.hp),broken:this.broken,turns:this.turns,
        defeated:this.foes.map(f=>!!f.dead),checkpoint:this.checkpoint,delay:this.delay,
        pending:this.pending,options:this.options,exit:this.exit,won:this.won,
        boss:bo&&{x:bo.x,y:bo.y,phase:bo.phase,hp:bo.orbs.map(s=>s.hp)}};
    }
    restore(data){
      if(!data.hp)return;
      Object.assign(this,{broken:data.broken,pending:data.pending,options:data.options,
        turns:data.turns,checkpoint:data.checkpoint,exit:data.exit,won:data.won,delay:data.delay});
      for(const k of this.broken)delete this.grid[k];
      this.seeds.forEach((s,i)=>s.hp=data.hp[i]);
      this.foes.forEach((f,i)=>f.dead=data.defeated[i]);
      for(const b of this.buds)if(!b.seeds.some(s=>s.hp)){
        b.open=true;b.age=4;
        this.around(b,1010,t=>this.clear(t,true));
      }
      if(data.boss)this.summon(data.boss);
    }
    event(id,o=this.p,n=0){this.emit(id,o,n)}
    around(o,d,fn) {
      for(let i=Math.floor((o.x-d)/T);i<=Math.floor((o.x+d)/T);i++)
        for(let j=Math.floor((o.y-d)/T);j<=Math.floor((o.y+d)/T);j++){
          const tile=this.grid[i+j*128];
          if(tile&&near(o,tile,d))fn(tile);
        }
    }
    clear(tile,quiet=false){
      delete this.grid[tile.k];
      this.broken.push(tile.k);
      if(quiet)return;
      this.stats.stones++;
      this.energy(.77);this.event('crack',tile);
      if(tile.gem){this.pulse(tile,166,'gem');this.energy(2)}
    }
    energy(n){
      const p=this.p;
      if(p.charge>=100||p.afterglow>0&&n<100)return;
      p.charge=Math.min(100,p.charge+n*(this.has(2)?1.6:1));
      if(p.charge===100)this.event('full');
    }
    heal(n){
      const p=this.p;
      if(p.hp<this.maxHp)this.event('heal');
      p.hp=Math.min(this.maxHp,p.hp+n);
    }
    pulse(o,r,type){
      this.rings.push({x:o.x,y:o.y,r,type,d:0,age:0,hit:new Set()});
    }
    hitSeed(s,hard=false){
      const p=this.p;
      if(!s.hp||s.hit>0)return;
      s.hit=.4;s.hp=Math.max(0,s.hp-(hard?2:1));
      if(s.hp){this.event('shell',s);return}
      p.combo=p.life>0?p.combo+1:1;p.life=2.8;
      this.stats.combo=Math.max(this.stats.combo,p.combo);
      this.event('seed',s,p.combo);
      this.energy(s.b?15+Math.min(6,p.combo*2):12);
      this.pulse(s,184,'seed');
      if(this.has(7)){
        const f=this.foes.find(f=>!f.dead&&near(s,f,520));
        if(f){this.event('bolt',s,f);this.kill(f)}
      }
      if(!s.b){this.checkBoss();return}
      if(!s.b.seeds.some(v=>v.hp)){
        s.b.open=true;
        this.pulse(s.b,1010,'bloom');
        this.checkpoint={x:s.b.x,y:s.b.y};
        this.heal(2);
        p.inv=Math.max(p.inv,1.5);
        if(this.has(8))this.energy(100);
        this.event('bloom',s.b,this.count);
        const next=this.buds.filter(b=>!b.open).sort((a,b)=>
          Math.hypot(a.x-s.b.x,a.y-s.b.y)-Math.hypot(b.x-s.b.x,b.y-s.b.y))[0];
        const angle=next?dir(s.b,next):-1.08;
        this.spirits.push({x:s.b.x,y:s.b.y,b:s.b,angle,t:0});
        this.delay=2.1;
      }
    }
    waves(dt){
      for(const q of this.rings){
        q.age+=dt;
        q.d=Math.min(q.r,q.age*(q.type==='bloom'?720:1350));
        if(q.age>q.r/(q.type==='bloom'?720:1350)+dt)continue;
        this.around(q,q.d,t=>this.clear(t,q.type==='bloom'&&q.d>500));
        for(const f of this.foes)if(!f.dead&&near(f,q,q.d+18))this.kill(f);
        for(const shot of this.shots)if(near(shot,q,q.d))shot.dead=true;
        if(q.type==='sun')for(const s of this.targets())if(s.hp&&!q.hit.has(s)&&near(s,q,q.d+30)){
          q.hit.add(s);this.hitSeed(s,this.has(3));
        }
      }
      this.rings=this.rings.filter(q=>q.age<q.r/(q.type==='bloom'?720:1350)+.24);
    }
    fly(dt,input){
      const p=this.p;
      for(const k of ['inv','cd','life','buffer'])p[k]=Math.max(0,p[k]-dt);
      p.afterglow=Math.max(0,(p.afterglow||0)-dt);
      if(input.press)p.buffer=.36;
      if(input.sun&&p.charge>=100){
        p.charge=0;p.inv=Math.max(p.inv,.7);p.afterglow=.66;
        this.stats.suns++;this.pulse(p,this.has(3)?675:495,'sun');
        if(this.has(5))this.heal(1);
        this.event('burst');
      }
      const {a=p.face,move=0}=input;
      if((p.buffer||input.hold)&&!p.cd){
        p.buffer=0;p.cd=this.has(6)?.51:.63;p.dash=.212;
        p.a=a;p.limit=clamp((input.range??300)+16,100,300);
        // わずかに外れた方向は、最も近い実へ寄せる。
        const pick=this.targets().filter(s=>s.hp&&!s.hit&&near(s,p,Math.min(p.limit+60,325))
          &&Math.abs(diff(dir(p,s)-a))<.22).sort((l,r)=>Math.abs(diff(dir(p,l)-a))-Math.abs(diff(dir(p,r)-a)))[0];
        if(pick)p.a=dir(p,pick);
        p.inv=Math.max(p.inv,this.has(4)?.455:.282);
        this.event('dash');
      }
      const dash=p.dash>0;
      const target=dash?p.a:a;
      const turn=diff(target-p.face);
      p.face+=turn*(1-Math.exp(-dt*(dash?38:20)));
      p.turn+=(clamp(turn*2,-1,1)-p.turn)*(1-Math.exp(-dt*10));
      const step=dash?Math.min(p.limit,Math.min(dt,p.dash)*(940+610*p.dash/.212)):dt*move*(this.has(6)?320:250);
      if(dash){p.limit-=step;if(!p.limit)p.dash=0}
      p.x+=Math.cos(target)*step;p.y+=Math.sin(target)*step;
      p.x=clamp(p.x,90,this.w-90);p.y=clamp(p.y,90,this.h-90);
      p.dash=Math.max(0,p.dash-dt);
      const reach=this.has(0)?100:76;
      this.around(p,dash?reach+26:96,t=>{
        if(dash){this.clear(t);return}
        const dx=p.x-t.x,dy=p.y-t.y;
        const x=dx-clamp(dx,-42,42),y=dy-clamp(dy,-42,42),d=Math.hypot(x,y);
        if(d>0&&d<21){p.x+=(21-d)*x/d;p.y+=(21-d)*y/d}
      });
      if(dash){
        for(const s of this.targets())if(s.hp&&near(s,p,reach))this.hitSeed(s);
        for(const f of this.foes)if(!f.dead&&near(f,p,reach))this.kill(f);
        if(!this.egg.found&&near(this.egg,p,reach)){
          this.egg.found=true;this.pets.push(this.level);this.heal(9);
          this.event('find',this.egg);this.pulse(this.egg,340,'seed');
        }
        if(this.exit&&near(this.exit,p,108))this.pending='gate';
      }
    }
    targets(){return this.boss?this.boss.orbs:this.seeds}
    hurt(o){
      const p=this.p;
      if(p.inv||p.hp<=0||this.exit)return;
      p.hp--; p.inv=1.56;p.life=0;
      this.event('hurt',o);
      if(!p.hp){this.stats.deaths++;this.pending='down'}
    }
    retry(){
      const p=this.p;
      Object.assign(p,this.checkpoint,{hp:this.maxHp,inv:3,dash:0,buffer:0,cd:0,charge:100});
      this.around(p,143,t=>this.clear(t,true));
      this.shots=[];this.pending=null;
    }
    kill(f){
      if(f.dead)return;
      f.dead=true;this.event('kill',f);this.energy(7);
      this.stats.enemies++;if(this.has(9)&&!(this.stats.enemies%4))this.heal(1);
    }
    shot(o,a,speed){
      this.shots.push({x:o.x,y:o.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,t:4});
    }
    enemies(dt){
      const p=this.p;
      for(const f of this.foes){
        if(f.dead||!near(p,f,1080))continue;
        const a=this.time*.85+f.phase;
        if(f.type==='manta'){
          const d=dir(f,near(f,p,490)?p:{x:f.ox,y:f.oy});
          f.a=d;f.x+=Math.cos(d)*dt*125;f.y+=Math.sin(d)*dt*125;
        }else{
          f.x=f.ox+Math.cos(a)*116;f.y=f.oy+Math.sin(a)*97;
        }
        if(f.type!=='thorn'&&near(f,p,630)){
          f.wait-=dt;
          if(f.wait<=0){
            const d=dir(f,p);this.shot(f,d,205);
            if(f.type==='eye'){
              this.shot(f,d+.29,195);this.shot(f,d-.29,195);
            }
            f.wait=2.85-this.level*.2;
          }
        }
        if(near(f,p,44))this.hurt(f);
      }
      for(const h of this.shots){
        if(h.dead)continue;
        h.x+=h.vx*dt;h.y+=h.vy*dt;h.t-=dt;
        if(near(h,p,p.dash?68:26)){
          if(!p.dash)this.hurt(h);
          h.dead=true;
        }
      }
      this.shots=this.shots.filter(h=>!h.dead&&h.t>0);
    }
    summon(data){
      const p=this.p;
      const x=data?data.x:clamp(p.x+(p.x>4000?-375:375),675,this.w-675);
      const y=data?data.y:clamp(p.y,600,this.h-600);
      this.boss={x,y,ox:x,oy:y,phase:data?data.phase:0,wait:1.9,t:0,angle:0,orbs:[]};
      this.around(this.boss,790,t=>this.clear(t,true));
      this.newOrbs();
      if(data)this.boss.orbs.forEach((s,i)=>s.hp=data.hp[i]);
      else{
        this.heal(9);this.event('roar',this.boss);
      }
    }
    newOrbs(){
      const b=this.boss;
      const count=5+b.phase+(this.level===4?1:0);
      b.orbs=Array.from({length:count},(_,i)=>({x:b.x,y:b.y,hp:(this.level>=3&&(i+b.phase)%2===0)?2:1,hit:0}));
      this.orbit(0);
    }
    orbit(dt){
      const b=this.boss;
      b.angle+=dt*(.23+this.level*.037)*(b.phase%2?-1:1);
      b.orbs.forEach((s,i)=>{
        const a=b.angle+TAU*i/b.orbs.length;
        const r=330+Math.sin(b.t*1.6+i*2)*56+b.phase*62;
        s.x=b.x+Math.cos(a)*r;s.y=b.y+Math.sin(a)*r*.81;s.hit=Math.max(0,s.hit-dt);
      });
    }
    checkBoss(){
      const b=this.boss;
      if(!b||b.orbs.some(s=>s.hp))return;
      this.shots=[];this.p.inv=1.3;
      if(b.phase<(this.level===4?2:1)){
        b.phase++;b.wait=1.8;
        this.newOrbs();
        for(const s of b.orbs)s.hit=.24;
        this.event('shift',b);
      }else{
        this.pulse(b,960,'bloom');this.event('victory',b);
        this.boss=null;this.won=true;this.delay=2.2;this.heal(9);
      }
    }
    fight(dt){
      const b=this.boss,p=this.p;
      b.t+=dt;b.wait-=dt;
      const a=dir(b,p);
      const speed=near(b,p,385)?0:near(b,p,790)?96:258;
      b.ox=clamp(b.ox+Math.cos(a)*speed*dt,480,this.w-480);
      b.oy=clamp(b.oy+Math.sin(a)*speed*dt,460,this.h-460);
      b.x=b.ox+Math.sin(b.t)*76;b.y=b.oy+Math.sin(b.t*1.53)*48;
      this.orbit(dt);
      if(near(b,p,108))this.hurt(b);
      if(b.wait<=0){
        if(this.level===1||this.level===4){
          const n=10+b.phase*3;
          for(let i=0;i<n;i++)this.shot(b,b.angle+i*TAU/n,188+b.phase*14);
        }
        if(this.level>=3)for(let i=-3;i<=3;i++)this.shot(b,a+i*.18,286);
        b.wait=(this.level===3?1.56:2.23)-b.phase*.28;
      }
    }
    // 開花で現れた地底の主が次の蕾への道を切り開く。
    migration(dt){
      for(const s of this.spirits){
        s.t+=dt;
        const t=Math.max(0,s.t-.61),d=t*(192+34*t);
        s.x=s.b.x+Math.cos(s.angle)*d;
        s.y=s.b.y+Math.sin(s.angle)*d-128*Math.sin(t*1.7);
        if(t>1&&t<5.5)this.around(s,139,o=>this.clear(o,true));
      }
      this.spirits=this.spirits.filter(s=>s.t<6.3);
    }
    embers(dt){
      if(this.level!==3||this.boss||this.light===1)return;
      if(this.time>2&&Math.floor((this.time-dt)/4.5)!==Math.floor(this.time/4.5)){
        this.eruptions.push({x:this.p.x,t:0});
      }
      for(const e of this.eruptions){
        e.t+=dt;
        if(e.t>1.68&&e.t<2.06&&Math.abs(this.p.x-e.x)<52)this.hurt(e);
      }
      this.eruptions=this.eruptions.filter(e=>e.t<2.4);
    }
    give(){
      const rng=rand(432+this.level*647+this.turns);
      const pool=gifts.map((_,i)=>i).filter(i=>!this.has(i));
      this.options=[];
      while(this.options.length<3&&pool.length)this.options.push(pool.splice(Math.floor(rng()*pool.length),1)[0]);
      this.pending='gift';
    }
    choose(i){
      if(this.pending!=='gift'||this.options[i]===undefined)return;
      const id=this.options[i];
      this.powers.push(id);this.turns++;
      if(id===1)this.heal(9);
      this.p.inv=1.4;this.pending=null;this.event('gift',this.p,id);
    }
    progress(){
      if(this.delay||this.boss||this.exit||this.pending)return;
      if(this.count>=2&&this.turns===0){this.give();return}
      if(this.light<1)return;
      if(!this.won&&bossNames[this.level]){this.summon();return}
      if(this.turns<2&&this.level<4){this.give();return}
      const p=this.p;
      this.exit={x:p.x+(p.x>4000?-375:375),y:clamp(p.y,300,this.h-300)};
      this.around(this.exit,250,t=>this.clear(t,true));
      this.event('portal',this.exit);
    }
    step(dt,input={}){
      if(this.over||this.pending)return;
      this.time+=dt;this.stats.seconds+=dt;
      this.delay=Math.max(0,this.delay-dt);
      for(const b of this.buds)if(b.open)b.age+=dt;
      for(const s of this.seeds){
        s.hit=Math.max(0,s.hit-dt);
        if(s.drift){
          s.x=s.ox+Math.sin(this.time*1.43+s.j)*68;
          s.y=s.oy+Math.cos(this.time*1.16+s.j)*114;
        }
      }
      this.fly(dt,input);this.waves(dt);
      if(this.boss)this.fight(dt);
      this.migration(dt);this.embers(dt);
      if(this.time>4||this.boss||!near(this.p,{x:330,y:1780},90))this.enemies(dt);
      this.progress();
    }
  }
  Object.assign(World,{T,lands,pets,gifts,bossNames,near,dir,diff,clamp,rand});
  globalThis.SkyWorld=World;
})();
