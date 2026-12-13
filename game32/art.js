// ミニチュアの原画。ひとマスは幅120、高さ64、中心を原点とする。
const Art=(()=>{
  'use strict';
  let c;
  const tau=Math.PI*2, wood='#754335', ink='#393648', dark='#644035', cream='#fff6d9';
  function use(ctx){c=ctx;c.lineJoin='round';c.lineCap='round'}
  function at(x,y,s,fn,angle=0,sy=s){c.save();c.translate(x,y);c.rotate(angle);c.scale(s,sy);fn();c.restore()}
  function path(a,close=true){
    c.beginPath();c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    if(close)c.closePath();
  }
  function paint(f,b,w){
    if(f){c.fillStyle=f;c.fill()}
    if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}
  }
  function poly(a,f,b,w=1.6){path(a);paint(f,b,w)}
  function line(a,b,w=1.6){path(a,false);paint(null,b,w)}
  function oval(x,y,r,h,f,b,w=1.6,angle=0){
    c.beginPath();c.ellipse(x,y,r,h,angle,0,tau);paint(f,b,w)
  }
  function dot(x,y,r,f,b,w){oval(x,y,r,r,f,b,w)}
  function box(x,y,w,h,f,r=0,b,sw=1){
    c.beginPath();c.roundRect(x,y,w,h,r);paint(f,b,sw)
  }
  function rnd(seed){
    let a=seed+873;
    return ()=>{a=Math.imul(1664525,a)+1013904223|0;return (a>>>0)/4294967296};
  }
  const diamond=[0,-32,60,0,0,32,-60,0];
  function tile(f,b,w=1.5){poly(diamond,f,b,w)}
  function lawn(seed,card=false){
    const r=rnd(seed*121), tone=['#b6d966','#bedd6e','#c4df72','#b6da6a','#b9df76'][Math.floor(r()*5)];
    tile(card?'#b3d374':'#84b75e','#75a558',1.2);
    at(0,-1,.982,()=>tile(tone,'#dded8d',1.3));
    for(let j=0;j<(card?5:27);j++){
      const a=(r()-.5)*.89,b=(r()-.5)*.89;
      const x=(a-b)*60,y=(a+b)*32;
      if(j%8===0){
        line([x-2,y-2,x,y,x+1,y-3],r()>.4?'#87bf53':'#f1f89e',1.4);
      }else oval(x,y,1+r()*1.8,.55+r()*.55,r()>.55?'#abd15f':'#d5ed87');
    }
    if(r()>.62&&!card){
      const x=(r()-.5)*59,y=(r()-.5)*16;
      for(let j=0;j<3;j++){
        const xx=x+r()*12-6, yy=y+r()*7-3;
        dot(xx,yy,1.5,j?'#fffbe6':'#ffbb3d');
      }
    }
  }
  function cliff(side,seed){
    const r=rnd(seed);
    const p=(i)=>[i*side,32-i*32/60];
    const depth=i=>30+r()*25+12*Math.sin(i*.27+seed);
    const blue=side===1;
    const rock=blue?['#675f73','#575875','#676580','#565a68']:['#a28068','#ac8262','#ba926a','#997865'];
    poly([...p(0),...p(60),60*side,35,0,64],rock[1]);
    for(let i=0;i<60;i+=10){
      const [x,y]=p(i),[xx,yy]=p(i+10), h=depth(i);
      const v=(x+xx)/2;
      poly([x,y,xx,yy,xx,yy+h*.82,v,y+h,x,y+h*.8],rock[Math.floor(r()*4)]);
      poly([x,y+12,v,y+10,v,y+h,x,y+h*.8],blue?'#3543675c':'#69486049');
      line([x,y+13,x,y+h*.75],blue?'#484561':'#885e50',1);
      if(r()<.72)line([x,y+19,v,y+16,xx,yy+15],'#463c5222',2);
    }
    for(let i=0;i<60;i+=5){
      const [x,y]=p(i), h=5+r()*7;
      oval(x,y+7,6,h,blue?'#385a4c':'#677d37');
      oval(x,y+1,5,h,blue?'#548b41':'#89a945');
      dot(x,y,4,blue?'#76b44a':'#9bc24e');
      if(r()<.23){
        let j=3;
        const len=13+r()*29;
        while(j<len){
          const off=Math.cos(j*.35)*2;
          oval(x+off,y+j,2.8,4,blue?'#377756':'#507a37');
          dot(x+off-1,y+j-1,1.7,r()>.5?'#98c651':'#6cab49');
          j+=4;
        }
      }
    }
  }
  function tuft(x,y,r,tone=0){
    const a=[['#357651','#5fa444','#96cb45','#cae85d'],['#226c63','#338e60','#68ba57','#afe361'],['#396a4a','#64a037','#a6c636','#f3ee80']][tone];
    oval(x,y,r,r*.8,a[0]);
    oval(x-r*.16,y-r*.2,r*.88,r*.7,a[1]);
    oval(x-r*.27,y-r*.44,r*.68,r*.46,a[2]);
    oval(x-r*.5,y-r*.55,r*.3,r*.16,a[3],null,0,-.35);
    dot(x+r*.25,y-r*.32,r*.15,a[3])
  }
  function tree(apple){
    line([-1,7,0,-28],wood,8);
    line([-1,6,-1,-29],'#c18043',3);
    line([-15,-28,-1,-14,13,-32],wood,3);
    const r=rnd(apple?5:8);
    for(const [x,y,h] of [[-14,-23,14],[13,-23,16],[9,-37,17],[-11,-39,18],[1,-48,15],[0,-26,13]]){
      tuft(x,y,h,apple?0:1);
      for(let j=0;j<3;j++)dot(x+(r()-.5)*h,y+(r()-.5)*h,1.3,'#d6f37a');
    }
    if(apple){
      for(const [x,y] of [[-15,-36],[7,-40],[18,-24],[-4,-23],[-2,-50],[-21,-23],[22,-33]]){
        line([x,y,x+1,y-6],wood,1.3);dot(x,y,4.4,'#cc3033','#994026',1);
        dot(x-.7,y-1,3.6,'#ff5136');dot(x-2,y-2,1.2,'#fff4c1');
      }
    }
  }
  function bloom(x,y,col,s=1){
    at(x,y,s,()=>{
      for(let j=0;j<5;j++)dot(Math.cos(j*tau/5)*2,Math.sin(j*tau/5)*2,1.85,col);
      dot(0,0,1.55,'#ffbb2c')
    })
  }
  function spring(){
    poly([-41,0,-30,-10,-7,-19,16,-16,40,-7,44,4,24,15,5,21,-17,16,-36,9],'#61af54','#86c355');
    poly([-38,-1,-29,-9,-7,-17,16,-14,39,-6,41,3,21,13,5,19,-16,14,-34,8],'#57e8e3','#fff5ad',2);
    oval(1,-1,32,12,'#3ac9e2');oval(3,-5,23,8,'#35a8d7');
    for(const [x,y,s] of [[-24,-13,6],[-14,-15,9],[-5,-16,5],[38,4,5],[32,8,3],[-37,6,4]]){
      poly([x-s,y,x-s*.6,y-s,x+s*.4,y-s*1.2,x+s,y,x+s*.3,y+s*.3],'#7c8a89','#5a7576',1);
      poly([x-s,y,x-s*.6,y-s,x+s*.4,y-s*1.2,x+s*.2,y-s*.48],'#c8cdc0');
    }
    oval(-18,3,7,3.6,'#479d55');oval(-20,2,5,2.5,'#a5df4e');
    bloom(-18,0,'#fff6ed',.9);oval(10,10,5,2.5,'#70bf51');bloom(12,8,'#ffa0a6',.8);
    line([27,-10,28,-18,30,-14,34,-19],'#418b42',2.4)
  }
  function wheat(){
    poly([0,-23,46,0,0,23,-46,0],'#aa682b','#f9db72',2.8);
    const r=rnd(81);
    for(let y=0;y<7;y++)for(let x=0;x<8;x++){
      const a=(x-3.5)*5.7-(y-3)*6.5,b=(x-3.5)*3+(y-3)*3.2,h=11+r()*7;
      line([a,b,a-1,b-h],y%2?'#cc7924':'#dd8f26',3.5);
      line([a-1,b-2,a+1,b-h],x%2?'#f8c632':'#ffad26',2.8);
      oval(a+1,b-h,2.6,5.3,x%2?'#ffdf35':'#ffca25','#e3911b',.75,.28);
      line([a,b-h,a+1,b-h-4],'#fff8a1',1.7)
    }
    for(const side of [-1,1]){
      line([0,17,side*41,-4],'#a45927',3.4);
      line([0,16,side*41,-5],'#ffd287',1.4);
      for(const j of [0,20,40]){
        const x=side*j,y=22-j*.52;
        line([x,y,x,y-10],wood,4);line([x-.6,y-1,x-.6,y-10],'#d88639',2);
        oval(x,y-10,2.2,1.3,'#ffdf90')
      }
    }
  }
  function garden(){
    const r=rnd(94);
    for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){
      const i=(x-y)*6.5, j=(x+y)*3.25;
      tuft(i,j,4+r()*3,1);
      bloom(i+2,j-r()*5-2,['#ff4963','#fff6d8','#ff90a2','#ffe957','#afa4ff'][Math.floor(r()*5)],.73+r()*.45)
    }
  }
  function hive(){
    for(const [x,y,s] of [[-16,-6,.8],[11,5,1]]){
      at(x,y,s,()=>{
        line([-10,0,-10,9],'#7a4636',4);line([10,0,10,9],'#875733',4);
        box(-17,-6,34,7,'#ac6632',2,wood,1.7);
        for(let j=0;j<5;j++){
          const w=15-j*j*.47;
          box(-w,-j*6-11,2*w,7,'#ffb629',4,'#9c5826',1.7);
          line([2-w,-j*6-9,w*.35,-j*6-9],'#ffec72',2)
        }
        box(-4,-15,8,11,wood,4);dot(0,-35,3,'#d9872d',wood,1)
      })
    }
    bloom(-23,7,'#fffed3');bloom(-14,12,'#ff9974')
  }
  function windowLight(x,y,w,h,lit){
    box(x,y,w,h,lit?'#ffdf65':'#45607a',1.3,wood,1.6);
    line([x+w*.5,y+1,x+w*.5,y+h-1],'#ffe8ac',1.2);
    line([x,y+h*.5,x+w,y+h*.5],'#ffe8ac',1);
    line([x-1,y+h,x+w+1,y+h],'#b3663d',2.2)
  }
  const paints={r:['#ff7143','#cb3f28','#8d352a'],u:['#50caff','#2184d5','#26538c'],v:['#ce9af2','#8952cb','#53397f'],
    b:['#ff9e39','#e55d20','#923c23'],p:['#f592a3','#de4863','#933448'],k:['#ffc351','#da8218','#9b4926']};
  function building(t,done){
    const store=Town.shop(t),[sun,roof,shade]=paints[t];
    const h=store?32:26;
    // 白壁と腰板
    poly([-32,-1,-32,-h,-11,-h-27,8,-h-10,8,17],'#fff3ce',wood,2);
    poly([8,17,8,-h+8,32,-h+1,32,4],'#dcac78',wood,2);
    line([-32,-3,8,14,32,1],wood,3);
    line([-31,-h+3,8,-h+19,31,-h+3],'#c17d49',2.2);
    line([-29,-h+3,-29,-2,7,14,7,-h+15],wood,2.4);
    at(10,-12,1,()=>{
      c.transform(1,-.51,0,1,0,0);
      windowLight(3,4,7,11,done||store);windowLight(13,4,7,11,done||store)
    });
    at(-29,-1,1,()=>{
      c.transform(1,.43,0,1,0,0);
      box(4,-19,11,19,store?'#994928':'#814636',3,wood,1.4);
      box(5,-11,8,10,'#b66a3c',1);
      dot(12,-7,1,'#ffe180');
      windowLight(18,-17,14,12,done||store);
      if(store||done){
        box(17,-5,17,3,wood,1);
        for(let j=0;j<5;j++)dot(19+j*3,-6-(j%2),2,j%2?'#ed5342':'#5caf42')
      }
    });
    const y=-h-17;
    poly([-36,-h-1,-11,y,14,y-13,-11,-h-15],sun,shade,2);
    poly([-11,y,14,y-13,38,-h+1,11,-h+15],roof,shade,2);
    for(let j=0;j<5;j++){
      const q=j/5;
      line([-10+22*q,y+31*q,14+23*q,y-13+31*q],sun,1.9);
      for(let i=0;i<3;i++){
        const xx=-6+q*22+i*7+(j%2)*3,yy=y+q*31-i*3.7-(j%2)*1.6;
        line([xx,yy-2,xx+2.4,yy+1.5],shade+'88',1.2)
      }
    }
    line([-36,-h-1,-11,y,11,-h+15],shade,5);
    line([-36,-h-2,-11,y-1,11,-h+13],sun,3.4);
    line([-11,y-1,14,y-14],'#ffdf92',2);
    line([11,-h+14,37,-h],shade,3.4);
    if(store||done){
      box(13,y-14,8,14,'#ad6349',1,wood,1.5);
      box(11,y-17,12,5,'#ffe3a4',1.5,wood,1.5)
    }
    if(store){
      for(let j=0;j<7;j++){
        const x=-30+j*5.3,a=-26+j*2.3,col=j%2?cream:sun;
        poly([x,a,x+5.3,a+2.3,x+.3,a+10,x-5,a+8],col,shade,.7);
        oval(x-2.3,a+9,3,3.3,j%2?'#ffecc1':roof,shade,.6)
      }
      dot(-11,-h+1,12,'#ffedbe',wood,2);
      at(-11,-h+1,.81,()=>food(t))
    }else{
      dot(-11,-h+1,5.3,wood,'#ffd68a',1.6);dot(-11,-h+1,3.5,done?'#ffe97c':'#66c1de');
      if(done){
        line([-12,y,-12,y-18],wood,2);poly([-11,y-18,6,y-13,-11,y-8],sun,shade,1)
      }
    }
    tuft(25,7,6,1);tuft(21,10,4,0);tuft(-28,2,5,0);
    if(done){bloom(25,5,'#ffefd3',.88);bloom(19,10,'#ff6563',.75)}
  }
  function mill(){
    poly([-19,6,-10,-38,11,-38,21,6,2,14],'#ffefcf',wood,2);
    poly([5,11,7,-37,11,-37,21,6],'#d99d6a');
    box(-10,-7,10,15,wood,5);windowLight(6,-15,7,9,true);
    poly([-18,-36,0,-57,18,-37,0,-31],'#ec6337',wood,2);
    poly([0,-57,18,-37,0,-31,5,-37],'#c63c2e');
    line([-18,-36,0,-57],'#ffb33f',2);
    dot(0,-58,3,'#fddd4a',wood,1);tuft(17,4,6)
  }
  function rotor(time){
    for(let j=0;j<4;j++){
      at(-4,-30,1,()=>{
        poly([0,-7,9,-11,9,-36,0,-36],'#fff9dc',wood,1.5);
        for(let i=0;i<4;i++)line([0,-14-i*5,9,-14-i*5],'#b98558',.9);
        line([0,0,0,-36],wood,2.7)
      },j*tau/4+time*1.1+.44)
    }
    dot(-4,-30,5,'#ffb83e',wood,2);dot(-5,-31,2,'#fff5bc')
  }
  function food(t){
    const outline='#723a21';
    if(t==='w'){
      at(0,0,1,()=>{
        line([0,-8,0,10],wood,2);
        for(let j=0;j<3;j++)for(let d of [-1,1])oval(d*3,-4+j*5,2.6,4.3,'#ffcd37','#a15b19',1,-d*.56);
        oval(0,-7,2.7,4.3,'#ffeb57','#a15b19',1)
      },.49)
    }else if(t==='a'){
      dot(0,2,8,'#f14c30','#a02b26',1.6);dot(-3,-1,2.2,'#ffcc91');
      line([0,-5,0,-10],wood,2);oval(4,-7,5,2.5,'#99ce38','#448443',1,-.45)
    }else if(t==='h'){
      box(-7,-5,14,14,'#ffac11',4,wood,1.6);box(-7,-9,14,5,'#ac5a29',2,wood,1.6);
      box(-6,-1,12,6,'#fff3ba',1);dot(0,2,2.1,'#e98322')
    }else if(t==='p'){
      oval(0,3,10,6,'#c75b26',outline,1.6);oval(0,0,10,6,'#ed8533',outline,1.5);
      for(let j=-1;j<=1;j++){
        line([-5+j*4,-4,4+j*4,4],'#ffdb67',1.8);line([5+j*4,-4,-4+j*4,4],'#ffe396',1.8)
      }
    }else if(t==='k'){
      for(let j=0;j<3;j++)oval(0,5-4*j,9,4.4,'#ffbd31',outline,1.4);
      oval(-1,-4,6,3,'#d86a14');box(-3,-9,7,5,'#fff398',1,wood,1)
    }else{
      box(-8,-5,16,14,'#ed8a2a',3,outline,1.8);
      box(-10,-9,20,10,'#ffb952',5,outline,1.8);
      box(-6,-3,12,10,'#ffe69e',2);line([-6,-3,6,-3],'#ffe69e',3);
      for(let j=-1;j<2;j++)line([j*5-1,-5,j*5+1,-8],'#ffec9d',1.6)
    }
  }
  function bird(time,facing=1){
    at(0,0,1,()=>{
      const flap=Math.sin(time*15);
      poly([-5,-3,-18,-9,-11,-1,-19,4,-5,2],'#152f50',ink,1);
      poly([2,-1,-6,-7,-13,-11-6*flap,0,2],'#3c617c',ink,1.5);
      oval(0,0,10,6,'#233955',ink,1);
      oval(3,2,8,4.2,'#fffce0');
      dot(7,-3,6.6,'#244367',ink,1);dot(9,-4,1.8,'#101f37');dot(9.4,-4.7,.8,'white');
      poly([13,-4,18,-1,13,0],'#ffb932',wood,.7);
      line([3,-6,6,2],'#e83b26',3);
      line([3,-4,-10,-7,-15,-5],'#ef452f',2.7);
      poly([1,-1,-8,-2-flap*6,-16,-4-flap*15,-7,-7-flap*6],'#436997',ink,1.4)
    },0,1)
  }
  const cache=new Map();
  function sprite(t,done=false){
    const key=t+(done?1:0);
    if(!cache.has(key)){
      const old=c, buf=document.createElement('canvas');
      buf.width=360;buf.height=360; use(buf.getContext('2d'));
      c.scale(3,3);c.translate(60,85);
      oval(3,5,34,12,'#37583340');
      if(t==='s')spring();
      if(t==='f')garden();
      if(t==='w')wheat();
      if(t==='h')hive();
      if(t==='a')tree(true);
      if(t==='t'){
        tuft(-18,4,11,1);tuft(20,3,9,0);tree(false);tuft(9,8,7,1);bloom(6,5,'#fff5bc')
      }
      if(t==='m')mill();
      if(Town.home(t)||Town.shop(t))building(t,done);
      cache.set(key,buf);c=old
    }
    c.drawImage(cache.get(key),-60,-85,120,120)
  }
  function detail(t,time,done=false,active=false){
    if(t==='m')rotor(time);
    if(t==='s'){
      for(let j=0;j<4;j++){
        const a=time*1.6+j*3, x=Math.cos(j*6.9)*20,y=Math.sin(j*4)*10;
        oval(x,y,3+2*Math.sin(a),.9,'#ffffffc7')
      }
    }
    if(t==='h'&&active){
      for(let j=0;j<3;j++){
        const x=27*Math.sin(j*5+time*1.9),y=-33+9*Math.cos(j*3+time*2);
        oval(x-1,y-2,3,1.5,cream);oval(x,y,2.6,1.7,'#ffe347',ink,1)
      }
    }
    if((Town.shop(t)&&active)||(Town.home(t)&&done)){
      for(let j=0;j<3;j++){
        const p=(time*.54+j/3)%1;
        oval(17+p*14+Math.sin(p*8)*2,(done?-60:-66)-p*25,2+p*6,2+p*4,'rgba(255,255,239,'+(.84-.84*p)+')')
      }
    }
  }
  return {use,at,path,poly,line,oval,dot,box,diamond,tile,lawn,cliff,tuft,bloom,food,bird,sprite,detail,rnd};
})();
