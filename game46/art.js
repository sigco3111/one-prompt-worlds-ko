/* 真鍮の枠、磁器タイル、射線、時計を描く。座標系は盤面660×660。 */
window.Art=(()=>{
'use strict';
const R=ClockRules,pi=Math.PI,tau=pi*2,dx=[0,1,0,-1],dy=[-1,0,1,0];
const xy=p=>[86+p%5*122,86+(p/5|0)*122];
const mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>1-(1-Math.min(1,Math.max(0,x)))**3;
function paint(c,f,s,w=1){
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
function circle(c,x,y,r,f,s,w){c.beginPath();c.arc(x,y,r,0,tau);paint(c,f,s,w)}
function box(c,x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);paint(c,f,s,l)}
function path(c,p,f,s,l,close=false){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  if(close)c.closePath();paint(c,f,s,l);
}
function grad(c,y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
}
function star(c,x,y,r,f,s,w){
  path(c,[x,y-r,x+r*.24,y-r*.24,x+r,y,x+r*.24,y+r*.24,x,y+r,x-r*.24,y+r*.24,x-r,y,x-r*.24,y-r*.24],f,s,w,true)
}
function text(c,x,y,msg,font,f,s,l){
  c.font=font;c.textAlign='center';c.textBaseline='middle';
  if(s){c.strokeStyle=s;c.lineJoin='round';c.lineWidth=l;c.strokeText(msg,x,y)}
  c.fillStyle=f;c.fillText(msg,x,y)
}
function dial(canvas,hour,won=0){
  const c=canvas.getContext('2d'),size=canvas.width;
  c.save();c.clearRect(0,0,size,size);c.translate(size/2,size/2);c.scale(size/160,size/160);
  const metal=grad(c,-80,160,'#fffbb4','#bf7930','#fddc8c','#a3652c');
  circle(c,0,0,77,metal,'#160e1a',3);
  circle(c,0,0,70,'#13243b','#513222',3);
  circle(c,0,0,55,null,'#b98e59',1.5);
  for(let i=0;i<60;i++){
    c.save();c.rotate(i*tau/60);
    const k=i%5===0,lit=k&&(i===0?won>=12:i/5<=won);
    if(lit){c.shadowColor='#ffc762';c.shadowBlur=11}
    if(k)path(c,[0,-68,4,-61,0,-53,-4,-61],lit?'#fff5a2':'#e2b471',null,0,true);
    else path(c,[0,-67,0,-62],null,'#c9a76d',1);
    c.restore();
  }
  for(let i=0;i<4;i++)text(c,[0,40,0,-40][i],[-39,1,41,1][i],['XII','III','VI','IX'][i],'bold 15px Georgia','#ffdf94');
  for(const [rot,len,w] of [[0,52,3],[hour*tau/12,39,6]]){
    c.save();c.rotate(rot);path(c,[0,12,w,-len*.56,0,-len,-w,-len*.56],metal,'#56391c',1,true);c.restore()
  }
  circle(c,0,0,8,metal,'#46273b',2);circle(c,0,0,4,'#ec5741');c.restore()
}
function crest(canvas){
  const c=canvas.getContext('2d');
  c.save();c.scale(2,2);c.translate(172.5,54);
  const gold=grad(c,-54,108,'#fff5b1','#e7ac5c','#fff5bd','#aa5e2d');
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    for(let i=0;i<4;i++){
      const y=-17+12*i,x=145-i*17;
      c.beginPath();c.moveTo(26,y+10);c.bezierCurveTo(65,y-14,100-i*17,y+10,x,y-12);
      c.bezierCurveTo(x-18,y+18,76-i*12,y+2,31,y+25);
      paint(c,gold,'#4b2921',1.6);
    }
    star(c,157,0,7,gold);star(c,85,-30,5,gold);
    c.restore()
  }
  for(let i=0;i<16;i++){
    c.rotate(pi/8);box(c,-4,-48,8,15,1,gold,'#753f1c',1);
  }
  circle(c,0,0,42,'#0b1929',gold,4);circle(c,0,0,36,'#801f33','#f6c279',1.5);
  path(c,[-26,1,-28,-25,-10,-16,10,-16,28,-25,26,1,21,15,0,27,-21,15],'#101426',gold,2,true);
  for(let i of [-1,1]){
    c.save();c.scale(i,1);c.beginPath();c.moveTo(4,8);c.quadraticCurveTo(5,-4,21,-5);c.quadraticCurveTo(18,10,4,8);paint(c,'#ffe989');c.restore()
  }
  star(c,0,-15,6,'#ffdf91');star(c,0,43,11,'#fff3ad','#6e452f',1);
  c.restore()
}
let cache,wallkey;
function tiles(walls){
  if(cache&&wallkey===walls.join())return cache;
  wallkey=walls.join();cache=document.createElement('canvas');cache.width=cache.height=1320;
  const c=cache.getContext('2d');c.scale(2,2);
  const brass=grad(c,0,660,'#fff6b8','#be7939','#f5c86b','#8c4e27','#f9cb77');
  box(c,2,4,656,655,21,'#513624','#130e1e',4);
  box(c,3,2,654,650,20,brass,'#402622',2);
  box(c,8,7,644,640,17,'#1a2d3c','#fff2aa',1.5);
  box(c,13,12,634,630,14,null,'#b78e56',1);
  box(c,21,20,618,618,9,'#483133',brass,3);
  for(let i=0;i<4;i++){
    c.save();c.translate(330,330);c.rotate(i*pi/2);c.translate(-330,-330);
    path(c,[3,69,3,15,15,3,69,3,52,16,27,17,17,27,16,52],grad(c,3,45,'#fff0a4','#c28c46','#9b5a26'),'#5d3e27',1.5,true);
    circle(c,15,15,8,'#754528','#ffdb80',1.3);circle(c,15,15,5,'#175369','#372635',1.5);circle(c,13,13,1.8,'#fff9bc');
    for(let j=1;j<=4;j++){
      const x=25+j*122;
      path(c,[x-22,14,x,9,x+22,14,x,19],'#dba653','#51331e',1,true);
      star(c,x,14,6,'#fff5bf');
    }
    c.restore()
  }
  for(let p=0;p<25;p++){
    const [x,y]=xy(p);
    c.save();c.translate(x,y);
    box(c,-60,-60,120,120,7,'#825d45','#2e2330',2);
    box(c,-59,-60,118,115,6,p%2?grad(c,-60,122,'#ebcc95','#dfbe86','#c09065'):grad(c,-60,122,'#fff1c0','#f4d89f','#d6a874'),'#ffedb3',1.6);
    box(c,-53,-54,106,103,2,null,'#9257225c',1.2);
    for(let i=0;i<4;i++){
      path(c,[-52,-38,-38,-52,-52,-52],'#97572747');
      star(c,-46,-46,3,'#ffe6ad');
      c.rotate(pi/2)
    }
    circle(c,0,-2,13,null,'#995c312b',1);
    star(c,0,-2,17,'#ac733332');
    if(walls.includes(p)){
      box(c,-59,-60,118,119,7,'#101c2b');
      box(c,-55,-56,110,108,7,grad(c,-56,112,'#73818b','#384454','#26384a'),'#bc9356',3);
      box(c,-48,-48,96,91,4,'#172937','#8d6748',2);
      for(let i=0;i<12;i++){
        c.rotate(pi/6);box(c,-5,-42,10,18,1,'#b78950','#332633',1)
      }
      circle(c,0,0,33,grad(c,-35,65,'#ffe19c','#b17a42','#eca954'),'#392733',3);
      circle(c,0,0,24,'#233445','#563a2c',2);
      for(let j=0;j<3;j++){box(c,-23,-3,46,6,1,'#af7542');c.rotate(pi/3)}
      circle(c,0,0,12,'#d3a862','#332637',2);
      path(c,[-6,-6,6,6],null,'#654329',4)
    }
    c.restore()
  }
  let seed=613;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<34000;i++){
    c.fillStyle=random()<.5?'#fff7bf24':'#78463713';
    c.fillRect(25+random()*609,25+random()*609,random()*1.8,random()*1.8)
  }
  return cache;
}
function arrow(c,x,y,d,len,color,width=6,cap=14,outline='#4e1821'){
  c.save();c.translate(x,y);c.rotate(d*pi/2);c.lineJoin='round';
  const w=width*.5;
  path(c,[-w,0,-w,cap-len,-cap*.79,cap-len,0,-len,cap*.79,cap-len,w,cap-len,w,0],color,outline,2.3,true);c.restore()
}
function badge(c,x,y,id,on){
  circle(c,x,y,14,on?'#06535b':'#251f30',on?'#a3fff2':'#ffe2a0',2);
  text(c,x,y+1,id,'bold 19px Georgia',on?'#befff0':'#ffdf8f')
}
function playerTag(c,x,y){
  box(c,x-25,y-12,50,23,11,'#0a5058','#9effef',1.7);
  text(c,x,y,"괴 도",'bold 14px "Malgun Gothic", "Noto Sans KR", "NanumGothic", sans-serif','#c5ffef')
}
function route(c,s,a,hot,selected,t){
  const color=selected?'#69fff1':hot?'#ff663f':'#e94937',edge=selected?'#09414d':'#6b2024';
  const [x,y]=xy(a.from);
  for(const q of a.cells){
    const [tx,ty]=xy(q);
    const d=tx>x?1:tx<x?3:ty>y?2:0;
    const x0=tx-78*dx[d],y0=ty-78*dy[d];
    const dest=R.at(s,q),occupied=!!dest;
    const len=occupied?(dest.kind==='king'&&d===0?24:!dest.id&&d===2?46:42):76;
    c.save();
    const margin=selected?16:12;
    c.translate(-dy[d]*margin,dx[d]*margin);
    c.globalAlpha=selected||hot ? .99 : .82;
    if(!occupied){
      const end=q===a.cells.at(-1)||a.kind==='king'||a.kind==='push'?0:45;
      path(c,[x0,y0,tx+dx[d]*end,ty+dy[d]*end],null,edge,5);
      path(c,[x0,y0,tx+dx[d]*end,ty+dy[d]*end],null,color,3);
    }
    arrow(c,x0,y0,d,len+(hot?Math.sin(t*6)*4:0),color,selected||hot?9:6,hot||selected?19:15,edge);
    c.restore()
  }
}
function halo(c,p,color,edge,weight=4){
  const [x,y]=xy(p);
  box(c,x-57,y-58,114,111,5,color,edge,weight)
}
function draw(board,vm,t){
  const {s,select,hover,hot,actions,aim,active,progress,off}=vm;
  const c=board.getContext('2d');c.save();c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,660,660);
  c.lineJoin='round';c.drawImage(tiles(s.walls),0,0,660,660);

  const lines=[];
  const future=aim?R.preview(s,aim):s;
  if(!active){
    for(const u of future.units.slice(1)){
      if(!u.hp||u.id===select||future.out)continue;
      const a=R.forecast(future,u.id);lines.push(a);
      for(const q of a.cells)halo(c,q,u.id===hot?'#ff392655':'#e7442827',u.id===hot?'#c8432d':'#bc4b3440',2);
    }
    for(const a of actions)for(const p of a.cells){
      if(select>0)halo(c,p,'#41f6df48','#087776',3);
      else{
        let [x,y]=xy(p);
        if(lines.some(a=>a.cells.includes(p))){x+=33;y+=33}
        circle(c,x,y,14,'#114855af','#d3fff0',1.5);
        star(c,x,y,10,'#92fff1')
      }
    }
    if(aim)for(const q of aim.cells)halo(c,q,'#42ffcb63','#047175',4)
  }else for(const q of active.cells)halo(c,q,active.actor?'#ff4f3761':'#45ffe963',active.actor?'#c73829':'#13858a');
  const cat=s.units[0];
  if(!active)halo(c,cat.p,'#30fff323','#007e80',3);
  function markCat(x,y){
    const above=lines.some(a=>a.cells.includes(future.units[0].p)&&a.from<future.units[0].p&&a.from%5===future.units[0].p%5);
    playerTag(c,x-31,y+(above?43:-45))
  }
  for(const u of s.units){
    if(!u.hp)continue;
    const me=!u.id,sel=!me&&(u.id===select||u.id===off),hi=(!me&&hot===u.id)||u.id===active?.actor;
    let [x,y]=xy(u.p),power=0,hit=0;
    if(sel||hi)halo(c,u.p,sel?'#087c8285':'#fff9ab26',sel?'#00626c':'#fae79f',5);
    if(active){
      const after=active.after.units[u.id],part=ease((progress-.42)/.52);
      if(u.id===active.actor){
        power=Math.sin(Math.min(1,progress*1.05)*pi);
        if(active.d!==4&&active.kind!=='cat'){x+=dx[active.d]*power*9;y+=dy[active.d]*power*9}
      }
      if(after.p!==u.p){
        const k=active.kind==='cat'?ease(progress):part;
        const [tx,ty]=xy(after.p);x=mix(x,tx,k);y=mix(y,ty,k)-Math.sin(k*pi)*14
      }
      if(after.hp<u.hp&&progress>.43){
        hit=1-part;x+=Math.sin(progress*65)*hit*9;
        if(!after.hp)c.globalAlpha=1-part*.92
      }
    }
    c.save();c.translate(x,y);
    if(aim&&future.units[u.id].p!==u.p)c.globalAlpha=aim.kind==='swap' ? .14 : .32;
    c.beginPath();c.ellipse(0,35,42,12,0,0,tau);paint(c,'#45262869');
    if(me||hi||sel){
      c.beginPath();c.ellipse(0,32,49,16,0,0,tau);paint(c,'#167172aa',me||sel?'#8affef':'#ffe291',3)
    }
    const face=me?((aim?.d??active?.d)===3?-1:1):((R.bearing(s,u)===3||R.bearing(s,u)!==1&&u.p%5>cat.p%5)?-1:1);
    Actors.draw(c,u.kind,0,me?-6:-3,(me||u.kind==='king'?106:99)+(hi&&!active?5:0),t+u.id*.42,{face,hit,power});
    c.restore();c.globalAlpha=1
  }
  if(!active){
    for(const a of lines)if(a.actor!==hot)route(c,future,a,false,false,t);
    for(const a of lines)if(a.actor===hot)route(c,future,a,true,false,t);
    if(select>0){
      for(const a of actions){
        if(a===aim&&a.hits.some(h=>h.to!==h.p&&future.units[h.id].hp))continue;
        route(c,s,a,aim===a,true,t)
      }
    }
  }
  for(const u of s.units){
    if(!u.hp)continue;
    if(active&&progress>.42&&(!active.after.units[u.id].hp||u.p!==active.after.units[u.id].p))continue;
    const [x,y]=xy(u.p);
    if(!u.id){
      if(future.units[0].p===u.p)markCat(x,y);
      continue
    }
    badge(c,x-44,y-45,u.id,u.id===select||hot===u.id);
    if(u.kind==='king'&&future.units[u.id].p===u.p){
      const hp=active&&progress>.43?active.after.units[u.id].hp:u.hp;
      box(c,x-8*u.max-4,y+37,16*u.max+8,15,6,'#3c2431','#ffe193',1);
      for(let i=0;i<u.max;i++)box(c,x-8*u.max+i*16+2,y+40,12,9,2,i<hp?'#ff6451':'#6c4f56',i<hp?'#ffce91':'#87615e',1)
    }
    if(u.id===select||u.id===off){
      box(c,x+18,y-56,38,29,7,'#105361','#aefff5',2.5);
      text(c,x+37,y-41,"쉼",'900 19px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif','#befff3')
    }else if(u.id===s.stolen&&!active){
      circle(c,x+40,y-43,15,'#202739','#e6c991',1);
      box(c,x+35,y-51,10,14,5,null,'#ffdaa5',2);box(c,x+32,y-44,16,10,2,'#ffdaa5')
    }
  }
  if(!active&&hover>=0&&aim){
    // 投影は一手後の移動先だけ。元の駒と番号は選択のため残す。
    for(const v of future.units){
      if(!v.hp||v.p===s.units[v.id].p)continue;
      const [x,y]=xy(v.p);
      circle(c,x,y,36,'#133549b5','#cdffec',2);
      Actors.draw(c,v.kind,x,y,70,t,{idle:false});
      if(!v.id)markCat(x,y);
    }
    for(const h of aim.hits) {
      const [x,y]=xy(h.p),[tx,ty]=xy(h.to);
      if(h.to!==h.p&&s.units[h.id].hp>h.damage){
        if(aim.kind!=='swap')box(c,tx-56,ty-57,112,109,4,null,'#015654',3);
        const d=tx>x?1:tx<x?3:ty>y?2:0;
        const len=Math.abs(tx-x)+Math.abs(ty-y);
        // 移動方向はマスの端に寄せ、中央の赤い射線を残す。
        const offset=aim.kind==='swap'?34:20;
        c.save();c.translate(-dy[d]*offset,dx[d]*offset);
        arrow(c,x+dx[d]*30,y+dy[d]*30,d,len-59,'#adfff8',7,16,'#074b50');
        c.restore();
        if(aim.kind==='swap'){
          c.save();c.translate(dy[d]*offset,-dx[d]*offset);
          arrow(c,tx-dx[d]*30,ty-dy[d]*30,(d+2)%4,len-59,'#adfff8',7,16,'#074b50');c.restore()
        }
      }
      if(h.damage)text(c,x+32,y-37,'−1','bold 26px Georgia','#fff9cf','#81222b',5)
    }
    const [x,y]=xy(hover);
    box(c,x-56,y-57,112,110,6,null,'#fffcd0',3)
  }
  c.restore()
}
function effects(canvas,vm,t){
  const c=canvas.getContext('2d');
  c.save();c.setTransform(2,0,0,2,90,90);c.clearRect(-45,-45,750,750);
  const {active:a,progress:q,steal,combo}=vm;
  if(steal){
    const [x,y]=xy(vm.s.units[steal].p),[tx,ty]=xy(vm.s.units[0].p);
    for(let j=0;j<16;j++){
      const k=Math.max(0,q-j*.018);
      star(c,mix(x,tx,k),mix(y,ty,k)-50*Math.sin(k*pi),19-j,'#a4fff6','#146565',1.5)
    }
    text(c,x,y-30*q,"훔쳤다!",'900 23px "Noto Serif KR", "Nanum Myeongjo", "AppleMyungjo",serif','#c0fff2','#0c3845',5)
  }
  if(a&&a.kind!=='cat'){
    const [x,y]=xy(a.from),col=a.actor?'#ff7452':'#64ffeb';
    if(a.kind==='king'){
      circle(c,x,y,30+q*124,null,col,8*(1-q));
      for(let i=0;i<4;i++)star(c,x+dx[i]*q*147,y+dy[i]*q*147,17*(1-q),'#fff5a3')
    }else if(a.cells.length&&q<.65){
      const [tx,ty]=xy(a.cells.at(-1)),k=Math.min(1,q/.46),bx=mix(x,tx,k),by=mix(y,ty,k);
      if(a.kind==='gun'||a.kind==='hook'){
        path(c,[x,y,bx,by],null,'#793839',9);
        path(c,[x,y,bx,by],null,col,5);
        if(a.kind==='hook'){
          c.setLineDash([7,6]);path(c,[x,y,bx,by],null,'#fff6bd',3);c.setLineDash([]);
        }
        circle(c,bx,by,13,'#fffbd5',col,5)
      }else if(a.kind==='push')arrow(c,x,y,a.d,50+92*k,col,15,33,'#fdf2b6');
      else {for(const j of [-1,1])star(c,bx,by+j*45*Math.sin(pi*k),19,'#ffffda',col,4)}
    }
    if(q>.4)for(const h of a.hits){
      const [tx,ty]=xy(h.p),k=(q-.4)/.6,kill=!a.after.units[h.id].hp;
      c.globalAlpha=1-k*k;
      for(let j=0;j<(kill?24:12);j++){
        const r=(kill?95:60)*ease(k)*(.5+(j%5)/10),ang=2.4*j;
        star(c,tx+Math.cos(ang)*r,ty+Math.sin(ang)*r+26*k*k,(kill?13:9)*(1-.65*k),j%2?'#ffcc59':'#fffce0','#b65a32',1)
      }
      c.globalAlpha=1;
      if(kill&&a.after.units[h.id].kind==='king'){
        c.save();c.translate(tx,ty-76*Math.sin(pi*k));c.rotate(k*2.2);c.scale(1+k,1+k);
        c.globalAlpha=1-k*k;
        path(c,[-15,8,-19,-11,-8,-2,0,-16,8,-2,19,-11,15,8],grad(c,-15,25,'#ffffba','#efa335','#fff283'),'#613325',2,true);
        star(c,0,1,6,'#cf2738','#723021',1);
        c.restore()
      }
      if(h.damage){
        const ff=a.actor&&h.id;
        text(c,tx,ty-20-k*31,ff?"적끼리 명중 −1":'−1',ff?'900 22px "Malgun Gothic", "Noto Sans KR", "NanumGothic",sans-serif':'bold 35px Georgia','#fffbd0','#641d29',6);
        if(combo>=2&&a.after.units[h.id].kind==='king')text(c,tx,ty+28-k*10,combo+" 연격!",'900 27px "Noto Serif KR", "Nanum Myeongjo", "AppleMyungjo",serif','#ffda68','#502031',5)
      }
    }
  }
  c.restore()
}
return {draw,effects,crest,dial,xy,ease};
})();
