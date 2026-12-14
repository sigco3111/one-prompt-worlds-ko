// ファインダーの外に操作部を寄せ、写真には海だけを焼き付ける。
'use strict';
const UI=(()=>{
 const c=ctx,{sin,cos,PI}=Math;
 const white='#fffdf2',paper='#fff2ce',teal='#05374b',deep='#032b42',blue='#07536a',muted='#acd8dc',lime='#9effc2',gold='#ffcf54',red='#f55e3c';
 const jp='"Malgun Gothic","Noto Sans KR","NanumGothic",sans-serif',round='"Noto Sans KR","Malgun Gothic","NanumGothic",sans-serif',en='"Arial Rounded MT Bold","Arial",sans-serif';
 const two=n=>String(n).padStart(2,'0');
 function grad(y,h,...colors){const p=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>p.addColorStop(i/(colors.length-1),v));return p}
 function fill(f,s,l=1){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
 function box(x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);fill(f,s,l)}
 function dot(x,y,r,f,s,l){c.beginPath();c.arc(x,y,r,0,PI*2);fill(f,s,l)}
 function path(d,f,s,l){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}}
 function line(x,y,u,v,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);fill(null,col,w)}
 function txt(v,x,y,size,color=white,align='left',max=1250,font=jp,weight=700,edge,stroke=4){
    c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';
    if(edge){c.lineWidth=stroke;c.strokeStyle=edge;c.strokeText(v,x,y,max)}
    c.fillStyle=color;c.fillText(v,x,y,max);
 }
 const mid=(v,x,y,size,col,max,font)=>txt(v,x,y,size,col,'center',max,font);
 function track(v,x,y,size,color=white,gap=3){
    c.font='bold '+size+'px '+en;
    let u=x-(c.measureText(v).width+(v.length-1)*gap)/2;
    for(const h of v){txt(h,u,y,size,color,'left',80,en);u+=c.measureText(h).width+gap}
 }
 function wrap(v,x,y,size,w,color=teal,center=false,lineHeight=1.55){
    let row='',j=0;c.font='700 '+size+'px '+jp;
    const emit=()=>{txt(row,x,y+j++*size*lineHeight,size,color,center?'center':'left',w+8);row='';};
    for(const word of v.split(/\s+/)){
      if(row&&c.measureText(row+' '+word).width>w)emit();
      row+=(row?' ':'')+word;
    }
    if(row)emit();
 }
 function hit(x,y,w,h,action){
    const b={x,y,w,h,action};g.buttons.push(b);const m=g.mouse;
    return m.x>=x&&m.x<x+w&&m.y>=y&&m.y<y+h;
 }
 function icon(id,x,y,size,color=white){
   c.save();c.translate(x,y);c.scale(size/24,size/24);
   if(id==='mute'||id==='sound'){
      path('M-10 -4H-6L0 -9V9L-6 4H-10Z',color);
      path(id==='mute'?'M4 -4L11 4M4 4L11 -4':'M4 -4Q8 0 4 4M7 -8Q15 0 7 8',null,color,2.2)
   }
   if(id==='menu')path('M-9 -6H9M-9 0H9M-9 6H9',null,color,2.6);
   if(id==='close')path('M-7 -7L7 7M-7 7L7 -7',null,color,2.6);
   if(id==='next')path('M-4 -7L4 0L-4 7',null,color,3);
   if(id==='back')path('M4 -7L-4 0L4 7',null,color,3);
   if(id==='album'){
     path('M0 9Q-4 6 -10 7V-8Q-6 -9 0 -6Q4 -9 10 -8V7Q5 6 0 9V-6',null,color,2);
     path('M-7 -4L-3 -3M3 -3L7 -4',null,color,1.2)
   }
   if(id==='bell')path('M-10 6Q-6 3 -7 0Q-8 -7 0 -7Q7 -7 7 0Q6 4 10 6ZM0 -7V-10M-2 9Q0 11 2 9',null,color,2.1);
   if(id==='camera'){
     path('M-11 -6H-5L-3 -9H3L5 -6H11V8H-11Z',null,color,2.2);dot(0,1,4,null,color,2);dot(8,-3,1,color)
   }
   if(id==='check')path('M-8 0L-2 6L9 -7',null,color,3);
   if(id==='sonar'){dot(0,0,9,null,color,1.7);dot(0,0,4,null,color,1.5);path('M0 0L6 -9M-12 0H-8M12 0H8M0 -12V-8M0 12V8',null,color,2)}
   if(id==='save')path('M0 -10V3L-5 -2M0 3L5 -2M-9 4V9H9V4',null,color,2.4);
   if(id==='play')path('M-6 -9L8 0L-6 9Z',color);
   if(id==='star'){
     c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?5.5:11;c.lineTo(sin(a)*r,-cos(a)*r)}
     c.closePath();fill(color,color,1.5)
   }
   c.restore()
 }
 function pill(x,y,w,h,text,fn,active=true,pic='',font=19){
    const on=hit(x,y,w,h,fn);y-=on?2:0;
    const fg=active?deep:white;
    box(x,y+4,w,h,h/2,active?'#bd622d':'#052438');
    box(x,y,w,h,h/2,active?grad(y,h,on?'#fffed1':'#ffe88a',on?'#ffe668':'#ffbb38'):on?'#13728a':'#073c53',active?paper:'#8ed7d8',2);
    if(pic)icon(pic,x+h*.6,y+h/2,h*.46,fg);
    mid(text,x+w*.5+(pic?h*.21:0),y+h*.5-1,font,fg,w-(pic?h+9:18))
 }
 function tool(x,y,id,fn,w=46){
    const on=hit(x-w/2,y-w/2,w,w,fn);
    dot(x,y+2,w*.5,'#041c32a1');dot(x,y,w*.5,on?blue:deep+'eb',on?white:'#99d7db',1.6);
    icon(id,x,y,w*.53,on?gold:white)
 }
 function bubble(x,y,r){
    dot(x,y,r,'#d9ffff12','#c0ffff82',Math.max(1,r*.048));
    c.beginPath();c.arc(x,y,r*.81,3.7,4.58);fill(null,'#ffe',r*.12);dot(x+r*.43,y+r*.51,r*.105,'#caffff')
 }
 function sparkle(x,y,r,co=white){Art.shine(c,x,y,r,co)}
 function logo(){
    c.save();c.translate(365,313);c.rotate(-.052);
    function letters(v,sz,y,delta,paint){
      let i=0;
      for(const char of v){
        c.save();c.translate((i-v.length*.5+.5)*delta,y+[0,-8,1,-2][i]);
        c.rotate([-.07,.033,-.037,.092][i]);
        txt(char,0,11,sz,'#042c46','center',185,round,900,'#042c46',19);
        txt(char,0,5,sz,paint[1],'center',185,round,900,paint[1],3);
        txt(char,0,0,sz,paint[0],'center',185,round,900,paint[0],1.4);
        c.restore();i++;
      }
    }
    mid("잠수 고양이 미로의",0,-164,26,white,400,round);
    path('M-135 -164Q-159 -172 -176 -172M-135 -154L-165 -151M135 -164Q159 -172 176 -172M135 -154L165 -151',null,gold,4);
    letters("바다빛",134,-69,126,[grad(-65,132,'#ffffff','#fff9da'),'#58d3db']);
    letters("사진관",140,76,136,[grad(-53,123,'#fff8a2','#ffb72e'),'#f4792b']);
    sparkle(-256,54,21);sparkle(-226,83,9,gold);sparkle(243,23,23);sparkle(222,45,10);
    c.restore();
 }
 function title(){
    const t=g.t;
    Reef.draw(c,0,900+28*sin(t*.09),206+12*cos(t*.15),t);
    Art.halo(c,318,357,533,'#004871eb');
    for(let i=0;i<25;i++){
      let x=55+((i*643.7)%1090)+sin(t*.53+i*2)*14;
      bubble(x,790-((i*37.64+t*(22+i%8))%850),i%7===2?15+i%16:4+i%8)
    }
    for(let i=0;i<6;i++){
      let x=1232-i*78+sin(t*.85+i)*22,y=145+sin(i*1.4+t*.4)*41;
      Art.fish(c,0,2,x,y,44+i%3*9,t+i,-1)
    }
    const dy=sin(t*1.7)*12;
    Art.cat(c,905,267+dy,1.26,t);
    for(let i=0;i<8;i++)bubble(747+sin(i+t*.9)*32,232-((t*43+i*37)%288),6+i*1.65);
    Art.fish(c,0,0,675+18*cos(t),443+19*sin(t*2),146,t,1,0,0,-.16);
    Art.fish(c,0,0,624+13*cos(t),528+10*sin(t*2+2),95,t+.7,1,0,0,-.24);
    Art.fish(c,0,0,865+26*cos(t*.7),616+19*sin(t*1.5),121,t+.4,-1,0,0,.19);
    Art.fish(c,0,1,1170+14*cos(t*.7),507+19*sin(t*1.6),132,t,-1,.84);
    Reef.front(c,0,900,206,t);
    for(const [x,y,r] of [[725,328,15],[698,347,8],[1100,224,22],[1127,195,11],[796,545,17],[538,94,11]])sparkle(x,y,r*(.8+.2*sin(t*4+x)));
    logo();
    const n=g.record.progress;
    if(n===35){
      pill(198,508,340,68,"사진첩 열기",album,true,'album',25);
      pill(232,595,274,46,"다시 잠수하기",()=>start(0,true),false,'play')
    }else{
      pill(198,508,340,68,n?"이어서 하기":"바다로 들어가기",()=>start(),true,'camera',27);
      if(n)pill(232,595,274,46,"사진첩 · "+n+' / 35',album,false,'album');
      else txt("종과 카메라를 들고 바다의 노래를 찾아서.",368,616,19,white,'center',440,jp,700,deep,4);
    }
    tool(1230,48,g.record.muted?'mute':'sound',sound);
    if(n===35)pill(1028,27,151,41,"결말 보기",victory,false,'',16);
    txt('ONE PROMPT WORLDS    /    39',32,687,13,'#d7ffff','left',355,en,700,deep,3);
    txt('GPT-6.3 Astra',1248,687,13,'#d7ffff','right',254,en,700,deep,3)
 }
 function drawSea(water){
    const cam=g.cam,x=cam.x,y=cam.y,s=g.sea,t=s.t;
    Reef.draw(water,s.z,x,y,t);
    const sh=s.shell;
    const wild=!g.studio||!g.hideWild;
    if(wild)Art.shell(water,sh.x-x,sh.y-y,1.09,sh.lit,t);
    if(wild)for(const p of s.sites){
       const u=p.x-x,v=p.y-y;
       if(u< -90||u>1380||v< -90||v>840)continue;
       Art.halo(water,u,v,83,'#ffe67883');
       water.save();
       for(let i=0;i<12;i++){
         water.beginPath();water.ellipse(u+sin(i*2.7)*45,v+cos(i)*10,7+i%5,5,0,0,PI*2);
         water.fillStyle=i%2?'#fff296':'#ffb761';water.fill();
         Art.shine(water,u+sin(i*3.7)*49,v-((i*15+t*19)%85),7+sin(i+t*3)*5,'#fffecd')
       }
       water.restore();
    }
    // 主役を手前に、群れをその後ろに。砂から現れる顔が隠れない順番。
    const lead=s.task.need.slice(0,6).findLastIndex(v=>v>0);
    const layer=f=>f.k===lead?3:s.task.need[f.k]?2:f.k===0?0:1;
    if(wild)for(const f of s.fish.slice().sort((a,b)=>layer(a)-layer(b))){
      if(!f.show||Math.abs(f.x-x-640)>640+f.w*.6||Math.abs(f.y-y-360)>365+f.h*.6)continue;
      const tilt=clip(f.vy/(Math.abs(f.vx)+60)*.38,-.28,.28)*f.face;
      Art.fish(water,s.z,f.k,f.x-x,f.y-y,f.w*(.1+.9*f.awake),t+f.seed,f.face,f.pose,f.turn,tilt)
    }
    for(const f of s.echoes){
      const u=f.x-x,v=f.y-y;
      Art.halo(water,u,v,Math.max(73,f.w*.89),'#ffe89097');
      Art.fish(water,f.z,f.type,u,v,f.w*f.awake,t+f.seed,f.face,1);
      for(let j=0;j<5;j++){
        const a=t+j*1.2566;
        Art.shine(water,u+cos(a)*f.w*.6,v+sin(a)*f.h*.62,6+3*sin(a*3),'#fffdb9');
      }
    }
    Reef.front(water,s.z,x,y,t);
 }
 function wake(){
    const {cam,sea}=g,b=sea.bell;
    for(const p of g.particles){
      let x=p.x-cam.x+cos(p.angle)*p.r*(1-p.life),y=p.y-cam.y+sin(p.angle)*p.r*(1-p.life)-54*(1-p.life);
      sparkle(x,y,p.life*14,'#ffffab');
    }
    if(b){
      const x=b.x-cam.x,y=b.y-cam.y,t=b.age;
      for(let i=0;i<3;i++){
        const a=(t-i*.12)/1.12;
        if(a<0||a>=1)continue;
        c.globalAlpha=(1-a)*.89;dot(x,y,448*a,null,i===1?gold:white,3-i*.7)
      }
      c.globalAlpha=clip(1-t/2,.21,1);dot(x,y,24+2*sin(t*7),teal,gold,2);icon('bell',x,y,28,gold);
      c.globalAlpha=1;
    }
 }
 function viewfinder(){
    const a=g.aim,s=g.sea,t=s.task,w=a.w,h=a.h;
    const x=Math.round(a.x-g.cam.x),y=Math.round(a.y-g.cam.y),l=x-w/2,r=x+w/2,u=y-h/2,b=y+h/2;
    const co=a.ok?lime:white;
    c.beginPath();c.rect(0,0,1280,720);c.roundRect(l,u,w,h,10);c.fillStyle='#031f3a27';c.fill('evenodd');
    box(l,u,w,h,10,null,'#ecfffe88',1.4);
    for(let dx of [-1,1])for(let dy of [-1,1]){
      c.save();c.translate(x+dx*w*.5,y+dy*h*.5);c.scale(dx,dy);
      path('M-31 0H-9Q0 0 0 -9V-31',null,'#02253999',8);
      path('M-31 0H-9Q0 0 0 -9V-31',null,co,4);c.restore()
    }
    dot(x,y,5,null,'#f1ffffb0',1.6);
    for(const f of a.inside)if(t.need[f.k]){
      const fx=f.x-g.cam.x,fy=f.y-g.cam.y-f.h*.51;
      dot(fx,fy,5,co,deep,1.5)
    }
    let label=a.ok?"왼쪽 클릭으로 촬영":!a.lensOK?"렌즈를 「"+["광각","표준","망원"][t.zoom]+"」으로":!s.z&&s.q===1&&!s.rang?"오른쪽 클릭으로 종 울리기":!a.poseOK&&a.counts[1]?"가까이에서 종 울리기":'';
    if(g.placing){
      label="왼쪽 클릭으로 여기에 부르기";
      Art.fish(c,t.echo.sea,t.echo.k,g.mouse.x,g.mouse.y,70,g.t,1,1);
    }
    if(label){
      c.font='700 16px '+jp;
      const length=Math.min(388,Math.ceil(c.measureText(label).width)+48),p=clip(x,505+length/2,897-length/2),v=u>230?u-23:48;
      box(p-length/2,v-17,length,34,17,a.ok?lime:deep,a.ok?deep:gold,1.7);
      icon(a.ok?'camera':!a.lensOK?'sonar':'bell',p-length/2+22,v,19,a.ok?deep:gold);
      mid(label,p+13,v,16,a.ok?deep:gold,length-41)
    }
 }
 function targetHelp(){
    if(g.aim.ok||g.placing)return;
    const s=g.sea,tar=s.target(),x=tar.x-g.cam.x,y=tar.y-g.cam.y;
    const far=x<70||x>1210||y<93||y>602;
    const first=s.z===0&&g.q<2;
    if(far&&!first){
      const dx=x-640,dy=y-360,d=Math.min(514/Math.abs(dx),215/Math.abs(dy)),u=640+dx*d,v=360+dy*d;
      c.save();c.translate(u,v);c.rotate(Math.atan2(dy,dx));c.translate(sin(g.t*4)*4,0);
      path('M14 0L-11 -14L-6 0L-11 14Z',gold,deep,3);c.restore();
      if((s.z===0&&g.q===2&&g.moving<1)||g.hint>0){
        txt("여기서 이동 · WASD / 방향키",clip(u,180,1100),v+35,17,white,'center',320,jp,700,deep,5)
      }
    }else if(g.hint>0){
      const r=Math.max(68,(tar.w||120)*.52);
      dot(x,y,r+sin(g.t*4)*7,null,gold,2);
      txt(s.task.need[4]&&!s.fish[1].show?"소라":names[g.z][tar.k],x,y-r-22,17,gold,'center',215,jp,700,deep,5)
    }
 }
 function chart(){
    const x=22,y=596,w=268,h=101,cam=g.cam;
    const on=hit(x,y,w,h,()=>aimAt((g.mouse.x-x)/w*3840,(g.mouse.y-y)/h*1440));
    box(x,y,w,h,14,deep+'dd',on?gold:'#98dbdc',1.6);
    c.save();c.beginPath();c.roundRect(x,y,w,h,14);c.clip();
    function m(p){return [x+w*p.x/3840,y+h*p.y/1440]}
    for(let i=1;i<6;i++){
      line(x+w/6*i,y,x+w/6*i,y+h,'#d1ffff1c',1);
      if(i<3)line(x,y+h/3*i,x+w,y+h/3*i,'#d1ffff1c',1);
    }
    for(let f of g.sea.fish)if(f.show){const [a,b]=m(f);dot(a,b,f.k?2.5:1.6,'#87fbf6aa')}
    const [a,b]=m(cam);
    box(a+1,b+1,w/3-2,h/2-2,5,'#54e7f731',white,1.9);
    if(!g.studio){
      const [tx,ty]=m(g.sea.target());
      dot(tx,ty,8+sin(g.t*4)*2,null,gold,1.6);dot(tx,ty,4,gold,deep,1.2);
    }
    c.restore();
    txt(on||g.studio?"해도를 클릭해 이동":"해도 · 금빛 고리가 표지",x+6,y-18,15,on?gold:white,'left',265,jp,700,deep,4)
 }
 function studioBar(){
    const z=g.catalog,limit=Math.floor(g.record.progress/7);
    box(21,19,451,166,20,deep+'ec','#a9e3dd',1.6);
    const step=j=>()=>{g.catalog=(z+j+limit)%limit;Music.play('page')};
    txt("자유 촬영",43,49,22,gold);
    if(limit>1){tool(187,49,'back',step(-1),34);tool(440,49,'next',step(1),34)}
    mid(zones[z]+" 친구",311,49,19,white,198);
    let label="친구를 고른 뒤 원하는 곳을 클릭. 최대 12마리.";
    for(let k=0;k<6;k++){
      const x=34+k*72,over=hit(x,76,66,65,()=>chooseFish(z,k));
      if(over)label=names[z][k]+" 부르기";
      const picked=g.placing&&g.sea.task.echo.sea===z&&g.sea.task.echo.k===k;
      box(x,76,66,65,12,over||picked?'#268088':blue,picked?gold:'#619797',picked?3:1.2);
      Art.fish(c,z,k,x+33,108,62,g.t,1,1);
    }
    mid(g.placing?g.sea.task.echo.name+" 배치 · Esc로 취소":label,246,162,16,paper,418);
    pill(306,585,151,46,g.hideWild?"물고기 떼 복원":"배경만 남기기",()=>{g.hideWild=!g.hideWild},false,'',16);
    pill(306,648,151,46,"한 마리 되돌리기 · Z",()=>g.sea.echoes.pop(),false,'',16)
 }
 function hud(){
    const s=g.sea,t=s.task,a=g.aim;
    if(g.studio)studioBar();
    else{
    box(21,19,451,122,19,deep+'ee','#b1e9e1',1.6);
    const main=t.need.slice(0,6).findLastIndex(v=>v>0);
    dot(81,80,46,'#09617a','#599da4',1.4);
    Art.fish(c,s.z,main,81,80,82,g.t,1,t.pose?1:0);
    txt(zones[s.z]+" · "+(s.q+1)+' / 7',144,43,16,gold);
    txt(t.title,144,73,22,white,'left',310);
    const count=t.need.filter(Boolean).length;
    let x=143;
    t.need.forEach((n,k)=>{
      if(!n)return;
      const yes=a.counts[k]>=n&&(!t.pose||k!==1||a.poseOK);
      const w=count>1?Math.min(95,Math.floor(306/count)-6):Math.min(285,names[s.z][k].length*17+80);
      box(x,96,w,31,9,yes?'#1b856f':'#175469');
      if(count>1)Art.fish(c,k===6?t.echo.sea:s.z,k===6?t.echo.k:k,x+22,111,30,g.t,1,t.pose?1:0);
      else txt(names[s.z][k],x+10,111,15,white);
      txt(Math.min(n,a.counts[k])+' / '+n,x+w-10,112,16,yes?lime:white,'right',47,en);x+=w+7
    });
    c.font='700 17px '+jp;
    const len=Math.min(655,c.measureText(t.hint).width+33);
    box(22,150,len,39,13,deep+'e5');txt(t.hint,37,169,17,white,'left',len-29);
    if(a.ok){
       box(310,28,149,28,14,'#001c30');
       icon('star',326,42,14,a.center<.115?gold:'#66808c');
       txt("중앙",339,42,13,a.center<.115?gold:muted);
       icon('star',382,42,14,a.clean?gold:'#66808c');
       txt("잘림 없음",395,42,13,a.clean?gold:muted);
    }
    }
    pill(917,23,206,44,"사진첩 · "+g.record.progress+' / 35',album,false,'album',17);
    tool(1162,46,g.record.muted?'mute':'sound',sound);
    tool(1226,46,'menu',()=>openPanel('menu'));
    chart();
    const hx=306;
    if(!g.studio&&t.echo){
      const e=t.echo;
      const over=hit(305,586,153,111,()=>{g.placing=!g.placing;Music.play('page')});
      box(306,588,151,109,16,g.placing||over?blue:deep+'f5',gold,2);
      const im=g.images[e.index];
      box(320,598,53,40,4,white);
      still(im,323,601,47,32);
      Art.fish(c,e.sea,e.k,414,619,51,g.t,1,1);
      mid(g.placing?"배치 취소":"사진에서 부르기 · Q",382,654,16,gold,142);
      mid(e.name,382,680,15,white,138)
    }else if(!g.studio)pill(hx,648,147,46,g.hint>0?"안내 중":"찾기 · H",hint,g.hint>0,'sonar',17);
    box(474,636,337,61,30,deep+'ee','#bcf3ee',1.5);
    for(let i=0;i<3;i++){
      const x=483+i*107,on=hit(x,644,104,45,()=>zoom(i-g.zoom));
      if(i===g.zoom||on)box(x,644,104,45,24,i===g.zoom?gold:blue);
      mid(["1 광각","2 표준","3 망원"][i],x+52,666,18,i===g.zoom?teal:white)
    }
    txt("휠로 렌즈 바꾸기",642,618,15,white,'center',300,jp,700,deep,4);
    box(835,623,422,74,17,deep+'df');
    icon('camera',862,646,23,gold);txt("왼쪽 클릭 · 촬영",884,646,17);
    icon('bell',1053,646,23,gold);txt("오른쪽 클릭 · 종 울리기",1075,646,17);
    txt("이동 · WASD / 방향키 / 드래그",859,675,16,muted);
    if(g.noteTime>0){
      let w=Math.min(820,g.toast.length*19+48);
      box(640-w/2,521,w,44,22,'#512934ed','#ffb78e',2);mid(g.toast,640,543,18,white,w-18)
    }
 }
 function sheet(x,y,w,h){
    box(x+2,y+11,w,h,28,'#011a2e9c');box(x,y+5,w,h,28,'#be9252');
    box(x,y,w,h,28,grad(y,h,white,'#ffecc2'),paper,3);
    box(x+10,y+10,w-20,h-20,21,null,'#dca561aa',1.5)
 }
 function still(im,x,y,w,h){
    if(im&&im.complete!==false&&im.width)c.drawImage(im,x,y,w,h);
    else{box(x,y,w,h,2,'#b3d3cf');icon('camera',x+w/2,y+h/2,48,'#527d82')}
 }
 function polaroid(im,x,y,w,angle=0){
   const h=w*2/3;
   c.save();c.translate(x+w/2,y+h/2);c.rotate(angle);
   box(-w/2-14,-h/2-10,w+36,h+51,5,'#53341035');
   box(-w/2-17,-h/2-17,w+34,h+49,5,'#ffffff','#ead9bd',1.2);
   still(im,-w/2,-h/2,w,h);
   c.restore()
 }
 function rating(x,y,n,sz=21){
    for(let i=0;i<3;i++)icon('star',x+(i-1)*sz*1.12,y,sz,i<n?'#f7a21a':'#cdbfa4')
 }
 function result(){
   const {z,q,age,card}=g,t=quests[z][q],n=z*7+q;
   const big=q===6;
   c.save();c.translate(0,Math.max(0,.31-age)**3*800);
   sheet(79,98,1122,518);
   polaroid(card.photo,134,166,552,-.037);
   box(331,134,134,34,3,'#ffc954ad');
   Art.cat(c,1106,159,.56,g.t,true);
   track('PHOTO   '+two(n+1)+'   /   35',861,167,15,blue,2);
   txt(big?"바다의 주인을 만났다!":"촬영 성공!",747,218,big?32:36,teal,'left',300,round);
   txt(t.title,748,268,22,blue,'left',404);
   for(let i=0;i<3;i++){
     const on=i===0||i===1&&card.center<.115||i===2&&card.clean;
     const k=clip((age-.14-.085*i)*6,.03,1);
     icon('star',762,314+i*32,(21+sin(k*PI)*10)*k,on?'#f5a31b':'#cabfab');
     txt(["촬영 목표 달성","주인공을 중앙에","프레임에 잘린 물고기 없음"][i],787,315+i*32,17,on?teal:'#817564');
   }
   wrap(t.text,748,426,18,405,teal,false,1.54);
   const btn=big?(z===4?"바다의 노래 듣기":zones[z+1]+" 탐험하기"):"다음 사진 찍기";
   pill(744,518,321,60,btn,advance,true,'next',21);
   tool(1111,548,'save',()=>download(n,card.photo),51);
   if(card.repeat&&!card.kept){
     pill(235,558,320,40,"이 사진으로 바꾸기",()=>{keepPhoto();Music.play('page')},false,'album',16);
   }else txt(card.repeat?"사진첩의 사진을 바꿨어!":big?"이 바다의 「자유 촬영」 사진이 사진첩에 추가됐어!":"클릭 또는 Enter로 계속",398,582,16,blue,'center',478);
   c.restore();
 }
 function print(){
    sheet(80,88,1120,545);
    polaroid(g.card.photo,134,153,596,-.028);
    track('FREE   PHOTO',950,164,16,blue);
    mid(zones[g.z],950,219,29,teal,341,round);
    mid(g.card.kept?"사진첩에 붙였어":"바다마다 마음에 드는 사진 한 장을 남길 수 있어",950,281,17,blue,341);
    pill(799,331,306,57,g.card.kept?"사진첩 보기":g.images[35+g.z]?"마음에 드는 사진 바꾸기":"사진첩에 붙이기",()=>{
      if(g.card.kept){mode('play');album()}else{keepPhoto();Music.play('page')}
    },true,'album');
    pill(799,411,306,57,"사진 저장",()=>download(35+g.z,g.card.photo),false,'save');
    pill(799,491,306,57,"촬영으로 돌아가기",()=>mode('play'),false,'camera')
 }
 function menu(){
    sheet(292,60,696,598);
    mid("잠수 메뉴",640,121,31,teal,420,round);
    tool(931,115,'close',pop);
    const rows=[
      ["왼쪽 클릭","프레임이 초록색이면 촬영. 몸 전체를 담아 보자."],
      ["오른쪽 클릭 / 스페이스","커서 위치에서 종을 울려. 물고기마다 반응이 달라."],
      ["이동","WASD / 방향키 / 드래그. 해도를 클릭해도 이동해."],
      ["휠 / 1·2·3","광각 / 표준 / 망원. 큰 물고기나 물고기 떼에는 광각."],
      ["H / B / M","표지 표시 / 사진첩 / 소리 전환. Esc로 돌아가기."]
    ];
    for(let i=0;i<rows.length;i++){
      const y=186+i*48;txt(rows[i][0],337,y,16,blue,'left',156);txt(rows[i][1],507,y,16,teal,'left',443);line(335,y+22,947,y+22,'#cda87088',1)
    }
    mid("사진을 찍을 때마다 자동 저장해. 별은 최고 기록을 남겨.",640,441,16,blue,600);
    pill(350,482,276,56,"촬영으로 돌아가기",pop,true,'camera');
    pill(650,482,276,56,"사진첩",album,false,'album');
    pill(350,563,276,52,g.record.muted?"소리 켜기":"음소거",sound,false,g.record.muted?'mute':'sound');
    pill(650,563,276,52,"제목 화면으로",toTitle,false,'back')
 }
 function book(){
    const z=g.album,n=g.record.progress;
    sheet(47,36,1186,640);
    txt("미로의 사진첩",99,97,33,teal,'left',362,round);
    txt(n+" / 35장 · 별 "+g.record.stars.reduce((v,k)=>v+(k||0),0)+' / 105',370,101,18,blue);
    mid("사진을 선택하면 확대·저장·다시 촬영할 수 있어",923,101,17,teal,405);
    tool(1174,95,'close',pop);
    for(let i=0;i<5;i++){
      const x=89+i*221;
      const on=hit(x,143,216,47,()=>{g.album=i;Music.play('page')});
      box(x,143,214,47,13,i===z?blue:on?gold:'#ead6af');
      mid(two(i+1)+" · "+(i*7<=n?zones[i]:"???"),x+107,167,18,i===z?white:teal,193)
    }
    for(let i=0;i<7;i++){
      const idx=z*7+i,x=90+(i%4)*279,y=214+Math.floor(i/4)*215;
      const on=idx<=n&&hit(x,y,258,200,()=>{
        if(idx===n){start();return}
        showPhoto(idx)
      });
      box(x+2,y+4,258,200,9,'#81592d36');
      box(x,y,258,200,9,on?'#ffe28a':white,on?'#f39823':'#ecd6af',2);
      if(idx<n){
         still(g.images[idx],x+9,y+8,240,160);
         txt('No. '+two(idx+1),x+17,y+184,14,teal,'left',90,en);
         rating(x+203,y+184,g.record.stars[idx],18)
      }else{
         box(x+9,y+8,240,160,3,idx===n?blue:'#e3e6d8');
         if(idx===n){
            Art.fish(c,z,quests[z][i].need.slice(0,6).findLastIndex(v=>v>0),x+129,y+74,100,g.t,1,1);
            mid("찍으러 가기",x+129,y+145,17,gold)
         }else icon('camera',x+129,y+88,43,'#b9c6ba');
         mid('No. '+two(idx+1),x+129,y+184,14,blue,180,en)
      }
    }
    if(n>=(z+1)*7){
      const im=g.images[35+z];
      if(im){
        still(im,938,432,239,159);
        if(hit(938,432,239,159,()=>download(35+z)))tool(1148,459,'save',()=>download(35+z),40)
      }else{
        Art.cat(c,1060,488,.36,g.t,true);
        mid(Tide.chapters[z],1059,557,19,teal,220,round)
      }
      pill(941,584,233,43,"자유 촬영으로",()=>studio(z),true,'camera',18)
    }else{
      Art.cat(c,1060,499,.43,g.t,true);
      mid(z*7<=n?Tide.chapters[z]:"아직 만나지 못한 바다",1059,585,20,teal,220,round);
      mid(clip(n-z*7,0,7)+" / 7장",1060,613,16,blue)
    }
 }
 function photo(){
    const i=g.view,z=Math.floor(i/7),q=i%7;
    sheet(93,70,1094,580);
    tool(1132,119,'close',pop);
    polaroid(g.images[i],149,150,615,-.015);
    txt(zones[z]+" · "+two(i+1)+' / 35',823,184,18,blue);
    txt(quests[z][q].title,822,228,24,teal,'left',309);
    rating(864,274,g.record.stars[i],28);
    txt("최고 기록",924,274,15,blue);
    wrap(quests[z][q].text,823,331,18,298,teal);
    pill(818,447,288,57,"다시 찍기",()=>start(i,true),true,'camera');
    pill(818,529,288,51,"사진 저장",()=>download(i),false,'save');
    if(i>0)tool(48,355,'back',()=>{g.view--;g.album=Math.floor(g.view/7);Music.play('page')});
    if(i<g.record.progress-1)tool(1232,355,'next',()=>{g.view++;g.album=Math.floor(g.view/7);Music.play('page')})
 }
 function ending(){
    const t=g.age,dy=sin(t*1.1);
    Reef.draw(c,4,1310,211,t);
    Art.halo(c,784,186,593,'#87ffff97');
    Art.fish(c,4,5,892+sin(t*.32)*57,255+dy*26,596,t,-1);
    for(let i=0;i<19;i++){
      const a=i*2.4;Art.fish(c,4,0,743+sin(a+t*.26)*478,317+cos(a+t*.26)*162,42+i%4*8,t+i,-Math.sign(cos(a+t*.26)))
    }
    Reef.front(c,4,1300,211,t);
    box(0,0,1280,720,0,grad(0,720,'#0118393a','#01173928','#031c38ee'));
    Art.halo(c,320,253,414,'#042140ee');
    track('F I N',311,97,18,gold,7);
    txt("바다의 노래를 찍은 날",314,169,45,white,'center',540,round,700,deep,6);
    const lines=["그 목소리는 작은 물고기도, 내 종소리도,","모두의 소리를 기억하고 있었어.","내일은 사진관 창문을 열어야지.","바다를 모르는 마을 고양이들도 볼 수 있게."];
    lines.forEach((s,i)=>txt(s,316,244+i*38,21,paper,'center',513,jp,700,deep,4));
    // プレイヤーの旅そのものが最後の展示になる。
    for(let i=0;i<8;i++){
      let n=(i+Math.floor(t/4)*8)%35;
      polaroid(g.images[n],34+i*155,457+sin(i*4)*8,126,sin(i*.71)*.08)
    }
    pill(193,611,284,58,"사진첩 보기",album,true,'album',21);
    pill(502,611,284,58,"다시 잠수하기",()=>start(0,true),false,'camera',21);
    pill(810,611,284,58,"제목 화면으로",toTitle,false,'back',21);
    tool(1230,50,g.record.muted?'mute':'sound',sound);
    if(t<1.3)box(0,0,1280,720,0,'rgba(244,253,221,'+Math.max(0,1-t/1.3)**2+')')
 }
 function draw(){
   c.lineCap='round';c.lineJoin='round';
   if(g.mode==='title')title();
   else if(g.mode==='play'){
     drawSea(water);c.drawImage(world,0,0);wake();viewfinder();targetHelp();hud()
   }else if(g.mode==='ending')ending();
   else{
     if(g.sea)c.drawImage(world,0,0);else Reef.draw(c,0,900,206,g.t);
     box(0,0,1280,720,0,'#011e32aa');
     if(g.mode==='result')result();
     if(g.mode==='print')print();
     if(g.mode==='menu')menu();
     if(g.mode==='album')book();
     if(g.mode==='photo')photo();
   }
   if(!g.canSave)txt("이 환경에서는 저장할 수 없어요",640,17,15,paper,'center',400,jp,700,deep,4);
   if(g.flash>0)box(0,0,1280,720,0,'rgba(252,255,239,'+g.flash**2+')')
 }
 return {draw,drawSea}
})();
