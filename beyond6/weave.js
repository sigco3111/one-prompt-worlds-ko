/* 金糸と影の受け渡し。駒や粒子を保持せず、その瞬間の位置を行動記録から描く。 */
window.Weave=(()=>{
'use strict';
const pi=Math.PI,tau=2*pi, {sin,cos}=Math;
const ease=x=>x*x*(3-2*x);
const part=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a)));
const smooth=(x,a,b)=>ease(part(x,a,b));
const mix=(a,b,k)=>a+(b-a)*k;
const gold='#ffda69',ivory='#fffbd8',teal='#91fff4';
const starPath=new Path2D('M0 -1Q.1 -.14 .74 0Q.09 .11 0 1Q-.09 .11 -.74 0Q-.1 -.14 0 -1');
const eyes=new Path2D('M-14 -4L-4 0 Q-5 5 -10 3 Q-14 1 -14 -4 M14 -4L4 0 Q5 5 10 3 Q14 1 14 -4');
function glint(c,x,y,r,f){
 c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=f;c.fill(starPath);c.restore()
}
function line(c,w,color){
 c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function filament(c,width=1){
 line(c,4.5*width,'#7030499c');line(c,2.9*width,'#ffb441');line(c,1.25*width,ivory)
}
function oval(c,x,y,w,h,f,edge){
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
 c.fillStyle=f;c.fill();if(edge)line(c,1.6,edge)
}
// 針を構える、引く、溜める、振り抜く。それぞれの姿勢を重ねられるようにする。
function poses({select,active:a,steal,progress:q,motion:m,spell}){
 if(select)return {lila:{ready:1}};
 if(steal)return {
   lila:{d:spell.d,ready:1-.5*smooth(q,.2,.72),pull:sin(pi*smooth(q,0,.94))},
   tug:{react:sin(pi*smooth(q,.07,.72))}
 };
 if(!a||a.kind==='cat')return {};
 const {ms,wind,drive,impact,launch}=m;
 const pose={wind,drive,d:a.d,launch:smooth(ms,launch-40,launch)*(1-smooth(ms,impact+Math.min(80,(m.total-impact)*.45),Math.min(m.total,impact+170)))};
 if(a.actor)return {enemy:pose};
 const rise=1-(1-part(ms,0,144))**3;
 const fall=smooth(ms,impact+24,Math.min(impact+184,m.total));
 return {rise:rise*(1-fall),fall,lila:{...pose,ready:.5*(1-smooth(ms,0,launch)),cast:drive}}
}
// 予告の下を通す縫い糸。方向を狙っている間は強さを落とす。
function link(c,x,y,sx,sy,t,aim,face,ally){
 c.save();
 c.globalAlpha=ally?.79:aim?.26:.69;
 const tx=x+face*39,ty=y-29;
 c.beginPath();c.moveTo(tx,ty);
 c.bezierCurveTo(tx+face*61,ty-27,sx+(ally?(x-sx)*.14:face*72),sy+54,sx,sy+42);
 line(c,3.7,'#54273b94');line(c,2.4,'#ffa42b');
 c.setLineDash([5,6]);c.lineDashOffset=t*10;line(c,1.7,ivory);
 c.restore()
}
// 札の結び目と同じ印をリラに近い盤縁に出す。角では内側へずらして影の走る長さを残す。
// 影の出発点は駒の中心より41下なので、盤外からも同じ基準で返す。
function edge(x,y){
 const side=Math.abs(x-330)>=Math.abs(y-330);
 if(side)return [x>=330?639:21,y+(y>330?-96:96)-41];
 return [x+(x>330?-116:116),(y>330?639:21)-41]
}
function knotMark(c,vm,x,y,t){
 const q=vm.steal?vm.progress:0;
 if(q>.72)return;
 c.save();c.translate(x,y+41);c.globalAlpha=1-smooth(q,.18,.72);
 const size=.95+.05*sin(t*4)+.10*sin(Math.PI*smooth(q,0,.54));
 c.scale(size,size);
 oval(c,0,0,18,18,'#231941',gold);
 c.beginPath();c.moveTo(0,0);
 for(const d of [1,-1])c.bezierCurveTo(21*d,-27,21*d,27,0,0);
 filament(c,1.1);
 glint(c,0,0,10,vm.s.loan==='echo'?ivory:teal);
 c.restore()
}
function knot(c,vm,point,poses,t,cx,cy,face,origin){
 if(!point)return;
 const [x,y]=point;
 c.save();
 if(vm.select){
   const [sx,sy]=origin;
   c.globalAlpha=vm.aim?.45:.9;
   c.beginPath();c.moveTo(x,y);
   c.quadraticCurveTo(x+face*6,y-10,cx+face*49,cy-33);
   filament(c,.78);
   if(!(vm.s.loan&&vm.select===5))glint(c,sx-28,sy+44,5+sin(t*4)*2,ivory)
 }else{
   c.globalAlpha=poses.rise*.95;
   // 振り抜くと同時に結び目が解ける。交換後の目的地まで糸を伸ばさない。
   if(vm.motion.ms<=vm.motion.impact){
     c.globalAlpha*=1-vm.motion.flight;
     c.beginPath();c.moveTo(x,y);
     // 針から頭巾の上を通して角先や雫へ。それ以外は肩の葉や前脚へ結ぶ。
     if(poses.bud){
       c.globalAlpha*=smooth(poses.rise,.65,.94);
       c.quadraticCurveTo(cx+face*34,cy-84,...poses.bud);
     }
     else if(poses.leaf)c.quadraticCurveTo(cx+face*65,cy-30,...poses.leaf);
     else if(vm.active.kind==='jump')c.quadraticCurveTo(cx+face*64,cy-28,cx+face*30,cy-36);
     else c.quadraticCurveTo(cx+face*74,cy-47,cx+face*19,cy-56);
     filament(c,.8)
   }
 }
 glint(c,x,y,11+sin(t*4)*2,'#ffb437');glint(c,x,y,8,ivory);
 c.restore()
}
// 同じ黒紫の布が足元でほどけ、金糸に沿って絞られ、目を光らせたまま着く。
function gather(c,vm,sx,sy,x,y,needle,face,ally){
 const q=vm.progress,dx=x-sx,dy=y-sy,dist=Math.hypot(dx,dy);
 const vertical=Math.abs(dy)>Math.abs(dx);
 const edge=x>515?-1:x<120?1:face;
 const side=vertical?(dy<0?1:-1)*edge:(dx<0?-1:1)*(sy+y>1060?-1:1);
 const bend=side*Math.min(ally?39:78,dist*.19+26);
 const k=smooth(q,.1,.92),peel=smooth(q,.035,.31),land=smooth(q,.69,1);
 const nx=-dy/dist,ny=dx/dist;
 const px=v=>sx+dx*v+nx*bend*sin(pi*v);
 const py=v=>sy+41+dy*v+ny*bend*sin(pi*v)-12*sin(pi*v);
 const hx=px(k),hy=py(k);
 c.save();c.lineCap='round';
 if(needle){
   const [tx,ty]=needle;
   c.save();c.globalAlpha=(1-land)*.98;
   const slack=1-smooth(q,0,.32)+smooth(q,.68,1);
   c.beginPath();c.moveTo(tx,ty);
   const curl=face*(slack*49+10);
   c.quadraticCurveTo((tx+hx)/2+curl,(ty+hy)/2-slack*28,hx,hy);
   filament(c,1.22);glint(c,tx,ty,13,ivory);c.restore()
 }
 if(peel>0){
   c.globalAlpha=peel;
   // 前後の幅の違う帯に、細い房と縫い目を添える。近くの相手でも滑る距離を確保する。
   const trail=Math.min(k,Math.min(.69,232/dist))*(1-smooth(q,.64,1));
   const ribbon=c.createLinearGradient(hx,hy,px(k-trail)+.01,py(k-trail));
   ribbon.addColorStop(0,'#19082c');ribbon.addColorStop(.46,'#36155c');ribbon.addColorStop(1,'#5a2e8400');
   for(let j=0;j<4;j++){
     c.beginPath();
     for(let i=0;i<=(j?18:36);i++){
       const f=i<=18?i/18:(36-i)/18,v=k-f*trail;
       const wave=sin(f*6-j*.75-q*9);
       const d=j===0?(i<=18?1:-1)*(14+wave*4)*(1-f)*(1-land):(j===1?1:-1)*(9+j*3+wave*6)*sin(f*pi*.86)*(1-land);
       const u=px(v)+nx*d,w=py(v)+ny*d;
       if(!i)c.moveTo(u,w);else c.lineTo(u,w)
     }
     if(!j){c.fillStyle=ribbon;c.fill();line(c,1.7,'#aa6cfe')}
     else if(j===1){line(c,6,'#30144a');line(c,2,'#bb84ff')}
     else line(c,j===2?4:1.6,j===2?'#4c2387':gold)
   }
   for(let i=1;i<=10;i++){
     const v=k-trail*i/10,d=(i%2?-1:1)*(9+23*(1-land)*sin(q*pi+i*.63));
     glint(c,px(v)+nx*d,py(v)+ny*d,2+(i%4),i%3?'#a576ff':ivory)
   }
   const rx=24+(1-peel)*22+land*20,ry=12+sin(pi*k)*6;
   const sail=(1-land)*peel;
   c.beginPath();c.moveTo(hx-rx,hy);
   for(const a of [-1,1]){
     const u=hx+a*rx;
     c.moveTo(hx,hy+ry*.7);
     c.bezierCurveTo(u,hy+ry,u-a*14,hy-10,u+a*(4+9*sail),hy-(9+18*sail));
     c.quadraticCurveTo(u+a*10,hy,u-a*4,hy+5)
   }
   c.fillStyle='#391864';c.fill();line(c,2,'#ac78ff');
   oval(c,hx,hy,rx,ry,'#1b0a3a','#9f6bed');
   c.save();c.translate(hx,hy);c.scale(1-land*.9,1-land*.94);
   if(ally){
     const color=vm.s.loan==='echo'?ivory:'#82ffd2';
     if(vm.freed?.[vm.s.loan]){
       for(const d of [-1,1]){
         c.beginPath();c.moveTo(d*5,1);c.quadraticCurveTo(d*9,-8,d*14,0);
         line(c,3,color)
       }
     }else glint(c,0,0,11,color)
     // 目印は糸をくぐる小さな影にも残す。解放前は顔を出す代わりに刺繍だけを送る。
     if(vm.s.loan==='crown'){
       for(const d of [-1,1]){
         c.beginPath();c.moveTo(d*5,-ry+2);c.quadraticCurveTo(d*14,-ry-1,d*13,-ry-11);
         c.moveTo(d*11,-ry-3);c.lineTo(d*19,-ry-6);line(c,5,'#2a1338');line(c,2.6,gold)
       }
     }else{
       c.beginPath();c.moveTo(-8,-ry+3);c.bezierCurveTo(-3,-ry+1,-9,-ry-9,0,-ry-9);
       c.bezierCurveTo(9,-ry-9,3,-ry+1,8,-ry+3);c.closePath();
       c.fillStyle=gold;c.fill();line(c,2,'#46183a')
     }
     glint(c,0,-ry,7,color)
   }else{c.fillStyle='#ffef9c';c.fill(eyes)}
   c.restore();
   glint(c,hx+rx*.72,hy-ry*.67,13,ivory);
   if(land){
     c.globalAlpha=land;
     oval(c,hx,hy,rx+4,ry+2,'transparent',gold)
   }
 }
 c.restore()
}
// 足元から胸像を立ち上げる。上に駒があれば反対の肩に寄せる。
function echo(c,vm,x,y,p,face){
 const {active:a,motion:m,s}=vm;
 const k=p.rise,r=p.fall;
 if(r===1)return;
 const top=a.from<5;
 const crowded=!top&&ClockRules.at(s,a.from-5);
 // こだまが返すのは技と向き。分身には影の持ち主の姿を残す。
 const owner=ClockRules.provider(s,a.source);
 const known=vm.freed?.[owner.kind];
 const skin=!owner.loan?owner.skin||owner.kind:
   owner.kind==='echo'?(known?'shirabe':'bell'):(known?'crown':'horn');
 const song=owner.kind==='echo',spider=skin==='hook';
 const tall=skin==='jump'||skin==='crown'||skin==='horn'||skin==='mio'||song;
 let side=-face;
 const open=d=>a.from%5+d>=0&&a.from%5+d<=4&&!ClockRules.at(s,a.from+d);
 if((top||crowded||spider)&&!open(side)&&open(-side))side=-side;
 // 上端では帽子と王冠、左右の端では脚や尾が枠に切れないよう肩の位置を調整。
 // 月兎の長い耳とアルクの角冠は上端で枠に触れやすい。肩を内側に逃がし、フードの横に瞳を出す。
 if(tall&&top&&(a.from===0||a.from===4))side=a.from===0?1:-1;
 // こだまを返す影が発射側に回ったとき、顔に火球や鏡を重ねない。
 const room=song&&face===side&&open(side);
 const offset=tall&&top?(room?68:open(side)?55:44):top||crowded?46:spider?32:skin==='mio'||song?35:skin==='crown'?30:22;
 const shoulder=Math.max(82,Math.min(578,x+side*offset));
 const vx=mix(x,shoulder,k);
 // 糸蜘蛛の目と前脚をフードの上に出す。上に駒がいるときは高さを抑える。
 const lift=spider?(top?4:crowded?5:12):(skin==='mio'||skin==='crown'||skin==='horn'||skin==='moon')&&top?-11:0;
 const vy=y+40-k*((top?51:crowded?71:82)+lift);
 const radius=tall&&top?106:top||crowded?118:132;
 const z=m.ms/1000;
 c.save();
 c.globalAlpha=1-r;
 oval(c,x,y+41,44,12,'#1b0a3a','#9f6bed');
 oval(c,x,y+41,47,14,'transparent',gold);
 if(k>0){
   // 立ち上がりの残り布と金の縫い目を足元から背中へ。
   c.beginPath();c.moveTo(x-29,y+41);
   c.bezierCurveTo(x-61,y+22,vx-24,vy+20,vx-46,vy-18);
   c.quadraticCurveTo(vx,vy-65,vx+46,vy-18);
   c.bezierCurveTo(vx+29,vy+24,x+62,y+17,x+26,y+41);
   c.fillStyle='#211046';c.fill();line(c,2,'#a578fa');
   for(const dir of [-1,1]){
     c.beginPath();c.moveTo(x+dir*17,y+44);
     c.bezierCurveTo(x+dir*93,y+19,vx+dir*28,vy+34,vx+dir*57,vy-17);
     line(c,3,'#2b134d');line(c,1.35,dir===side?gold:teal)
   }
   c.save();c.translate(vx,vy);
   c.scale(.55+.45*k,k);
   const points=Actors.echo(c,skin,0,0,radius,z,{face,pose:p.lila,skill:a.kind,side:side*face,ally:owner.loan});
   if(skin==='mio'||song)p.bud=points;
   if(a.kind==='crown'&&Array.isArray(points?.[0])){
     vm.antlers=points;
     if(top||crowded)p.bud=points?.[face>0?1:3];
     else p.leaf=[vx+face*radius*.32*(.55+.45*k),vy+k*radius*.05];
   }
   c.restore()
 }
 for(let i=0;i<(m.fast?6:11);i++){
   const f=i/11,side=i%2?1:-1;
   const ax=vx+side*(38+17*sin(f*28+z*13)+25*r);
   const ay=vy-47+f*86-43*r;
   glint(c,ax,ay,k*(3+i%6),i%3?i%2?'#d2a5ff':teal:ivory);
   if(r>0){
     c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(ax-24*side,ay+8,ax-15*side,ay+r*40);
     line(c,4*(1-r)+.5,'#4d257c');line(c,1.1,gold)
   }
 }
 c.restore()
}
return {poses,link,gather,echo,knot,edge,knotMark};
})();
