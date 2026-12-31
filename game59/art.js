/* 雲上の郵便局。描画座標は 1600 × 900。 */
const Art=(()=>{
'use strict';
const c=document.getElementById('world').getContext('2d',{alpha:false});
const {sin,cos,PI}=Math, tau=2*PI;
const palette={r:'#ff5d51',b:'#229dff',y:'#ffbc18',rb:'#ad6ef5',ry:'#ff8729',by:'#42c884',rby:'#fffee9'};
const kinds={r:'red',b:'blue',y:'gold'};
const ink='#34435b', wood='#624039',cream='#fff5cd';
let t=0;
function at(x,y,s=1,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)}
function back(){c.restore()}
function paint(p,f,o,w){
  if(f){c.fillStyle=f;c.fill(p)}
  if(o){c.strokeStyle=o;c.lineWidth=w||3;c.stroke(p)}
}
function path(d,...args){paint(new Path2D(d),...args)}
function oval(x,y,w,h,...args){const p=new Path2D();p.ellipse(x,y,w,h,0,0,tau);paint(p,...args)}
function bar(x,y,w,h,r,...args){const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,...args)}
function star(x,y,r,col='#fffbd0',points=4){
  const p=new Path2D();
  for(let i=0;i<points*2;i++){
    const a=i*PI/points, l=i%2?r*.39:r;
    p.lineTo(x+l*sin(a),y-l*cos(a));
  }
  p.closePath();paint(p,col);
}
function glow(x,y,s,col='#fff6a1'){
  const g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,col+'db');g.addColorStop(.48,col+'58');g.addColorStop(1,col+'00');
  oval(x,y,s,s,g)
}
function text(value,x,y,size,color=ink){
  c.font='900 '+size+'px "Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo","Noto Sans JP","Yu Gothic",sans-serif';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(value,x,y)
}
function envelope(x,y,s,ang=0){
  at(x,y,s,ang);
  bar(-63,-40,126,80,5,'#ffe9c0',wood,4);
  path('M-60 35L0 -10L60 35','#fff5d6','#d7ad79',2);
  path('M-61 -31L0 15L61 -31V-36H-61Z','#fffdf0','#d7ad79',3);
  oval(0,9,13,12,'#db493b','#9e3430',2);
  star(0,9,8,'#ffd896',5);back();
}
function office(x,y,s){
  at(x,y,s);
  for(const side of [-1,1]){
    at(side*120,-15,1+side*.2);
    bar(-5,-60,10,80,4,wood);
    for(let i=0;i<3;i++)oval(0,-40-22*i,31-i*5,36,'#69ac74','#337a6c',3);
    back()
  }
  bar(-91,-94,182,94,4,'#fff2cd',wood,5);
  bar(-88,-91,176,20,2,'#e69760');
  for(let x=-80;x<90;x+=40)bar(x-3,-90,6,88,1,'#915049');
  for(const x of [-61,61]){
    bar(x-18,-65,36,46,11,'#50b5cf',wood,4);
    bar(x-20,-38,40,4,1,cream);bar(x-2,-61,4,40,1,cream);
    bar(x-24,-21,48,10,2,'#e95947',wood);
  }
  bar(-22,-65,44,66,[22,22,1,1],'#31778a',wood,4);
  bar(-12,-53,24,17,4,'#ffe577',wood);oval(13,-22,3,3,'#ffdc50');
  bar(60,-164,25,56,2,'#a24d38',wood,4);
  bar(56,-165,33,12,2,'#e16b4a',wood,4);
  path('M-114 -88L-76 -157H75L114 -88Z','#ba3f30',wood,5);
  for(let i=0;i<4;i++)bar(-81-9*i,-158+i*17,162+i*18,14,5,'#e9573b');
  bar(-35,-155,70,67,3,'#fff2ca',wood,4);
  path('M-45 -143L0 -183L45 -143','#e74b35',wood,6);
  text('〒',0,-121,38,'#d03a30');
  bar(-2,-234,5,56,1,wood);
  path('M3 -232Q28 '+(-245+5*sin(t*3))+' 66 -232L50 -218L66 -204Q31 '+(-215+7*sin(t*3))+' 3 -204Z','#fc6247',wood,3);
  back();
}
function sign(id,x,y){
  at(x,y,1,-.055);
  bar(-5,-74,10,85,3,'#b3774d',wood,4);
  bar(-32,-114,64,62,15,'#faad54',wood,4);
  bar(-29,-115,58,57,14,'#ffedaa',wood,2);
  bar(-25,-111,50,49,10,'#2e5870');
  if(id==='s')star(0,-86,23,'#ffda48',5);
  if(id==='m')path('M11 -102A19 19 0 1 0 16 -77Q-9 -76 1 -103Z','#fff3c1');
  if(id==='l'){
    path('M-12 -71Q-23 -100 14 -104Q21 -69 -12 -71Z','#98ee88');
    path('M-16 -67L8 -95M-5 -79L-6 -91',null,'#3d8561',3)
  }
  back()
}
function flower(color,up){
  bar(-5,-91,10,78,4,'#75aa5a','#386051',3);
  for (let j of [-1,1]){
    c.save();c.scale(j,1);
    path('M2 -30Q8 -62 50 -60Q43 -27 2 -30Z','#70c857','#356751',4);
    path('M4 -33L34 -51',null,'#cbf384',3);back()
  }
  path('M-28 -31H28L20 1H-20Z','#db7042',wood,4);
  bar(-33,-33,66,12,4,'#ffa457',wood,3);
  at(0,-88-up*22,.93+.08*up,.05*sin(t*2));
  if(!color){
    path('M0 12Q-43 2 -25 -39L-13 -29L0 -48L15 -28L26 -38Q40 2 0 12','#ffedbe',wood,4);
    path('M0 12Q-32 5 -30 -14L-8 -6L0 -17L10 -5L30 -14Q32 6 0 12','#98ce5c','#395d50',3)
  }else{
    for(let i=0;i<8;i++){
      at(0,0,1,i*PI/4);
      oval(0,-33,18,28,color,wood,3);
      oval(-5,-48,5,8,'#ffffff65');back()
    }
    oval(0,0,24,24,'#ffcf40',wood,4);oval(-6,-7,11,7,'#fff39c');
    for(let i=0;i<9;i++)oval(16*sin(i*.7),16*cos(i*.7),2,2,'#b97228');
  }
  back()
}
function bell(color,jump){
  for(let side of [-1,1]){
    bar(side*50-6,-139,13,140,4,'#b66740',wood,4);
    bar(side*50-12,-24,24,22,3,'#ffbb54',wood)
  }
  bar(-68,-148,136,18,6,'#a4523d',wood,4);
  bar(-65,-147,130,5,2,'#ed9251');
  bar(-13,-158,26,28,6,'#ffb62f',wood,4);
  oval(0,-145,6,6,'#fff99c');
  at(0,-129,1,color?sin(t*3)*.1+sin(t*16)*jump*.34:0);
  bar(-6,0,12,22,5,'#cc6f40',wood,4);
  oval(0,83,12,13,'#ffb13c',wood,4);
  path('M-38 76Q-27 69 -28 42Q-27 14 0 14Q27 14 28 42Q27 69 38 76Z',color||'#ddbd80',wood,4);
  path('M-16 58Q-18 40 -9 29',null,'#fff9db',5);
  bar(-40,71,80,12,6,'#ffca58',wood,4);
  star(5,48,11,'#fff4b1');back()
}
function mill(color){
  path('M-30 0L-18 -108H18L30 0Z','#fff0c3',wood,4);
  bar(-10,-26,20,26,9,'#864339',wood);
  at(0,-100,1,color?t*2.1:.78+.025*sin(t));
  for(let i=0;i<4;i++){
    c.rotate(PI/2);
    path('M-3 0L-8 -74L22 -67L17 -22L4 -20L4 0Z',color||'#efe2b8',wood,4);
    path('M-6 -62L20 -56M-6 -34L17 -30',null,'#fffcea',5);
  }
  oval(0,0,15,15,'#fba339',wood,4);
  oval(-4,-4,6,6,'#fff484');back()
}
function obstacle(key,x,y){
  at(x,y,1);
  if(key==='w'){
    for(let i=0;i<3;i++){
      at(4*sin(t*1.7+i),8*i,1);
      path('M-68 19C-103 -7 -64 -47 -38 -35C-14 -90 56 -61 51 -27C95 -31 99 22 60 25Q0 43 -68 19Z',['#556587','#94aaca','#c2d6eb'][i],ink,3);
      back()
    }
    path('M-47 -4Q-39 -13 -29 -10M-20 -21Q6 -43 25 -25',null,'#edfbff',7);
  } else if(key==='a'){
    c.translate(0,36);
    glow(0,-25,100,'#ff812f');
    for(let i=-1;i<=1;i++){
      at(i*30,0,i?.7:1,.08*sin(9*t+i));
      path('M0 13C-51 4 -29 -49 -20 -60Q-16 -37 -9 -46Q5 -79 -3 -105Q24 -84 19 -44L33 -60Q50 2 0 13Z','#ff6338','#a23222',4);
      path('M0 6Q-25 -1 2 -58Q32 -7 0 6Z','#ffde55');
      back();
    }
  } else if(key==='c'){
    at(0,0,1,.06*sin(t*2));
    bar(-60,-29,120,57,24,'#57448d','#372961',4);
    for(let i of [-1,1])path('M'+(i*27-13)+' -3q13 13 26 0',null,'#fff6ce',5);
    text('Z',44,-48+4*sin(t*2),30,'#342a5f');text('Z',67,-71+5*sin(t*2),39,'#342a5f');
    back()
  }
  back()
}
function positions(state){
  const result={};
  const n=state.isles.length;
  state.isles.forEach((is,i)=>{
    const [x,y,w]=n===1?[960,447,580]:n===2?[[590,450,446],[1170,431,446]][i]:[[410,450,383],[873,426,383],[1332,453,383]][i];
    result[is.s]={x,y,w};
    const group=Object.keys(state.birds).filter(k=>state.birds[k].at===is.s);
    group.forEach((id,j)=>{
      const size=group.length===3?72:group.length===2?82:n===1?154:n===2?119:105;
      const [dx,dy]=group.length===3?[[-65,58],[-12,155],[-104,178]][j]:
             group.length===2?[[-66,66],[-57,179]][j]:[[-.127*w,.28*w]][j];
      result[id]={x:x+dx,y:y-dy,size}
    })
  });
  return result
}
function magic(key,x,y,col,p){
  if(p<0||p>1) return;
  at(x,y);
  c.globalAlpha=Math.min(1,6*p,6*(1-p));
  if(key==='a'){
    for(let i=0;i<20;i++){
      const d=(p*1.9+i*.131)%1;const xx=sin(i*52)*62-22*d;
      at(xx,-143+157*d,.5+sin(d*PI)*.6,.2);
      path('M0 -13Q-14 6 0 8Q13 5 0 -13','#63e5ff','#2272b2',2);
      oval(-2,1,2,4,'#fff');back()
    }
  }
  if(key==='w'){
    for(let i=0;i<4;i++){
      at(-126+((p+i*.22)%1)*176,-93+i*32,1,i%2?.05:-.05);
      path('M-70 2Q-10 -9 36 1C84 10 78 -36 48 -26Q36 -22 45 -14',null,'#47a8ac',9);
      path('M-70 2Q-10 -9 36 1C84 10 78 -36 48 -26Q36 -22 45 -14',null,'#e1fff6',5);back()
    }
  }
  if(key==='c'){
    for(let i=0;i<5;i++){
      const d=(p+i*.25)%1;
      at(sin(i*17)*66,-22-105*d,.65+.35*cos(i*3),.24*sin(i+7*p));
      oval(-8,0,12,9,col,wood,3);
      path('M2 0V-39Q29 -30 16 -15Q15 -25 2 -22',col,wood,4);
      back()
    }
  }
  if(key==='-')text('？',10,-100,54);
  back()
}
function pop(x,y,col,p){
  if(p<0||p>1) return;
  at(x,y);
  c.globalAlpha=1-p;
  oval(0,0,100*p,100*p,null,'#fff9bd',5*(1-p)+1);
  for(let i=0;i<26;i++){
    const a=i*4.58,d=(55+i%6*15)*Math.sqrt(p);
    star(sin(a)*d,cos(a)*d+50*p*p,7+i%5,i%3?col:'#fffdf0',i%3?4:5)
  }
  back()
}
function memory(a,x,y){
  at(x,y);
  oval(0,0,19,19,'#fff9dc',ink,2);
  if(a==='a')path('M0 -13Q-18 10 0 12Q18 10 0 -13','#55c5ff',ink,2);
  if(a==='w')path('M-12 -3H5C15 -3 10 -16 3 -9M-10 4H5C14 4 10 14 4 10',null,'#207d72',3);
  if(a==='c'){oval(-5,6,6,5,'#df5d61',wood,2);path('M0 5V-10L10 -6',null,wood,4)}
  if(!a)text('·',0,-1,27);
  back()
}
function stage(o){
  const {state,anim,level,demo,postTalk,postHappy,photo}=o,pos=positions(state);
  const officeHere=level===11&&!state.free;
  const a=anim, age=a?t-a.time:100, dur=a?.duration||.42;
  const dt=age-dur;
  let p=Math.min(1,Math.max(0,age/dur));p=p*p*(3-2*p);
  if(officeHere){
    Sky.island(c,130,490,280,4,t,147);
    office(130,490,.77);
  }
  Pals.draw(c,'post',state.isles.length===1?490:132,officeHere?235:demo?283:335, state.isles.length===1?157:113,t,1,postTalk?'talk':postHappy?'happy':'idle');
  for(const [i,is] of state.isles.entries()){
    const {x,y,w}=pos[is.s],dx=w*.21;
    Sky.island(c,x,y,w,state.sky??Stops[level].phase,t,10*level+i);
    if(level>=2&&!photo)sign(is.s,x-w*.38,y);
    const result=a?.results.find(q=>q.s===is.s);
    const show=result&&dt<.36?a.old.isles.find(q=>q.s===is.s):is;
    const jump=result&&dt>.36?Math.max(0,1-(dt-.36)*2):0;
    at(x+dx,y,w/388*(1+.09*jump));
    oval(0,-2,72,10,'#33453060');
    const color=palette[show.ink];
    if(color) glow(0,-83,126,color);
    if(is.d==='a')flower(color,color?1:0);
    if(is.d==='c')bell(color,jump);
    if(is.d==='w')mill(color);
    if(show.block)obstacle(show.block.slice(-1),0,-84);
    if(color)for(let j=0;j<6;j++)star(sin(j*27)*66,-35-((t*27+j*23)%140),3+2*sin(j+t*4));
    back();
    if(result){
      a.effects.filter(v=>v.s===is.s).forEach(effect=>magic(effect.a,x+dx,y-74,palette[effect.ids],(dt+.13)/.9));
      if(['hit','dye','clear'].includes(result.outcome)) pop(x+dx,y-85,result.outcome==='clear'?'#fff':palette[is.ink],(dt-.36)/.86)
    }
  }
  const oldPos=a&&p<1?positions(a.old):pos;
  const sorted=Object.keys(state.birds).sort((i,j)=>pos[i].y-pos[j].y);
  for(const id of sorted){
    const target=pos[id],src=oldPos[id];
    const x=src.x*(1-p)+target.x*p,travel=Math.abs(src.x-target.x)>110&&p<1;
    const y=src.y*(1-p)+target.y*p-(travel?sin(p*PI)*73:0);
    const size=src.size*(1-p)+target.size*p;
    const responding=a?.who.includes(id), effect=a?.effects.find(v=>v.ids.includes(id));
    let mood=postHappy?'happy':'idle';
    if(responding&&dt<1.38){
      if(travel)mood='fly';
      else if(effect&&dt<.56)mood={a:'rain',w:'blow',c:'sing','-':'confused'}[effect.a];
      else mood=a.absent||a.results.some(r=>r.s===state.birds[id].at&&r.outcome==='miss')?'confused':'happy';
      if(dt<.55) glow(x,y,size*.9);
    }
    if(a&&travel)for(let j=0;j<10;j++)star(x+(src.x-target.x)*.015*j,y+sin(j*5+t)*9,6-j*.54);
    const dir=travel&&src.x>target.x?-1:1;
    Pals.draw(c,kinds[id],x,y,size,t+id.charCodeAt(0),dir,mood);
    if(level>=9&&!photo)memory((a&&dt<.24?a.old:state).birds[id].last,x+.55*size,y-.64*size);
    if(state.focus.includes(id)&&!demo&&!postHappy&&!photo){
      at(x,y+size*.6+4*sin(t*4));
      path('M-10 10L0 0L10 10Z','#ffed81',wood,2.5);back()
    }
  }
  if(!demo&&state.done&&a&&dt>.34&&dt<1.8){
    const u=Math.min(1,(dt-.34)/.84),v=1-(1-u)**2;
    const start=state.isles.length===1?490:132;
    const x=start+v*(800-start),y=310+v*305-186*sin(u*PI);
    for(let j=1;j<=12;j++)star(x-j*10*(1-u),y-cos(u*PI+PI)*j*8-5*j,8-j*.58);
    envelope(x,y,.37+u*.7,-.4+.24*sin(t*8));
    pop(800,597,'#fff7a4',(dt-1.13)*1.6)
  }
}
function flight(end){
  const y=sin(t*1.4)*15;
  at(0,0);
  c.setLineDash([10,13]);path('M-30 575C220 369 233 655 555 490S861 153 892 322C923 519 542 417 853 254S1461 321 1628 45',null,'#fff9d5d9',5);back();
  if(!end){
    Sky.island(c,1385,640,385,0,t,228);
    office(1385,640,.94)
  }else{
    Sky.island(c,1160,617,680,4,t,228);
    office(1160,617,1.55)
  }
  envelope(123+sin(t)*15,520+12*sin(t*1.2),.68,-.28+sin(t*1.3)*.16);
  envelope(1484+sin(t)*13,150+y,.71,.4+sin(t*1.7)*.1);
  envelope(776+sin(t)*14,760+y,.96,.31+sin(t)*.13);
  if(!end){
    Pals.draw(c,'gold',1250,164-y,135,t,-1,'happy');
    Pals.draw(c,'blue',1424,301+y,126,t+1,-1,'fly');
    Pals.draw(c,'red',821,620-y,157,t+3,-1,'happy');
    Pals.draw(c,'post',1067,353+y,309,t,-1,'fly');
    envelope(971,463+y,1.06,.12+sin(t*2)*.05)
  } else {
    for(const [i,id] of ['red','gold','blue','post'].entries())
      Pals.draw(c,id,[874,1373,1013,1180][i],[406,405,253,182][i]+sin(t*1.8+i)*15,[153,152,130,170][i],t+i,i%2?-1:1,'happy')
  }
}
function frame(now,view){
  t=now;
  const title=view.mode==='title',end=view.mode==='end';
  c.lineCap=c.lineJoin='round';
  Sky.back(c,end?4:title?0:view.state.sky??Stops[view.level].phase,t,end?11:title?0:view.level);
  if(title||end)flight(end);else stage(view);
  for(let i=0;i<45;i++){
    const x=(i*281+19*t)%1650-25,y=(i*637+sin(t+i)*8)%850;
    if(i%3)star(x,y,1.2+1.4*(1+sin(t*2+i)),'#fffce2d4');
    else oval(x,y,2,2,'#fff')
  }
  if(view.postHappy||end){
    for(let i=0;i<44;i++){
      const u=(t*.24+i*.127)%1;
      at(1600*(i*.618%1)+sin(u*9+i)*49,910*u,1,t*2+i);
      bar(-6,-3,12,6,2,['#fffac0','#f46952','#ffcc52','#abe9ff'][i%4]);back()
    }
  }
}
// プレイヤーが選んだ配色・配置を、そのまま一枚の絵にする。
function postcard(state){
  at(0,0);
  Sky.back(c,state.sky,t,11);
  c.translate(0,119);
  stage({state,level:11,photo:true,postHappy:true});
  back();
  envelope(208,321,.61,-.26);
  envelope(1202,684,.73,.28);
  at(0,0);
  c.strokeStyle='#fff9e9';c.lineWidth=92;c.strokeRect(0,0,1600,900);
  c.setLineDash([34,48]);c.lineWidth=10;c.strokeStyle='#ca4938';c.strokeRect(22,22,1556,856);
  c.lineDashOffset=41;c.strokeStyle='#357499';c.strokeRect(22,22,1556,856);
  back();
  at(330,149,1,-.062);
  bar(-248,-51,496,102,12,'#fff8dfed');
  text('구름 위의 말 편지',0,-4,49,'#1a4964');
  back();
  at(1434,181,1,.21);
  oval(0,0,88,88,'#fff4d8','#be4938',5);
  oval(0,0,78,78,null,'#be4938',2);
  text('하 늘 날 기',0,-46,19,'#be4938');
  text('〒',0,-3,60,'#be4938');
  text('우 체 국',0,42,20,'#be4938');
  back();
  return c.canvas.toDataURL('image/png');
}
return {frame,positions,palette,postcard};
})();
