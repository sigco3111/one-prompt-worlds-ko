// 景色・列車・魔物を同じ画面座標で描く。車輪の回転量は走った距離から求める。
const World=(()=>{
  const {sin,cos,PI,min,max,abs}=Math, tau=PI*2;
  const clamp=v=>min(1,max(0,v)),ease=v=>(v=clamp(v),v*v*(3-2*v));
  let c,time=0,dist=0,travel=0,flashes=[],fx=[],smoke=[],shake=0,red=0,props=[],lastPuff=0,seal=0,tour=0;
  function layout(cars,mode,focus=-1){
    const n=cars.length-1,w=n*120+220;
    let z=min(mode==='station'?1.81:1.94,(mode==='station'?1350:1480)/w),left=(1600-w*z)/2;
    if(mode==='title'){z=2.68;left=1402-w*z;}
    if(mode==='end'){z=min(1.45,1490/w);left=(1600-w*z)/2;}
    if(focus>=0&&mode==='ride'){
      z=max(1.68,z);
      left=max(1540-w*z,min(60,800-(focus*120+60)*z));
    }
    return cars.map((a,i)=>{
      const x=left+(i*120+(i===n?110:60))*z;
      return {x,z,w:(i===n?220:120)*z};
    });
  }
  function point(i){
    const p=props[i],off=RailArt.ports[p.k];
    return {x:p.x+off[0]*p.z,y:p.y+off[1]*p.z};
  }
  function dot(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function line(x,y,u,v,color,w){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  const glows=new Map();
  function glow(x,y,r,color,a=1){
    if(!glows.has(color)){
      const buf=document.createElement('canvas');buf.width=buf.height=128;
      const h=buf.getContext('2d'),g=h.createRadialGradient(64,64,0,64,64,64);
      g.addColorStop(0,color);g.addColorStop(0.3,color+'88');g.addColorStop(1,color+'00');
      h.fillStyle=g;h.fillRect(0,0,128,128);glows.set(color,buf);
    }
    c.save();c.globalAlpha*=a;c.globalCompositeOperation='lighter';c.drawImage(glows.get(color),x-r,y-r,r*2,r*2);c.restore();
  }
  function sparkle(x,y,r,color,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color;c.beginPath();
    for(let i=0;i<8;i++){
      const q=i%2?r*.18:r;c.lineTo(q*cos(i*PI/4),q*sin(i*PI/4)*1.4);
    }
    c.closePath();c.fill();c.restore();
  }
  function puff(x,y,z,v,dt,title){
    lastPuff-=dt;
    if(lastPuff<=0){
      lastPuff+=v?0.037:0.12;
      smoke.push({x,y,z,age:0,v,r:Math.random(),title});
    }
    smoke=smoke.filter(p=>p.age<2.8);
    for(const p of smoke){
      p.age+=dt;
      const {age:t,r}=p;
      p.x-=dt*(p.v*(.9-t*.09)+20+r*27);
      p.y-=dt*(26+r*14+p.z*26)*(1-min(.83,t*.48));
      const size=(6+r*7+t*19)*p.z;
      const px=p.x+sin(r*46+t*3)*t*7,py=p.y+sin(r*16+t*5)*t*9;
      c.globalAlpha=clamp((2.8-t)*.42)*(.58-r*.19)*(title?.64/(1+t*t*1.6):.7);
      const g=c.createLinearGradient(px,py-size,px,py+size);
      g.addColorStop(0,'#fff4d9');g.addColorStop(.34,'#efc8b5');g.addColorStop(1,'#8e7896');
      c.fillStyle=g;c.beginPath();
      for(let i=0;i<7;i++){
        const q=i*tau/7+r*9+t*.4,xx=px+size*.53*cos(q),yy=py+size*.47*sin(q);
        c.moveTo(xx,yy);c.arc(xx,yy,size*(.48+.12*sin(i*3+r)),0,tau);
      }
      c.fill();
    }
    c.globalAlpha=1;
    for(let j=0;j<15;j++){
      const h=(time*.74+j*.31)%1;
      const xx=x-(v+42)*h+sin(j*19+time*2)*h*48,yy=y-z*h*(80+30*sin(j*32));
      c.globalAlpha=1-h;sparkle(xx,yy,z*(.5+j%4*.3),'#ffdf80');
    }
    c.globalAlpha=1;
  }
  function add(type,life,info){fx.push({type,age:0,life,...info});}
  function text(x,y,str,color='#fff8c5',size=24){
    add('text',.93,{x,y,str,color,size});
  }
  function burst(x,y,color,n=15,r=84){
    for(let j=0;j<n;j++){
      const a=Math.random()*tau,v=r*(.12+.88*Math.random());
      add('spark',.32+Math.random()*.5,{x,y,vx:v*cos(a),vy:v*sin(a),color,r:1.4+Math.random()*5});
    }
    add('boom',.45,{x,y,color,r:r*.55});
  }
  function launch(){
    Sound.play('depart');shake=5;
    for(let j=0;j<35;j++)add('steam',.68+Math.random()*.92,{j,r:Math.random()});
  }
  function link(i,improve){
    Sound.play(improve?'improve':'link');
    for(const j of [i*2,i*2+1]){
      flashes[j]=1;
      const p=props[j];
      if(p)burst(p.x,p.y-55*p.z,'#ffdc74',14,94);
    }
    seal=.6;
  }
  function reset(){
    fx=[];flashes=[];props=[];dist=0;smoke=[];shake=red=0;lastPuff=0;
  }
  function emit(kind,d,u){
    const {a,e,to,enemy}=d;
    if(a)flashes[a.i]=1;
    switch(kind){
      case 'spawn': {
        const taken=new Set(u.b.enemies.map(o=>o.slot));
        let j=0;
        while(taken.has(j))j++;
        e.slot=j;
        if(e.k==='king'){Sound.scene('boss',u.s.stage);Sound.play('boss');}
        enemyPosition(e,u.b);
        break;
      }
      case 'fire':
        add('shot',d.at-u.b.t,{...d,color:a.color});
        Sound.play('fire',a.k);break;
      case 'hit':
        e.hit=time;
        burst(e.x,e.y,a.color,d.fatal?16:4,d.fatal?100:56);
        if(d.shatter){
          burst(e.x,e.y,'#70eaff',16,110);
          text(e.x,e.y-16,"얼음 깨기 "+d.d,'#acfaff',29);
          u.b.notice={until:u.b.t+2.8,text:"얼음결정차 → 불새차 · 얼음 깨기 ×1.8"};
        }else{
          const offset=e.k==='king'?95:41;
          text(e.x+sin(time*13+a.i*2)*offset,Math.max(155,e.y-22),String(d.d),a.color,d.d>=50?31:22);
        }
        if(d.fatal){
          Sound.play('kill');
          if(e.k==='king'){
            shake=11;
            for(let j=0;j<9;j++)burst(e.x+sin(j*3)*133,e.y+cos(j*5)*76,'#ffcc88',16,200);
          }
        }
        break;
      case 'pulse':case 'amp':
        add('current',kind==='pulse'?.33:.21,{a,to,color:a.color});
        if(kind==='pulse')Sound.play('pulse',a.k);
        break;
      case 'utility':{
        const p=point(a.i);
        if(d.gain>0.01){
          const k=a.k==='ward'?'guard':a.k==='repair'?'mend':'reward';
          Sound.play(k);glitter(p.x,p.y,a.color);
          if(p.x>65&&p.x<1535)text(p.x,p.y-24,({ward:"방벽",repair:"수리",mint:"금화"})[a.k]+' +'+LT.num(d.gain),a.color,21);
        }
        break;
      }
      case 'boost':
        Sound.play('surge');text(800,448,"기적 · 전 차량 가속",'#fff296',33);break;
      case 'hurt':{
        const p=props[props.length-1];
        const x=p.x,y=p.y-48*p.z;
        shake=d.amount?6:3;red=d.amount?.38:0;
        Sound.play('hurt');
        add('hurt',.4,{x,y,from:enemy||{x:760,y:80},color:enemy?'#ff4976':'#ffbb92'});
        burst(x,y,d.amount?'#ff694a':'#62f6ff',14);
        text(min(1470,x),y-36,d.amount?"내구도 −"+LT.num(d.amount):"방벽 −"+LT.num(d.block),d.amount?'#ff9074':'#90faff',29);
        break;
      }
    }
  }
  function glitter(x,y,color){
    for(let j=0;j<9;j++)add('spark',.72,{x,y,vx:70*sin(j*1.2),vy:-30-90*Math.random(),color,r:5});
  }
  function enemyPosition(e,b){
    const t=b.t-e.time,j=e.slot;
    const boss=e.k==='king',king=b.enemies.some(o=>o.k==='king');
    const row=Math.floor(j/9)%3;
    const xx=boss?800:king?[1260,318,1460,130,1050,530][j%6]:1450-((j*5)%9)*162;
    const yy=boss?285:king?254+Math.floor(j/6)*132:201+row*122+31*sin(j*6.9);
    const rise=ease(t/.77);
    e.x=xx+sin(t*1.38+e.id*4)*(boss?48:56)+(1-rise)*(xx<800?-160:160);
    e.y=yy+cos(t*1.85+e.id)*21-(1-rise)*140;
    e.z=(.42+.58*rise)*(boss?1.08:1.02+.12*sin(j));
  }
  function enemies(b){
    for(const e of b.enemies){
      enemyPosition(e,b);
      const {x,y,z}=e,king=e.k==='king';
      const h=clamp(1-(time-(e.hit??-1))/.23);
      const charge=clamp(1-e.wait/1.5);
      if(charge)glow(x,y,king?174:84,'#ff1144',charge*.7);
      Beasts.draw(c,e.k,x,y,z,time+e.id*1.21,b.stage,h,charge);
      const yy=y+(king?132:50)*z,w=king?338:61;
      c.fillStyle='#161129e8';c.fillRect(x-w/2-2,yy-2,w+4,12);
      c.fillStyle=king?'#fb5577':'#ff9980';c.fillRect(x-w/2,yy,w*e.hp/e.max,4);
      c.fillStyle=charge?'#ff3829':'#f7e185';c.fillRect(x-w/2,yy+6,w*clamp(1-e.wait/e.cd),2.5);
      if(e.ice>b.t){
        glow(x-32*z,y,34,'#79ecff',.7);
        sparkle(x-32*z,y,15,'#b6ffff',time);
      }
      if(king)label(x,yy+27,LT.stages[b.stage][2].split(" · ").at(-1)+'   '+Math.ceil(e.hp),'#ffe3a7',22);
      if(e.id===b.target){
        c.strokeStyle='#ffec82';c.lineWidth=2.4;
        for(let i=0;i<4;i++){
          c.beginPath();c.arc(x,y,king?140:59,i*PI/2+time,i*PI/2+.88+time);c.stroke();
        }
        sparkle(x,yy+18,8,'#ffed7e');
      }
    }
  }
  function label(x,y,str,color,size){
    c.font='bold '+size+'px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR","NanumGothic","Yu Gothic UI","Meiryo",sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.strokeStyle='#130f25ef';c.lineWidth=5;c.lineJoin='round';c.strokeText(str,x,y);
    c.fillStyle=color;c.fillText(str,x,y);
  }
  function drawFX(f,t){
    const {x,y,color,r,type,a,e}=f;
    c.save();
    if(type==='spark'){
      c.globalAlpha=1-t;
      const px=x+f.vx*(1-(1-t)**2),py=y+f.vy*t+t*t*40;
      sparkle(px,py,r*(1-t),color,t*3);glow(px,py,r*2.5,color,.6);
    }else if(type==='boom'){
      c.globalAlpha=1-t;
      glow(x,y,r*(1+t),color);c.beginPath();c.arc(x,y,r*Math.sqrt(t),0,tau);
      c.strokeStyle=color;c.lineWidth=5*(1-t);c.stroke();
    }else if(type==='text'){
      c.globalAlpha=clamp((1-t)*3);label(x,y-68*t,f.str,color,f.size*(1+.2*sin(PI*min(t*4,1))));
    }else if(type==='steam'){
      const p=props.at(-1);
      const xx=p.x-((f.j%2)*124-50)*p.z+((f.j%3)-1)*175*t;
      const yy=p.y-p.z*(16+87*f.r*t);
      c.globalAlpha=(1-t)*.55;dot(xx,yy,t*60+12,'#fff5de');
    }else if(type==='current'){
      const u=point(a.i),v=point(f.to.i);
      const high=abs(v.x-u.x)*.32+20;
      c.beginPath();c.moveTo(u.x,u.y);c.quadraticCurveTo((u.x+v.x)/2,(u.y+v.y)/2-high,v.x,v.y);
      c.strokeStyle=color;c.lineWidth=3;c.stroke();
      const xx=u.x+(v.x-u.x)*t,yy=u.y+(v.y-u.y)*t-2*t*(1-t)*high;
      glow(xx,yy,36,color);sparkle(xx,yy,11,'#ffffff');
    }else if(type==='hurt'){
      c.globalAlpha=1-t;line(f.from.x,f.from.y,x,y,color,12*(1-t));line(f.from.x,f.from.y,x,y,'#ffffcc',3*(1-t));
    }else if(type==='shot'){
      const s=f.prev||point(a.i),dx=e.x-s.x,dy=e.y-s.y;
      const a0=a.k;
      if(a0==='arc'||a0==='sun'){
        if(f.prev&&f.life-f.age>.095){c.restore();return;}
        c.beginPath();c.moveTo(s.x,s.y);
        for(let i=1;i<=12;i++){
          const q=i/12,d=a0==='arc'&&i<12?sin(i*21+Math.floor(time*33))*22:0;
          c.lineTo(s.x+dx*q+d,s.y+dy*q+d*.5);
        }
        for(const [w,k] of [[a0==='arc'?12:28,color+'55'],[a0==='arc'?5:11,color],[2.2,'#ffffff']]){
          c.strokeStyle=k;c.lineWidth=w;c.stroke();
        }
      }else{
        const h=a0==='flare'?176:a0==='frost'?88:20;
        for(let j=0;j<10;j++){
          const v=clamp(t-j*.025),x1=s.x+dx*v,y1=s.y+dy*v-sin(v*PI)*h;
          c.globalAlpha=1-j/10;
          dot(x1,y1,(a0==='flare'?13:6)*(1-j/12),color);
          if(!j){glow(x1,y1,32,color);sparkle(x1,y1,a0==='frost'?15:9,'#fffdd6',time*6);}
        }
      }
    }
    c.restore();
  }
  const demo=['coach','dynamo','coach','engine'].map(k=>({...LT.types[k],lv:2}));
  function draw(ctx,u,dt){
    c=ctx;
    const {mode,s,b}=u,station=mode==='station',title=mode==='title',ride=mode==='ride'||mode==='fail',end=mode==='end';
    const stage=title?0:s.stage;
    const cars=title?demo:ride?b.cars:u.cars;
    const start=ride?ease(b.t/1.95):1;
    const v=title?335:ride?start*(b.boost?438:328):end?188:0;
    const railY=station?480:ride?480+195*start:675;
    time+=dt;dist+=v*dt;
    Sound.speed(v/335);
    c.save();c.lineCap='round';c.lineJoin='round';
    if(shake>0.2){
      c.translate(shake*sin(time*109),shake*cos(time*122)*.5);shake*=Math.exp(-dt*6);
    }
    Vista.draw(c,stage,time,dist,railY,ride?'ride':mode);
    const pos=layout(cars,mode==='fail'?'ride':mode,ride?u.focus:-1);
    if(end&&u.watch){
      // 完成した編成を最後尾から機関車まで、ゆっくりと追う。
      tour+=dt;
      const duration=5+cars.length*1.25,q=tour%(duration+10);
      const zoom=ease(q/3)*ease((duration+6-q)/3);
      const progress=ease((q-3)/duration);
      const width=120*(cars.length-1)+220;
      const left=60-Math.max(0,width*2.45-1480)*progress;
      for(const [i,p] of pos.entries()){
        p.x+=(left+(i*120+(i===cars.length-1?110:60))*2.45-p.x)*zoom;
        p.z+=(2.45-p.z)*zoom;
      }
    }else tour=0;
    if(ride&&start<1&&u.focus<0){
      const origin=layout(cars,'station');
      pos.forEach((p,i)=>{for(const k of ['x','z','w'])p[k]=origin[i][k]+(p[k]-origin[i][k])*start;});
    }
    const old=props;
    props=pos.map((p,i)=>{
      if(dt&&ride&&u.focus!==-1&&old[i]){
        p.x=old[i].x+(p.x-old[i].x)*min(1,dt*10);
        p.z=old[i].z+(p.z-old[i].z)*min(1,dt*10);
      }
      return {...p,k:cars[i].k,y:railY};
    });
    const last=props.at(-1),z=last.z;
    travel+=v*dt/z;
    if(last.x<1840){
      const [dx,dy]=RailArt.stack;
      puff(last.x+dx*z,railY+dy*z,z,v,dt,title);
      const x=last.x+92*z,y=railY-62*z;
      const g=c.createLinearGradient(x,y,x+355,y);g.addColorStop(0,'#fff899ac');g.addColorStop(1,'#fff3bb00');
      c.fillStyle=g;c.beginPath();c.moveTo(x,y-4*z);c.lineTo(x+355,y-86);c.lineTo(x+355,y+88);c.lineTo(x,y+4*z);c.fill();
    }
    for(const [i,p] of props.entries()){
      const a=cars[i];
      const act=flashes[i]=max(0,(flashes[i]||0)-dt*1.75);
      if(p.x<-290||p.x>1890)continue;
      const chosen=station&&u.sel!=null&&Math.floor(i/2)===u.sel&&a.k!=='engine';
      if(chosen){
        glow(p.x,p.y-53*z,106*z,'#38e5d8',.56);
        c.fillStyle='#50fff62e';c.fillRect(p.x-p.w/2,p.y-109*z,p.w,110*z);
      }
      if(ride&&b.boost)glow(p.x,railY-40*z,85*z,'#ffa531',.45);
      const jump=chosen?3+sin(time*3)*2:seal>0&&act?sin(PI*seal/.6)*-9:0;
      RailArt.draw(c,a.k,p.x,railY-jump,z,time,travel,act,a.lv);
      if(act>0){
        const h=point(i);glow(h.x,h.y,52*z,a.color,act);
      }
      if(v>0){
        for(let j=0;j<4;j++){
          const a=(time*2.4+j*.28+i*.7)%1;
          line(p.x-32*z-a*84,railY-4-sin(a*4)*8,p.x-32*z-a*84-8,railY-4-sin(a*4)*7,'#ffd774ab',1.7*(1-a));
        }
      }
    }
    if(seal>0)seal-=dt;
    if(station&&u.op){
      for(const a of cars)for(const {j} of a.links){
        const l=point(a.i),r=point(j),p=(time*1.15)%1;
        const h=27+abs(l.x-r.x)*.23;
        c.beginPath();c.moveTo(l.x,l.y);c.quadraticCurveTo((l.x+r.x)/2,(l.y+r.y)/2-h,r.x,r.y);
        c.strokeStyle='#142033ad';c.lineWidth=6;c.stroke();c.lineWidth=2.5;c.strokeStyle=a.color;c.stroke();
        const xx=l.x+(r.x-l.x)*p,yy=l.y+(r.y-l.y)*p-2*p*(1-p)*h;
        glow(xx,yy,20,a.color);sparkle(xx,yy,7,'#fffdd7');
      }
    }
    if(ride){
      if(b.shield>.1){
        const a=props[0].x-60*z,x=last.x+111*z;
        c.strokeStyle='#87faff7a';c.lineWidth=2;c.beginPath();c.ellipse((a+x)/2,railY-8,(x-a)/2+22,135*z,0,PI,tau);c.stroke();
      }
      enemies(b);
    }
    for(const f of fx){
      drawFX(f,clamp(f.age/f.life));f.age+=dt;
    }
    fx=fx.filter(f=>f.age<f.life);
    if(title||end){
      for(let j=0;j<57;j++){
        const a=(time*.18+j*13.082)%1;
        const x=(j*173+2000-1400*a)%1600,y=864-a*(80+195*sin(j*43)**2);
        c.globalAlpha=sin(a*PI);sparkle(x,y,1.4+sin(j*14)*1,'#ffd078');
      }
      c.globalAlpha=1;
    }
    if(red>0){c.fillStyle='rgba(216,35,36,'+red+')';c.fillRect(0,0,1600,900);red=max(0,red-dt*1.3);}
    c.restore();
  }
  return {draw,layout,reset,emit,link,launch,burst};
})();
