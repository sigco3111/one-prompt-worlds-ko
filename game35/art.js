// 線路、沿線の小さな駅と星鯨。背景・列車と同じ 640×360 のドットで描く。
const Journey=(()=>{
  'use strict';
  const {sin,cos,round,floor,ceil,abs,sqrt}=Math;
  let c;
  function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),w,h)}
  function poly(a,col){
    let xs=[],min=999,max=-999;
    for(let i=0;i<a.length;i+=2){
      const j=(i+2)%a.length;
      let [x,y,u,v]=[a[i],round(a[i+1]),a[j],round(a[j+1])];
      if(y>v)[x,y,u,v]=[u,v,x,y];
      for(let yy=y;yy<v;yy++){
        const h=x+(u-x)*(yy-y)/(v-y);
        (xs[yy]??=[]).push(round(h));min=Math.min(min,yy);max=Math.max(max,yy);
      }
    }
    for(let y=min;y<=max;y++){
      const row=xs[y].sort((a,b)=>a-b);
      for(let j=0;j<row.length;j+=2)r(row[j],y,row[j+1]-row[j]+1,1,col);
    }
  }
  function line(x,y,u,v,col){
    const n=ceil(Math.max(abs(u-x),abs(v-y)));
    for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,1,1,col);
  }
  const star=(x,y,h,col)=>{r(x-h,y,h*2+1,1,col);r(x,y-h,1,2*h+1,col);if(h>2)r(x-1,y-1,3,3,col)};
  const glint=(x,y,h,col)=>{
    const grad=c.createRadialGradient(x,y,0,x,y,h);
    grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');r(x-h,y-h,h*2,h*2,grad);
  };
  const span=136;
  let viaduct;
  function bridge(){
    const out=c;
    viaduct=document.createElement('canvas');viaduct.width=span;viaduct.height=216;
    c=viaduct.getContext('2d');
    const deep='#151e39',shadow='#26334e',edge='#b49569',a='#62556a';
    // 桁の裏側と連続する石造アーチ
    r(0,15,span,4,deep);
    for(let x=0;x<span;x++){
      const dx=x-68;
      const h=round(86-sqrt(Math.max(0,58**2-dx**2)));
      r(x,17,1,h-14,deep);
      r(x,18,1,h-18,'#725c6a');
      r(x,18,1,h-20,shadow);
      if(abs(dx)<61){
        const f=round(85-sqrt(62**2-dx**2));
        r(x,f,1,h-f,(x*7%17<2)?'#9c7e74':'#856d71');
        r(x,f,1,1,'#deaa76');r(x,h-1,1,1,'#b48667');
        r(x,h+3,1,3,'#142036');
      }
    }
    for(let j=0;j<21;j++){
      const an=j*Math.PI/20;
      line(68+62*cos(an),86-62*sin(an),68+58*cos(an),86-58*sin(an),shadow);
    }
    for(let side=-1;side<=1;side+=2){
      c.save();c.translate(side>0?0:span,0);c.scale(side,1);
      r(0,62,11,154,deep);r(0,65,8,151,'#675771');
      for(let i=68;i<216;i+=6){
        r(0,i,9,1,shadow);r((i%4===0)?6:2,i,1,6,shadow);
        r(0,i+1,8,1,'#8b6e73');
      }
      r(0,62,14,7,deep);r(0,62,13,5,a);r(0,62,14,1,edge);
      r(0,20,10,43,deep);r(0,19,8,42,a);
      r(6,20,1,41,edge);r(0,19,4,42,shadow);
      for(let i=1;i<5;i++){r(0,21+i*8,10,1,deep);r(0,22+i*8,8,1,'#987374')}
      poly([0,16,18,16,18,22,12,25,8,39,0,44],deep);
      poly([0,17,16,17,10,25,7,37,0,42],a);
      poly([0,19,11,19,5,33,0,39],shadow);
      poly([0,21,6,26,0,34],'#f1ac5c');poly([0,23,4,26,0,31],'#863f31');
      r(0,24,2,4,'#ffdf87');
      c.restore();
    }
    for(let j=0;j<4;j++){
      const x=j*34;
      line(x,17,x+12,24,deep);line(x+12,24,x+28,17,deep);
      r(x+11,20,3,6,deep);r(x+11,22,2,2,edge);
    }
    r(0,0,span,2,'#161d30');r(0,0,span,1,'#e3f2f6');
    r(0,2,span,2,'#637387');r(0,4,span,14,deep);
    for(let x=0;x<span;x+=8){
      r(x,3,6,2,'#623a38');r(x,3,6,1,'#c28051');r(x+1,4,1,1,'#ffdb8a');
    }
    r(0,6,span,1,edge);r(0,8,span,6,'#4f4559');
    for(let x=0;x<span;x+=17){
      poly([x,8,x+12,8,x+6,14],deep);line(x+6,14,x+13,8,'#b28160');
      r(x+13,8,4,6,shadow);r(x+14,10,1,1,'#ffc271');
    }
    r(0,14,span,1,'#94645a');r(0,15,span,1,'#edb477');
    c=out;
  }
  function depot(x,y,w,t){
    c.save();c.translate(round(x),y);
    const d='#282439',m='#754142',l='#efbd7a',hi='#ffe6ae',red=['#cf5338','#58847f','#8771bb','#368eac','#ba3057','#227881'][w];
    // 月台の端の時計塔
    r(-30,-58,57,59,d);r(-28,-56,53,56,m);r(-26,-53,19,48,l);
    r(-4,-54,27,47,'#d28e61');r(1,-53,18,48,hi);
    for(const i of [-21,-2,13]){
      r(i,-39,9,28,d);r(i+1,-38,7,21,'#eb8c4c');r(i+2,-37,5,20,'#ffe680');
      r(i+4,-38,1,23,m);r(i,-33,9,1,m);r(i,-23,9,1,m);r(i-1,-16,11,2,l);
    }
    for(const j of [-33,-8,22]){r(j,-56,6,57,d);r(j+2,-55,2,53,m);r(j,-48,6,3,l)}
    r(-30,-5,56,4,'#a96144');
    poly([-45,-49,-24,-73,16,-73,39,-49],d);
    poly([-42,-51,-23,-71,15,-71,35,-51],red);
    for(let k=0;k<6;k++)r(-23-3*k,-70+3*k,41+6*k,1,'#371d3c69');
    r(-45,-50,83,2,l);r(-32,-46,57,1,hi);
    r(-15,-91,26,40,d);r(-13,-90,22,37,m);r(-11,-87,18,29,'#c97c4b');
    poly([-23,-86,-4,-115,0,-115,19,-86],d);
    poly([-20,-88,-3,-112,16,-88],red);
    poly([-20,-88,-3,-112,-9,-88],l);r(-22,-87,40,1,hi);
    r(-3,-124,2,13,d);r(-2,-124,1,12,l);
    poly([-1,-123,14,-121+sin(t*3),10,-118,14,-116,-1,-118],'#fa5536');
    for(const [rad,col] of [[12,d],[10,l],[9,m],[8,hi]])for(let i=-rad;i<=rad;i++){
      const h=round(sqrt(rad**2-i*i));r(i-2,-73-h,1,h*2+1,col);
    }
    line(-2,-73,-2,-79,d);line(-2,-73,2,-70,d);
    for(let k=0;k<4;k++){
      const p=-35-k*28;r(p,-46,2,46,d);r(p,-34,3,2,l);
      line(p,-34,p+10,-44,d);line(p,-34,p-9,-43,d);
    }
    r(-135,-47,106,4,d);r(-134,-48,105,2,red);r(-135,-45,106,1,l);
    r(-140,-3,200,3,d);r(-139,-4,200,1,l);
    c.restore();
  }
  // 星鯨の尾柄は上下にしなり、左右の胸びれは別々に羽ばたく
  function whale(x,y,t,size,alpha=1){
    c.save();c.translate(round(x),round(y));c.scale(size,size);c.globalAlpha=alpha;
    const f=sin(t*1.6),u=round(sin(t*1.6-.9)*8);
    const dark='#273059',blue='#4362a7',sky='#678cce',sun='#ffd981',ice='#b6eaff',light='#fff5d6';
    for(let i=0;i<16;i++){
      const v=(i*23+t*23)%61;
      r(-34-v,7+sin(i*7+t+v/18)*(i%8+3)+u*(1-v/61),i%3+1,1,i%2?ice:sun);
    }
    poly([4,-4,-9,-18-5*f,-16,-20-6*f,-11,-4],dark);
    poly([16,9,-5,18-4*f,-16,18-6*f,3,6],dark);
    poly([-39,3+u,-57,-7+u*1.3,-52,3+u,-46,6+u,-58,11+u*.8,-49,13+u,-41,10+u,-34,6+u],dark);
    poly([-39,4+u,-55,-4+u*1.3,-49,3+u,-43,6+u,-55,11+u,-47,11+u,-38,8+u],sky);
    line(-46,5+u,-55,-4+u*1.3,sun);
    // 背の稜線、湾曲した白い畝
    for(let i=-40;i<=39;i++){
      const p=(i+40)/79;
      const h=sqrt(1-(Math.pow(p,1.75)*2-1)**2);
      const a=round((u+7)*(1-p)**3-16*h+2*sin(p*5));
      const b=round((u+7)*(1-p)**3+13*h+3);
      r(i,a,1,b-a,dark);
      r(i,a+1,1,Math.max(1,b-a-3),blue);
      r(i,a+1,1,1+round(h*4),sky);
      if(i<37)r(i,a,1,1,ice);
      const m=round(b-2-h*8);
      r(i,m,1,b-m-1,ice);if(i%5!==0)r(i,m,1,round(h*4),light);
      if(i<16)r(i,m-1,1,1,sun);
    }
    r(39,-3,1,9,dark);r(38,-5,1,12,dark);
    r(21,-1,6,5,dark);r(22,-2,4,7,dark);
    r(23,-1,3,3,'#0c1b40');r(24,-1,2,2,'#fff');r(23,3,3,1,sun);
    line(29,5,35,5,dark);line(35,5,39,3,dark);
    for(let i=0;i<25;i++)r(-26+(i*17%43),-round((i*17%43)/5)+2*sin(i*13)+1,i%4?1:2,1,i%4?ice:sun);
    for(let i=0;i<3;i++)star(i*12-13,-2-i*3,i+1,i===2?sun:light);
    const fy=round(20+9*f);
    poly([7,3,13,6,-2,fy-2,-16,fy,-10,fy-7],dark);
    poly([7,4,10,6,-4,fy-3,-14,fy-1],sky);
    line(-14,fy-1,7,4,ice);line(-14,fy,-3,fy-1,sun);
    for(let i=0;i<5;i++){
      const h=(t*11+i*12)%28;star(27-h*.7+i*3,-16-h,round(1.7*sin(Math.PI*h/28)),light);
    }
    c.restore();
  }
  let stopDist=300;
  function draw(ctx,{mode,t,x,speed,stage,level,paint,cars,boost,flash,dt,view,arrival}){
    c=ctx;
    c.imageSmoothingEnabled=false;
    const w=floor(stage/3),title=mode==='title',end=mode==='end',stop=mode==='station',big=view||title||end;
    const rail=big?237:161,night=[0,.12,.62,.4,.74,.05][w];
    Land.draw(c,{world:w,stage,t,x,rail,title});
    if(title)whale(391+sin(t*.24)*17,52+sin(t*1.2)*6,t,.99);
    else if(end){
      whale(437+sin(t*.17)*18,95+cos(t)*6,t,1.86);
      whale(297+sin(t*.4)*15,134+sin(t)*8,t-.8,.9);
      whale(562+sin(t*.2)*14,56+sin(t*1.3)*7,t-1.4,.66,.88);
    }
    if(!viaduct)bridge();
    if(stop&&!view)stopDist=Math.max(0,stopDist-dt*(stopDist*3+40));
    else if(!arrival)stopDist=230;
    if(stop&&!view)depot(596+stopDist,rail,w,t);
    for(let u=-round(x)%span;u<640;u+=span)c.drawImage(viaduct,u,rail);
    if(night)r(0,rail,640,220,'rgba(18,25,70,'+night*.54+')');
    const len=Loco.length(cars);
    const front=round(Math.min(610,320+len*.5+32)+sin(t*.49)*6);
    Loco.draw(c,{front,rail,t,x,speed,level:title?4:level,paint,cars,boost,flash,night});
    if(!title&&!end){
      // 煙の陰に入らない高さで並走。汽笛と加速に反応してひと跳ねする。
      const wx=big?362:cars.length<2?514:217;
      whale(wx+sin(t*.33)*42,(big?74:68)+sin(t*1.2)*5-boost*7,t,(big?.91:.60)+stage*.012);
    }
    if(boost>.02){
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=boost*.54;
      glint(front-34,rail-19,40,'#ff9832cc');
      for(let j=0;j<46;j++){
        const d=(j*123+t*185)%530;
        if(d>len+50)continue;
        r(front-d,rail-3-(j*45%43)+5*sin(t*5+j),j%8+2,1,j%3?'#ffda7e':'#8ce8d5');
      }
      c.restore();
    }
    // ときおり流れる橋の外灯
    const period=428;
    for(let j=period-round(x*1.25+72)%period;j<640;j+=period){
      r(j-4,rail+1,10,6,'#1d2237');r(j-1,rail-19,4,21,'#201e37');
      r(j,rail-16,1,17,'#aa7052');r(j-3,rail-24,8,9,'#1d2237');
      r(j-2,rail-23,6,6,'#ffbd54');r(j-1,rail-22,4,4,'#fffbdc');
      poly([j-5,rail-24,j+1,rail-29,j+6,rail-24],'#262240');
      r(j,rail-30,2,2,'#ffe098');
      glint(j+1,rail-20,16,'#ffb43d91');
    }
    return front;
  }
  return {draw};
})();
