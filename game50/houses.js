// 崖町の建物。地面を y = 0 として上へ積む。背景と動く小物を別々に描く。
(() => {
'use strict'
const W=106,H=88, round=Math.round, sin=Math.sin, cos=Math.cos
const ink='#29243d', dim='#442c40', oak='#7d4140', wood='#b8643f', pine='#e58e4e',
  straw='#ffcb71', cream='#ffedbd', white='#fffbdc', gold='#ffc046',
  red='#e54747', jade='#217467', lime='#adc94b', rose='#ff5576'
const tile={
  coral:['#572840','#a8353d','#d84435','#fb693a','#ffa34f'],
  azure:['#2b2c55','#27457b','#2677aa','#41aed2','#99e6ec'],
  leaf:['#203857','#165a58','#22876d','#59b45d','#c3df72'],
  purple:['#392751','#613c82','#9c4a96','#df66ad','#ffabb1'],
  brass:['#582e42','#ad4b2f','#dc7226','#fcaa2d','#ffe57b']
}
const stone=['#4a3b55','#776075','#ac8680','#d6a677','#ffdc99']
let seed,pixels,light,lamps
const roll=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296*n)|0
function r(x,y,w,h,c,lit=0){
  let a=Math.max(0,round(x)+53),b=Math.min(W,round(x+w)+53)
  for(let j=Math.max(0,round(y));j<Math.min(H,round(y+h));j++){
    const i=(87-j)*W
    for(let k=i+a;k<i+b;k++){pixels[k]=c; light[k]=lit}
  }
}
const pt=(x,y,c,z)=>r(x,y,1,1,c,z)
function line(x,y,u,v,c,w=1,z=0){
  let n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))))
  for(let i=0;i<=n;i++) r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c,z)
}
function ball(x,y,a,b,c,z=0){
  for(let i=-b;i<=b;i++){
    let s=round(a*Math.sqrt(1-(i/(b+.35))**2))
    r(x-s,y+i,2*s+1,1,c,z)
  }
}
function box(x,y,w,h,c,b=ink,z=0){
  r(x,y,w,h,b); r(x+1,y+1,w-2,h-2,c,z)
}
function beam(x,y,w,h){
  box(x,y,w,h,oak)
  if(w>h){r(x+1,y+h-2,w-2,1,pine);r(x+2,y+1,w-4,1,wood)}
  else{r(x+1,y+1,1,h-2,pine); r(x+2,y+1,1,h-2,wood)}
  for(let i=0;i<(w+h)/12;i++){
    let u=x+1+roll(w-2),v=y+1+roll(h-2)
    r(u,v,w>h?Math.min(4,x+w-1-u):1,w>h?1:Math.min(4,y+h-1-v),oak)
  }
}
function brace(x,y,u,v){
  line(x-1,y,u-1,v,ink,4);line(x,y+1,u,v+1,oak,2);line(x,y+2,u,v+2,pine)
}
function wall(x,y,w,h){
  box(x,y,w,h,'#ffdf9c')
  r(x+1,y+1,w-2,3,'#e4ac72')
  r(x+1,y+h-6,w-2,5,'#b47155')
  for(let i=0;i<w*h/50;i++){
    let a=x+1+roll(w-5),b=y+1+roll(h-3)
    if(b<y+h-6)r(a,b,1+roll(4),1,roll(2)?'#e9bd7c':cream)
  }
  r(x+w-6,y+1,5,h-2,'#bc765c')
  beam(x,y,4,h); beam(x+w-4,y,4,h)
}
function stonework(x,y,w,h,dark=0){
  box(x,y,w,h,dim)
  for(let j=1;j<h-1;j+=4){
    let u=1
    while(u<w-1){
      let a=Math.min(w-1-u,5+roll(6)),b=Math.min(h-1-j,3),l=Math.max(1,(u>w*.68?1:2)+roll(2)-dark)
      r(x+u,y+j,a,b,stone[l]);r(x+u,y+j+b-1,a-1,1,stone[l+1]);pt(x+u+a-1,y+j,stone[l-1]); u+=a+1
    }
  }
}
// 屋根の片流れ。軒から棟へ向け、瓦の列をずらしながら並べる。
function roof(x,y,w,h,l,t,p){
  let xo=x+w-1
  for(let j=0;j<h;j++){
    let q=j/h,a=x+round(l*q),b=xo-round(t*q)
    r(a-1,y+j,b-a+3,1,ink)
    for(let u=a;u<=b;u++){
      let shift=Math.floor(j/4)%2*4, col=(u-x+shift)%8,row=j%4
      let lum=(u-a<3?3:u-b>-5?1:2)+(row===0?-1:row===3?1:0)
      if(col===0)lum--
      if((col===1||col===2)&&row>0&&roll(3))lum++
      if(roll(13)===0)lum++
      pt(u,y+j,p[Math.max(0,Math.min(lum,4))])
    }
  }
  r(x-2,y-3,w+4,3,ink);r(x-1,y-2,w+2,1,p[0]);r(x-2,y,w+3,1,p[4])
  box(x+l-3,y+h-1,w-l-t+6,4,p[2]);r(x+l-2,y+h+1,w-l-t+4,1,p[4])
  for(let i=x+l+3;i<xo-t;i+=6)r(i,y+h,1,2,p[1])
  for(let i=x+2;i<xo;i+=7)r(i,y-3,2,2,wood)
}
// 三角破風、控え柱と鼻隠し
function gable(x,y,w,h,p){
  for(let j=0;j<h;j++){
    const a=round(w*(1-j/h))
    r(x-a,y+j,a*2+1,1,j>h*.68?'#d99962':'#ffe4a5')
    r(x+Math.max(a-4,-a),y+j,Math.min(a*2+1,4),1,'#bf6c52')
  }
  for(let i=-w+6;i<w;i+=7)r(x+i,y,2,Math.floor(h*(1-Math.abs(i)/w)),oak)
  beam(x-w,y-2,2*w+1,4)
  for(let s of [-1,1]){
    const a=x+s*(w+3)
    line(a-2,y-3,x-2,y+h-1,ink,5);line(a-1,y-2,x-1,y+h,p[1],3)
    line(a-1,y-1,x-1,y+h+1,s<0?p[4]:p[3])
    box(a-2,y-4,5,5,p[2]);pt(a,y-2,straw)
  }
  r(x-2,y+h+2,5,2,ink);r(x-1,y+h+2,2,1,p[4])
}
function chimney(x,y,h,w=10){
  stonework(x,y-h,w,h,1)
  for(let j=4;j<h-2;j+=9){
    r(x,y-j,w,2,dim);r(x+1,y-j+1,w-3,1,wood)
  }
  box(x-2,y-3,w+4,5,oak); r(x-1,y,w+2,1,pine);r(x,y+1,w,1,ink)
}
function halo(x,y,s,k=1){lamps.push([x,y,s,k])}
function pane(x,y,w,h){
  box(x,y,w,h,'#eb7428',dim,.93)
  r(x+1,y+2,w-2,h-4,gold,1);r(x+1,y+3,w-3,h-6,'#fff3a0',1)
  r(x+(w>>1),y+1,1,h-2,oak,.4);r(x+1,y+(h>>1),w-2,1,oak,.4)
  pt(x+2,y+2,white,1);halo(x+w/2,y+h/2,w*1.5,.62)
}
function windowAt(x,y,p,w=11,h=13){
  let u=x-(w>>1)
  box(u-1,y,w+2,h+1,wood); pane(u,y+1,w,h-1)
  for(let a of [u-5,u+w+1]){
    box(a,y+1,4,h-1,p[2]);r(a+1,y+2,1,h-3,p[3])
    for(let j of [y+3,y+h-3])r(a,j,4,1,p[0])
  }
  beam(u-3,y-2,w+6,4)
}
function arch(x,y,w,h,c){
  ball(x,y+h-w,w,w,c);r(x-w,y,w*2+1,h-w,c)
}
function door(x,y,p){
  arch(x,y,10,26,ink);arch(x,y,9,25,wood);arch(x,y,8,24,dim);arch(x,y,7,23,p[1])
  for(let i=-6;i<=6;i+=3)r(x+i,y+1,2,16,p[i>3?1:2])
  pane(x-5,y+13,11,8);r(x-7,y+12,15,1,ink)
  for(let k of [y+3,y+10]){r(x-7,k,6,2,ink);pt(x-4,k+1,straw)}
  box(x+3,y+6,4,4,gold);pt(x+4,y+8,white)
  r(x-9,y,19,1,ink)
}
function lamp(x,y,n=3){
  r(x,y+7,1,n,ink);r(x-1,y+7,3,2,ink);box(x-3,y,7,8,wood);r(x-2,y+1,5,5,gold,1)
  r(x-1,y+2,3,4,white,1);r(x-4,y+6,9,1,ink);r(x-2,y+7,5,1,pine);r(x-1,y-1,3,2,ink);halo(x,y+4,15)
}
function flora(x,y,n,bloom=rose){
  for(let i=0;i<n;i++){
    let a=x+roll(11)-5,b=y+roll(7)
    ball(a,b,2,2,'#155351'); r(a-1,b,3,2,roll(2)?'#4b983e':'#68ae49');pt(a,b+1,lime)
    if(i%3===0){r(a,b+1,2,3,bloom); r(a-1,b+2,4,1,bloom);pt(a,b+2,straw);pt(a,b+3,white)}
  }
}
function vine(x,y,h,bloom){
  for(let i=0;i<h;i+=3){let a=x+round(sin(i*.31)*1.5)
    ball(a,y-i,2,3,'#155351');r(a-2,y-i+1,4,2,'#4b983e');r(a-2,y-i+2,2,1,lime)
    if(roll(3)===1&&bloom){r(a+1,y-i,3,2,bloom);pt(a+2,y-i+1,white)}
  }
}
function pot(x,y,c=rose){
  box(x-5,y,11,8,'#b14435');r(x-4,y+1,3,6,pine)
  box(x-6,y+5,13,4,'#f98749');flora(x,y+9,13,c)
}
function barrel(x,y){
  box(x-6,y,13,14,wood);r(x-5,y+1,3,12,pine);r(x+3,y+1,2,12,oak)
  for(let i=-3;i<=3;i+=3)r(x+i,y+1,1,12,oak)
  for(let i of [2,9]){r(x-6,y+i,13,2,ink);r(x-4,y+i+1,5,1,stone[2])}
}
function crate(x,y,w=15,h=12){
  box(x,y,w,h,oak);for(let i=2;i<h-2;i+=3)r(x+1,y+i,w-2,2,wood)
  line(x+1,y+1,x+w-3,y+h-3,pine,2)
  for(let i of [x+1,x+w-3])r(i,y+1,2,h-2,pine)
  r(x+1,y+h-2,w-2,1,straw)
}
function sack(x,y){
  ball(x,y+6,6,6,dim);ball(x,y+6,5,5,'#cd864b')
  ball(x-2,y+7,3,4,'#f4bc69');r(x-2,y+11,5,1,dim)
  r(x-3,y+12,7,2,oak);r(x-2,y+13,4,1,straw);r(x-4,y+7,2,2,cream)
}
function rope(x,y,a,b,s,c=ink){
  for(let i=x;i<=a;i++){
    const q=(i-x)/(a-x);pt(i,y+(b-y)*q-s*sin(Math.PI*q),c)
  }
}
function bunting(x,y,a,b,s,p){
  rope(x,y,a,b,s)
  for(let i=x+5,n=0;i<=a-3;i+=8,n++){
    const q=(i-x)/(a-x),v=y+(b-y)*q-s*sin(Math.PI*q)
    for(let j=0;j<6;j++)r(i-2+(j>>1),v-j-1,5-(j>>1)*2,1,p[n%p.length])
    r(i-2,v-1,4,1,cream)
  }
}
function fish(x,y,c='#54bac9',n=1){
  ball(x,y,6*n,3*n,ink);ball(x,y,5*n,2*n,c);r(x-3*n,y-1*n,n*7,n,cream)
  r(x-3*n,y,n,n,ink);r(x-2*n,y+n,3*n,n,white);r(x+n,y,2*n,n,'#256396')
  for(let i=0;i<4*n;i++){let a=Math.ceil((i+1)*.75);r(x+5*n+i,y-a,1,a*2+1,ink);r(x+5*n+i,y-a+1,1,a*2-1,c)}
}
function hook(x,y,c){
  r(x,y-8,1,8,ink);ball(x,y-10,3,5,ink);ball(x,y-10,2,4,c)
  r(x-1,y-13,1,7,cream);pt(x,y-12,ink);line(x,y-6,x+2,y-4,c);line(x,y-6,x-1,y-4,c)
}
function banner(x,y,w,h,p){
  box(x,y-h,w,h,p[2]);r(x+1,y-h+2,1,h-4,p[4]);r(x+w-3,y-h+2,2,h-4,p[1])
  for(let j=0;j<w/2;j++){
    r(x+j,y-h-j,w-j*2,1,ink)
    if(w-j*2>2)r(x+j+1,y-h-j,w-j*2-2,1,j<2?p[4]:p[2])
  }
  const m=x+(w>>1)
  for(let j=0;j<4;j++){r(m-j,y-6-j,j*2+1,1,cream);r(m-j,y-12+j,j*2+1,1,cream)}
  pt(m,y-9,gold)
}
function deck(x,w){
  r(x-1,0,w+2,2,ink);r(x,1,w,1,wood)
  for(let i=x;i<x+w-3;i+=5)r(i,1,4,1,straw)
}
function interior(x,y,w,h){
  box(x,y,w,h,'#58333d')
  for(let j=1;j<h-1;j+=4){r(x+1,y+j,w-2,1,dim);r(x+1,y+j+1,w-2,1,'#723a39')}
  r(x+1,y+h-5,w-2,4,dim)
  beam(x,y,5,h);beam(x+w-5,y,5,h)
  brace(x+3,y+h-11,x+11,y+h-3);brace(x+w-6,y+h-11,x+w-14,y+h-3)
  beam(x-1,y+h-3,w+2,4)
}
function brickHearth(x,y){
  stonework(x-13,y,27,23,1)
  arch(x,y,12,21,ink);arch(x,y,11,20,'#b75836');arch(x,y,9,18,dim)
  for(let i=0;i<7;i++){
    let a=i*Math.PI/6;line(x+cos(a)*9,y+9+sin(a)*9,x+cos(a)*12,y+9+sin(a)*12,ink)
  }
  box(x-14,y-1,29,5,stone[1]);r(x-13,y+2,27,1,'#ff9e4d',.7)
  r(x-8,y+3,17,3,'#f44b1d',1);halo(x,y+9,24,1.45)
}
function bottle(x,y,c){
  r(x,y+3,2,3,c);r(x-1,y,4,4,c);r(x,y+1,1,3,cream);r(x,y+5,2,1,straw)
}
function awning(x,y,w,h,p,festive=false){
  let a=x+w-1
  for(let j=0;j<h;j++){
    let m=round(j*5/h),u=x+m,v=a-m
    r(u-1,y+j,v-u+3,1,ink)
    for(let i=u;i<=v;i++){
      let k=(i-u)/(v-u+1)*11,bright=Math.floor(k)%2===0
      let shade=k%1<.16||j===0?1:k%1<.35||j===h-1?3:2
      pt(i,y+j,bright?p[shade+1]:[ink,'#b07b6d','#ebbf8a',cream,white][shade+1],festive?.57:.14)
    }
  }
  for(let i=0;i<11;i++){
    let u=x+round(i*w/11),l=round((i+1)*w/11)-round(i*w/11)
    r(u,y-3,l,3,ink);r(u+1,y-4,l-2,1,ink)
    r(u,y-2,l-1,2,i%2?pale:p[2],festive?.55:.1);r(u+1,y-3,l-2,1,i%2?'#d4a37b':p[1])
  }
  beam(x+3,y+h,w-6,4)
}
const pale='#ffdb9b'
function homeSea(){
  const p=tile.azure
  chimney(16,64,18)
  // 船具を干すマスト
  beam(39,0,4,65);beam(26,48,24,3);rope(29,49,40,62,4);rope(41,61,49,49,3)
  ball(41,65,2,2,ink);ball(41,65,1,1,gold)
  wall(-35,0,67,36);stonework(-35,0,67,7)
  beam(-36,27,68,4)
  roof(-40,36,78,23,16,9,p)
  gable(-11,35,20,27,p)
  ball(-11,45,8,8,ink);ball(-11,45,7,7,pine);ball(-11,45,6,6,dim);ball(-11,45,5,5,gold,1)
  r(-15,46,9,1,white,1);r(-11,40,1,11,oak);r(-16,45,11,1,oak)
  halo(-11,45,15)
  door(-19,1,p);windowAt(12,11,p,15,12)
  bunting(-39,36,36,36,8,[red,gold,'#43e1ca',cream])
  beam(32,27,16,3);for(let i=0;i<3;i++)hook(33+i*6,28,i%2?pine:'#659bce')
  barrel(41,0);crate(-46,0,13);lamp(-4,16,4)
  r(1,6,19,3,oak);flora(6,9,6);flora(15,9,6,gold)
  // 救命浮環
  for(let i=0;i<48;i++){
    let a=i*Math.PI/24
    for(let k=4;k<=9;k++)pt(-34+cos(a)*k,17+sin(a)*k,k===4||k===9?ink:i%12<6?red:cream)
  }
  deck(-48,97)
}
function homeLeaf(){
  let p=tile.leaf
  wall(-34,1,68,36);stonework(-34,0,68,5)
  door(13,1,p);windowAt(-14,10,p,13,14)
  roof(-40,33,81,16,14,16,p)
  wall(-17,34,36,21);beam(-19,35,40,4);windowAt(1,42,p,10,12)
  roof(-24,56,51,18,21,21,p)
  // 曲がりのある尖塔
  roof(-8,68,19,10,7,7,p);r(1,80,2,5,ink);ball(2,84,2,2,ink);ball(2,84,1,1,gold)
  for(let i=-18;i<21;i+=6)beam(i,33,3,9)
  beam(-20,39,43,3);beam(-20,32,43,3)
  for(let x of [-16,-7,10,18])flora(x,38,8,rose)
  vine(-18,40,25,gold);vine(20,40,10,rose)
  for(let x of [-29,-36,29,35]){vine(x,34,8+roll(15),rose);flora(x,31,8)}
  lamp(0,18,5);pot(36,0);pot(-34,0,gold)
  flora(-42,2,10,cream);deck(-41,83)
}
function homeFire(){
  let p=tile.coral
  // 六角の坑口
  for(let j=0;j<62;j++){
    let w=42-Math.max(0,j-30)
    r(-w,j,2*w,1,ink);r(-w+2,j,2*w-4,1,stone[0])
  }
  for(let s of [-1,1]){
    stonework(s*37-6,0,12,37,1)
    for(let i=0;i<7;i++){
      let x=s*(36-i*4)
      ball(x,34+i*4,7,7,ink);ball(x,34+i*4,6,6,stone[1]);r(x-4,37+i*4,7,2,stone[2])
    }
  }
  chimney(17,68,25,11)
  interior(-35,0,70,34);brickHearth(14,0)
  beam(-42,32,84,6)
  for(let a of [-35,31]){beam(a,0,6,39);brace(a+2,20,a+(a<0?12:-9),31)}
  roof(-35,37,70,14,13,13,p);gable(-7,38,19,20,p);pane(-13,41,13,12)
  door(-15,0,tile.brass);lamp(-29,19,6);lamp(29,19,6)
  // 鉱車・車輪
  for(let i=0;i<11;i++){let x=-41+roll(15),y=10+roll(4);ball(x,y,3,3,ink);r(x-2,y+2,3,1,roll(2)?pine:'#68c7eb')}
  box(-45,4,22,8,stone[1]);r(-44,9,20,1,stone[3]);r(-43,6,17,1,stone[0])
  for(let a of [-41,-28]){ball(a,3,3,3,ink);ball(a,3,1,1,stone[3])}
  barrel(40,0); deck(-48,96)
}
function forge(){
  let p=tile.coral
  chimney(-32,68,46,16)
  interior(-40,0,80,35);stonework(-37,0,34,33,1)
  brickHearth(-19,3)
  for(let x of [5,14,26]){
    r(x,19,2,11,pine);box(x-3,16,8,6,stone[1]);r(x-2,20,6,1,cream)
  }
  beam(1,23,32,3);lamp(32,19,4)
  roof(-44,35,89,17,10,21,p)
  // 金床の紋章
  gable(11,35,18,20,tile.brass)
  ball(11,43,10,10,ink);ball(11,43,9,9,pine);ball(11,43,8,8,dim)
  line(7,38,15,46,straw,2);line(9,48,15,42,white,3);line(8,47,14,41,stone[2])
  box(11,0,16,8,oak);r(12,7,14,1,pine)
  for(let i=0;i<9;i++){
    let w=[8,7,4,4,6,7,8,10,12][i]
    r(19-w,8+i,w*2,1,ink);r(20-w,8+i,w*2-2,1,i>6?'#9ea6b9':'#575471')
  }
  r(7,17,24,1,'#dadfd7');r(17,17,6,2,'#ff7b2d',1)
  for(let j=0;j<4;j++){
    line(35+j*2,1,39+j*2,18-j*2,ink,3)
    line(36+j*2,2,40+j*2,18-j*2,stone[j+1])
  }
  box(34,0,14,8,oak);r(34,5,14,2,stone[1]);r(36,6,6,1,stone[3])
  crate(-46,0,13,9);deck(-47,95)
}
function market(nightMarket,v){
  const p=nightMarket?[tile.coral,tile.leaf,tile.purple][v%3]:tile.azure
  let w=nightMarket?31:38,h=nightMarket?29:33
  interior(-w,0,w*2,h)
  for(let i=-w+9;i<w-6;i+=6){
    if(nightMarket){
      let k=(i+w-9)/6
      if(v===1){ball(i,18+roll(5),3,3,k%2?rose:straw);r(i,21,1,6,lime)}
      else if(v===2){r(i,15,5,12,p[2]);r(i,17,5,2,k%2?gold:cream);r(i+1,20,2,5,p[3])}
      else bottle(i,17,roll(2)?jade:red)
    }else hook(i,h-2,roll(2)?'#49bed9':'#ff8c6b')
  }
  if(nightMarket)beam(-w+5,14,w*2-10,4)
  awning(-w-5,h,w*2+10,12,p,nightMarket)
  if(!nightMarket){
    ball(0,h+11,21,11,ink);ball(0,h+11,20,10,pine);ball(0,h+11,18,9,dim);fish(-2,h+11,'#53d8f6',2)
    lamp(-32,18,5);lamp(32,18,5)
  }else{
    for(let i=-1;i<=1;i++)lamp((w-6)*i,h-16+Math.abs(i)*3,7)
    bunting(-w-1,h+1,w+1,h+1,6,[gold,red,cream,'#62d4a5'])
    for(let s of [-1,1]){beam(s*w-2,0,4,h+21);ball(s*w,h+22,2,2,gold,1)}
    rope(-w,h+22,w,h+22,5)
    halo(0,h-5,43,.82)
    for(let i=-w+5;i<w;i+=9){
      let y=h+21-5*sin((i+w)/w*1.57)
      ball(i,y,2,2,ink);ball(i,y,1,2,i%2?'#ff5728':gold,1)
      r(i-1,y,3,1,i%2?gold:white,1);halo(i,y,9)
    }
  }
  for(let i=-w+3;i<w-15;i+=16){
    crate(i,0,17,10)
    if(nightMarket){
      if(v===0)bread(i+8,11)
      if(v===1)flora(i+7,10,7,gold)
      if(v===2){ball(i+6,12,4,4,rose);ball(i+11,13,4,4,'#4ccee2');r(i+9,14,5,1,white)}
    }else fish(i+7,12,roll(2)?'#54e1e3':'#ff9062')
  }
  beam(-w-2,8,w*2+4,4)
  barrel(w+3,0); if(nightMarket)pot(-w-2,0,rose);else crate(-w-7,0,13,11)
  deck(-w-8,w*2+18)
}
function loom(){
  interior(-35,0,71,36)
  for(let i=0;i<6;i++){
    let x=-27+i*7
    r(x,6,1,26,cream);r(x+3,7,2,24,pine)
    for(let j=0;j<11;j++)r(x,5+j,7,1,j===8?straw:j%3===0?rose:'#a84477')
  }
  for(let i of [-30,12])beam(i,4,4,27)
  beam(-32,25,51,4);beam(-33,10,50,4)
  banner(19,33,12,21,tile.azure)
  roof(-41,36,83,19,29,24,tile.purple)
  // 織り機の糸巻き
  for(let i=0;i<4;i++){
    let x=12+i*8,y=roll(5),p=[tile.azure,tile.brass,tile.coral,tile.leaf][i]
    box(x,y,9,12,wood);r(x+2,y+1,5,10,straw);r(x+1,y+2,7,8,p[2]);r(x+2,y+2,2,8,p[4])
  }
  bunting(-42,37,42,37,7,[gold,rose,cream,'#52e0d1']);banner(-37,34,11,14,tile.purple)
  beam(-5,52,3,17);ball(-4,69,2,2,gold);lamp(3,18,6)
  pot(-35,0);deck(-43,88)
}
function bread(x,y){
  ball(x,y,6,3,dim);ball(x,y,5,2,'#dd752a');r(x-4,y+1,8,1,straw)
  for(let j=-3;j<=3;j+=3)line(x+j,y,x+j+1,y+1,cream)
}
function bakery(){
  let p=tile.brass
  chimney(21,67,37,12)
  wall(-36,0,72,35); interior(-33,0,69,34)
  brickHearth(17,2);pane(-21,16,13,12);lamp(-4,19,7)
  roof(-42,35,85,18,14,12,p)
  gable(-10,35,23,24,tile.coral)
  // 看板の大きな丸パン
  ball(-10,44,17,8,ink);ball(-10,44,16,7,oak);ball(-10,44,14,6,'#de762a')
  ball(-11,46,12,4,gold)
  for(let i=-20;i<=-5;i+=5)line(i,45,i+3,48,white,2)
  awning(-39,27,39,7,tile.coral)
  box(-33,0,32,10,wood);beam(-35,7,36,4)
  for(let x of [-27,-17,-7])bread(x,13)
  bread(-22,16);sack(40,0);sack(30,0);pot(-39,0,gold)
  deck(-45,92)
}
function mill(){
  let p=tile.coral
  wall(9,0,30,26);windowAt(25,9,p,10,11)
  roof(-3,26,48,15,12,12,p)
  for(let j=0;j<55;j++){
    let w=21-Math.floor(j*.135),x=-6-w,y=j
    r(x,y,2*w+1,1,ink);r(x+1,y,2*w-1,1,'#ffda90');r(x+2,y,w-2,1,'#fff2b7')
    r(x+2*w-9,y,9,1,'#c08362');r(x+2*w-4,y,4,1,oak)
    if(j%4!==0)for(let k=0;k<3;k++)r(x+1+roll(w*2-5),j,3,1,roll(2)?'#e6a965':'#e5ba75')
    if(j%9===0)for(let i of [x,x+2*w-3]) r(i,y,4,2,wood)
  }
  stonework(-28,0,43,6);door(-7,1,tile.leaf)
  for(let i=-28;i<17;i+=7)beam(i,23,3,10)
  beam(-31,31,49,3);beam(-31,23,49,4)
  for(let i of [-22,6])brace(i,16,i+(i===6?9:-7),23)
  pane(-11,36,9,12);beam(-25,49,38,4)
  roof(-27,54,43,17,18,18,p);roof(-14,65,17,10,6,6,p)
  ball(-6,79,2,2,ink);ball(-6,79,1,1,gold)
  lamp(-21,11,4)
  sack(-35,0);sack(-26,0);sack(-31,8);pot(37,0,red);flora(18,1,8,gold)
  deck(-42,86)
}
function inn(){
  const p=tile.coral
  chimney(19,72,30)
  wall(-36,26,71,25)
  for(let i of [-22,0,22])windowAt(i,33,p,11,13)
  roof(-42,50,84,19,13,11,p);gable(-8,49,17,24,tile.azure)
  pane(-13,52,11,12)
  interior(-34,0,68,29)
  for(let i=-24;i<25;i+=6)bottle(i,17,[jade,red,'#8fd2c0',pine][roll(4)])
  beam(-28,13,56,4)
  for(let i of [-25,22]){beam(i,0,4,10);beam(i-4,7,13,4)}
  box(-13,0,27,10,wood);beam(-15,7,31,4);bottle(-8,11,red)
  for(let i=-37;i<=37;i+=8)beam(i,25,3,11)
  beam(-40,33,80,3);beam(-40,26,80,4)
  for(let i of [-33,-17,21,32])flora(i,31,6,rose)
  lamp(-28,13,6);lamp(26,13,6);barrel(-39,0);barrel(39,0)
  // 店先の吊り看板
  beam(32,37,20,3);r(41,30,1,7,ink);r(46,30,1,7,ink)
  ball(42,24,10,10,ink);ball(42,24,9,9,pine);ball(42,24,8,8,oak)
  box(43,21,6,7,dim,cream);r(37,19,8,10,gold);r(38,20,2,8,cream)
  for(let i=38;i<45;i+=3)ball(i,28,2,2,white)
  deck(-46,92)
}
function garden(){
  // バラ垣と羽根を休める小鳥
  for(let x of [-32,29]){
    beam(x,0,5,35)
    for(let i=0;i<4;i++)beam(x-2,i*9,9,3)
  }
  for(let i=0;i<64;i++){
    let a=i*Math.PI/63,u=cos(a)*31,v=sin(a)*21+32
    ball(u,v,4,4,ink);ball(u,v,3,3,wood);ball(u,v,1,1,straw)
  }
  for(let i=0;i<14;i++)flora(cos(i*.24)*31,31+sin(i*.24)*20,14,i%2?rose:cream)
  vine(-29,36,25,rose);vine(31,37,21,rose)
  for(let n of [-1,1]){
    vine(n*24,43,10,cream);lamp(n*23,22,9)
    beam(n*18,1,4,16)
    flora(n*40,5,21,rose);flora(n*33,1,22,gold)
    flora(n*24,1,10,cream);flora(n*43,1,11,'#8abaff')
  }
  beam(-18,13,40,4);beam(-18,9,40,4);beam(-21,6,44,4)
  bunting(-23,45,23,45,7,[gold,rose,cream])
  ball(11,19,3,2,'#227099');ball(9,21,2,2,'#51bedc');pt(8,21,ink);r(6,20,2,1,gold)
  r(13,20,4,1,'#3377ae'); r(9,18,4,1,white)
}
function dry(){
  for(let a of [-37,32]){beam(a,0,5,46);beam(a-1,42,7,4);r(a-1,38,7,2,straw);brace(a+2,9,a+(a<0?-8:12),0)}
  rope(-35,42,34,42,5);rope(-35,25,34,25,6)
  for(let i=-28;i<=30;i+=8){
    let y=42-5*sin(Math.PI*(i+35)/69)
    hook(i,y,roll(2)?'#52bdda':'#ee7861')
    r(i-1,y-1,3,2,straw)
    if(i%3!==0)hook(i,24-5*sin(Math.PI*(i+35)/69),roll(2)?'#52bdda':'#ee7861')
  }
  barrel(-34,0);crate(18,0,19,10);fish(26,12);lamp(39,26,11)
  for(let i=0;i<3;i++)flora(-36,14+i*2,5,gold)
}
function bell(){
  let p=tile.azure
  for(let s of [-1,1]){
    let x=s*19
    stonework(x-6,0,13,11)
    beam(x-4,10,9,41);beam(x-6,9,13,5);beam(x-6,41,13,5)
    brace(x,32,0,49)
    banner(x-5,45,11,17,tile.coral)
    beam(s*43-2,0,4,36);ball(s*43,36,2,2,gold)
    lamp(s*32,20,8);pot(s*39,0)
  }
  stonework(-28,0,57,5);stonework(-25,5,51,4);stonework(-22,9,45,4)
  beam(-28,46,57,6);roof(-31,51,63,16,22,22,p);roof(-14,63,29,12,11,11,p)
  beam(-1,74,3,11);ball(0,85,2,2,ink);ball(0,85,1,1,gold)
  bunting(-43,36,-20,44,7,[gold,red,cream]);bunting(20,44,43,36,7,[gold,red,cream])
  // 鋳造鐘
  box(-3,38,7,9,dim);ball(0,20,4,4,ink);ball(0,20,3,3,pine)
  arch(0,22,9,20,ink);arch(0,22,8,19,'#d5722d')
  arch(-2,22,6,18,gold);r(-6,23,2,14,'#ffef8e');r(-4,34,3,4,white)
  for(let j=0;j<5;j++)r(-12+j,21+j,25-2*j,1,j===0?ink:j===1?wood:gold)
  r(-9,25,19,2,oak);r(-9,26,19,1,white);r(-9,32,19,1,wood);r(-9,33,19,1,cream)
  for(let j=0;j<3;j++){
    r(-2+j,28+j,5-j*2,1,white,.35)
    r(-2+j,28-j,5-j*2,1,white,.35)
  }
  pt(0,28,pine)
  halo(0,28,31,.68)
}
const builders={homeSea,homeFire,homeLeaf,bell,forge,fish:()=>market(false,0),loom,bakery,mill,inn,garden,dry,festival:v=>market(true,v)}
// 静止部分の灯りを焼き込み、夕暮れの濃さごとにキャッシュする。
const sprites=new Map()
function getSprite(type,v,n){
  let key=type+v
  let data=sprites.get(key)
  if(!data){
    seed=7733; pixels=[]; light=[]; lamps=[]
    builders[type](v)
    let d=new Uint8ClampedArray(W*H*4),e=new Uint8ClampedArray(W*H*4)
    for(let i=0;i<W*H;i++){
      let c=pixels[i]
      let u=i%W-53,b=87-(i/W|0),a=light[i],g=0
      for(let [x,y,s,k] of lamps)g+=Math.max(0,1-Math.hypot(x-u,y-b)/s)**2*k
      if(!c){
        if(g>.01){
          d[i*4]=e[i*4]=255;d[i*4+1]=e[i*4+1]=154;d[i*4+2]=e[i*4+2]=55
          e[i*4+3]=Math.min(116,Math.round(g*16)*9)
        }
        continue
      }
      if(v&&type!=='festival'){
        // 指定した瓦と天幕の色は明暗を保って置き換える。
        for(const palette of Object.values(tile)){
          const j=palette.indexOf(c)
          if(j!==-1){c=Object.values(tile)[v-1][j];break}
        }
      }
      const z=parseInt(c.slice(1),16)
      d[i*4]=z>>16;d[i*4+1]=z>>8&255;d[i*4+2]=z&255;d[i*4+3]=255
      e[i*4]=d[i*4]*(.43+a*.65)+g*140+4
      e[i*4+1]=d[i*4+1]*(.49+a*.55)+g*62+2
      e[i*4+2]=d[i*4+2]*(.74+a*.26)+g*10+13
      e[i*4+3]=255
    }
    data={d,e,frames:[]}
    sprites.set(key,data)
  }
  let q=Math.round(n*24)
  if(!data.frames[q]){
    let can=document.createElement('canvas');can.width=W;can.height=H
    let ctx=can.getContext('2d'),img=ctx.createImageData(W,H),a=q/24
    for(let i=0;i<img.data.length;i++)img.data[i]=data.d[i]*(1-a)+data.e[i]*a
    ctx.putImageData(img,0,0);data.frames[q]=can
  }
  return data.frames[q]
}
// 風車の帆。回転後の各ピクセルを逆にたどると斜めの角度でも穴が開かない。
const blades=new Map()
function rotor(t,n){
  let frame=round((t%4)*64)%64,q=round(n*5),key=q*64+frame
  if(blades.has(key))return blades.get(key)
  let a=frame*Math.PI/128,s=sin(a),c=cos(a)
  let can=document.createElement('canvas');can.width=can.height=75
  let ctx=can.getContext('2d'),img=ctx.createImageData(75,75)
  const colors=[ink,oak,pine,white,'#ffe19c','#fb7044','#bc3c37','#b96e4f',gold]
  for(let y=-37;y<=37;y++)for(let x=-37;x<=37;x++){
    let k=-1,u=round(c*x+s*y),v=round(-s*x+c*y),dist=x*x+y*y
    if(Math.abs(u)<Math.abs(v)){let m=u;u=v;v=-m}
    if(u<0){u=-u;v=-v}
    if(u<=35&&v>=-1&&v<=2)k=v===-1||v===2?0:v===0?2:1
    if(u>=9&&u<=35&&v>=2&&v<=10){
      k=v===10||u===35||u===9?0:u===34||u===10||v===9||v===2?1:u%6===0?7:u>30?5:v<5?3:4
    }
    if(dist<=32)k=dist>21?0:dist>12?2:dist>4?1:8
    if(k!==-1){
      let z=parseInt(colors[k].slice(1),16),i=((y+37)*75+x+37)*4
      img.data[i]=(z>>16)*(1-q*.105)
      img.data[i+1]=(z>>8&255)*(1-q*.09)
      img.data[i+2]=(z&255)*(1-q*.05)+q*2;img.data[i+3]=255
    }
  }
  ctx.putImageData(img,0,0);blades.set(key,can);return can
}
function draw(ctx,type,x,y,t=0,n=0,active=false,variant=0){
  if(!Object.hasOwn(builders,type))return
  x=round(x);y=round(y);n=Math.min(1,Math.max(0,n))
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(getSprite(type,Math.abs(variant|0)%(type==='festival'?3:6),n),x-53,y-88)
  let alpha=ctx.globalAlpha
  function rect(u,v,w,h,c){ctx.fillStyle=c;ctx.fillRect(x+round(u),y-round(v)-h,w,h)}
  function flag(u,v,d,color){
    for(let i=1;i<=14;i++){
      let h=8-(i>8?i-8:0),b=v+sin(i*.47-t*4)*1.3-i*.1
      rect(u+i*d,b,1,h,n>.55?'#a12d50':color)
      rect(u+i*d,b+h-1,1,1,n>.55?pine:straw)
      if(i>3&&i<7)rect(u+i*d,b+3,1,2,cream)
    }
  }
  function smoke(u,v){
    for(let j=0;j<7;j++){
      let f=(j+t*(active?2.8:1.9))%7/7
      let a=u+sin(f*6+t*1.5)*2+f*f*12,b=v+f*Math.min(16,84-v),s=2+round(f*4)
      ctx.globalAlpha=alpha*(1-f)*.57
      rect(a-s+1,b,s*2-2,4,n>.45?'#b1a7c3':'#fff0db')
      rect(a-s,b+1,s*2,2,n>.45?'#9b95b1':'#f1dccb')
    }
    ctx.globalAlpha=alpha
  }
  function fire(u,v){
    let j=Math.floor(t*9)
    for(let i=-7;i<=7;i++){
      let h=round(2+(1-Math.abs(i)/9)*(active?11:7)*(.68+.35*sin(j+i*1.67)))
      rect(u+i,v,1,h,'#f4481a');rect(u+i,v,1,Math.max(1,h-2),'#ffab28');rect(u+i,v,1,Math.max(1,h-5),'#fff88d')
    }
    for(let i=0;i<4;i++){
      let a=(t*1.4+i*.25)%1
      rect(u+sin(t*2+i*4)*5,v+3+a*10,1,1,a<.65?white:gold)
    }
  }
  function glint(u,v,s,c=white){
    let p=t%3-s
    if(p<0||p>.5)return
    let h=round(sin(p*Math.PI*2)*2)
    rect(u-h,v,h*2+1,1,c);rect(u,v-h,1,h*2+1,c)
    rect(u,v,1,1,white)
  }
  switch(type){
    case 'homeSea':flag(41,56,-1,red);smoke(20,66);if(active)glint(34,19,0);break
    case 'homeFire':fire(14,3);smoke(22,70);break
    case 'forge':
      smoke(-24,70);fire(-19,6)
      if(active)for(let i=0;i<9;i++){
        let a=t*1.6%1
        if(a<.82)rect(20+a*cos(i*4)*14,19+a*(14+i*3)-36*a*a,1,2,i%2?gold:white)
      }
      break
    case 'mill':ctx.drawImage(rotor(t,n),x-43,y-87);break
    case 'bell':flag(1,75,1,red);glint(-6,34,.6,gold);break
    case 'loom':flag(-3,60,1,rose);if(active)rect(-24+(sin(t*5)+1)*13,15,9,2,gold);break
    case 'bakery':smoke(27,69);fire(17,5);break
    case 'inn':
      if(active||n>.4)smoke(23,74)
      if(active)for(let i=0;i<3;i++){
        let f=(t+i/3)%1
        rect(38+i*2+sin(9*f),30+6*f,1,1,f>.6?straw:white)
      }
      break
    case 'fish':
      glint(-5,46,.4,'#7cfffe')
      if(active){glint(-26,13,1.1);glint(20,12,1.6)}
      break
    case 'dry':flag(-36,36,1,red);glint(-19,28,.2);glint(11,25,1.3);break
    case 'festival':
      glint(-26,49,.1,gold);glint(-8,45,.75,gold);glint(19,47,1.5,gold)
      break
    case 'garden':
    case 'homeLeaf':
      for(let i=0;i<3;i++){
        let a=t*(.6+i*.06)+i*2,b=sin(a)*35,v=34+sin(a*4)*4+(type==='garden'?16:6)
        rect(b,v,1,2,n>.5?white:ink)
        rect(b-1,v+1,3,1+round(sin(a*19)*.8),n>.5?gold:i===1?rose:'#ffcf3c')
      }
      break
  }
  ctx.restore()
}
globalThis.Houses={draw}
})()
