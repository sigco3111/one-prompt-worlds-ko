/* 王城の初訪問。駒を増やさず、実際の二つの紋に光を運ぶ。盤の座標は 660 四方。 */
window.Blessing=(()=>{
'use strict';
const pi=Math.PI,{sin,cos}=Math;
const gifts={crown:[143,412],echo:[517,412]};
const gold='#ffdc85',pearl='#fffbe1',mint='#81fff7';
const part=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
function smooth(p,a,b){ const k=part(p,a,b);return k*k*(3-2*k) }
function stroke(c,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function glow(c,x,y,r,color){
  const light=c.createRadialGradient(x,y,1,x,y,r);
  light.addColorStop(0,color);light.addColorStop(1,color+'00');
  c.fillStyle=light;c.fillRect(x-r,y-r,2*r,2*r)
}
const glint=new Path2D('M0 -1Q.09 -.16 .76 0Q.09 .16 0 1Q-.09 .16 -.76 0Q-.09 -.16 0 -1');
function star(c,x,y,r,color=pearl){
  c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=color;c.fill(glint);c.restore()
}
function ring(c,x,y,w,h,color,width=2){
  c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);stroke(c,color,width)
}
const drop=new Path2D('M0 -15C-2 -8 -10 -1 -10 6C-10 18 10 18 10 6C10 -1 2 -8 0 -15Z');
function dew(c,x,y,r,angle){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r/10,r/10);
  c.fillStyle=mint;c.fill(drop);c.strokeStyle=pearl;c.lineWidth=2;c.stroke(drop);
  star(c,-3,4,5,'white');c.restore()
}
// 水面からすくい上げる二枚の波。ミオが手を上げると細い飛沫だけが残る。
const crest=new Path2D('M-11 0 Q51 -21 46 -92 Q71 -81 55 -52 Q91 -89 76 -148 C121 -124 92 -53 78 -36 Q113 -55 111 -80 Q130 -21 56 -1Z');
const foam=new Path2D('M13 -6 Q92 -35 83 -116 M74 -15 Q95 -32 97 -39');
function fountain(c,p){
  const rise=Art.ease(p/.16),opening=smooth(p,.12,.4),fall=smooth(p,.68,.97);
  c.save();
  c.scale(.2+.8*rise,1);
  const water=c.createLinearGradient(0,-160,0,15);
  water.addColorStop(0,'#acffff');water.addColorStop(.58,'#38e4ffb3');water.addColorStop(1,'#15539077');
  c.fillStyle=water;
  c.beginPath();c.ellipse(0,0,114,24,0,0,2*pi);c.fill();
  ring(c,0,0,121,24,mint,3);
  ring(c,0,0,83+24*opening,16,pearl);
  ring(c,0,0,141+15*opening,34,'#affffcb3');
  c.save();
  c.globalAlpha*=1-opening;
  c.scale(.7+rise*.3,rise);
  c.beginPath();c.moveTo(-77,0);c.quadraticCurveTo(-22,-37,-68,-146);
  c.quadraticCurveTo(-58,-158,-36,-135);c.quadraticCurveTo(-45,-190,-18,-172);
  c.quadraticCurveTo(-9,-205,0,-217);c.quadraticCurveTo(18,-187,15,-161);
  c.quadraticCurveTo(54,-192,34,-127);c.quadraticCurveTo(60,-165,71,-146);
  c.quadraticCurveTo(22,-37,77,0);c.closePath();
  c.fillStyle=water;c.fill();stroke(c,mint,3);
  for(let i=-2;i<=2;i++){
    const top=-165-26*cos(i);
    c.beginPath();c.moveTo(i*24,0);c.quadraticCurveTo(i*12,-76,i*22,top);
    stroke(c,i%2?mint:pearl,3);
    star(c,i*22,top-20,10)
  }
  ring(c,0,-147,84,14,pearl,2);
  c.restore();
  for(const side of [-1,1]){
    c.save();c.scale(side*(.7+.4*opening),rise*(1.25-.78*opening));
    c.fillStyle=water;c.fill(crest);c.strokeStyle='#afffff';c.lineWidth=2;c.stroke(crest);
    c.strokeStyle='#ffffffd9';c.lineWidth=3;c.stroke(foam);
    c.restore()
  }
  for(let i=0;i<14;i++){
    const k=.31+(i*5%14)/17;
    const h=186*k*rise*(1-.42*opening)+fall*75;
    const x=(i%2?1:-1)*(46+(i*23%81)+32*opening);
    if(i%3)star(c,x,-h,4+k*6);
    else dew(c,x,-h,4+k*3,x*.002)
  }
  c.restore()
}

// リラの針から三人へ。合流した線は盤外へ続く金糸と同じ胸元へ結ぶ。
function circleOfFriends(c,p,vm,[lx,ly]){
  const rise=Art.ease(p/.21),leave=smooth(p,.61,.88);
  c.save();c.globalAlpha*=rise*(1-leave);
  for(const id of ['crown','echo']){
    const [x,y]=gifts[id],horn=id==='crown',met=vm.freed[id];
    const color=horn?'#85ffc5':'#ffc594';
    c.beginPath();c.moveTo(lx,ly);
    c.bezierCurveTo(lx,ly-96,x+(horn?-61:61),y+168,x,y);
    stroke(c,'#915139b0',6);stroke(c,gold,3);stroke(c,pearl,1.4);
    c.save();c.translate(x,y-41+46*(1-rise+leave));
    glow(c,0,0,135,color);
    ring(c,0,1,99,99,gold);
    c.save();c.rotate(.7*p);c.setLineDash([4,9]);ring(c,0,1,92,92,pearl);c.restore();
    for(let j=0;j<6;j++){
      const angle=j*pi/3+.63+.4*p;
      star(c,99*cos(angle),99*sin(angle),10+3*sin(angle+6*p));
    }
    const send=sin(pi*smooth(p,.32,.68));
    Actors.draw(c,met?(horn?'crown':'shirabe'):(horn?'horn':'bell'),0,met?0:8,met?163:150,p,{
      ally:true,bow:horn?.28*send:0,skill:'king',pose:{launch:send,drive:.5*send}
    });
    if(send>0){
      glow(c,0,41,34*send+2,color);star(c,0,41,23*send)
    }
    c.restore()
  }
  star(c,lx,ly,16);
  c.restore()
}

// 水門が開いた瞬間の両翼から水滴を飛ばす。放った後はお辞儀をしても始点を動かさない。
function send(c,p,s,q,side,x,y,size){
  if(p<.23||p>=1)return;
  const occupied=ClockRules.at(s,q);
  const [cx,cy]=Art.xy(q),tx=cx+(occupied?41:0),ty=cy+(occupied?18:0);
  const sx=x+side*size*.39,sy=y+size*.12;
  const flight=part(p,.42,.75),bloom=part(p,.75,1);
  const bx=Math.max(42,Math.min(618,sx+side*(sy-ty)*.52)),by=ty+(sy-ty)*.48;
  const at=k=>{
    const u=1-k;
    return [sx*u*u+2*bx*k*u+tx*k*k,sy*u*u+2*by*k*u+ty*k*k]
  };
  const [ax,ay]=at(flight);
  c.save();
  c.globalAlpha*=smooth(p,.23,.41)*(1-smooth(p,.75,.84));
  if(flight>0){
    const start=Math.max(0,flight-.48+bloom*.58);
    c.beginPath();
    for(let j=0;j<=12;j++)c.lineTo(...at(start+(flight-start)*j/12));
    stroke(c,'#114d8dad',16);stroke(c,'#10e2ed',10);stroke(c,'#f2ffff',4);
    for(let j=0;j<7;j++){
      const [fx,fy]=at(start+(flight-start)*j/7);
      star(c,fx+side*(j%2?-11:15),fy,4+j)
    }
  }
  c.globalAlpha*=1-smooth(p,.73,.8);
  glow(c,ax,ay,51,'#52f9ff');dew(c,ax,ay,13,0);star(c,ax-10,ay+6,14);
  c.restore();
  if(!bloom)return;
  c.save();c.translate(tx,ty);
  c.globalAlpha*=1-smooth(bloom,.37,1);
  const r=(occupied?30:40)+Art.ease(bloom)*(tx>610?8:20);
  c.save();c.globalAlpha*=.36;glow(c,0,0,r+18,'#44ffff');c.restore();
  ring(c,0,0,r,r,mint,3);ring(c,0,0,r+5,r+5,gold);
  for(let i=0;i<8;i++){
    c.rotate(pi/4);
    star(c,0,-r-4,i%2?8:16)
  }
  c.restore()
}
// 足元の波が羽衣をほどく。輪郭の消える位置から雫が舞い上がる。
function dissolve(c,x,y,size,p){
  c.save();c.translate(x,y);
  const spread=Art.ease(p);
  for(let i=0;i<19;i++){
    const age=part(p,(i*7%19)/35,.92+(i%3)*.04);
    if(age<=0||age>=1)continue;
    const angle=i*2.4;
    const px=cos(angle)*size*(.27+.32*age);
    const py=size*(.31+.15*sin(angle)-.9*age);
    const r=sin(pi*age);
    c.save();c.globalAlpha*=r;
    if(i%3)star(c,px,py,6+7*r);
    else dew(c,px,py,3+3*r,px*.003);
    c.restore()
  }
  c.globalAlpha*=sin(pi*p);
  ring(c,0,size*(.43-.3*spread),size*(.41+.14*spread),10,mint,3);
  c.restore()
}
function draw(c,vm,needle){
  const {id,p}=vm.visit,royal=id==='N24',short=id==='N20';
  const x=royal?330:short?391:406,y=royal?307:short?448:425;
  const size=royal?175:short?151:192;
  const rise=Art.ease(p/.24),leave=smooth(p,.69,.93),spread=smooth(p,.21,.425);
  c.save();c.lineCap=c.lineJoin='round';
  c.save();c.globalAlpha*=rise*(1-smooth(p,.69,.98));
  c.beginPath();c.roundRect(24,24,612,612,9);c.fillStyle='#1516388c';c.fill();c.restore();
  if(royal)circleOfFriends(c,p,vm,needle);
  c.save();c.globalAlpha*=smooth(p,0,.1)*(1-smooth(p,.74,.98));
  c.translate(x,y+size*.43);
  glow(c,0,-54,155,'#0cbfdc');
  fountain(c,p);
  c.restore();
  const lift=Art.ease((p-.07)/.21),nod=sin(pi*smooth(p,royal?.24:.52,royal?.55:.82));
  const fade=part(p,.71,.97);
  c.save();c.globalAlpha*=smooth(p,.07,.2)*(1-leave);
  c.translate(x,y+size*(.4*(1-lift)-.13*leave));
  if(vm.freed.mio){
    Actors.draw(c,'mio',0,0,size*(.82+.18*lift),p,{
      ally:true,bow:.27*nod,pose:{offer:spread,smile:!royal,wind:.6*(1-spread),drive:.4*spread}
    });
  }else{
    // まだ出会っていない旧記録でも紋は使える。顔と名前を見せず、雫の刺繍で応える。
    c.beginPath();c.arc(0,0,54,0,pi*2);c.fillStyle='#114865';c.fill();stroke(c,gold,4);
    c.setLineDash([5,6]);ring(c,0,0,45,45,mint);c.setLineDash([]);dew(c,0,0,21,0)
  }
  c.restore();
  if(vm.freed.mio&&fade>0&&fade<1)dissolve(c,x,y,size,fade);
  send(c,p,vm.s,vm.s.pair[0],-1,x,y,size);
  send(c,p,vm.s,vm.s.pair[1],1,x,y,size);
  c.restore()
}
return {draw,gifts}
})();
