/* 小さなピクセルの画材。原寸で描いてから画面全体を整数に近い倍率で拡大する。 */
const Ink=(()=>{
 const R=Math.round,F=Math.floor,{sin,cos,sqrt,abs,max,min}=Math;
 let g,seed=42;
 function use(ctx){g=ctx;g.imageSmoothingEnabled=false}
 function canvas(w,h){const b=document.createElement('canvas');b.width=w;b.height=h;return b}
 function sheet(w,h,x,y,paint){
  const b=canvas(w,h),old=g;use(b.getContext('2d'));g.translate(x,y);paint(g);g=old;return b;
 }
 function set(n){seed=n|0}
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const int=(a,b)=>F(a+rand()*(b+1-a));
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
 function dot(x,y,c){rect(x,y,1,1,c)}
 function line(x,y,u,v,c,w=1,h=1){
  const n=max(1,R(max(abs(u-x),abs(v-y))));
  for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,w,h,c)
 }
 function oval(x,y,a,b,c){
  for(let j=-b;j<=b;j++){const w=F((a+.3)*sqrt(1-(j/(b+.3))**2));rect(x-w,y+j,w*2+1,1,c)}
 }
 function diamond(x,y,w,h,c){
  for(let j=-h;j<h;j++){const a=R(w*(1-abs(j+.5)/h));rect(x-a,y+j,a*2,1,c)}
 }
 function edge(x,y,w,h,c,t=1){
  for(let j=-h;j<h;j++){const a=R(w*(1-abs(j+.5)/h)),d=min(a,2*t);rect(x-a,y+j,d,1,c);rect(x+a-d,y+j,d,1,c)}
 }
 function star(x,y,l,c){rect(x-l,y,2*l+1,1,c);rect(x,y-l,1,2*l+1,c);if(l>2)diamond(x+.5,y+.5,l*.61,R(l*.77),c)}
 const mix=(a,b,t)=>{const f=i=>parseInt(a.slice(i,i+2),16),k=i=>R(f(i)+(parseInt(b.slice(i,i+2),16)-f(i))*t);return 'rgb('+[k(1),k(3),k(5)]+')'};
 function grad(y,h,...colors){
  const gr=g.createLinearGradient(0,y,0,y+h);
  colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c));return gr;
 }
 return {R,F,sin,cos,sqrt,abs,min,max,use,canvas,sheet,set,rand,int,rect,dot,line,oval,diamond,edge,star,mix,grad};
})();

const Meadow=(()=>{
 const {R,F,sin,cos,sqrt,abs,min,max,use,sheet,set,rand,int,rect,dot,line,oval,diamond,edge,star,mix,grad}=Ink;
 const shadows=['#143f41','#246055','#338653','#6cb633','#a9d839','#e6ed65'];
 const greens=[shadows,['#243856','#165455','#247358','#399652','#74ba3f','#bbe352'],['#63355a','#a8496b','#d46780','#fa92a3','#ffb8b2','#fff0c9'],['#173861','#17626c','#1d9191','#41c5a1','#95e495','#fcffac'],['#763549','#b55337','#df772b','#f2a935','#fcd852','#ffff96']];
 const bark='#452f38',wood='#98512e',gold='#ea9745',ivory='#ffedac',ink='#2a394c';
 const petal=[['#ab2949','#fa4356','#ffb276'],['#ae5b26','#ffbc22','#fff792'],['#593c9e','#9a74f1','#ffcffe'],['#6b8294','#fff1ce','#fffffd']];
 function flowers(x,y,n,color){
  for(let i=0;i<n;i++){
   const a=x+int(-7,7),b=y+int(-3,3),h=int(2,5);
   line(a,b,a+1,b-h,'#337242');
   rect(a-1,b-2,2,1,'#80b338');rect(a,b-h,3,2,color[0]);rect(a,b-h-1,3,2,color[1]);dot(a+1,b-h-1,color[2])
  }
 }
 function leaves(x,y,r,p=shadows){
  const tufts=[];
  for(let j=0;j<16;j++){
   const a=j*2.4,d=sqrt(j/17)*r*.82;
   tufts.push({dx:R(cos(a)*d),dy:R(sin(a)*d*.82),w:R(r*(.28+rand()*.18))});
  }
  tufts.sort((a,b)=>b.dy+a.dx*.28-a.dy-b.dx*.28);
  for(const {dx,dy,w} of tufts)oval(x+dx,y+dy,w+1,w+1,p[0]);
  for(const {dx,dy,w} of tufts){
   const k=dy+dx*.42<r*.16?2:0;
   oval(x+dx,y+dy,w,w,p[k+1]);oval(x+dx-1,y+dy-1,w-1,w-1,p[k+2]);
   for(let i=0;i<w*2;i++){
    const a=x+dx+int(-w,1),b=y+dy+int(-w,0);
    if((a-x-dx)**2+(b-y-dy)**2>(w+.7)**2)continue;
    rect(a,b,int(1,3),int(1,2),p[k+3]);dot(a+1,b-1,p[k+3])
   }
  }
 }
 function tree(x,y,s,style){
  const p=greens[style];
  const h=R(32*s),w=R(3*s);
  for(let d=-1;d<=1;d+=2){
   line(x,y-8*s,x+10*s*d,y-26*s,bark,w,w);
   line(x,y-6*s,x+d*7*s,y-1,wood,w,w);line(x,y-16*s,x+d*7*s,y-23*s,wood)
  }
  rect(x-w,y-h,w*2+1,h+1,bark);rect(x-w+1,y-h,w,h,wood);rect(x-w+1,y-h*.55,1,h*.46,gold);
  leaves(x+9*s,y-24*s,R(9*s),p);leaves(x-9*s,y-24*s,R(9*s),p);leaves(x,y-34*s,R(13*s),p);
  if(style===0)for(let i=0;i<8;i++){const a=x+int(-12,12)*s,b=y-int(21,36)*s;oval(a,b,1,1,'#cd3b28');dot(a,b-1,'#ffdf5a')}
 }
 function pine(x,y,s){
  rect(x-2,y-12,5,13,bark);rect(x-1,y-12,2,12,wood);
  for(let k=0;k<4;k++){
   let h=R((21-k*2)*s),w=R((15-k*2.6)*s);
   const b=y-R((7+k*9)*s);
   for(let a=-w;a<=w;a++){
    const q=abs(a)/w,t=R(b-h*(1-q)+int(-2,1)),z=R(b+cos(a*1.1)*2+int(-1,2)-q*3);
    rect(x+a,t,1,max(1,z-t),'#123947');
    rect(x+a,t,1,max(1,z-t-3),a<2?'#20775d':'#165451');
    rect(x+a,t,1,max(1,(z-t)*rand()*.72),a<0?'#50a658':'#248067');
    if(a<1)rect(x+a,t,1,int(1,3),k===3?'#bbde60':'#89c444');
   }
  }
 }
 function rock(x,y,s){
  for(let i=0;i<3;i++){
   let a=x+int(-6,6),b=y+int(-2,1),w=R(int(4,8)*s),h=R(int(3,6)*s);
   oval(a,b,w,h,'#424654');oval(a-1,b-1,w-1,h-1,'#807a73');oval(a-2,b-h*.6,w-2,R(h/2),'#c8c296');rect(a-w*.62,b-h,3,1,ivory);
  }
 }
 function road(kind,s,con){
  const p=[['#a37956','#d9b978','#f4d79b','#fff0bf'],['#a36a4c','#d49454','#e9b663','#fad27e'],['#984e45','#ce7750','#eb9060','#ffc488']][s];
  const xy=[[16,8],[-16,8],[-16,-8],[16,-8]];
  if(kind==='path'){
   for(let j=0;j<3;j++){
    diamond(0,1-j/2,24-j*2,12-j,p[j]);
    xy.forEach(([x,y],i)=>{
     if(con&(1<<i))for(let n=1;n<=8;n++)diamond(x*n/8,y*n/8,21-2*j,10-j,p[j])
    })
   }
   for(let i=0;i<18;i++){
    const x=int(-9,9),y=int(-9,9);
    diamond(x+y,(x-y)/2,3,2,p[i%3?1:2]);rect(x+y-2,(x-y)/2-1,3,1,p[3])
   }
   return;
  }
  const f=con&2||con&8?-1:1;
  for(let i=-15;i<=15;i++){
   const x=i*f,y=i/2;
   line(x-12*f,y+6,x+12*f,y-6,bark,1,4);line(x-12*f,y+5,x+12*f,y-7,[wood,gold,'#ffc16c','#bc6e39'][(i+16)%4],2,1)
  }
  for(let n=-1;n<=1;n+=2){
   line(-15*f-12*n*f,-15+6*n,15*f-12*n*f,6*n,wood,1,2);line(-15*f-12*n*f,-16+6*n,15*f-12*n*f,6*n-1,ivory);
   for(let j=-1;j<=1;j++)post(14*j*f-n*12*f,7*j+n*6,10)
  }
 }
 function post(x,y,h){
  rect(x-2,y-h,4,h+1,bark);rect(x-1,y-h,2,h,wood);rect(x-1,y-h,1,h-1,gold);diamond(x,y-h,3,2,ivory)
 }
 function light(x,y,s){
  const a=['#ffb627','#ff8163','#84ffe2'][s];
  rect(x-2,y-19,5,19,ink);rect(x-1,y-18,2,16,'#b26633');rect(x-4,y-2,9,3,ink);rect(x-3,y-4,7,3,wood);
  rect(x-4,y-26,9,10,ink);rect(x-3,y-25,7,7,a);rect(x-2,y-24,4,5,'#fffbc3');rect(x-5,y-26,11,2,ink);
  diamond(x,y-27,5,3,ink);star(x,y-30,2,gold);rect(x-4,y-17,9,1,gold);
 }
 function flag(x,y,s){
  const p=['#e33947','#2883b3','#a64e9d'][s];
  post(x,y,34);rect(x-8,y-34,17,2,bark);rect(x-8,y-34,17,1,gold);
  for(let a=-6;a<=6;a++){
   const h=21-abs(a);
   rect(x+a,y-32,1,h,ivory);rect(x+a,y-32,1,h-2,p)
  }
  star(x,y-24,4,ivory);star(x,y-37,2,'#ffc444')
 }
 function fountain(s){
  for(let j=0;j<7;j++)oval(0,-j,24,11,['#494056','#695565','#bf8670','#efd3a0','#b79783','#bcaa9c','#fff0c0'][j]);
  oval(0,-6,21,9,'#5a5567');oval(0,-5,20,8,'#1f8daa');oval(0,-4,18,7,'#46dcda');
  for(let a=0;a<20;a++)rect(int(-13,10),int(-8,0),int(1,4),1,a%2?'#c8ffff':'#56bfe7');
  rect(-4,-19,9,15,'#72607a');rect(-3,-19,4,15,'#e6b585');rect(-3,-19,2,15,ivory);
  for(let j=0;j<4;j++)oval(0,-15-j,9+j,4,['#8b6c72','#b5735b','#e3b17d',ivory][j]);
  oval(0,-18,10,3,'#26c7da');
  for(let j of [-1,1])for(let i=0;i<16;i++){
   let a=j*(9+sqrt(i)*1.5),b=i-19;
   rect(a,b,2,1,'#65dce2');dot(a-1,b,'#ecfff7');
  }
  star(0,-25,6,['#ffab32','#fe8aa8','#83ffef'][s]);star(0,-26,3,ivory)
 }
 function ornament(k,s,con,t,n){
  const petals=petal[[0,2,1][s]];
  if(k==='tree'){if(s===2)pine(0,0,1);else tree(0,0,1,s===1?2:0);leaves(-6,-2,4);flowers(6,1,3,petals)}
  if(k==='sacred'){
   for(let j=0;j<4;j++)diamond(0,-j,31-j*2,15-j,['#494459','#b39679','#ede3b9','#80b848'][j]);
   tree(0,-4,1.12+n*.019,3);
   for(const d of [-1,1]){leaves(13*d,-6,6);flowers(14*d,-5,6,petal[3]);light(20*d,-3,0)}
   star(0,-21,6,'#ca6d2a');star(0,-22,5,'#ffd752');star(0,-22,3,ivory);
   for(let i=0;i<n;i++){
    const a=R(15*cos(i*2.4)),b=R(-35+i%4*3-(i>>2)*6);
    rect(a,b,1,5,wood);star(a,b+4,2,'#ffb31d');star(a,b+4,1,'#fffdd7')
   }
  }
  if(k==='path'||k==='bridge')road(k,s,con);
  if(k==='flower'||k==='wheat'){
   for(let j=0;j<4;j++)diamond(0,1-j,26,13,[bark,wood,'#b78244',k==='flower'?'#427734':'#96552b'][j]);
   if(k==='flower'){
    for(let i of [[0,-7],[12,-2],[-12,-2],[0,4]]){leaves(i[0],i[1]-2,5);flowers(...i,9,petals);flowers(...i,2,petal[3])}
   }else for(let j=-10;j<10;j+=2)for(let i=-19+abs(j)*2;i<20-abs(j)*2;i+=2){
    const h=int(7,13);line(i,j,i-2,j-h,'#c68724');rect(i-3,j-h,2,5,['#ffbc21','#f28d20','#cf7e25'][s]);rect(i-3,j-h,1,3,'#ffed74')
   }
  }
  if(k==='bench'||k==='picnic'){
   const f=s===1?-1:1;
   for(const j of k==='bench'?[0]:[-6,6]){
    for(const d of [-10,10])post(d-j*f,d*f*.5+j*.5+3,6);
    for(let i=0;i<4;i++){
     const b=j+i*2-4;
     line(-12-b*f,-10*f+b*.5,12-b*f,2*f+b*.5,[bark,wood,'#d38b4a',gold][i],1,2)
    }
    if(k==='bench'){
     for(let d of [-1,1])post(d*11+3*f,d*5*f-2,12);
     for(let i=0;i<6;i++)line(-10+4*f,-11-5*f-i,12+4*f,-11+6*f-i,[bark,gold,wood,bark,wood,ivory][i]);
     flowers(-15,0,4,petals)
    }
   }
   if(k==='picnic'){
    for(let j=0;j<5;j++)diamond(0,-6-j,21,10,j<3?wood:ivory);
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if((a+b)%2)diamond((a+b)*4,-10+(a-b)*2,4,2,petals[1]);
    oval(-3,-11,6,3,ivory);oval(-4,-13,4,2,gold);rect(8,-14,3,6,'#385950');rect(9,-17,1,4,'#213c39')
   }
  }
  if(k==='lamp')light(0,0,s);
  if(k==='banner')flag(0,0,s);
  if(k==='fountain')fountain(s);
  if(k==='arch'){
   for(let j of [-1,1]){post(14*j,0,23);leaves(14*j,-2,6);flowers(14*j,-1,4,petals)}
   for(let j=0;j<=12;j++){
    const x=R(14*cos(j*.262)),y=R(-22-13*sin(j*.262));
    leaves(x,y,4);flowers(x,y+2,2,petals)
   }
  }
  if(k==='fence'){
   for(let j=0;j<4;j++)if((con||5)&(1<<j)){
    const x=[16,-16,-16,16][j],y=j<2?8:-8;
    for(let a of [-3,-8]){line(0,a,x,y+a,wood,1,3);line(0,a,x,y+a,ivory)}
    post(x,y,10)
   }
   post(0,0,11);flowers(1,1,4,petals)
  }
  if(k==='pond'){
   oval(0,0,25,11,'#3e7255');oval(0,0,23,10,'#257793');oval(0,2,21,8,'#52d4cd');
   for(let i=0;i<7;i++){let a=i*1.6;oval(cos(a)*14,sin(a)*6,4,2,'#79ba30')}
   rock(-10,-5,1);leaves(14,-6,5);flowers(10,-3,3,petals)
  }
  if(k==='crystal'){
   rock(0,0,1.4);
   for(const x of [-10,10,0]){
    const h=x?9:16,b=-h-5;
    diamond(x,b,h*.55,h,ink);diamond(x,b,h*.55-1,h-2,['#666fee','#d555ad','#35c9c5'][s]);
    line(x,b-h+3,x-h*.4,b,'#e9ffff',2);line(x,b-h+4,x,b+h-4,'#95f8fe');star(x-1,b-2,3,'#f8ffff')
   }
   flowers(-8,1,4,petals)
  }
  if(k==='stage'){
   for(let j=0;j<6;j++)oval(0,-j,27,13,j===5?gold:j%3?wood:bark);
   for(let i=-4;i<=4;i++)line(-18+i*i*.73,i*2-5,18-i*i*.73,i*2-5,'#c07843');
   flag(-17,-8,s);flag(17,-8,s);
   for(let i=-16;i<=16;i++){let b=-35-i*i/32;rect(i,b,1,5,(i>>2)%2?ivory:petals[1]);dot(i,b,bark)}
   flowers(-19,4,5,petals);flowers(19,4,5,petals)
  }
  if(k==='balloon'){
   rect(-6,-12,13,11,bark);rect(-5,-11,11,8,gold);
   for(let d of [-1,1])line(d*5,-12,d*16,-44,wood);
   const p=['#df3d43','#1879a6','#b84c8b'][s];
   for(let j=0;j<53;j++){
    const w=R(sqrt(max(0,1-((j-22)/30)**2))*23*(j>22?1-(j-22)*.017:1));
    for(let a=-w;a<=w;a++)dot(a,j-75,abs(a)>w-2?bark:abs(a)<w*.3||abs(a)>w*.65?p:ivory)
   }
   star(0,-46,6,ivory)
  }
 }
 const cache=new Map(),heights={path:4,bridge:15,tree:53,flower:14,pond:10,bench:19,lamp:32,fence:13,wheat:21,arch:43,banner:41,stage:50,picnic:16,fountain:34,crystal:36,sacred:87,balloon:78};
 const home=k=>Town.items[k]?.tab===1||['mill','library','observatory','chapel','castle'].includes(k);
 const height=k=>heights[k]||Houses.height(k);
 function sprite(k,s=0,con=0,t=0,night=0,n=0){
  const frame=k==='mill'?F(t*10)%60:0;
  const key=[k,s,con,frame,night>.38&&home(k)?1:0,k==='sacred'?n:0].join('/');
  if(!cache.has(key)){
   const b=sheet(82,132,41,114,g=>{
    set(372+s);if(home(k))Houses.draw(g,k,s,frame*.1,night>.38?1:0);
    else ornament(k,s,con,t,n)
   });
   cache.set(key,b);
  }
  return cache.get(key)
 }
 return {sprite,height,home,leaves,tree,pine,rock,flowers,petal,greens};
})();
