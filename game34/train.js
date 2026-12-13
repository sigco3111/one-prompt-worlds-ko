// 右向きの蒸気機関車と魔導車両。作画空間はレールの天面を高さ 0 として上が正。
// 輪軸、往復機構、車載装置を別々に動かし、細かな鋳物や装飾の再描画を省く。
(() => {
  'use strict';
  const PI = Math.PI, tau = 2*PI, {sin,cos,sqrt} = Math;
  const K='#100f20', shade='#231b2b', brass='#e5a049', rim='#ffdf89', sun='#fff6bf', rust='#803e2c', steel='#8ea8b8';
  const gold=['#442233','#ad5e25','#713227','#f8b44e','#ffed9f','#d88534','#fff3ad'];
  const iron=['#0b0c1c','#303650','#131528','#4e6074','#1e293e','#b1bfba'];
  const scarlet=['#301726','#7d2030','#a92f35','#f35b35','#671827','#ffba58'];
  const copper=['#3c1c27','#c06033','#743323','#f38f3b','#ffd588','#973719','#ffde84'];
  const glass=['#ec672c','#ffae40','#fff3a8','#f89234','#943a26'];
  const navy=['#161329','#202a42','#294563','#181e36','#557091','#302c49','#ed9143'];
  const ports={
    engine:[2,-68], bolt:[42,-77], frost:[0,-81], arc:[0,-76], flare:[0,-71],
    sun:[0,-64], dynamo:[0,-52], lens:[33,-63], bell:[0,-53], repair:[0,-53],
    ward:[0,-71], mint:[0,-65], coach:[0,-63]
  };
  let c, res;
  const images=new Map(), haloes=new Map();
  function render(f,s,l=.9,path) {
    if(f) { c.fillStyle=f; path?c.fill(path):c.fill() }
    if(s) { c.strokeStyle=s; c.lineWidth=l; path?c.stroke(path):c.stroke() }
  }
  function shape(d,f,s,l) { render(f,s,l,new Path2D(d)) }
  function box(x,y,w,h,f,s,l,r=0) {
    c.beginPath();
    if(r)c.roundRect(x,y,w,h,r); else c.rect(x,y,w,h);
    render(f,s,l);
  }
  function oval(x,y,rx,ry,f,s,l) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,tau); render(f,s,l)
  }
  function disc(x,y,r,f,s,l) { oval(x,y,r,r,f,s,l) }
  function line(d,s,l=1) { shape(d,null,s,l) }
  function rod(x,y,a,b,s,l) { c.beginPath(); c.moveTo(x,y); c.lineTo(a,b); render(null,s,l) }
  function at(x,y,angle,fn,sx=1,sy=1) {
    c.save(); c.translate(x,y); if(angle)c.rotate(angle);
    if(sx!==1||sy!==1)c.scale(sx,sy);
    fn(); c.restore()
  }
  function both(fn) { fn(); at(0,0,0,fn,-1) }
  function grad(g,cs) {
    cs.forEach((a,i)=>g.addColorStop(i/(cs.length-1),a));
    return g
  }
  const v=(y,h,cs)=>grad(c.createLinearGradient(0,y,0,y+h),cs);
  const u=(x,w,cs)=>grad(c.createLinearGradient(x,0,x+w,0),cs);
  function glow(x,y,r,hue,k=.65) {
    if(k<=0) return;
    if(!haloes.has(hue)){
      const buf=document.createElement('canvas');
      buf.width=buf.height=96;
      const ctx=buf.getContext('2d',{willReadFrequently:true});
      const g=ctx.createRadialGradient(48,48,0,48,48,48);
      g.addColorStop(0,hue); g.addColorStop(.32,hue+'77'); g.addColorStop(1,hue+'00');
      ctx.fillStyle=g; ctx.fillRect(0,0,96,96); haloes.set(hue,buf)
    }
    const alpha=c.globalAlpha;
    c.globalAlpha*=Math.min(k,1); c.drawImage(haloes.get(hue),x-r,y-r,2*r,2*r);
    c.globalAlpha=alpha
  }
  function star(x,y,r,f,b=.21,n=4,rot=0) {
    c.beginPath();
    for(let j=0;j<n*2;j++){
      let a=rot+PI*j/n, d=j%2?r*b:r;
      c.lineTo(x+d*sin(a),y+d*cos(a))
    }
    c.closePath(); render(f)
  }
  function tile(id,x,y,w,h,fn) {
    let set=images.get(id);
    if(!set) {
      const top=c, layer=document.createElement('canvas');
      layer.width=w*4; layer.height=h*4;
      c=layer.getContext('2d',{willReadFrequently:true});
      c.setTransform(4,0,0,4,-4*x,-4*y);
      c.lineCap=c.lineJoin='round';
      fn();
      set={4:layer}; images.set(id,set); c=top
    }
    if(!set[res]){
      const small=document.createElement('canvas');
      small.width=w*res; small.height=h*res;
      const ctx=small.getContext('2d',{willReadFrequently:true});
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(set[4],0,0,small.width,small.height);
      set[res]=small
    }
    c.drawImage(set[res],x,y,w,h)
  }
  function pipe(d,l=2.8,light=rim,base=rust) {
    line(d,K,l+1.35); line(d,base,l); line(d,light,l*.4);
    at(.2,.4,0,()=>line(d,sun,l*.17))
  }
  function pins(x,y,dx,dy,n,r=.7) {
    for(let i=0;i<n;i++,x+=dx,y+=dy){
      disc(x,y,r,shade); disc(x+.12,y+.32,r*.65,rim)
    }
  }
  function jewel(x,y,r,col,shine=sun) {
    disc(x,y,r*1.24,K);
    disc(x,y,r*1.13,v(y-r,2*r,gold));
    disc(x,y,r,v(y-r,r*2,[col,'#152443',col,'#fbffe7']),K,r*.1);
    oval(x-r*.19,y+r*.52,r*.42,r*.18,'#ffffffc0');
    star(x,y,r*.88,shine,.23)
  }
  function arch(x,y,w,h,f,s,l=.8) {
    const top=y+h-w*.45;
    c.beginPath();
    c.moveTo(x,y); c.lineTo(x,top);
    c.quadraticCurveTo(x,y+h,x+w*.5,y+h);
    c.quadraticCurveTo(x+w,y+h,x+w,top);
    c.lineTo(x+w,y); c.closePath(); render(f,s,l)
  }
  function pane(x,y,w,h,illuminated=true) {
    arch(x-1,y-1,w+2,h+2,shade,brass,.65);
    arch(x,y,w,h,illuminated?v(y,h,glass):v(y,h,navy),K,.65);
    box(x+w*.46,y,w*.08,h,shade);
    box(x,y+h*.64,w,.75,rust);
    box(x-1.8,y-1.6,w+3.6,1.6,v(y-1.6,1.6,gold),K,.3)
  }
  // 輪心とスポーク、動輪の釣り合い錘。進んだ距離だけ外周が転がる。
  function wheel(x,r,travel) {
    const big=r>=19;
    at(x,r,-travel/r,()=>tile('w'+r,-r-1,-r-1,2*r+2,2*r+2,()=>{
      disc(0,0,r,K);
      disc(0,0,r-.85,shade,steel,big?1.05:.7);
      const a=r-2;
      disc(0,0,a,'#18172a',big?'#e57141':'#686479',big?1.7:1);
      const n=big?16:10;
      for(let i=0;i<n;i++)at(0,0,tau*i/n,()=>{
        box(-1,0,2,a-.4,big?'#9c3135':'#3d4660',K,.42);
        box(-.95,0,.44,a-.6,big?'#feaa62':'#af9090')
      });
      if(big) {
        shape('M-14 -9Q0 -26 14 -9L10 -7Q0 -13 -10 -7Z',v(-16,9,scarlet),K,1);
        pins(-4,-13.3,4,0,3); pins(-9,-10.8,18,0,2);
        box(-3,1,6,10,'#ac3f2e',K,.7,1.6);
        disc(0,10,4,'#8f352b',K,.7);
      }
      disc(0,0,r*.3,rust,K,1);
      disc(0,0,r*.2,steel,K,.7);
      disc(0,0,r*.1,shade)
    }));
    const a=r-1.25;
    c.beginPath(); c.arc(x,r,a,.22,1.87); render(null,'#ffe0a5',.81);
    disc(x+.45,r+.7,1,sun)
  }
  function boltHead(x,y,r) {
    disc(x,y,r,v(y-r,r*2,iron),K,.75);
    disc(x,y,r*.66,v(y-r*.65,r*1.3,gold),K,.4);
    disc(x,y,r*.29,K); disc(x+.3,y+.3,r*.19,steel)
  }
  function crossbar(x,y,a,b,w) {
    rod(x,y-.7,a,b-.7,K,w+2);
    rod(x,y,a,b,'#482b35',w+1);
    rod(x,y,a,b,steel,w);
    rod(x,y+w*.34,a,b+w*.34,sun,.68);
    rod(x+4,y,a-4,b,'#404259',w*.39)
  }
  function drives(travel) {
    wheel(-86,12,travel);
    wheel(61,10,travel);
    wheel(83,10,travel);
    for(let x=-53;x<=29;x+=41)wheel(x,20,travel);
    const p=travel/20, dx=10*sin(p), y=20+10*cos(p);
    // 曲柄ピンとクロスヘッドを一定長の主連棒でつなぐ。
    const sx=-12+dx+sqrt(57*57-(y-20)**2);
    box(31,17,42,6,K);
    for(let d of [-3,3])box(32,19.3+d,28,1.4,steel,shade,.55);
    box(sx,18.7,25,2.6,v(18.7,2.6,iron),K,.5);
    box(sx-4,16.6,8,6.8,v(16.6,6.8,gold),K,.8,1.5);
    crossbar(-53+dx,y,29+dx,y,3.8);
    for(let x of [-53,29])boltHead(x+dx,y,3.6);
    crossbar(-12+dx,y,sx,20,4.8);
    boltHead(sx,20,3.1); boltHead(-12+dx,y,4.3);
    // 弁装置には位相をずらした偏心輪から運動を伝える。
    const ex=-12+dx+3*cos(p), ey=y-3*sin(p), m=26+3*sin(p);
    rod(-12+dx,y,ex,ey,rust,2.4);
    rod(ex,ey,m,32,K,2.65); rod(ex,ey,m,32,brass,1.25);
    rod(26,41,m,32,K,3.4); rod(26,41,m,32,steel,1.75);
    rod(m,32,61+dx*.35,30,shade,2.15);
    rod(m,32,61+dx*.35,30,rim,.9);
    boltHead(m,32,2.1); boltHead(ex,ey,1.6)
  }

  function cab() {
    // 釜をのぞく機関士。アーチ窓の内側に手前の暗い影を落とす。
    shape('M-100 43V96L-89 104H-49L-42 93V38Z',v(39,65,['#180f21','#781f28','#8e2932','#4f1827','#270f1f']),K,2);
    box(-97,44,48,48,'#371526',brass,.9,2.7);
    box(-96,45,46,17,v(45,17,scarlet),K,.8,2);
    for(let x=-93;x<-48;x+=5)box(x,46,.7,14,'#47122598');
    for(let x of [-94,-79,-64])pane(x,66,12,23);
    shape('M-62 66Q-63 74 -60 75L-61 78L-61 80L-55 81L-54 79L-55 78L-54 76L-56 75Q-54 72 -54 66Z',K);
    shape('M-62 79L-63 81Q-59 84 -55 82L-55 80L-52 79Z',K);
    line('M-61 80L-55 80',brass,.5);
    for(let x of [-99,-49])box(x,42,3.4,53,u(x,3.4,gold),K,.75,1);
    box(-100,62,54,2.6,v(62,2.6,gold),K,.7);
    box(-85,46.9,24,13.6,'#521728',K,1,5.3);
    box(-84,48.1,22,11,'#271625',rim,.67,4.5);
    at(-73,50.15,0,()=>{
      c.font='bold 10px Georgia,serif'; c.textAlign='center'; c.fillStyle=sun;
      c.fillText('34',0,0)
    },1,-1);
    for(let x of [-91,-55])star(x,53.5,3.3,brass,.4);
    for(let x of [-104,-99]){
      box(x,35,1.2,34,u(x,1.2,gold),K,.5);
      disc(x+.6,69,1.3,brass,K,.58)
    }
    // 反り屋根と小さな換気窓
    box(-91,100,36,6,shade,brass,.85);
    for(let x=-89;x<-56;x+=4)box(x,101,2.5,4,'#ffc469');
    shape('M-96 106Q-72 113 -49 106L-51 104H-94Z',v(104,6,navy),K,1);
    line('M-95 106Q-70 112 -50 106',rim,.8);
    shape('M-109 97Q-74 111 -36 97L-38 92H-107Z',v(91,13,navy),K,1.55);
    line('M-108 97Q-74 110 -37 97',sun,1.2);
    for(let x=-104;x<-40;x+=5){
      const h=102-(x+72)**2*.005;
      rod(x,97,x+.7,h,'#111524',.6)
    }
    box(-109,94,73,3,v(94,3,gold),K,.65,1);
    pins(-105,93,4,0,17);
    shape('M-103 92H-93Q-100 89 -100 82Z M-52 92H-41L-46 82Q-46 89 -52 92',brass,K,.66);
    box(-106,44,5,11,v(44,11,glass),K,.85,1.5);
    box(-107,53,7,2,brass,K,.62,1);
    glow(-104,49,9,'#ff8235')
  }

  function chimney() {
    shape('M49 86L52 91H72L76 86Z',v(86,6,iron),K,1.3);
    shape('M53 91Q58 104 48 113V118H76V113Q66 104 71 91Z',u(48,28,['#361b24','#152036','#545268','#1a2438','#0c0f1c','#36415a','#ffbb65']),K,1.65);
    for(let x of [51,56,62,68,73]) {
      rod(x,113,62+(x-62)*.57,103,'#a4502f',1.54);
      rod(x+.2,113,62+(x-62)*.57+.25,103,rim,.57)
    }
    for(let [y,w,h,col] of [[90,24,3,gold],[94,19,1.5,copper],[100,18,3,copper],[111,29,2,gold],[114,31,4,scarlet],[118,33,3,gold]]) {
      box(62-w/2,y,w,h,u(62-w/2,w,col),K,.68,1);
      box(63-w/2,y+h-.7,w-2,.52,rim)
    }
    pins(50,115.3,3,0,9);
    jewel(62,107,3,'#ff6123');
    line('M49 120H77',sun,1.13)
  }
  function dome(x,y,w,h,col) {
    at(x,y,0,()=>{
      arch(-w/2,0,w,h,u(-w/2,w,col),K,1.1);
      box(-w/2-1,0,w+2,4,u(-w/2-1,w+2,gold),K,.65,1);
      box(-w/2-1,h-w*.49,w+2,2.1,u(-w/2-1,w+2,gold),K,.6,.7);
      line('M-3 '+(h-1.8)+'q3 1.8 6 0',sun,1)
    })
  }
  function boiler() {
    box(-48,43,131,45,v(43,45,['#110e20','#090f1e','#112034','#202f49','#30445d','#586375','#253552','#171f37','#ffbe61']),K,2,9);
    // 継ぎ目、鋲列、圧力釜の照り返し
    box(-44,68,114,4,'#6795ba25');
    box(-44,82,107,1,'#ffe6ac7d');
    box(45,43,39,45,v(43,45,['#26131e','#0c0c1a','#141528','#3c3c52','#131427','#c9793e']),K,1,4);
    for(let x of [-44,-33,-18,18,33,43,71,78]) {
      const w=(x===43||x===78||x===-44)?5:2.3;
      box(x,43,w,45,v(43,45,gold),K,.7,1.1);
      pins(x+w*.5,49,0,5.5,7,.57)
    }
    for(let x of [-30,23,49])pins(x,85.6,3.7,0,x===49?6:3);
    pipe('M-41 81H29Q37 81 37 74V64Q37 60 42 60H78',2.65);
    for(let x of [-38,-22,-5,15,30])box(x-1.2,79,2.4,4,v(79,4,gold),K,.44);
    pipe('M-50 49H28Q38 49 38 56V76Q38 84 31 88V94',2.1,steel,'#383547');
    pipe('M-45 51H-36Q-31 51 -31 56V69Q-31 75 -25 75H-12',2.5);
    pipe('M51 68V56Q51 49 57 49H61Q70 49 70 40V29',5,brass,'#5a2520');
    pipe('M-43 45H43Q52 45 52 32',2.65);
    box(54,63,13,15,u(54,13,iron),K,.7,1.8);
    for(let i=0;i<4;i++)box(56,65+i*3,9,1.35,'#0d0c1e',rust,.4);
    for(let x of [49,69])pins(x,64,0,4.4,5,.63);
    // 翼をもつ星盤
    at(2,66,0,()=>{
      both(()=>{
        shape('M6 -8L14 -8L20 -4L15 -4Q21 -4 24 0L17 0Q24 0 28 6L14 4L8 9Z',v(-8,16,copper),K,1.05);
        line('M10 5L27 6M10 1L23 2M9 -3L18 -3',sun,.86)
      });
      disc(0,0,14,v(-14,28,gold),K,1.3);
      disc(0,0,12.5,v(-12,24,navy),K,.7);
      for(let j=0;j<16;j++)at(0,0,PI*j/8,()=>box(-.28,10.5,.56,1.3,rim));
      star(0,0,11,brass,.36,8,PI/8);
      star(0,0,14,sun,.26);
      jewel(0,0,6.7,'#26fff8','#f6fffa')
    });
    box(83,48,4,34,u(83,4,gold),K,.8,1.5);
    for(let y of [49,69,78])box(82,y,6,3,v(y,3,iron),K,.5,1);
    box(84,56,11,13,v(56,13,gold),K,.9,2);
    oval(93,62.5,4.1,6.7,sun,rust,1);
    shape('M86 69Q90 75 97 69L98 67H86Z',v(67,5,copper),K,.8);
    box(85,54,11,2.5,v(54,2.5,gold),K,.8,1);
    pipe('M84 46H90V54',2.6)
  }
  function engine() {
    cab();
    for(let x of [-39,-33]) {
      box(x,83,2.3,18,u(x,2.3,gold),K,.68);
      box(x-1,97,4.3,6,u(x-1,4.3,gold),K,.72,1);
      box(x-1.5,102,5.3,2,brass,K,.64)
    }
    dome(-19,85,17,19,copper);
    dome(6,86,22,20,iron);
    dome(31,84,14,15,copper);
    box(2,105,8,2.5,v(105,2.5,gold),K,.54,1);
    pins(-25,93,3,0,5);
    pipe('M-12 93Q-10 100 -4 95M16 92H21V84',2.1);
    chimney(); boiler();
    // 機関台、前照灯の足場、排障器
    box(-106,36,207,7,v(36,7,scarlet),K,1.2,1.2);
    box(-107,41.5,209,2.6,v(41.5,2.6,gold),K,.75,1);
    pins(-103,38.7,5,0,41);
    box(91,32,12,11,v(32,11,scarlet),K,.88,1.3);
    box(100,34,7,5,v(34,5,iron),K,.6,1);
    box(105,32,3,8,u(105,3,iron),K,.6,1);
    for(let x of [-103,-94])box(x,9,1.75,29,u(x,1.75,gold),K,.5);
    for(let y of [8,16,24,32])box(-105,y,14,2,v(y,2,iron),K,.7,.62);
    box(-101,6,11,2,brass,K,.67);
    shape('M83 32L93 3H109L96 32Z',v(3,29,scarlet),K,1.4);
    shape('M89 30L99 5H106L94 30Z',K);
    for(let i=0;i<4;i++)rod(87+i*2.4,31,96+i*3,5,i===3?rim:'#bb4a33',1.6);
    box(91,2,18,4,v(2,4,scarlet),K,.83,.7);
    pins(94,3.6,6,0,3);
    for(let x of [59,81]) {
      box(x-4,21,9,15,u(x-4,9,iron),K,.81);
      box(x-7,25,15,3,v(25,3,gold),K,.65)
    }
    box(55,12,24,17,v(12,17,iron),K,1.2,4.3);
    for(let x of [56,61,74,78])box(x,12,3.3,17,v(12,17,gold),K,.72,1);
    box(56,27,24,5,v(27,5,copper),K,.75,1);
    pins(59,29,5.7,0,4);
    pipe('M66 31V36H83Q93 36 93 43V49',2.2);
    disc(93,50,2.8,scarlet[3],K,.88);
    disc(93.6,50.7,1.3,sun)
  }
  // 火種が育つと星盤に翼が開き、やがて運転室の屋根にも冠が立つ。
  function aureole() {
    at(2,66,0,()=>{
      both(()=>{
        shape('M9 7Q20 7 34 19Q34 15 29 10L34 11Q32 7 28 5L32 5Q29 0 24 -1L27 -2Q24 -5 19 -5L22 -6Q17 -11 9 -8Z',v(-9,28,gold),K,.9);
        line('M12 5Q21 5 32 16M12 1Q22 1 29 8M11 -2Q22 -2 28 3M10 -5Q18 -6 23 -3',sun,1.28);
        line('M12 3Q20 3 29 11M12 -.5Q21 -.5 28 5M11 -4Q20 -4 23 -1',rust,.8)
      });
      disc(0,0,14.7,v(-15,30,gold),K,1.1);
      disc(0,0,13,v(-13,26,navy),K,.66);
      for(let i=0;i<12;i++)at(0,0,i*PI/6,()=>star(0,11.5,1.3,sun,.48));
      star(0,0,12,brass,.35,8,PI/8);
      star(0,0,16,sun,.29);
      jewel(0,0,8.4,'#49fff2','#efffff')
    });
    box(-104,37.4,196,2.4,v(37.4,2.4,['#16808f','#70fffa','#027784']),K,.6,.8);
    for(let x=-91;x<90;x+=15)star(x,38.5,2.75,sun,.32);
    jewel(60.5,70.5,5.7,'#35ffe6');
    line('M86 31L95 6H106',rim,1.35)
  }
  function crown() {
    at(-73,104,0,()=>{
      both(()=>{
        shape('M1 1Q17 2 26 13L25 6L32 9L30 3L35 4L28 -3Z',v(-3,14,copper),K,.86);
        line('M4 2L25 8M7 1L29 5',sun,1.35)
      });
      shape('M-9 0L-10 12L-4 8L0 18L4 8L10 12L9 0Z',u(-10,20,gold),K,1);
      jewel(0,5,5.6,'#ff7724');
      box(-19,-1,38,2.2,v(-1,2.2,gold),K,.47,1)
    });
    line('M-102 90V60Q-102 55 -98 55M-46 90V60Q-46 55 -49 55',rim,.9);
    at(61,107,0,()=>{
      both(()=>{
        shape('M0 -3L20 10Q21 7 17 3L21 4Q20 -1 14 -3L17 -4L8 -6Z',v(-5,14,gold),K,.85);
        line('M6 -2L18 6M12 -2L16 0',sun,.94)
      });
      jewel(0,0,5.2,'#6cfff7')
    });
    shape('M86 55L100 80L94 75L97 83L85 76L82 72Z',u(82,18,gold),K,.88);
    line('M86 70L94 79M87 67L98 78',sun,1.14);
    shape('M86 50L105 53L100 49L105 48L101 43L88 44Z',v(43,10,gold),K,.72);
    jewel(92,62,7.4,'#ffcc41');
    // 動輪の上に切り抜き装飾を重ねる。
    for(let x of [-53,-12,29])at(x,20,0,()=>{
      shape('M-21 6Q0 33 21 6L20 13Q0 33 -20 13Z',v(6,17,gold),K,.93);
      line('M-20 9Q0 34 20 9',sun,.78);
      star(0,21,3.5,sun,.31)
    })
  }
  function locomotion(t,d,k,l) {
    box(-109,19,206,5,K);
    box(-110,18,6,7,shade,K,.35,1);
    box(-97,20,190,22,K);
    drives(d);
    tile('engine',-111,0,222,124,engine);
    if(l>=2){
      tile('aureole',-110,0,220,90,aureole);
      const p=(d*.003+t*.4)%1;
      glow(-103+194*p,38.5,11,'#52faff',.68);
      star(-103+194*p,38.5,4.5,sun,.16);
      glow(60.5,70.5,10,'#2bfbff',.42+.12*sin(4*t))
    }
    if(l>=3){
      tile('crown',-110,18,222,108,crown);
      glow(-73,109,14,'#ff7124',.52+.2*sin(t*2));
      glow(61,107,13,'#4dfbea',.46+.12*sin(4*t));
      star(92,62,10,sun,.17);
      star(2,66,18+2*sin(t*2),'#fffbc895',.12,4,t*.62)
    }
    glow(93,62,21,'#ffbc47',.72+.1*sin(7*t)); glow(94,62,9,'#fffec7');
    glow(2,66,12+6*k,'#30faff',.37+.08*sin(5*t)+k*.48);
    star(2,66,5.2+6*k,'#f2ffff',.16);
    if(k>.1)glow(-75,74,20,'#ffc451',k*.29)
  }

  // 小型車共通の台車。車体色は屋根・可動部の材質に合わせた琺瑯仕上げ。
  const paint={
    bolt:['#542033','#b93132','#ec7548'], frost:['#194375','#2999c5','#abf6ff'],
    arc:['#30215a','#8648c4','#f6a9fc'], flare:['#6a1537','#cc2038','#f88a3b'],
    sun:['#663026','#cc6826','#ffda52'], dynamo:['#063c4b','#099785','#81ffe0'],
    lens:['#512354','#9b3792','#f396df'], bell:['#65226e','#943194','#f4a9ef'],
    repair:['#1b3a3a','#218261','#84ed96'], ward:['#183472','#435ebe','#6ec9ff'],
    mint:['#163b38','#206044','#75cf75'], coach:['#471831','#a52d3f','#ed7442']
  };
  function carriage(id) {
    const col=paint[id];
    both(()=>{
      // 八枚ばね、軸箱、点検灯
      box(14,12.5,37,8,v(12,9,iron),K,.8,2);
      for(let x of [23,43]){
        box(x-4,8,8,10,v(8,10,iron),K,.7,1.7);
        boltHead(x,10,3.25)
      }
      for(let j=0;j<3;j++)line('M26 '+(14+j*1.6)+'q7 -5 14 0',j===1?steel:'#695466',1);
      box(31,12,4,5,u(31,4,copper),K,.5);
      box(47,13,6,10,u(47,6,copper),K,.7,1)
    });
    box(-54,18,108,11,v(18,11,iron),K,1.3,1.5);
    box(-53,21,106,7,v(21,7,col),K,.75,1);
    box(-56,27,112,2.5,v(27,2.5,gold),K,.65,1);
    pins(-50,23.5,4,0,26,.69);
    for(let x of [-45,-24,21,42])box(x,20,3,8,u(x,3,gold),K,.6,.5);
    for(let x of [-53,49]){
      box(x,22,4,9,v(22,9,glass),K,.63,1.4);
      box(x-.5,29,5,2,v(29,2,gold),K,.6,.65);
      glow(x+2,25,6,'#ff9529',.64)
    }
    box(-14,12,28,14,v(12,14,iron),K,.7,2.2);
    box(-12,14,24,10,K,brass,.64,1.5);
    pins(-10,22,20,0,2,.6);
    pins(-10,15,20,0,2,.6)
  }
  function mark(x,y,l,k,hue) {
    for(let j=0;j<l;j++){
      const a=x+(j-(l-1)*.5)*6.5;
      at(a,y,PI*.25,()=>{
        box(-1.85,-1.85,3.7,3.7,hue,rim,.72,.31);
        box(-1.15,.04,2.28,1.05,sun)
      });
      if(k>.1)glow(a,y,8,hue,k)
    }
  }
  function trim(id,l,t,k) {
    const hue=paint[id][2];
    tile('trim:'+l+id,-56,13,112,27,()=>{
      both(()=>{
        box(15,23,34,2.6,hue,K,.55,.6);
        for(let x of [21,31,41])star(x,24,2.8,rim,.42);
        shape('M43 18Q50 19 55 34L50 31L48 34L45 29L40 30Z',v(18,16,gold),K,.82);
        jewel(46,25,3.4,hue);
        if(l>2){
          shape('M8 14L18 29L29 35L25 30L35 32L30 27L34 27L28 23L30 22L19 21Z',v(14,21,gold),K,.92);
          line('M14 20L26 32M19 24L30 29',sun,1.03);
          jewel(15,22,3,hue)
        }
      })
    });
    const p=.45+.22*sin(t*4)+k*.43;
    for(let x of [-46,46])glow(x,25,10,hue,p)
  }
  function pedestal(id,b=39,a=23,top=42) {
    let col=paint[id];
    shape('M-'+b+' 29L-'+a+' '+top+'H'+a+'L'+b+' 29Z',v(29,top-29,col),K,1.2);
    both(()=>{
      rod(b-4,30,a-3,top-1,K,3.2);
      rod(b-4,30,a-3,top-1,rim,1.5);
      for(let j=0;j<3;j++)rod(a-j*3-2,31,a-j*3-6,top-4,shade,1.48);
      boltHead(b-10,32,1.8)
    });
    box(-a-3,top-3,2*a+6,4,v(top-3,4,gold),K,.95,1);
    box(-b,29,b*2,2.2,v(29,2.2,copper),K,.63,1);
    jewel(0,(top+28)/2,(top-29)*.38,col[2])
  }
  function gear(x,y,r,t,material=gold) {
    const teeth=r<11?8:12;
    at(x,y,t,()=>tile('gear'+r+(material===gold?'g':'c'),-r-2,-r-2,r*2+4,r*2+4,()=>{
      disc(0,0,r*.85,K,K,1.3);
      for(let j=0;j<teeth;j++)at(0,0,j*tau/teeth,()=>{
        box(-r*.13,r*.66,r*.26,r*.37,u(-r*.13,r*.26,material),K,.5,.4)
      });
      disc(0,0,r*.84,v(-r,2*r,material),K,.61);
      disc(0,0,r*.57,shade,K,.72);
      for(let j=0;j<teeth;j+=2)at(0,0,j*tau/teeth,()=>box(-r*.1,0,r*.2,r*.66,brass));
      boltHead(0,0,r*.32)
    }))
  }
  function ornament(x,y,r,col) {
    at(x,y,0,()=>{
      disc(0,0,r,v(-r,r*2,gold),K,1.06);
      disc(0,0,r*.86,shade,K,.68);
      for(let j=0;j<8;j++)at(0,0,j*PI/4,()=>star(0,r*.7,r*.13,rim,.48));
      jewel(0,0,r*.58,col)
    })
  }
  function boltBase() {
    pedestal('bolt',42,23,42);
    shape('M-17 42L-8 55H8L17 42Z',v(42,13,copper),K,1.25);
    box(-21,40,42,5,v(40,5,iron),K,1,1);
    pins(-18,42,4.5,0,9);
    both(()=>{
      shape('M31 29L37 41L51 47L47 36L50 36L46 29Z',v(29,15,scarlet),K,1.13);
      line('M34 30L39 39L49 45',rim,1.1);
      star(42,35,3.8,brass,.46)
    })
  }
  function bow() {
    // 星の矢を放つ弓。弦が離れてから、腕が前へしなる。
    shape('M-42 5L-26 7L4 4L23 3L31 0L20 -5L-25 -6L-39 -11L-31 -3Z',v(-10,18,copper),K,1.3);
    box(-27,-3,49,7,v(-3,7,iron),K,.73,2);
    box(-28,-1,51,2,v(-1,2,gold));
    pins(-23,-2,5,0,8,.51);
    bothFeathers();
    function bothFeathers(){
      for(let j=0;j<3;j++)at(-11+7*j,0,j*.19,()=>{
        shape('M2 2Q-8 1 -20 18L-13 16L-16 21L-3 16L7 6Z',v(1,20,gold),K,.76);
        line('M-13 16L2 5',sun,1.5);
        line('M-11 16L-4 13',shade,.74)
      })
    }
    for(let s of [-1,1])at(11,0,0,()=>{
      shape('M-8 0Q-5 14 7 22Q17 29 13 39Q20 32 16 22L22 25Q20 17 9 13Q11 13 15 13Q13 9 9 6L8 0Z',u(-6,27,gold),K,1.25);
      shape('M-5 2Q-1 13 8 18L14 23Q14 17 7 15L3 12L6 13L2 4Z',v(2,19,scarlet),K,.53);
      line('M-7 0Q-6 12 7 21Q15 26 14 36',sun,1.28);
      star(7,18,4,'#fff7af',.44)
    },1,s);
    ornament(10,0,8.5,'#ffe749');
    ornament(-28,0,4.3,'#fb5750')
  }
  function bolt(t,k) {
    const recoil=sin(PI*k)*k*9;
    at(-recoil,50-recoil*.4,.45+.06*sin(1.8*t)+k*.26,()=>{
      const x=-32+37*k*k;
      rod(x,0,25,38,'#fff3a5',1.2);
      rod(x,0,25,-38,'#fff3a5',1.2);
      tile('bow',-44,-41,84,83,bow);
      if(k<.79)at(0,6,0,()=>{
        c.globalAlpha*=Math.min(1,(.79-k)*4);
        rod(x,0,47,0,'#fdb422',3);
        rod(x,0,47,0,'#fffbc5',1.48);
        shape('M34 0L29 8L53 0L29 -8Z',v(-7,14,gold),K,.86);
        shape('M35 0L32 4L50 0L32 -4Z',sun);
        glow(43,0,12,'#ffb000',.47+.1*sin(4*t));
        star(44,0,4,'#fff8d2')
      })
    });
    gear(0,49,10,-k*1.5);
    jewel(0,49,4.8,'#ffd53c')
  }
  function prism(x,y,a,w,h) {
    at(x,y,a,()=>at(0,0,0,()=>{
      shape('M0 -18L-11 5L0 22L11 5Z',u(-11,22,['#3055b8','#20e7ed','#d5ffff']),K,.93);
      shape('M0 -17L-4 2L-10 5Z','#2b55bb');
      shape('M0 -17L-4 2L4 2Z','#3287dc');
      shape('M0 -17L4 2L10 5Z','#6cf6fb');
      shape('M0 21L-10 5L-4 2Z','#79ffff');
      shape('M0 21L4 2L10 5Z','#f5ffff');
      line('M-10 5L-4 2H4L10 5L0 21L-4 2L0 -16',sun,.65)
    },w/22,h/40))
  }
  function frostBase() {
    pedestal('frost',43,29,42);
    both(()=>{
      prism(28,49,-.75,15,38);
      prism(39,42,-1.18,10,31);
      shape('M17 31Q36 34 47 53Q47 41 39 35L47 37L44 31Z',u(17,30,iron),K,.85);
      line('M20 32Q38 36 46 51',rim,1.2)
    });
    box(-29,39,58,5,v(39,5,iron),K,.84,1.2);
    for(let j=-24;j<25;j+=6)star(j,41.5,2.1,'#82faff',.51)
  }
  function frost(t,k) {
    const h=63+2*sin(2*t)+7*k;
    at(0,h,0,()=>{
      tile('ice',-32,-26,64,56,()=>{
        both(()=>prism(13,-2,-.44,14,36)); prism(0,0,0,23,51)
      });
      glow(0,0,25+10*k,'#5cffff',.52+.19*sin(3*t));
      for(let i=0;i<2;i++)at(0,0,(i?1:-1)*(.54+.1*sin(t)+k*.65),()=>{
        const y=5+2*sin(3*t+i);
        oval(0,0,27+k*6,y,null,i?rim:'#bbfaff',.86);
        const a=t*2+i*PI;
        star((27+k*6)*cos(a),y*sin(a),3.6,'#fff')
      });
      star(0,0,8+3*sin(3*t)+k*6,'#fff')
    });
    both(()=>at(12,37,-k*.4,()=>{
      shape('M-4 0Q7 2 9 17L12 13L13 20Q20 0 0 -5Z',u(-4,20,gold),K,1);
      jewel(8,4,2.6,'#56eaff')
    }));
    for(let j=0;j<7;j++){
      let n=(t*.41+j*.143)%1;
      star(27*cos(19*n+j),44+n*42,(1.2+2*k)*sin(n*PI),'#c7ffff')
    }
  }
  function coil(x,y,w,h,n=4) {
    box(x-w*.36,y,w*.72,h,u(x-w*.36,w*.72,iron),K,.8);
    for(let j=0;j<n;j++) {
      const yy=y+(j+.5)*h/(n+1);
      box(x-w*.5,yy,w,h/(n+1)*.67,u(x-w*.5,w,copper),K,.53,1.1);
      box(x-w*.2,yy+.25,w*.2,1,rim)
    }
    box(x-w*.54,y-1,w*1.08,3,v(y-1,3,gold),K,.72,.85)
  }
  function arcBase() {
    pedestal('arc',47,29,40);
    both(()=>{
      pipe('M20 35C23 59 35 32 38 53',4.6,brass);
      coil(37,30,12,19);
      jewel(37,50,5.3,'#dc72ff')
    });
    coil(0,39,22,31,6);
    box(-13,61,26,5,v(61,5,iron),K,.65,1);
    pins(-10,63,4,0,6,.6);
    disc(0,76,13,u(-13,26,gold),K,1);
    disc(0,76,11.7,v(64,24,['#fc7bff','#8412c1','#292054','#ffbbff']),K,1);
    oval(-3,82,4,2,'#ebbdff');
    line('M-10 74Q-1 68 10 74','#d278f6',.84);
    glow(0,75,21,'#9920fb')
  }
  function arc(t,k) {
    const phase=Math.floor(t*13);
    both(()=>{
      glow(37,50,10,'#cf4eff',.58+k);
      c.beginPath(); c.moveTo(36,52);
      for(let j=1;j<9;j++)c.lineTo(36-j*4,52+j*2.6+sin(j*43+phase*57)*(4+3*k));
      c.lineTo(0,76);
      render(null,'#a758ff',2.9+2*k);
      render(null,'#ffe8ff',.74+k);
      star(37,50,4+2*sin(t*4),'#fff7ff')
    });
    glow(0,76,22+7*k,'#ff8cff',.42+.22*sin(4*t)+k);
    star(0,76,9+2*sin(5*t)+8*k,'#fff9ff',.22,4,t);
    at(0,76,sin(2*t)*.37,()=>{
      oval(0,0,19,4,null,rim,1.3);
      const a=t*2;
      jewel(19*cos(a),4*sin(a),2.6,'#ff9eff')
    })
  }
  function flareBase() {
    pedestal('flare',43,28,39);
    both(()=>{
      shape('M0 32Q32 31 43 53L42 45L49 48L45 38L51 39L47 32L39 29Z',v(29,24,copper),K,1);
      shape('M15 31Q38 33 43 41L40 34L42 33L39 31Z',scarlet[2],K,.64);
      pipe('M0 45Q27 37 34 56',4.2)
    });
    oval(0,42,32,5,v(38,8,gold),K,1.14);
    box(-24,39,48,4,shade,brass,.67,1);
    pins(-21,41,6,0,8)
  }
  function feather() {
    shape('M-3 -2Q12 24 45 35Q43 29 36 23L45 26Q44 20 35 16L42 17Q39 11 32 9L35 8Q28 -1 4 -4Z',v(-3,39,scarlet),K,1.37);
    shape('M5 3Q14 19 44 34Q29 20 25 18L34 21Q24 12 19 13L23 11Q15 10 5 3Z',v(3,29,gold),K,.64);
    line('M7 1Q24 2 39 15M17 5Q28 9 41 24M20 1Q29 3 34 7',brass,1.15);
    line('M11 11Q25 26 44 34',sun,1.25)
  }
  function flare(t,k) {
    const h=52+k*5;
    at(0,h,0,()=>{
      both(()=>at(0,0,-.17+.14*sin(t*3)+.34*k,()=>tile('fwing',-5,-6,53,43,feather)));
      tile('phoenix',-17,-20,40,54,()=>{
        shape('M-2 -15Q-18 0 -7 14Q-6 21 -13 26L-7 25L-9 31Q0 24 4 24Q12 23 12 18L18 15L9 14Q4 10 8 3Q10 -5 -2 -15Z',v(-14,44,scarlet),K,1.21);
        shape('M-9 28Q1 21 7 22L4 20L10 18L17 15L10 15L4 13L6 15L-1 15L3 17Z',rim);
        line('M3 20L7 19',K,2);
        star(6,19,1.5,sun);
        ornament(0,-3,10,'#ff5028')
      })
    });
    glow(0,h,28,'#ff6a11',.51+.15*sin(t*5)+.48*k);
    star(0,h-3,5+5*k,'#ffe690');
    for(let j=0;j<10;j++){
      const p=(j*.1+t*.63)%1, x=sin(j*27+p*4)*(9+p*24);
      star(x,h+p*43,sin(p*PI)*(2.1+1.7*k),j%2?'#ff8c25':'#ffe97a',.4)
    }
  }
  function sunBase() {
    pedestal('sun',45,25,42);
    both(()=>{
      shape('M18 36L30 69L36 56L43 59L36 48L47 49L42 41Z',v(36,33,gold),K,.89);
      disc(33,42,10,v(32,20,copper),K,.92);
      jewel(33,42,6,'#fdae32');
      rod(30,43,36,59,rim,1.23)
    })
  }
  function sunDisc(t,k) {
    at(0,63,t*.15-k*2.4,()=>tile('sunring',-35,-35,70,70,()=>{
      for(let j=0;j<16;j++)at(0,0,j*PI/8,()=>{
        const h=j%2?28:34;
        shape('M-5 18L0 '+h+'L5 18Z',u(-5,10,gold),K,.9);
        line('M0 20V'+(h-3),sun,.96)
      });
      disc(0,0,22,v(-22,44,copper),K,1.06);
      disc(0,0,20,shade,rim,.8);
      for(let j=0;j<12;j++)at(0,0,j*PI/6,()=>star(0,18,1.9,rim,.46))
    }));
    at(0,63,0,()=>tile('mirror',-18,-18,36,36,()=>{
      disc(0,0,16,v(-16,32,['#ee7827','#ffca54','#fff8cd','#ff8d28','#a64029']),rim,.86);
      shape('M-9 12L12 -9Q8 -15 2 -15L-15 2Q-15 9 -9 12M-7 13L-4 14L14 -5L13 -7Z','#ffffff50');
      disc(0,0,11,null,'#ffffae',.82)
    }));
    glow(0,63,28+8*k,'#ffba18',.53+.16*sin(4*t)+.36*k);
    star(0,63,12+sin(t*4)*2+k*16,'#fffdd5',.22,4,-t*.2);
    star(0,63,10+k*11,'#fff',.27,4,PI/4)
  }

  function dynamoBase() {
    pedestal('dynamo',48,29,39);
    both(()=>{
      pipe('M9 38H29V66Q29 71 24 71H15',3.6);
      pipe('M17 40H41V52',4.2,'#58f9d1','#1c785e');
      coil(39,31,14,26,5);
      dome(39,53,11,10,copper);
      box(34,43,10,3,'#32ffc7',shade,.7,1);
      jewel(39,62,2.8,'#14ffda')
    });
    disc(0,53,27,v(26,54,iron),K,1.27);
    disc(0,53,25,v(28,50,copper),K,.85);
    disc(0,53,22.5,v(30,46,['#166054','#2fd5b5','#0e4239']),shade,1.65);
    disc(0,53,18.5,K,rim,.82);
    for(let j=0;j<16;j++)at(0,53,j*PI/8,()=>{
      box(-1.8,19,3.6,3.7,v(19,4,iron),K,.67);
      pins(0,24,0,0,1,.86)
    })
  }
  function dynamo(t,k) {
    at(0,53,-1.27*t+k*k*4,()=>tile('rotor',-19,-19,38,38,()=>{
      for(let j=0;j<8;j++)at(0,0,j*PI/4,()=>{
        shape('M0 6Q-6 14 -4 17L6 16Q1 14 4 5Z',v(5,12,['#207b8a','#4bdbc1','#affff1']),K,.75);
        line('M0 6Q-6 14 -4 17',sun,.87)
      });
      disc(0,0,8,v(-8,16,gold),K,.9);
      jewel(0,0,5,'#3bffc4')
    }));
    glow(0,53,24+k*13,'#00ffbf',.37+.16*sin(t*5)+k*.46);
    star(0,53,4+13*k,'#faffee',.28);
    both(()=>{
      let n=k?1-k:(t*.75)%1;
      glow(39,62,9,'#48ffdc',.45+n*.5);
      star(39,62,3+n*3,'#ebfff3',.2);
      const x=23+n*33,y=42+8*sin(n*PI);
      glow(x,y,7,'#00ffac',sin(n*PI));
      star(x,y,(2+k*6)*sin(n*PI),'#d8fff8')
    })
  }
  function lensBase() {
    pedestal('lens',45,20,45);
    both(()=>{
      pipe('M5 34H25Q35 34 38 46',3.7);
      dome(37,31,16,16,iron);
      jewel(37,42,3.7,'#ff8beb');
      line('M34 31L39 31',sun,1.05)
    });
    shape('M-16 44L-9 58H6L15 43Z',u(-16,31,gold),K,1.1)
  }
  function lens(t,k) {
    const d=sin(k*PI)*4;
    at(-3,55,.24+.055*sin(t*1.6)-k*.16,()=>{
      tile('scope',-49,-20,81,40,()=>{
        box(-42,-5,27,10,v(-5,10,copper),K,.74,1);
        box(-38,-7,30,14,v(-7,14,navy),K,1.1,1.8);
        box(-45,-7,6,14,v(-7,14,gold),K,.89,1.3);
        shape('M-26 -9L21 -15V15L-26 9Z',v(-14,28,['#3b153b','#972264','#561e51','#d548b3','#903a83','#ffadbd']),K,1.4);
        line('M-24 7L21 11M-24 -7L21 -11',rim,.83);
        for(let x of [-29,-22,-5,11,18]){
          const h=x*.13+13;
          box(x,-h,4,h*2,v(-h,h*2,gold),K,.65,1)
        }
        box(22,-13,8,26,v(-13,26,iron),K,.65,1);
        star(4,0,6.6,rim,.32);
        pins(-18,0,4.3,0,3)
      });
      at(d,0,0,()=>tile('eye',24,-23,28,46,()=>{
        box(25,-17,9,34,v(-17,34,navy),K,.94);
        box(30,-20,7.5,40,v(-20,40,gold),K,.88,1.3);
        oval(37,0,11,19.5,u(26,22,gold),K,1);
        oval(38,0,9.5,17,v(-17,34,['#ff64c1','#691e96','#963196','#ef84ff','#ffecff']),K,.9);
        oval(40,7,3,8,'#ffc9fb');
        oval(35,-9,1.7,3.4,'#ffcaff');
        pins(32,-16,0,8,5,.82)
      }));
      glow(39+d,0,17+k*10,'#ff7afb',.59+.18*sin(t*3)+k*.37);
      star(39+d,0,8+k*11,'#fff7fd',.22);
      if(k>.04) oval(49+6*(1-k),0,5,23-k*8,null,'#ffe1ff',k*2)
    });
    gear(-4,52,9,k*2);
    jewel(-4,52,3.7,'#ff86df')
  }
  function bellBase() {
    pedestal('bell',46,28,33);
    both(()=>{
      shape('M27 34V63L36 69L38 54L46 43H41L47 31H36Z',v(30,39,navy),K,.95);
      line('M36 60Q35 44 45 33',rim,1.36);
      box(24,34,6,36,u(24,6,gold),K,.95,1);
      for(let y of [36,58,66])box(22,y,10,3,v(y,3,copper),K,.74,1);
      pane(35,33,6,13);
      rod(35,49,35,72,K,2);
      rod(35,49,35,72,brass,1);
      star(35,71,4,rim,.44)
    });
    box(-29,66,58,4,v(66,4,copper),K,.72,1);
    shape('M-35 65Q-8 75 0 90Q8 75 35 65L28 63Q0 80 -28 63Z',v(64,26,['#2e1648','#a14bab','#674da4','#f97bbf']),K,1.16);
    both(()=>{
      line('M0 90Q8 75 35 65M0 83Q10 70 24 68',rim,.88);
      line('M0 77Q9 71 21 67',brass,1.1)
    });
    star(0,88,6,brass,.34);
    jewel(0,76,4.6,'#f797ff')
  }
  function bell(t,k) {
    at(0,70,sin(2*t)*.076+sin(k*PI*3)*k*.58,()=>{
      tile('bell',-21,-37,42,39,()=>{
        box(-2,-32,4,33,u(-2,4,iron),K,.73);
        jewel(0,-31,3.8,'#ffbbff');
        shape('M-19 -27Q-12 -21 -12 -14C-12 4 12 4 12 -14Q12 -21 19 -27Z',u(-19,38,gold),K,1.24);
        box(-13,-17,26,3,v(-17,3,copper),K,.76,1);
        box(-19,-28,38,4,v(-28,4,gold),K,.83,1.4);
        pins(-11,-20.4,3.7,0,7,.62);
        jewel(0,-15,4.5,'#e166ff')
      })
    });
    glow(0,55,17,'#f568ff',.35+.54*k);
    if(k>.04) for(let j=0;j<2;j++){
      const p=((1-k)*1.42+j*.5)%1;
      c.save(); c.globalAlpha*=(1-p)*k;
      oval(0,46,20+31*p,6+16*p,null,'#ffc7ff',2.7);
      c.restore()
    }
  }
  function repairBase() {
    box(-45,29,90,21,v(29,22,paint.repair),K,1.2,2);
    box(-45,46,90,3,v(46,3,gold),K,.75,1);
    both(()=>{
      box(30,30,13,29,u(30,13,iron),K,.85,1.4);
      for(let j=0;j<3;j++)box(29,32+j*8,15,3,v(32+j*8,3,copper),K,.7,1);
      box(31,50,11,7,v(50,7,['#42ad6e','#afffb9']),K,.85,1.2);
      box(29,57,15,3,v(57,3,gold),K,.77,1);
      pins(33,44,3.4,0,3)
    });
    shape('M-32 51L-23 64H21L30 51Z',v(51,13,navy),K,1);
    box(-25,60,50,4,v(60,4,gold),K,.78,1.4);
    pins(-40,30.8,5,0,17,.58);
    box(10,64,13,4,v(64,4,iron),K,.7,.84)
  }
  function repair(t,k) {
    const raise=k>.8?1-cos((k-.8)*PI*2.5):1-(k/.8)**3;
    at(-14,56,.539+raise*(.41+.064*sin(t*2)),()=>{
      tile('mallet',-7,-6,48,36,()=>{
        box(-4,-2,35,6,v(-2,6,copper),K,.9,1.5);
        box(23,-5,13,28,u(23,13,iron),K,.99,1.6);
        for(let y of [-4,8,20])box(22,y,15,4,v(y,4,gold),K,.72,1);
        star(29.5,5.5,3.6,rim,.43)
      })
    });
    gear(-17,51,13,t*.82-k*3,copper);
    gear(19,46,11,t*.82-k*3,copper);
    gear(0,40,11,-t*1.03+k*3.5);
    disc(0,43,10,'#1c7956',rim,1.35);
    box(-2,36,4,14,'#e2ffca'); box(-7,41,14,4,'#e2ffca');
    glow(0,43,16+9*k,'#68ff73',.31+.5*k);
    both(()=>glow(36,54,8,'#6cff8a',.48+.21*sin(3*t)+.33*k));
    if(k>0 && k<.8)for(let j=0;j<6;j++){
      const p=1-k/.8;
      const a=j*PI/6+.3;
      star(16+cos(a)*18*p,67+sin(a)*22*p,sin(PI*p)*4,'#fff5a6')
    }
  }
  function wardBase() {
    pedestal('ward',44,21,42);
    both(()=>{
      shape('M18 33L25 63L39 51L43 38L49 32Z',u(18,31,navy),K,.93);
      line('M24 30L31 56L45 32',brass,1.4);
      jewel(37,36,4,'#56dcff')
    })
  }
  function ward(t,k) {
    both(()=>at(10,41,.29*k+.046*sin(2*t),()=>tile('wing',-4,-3,50,45,()=>{
      shape('M1 0Q4 18 41 39Q41 33 34 27L42 29Q42 23 33 18L37 17Q34 10 23 8L25 4Z',v(0,39,['#2254a2','#57a5ff','#eafcff']),K,1.2);
      line('M4 4Q11 14 40 38M7 4Q24 16 40 28M8 2Q17 5 35 16',sun,1.4);
      line('M7 1Q21 12 33 26M15 5Q25 10 36 20','#297ac0',1.1)
    })));
    at(0,k*4,0,()=>tile('shield',-29,29,58,61,()=>{
      shape('M0 30Q-24 42 -26 71Q-10 74 0 88Q10 74 26 71Q24 42 0 30Z',u(-26,52,gold),K,1.24);
      shape('M0 36Q-19 47 -21 68Q-11 69 0 81Q11 69 21 68Q19 47 0 36Z',u(-21,42,['#193289','#3688ef','#123486','#324ab5']),K,1.07);
      shape('M0 37V80Q9 69 20 68Q17 49 0 37Z','#121c5d88');
      both(()=>{
        line('M0 40Q17 52 18 66Q7 70 0 78',rim,.86);
        pins(22,69,-1.45,-5,4,.75)
      });
      star(0,59,17,brass,.28);
      jewel(0,59,8.6,'#5affff')
    }));
    glow(0,60,22+13*k,'#48cbff',.4+.15*sin(4*t)+k*.42);
    star(0,60+4*k,7+9*k,'#d6ffff',.15);
    if(k>.05){
      c.save(); c.globalAlpha*=k;
      c.beginPath(); c.arc(0,42,41+9*(1-k),0,PI); render(null,'#8ffbff',3*k); c.restore()
    }
  }

  function mintBase() {
    both(()=>{
      box(21,28,27,21,v(28,21,['#4d2224','#b8672e','#713425','#aa6432']),K,.87,1);
      for(let y=31;y<48;y+=4)box(22,y,26,.8,shade);
      rod(24,31,46,47,K,4); rod(24,31,46,47,'#d69247',2.7);
      for(let x of [24,45])box(x,29,3,20,u(x,3,iron),K,.63);
      for(let j=0;j<4;j++)for(let i=0;i<3+j%3;i++){
        const x=22+j*6,y=49+i*2;
        box(x,y,7,2,u(x,7,gold),K,.58,.6)
      }
      for(let y of [29,38,47])box(42,y,7,2,v(y,2,gold),K,.56)
    });
    box(-27,30,54,39,u(-27,54,['#103327','#296c52','#114333','#418358']),K,1.6,4.5);
    box(-24,33,48,30,u(-24,48,iron),brass,.95,2.8);
    for(let x of [-28,-18,15,25]){
      box(x,29,4,41,v(29,41,gold),K,.73,1.12);
      pins(x+2,32,0,5,8,.6)
    }
    box(-29,61,58,6,v(61,6,copper),K,.83,1.8);
    pins(-26,63,4,0,14);
    for(let j=0;j<4;j++){
      for(let i=0;i<4-j;i++){
        const x=-23+j*5.8+i*11.6;
        at(x,67+4*j,0,()=>{
          shape('M0 0L2 4H9L11 0Z',v(0,4,gold),K,.57);
          line('M2 3H9',sun,.62)
        })
      }
    }
    disc(0,48,15,v(33,30,gold),K,.95);
    disc(0,48,12,shade,K,.7)
  }
  function mint(t,k) {
    at(0,48,k*4,()=>{
      disc(0,0,9,null,brass,2);
      for(let i=0;i<5;i++)at(0,0,tau*i/5,()=>{
        box(-1,0,2,10,brass,K,.52);
        disc(0,9.5,1.7,rim,K,.72)
      });
      jewel(0,0,4.5,'#ffb82b')
    });
    for(let j=0;j<4;j++)star(j*18-27,58+20*sin(j*.93),Math.max(0,4*sin(t*3+j*2)),'#fffad8');
    if(k>.01)at(0,68+22*sin(k*PI),0,()=>{
      c.globalAlpha*=sin(k*PI);
      glow(0,0,19,'#ffb728');
      disc(0,0,8,v(-8,16,gold),K,.78); disc(0,0,6,rim,rust,.6);
      star(0,0,4.5,rust,.46)
    },.22+Math.abs(cos(k*PI*3)),1)
  }
  function coachBase() {
    box(-46,29,92,42,v(29,42,['#5c1d31','#982a38','#411b2b','#70192e']),K,1.38,2);
    box(-43,31,86,10,v(31,10,scarlet),brass,.85,2);
    for(let i=0;i<6;i++){
      const x=i*14-40;
      pane(x,45,10,19);
      if(i!==1&&i!==4){
        at(x+4+(i%2)*2,45,0,()=>{
          shape('M-4 0Q-4 4 -1 4L-2 7L-1 9Q4 10 2 6L1 4Q4 4 4 0Z',shade);
          if(i%2)line('M-3 8H3',K,1.83)
        },i===2?.75:1,i===2?.8:1)
      }
      star(x+5,35.7,3.4,brass,.41);
      box(x+11.5,31,1.5,35,u(x+11.5,1.5,gold),K,.54)
    }
    both(()=>{
      for(let x of [44,51])box(x,28,1.83,38,u(x,1.83,gold),K,.62);
      for(let y of [31,35,39])box(45,y,8.4,1.25,v(y,1.25,gold),K,.38);
      box(47,51,5,9,v(51,9,glass),K,.69,1.5);
      box(46,58,7,2.8,v(58,2.8,gold),K,.56,1);
      glow(49,55,9,'#ff8d29')
    });
    box(-47,42,94,2.25,v(42,2.25,gold),K,.72,.73);
    box(-55,66,110,3,v(66,3,gold),K,.89,1.25);
    pins(-51,66.7,4.1,0,26,.61);
    box(-33,71,66,8,v(71,8,navy),brass,.93,1.3);
    for(let x=-30;x<31;x+=6)box(x,73,4,5,v(73,5,glass),K,.64);
    shape('M-40 78Q-32 85 0 83Q32 85 40 78Z',v(78,6,navy),K,.93);
    line('M-38 79Q-25 85 0 83Q25 85 38 79',rim,.79);
    shape('M-55 69Q-50 76 -33 75H33Q50 76 55 69Z',v(69,7,iron),K,1.06);
    line('M-55 69Q-50 76 -33 75H33Q50 76 55 69',rim,.76);
    for(let x=-45;x<=45;x+=5)rod(x,69,x*.98,74,shade,.53)
  }
  function coach(t,k) {
    for(let j=0;j<6;j++)glow(j*14-35,54,12,'#ffac34',.28+.12*sin(t*2+j)+.55*k);
    glow(0,56,46,'#ff9018',k*.29);
    both(()=>{
      glow(49,55,9,'#ff9318',.5+.14*sin(t*5)+k*.28);
      at(32,81,.12*sin(t*2)+k*.5,()=>{
        box(-.73,-1,1.46,10,brass,K,.56);
        star(0,10,4.8,sun,.27);
        glow(0,10,7,'#ffc544',.43+.17*sin(t*4)+k*.47)
      })
    })
  }
  const cars={
    bolt:[boltBase,bolt], frost:[frostBase,frost], flare:[flareBase,flare], arc:[arcBase,arc],
    sun:[sunBase,sunDisc], dynamo:[dynamoBase,dynamo], lens:[lensBase,lens], bell:[bellBase,bell],
    repair:[repairBase,repair], ward:[wardBase,ward], mint:[mintBase,mint], coach:[coachBase,coach]
  };
  function draw(ctx,type,x,y,scale=1,time=0,travel=0,act=0,level=1) {
    if(scale<=0)return;
    const k=Math.max(0,Math.min(act,1)), l=Math.min(3,Math.max(level,1));
    c=ctx;
    c.save(); c.translate(x,y); c.scale(scale,-scale);
    c.lineCap=c.lineJoin='round';
    const px=Math.abs(c.getTransform().a);
    res=px<=1.05?1:px<2.15?2:4;
    if(type==='engine'){
      locomotion(time,travel,k,l);
      mark(6,95,l,k,'#68f6fc')
    }else if(cars[type]){
      const [base,motion]=cars[type],hue=paint[type][2];
      box(-60,19,120,4,'#2a2638',K,.81);
      box(-59,18,118,6,shade,K,.51,1);
      for(let x of [-43,-23,23,43])wheel(x,10,travel);
      tile('car:'+type, -58,5,116,95,()=>{
        carriage(type);
        base()
      });
      mark(0,19,l,k,hue);
      motion(time,k);
      if(l>=2)trim(type,l,time,k);
      if(k>.07)glow(0,33,33,hue,k*.29)
    }
    c.restore()
  }
  window.RailArt={draw,stack:[62,-120],ports}
})();
