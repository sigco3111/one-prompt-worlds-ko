(() => {
'use strict';
const c=document.getElementById('space').getContext('2d',{alpha:false});
const W='#f4fbff',ice='#55faff',orange='#ffa23f',red='#ff5561',ink='#060f23',navy='#091932da';
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b)),rnd=Math.random;
const titles=['선단 전위','함대 전역','주거환 미나토','홍련의 날개','송전교 방어'];
const pad=n=>String(n).padStart(2,'0');
const stamp=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t)%60);
function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function cut(x,y,w,h,f,k=10){
  c.beginPath();c.moveTo(x+k,y);c.lineTo(x+w,y);c.lineTo(x+w-k,y+h);c.lineTo(x,y+h);c.closePath();c.fillStyle=f;c.fill();
}
function bar(x,y,w,k,f){cut(x,y,w,9,'#263959',3);if(k>0)cut(x,y,w*k,9,f,3)}
function lin(x,y,a,b,...colors){
  let g=c.createLinearGradient(x,y,a,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');
  box(x-r,y-r,2*r,2*r,g);
}
function text(s,x,y,size=24,f=W,align='left',weight=800,outline=false,max=1250){
  c.font=weight+' '+size+'px Arial,"Malgun Gothic","Noto Sans KR",sans-serif';
  c.textBaseline='middle';c.textAlign=align;
  if(outline){c.strokeStyle='#00081dc9';c.lineWidth=5;c.strokeText(s,x,y,max)}
  c.fillStyle=f;c.fillText(s,x,y,max);
}
function line(x,y,a,b,f,w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=f;c.lineWidth=w;c.stroke();
}
function circle(x,y,r,f,width=0,start=0,end=6.284){
  c.beginPath();c.arc(x,y,r,start,end);
  if(width){c.strokeStyle=f;c.lineWidth=width;c.stroke()}
  else{c.fillStyle=f;c.fill()}
}
function at(x,y,angle,fn){c.save();c.translate(x,y);c.rotate(angle);fn();c.restore()}
function title(t,best){
  Cosmos.draw(c,t,'title',0,1);
  Ray.portrait(c,t);
  c.save();c.globalCompositeOperation='lighter';
  glow(565,493,88,'#ff944c7f');box(236,491,497,3,lin(236,0,733,0,'#ffab5600','#fff0d2','#ff793300'));
  c.restore();
  Logo(c,t);
  Ray.emblem(c,41,32,.56,W);
  text('ONE PROMPT WORLDS',105,49,17,W,'left',800);
  line(333,39,327,58,'#7498bd',2);text('041',346,49,18,'#b3ddfa');
  if(best){cut(38,648,299,44,navy);text('최고 기록',64,670,19,'#bed7ed');text(best,306,671,26,W,'right')}
}
function upright(t,h){
  box(0,0,720,h,ink);
  const y=clamp(h*.49,329,810);
  c.save();
  c.beginPath();c.rect(0,0,720,y+3);c.clip();
  const s=Math.max(.97,y/720+.06);
  c.translate(360-902*s,Math.min(0,y-716*s));c.scale(s,s);
  Cosmos.draw(c,t,'title',0,1);Ray.portrait(c,t);
  c.restore();
  box(0,y-210,720,250,lin(0,y-210,0,y+8,'#04143600','#041432c7',ink));
  glow(543,y+330,448,'#14539a6e');
  box(0,y+185,720,Math.max(250,h-y-180),lin(0,y+185,0,Math.max(h,y+242),'#020b2500','#040b20','#010619'));
  c.save();const z=clamp(h/1240,.76,1.1);
  c.translate(360-324*z,y-186*z);c.scale(z,z);Logo(c,t);c.restore();
  box(0,0,720,139,lin(0,0,0,139,'#010a1ea1','#020c2000'));
  Ray.emblem(c,36,30,.59,W);text('ONE PROMPT WORLDS   /   041',104,49,19,W);
}
function launch(t,T,q){
  Cosmos.draw(c,T,'launch',t,q);
  // 発進デッキ。開放ハッチ越しに惑星の曲率が見える。
  const open=clamp((t-1.35)*.75), pull=clamp((t-1.24)/2.45),go=clamp((t-3.56)/1.19);
  for(let side of [-1,1]){
    c.save();c.translate(640+side*660*open,0);c.scale(side,1);
    box(0,0,670,720,lin(0,0,440,85,'#304360','#0c182d','#334867'));
    for(let i=0;i<4;i++){
      cut(16,70+i*152,590,110,'#101d30',60);cut(30,76+i*152,558,96,'#1f324d',55);
      for(let j=0;j<14;j++)cut(25+j*37,184+i*152,29,11,'#0a1325',6);
      box(26,110+i*152,8,54,t>1?ice:orange);
    }
    c.restore();
  }
  if(t<1.8){
    c.save();c.translate(440,7);c.scale(1.56,1.56);c.translate(-740,-163);Ray.portrait(c,T,t<.73?0:1);c.restore();
    if(t<.72)box(0,0,1280,720,'#040918bd');
    else box(0,0,1280,720,'rgba(150,255,255,'+clamp(1-(t-.72)*4)+')');
    text('RV–07    /    '+(t<.72?'기동 준비':'전 계통, 정상'),92,562,26,ice,'left',800,true);
  }else{
    let k=1-(1-pull)**2;
    for(let i=0;i<9;i++){
      const x=i*230-380-710*go;
      box(x,0,24,87,'#284262');box(x+2,69,21,8,ice);
      cut(x,568+95*open,208,72,'#3b4a63',66);cut(x+25,580+95*open,126,7,O(),7);
    }
    Ray.fly(c,545-k*319+1700*go**2,388-20*k,712-k*552,T,{boost:clamp((t-3)*2),face:1});
    text('레이발, 발진!',640,610,32,W,'center',800,true);
    if(t<2.18)box(0,0,1280,720,'rgba(227,247,255,'+clamp(1-(t-1.8)*3)+')');
  }
  box(0,0,1280,59,ink);box(0,661,1280,59,ink);
  text('작전 「등화선」',42,30,23,W);text('피난 선단을 지키고, 미나토에 전력을 전달하라.',44,690,22,W);
  text('탭 / Enter로 건너뛰기',1240,690,20,'#bdcfea','right');
  function O(){return t%1>.4?orange:'#99552f'}
}
let items=[],shake=0,flash=0,redness=0,msg=null,combo=null,phase=0;
function add(k,x,y,life,data={}){
  items.push({k,x,y,life,age:0,...data});
}
function sparks(x,y,n,f,force=1){
  for(let i=0;i<n;i++){
    let a=rnd()*Math.PI*2,v=(60+420*rnd())*force;
    add('spark',x,y,.15+rnd()*.39,{a,v,f:i%3?f:W});
  }
}
function reset(){items=[];msg=combo=null;phase=0;shake=flash=redness=0}
function handle(e){
  const {x,y}=e;
  switch(e.kind){
    case 'scene':reset();phase=.54;break;
    case 'comm':msg={...e,time:e.d};break;
    case 'destroy':
      add('wreck',e.e.x,e.e.y,.195,{unit:e.e,n:e.n});
      if(e.e.max>100)for(let i=0;i<12;i++)add('detonate',e.e.x+rnd()*330-115,e.e.y+rnd()*560-280,.2+i*.21);
      break;
    case 'trail':add('trail',x,y,.38,{...e});break;
    case 'ignite':add('ring',x,y,.58);break;
    case 'spark':sparks(x,y,5,orange,.74);add('hit',x,y,.14);break;
    case 'slice':add('slice',x,y,.45,{sign:e.sign});shake=6;flash=.08;sparks(x,y,19,ice);break;
    case 'repair':add('tag',231,115,1.3,{s:'장갑 +'+e.n});break;
    case 'chain':combo={n:e.n,t:1.36};break;
    case 'badge':add('tag',x,y,1.3,{s:'요격 파괴'});break;
    case 'beam':shake=4;break;
    case 'hurt':redness=.65;shake=10;sparks(x,y,32,orange);break;
  }
}
function explode(x,y,r,n){
  if(n)Sound.fx('burst',n);
  shake=Math.max(shake,r>100?11:4);
  add('blast',x,y,.48,{r});
  sparks(x,y,Math.ceil(r/4),orange,1.2);
  for(let i=0;i<7;i++)add('shard',x,y,.39+rnd()*.59,{a:rnd()*6.283,v:130+rnd()*250,f:i%3?'#657492':'#e48542'});
}
function tick(dt){
  shake=Math.max(0,shake-dt*26);flash=Math.max(0,flash-dt);redness=Math.max(0,redness-dt*1.4);
  if(msg&&(msg.time-=dt)<0)msg=null;
  if(combo&&(combo.t-=dt)<0)combo=null;
  phase=Math.max(0,phase-dt);
  for(let i=items.length-1;i>=0;i--){
    let it=items[i];it.age+=dt;
    if(it.age>=it.life){
      if(it.k==='wreck')explode(it.x,it.y,it.unit.max>15?166:79,it.n);
      if(it.k==='detonate')explode(it.x,it.y,129);
      items.splice(i,1);
    }
  }
  if(items.length>430)items.splice(0,items.length-430);
}
const unitH=e=>e.kind==='ace'?142:e.kind==='heavy'?110:e.kind==='rush'?87:95;
function enemies(g,t){
  if(g.ship&&g.stage===4){
    const {top,core,bottom}=g.ship;
    Foes.ship(c,core.x,core.y,t,{top:top.hp/top.max,bottom:bottom.hp/bottom.max,core:core.hp/core.max,charge:core.wind||0});
  }
  for(const e of g.en)if(e.hp){
    if(e.path!=='fort'){
      Foes.unit(c,e.kind,e.x,e.y,unitH(e),t,{tilt:e.tilt,boost:e.boost,fire:e.fire/.19,slash:e.slash,hurt:e.hurt/.13,flip:e.flip,damage:1-e.hp/e.max});
    }
    if(e.wind>0&&e.path!=='fort'){
      let a=e.angle;
      c.save();c.setLineDash([17,8]);line(e.x,e.y,e.x+1480*Math.cos(a),e.y+1480*Math.sin(a),'#ff576595',3);
      c.restore();circle(e.x,e.y,e.r+22,red,4,-Math.PI/2,6.283*e.wind-Math.PI/2);
    }
    if(e.hurt>0)glow(e.x,e.y,78,'#ffbb739c');
    if(e.kind==='top'||e.kind==='bottom'||e.kind==='heavy'&&e.hp<e.max)
      bar(e.x-e.r,e.y-e.r-23,e.r*2,e.hp/e.max,orange);
  }
}
function effects(t,q,behind=false){
  for(let it of items){
    if(behind!==(it.k==='trail'||it.k==='ring'))continue;
    let {x,y,r,a,v,f}=it,u=it.age/it.life;
    c.globalAlpha=1-u*u;
    switch(it.k){
      case 'wreck':
        if(it.unit.path!=='fort'){
          at(x-27*u,y+u*15,u*2.25,()=>Foes.unit(c,it.unit.kind,0,0,unitH(it.unit),t,{damage:1,hurt:1}));
          glow(x,y,68,'#ffcc56');
        }break;
      case 'hit':glow(x,y,53,W);break;
      case 'spark':{
        let dx=Math.cos(a)*v,dy=Math.sin(a)*v;
        line(x+dx*it.age,y+dy*it.age,x+dx*(it.age+.049),y+dy*(it.age+.049),f,2.6);break
      }
      case 'shard':at(x+Math.cos(a)*it.age*v,y+Math.sin(a)*it.age*v,t*8+a,()=>{
        cut(-5,-4,17,9,ink,4);cut(-5,-4,14,4,f,3)
      });break;
      case 'ring':circle(x,y,u*137,ice,5*(1-u));break;
      case 'trail':{
        let w=(1-u)*19;
        line(x,y,it.tx,it.ty,'#00aaff55',w*2.1);
        line(x,y,it.tx,it.ty,it.back?'#ffbd61':'#04e9ff',w);
        line(x,y,it.tx,it.ty,W,w*.38);
        break;
      }
      case 'slice':
        at(x,y,it.sign*.83,()=>{
          let l=182*(.68+u);
          c.beginPath();c.moveTo(-l,0);c.quadraticCurveTo(24,-47,l,14);c.quadraticCurveTo(-12,-10,-l,0);c.fillStyle=ice;c.fill();
          line(-l,0,l,5,W,5*(1-u));glow(0,0,107,'#02e7ff');
        });break;
      case 'blast':{
        const z=(1-(1-u)**3)*r;
        glow(x,y,z*2.35,'#ff8528c9');
        circle(x,y,z*1.22,'#ffe68b',3*(1-u));
        for(let i=0;i<(q?9:5);i++){
          const j=x+Math.sin(i*5)*z*.61,k=y+Math.cos(i*5)*z*.54;
          circle(j,k,z*(.37+.15*Math.sin(i+1))*(1-u*.5),u>.64?'#602732':i%2?'#f45016':'#ff8417');
          circle(j,k,z*.29*(1-u),'#ffc734');
        }
        glow(x,y,z*1.05,'#ffec6a');
        c.beginPath();
        for(let i=0;i<28;i++){
          const a=i*.2244+it.age*.63,l=z*(1-u)*(i%2?.54:1.15+.48*Math.sin(i*37));
          c.lineTo(x+l*Math.cos(a),y+l*Math.sin(a));
        }
        c.closePath();c.fillStyle='#fffad7';c.fill();
        circle(x,y,z*(1-u)*.55,'#fffedf');
        box(x-z*1.8,y-3,z*3.6,6,lin(x-z*1.8,0,x+z*1.8,0,'#ff6c0000',W,'#ff6c0000'));
        break;
      }
      case 'tag':text(it.s,x,y-29*u,24,ice,'center',900,true);break;
    }
  }
  c.globalAlpha=1;
}
function threats(g,t){
  for(let h of g.hazards){
    const y=h.y,w=h.width,x=h.src?h.src.x:1290;
    if(h.left>0){
      const u=1-h.left/h.duration;
      box(0,y-w,x,2*w,'#ff182223');line(0,y-w,x,y-w,red,2);line(0,y+w,x,y+w,red,2);
      c.save();c.setLineDash([23,11]);c.lineDashOffset=t*110;line(0,y,x,y,'#ff4c59',4);c.restore();
      cut(35,y-21,155,42,'#981531ea');text('이탈  '+h.left.toFixed(1),113,y,24,W,'center');
      if(h.src)glow(x,y,120*u+2,'#ff5462e1');
    }else{
      box(0,y-w,x,2*w,lin(0,y-w,0,y+w,'#ff1658','#ffb361',W,'#ffb361','#f81141'));
      box(0,y-w*.3,x,w*.6,W);
    }
  }
}
function reticles(g,t){
  let p=g.p,a=p;
  if(!p.cool&&!g.cut){
    for(let [i,e] of g.targets.entries())if(e.hp){
      if(i){
        c.save();c.setLineDash([7,9]);c.lineDashOffset=-t*44;
        line(a.x,a.y,e.x,e.y,'#58fff6bd',2.5);c.restore();
      }
      const k=e.r+21+Math.sin(t*6)*3;
      for(let j=0;j<4;j++){
        const b=j*Math.PI/2+t*.42;
        circle(e.x,e.y,k,'#011829be',6,b,b+.69);circle(e.x,e.y,k,ice,3,b,b+.69);
      }
      a=e;
    }
  }
  for(let s of g.shots){
    const x=s.x-s.vx*.033,y=s.y-s.vy*.033;
    c.save();c.lineCap='round';
    line(s.x,s.y,x,y,'#1a91ff72',12);line(s.x,s.y,x,y,ice,5);line(s.x,s.y,x,y,W,2.75);
    glow(s.x,s.y,18,'#85ffffaa');c.restore();
  }
  for(let q of g.bullets){
    line(q.x,q.y,q.x-q.vx*.061,q.y-q.vy*.061,'#f0334eaa',11);
    circle(q.x,q.y,12,'#84062b');circle(q.x,q.y,10,'#ff3445');circle(q.x,q.y,7,'#ffb742');circle(q.x,q.y,4.6,'#fffec0');
  }
}
function cockpit(g,mobile,stick){
  const p=g.p,ready=g.targets.length&&!p.cool;
  box(0,0,1280,114,lin(0,0,0,114,'#02091ae6','#02091a00'));
  cut(22,17,331,67,navy,14);
  text('RV–07',48,41,24,ice);text('장갑',154,41,21,W);text(p.hp+'%',321,41,25,W,'right');
  bar(43,63,272,p.hp*.01,p.hp>28?ice:red);
  for(let i=1;i<10;i++)box(43+i*27.2,63,3,9,ink);
  text(String(g.stat.score).padStart(7,'0'),1065,43,30,W,'right',900,true);
  if(g.combo>=2)text(g.combo+' 연속 격파',1065,81,21,orange,'right',900,true);
  if(g.boss){
    const boss=g.boss;
    cut(400,17,480,66,navy);
    text(g.stage===3?'키르바  /  레카·하루':boss.guard?'오르드  /  상하의 포탑을 파괴':'오르드  /  주기 노출',640,39,22,W,'center');
    const h=g.stage===3?boss.hp/boss.max:(boss.hp+g.ship.top.hp+g.ship.bottom.hp)/260;
    bar(431,62,413,h,red);
  }else text('0'+(g.stage+1)+'   /   '+titles[g.stage],633,43,23,W,'center',800,true);
  if(mobile){
    const s=stick||{x:136,y:583,dx:0,dy:0};
    c.globalAlpha=stick?.72:.32;
    circle(s.x,s.y,87,navy);circle(s.x,s.y,86,'#99d9fe',3);circle(s.x+s.dx*54,s.y+s.dy*54,34,'#a2dcff');c.globalAlpha=1;
  }else{
    c.save();if(p.x<445&&p.y>545)c.globalAlpha=.54;
    cut(24,628,370,68,navy,16);
    text('Shift',53,653,19,'#b1c6dd');text('가속',127,653,24,p.jet?'#a9bed5':W);
    bar(45,675,131,1-p.jet/1.18,'#48b4ff');
    text('Space',211,653,19,'#b1c6dd');text('연섬'+(ready?' ×'+g.targets.length:''),286,653,23,ready?ice:p.cool?'#a9bed5':W);
    bar(205,675,153,1-p.cool/3.4,ice);c.restore();
  }
  let note='',who='';
  if(g.notice>0)note='적에게 가까이 가서 파란 조준을 이어 줘';
  else if(msg){note=msg.msg;who=msg.who}
  else if(!g.stage){
    if(g.time<2.25&&!ready)note=mobile?'왼쪽을 드래그해 이동 · 자동 사격':'방향키 / WASD로 이동 · 자동 사격';
    else if(!g.stat.cuts&&g.time<14)note=ready?(mobile?'「연섬」을 탭!':'Space로 연섬!'):(mobile?'왼쪽을 오른쪽으로 드래그해 적에게 접근':'오른쪽 화살표로 접근! 파란 조준을 이어 줘');
    else if(g.time<13)note='3기 이상의 연섬으로 장갑을 회복';
    else if(g.time>=14.5&&g.time<20)note=(mobile?'「가속」':'Shift')+'로 돌진을 피해 빠져나가';
    else if(g.time>=32&&g.time<37)note='중장기를 쓰러뜨리면 장갑 회복';
  }else if(g.stage===3&&g.time>5.9&&g.time<10.5)note='돌진의 예비 동작을 연섬으로 멈춰';
  else if(g.stage===1&&g.time>7&&g.time<10.6)note='붉은 띠에서 이탈. 함포 사격이 온다!';
  if(note){
    const x=mobile?593:693,w=mobile?610:565;
    c.save();if(p.y>555&&Math.abs(p.x-x)<332)c.translate(0,-504);
    cut(x-w/2,who?604:638,w,who?85:56,navy);
    if(who)text(who,x,627,20,who.includes('레카')?red:ice,'center');
    text(note,x,666,24,W,'center',800,false,w-31);c.restore();
  }
  if(combo){
    c.save();c.globalAlpha=clamp(combo.t*3);c.translate(623,p.y<243&&Math.abs(p.x-623)<206?342:151);c.transform(1,0,-.16,1,0,0);
    cut(-151,-32,311,67,lin(-131,0,141,0,'#04153300','#041533ec','#04153300'));
    text(combo.n+' 연 섬',0,0,45,ice,'center',950,true);c.restore();
  }
}
function battle(g,t,q,mobile,stick){
  const p=g.p;
  Cosmos.draw(c,t,g.scene,g.time,q);
  c.save();if(shake)c.translate((rnd()-.5)*shake*2,(rnd()-.5)*shake*2);
  threats(g,t);enemies(g,t);effects(t,q,true);
  if(p.inv>0&&!g.cut&&!p.dash)circle(p.x,p.y,68,'rgba(110,220,255,'+(.35+Math.sin(t*31)*.16)+')',3);
  if(g.dead)c.globalAlpha=.37;
  Ray.fly(c,p.x,p.y,131,t,{...p,fire:p.fire/.11,hurt:p.hurt/.32,boost:g.cut?1:p.dash?.9:.14+.15*Math.abs(p.vx/432)});
  c.globalAlpha=1;
  Cosmos.front(c,t,g.scene,g.time,q);
  effects(t,q);reticles(g,t);c.restore();
  if(redness){
    let grad=c.createRadialGradient(640,360,218,640,360,688);grad.addColorStop(0,'#ff1a2200');grad.addColorStop(1,'rgba(250,22,26,'+redness+')');
    box(0,0,1280,720,grad);
  }
  if(flash)box(0,0,1280,720,'rgba(142,248,255,'+flash*1.35+')');
  if(g.stage===3&&g.time<3.74){
    const u=g.time;
    c.save();c.globalAlpha=clamp(Math.min(u*3,(3.74-u)*2.4));
    box(0,0,1280,720,'#14031eba');
    cut(-66,146,1450,392,lin(0,0,1280,0,'#270522','#b30f3994','#23082400'));
    box(0,147,1280,3,red);box(0,535,1280,3,red);
    Foes.unit(c,'ace',941+160*(1-clamp(u*1.25)),373,433+12*u,t,{boost:.66,tilt:-.19});
    text('고기동 반응   /   적 에이스 접근',87,255,25,'#ff9383');
    text('키르바',76,347,93,W,'left',950,true);
    text('홍련의 날개     레카·하루',88,445,32,W);
    c.restore();
  }
  cockpit(g,mobile,stick);
  if(phase>0)box(0,0,1280,720,'rgba(166,224,255,'+phase*.71+')');
}
function ending(t,T,q){
  Cosmos.draw(c,T,'home',t,q);
  Ray.fly(c,253+35*t,261+Math.sin(t*1.4)*11,235-13*t,T,{face:1,bank:.6,boost:.09});
  box(0,0,1280,66,ink);box(0,646,1280,74,ink);
  text(t<4?'모함 이오리 「송전, 재개합니다」':t<8?'「보여? 모두의 불빛이야」':'「다녀왔어, 레이발」',640,681,27,W,'center');
  if(t<2)box(0,0,1280,720,'rgba(255,243,222,'+(1-t*.5)+')');
}
function result(g,t,win,best,rank){
  const s=g.stat;
  Cosmos.draw(c,t,win?'home':'ace',16,1);
  if(win)Ray.fly(c,957,376+Math.sin(t)*9,512,t,{face:-1,bank:.44,aim:.33,head:.28,boost:.12});
  else {Ray.portrait(c,t);box(0,0,1280,720,'#2902117d')}
  box(0,0,802,720,lin(0,0,802,0,'#020a1cf9','#07162df3','#07162de3','#08132700'));
  text('작전 「등화선」   /   RV–07',95,76,23,win?ice:red);
  text(win?'작전 완수':'기체 대파',86,151,66,W,'left',950);
  if(win){
    text(rank,481,147,97,orange,'left',950,true);
    text(({S:'창천의 일섬',A:'궤도의 에이스',B:'선단의 수호자',C:'불빛을 잇는 자'})[rank],95,226,33,orange);
    const data=[['격파 수',s.kills+' 기'],['최대 연섬',s.chain+' 기'],['피탄',s.hits+' 회'],['재출격',s.deaths+' 회'],['작전 시간',stamp(g.elapsed)]];
    data.forEach(([l,v],i)=>{
      let x=96+i%2*269,y=291+Math.floor(i/2)*55;
      text(l,x,y,22,'#b9cde5');text(v,x+214,y,27,W,'right');box(x,y+22,216,1,'#577098');
    });
    text('SCORE',96,485,25,ice);text(s.score,226,485,46,W);
    text(s.score>=best?'최고 기록':'최고 '+best,579,485,20,orange,'right');
  }else{
    text('제 '+(g.stage+1)+' 구역　'+titles[g.stage],98,252,28,orange);
    text('장갑을 회복·강화하고, 이 구역에서 재출격.',98,341,23);
    text(['적에게 가까이 가서 연섬으로 한꺼번에 격파하자.','붉은 띠에서 위아래로 벗어나자.','가속 중에는 적탄을 피해 빠져나갈 수 있다.','돌진의 예고선이 나오면 연섬으로 요격하자.','상하의 포탑을 부수면 중앙의 주기가 열린다.'][g.stage],98,396,23,ice);
    text('SCORE    '+s.score,98,482,29,W);
  }
}
// 母艦の格納庫で機体を大きく観察できる整備資料。
const files=[
  ['RV–07','레이발','환해 구난대   /   고기동 시제기',
   '송전교의 보수기를 모체로 하는 일곱 번째 시제기.','파란 관측창으로 여러 궤도를 동시에 추적한다.','베어 지나치며 기체를 반전시키는 독특한 비행법은','초대 시험 조종사 레카·하루의 발안이다.'],
  ['OF–14','도로스','외연 통제국   /   범용 양산기',
   '네모난 어깨에 예비 배터리를 실은 선단 호위기.','채굴 잔교에서도 수리할 수 있도록 좌우 다리에','공통 부품을 쓴다. 기체의 버릇이 적어서','훈련생도 세 대 일렬의 밀집 비행이 가능하다.'],
  ['OF–14C','도로스·라프','외연 통제국   /   돌입형',
   '멀리서 봐도 알 수 있는 긴 전완이 표식.','예전에는 표류 화물을 붙잡기 위해 양팔을','연 채로 돌진했다. 지금도 현장에서는','옛 호칭인 「게」로 통한다.'],
  ['OF–22','보르그','외연 통제국   /   중장형',
   '봉쇄선에서 장시간 정지하기 위한 중장기.','배와 같은 황토색이 남은 양어깨는 작업정의','장갑을 재활용했다. 격파 시 방출하는','보수재는 구난대 기체에도 사용할 수 있다.'],
  ['KV–01','키르바','외연 통제국   /   레카·하루 전용기',
   '칼날 같은 붉은 날개는 한 장씩 따로 움직인다.','시험대를 떠난 레카가 고집한 것은','추월 직후의 선회 속도. 반년 전까지','그녀가 가르치던 것은 바로 당신의 부대다.']
];
function catalog(i,t){
  const [id,name,org,...desc]=files[i];
  box(0,0,1280,720,lin(0,0,1280,720,'#111f39','#071125','#183451'));
  for(let j=0;j<25;j++)line(j*59,0,j*59,720,'#27466a61');
  for(let j=0;j<14;j++)line(0,j*59,1280,j*59,'#27466a61');
  glow(935,328,395,i===4?'#bb254365':'#3371a899');
  for(let r of [259,270,325])circle(921,351,r,'#718ead67',2);
  for(let j=0;j<60;j++)at(921,351,j*Math.PI/30,()=>line(271,0,j%5?277:286,0,'#8db4ded3',2));
  text('모함 이오리   /   기체 자료      '+pad(i+1)+' – 05',78,61,22,ice);
  text(id,74,148,48,orange);
  text(name,68,231,64,W,'left',950,false,501);
  text(org,79,303,25,'#adcff0');
  box(80,345,492,3,lin(80,0,572,0,ice,'#8fcaff00'));
  desc.forEach((s,j)=>text(s,78,396+45*j,24,W,'left',650,false,488));
  let y=360+Math.sin(t*1.86)*10;
  if(i===0)Ray.fly(c,927,y+11,490,t,{face:-1,boost:.09,aim:.44+.19*Math.sin(t*1.5),bank:.15,head:.36*Math.sin(t*1.5)});
  else Foes.unit(c,['','line','rush','heavy','ace'][i],904,y+(i===4?54:15),i===4?374:461,t,{boost:.13,tilt:-.05});
}
window.View={catalog,title,upright,launch,battle,result,ending,handle,tick,reset};
})();
