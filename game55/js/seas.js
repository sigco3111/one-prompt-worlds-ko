// 星明かりと海の断面。遠景・水面・海底は 480×270、文字と操作の層は三倍で描く。
window.Sea=(()=>{
  'use strict';
  const sea=document.createElement('canvas');sea.width=480;sea.height=270;
  const {sin,cos,round,floor}=Math;
  let g=sea.getContext('2d');
  const ship=document.createElement('canvas');
  ship.width=112;ship.height=56;
  const palettes=[
    ['#459bad','#175386','#102f5b','#090f2e','#67eff0','#ffc582','#277089','#4fd4be','#f47f83'],
    ['#1dccca','#066277','#06314e','#0d1430','#64ffdc','#ffce82','#28898c','#a1f8b6','#ff857a'],
    ['#4bbbef','#285c99','#202d64','#0d1238','#91dfff','#bbffec','#4950a7','#75cbea','#dba2ff'],
    ['#873e79','#413568','#211b4a','#0e0827','#ef78ad','#ff8396','#673481','#da6aaa','#ff9f63'],
    ['#6e5ece','#354590','#23215b','#0f0c34','#ab95ff','#ffd096','#5249a0','#71def3','#ee82d0']
  ];
  function p(c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
  function line(col,x,y,u,v){
    const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    for(let i=0;i<=n;i++) p(col,x+(u-x)*i/n,y+(v-y)*i/n);
  }
  function light(x,y,r,c){
    let gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,c);gr.addColorStop(1,c.slice(0,7)+'00');
    p(gr,x-r,y-r,r*2,r*2);
  }
  function gleam(x,y,r,c='#fffeda'){
    p(c,x-r,y,2*r+1,1);p(c,x,y-r,1,r*2+1);if(r>=3)p(c,x-1,y-1,3,3);
  }
  function stamp(lines,colors,x,y){
    lines.forEach((row,j)=>[...row].forEach((ch,i)=>{if(colors[ch])p(colors[ch],x+i,y+j)}));
  }
  const ink='#161331',cream='#fff3bf',gold='#ffb045';
  const sailor=[
    '  ##             ##   ',
    '  #w#           #w#   ',
    '  #ww#  #####  #ww#   ',
    '  #wp###wwwww###pw#   ',
    '  #wpwowowoowwwppw#   ',
    ' #wwwooowwoowwwwww#   ',
    ' #wooowwwwwwwwwwwww#  ',
    ' #wowwwwwwwwwwwwwww#  ',
    '#wwwwwww##wwwww##www# ',
    '#wwwwwww##wwwww##www# ',
    '#wwwwppwwwwrwwwwwppw# ',
    ' #wwwwwwww#w#wwwwww#  ',
    '  #swwwwwwwwwwwwws#   ',
    '   ##ssswwwwsss##     ',
    '    #rrrrrrrrrr#      ',
    '    #drdddrddrr#      ',
    '    #syyyyyyyo#       ',
    '   #syyoyyyoyyy#      ',
    '   #syyoyyyoowww#     ',
    '   #syyowww#swww#     ',
    '   #ssy#sww#ssss#     '
  ];
  function boat(x,y,t,scale){
    const bob=round(sin(t*1.9)*1.25);
    const water=g;
    g=ship.getContext('2d');
    g.clearRect(0,0,112,56);
    g.save();g.translate(43,51);
    const mast='#794052',red='#ec5446',teal='#47afaa',dark='#254461';
    // 帆柱と風にはためく旗
    line(ink,-22,-44,32,-7);line('#ffce84',-22,-43,32,-6);
    line(ink,-23,-43,-37,-9);line('#c48766',-22,-43,-36,-9);
    p(ink,-24,-48,4,42);p(mast,-23,-47,2,39);p(gold,-21,-46,1,39);
    for(let i=0;i<15;i++){
      const f=round(sin(t*4-i/4));
      p(ink,-25-i,-46+f,1,9-floor(i/2));
      p(i>5?'#ce3e49':red,-25-i,-45+f,1,7-floor(i/2));
      if(i<9)p('#ff9670',-25-i,-45+f);
    }
    p(gold,-24,-49,3,2);p(cream,-23,-49,2,1);
    // 魚籠と竿
    p(ink,-32,-16,14,10);p('#b56140',-31,-15,12,9);
    for(let j=-15;j<-7;j+=3)p('#f2ac5e',-31,j,12,1);
    p('#774242',-30,-14,1,8);p('#774242',-22,-14,1,8);
    line(ink,15,-10,34,-37);line('#ffd581',16,-10,35,-37);line(ink,35,-37,45,-40);
    line(gold,36,-37,45,-39);line('#ffeab6',45,-39,57,-34);line('#ffeab6',57,-34,62,-17);
    line('#ffeab6',62,-17,62,-1);
    p(red,61,-3,3,3);p(cream,61,-3,3,1);
    for(let i=0;i<14;i++){
      let f=sin(t*5+i*.5);
      p('#b63049',-5-i,-15+f*2,1,4);
      p('#ff5e46',-5-i,-15+f*2,1,2);
    }
    const cat=sailor.slice();
    if(t%4.8<.16) cat[8]=cat[8].replaceAll('#','w').slice(1,20).padStart(20,'#')+'#';
    stamp(cat,{'#':ink,w:'#fff6dd',o:'#fc9a41',p:'#ffac99',s:'#dda577',r:'#f14b44',y:'#ffca44',d:'#a52e43'},-8,-28);
    // 二重の船べりと浮き輪
    for(let j=0;j<13;j++){
      const a=-39+floor(j*.65),b=42-j;
      p(ink,a,-10+j,b-a,1);
      p([cream,'#f8be75','#985148','#502e43','#75e0c4',teal,teal,'#238294',dark,dark,'#172441',ink,ink][j],a+1,-10+j,b-a-2,1);
      if(j<9){p('#b8624b',b-5,-10+j,4,1);p('#69405a',a+1,-10+j,5,1)}
    }
    p(ink,-40,-11,83,1);p(ink,32,-13,12,3);p(gold,33,-12,10,2);p(cream,34,-12,8,1);
    for(let i=0;i<5;i++)p('#eee4bb',-29+i*13,-8);
    stamp(['  ####  ',' #wrrw# ','#ww##ww#','#r#  #r#','#r#  #r#','#sw##ws#',' #srrs# ','  ####  '],{'#':ink,w:cream,s:'#e9ad8c',r:red},-18,-8);
    // 吊り灯
    p(ink,-25,-35,14,2);p(gold,-24,-35,13,1);p(ink,-13,-35,1,6);
    stamp(['  ###  ',' #ddw# ','#######','#ywwwy#','#ywwwy#','#ywwwy#','#ywwwy#','#######',' #ddd# '],{'#':ink,w:'#ffffc4',y:gold,d:mast},-16,-30);
    light(-13,-26,13,'#ffae4299');light(-13,-26,6,'#fff8accf');
    g.restore();
    g=water;
    g.drawImage(ship,round(x-43*scale),round(y-51*scale)+bob,round(112*scale),round(56*scale));
    for(let i=0;i<22;i++){
      p(i%3?'#a0fefb':'#fffce6',x+(sin(i*47)*41+sin(t*2+i)*2)*scale,y+1+(i%3)+bob,1+i%6);
    }
  }
  const cache={};
  function floorScene(z,title){
    const key=z*2+Number(title);
    if(cache[key])return cache[key];
    const pal=palettes[z], h=title?158:55;
    const bg=g.createLinearGradient(0,h,0,270);
    bg.addColorStop(0,pal[0]);bg.addColorStop(.23,pal[1]);bg.addColorStop(.61,pal[2]);bg.addColorStop(1,pal[3]);
    p(bg,0,h,480,270-h);
    let seed=93451+z;
    const rand=()=>((seed=16807*seed%2147483647)/2147483647);
    for(let i=0;i<22;i++){
      const x=rand()*540;
      g.fillStyle=pal[4]+'0a';g.beginPath();
      g.moveTo(x,h);g.lineTo(x+2+rand()*26,h);g.lineTo(x-62,270);g.lineTo(x-81,270);g.fill();
    }
    // 海底の点描、岩棚、珊瑚の枝
    for(let i=0;i<1800;i++)p(i%2?'#adf8ff13':'#02254224',rand()*480,h+rand()*(270-h));
    function branch(x,y,n,col,dir){
      for(let i=0;i<n;i++){
        x+=dir+sin(i*.5); y--;p(col,x,y,n>12?3:2);
        if(i===floor(n*.4)&&n>6)branch(x,y,n*.56,col,dir>0?-1:1);
        if(i===floor(n*.6)&&n>6)branch(x,y,n*.47,col,dir+.8);
      }
      p(pal[7],x,y,2,1);
    }
    for(const side of [0,1]){
      g.save();if(side){g.translate(480,0);g.scale(-1,1)}
      for(let i=0;i<18;i++){
        let x=rand()*140, n=(1-x/155)*(rand()*26+30);
        branch(x,270,n,pal[6],.2);
      }
      for(let x=0;x<220;x++){
        const hh=round((1-x/220)*(22+sin(x*.07)*6+cos(x*.23)*3+rand()*2));
        p('#09132d',x,270-hh,1,hh);p(pal[6],x,270-hh,1,1);
      }
      for(let i=0;i<14;i++){
        let x=rand()*95;branch(x,270,(rand()*22+18)*(1-x/140),i%4?'#113052':pal[8],rand()-.45);
      }
      for(let i=0;i<360;i++)p([pal[6],pal[7],ink,'#101934'][i%4],rand()*144,270-rand()*12,2);
      g.restore();
    }
    const img=document.createElement('canvas');img.width=480;img.height=270;
    img.getContext('2d').drawImage(sea,0,0);
    return cache[key]=img;
  }
  function draw(ctx,z,t,title=false,shoal=false){
    const h=title?158:55, pal=palettes[z];
    g.imageSmoothingEnabled=false;
    g.drawImage(floorScene(z,title),0,0);
    Sky.draw(g,z,t,title?'title':'play');
    const x=title?305:239;
    // 反射する月の道と漁火
    for(let i=0;i<(title?1050:490);i++){
      const d=(i*23.41)%1;
      const y=h+floor(d*d*(title?69:16));
      const k=(i*1.45)%5;
      let u=(i*41.715+sin(t+i)*2)%480;
      if(k<1)u=(title?354:348)+cos(i*15)*(6+d*29)+sin(2*t+i)*5;
      if(k>=1&&k<1.65)u=x-14+sin(i*25)*(3+d*8)+sin(t+i)*3;
      const col=k<1?(i%4?pal[5]:'#fffae1'):k<1.65?gold:i%2?pal[4]:pal[2];
      g.globalAlpha=(.78+.2*sin(t*1.8+i))*(1-d*.89);
      p(col,u,y,round(1+(i%7)*(.8+.2*sin(t+i))));
    }
    g.globalAlpha=1;
    for(let i=0;i<80;i++){
      const u=(i*33.13+sin(t+i)*2)%480, v=h+((i*33.33-t*(i%3+1))%200+200)%200;
      if(i%6) p('#7be5f351',u,v);else {p('#8ffffd70',u,v,2);p('#85e0f942',u-1,v+1,1,2);p('#8ffffd66',u+2,v+1,1,2);p('#85e0f942',u,v+3,2)}
    }
    for(let i=0;i<30;i++){
      const a=i*332.74, x=(a+sin(i)*8-t*3+1e6)%510,y=h+18+(i%7)*2+(i%3)*(title?23:55)+2*sin(i+t);
      p('#80e9ff46',x,y,3);p('#80e9ff46',x+3,y+1);p('#80e9ff46',x+3,y-1);
    }
    boat(x,h,t,title?1.4:1);
    for(let i=0;i<14;i++){
      const a=sin(t*2+i*7);
      if(a>.67)gleam(3+(i*151.4)%472,h+(i*2.75)%(title?35:10),a>.96?2:1);
    }
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sea,0,0,1440,810);
    if(title&&!shoal){
      // 水面の下を横切る三匹
      for(let j=0;j<3;j++){
        const xx=[745,930,1165][j]+sin(.39*t+j)*49;
        const yy=[663,728,606][j]+cos(t+j*16)*12;
        Fish.draw(ctx,z*3+j,xx,yy,[132,98,164][j],t+j,j===2);
      }
    }
  }
  return {draw};
})();
