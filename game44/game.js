(() => {
  'use strict';
  const canvas=document.querySelector('canvas');
  const c=canvas.getContext('2d',{alpha:false});
  const N=Night, {W,H}=N, X=46,Y=108, pi=Math.PI, tau=2*pi;
  const gold='#ffd983',cream='#fff6dc',pale='#b9cede',red='#ff705d',teal='#7bfff0';
  const navy='#091427',ink='#130f21',border='#a4814d';
  const serif='"Noto Serif KR", "Nanum Myeongjo", "NanumGothic", serif';
  const sans='"Malgun Gothic", "Noto Sans KR", "NanumGothic", sans-serif';
  const storeKey='suzugitsune_v1';
  let save=null,muted=false,best=0,storageOk=true;
  try{
    const data=JSON.parse(localStorage.getItem(storeKey));
    if(data){ save=data.save;muted=!!data.muted;best=data.best||0; }
  }catch{ storageOk=false; }
  Oto.mute(muted);
  let state,screen='title',overlay='',time=0,age=0,flash=0,shake=0;
  let aim=null,power=false,angle=0,adjusted=false,flight=null,results=null;
  let effects=[],swoosh=[],hits=[],hover='',inside='',info=null;
  const mouse={x:-1,y:-1};
  const chapter=()=>state?Math.floor(state.level/6)+1:1;
  const pad=i=>('0'+i).slice(-2);
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const at=(x,y,w,h)=>mouse.x>=x&&mouse.x<=x+w&&mouse.y>=y&&mouse.y<=y+h;
  function text(s,x,y,size=22,color=cream,align='center',font=sans,weight=700,max=1400){
    c.font=weight+' '+size+'px '+font;
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
    c.fillText(s,x,y,max);
  }
  function line(pts,col,width=1,fill=false){
    c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    if(fill){c.fillStyle=col;c.fill();}else{c.lineWidth=width;c.strokeStyle=col;c.stroke();}
  }
  function ball(x,y,r,col,edge,w=1){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(col){c.fillStyle=col;c.fill();}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke();}
  }
  function box(x,y,w,h,r,col,edge,lw=1){
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(col){c.fillStyle=col;c.fill();}
    if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.stroke();}
  }
  function grad(x,y,u,v,...cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((col,k)=>g.addColorStop(k/(cols.length-1),col));return g;
  }
  function glow(x,y,r,col){
    const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');ball(x,y,r,g);
  }
  function diamond(x,y,r,col,fill=true){line([x,y-r,x+r,y,x,y+r,x-r,y,x,y-r],col,1.6,fill);}
  function rule(x,y,w,col=border){
    line([x-w/2,y,x+w/2,y],col);diamond(x-w/2,y,3,col);diamond(x+w/2,y,3,col);
  }
  function ornament(x,y,w,h,col=border) {
    for(let i=0;i<4;i++){
      c.save();c.translate(x+(i%2)*w,y+(i>1?h:0));c.scale(i%2?-1:1,i>1?-1:1);
      line([0,40,0,16,16,0,40,0],col,2);diamond(5,5,4,col);line([8,31,8,16,16,8,31,8],col);
      c.restore();
    }
  }
  function panel(x,y,w,h,alpha=true) {
    box(x,y,w,h,9,alpha?'#091427f7':'#0b1528',border,2);
    box(x+6,y+6,w-12,h-12,5,null,'#a380514c');
    ornament(x+6,y+6,w-12,h-12,'#c19b5f');
  }
  function heart(x,y,r,col) {
    c.save();c.translate(x,y);c.scale(r/10,r/10);
    c.fillStyle=col;c.fill(new Path2D('M0 9 C-4 5 -12 0 -10 -5 Q-7 -12 0 -6 Q7 -12 10 -5 C12 0 4 5 0 9'));
    c.restore();
  }
  function region(id,x,y,w,h,action,disabled=false) {
    if(disabled)return false;
    hits.push({id,x,y,w,h,action});
    if(at(x,y,w,h)){inside=id;return true;}
    return false;
  }
  function button(id,label,cx,cy,w,h,fn,main=false,sz=22) {
    const x=cx-w/2,y=cy-h/2,on=region(id,x,y,w,h,fn);
    c.save();
    if(main||on){c.shadowColor=on?'#ffb45688':'#f2392433';c.shadowBlur=on?22:12;}
    box(x,y+(on?-1:0),w,h,6,main?grad(0,y,0,y+h,on?'#fa6842':'#dd3c28',on?'#b62926':'#871624'):on?'#2a3a4f':'#0a192cf7',on?'#fff2b3':main?gold:border,1.8);
    c.shadowBlur=0;
    box(x+5,y+5,w-10,h-10,3,null,main?'#ffcf797d':'#cda36852');
    if(w>160){diamond(x+18,cy,4,gold);diamond(x+w-18,cy,4,gold);}
    text(label,cx,cy,sz,on?'white':cream,'center',serif,800,w-43);
    c.restore();
  }
  function soundButton(x,y){
    const on=region('sound',x-26,y-26,52,52,toggleMute);
    ball(x,y,23,on?'#433544':navy,on?gold:border,1.5);
    line([x-13,y-5,x-8,y-5,x,y-12,x,y+12,x-8,y+5,x-13,y+5],muted?pale:gold,1,true);
    if(muted){
      line([x+5,y-5,x+14,y+5],red,2);line([x+5,y+5,x+14,y-5],red,2);
    }else for(let r of [7,13]){
      c.beginPath();c.arc(x,y,r,-.78,.78);c.strokeStyle=gold;c.lineWidth=2.2;c.stroke();
    }
  }
  function toggleMute(){ muted=!muted;Oto.mute(muted);if(!muted)Oto.play('equip');persist(); }
  function persist(){
    try{localStorage.setItem(storeKey,JSON.stringify({save,best,muted}));}
    catch{storageOk=false;}
  }
  function checkpoint(){
    save={state:JSON.parse(JSON.stringify(state)),screen,results};persist();
  }
  function music(){
    Oto.scene(overlay?'pause':screen==='play'?state.boss?'boss':'battle':
      screen==='title'?'title':screen==='end'?'end':'reward',chapter());
  }
  function clearMotion(){
    aim=flight=null;power=adjusted=false;effects=[];swoosh=[];shake=flash=0;
  }
  function change(next){
    hits=[];clearMotion();screen=next;overlay='';age=0;music();
    if(next!=='title')checkpoint();
  }
  function modal(name){
    hits=[];overlay=name;aim=null;adjusted=false;music();Oto.play('ui');
  }
  function home(){state=null;change('title');}
  function resume(){({state,results}=JSON.parse(JSON.stringify(save)));change(save.screen);Oto.play('start');}
  function start(){state=N.start();results=null;change('play');Oto.play('start');}
  function advance(id){
    if(state.tour&&!state.guard)return album();
    if(id){N.equip(state,id);Oto.play('equip');}else Oto.play('ui');
    if(state.level===17&&state.boss){
      state.journey={...state.stats};change('end');Oto.play('finish');return;
    }
    state=state.guard?N.enter(state,state.level,false,true):N.enter(state,state.level+1);
    change('play');
  }
  function album(){ Oto.play('ui');change('album'); }
  function revisit(level){
    state=N.enter({...state,tour:true,streak:0},level);
    state.hp=N.maxHp(state);
    state.charge=N.cap(state);
    change('play');Oto.play('start');
  }
  function retry(){state=N.enter(state,state.level,true);change('play');Oto.play('start');}
  function togglePower(){
    if(state.charge<N.cap(state)){Oto.play('hover');return;}
    power=!power;
    if(aim)aim=N.cast(state,angle,power);
    Oto.play(power?'power':'ui');
  }
  function point(e){
    const b=canvas.getBoundingClientRect();
    mouse.x=(e.clientX-b.left)*1440/b.width;mouse.y=(e.clientY-b.top)*810/b.height;
  }
  function active(){return !overlay&&screen==='play'&&!flight;}
  function target(){
    const x=mouse.x-X-state.x,y=mouse.y-Y-state.y;
    if(!at(X,Y,W,H)||Math.hypot(x,y)<13){aim=null;return;}
    angle=Math.atan2(y,x);aim=N.cast(state,angle,power);
  }
  function adjust(n){
    if(!active()||!aim)return;
    adjusted=true;angle+=n*.0025;aim=N.cast(state,angle,power);
  }
  canvas.onpointermove=e=>{
    const x=mouse.x,y=mouse.y;point(e);
    if(active()&&(mouse.x!==x||mouse.y!==y)){
      adjusted=false;target();
    }
  };
  canvas.onpointerleave=()=>{mouse.x=mouse.y=-1;if(active())aim=null;};
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onwheel=e=>{e.preventDefault();adjust(Math.sign(e.deltaY));};
  canvas.onpointerdown=e=>{
    Oto.unlock();
    const x=mouse.x,y=mouse.y;point(e);
    if(e.button===2){if(active())togglePower();return;}
    if(e.button!==0)return;
    const item=hits.findLast(h=>at(h.x,h.y,h.w,h.h));
    if(item){hits=[];item.action();return;}
    if(active()&&at(X,Y,W,H)){
      if(!adjusted||Math.hypot(mouse.x-x,mouse.y-y)>1)target();
      if(aim)launch();
    }
  };
  window.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(['Space','ArrowLeft','ArrowRight','Enter'].includes(e.code))e.preventDefault();
    Oto.unlock();
    if(e.code==='ArrowLeft'||e.code==='KeyA')return adjust(-1);
    if(e.code==='ArrowRight'||e.code==='KeyD')return adjust(1);
    if(e.repeat)return;
    if(e.code==='KeyM')return toggleMute();
    if(e.code==='Escape'){
      if(overlay)return modal(overlay==='retry'||overlay==='manual'?'pause':'');
      if(screen==='play')modal('pause');
      return;
    }
    if(overlay)return;
    if(active()){
      if(e.code==='Space')togglePower();
      if(e.code==='Enter'&&aim)launch();
    }else if(screen==='title'&&e.code==='Enter'){if(save)resume();else start();}
    else if(screen==='lost'&&e.code==='Enter')retry();
    else if(screen==='won'){
      if(hasLoot()){
        const k=Number(e.key)-1;
        if(k>=0&&k<=2)advance(N.choices(state)[k]);
      }else if(e.code==='Enter')advance();
    }else if(screen==='end'&&e.code==='Enter')home();
    else if(screen==='album'&&e.code==='Enter')change('end');
  };
  const bg=document.createElement('canvas'),floor=document.createElement('canvas');
  let bgKey='';
  function scenery(ch=1,end=false){
    const key=ch+'-'+end;
    if(bgKey!==key){
      bgKey=key;bg.width=1440;bg.height=810;
      Art.sky(bg.getContext('2d'),ch,end);makeFloor(ch);
    }
    c.drawImage(bg,0,0);Art.wind(c,time,ch);
  }
  function makeFloor(ch){
    floor.width=W;floor.height=H;
    const g=floor.getContext('2d');
    const base=['#102442','#12354a','#2a1e46'][ch-1];
    g.drawImage(bg,0,0,W,H);g.fillStyle=base+'f0';g.fillRect(0,0,W,H);
    g.translate(500,310);
    // 青海波と飾り紋
    for(let i=-9;i<12;i++) for(let j=-9;j<10;j++){
      const x=i*71+(j%2)*35.5,y=j*37;
      for(let k=0;k<4;k++){
        g.beginPath();g.arc(x,y,10+k*7,pi,tau);g.strokeStyle='#91d9f80b';g.stroke();
      }
    }
    g.strokeStyle='#bce5e91b';g.lineWidth=1.4;
    for(let r of [109,116,160,168,171,206,233,236,275]){
      g.beginPath();g.arc(0,0,r,0,tau);g.stroke();
    }
    for(let i=0;i<24;i++){
      g.rotate(tau/24);
      if(i%3===0)g.stroke(new Path2D('M0 32 Q-78 111 0 160 Q78 111 0 32 M0 169 L-22 190 L0 210 L22 190Z'));
      g.stroke(new Path2D('M0 223 L0 245 M0 253 L-5 260 L0 267 L5 260 Z'));
    }
    const vg=g.createRadialGradient(0,0,149,0,0,569);
    vg.addColorStop(0,'#020a1600');vg.addColorStop(1,'#0209128c');
    g.fillStyle=vg;g.fillRect(-500,-310,1000,620);
  }
  function title(){
    scenery();
    const k=1-Math.pow(1-Math.min(age/.72,1),3);
    Art.hero(c,959+(1-k)*160,438-(1-k)*58,.943,time);
    for(let [x,y,r] of [[596,478,21],[764,228,15],[902,642,32],[1297,577,18]]){
      Art.flame(c,x,y+Math.sin(time*2+x)*8,r,time);
    }
    c.save();
    c.shadowColor='#050414';c.shadowBlur=14;c.shadowOffsetY=6;
    text("밤 길 에  빛 을",339,177,21,gold,'center',serif,700);
    for(let [i,char] of [..."방울여우"].entries()){
      c.save();
      c.translate(138+i*133,274+(i%2?8:-5));c.rotate(i===1?.045:-.048);
      const color=grad(0,-63,0,65,'#ffffed','#fff1ca','#efb962');
      text(char,0,0,i===0?150:138,color,'center',serif,900);
      c.restore();
    }
    c.restore();
    c.save();c.translate(610,334);c.rotate(.13);
    box(-17,-29,34,58,4,'#b3211a','#ff6541',2);
    text("야",0,-12,22,cream,'center',serif);text("행",0,12,22,cream,'center',serif);c.restore();
    rule(343,381,438,'#b6814d');
    text("흰 여우를 쏘아 밤길에 빛을 되찾자.",342,416,23,cream,'center',serif);
    if(save){
      button('resume',save.screen==='end'?"새벽 보기":save.screen==='album'?"등불 기록":"이어 하기  "+pad(save.state.level+1)+' / 18',342,515,338,70,resume,true,27);
      button('new',"처음부터",255,606,164,55,()=>modal('new'),false,19);
      button('help',"게임 방법",431,606,164,55,()=>modal('help'),false,19);
    }else{
      button('start',"밤길 떠나기",342,519,332,72,start,true,28);
      button('help',"게임 방법",342,615,232,56,()=>modal('help'),false,21);
    }
    if(best>0)text("최고 기록  "+best+" 연격",342,685,19,gold,'center',serif);
    if(!storageOk)text("저장 공간을 쓸 수 없어 이 화면을 닫기 전까지만 플레이할 수 있어요.",350,730,17,cream);
    soundButton(1383,57);
  }

  function burst(x,y,col,n,label='',big=false){
    effects.push({x,y,col,kind:'ring',r:big?98:57,t:0,life:.34});
    if(label)effects.push({x,y,col,label,kind:'text',big,t:0,life:.82});
    for(let i=0;i<n;i++){
      const a=Math.random()*tau,d=40+120*Math.random();
      effects.push({kind:'spark',x,y,col:i%3?col:cream,dx:Math.cos(a)*d,dy:Math.sin(a)*d,t:0,life:.27+Math.random()*.44});
    }
  }
  function launch(){
    Oto.play('launch');shake=power?7:1;
    flight={shot:aim,index:0,d:0,x:state.x,y:state.y,freeze:0,after:0,
      hp:state.enemies.map(e=>e.hp),damaged:{},used:[],sung:[],hits:0,kills:0,bonus:0};
    burst(state.x,state.y,power?gold:teal,14);swoosh=[];aim=null;
  }
  function impact(f,e){
    if(e.kind==='hit'){
      const o=state.enemies[e.id],kill=!e.hp;
      f.hp[e.id]=e.hp;f.hits=e.hit;f.damaged[e.id]=time;
      if(kill)f.kills++;
      Oto.play(kill?'kill':'hit',e.hit);
      f.freeze=kill?.061:.039;shake=kill?6:3;
      burst(o.x,o.y,kill?gold:cream,kill?23:12,'−'+e.damage,kill);
    }else if(e.kind==='wall'){
      Oto.play('wall');burst(e.x,e.y,'#aadbff',5);
    }else if(e.kind==='gate'){
      Oto.play('bell');burst(e.x,e.y,'#e5b1ff',7);
      f.x=e.toX;f.y=e.toY;burst(f.x,f.y,'#e5b1ff',7);
      swoosh=[];
    }else if(e.kind==='bell'||e.kind==='fire'){
      const bell=e.kind==='bell',obj=(bell?state.bells:state.fires).find(v=>v.id===e.id);
      (bell?f.sung:f.used).push(e.id);Oto.play(e.plus?'bell':'wall');
      f.bonus+=e.plus||0;
      burst(obj.x,obj.y,bell?gold:teal,11,e.plus?"위력 +"+e.plus:'');
    }
  }
  function settle(f){
    const prev=state.hp,wasReady=state.charge===N.cap(state);
    const outcome=N.resolve(state,f.shot);
    best=Math.max(best,f.hits);
    flight=null;aim=null;power=adjusted=false;swoosh=[];
    if(outcome==='play'){
      if(f.shot.hurt)burst(state.x,state.y,red,6,"체력 −"+f.shot.hurt);
      if(state.charge===N.cap(state)&&(!wasReady||f.shot.power))Oto.play('heal');
      checkpoint();
      if(at(X,Y,W,H))target();
    }else{
      results={recovery:state.hp-prev,turns:state.turn-1};
      change(outcome);Oto.play(outcome==='won'?'win':'lose');
    }
  }
  function tick(dt){
    if(overlay)return;
    age+=dt;shake=Math.max(0,shake-dt*26);flash=Math.max(0,flash-dt*3);
    effects=effects.filter(e=>(e.t+=dt)<e.life);
    const f=flight;
    if(!f)return;
    if(f.freeze>0){f.freeze-=dt;return;}
    if(f.finished){
      f.after+=dt;
      if(f.after>.26&&f.shot.danger&&!f.struck){
        f.struck=true;flash=f.shot.hurt?.84:0;shake=f.shot.hurt?8:1;
        Oto.play(f.shot.hurt?'hurt':'heal');
        burst(f.x,f.y,f.shot.hurt?red:teal,18,f.shot.hurt?'':"막았다");
      }
      if(f.after>(f.shot.danger?.64:f.hp.some(Boolean)?.105:.5))settle(f);
      return;
    }
    f.d+=dt*(power?2150:1730);
    const events=f.shot.events;
    while(f.index<events.length){
      const e=events[f.index];
      if(f.d<e.at){
        const last=events[f.index-1];
        const start=last?.at||0;
        const p=(f.d-start)/(e.at-start);
        const x=last?(last.toX??last.x):state.x,y=last?(last.toY??last.y):state.y;
        f.x=x+(e.x-x)*p;f.y=y+(e.y-y)*p;
        break;
      }
      f.x=e.x;f.y=e.y;f.index++;
      swoosh.push([e.x,e.y]);impact(f,e);
      if(f.freeze>0){f.d=e.at;break;}
    }
    if(f.index===events.length)f.finished=true;
    swoosh.push([f.x,f.y]);while(swoosh.length>10)swoosh.shift();
  }
  function fx(){
    for(const e of effects){
      const p=e.t/e.life;
      c.globalAlpha=1-p;
      if(e.kind==='ring')ball(e.x,e.y,e.r*Math.sqrt(p),null,e.col,3*(1-p));
      if(e.kind==='spark'){
        const x=e.x+e.dx*p,y=e.y+e.dy*p+42*p*p;
        line([x,y,x+e.dx*.11,y+e.dy*.11],e.col,3*(1-p));
      }
      if(e.kind==='text'){
        c.globalAlpha=Math.min(1,(1-p)*4);
        c.save();c.shadowColor=ink;c.shadowBlur=4;c.shadowOffsetY=2;
        const y=Math.max(26,e.y-35-69*p);
        const x=Math.min(W-50,Math.max(50,e.x));
        text(e.label,x,y,e.big?44:27,e.col);
        c.restore();
      }
      c.globalAlpha=1;
    }
  }
  function route(){
    const col=power?gold:teal;
    let from=state;
    for(const ev of aim.events){
      const x=from.toX??from.x,y=from.toY??from.y;
      const pts=[x,y,ev.x,ev.y];
      line(pts,'#061329a3',6);
      line(pts,col+'5f',3.2);
      c.setLineDash([6,10]);c.lineDashOffset=-56*time;
      line(pts,col,2.8);c.setLineDash([]);
      if(Math.hypot(ev.x-x,ev.y-y)>130){
        c.save();c.translate((x+ev.x)/2,(y+ev.y)/2);
        c.rotate(Math.atan2(ev.y-y,ev.x-x));
        line([-6,-6,5,0,-6,6],col,2.5);c.restore();
      }
      if(ev.kind==='gate')diamond(ev.x,ev.y,9,'#efc4ff');
      else if(ev.kind==='wall')diamond(ev.x,ev.y,6,col);
      else if(ev.kind==='hit')ball(ev.x,ev.y,6,cream,gold,1.6);
      from=ev;
    }
    ball(aim.x,aim.y,12,null,col,1.6);ball(aim.x,aim.y,3,col);
  }
  function portal(g){
    const {x,y}=g;
    glow(x,y,63,'#c17aff88');
    ball(x,y,37,'#291944','#dda2ff',2.5);
    ball(x,y,33,null,'#a880e4');
    c.save();c.translate(x,y);c.rotate(time*(g.id?1:-1));
    for(let i=0;i<8;i++){c.rotate(pi/4);diamond(37,0,4,'#f4beff');}
    c.restore();
    for(let f of [-1,1])line([x+f*11,y-13,x+f*13,y+17],'#ffa995',5);
    line([x-20,y-16,x,y-14,x+20,y-16],'#ffdec2',5);
    line([x-18,y-5,x+18,y-5],'#ffc18e',3);
    diamond(x,y+6,6,'#f5c3ff');
  }
  function enemy(e){
    const {x,y,r,id}=e,hp=flight?flight.hp[id]:e.hp;
    if(!hp)return;
    const targeted=aim&&aim.hp[id]<hp,dead=targeted&&!aim.hp[id],hot=e.cd===1&&!dead;
    const watch=hot?red:dead?gold:targeted?teal:null;
    if(watch){
      glow(x,y,r+45,watch+'75');
      ball(x,y,r+6+2*Math.sin(time*6),null,watch,2.4);
    }
    if(hot)for(let i=0;i<3;i++){
      const a=time*1.4+i*tau/3;diamond(x+(r+8)*Math.cos(a),y+(r+8)*Math.sin(a),4,red);
    }
    ball(x,y+3,r+2,'#020b1c99','#02091aaa',5);
    const hurt=flight&&flight.damaged[id]!=null?Math.max(0,1-(time-flight.damaged[id])/.19):0;
    drawYokai(c,e.type,x,y+Math.sin(time*2+id)*1.9,r,time,hurt);
    // 左に残り体力、右に次の反撃。予告中も元の値を残す。
    const lift=!flight&&Math.abs(state.x-x)<92&&Math.abs(state.y-y-r-15)<44;
    const cy=y+(lift?-1:1)*(r+15);
    if(dead&&Math.abs(state.y-(y+(lift?1:-1)*(r+19)))+Math.abs(state.x-x)>64){
      const top=y+(lift?1:-1)*(r+19);
      box(x-25,top-12,50,24,5,gold);text("퇴치",x,top,16,ink);
    }
    const left=targeted?83:47,right=e.atk>1?69:45;
    const lx=x-(left+right)/2;
    box(lx,cy-14,left+right,28,7,'#060f21',dead?gold:hot?red:'#7798b5',1.3);
    if(hot)box(lx+left,cy-13,right-1,26,5,'#a1212d');
    heart(lx+11,cy,6.6,dead?gold:cream);
    if(targeted)text(hp+'→'+aim.hp[id],lx+22,cy,17,dead?gold:teal,'left',sans,800,left-25);
    else text(hp,lx+30,cy,18,cream);
    line([lx+left,cy-10,lx+left,cy+10],'#64849b');
    const q=lx+left;
    ball(q+12,cy,7,null,hot?cream:'#ffb477',1.8);
    line([q+12,cy-4,q+12,cy,q+15,cy+2],hot?cream:'#ffb477',1.7);
    text(e.cd,q+31,cy,18,hot?cream:'#ffca96');
    if(e.atk>1)text('×'+e.atk,q+53,cy,15,hot?cream:'#ff9974');
  }
  function player(x,y){
    const col=power?gold:teal;
    if(flight){
      for(let i=1;i<swoosh.length;i++){
        const pts=swoosh[i-1].concat(swoosh[i]);
        line(pts,col+'42',i*4.6);line(pts,col+'e6',i*1.5);
      }
    }
    glow(x,y,70,col+'8a');ball(x,y,25,'#143957',col,2.6);
    ball(x,y,30+Math.sin(time*4)*2,null,col+'72',1.4);
    Art.foxHead(c,x,y+3,24,time,true,flight?.12*Math.sin(time*15):0);
    if(aim){
      c.save();c.translate(x,y);c.rotate(angle);line([45,0,32,-8,34,0,32,8],col,1,true);c.restore();
    }
  }
  function board(){
    box(X-9,Y-9,W+18,H+18,13,'#201c2c','#a16a42',3);
    c.save();c.translate(X,Y);c.drawImage(floor,0,0);
    box(0,0,W,H,5,null,'#ffcc77',2);box(6,6,W-12,H-12,4,null,'#d99a513e');
    ornament(6,6,W-12,H-12,'#d69b5f');
    for(let i=1;i<10;i++){diamond(i*100,0,4,gold);diamond(i*100,H,4,gold);}
    for(let i=1;i<6;i++){diamond(0,i*H/6,4,gold);diamond(W,i*H/6,4,gold);}
    for(const o of state.gates)portal(o);
    for(const o of state.fires)if(!flight||!flight.used.includes(o.id)){
      Art.flame(c,o.x,o.y,20,time);
      if(aim?.events.some(e=>e.kind==='fire'&&e.id===o.id))ball(o.x,o.y,33,null,teal,2);
    }
    for(const o of state.bells){
      const lit=aim?.events.some(e=>e.kind==='bell'&&e.id===o.id);
      ball(o.x,o.y,32,'#3c2935',lit?gold:'#70442d',lit?3:1.6);
      const used=flight?.sung.includes(o.id);
      if(used)c.globalAlpha=.55;
      Art.bell(c,o.x,o.y+1,o.r,.09*Math.sin(time*3)+Number(!!used)*Math.sin(time*30)*.35);
      c.globalAlpha=1;
    }
    if(aim)route();
    const f=flight;
    if(f?.finished&&f.shot.danger){
      const p=Math.min(1,f.after/.26);
      for(const o of f.shot.attackers){
        const x=o.x*(1-p)+p*f.x,y=o.y*(1-p)+p*f.y;
        line([o.x,o.y,x,y],'#ff776450',6);glow(x,y,38,'#f72e23');ball(x,y,9,'#fff8ba',red,3);
      }
    }
    for(const e of state.enemies)enemy(e);
    player(f?f.x:state.x,f?f.y:state.y);
    if(f?.hits>=2){
      box(422,15,156,49,10,'#181429e6',gold);
      text(f.hits+" 연격",500,40,29,gold,'center',serif);
    }
    fx();
    if(!f&&!overlay&&state.level===0&&state.turn===1){
      text("나",185,242,18,teal);
      if(!aim?.hits){
        c.globalAlpha=.7+.2*Math.sin(time*4);
        for(let i=0;i<6;i++){
          const x=287+i*47+10*Math.sin(time*4);line([x-10,300,x,310,x-10,320],gold,3.3);
        }
        c.globalAlpha=1;
      }
      const ok=aim?.hits;
      box(513,156,304,54,8,ok?'#9c2424':'#081428ef',gold,2);
      text(ok?"지금 클릭!":"등불에 커서를 올리세요",665,183,21,cream);
      line([656,210,665,222,674,210],gold,1,true);
    }
    c.restore();
  }

  const lampKind=i=>state.lamps[i]>=N.goal(i)?2:state.lamps[i]?1:0;
  function topbar(){
    box(36,19,1019,66,9,'#071325eb','#947147',1.4);
    text("제"+["1","2","3"][chapter()-1]+"장",66,51,19,gold,'left',serif);
    text(N.regions[chapter()-1],164,51,26,cream,'left',serif);
    line([327,34,327,69],border);
    text(pad(state.level+1),352,51,28,gold,'left',serif);
    text("/18",394,52,16,pale,'left');
    text(state.name,461,51,26,cream,'left',serif);
    for(let i=0;i<6;i++){
      const x=773+i*49,here=state.level%6;
      const idx=state.level-here+i;
      if(i===here)box(x-21,24,42,56,7,'#6c2526',gold,1.5);
      drawLamp(c,x,52,47,lampKind(idx),chapter(),time+i);
    }
    soundButton(1100,51);
    button('manual',"게임 방법",1202,51,124,48,()=>modal('direct'),false,18);
    button('pause',"일시 정지",1338,51,124,48,()=>modal('pause'),false,18);
  }
  function recommend(){
    const s=state;
    if(info)return info;
    if(at(749,18,293,66))return ["밤길의 등불","이기면 등불이 켜져요.","이 밤에는 한 번에"+N.goal(s.level)+"번 맞히면","금빛 등불로 바뀌어요."];
    if(s.level===0)return s.turn===1?["첫 발","흰 여우로 요괴를 모두 퇴치하세요.","마우스로 조준하고","클릭해 날려 보세요."]:["다시 조준해 보세요","흰 여우는 멈춘 곳에서 출발해요.","등불에 커서를 올리고","금빛 테두리가 뜨면 클릭하세요."];
    if(s.level===1&&!s.fires.length)return ["반격에 주의","적 아래에 체력과 반격까지 남은 턴이 있어요.","시계가 빨간 적은 이번에","쓰러뜨리지 않으면 반격해요."];
    if(s.level===2&&s.turn===1)return ["금방울","금방울에 부딪혀 튀면","그 뒤로 위력이 1 올라요.","한 발에 방울마다 한 번만 적용돼요."];
    if(s.level===6&&s.turn<=2)return ["보라색 도리이","통과하면 짝을 이루는 문으로 이동해요.","진행 방향은 그대로예요.","문을 지난 뒤의 궤적을 보세요."];
    if(s.level===7&&s.turn===1)return ["북의 일격","시계 옆 「×2」는","체력을 2 잃는다는 뜻이에요.","반격 전에 쓰러뜨리면 다치지 않아요."];
    if(s.level<4&&s.fires.length)return ["남은 여우불","푸른 불을 통과하면","그 뒤로 위력이 올라요.","쓸 때까지 이 자리에 남아요."];
    if(s.charge===N.cap(s))return ["필살기 · 하늘 달리기","다음 발사 거리가 늘고 위력이"+(N.has(s,'moon')?"3":"2")+"배가 돼요.","우클릭 또는 스페이스로 준비해요.","한 번 더 누르면 취소돼요."];
    if(s.guard)return ["문지기의 진","문지기를 퇴치하면","이곳의 주인이 나타나요.","필살기 게이지는 그대로예요."];
    if(s.boss)return ["주인이 있는 밤","큰 요괴는 반격도 강해요.","작은 요괴가 남긴 여우불로","강한 한 방을 노려 보세요."];
    if(s.level>=4&&s.turn===1)return ["금빛 등불을 켜려면","한 번에"+N.goal(s.level)+"번 이상 맞히고 이기면","이 밤의 등불이 금빛이 돼요.","연격 없이도 다음으로 갈 수 있어요."];
    if(s.fires.length>=2)return ["여우불 잇기","여러 개를 모으면 위력이 더 올라요.","튕기기 전에 통과할 수 있는 불도","찾아보세요."];
    return ["조준 미세 조정","마우스로 대략 조준한 뒤","휠이나 ← →로 미세 조정하세요.","클릭하거나 Enter로 발사해요."];
  }
  function side(){
    const s=state;
    panel(1073,99,328,638);
    info=null;
    const cx=1237;
    ball(1135,166,40,'#162e46',border,1.6);
    Art.foxHead(c,1135,168,36,time,false,-.1);
    text("방울여우",1193,143,25,cream,'left',serif);
    text(s.hp+' / '+N.maxHp(s),1374,145,22,cream,'right');
    for(let i=0;i<N.maxHp(s);i++){
      const x=1200+i*169/(N.maxHp(s)-1);
      const gone=aim&&i>=s.hp-aim.hurt&&i<s.hp;
      heart(x,181,N.maxHp(s)>8?7:9,i>=s.hp?'#3a4152':gone?'#ffac7b':red);
      if(gone)line([x-7,174,x+7,188],ink,2);
    }
    if(s.shield)text("보호 +2",1341,208,15,teal);
    const ready=s.charge===N.cap(s);
    const over=region('power',1094,226,286,108,()=>{if(active())togglePower();},!ready||!!flight);
    if(at(1094,226,286,108))info=["필살기 · 하늘 달리기","요괴를 맞힐 때마다 힘이 모여요.","발동하면 다음 발사 거리가 늘고","위력이"+(N.has(s,'moon')?"3":"2")+"배가 돼요."];
    box(1094,226,286,108,8,power?'#922126':ready?'#513222':'#121f36',ready?gold:over?cream:'#4a6072',ready?2:1);
    Art.flame(c,1128,270,18,time,ready);
    text(ready?"위력"+(N.has(s,'moon')?"3":"2")+"배 · 거리 증가":"하늘 달리기",1158,255,ready?17:23,ready?gold:cream,'left',serif,700,ready?143:100);
    text(s.charge+' / '+N.cap(s),1357,255,20,ready?gold:pale,'right');
    for(let i=0;i<N.cap(s);i++){
      const w=204/N.cap(s);
      box(1157+i*w,276,w-4,7,2,i>=s.charge?'#3e4c62':ready?gold:teal);
    }
    text(power?"다음 발사에 발동 · 한 번 더 누르면 취소":ready?"우클릭 / 스페이스로 준비":"맞힐 때마다 필살기 충전",cx,308,17,ready?gold:pale,'center',sans,700,269);
    text("부적",cx,366,21,gold,'center',serif);
    rule(1135,367,61);rule(1339,367,61);
    for(let i=0;i<8;i++){
      const x=1136+i%4*68,y=420+Math.floor(i/4)*81,id=s.items[i];
      if(id){
        const on=at(x-31,y-35,62,80);
        const lit=(aim||flight?.shot)?.skills.includes(id);
        if(lit){
          box(x-30,y-36,60,76,7,'#62411d91',gold,1.5);
          glow(x,y,41,'#ffb64461');
        }
        if(on){
          const d=N.charms[id];
          info=[d[0],d[1],'',id==='feast'?"이기면 발동해요.":id==='life'?"체력 한도에 반영됐어요.":"이번 발사에 효과가 있으면 금테가 떠요."];
          glow(x,y,48,'#ffbf4f77');
        }
        drawCharm(c,id,x,y-6,on?62:54);
        text(N.charms[id][0],x,y+28,15,on||lit?gold:cream);
      }else{
        diamond(x,y,16,'#3a495b',false);diamond(x,y,4,'#43536a');
      }
    }
    rule(cx,552,256);
    const advice=recommend();
    text(advice[0],cx,588,22,gold,'center',serif);
    advice.slice(1).forEach((v,i)=>text(v,cx,630+29*i,17.5,cream,'center',sans,600,286));
  }
  function bottom(){
    const s=state;
    box(37,750,1364,50,8,'#061326f7','#836744');
    text("제"+s.turn+"턴",68,775,19,gold,'left',serif);
    line([159,761,159,789],border);
    if(flight){
      const f=flight;
      text(f.finished&&f.shot.danger?"요괴의 반격!":f.hits?f.hits+"회 명중  ·  퇴치 "+f.kills+"마리":"날아가는 중",204,775,22,f.finished&&f.shot.danger?red:cream,'left');
      if(f.bonus)text("위력 +"+f.bonus,600,775,19,teal);
      if(f.shot.skills.length)text("부적  "+f.shot.skills.map(id=>N.charms[id][0]).join(" · "),1366,775,18,gold,'right',sans,700,585);
    }else if(aim){
      text("예상",196,775,18,pale,'left');
      text("명중   "+aim.hits+"회",300,775,20,aim.hits?teal:pale,'left');
      text("퇴치   "+aim.kills+"마리",481,775,20,aim.kills?gold:pale,'left');
      text(aim.hurt?"받는 피해  −"+aim.hurt:"받는 피해 없음",679,775,20,aim.hurt?red:cream,'left');
      if(s.level>0)text(s.streak>=N.goal(s.level)?"금빛 등불 달성":N.goal(s.level)+"연격으로 금빛 등불",1026,775,17,Math.max(aim.hits,s.streak)>=N.goal(s.level)?gold:pale);
      text(aim.hurt>=s.hp?"체력이 바닥나요!":aim.hits?"클릭해 발사":"요괴에 닿지 않아요",1358,775,19,aim.hurt>=s.hp?red:aim.hits?gold:pale,'right');
    }else{
      text("마우스로 조준하고 클릭해 발사",199,775,19,cream,'left');
      heart(665,775,9,cream);text("요괴의 체력",688,775,18,pale,'left');
      ball(886,775,9,null,'#ffb477',2);line([886,769,886,775,891,778],'#ffb477',1.8);
      text("반격까지 남은 턴",908,775,18,'#ffcb95','left');
      text("빨간 시계에 주의",1359,775,18,red,'right');
    }
  }
  function play(){
    scenery(chapter());
    rect(0,0,1440,810,'#01061d52');
    c.save();
    if(shake)c.translate(shake*Math.sin(time*158),shake*Math.cos(time*148));
    board();c.restore();
    topbar();side();bottom();
    if(flash>0){
      c.globalAlpha=flash;
      rect(0,0,1440,810,grad(0,0,0,810,'#fc372093','#ff000000','#f73c2766'));
      c.globalAlpha=1;
    }
  }

  const tale=[
    "등불 속에서 작은 방울 소리가 났다. 꺼진 불빛 하나가 돌아왔다.",
    "집집마다 처마에 붉은 불빛이 켜졌다. 길 끝에서 금방울이 울린다.",
    "「그 아이의 방울이야.」 덧문 너머로 잠에 취한 목소리가 들렸다.",
    "강물에 불빛이 비쳐 건너편까지 빛의 다리가 놓였다.",
    "까마귀가 떨어뜨린 편지에는 한마디. 「하늘의 방울을 다시 한번.」",
    "큰 문 너머는 온통 하얀 눈. 물의 도시는 얼어붙어 있었다.",
    "방울 소리가 얼음 위로 퍼졌다. 희미한 달이 둘, 셋으로 갈라졌다.",
    "눈 속에서도 북소리를 기억하던 발이 춤추기 시작했다.",
    "운하에 떠가는 꽃등에 소원이 적혀 있다. 「아침이 오기를」",
    "작은 눈집의 창이 은은한 주황빛으로 물들었다.",
    "수문이 삐걱인다. 궁전의 흰 그림자가 조용히 돌아보았다.",
    "「하늘로 가렴.」 녹은 얼음 속에서 하늘로 이어지는 실이 뻗었다.",
    "실 아래로 불을 켠 마을이 둘. 멀리도 왔다.",
    "별이 하나 흐를 때마다 땅 위에 불빛이 하나 더 켜졌다.",
    "천 개의 기둥에 천 개의 방울. 모두 울지 않고 밤을 기다렸다.",
    "마지막 북소리가 사라지자 어디선가 아이가 여우를 불렀다.",
    "구름이 걷혔다. 밤하늘 꼭대기에서 하늘의 방울이 흔들린다.",
    "흰 여우의 가슴에 달린 방울이 하늘의 방울과 같은 소리로 울렸다."
  ];
  const hasLoot=()=>!state.tour&&!state.guard&&state.level%2===1&&state.level<17;
  function inventory(){
    if(!state.items.length)return;
    panel(14,36,143,737);
    text("보유 부적",85,83,22,gold,'center',serif);
    rule(85,115,86);
    let inspect;
    state.items.forEach((id,k)=>{
      const cy=164+k*84,on=at(24,cy-39,122,79);
      if(on){
        box(25,cy-37,120,75,6,'#57392a',gold);
        inspect=N.charms[id];
      }
      drawCharm(c,id,54,cy,65);
      text(N.charms[id][0],108,cy,17,on?gold:cream,'center',serif,700,57);
    });
    text("커서를 올려 확인",85,743,16,pale);
    if(inspect){
      box(348,319,744,60,8,'#1e3544',gold,1.3);
      text("보유: "+inspect[0]+"  ·  "+inspect[1],720,349,21,cream);
    }
  }
  function result(){
    const won=screen==='won',s=state,loot=won&&hasLoot(),last=s.boss&&s.level===17;
    scenery(chapter());
    rect(0,0,1440,810,'#04092083');
    const name=s.guard?N.stages[s.level][0]:(N.guards[s.level+1]||N.stages[s.level+1])?.[0];
    const y=loot?36:133;
    panel(loot?172:280,y,loot?1096:880,loot?737:541);
    if(won){
      const special=s.streak>=N.goal(s.level);
      if(!s.guard){
        const k=special?2:1;
        const x=loot?322:395;
        for(const xx of [x,1440-x]){
          const cy=y+107;
          glow(xx,cy,113,special?'#ffb42958':'#ff4c3444');
          c.save();c.translate(xx,cy);
          c.rotate(.075*Math.sin(time*2+xx));
          drawLamp(c,0,0,133+11*Math.exp(-age*4),k,chapter(),time);
          c.restore();
          for(let i=0;i<12;i++){
            const t=(age*.57+i*.1)%1;
            c.globalAlpha=Math.sin(pi*t);
            diamond(xx+Math.cos(19*i+time*.7)*(45+27*t),cy+75-155*t,2+i%3,gold);
          }
          c.globalAlpha=1;
        }
      }
      text((s.level+1)+"번째 밤  ·  "+s.name,720,y+52,21,gold,'center',serif);
      text(s.guard?"문이 열렸다":s.boss?"이곳의 주인을 잠재웠다":special?"금빛 등불이 켜졌다":"밤길에 불빛이 돌아왔다",720,y+119,42,special?gold:cream,'center',serif);
      rule(720,y+168,502);
      text(s.guard?"공기가 달라졌다. 문 너머로 무언가 큰 것이 느껴진다.":tale[s.level],720,y+209,22,cream,'center',serif,700,821);
      text(results.turns+"턴  ·  오늘 밤 최고 "+s.streak+"연격  ·  체력 "+s.hp+' / '+N.maxHp(s)+(results.recovery?" (+"+results.recovery+")":''),720,y+262,18,teal);
      if(loot){
        text("부적 하나를 골라 다음 밤길로",720,y+324,24,gold,'center',serif);
        N.choices(s).forEach((id,i)=>{
          const d=N.charms[id],x=390+330*i,cy=548;
          const on=region('pick'+id,x-153,cy-160,306,320,()=>advance(id));
          c.save();c.translate(x,cy+(on?-6:0));
          box(-153,-160,306,320,10,grad(0,-160,0,160,on?'#39425a':'#1c2a45','#0e182b'),on?gold:'#907147',on?2.5:1.3);
          ornament(-146,-153,292,306);
          glow(0,-50,125,on?'#ffb44b5a':'#f5b95b24');
          drawCharm(c,id,0,-53+Math.sin(time*2+i)*3,166);
          text(d[0],0,64,28,cream,'center',serif);
          text(d[1],0,115,18,on?gold:pale,'center',sans,700,282);
          text(i+1,-120,-127,17,gold);
          c.restore();
        });
        text("다음 길:  "+name,720,741,18,pale);
        inventory();
      }else{
        if(s.tour&&!s.guard)text("기록  "+s.lamps[s.level]+"연격  /  금빛 등불은 "+N.goal(s.level)+"연격부터",720,y+341,22,gold,'center',serif);
        else if(last)Art.bell(c,720,476,37,.22*Math.sin(time*3));
        else text("다음 길:  "+name,720,y+341,24,gold,'center',serif);
        button('next',s.guard?"주인에게 도전":s.tour?"등불 기록으로":last?"새벽으로":"다음으로",720,y+434,322,68,()=>advance(),true,26);
      }
    }else{
      Art.foxHead(c,720,249,63,time,false,.18);
      text("방울 소리가 멀어졌다",720,356,39,cream,'center',serif);
      text("체력과 필살기를 채운 상태로 이 전투에 다시 도전할 수 있어요.",720,433,20,pale);
      text("시계가 빨간 요괴를 쓰러뜨리면 반격을 막을 수 있어요.",720,473,20,gold);
      button('retry',"다시 도전",720,558,286,65,retry,true,25);
    }
    button('home',s.tour?"등불 기록":"타이틀로",1328,59,108,49,s.tour?album:home,false,18);soundButton(1328,120);
  }
  function ending(){
    scenery(3,true);
    const s=state.journey;
    rect(0,0,1440,810,grad(0,0,1440,0,'#080d22bc','#070a1e7e','#17101f00'));
    Art.hero(c,1017,458,.81,time);
    text("방울여우 야행",349,158,26,gold,'center',serif);rule(349,200,362);
    text("새벽의 소리",349,272,55,cream,'center',serif,900);
    ["하늘의 방울이 한 번 울리자","천 개의 방울이 천 번의 아침을 데려왔다.","가장 일찍 일어난 아이만이","지붕을 건너가는 흰 꼬리를 보았다고 한다."].forEach((v,i)=>text(v,349,366+i*41,23,cream,'center',serif));
    text(s.shots+"턴  ·  "+s.kills+"마리 퇴치  ·  최고 "+s.best+"연격",349,573,19,gold);
    button('album',"등불 기록",226,679,232,64,album,true,23);
    button('home',"타이틀로",476,679,214,64,home,false,23);soundButton(1372,62);
  }
  function collection(){
    scenery(3,true);
    panel(126,30,1188,750);
    const count=state.lamps.filter((n,i)=>n>=N.goal(i)).length;
    text("등불 기록",720,87,38,gold,'center',serif);
    text(count===18?"모든 등불이 금빛으로 빛나고 온 마을에 방울 소리가 울려 퍼진다.":"금빛 등불  "+count+" / 18  ·  등불을 선택하면 지금 가진 부적으로 그 밤을 다시 즐길 수 있어요.",720,145,20,cream);
    for(let row=0;row<3;row++){
      const cy=248+row*164;
      text(N.regions[row],263,cy-15,24,cream,'center',serif);
      text("금빛 등불  "+(row===2?"4연격":"3연격")+(row?'':' ※'),263,cy+23,17,gold);
      for(let j=0;j<6;j++){
        const i=row*6+j,x=449+143*j;
        const on=region('night'+i,x-66,cy-74,132,154,()=>revisit(i));
        if(on)box(x-66,cy-74,132,154,9,'#5743398c',gold);
        drawLamp(c,x,cy-15,on?116:104,lampKind(i),row+1,time+j);
        text(pad(i+1)+"번째 밤  ·  "+state.lamps[i]+"연격",x,cy+57,16,on?gold:cream);
      }
    }
    rule(720,670,994);
    text("※ 첫날 밤은 1회, 둘째 밤은 2회. 한 발로 낸 최고 연격을 기록해요.",505,720,17,pale);
    button('ending',"새벽으로",944,722,173,51,()=>change('end'),false,19);
    button('home',"타이틀로",1140,722,173,51,home,false,19);
    soundButton(1365,68);
  }
  function manual(){
    panel(240,52,960,706,false);
    text("밤길 안내서",720,123,37,gold,'center',serif);rule(720,171,588);
    const rows=[
      ["발사","흰 여우로 요괴를 모두 퇴치하고 열여덟 밤길에 불빛을 되찾아요.","마우스로 조준하고 클릭해 발사해요. 흰 여우는 벽이나 요괴에 맞고 튕겨요."],
      ["조준","선은 실제 궤적이에요. 아래에 명중 횟수와 받을 피해가 표시돼요.","휠이나 ← →로 미세 조정해요. Enter로도 발사할 수 있어요."],
      ["반격","요괴 왼쪽 숫자는 체력이에요. 한 번 맞힐 때 기본 위력은 2예요.","오른쪽 시계가 빨간 요괴는 이번에 쓰러뜨리지 않으면 반격해요."],
      ["위력","푸른 여우불을 모으거나 금방울에 맞고 튀면 그 뒤로 위력이 1 올라요.","효과는 한 발에 하나당 한 번. 보라색 도리이를 지나면 짝 문으로 나와요."],
      ["필살기","명중으로 힘이 차면 우클릭이나 스페이스로 필살기를 준비하거나 취소해요.","다음 발사 거리가 늘고 위력이 2배가 돼요. 부적은 커서를 올려 확인해요."]
    ];
    rows.forEach(([head,a,b],i)=>{
      const y=220+i*89;
      text(head,350,y+12,23,gold,'center',serif);
      text(a,432,y,19,cream,'left',sans,700,718);
      text(b,432,y+31,18,pale,'left',sans,600,718);
    });
    button('back',"돌아가기",720,689,250,57,()=>modal(overlay==='manual'?'pause':''),true);
  }
  function menu(){
    hits=[];inside='';rect(0,0,1440,810,'#03091ec2');
    if(['manual','direct','help'].includes(overlay)){manual();return;}
    if(overlay==='pause'){
      panel(462,112,516,590,false);
      text("잠깐 쉬기",720,188,36,cream,'center',serif);rule(720,233,278);
      button('back',"밤길로 돌아가기",720,296,300,63,()=>modal(''),true);
      button('manual',"게임 방법",720,378,300,57,()=>modal('manual'));
      button('retry',"이 전투 다시 하기",720,455,300,57,()=>modal('retry'),false,20);
      button('home',state.tour?"등불 기록으로":"타이틀로",720,532,300,57,state.tour?album:home);
      text(storageOk?"발사할 때마다 자동 저장":"저장 공간을 쓸 수 없어요",720,603,17,pale);
      text("Esc: 돌아가기    M: 소리 켜기/끄기",720,644,17,pale);
    }else{
      panel(350,218,740,375,false);
      const fresh=overlay==='new';
      text(fresh?"처음부터 시작할까요?":"이 전투를 다시 할까요?",720,310,32,gold,'center',serif);
      text(fresh?"최고 연격을 빼고 이전 여정의 기록을 덮어써요.":"부적은 그대로, 체력과 필살기를 채워 다시 도전해요.",720,396,20,cream);
      button('cancel',"취소",566,495,232,61,()=>modal(fresh?'':'pause'));
      button('confirm',fresh?"시작":"다시 하기",874,495,232,61,fresh?start:retry,true);
    }
  }
  let prev=performance.now();
  function frame(now){
    const dt=Math.max(0,Math.min(.06,(now-prev)/1000));prev=now;
    time+=dt;tick(dt);hits=[];inside='';
    c.lineCap=c.lineJoin='round';
    if(screen==='title')title();
    else if(screen==='play')play();
    else if(screen==='end')ending();
    else if(screen==='album')collection();
    else result();
    if(overlay)menu();
    if(hover!==inside){hover=inside;if(hover)Oto.play('hover');}
    canvas.style.cursor=inside?'pointer':active()&&at(X,Y,W,H)?'crosshair':'default';
    requestAnimationFrame(frame);
  }
  music();requestAnimationFrame(frame);
})();
