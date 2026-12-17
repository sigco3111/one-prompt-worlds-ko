'use strict';
const RING=4.6, EMPTY={};
function actor(id,x=0,z=0){
 return {id,x,z,angle:id?-Math.PI/2:Math.PI/2,hp:100,act:'idle',u:0,len:Infinity,
  clock:0,pace:0,dir:0,side:0,walk:0,kx:0,kz:0,queue:null,connected:false,landed:false,
  perfect:0,lock:0,chain:0,stepSide:0,repeat:0,last:''};
}
function switchTo(f,a,len=Infinity,blend=5){
 f.from=sampleForm(f);f.blend=blend; f.act=a; f.u=0; f.len=MOVES[f.id][a]?.end||len;
 f.connected=false;f.landed=false;f.perfect=0;
}
function advance(f){f.clock+=1/60;f.u++;if(f.u>=f.blend)f.from=null}
function distance(a,b){return Math.hypot(b.x-a.x,b.z-a.z)}
function bearing(a,b){return Math.atan2(b.x-a.x,b.z-a.z)}
function shift(f,amount,side=0,angle=f.angle){
 const x=Math.sin(angle),z=Math.cos(angle);f.x+=x*amount+z*side;f.z+=z*amount-x*side
}
function knock(f,angle,push){f.kx+=Math.sin(angle)*push*.175;f.kz+=Math.cos(angle)*push*.175}
function vulnerable(f){return f.act!=='down'&&f.act!=='lose'}
function isFree(f){return f.act==='idle'||f.act==='guard'}
function live(f){
 let m=MOVES[f.id][f.act];return !!m&&Math.abs(f.u-m.beat)<=m.live
}
// 刃と、腰から頭までのカプセルの最近接点。空振り時にも前フレームの位置を残す。
function collision(a,b,po){
 const line=segment(a,po),last=a.lastLine||line;
 a.lastLine=line;
 if(!live(a)||a.connected||!vulnerable(b))return;
 const r=(b.id?.266:.224)+(a.act==='kick'?.11:a.id?.092:.06);
 const center=V(b.x,0,b.z);
 const path=new T.Line3();
 const n=Math.min(10,1+Math.ceil(line[1].distanceTo(last[1])/.095));
 for(let i=1;i<=n;i++){
   const l=last[0].clone().lerp(line[0],i/n),h=last[1].clone().lerp(line[1],i/n);
   path.set(l,h);
   // yを上下限で切って、水平距離と高さを一緒に評価する
   const dx=h.x-l.x,dz=h.z-l.z,t=clamp(((b.x-l.x)*dx+(b.z-l.z)*dz)/(dx*dx+dz*dz+.00001));
   center.y=clamp(mix(l.y,h.y,t),.61,b.id?1.78:1.54);
   let pt=path.closestPointToPoint(center,true,V());
   if(center.distanceToSquared(pt)<r*r)return pt
 }
}
class Rival {
 constructor(level,rng){
  this.level=level; this.rand=rng;this.wait=19;this.hold=EMPTY;this.seen=0;this.tried=false;this.side=1;
 }
 decide(f,p,practice,tick){
  let d=distance(f,p),m=MOVES[0][p.act],l=this.level,r=this.rand;
  if(practice){
   if(practice===1)return EMPTY;
   if(practice===2)return {guard:true};
   if(!isFree(f))return EMPTY;
   if(d>2.12)return {fwd:1};
   if(--this.wait<=0){this.wait=48;return {key:['','','','drop','cut','thrust','sun'][practice]}}
   return EMPTY
  }
  if(!m||p.u<=1){this.seen=0;this.tried=false;this.intent=null}
  if(m)this.seen++;
  if(!isFree(f)){
    this.wait=0;
    if(f.act==='down'||f.act==='hurt'||f.act==='block'||f.act==='parry')this.recover=f.act;
    if(f.act==='cut'&&f.landed&&f.u===30&&r()<[.09,.33,.58][l])return {key:'cut'};
    return EMPTY
  }
  const commit=(frames,obj)=>{this.hold=obj;this.wait=frames;return obj};
  const strike=(key)=>{this.hold=EMPTY;this.wait=0;return {key}};
  // 相手が同じ入り方を繰り返したら、初動を見て弾きを予約する
  if(this.intent){
   if(!m||p.act!==this.intent||p.u>m.beat+1)this.intent=null;
   else return {guard:p.u>=m.beat-3}
  }
  if(m&&p.u<m.beat-3&&this.seen>=[19,12,8][l]&&!this.tried&&d<2.85&&p.act!=='kick'){
   if(!f.lock&&r()<[.04,.24,.42][l]+(p.act==='sun'?.19:0)+Math.min(.37,.17*p.repeat)){
      this.intent=p.act;this.wait=0;return EMPTY
   }
  }
  if(this.recover){
   const prev=this.recover;this.recover=null;
   if(prev==='parry'&&r()<[.44,.79,.94][l])return strike(d<2.44?'cut':'thrust');
   if(prev==='hurt'&&f.chain>=2&&p.act==='drop'&&this.seen>=[19,11,8][l]&&r()<[.22,.55,.8][l]){
     // 二段目まで受けた後、続く縦斬りを警戒して軸を外す
     return commit(18,{side:this.side,evade:true})
   }
   if(prev==='hurt'&&d<2.28&&r()<[.19,.48,.71][l])return commit(17,{guard:true});
   if(prev==='block'&&d<2.36&&r()<[.34,.65,.89][l])return strike(d<1.34?'kick':'thrust');
   if(!m||p.u>m.beat){
    if(r()<[.4,.65,.86][l])return commit(10,{fwd:-1,side:this.side*.4});
   }
  }
  // 目に見える動作を何フレームか観察。入力イベント自体は参照しない。
  if(m && !this.tried && this.seen>=[20,12,8][l] && d<2.7){
    this.tried=true;
    if(p.u>m.beat+m.live && d<2.35 && r()<.65)return strike(d<1.25?'kick':'thrust');
    if(p.u<m.beat+1&&r()<[.25,.51,.72][l]+Math.min(.2,.08*p.repeat)){
      if(['drop','thrust'].includes(p.act)&&r()<.54)return commit(18,{side:this.side,evade:true});
      return commit(m.beat-p.u+7,{guard:true})
    }
  }
  if(--this.wait>0)return this.hold;
  this.side=r()<.5?-1:1;
  let rad=Math.hypot(f.x,f.z),edge=rad>3.42;
  let pause=[24,15,9][l]+Math.floor(16*r());
  if(edge){
    const theta=bearing(f,p),to=ang(bearing(f,{x:0,z:0})-theta);
    this.side=Math.sign(to)||1;
    if(Math.abs(to)>.55||r()<.22)return commit(17,{side:this.side,fwd:d>1.8?.65:0,evade:true})
  }
  if(d>2.66)return commit(Math.min(pause,13),{fwd:1,side:r()<.36?.48*this.side:0});
  let n=r();
  if(n<[.34,.19,.11][l])return commit(pause,{side:this.side*.75,fwd:d>2.05?.61:0});
  if(!edge&&d<1.56&&n<.44)return commit(13,{fwd:-1,guard:r()<.48});
  if(r()<[.13,.23,.32][l])return commit(pause,{guard:true});
  if(d<1.3&&r()<.65)return strike('kick');
  if(p.act==='guard'&&p.u>22&&r()<.65)return strike(d<1.4?'kick':'sun');
  if(d>2.05)return strike(r()<.54?'thrust':'drop');
  const k=r();return strike(k<.31?'cut':k<.56?'thrust':k<.84?'drop':'sun')
 }
}
class Duel{
 constructor({level=1,practice=0,notify=()=>{},rng=Math.random,dist=3.24}={}){
  this.fighters=[actor(0,-dist/2),actor(1,dist/2)]; this.notify=notify;
  this.rival=new Rival(level,rng);this.practice=practice;this.time=60*60;this.tick=0;
  this.stop=0;this.outcome=null;this.buffer={}
 }
 signal(type,f,at,data={}){this.notify({type,id:f.id,at:at||V(f.x,1,f.z),...data})}
 command(f,p,input){
  let {key,guard,evade}=input,forward=input.fwd||0,side=input.side||0;
  f.prevRadius=Math.hypot(f.x,f.z);
  if(f.u>=f.len)switchTo(f,'idle',Infinity,4);
  if(f.perfect>0)f.perfect--;if(f.lock>0)f.lock--;
  if(key) f.queue={key,life:f.act==='parry'?16:13};
  if(evade&&side)f.queue={key:'dodge',side:Math.sign(side),life:7};
  if(f.queue&&--f.queue.life<0)f.queue=null;
  let m=MOVES[f.id][f.act],next=f.queue?.key;
  let free=isFree(f);
  const chain=m&&f.landed&&f.u>=m.beat+5&&f.u<=m.beat+17&&
    ((f.act==='cut'&&(next==='cut'||next==='drop'))||(f.act==='back'&&next==='drop'));
  if((free||chain)&&next){
    if(chain&&next==='cut')next='back';
    if(next==='dodge'){f.stepSide=f.queue.side;switchTo(f,'dodge',20,3);this.signal('step',f)}
    else{
     f.repeat=f.last===next?f.repeat+1:0;f.last=next;
     switchTo(f,next,0,chain?4:3);f.lastLine=null;
    }
    f.queue=null;free=false;
  }else if(free){
    if(guard&&f.act!=='guard'){
      switchTo(f,'guard',Infinity,4);
      if(!f.lock&&!this.practiceGuard(f))f.perfect=f.id?4:8;
      f.lock=f.id?36:26;
    }else if(!guard&&!f.perfect&&f.act==='guard')switchTo(f,'idle');
  }
  m=MOVES[f.id][f.act];
  if(!m||f.u<m.beat-(f.act==='cut'||f.act==='back'||f.act==='sun'?6:f.id?21:14)){
   if(f.act!=='dodge'&&vulnerable(f)){
    let rate=free?.19:.095;f.angle+=clamp(ang(bearing(f,p)-f.angle),-rate,rate)
   }
  }
  let speed=0;
  if(free){
    let mag=Math.hypot(forward,side);
    if(mag>1){forward/=mag;side/=mag}
    speed=(f.id?.040:.053)*(f.act==='guard'?.37:1);
    shift(f,speed*forward*(forward<0?.79:1),speed*side*.88);
    f.dir=mix(f.dir,forward,.4);f.side=mix(f.side,side,.4);
    f.pace=mix(f.pace,Math.min(1,mag)*(f.act==='guard'?.5:1),.34);
  }else f.pace*=.76;
  if(f.act==='dodge')shift(f,0,f.stepSide*(f.id?.78:.96)*(span(f.u+1,0,16)-span(f.u,0,16)));
  if(m){
   const l=m.beat-10;shift(f,m.step*(span(f.u+1,l,m.beat+1)-span(f.u,l,m.beat+1)));
   if(f.u===m.beat-m.live-3)this.signal('swish',f,null,{heavy:m.power>22,kick:f.act==='kick'})
  }
  let prev=f.walk;f.walk+=f.pace*(f.id?.179:.209);
  if(Math.floor(prev/Math.PI)!==Math.floor(f.walk/Math.PI))this.signal('step',f);
  // 自分の歩きだけでは落ちない。打撃・ガードの押し戻し分を別に加える。
  const r=Math.hypot(f.x,f.z);
  if(r>RING-.10){
    const limit=Math.max(RING-.10,Math.min(f.prevRadius||0,RING));
    f.x*=limit/r;f.z*=limit/r
  }
  f.x+=f.kx;f.z+=f.kz;f.kx*=.83;f.kz*=.83;
 }
 practiceGuard(f){return this.practice===2&&f.id===1}
 contact(a,b,pt){
  const act=a.act,m=MOVES[a.id][act],power=m.power,face=bearing(a,b);
  a.connected=true;
  const hit=(type,freeze,push,data)=>{
   this.stop=freeze;knock(b,face,push);this.signal(type,a,pt,{act,heavy:power>22,...data})
  };
  if(b.act==='guard'&&b.perfect>0&&act!=='kick'){
   switchTo(b,'parry',13,4);switchTo(a,'stagger',49,5);
   a.queue=null;b.chain=0;
   hit('parry',11,0);knock(a,face,-.08);return
  }
  let breaking=b.act==='guard'&&(act==='kick'||act==='sun');
  if(b.act==='guard'&&!breaking){
   switchTo(b,'block',power>22?16:10,2);b.chain=0;
   hit('block',5,m.push*.46);knock(a,face,-.09);return
  }
  const other=MOVES[b.id][b.act],counter=!!other&&b.u<=other.beat+other.live;
  const punish=b.act==='stagger';
  b.chain=b.act==='hurt'?b.chain+1:1;
  const dmg=Math.round(.84*power*(counter?1.25:punish?1.18:1)*(.82**(b.chain-1))*(breaking?.74:1));
  if(!this.practice)b.hp=Math.max(0,b.hp-dmg);
  a.landed=true;b.queue=null;
  const down=power>22||b.chain>=3;
  switchTo(b,down?'down':breaking?'stagger':'hurt',down?50:breaking?27:act==='kick'?18:counter?26:22,4);

  hit(breaking?'break':counter?'counter':punish?'reply':'hit',power>22?9:counter?7:5,m.push,{dmg,count:b.chain})
 }
 end(win,reason){
  this.outcome={win,reason};this.stop=0;
  this.signal('end',this.fighters[win<0?0:win],null,this.outcome)
 }
 step(input=EMPTY,cpu){
  if(this.outcome)return;
  if(this.stop>0){
   if(input.key)this.buffer.key=input.key;
   if(input.guard)this.buffer.guard=true;
   if(input.evade){this.buffer.side=input.side;this.buffer.evade=true}
   this.stop--;return
  }
  const [a,b]=this.fighters;
  this.tick++;if(!this.practice)this.time--;
  const decision=cpu??this.rival.decide(b,a,this.practice,this.tick);
  this.command(a,b,{...input,...this.buffer});this.buffer={};
  this.command(b,a,decision);
  let d=distance(a,b);
  if(d<.85){
   let angle=bearing(a,b);shift(a,(d-.85)*.5,0,angle);shift(b,(.85-d)*.5,0,angle)
  }
  advance(a);advance(b);
  const pa=collision(a,b,pose(a)),pb=collision(b,a,pose(b));
  if(pa&&pb&&a.act!=='kick'&&b.act!=='kick'){
   switchTo(a,'block',13);switchTo(b,'block',13);knock(a,bearing(b,a),.33);knock(b,bearing(a,b),.33);
   this.stop=7;this.signal('clash',a,pa.lerp(pb,.5))
  }else if(pa)this.contact(a,b,pa);
  else if(pb)this.contact(b,a,pb);
  for(const f of this.fighters){
   if(Math.hypot(f.x,f.z)>RING){
    if(this.practice){this.signal('reset',f);return}
    return this.end(1-f.id,'RING OUT')
   }
   if(f.hp<=0)return this.end(1-f.id,'K.O.')
  }
  if(this.time<=0)this.end(a.hp===b.hp?-1:a.hp>b.hp?0:1,'TIME UP')
 }
}
