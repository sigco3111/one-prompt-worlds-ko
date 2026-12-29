// 車窓は遠景、沿線、架線を異なる速さで送る。すべて 640 × 360 の原寸で描画。
'use strict';
const View = (() => {
  const main=document.querySelector('#world').getContext('2d',{alpha:false});
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  let g=main, model={}, lastKey='', layers=[], seed=0, now=.5, last=0;
  const rnd=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
  function layer(draw,w=640,h=360) {
    const c=document.createElement('canvas'), old=g;
    c.width=w;c.height=h;g=c.getContext('2d');g.imageSmoothingEnabled=false;
    draw();g=old;return c;
  }
  function r(c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h))}
  function line(c,x,y,u,v,w=1) {
    const d=Math.max(Math.abs(u-x),Math.abs(v-y),1);
    for(let i=0;i<=d;i++)r(c,x+(u-x)*i/d,y+(v-y)*i/d,w,w);
  }
  function oval(c,x,y,a,b=a) {
    for(let i=-b;i<=b;i++){let k=Math.round(a*Math.sqrt(1-i*i/(b*b)));r(c,x-k,y+i,2*k+1)}
  }
  function poly(c,p) {
    let top=1000, bot=-1;
    for(let i=1;i<p.length;i+=2){top=Math.min(top,p[i]);bot=Math.max(bot,p[i])}
    for(let y=top;y<=bot;y++){
      const edges=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2) {
        let v=p[i+1],u=p[j+1];
        if((v>y)!==(u>y))edges.push(Math.round(p[i]+(p[j]-p[i])*(y-v)/(u-v)));
      }
      edges.sort((a,b)=>a-b);
      for(let k=0;k<edges.length;k+=2)r(c,edges[k],y,edges[k+1]-edges[k]+1);
    }
  }
  function fade(x,y,u,v,stops) {
    const gd=g.createLinearGradient(x,y,u,v);
    stops.forEach((s,i)=>gd.addColorStop(i/(stops.length-1),s));return gd;
  }
  function glow(x,y,size,c) {
    const a=g.createRadialGradient(x,y,0,x,y,size);
    a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');
    r(a,x-size,y-size,size*2,size*2);
  }
  function star(x,y,c,d) {
    r(c,x-d,y,d*2+1);r(c,x,y-d,d*2+1);
    if(d>2){r(c,x-1,y-1,3,3);r('#ffffdf',x,y)}
  }
  const skies=[
    ['#081333','#153566','#29759b','#ff9475','#ffcf81'],
    ['#170e35','#452768','#a74065','#f67865','#ffa766'],
    ['#090f2c','#0c3551','#15716e','#65c1ae','#d0e7a1'],
    ['#0a0a2a','#332565','#785594','#ed8381','#ffd68a'],
    ['#3a254b','#a24e68','#f58c65','#ffd987','#ffeacf']
  ];
  function sky(h,id,big) {
    const palette=skies[id];
    r(fade(0,0,0,h*.89,palette),0,0,640,h);
    for(let i=0;i<450;i++){
      const x=rnd(640),y=rnd(h*.59);
      if(i%21===0)star(x,y,'#faedb9',1+rnd(2));
      else r(['#fff9cb','#afe8ec99','#d8ffff75'][rnd(3)],x,y);
    }
    if(id===2){
      for(let x=0;x<640;x++){
        const y=60+Math.sin(x/77)*18+Math.cos(x/16)*2;
        r(fade(0,y-56,0,y,['#1fcaac00','#30d7af36','#a2fcc742']),x,y-57,1,58);
      }
    }
    const mx=big?370:397,my=big?74:68,d=big?37:23;
    glow(mx,my,d*3.6,'#ffd99768');glow(mx,my,d*1.45,'#ffe8ac87');
    oval('#ffdda0',mx,my,d);oval('#fff5c1',mx,my-1,d-1);
    for(let i=0;i<36;i++){
      const x=rnd(d*2)-d,y=rnd(d*2)-d;
      if(x*x+y*y<(d-6)**2)oval('#ffce8e50',mx+x,my+y,1+rnd(4),1+rnd(2));
    }
    // 平たく棚引くたなびき雲
    for(let i=0;i<36;i++){
      const x=rnd(670),y=rnd(h*.48)+h*.18;
      const tint=y<h*.41?'#ffe5cc49':'#ffba8e8a';
      let w=10+rnd(47);
      r(tint,x-w,y,w*2);
      r(tint,x-w/3,y-2,w*.9,2);
      r(tint,x-w*.4,y-3,w*.55);
      r(tint,x-w-8,y+3,w);
      if(rnd(2))r('#ffdeb583',x-w*.13,y-4,w*.2);
    }
    for(let i=0;i<3;i++){
      const col=[['#625783','#9f5071','#437d85','#8a5e89','#c57669'][id],['#2b4368','#5d3359','#1e5066','#493466','#a45558'][id],'#122746'][i];
      let jitter=0;
      for(let x=0;x<640;x++) {
        jitter=Math.max(-5,Math.min(jitter+rnd(3)-1,5));
        let y=h*(.56+.08*i)+Math.sin(x*.041+i)*7+Math.sin(x*.013+i)*12+jitter;
        r(col,x,y,1,h-y);if(rnd(7)===0)r('#f9af87',x,y+7);
      }
    }
    // 遠山と雪冠
    const x=big?75:176,k=big?1.4:1,y=h*.46;
    g.save();g.translate(x,Math.floor(y));g.scale(k,k);
    poly('#38345f',[-97,44,-40,22,-12,1,9,0,43,24,105,48]);
    poly('#514773',[-70,40,-10,1,8,1,20,10,-4,5,-27,26,-24,20]);
    poly('#f5c6b3',[-32,16,-11,1,9,0,32,16,17,11,20,15,4,7,-2,11,-2,7,-14,15,-13,11]);
    g.restore();
    r(fade(0,h*.73,0,h,['#38294d','#173453','#0d1f37']),0,h*.73,640,h*.27);
    for(let i=0;i<340;i++){
      let x=rnd(640),y=h*.74+rnd(h*.25);
      r(Math.abs(x-mx)<20+rnd(16)?'#ffce8aab':'#62749d80',x,y,1+rnd(14));
    }
  }
  function buildings(h) {
    for(let i=0;i<2;i++){
      const col=i?'#10192e':'#202644';
      let x=0;
      while(x<960){
        const w=10+rnd(27),y=h-(i?16:32)-rnd(i?24:18);
        r(col,x,y,w,h-y);r(col,x+2,y-2,w-5,2);
        if(rnd(4)===1)r(col,x+w-6,y-7,3,7);
        for(let a=x+2;a<x+w-2;a+=4)for(let b=y+2;b<h-3;b+=5){
          if(rnd(9)<5)r(['#ff8443','#ffde87','#a06056','#7a9189'][rnd(4)],a,b,2,2);
        }
        x+=w+1;
      }
    }
    for(let x=92;x<960;x+=317){
      let y=h-43-rnd(9);
      r('#101733',x,y-46,1,45);
      for(let i=0;i<4;i++){
        const w=10+i*3,u=y-32+i*9;
        r('#291732',x-w+5,u+2,w*2-9,15);
        poly('#101733',[x-w-2,u+1,x-w+1,u+2,x,u-4,x+w-2,u+2,x+w+1,u+1,x+w-2,u+5,x-w,u+5]);
        r('#d75b3a',x-w+1,u+5,w*2-2);
        for(let j=6-w;j<w-4;j+=4)r('#ffc460',x+j,u+6,2,3);
      }
      glow(x,y-44,8,'#ff713693');r('#ffc27e',x,y-45,2,2);
    }
  }
  function tracks(h) {
    for(let x=0;x<960;x+=240) {
      r('#0c1328',x,h-80,4,80);r('#30243b',x,h-80);
      r('#0c1328',x-9,h-77,23,2);line('#0c1328',x-6,h-75,x+2,h-68);
      for(let j=0;j<240;j++){
        let y=h-78+Math.floor(10*Math.sin(j/240*Math.PI));
        r('#151831',x+j,y);r('#151831',x+j,y+5);
      }
    }
    r('#0a1429',0,h-10,960,3);r('#2c2d41',0,h-11,960);
    for(let x=0;x<960;x+=26)r('#101225',x,h-10,3,11);
  }
  function lamp(x,y,k) {
    g.save();g.translate(x,y);g.scale(k,k);
    const gold='#efa546',dk='#261828',edge='#84402a';
    r(dk,-2,-110,4,112);r(gold,-1,-110,1,110);
    for(let i=-70;i<0;i+=6)r(dk,-3,i,6,2);
    oval(dk,0,2,5,5);oval('#d88935',0,1,3,3);
    poly(dk,[-14,10,-7,4,7,4,14,10,12,29,7,34,-7,34,-12,29]);
    r(edge,-10,7,21,3);r(gold,-8,6,16,2);
    const body=fade(-11,0,12,0,['#f56a1f','#ffbc47','#fff9a4','#ffc448','#ef5020']);
    r(body,-11,11,23,16);r(body,-9,9,19,20);
    for(let i=11;i<28;i+=3)r('#de4b262f',-11,i,23);
    for(const a of [-8,7])r('#a5452d',a,10,1,18);
    for(const a of [9,28,31])r(a===9?'#ffdd74':'#d38a37',-10,a,21,1);
    r(gold,-1,34,3,5);r('#a92920',-2,39,5,7);r('#f5792b',-1,39,2,5);
    g.restore();
    glow(x,y+19*k,42*k,'#ff922452');glow(x,y+19*k,15*k,'#ffeb914b');
  }
  function windowFrame(h,big) {
    for(const mirror of [false,true]){
      g.save();
      if(mirror){g.translate(640,0);g.scale(-1,1)}
      const pillar=big?67:177;
      for(const [w,c] of [[14,'#150f21'],[10,'#854125'],[8,'#45202a'],[4,'#251326']]){
        r(c,pillar-w/2,0,w,h);
      }
      r('#b77739',pillar+5,0,1,h);r('#352739',pillar-6,0,1,h);
      // 胡桃材のアーチと金具
      for(let x=0;x<=320;x++) {
        const y=(big?6:19)+Math.max(0,(112-x)**3/19000);
        r('#160e1a',x,0,1,y+8);r('#d98f3d',x,0,1,y+4);r('#72362a',x,0,1,y+3);
        r('#291626',x,0,1,y);
      }
      for(let i=0;i<15;i++){
        let a=4+i*4;
        const c=['#341323','#7a1e28','#a63529','#5e1722','#3a1221'][i%5];
        poly(c,[a-7,0,a+7,0,18+a*.16,h*.7,12+a*.2,h,0,h,12,h*.7]);
      }
      r('#38111c',0,h*.67,30,7);r('#df9147',0,h*.67,28,2);r('#b96532',0,h*.67+5,26,1);
      r('#170e1e',0,0,9,h);r('#a14a2a',9,0,2,h);
      lamp(big?49:36,big?20:32,big?1.55:1);
      g.restore();
    }
    r('#171225',0,h-5,640,12);r('#935831',0,h-4,640,2);r('#452125',0,h-1,640,4);
  }
  function felt(h,big) {
    r('#180f1b',0,h,640,360-h);
    r(fade(0,h,0,360,['#854429','#54242a','#130d1c']),0,h+2,640,358-h);
    for(let i=0;i<880;i++)r(rnd(2)?'#250a161f':'#ffae6821',rnd(640),h+2+rnd(358-h),4+rnd(40));
    r('#f0ad50',0,h+2,640);r('#25131c',0,h+5,640,2);
    const edge=big?29:10;
    for(let y=h+10;y<360;y++){
      const offset=Math.max(0,edge-Math.floor((y-h-10)*.19));
      r('#100f1e',offset,y,640-offset*2);
      if(y<h+12)continue;
      const l=offset+3;
      r('#c5833c',l,y,640-2*l);
      if(y>h+13)r('#0d292d',l+1,y,638-2*l);
    }
    const grad=fade(0,h,0,360,['#0b343c','#0d504c','#0f393b','#081d28']);
    r(grad,edge+6,h+16,628-edge*2,360-h-16);
    for(let i=0;i<15500;i++){
      r(i%2?'#6aaaa319':'#01031426',edge+7+rnd(626-edge*2),h+17+rnd(343-h),rnd(2)+1);
    }
    for(const x of [edge+11,628-edge]) {
      r('#a98349',x,h+22,1,360-h);
      for(let i=0;i<6;i++)star(x,h+24+i*15,'#c49550',2);
    }
    if(!big){
      for(let j=0;j<2;j++){
        const x=j?612:28;
        for(let u=0;u<5;u++)for(let v=0;v<4;v++){
          const a=x+(j?-1:1)*u*7,b=340-v*9+(u%2)*4;
          line('#38605a64',a,b,a+3,b-4);line('#38605a64',a+3,b-4,a+7,b);
        }
      }
      glow(323,235,146,'#1f826638');
    }
  }

  function card(x,y,k,rank,angle=0) {
    g.save();g.translate(Math.floor(x),Math.floor(y));g.rotate(angle);g.scale(k,k);
    r('#00031378',-30,-41,65,92);
    g.translate(-32,-46);drawCard(g,rank);g.restore();
  }
  function coins(x,y,n) {
    oval('#020a15ad',x+2,y,14,6);
    for(let i=0;i<n;i++){
      let v=y-3*i;
      oval('#30141a',x,v,12,5);oval('#a75221',x,v,11,4);
      for(let k=-8;k<=9;k+=3)r('#f79735',x+k,v+2,2,2);
      oval('#fff5a4',x,v-2,11,4);oval('#eb9832',x,v-2,9,3);
      r('#663319',x-2,v-3,5,2);
    }
  }
  // 終着駅。汽車が止まったら、車窓の外からホームを見る。
  function platform(){
    r(fade(0,0,0,202,['#34335e','#b65973','#fe8863','#ffcf77','#ffe8a2']),0,0,640,360);
    for(let i=0;i<45;i++){
      let x=rnd(680),y=rnd(160),w=20+rnd(80);
      r('#ffe79579',x-w,y,w);r('#ffc79265',x-w/2,y-2,w/3,2);r('#ffcc9166',x-w*1.3,y+4,w*.6);
    }
    for(let i=0;i<3;i++){
      let b=0;
      for(let x=0;x<640;x++){
        b=Math.min(4,Math.max(-4,b+rnd(3)-1));
        let y=176+i*16+17*Math.sin(x*.026+i*.6)+5*Math.sin(x*.071+i)+b;
        r(['#d37560','#975564','#533c5c'][i],x,y,1,240-y);
      }
    }
    r(fade(0,207,0,278,['#ef995e','#ffcb72','#ec9062','#783e56']),0,207,640,80);
    for(let i=0;i<460;i++){
      const x=rnd(640),y=rnd(61)+207;
      r(Math.abs(x-396)<12+rnd(27)?'#fff5ab':'#c47368',x,y,rnd(28));
    }
    glow(395,121,139,'#fff699b8');oval('#fff9bd',395,121,38);
    glow(395,121,73,'#fff3af9b');
    for(let i=0;i<8;i++)r('#ffcf83',351+rnd(82),118+rnd(33),12+rnd(30));
    // 手すりと架線
    const dk='#21192f';
    for(let x=0;x<640;x+=24)r(dk,x,230,3,43);
    r(dk,0,227,640,5);r('#ffb552',0,227,640);r(dk,0,249,640,2);
    r(fade(0,267,0,360,['#975363','#603955','#312541','#14162e']),0,267,640,97);
    for(let x=-70;x<740;x+=51)line('#251d3766',x,267,x+(x-395)*.68,360);
    for(let y of [270,277,288,305,335])r('#482445',0,y,640);
    for(let x=0;x<640;x+=18)r('#ffb454',x,278,16,5);
    for(let y=0;y<4;y++){
      const py=26+y*9;
      for(let x=0;x<=640;x++)r(dk,x,py+Math.sin(x/183)*21);
    }
    for(let i=0;i<2;i++){
      let x=i?578:326;
      r(dk,x,10,9,259);
      r('#8f4b48',x,42,1,225);
      r(dk,x-20,30,51,5);
      for(let a=0;a<3;a++)r(dk,x-16+a*22,24,4,6);
      line(dk,x-19,32,x,67,3);line(dk,x+24,32,x+4,67,3);
      r('#ffd78b',x,192,10,9);
    }
    // 木製のベンチ、屋根
    for(const x of [565,622])r(dk,x,251,6,30);
    for(let i=0;i<4;i++){r(dk,554,225+i*8,86,7);r('#be6443',554,225+i*8,86)}
    r(dk,550,254,100,7);
    r(dk,0,0,640,17);r('#633041',0,14,640,2);r(dk,0,19,640,5);
    for(let x=6;x<640;x+=44)r(dk,x,16,27,11);
    // 風に流れる桜の枝
    line(dk,642,53,533,89,6);line(dk,538,89,488,81,4);line(dk,636,58,598,117,5);
    for(let i=0;i<530;i++){
      let x=480+rnd(160),y=59+rnd(44)+Math.floor((x-480)*.11);
      if(x<534&&rnd(4)!==0)continue;
      let a=3+rnd(5);
      oval(['#5b263e','#8f3348','#bc4852','#f67d72'][rnd(4)],x,y,a,a-2);
      r('#ffd689',x+1,y+3,2,2);
    }
    r(fade(0,0,428,0,['#0c1123','#131326ed','#141630e8','#19142bcf','#170e2300']),0,0,464,360);
  }
  function waiting(t){
    const ink='#201529',hair='#332133',skin='#ffcd91',wine='#8c2034',red='#de3931',gold='#ffbf4f';
    oval('#22182e90',496,310,55,7);
    g.save();g.translate(438,128);g.scale(2,2);
    // ブーツと靴下
    for(let x of [16,32]){
      r(ink,x,68,9,20);r('#ffd691',x+2,69,5,11);
      r('#356884',x+1,77,7,5);r('#f5e7a4',x+1,78,7,1);
      r(ink,x-3,84,12,7);r('#6b3541',x-2,85,9,4);r('#e07841',x-3,86,4,1);
    }
    // 鞄、コート
    r(ink,34,47,14,23);r('#813139',37,48,10,20);r('#e77a3a',44,52,2,11);
    poly(ink,[16,45,36,45,42,51,46,66,40,68,41,75,32,76,27,73,23,76,10,75,13,57,4,51,6,44]);
    poly('#184054',[16,48,34,46,40,52,44,64,38,64,39,72,14,73,17,55,6,49,7,46]);
    poly('#2c6b72',[18,48,28,48,22,60,21,72,13,72,16,55,6,49,7,46]);
    line('#ffb54c',11,72,17,48);r(skin,40,65,4,4);
    for(let i=0;i<3;i++)r(gold,25,56+i*6,2,2);
    line('#bf572c',35,49,18,69,2);r(ink,12,64,12,10);r('#a44c35',13,65,10,7);r(gold,16,67,3,2);
    // 小さな手
    oval(ink,5,42,5,6);oval(skin,5,42,4,5);r(skin,8,42,3,2);
    const dy=Math.round(Math.sin(t*2.1));
    g.translate(0,dy);
    poly(wine,[32,48,44,49,58,43+dy,65,45+dy,60,53,47,58,36,54]);
    poly(red,[32,48,44,49,58,43+dy,65,45+dy,53,52,43,54]);
    oval(ink,26,31,21,19);oval(hair,26,30,20,18);oval(skin,24,34,16,13);
    oval('#f39b64',40,35,3,4);r('#ed8b54',23,38,1);
    poly(hair,[6,22,42,21,44,35,38,39,36,29,33,31,27,26,28,30,20,26,11,31,14,26,7,33]);
    for(let x of [14,29]){
      if(t%4<.14)r(ink,x,35,5);
      else{r(ink,x,32,4,6);r('#fff9c1',x,33,2,2);r('#b96e42',x+1,37,2)}
      r('#ff9271',x-1,39,5,2);
    }
    r(ink,21,41,5);r('#ca5040',22,42,3);
    oval(wine,27,48,17,5);oval(red,24,47,15,4);r('#ff8a41',9,46,9);
    // 赤い制帽
    oval(ink,26,15,24,14);oval(wine,26,15,23,13);oval(red,24,13,21,10);
    oval('#fe7647',17,9,11,5);r(gold,8,9,6);
    r(ink,3,16,44,8);r(wine,4,17,40,5);r(gold,4,20,39);
    oval(ink,18,23,20,3);r('#76403a',1,22,33);
    oval(gold,19,17,4,4);r(wine,18,15,3,5);
    g.restore();
    for(let i=0;i<24;i++){
      const x=640-((i*19+t*(13+i%5))%287), y=65+(i*19+t*11)%280;
      r(i%3?'#ffcb9e':'#ff897a',x,y,2+i%3,2);
    }
  }
  function prepare(big,id,end) {
    const h=big?275:150;
    seed=1043+id;
    if(end){layers=[layer(platform)];return}
    layers=[
      layer(()=>sky(h,id,big)),layer(()=>buildings(h),960),layer(()=>tracks(h),960),
      layer(()=>windowFrame(h,big)),
      layer(()=>felt(h,big)),
      layer(()=>{
        if(big&&!end){
          card(475,297,1.25,3,-.24);card(520,299,1.25,8,.03);card(568,316,1.25,9,.31);
          coins(391,332,5);coins(412,342,2);coins(371,344,1);
          r(fade(0,0,399,0,['#080817a9','#0b0e23bc','#0d142ab9','#10112600']),0,0,430,360);
        }
        r(fade(0,0,640,0,['#07031576','#06031600','#06031600','#08031400','#11061961']),0,0,640,360);
        r(fade(0,314,0,360,['#00011000','#02051655']),0,314,640,46);
      })
    ];
  }
  function move(c,t,speed) {
    const dx=Math.floor(t*speed)%c.width;
    g.drawImage(c,-dx,0);if(dx>c.width-640)g.drawImage(c,c.width-dx,0);
  }
  function fire(x,y,s,t) {
    glow(x,y,18*s,'#ff912564');
    g.save();g.translate(Math.floor(x),Math.floor(y));g.scale(s,s);
    const u=Math.round(2*Math.sin(t*4));
    poly('#f55021',[-5,2,-7,-4,-3,-2,-4,-8,1+u,-15,1,-8,5,-4,7,0,5,5,1,7,-3,6]);
    oval('#ffa62b',0,1,5,5);poly('#fff492',[-3,4,0,-6,1,-2,3,2,2,5,-1,6]);r('#fff8cb',-1,2,3,3);
    g.restore();
  }
  function paint(t) {
    const {big,id,mood,count,end}=model;
    const key=[big,id,end].join();
    if(key!==lastKey){prepare(big,id,end);lastKey=key}
    g.imageSmoothingEnabled=false;
    g.drawImage(layers[0],0,0);
    for(let i=0;i<17;i++){
      const a=Math.sin(t*1.8+i*7);
      if(a>0)star(60+(i*41)%510,36+(i*63)%58,a>.75?'#ffe099':'#ffebb486',a>.9?2:1);
    }
    if(end){waiting(t);return}
    move(layers[1],t,8);move(layers[2],t,72);
    if(id===2||id===1)for(let i=0;i<95;i++){
      const x=((i*73+1600-t*(22+i%41))%640+640)%640,y=(i*41+t*(11+i%12))%260;
      r(id===2?'#dbf9ffb6':'#ffc4b3b5',x,y,1+i%3,1+i%2);
    }
    g.drawImage(layers[3],0,0);
    g.save();
    if(big){g.translate(290,12);g.scale(2,2)}
    else g.translate(230,20);
    drawRider(g,id,mood,t);g.restore();
    g.drawImage(layers[4],0,0);
    if(!big && count) {
      for(let i=0;i<count;i++){
        let a=i-(count-1)/2;
        card(320+a*22,143+Math.abs(a)*2,.60,0,a*.16);
      }
    }
    g.drawImage(layers[5],0,0);
    if(big){
      fire(319+Math.sin(t)*5,169+9*Math.sin(t*1.6),1.3,t);
      fire(597+5*Math.cos(t),227+7*Math.sin(t+.5),1.1,t+1);
      fire(356+6*Math.cos(t*1.3),204+6*Math.sin(t+1),.64,t);
    }
    for(let i=0;i<(big?54:16);i++) {
      const x=25+(i*239%590)+Math.sin(t*.53+i)*9;
      const y=(i*91+360-((t*(6+i%8))%360))%360;
      if(!big && y>151)continue;
      const a=Math.sin(i*43+t*1.7);
      if(a<-.2)continue;
      if(a>.7)glow(x,y,5,'#ffbc5145');
      if(a>.8 && i%3===0)star(x,y,'#fff6aa',2);
      else r(a>.5?'#ffda75':'#ff9f6194',x,y,1+i%2,1+i%2);
    }
  }
  function tick(ms) {
    requestAnimationFrame(tick);
    if(!document.hidden && ms-last>39 && !still.matches){
      now=ms/1000;last=ms;paint(now);
    }
  }
  return {
    set(m){model=m;paint(now);if(!last){last=performance.now()||1;requestAnimationFrame(tick)}},
    icon(canvas,rank){drawCard(canvas.getContext('2d'),rank)}
  };
})();
