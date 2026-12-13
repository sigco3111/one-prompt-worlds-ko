// 箱庭の切り絵。一つの平面図を薄く切り分け、標高順に重ねて投影する。
(() => {
  'use strict';

  const TAU = Math.PI * 2, tilt = .74, rise = Math.sqrt(1 - tilt * tilt);
  const models = new Map();
  const dark = '#192330', ink = '#121d23', wood = '#64352a', red = '#be3622';
  const cream = '#fff4ce', gold = '#ffcc4d', bark = '#3b2820';
  const tiles = ['#121e2b','#26384a','#375065','#5b7b8d','#a9bcc4'];
  const green = ['#123135','#1a5550','#1c7565','#41a581','#a7dfa3'];
  const amber = ['#6a3318','#b65b16','#e19424','#ffc747','#fff3ae'];
  const clay = ['#57271d','#963526','#c85026','#e27c3e','#ffd385'];
  const straw = ['#583722','#916231','#b7803d','#dfb05b','#ffe298'];
  const plaster = ['#8e8976','#c3bfac','#fcf5dd','#fffee8'];
  const lacquer = ['#591821','#912020','#df3c1c','#ff6521'];
  const timber = ['#2e1a14','#603125','#995131','#da8b51'];
  const gilt = ['#9c4516','#da8219','#ffce46','#fff4a0'];
  const ebony = ['#14151c','#272330','#3e3630','#665744'];
  const grass = ['#274530','#43612f','#87a243','#bbbe58'];
  const stone = ['#3d4445','#656862','#979782','#b6b395'];
  const pale = ['#736a5a','#aaa191','#ddd6bd','#f1e8cf'];

  function surface(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }
  function box(c, x, y, w, d, col) {
    c.fillStyle = col;
    c.fillRect(x - w / 2, y - d / 2, w, d);
  }
  function disk(c, x, y, w, d, col) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, w, d, 0, 0, TAU);
    c.fill();
  }
  function path(c, col, ...pts) {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i+1]);
    c.closePath();
    c.fill();
  }
  function noise(i) {
    let a = Math.imul(i | 0, 0x875fc1b1);
    a = Math.imul(a ^ (a >>> 15), 0x85ebca6b);
    return ((a ^ (a >>> 13)) >>> 0) / 4294967296;
  }

  function model(kind) {
    let seed = 519;
    const rnd = () => noise(++seed);
    const shapes = [], flags = [];
    const small = ['farm','market','camp','port'].includes(kind);
    const unit = small ? 86 : 128;
    const facing = -.73;

    // 半径を持つ断面群を登録。上層ほど小さくなるので空いた部分を詰める。
    function add(x, y, z, h, rx, ry, paint) {
      shapes.push({x, y, z, top: z+h, rx, ry, paint});
    }
    function slab(x,y,z,w,d,h,col,light,shade) {
      add(x,y,z,h,w/2,d/2,(c,t) => {
        box(c,x,y,w,d,col);
        if (light) box(c,x-w/2+.5,y,1,d,light);
        if (shade) {
          box(c,x+w/2-.5,y,1,d,shade);
          box(c,x,y-d/2+.5,w,1,shade);
        }
      });
    }
    function mound(x,y,z,w,d,ht,shades,cut=0) {
      const specks = Array.from({length: Math.ceil(w*d/14)}, () => {
        const a = rnd()*TAU, r = Math.sqrt(rnd());
        return [x+Math.cos(a)*w/2*r,y+Math.sin(a)*d/2*r,rnd()*1.6+.6,rnd()];
      });
      add(x,y,z,ht,w/2,d/2,(c,t) => {
        const rw = w/2 - cut*t, rd = d/2 - cut*t;
        disk(c,x,y,rw,rd,shades[t/ht > .33 ? 2 : 0]);
        for(const [u,v,r,q] of specks) {
          if (t/ht < .33) disk(c,u,v,r,r*.8,shades[0]);
          else disk(c,u,v,r*1.5,r*.9,shades[q > .73 ? 3 : q > .52 ? 1 : 2]);
        }
      });
    }
    function base(w,d) {
      mound(0,0,0,w,d,2,grass,.4);
      for(let i=0;i<24;i++) {
        const a=i*TAU/24, u=w*.475*Math.cos(a), v=d*.46*Math.sin(a);
        mound(u,v,0,6+rnd()*6,4+rnd()*7,1+rnd()*2,grass);
      }
    }
    function shadow(x,y,z,w,d) {
      add(x,y,z,.9,w/2,d/2,c => {
        disk(c,x,y,w*.5,d*.5,'#0e171c55');
        disk(c,x,y,w*.43,d*.43,'#0a151957');
      });
    }
    function tree(x,y,z=1,h=16,pine=false) {
      shadow(x+h*.12,y-h*.06,z+.9,h*.97,h*.71);
      slab(x,y,z,2.5,2.5,h*.69,bark,'#905732');
      const pal = pine ? ['#11342a','#1a5237','#387640','#6aa64b','#add763'] :
                         ['#1d4625','#3f7828','#69972a','#96c037','#d6e35f'];
      const clumps = [];
      for(let i=0;i<10;i++) {
        const a=i*2.4;
        const l=(i/10)*.27*h;
        clumps.push([Math.cos(a)*l,Math.sin(a)*l,h*(.85-i*.042),h*(.14 + rnd()*.08)]);
      }
      add(x,y,z,h*1.13,h/2,h/2,(c,t)=>{
        for(let [u,v,k,r] of clumps){
          const f=(t-k)/r;
          if(Math.abs(f)>1) continue;
          const w = pine ? r*(1-f)*.76 : r*Math.sqrt(1-f*f);
          const b = Math.max(0,Math.min(3,Math.floor(1.65+f*1.49+(-u+v)/h)));
          disk(c,x+u,y+v,w,w,pal[b]);
          disk(c,x+u-w*.34,y+v+w*.17,w*.63,w*.61,pal[b+1]);
        }
      });
    }

    // 石垣の目地。角石は大きく、上に行くほど勾配を立てる。
    function footing(x,y,z,w,d,h,taper=3,stones=stone) {
      add(x,y,z,h,w/2,d/2,(c,t)=>{
        const edge=taper*(1-(1-t/h)**1.8);
        const a=w/2-edge,b=d/2-edge;
        const row=Math.floor(t/2.8), top=t>=h-1;
        box(c,x,y,2*a,2*b,top ? stones[2] : stones[0]);
        if(t % 2.8 < .52) return;
        for(const side of [-1,1]){
          const off=(row%2)*2.8;
          for(let u=-a-off;u<a;u+=5.7) {
            const f=noise(Math.ceil(u+a+row*41)+623);
            const left = Math.max(-a,u), right = Math.min(a,u+5.1);
            if(right>left) box(c,x+(left+right)/2,y+side*(b-.55),right-left,1.1,stones[1+(f>.58)+(side===1?1:0)]);
          }
          for(let v=-b-off;v<b;v+=5.7) {
            const f=noise(Math.ceil(v+b+row*43));
            const l=Math.max(-b,v), r=Math.min(b,v+5.1);
            if(r>l) box(c,x+side*(a-.55),y+(l+r)/2,1.1,r-l,stones[1+(f>.6)+(side===-1?1:0)]);
          }
        }
      });
    }

    function wall(x,y,z,w,d,h,pal,posts,style='window') {
      const beam = posts || pal[0];
      add(x,y,z,h,w/2+1,d/2+1,(c,t)=>{
        const f=t/h;
        const trim = f<.13 || f>.8;
        box(c,x,y,w,d,trim ? beam : pal[2]);
        if(!trim){
          box(c,x+w/2-.5,y,1,d,pal[1]);
          box(c,x,y-d/2+.5,w,1,pal[1]);
        }
        for(const side of [-1,1]){
          for(let axis=0;axis<2;axis++) {
            const len=axis?d:w, dist=side*(axis?w:d)/2;
            const count = Math.max(1,Math.round(len/(style==='door'?8:5.7)));
            const gap = len/count;
            const rect = (u,b,col) => axis ? box(c,x+dist,y+u,1.4,b,col) : box(c,x+u,y+dist,b,1.4,col);
            for(let i=0;i<count;i++){
              const u=-len/2+(i+.5)*gap;
              if(style!=='blind' && f>(style==='door'?.1:.37) && f<.74) {
                rect(u,gap*.49,ink);
                if(gap>5) rect(u,.54,style==='door'?gold:'#837568');
              }
              if(posts) rect(u-gap/2,1,posts);
            }
            if(posts) rect(len/2,1,posts);
          }
        }
        if(f>.68 && f<.78 && posts) box(c,x,y,w+1,d+1,posts);
        if(f>.91) box(c,x,y,w+2,d+2,ink);
      });
    }

    // 瓦の斜面、棟と四隅の反り。軒の端は高い層に残して曲線を作る。
    function roof(x,y,z,w,d,h,pal=tiles,ridge=.38,curve=1,trim=false) {
      const [eave,shade,mid,lit,rim] = pal;
      const east=w*.5,north=d*.5, spine=east*ridge;
      const metal=trim ? gold : rim;
      add(x,y,z,h+2.4,east+2,north+2,(c,t)=>{
        const f=Math.max(0,Math.min(1,(t-1.2)/(h-1.2)));
        const q=f**.78;
        const a=east-(east-spine)*q,b=north*(1-q);
        const g=curve*(1-q)**2;
        const u=a-g,v=Math.max(.35,b-g);
        if(t<1.3){
          box(c,x,y,w-3,d-3,t<.6?eave:shade);
          box(c,x,y+north-.95,w*.65,1,metal);
          box(c,x,y-north+.95,w*.65,1,metal);
          box(c,x-east+.95,y,1,d*.65,metal);
          box(c,x+east-.95,y,1,d*.65,metal);
          return;
        }
        if(t>=h) {
          const l=2*spine+3;
          box(c,x,y,l,2.7,t>h+1.6?metal:eave);
          for(const side of [-1,1]) box(c,x+side*l*.5,y,2.4,3.3,metal);
          return;
        }
        // 四面の明度差と、軒へ延びる細い瓦の筋
        const line=t%2.8<.68;
        box(c,x,y,u*2,v*2,line?shade:mid);
        path(c,shade,x-u,y-v,x+u,y-v,x+spine,y,x-spine,y);
        path(c,line ? mid : lit,x-u,y-v,x-u,y+v,x-spine,y);
        path(c,eave,x+u,y-v,x+spine,y,x+u,y+v);
        for(let i=-Math.floor(u/2);i<=u/2;i++){
          box(c,x+i*2,y+v-.52,.6,1.25,lit);
          box(c,x+i*2,y-v+.52,.58,1.25,mid);
        }
        for(let i=-Math.floor(v/2);i<=v/2;i++) {
          box(c,x-u+.52,y+i*2,1.2,.59,rim);
          box(c,x+u-.52,y+i*2,1.2,.59,mid);
        }
        for(const side of [-1,1])for(const end of [-1,1]) {
          const bend=1+g*1.15;
          box(c,x+side*(u+g*.34),y+end*(v+g*.34),bend,bend,eave);
          box(c,x+side*(u+g*.55),y+end*(v+g*.55),bend*.71,bend*.71,metal);
          // 隅棟は両端へゆるく反らせる
          const lift=1.2+curve*1.53;
          if(t<=lift) {
            const part=Math.sqrt((t-1.2)/(lift-1.2));
            const dx=east*.36*(1-part);
            const dy=north*.36*(1-part);
            const tip=part*part*1.45-1;
            const edgeX=x+side*(east+tip),edgeY=y+end*(north+tip);
            box(c,edgeX-side*(dx/2+.6),edgeY-end,dx+1.8,2.4,shade);
            box(c,edgeX-side,edgeY-end*(dy/2+.6),2.4,dy+1.8,shade);
            box(c,edgeX-side*(dx/2),edgeY,dx+1,1,metal);
            box(c,edgeX,edgeY-end*(dy/2),1,dy+1,metal);
            box(c,edgeX,edgeY,1.7,1.7,metal);
          }
        }
      });
    }
    function gables(x,y,z,w,d,h,span,accent=cream) {
      add(x,y,z,h,span/2+2,d/2+2,(c,t)=>{
        const f=t/h,s=span*(1-f)*.5,v=d/2-1.7*f;
        for(const side of [-1,1]) {
          const b=y+side*v, depth=v-d*.11;
          box(c,x,b-side*depth/2,s*2+1,depth,tiles[2]);
          box(c,x,b,s*2+1,2.2,accent);
          if(f>.18 && f<.49) box(c,x,b,span*.22,2.5,dark);
          for (const k of [-1,1]) {
            box(c,x+k*(s+1),b-side*depth/2,3,depth+3.6,k>0?ink:tiles[3]);
            box(c,x+k*(s+1),b,3,3.6,ink);
            box(c,x+k*(s+1),b+side*1.6,1.4,1.3,'#f7e4a9');
          }
        }
      });
    }
    function hall(x,y,z,w,d,h,pal,roofPal,ht,posts,ridge=.4) {
      wall(x,y,z,w,d,h,pal,posts);
      roof(x,y,z+h-.6,w+6,d+6,ht,roofPal,ridge,1.1,pal===lacquer);
    }
    function fence(x,y,z,w,d,h,pal,hat=tiles) {
      const long=w>d;
      add(x,y,z,h,w/2+.6,d/2+.6,(c,t)=>{
        const f=t/h;
        const col=f<.25?pal[0]:f<.76?pal[2]:f<.91?hat[0]:hat[3];
        const e=f>.76 && f<.91 ? 1 :0;
        box(c,x,y,w+e,d+e,col);
        if(f>.47 && f<.67) {
          for(let i=-(long?w:d)/2+2;i<(long?w:d)/2;i+=4.4) {
            box(c,x+(long?i:0),y+(long?0:i),long?1.3:w,long?d:1.3,ink);
          }
        }
      });
    }
    function stairs(x,y,z,w,d,h) {
      add(x,y,z,h,w/2+1,d/2,(c,t)=>{
        const f = Math.floor(t/1.35)*1.35/h;
        const span=d*(1-f);
        box(c,x,y-d*f/2,w,span, t%1.35<.68 ? stone[1]:pale[2]);
        for(const side of [-1,1]) box(c,x+side*w*.49,y-d*f/2,1.8,span,pale[3]);
      });
    }
    function gate(x,y,z,w=20,paint=plaster,top=tiles) {
      for(const side of [-1,1]) slab(x+side*(w/2-2),y,z,5,8,9,paint[1],paint[2],paint[0]);
      slab(x,y,z,w-7,5,8,bark);
      for(const side of [-1,1]) slab(x+side*4,y,z,1.4,7,9,paint===plaster?wood:red);
      hall(x,y,z+8,w,10,6,paint,top,6,paint===plaster?null:wood,.53);
    }
    function fort() {
      // 前線の小城。背面の土塁に木造の櫓を構え、手前の街道を長屋が囲む。
      base(121,99);
      footing(0,-8,2,84,61,10,6,['#484234','#7f7051','#a28e63','#b7a26c']);
      footing(-5,-14,12,47,35,9,4);
      for(const s of [-1,1]){
        fence(s*35,-8,12,3,49,8,timber,straw);
        fence(s*23,15,12,25,3,9,timber,straw);
        hall(s*30,12,12,14,10,11,timber,tiles,7,wood,.43);
        hall(s*30,12,26,10,8,8,plaster,tiles,5,wood,.41);
        hall(s*20,29,2,17,10,9,timber,s===1?straw:tiles,8,wood,.57);
        hall(s*15,40,2,11,7,6,plaster,straw,6,wood,.61);
        hall(s*38,27,2,11,8,9,timber,tiles,7,wood,.54);
        tree(s*48,-9,1,21,true);
        tree(s*42,-23,1,22,true);
        tree(s*37,-29,1,15,false);
        tree(s*30,35,1,13,false);
        tree(s*30,2,12,14,true);
        flags.push([s*44,9,2,43]);
      }
      fence(0,-31,12,72,3,7,timber,straw);
      stairs(0,21,1,12,15,11);
      gate(0,14,12,19,timber);
      hall(23,-13,12,13,21,12,plaster,tiles,8,wood,.19);
      hall(-5,-13,21,37,25,13,timber,tiles,10,wood,.54);
      hall(-5,-13,39,25,18,12,plaster,tiles,9,wood,.51);
      gables(-5,-13,52,25,24,6,11);
      slab(-5,-13,57,17,2,2,tiles[3]);
    }
    function castle(special) {
      base(124,97);
      footing(0,-2,2,90,76,11,5);
      footing(0,-6,13,60,51,12,4);
      for (const side of [-1,1]){
        fence(side*39,-2,13,3,67,7,plaster);
        fence(side*25,30,13,28,3,7,plaster);
        for(const end of [-1,1]) {
          const x=side*36,y=end*29-2;
          footing(x,y,10,18,18,5,1.3);
          hall(x,y,15,14,12,8,plaster,tiles,6,null,.45);
          if(end===-1 || special) hall(x,y,25,10,9,6,plaster,tiles,6,null,.4);
        }
        hall(side*33,-1,13,9,26,8,plaster,tiles,7,null,.21);
        flags.push([side*49,10,2,42]);
        for (const v of [-23,24]) {
          tree(side*48,v,1,16+rnd()*6,true);
          tree(side*53,v*.7,1,14+rnd()*4,false);
        }
        for(const v of [-1,1]) {
          tree(side*19,v*39,1,12+rnd()*4,true);
          tree(side*26,v*39,1,10+rnd()*5,false);
          tree(side*35,v*38,1,17+rnd()*4,true);
        }
      }
      fence(0,-34,13,80,3,7,plaster);
      stairs(0,37,1,14,20,12);
      gate(0,29,13,23);
      // 天守。安土だけは黒・朱・金の別々の階を持つ。
      const layers=special ? [
        [50,40,13,ebony,tiles],[41,33,12,plaster,tiles],
        [33,26,12,ebony,tiles],[25,21,12,lacquer,tiles],[17,15,11,gilt,amber]
      ] : [[46,38,14,plaster,tiles],[35,29,12,plaster,tiles],[24,20,11,plaster,tiles],[15,13,9,plaster,tiles]];
      let z=25;
      for(let i=0;i<layers.length;i++) {
        const [w,d,h,pal,r] = layers[i],last=i===layers.length-1;
        const b=pal===ebony?timber[2]:pal===lacquer?gold:pal===gilt?wood:null;
        if(i===0) footing(0,-5,z,w+4,d+4,2,.6);
        wall(0,-5,z+1,w,d,h,pal,b);
        if(i===layers.length-2 && special) {
          slab(0,-5,z+2,w+4,d+4,1.7,gold);
          for(const k of [-1,1]){
            slab(0,-5+k*(d*.5+1),z+4,w+4,1.5,1.2,red);
            slab(k*(w*.5+1),-5,z+4,1.5,d+4,1.2,red);
          }
        }
        roof(0,-5,z+h,w+10,d+10,last?11:10,r,last?.47:.21,special?2:1.6,special && (i===2 || last));
        if(i===0 || i===2 || last) gables(0,-5,z+h+2,w,d+9,last?6:8,last?10:w*.42,pal===ebony?gold:cream);
        if(last){
          for(const k of [-1,1]) {
            slab(k*(w+10)*.24,-5,z+h+11,1.7,2,4,gold);
            slab(k*(w+10)*.28,-5,z+h+14,1.5,2,2.4,'#fff4b0');
          }
        }
        z+=h+4;
      }
    }

    function palace(joseon,capital) {
      const color=capital ? amber : joseon ? tiles : green;
      const eaves=capital ? amber : joseon ? green : tiles;
      const edge=joseon ? plaster : lacquer;
      base(124,97);
      footing(0,0,2,96,74,9,3,pale);
      footing(0,-10,11,64,43,9,3,pale);
      slab(0,-10,20,58,38,1,cream);
      stairs(0,14,11,26,17,10);
      stairs(0,37,2,15,20,9);
      for(const side of [-1,1]) {
        fence(side*44,0,11,4,66,10,edge,color);
        fence(side*28,32,11,33,4,10,edge,color);
        for(const end of [-1,1]) {
          const x=side*41,y=end*27;
          hall(x,y,11,13,11,9,lacquer,color,7,wood,.27);
          if(capital) hall(x,y,22,9,9,5,lacquer,color,6,red,.14);
        }
        hall(side*38,-3,11,11,26,9,edge,eaves,6,red,.21);
        flags.push([side*51,8,2,39]);
        tree(side*52,-13,1,22,true);
        tree(side*51,-23,1,15,false);
        tree(side*32,36,1,19,true);
        tree(side*24,39,1,15,true);
        tree(side*15,41,1,12,false);
        tree(side*15,-38,1,22,true);
      }
      fence(0,-32,11,88,4,8,edge,color);
      gate(0,31,11,24,lacquer,color);
      wall(0,-10,21,49,29,16,lacquer,gold,'door');
      for(const side of [-1,1]) {
        for(let i=-3;i<=3;i++) slab(i*8,-10+side*16,21,2.4,2.4,16,red,'#ff7435',wood);
        slab(0,-10+side*16,35,54,2.5,2,green[2]);
      }
      roof(0,-10,37,65,43,14,color,.51,3,true);
      wall(0,-10,44,40,24,13,capital ? gilt : lacquer,wood,'window');
      slab(0,-10,54,45,28,2,green[2]);
      roof(0,-10,56,56,38,17,color,.58,3.5,true);
      for(const s of [-1,1]) slab(s*17,-10,73,2,2,5,gold);
      if(capital) {
        for(const s of [-1,1]) {
          for(let i=0;i<5;i++) {
            slab(s*(27-i*1.3),16-i*.94,11,2,2,4,gold);
            slab(s*13,8+i*3,21-i*2,2,2,4,cream);
          }
        }
        hall(0,31,26,16,8,7,lacquer,amber,7,wood,.46);
      }
    }
    function shuri() {
      base(123,95);
      for(let i=0;i<9;i++) {
        const a=i*.68+.32, x=Math.sin(a)*50,y=Math.cos(a)*37;
        tree(x,y,1,15+rnd()*8,i%3===2);
      }
      footing(0,0,1,93,64,14,5,pale);
      footing(0,-8,15,62,39,8,3,pale);
      for(const s of [-1,1]) {
        flags.push([s*48,7,2,39]);
        hall(s*34,1,15,13,38,11,lacquer,clay,7,cream,.17);
        hall(s*23,20,15,18,10,10,plaster,clay,6,red,.45);
        tree(s*27,32,1,18,false);
        tree(s*16,37,1,12,true);
      }
      stairs(0,32,2,14,21,13);
      gate(0,21,15,19,lacquer,clay);
      stairs(0,12,15,17,11,8);
      wall(0,-9,23,48,26,17,lacquer,gold,'door');
      slab(0,-9,37,51,28,2,red);
      roof(0,-9,39,60,36,12,clay,.53,2,true);
      wall(0,-9,44,36,21,13,lacquer,wood,'window');
      slab(0,-9,55,40,24,2,gold);
      roof(0,-9,57,52,36,16,clay,.52,2,true);
      gables(0,-9,59,36,35,9,15,gold);
      for(const s of [-1,1])slab(15*s,-9,73,2,2,6,cream);
    }
    function roundTent(x,y,z,w,h,pal) {
      shadow(x+1,y,z+.5,w*1.26,w*1.26);
      add(x,y,z,h,w*.5,w*.5,(c,t)=>{
        const f=t/h;
        const top=f>.49;
        const a=w*.5*(top ? 1.1-(f-.5)*1.79 : 1);
        const shade=f<.08 || f>.42&&f<.55 || f>.81&&f<.88;
        const shades=shade?pal:plaster;
        disk(c,x,y,a,a,shades[1]);
        disk(c,x-.14*a,y+.13*a,.87*a,.87*a,shades[2]);
        for(let i=0;i<12;i++) {
          const u=Math.sin(i*TAU/12)*a, v=Math.cos(i*TAU/12)*a;
          disk(c,x+u,y+v,.5,.5,shade ? gold : shades[1]);
        }
        if(f>.92) disk(c,x,y,a,a,wood);
      });
      slab(x,y+w*.5,z,w*.24,3,h*.39,wood,gold,pal[2]);
      slab(x,y+w*.5+1,z,w*.16,2,h*.32,dark);
      slab(x,y,z+h,w*.19,w*.19,1.3,ink);
    }
    function yurt() {
      base(118,92);
      for(const side of [-1,1]){
        roundTent(35*side,-14,2,24,21,green);
        roundTent(32*side,16,2,21,18,lacquer);
        flags.push([side*51,0,2,38]);
        tree(side*45,-21,1,16,true);
        tree(side*46,-9,1,11,false);
        fence(side*21,34,2,23,2,6,timber,straw);
      }
      roundTent(0,-6,2,47,44,lacquer);
      slab(0,-6,46,1.4,1.4,17,dark);
      slab(0,-6,62,2.3,2.3,2.6,gold);
      for(let i=0;i<7;i++) {
        slab(-i*1.6,-6,60-i*.6,1.9,1.9,1.6,gold);
        slab(-i*1.6,-6,53-i*.6,1.9,1.9,7.2,red);
      }
    }
    function south() {
      base(120,98);
      footing(0,-1,2,88,69,10,3,pale);
      stairs(0,35,1,20,21,11);
      function spire(x,y,z,w,h) {
        add(x,y,z,h,w*.5,w*.5,(c,t)=>{
          const f=t/h, b=Math.max(.04,(1-f)**2.2);
          const ring=t%3.5<1.3||f<.1||f>.35&&f<.42;
          const a=w*(b+.08)*.45*(ring?1.15:1);
          disk(c,x,y,a,a,amber[ring?0:1]);
          disk(c,x-.14*a,y+.12*a,a*.85,a*.85,amber[ring?2:3]);
          disk(c,x-.4*a,y+.35*a,a*.4,a*.4,amber[4]);
        });
      }
      for(const s of [-1,1]){
        tree(s*45,-17,1,23,true);
        tree(s*44,-23,1,16,false);
        tree(s*37,23,1,19,false);
        tree(s*34,29,1,12,true);
        tree(s*28,36,1,18,true);
        flags.push([s*47,7,2,41]);
        hall(s*33,-7,12,11,26,12,plaster,clay,12,gold,.38);
        spire(s*29,-23,12,17,39);
        spire(s*27,21,12,16,31);
      }
      hall(0,-6,12,40,27,17,plaster,clay,14,red,.53);
      roof(0,-6,36,41,28,14,green,.45,3,true);
      roof(0,-6,43,32,24,15,clay,.32,3,true);
      spire(0,-6,53,15,32);
      hall(0,17,12,23,14,12,lacquer,amber,12,gold,.26);
      gables(0,17,26,22,20,8,16,red);
    }
    function farm() {
      base(80,69);
      for(const s of [-1,1])for(const e of [-1,1]) {
        const x=s*16,y=e*13;
        const p=e===s ? amber : ['#455526','#627a22','#87a733','#bfcf42','#e2e960'];
        slab(x,y,2,31,25,2.2,straw[2],straw[4],wood);
        slab(x,y,4,28,22,1.4,p[1]);
        for(let i=-3;i<=3;i++) {
          slab(x+i*3.8,y,5,2.8,21,1.9,p[3],p[4],p[2]);
        }
      }
      wall(-15,-11,6,23,19,12,plaster,wood,'door');
      roof(-15,-11,18,28,24,14,straw,.52,.8);
      tree(-30,3,1,18,false);
      tree(-26,-22,1,21,true);
      tree(28,20,1,14,false);
      for(const s of [-1,1]){
        slab(23+s*4,-13,6,7,8,6,straw[3],straw[4],straw[1]);
        slab(23+s*4,-13,12,1,8,1,wood);
      }
    }
    function market() {
      base(80,68);
      hall(-12,-9,2,28,22,14,plaster,tiles,11,wood,.38);
      hall(-12,-9,22,21,16,10,timber,tiles,10,gold,.42);
      hall(17,-6,2,22,18,13,lacquer,clay,9,wood,.39);
      for(let j=-1;j<=1;j++) {
        const x=j*19;
        slab(x,14,2,16,10,6,timber[2],wood,wood);
        for(const side of [-1,1]) slab(x+side*7,17,8,1.2,1.2,6,wood);
        for(let i=-2;i<=2;i++) {
          const col=i%2===0?[red,green[2],amber[2]][j+1]:cream;
          const x1=x+i*3.5;
          slab(x1,12,15,3.5,10,2,col);
          slab(x1,17,13.5,3.5,3,2,col);
          slab(x1,18,12,3.5,2,2,col);
          if(i%2===0)slab(x1,16,8,3,4,2,j===1?grass[3]:j===0?red:gold);
        }
      }
      for(const s of [-1,1])for(let i=0;i<3;i++){
        slab(s*(16+i*4),22,2,3.7,4,5,straw[2],straw[4],wood);
        slab(s*(16+i*4),22,5,4,4.1,1,wood);
      }
      tree(29,3,1,15,false);
      tree(-30,-4,1,18,true);
    }
    function camp() {
      base(81,70);
      for(const s of [-1,1]){
        wall(s*14,-7,2,22,25,10,timber,ink,'door');
        roof(s*14,-7,12,26,32,14,tiles,.64,.5);
        for(let i=0;i<5;i++) {
          slab(s*(9+i*5),16,2,3,3,10,wood,timber[3],bark);
          slab(s*(9+i*5),16,12,2.5,2.5,3,straw[3]);
        }
        slab(s*19,18,7,23,2,2,wood);
        flags.push([s*24,19,2,38]);
      }
      gate(0,16,2,16);
      tree(-29,3,1,16,true);
      tree(29,-7,1,15,false);
    }
    function port() {
      mound(0,0,0,80,64,2,['#113949','#17627b','#267c88','#69c1bb']);
      for(let i=0;i<18;i++) slab(-25+i*3,-16,2,2.7,11,3,timber[3],timber[2],wood);
      hall(-12,-15,5,19,12,8,plaster,tiles,8,wood,.52);
      for(let i=0;i<4;i++) slab(5+i*5,-15,5,4.5,7,5,straw[2],gold,wood);
      add(0,7,2,12,35,10,(c,t)=>{
        const q=t/12;
        disk(c,0,7,26+q*9,6+q*4,ink);
        disk(c,0,7,25+q*9,5+q*4,t>10?straw[3]:t%4<1?straw[2]:wood);
      });
      for(const s of [-1,1]) {
        const x=12*s,h=s===-1?40:31;
        slab(x,7,14,2,2,h,bark);
        add(x,7,18,h-8,11,5,(c,t)=>{
          const f=t/(h-8);
          const y=7+Math.sin(f*Math.PI)*4;
          const col=t%6<1?straw[2]:cream;
          box(c,x,y,21,2,col);
          box(c,x-9,y,2,2,red);
        });
        slab(x+3,7,h+10,8,1.5,4,red);
      }
      hall(-21,7,13,10,10,6,timber,tiles,5,null,.41);
    }

    switch(kind) {
      case 'azuchi': case 'castle': castle(kind==='azuchi'); break;
      case 'fort': fort(); break;
      case 'palace': case 'korea': case 'capital': palace(kind==='korea',kind==='capital'); break;
      case 'shuri': shuri(); break;
      case 'yurt': yurt(); break;
      case 'south': south(); break;
      case 'farm': farm(); break;
      case 'market': market(); break;
      case 'camp': camp(); break;
      case 'port': port(); break;
      default: throw new Error("알 수 없는 건물: " + kind);
    }
    const samples = 2, dz=.68;
    const layers = [];
    let sx=0, sy=0, row=0;
    const high = Math.max(...shapes.map(a=>a.top));
    for(let z=.31;z<=high;z+=dz) {
      const active=shapes.filter(o=>o.z<=z && z<o.top);
      if(!active.length) continue;
      const a=Math.ceil(Math.max(...active.map(o=>Math.abs(o.x)+o.rx))*samples)+3;
      const b=Math.ceil(Math.max(...active.map(o=>Math.abs(o.y)+o.ry))*samples)+3;
      if(sx+a*2>2048){sy+=row;row=0;sx=0;}
      layers.push({z,sx,sy,a,b,active});
      sx+=2*a; row=Math.max(row,b*2);
    }
    const atlas=surface(2048,sy+row);
    const g=atlas.getContext('2d');
    for(const s of layers){
      g.setTransform(samples,0,0,samples,s.sx+s.a,s.sy+s.b);
      for(const o of s.active)o.paint(g,s.z-o.z);
      delete s.active;
    }
    return {atlas,layers,samples,unit,facing,high,flags,frames:new Map()};
  }

  function frame(m,angle) {
    const cache=m.frames;
    if(cache.has(angle)) return cache.get(angle);
    const size=m.samples, extent=Math.ceil(m.unit*.59*size);
    const front=Math.ceil(extent*tilt), top=Math.ceil((m.high*rise+m.unit*.24)*size);
    const sprite=surface(2*extent,top+front);
    const c=sprite.getContext('2d');
    const co=Math.cos(angle), si=Math.sin(angle);
    // 島状の足元と同じ向きの接地影。描画時に毎回拡大しないよう像に焼き込む。
    c.setTransform(co,si*tilt,-si,co*tilt,extent+m.unit*size*.012,top+m.unit*size*.015);
    c.scale(m.unit*size*.58,m.unit*size*.49);
    const shade=c.createRadialGradient(0,0,.35,0,0,1);
    shade.addColorStop(0,'#071623bf');
    shade.addColorStop(.62,'#07162379');
    shade.addColorStop(1,'#07162300');
    disk(c,0,0,1,1,shade);
    for(const l of m.layers) {
      c.setTransform(co,si*tilt,-si,co*tilt,extent,top-l.z*size*rise);
      c.drawImage(m.atlas,l.sx,l.sy,l.a*2,l.b*2,-l.a,-l.b,l.a*2,l.b*2);
    }
    const f={sprite,extent,top};
    cache.set(angle,f);
    if(cache.size>6)cache.delete(cache.keys().next().value);
    return f;
  }
  function banner(c,x,y,z,h,col,growth) {
    const b=y*tilt-z*rise,t=b-h*rise;
    c.save();
    c.translate(x,b);
    c.scale(growth,growth);
    c.translate(0,-b);
    box(c,0,(b+t)/2,2,b-t,ink);
    box(c,.3,(b+t)/2,.6,b-t,cream);
    disk(c,0,t,1.45,1.45,gold);
    c.translate(-5.3,0);
    box(c,5,t+1.8,13,1.4,ink);
    path(c,ink,.45,t+2,11,t+1.5,10,t+13,11,t+23,.45,t+22);
    path(c,col,1.25,t+2.5,10,t+2.5,9,t+13,10,t+22,1.25,t+21);
    box(c,5.5,t+4,8.4,.8,cream);
    box(c,5.5,t+18.7,8,.8,cream);
    path(c,cream,5.4,t+6.8,9,t+11,5.4,t+15.2,2,t+11);
    path(c,col,5.4,t+9,7,t+11,5.4,t+13,3.9,t+11);
    c.restore();
  }
  function draw(c,kind,x,y,width,angle=0,color='#bd3a2f') {
    if(!(width>0))return;
    let m=models.get(kind);
    if(!m){m=model(kind);models.set(kind,m);}
    const r=angle+m.facing;
    const f=frame(m,r), k=width/m.unit;
    c.save();
    c.translate(x,y);
    c.scale(k,k);
    c.imageSmoothingEnabled=true;
    c.imageSmoothingQuality='medium';
    const co=Math.cos(r),si=Math.sin(r);
    const posts=m.flags.map(([u,v,z,h])=>[co*u-si*v,si*u+co*v,z,h]);
    const growth=Math.min(1.33,Math.max(1,1.5-width/260));
    for(const [a,b,z,h] of posts)if(b<0)banner(c,a,b,z,h,color,growth);
    c.drawImage(f.sprite,-f.extent/m.samples,-f.top/m.samples,f.sprite.width/m.samples,f.sprite.height/m.samples);
    for(const [a,b,z,h] of posts)if(b>=0)banner(c,a,b,z,h,color,growth);
    c.restore();
  }
  window.Mini={draw};
})();
