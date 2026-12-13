// 空と大地。ドット絵の原寸で描画し、画面の最後で拡大する。
'use strict';
const Land=(()=>{
const plots=[[-161,-46],[-84,-71],[83,-69],[164,-41],[-83,4],[82,7],[-179,22],[182,26],[-126,80],[-42,73],[43,80],[136,79]];
const bell=[0,-26], sin=Math.sin, cos=Math.cos, abs=Math.abs, floor=Math.floor, round=Math.round;
let c,seed=37;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const pick=a=>a[floor(rand()*a.length)];
const box=(x,y,w,h,z)=>{c.fillStyle=z;c.fillRect(round(x),round(y),w,h)};
const dot=(x,y,z)=>box(x,y,1,1,z);
function oval(x,y,w,h,z) {
  c.fillStyle=z; w=round(w);h=round(h);
  for(let j=-h;j<=h;j++){
    const d=round(w*Math.sqrt(1-j*j/((h+.25)**2)));
    c.fillRect(round(x)-d,round(y)+j,2*d+1,1);
  }
}
function line(x,y,a,b,z,size=1) {
  let n=Math.ceil(Math.max(abs(x-a),abs(y-b),1));
  for(let j=0;j<=n;j++)box(x+(a-x)*j/n,y+(b-y)*j/n,size,size,z);
}
function surface(w,h,paint) {
  const old=c, can=document.createElement('canvas');
  can.width=w;can.height=h;c=can.getContext('2d');
  c.imageSmoothingEnabled=false;paint();c=old;return can;
}
function gradient(y,h,stops) {
  const g=c.createLinearGradient(0,y,0,y+h);
  stops.forEach(([a,b])=>g.addColorStop(a,b));
  return g;
}
function cloud(n,col){
  return surface(260,110,()=>{
    seed=n;
    const parts=[];
    for(let x=10;x<249;x+=7+floor(rand()*16)){
      let r=Math.max(4,round((11+48*sin(x/258*Math.PI)**2)*(.45+rand()*.55)));
      parts.push([x,94-r*.57,r*1.14,r]);
    }
    for(let j=0;j<4;j++){
      for(const [x,y,w,h] of parts){
        oval(x-j*1.5,y-j*2,w*(1-j*.062),h*(1-j*.055),col[j]);
        for(let k=0;k<4;k++){
          const a=rand()*Math.PI;
          oval(x+cos(a)*w*.88,y-sin(a)*h*.86-j,4+rand()*6,3+rand()*5,col[j]);
        }
      }
    }
    for(let i=0;i<45;i++)box(16+rand()*216,86+rand()*19,rand()*26|0,1,pick(col));
  });
}
const clouds=[3,16,143,110].map((v,i)=>cloud(v,i%2?['#94d4ef','#acdef3','#d8f4fb','#fffeee']:['#b0deee','#cbeafa','#ebfcf6','#fffee9']));
let sky,sk;
function heavens(w,h,t){
  const k=w+','+h;
  if(sk!==k){
    sk=k;sky=surface(w,h,()=>{
      box(0,0,w,h,gradient(0,h,[[0,'#256db7'],[.24,'#56bfe0'],[.53,'#9ee9ed'],[.76,'#faefbe'],[1,'#7bc0de']]));
      seed=1287;
      for(let i=0;i<130;i++) {
        const x=rand()*w,y=rand()*h*.6;
        box(x,y,floor(3+rand()*55),1,'#f4ffff25');
        if(i%8===0)box(x-9,y+2,20,1,'#f4ffff20');
      }
      for(let i=0;i<12;i++){
        const x=rand()*w,size=rand()*49;
        c.fillStyle='#e9ffff10';c.beginPath();c.moveTo(x,0);c.lineTo(x+size,0);c.lineTo(x+size-240,h);c.lineTo(x-220,h);c.fill();
      }
    });
  }
  c.drawImage(sky,0,0);
  for(let i=0;i<18;i++){
    const a=i<7?.65:i<13?1:1.5;
    const x=((i*283+t*(1+i%3)*a)%(w+380))-285;
    const y=h*(i<7?.14+.026*(i%4):i<13?.37+.05*(i%3):.64+.036*(i%4));
    c.globalAlpha=i<7?.66:1;
    c.drawImage(clouds[i%4],round(x),round(y),round(240*a),round((i<7?68:105)*a));
  }
  c.globalAlpha=1;
  for(let i=0;i<5;i++){
    const x=[.045,.267,.575,.79,.99][i]*w, y=h*[.42,.26,.24,.36,.21][i]+3*sin(i+t*.24),r=[43,17,28,55,30][i];
    farIsle(round(x),round(y),r,i);
  }
  for(let i=0;i<10;i++){
    const x=round((w+70)-((t*10+83*i)%(w+120))),y=round(h*(.09+.13*(i%4))+7*sin(t*.5+i));
    const a=sin(t*4+i)>0?1:-1;
    line(x-3,y-a,x,y+1,'#306494');line(x,y+1,x+3,y-a,'#306494');
    dot(x-1,y,'#ffffff');
  }
}
function farIsle(x,y,r,id) {
  seed=211+id;
  const dark='#5096b7',mid='#77bbcf',pale='#9fdfdc';
  for(let i=-r;i<r;i++){
    let a=1-(i/r)**2;
    let d=round((r*.27+4*sin(i*.6)+rand()*3+r*.43*Math.exp(-((i/r+.1)**2)*8))*a);
    box(x+i,y,1,d,i<-r*.16?mid:dark);
    if(i%3===0)box(x+i,y+1,1,d*.8|0,'#519db7');
  }
  oval(x,y-1,r,4,'#64bdbc');oval(x-3,y-3,r*.88,3,pale);
  for(let i=0;i<r/2;i++){
    let u=x+(rand()-.5)*r*1.8,h=rand()*r*.22+3;
    oval(u,y-2-h/2,h/4,h/2,'#54acb1');
  }
  if(id!==1){
    for(let j=0;j<3;j++){
      const a=x+round((j-1)*r*.24),b=y-round((j===1?.54:.28)*r);
      box(a-3,b,7,y-b-2,'#c2e5df');box(a+1,b,3,y-b-2,mid);
      for(let i=0;i<9;i++)box(a-4+(i>>1),b-i,9-2*(i>>1),1,dark);
      line(a,b-11,a+4,b-10,dark);
    }
    box(x+round(r*.46),y,3,r,'#dcffff99');
  }
}
const width=247,river=y=>113+12*sin((y+63)*.036)-.21*y+5*cos(y*.069);
const rim=x=>Math.sqrt(Math.max(0,1-(x/width)**2));
const top=x=>round(-119*rim(x)+4*sin(x*.06)+3*sin(x*.12)+1.5*sin(x*.38));
const bottom=x=>round(130*rim(x)+5*sin(x*.067)+2*cos(x*.17)+2*sin(x*.38));
const water=(x,y)=>abs(x-river(y))<8+2*sin(y*.15);
function nearPlot(x,y,rx=32,ry=21){
  return [...plots,bell].some(([a,b])=>((x-a)/rx)**2+((y-b)/ry)**2<1);
}
const greens=['#327066','#438f52','#79b841','#bada51','#e3ef76'];
function tree(x,y,r,pine=false,autumn=false){
  const col=autumn?['#743b54','#a44e48','#e07936','#ffa839','#ffe273']:pine?['#21545b','#216b60','#349063','#62b350','#a4d84f']:greens;
  oval(x+2,y,r+1,round(r*.41),'#35686079');
  box(x-1,y-r,3,r+1,'#523a41');box(x-1,y-3,1,3,'#c78041');
  if(pine){
    for(let j=0;j<3;j++){
      let a=round(r*(1-j*.19)),b=round(y-3-j*r*.76);
      for(let k=0;k<a*2;k++){
        const w=floor(a-k*.5);
        box(x-w,b-k,2*w+1,1,col[k===0?0:1]);
        box(x-w,b-k,w+1,1,col[k<3?2:3]);
        if(k%3===0)box(x-w,b-k,2,1,col[4]);
      }
    }
  }else{
    const a=y-r-4;
    oval(x,a,r,r,col[0]);
    for(let j=0;j<10;j++){
      const u=round(x+cos(j*2.4)*r*.74),v=round(a+sin(j*2.4)*r*.63);
      const d=round(r*.51);
      oval(u,v,d,d,col[0]);
    }
    for(let j=0;j<11;j++){
      const u=round(x+cos(j*2.4)*r*.68),v=round(a+sin(j*2.4)*r*.63);
      const d=round(r*.52),n=(u-x)*.5+(v-a)>1?1:2;
      oval(u,v-1,d,d,col[n]); oval(u-1,v-2,d-1,d-2,col[n+1]);
      if(n===2)box(u-2,v-d,3,1,col[4]);
    }
    for(let i=0;i<17;i++)box(x-r+rand()*1.55*r,a-r+rand()*r*1.2,2,1,pick(col.slice(2)));
  }
}
function rock(x,y,r) {
  oval(x+1,y,r+1,r*.42,'#568154');
  oval(x,y-r*.42,r,r*.67,'#535265');
  oval(x-1,y-r*.52,r-1,r*.57,'#918181');
  oval(x-2,y-r*.77,r*.55,r*.38,'#e0bf8c');
}
function flower(x,y){
  box(x,y-1,1,3,'#559240');
  let color=pick(['#fffac5','#fffcdb','#f58055','#ffce38','#ff8ea7','#fffddd']);
  box(x-1,y-2,2,2,color); dot(x-1,y-2,'#fffcdc');
}
function cliff(){
  seed=1800;
  let base=0;
  const colors=['#454061','#59516a','#715669','#97695d','#bd8258','#e4a365'];
  for(let x=-width;x<=width;x++){
    const y=bottom(x),r=rim(x);
    const h=round((65+8*cos(x*.099)+11*sin(x*.041)+5*sin(x*.35)+rand()*5)*r);
    if(rand()<.19)base=floor(rand()*3);
    let shade=base+(sin(x*.137)>.1?1:0)+(x<0?1:0);
    box(x,y-2,1,h+2,colors[Math.max(0,shade-3)]);
    box(x,y-2,1,round(h*.7),colors[Math.max(0,shade-1)]);
    box(x,y,1,round(h*.34),colors[shade]);
    if(rand()<.5)box(x,y,1,round(rand()*h*.55),colors[shade+1]);
    for(let j=0;j<3;j++){
      const b=round(rand()*h*.78);
      box(x,y+b,1,2,colors[Math.max(0,shade-2)]);
    }
    box(x,y-2,1,round(6+4*rand()+2*sin(.5*x)),greens[0]);
    box(x,y-2,1,round(4+2*rand()),greens[1]);
    if(rand()<.28)box(x,y,1,round(3+15*rand()),pick(greens.slice(0,3)));
  }
  for(let i=0;i<245;i++){
    const x=round((rand()*2-1)*width),y=bottom(x)+rand()*36*rim(x);
    if(rand()<.43){
      oval(x,y,rand()*4,rand()*3,greens[0]);box(x-2,y-2,3,1,greens[2]);
    }else box(x,y,3,1,'#f4b97180');
  }
}
function earth() {
  cliff();
  for(let x=-width;x<=width;x++){
    const a=top(x),b=bottom(x);
    box(x,a,1,b-a+1,'#9fce56');
    box(x,a,1,round((b-a)*.32),'#80bc59');
    box(x,b-3,1,round(rand()*4+2),'#c9e65a');
  }
  for(let j=0;j<2400;j++){
    const x=round(rand()*484-242),y=round(rand()*244-118);
    if(y<top(x)+6||y>bottom(x)-6)continue;
    oval(x,y,3+14*rand(),1+4*rand(),pick(['#e8eb672b','#f7e05b28','#4ba75739','#579f4225']));
  }
  for(let j=0;j<3900;j++){
    const x=round(rand()*490-245),y=round(rand()*250-120);
    if(y<top(x)+1||y>bottom(x)-2)continue;
    if(rand()<.065)flower(x,y);
    else {
      box(x,y,1+floor(rand()*3),1,pick(['#73b953','#8dbf44','#cce962','#d8e967']));
      if(rand()<.15){dot(x,y-1,'#7db141');dot(x+1,y-2,'#89b644')}
    }
  }
  for(let y=-111;y<122;y++){
    let x=round(river(y)),w=round(8+2*sin(y*.15));
    box(x-w-3,y,w*2+7,1,'#75aa4a');box(x-w-2,y,w*2+5,1,'#dbbe70');
    box(x-w-1,y,w*2+3,1,'#adffe6');
    box(x-w,y,w*2+1,1,'#28bdca');
    box(x-w+2,y,w+2,1,'#229dc7');
    if(rand()<.43)box(x-w+rand()*w,y,4,1,'#69e8df');
  }
}
function lane(a,b,draw,u){
  const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u+sin(u*Math.PI)*6;
  if(draw){
    const w=4+round(rand());
    oval(x,y,w,3,'#dec273');
    oval(x,y-1,w-1,2,'#f4d888');
    if(rand()<.4)box(x+rand()*5-2,y+rand()*4-2,2,1,pick(['#fff1aa','#d4ac61']));
  }
  return [x,y];
}
let paths=[];
function roadMap(s){
  const present=Object.values(s.lots).map(l=>l[0]).concat(12);
  const pos=plots.concat([bell]).map(([x,y],i)=>[x,y+(i===12?12:8)]);
  const edges=[[0,1],[1,12],[2,12],[2,3],[0,6],[3,7],[6,8],[7,11],[1,4],[2,5],[4,6],[5,7],[4,8],[5,11],[4,9],[5,10],[8,9],[9,10],[10,11],[4,12],[5,12],[9,12],[10,12],[0,4],[3,5]];
  paths=edges.filter(e=>e.every(v=>present.includes(v))).map(([a,b])=>[pos[a],pos[b]]);
  const visited=new Set([12]);
  for(let i=0;i<12;i++)for(let [a,b] of paths)if(visited.has(pos.indexOf(a))||visited.has(pos.indexOf(b)))visited.add(pos.indexOf(a)).add(pos.indexOf(b));
  for(const i of present)if(!visited.has(i)){
    const [x,y]=pos[i];
    const closest=[...visited].sort((a,b)=>Math.hypot(x-pos[a][0],y-pos[a][1])-Math.hypot(x-pos[b][0],y-pos[b][1]))[0];
    paths.push([pos[i],pos[closest]]);visited.add(i);
  }
  for(let [a,b] of paths){
    let bridge;
    for(let j=0;j<=90;j++){
      const [x,y]=lane(a,b,false,j/90);
      if(!water(x,y))lane(a,b,true,j/90);
      if(abs(x-river(y))<1)bridge=[round(x),round(y)];
    }
    if(bridge){
      const [x,y]=bridge;
      box(x-14,y-4,29,9,'#643e38');
      for(let i=-13;i<=13;i+=3){
        let b=y-4+round(abs(i)/6);
        box(x+i,b,2,7,'#eca55c');box(x+i,b,1,6,'#ffcf70');
      }
      for(let j of [-5,3]){
        box(x-14,y+j,29,2,'#8e4b32');box(x-14,y+j,29,1,'#ffdc8a');
        for(let i of [-14,-7,6,13])box(x+i,y+j-2,2,4,'#794639');
      }
    }
  }
}


let floorMap,lastKey,homes=[];
function prepare(s) {
  const key=JSON.stringify(s.lots)+s.rank+(s.done?.length||0);
  if(lastKey===key)return;
  lastKey=key;
  floorMap=surface(540,400,()=>{
    c.translate(270,170);
    earth();roadMap(s);
    const woods=[];
    seed=714;
    for(let i=0;i<370;i++){
      const x=round(rand()*480-240);
      const y=round(i<215?top(x)+rand()*23:bottom(x)-rand()*12-1);
      if(!nearPlot(x,y,34,27)&&!water(x,y)&&!(abs(x)<50&&y<-85&&s.rank>2))
        woods.push([x,y,4+round(rand()*7),rand()<.59,rand()<.13]);
    }
    for(let j=0;j<90;j++){
      const x=round(rand()*478-239),y=round(rand()*214-103);
      if(y>top(x)&&y<bottom(x)&&!nearPlot(x,y,42,33)&&!water(x,y))
        woods.push([x,y,round(4+rand()*5),rand()<.44,rand()<.16]);
    }
    const exists=Object.values(s.lots).map(l=>l[0]);
    plots.forEach(([x,y],i)=>{
      if(exists.includes(i))return;
      for(let j=0;j<9;j++){
        const a=x-24+round(rand()*47),b=y+round(rand()*22)-12;
        if(water(a,b))continue;
        if((i+j)%4===0)rock(a,b,round(3+rand()*4));
        else if(j<(i%3===0?3:8))woods.push([a,b,round(5+rand()*7),i%3===1,i===8||i===3&&j%2]);
        else for(let h=0;h<9;h++)flower(a+rand()*17,b+rand()*11);
      }
    });
    woods.sort((a,b)=>a[1]-b[1]).forEach(t=>tree(...t));
    homes=[[-29,8],[24,7]];
    const spots=[[-120,-20],[153,1],[1,48],[-202,-9],[202,-28],[-77,100],[69,-28],[-97,-28],[-40,-62],[34,-62],[175,66],[-167,63],[-209,39],[15,99],[-66,43],[79,53],[49,29],[-16,103],[-110,40],[125,-10],[-47,21],[-130,-68],[11,24],[154,53],[79,103],[-126,10],[-199,-28],[204,16],[42,-27],[-15,36],[-60,-21],[157,-69]];
    let n=Math.min(spots.length,round((Realm.population(s)-6)/5.7));
    homes.push(...spots.slice(0,n));
    for(let i=0;i<homes.length;i++){
      const [x,y]=homes[i];
      oval(x,y,12,4,'#c9bd67');
      if(i%2){
        box(x+6,y,10,2,'#854938');box(x+6,y,10,1,'#feda83');
        for(let j=0;j<3;j++){box(x+5+5*j,y-1,2,4,'#a55e38');flower(x+5+5*j,y+4)}
      }
    }
    for(let i=0;i<Math.min(13,s.rank*3-3);i++){
      const a=paths[i%paths.length][0],b=paths[i%paths.length][1];
      const [x,y]=lane(a,b,false,.32);
      box(x,y-12,1,12,'#623941');
      box(x,y-13,7,1,'#fff083');
      for(let j=0;j<5;j++)box(x+1+j,y-12,1,6+abs(2-j),j===2?'#ffd559':i%2?'#1c6597':'#d73a43');
    }
  });
}
function riverFlow(t){
  for(let i=0;i<48;i++){
    const y=round((t*10+i*23.26)%219-104);
    const x=round(river(y)+6*sin(i*61));
    if(i%3)box(x,y,3,1,'#dcfffb95');
  }
  const x=round(river(120)),y=119;
  for(let i=-11;i<=11;i++){
    const h=round(67+5*sin(i*5+t*2));
    box(x+i,y+abs(i)*.4-3,1,h,['#2788be','#1c98cb','#67d6ee','#a3faf6','#f7fff3'][abs(i)>8?4:i<-6?1:2+floor(1.1+sin(i*4+t*2))]);
    for(let j=0;j<3;j++)box(x+i,y+((i+18)*22+j*14+t*49)%63,1,4,'#f8ffff');
  }
  for(let i=0;i<20;i++)oval(x+round(12*sin(i*8+t)),y+67+round(6*cos(i*3+t*2)),3+i%6,3+i%6,'#b4fafab0');
}
function person(x,y,i,t,flip=1,hero=false) {
  x=round(x);y=round(y);
  const coats=['#a53c57','#266384','#a44430','#863876','#eeeac7','#266550'];
  const hair=['#522842','#98502f','#453047','#f0bb48','#a23b23'];
  const step=round(sin(t*10+i));
  oval(x,y,4,1,'#39435863');
  box(x-2,y-2,2,3+step,'#472947');box(x+1,y-2,2,3-step,'#472947');
  y-=abs(step);
  box(x-3,y-6,7,5,'#492e45');box(x-2,y-6,5,4,hero?'#277ac3':coats[i%6]);
  box(x-2,y-5,2,2,'#fffbc8');box(x-3,y-10,7,5,'#49233e');
  box(x-2,y-9,5,3,'#ffc581');box(x+flip*2,y-9,1,2,'#322743');
  box(x-3,y-11,7,3,hair[i%5]);box(x-flip*3,y-9,1,3,hair[i%5]);
  if(hero||i%4===0){
    const z=hero?'#e7423a':'#f3bb43';
    box(x-4,y-11,9,2,'#6c362e');box(x-4,y-11,9,1,z);box(x-2,y-13,5,2,z);
    if(hero){line(x-2*flip,y-12,x-5*flip,y-16,'#fff4da',2);line(x,y-6,x-8*flip,y-6+step,z,2)}
  }
}
function airship(x,y,t,scale=1){
  c.save();c.translate(round(x),round(y+4*sin(t)));c.scale(scale,scale);
  const ink='#47304e';
  line(-13,-2,-7,13,ink);line(14,-1,6,13,ink);line(0,0,0,12,ink);
  for(let i=0;i<8;i++)box(-25+i,-9+i,3,19-i*2,ink);
  box(-24,-6,3,14,'#bb3943');
  oval(0,0,22,11,ink);
  for(let i=-10;i<=10;i++){
    const d=round(Math.sqrt(1-i*i/110)*21);
    box(-d,i,2*d+1,1,i>6?'#9a5642':i>1?'#eca557':i<-4?'#fffbd6':'#ffe392');
    for(let j of [-.75,-.38,.32,.72]){
      box(j*d-1,i,3,1,i>2?'#ad3b44':'#f04b3e');
    }
  }
  line(-20,1,20,1,'#ad533d');box(-16,0,33,1,'#ffec89');
  oval(0,13,10,4,ink);box(-11,10,23,3,'#973f2e');box(-12,10,25,1,'#ffd565');
  for(let i=-7;i<9;i+=4)box(i,12,2,2,'#ffec8e');
  line(-13,13,-13+sin(t*17)*2,12+cos(t*17)*5,ink,2);
  c.restore();
}
function vignetteHero(t){
  // 前景の風見の丘。郵便屋は島に背を向けず右の城を見上げる。
  const ink='#352743',red='#cc3240',light='#ff613c',brown='#6b3442',gold='#ffc865';
  for(let i=-130;i<60;i++){
    let y=round(4+.075*i+sin(i*.16)*2+sin(i*.47));
    box(i,y,1,98,'#184359');box(i,y,1,8+round(sin(i*.5)*3),'#397453');box(i,y,1,3,'#9cbb49');
  }
  seed=82;
  for(let j=0;j<74;j++){
    const x=round(rand()*175-125),y=round(4+.08*x+rand()*8);
    line(x,y,x+2+sin(t+x),y-3-rand()*8,pick(['#779749','#e6c94f','#b4df46']));
    if(j%2===0)flower(x,y-6);
  }
  oval(-2,2,23,4,'#1c504d');
  for(let i of [-9,5]){
    box(i,-16,6,18,ink);box(i+1,-8,4,10,'#8b4440');box(i+1,-6,3,5,'#c5753f');
    box(i,-1,9,4,ink);box(i+2,0,6,1,'#9a4b30');
  }
  for(let j=0;j<22;j++){
    const a=round(7+j*.35),x=round(2-j*.18);
    box(x-a,j-32,2*a,1,ink);box(x-a+2,j-32,2*a-4,1,j===19?'#ffc960':'#246798');
    box(x-a+2,j-32,4,1,'#1c416f');box(x+a-5,j-32,3,1,'#33a2cc');
  }
  oval(1,-40,13,12,ink);oval(2,-39,12,11,'#ea8851');
  oval(5,-39,9,10,'#ffce82');box(12,-41,2,4,ink);box(14,-37,2,2,'#ffda98');
  oval(-4,-40,10,11,brown);oval(-3,-39,9,10,'#873b37');
  for(let i=0;i<7;i++)box(i*3-13,-42,3,11+round(3*sin(i*4)),i%2?'#61313d':'#883833');
  for(let i=0;i<42;i++){
    let y=round(-30+sin(t*3+i*.17)*i*.1-i*.17);
    box(-6-i,y-1,1,9,ink);box(-6-i,y,1,7,red);box(-6-i,y,1,2,light);
  }
  oval(-3,-51,15,8,ink);oval(-3,-52,14,7,red);oval(-6,-55,10,3,light);
  box(-16,-49,30,5,ink);box(-15,-48,26,1,gold);
  box(10,-47,10,3,ink);box(10,-47,9,1,light);
  for(let j=0;j<20;j++){
    const x=round(-15-j*.62),y=-47-j,w=round(sin(j*.16)*4);
    box(x-w,y,w+3,1,'#fffddb');dot(x,y,'#d8823f');
  }
  oval(-13,-48,3,3,'#f29c2a');box(-14,-50,3,3,'#fff792');
  box(-9,-31,20,5,red);box(-9,-31,19,2,light);
  line(-9,-27,10,-14,ink,3);line(-9,-27,10,-14,gold,2);
  box(-14,-23,15,14,ink);box(-13,-22,13,11,'#9c4833');box(-13,-22,13,6,'#dd843a');box(-9,-18,4,4,gold);
}
function draw(ctx,w,h,t,s,cam,mode,route,travel,buildAnim) {
  c=ctx;c.imageSmoothingEnabled=false;heavens(w,h,t);
  prepare(s);c.save();c.translate(round(cam.x),round(cam.y));c.scale(cam.z,cam.z);
  c.drawImage(floorMap,-270,-170);
  riverFlow(t);
  const objects=homes.map(([x,y],i)=>({x,y,kind:'home',level:1,id:i+1}));
  for(const [k,[index,level]] of Object.entries(s.lots)){
    const [x,y]=plots[index];
    objects.push({x,y,kind:k,level,id:index});
  }
  objects.push({x:bell[0],y:bell[1],kind:'hall',level:s.rank,id:5});
  for(let i=0;i<Math.min(48,4+round(Realm.population(s)*.23));i++){
    const [a,b]=paths[i%paths.length],phase=(t*(.13+.018*(i%3))+i*1.65)%2;
    const [x,y]=lane(a,b,false,1-abs(1-phase));
    objects.push({x:x+2*sin(i),y:y+1.5*cos(i),id:i,dir:(phase>1?-1:1)*Math.sign(b[0]-a[0])});
  }
  objects.sort((a,b)=>a.y-b.y);
  for(const {x,y,kind,level,id,dir} of objects){
    if(kind){
      const u=buildAnim?.k===kind?(t-buildAnim.t)/.55:2;
      if(u<1){
        c.save(); c.translate(x,y);c.scale(1,Math.max(.08,1-(1-u)**3+.18*sin(u*Math.PI*2)));c.translate(-x,-y);
      }
      Buildings.draw(c,kind,x,y,level,t,id);
      if(u<1)c.restore();
    }else person(x,y,id,t,dir);
  }
  if(mode==='play'&&route.length){
    let [x,y]=bell;
    let hx=x,hy=y;
    for(let i=0;i<route.length;i++){
      const [a,b]=plots[s.lots[route[i]][0]],len=Math.hypot(x-a,y-b);
      const curve=u=>[x*(1-u)+a*u,y*(1-u)+b*u-12*sin(u*Math.PI)];
      for(let j=(t*15)%6;j<len;j+=6) {
        const [px,py]=curve(j/len);
        oval(px,py,2,2,'#6a3a39');oval(px,py,1,1,'#fff781');
      }
      if(travel!=null&&travel>=i)[hx,hy]=curve(Math.min(1,travel-i));
      x=a;y=b;
    }
    if(travel!=null)person(hx,hy,1,t,1,true);
  }
  for(let i=0;i<42;i++){
    let x=((i*33+t*(3+i%4))%480)-240,y=sin(i*3.6+t*.9)*7+sin(i*247)*93;
    if(i%3===0&&sin(t*3+i)>.4){box(x-1,y,3,1,'#fffdbb');box(x,y-1,1,3,'#fffdbb')}
    else if(i%3){box(x,y,2,1,'#fffec9');dot(x+2,y+round(sin(t*11+i)),'#f6ad33')}
  }
  c.restore();
  if(s.rank>=3||mode==='title'){
    airship(mode==='title'?w*.64+sin(t*.12)*w*.093:(w*.48+t*3)%(w+90)-45,mode==='title'?h*.145:h*.14,t*.62,mode==='title'?1.25:.8);
  }
  if(mode==='title'){
    c.save();c.translate(round(w*.261),round(h*.9));const z=Math.min(h/228,w/369);c.scale(z,z);vignetteHero(t);c.restore();
    for(let i=0;i<17;i++){
      const x=round(((i*143+t*11)%(w+70))-22),y=round(.47*h+sin(i*8)*h*.36+sin(t+i)*6);
      box(x,y,4,1,'#fff4ac');dot(x+2,y-1,'#ffffed');
    }
  }
}
// 夕暮れには道沿いのランタンと家々の窓に明かりがともる。
const halo=surface(37,37,()=>{
  const g=c.createRadialGradient(18,18,0,18,18,18);
  g.addColorStop(0,'#fff08ed4');g.addColorStop(.28,'#ff963976');g.addColorStop(1,'#ff823100');
  box(0,0,37,37,g);
});
function evening(ctx,s,cam,t){
  c=ctx;c.save();c.translate(round(cam.x),round(cam.y));c.scale(cam.z,cam.z);
  const light=(x,y,w)=>{
    c.globalCompositeOperation='lighter';
    c.globalAlpha=.65+.15*sin(t*2+x);
    c.drawImage(halo,round(x-w),round(y-w),w*2+1,w*2+1);
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    box(x-1,y-1,2,3,'#ffba49');box(x-1,y-1,1,2,'#fffbc3');
  };
  for(const [x,y] of homes)light(x+6,y-5,11);
  for(let i=0;i<paths.length;i++){
    const [a,b]=paths[i],[x,y]=lane(a,b,false,.54);
    box(x,y-6,1,7,'#673646');box(x-2,y-7,5,1,'#5a2f47');
    light(round(x),round(y)-5,12);
  }
  if(s.rank>=3){
    for(const x of [-17,17])light(x,bell[1]-20,17);
    light(0,bell[1]-32,23);
  }else light(-6,bell[1]-15,16);
  c.restore();
}
return {plots,bell,draw,evening};
})();
