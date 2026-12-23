// 行動記録の起点と射程に重ねる技の演出。光や粒子も毎回同じ時刻から描き直す。
window.Strikes=(()=>{
'use strict';
const pi=Math.PI,tau=pi*2,{sin,cos}=Math;
const clamp=k=>Math.max(0,Math.min(1,k));
const span=(k,lo,hi)=>clamp((k-lo)/(hi-lo));
const mix=(a,b,k)=>a+(b-a)*k;
const ease=k=>1-(1-k)**3;
const gold='#ffcf73',ivory='#fff7cb',ink='#341944',mint='#84ffec';
const glint=new Path2D('M-1 0 Q-.11 -.09 0 -1 Q.1 -.09 1 0 Q.1 .09 0 1 Q-.11 .09 -1 0');
const diamond=new Path2D('M0 -1L.7 0L0 1L-.7 0Z');
function gem(c,x,y,r,col,w=r,shape=glint){
  c.save();c.translate(x,y);c.scale(w,r);c.fillStyle=col;c.fill(shape);c.restore()
}
function paint(c,fill,line,width){
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
}
function oval(c,x,y,w,h,fill,line,width=1.5){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);paint(c,fill,line,width)
}
function line(c,x,y,tx,ty,color,width){
  c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);paint(c,null,color,width)
}
function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color+'cf');g.addColorStop(.55,color+'54');g.addColorStop(1,color+'00');
  oval(c,x,y,r,r,g)
}
function rotated(c,x,y,d){
  c.save();c.translate(x,y);c.rotate((d-1)*pi/2)
}

// 攻撃方向を右とした座標で描く。槍の柄は手元から、穂先は相手の手前で止める。
const lance=new Path2D('M0 0Q-16 -3 -37 -13L-32 -4L-48 -9L-40 0L-48 9L-32 4L-37 13Q-16 3 0 0Z');
const facet=new Path2D('M0 0L-37 -13L-29 -2L-37 0L-29 2L-37 13Z');
function thrust(c,a,m,end){
  const age=m.ms-m.impact;
  const form=span(m.ms,m.launch-46,m.launch);
  const vanish=span(age,12,Math.min(92,m.total-m.impact));
  if(!form||vanish===1)return;
  const vertical=a.d%2===0,side=(a.d===0||a.d===1)?1:-1;
  const y=side*(vertical?36:13);
  const x=vertical?(a.actor?-side*12:14):32;
  const length=mix(34,end-x,a.hits.length?m.flight:m.flight*.95);
  const along=length*(1-.7*vanish),tilt=side*(vertical?-20:-9)*m.flight;
  c.save();c.translate(x,y);c.rotate(Math.atan2(tilt,along));
  c.globalAlpha*=form*(1-vanish);
  const col=a.actor?'#ff7b44':mint;
  const dark=a.actor?'#81293c':'#372266';
  // 引き絞った糸が槍の稜線に変わり、金の石だけが一拍あとに消える。
  const w=Math.hypot(along,tilt);
  if(w>12){
    for(const i of [-1,1]){
      line(c,w*.22,15*i,w*.78,13*i,dark+'82',3.7);
      line(c,w*.2,15*i,w*.78,13*i,ivory,1.8);
      line(c,w*.4,21*i,w*.58,20*i,col,2)
    }
    line(c,0,0,w-9,0,dark,10);line(c,0,0,w-8,0,col,6);line(c,0,-1,w,0,'#fff',2);
  }
  c.translate(w,0);c.scale(.66*form+.34*m.flight,.86+.14*m.flight);
  c.fillStyle=dark;c.strokeStyle=ink;c.lineWidth=4.5;c.stroke(lance);c.fill(lance);
  c.strokeStyle=gold;c.lineWidth=1.6;c.stroke(lance);
  c.fillStyle=col;c.fill(facet);
  line(c,-34,0,0,0,'#fff',2.2);
  gem(c,-36,0,9,ivory,9,diamond);gem(c,-36,0,6,a.actor?'#ff4362':'#7444e5',6,diamond);
  gem(c,0,0,10,ivory,17);c.restore()
}

// 火球。手元にまとまった三つの火の粉を押し出す。影縫いだけ外炎が紫に反転する。
const outer=new Path2D('M5 -16C-13 -24 -20 -8 -54 -22L-44 -14Q-73 -18 -88 -5L-66 -7L-103 4C-80 1 -65 15 -42 9L-54 19C-29 11 -18 23 5 16Z');
const inner=new Path2D('M0 -12C-27 -17 -31 -4 -62 -10L-43 -3L-92 3L-47 4L-58 10Q-20 6 0 14Z');
function fireball(c,a,m,end,direct){
  const hot=a.actor?'#ff6924':'#ed477d',shade=a.actor?'#c32937':'#481c7a';
  const age=m.ms-m.impact;
  const v=a.d%2===0,sy=(a.d<2?1:-1)*(v?28:9);
  const sx=v?26:41;
  if(age<0){
    const lift=ease(m.charge);
    if(!lift)return;
    const u=m.flight**1.16,x=mix(sx,end,u),y=sy*(1-u);
    c.save();c.translate(x,y);c.rotate(Math.atan2(-sy,end-sx));
    const r=.18+.82*lift+.10*sin(pi*m.flight);
    if(m.flight){
      // 尾を伸ばしすぎて発射元の顔にかからないよう、進んだ距離で制限する。
      c.save();c.scale(Math.min(1,(x-sx+12)/103),r);
      c.fillStyle=shade;c.fill(outer);
      c.fillStyle=hot;c.fill(inner);
      line(c,-64,0,-4,0,'#ffbd54',4);
      for(let i=0;i<5;i++){
        const k=(m.flight*2+i*.2)%1;
        gem(c,-25-74*k,(i%2?-1:1)*(23-8*k),6*(1-k),ivory,18*(1-k))
      }
      c.restore()
    }else for(let j=0;j<3;j++){
      c.save();c.rotate(2*pi*j/3+m.charge*2.6);
      const d=34-18*m.charge;
      c.beginPath();c.moveTo(d*.6,-16);c.quadraticCurveTo(d+4,-8,d,2);
      paint(c,null,shade,3*lift);paint(c,null,gold,1.7*lift);
      gem(c,d,2,7*lift,ivory);c.restore()
    }
    c.scale(r,r);
    glow(c,0,0,36,hot);
    oval(c,0,0,17,17,hot,shade,3);
    oval(c,2,0,13,14,'#ff992d','#ffdd76',1.4);
    oval(c,2,0,10,9,'#ffde5b');
    gem(c,3,0,11,'#fff',15);c.restore()
  }else if(!direct){
    const k=m.after;
    c.save();c.translate(end,0);c.globalAlpha=1-k;
    for(let i=0;i<4;i++){
      c.rotate(pi/2);gem(c,7+k*17,0,9*(1-k),hot,14*(1-k));gem(c,7+k*17,0,6*(1-k),ivory)
    }
    c.restore()
  }else if(age<188){
    // その一体の手前で弾ける。貫通も二次爆発も描かない。
    const k=age/188,r=ease(k);
    c.save();c.translate(end+10,0);
    c.globalAlpha=1-k*k;
    glow(c,0,0,36+22*r,'#ff8831');
    for(let i=0;i<6;i++){
      c.rotate(tau/6);
      const ct=17+r*(i%2?18:26),size=12*(1-k);
      oval(c,ct,0,size*1.33,size,hot,shade,2.1);
      oval(c,ct-1,0,size,size*.77,gold);
      gem(c,ct,0,size*.75,ivory)
    }
    oval(c,0,0,13+22*r,15+28*r,null,'#ffe796',4*(1-k));
    gem(c,0,0,39*(1-r),ivory);gem(c,0,0,26*(1-r),'#fff',50*(1-r));c.restore()
  }
}

// 月兎の三日月針。穴を囲う金の弧と、ひと振りの細い針を接線に沿わせる。
const moon=new Path2D('M-8 -13C-15 3 -2 16 12 5C6 23 -24 16 -17 -5Q-15 -10 -8 -13Z');
const pin=new Path2D('M0 0Q-19 -4 -36 -6C-50 -6 -50 6 -36 6Q-19 4 0 0Z');
// 四方跳ね。枝分かれした小さな角と、角先から芽吹いた一枚の葉。
const twig=new Path2D('M-6 0Q-22 -3 -30 -16L-29 -7L-46 -14Q-35 -1 -13 0Q-35 1 -46 14L-29 7L-30 16Q-22 3 -6 0Z');
const leaf=new Path2D('M0 0Q-17 -16 -30 0Q-17 16 0 0Z');
const comet=new Path2D('M1 0L-10 -4L-14 -11L-18 -4L-29 0L-18 4L-14 11L-10 4Z');
function sprig(c,light,edge){
  c.lineWidth=4;c.strokeStyle=edge;c.fillStyle=gold;c.stroke(twig);c.fill(twig);
  c.stroke(leaf);c.fillStyle=light;c.fill(leaf);
  c.lineWidth=1.8;c.strokeStyle=ivory;c.stroke(leaf);
  line(c,-28,0,-5,0,edge,2);gem(c,-21,0,6,ivory,10,diamond);
  gem(c,0,0,8,'#fff',11)
}
// 横からは番号札の下へ。打撃光と針の終点を同じ位置にする。
const pinInset=22,pinHeight=13;
function jump(c,a,m,x,y,vm,q,lunar){
  // cells には着地できるマスだけが入る。四方への一斉射撃でも命中と空振りは個別。
  const [tx,ty]=Art.xy(q),dx=Math.sign(tx-x),dy=Math.sign(ty-y);
  const hit=a.hits.some(h=>h.p===q),f=m.flight,age=m.ms-m.impact;
  const branch=a.kind==='crown',scatter=Math.min(hit?152:113,m.total-m.impact);
  // 構えの四灯は角に直接描く。残光が消えたら、ほどけた分身の角を参照しない。
  if(age>=scatter||branch&&!f)return;
  const edge=a.actor?'#8c2e56':'#422365',light=a.actor?'#ff9587':mint;
  const side=a.from%5===4?-1:1,face=dx||side;
  // 角冠は枝先、王は月を支える星と外套の星から開く。
  const tip=branch&&vm.antlers?.[direction(a.from,q)];
  const [sx,sy]=branch?(Array.isArray(tip)?tip:[x,y]):
    [x+face*(a.actor?29:dx?45:dy<0?35:52),y+(a.actor?-25:dx?-6:dy<0?-13:3)];
  const ex=tx-dx*(hit?pinInset:0),ey=ty+(hit?(dx?pinHeight:-dy*pinInset):0);
  // 通常は上・右へ張り出す。上段と右端だけ予告に合わせて内側に返す。
  const rim=Art.alongRim(a.after,a);
  const bowX=dy?(rim?(a.actor?-86:126)*side:side*(branch&&dy>0?172:126))-(sx-x):0;
  const bowY=dx?(rim?(y<110?-86:86):a.from<5?126:branch?-164:-126)-(sy-y)-(ey-ty):0;
  const px=t=>mix(sx,ex,t)+2*t*(1-t)*bowX;
  const py=t=>mix(sy,ey,t)+2*t*(1-t)*bowY;
  const angle=t=>Math.atan2(ey-sy+2*(1-2*t)*bowY,ex-sx+2*(1-2*t)*bowX);
  if(f===0){
    const k=span(m.charge,.28,1);
    if(!k)return;
    // 分身の技はリラの針穴、敵自身の技はたわんだ耳から。
    const needle=vm.needle;
    c.save();c.translate(needle?needle[0]:sx,needle?needle[1]:sy);
    c.scale(k,k);c.rotate(angle(0)-1+k);
    glow(c,0,0,23,light);gem(c,0,0,11,ivory);
    c.strokeStyle=edge;c.lineWidth=2.5;c.stroke(moon);c.fillStyle=gold;c.fill(moon);
    c.restore();return
  }
  const fade=clamp(age/Math.min(98,m.total-m.impact));
  if(fade<1){
    // 二次曲線の一部をたどる。途中の駒には打撃光や着地点を出さない。
    const start=mix(f*.17,1,fade*fade),h=(f-start)/2;
    c.save();c.globalAlpha=1-fade;
    c.beginPath();c.moveTo(px(start),py(start));
    c.quadraticCurveTo(px(start)+h*(ex-sx+2*(1-2*start)*bowX),
                       py(start)+h*(ey-sy+2*(1-2*start)*bowY),px(f),py(f));
    paint(c,null,edge,6);paint(c,null,light,3.5);paint(c,null,ivory,1.4);
    for(let i=1;i<=6;i+=branch?2:1){
      const u=i/7;
      if(u<=start||u>=f)continue;
      const radius=sin(pi*(f-u))*(i%2?7:9);
      c.save();c.translate(px(u),py(u));c.rotate(angle(u));
      gem(c,0,i%2?-9:9,radius+2,edge);
      gem(c,0,i%2?-9:9,radius,ivory);c.restore()
    }
    c.restore()
  }
  if(age<0){
    c.save();c.translate(px(f),py(f));c.rotate(angle(f));
    const scale=.42+.58*ease(clamp(f*3))+.16*sin(pi*f);
    c.scale(scale,scale);glow(c,-25,0,27,light);
    if(branch){
      if(lunar){
        // 角先を模す一筋の月光。王の星図に戻るため、木の葉の代わりに星を引く。
        line(c,0,0,-45,0,ink,6);
        line(c,0,0,-45,0,light,3);
        gem(c,-10,0,15,ink,27,diamond);gem(c,-10,0,12,gold,23,diamond);
        gem(c,-10,0,8,edge,16,diamond);gem(c,-10,0,7,ivory);
        gem(c,-31,0,7,light,8,diamond);gem(c,-40,0,4,ivory);
      }else sprig(c,light,edge);
      c.restore();return
    }
    c.strokeStyle=edge;c.lineWidth=4;c.stroke(pin);c.fillStyle=gold;c.fill(pin);
    line(c,-35,-2,-3,0,ivory,2);oval(c,-37,0,5,2,edge);
    c.translate(-27,0);c.stroke(moon);c.fillStyle=light;c.fill(moon);
    c.strokeStyle=ivory;c.lineWidth=1.5;c.stroke(moon);
    gem(c,26,0,7,ivory,11);c.restore()
  }else{
    // 角先は葉に、月の針は三日月に戻る。空振り時は一片だけを小さく残す。
    const k=age/scatter;
    c.save();c.translate(ex,ey);c.rotate(angle(1));c.globalAlpha=1-k*k;
    const shape=branch?(lunar?comet:leaf):moon;
    for(let i=0;i<(hit?2:1);i++){
      c.save();c.rotate(i*pi+.86*ease(k));c.translate(0,(hit?34:9)*ease(k));
      c.scale(1-k*.5,1-k*.5);c.lineWidth=3;c.strokeStyle=edge;c.stroke(shape);
      c.fillStyle=hit?gold:light;c.fill(shape);gem(c,branch?-14:12,branch?0:5,8,ivory);c.restore()
    }
    c.restore()
  }
}

// 蜘蛛の糸は白銀の二重線。標的に接続して張力がかかった後だけ糸の長さが変わる。
const web=new Path2D();
for(let i=0;i<8;i++){
  const a=i*pi/4,b=a+pi/4;
  web.moveTo(0,0);web.lineTo(cos(a),sin(a));
  web.quadraticCurveTo(.66*cos((a+b)/2),.66*sin((a+b)/2),cos(b),sin(b))
}
function silk(c,a,m,end){
  const age=m.ms-m.impact,hit=a.hits[0],pulled=hit&&hit.to!==hit.p;
  const sx=29,sy=(a.d<2?1:-1)*(a.d%2===0?25:11);
  const draw=span(m.charge,.32,1),tension=clamp(age/46);
  const fade=hit?span(m.after,pulled ? .77 : .56,1):m.after;
  if(draw===0||fade===1)return;
  // 空振りは糸だけを手繰り、相手が元から隣なら捕縛だけを見せる。
  const length=pulled?mix(end,122,m.move):end;
  const reach=hit?length-(a.d%2===0?30:39):length;
  const x=mix(sx,reach,m.flight*(hit?1:1-fade));
  const y=mix(sy,a.d%2===0 ? .73*sy : sy,m.flight);
  const rim=a.actor?'#632560':'#30235c',thread=a.actor?'#ffbde6':'#83f2ff';
  c.save();c.globalAlpha=draw*(1-fade);
  if(m.flight>0){
    // 二本を広げて射出し、捕まえたら一本に撚る。細い白芯は小さな盤面でも残す。
    const wobble=(1-tension)*7+sin(pi*m.move)*1.5+fade*4;
    for(const side of [1,-1]){
      const h=wobble*side;
      c.beginPath();c.moveTo(sx,sy);
      c.bezierCurveTo(mix(sx,x,.3),sy+h*3,mix(sx,x,.7),y-h*3,x,y);
      paint(c,null,rim,6.8+2*tension);paint(c,null,thread,4.4+1.4*tension);
      paint(c,null,'#fff',2.4)
    }
    // 張力が対象から手元へ走る。引いている間に一度だけ通す。
    if(pulled&&age>0)for(let i=0;i<3;i++){
      const k=span(age,8+i*24,132+i*24);
      if(k>0&&k<1){
        const u=mix(x,sx,k),v=mix(y,sy,k),r=(11-i*2)*sin(pi*k);
        gem(c,u,v,r+2,rim,r*1.5);gem(c,u,v,r,'#fff',r*1.4)
      }
    }
  }
  if(hit&&age>=0){
    // 目と体力を隠さず、対象の両脇に糸を回す。
    const rx=34+11*sin(pi*tension)-4*m.move;
    for(const sign of [-1,1]){
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(length-rx,sign*33,length+rx,sign*41,length+rx,0);
      paint(c,null,rim,6);paint(c,null,thread,3.6);paint(c,null,'#fff',1.8)
    }
  }
  const r=draw*(14+5*tension-5*m.move+5*sin(pi*tension))*(1-.65*fade);
  c.translate(x,y);c.rotate(.9*m.charge+1.8*m.flight);c.scale(r,r);
  c.lineWidth=5/r;c.strokeStyle=rim;c.stroke(web);
  c.lineWidth=2.4/r;c.strokeStyle='#fff';c.stroke(web);c.restore()
}

// 交換前に足元を色分けし、同じ色の門を着地点まで運ぶ。
function gate(c,x,y,progress,scale,cold,landing){
  if(!scale)return;
  const col=cold?'#6cfff2':'#ffb8ee',edge=cold?'#344886':'#8d3c77';
  c.save();c.translate(x,y+35);
  if(landing>0){
    c.save();c.globalAlpha=sin(pi*landing);
    const w=35+24*landing,h=10+10*landing;
    oval(c,0,0,w,h,null,edge,5);oval(c,0,0,w,h,null,col,3);
    c.restore()
  }
  c.scale(scale,scale);
  oval(c,0,0,49,14,col+'55',edge,4);oval(c,0,0,49,14,null,col,2.5);
  for(let i=0;i<8;i++){
    const angle=i*pi/4+progress*2.4;
    const u=cos(angle)*47,v=sin(angle)*13-5;
    const size=7+5*sin(progress*pi+i*1.5);
    gem(c,u,v,size+2,edge,7,diamond);
    gem(c,u,v,size,col,5,diamond);
    gem(c,u,v-3,5,ivory,2)
  }
  c.restore()
}
function mirror(c,a,m,end){
  const f=m.flight,age=m.ms-m.impact,k=m.after;
  const y=(a.d%2===0?33:7)*(a.d<2?1:-1),x=a.d%2===0?14:34;
  const target=a.hits.length?end-20:end;
  const rim=a.actor?'#732456':'#3b346c';
  c.save();c.globalAlpha=1-span(k,.02,.34);
  for(const side of [-1,1]){
    const color=(side===-1)!==!!a.actor?'#89ffef':'#ffb3ed';
    const bend=side*(age<0?18:18+14*sin(pi*m.move));
    const dest=mix(x,target,f),h=y*(1-f)+4*f*(1-f)*bend;
    if(f){
      c.beginPath();c.moveTo(x,y);
      c.quadraticCurveTo((x+dest)/2,y*(1-.5*f)+2*f*bend,dest,h);
      paint(c,null,rim+'aa',4.5);paint(c,null,color,2.3);
    }
    const split=m.charge*clamp(1-age/60);
    if(split){
      c.save();c.translate(dest,h);c.rotate(side*.52);c.scale(split,split);
      gem(c,0,0,17,rim,14,diamond);gem(c,0,0,14,color,11,diamond);gem(c,0,0,10,'#fff',4);
      c.restore()
    }
  }
  c.restore()
}
// 軌跡は駒の背後へ。交差中も顔や敵の番号を横切らないようにする。
function trails(c,a,m){
  const [x,y]=Art.xy(a.from);
  const [tx,ty]=Art.xy(a.hits[0].p);
  function trace(sx,sy,ex,ey,actor){
    const cold=actor!==!!a.actor;
    const point=k=>Art.exchange(sx,sy,ex,ey,a.d,k,actor);
    const col=cold?mint:'#ffb8ee';
    c.beginPath();c.moveTo(sx,sy+35);
    for(let i=1;i<=12;i++){
      const [u,v]=point(m.move*i/12);
      c.lineTo(u,v+35)
    }
    paint(c,null,cold?'#344886':'#812d71',6);paint(c,null,col,3.3);
    for(let i=1;i<=3;i++){
      const [u,v]=point(m.move*(1-i*.22));
      gem(c,u,v+35,9-i,col,7-i,diamond)
    }
  }
  c.save();c.globalAlpha=.9*(1-span(m.after,.70,1));
  trace(x,y,tx,ty,true);
  trace(tx,ty,x,y,false);
  c.restore()
}
function mirrors(c,a,m,x,y){
  const scale=span(m.charge,.2,.95)*(1-span(m.after,.82,1));
  if(!a.hits.length){gate(c,x,y,m.progress,scale,!a.actor,0);return}
  const [tx,ty]=Art.xy(a.hits[0].p);
  // 足元の門は交差中だけ小さくし、交換の終点で波紋が最大になる。
  const landing=span(m.after,.70,1),size=scale*(1-.25*sin(pi*m.move));
  const from=Art.exchange(x,y,tx,ty,a.d,m.move,true);
  const to=Art.exchange(tx,ty,x,y,a.d,m.move,false);
  gate(c,...from,m.progress,size,!a.actor,landing);
  gate(c,...to,m.progress,size*span(m.charge,.53,1),!!a.actor,landing)
}

// 隣の有効なマスだけに一枚ずつ、王冠をかたどった弧の刃を送る。
const blade=new Path2D('M-22 -45Q-3 -28 -7 -12L8 0L-7 12Q-3 28 -22 45Q18 21 18 0Q18 -21 -22 -45Z');
const edge=new Path2D('M-22 -45Q18 -20 18 0Q18 20 -22 45Q29 23 29 0Q29 -23 -22 -45Z');
function slash(c,a,m,water){
  const charge=span(m.charge,.36,1),fade=span(m.ms-m.impact,0,Math.min(110,m.total-m.impact));
  if(!charge||fade===1)return;
  const color=a.actor?'#ff856b':mint,tip=48+64*m.flight**1.5;
  c.save();c.globalAlpha=charge*(1-fade);
  if(m.flight>0){
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(43,23*s);c.quadraticCurveTo(tip-27,32*s,tip,4*s);
      paint(c,null,ink+'99',5.3);paint(c,null,color,2.5);
      gem(c,tip-26,34*s,5,ivory,13)
    }
  }
  c.translate(tip-16,0);
  c.scale(.6+.4*charge,charge*(.69+.31*m.flight)*(1-.58*fade));
  c.fillStyle=ink;c.strokeStyle=ink;c.lineWidth=3;c.stroke(blade);c.fill(blade);
  c.fillStyle=color;c.strokeStyle=ivory;c.lineWidth=2;c.fill(edge);c.stroke(edge);
  if(water){
    c.rotate(pi/2);
    drop(c,0,-7,12,color)
  }else{
    gem(c,7,0,15,gold,13,diamond);gem(c,7,0,11,color,9,diamond);gem(c,7,0,9,'#fff',13)
  }
  c.restore()
}
function direction(from,p){
  if(from%5===p%5)return p<from?0:2;
  return p>from?1:3
}

// 声が左右の翼から二度広がる。射程の矢印や合わせ紋の輪と違い、術者のそばだけで消える。
function voice(c,t,color,rim,hushed=false){
  if(t<=0||t>=1)return;
  const k=hushed?1-t:t,reach=48+30*k,ht=12+21*k;
  for(const dir of [-1,1]){
    c.save();c.scale(dir,1);c.globalAlpha*=sin(pi*t)*.94;
    c.beginPath();
    c.moveTo(reach-10,-ht);
    c.quadraticCurveTo(reach+10,0,reach-10,ht);
    c.quadraticCurveTo(reach-5,0,reach-10,-ht);
    paint(c,color,rim,2.2);
    if(!hushed){
      gem(c,reach-4,0,8,ivory,4,diamond);
      gem(c,reach-9,ht,6,ivory)
    }
    c.restore()
  }
}
function answer(c,a,m,x,y,bell){
  if(m.ms>=m.impact)return;
  const gap=Motion.reply(a),fade=m.impact-gap;
  c.save();c.translate(x,y+(a.actor?2:14));
  if(!a.cells.length){
    // 封晶や盤外に向いた声は羽元で閉じ、射出も着弾も描かない。
    voice(c,m.ms/m.impact,'#cfbfed','#4b386f',true)
  }else{
    const rim=!a.actor?'#402161':bell?'#712440':'#153b66';
    voice(c,m.ms/fade,bell?gold:mint,rim);
    voice(c,(m.ms-gap)/fade,!a.actor?gold:bell?'#ff8475':'#60eadf',rim)
  }
  c.restore()
}

const bead=new Path2D('M0 -1.38 C-.2 -.92 -.78 -.35 -.78 .17 C-.78 1.16 .78 1.16 .78 .17 C.78 -.35 .2 -.92 0 -1.38 Z');
function drop(c,x,y,r,color){
  c.save();c.translate(x,y);c.scale(r,r);
  c.strokeStyle='#15294b';c.lineWidth=.5;c.stroke(bead);
  c.fillStyle=color;c.fill(bead);
  c.strokeStyle=ivory;c.lineWidth=.2;c.stroke(bead);
  oval(c,-.26,0,.16,.24,'#fff');c.restore()
}

// 王城の各面で最初の一度だけ、着弾に先がけて水鏡からミオが覗く。
// 腰から下は水面で切り、接地する駒や攻撃を放つ分身と区別する。
function reflection(c,x,y,age,t){
  const rise=ease(span(age,-112,10)),fade=span(t,.54,1);
  if(!rise||fade===1)return;
  c.save();c.translate(x,y);c.globalAlpha*=.94*rise*(1-fade);
  const w=44*rise,light=sin(pi*t);
  glow(c,0,-24,65,'#3ee9ef');
  oval(c,0,0,w,8,'#10779c','#124771',3);
  oval(c,0,0,w,7,null,mint,2);
  c.save();
  c.beginPath();c.rect(-56,-87,112,88);c.clip();
  Actors.draw(c,'mio',0,-23+(1-rise)*30+fade*13,87,(age+112)/400,
    {ally:true,bow:.18*span(t,.24,.53),pose:{offer:rise*.64+light*.36,smile:true,wind:(1-rise)*.7}});
  c.restore();
  for(const dir of [-1,1]){
    const dx=dir*w;
    line(c,dx*.32,2,dx,2,ivory,3);
    gem(c,dx+dir*5,-9-11*light,9,ivory)
  }
  line(c,-18,7,18,7,mint,3);c.restore()
}

// 同時に伝わる一撃。両端を同じ瞬間に結び、泡だけが攻撃された岸から対岸へ流れる。
function tide(c,vm){
  const a=vm.active,m=vm.motion,age=m.ms-m.impact;
  const t=span(age,0,Math.min(242,m.total-m.impact));
  const spirit=vm.firstRipple&&vm.freed?.mio;
  if(t===1||age<(spirit?-112:0))return;
  const [p,q]=a.after.pair,from=p===a.other?q:p;
  const [sx,sy]=Art.xy(from),[tx,ty]=Art.xy(a.other),mid=(p+q)/2;
  // 火球の通り道を空け、駒が立つ場合は水流をマスの境へ。両端は足元から出す。
  const flat=sy===ty,occupied=flat&&ClockRules.at(vm.s,mid);
  const dx=flat?0:6;
  let dy=41;
  if(flat){
    if(ClockRules.at(vm.s,mid+5))dy=24;
    else if(occupied)dy=42;
    else dy=vm.s.walls.includes(mid+5)?47:62
  }
  const x=u=>mix(sx,tx,u)+4*u*(1-u)*dx;
  const y=u=>mix(sy,ty,u)+26+4*u*(1-u)*dy;
  if(age>=0){
    c.save();c.globalAlpha*=.88*(1-span(t,.52,1));
    c.beginPath();c.moveTo(sx,sy+26);
    c.quadraticCurveTo((sx+tx)*.5+dx*2,(sy+ty)*.5+26+dy*2,tx,ty+26);
    paint(c,null,'#0b4369',12);paint(c,null,'#23b5dc',8);paint(c,null,'#b5fdfb',3);
    // 薄い飛沫が弧の表裏をなぞる。
    c.beginPath();
    const foam=u=>y(u)+sin(u*pi)*9*sin((u*2-t)*tau);
    for(let i=0;i<=32;i++)c.lineTo(x(i/32),foam(i/32));
    paint(c,null,'#17689e',4.2);paint(c,null,'#c5fff8',2.3);
    for(let i=0;i<5;i++){
      const u=(t*.46+i/5)%1,phase=sin(u*pi);
      const px=x(u),py=foam(u);
      oval(c,px,py,4*phase,4*phase,'#e7ffff','#1689a4',1);
      if(i%2===0)gem(c,px,py,10*phase,ivory)
    }
    c.restore()
  }
  if(spirit)reflection(c,x(.5)+(occupied?68:0),y(.5)+(occupied?60:0),age,t)
}

// 同じ拍にふたつの睡蓮が開く。紋からの打撃は足元から立ち上げ、押し出しや射線を描かない。
const petal=new Path2D('M0 0 Q-12 -12 0 -25 Q12 -12 0 0Z');
function ripples(c,a,m,mio){
  const t=span(m.ms-m.impact,0,Math.min(m.total-m.impact,211));
  if(t===1)return;
  const k=ease(t),light=a.actor?'#ff9581':mint,base='#064063';
  for(const q of a.after.pair){
    const [x,y]=Art.xy(q),h=a.hits.find(h=>h.p===q);
    const r=h?40+17*k:14+41*k;
    const low=mio&&h;
    c.save();c.translate(x,y+(low?29:h?21:4));c.globalAlpha=1-span(t,.56,1);
    // 片端が空でも波紋は両方に表示。駒がいる場合は顔を空けて裾を取り巻く。
    for(let i=0;i<2;i++){
      const w=r*(i ? .73 : 1),ry=w*(low?.36:.51);
      oval(c,0,0,w,ry,i?null:'#15dbc431',base,5);
      oval(c,0,0,w,ry,null,i?ivory:light,2.9)
    }
    for(const dir of [-1,1]){
      const sx=dir*r*.83,sy=-6-k*13;
      gem(c,sx,sy,10,ivory);gem(c,-sx,-sy,6,gold);
      drop(c,dir*(r-2),-13-14*sin(t*pi),6,light)
    }
    c.translate(0,low?1:h?10:0);
    c.scale(.6+.4*k,.65+.35*k);
    for(let i=-2;i<=2;i++){
      c.save();c.rotate(i*(.4+k*.26));
      c.lineWidth=3;c.strokeStyle=base;c.stroke(petal);
      c.fillStyle=i?light:ivory;c.fill(petal);
      c.strokeStyle=ivory;c.lineWidth=1.4;c.stroke(petal);c.restore()
    }
    gem(c,0,-7,14,gold,21);gem(c,0,-7,9,'#fff',15);
    if(mio){
      // 見開いた水門の冠が水面に映る。二つの紋で同じ拍、同じ高さ。
      c.save();
      c.globalAlpha*=sin(pi*t);
      c.translate(0,h?1:-12*sin(pi*t)-5);
      c.scale(.91,h?.62:.71);
      c.strokeStyle=base;c.lineWidth=7;c.stroke(diadem);
      c.fillStyle='#09619b';c.fill(diadem);
      c.strokeStyle=gold;c.lineWidth=3.7;c.stroke(diadem);
      drop(c,0,0,10,mint);
      c.restore()
    }
    if(h?.via){
      const col=h.id?light:'#ff7973';
      glow(c,0,-21,44,col);
      gem(c,0,-19,56*(1-k),ivory,26*(1-k));
      gem(c,0,-19,45*(1-k),'#fff',39*(1-k))
    }
    c.restore()
  }
}
// 命中の光は武器が触れた位置に残す。奥へ流れる風は押し出せたときだけ。
function impact(c,a,m,unit,h,friendly,d){
  const age=m.ms-m.impact,k=clamp(age/164),e=ease(k);
  if(k>=1)return;
  const fire=a.kind==='gun',spear=a.kind==='push';
  const col=friendly?gold:!unit.id?'#ff7578':fire?'#ff9a37':mint;
  const rim=fire?'#b93135':friendly?'#99265a':!unit.id?'#872939':'#433267';
  c.save();
  if(ClockRules.isLeap(a.kind))c.translate(-pinInset,(d===1?1:d===3?-1:0)*pinHeight);
  else c.translate(fire?-26:-14,spear?(a.d%2===0?16:4)*(a.d>1?-1:1):0);
  c.globalAlpha=1-k*k;
  if(spear&&unit.hp){
    if(unit.p!==h.p){
      c.save();c.translate(14+122*m.move,0);
      for(const sign of [-1,1]){
        const x=-14-58*m.move,y=sign*24;
        c.beginPath();c.moveTo(x,y*.6);c.quadraticCurveTo(-38,y*1.8,-12,y);
        paint(c,null,rim+'88',6);paint(c,null,ivory,2.5)
      }
      c.restore()
    }else{
      // 押し切れずに跳ね返った二重の衝撃波。
      for(const r of [23,31]){
        const x=46-10*e;
        c.beginPath();c.arc(x-r,0,r,-.89,.89);paint(c,null,rim,6);paint(c,null,gold,3)
      }
    }
  }
  if(!fire){
    const r=1-e;
    glow(c,0,0,41+10*r,col);
    gem(c,0,0,40*r+11,col,48*r+10);gem(c,0,0,31*r+10,'#fff',39*r+9);
    oval(c,0,0,6+8*e,9+23*e,null,ivory,2.4*(1-k))
  }
  // 一撃の火花は固定本数。被弾方向を正面として扇状に散らす。
  const count=fire?6:friendly?13:9;
  if(k<.04){c.restore();return}
  for(let i=0;i<count;i++){
    const t=(i*2.4+.6),r=e*(35+i%4*9);
    const x=cos(t)*r*.83+e*12,y=sin(t)*r;
    line(c,x*.76,y*.66,x,y,rim,4*(1-k));
    line(c,x*.76,y*.66,x,y,i%2?col:ivory,2.7*(1-k));
    if(i%3===0)gem(c,x,y,8*(1-k),ivory)
  }
  c.restore()
}
const crown=new Path2D('M-18 9L-23 -12L-10 -3L0 -18L10 -3L23 -12L18 9ZM-17 14H17');
const coronet=new Path2D('M-10 12Q-28 6 -33 -14L-20 -6Q-20 -16 -15 -21Q-16 -4 -7 0L0 -10L7 0Q16 -4 15 -21Q20 -16 20 -6L33 -14Q28 6 10 12L0 18Z');
const diadem=new Path2D('M0 -22C-4 -16 -11 -11 -9 -5Q-19 0 -23 -10Q-14 -9 -19 -16C-28 -22 -37 -5 -23 4L-19 9Q-6 9 0 15Q6 9 19 9L23 4C37 -5 28 -22 19 -16Q14 -9 23 -10Q19 0 9 -5C11 -11 4 -16 0 -22Z');
const bellCrown=new Path2D('M-25 10C-13 1 -23 -19 0 -19C23 -19 13 1 25 10L26 15Q0 20 -26 15Z');
function chime(c,m){
  const t=m.after,ring=span(m.bell,m.impact,m.total);
  voice(c,span(t,ring,.92),gold,'#622340');
  c.save();c.rotate(.3*sin(t*7*pi)*(1-t));
  oval(c,0,-22,6,6,null,ink,7);
  oval(c,0,-22,6,6,null,gold,3);
  glow(c,0,0,53,'#ffc655');
  c.strokeStyle=ink;c.lineWidth=6;c.stroke(bellCrown);
  c.fillStyle='#ffb53e';c.fill(bellCrown);
  c.strokeStyle=ivory;c.lineWidth=2.5;c.stroke(bellCrown);
  oval(c,0,13,24,4,'#792845',ivory,2);
  gem(c,0,-3,14,'#993152',13,diamond);
  gem(c,0,-3,9,ivory,9,diamond);
  c.rotate(-.68*cos((t-ring)*6*pi)*(1-t));
  line(c,0,13,0,24,gold,3);
  oval(c,0,24,6,6,'#ee3764',ink,4);
  oval(c,0,24,6,6,null,ivory,2);
  c.restore()
}
// 交差した黒い糸が両手から滑り落ち、金糸だけが月の縁につながる。
function unbind(c,m){
  const t=m.after,ring=span(m.bell,m.impact,m.total);
  const open=ease(span(t,0,ring)),fall=span(t,.08,.68),light=ease(span(t,ring,.92));
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    const x=20+open*29;
    c.beginPath();
    c.moveTo(-9,13+33*fall);
    c.bezierCurveTo(8,17+18*fall,x,3+31*fall,x,19+32*fall);
    c.bezierCurveTo(x,42+29*fall,20,10+45*fall,-26,28+45*fall);
    c.globalAlpha*=1-fall;paint(c,null,'#311839',6);paint(c,null,'#8753aa',1.8);
    c.restore()
  }
  c.save();c.translate(0,23-34*open);
  c.scale(open,open);
  glow(c,0,0,59,'#ffcb61');
  oval(c,0,0,23,23,'#ffe197',ink,5);
  c.save();c.beginPath();c.arc(0,0,22,0,tau);c.clip();
  oval(c,7*light,-9*light,21,21,'#231739');
  c.restore();
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    c.beginPath();c.moveTo(0,22);
    c.bezierCurveTo(26,23,47,0,54,14);
    c.bezierCurveTo(58,27,24,10,31,-9);
    paint(c,null,ink,4);paint(c,null,gold,2);
    gem(c,31,-9,6+7*light,ivory);c.restore()
  }
  gem(c,16,-16,8+11*light,ivory);
  c.restore()
}
// 影の裾がほぐれ、舞い上がる光に変わる。王冠の余韻は勝利時だけ。
function free(c,m,u){
  const kind=u.kind,water=u.skin==='mio';
  const k=m.release,t=m.after,lord=ClockRules.isLord(u);
  if(!k)return;
  c.save();
  c.globalAlpha=1-span(t,.68,1);
  if(k<1)for(const side of [-1,1]){
    c.save();c.scale(side,1);
    const x=36+17*k,y=30-76*k;
    c.beginPath();c.moveTo(0,38);c.bezierCurveTo(49,38,34,15,x,y);
    paint(c,null,'#341648',11*(1-k));paint(c,null,'#cd8dfd',3*(1-k));
    gem(c,x,y,11*(1-k),ivory);c.restore()
  }
  const count=lord?18:9;
  for(let i=0;i<count;i++){
    const u=ease(span(t,i%3*.048,.98));
    const x=sin(2.4*i)*((lord?60:39)*u+9),y=34-u*(39+(i*17)%76);
    gem(c,x,y,(lord?9:6)*sin(pi*u*.82),i%3===0?mint:ivory,6,i%2?diamond:glint)
  }
  if(lord){
    if(u.skin==='moon'){unbind(c,m);c.restore();return}
    // 章の主の一礼を見せたあと、固有の冠が金のしるしになる。
    const grove=kind==='crown',bell=u.skin==='shirabe',shape=water?diadem:grove?coronet:crown;
    const q=ease(span(t,bell ? .24 : grove||water ? .35 : .15,.78));
    const size=q*(1+.25*sin(pi*q));
    if(bell&&size>0){
      c.translate(0,26-42*q);c.scale(size,size);chime(c,m)
    }else if(size>0){
      c.translate(0,28-45*q);c.rotate(water?0:(1-q)*.72);c.scale(size,size);
      if(water)for(const side of [-1,1]){
        line(c,side*26,-4,side*28,7,gold,2.4);
        drop(c,side*28,7,6,mint);
        gem(c,side*(27+22*q),4-26*q,10,ivory)
      }
      glow(c,0,0,55,'#ffcd59');c.strokeStyle=ink;c.lineWidth=6;c.stroke(shape);
      c.fillStyle='#ffd76a';c.fill(shape);c.strokeStyle=ivory;c.lineWidth=2.5;c.stroke(shape);
      gem(c,0,grove?4:-1,10,grove?'#19575f':'#b4513c',9,diamond);
      gem(c,0,grove?4:-1,6,water?'#ff6579':mint,5,diamond);
      gem(c,grove?32:21,-12,10,ivory)
    }
  }
  c.restore()
}
// リラにはほどける影がない。足元の魔法が左右に割れ、光が落ちる。
function defeat(c,m){
  const k=m.release;
  if(!k)return;
  c.save();c.globalAlpha=1-span(m.after,.5,.95);
  for(const sign of [-1,1]){
    c.save();c.translate(sign*k*19,32+11*k);c.scale(sign,1);c.rotate(.47*k);
    c.beginPath();c.ellipse(0,0,35,11,0,-1.44,1.44);
    paint(c,null,ink,5);paint(c,null,mint,2);
    for(let i=0;i<3;i++){
      const u=span(m.after,i*.085,.93);
      gem(c,8+14*i+6*u,26*u*u-12+i*4,8*sin(pi*u),i===1?ivory:mint,4,diamond)
    }
    c.restore()
  }
  c.restore()
}
function letters(c,msg,x,y,font,color,rim){
  c.font=font;c.textAlign='center';c.textBaseline='middle';
  c.lineWidth=5;c.strokeStyle=rim;c.strokeText(msg,x,y,109);
  c.fillStyle=color;c.fillText(msg,x,y,109)
}
// 交換と引き寄せには数値も打撃の光も出さない。数字は実際の行き先へ追従。
function damage(c,a,m,h,combo,off){
  const [x,y]=Art.xy(h.p),u=a.after.units[h.id],lord=ClockRules.isLord(u);
  const friendly=ClockRules.friendly(a,h);
  if(!h.via){
    const d=a.d===4?direction(a.from,h.p):a.d;
    rotated(c,x,y,d);impact(c,a,m,u,h,friendly,d);c.restore()
  }
  if(!u.hp){
    c.save();c.translate(x,y);
    if(h.id)free(c,m,u);else if(a.after.out!=='win')defeat(c,m);
    c.restore()
  }
  const [tx,ty]=Art.xy(u.p),t=m.after,scale=1+.16*sin(pi*clamp((m.ms-m.impact)/112));
  c.save();c.translate(mix(x,tx,m.move),mix(y,ty,m.move));c.globalAlpha=1-span(t,.75,1);
  const rests=h.id===off&&u.hp;
  c.save();c.translate(friendly||rests?0:h.via?10:22,(friendly?-45:-35)-17*ease(t));c.scale(scale,scale);
  if(friendly)letters(c,"적끼리 공격 −1",0,0,'900 20px "OPW Sans KR",sans-serif',ivory,'#722043');
  else if(h.via)letters(c,"문양 −1",0,0,'900 23px "OPW Sans KR",sans-serif',ivory,h.id?'#094258':'#9b2135');
  else letters(c,'−1',0,0,'bold 31px Georgia','#fff6dd',h.id?'#81303b':'#bd153c');
  c.restore();
  if(combo>=2&&lord&&h.id!==a.actor){
    letters(c,combo+" 연속 공격!",0,u.hp?31:26,'900 23px "OPW Serif KR",serif',gold,ink)
  }
  c.restore()
}
function draw(c,vm){
  const a=vm.active,m=vm.motion;
  if(!a||a.kind==='cat')return;
  const [x,y]=Art.xy(a.from),holder=ClockRules.provider(a.after,a.source||a.actor);
  c.save();c.lineJoin=c.lineCap='round';
  if(holder.kind==='echo')answer(c,a,m,x,y,holder.skin==='shirabe'||holder.loan);
  if(!a.cells.length){c.restore();return}
  if(a.other!=null&&a.after.loan)tide(c,vm);
  if(ClockRules.isLeap(a.kind)){
    for(const q of a.cells)jump(c,a,m,x,y,vm,q,holder.skin==='moon')
  }else if(a.kind==='king'){
    const water=holder.skin==='mio';
    for(const p of a.cells){
      rotated(c,x,y,direction(a.from,p));slash(c,a,m,water);c.restore()
    }
  }else{
    rotated(c,x,y,a.d);
    const end=122*a.cells.length,direct=a.hits.some(h=>!h.via);
    if(a.kind==='push')thrust(c,a,m,direct?108:122);
    if(a.kind==='gun')fireball(c,a,m,end-(direct?36:0),direct);
    if(a.kind==='hook')silk(c,a,m,end);
    if(a.kind==='swap')mirror(c,a,m,end);
    c.restore();
    if(a.kind==='swap')mirrors(c,a,m,x,y)
  }
  if(m.ms>=m.impact){
    if(a.other!=null)ripples(c,a,m,!!a.after.loan);
    for(const h of a.hits)if(h.damage)damage(c,a,m,h,vm.combo,vm.off)
  }
  c.restore()
}
return {draw,trails};
})();
