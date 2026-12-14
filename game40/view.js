/* 街を眺める窓。動きを秒単位で管理し、カメラの移動とゲームの進行を分離する。 */
const View=(()=>{
 const {R,F,abs,sin,cos,max,min,use,set,rand,int,rect,dot,line,oval,diamond,edge,star,grad,sheet}=Ink;
 const {cells,root}=Town;
 const canvas=document.getElementById('world'),g=canvas.getContext('2d',{alpha:false});
 const cam={x:0,y:0,w:720,h:405,zoom:1},folk=[],sparks=[],pop=new Map(),windows=new Map();
 let env,night=0,mode='title',s,showcase,clock=0,last=0,wave=0,hitboxes=[],outing=null,partyAt=0,ready=false;
 function demo(){
  const d=Town.fresh();
  const plan=[
   [4,-8,'castle'],[7,-7,'observatory'],[-1,-9,'mill'],[1,-7,'cottage',1],[6,-6,'tree',1],[-3,-7,'tree',1],[8,-6,'cottage'],
   [-2,-4,'chapel'],[2,-4,'bakery'],[4,-4,'tree'],[6,-4,'inn'],[8,-4,'banner'],[9,-3,'tree',1],[10,-4,'library'],
   [-1,-3,'flower'],[1,-3,'path'],[3,-3,'path'],[5,-3,'path'],[7,-3,'path'],[0,-2,'path'],[2,-2,'path'],[4,-2,'path'],[6,-2,'path'],[8,-2,'path'],
   [-2,-2,'bridge'],[-3,-3,'bridge'],[-4,-4,'bridge'],[-5,-5,'bridge'],[-6,-6,'bridge'],[-7,-7,'bridge'],[-1,-1,'path'],[-2,0,'lamp'],[0,0,'path'],[1,-1,'path'],
   [2,0,'fountain'],[4,0,'cottage',2],[3,-1,'lamp'],[5,-1,'flower'],[6,0,'atelier'],[8,0,'tree'],[9,1,'stall'],
   [-1,1,'flower'],[0,2,'cottage'],[1,1,'bench'],[3,1,'flower'],[5,1,'path'],[7,1,'flower'],
   [2,2,'path'],[4,2,'path'],[6,2,'path'],[8,2,'path'],[1,3,'path'],[3,3,'path'],[5,3,'path'],[7,3,'path'],
   [-2,2,'tree',1],[-2,4,'flower'],[-3,5,'wheat'],[-1,5,'mill'],[2,4,'tree'],[4,4,'stall'],[6,4,'cafe'],[8,4,'tree',1],[10,4,'cottage'],
   [0,6,'wheat'],[2,6,'wheat'],[5,5,'picnic'],[7,5,'flower'],[4,6,'arch'],[1,7,'tree',1],[6,6,'cottage'],
   [-8,-4,'tree',1],[-7,-5,'cottage'],[-9,-5,'inn'],[-8,-2,'stall'],[-10,-2,'mill'],[-12,0,'tree'],[-8,0,'tree'],[-11,1,'cottage'],
   [-10,2,'wheat'],[-9,3,'wheat'],[-11,3,'wheat'],[-6,6,'lamp'],[-4,6,'bench'],[-2,8,'cottage'],[0,8,'tree',1],[4,8,'tree']
  ];
  for(const [u,v,k,a] of plan){const id=Town.coord((v+u)/2,(v-u)/2);if(cells[id])d.plots[id]={k,s:a||0}}
  return d;
 }
 function resize(){
  const z=mode==='title'?Math.max(innerWidth/760,innerHeight/455):max(1.34,min(innerWidth/660,innerHeight/384))*cam.zoom;
  canvas.width=cam.w=R(innerWidth/z);canvas.height=cam.h=R(innerHeight/z);g.imageSmoothingEnabled=false;
 }
 function clamp(){
  cam.x=max(-405,min(405,cam.x));cam.y=max(-166,min(172,cam.y))
 }
 function center(x=0,y=0,snap=false){
  cam.toX=x;cam.toY=y;
  if(snap){cam.x=x;cam.y=y;clamp();cam.toX=null}
 }
 function pan(x,y){cam.x-=x*cam.w/innerWidth;cam.y-=y*cam.h/innerHeight;cam.toX=null;clamp()}
 function zoom(q,x=innerWidth*.5,y=innerHeight*.5){
  const a=cam.w,b=cam.h;
  cam.zoom=min(1.78,max(.67,cam.zoom*q));resize();cam.toX=null;
  cam.x+=(a-cam.w)*(x/innerWidth-.5);cam.y+=(b-cam.h)*(y/innerHeight-.5);clamp()
 }
 function screen(x,y){return {x:(x-R(cam.x-cam.w/2))*innerWidth/cam.w,y:(y-R(cam.y-cam.h/2))*innerHeight/cam.h}}
 function key(x,y){return Town.keyAt(x*cam.w/innerWidth+R(cam.x-cam.w/2),y*cam.h/innerHeight+R(cam.y-cam.h/2))}
 function hit(x,y){
  const a=x*cam.w/innerWidth+R(cam.x-cam.w/2),b=y*cam.h/innerHeight+R(cam.y-cam.h/2);
  const id=key(x,y);
  for(let i=hitboxes.length-1;i>=0;i--){
   const o=hitboxes[i];if(abs(o.x-a)>o.w||b>o.y+3||b<o.y-o.h)continue;
   if(o.who!=null)return o;
   if(s.plots[id]&&abs(b-cells[id].y)<10&&abs(a-cells[id].x)<15)return {id};
   if(o.img.getContext('2d').getImageData(F(a-o.x+41),F(b-o.y+114),1,1).data[3]>60)return o;
  }
  return {id}
 }
 function burst(x,y,big=false,paint=false){
  const many=paint?6:big?68:19;
  const p=['#fff39a','#ffba36','#fffcef','#fd7062','#9bfff0'];
  for(let i=0;i<many;i++){
   const a=Math.random()*6.28,v=Math.random()*(big?75:39)+6;
   sparks.push({x,y,vx:cos(a)*v,vy:sin(a)*v-24,c:p[i%p.length],age:0,l:Math.random()*.45+(big?1:.35),kind:i%4})
  }
 }
 function build(id,paint=false){
  pop.set(id,clock);const c=cells[id];burst(c.x,c.y-5,false,paint);
  for(const f of folk){if(!f.special&&Math.hypot(f.x-c.x,f.y-c.y)<120)f.watch=clock+1.1}
 }
 function change(mode2,state){
  mode=mode2;s=mode==='title'?showcase:state;
  cam.zoom=1;resize();center(mode==='title'?-44:31,mode==='title'?-87:3,true);
  outing=null;sparks.length=0;folk.length=0;pop.clear();night=0;wave=0;
  if(!s)return;
  for(let i=0;i<6;i++)if(mode==='title'||Story.here(s,i))join(i)
 }
 function join(i,entry=false){
  const id=s.hearts.find(h=>h.who===i)?.place??root;
  const o=cells[id];
  folk[i]={i,x:o.x+13+(i%3)*6,y:o.y+12+(i%2)*5,path:[],next:clock+(entry?3:1)+i*.45,dir:'down',act:'idle',turn:0,home:id,last:id};
  if(mode==='title'){
   const {x,y}=cells[Town.keyAt(...[[-32,-16],[32,-16],[96,-16],[128,-32],[192,-32],[64,32]][i])];
   folk[i].x=x;folk[i].y=y+3;folk[i].dir=i%2?'left':'right';folk[i].next=clock+5+i
  }
  if(entry)burst(folk[i].x,folk[i].y-10)
 }
 function celebrate(id,i){
  const c=cells[id];burst(c.x,c.y-22,true);
  const f=folk[i];f.x=c.x-7;f.y=c.y+11;f.path=[];f.dir='right';f.next=clock+6;f.special=clock+5;f.last=id;
  f.say="고마워!";f.until=clock+3
 }
 function trip(f,goal){
  const start=Town.keyAt(f.x,f.y-10)??root,via={},dist={[start]:0},queue=[start];
  while(queue.length){
   queue.sort((a,b)=>dist[b]-dist[a]);
   const a=queue.pop();if(a===goal)break;
   for(const b of cells[a].side){
    const k=s.plots[b]?.k;
    let cost=k==='path'||k==='bridge'?1:cells[b].water?50:Meadow.home(k)||k==='sacred'?8:2.6;
    const z=dist[a]+cost;if(z>=(dist[b]??Infinity))continue;
    dist[b]=z;via[b]=a;queue.push(b)
   }
  }
  const path=[];
  for(let i=goal;i!=null&&i!==start;i=via[i]){
   const c=cells[i],k=s.plots[i]?.k;
   path.unshift({x:c.x+(i===goal?f.i%2?6:-6:0),y:c.y+(k==='path'||k==='bridge'?0:k?11:5),water:c.water&&!k})
  }
  f.path=path;f.goal=goal;
 }
 function visit(id,host,guest){
  const c=cells[id];outing={id,host,guest};
  for(const f of folk){
   f.until=0;
   if(f.i===host||f.i===guest){
    f.path=[];f.x=c.x+(f.i===host?-10:10);f.y=c.y+12;f.last=id;f.next=clock+6;
    f.dir=f.i===host?'right':'left';f.act='idle';f.special=0
   }
  }
  burst(c.x,c.y-7)
 }
 function leave(){
  if(outing)for(const i of [outing.host,outing.guest])folk[i].next=clock+2.3;
  outing=null
 }
 function redirect(from,to){
  for(const f of folk){
   if(f.path.length){
    if(f.goal===from)trip(f,to);
   }else if(f.last===from){
    f.last=to;f.x=cells[to].x;f.y=cells[to].y+11
   }
  }
 }
 function party(){
  partyAt=clock;
  for(const f of folk){
   f.x=(f.i-2.5)*17;f.y=-40+R(6*cos(f.i-2.5));f.special=clock+30;f.path=[];f.dir='down';f.next=clock+10;
   f.until=0;f.last=root
  }
 }
 function stroll(f,dt){
  if(env.festival){
   f.act='joy';f.special=clock+.2;f.next=clock+1.5;
   return
  }
  if(outing){
   if(f.i===outing.host||f.i===outing.guest)f.act=f.i===outing.host?'work':sin(clock*1.6)>.55?'joy':'idle';
   return
  }
  let h;
  if(f.path.length){
   let p=f.path[0],dx=p.x-f.x,dy=p.y-f.y,d=Math.hypot(dx,dy),v=dt*36;
   if(d<=v){f.x=p.x;f.y=p.y;f.path.shift()}
   else{f.x+=dx*v/d;f.y+=dy*v/d}
   f.act='walk';f.dir=abs(dx)>abs(dy)*.75?dx>0?'right':'left':dy>0?'down':'up';
   if(!f.path.length){
    f.last=f.goal;f.next=clock+3.5+(f.i+f.turn)%3;f.dir='down';
    h=s.hearts.find(m=>m.place===f.last&&m.who===f.i);
    if(h){f.say=Story.cast[f.i].wishes[h.chapter].thought;f.until=clock+2.6}
    else{
     const other=s.hearts.find(m=>m.place===f.last);
     if(other&&Visits(other)[0]===f.i){
      f.say=Story.cast[other.who].name+", 필요해?";f.until=clock+2.4
     }else if(s.plots[f.last]&&f.turn%2){
      const thought={bench:"잠깐 쉬는 중.",bakery:"갓 구웠네!",cafe:"차 한잔하자.",tree:"그늘이 좋네.",flower:"달콤한 냄새.",stage:"한 곡 어때?",picnic:"잘 먹겠습니다!",fountain:"앗, 차가워!",stall:"좋은 걸 찾았어."};
      if(thought[s.plots[f.last].k]){f.say=thought[s.plots[f.last].k];f.until=clock+2}
     }
    }
   }
  }else if(clock>f.next){
   const places=s.hearts.filter(h=>h.who===f.i);
   const all=Object.keys(s.plots).map(Number).filter(k=>k!==f.last&&!['path','bridge','fence','lamp','banner'].includes(s.plots[k].k));
   let id;
   const visits=s.hearts.filter(m=>m.seen&&Visits(m)[0]===f.i);
   if(places.length&&f.turn%3!==1)id=places[F(f.turn*2/3+.3)%places.length].place;
   if(visits.length&&f.turn%6===1)id=visits[F(f.turn/6)%visits.length].place;
   if(id==null||id===f.last)id=all[F(Math.random()*all.length)];
   if(id==null||id===f.last)id=Town.coord(1-((f.turn+f.i)%3),1+f.turn%2);
   f.turn++;f.next=clock+2;trip(f,id)
  }else{
   f.act=f.special>clock||f.watch>clock?'joy':s.plots[f.last]&&f.last!==root?'work':'idle';
   if(f.special<clock)f.special=0;
  }
 }
 function drawFolk(f,t){
  const x=R(f.x),y=R(f.y);
  if(f.path[0]?.water){oval(x,y-1,10,3,'#87e2dc');diamond(x,y-1,10,4,'#ffe97e')}
  oval(x,y,7,2,'#15224266');
  g.save();g.translate(x,y);People.draw(g,f.i,t+f.i*.7,f.dir,f.act);g.restore();
  hitboxes.push({x,y,w:9,h:24,who:f.i});
 }
 function floatText(f,t){
  const x=R(f.x),y=R(f.y)-27+R(sin(t*3+f.i));
  if(f.until>t&&!outing&&env.speak&&mode!=='title'){env.speak(f,screen(x,y));return}
  if(!outing&&f.special>t){star(x,y-2,4,'#fa564f');star(x,y-3,2,'#ffef75')}
  else if(mode==='game'&&!outing&&env.follow===f.i&&!env.quiet&&env.tool==='look'){
   diamond(x,y-3,4,4,'#683e34');diamond(x,y-4,3,3,'#ffcf43');dot(x,y-5,'#ffeea3')
  }else if(f.act==='work'&&sin(t*2+f.i)>.22){star(x+7,y+4,2,'#fff6a3')}
 }
 function connection(id,k){
  if(!['path','fence','bridge'].includes(k))return 0;
  let m=0;
  cells[id].dirs.slice(0,4).forEach((v,i)=>{
   const p=s.plots[v]?.k;
   if(p&&(k==='fence'?p==='fence':k==='bridge'?['path','bridge'].includes(p):p!=='fence'))m+=1<<i
  });
  return m;
 }
 function obj(c,k,a,t,ghost=false){
  const x=c.x,y=c.y,d=clock-pop.get(c.id),r=!ghost&&d<.37?sin(18*d)*(1-d/.37):0;
  const img=Meadow.sprite(k,a,connection(c.id,k),t,night,mode==='title'?11:s.hearts.length);
  const h=Meadow.height(k);
  if(!ghost&&!['path','bridge'].includes(k)){
   hitboxes.push({x,y,w:32,h,img});
   const chimney=Houses.chimney(k);if(chimney){
    for(let j=0;j<3;j++){
     const u=(t*.34+j*.333+c.id)%1;
     oval(x+chimney[0]+u*8+sin(t*2+u*9)*2,y+chimney[1]-u*24,2+R(u*2),2+R(u*2),u<.55?'#fffbdcb0':'#fff9e045')
    }
   }
  }
  if(r)g.drawImage(img,x-41+R(r*5),y-114-R(r*15),82-R(r*10),132+R(r*15));
  else g.drawImage(img,x-41,y-114);
  if(ghost)return;
  if(k==='sacred'||k==='crystal'){
   for(let i=0;i<6;i++){
    const u=(t*.42+i/6)%1;
    star(x+(k==='crystal'?12:21)*sin(i*14+t*.9),y-u*h,u<.65?1:2,i%2?'#fffcc9':'#ffe057')
   }
  }else if(k==='fountain'){
   if(s.hearts.some(m=>m.place===c.id&&m.who===1)){
    const colors=['#ff8681','#ffb659','#fff594','#9be68b','#75f4fc','#c894ff'];
    g.globalAlpha*=.78;
    for(let j=0;j<6;j++)for(let i=0;i<57;i++){
     const a=i*Math.PI/56;
     dot(x+(27-j)*cos(a),y-7-(28-j)*sin(a),colors[j])
    }
    star(x+20*sin(t*1.5),y-34+9*sin(t*1.5)**2,2,'#fffed7');
    g.globalAlpha/=.78
   }
   for(let j=0;j<18;j++){let u=(t*1.26+j/9)%1;dot(x+(j%2?1:-1)*u*17,y-19-13*sin(u*4)+u*6,'#f8ffff')}
  }
 }
 function lights(x,y,r,p){
  const glow=g.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,p);glow.addColorStop(1,'#ffa73100');rect(x-r,y-r,r*2,r*2,glow)
 }
 // 別々の時刻に描いた建物の差から、窓の光だけを拾う。
 function windowLight(k,style){
  const key=k+style;
  if(!windows.has(key)){
   const a=Meadow.sprite(k,style,0,0,0),b=Meadow.sprite(k,style,0,0,1);
   const day=a.getContext('2d').getImageData(0,0,82,132),lit=b.getContext('2d').getImageData(0,0,82,132);
   for(let j=0;j<lit.data.length;j+=4){
    const d=lit.data[j]-day.data[j];
    if(d<5)lit.data[j+3]=0;
    else{lit.data[j]=246;lit.data[j+1]=145;lit.data[j+2]=36;lit.data[j+3]=R(60+d*.5)}
   }
   windows.set(key,sheet(82,132,0,0,ctx=>ctx.putImageData(lit,0,0)))
  }
  return windows.get(key)
 }
 function lanterns(t){
  const elapsed=t-partyAt;
  for(let j=0;j<s.hearts.length;j++){
   const m=s.hearts[j],c=cells[m.place],u=((elapsed-.115*j)/8)%1;
   if(u<0)continue;
   const x=R(c.x*(1-.29*u)+sin(t*1.2+j*1.6)*(8+u*10)),y=R(c.y-18-u*cam.h*.86);
   g.globalAlpha=min(1,u*12,(1-u)*5);
   lights(x,y,28,'#ff7f2080');
   rect(x-3,y-5,7,9,'#b6572c');rect(x-2,y-6,5,10,'#ff952a');rect(x-2,y-4,5,7,'#ffdb4e');
   rect(x-1,y-3,3,5,'#ffffc4');rect(x-2,y+4,5,1,'#914525');dot(x,y+6,'#ffeb6a');
   for(let i=0;i<4;i++)dot(x+sin(i*7+t)*3,y+10+5*i,i%2?'#ffd055':'#fff9c8')
  }
  g.globalAlpha=1
 }
 function flicker(t,plots){
  if(night<.02)return;
  g.globalAlpha=night;
  rect(cam.x-cam.w,cam.y-cam.h,cam.w*2,cam.h*2,'#18175c85');
  g.globalCompositeOperation='lighter';
  for(const c of plots){
   const k=s.plots[c.id].k;
   if(k==='lamp'||k==='sacred'||k==='crystal'||Meadow.home(k)){
    const h=k==='lamp'?22:k==='crystal'||k==='sacred'?21:13;
    const a=k==='lamp'?33:k==='sacred'?49:21;
    if(Meadow.home(k))g.drawImage(windowLight(k,s.plots[c.id].s),c.x-41,c.y-114);
    lights(c.x,c.y-h,a+R(2*sin(t*3+c.id)),'#ffac4068');
    if(k==='lamp'||k==='sacred')star(c.x,c.y-h,3,'#fff094')
   }
  }
  for(const m of s.hearts){
   const c=cells[m.place];lights(c.x+14,c.y+5,15,'#ffb13b64');star(c.x+14,c.y+5,2,'#ffe678')
  }
  for(const f of folk)lights(f.x,f.y-12,env.festival?23:15,'#ffb95a50');
  for(let i=0;i<57;i++){
   const x=R(406*sin(i*3.15+i*i)+sin(i+t*.42)*9),y=R(180*cos(i*i*.9)+sin(i*82+t)*7-15);
   if(cos(i+t*1.33)>-.29){star(x,y,i%4?1:2,'#fcdd53');lights(x,y,7,'#ebbd424a')}
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over'
 }
 function ambient(t){
  const {x,y,w,h}=cam;
  for(let j=0;j<9;j++){
   const a=((j*191+t*15)%1300)-650,b=-277+j*11+sin(t+j)*6;
   const k=sin(t*6+j)*2;
   line(a-4,b+k,a,b,'#395876');line(a,b,a+4,b+k,'#395876');dot(a,b+1,'#fffbe6')
  }
  for(let j=0;j<Valley.blooms.length;j+=6){
   const [a,b]=Valley.blooms[j],n=a+sin(t*.7+j)*23,m=b+cos(t+j)*10-13,l=R(abs(sin(t*12+j))*2);
   const p=j%4?'#fff7be':'#ff997b';
   rect(n-l,m,l,2,p);rect(n+1,m-1,l,2,p);dot(n,m,'#903849')
  }
  for(let i=0;i<76;i++){
   const a=((i*799+t*(i%4+5))%1070)-535,b=((i*233+t*4)%568)-318+sin(i+t*1.3)*5;
   if(abs(a-x)>w/2||abs(b-y)>h/2)continue;
   rect(a,b,i%3?2:1,1,i%2?'#ffdfba':'#ffffcdf0')
  }
 }
 // 小道の縁を先にまとめて描き、区画をまたぐ石畳を一続きにする。
 const paving=new Map();
 function pavement(plots){
  const paths=plots.filter(c=>s.plots[c.id].k==='path');
  for(const pass of [0,1]){
   for(const c of paths){
    const con=connection(c.id,'path'),a=s.plots[c.id].s;
    const code=[con,a,pass].join();
    if(!paving.has(code)){
     const p=[['#ac8057','#efd096','#ffe6ab','#dfb37e'],['#a77246','#e2a257','#ffd886','#c88746'],['#924538','#e08b5d','#ffc887','#c46c4d']][a];
     const tile=sheet(74,40,37,20,()=>{
      const r=pass?16:19;
      diamond(0,pass?0:1,r+4,pass?9:11,p[pass]);
      for(let i=0;i<4;i++){
       if(!(con&(1<<i)))continue;
       for(let j=1;j<=10;j++)diamond([2,-2,-2,2][i]*j,(i<2?j:-j)+(pass?0:1),r,pass?8:9,p[pass])
      }
      if(pass){
       set(con+35+a);
       for(let j=0;j<17;j++){
        const x=int(-8,8),y=int(-8,8);
        diamond(x-y,(x+y)/2,3,2,p[j%2?2:3]);rect(x-y-2,(x+y)/2-1,3,1,p[2])
       }
      }
     });paving.set(code,tile)
    }
    g.drawImage(paving.get(code),c.x-37,c.y-20)
   }
  }
 }
 function terrain(t){
  const {tool,hover,candidates,chosen,legal,quiet}=env;
  const isBuild=mode==='game'&&tool!=='look'&&!quiet,ghost=cells[hover],anchor=cells[chosen];
  const plots=cells.filter(c=>s.plots[c.id]);
  Valley.far(g,t,cam);
  pavement(plots);
  const pile=[];
  const memoryIds=new Set(s.hearts.map(m=>m.place));
  const guestScene=outing||env.festival;
  const see=env.watching;
  const focus=outing?cells[outing.id]:env.festival?cells[root]:see!=null?folk[see]:null;
  const linked=mode==='game'&&env.road&&anchor&&(tool==='path'||tool==='bridge');
  const nearEnd=new Set();
  if(linked)for(const p of plots)if(p===anchor||env.road.includes(s.plots[p.id].k))p.side.forEach(id=>nearEnd.add(id));
  for(const f of Valley.forest)if(!s.plots[f.id])pile.push(f);
  for(const c of plots){
   const {k,s:a}=s.plots[c.id];
   if(k==='path')continue;
   if(k==='bridge')obj(c,k,a,t);
   else{
    if(k!=='flower'&&k!=='wheat')oval(c.x+5,c.y+2,Meadow.home(k)?25:16,Meadow.home(k)?10:6,'#2347475b');
    pile.push(c)
   }
  }
  if(isBuild){
   for(const c of cells){
    if(c.water!==(tool==='bridge')&&tool!=='erase')continue;
    const near=anchor?.near.includes(c.id);
    const spot=env.water&&(c.coast||c.near.some(id=>s.plots[id]?.k==='pond'))&&!c.water;
    const open=!s.plots[c.id];
    if(near&&env.showNear&&open||spot&&open)diamond(c.x,c.y,31,15,'#fffeb53e');
    if(near&&env.showNear||spot)edge(c.x,c.y,31,15,'#fff8af');
    else edge(c.x,c.y,32,16,'#164f484a');
    if(nearEnd.has(c.id)&&open){diamond(c.x,c.y,32,16,'#ffcf4080');edge(c.x,c.y,32,16,'#fffa95',2)}
    if(open)rect(c.x-1,c.y,2,1,'#fffaaf80')
   }
  }
  if(anchor&&!quiet&&!outing&&mode==='game')edge(anchor.x,anchor.y,32,16,'#fffda3',2);
  if(isBuild&&ghost)diamond(ghost.x,ghost.y,32,16,legal?'#fffcc666':'#fa595ba9');
  for(const f of folk)pile.push({x:f.x,y:f.y+2,actor:f});
  for(const p of pile.sort((a,b)=>a.y-b.y)){
   if(p.actor){drawFolk(p.actor,t);continue}
   const fade=(isBuild&&ghost&&abs(ghost.x-p.x)<45&&p.y>=ghost.y-4&&p.y-ghost.y<75)
    ||(focus&&p.y>focus.y+(guestScene?14:1)&&p.y<focus.y+93&&abs(focus.x-p.x)<(env.festival?72:36));
   if(fade){
    const tall=p.img?p.big:Meadow.height(s.plots[p.id].k)>25;
    g.globalAlpha=guestScene&&tall?.15:guestScene?.73:.32
   }
   if(p.img){
    if(isBuild&&!fade)g.globalAlpha=.57;
    g.drawImage(p.img,p.x-30,p.y-68)
   }else{
    const {k,s:a}=s.plots[p.id];obj(p,k,a,t);
    if(memoryIds.has(p.id)){
     const m=s.hearts.find(m=>m.place===p.id);
     rect(p.x+13,p.y+5,2,6,'#633938');
     diamond(p.x+14,p.y+4,4,4,'#8a4526');star(p.x+14,p.y+4,3,'#ffcb4c');star(p.x+14,p.y+4,1,'#fff9b6');
     if(m.seen){
      const col=Story.cast[m.who].color;
      rect(p.x+15,p.y+6,5,3,col);dot(p.x+19,p.y+7,'#f7ca6a')
     }
    }
   }
   g.globalAlpha=1
  }

  ambient(t);
  flicker(t,plots);
  if(env.festival)lanterns(t);
  if(linked&&!quiet){
   for(const p of plots)if(env.road.includes(s.plots[p.id].k)){
    const y=p.y-Meadow.height(s.plots[p.id].k)-6+sin(t*3);
    diamond(p.x,y,6,6,'#123a47');diamond(p.x,y,5,5,'#fff4a0');diamond(p.x,y,3,3,'#16afac')
   }
  }
  if(isBuild&&ghost){
   if(legal&&Town.items[tool]){g.globalAlpha=.8;obj(ghost,tool,env.style,t,true);g.globalAlpha=1}
   edge(ghost.x,ghost.y,32,16,legal?'#fffde5':'#ff524c',2)
  }
  if(anchor&&!quiet&&!outing&&mode==='game'){
   const v=anchor.y-Meadow.height(s.plots[anchor.id].k)-9+R(sin(t*3)*2);
   const done=candidates?.find(e=>e.id===chosen)?.left===0;
   star(anchor.x,v,7,'#624134');star(anchor.x,v,6,'#fffdd0');star(anchor.x,v,5,done?'#ff8935':'#f5c43d');star(anchor.x,v,2,'#fff4c8')
  }
  for(const f of folk)floatText(f,t)
 }
 function frame(ms){
  const dt=min(.07,(ms-last)*.001);
  if(!ready||dt<.015)return;
  last=ms;clock+=dt;
  if(mode==='title'){cam.x=-42+sin(clock*.115)*16;cam.y=-145+cos(clock*.17)*3}
  else{
   if(cam.toX!=null){
    const r=min(1,dt*8);
    cam.x+=(cam.toX-cam.x)*r;cam.y+=(cam.toY-cam.y)*r;clamp();
    if(abs(cam.x-cam.toX)+abs(cam.y-cam.toY)<.25)cam.toX=null
   }
   if(!env.freeze)s.time+=dt;
   const v=s.time%210;
   let target=env.festival?1:s.manual===1?0:s.manual===2?1:min(1,max(0,min((v-125)/16,(207-v)/16)));
   night+=(target-night)*min(1,dt*3);
   env.tick?.(dt,night,clock)
  }
  use(g);g.save();g.translate(-R(cam.x-cam.w/2),-R(cam.y-cam.h/2));
  hitboxes=[];
  for(const f of folk)if(!env.freeze||mode==='title')stroll(f,dt);
  terrain(clock);
  if(env.festival&&clock>wave){
   wave=clock+.66+Math.random()*.64;
   const x=cam.x+(Math.random()-.5)*cam.w*.76,y=cam.y-cam.h*(.13+.21*Math.random());
   const color=['#ff888a','#73ffdb','#ffcd64','#e1baff'][F(Math.random()*4)];
   for(let i=0;i<64;i++){
    const a=i*.09817,v=(i%2?92:57)+Math.random()*5;
    sparks.push({x,y,vx:v*cos(a),vy:v*sin(a)-20,c:i%3?color:'#fff9bd',age:0,l:1.05+Math.random()*.42,kind:4})
   }
   Music.fx('spark')
  }
  for(let i=sparks.length-1;i>=0;i--){
   const p=sparks[i];p.age+=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*74;
   if(p.age>=p.l){sparks.splice(i,1);continue}
   if(p.kind===4){
    p.vx*=1-dt*1.6;p.vy*=1-dt*1.6;
    g.globalAlpha=min(1,(p.l-p.age)*2);
    line(p.x,p.y,p.x-p.vx*.09,p.y-p.vy*.09,p.c);
    if(sin(i*3.3+clock*10)>0)star(p.x,p.y,1,'#fffad2');
    g.globalAlpha=1
   }else if(p.kind===0)star(p.x,p.y,p.l-p.age>.2?2:1,p.c);
   else rect(p.x,p.y,2,p.kind===1?2:1,p.c)
  }
  g.restore()
 }
 function init(options){
  env=options;Valley.init();showcase=demo();change('title');ready=true;
  addEventListener('resize',resize);
  function run(ms){requestAnimationFrame(run);frame(ms)}
  requestAnimationFrame(run)
 }
 return {init,party,visit,leave,redirect,cam,center,pan,zoom,key,hit,screen,change,join,build,celebrate,folk,burst,resize};
})();
