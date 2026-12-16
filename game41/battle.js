// 画面座標で進む作戦。描画や入力機器に依存しない。
(() => {
'use strict';
const limit=(n,a,b)=>Math.max(a,Math.min(b,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const stages=['orbit','fleet','ring','ace','fort'];
const span=[72,66,66];
const patterns=[
  // 時刻、編隊、中心高度、進入角（上下反転）
  [[0,'row',360],[5,'vee',300],[10,'vee',455,-1],[15,'rush',210],[19,'row',500],
   [23,'fan',320],[28,'cross',370],[33,'armor',240],[38,'row',440],[41,'rush',190],
   [46,'arc',410],[51,'armor',450,-1],[56,'cross',350],[61,'vee',220],[65,'fan',420,-1]],
  [[0,'armor',340],[4,'rush',510,-1],[8,'wing',260],[13,'cross',350],[16,'rush',155],
   [20,'pair',360],[25,'arc',350,-1],[29,'wing',440,-1],[33,'rush',260],[36,'rush',420,-1],
   [40,'row',300],[43,'armor',465],[47,'fan',350],[51,'pair',360],[55,'vee',210],[59,'arc',400]],
  [[0,'fan',360],[4,'rush',220],[7,'armor',420],[11,'arc',245],[15,'rush',520,-1],
   [18,'pair',360],[22,'wing',280],[26,'wing',410,-1],[30,'rush',520],[34,'cross',350],
   [37,'armor',260],[40,'row',480],[44,'pair',360],[48,'fan',360,-1],[51,'rush',300],[55,'wing',250],[59,'arc',355]]
];
const input=()=>({x:0,y:0,boost:false,cut:false});
function pilot(){return {x:225,y:360,vx:0,vy:0,hp:100,inv:0,fire:0,gun:0,aim:0,face:1,dash:0,jet:0,cool:0,hurt:0,pose:0,bank:0,head:0}}
function start() {
  const g={stage:-1,elapsed:0,time:0,p:pilot(),events:[],id:0,stat:{kills:0,chain:0,cuts:0,hits:0,deaths:0,score:0,max:0},combo:0,comboT:0};
  sector(g,0);return g;
}
function event(g,kind,o={}){g.events.push({kind,...o})}
function fx(g,s,n){event(g,'sound',{s,n})}
function comm(g,who,msg,d=3){event(g,'comm',{who,msg,d})}
function sector(g,i,again=false){
  if(!again){g.save={stage:i,stat:{...g.stat}};g.retries=0}
  else g.retries++;
  Object.assign(g,{stage:i,scene:stages[i],time:0,en:[],bullets:[],shots:[],hazards:[],targets:[],dead:false,done:false,
    wave:0,focus:0,slow:0,cut:null,boss:null,end:0,combo:0,comboT:0,notice:0,assist:0,tip:0});
  const hp=Math.min(g.p.hp+(i>=3?66:42),100);
  g.p={...pilot(),hp:again?100:hp,inv:i>0?2:0};
  event(g,'scene',{scene:g.scene});
  if(i===1)comm(g,'모함 이오리','피난 선단의 진로를 열어 줘. 엄호한다!');
  if(i===2)comm(g,'모함 이오리','주거환 미나토, 전역 정전. 송전교를 지켜 줘!',3.6);
  if(i===3){
    g.boss=enemy(g,'ace',1580,230,'duel');
    fx(g,'ace');comm(g,'레카·하루','그 선회, 아직 내 버릇이 남아 있네.',4);
  }
  if(i===4){
    const core=enemy(g,'core',1680,360,'fort'), top=enemy(g,'top',1780,148,'fort'),bottom=enemy(g,'bottom',1780,572,'fort');
    g.boss=core;g.ship={core,top,bottom};core.guard=true;
    comm(g,'모함 이오리','요새함 오르드, 송전교를 조준 중. 상하의 포탑부터!',4.5);
    fx(g,'alarm');
  }
}
function retry(g){
  let deaths=g.stat.deaths+1;g.stat={...g.save.stat,deaths};
  g.events=[];sector(g,g.save.stage,true);
}
function enemy(g,kind,x,y,path='sine',k=0,s=1) {
  const hp=({line:3,rush:2,heavy:6,ace:194,core:158,top:51,bottom:51})[kind];
  const e={id:g.id++,kind,x,y,ox:x,oy:y,s,k,path,hp,max:hp,t:0,fire:0,hurt:0,boost:0,tilt:0,flip:false,slash:0,
    shoot:2.16+k*.31,guard:false,wait:0,r:({ace:48,core:67,top:53,bottom:53,heavy:42})[kind]||31};
  g.en.push(e);return e;
}
function wave(g,type,y,s=1){
  function put(k,a,b,path,i=0,f=s){return enemy(g,k,(g.stage===0&&g.time<1?1175:1350)+a,limit(y+b*s,100,610),path,i,f)}
  for(let i=0;i<3;i++){
    if(type==='row')put('line',i*112,i*12,'row',i);
    if(type==='vee')put('line',Math.abs(i-1)*135,(i-1)*123,'vee',i);
    if(type==='rush')put('rush',i*190,i*66,'rush',i);
    if(type==='armor')put(i===1?'heavy':'line',i===1?130:0,(i-1)*128,'hold',i);
    if(type==='wing'){
      put('line',i*125,i*71-55,'sine',i);
      if(!i)put('rush',285,182,'rush',2,-s);
    }
    if(type==='pair'&&i!==1)put('heavy',0,(i-1)*172,'hold',i);
  }
  if(type==='arc'||type==='fan'||type==='cross')for(let i=0;i<5;i++){
    if(type==='arc')put(i===2?'heavy':'line',(2-Math.abs(i-2))*85,(i-2)*91,'sine',i);
    if(type==='fan')put('line',Math.abs(i-2)*90,(i-2)*89,'vee',i);
    if(type==='cross')put('line',i*102,i%2?130:-130,'cross',i,i%2?-1:1);
  }
}
function targetable(e){return e.hp>0&&!e.guard&&e.x>28&&e.x<1250&&e.y>28&&e.y<690}
function route(g){
  const p=g.p, link=[], alive=g.en.filter(targetable);
  let a=p;
  while(link.length<5){
    let best,ds=Infinity;
    for(const e of alive){
      if(link.includes(e))continue;
      const d=dist(a,e);
      if(d>(a===p?698:318)+e.r)continue;
      const weight=d+(a===p?Math.abs(e.y-a.y)*.38:0);
      if(weight<ds){ds=weight;best=e}
    }
    if(!best)break;
    link.push(best);a=best;
  }
  if(link.length&&!g.targets.length&&p.cool<=0)fx(g,'lock');
  g.targets=link;
}
function cutStart(g){
  let p=g.p;
  if(!g.targets.length){g.notice=1.1;return}
  g.cut={all:g.targets.slice(),i:0,lapse:0,sx:p.x,sy:p.y,x:p.x,y:p.y};
  p.dash=0;p.vx=p.vy=0;p.cool=3.4;g.notice=0;g.focus=0;
  fx(g,'special');event(g,'ignite',{x:p.x,y:p.y});
}
function cutting(g,dt){
  const p=g.p,b=g.cut,e=b.all[b.i],back=!e;
  if(!b.lapse){
    const sign=back?-1:e.x>b.x?1:-1;
    b.tx=back?b.sx:limit(e.x+sign*(e.kind==='core'?10:64),45,1220);
    b.ty=back?b.sy:limit(e.y+(b.i%2?37:-37),65,652);
    b.d=back?.265:.135+Math.min(.1,Math.hypot(b.tx-b.x,b.ty-b.y)*.00017);
    b.hit=false;p.face=b.tx>b.x?1:-1;
    event(g,'trail',{x:b.x,y:b.y,tx:b.tx,ty:b.ty,back});
  }
  b.lapse+=dt;
  const f=Math.min(1,b.lapse/b.d),u=f*f*(3-2*f);
  p.x=b.x+(b.tx-b.x)*u;p.y=b.y+(b.ty-b.y)*u+Math.sin(Math.PI*u)*(back?36:12)*(b.i%2?1:-1);
  p.pose=back?0:f;p.inv=.63;p.aim=0;
  g.bullets=g.bullets.filter(q=>dist(q,p)>117);
  if(!back&&!b.hit&&f>.56){
    b.hit=true;
    fx(g,'slash',b.i+1);
    event(g,'slice',{x:e.x,y:e.y,sign:b.i%2?-1:1,n:b.i+1});
    const counter=(e.kind==='ace'&&e.wind>0)||(e.path==='fort'&&e.wind>0);
    if(counter){
      e.wait=1.25;e.wind=0;
      if(e.kind==='ace')e.cycle=5.7;
      else g.hazards=g.hazards.filter(h=>h.src!==e);
      event(g,'badge',{text:'요 격 파 괴',x:e.x,y:e.y-70});
    }
    damage(g,e,counter?19:11,true);
    g.stat.cuts++;g.stat.chain=Math.max(g.stat.chain,b.i+1);
  }
  if(f>=1){
    if(back){
      p.face=1;g.cut=null;p.pose=0;
      if(b.i>=3){p.cool=1.65;repair(g,4)}
      if(b.i>=2)event(g,'chain',{n:b.i});
      if(b.i>=3&&g.stage<3&&g.time>12){
        const next=patterns[g.stage][g.wave];
        if(next&&next[0]-g.time>2.35){
          const y=b.sy<360?468:225;
          for(let i=0;i<2;i++)enemy(g,'line',1315+107*i,y-i*68,'sine',i);
        }
      }
      return;
    }
    b.x=p.x;b.y=p.y;b.lapse=0;b.i++;
  }
}
function repair(g,h){
  const actual=Math.min(100-g.p.hp,h);g.p.hp+=actual;
  if(actual){event(g,'repair',{n:actual});fx(g,'repair')}
}
function damage(g,e,d,cut=false){
  if(e.hp<=0||e.guard)return;
  e.hurt=.13;e.hp=Math.max(0,e.hp-d);
  g.stat.score+=Math.min(d,6)*10;
  if(e.hp)return;
  g.stat.kills++;g.comboT=2.5;g.combo++;
  g.stat.max=Math.max(g.combo,g.stat.max);
  const big=e.max>20;
  g.stat.score+=(big?2000:e.kind==='heavy'?350:120)*(cut?2:1)+Math.min(10,g.combo-1)*25;
  event(g,'destroy',{e:{...e},cut,n:g.combo});
  g.hazards=g.hazards.filter(h=>h.src!==e);
  if(e===g.boss){
    g.end=3.6;g.bullets=[];g.hazards=[];g.slow=.48;fx(g,'finish');
    if(g.stage===3)comm(g,'레카·하루','……추월했네. 먼저 가!',3);
  }else if(big){
    g.slow=.25;fx(g,'break');repair(g,18);
    if(!g.ship.top.hp&&!g.ship.bottom.hp){
      g.boss.guard=false;g.bullets=[];
      comm(g,'모함 이오리','주기가 노출됐어! 레이발, 끝내!');
    }
  }else{
    if(e.kind==='heavy')repair(g,5);
    if(g.combo===5)g.slow=.12;
  }
}
function hurt(g,d){
  const p=g.p;
  if(p.inv>0||g.cut||g.end||g.dead)return;
  p.hp=Math.max(0,p.hp-Math.ceil(d/(1+Math.min(2,g.retries)*.6)));p.inv=1.38;p.hurt=.32;p.vx=-245;
  g.stat.hits++;g.combo=0;fx(g,'hurt');event(g,'hurt',{x:p.x,y:p.y});
  if(p.hp===0){g.dead=true;event(g,'down');fx(g,'break')}
}
function move(g,dt,a){
  let p=g.p;
  p.cool=Math.max(0,p.cool-dt);p.jet=Math.max(0,p.jet-dt);
  if(!g.cut)route(g);
  if(!g.stage&&!g.tip&&g.targets.length>=2&&!g.stat.cuts){
    g.tip=1;g.focus=1.52;
  }
  if(g.focus>0)g.focus-=dt;
  if(!g.cut&&a.cut&&!p.cool&&!g.end)cutStart(g);
  if(g.cut){cutting(g,dt);return}
  let l=Math.hypot(a.x,a.y),x=a.x/Math.max(1,l),y=a.y/Math.max(1,l);
  if(a.boost&&!p.jet){
    p.dash=.2;p.inv=Math.max(p.inv,.4);p.jet=1.18;
    p.dx=l?x/l:(p.x>695?-1:1);p.dy=l?y/l:0;fx(g,'boost');
  }
  p.dash=Math.max(0,p.dash-dt);
  let v=1-Math.exp(-dt*12);
  p.vx+=(432*x-p.vx)*v;p.vy+=(411*y-p.vy)*v;
  p.x=limit(p.x+(p.dash?p.dx*1210:p.vx)*dt,95,g.stage===4?788:1090);
  p.y=limit(p.y+(p.dash?p.dy*1210:p.vy)*dt,100,636);
  let target,ds=Infinity;
  for(const e of g.en){
    if(!targetable(e))continue;
    const dx=e.x-p.x,dy=e.y-p.y,d=Math.abs(dx);
    if(Math.abs(dy)>66+d*.46+e.r)continue;
    const score=d+Math.abs(dy)*2.45+(dx<-24?255:0);
    if(score<ds){target=e;ds=score}
  }
  p.face=target&&target.x<p.x-16?-1:1;
  let aim=target?Math.atan2(target.y-p.y+8,Math.max(10,Math.abs(target.x-p.x))):0;
  p.aim=limit(aim,-1.15,1.15);
  p.bank+=(p.face*p.vx/440-p.bank)*dt*6;p.head+=(p.aim-p.head)*dt*12;
  if(target&&(!g.boss?dist(target,p)<703:true)&&!p.dash&&p.gun<=0&&!g.end&&(g.stage<3||g.time>3.4)){
    const vx=Math.cos(aim)*p.face,vy=Math.sin(aim);
    const off=ds<110?10:71;
    g.shots.push({x:p.x+vx*off,y:p.y-8+vy*off,vx:vx*1380,vy:vy*1380,t:1});
    p.gun=g.focus>0?.75:.155;p.fire=.11;fx(g,'fire');
  }
}
function volley(g,e,n=1,s=.16,speed=255,offset=0){
  if(e.x>1290||e.x<40||g.end)return;
  let a=Math.atan2(g.p.y-e.y,g.p.x-e.x)+offset;
  for(let i=0;i<n;i++){
    let angle=a+(i-(n-1)/2)*s;
    g.bullets.push({x:e.x,y:e.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:n>3?8:9});
  }
  e.fire=.19;fx(g,'enemy');
}
function unit(g,e,dt){
  let p=g.p,t=e.t;
  e.shoot-=dt;
  if(e.path==='rush'){
    if(e.x>965&&!e.lock)e.x-=350*dt;
    else if(!e.lock){e.lock=1;e.go=t+.78;e.angle=Math.atan2(p.y-e.y,Math.min(-190,p.x-e.x));fx(g,'charge')}
    else if(t<e.go){e.wind=(t-e.go+.78)/.78;e.angle+=(Math.atan2(p.y-e.y,Math.min(-180,p.x-e.x))-e.angle)*dt*.5}
    else{e.wind=0;e.boost=1;e.x+=Math.cos(e.angle)*595*dt;e.y+=Math.sin(e.angle)*595*dt;e.tilt=limit(Math.sin(e.angle)*.5,-.45,.45)}
  }else{
    if(e.path==='hold'){
      e.x-=dt*(e.x>957+Math.sin(e.k*3)*80?262:t>5.4?395:28);
      e.y=e.oy+Math.sin(t*2+e.k)*45;
    }else{
      e.x-=dt*({vee:192,row:208,cross:214,sine:178})[e.path];
      e.y=e.oy+e.s*({vee:52*Math.sin(t*1.1),row:70*Math.sin(t*1.4),cross:145*(1-Math.cos(t*1.27)),sine:90*Math.sin(t*1.65-e.k*.64)})[e.path];
    }
    e.y=limit(e.y,84,644);
    if(e.shoot<=0&&e.x>p.x+110&&e.x<998&&!(g.stage===0&&g.time<4)){
      let heavy=e.kind==='heavy';
      volley(g,e,heavy?5:g.stage>=2?2:1,heavy?.205:.24,208+g.stage*24);e.shoot=heavy?1.95:2.95;
    }
  }
}

function warn(g,src,y,duration,width=43){
  g.hazards.push({src,y,left:duration,duration,width});fx(g,'alarm');
}
function duel(g,e,dt){
  const p=g.p,t=e.t,fast=e.hp<90;
  if(t<4){
    e.x=901+620*Math.pow(1-t/4,3);e.y=312+90*Math.sin(t*2);e.guard=true;e.cycle=0;e.round=0;return;
  }
  e.guard=false;e.flip=e.x<p.x;
  if(e.wait>0){e.wait-=dt;return}
  const last=e.cycle,a=e.cycle+=dt*(fast?1.18:1),s=e.round%2?1:-1;
  e.boost=0;e.slash=0;
  if(a<2.9){
    e.x+=(888+125*Math.sin(a*2)-e.x)*dt*4;
    e.y+=(351+s*207*Math.cos(a*2.3)-e.y)*dt*5;
    if(Math.floor(a*2.35)>Math.floor(last*2.35))volley(g,e,fast?4:3,.21,305);
  }else if(a<4.1){
    if(last<2.9)fx(g,'charge');
    e.wind=(a-2.9)/1.2;
    if(a<3.82){e.ty=p.y;e.tx=p.x}
    e.y+=(e.ty-e.y)*dt*2;e.x+=(950-e.x)*dt*2;
    e.angle=Math.atan2(e.ty-e.y,Math.min(-70,e.tx-e.x));
    e.ax=e.x;e.ay=e.y;
  }else if(a<4.72){
    e.wind=0;e.boost=1;e.slash=(a-4.1)/.62;
    e.x=e.ax+(57-e.ax)*e.slash;e.y=e.ay+(e.ty-e.ay)*e.slash;
    if(dist(e,p)<95)hurt(g,16);
  }else if(a<5.7){
    e.x+=(860-e.x)*dt*3.1;e.y+=(360-240*s-e.y)*dt*3;e.boost=1;
    if(last<5) { if(a>=5)volley(g,e,7,.27,196) }
  }else{
    e.x+=(865-e.x)*dt*2.3;
    e.y+=(366+192*Math.sin(t*2.5)-e.y)*dt*3;
    if(Math.floor(a*1.4)>Math.floor(last*1.4))volley(g,e,6,.19,238);
    if(a>8.5){e.round++;e.cycle=0}
  }
}
function fort(g,dt){
  let {top,bottom,core}=g.ship;
  core.x=923+757*Math.pow(Math.max(0,1-g.time/4.5),3)+22*Math.sin(g.time*.88);
  core.y=360+31*Math.sin(g.time*.91);
  for(let e of [top,bottom]){
    e.x=core.x+100;e.y=core.y+(e===top?-212:212);
    if(!e.hp)continue;
    e.guard=g.time<3;
    if(e.wait>0){e.wait-=dt;continue}
    if(e.shoot<=0&&g.time>4){
      e.k++;
      if(e.k%3===0)warn(g,e,e.y,1.65,48);
      else volley(g,e,5,.17,243);
      e.shoot=2.3;
    }
    e.shoot-=dt;
  }
  if(core.wait>0){core.wait-=dt;return}
  if(g.time>5&&(core.shoot-=dt)<0){
    core.k++;
    if(core.k%4===1){
      if(core.guard)warn(g,null,g.p.y,1.9,28);
      else warn(g,core,core.y,1.85,108);
      core.shoot=2.45;
    }else{
      volley(g,core,core.guard?5:10,.205,core.guard?205:273,core.k%2?.11:-.12);
      core.shoot=core.guard?2.2:1.21;
    }
  }
}
function update(g,dt,a=input()){
  if(g.dead||g.done)return;
  g.elapsed+=dt;
  const p=g.p;
  if(g.end&&!g.cut){
    g.end-=dt; p.pose=0;p.fire=0;p.face=1;p.aim=0;
    if(g.end<=0){
      if(g.stage===4){g.done=true;event(g,'clear')}
      else sector(g,g.stage+1);
    }
    return;
  }
  for(const f of ['fire','gun','hurt','inv'])p[f]=Math.max(0,p[f]-dt);
  g.notice-=dt;g.slow-=dt;
  move(g,dt,a);
  const d=dt*(g.cut?.17:g.slow>0?.28:g.focus>0?.34:1);
  g.time+=d;
  if((g.comboT-=d)<0)g.combo=0;
  if(g.stage<3){
    let w=patterns[g.stage][g.wave];
    if(w&&g.time>=w[0]){wave(g,...w.slice(1));g.wave++}
    if(g.stage&&g.time>10+g.assist*(g.stage===1?14:10)&&g.time<60){
      g.assist++;warn(g,null,limit(g.p.y,100,605),2,g.stage===1?30:40);
    }
    if(g.time>=span[g.stage]&&!g.cut){sector(g,g.stage+1);return}
  }else if(g.stage===4)fort(g,d);
  for(let e of g.en){
    if(!e.hp)continue;
    e.t+=d;e.hurt=Math.max(0,e.hurt-d);e.fire=Math.max(0,e.fire-d);
    if(e.kind==='ace')duel(g,e,d);
    else if(e.path!=='fort')unit(g,e,d);
    if(targetable(e)&&dist(p,e)<e.r+15)hurt(g,11);
  }
  g.en=g.en.filter(e=>e.hp>0&&e.x>-170&&e.y>-180&&e.y<900);
  g.shots=g.shots.filter(q=>{
    q.x+=q.vx*d;q.y+=q.vy*d;q.t-=d;
    for(const e of g.en)if(targetable(e)&&dist(e,q)<e.r+6){
      if(q.x>0)event(g,'spark',{x:q.x,y:q.y});
      fx(g,'hit');damage(g,e,1);return false
    }
    return q.t>0&&q.x>=0&&q.x<=1300;
  });
  g.bullets=g.bullets.filter(q=>{
    q.x+=q.vx*d;q.y+=q.vy*d;
    if(dist(p,q)<q.r+17){hurt(g,9);return false}
    return q.x>=-20&&q.x<1310&&q.y>-20&&q.y<750;
  });
  g.hazards=g.hazards.filter(h=>{
    h.left-=d;
    if(h.src){h.y=h.src.y;h.src.wind=h.left>0?1-h.left/h.duration:0}
    if(h.left<=0){
      if(!h.fired){fx(g,'beam');event(g,'beam');h.fired=true}
      if(Math.abs(p.y-h.y)<h.width+10)hurt(g,15);
    }
    return h.left>-.62;
  });
}
window.Battle={start,update,retry};
})();
