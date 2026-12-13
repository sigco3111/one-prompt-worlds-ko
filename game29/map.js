// 地形、領域、街道、建物はカメラか情勢が変わった時だけ描き直す。
(function(){
'use strict';
const R=Realm,T=Math.PI*2, pitch=.74,clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const sheet=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const mix=(x,y,t)=>x+(y-x)*t;
const point=(a,b,f)=>({x:mix(a.x,b.x,f),y:mix(a.y,b.y,f)});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// 街道・航路の中継点も建築と同じ正方格子に揃える。
const ways=[null,{
 '0-1':[[135.78,35],[135.42,34.8],[135.17,34.75]],
 '0-2':[[136.64,35.28],[137.15,35.41],[137.68,35.5],[138.12,35.87]],
 '0-3':[[136.44,34.98],[136.84,35.12],[137.18,34.98]],
 '0-10':[[136.34,35.76],[136.61,36.41],[137.01,36.66]],
 '1-7':[[134.75,34.5],[134.47,34.14],[134,33.88]],
 '2-12':[[138.85,35.61],[138.99,35.34]],'2-10':[[138.08,36.13],[137.63,36.25]],
 '3-12':[[138.19,34.87],[138.63,35.13]],'4-7':[[133.96,34.46],[133.82,34.01]],
 '5-6':[[132.41,34.4],[131.99,34.34]],'6-8':[[131.1,33.92],[131.18,33.56]],
 '7-8':[[132.95,33.49],[132.41,33.28]],'8-9':[[131.23,32.9],[130.85,32.69],[130.81,32.26]]
},{
 '0-1':[[135.25,33],[133.4,31.4],[130.6,28.9]],
 '0-3':[[134.7,35.83],[132,35.75],[130,35.31]],
 '0-12':[[134.93,34.38],[133.41,34.21],[132,33.55],[132.05,32.13],[130,30.05],[125,29.8]],
 '1-15':[[123.2,23.5],[120.88,21.2],[115.48,20.7]],
 '1-16':[[124.2,21.5],[119,17],[111.1,8.5],[105.8,7],[101.2,10.63]],
 '1-13':[[124.07,26.93],[121.05,26.69]],'2-10':[[125.3,37.28],[122.94,36.9],[120.5,36.3]],
 '15-16':[[110.91,16.17],[110.56,9.55],[105.5,7.5],[101.3,11.59]],
 '15-23':[[111.2,15],[110.2,9.33],[104.1,7.2]],
 '16-17':[[102.82,17.42],[104.61,20.83]],'19-20':[[107.1,29.53],[109.6,31.16],[112.3,30.24]]
}];
function course(ch,i,j){
 const {cities,cell}=R.maps[ch];
 const stops=[cities[i],...(ways[ch][i+'-'+j]||[]).map(([x,y])=>({x:Math.round(x*80/cell)*cell,y:Math.round(-y*100/cell)*cell})),cities[j]];
 const path=[cities[i]];
 for(let n=1;n<stops.length;n++){
   const a=stops[n-1],b=stops[n],steps=Math.ceil(distance(a,b)/cell/5);
   for(let k=1;k<steps;k++){
    const p=point(a,b,k/steps);
    p.x=cell*Math.round(p.x/cell+.75*Math.sin(n*i+k*1.4));
    p.y=cell*Math.round(p.y/cell+.66*Math.cos(n*j+k*1.7));
    path.push(p);
   }
   path.push(b);
 }
 return path;
}
function along(path,t){
 const u=clamp(t,0,1)*(path.length-1),n=Math.min(path.length-2,Math.floor(u)),a=path[n],b=path[n+1];
 return {...point(a,b,u-n),dir:Math.atan2(b.y-a.y,b.x-a.x)};
}
function stroke(c,col,w,d=[]){c.setLineDash(d);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.setLineDash([]);}
function dot(c,p,w,col){c.fillStyle=col;c.beginPath();c.arc(p.x,p.y,w,0,T);c.fill();}
function line(c,pts,col,w,d=[]){c.beginPath();for(const p of pts)c.lineTo(p.x,p.y);stroke(c,col,w,d);}
function ring(c,x,y,r,col,w=2){c.beginPath();c.ellipse(x,y,r,r*pitch,0,0,T);stroke(c,col,w);}
function panel(c,x,y,w,h,r=5){c.beginPath();c.roundRect(x,y,w,h,r);}
function now(){return performance.now();}
const dark='#101f26',gold='#ffdf82';
const townColor=(s,i)=>({friend:'#58dccc',ally:'#62e8ca',trade:'#8de5ff',home:'#ffbe29'}[s.land[i].status]||R.lords[R.city(s,i).clan][2]);
function model(c){
  if(["우오즈","빗추 다카마쓰","고노미네","가와고에"].includes(c.name))return 'fort';
  if(["베이징","난징"].includes(c.name))return 'capital';
  if(c.name==="슈리")return 'shuri';
  return c.id===0?'azuchi':({korea:'korea',ming:'palace',mongol:'yurt',ayutthaya:'south',ryukyu:'palace'}[c.clan]||'castle');
}
// 正方格上で海岸線を残し、城を核に地形のゆらぎを持つ勢力圏を一度だけ求める。
function provinces(m,ch){
 const {cities,cell}=R.maps[ch], step=cell/5;
 const w=Math.round(m.land.width/m.scale/step),h=Math.round(m.land.height/m.scale/step);
 const layer=sheet(w,h),ctx=layer.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(m.land,0,0,w,h);
 const mask=ctx.getImageData(0,0,w,h).data, owner=new Uint8Array(w*h).fill(255);
 const at=(x,y)=>owner[Math.floor((y-m.y)/step)*w+Math.floor((x-m.x)/step)];
 for(let y=0;y<h;y++){
  const wy=m.y+y*step;
  for(let x=0;x<w;x++){
   const k=y*w+x;if(mask[k*4+3]<105)continue;
   const wx=m.x+x*step;
   if(ch===2&&(wy< -4910||wx<7700||wy> -340))continue;
   const rx=wx+step*(6*Math.sin(.081*y)+3*Math.sin(.07*x+.2*y)+1.7*Math.cos(.43*x-.51*y));
   const ry=wy+step*(7*Math.cos(.052*x)+2*Math.sin(.19*y-.24*x)+Math.sin(.5*y));
   let best=1e15,id;
   for(const c of cities){
    let d=(rx-c.x)**2+(ry-c.y)**2;
    if(ch===2&&c.id===0&&wx<10320&&wy< -3700)d*=3;
    if(d<best){best=d;id=c.id;}
   }
   if(ch===2){
    if(wx>10260&&wy> -4600&&wy< -3000&&(wy> -3430||wx>10600||wx>10330&&wy> -3520||wx>10000-(wy+3400)*1.4&&wx>10900))id=0;
    if(wx>10100&&wx<10300&&wy> -2800&&wy< -2300)id=1;
    if(best>670*670)continue;
   }
   owner[k]=id;
  }
 }
 m.glints=[];
 for(let i=0;i<1200;i++){
  const x=m.x+w*step*((i*.61803399)%1),y=m.y+h*step*((i*.75487766)%1);
  if(at(x,y)===255)m.glints.push({x,y,phase:i*13.08});
 }
 m.paths={};
 for(const [i,j] of R.maps[ch].road){
  const p=course(ch,i,j);
  m.paths[i+'-'+j]=p;m.paths[j+'-'+i]=[...p].reverse();
 }
 m.sites=cities.map(c=>{
  const plots=[];
  // 沿岸の城では陸側の空き地を優先する。土地の小さい島は桟橋状に並べる。
  for(const [hx,hy] of [[-10,3],[6,-10],[-6,-10],[-9,10],[1,11],[13,-7],[14,1]]){
    let best=Infinity,pos;
    for(let u=-17;u<=17;u++)for(let v=-17;v<=17;v++){
     const p={x:c.x+u*cell,y:c.y+v*cell};
     if(Math.hypot(u,v)<8||plots.some(o=>distance(p,o)<5.5*cell))continue;
     const a=at(p.x,p.y);
     const seaside=plots.length===6&&[[-3,0],[4,0],[3,2],[-2,-1]].some(([x,y])=>at(p.x+x*cell,p.y+y*cell)===255);
     const score=(u-hx)**2+(v-hy)**2+(a===c.id?0:a===255?250:165)+(seaside?60:0);
     if(score<best){best=score;pos=p;}
    }
    plots.push(pos);
  }
  return plots;
 });
 m.repaint=s=>{
  const img=ctx.createImageData(w,h),d=img.data;
  const cols=cities.map(c=>{const col=townColor(s,c.id);return [1,3,5].map(i=>parseInt(col.slice(i,i+2),16));});
  const teams=cities.map(c=>R.home(s,c.id)?0:c.clan);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const k=y*w+x,i=owner[k];if(i===255)continue;
   const border=j=>owner[j]!==255&&teams[i]!==teams[owner[j]];
   const edge=border(k+1)||border(k-1)||border(k+w)||border(k-w);
   const owned=teams[i]===0;
   const col=cols[i];
   const alpha=edge?235:owned?78:29;
   const a=k*4;
   d[a]=col[0];d[a+1]=col[1];d[a+2]=col[2];d[a+3]=alpha;
  }
  ctx.putImageData(img,0,0);m.tint=layer;
 };
 return m;
}
const {foot,junk}=Column;
class Atlas {
 constructor(base,fx,game){
  this.base=base;this.fx=fx;this.game=game;this.loaded={};this.hover=-1;this.sparks=[];this.items=[];
  this.cam={x:0,y:0,a:0,z:1};this.drag=null;
  this.resize();
  window.addEventListener('resize',()=>this.resize());
  base.addEventListener('contextmenu',e=>e.preventDefault());
  base.addEventListener('pointerdown',e=>{
    if(!this.enabled()||![0,1,2].includes(e.button))return;
    this.tween=null;this.drag={x:e.clientX,y:e.clientY,cam:{...this.cam},turn:e.button!==0||e.shiftKey};
    base.setPointerCapture(e.pointerId);
  });
  base.addEventListener('pointermove',e=>{
    if(!this.enabled())return;
    const d=this.drag;
    if(d){
     let u=e.clientX-d.x,v=e.clientY-d.y;
     if(Math.hypot(u,v)>4)d.moved=true;
     if(!d.moved)return;
     if(d.turn)this.cam.a=d.cam.a+u*.008;
     else {const off=this.inverse(u,v);this.cam.x=d.cam.x-off.x;this.cam.y=d.cam.y-off.y;this.constrain();}
     this.hover=-1;this.dirty=true;base.style.cursor='grabbing';
    }else{
     const id=this.hit(e.clientX,e.clientY);
     base.style.cursor=id===-1?'grab':'pointer';
     this.hover=id;
    }
  });
  base.addEventListener('pointerup',e=>{
   const d=this.drag;this.drag=null;base.style.cursor='grab';
   if(!this.enabled()||!d||d.moved)return;
   if(d.turn){game.cancel();return;}
   const id=this.hit(e.clientX,e.clientY);
   if(id===-2)game.march();else if(id>=0)game.choose(id);else game.cancel();
  });
  base.addEventListener('pointercancel',()=>this.drag=null);
  base.addEventListener('pointerleave',()=>this.hover=-1);
  base.addEventListener('wheel',e=>{
   e.preventDefault();if(this.enabled())this.zoom(Math.exp(-clamp(e.deltaY,-200,200)*.0016),e.clientX,e.clientY);
  },{passive:false});
  this.tick=()=>{requestAnimationFrame(this.tick);this.draw();};this.tick();
 }
 enabled(){return this.m&&!this.game.title&&!this.game.busy&&!this.game.overlay;}
 async load(ch){
  if(!this.loaded[ch])this.loaded[ch]=Terrain.create(ch,R.maps[ch].cities).then(m=>provinces(m,ch)).catch(e=>{delete this.loaded[ch];throw e;});
  return this.loaded[ch];
 }
 async switch(ch){
  this.m=await this.load(ch);this.ch=ch;this.sparks=[];this.hover=-1;this.tween=null;this.motion=null;this.army=null;
  this.changed(true);
 }
 resize(){
  this.w=innerWidth;this.h=innerHeight;this.r=Math.min(devicePixelRatio||1,2);
  for(let layer of [this.base,this.fx]){
    layer.width=this.w*this.r;layer.height=this.h*this.r;
    layer.getContext('2d').setTransform(this.r,0,0,this.r,0,0);
  }
  if(this.m&&this.game.title)this.reset('title',0);
  this.dirty=true;
 }
 changed(repaint=false){
  if(repaint&&this.m)this.m.repaint(this.game.s);
  this.dirty=true;
 }
 get fit(){return Math.min(this.w/1350,this.h/760);}
 get factor(){return this.ch===1?1:1/3.25;}
 get zoomed(){return this.cam.z/this.factor;}
 inverse(x,y,a=this.cam.a,z=this.cam.z){
  return {x:(x*Math.cos(a)+y/pitch*Math.sin(a))/z,y:(y/pitch*Math.cos(a)-x*Math.sin(a))/z};
 }
 screen(p){
  const {x,y,a,z}=this.cam,u=(p.x-x)*z,v=(p.y-y)*z;
  return {x:this.w*.5+u*Math.cos(a)-v*Math.sin(a),y:this.h*.5+(u*Math.sin(a)+v*Math.cos(a))*pitch};
 }
 constrain(){
  const m=this.m;
  this.cam.x=clamp(this.cam.x,m.x,m.x+m.land.width/m.scale);
  this.cam.y=clamp(this.cam.y,m.y,m.y+m.land.height/m.scale);
 }
 zoom(k,x=this.w/2,y=this.h/2){
  this.tween=null;
  const a=this.inverse(x-this.w/2,y-this.h/2);
  this.cam.z=clamp(this.cam.z*k,Math.min(.58,this.fit*.78)*this.factor,6.4*this.factor);
  const b=this.inverse(x-this.w/2,y-this.h/2);
  this.cam.x+=a.x-b.x;this.cam.y+=a.y-b.y;this.constrain();this.dirty=true;
 }
 turn(a){this.tween=null;this.cam.a+=a;this.dirty=true;}
 go(to,duration){
  if(duration>0)this.tween={from:{...this.cam},to,start:now(),duration};
  else {this.cam={...to};this.tween=null;}
  this.dirty=true;
 }
 reset(style='all',duration=500){
  const japan=this.ch===1;
  const center=japan?{x:135.8*80,y:-33.92*100}:{x:118.4*80,y:-27*100};
  let a=japan?.36:-.26,z=this.fit*(japan?1.065:.189);
  if(!japan){
    const off=this.inverse(Math.max(this.w*.07,Math.min(176,518-this.w*.33)),0,a,z);
    center.x-=off.x;center.y-=off.y;
  }
  if(style==='title'||style==='start'){
    const t=style==='title';
    a=t?.34:.16;z=Math.max(.95,this.fit)*(t?3.1:1.85);
    const o=this.inverse(this.w*(t?.167:.021),this.h*(t?.01:-.018),a,z);
    center.x=R.maps[1].cities[0].x-o.x;center.y=R.maps[1].cities[0].y-o.y;
  }
  if(style==='east'){
   a=-.06;z=this.fit*.435;center.x=124.9*80;center.y=-33.8*100;
  }
  a+=Math.round((this.cam.a-a)/T)*T;
  this.go({...center,a,z},duration);
 }
 focus(i,detail=false){
  const c=R.city(this.game.s,i),p=this.screen(c);
  const {w,h}=this;
  if(!detail&&p.x>100&&p.x<w-128&&p.y>175&&p.y<h-100&&(p.x>455||p.y<h-340))return;
  const z=detail?Math.max(3.45*this.factor,this.cam.z):this.cam.z;
  const o=this.inverse(w*.052,-h*.016,this.cam.a,z);
  this.go({x:c.x-o.x,y:c.y-o.y,z,a:this.cam.a},420);
 }
 hit(x,y){
  const pt={x,y};
  for(const it of this.items)if(it.rect&&Math.abs(it.rect.x-x)<it.rect.w/2+3&&Math.abs(it.rect.y-y)<it.rect.h/2+3)return it.id;
  if(this.army&&distance(this.army,pt)<this.army.size)return -2;
  let d=1.18,id=-1;
  for(const t of this.items){
   const v=distance({x:t.x,y:t.y-t.size*.23},pt)/Math.max(20,t.size*.49);
   if(v<d){d=v;id=t.id;}
  }
  return id;
 }
 spark(i,kind='gold'){
   const c=R.city(this.game.s,i);
   const at=kind==='build'?this.m.sites[i][this.game.s.land[i].build.length-1]:c;
   this.sparks.push({at,start:now(),kind});
 }
 animate(p,finish){
   this.motion={p,start:now(),duration:Math.min(1420,430+p.length*155),finish};this.army=null;
 }
 draw(){
  if(!this.m||this.game.s.ch!==this.ch)return;
  const time=now(),t=this.tween;
  if(t){
   let k=clamp((time-t.start)/t.duration,0,1);k=k*k*(3-2*k);
   for(const f of ['a','z','x','y'])this.cam[f]=mix(t.from[f],t.to[f],k);
   if(k>=1)this.tween=null;
   this.dirty=true;
  }
  if(!this.dirty&&!this.motion&&time-this.last<32)return;
  this.last=time;
  if(this.dirty){this.redraw();this.dirty=false;}
  this.effects(time);
 }
 redraw(){
  const {w,h,m,game:g}=this,{a,z}=this.cam,s=g.s;
  const c=this.base.getContext('2d'),{cities,road,cell}=R.maps[s.ch];
  c.fillStyle='#113b55';c.fillRect(0,0,w,h);
  c.save();c.translate(w*.5,h*.5);c.scale(z,z*pitch);c.rotate(a);
  c.translate(m.x-this.cam.x,m.y-this.cam.y);
  for(const img of [m.canvas,m.tint])c.drawImage(img,0,0,m.canvas.width/m.scale,m.canvas.height/m.scale);
  c.restore();
  const q=this.zoomed, size=clamp(53*q,25,264);
  this.items=cities.map(o=>({...this.screen(o),id:o.id,size:size*(o.id===0?1.24:1)}));
  const travel=g.mode==='march',sel=g.sel;
  const aim=!R.home(s,sel)?R.path(s,sel):null;
  c.lineCap='round';c.lineJoin='round';
  this.paths={};this.routes=[];
  for(const [i,j,water] of road){
    const pts=m.paths[i+'-'+j].map(v=>this.screen(v)),ours=R.home(s,i)||R.home(s,j);
    this.paths[i+'-'+j]=pts;this.paths[j+'-'+i]=[...pts].reverse();
    const n=aim?aim.indexOf(i):-1,focus=n!==-1&&Math.abs(aim.indexOf(j)-n)===1&&aim.includes(j);
    const d=water?[3,5]:[];
    const width=clamp(q*1.25,1.4,5);
    const trade=[i,j].some(k=>['trade','ally'].includes(s.land[k].status))&&[i,j].every(k=>R.home(s,k)||s.land[k].status==='trade');
    line(c,pts,water?'#0c3a4fa8':'#43311d96',width+1.7,d);
    line(c,pts,focus?'#fff2ad':trade?'#7cead6':ours?water?'#b9edf8af':'#f6d298c5':'#eddbb080',width,d);
    if(water&&trade)this.routes.push(pts);
  }
  const objects=[];
  for(const p of this.items){
    const i=p.id,l=s.land[i],col=townColor(s,i);
    if(p.x<-size*2||p.x>w+size*2||p.y<-size*2||p.y>h+size*2)continue;
    if(!g.title&&i===sel){
      ring(c,p.x,p.y,p.size*.61,'#40240a9a',5);ring(c,p.x,p.y,p.size*.61,gold,2.5);
    }
    if(travel&&!R.home(s,i)&&R.path(s,i))ring(c,p.x,p.y,p.size*.6,'#ffedd0',3);
    if(s.reserve===i&&!R.home(s,i)){
      ring(c,p.x,p.y,p.size*.53,'#b91e20',3);
      ring(c,p.x,p.y,p.size*.57,'#ffe4ad',1);
    }
    objects.push({...p,kind:model(cities[i]),col});
    const sites=m.sites[i];
    if(i===sel&&g.mode==='build'){
      const t=sites[l.build.length];
      if(t){
       const pts=[[1,1],[-1,1],[-1,-1],[1,-1],[1,1]].map(([u,v])=>this.screen({x:t.x+cell*3*u,y:t.y+cell*3*v}));
       line(c,pts,'#ffedac',2);c.fillStyle='#ffe79060';c.fill();
      }
    }
    const buildings=g.title&&i===0?['market','farm','camp']:l.build;
    buildings.forEach((k,j)=>{
      const loc=this.screen(sites[j]);
      line(c,[p,loc],'#53372090',4);line(c,[p,loc],'#efd39b',2);
      objects.push({...loc,kind:k,size:size*.53,col});
    });
    if(s.ch===2&&i===0&&s.land.some(c=>['trade','ally'].includes(c.status)))objects.push({...this.screen({x:cities[0].x-45,y:cities[0].y+201}),kind:'port',size:size*.6,col});
  }
  for(const p of objects.sort((a,b)=>a.y-b.y)) Mini.draw(c,p.kind,p.x,p.y,p.size,a,p.col);
  if(g.title)return;
  // 縮尺に応じて注釈を間引き、文字は常に水平に保つ。
  const occupied=[],small=q<1.34;
  const weight=i=>i===sel?10:i===s.pos?9:s.ch===2&&R.special.includes(i)?8:!R.home(s,i)&&R.path(s,i)?7:!R.home(s,i)?5:2;
  for(const p of [...this.items].sort((a,b)=>weight(b.id)-weight(a.id))){
   const i=p.id,l=s.land[i],friend=R.home(s,i),chosen=i===sel,active=travel&&!friend&&R.path(s,i);
   if(p.x<0||p.x>w||p.y<0||p.y>h+40)continue;
   const name=cities[i].name;
   const font=chosen?17:small?13:15;
   const battle=active?R.battle(s,i):null;
   const extra=l.status==='friend'?" 동맹":active&&q>1.15?'  '+(!battle.win?"열세":battle.power>battle.def*1.5?"압도":"우세"):'';
   c.font='700 '+font+'px "Noto Serif KR","Nanum Myeongjo","Malgun Gothic","NanumGothic",serif';
   const width=Math.ceil(c.measureText(name+extra).width)+29,height=font+11;
   let y=p.y+p.size*.30+height*.53,x=p.x;
   const conflict=(x,y)=>occupied.some(t=>Math.abs(t.x-x)<(width+t.w)*.5+3&&Math.abs(t.y-y)<height+3);
   if(conflict(x,y))y=p.y-p.size*.78-height*.5;
   if(conflict(x,y)&&i!==this.hover)continue;
   p.rect={x,y,w:width,h:height};occupied.push(p.rect);
   panel(c,x-width/2,y-height/2,width,height,4);
   c.fillStyle=chosen?'#ffdf8f':active?'#732f24f5':'#0c2029ea';c.fill();
   stroke(c,chosen?'#ffffcc':active?'#ffe3a3':friend?'#ffd168':'#e6ded091',chosen?2:1);
   c.save();c.translate(x-width*.5+12,y);c.rotate(Math.PI/4);
   c.fillStyle=chosen?'#75321d':townColor(s,i);c.fillRect(-4,-4,8,8);c.restore();
   c.fillStyle=chosen?'#2a2217':'#fff8e5';c.textAlign='left';c.textBaseline='middle';c.fillText(name+extra,x-width*.5+21,y-.3);
  }
 }
 effects(t){
  const c=this.fx.getContext('2d'),{w,h,game:g}=this,s=g.s;
  c.clearRect(0,0,w,h);
  const pulse=(Math.sin(.004*t)+1)*.5;
  for(const v of this.m.glints){
    const k=Math.sin(t*.0018+v.phase);
    if(k<.82)continue;
    const p=this.screen(v);
    if(p.x<0||p.x>w||p.y<0||p.y>h)continue;
    const r=clamp(this.zoomed*3,2,11);
    c.fillStyle='rgba(194,237,252,'+((k-.82)*1.8)+')';
    c.fillRect(p.x,p.y,r,1.1);c.fillRect(p.x+r*.65,p.y+3,r*.7,1);
  }
  if(g.title){
   for(let i=0;i<85;i++){
     const dx=(w*.56+i*441.27+Math.sin(t*.00032+i)*15)%(w*.59);
     const dy=h-((t*(.006+.003*(i%4))+i*94.85)%h);
     const k=Math.sin(t*.001+i*8.3)*.1+.14;
     dot(c,{x:dx,y:dy},i%3*.62+.6,'rgba(255,217,107,'+k+')');
   }
  }
  if(!g.title){
   if(this.hover>=0){
    const b=this.items[this.hover];
    ring(c,b.x,b.y,b.size*.55,'#fff9d5',2);
   }
   const p=this.items[g.sel];
   if(p){
    const r=p.size*.62+5+pulse*4;
    ring(c,p.x,p.y,r,'rgba(255,236,167,'+(.45+pulse*.35)+')',1.6);
   }
   if(g.mode==='march'){
    for(const b of this.items)if(!R.home(s,b.id)&&R.path(s,b.id)){
     const y=Math.min(b.y-b.size*.83,b.rect?b.rect.y-b.rect.h*.5:b.y)-12+pulse*6;
     c.beginPath();c.moveTo(b.x-9,y-9);c.lineTo(b.x,y);c.lineTo(b.x+9,y-9);c.closePath();c.fillStyle=gold;c.fill();stroke(c,'#623218',1.8);
    }
   }
  }
  for(const [i,path] of this.routes.entries()){
    const f=(t*.000055+i*.28)%1;
    if(f<.13||f>.88)continue;
    const z=along(path,f);
    junk(c,z.x,z.y,clamp(31*this.zoomed,18,60),z.dir,t);
  }
  let origin=this.items[s.pos],dir=-.29+this.cam.a,move=this.motion,ship=false;
  if(move){
    const f=clamp((t-move.start)/move.duration,0,1),p=move.p;
    const u=f*(p.length-1),j=Math.min(p.length-2,Math.floor(u));
    const a=this.items[p[j]],b=this.items[p[j+1]];
    origin=along(this.paths[a.id+'-'+b.id],u-j);dir=origin.dir;ship=R.sea(s,a.id,b.id);
    if(f>=1){this.motion=null;move.finish();return;}
  } else{
    const p=origin;
    const off=this.screen(this.m.sites[s.pos][6]);
    origin={x:off.x,y:off.y,size:clamp(p.size*.38,17,70)};
    this.army=origin;
    if(this.hover===-2)ring(c,origin.x,origin.y,origin.size,'#fff8cb',2);
  }
  const u=clamp(this.zoomed*.75,1,4.5);
  if(ship)junk(c,origin.x,origin.y,u*36,dir,t);
  else{
   const count=this.zoomed<1.12&&!move?1:s.n>=60000?5:3;
   const coords=[[0,0,0],[16,6,1],[-15,-7,2],[10,-13,2],[-8,13,0]];
   coords.slice(0,count).map(([x,y,k])=>({
     x:origin.x+u*(x*Math.cos(dir)-y*Math.sin(dir)),y:origin.y+u*pitch*(x*Math.sin(dir)+y*Math.cos(dir)),k
   })).sort((a,b)=>a.y-b.y).forEach(p=>foot(c,p.x,p.y,u,dir,p.k,move?Math.sin(t*.04+p.k):0));
  }
  this.sparks=this.sparks.filter(e=>t-e.start<1450);
  for(const e of this.sparks){
   const p=this.screen(e.at),k=(t-e.start)/1450;
   c.globalAlpha=1-k;
   ring(c,p.x,p.y,16+80*Math.sin(k*1.55),e.kind==='fail'?'#ff9065':'#ffe484',3);
   for(let j=0;j<27;j++){
     const r=14+k*(42+35*Math.sin(j*69)),a=j*2.4;
     dot(c,{x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r*.58-104*k*(1.6-k)},1+j%3,j%2?'#fff9c1':'#ffc54e');
   }
   c.globalAlpha=1;
  }
 }
}
window.Atlas=Atlas;
})();
