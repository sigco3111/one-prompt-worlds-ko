// 星の谷。星雲から山肌、古城とその水鏡まで、同じ夜には同じ地形と星が現れる。
(() => {
  'use strict';
  const W = 1600, H = 900, lake = 668;
  const {sin, cos, floor, pow, abs, sqrt, min, max, PI} = Math;
  const TAU = PI * 2;
  const sat = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const mix = (a,b,f) => a + f*(b-a);
  const blend = (a,b,f) => a.map((v,i)=>mix(v,b[i],sat(f)));
  const rgb = (v,a=1) => 'rgba('+v.join(',')+','+a+')';
  const hue = s => [0,2,4].map(i=>parseInt(s.slice(i,i+2),16));

  // 空の頂から地平、星雲と光の幕、山の陰と雪、月、樹影。
  const nights = [
    '02091e 08153b 163066 268eac 7ceadc 2469ae 40ffce 273259 95edf5 e8ffeb 030f20',
    '0c0924 26183e 602962 c45c79 ffbb7f d1566a ff9673 4b335c f6a893 fff8d2 120e26',
    '040c26 141b42 254b7e 6db1d3 c9ecff 4972c5 5eebfe 263a64 c5faff e1f5ff 051428',
    '100522 25103e 3b2163 723d97 f495c5 8533ac fc54da 291843 f58ddb ffc7e7 0d0620',
    '102148 263562 8a6091 faa088 fff0a4 c4776d ffe687 5c436b ffc597 fff3c6 160d26'
  ].map(s=>s.split(' ').map(hue));
  let seed = 1399;
  function rand() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function spread(n) { return (rand()-.5)*2*n; }
  const field = new Float32Array(65536);
  for (let i=0; i<65536; i++) field[i]=spread(1);
  function noise(x,y) {
    const a=floor(x), b=floor(y);
    let u=x-a, v=y-b;
    u*=u*(3-2*u); v*=v*(3-2*v);
    const i=a&255, j=(a+1)&255, p=(b&255)<<8, q=((b+1)&255)<<8;
    return mix(mix(field[i+p],field[j+p],u),mix(field[i+q],field[j+q],u),v);
  }
  function dust(x,y) {
    return noise(x,y)*.55+noise(2*x+187,2*y+159)*.31+noise(x*4,y*4)*.19+
      noise(x*8,y*8)*.115+noise(x*16,y*16)*.065+noise(x*31,y*31)*.035;
  }
  function sheet(w,h,cpu=false) {
    const canvas=document.createElement('canvas');
    canvas.width=w;
    canvas.height=h;
    return canvas.getContext('2d', {willReadFrequently:cpu});
  }
  function path(c,coords,fill,stroke,w=1) {
    c.beginPath();
    c.moveTo(coords[0],coords[1]);
    for(let i=2;i<coords.length;i+=2) c.lineTo(coords[i],coords[i+1]);
    if(fill) { c.fillStyle=fill; c.fill(); }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=w; c.stroke(); }
  }
  function line(c,x,y,u,v,color,w=1) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.strokeStyle=color; c.lineWidth=w; c.stroke();
  }
  function beam(c,x,y,r,sy,color,p) {
    const grad=c.createRadialGradient(0,0,0,0,0,r);
    grad.addColorStop(0,rgb(color,p));
    grad.addColorStop(.34,rgb(color,p*.45));
    grad.addColorStop(1,rgb(color,0));
    c.save(); c.translate(x,y); c.scale(1,sy/r);
    c.fillStyle=grad; c.fillRect(-r,-r,2*r,2*r); c.restore();
  }
  function ring(c,x,y,r,color,w=1,a=0,b=TAU){
    c.beginPath(); c.arc(x,y,r,a,b); c.strokeStyle=color; c.lineWidth=w; c.stroke();
  }
  function grad(c,a,b,y,h,alpha=1) {
    const g=c.createLinearGradient(0,y,0,h);
    g.addColorStop(0,rgb(a,alpha)); g.addColorStop(1,rgb(b,alpha)); return g;
  }
  // 星屑の流れと、その奥にある雲。低い高度では横に流れ、天の川とは別の輪郭を作る。
  function* heavens(c,p,stage,play) {
    const w=1000, h=420;
    const sky=sheet(w,h,true), img=sky.createImageData(w,h), data=img.data;
    for(let j=0, d=0; j<h; j++) {
      if(j%9===0) yield;
      const y=j*W/w, v=sat(y/600)*3.999, iy=floor(v);
      const base=blend(p[iy],p[iy+1],v-iy);
      for(let i=0;i<w;i++){
        const x=i*W/w;
        const a=x/112, b=y/109;
        const n=dust(a+stage*5,b+21), m=dust((x+167)/37,y/43);
        const dist=y+x*.46-309;
        const lane=(dist+70*n+8*m)/137;
        const gas=sat(1-abs(lane)*.83);
        const veil=gas*gas*sat(.53+n+.4*m)*(play?.41:.9);
        const rift=1-sat(abs(.9*dist+90*n+13*m)*.05);
        const air=1+.18*n+.06*m-.36*rift*gas;
        const cloud=sat((dust(a*.77,b*3.6+22)+.76*n+.22*m-.085)*1.34)
          *sat((y-258)/220)*(.31+.69*sat(abs(x-755)/550));
        const flare=1.24*sat(1-abs(y-502)/180)*cloud;
        const grain=spread(2.3);
        const focus=play ? .84 : 1;
        for(let k=0;k<3;k++){
          data[d++]=grain+focus*(air*base[k]*(1-.81*cloud)+p[5][k]*(veil+.055*n)+flare*p[4][k]*.17+veil*sat(m+n)*60);
        }
        data[d++]=255;
      }
    }
    sky.putImageData(img,0,0);
    c.drawImage(sky.canvas,0,0,W,h*W/w);
  }

  // 光のカーテン。先端から細く伸びる光条の曲率と明るさは独立に揺らぐ。
  function* ribbons(p,stage,play) {
    const a=sheet(960,360,true), image=a.createImageData(960,360);
    const data=image.data;
    // 光条一本ごとの明度曲線を共用し、加算用の光彩だけを焼き込む。
    const levels=[];
    for(let k=0;k<256;k++){
      const v=k/256;
      levels.push(v<.07?v*.23/.07:v<.157?.23+(v-.07)*.77/.087:
        v<.23?1-(v-.157)*.26/.073:v<.6?.74-(v-.23)*.5/.37:.6*(1-v));
    }
    for(let l=0;l<3;l++) {
      yield;
      const col=l===1?p[5]:p[6];
      for(let x=-80;x<1800;x+=1.5) {
        const u=x*.004+stage*.71;
        const curl=noise(u*3,l)*9+noise(u*8,l)*3;
        const h=l===0?234-84*sin(u+.88)+62*sin(1.53*u+3.92)+curl:
          l===1?200+100*cos(u*.94+1.54)+curl*2:
          322+89*sin(u*1.25-.78)-44*sin(u*2.2)+curl;
        const length=226+113*noise(u*2,l*7)+30*noise(u*26,4);
        const gain=.8+.3*noise(u*4,l+5)+.21*noise(u*69,4)+spread(.15);
        const power=(play?.22:.41)*(l===0?1:l===1?.8:.54)*gain*
          (.12+.88*sat((abs(x-738)-172)/339))*(stage===2?.76:1);
        const drift=.27-.14*cos(u*2.5);
        for(let y=min(359,floor(h*.6));y>=0;y--){
          const d=h*.6-y, v=floor(256*d/(length*.6));
          if(v>=256) break;
          const i=x*.6-d*drift, j=floor(i), f=i-j;
          if(j<0||j>=959) continue;
          const off=(y*960+j)*4, intensity=power*levels[v]*1.23;
          for(let k=0;k<3;k++) {
            const value=col[k]*intensity;
            data[off+k]+=value*(1-f);
            data[off+k+4]+=value*f;
          }
          data[off+3]=data[off+7]=255;
        }
      }
    }
    a.putImageData(image,0,0);
    return a.canvas;
  }
  function glint(c,x,y,r,color) {
    path(c,[x-r,y,x-r*.13,y-r*.12,x,y-r*1.6,x+r*.13,y-r*.12,x+r,y,x+r*.13,y+r*.12,x,y+r*1.6,x-r*.13,y+r*.12],color);
  }
  function stars(c,p,dots) {
    c.save();
    c.globalCompositeOperation='lighter';
    for(let i=0;i<6500;i++){
      const x=rand()*W, y=i<2800?rand()*553:309-.46*x+spread(135)*rand();
      if (y<0) continue;
      const power=pow(rand(),13)*.85+.13, size=(rand()+.49)*power+rand()*.55;
      const col = rand()<.18?[255,206,150]:rand()<.54?p[8]:p[9];
      c.globalAlpha=sat((541-y)/250)*(.42+.55*power);
      if(i%89===0 && i<2800){
        beam(c,x,y,17,17,col,.28);
        glint(c,x,y,3+rand()*3,rgb(col,.9));
      }
      if(size>1.3) {
        beam(c,x,y,size*4,size*4,col,.35);
        if(y<438) dots.push([x,y,size*2,rgb(col,.97)]);
      }
      c.fillStyle=rgb(col);
      c.fillRect(x-size*.5,y-size*.5,size,size);
    }
    c.restore();
  }
  // 月の海と小さなクレーター。蝕の夜は輪郭の外にだけコロナが残る。
  function moon(c,p,x,y,r,eclipse,play) {
    const body=sheet(2*r,2*r,true);
    const img=body.createImageData(r*2,r*2);
    const tint=p[9], aura=eclipse?p[6]:p[4];
    c.save(); c.globalCompositeOperation='lighter';
    beam(c,x,y,r*4,r*4,aura,play?.32:.49);
    beam(c,x,y,r*2.24,r*2.24,tint,play?.45:.91);
    ring(c,x,y,r*1.54,rgb(tint,.22),.85);
    ring(c,x,y,r*1.59,rgb(tint,.12),1.5);
    ring(c,x,y,r*1.13,rgb(tint,.36),.83);
    for(let j=0;j<r*2;j++) {
      for(let i=0;i<r*2;i++){
        const a=i/r-1,b=j/r-1,d=a*a+b*b;
        if(d>1) continue;
        const z=sqrt(1-d),u=2.7*a+z*.5,v=2.6*b+z;
        const maria=sat(.35+1.5*dust(u+4,v*1.4)+.77*dust(u*2.87,v*3.3));
        const clouds=sat(.6+dust(u*4.5,v*4.5));
        const gain=eclipse?.11+.12*d+.6*pow(d,29):
          .99-.09*b+.045*a-.21*maria-.06*clouds+.21*pow(d,17);
        const off=(i+j*r*2)*4;
        for(let k=0;k<3;k++)
          img.data[off+k]=tint[k]*gain+spread(3)+(k===2?20*maria:0);
        img.data[off+3]=255;
      }
    }
    body.putImageData(img,0,0);
    if(!eclipse){
      for(let i=0;i<175;i++){
        const a=rand()*TAU, d=rand()*.92, u=r+cos(a)*d*r,v=r+sin(a)*d*r;
        const s=(.006+.046*pow(rand(),5))*r;
        ring(body,u,v,s,'#36609a32',s*.42,-1,2.32);
        ring(body,u,v,s,'#fff8d58c',s*.34,2.25,5.3);
      }
    }
    c.globalCompositeOperation='source-over';
    c.globalAlpha=play?(eclipse?.84:.32):.96;
    c.drawImage(body.canvas,x-r,y-r);
    ring(c,x,y,r,rgb(tint),2.4);
    c.globalCompositeOperation='lighter';
    ring(c,x,y,r+3,rgb(tint,.3),2);
    const s=x+.72*r, b=y-.69*r;
    beam(c,s,b,.8*r,.8*r,tint,.68);
    beam(c,s,b,r*1.4,3,tint,.44);
    glint(c,s,b,16,rgb(tint));
    c.restore();
  }
  // 断続する稜線を手前に投影しながら、斜面の傾きで雪の照り返しを変える。
  function* alps(c,p,stage,far) {
    const ridge=far?
      [0,319, 150,428, 258,330, 420,447, 507,401, 630,489, 720,452,
        850,487, 951,365, 1040,449, 1110,413, 1200,490, 1285,421, 1400,454, 1550,243, W,322]:
      [0,413, 87,357, 165,483, 298,502, 390,383, 515,512, 615,479, 753,558,
        884,476, 953,525, 1054,390, 1105,437, 1170,389, 1253,492, 1380,463, 1496,352, 1600,452];
    const terrain=sheet(W,lake-150,true), img=terrain.createImageData(W,lake-150);
    const peak=new Float32Array(W), tint=blend(p[7],p[8],far?.39:.07), rock=blend(p[1],p[7],far?.95:.64);
    const offset=stage*10+(far?20:72);
    for(let i=0,k=0;i<W;i++) {
      if(i>ridge[k+2]) k+=2;
      const rough=dust(i/53,offset)*52+noise(i/4,offset)*4;
      peak[i]=mix(ridge[k+1],ridge[k+3],(i-ridge[k])/(ridge[k+2]-ridge[k]))+rough;
    }
    for(let y=150,ix=0;y<lake;y++) {
      if(y%7===0) yield;
      for(let x=0;x<W;x++,ix+=4) {
        if(y<peak[x]) continue;
        const height=y-peak[x], side=x<1188?1:-1;
        const dev=noise(x/156,y/110);
        const u=x+dev*19+noise(x/22,y/27)*4+noise(x/5,y/9)*2;
        const v=u-y*side*.42;
        const a=min(W-1,max(0,floor(x-height*dev*.26)));
        const slope=(peak[min(W-1,a+15)]-peak[max(0,a-15)])/30;
        const g=noise((u+y*side*.69)/18,y/45+offset);
        const f=noise(v/4,y/18+offset)*.56+noise(v/1.3,y/4+offset)*.48;
        const h=noise(x/6.1,y/3.6)*.73+noise(x/2,y/2)*.34;
        const source=sat(.44+.62*slope*side+.82*g+.55*f+.32*h);
        const snow=sat(.67-height/62+(stage===2?.6:0)+.89*h+.54*f+.31*source);
        const snowLight=sat(.52*source+.37*source*snow+.21*snow+.23*f+.095*h);
        const mist=sat((y-378)/164)*.82;
        const grain=spread(4);
        for(let k=0;k<3;k++){
          const shade=mix(rock[k],tint[k],.45+.35*g+.2*f);
          const snowcap=mix(shade,p[8][k],snowLight*(far?.62:.75)*(.15+.85*snow));
          img.data[ix+k]=mix(snowcap,p[3][k],mist)+grain;
        }
        img.data[ix+3]=far?128:225;
      }
    }
    terrain.putImageData(img,0,0);
    c.drawImage(terrain.canvas,0,150);
  }
  function pine(c,x,y,h,color) {
    const lean=spread(.047)*h, w=h*(.076+.107*rand());
    const tip=x+lean;
    const steps=max(3,floor(h*.2));
    c.beginPath();
    c.moveTo(tip,y-h);
    for(let i=1;i<=steps;i++){
      const f=i/steps, a=x+lean*(1-f);
      c.lineTo(a-w*f*(.5+.6*rand()), y-h*(1-f));
      c.lineTo(a-w*f*.18, y-h*(1-f)-w*.51);
    }
    c.lineTo(x,y+h*.1);
    for(let i=steps;i>0;i--){
      const f=i/steps, a=x+lean*(1-f);
      c.lineTo(a+w*f*(.54+.75*rand()), y-h*(1-f));
      c.lineTo(a+w*f*.24, y-h*(1-f)-w*.51);
    }
    c.fillStyle=color; c.fill();
  }
  function forest(c,p,depth,stage) {
    const trees=blend(p[10],p[7],.77-depth*.245);
    const base=blend(p[10],p[3],.82-.25*depth);
    const ink=grad(c,trees,base,502,lake);
    const gap=1+depth*1.85;
    const height=depth===3?145:17+depth*12;
    const floorY=depth===3?1210:lake+2;
    const points=[-2,floorY];
    for(let x=-2; x<W+gap; x+=gap){
      const k=stage+depth*12;
      const y=depth===3?
        1105-470*pow(abs(x-765)/820,4.7)+78*noise(x/251,k):
        521+depth*85+noise(x/131,k)*27+noise(x/29,k)*4+
        37*noise(x/356,stage*7+depth)-pow(abs(x-751)/800,1.8)*(84+17*depth);
      const h=(.26+.89*rand())*height;
      points.push(x,y);
      if(y-h<(depth===3?H:lake)){
        pine(c,x,y,h,ink);
        if(depth===1||depth===2) pine(c,x+2,y+rand()*14,h*.84,rgb(p[10],.15));
      }
    }
    points.push(W+3,floorY);
    path(c,points,ink);
  }
  // 谷を横切る石の水路。アーチの下に空気と光を残す。
  const lamp=[255,189,97];
  function viaduct(c,p,x,y,w,n) {
    const dark=blend(p[10],p[7],.59), light=blend(p[3],p[8],.44);
    c.fillStyle=grad(c,dark,blend(p[10],p[3],.37),y,lake);
    c.fillRect(x,y,w*n,12);
    for(let i=0;i<n;i++){
      const a=x+i*w, x1=a+w*.092, x2=a+w*.91, bottom=y+w*.67;
      c.beginPath();
      c.moveTo(a,y+9); c.lineTo(a,lake); c.lineTo(x1,lake); c.lineTo(x1,bottom);
      c.bezierCurveTo(x1,y-17,x2,y-17,x2,bottom);
      c.lineTo(x2,lake); c.lineTo(a+w,lake); c.lineTo(a+w,y+9); c.fill();
      c.beginPath(); c.moveTo(x1-2,bottom);
      c.bezierCurveTo(x1-2,y-20,x2+2,y-20,x2+2,bottom);
      c.strokeStyle=rgb(light,.35); c.lineWidth=1.4; c.stroke();
      c.fillRect(a-w*.051,y-2,w*.102,lake-y);
      line(c,x2,bottom-4,x2,lake,rgb(light,.52),1.9);
      line(c,a-3,y-9,a-3,y+17,rgb(dark),2.7);
      line(c,a+4,y-1,a+4,y+83,rgb(light,.38),1.2);
      line(c,a-w*.11,bottom,a+w*.11,bottom,rgb(light,.46));
      line(c,a,y-9,a,y-3,rgb(lamp),2);
      beam(c,a,y-6,15,11,lamp,.42);
      for(let j=0;j<11;j++) line(c,a+j*w/11,y-4,a+j*w/11,y,rgb(dark));
    }
    line(c,x,y,x+w*n,y,rgb(light,.69),1.5);
    line(c,x,y+4,x+w*n,y+4,rgb(light,.39));
    line(c,x,y-4,x+w*n,y-4,rgb(dark));
  }
  function spire(c,p,x,y,w,h,near,spireH) {
    const tower=blend(p[10],p[7],near?.27:.78), rim=blend(p[3],p[8],.23);
    const roof=blend(p[10],p[2],near?.11:.41), slate=blend(roof,p[3],.52);
    const body=grad(c,tower,blend(tower,p[3],near?.11:.34),y,y+h);
    const a=x-w*.5, b=x+w*.5, top=y-spireH;
    c.fillStyle=body; c.fillRect(a,y,w,h);
    c.fillStyle=rgb(rim,.23); c.fillRect(a,y,w*.35,h*.97);
    line(c,a,y,a,y+h,rgb(rim,.6),.86);
    line(c,b-w*.22,y,b-w*.22,y+h,rgb(p[10],.53),w*.11);
    const cornice=()=> {
      for(let i=0;i<w;i+=w/6) c.fillRect(a+i,y-3,w/12,5);
      c.fillRect(a-w*.13,y,w*1.26,w*.19);
      line(c,a-w*.13,y+.5,b+w*.13,y+.5,rgb(rim,.83),.86);
      line(c,a-w*.09,y+w*.2,b+w*.09,y+w*.2,rgb(rim,.54),.86);
    };
    c.fillStyle=rgb(tower);
    cornice();
    if(spireH>0) {
      const base=y-.74, step=spireH*.23, neck=x-w*.3;
      const pts=[a-.19*w,base,neck,y-step,x,top,x+w*.28,y-step,b+.19*w,base];
      path(c,pts,rgb(roof));
      path(c,[...pts.slice(0,6),x-.11*w,base],rgb(slate,.67));
      path(c,pts.slice(0,6),null,rgb(rim,.86),.87);
      line(c,x,top-w*.61,x,top+2,rgb(roof),1.4);
      line(c,x,top-w*.61,x,top-.31*w,rgb(lamp,.82),.83);
      if(w>15) {
        c.fillStyle=rgb(lamp,.76); c.fillRect(x-1,top-w*.58,2,2);
        line(c,neck-.9,y-step,b-w*.22,y-step,rgb(rim,.64),.72);
        if(rand()>.44) {
          path(c,[x,top-w*.48,x-w*.55,top-w*.38,x-w*.94,top-w*.51,x-w*1.39,top-w*.34,
            x-w*.98,top-w*.39,x-w*.48,top-w*.2,x,top-w*.29],rgb(p[7]));
        }
      }
    }
    const m=max(1,floor(w/6.25)), gap=w/(m+1), win=max(1.1,min(2,w*.086));
    for(let j=y+w*.28; j<y+h-3; j+=w*.56+5) {
      for(let i=0;i<m;i++){
        const u=a+(i+1)*gap, high=j===y+w*.28;
        const lit=rand()<(high?.7:.39), len=high?w*.34:rand()*3+1.9;
        c.fillStyle=lit?'#ffda87':rgb(p[10],.76);
        c.fillRect(u-win/2,j,win,len);
        if(lit&&near&&w<51) {
          beam(c,u,j+len/2,win*5,len*1.45,lamp,high?.44:.3);
          if(high) line(c,u,j,u,j+len,'#ffefd2',.74);
        }
      }
      line(c,a-.5,j+w*.44,b+.6,j+w*.44,rgb(rim,.38),.85);
      if(j===y+w*.28&&w>23) {
        path(c,[a-w*.17,j-3,a,j-3-w*.26,a+w*.14,j-3],rgb(roof));
        path(c,[b-w*.17,j-3,b,j-3-w*.26,b+w*.14,j-3],rgb(roof));
      }
    }
  }
  function town(c,p,x,y,span,size) {
    for(let r=0;r<3;r++) {
      let u=x-span;
      while(u<x+span) {
        const w=(8+rand()*19)*size;
        const base=y+size*(r*17+spread(9)+39*pow((u-x)/span,2));
        const h=(7+rand()*19)*size, roof=h*(.32+.24*rand());
        c.fillStyle=rgb(blend(p[10],p[7],.69-.14*r));
        c.fillRect(u-w*.5,base-h,w,h+17);
        path(c,[u-w*.63,base-h,u-w*.07,base-h-roof,u+w*.59,base-h],rgb(p[10],.91),rgb(p[7]),.84);
        for(let i=0;i<w*.41;i++){
          const v=u+spread(w*.4),z=base-h+2+floor(rand()*h/4)*4;
          c.fillStyle=rand()>.35?'#ffc05d':'#ffe6b6';
          c.fillRect(v,z,1.25,1.81);
        }
        beam(c,u,base-5,w,w*.79,lamp,.17);
        u+=w*(.64+.48*rand());
      }
    }
  }
  function citadel(c,p,stage){
    const x=[1332,1104,1310,655,1332][stage];
    const y=556;
    // 城塞の背後の大気。塔の輪郭に沿って明るくする。
    beam(c,x,y-83,259,169,p[4],.51);
    const n=Math.ceil((x-34)/63);
    viaduct(c,p,x-34-n*63,y+1,63,n);
    viaduct(c,p,x+53,y+1,63,Math.ceil((W-x-53)/63));
    for(const u of [x-34-63*(n-8),x+53+63*9]){
      if(u>0&&u<W&&abs(x-u)>160) {
        spire(c,p,u,y-13,21,83,false,31);
        spire(c,p,u-8,y-4,9,49,false,16);
        spire(c,p,u+8,y-4,9,49,false,16);
      }
    }
    for(let i=0;i<31;i++){
      const u=x+spread(154), v=pow(abs(x-u)/164,.64);
      const h=(1.2-v)*69+rand()*34;
      spire(c,p,u,y-h,7+rand()*17,h+32,false,6+rand()*h*.54);
    }
    const stone=grad(c,p[7],p[10],y-33,lake);
    const pts=[x-268,lake+6];
    for(let i=-250;i<261;i+=9) pts.push(x+i,y-72+pow(abs(i/235),.72)*193+spread(13));
    pts.push(x+270,lake+6); path(c,pts,stone);
    spire(c,p,x-44,y-81,23,94,true,76);
    spire(c,p,x+56,y-97,29,110,true,62);
    spire(c,p,x+19,y-152,32,149,true,66);
    spire(c,p,x-7,y-135,19,136,true,69);
    spire(c,p,x+39,y-126,14,134,true,50);
    spire(c,p,x-91,y-58,13,75,true,41);
    spire(c,p,x+95,y-65,14,75,true,54);
    spire(c,p,x-2,y-67,61,83,true,0);
    spire(c,p,x-35,y-76,17,77,true,43);
    spire(c,p,x+28,y-82,19,91,true,46);
    c.fillStyle=rgb(p[10]); c.beginPath(); c.arc(x-2,y-47,14,0,TAU); c.fill();
    ring(c,x-2,y-47,10,rgb(lamp,.86),1.5);
    ring(c,x-2,y-47,13,rgb(p[8],.63),.89);
    glint(c,x-2,y-47,6,rgb(lamp));
    beam(c,x-2,y-47,27,25,lamp,.52);
    town(c,p,x,y-15,143,.92);
    for(let i=0;i<7;i++){
      const u=x+spread(200);
      spire(c,p,u,y+21+spread(15),10+rand()*14,64,true,24+rand()*27);
    }
    town(c,p,x,y+58,204,.84);
  }
  function fog(c,p,y,alpha) {
    for(let i=0;i<29;i++){
      const x=rand()*W;
      beam(c,x,y+spread(37),120+rand()*240,7+rand()*35,p[4],(.4+rand()*.6)*alpha);
    }
  }
  // 谷を渡るたびに異なる空。夕暮れの島、氷柱の森、蝕の時に浮かぶ大天球儀。
  function skyIsles(c,p) {
    for(const [x,y,w] of [[171,376,88],[698,382,43],[878,279,116],[1205,364,71],[1391,227,44]]) {
      beam(c,x,y,w*1.64,w,p[4],.29);
      const stone=blend(p[2],p[7],.51);
      for(let j=0;j<w*.8;j++){
        const a=spread(.66*w), h=(.69-abs(a/w))*(.46+rand()*.94)*w;
        const color=blend(stone,p[4],.36*sat(-a/w)+.1*rand());
        path(c,[x+a-6,y,x+a,y+h,x+a+8,y],rgb(color));
      }
      for(let i=0;i<8;i++){
        const u=spread(w*.46), h=(.72-abs(u/w))*(.38+.43*rand())*w;
        spire(c,p,x+u,y-h,w*(.046+rand()*.119),h+4,false,h*.72);
      }
      for(let j=0;j<w*.41;j++){
        pine(c,x+spread(.61*w),y+3,w*(.07+.19*rand()),rgb(stone));
      }
      for(let j=0;j<13;j++){
        const x1=x-w*.35+spread(.07*w);
        const g=c.createLinearGradient(0,y,0,y+w*1.43);
        g.addColorStop(0,rgb(p[4],.23+rand()*.37));
        g.addColorStop(1,rgb(p[4],0));
        line(c,x1,y,x1+rand()*6,y+w*1.52,g,1.5);
      }
      for(let i=0;i<48;i++) {
        const v=rand()*w*1.54;
        c.fillStyle=rgb(p[9],rand()*.73); c.fillRect(x-.35*w+spread(3+v*.21),y+v,1,2);
      }
    }
  }
  function frost(c,p) {
    for(const x of [122,203,611,921,1144,1550]){
      const y=531+spread(29);
      const h=208+rand()*120;
      beam(c,x,y-h*.3,h*.62,h*.68,p[8],.38);
      for(let i=0;i<16;i++){
        const a=spread(.47), d=h*(1-abs(a))*(.38+.69*rand()), w=4+rand()*16;
        const tipX=x+d*1.15*a, tipY=y-d;
        const l=tipX-w-w*a*2.6, r=tipX+w-w*a*2.6, t=tipY+w*2.6;
        const glass=grad(c,p[3],p[2],t,y,.67);
        const edge=grad(c,p[8],p[7],t,y,.58);
        path(c,[x-w,y,l,t,tipX,tipY,r,t,x+w,y],glass);
        path(c,[l,t,tipX,tipY,r,t,tipX-w*a*2.7,t+w*.68],rgb(p[9],.34));
        path(c,[l,t,tipX-w*a*2.7,t+w*.68,x,y,x-w,y],edge);
        line(c,tipX,tipY,l,t,rgb(p[9],.84),1.32);
        line(c,x,y,tipX-w*a*2.7,t+w*.68,rgb(p[9],.32));
        for(let k=0;k<15;k++) {
          const v=rand()*.84, u=mix(tipX-w*a*2.6,x,v), z=mix(t,y,v);
          const q=rand()*.11;
          path(c,[u-w,z,u+w,z-w*.8,u+w+(x-tipX)*q,z-w*.8+q*(y-t)],rgb(p[9],rand()*.23));
        }
      }
    }
  }
  function corona(c,p,x,y){
    c.save();
    c.translate(x,y);
    c.globalCompositeOperation='lighter';
    c.rotate(-.24);
    for(let i=0;i<7;i++) {
      c.beginPath();
      c.ellipse(0,0,226+i*53,44+i*15,0,0,TAU);
      c.strokeStyle=rgb(p[6],i%2?.23:.35); c.lineWidth=.9; c.stroke();
      for(let k=0;k<i;k++) {
        const a=rand()*TAU;
        const u=(226+i*53)*cos(a), v=(44+i*15)*sin(a), r=1.5+rand()*4;
        ring(c,u,v,r,rgb(p[4],.51),1.1);
        beam(c,u,v,r*3,r*3,p[4],.37);
      }
    }
    for(let j=0;j<180;j++){
      const h=128+(j%15===0?41:j%5===0?24:7);
      line(c,0,126,0,h,rgb(p[4],.46),j%15===0?2:.86);
      c.rotate(PI/90);
    }
    ring(c,0,0,122,rgb(p[4],.53));
    ring(c,0,0,152,rgb(p[6],.34),1.5);
    c.restore();
  }
  // 水鏡。遠くの小さな波は密に、手前の波は大きく刻む。
  function water(c,p,moonX){
    const film=sheet(W,H-lake);
    for(let y=0;y<H-lake;y++){
      const amount=1+y*.064;
      const u=amount*spread(2), v=floor(lake-2-y*.9+spread(amount*.56));
      film.drawImage(c.canvas,0,v,W,1,-40+u,y,W+80,1);
    }
    c.drawImage(film.canvas,0,lake);
    const t=c.createLinearGradient(0,lake,0,H);
    t.addColorStop(0,rgb(p[3],.24)); t.addColorStop(.29,rgb(p[2],.43)); t.addColorStop(1,rgb(p[10],.96));
    c.fillStyle=t; c.fillRect(0,lake,W,H-lake);
    for(let j=0;j<1740;j++){
      const y=pow(rand(),2)*230;
      c.fillStyle=rgb(j<715?p[8]:p[10],.04+rand()*.18);
      c.fillRect(rand()*W,lake+y,(.19+y/76)*rand()*24,rand()+.25);
    }
    c.save(); c.globalCompositeOperation='lighter';
    beam(c,moonX,lake+24,132,243,p[8],.17);
    for(let j=0;j<458;j++){
      const y=rand()*207;
      c.fillStyle=rgb(p[9],rand()*.44);
      c.fillRect(moonX+spread(42+y*.65)*rand(),lake+y,rand()*18,.71+rand()*.59);
    }
    c.restore();
  }
  function* panorama(stage,play) {
    const p=nights[stage], c=sheet(W,H,true), dots=[];
    const moonX=[1210,507,1396,1048,1210][stage], moonY=stage===4?333:218;
    seed=196381+stage*1877;
    yield* heavens(c,p,stage,play);
    yield;
    const shine=yield* ribbons(p,stage,play);
    yield;
    stars(c,p,dots);
    if(stage===3) corona(c,p,moonX,moonY);
    yield;
    moon(c,p,moonX,moonY,play?72:112,stage===3,play);
    yield* alps(c,p,stage,true);
    if(stage===1) skyIsles(c,p);
    if(stage===2) frost(c,p);
    fog(c,p,453,.25);
    yield* alps(c,p,stage,false);
    fog(c,p,500,.25);
    forest(c,p,0,stage);
    fog(c,p,540,.25);
    forest(c,p,1,stage);
    fog(c,p,601,.28);
    yield;
    citadel(c,p,stage);
    fog(c,p,610,.14);
    forest(c,p,2,stage);
    fog(c,p,660,.19);
    yield;
    water(c,p,moonX);
    forest(c,p,3,stage);
    if(play){
      c.fillStyle=rgb(p[0],.32);
      c.fillRect(0,0,W,H);
    }
    return {stage,play,canvas:c.canvas,shine,dots,moonX};
  }
  // 地形は章ごとに固定。次の夜の計算は前の夜の空き時間に少しずつ行う。
  // 別の章をロードした時には準備中のものを破棄。同時に2つの乱数列を進めない。
  let scene, title, pending, next;
  function prepare(stage) {
    const job=pending={ stage, generator:panorama(stage,stage<4) };
    function work(budget) {
      if(pending!==job) return;
      const end=performance.now()+min(4,budget?budget.timeRemaining():4);
      do {
        const result=job.generator.next();
        if(result.done){
          pending=null;
          next=result.value;
          return;
        }
      } while(performance.now()<end);
      if(window.requestIdleCallback) window.requestIdleCallback(work);
      else setTimeout(work,24);
    }
    setTimeout(work,115);
  }
  function change(stage,play) {
    if(!play&&stage===0&&title) scene=title;
    else if(next&&next.stage===stage&&next.play===play) scene=next;
    else {
      const generator=pending&&pending.stage===stage&&play===(stage<4)?
        pending.generator:panorama(stage,play);
      let r;
      do r=generator.next(); while(!r.done);
      scene=r.value;
    }
    pending=next=null;
    if(!play&&stage===0) title=scene;
    if(stage<4) prepare(play?stage+1:stage);
  }
  function draw(c,t,act,mode) {
    const stage=mode==='end'?4:act, play=mode==='play';
    if(!scene||scene.stage!==stage||scene.play!==play) change(stage,play);
    c.save();
    c.drawImage(scene.canvas,0,0);
    c.globalCompositeOperation='lighter';
    c.globalAlpha=.88+.1*cos(t*.49);
    c.drawImage(scene.shine,-42+21*sin(t*.21),-27+14*cos(t*.34),W+84,582);
    let i=0;
    for(const [x,y,s,col] of scene.dots){
      i++;
      const intensity=.5+.5*sin(t*(1.35+i%6*.36)+i*17);
      if(intensity<.39) continue;
      c.globalAlpha=(play?.4:.96)*intensity**4;
      glint(c,x,y,s,col);
    }
    c.fillStyle='#b0e7ff';
    for(let j=0;j<93;j++){
      const f=sin(j*93.14+t*(1.61+.27*(j%5)));
      if(f<.4) continue;
      const y=lake+5+(j*57.674)%168;
      const x=scene.moonX+cos(j*37.2)*(29+(y-lake)*.41)+7*f;
      c.globalAlpha=(play?.28:.55)*f*f*f;
      c.fillRect(x,y,4+f*(j%13),1.28);
    }
    if(stage===2){
      c.globalAlpha=.42;
      for(let j=0;j<116;j++){
        const y=(557*j+t*(22+j%17))%734;
        const x=(437*j+35*sin(.68*t+j)-t*13)%W;
        const s=1+(j%3)*.58;
        c.fillRect((x+W)%W,y,s,s);
      }
    }
    if(!play) {
      // 流星の尾は出現直後よりも飛び去る瞬間に長くなる。
      const v=t%6.3;
      if(v<1.45){
        const x=973+292*sin(floor(t/6.3)*4.3)-533*v, y=12+173*v;
        const length=192*min(1,v*4);
        const g=c.createLinearGradient(x,y,x+length+.01,y-length*.325);
        c.globalAlpha=sin(PI*v/1.45)*.82;
        g.addColorStop(0,'#fffcec'); g.addColorStop(1,'#89faff00');
        line(c,x,y,x+length,y-length*.325,g,1.65);
        beam(c,x,y,16,11,nights[stage][9],.57);
        glint(c,x,y,4,'#ffffff');
      }
    }
    c.restore();
  }
  window.Vista={draw};
})();
