// 灯竜と地底の空
(() => {
  'use strict';
  const {c,at,end,fill,line,path,shape,dot,circle,grad,star,glow,fruit,egg,hues,layer,petal}=Brush;
  const el=c.canvas, {sin,cos,hypot,PI,min,max,abs,floor,random}=Math, TAU=2*PI;
  const {rand,gifts,lands,bossNames,clamp,near,dir}=SkyWorld;
  const ink='#07132b', gold='#ffdb8b', ivory='#fff9df', pale='#bce1ea', sea='#77ffda';
  const mincho='"Noto Serif KR","Nanum Myeongjo","NanumGothic","Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP","MS PMincho",serif';
  const sans='"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR","NanumGothic",Meiryo,"Yu Gothic","Hiragino Sans",sans-serif';
  const snd=EchoSound, key='opw36.sky.1';
  const v={x:640,y:1780,z:1},keys=new Set();
  const ptr={x:-100,y:-100,down:false,aim:false,press:false,sun:false,heading:null};
  let w,mode='title',back='title',age=0,time=0,stamp=0,accum=0,untilSave=3,
    buttons=[],focus=-1,mouse=true,canSave=true,saved=null,muted=false,
    parts=[],trail=[],notice='',noticeTime=0,flash=0,red=0,kick=0,lit=0,shine=0,
    stop=0,spot=null,banner=0,bannerText='',bannerSub='',gameTime=0;
  try {
    muted=localStorage.getItem(key+'.mute')==='1';
    saved=JSON.parse(localStorage.getItem(key));
    if(!saved?.hp||!lands[saved.level])saved=null;
  }catch{canSave=false}
  snd.mute(muted);
  function save(){
    if(!w||mode==='ending'||mode==='title'||mode==='gate'||mode==='help'&&back==='title')return;
    saved=w.save();
    try{localStorage.setItem(key,JSON.stringify(saved))}catch{canSave=false}
    untilSave=3;
  }
  function toggleSound(){
    muted=!muted;snd.mute(muted);snd.play('select');
    try{localStorage.setItem(key+'.mute',muted?'1':'0')}catch{}
  }
  function resetInput(){
    keys.clear();ptr.aim=ptr.press=ptr.down=ptr.sun=false;ptr.heading=null;
    if(w)w.p.buffer=0;
  }
  function page(name){
    resetInput();age=0;focus=-1;buttons=[];mode=name;
    snd.pause(['map','help','confirm'].includes(name));
  }
  function title(){
    page('title');w=null;snd.scene(-1,0,false);
  }
  function pause(){
    if(mode==='play'){save();page('map')}
    else if(mode==='map')page('play');
    else if(mode==='help')page(back);
    else if(mode==='confirm')title();
  }
  function newTrip(){
    if(saved&&!saved.cleared)page('confirm');
    else start({});
  }
  function bannerShow(main,sub,forTime=3.2){
    banner=forTime;bannerText=main;bannerSub=sub;
  }
  function tell(str,duration=2.8){notice=str;noticeTime=duration}
  function start(data){
    page('play');
    w=new SkyWorld(data,onEvent);
    const p=w.p;
    v.x=clamp(p.x,640,w.w-640);v.y=clamp(p.y,360,w.h-360);v.z=1;
    parts=[];trail=[];stop=kick=flash=red=shine=banner=noticeTime=0;
    lit=w.light;spot=null;gameTime=0;accum=0;
    snd.scene(w.level,lit,!!w.boss);
    if(!data.hp&&w.level>0)bannerShow(...lands[w.level].slice(0,2),3.8);
    if(w.pending==='gate'&&data.cleared){page('ending');snd.scene(5,1,false)}
    else if(w.pending)page(w.pending);
    save();
  }
  function cross(){
    if(w.level===4){
      saved={...w.save(),cleared:true};
      try{localStorage.setItem(key,JSON.stringify(saved))}catch{canSave=false}
      page('ending');snd.scene(5,1,false);snd.play('end');
    }else{
      const {level,powers,pets,stats}=w;
      start({level:level+1,powers,pets,stats});
    }
  }
  function choose(i){
    if(age<.27)return;
    w.choose(i);page('play');save();
  }
  function retry(){w.retry();page('play');save();snd.play('heal');red=0}
  // 粒子は世界座標で動かす。破片、火花、光の帰り道を区別。
  function dust(o,f,n,speed,kind='star',goal=null){
    for(let i=0;i<n;i++){
      const a=random()*TAU,sp=(.2+random())*speed,life=(.45+random()*.9)*(goal?.62:.63);
      parts.push({x:o.x,y:o.y,dx:cos(a)*sp,dy:sin(a)*sp,v:random()*9-4,f,kind,goal,life,t:0,r:2+random()*(kind==='stone'?20:7)});
    }
    if(parts.length>680)parts.splice(0,parts.length-680);
  }
  function onEvent(id,o,n){
    const h=hues[w.level];
    switch(id){
      case 'dash':dust(o,'#fff6b4',9,134);break;
      case 'crack':
        dust(o,h[2],4,287,'stone');dust(o,o.gem?h[5]:'#fee4aa',5,220);
        kick=max(kick,1.6);break;
      case 'seed':
        dust(o,'#ffcb39',32,350);dust(o,'#ffffca',15,470,'star',o.b||w.p);
        kick=4;stop=.035;break;
      case 'shell':
        dust(o,'#acefff',17,245,'stone');tell("껍질이 깨졌다! 한 번 더 돌진");snd.play('crack');return;
      case 'burst':
        kick=7;flash=.32;dust(o,gold,90,960);break;
      case 'full':
        if(!w.stats.suns)tell("해의 고리가 찼다! 우클릭 또는 E로 주변을 쓸어 버리자",5);
        return;
      case 'kill':
        dust(o,'#ff6989',23,245);dust(o,ivory,6,230,'star',w.p);break;
      case 'bolt':dust(o,ivory,16,156,'star',n);return;
      case 'heal':dust(o,sea,15,104);break;
      case 'hurt':
        kick=9;red=.6;stop=.074;dust(w.p,'#ff6156',25,260);
        if(w.p.hp<=2)tell("붉은 적과 탄환은 돌진으로 뚫고 지나갈 수 있다");break;
      case 'bloom':
        dust(o,h[5],125,560);dust(o,ivory,67,425);
        kick=6;spot=o;shine=2.46;flash=.43;
        if(w.count===1&&w.level===0)tell("꽃이 피었다! 금빛 길을 따라 다음 꽃봉오리로",3.6);
        break;
      case 'find':
        dust(o,sea,97,330);flash=.38;
        tell(SkyWorld.pets[w.level]+" 합류!",4);break;
      case 'roar':
        kick=7;bannerShow(bossNames[w.level],"붉은 몸을 피해 주위의 황금 열매를 모두 부수자",3);break;
      case 'shift':
        dust(o,'#ffa0c0',67,420);kick=5;flash=.33;snd.play('roar');return;
      case 'victory':
        spot=o;shine=2.5;flash=.52;dust(o,ivory,156,810);snd.play('bloom');
        bannerShow("해방","땅속에 또 하나의 하늘이 돌아왔다.",2.35);return;
      case 'portal':tell("빛의 소용돌이로 돌진해 더 깊은 곳으로",4);snd.play('find');return;
      case 'gift':tell("받은 가호: 「"+gifts[n][0]+"」");break;
    }
    snd.play(id,typeof n==='number'?n:0);
  }
  function position(e){
    const r=el.getBoundingClientRect();
    ptr.x=(e.clientX-r.left)*1280/r.width;ptr.y=(e.clientY-r.top)*720/r.height;
    mouse=true;focus=-1;
  }
  function inside(b){return abs(ptr.x-b.x)<b.w/2&&abs(ptr.y-b.y)<b.h/2}
  function selected(b){return mouse?inside(b):b===buttons[focus]}
  el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('pointermove',e=>{position(e);ptr.aim=true;ptr.heading=null});
  el.addEventListener('pointerdown',e=>{
    e.preventDefault();position(e);snd.unlock();
    if(e.button===0){
      const b=buttons.find(inside);
      if(b){snd.play('select');b.fn();return}
    }
    if(mode!=='play')return;
    if(e.button===2){requestSun();return}
    if(e.button===0){
      el.setPointerCapture(e.pointerId);ptr.down=ptr.aim=ptr.press=true;
    }
  });
  window.addEventListener('pointerup',e=>{if(e.button===0)ptr.down=false});
  window.addEventListener('pointercancel',resetInput);
  window.addEventListener('blur',()=>{resetInput();if(mode==='play')pause()});
  window.addEventListener('pagehide',save);
  function requestSun(){
    if(w.p.charge<100)tell("바위나 황금 열매를 부수면 해의 고리에 빛이 모인다",1.8);
    ptr.sun=true;
  }
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    const k=e.code;
    if(['Tab','Space','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault();
    if(e.repeat)return;
    snd.unlock();keys.add(k);
    if(k==='KeyM'){toggleSound();return}
    if(k==='Escape'||k==='KeyP'){pause();return}
    if(mode==='play'){
      if(k==='KeyE'||k==='KeyX')requestSun();
      if(k==='Space'||k==='KeyZ')ptr.press=true;
      if(k==='Tab'){pause();return}
      if(k.startsWith('Arrow')||['KeyA','KeyD','KeyW','KeyS'].includes(k)){
        ptr.aim=false;ptr.heading=aim().a;
      }
      return;
    }
    if(k==='Tab'||k.startsWith('Arrow')){
      const step=(k==='ArrowLeft'||k==='ArrowUp'||e.shiftKey)?-1:1;
      mouse=false;focus=(focus<0?0:(focus+step+buttons.length)%buttons.length);
    }
    if(k==='Enter'||k==='Space'){
      const b=buttons[max(0,focus)];
      if(b&&(age>.18||mode==='title')){snd.play('select');b.fn()}
    }
    if(mode==='gift'&&/^Digit[123]$/.test(k))choose(+k[5]-1);
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  function aim(){
    const held=(...codes)=>codes.some(k=>keys.has(k));
    const dx=+held('ArrowRight','KeyD')-held('ArrowLeft','KeyA');
    const dy=+held('ArrowDown','KeyS')-held('ArrowUp','KeyW');
    const p=w.p,mx=(ptr.x-640)/v.z+v.x-p.x,my=(ptr.y-360)/v.z+v.y-p.y;
    const towards=ptr.aim&&!(dx||dy),range=towards?hypot(mx,my):300;
    const a=dx||dy?Math.atan2(dy,dx):towards&&range>8?Math.atan2(my,mx):(ptr.heading??p.face);
    if(dx||dy)ptr.heading=a;
    const close=ptr.down&&range<=56&&w.targets().find(s=>s.hp&&near(p,s,76));
    return {a:close?dir(p,close):a,range,move:dx||dy?1:0,press:ptr.press,
      hold:(ptr.down&&(range>56||!!close))||held('Space','KeyZ'),sun:ptr.sun};
  }
  function update(dt){
    untilSave-=dt;gameTime+=dt;
    const p=w.p;
    stop=max(0,stop-dt);
    if(!stop){
      accum+=dt;
      while(accum>=1/120&&!w.pending){
        w.step(1/120,aim());ptr.press=ptr.sun=false;
        accum-=1/120;
        if(stop)break;
      }
    }
    if(w.pending){
      accum=0;
      if(w.pending==='gate')snd.play('gate');
      page(w.pending);save();return;
    }
    if(untilSave<=0)save();
    for(const o of parts){
      o.t+=dt;
      o.x+=o.dx*dt;o.y+=o.dy*dt;
      o.dx*=Math.exp(-dt*2.4);o.dy*=Math.exp(-dt*2.4);
      if(o.kind==='stone')o.dy+=dt*515;
      if(o.goal){
        const k=1-Math.exp(-dt*21*(o.t/o.life)**2);
        o.x+=(o.goal.x-o.x)*k;o.y+=(o.goal.y-o.y)*k;
      }
    }
    parts=parts.filter(o=>o.t<o.life);
    trail.push({x:p.x,y:p.y,t:0,rush:!!p.dash});
    for(const o of trail)o.t+=dt;
    trail=trail.filter(o=>o.t<.95);
    kick*=Math.exp(-dt*8);red=max(0,red-dt);flash=max(0,flash-dt);
    banner-=dt;noticeTime-=dt;shine=max(0,shine-dt);
    const show=shine?sin(shine/2.5*PI):0;
    const range=w.boss?.76:1;
    v.z+=(range-.32*show-v.z)*(1-Math.exp(-dt*4));
    const cx=p.x+clamp(((spot?.x??p.x)-p.x)*show*.52,-380,380);
    const cy=p.y+clamp(((spot?.y??p.y)-p.y)*show*.52,-205,205);
    const k=1-Math.exp(-dt*6.7);
    v.x+=(clamp(cx,640/v.z,w.w-640/v.z)-v.x)*k;
    v.y+=(clamp(cy,360/v.z,w.h-360/v.z)-v.y)*k;
    lit+=(w.light-lit)*(1-Math.exp(-dt*.85));
  }
  function text(str,x,y,size=18,f=ivory,align='center',serif=false,weight=700,space=0){
    c.save();c.font=weight+' '+size+'px '+(serif?mincho:sans);
    c.textBaseline='middle';c.textAlign=align;c.fillStyle=f;
    if(space)c.letterSpacing=space+'px';
    c.fillText(str,x,y+1);c.restore();
  }
  function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
  function veil(alpha=.72){rect(0,0,1280,720,'rgba(3,9,27,'+alpha+')')}
  function frame(x,y,w,h,f,l,r=12){
    at(x,y);const a=w/2,b=h/2;
    shape(f,-a+r,-b,a-r,-b,a,-b+r,a,b-r,a-r,b,-a+r,b,-a,b-r,-a,-b+r);
    if(l)line(l,1.3);end();
  }
  function ornament(x,y,width=230){
    at(x,y);
    for(const side of [-1,1]){
      at(0,0,side,0,1);
      shape(grad(10,0,width,0,gold,'#ffdd8100'),10,0,33,-1.3,width,0,33,1.3);
      for(let i=0;i<3;i++)dot(24+i*12,-3.8-i,6-i,gold,1.6,-.43);
      end();
    }
    star(0,0,12,gold,1.21);end();
  }
  function target(x,y,w,h,fn){
    const b={x,y,w,h,fn};buttons.push(b);return selected(b);
  }
  function button(x,y,w,label,fn,main=false,h=52){
    const hover=target(x,y,w,h,fn),a=hover?1.035:1;
    at(x,y,a);
    if(main||hover)glow(0,0,w*.84,'#ffb841',.27,h*1.45);
    const f=main?grad(0,-h/2,0,h/2,hover?'#ffffff':'#fff3bc',hover?'#ffdfa0':'#ecb357'):hover?'#234264':'#071631dc';
    frame(0,0,w,h,f,hover||main?ivory:'#ae986e',h*.32);
    if(main||hover)frame(0,0,w-10,h-9,'#0000',main?'#965122a1':'#ecbc7599',h*.26);
    for(const side of [-1,1])star(side*(w/2-24),0,main?7:5,main?'#72391b':gold,1.45);
    text(label,0,0,main?23:18,main?'#271830':ivory,'center',true,800,2);end();
  }
  function control(x,y,audio=false){
    const hot=target(x,y,48,48,audio?toggleSound:pause);
    dot(x,y,21,hot?'#344766':'#07152abf');circle(x,y,21,hot?ivory:'#ffdf98ab',1.2);
    at(x,y,1.05);
    if(audio){
      shape(ivory,-11,-4,-6,-4,0,-9,0,9,-6,4,-11,4);
      if(muted)path('M4 -4 L12 4 M12 -4 L4 4',null,gold,2);
      else path('M4 -5 Q9 0 4 5 M8 -8 Q16 0 8 8',null,ivory,1.8);
    }else{rect(-7,-8,5,16,ivory);rect(2,-8,5,16,ivory)}
    end();
  }
  function titleArt(){
    HollowSky.draw(c,0,sin(time*.13)*58,12*cos(time*.19),time,1);
    rect(0,0,950,720,grad(0,0,950,0,'#030922b5','#081131a1','#05092000'));
    rect(0,522,1280,198,grad(0,522,0,720,'#040e2400','#030622c7'));
    // 近くで風に揺れる葉と胞子
    const r=rand(109);
    for(let k=0;k<2;k++){
      at(k?1280:0,720,k?-1:1,0,1);
      for(let i=0;i<39;i++){
        const x=r()*449,h=(1-x/450)*(r()*120+46);
        at(x,14,1,r()*.82-.22+sin(time*.7+i)*.076);
        const f=i%5===0?'#267183':'#0c2846';
        petal(h/100,grad(0,0,0,-92,'#020a25',f),'#174564');
        end();
      }
      end();
    }
    for(let i=0;i<104;i++){
      const x=(r()*1280+time*(r()*8-4)+1280)%1280,y=(r()*720+14400-time*(4+r()*17))%720;
      const radius=1+r()**4*5,f=i%3?sea:gold;
      if(x>99&&x<562&&y>117&&y<469)continue;
      glow(x,y,radius*5,f,.26);
      if(radius>3)star(x,y,radius*1.6,f,1.41);
      else dot(x,y,radius*.75,f);
    }
    const x=826+sin(time*.51)*12,y=350+sin(time*1.42)*18;
    glow(x+93,y,364,'#67fff6',.34);
    LanternDragon.draw(c,x,y,4.47,PI+.16+.055*sin(time*1.18),time*.79,0);
    at(633+cos(time)*12,300+sin(time*1.39+1)*20);
    glow(0,0,110,'#ffbb41',.6);star(0,0,26,'#ffec90',1.3);
    star(0,0,13,'#fff');end();
    c.save();c.shadowBlur=16;c.shadowOffsetY=6;c.shadowColor='#061235';
    at(311,251,1,-.044);
    const col=grad(0,-115,0,144,'#ffda7d','#fffaf0','#ffffe7','#ffd87f');
    text("등불 용",-35,-43,109,col,'center',true,800,10);
    text("과",178,-27,65,gold,'center',true,700);
    text("땅속 하늘",0,81,96,col,'center',true,800,6);
    star(-191,-108,18,gold,1.54);star(241,19,11,ivory,1.62);
    end();c.restore();
    ornament(333,129,205);
    text('T H E   S K Y   B E N E A T H',333,426,16,gold,'center',true,700,3);
    ornament(333,456,247);
  }
  function showTitle(){
    titleArt();
    if(saved){
      button(333,513,306,saved.cleared?"여정의 끝 보기":"이어서 하기",()=>start(saved),true,60);
      button(333,583,258,"처음부터",newTrip);
      button(333,644,216,"게임 방법",()=>{back='title';page('help')},false,47);
      if(!saved.cleared)text("제"+(saved.level+1)+"층 · "+lands[saved.level][0],333,685,15,pale);
    }else{
      button(333,531,320,"모험 시작",newTrip,true,65);
      button(333,615,227,"게임 방법",()=>{back='title';page('help')});
    }
    control(1234,45,true);
    if(!canSave)text("이 환경에서는 탭을 닫으면 기록이 사라집니다",1237,678,16,ivory,'right');
  }
  // 卵から出た子の頭飾りは故郷ごとに違う。地図と旅の終わりでも同じ子を描く。
  function friend(id,x,y,t,size=1){
    const colors=['#80ffb8','#ffa4a2','#c3ceff','#ff9d58','#fff3ac'];
    const f=colors[id],h=hues[id],u=t+id*2.3;
    at(x,y,size,sin(u*3)*.14);
    glow(0,0,54,f,.65);
    for(let j of [-1,1]){
      at(0,0,j,0,1);
      at(12,2,1,sin(u*9)*.48);
      path('M0 0 Q7 -5 17 -12 Q17 -3 11 -2 L15 -3 Q10 6 0 5',f,ink,1.6);
      end();
      if(id===0){
        dot(9,-11,5,ivory,9,.36);line(ink,1.4);
        dot(11,-18,8,f,5,.32);line(ink,1.6);
        dot(9,-20,2,ivory);
      }else if(id===1||id===4){
        path('M7 -9 Q15 -14 13 -22 M10 -12 L6 -18 M14 -16 L20 -20',null,ink,6);
        path('M7 -9 Q15 -14 13 -22 M10 -12 L6 -18 M14 -16 L20 -20',null,id===1?f:gold,3.4);
        if(id===4)dot(16,-22,6,sea,2.8,-.57);
      }else if(id===3){
        path('M3 -9 Q12 -14 16 -22 L14 -12 L21 -16 Q20 -5 11 -4Z',f,ink,1.5);
      }else{
        shape(f,4,-9,12,-26,15,-13,10,-6);line(ink,1.6);
        shape(ivory,4,-9,12,-26,10,-6);
      }
      end();
    }
    dot(0,0,15,grad(0,-12,0,13,f,h[4]),14);line(ink,2);
    dot(0,3,12,ivory,9);star(0,-7,4.4,ivory);
    for(const k of [-1,1]){
      dot(k*6,1,2.5,ink,sin(u*2.7)>.987?.55:3.6);
      dot(k*8,6,3,'#ffab8e',1.6);
    }
    path('M-2 6 Q0 9 2 6',null,ink,1.4);end();
  }
  function drawHero(t){
    const p=w.p;
    for(const a of trail){
      if(a.t>.33||!a.rush)continue;
      const r=1-a.t/.33;
      glow(a.x,a.y,63*r,'#ffb732',.48*r);
      dot(a.x,a.y,16*r,'#ffea8e83');
    }
    w.pets.forEach((id,i)=>{
      const a=trail.find(o=>o.t<.26+i*.13)||p;
      const x=a.x+cos(t*1.7+i*1.4)*73,y=a.y+sin(t*2+i*1.4)*57;
      friend(id,x,y,t,.68);
    });
    for(const o of parts){
      const f=1-o.t/o.life;
      at(o.x,o.y,o.r*f,o.t*o.v);
      if(o.kind==='stone'){
        shape(o.f,-1,0,-.4,-1,1,-.2,.52,.88);shape('#0004',-.4,-1,.52,.88,-1,0);
      }else star(0,0,1,o.f,1.6);
      end();
    }
    if(p.charge>=100)glow(p.x,p.y,122,'#ffb826',.49);
    if(p.dash){
      at(p.x,p.y,1,p.a);
      for(let i=-1;i<=1;i++){
        at(0,i*19);
        shape(i?'#fff19ab8':'#fffcec',42,0,-28,-10,-176-i*10,0,-28,9);
        end();
      }
      end();
    }
    if(p.inv>.3){
      circle(p.x,p.y,49,'#efffffab',2);glow(p.x,p.y,72,'#48fff0',.38);
    }
    LanternDragon.draw(c,p.x,p.y+sin(t*3)*3,1.14,p.face,t,p.dash?1:0,p.turn);
    if(p.cd>0){
      circle(p.x,p.y,44,'#07132db0',4,.94,1.26);
      circle(p.x,p.y,44,gold,3,.94,max(.01,1-p.cd/(w.has(6)?.51:.63))*1.26);
    }
    if(!p.dash&&mode==='play'){
      const a=aim(),d=min(266,a.range);
      at(p.x,p.y,1,a.a);
      for(let i=62;i<d;i+=21)dot(i,0,1.9,'#fffde2cc');
      if(d>78){at(d,0);path('M-8 -6 L0 0 L-8 6',null,ivory,2.4);end()}
      end();
    }
  }
  function renderPlay(){
    const t=w.time;
    HollowSky.draw(c,w.level,v.x-640,v.y-360,t,lit);
    at(640+sin(t*171)*kick,360+sin(t*123)*kick,v.z);
    c.translate(-v.x,-v.y);
    layer(w,v,t);
    drawHero(t);
    if(w.exit&&near(w.exit,w.p,770)){
      frame(w.exit.x,w.exit.y+140,214,38,ink,gold);
      text(w.level===4?"마지막 빛 속으로":"다음 하늘로",w.exit.x,w.exit.y+140,19,ivory,'center',true);
    }
    end();
    if(flash>0)rect(0,0,1280,720,'rgba(255,245,188,'+flash+')');
    if(red>0){
      const g=c.createRadialGradient(640,360,81,640,360,740);
      g.addColorStop(0,'#db133100');g.addColorStop(1,'rgba(255,23,71,'+red+')');rect(0,0,1280,720,g);
    }
  }
  function minimap(x,y,width,big=false){
    const scale=width/w.w,h=w.h*scale;
    c.save();c.translate(x-width/2,y-h/2);
    frame(width/2,h/2,width+16,h+14,'#09142de0','#b5925c',9);
    for(const b of w.buds){
      const f=b.open?sea:gold;
      if(big){
        circle(b.x*scale,b.y*scale,680*scale,f+'44');
        if(!b.open)for(const s of b.seeds)if(s.hp)dot(s.x*scale,s.y*scale,3,gold);
      }
      dot(b.x*scale,b.y*scale,big?7:3,f);
      if(b.open)circle(b.x*scale,b.y*scale,big?11:5,sea,1);
    }
    if(w.exit)star(w.exit.x*scale,w.exit.y*scale,big?14:7,ivory,1.38);
    if(!w.egg.found){
      const a=w.egg;
      if(big)text("?",a.x*scale,a.y*scale,23,sea);
      else {dot(a.x*scale,a.y*scale,3.6,sea,5.3);dot(a.x*scale,a.y*scale,1.5,ink)}
    }
    if(w.boss)dot(w.boss.x*scale,w.boss.y*scale,big?12:5,'#ff436a');
    const p=w.p;
    at(p.x*scale,p.y*scale,big?1:.65,p.face);
    circle(0,0,10,'#e1fcff88',1.6);shape('#fff',11,0,-7,-7,-3,0,-7,7);line('#072044',1);end();
    end();
  }
  function directionCue(){
    const p=w.p;
    const distance=o=>hypot(o.x-p.x,o.y-p.y);
    const alive=w.targets().filter(s=>s.hp);
    const first=alive.sort((a,b)=>distance(a)-distance(b))[0];
    const cues=[];
    if(w.exit)cues.push(w.exit);
    else if(first){
      cues.push(first);
      if(first.b&&distance(first)<850){
        for(const s of first.b.seeds)if(s.hp&&s!==first)cues.push(s);
      }else if(w.boss)cues.push(...alive.slice(1));
    }
    if(!w.egg.found&&distance(w.egg)<1030)cues.push(w.egg);
    const used=[];
    for(const o of cues){
      const x=(o.x-v.x)*v.z,y=(o.y-v.y)*v.z;
      if(abs(x)<605&&y>-249&&y<250)continue;
      const rx=clamp((p.x-v.x)*v.z,-563,563),ry=clamp((p.y-v.y)*v.z,-196,200);
      const a=Math.atan2(y-ry,x-rx);
      const tx=cos(a),ty=sin(a);
      const k=min(abs(tx)<1e-6?Infinity:(Math.sign(tx)*592-rx)/tx,
        abs(ty)<1e-6?Infinity:((ty<0?-216:220)-ry)/ty);
      const dx=clamp(rx+tx*k,-592,592),dy=clamp(ry+ty*k,-216,220);
      if(used.some(q=>hypot(q.x-dx,q.y-dy)<57))continue;
      used.push({x:dx,y:dy});
      const color=o===w.egg?sea:gold;
      at(640+dx,360+dy,o===first||o===w.exit?1:.76,a);
      dot(0,0,18,'#07122ad4');circle(0,0,18,color,1.5);
      star(0,0,11,color,1.26);
      at(25+sin(time*5)*2,0);
      shape(color,11,0,-5,-10,-2,0,-5,10);line(ink,1.6);end();end();
    }
  }
  function tutorial(){
    const p=w.p,b=w.buds[0];
    if(w.boss)return w.boss.t<6?"붉은 탄환은 돌진으로 없앨 수 있다. 황금 열매를 모두 부수자.":'';
    if(w.exit)return w.egg.found?"빛의 소용돌이로 돌진해 다음 층으로":"빛의 소용돌이로 돌진해 다음 층으로 · 이 층에 아직 알이 있다";
    if(!w.level&&!b.open){
      if(b.seeds.every(s=>s.hp))return "황금 열매를 겨누고 좌클릭! 누르고 있으면 연속 돌진";
      return "이어진 황금 열매를 모두 부수고 꽃을 피우자";
    }
    if(!w.level&&w.count===1&&gameTime<52)return "붉은 적도 돌진으로 쓰러뜨릴 수 있다 · Esc: 지도 및 조작법";
    if(!w.level&&w.count===2&&!w.egg.found)return "지도의 하늘색 표시는 동료가 잠든 알이다. 들러 보자.";
    if(w.level===1&&w.count===0)return "쫓아오는 적과 붉은 탄환을 돌진으로 뚫고 지나가자";
    if(w.level===2&&!w.count)return "물살에 흔들리는 열매는 가까이 다가가서 겨누자";
    if(w.level===3&&w.eruptions.length)return "솟구치는 불길을 조심하자! 붉은 띠 밖으로";
    if(w.level===3&&!w.count)return "은빛 껍질로 둘러싸인 열매는 두 번 돌진하면 깨진다";
    if(!w.egg.found&&near(p,w.egg,820))return "근처에 작은 생명의 기척이 느껴진다. 하늘색 알에 돌진하자.";
    return '';
  }
  function hud(){
    const p=w.p;
    rect(0,0,1280,122,grad(0,0,0,122,'#020a20b5','#020a2000'));
    rect(0,588,1280,132,grad(0,588,0,720,'#030d2400','#030d24d6'));
    text("제"+(w.level+1)+"층",36,38,16,gold,'left',true,700,2);
    text(lands[w.level][0],114,36,25,ivory,'left',true,800,1);
    for(let i=0;i<w.maxHp;i++){
      at(48+i*31,77,.92);
      path('M0 14 Q-21 -3 -10 -10 Q-5 -14 0 -7 Q7 -15 12 -8 Q18 0 0 14Z',p.hp>i?grad(0,-9,0,12,'#fff1a3','#ff6b44','#b6264b'):'#0c1730',p.hp>i?'#ffe098':'#657686',1.8);
      end();
    }
    const goal=w.boss?bossNames[w.level]+" · 남은 열매 "+w.boss.orbs.filter(s=>s.hp).length:w.exit?"빛의 소용돌이로":"꽃 피우기 "+w.count+' / '+w.buds.length;
    frame(640,42,338,51,'#091531d9','#ffe3a995',19);
    text(goal,640,42,21,ivory,'center',true,800,1);
    star(490,42,8,gold,1.3);star(790,42,8,gold,1.3);
    const underMap=[p,...w.targets().filter(s=>s.hp)].some(o=>
      abs((o.x-v.x)*v.z-428)<132&&abs((o.y-v.y)*v.z+298)<83);
    c.save();
    if(underMap)c.globalAlpha=.28;
    minimap(1068,62,193);c.restore();
    control(1235,40);control(1235,94,true);
    const full=p.charge>=100;
    if(full)glow(58,657,88,'#ff9e12',.54);
    dot(58,657,35,ink);circle(58,657,33,'#536377',4);
    circle(58,657,33,full?'#fffaa8':gold,5,-PI/2,p.charge*TAU/100);
    star(58,657,24,full?'#ffe373':'#a6d1df');
    star(58,657,20,full?ivory:'#528ca5',1);circle(58,657,14,gold);
    text("해의 고리 "+floor(p.charge)+'%',109,644,19,full?gold:ivory,'left');
    text("우클릭 / E",109,674,16,full?gold:pale,'left');
    if(p.life>0&&p.combo>1){
      text(p.combo+" 연쇄",1236,659,28,gold,'right',true,900);
      rect(1124,683,108*p.life/2.8,3,gold);
    }
    const hint=noticeTime>0?notice:tutorial();
    if(hint&&banner<=0){
      const width=max(350,20*hint.length+58);
      const clash=w.targets().some(s=>s.hp&&abs((s.x-v.x)*v.z)<width*.5+32&&abs((s.y-v.y)*v.z-300)<66);
      const y=clash?106:662;
      frame(640,y,width,48,'#06142fe3','#b49461ba',18);
      text(hint,640,y,18,noticeTime>0?gold:ivory);
    }
    if(banner>0){
      c.save();c.globalAlpha=min(1,banner*2);
      rect(211,113,858,103,grad(211,0,1069,0,'#030a2000','#03112ce6','#030a2000'));
      text(bannerText,640,144,34,ivory,'center',true,700,4);
      text(bannerSub,640,190,18,gold);c.restore();
    }
    directionCue();
  }
  function modal(name,y=96){
    veil(.69);
    frame(640,360,970,614,'#0a1730f5','#e8c588',29);
    frame(640,360,956,600,'#0000','#f3c77e5a',25);
    text(name,640,y,34,ivory,'center',true,800,4);
    ornament(640,y+45,366);
  }
  function help(){
    modal("하늘을 나는 법",111);
    fruit(279,222,time,1.18);
    text("바위 너머 황금 열매에 돌진",369,197,22,gold,'left',true);
    text("열매는 덩굴로 꽃봉오리와 이어져 있다. 모두 부수면 꽃이 핀다.",369,235,18,ivory,'left');
    text("땅속 다섯 하늘에 꽃의 빛을 되찾아 주자.",369,265,18,ivory,'left');
    const rows=[
      ["좌클릭","겨눈 방향으로 돌진. 누르고 있으면 연속 돌진."],
      ["방향키 / WASD","천천히 날기. Space를 누르면 나아가는 방향으로 돌진."],
      ["우클릭 / E","해의 고리가 차면 주변의 바위·열매·적을 한꺼번에 쓸어 버린다."],
      ['Esc / M',"지도 및 일시 정지 · 소리 켜기/끄기"]
    ];
    rows.forEach(([k,l],i)=>{
      const y=327+i*44;
      text(k,244,y,18,sea,'left');text(l,502,y,18,ivory,'left');
    });
    text("붉은 적과 탄환은 돌진으로 뚫을 수 있다. 꽃을 피우면 체력이 2 회복된다.",640,522,18,gold);
    button(640,599,267,"돌아가기",()=>page(back),true);
  }
  function mapMenu(){
    modal("여정 지도",103);
    minimap(640,290,544,true);
    text("흰 화살표: 현재 위치   금색: 꽃봉오리   초록색: 핀 꽃   ?: 알",640,443,17,pale);
    for(let i=0;i<5;i++){
      const x=319+i*160;
      if(w.pets.includes(i)){
        friend(i,x-33,486,time,.91);
        text(SkyWorld.pets[i].slice(-2),x+22,485,17,ivory);
      }else{
        dot(x-31,485,9,'#172c48',12);line('#578092',1.5);
        text("??",x+22,485,16,'#7b9da7');
      }
    }
    const list=w.powers.map(i=>gifts[i][0]);
    text("가호 "+(list.length?list.join(" · "):"아직 없음"),640,529,list.length>7?15:17,gold);
    button(358,585,238,"하늘로 돌아가기",()=>page('play'),true);
    button(640,585,230,"게임 방법",()=>{back='map';page('help')});
    button(922,585,230,"타이틀로",title);
    text(canSave?"여기까지의 여정을 자동 저장했습니다":"저장할 수 없습니다. 탭을 닫으면 기록이 사라집니다",640,635,15,pale);
    control(1234,45,true);
  }
  function giftsPage(){
    veil(.77);
    text("꽃의 가호 하나 고르기",640,107,38,ivory,'center',true,800,4);
    ornament(640,154,479);
    const n=w.options.length;
    w.options.forEach((id,i)=>{
      const x=640+(i-(n-1)/2)*344;
      const hover=target(x,379,310,372,()=>choose(i));
      const f=hover?gold:pale;
      frame(x,379,310,372,hover?'#143355f5':'#09142def',f,22);
      frame(x,379,297,359,'#0000',f+'6b',17);
      at(x,293,hover?1.12:1,time*.17);
      glow(0,0,99,hues[id%5][5],.42);
      circle(0,0,58,f,1);circle(0,0,53,f,1);
      for(let j=0;j<5+id;j++){
        at(0,0,.47,j*TAU/(5+id));
        petal(1,grad(0,0,0,-86,hues[id%5][1],hues[id%5][5]),ivory);
        end();
      }
      dot(0,0,16,ink);star(0,0,13,gold);end();
      const [title,desc]=gifts[id];
      text(title,x,392,26,gold,'center',true,700,2);
      const words=desc.split(/\s+/), lines=[];
      c.save();c.font='700 17px '+sans;
      for(const word of words){
        const last=lines.length-1, next=last<0?word:lines[last]+' '+word;
        if(last<0||c.measureText(next).width>270)lines.push(word);
        else lines[last]=next;
      }
      c.restore();
      lines.forEach((str,j)=>text(str,x,444+j*27,17,ivory));
      text("― "+(i+1)+" ―",x,533,17,f);
    });
    text("클릭 또는 숫자 키로 선택 · 가호는 여정 끝까지 이어진다",640,628,17,pale);
  }
  function promptDialog(){
    veil(.77);
    const lost=mode==='down';
    frame(640,359,710,385,'#09162bf2',gold,30);
    text(lost?"잠시 쉬어 가기":"새 여정 시작",640,235,33,ivory,'center',true);
    ornament(640,281);
    text(lost?"부순 열매는 그대로다. 체력과 해의 고리를 채우고 다시 날자.":"지금 여정의 기록을 덮어씁니다.",640,339,19,pale);
    if(lost)button(640,442,321,"다시 날기",retry,true);
    else{
      button(479,441,231,"돌아가기",title);
      button(799,441,261,"시작",()=>start({}),true);
    }
  }
  function ending(){
    HollowSky.draw(c,4,550,480,time,1);
    const h=hues[4];
    for(let i=0;i<5;i++)glow(779+i*57,337,212,h[5],.26,756);
    glow(905,324,470,'#ffea87',.6);
    for(let i=0;i<48;i++){
      at(907,302,1,i*TAU/48+time*.04);
      shape('#fffadc20',-12,-80,10,-90,0,-510-(i%3)*120);
      end();
    }
    dot(907,302,118,grad(900,191,900,407,'#fffef4','#ffbe4f'));
    circle(907,302,132,ivory,1.4);circle(907,302,146,gold,1);
    for(let i=0;i<5;i++){
      at(597+i*153,630+sin(time+i)*28,.54+i*.04);
      Brush.flower({x:0,y:0,open:true,age:age+i*.12,seeds:[]},time,hues[i]);end();
    }
    LanternDragon.draw(c,960+sin(time)*20,311+sin(time*2)*14,2.48,-.25,time,0);
    rect(0,0,868,720,grad(0,0,868,0,'#020724fa','#07152eee','#07152e00'));
    w.pets.forEach((id,i)=>friend(id,915+106*(i-(w.pets.length-1)/2),454+sin(time*3+i)*17,time,1.68));
    text("여정의 끝",323,103,21,gold,'center',true,700,6);
    text("땅속의 새벽",323,176,50,ivory,'center',true,800,3);
    ornament(323,239,212);
    const lines=["용이 나른 작은 등불은","스물세 송이의 꽃을 돌아 태양이 되었다.","땅속에 아침이 찾아온다."];
    lines.forEach((l,i)=>text(l,323,296+i*42,21,ivory,'center',true));
    text("동료 "+w.pets.length+" / 5     최대 연쇄 "+w.stats.combo,323,461,19,sea);
    text("부순 바위 "+w.stats.stones+"     해의 고리 "+w.stats.suns+"회",323,505,17,pale);
    button(323,578,300,"다시 모험하기",()=>start({}),true,57);
    button(323,650,222,"타이틀로",title);
    control(1234,45,true);
    if(age<1.3)rect(0,0,1280,720,'rgba(255,252,222,'+max(0,1-age/1.3)+')');
  }
  function draw(){
    buttons=[];
    c.lineJoin='round';c.lineCap='round';
    if(mode==='title')showTitle();
    else if(mode==='ending')ending();
    else{
      if(w)renderPlay();else titleArt();
      if(mode==='play')hud();
      else if(mode==='help')help();
      else if(mode==='map')mapMenu();
      else if(mode==='gift')giftsPage();
      else if(mode==='gate')rect(0,0,1280,720,'rgba(250,255,236,'+min(1,age/.8)+')');
      else promptDialog();
    }
    el.style.cursor=buttons.some(inside)?'pointer':mode==='play'?'crosshair':'default';
  }
  function loop(now){
    const dt=min(.075,(now-stamp)/1000);
    stamp=now;time+=dt;age+=dt;
    if(mode==='play'){
      update(dt);snd.scene(w.level,lit,!!w.boss);
    }else if(mode==='gate'&&age>.9)cross();
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
