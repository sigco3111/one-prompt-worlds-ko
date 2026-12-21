'use strict';
// 地形と空はすべて整数のドットで描く。岩壁は一度だけ彫り、動く草木を重ねる。
const Land=(()=>{
  const {X,Y,plots,at,paths,slope}=Town;
  let c,seed=1;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const r=n=>Math.floor(n*rnd()), pick=a=>a[r(a.length)],sin=Math.sin,cos=Math.cos,round=Math.round;
  function set(ctx){c=ctx;c.imageSmoothingEnabled=false}
  function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
  function line(x,y,a,b,col,size=1){
    let d=Math.max(Math.abs(a-x),Math.abs(b-y),1);
    for(let i=0;i<=d;i++)box(x+(a-x)*i/d,y+(b-y)*i/d,size,size,col);
  }
  function oval(x,y,w,h,col){
    for(let i=-h;i<=h;i++){let k=round(w*Math.sqrt(1-i*i/((h+.25)**2)));box(x-k,y+i,2*k+1,1,col)}
  }
  function mix(a,b,f){
    let n=parseInt(a.slice(1),16),m=parseInt(b.slice(1),16);
    return 'rgb('+[16,8,0].map(i=>round(((n>>i)&255)*(1-f)+((m>>i)&255)*f)).join(',')+')';
  }
  function glow(x,y,size,col,f=1){
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=f;
    let g=c.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');box(x-size,y-size,2*size,2*size,g);c.restore();
  }
  function star(x,y,col,l=2){box(x-l,y,2*l+1,1,col);box(x,y-l,1,2*l+1,col)}
  function make(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
  function castle(x,y,h,cl,hi){
    for(let i=0;i<9;i++){
      let a=x+i*5,b=y-r(h*.72)-h*.22,w=3+r(6);
      box(a,b,w,y-b+4,cl);box(a,b,2,y-b,hi);
      for(let j=0;j<11;j++)box(a+w/2-j*w/19,b+j-11,1+j*w/10,1,cl);
      box(a+w/2,b-15,1,6,cl);box(a+w/2,b-15,4,2,cl);
      for(let j=b+3;j<y-2;j+=5)box(a+1,j,1,2,cl)
    }
  }
  let skyCache={};
  function clouds(id){
    let a=make(268,106),q=c;set(a.getContext('2d'));
    seed=id*45+111;
    let lobes=[];
    for(let i=0;i<48;i++){
      let x=25+r(212),h=(1-Math.abs(x-126)/115)*(22+r(55)),w=6+r(24);
      lobes.push([x,92-h*.63,w,3+round(h*.44*rnd())])
    }
    for(let i=0;i<7;i++){
      let x=47+i*27,h=10+r(20);
      lobes.push([x,82-h*.74,17+r(21),h])
    }
    for(let [dy,col] of [[-3,'#fffbdc'],[1,'#fff3d5'],[10,'#ffdebf'],[19,'#dacbd1'],[24,'#b8c9db']]){
      for(let [x,y,w,h] of lobes)oval(x+dy*.48,y+dy,w,h,col);
    }
    for(let i=0;i<42;i++)box(r(230),74+r(22),r(36),1+r(2),pick(['#fffad5','#ffe5c9','#ffe5c9']));
    c.clearRect(0,96,268,10);c=q;return a;
  }
  const cloudBank=[];
  function sky(w,h,camX,camY,t,night,dusk,seaY,title){
    const blend=(a,b,d=a)=>mix(mixHex(a,d,dusk),b,night);
    let hz=round(Math.min(seaY-22,h*(title?.74:.63)+camY*.11+24));
    const hash=[w,h,hz,round(night*40),round(dusk*40)].join();
    if(skyCache.key!==hash){
      const a=make(w,h),q=c;set(a.getContext('2d'));
      let g=c.createLinearGradient(0,0,0,hz);
      g.addColorStop(0,blend('#2378c4','#141637','#715895'));
      g.addColorStop(.43,blend('#54bce1','#253468','#e87874'));
      g.addColorStop(.78,blend('#9de1e7','#505484','#ffab69'));
      g.addColorStop(1,blend('#ffebbc','#997188','#ffe19b'));
      box(0,0,w,h,g);c=q;skyCache={a,key:hash}
    }
    c.drawImage(skyCache.a,0,0);seed=1284;
    if(night>.1){
      for(let i=0;i<w*.42;i++){
        let x=r(w),y=r(hz);c.globalAlpha=night*(.65+.33*sin(t*2+i));
        if(i%11)box(x,y,1,1,'#f9e6aa');else star(x,y,'#fffbd6',1)
      }
      c.globalAlpha=1;
    }
    const sunX=round(w*(title?.525:.29)-camX*.044),sunY=round(hz*(.36+.41*dusk));
    glow(sunX,sunY,64,'#ffb354',night?.26:.52);
    oval(sunX,sunY,night>.6?11:16,night>.6?11:16,'#fffdd9');
    if(night>.6)oval(sunX+4,sunY-4,10,10,'#2a3765');
    for(let layer=0;layer<2;layer++){
      c.globalAlpha=(1-night*.92)*(layer?.95:.62);
      for(let i=-2;i<7;i++){
        const a=cloudBank[(i+2)%5]??=clouds(i+2);
        const span=layer?338:249;
        let x=round(i*span-((t*(layer?1.3:.6)+camX*(layer?.11:.06))%span)+ (layer?12:86));
        let y=hz-114-(i%2?12:36)+(layer?35:0);
        c.drawImage(a,x,y,layer?290:206,layer?102:78)
      }
    }
    c.globalAlpha=1;
    // 遠くの岬と古城、かすみ
    for(let i=0;i<3;i++){
      const col=[blend('#91bfd0','#454b7a','#e39d8b'),blend('#639cb6','#303862','#ae7a84'),blend('#387599','#242951','#805778')][i];
      const hi=[blend('#b1d4d7','#5b5880','#ffcc97'),blend('#8cbdc8','#44436c','#d19c89'),blend('#679fab','#393962','#a37079')][i];
      const dx=round(camX*(.09+i*.058));
      seed=i+102;
      let last=0;
      for(let x=0;x<w;x++){
        let a=x+dx+i*123;
        let z=(25+13*sin(a*.021)+9*sin(a*.058)+6*sin(a*.13)+r(3)+16*(sin(a*.012)+1))*(1-i*.21);
        let k=round(z*(.6+.4*cos(a*.042)))-i*5;
        if(i===2)k+=round(36*Math.max(0,sin(a*.026))**6);
        if(k<=0)continue;
        box(x,hz-k,1,k,col);
        if(k>last)box(x,hz-k,1,r(5)+1,hi);
        if(i&&r(7)===2&&k>9){let f=r(6);box(x,hz-k-f,1,f,col)}
        last=k;
      }
      if(i===1)castle(round(w*.116-dx),hz-12,32,col,hi);
      if(i===0)castle(round(w*.73-dx),hz-12,56,col,hi);
      for(let j=0;j<14;j++)box(r(w),hz-1-r(6),4+r(32),1,hi)
    }
    let g=c.createLinearGradient(0,hz,0,h);
    g.addColorStop(0,blend('#66cfd2','#383f71','#ef9d7e'));g.addColorStop(.22,blend('#288ebb','#253263','#b16a80'));g.addColorStop(1,blend('#124777','#141e43','#46385c'));box(0,hz,w,h,g);
    seed=37;
    let glitter=blend('#fff9c9','#d1caff','#fff290'),wave=blend('#94eee6','#54558f','#ffb478');
    for(let i=0;i<w*.83;i++){
      let x=(r(w)+sin(t*.55+i)*5+w)%w,y=hz+Math.floor((h+10-hz)*rnd()**1.5);
      let a=Math.abs(x-sunX)<(y-hz)*.44+13;
      box(x,y,1+r(11),1,a?glitter:wave);
      if(a&&sin(t*3+i*5)>.75)star(x,y,glitter,1)
    }
    if(title||seaY<h+200){
      for(let i=0;i<3;i++){
        let x=round((w*1.04+(i*.36+.1)*w-camX*.23-t*(i+1)*.55)%(w*1.1))-18,y=hz+7+i*7;
        box(x-6,y,12,1,'#323e61');box(x-5,y+1,9,1,'#43567a');box(x,y-13,1,13,'#425176');
        for(let j=1;j<12;j++)box(x-j*.46,y-13+j,j*.46,1,glitter);
        for(let j=0;j<9;j++)box(x+2,y-10+j,j*.47,1,wave);
      }
    }
    for(let i=0;i<8;i++){
      let x=(w+60+(i*23+(i>=4?155:0))+t*6-camX*.13)%(w+60)-30,y=hz*(.31+.12*sin(i+i*.8)) + sin(i+t*.64)*5;
      let k=Math.round(2*sin(i+t*3)),col=night>.5?'#9094b1':'#365175';
      line(x-4,y-k,x,y,col);line(x,y,x+4,y-k,col);box(x-1,y,2,2,col)
    }
  }
  function mixHex(a,b,f){return '#'+mix(a,b,f).match(/\d+/g).map(n=>(+n).toString(16).padStart(2,'0')).join('')}
  const dark='#202033';
  function tuft(x,y,s,light){
    const pal=light?['#274455','#326355','#559348','#8cba40','#c8db4c','#f1e878']:['#18263d','#224158','#276466','#38866d','#68b35b','#a2cc4f'];
    for(let i=0;i<8;i++){
      let a=x+r(s*2)-s,b=y-r(s*.69),z=2+r(s*.55);
      oval(a,b,z,z,pal[0]);oval(a,b-1,z-1,z-1,pal[2]);oval(a-1,b-z*.37,z-2,round(z*.52),pal[3]);
      for(let j=0;j<z;j++)box(a+r(z*2)-z,b-r(z),1+r(3),1+r(2),pal[2+r(4)]);
    }
  }
  function vine(x,y,l,light){
    let a=x;
    for(let i=0;i<l;i++){
      if(!r(4))a+=r(3)-1;
      box(a,y+i,1,1,'#265151');
      if(i%3===0){let d=r(2)?-1:1;box(a+(d<0?-3:1),y+i,3,2,light?pick(['#69a644','#9dc246','#4f9248']):pick(['#366b59','#317971','#22545b']));box(a+d,y+i+2,1,1,'#335e4a')}
    }
  }
  function stone(x,y,w,h,pal){
    let sl=r(5),sr=r(5),base=pal[1+r(2)];
    for(let j=0;j<h;j++){
      let left=Math.max(0,sl-j, j-h+sr),right=Math.max(0,sr-j,j-h+sl);
      let a=x+left,b=w-left-right;
      if(b<1)continue;
      box(a,y+j,b,1,j===0?pal[4]:j===h-1?pal[0]:base);
      box(a,y+j,1+(j<h/2?2:0),1,pal[3]);
      if(j>h*.55)box(a+b-1-(j%3===0?1:0),y+j,2,1,pal[0]);
      if(j>0&&j<h/3&&b>6)box(a+2,y+j,r(b/2),1,pal[3]);
    }
    for(let i=0;i<w*.13;i++)box(x+3+r(w-7),y+r(h),r(4),r(3),pick(pal))
  }
  const rocks=[
    ['#19192e','#24223a','#2b2941','#35314c','#40384d'],
    ['#231f33','#403348','#443b52','#594558','#775664'],
    ['#32253b','#654851','#805758','#a56b5c','#d6916d'],
    ['#543944','#935854','#b57258','#d58a63','#f9bd78']
  ];
  function shelf(a,b,j){
    const x=a*116,y=-j*98,w=(b-a+1)*116;
    let leftBelow=j&&plots[j-1].some(([l,k])=>l<=a&&k>=a);
    let rightBelow=j&&plots[j-1].some(([l,k])=>l<=b&&k>=b);
    // 色の違う岩をずらしながら重ねる
    box(x+6,y+2,w-12,106,dark);
    for(let py=0;py<106;){
      let h=10+r(15);
      for(let px=0;px<w;){
        let z=Math.min(w-px,18+r(34));
        let k=px<16?3:px<55||px+z>w-24?2:px<95||px+z>w-48||r(5)===1?1:0;
        if(z>5)stone(x+px-r(3),y+py,z,h,rocks[k]);
        px+=z;
      }
      py+=h-1;
    }
    if(!leftBelow&&j)for(let i=0;i<7;i++)stone(x+r(12),y+88+r(18),17+r(18),15+r(18),rocks[2]);
    if(!rightBelow&&j)for(let i=0;i<6;i++)stone(x+w-r(40),y+91+r(17),16+r(18),14+r(20),rocks[1]);
    for(let col=a;col<=b;col++){
      let u=col*116;
      if(j&&plots[j-1].some(([l,k])=>l<=col&&k>=col)){
        // 坑道の奥行きと支保工
        let v=u+58;
        oval(v,y+78,46,50,'#242135');box(u+12,y+77,93,21,'#242135');
        oval(v,y+78,43,47,'#18192f');box(u+15,y+76,86,22,'#18192f');
        for(let i=0;i<22;i++){
          let a=r(73),b=r(39)+49;
          box(u+22+a,y+b,r(12),r(9),pick(['#20203a','#21203a','#191931']))
        }
        for(let side of [-1,1]){
          let a=v+side*43;
          box(a-3,y+56,7,45,'#302034');box(a-1,y+57,3,41,'#523240');box(a-1,y+57,1,40,'#7f4e45');
          line(a-1,y+68,v+side*23,y+39,'#392639',4);line(a,y+68,v+side*23,y+39,'#704349',1);
          for(let f of [62,88]){box(a-3,y+f,7,4,dark);box(a-3,y+f,7,1,'#625565')}
        }
        box(v-30,y+36,61,4,'#3e2938');box(v-30,y+36,61,1,'#7f4a47');
        for(let f=0;f<9;f++){let a=v-32+r(65),b=y+72+r(26);box(a,b,3,2,'#60415f');box(a,b,1,1,'#ee9871')}
      }
    }
    for(let i=0;i<w/8;i++)vine(x+r(w),y+4,r(21)+4,i%3===0);
    for(let i=0;i<9;i++)vine(x+r(19)-7,y+r(20),24+r(40),true);
    for(let k=0;k<2;k++)tuft((k?x+w:x)+r(7),y+6,10,!k);
    box(x-4,y,w+8,6,'#49303d');box(x-5,y,w+10,3,'#b47a4c');
    box(x-5,y-1,w+10,2,'#e6b566');
    for(let i=0;i<w;i+=2){
      let h=r(4)+2;
      box(x+i-5,y+4,r(9),h,pick(['#39674b','#4d8242','#597b39']));
      box(x+i-5,y+3,r(10),r(5),pick(['#93b842','#c9ce4a','#afc440']));
      if(!r(3))box(x+i,y-1,r(6),1,'#f9d684');
    }
    for(let i=0;i<w/10;i++){let a=x+r(w);box(a,y-1-r(3),1,4,'#82ac48');if(!r(4))box(a,y-4,2,2,pick(['#ffe9bc','#ff996e','#f7d240']))}
  }
  let land,shade,trees=[];
  function init(){
    let q=c;
    land=make(1740,961);set(land.getContext('2d'));c.translate(104,782);seed=834;
    // 谷越しに見える岩柱と、えぐれた橋の下のアーチ。
    for(const [x,w,y] of [[497,54,-332],[570,72,-263],[689,150,-337],[853,73,-408],[945,62,-260],[1055,84,-192],[1169,106,-273]]){
      for(let v=y;v<34;v+=16){
        const dx=round(6*sin(v*.035));box(x+dx,v,w,17,'#1d2138');
        for(let a=0;a<w;a+=23)stone(x+dx+a,v,23,16,rocks[a?0:1]);
        if(!r(4))vine(x+dx+r(w),v,24,false)
      }
    }
    for(let j=6;j>=0;j--)for(const [a,b] of plots[j])shelf(a,b,j);
    shade=make(1740,961);set(shade.getContext('2d'));c.drawImage(land,0,0);
    c.globalCompositeOperation='source-in';box(0,0,1740,961,'#101334');
    for(let k=0;k<16;k++){
      const a=make(114,90);trees.push(a);set(a.getContext('2d'));
      for(let j=0;j<7;j++)tuft(9+r(96),85,3+r(5),!!r(3));
      const x=20+r(72);
      if(k>9){
        for(let j=0;j<3;j++){
          let a=r(87)+13,z=11+r(23)+j*6;
          box(a-1,86-z,3,z,'#593735');
          for(let i=0;i<3;i++){
            let u=round(z*.59)-i*2;
            for(let b=0;b<u;b++){
              let w=round((b+2)*.34);
              box(a-w,83-z*.74+b-i*9,w*2+1,2,'#204451');
              box(a-w,83-z*.74+b-i*9,w+1+r(3),1,i%2?'#438652':'#579745');
              if(!r(3))box(a-w,83-z*.74+b-i*9,r(5)+1,1,'#c8d553')
            }
          }
        }
      }else if(k%4!==0){
        let l=20+r(29);
        box(x-2,85-l,5,l+3,'#312a3b');box(x-1,85-l,2,l+1,'#995d42');
        for(let j=0;j<5;j++){
          const dx=r(19)-9;
          line(x,78-l*.35,x+dx,80-l-j,'#443038',2);
          tuft(x+dx,84-l+r(14),6+r(9),j>2)
        }
        tuft(x-2,84-l-3,10,true)
      }
      for(let j=0;j<18;j++){
        let x=r(102)+4,y=78+r(8);
        box(x,y,1,86-y,'#548347');box(x-1,y-2,3,2,pick(['#ffc14b','#fff6dc','#ff7672','#8ac9ff']));
        box(x,y-2,1,1,'#fffab5')
      }
    }
    c=q;
  }
  function terrain(t,n){
    if(!land)init();
    c.drawImage(land,-104,-782);
    if(n>.01){c.globalAlpha=n*.52;c.drawImage(shade,-104,-782);c.globalAlpha=1}
  }
  function garden(i,x,y,t,n){
    c.globalAlpha=1-n*.45;
    const row=i>>5,idx=(i*13+row*5)%16;
    if(row>=1&&row<=3&&plots[row+1].some(([a,b])=>x>a*116&&x<(b+1)*116)&&i%3){
      // 暗い坑道には樹木の代わりに青い水晶と木箱。
      const j=(i*23)%58-29;
      for(let a=-44;a<49;a+=8){
        let h=round(3+sin(a*i)*3);
        box(x+a,y-h,7,h,'#346457');box(x+a,y-h,5,2,'#7aae5b')
      }
      for(let k=0;k<7;k++){
        let a=x+j+k*5-13,h=9+round(Math.abs(cos(k+i))*16),d=sin(k)*.2;
        for(let v=0;v<h;v++){
          let w=Math.min(v+1,5);box(a-d*v,y-h+v,w,1,'#397a98');box(a-d*v,y-h+v,w*.49,1,'#6bc7ce')
        }
        line(a+1,y-h+1,a-d*h,y-3,'#a6e6d4')
      }
      glow(x+j+2,y-15,32,'#39b9f0',.27);if(sin(t+i)>.25)star(x+j+7,y-21,'#ffeede',2);
      for(let k=0;k<2;k++){
        let u=x-j-11+k*11;
        box(u,y-10,12,10,'#3c2636');box(u+1,y-9,10,8,'#8c513b');
        line(u+2,y-9,u+9,y-2,'#d2874f');box(u,y-10,11,1,'#dd9359')
      }
    }else c.drawImage(trees[idx],x-57,y-87);
    c.globalAlpha=1;
    for(let j=0;j<5;j++){
      let a=x-44+((i+j*17)%88)+sin(t+j)*5,b=y-17+sin(t*.54+j*5)*9;
      if(n>.5){box(a,b,1,1,'#fff599');if(j%2)glow(a,b,4,'#c3bc2b',.45)}
      else if(j<2){box(a,b,2,1+sin(8*t),'#ffe7a2');box(a-2,b-1,1,2,'#ffd875')}
    }
  }

  function lamp(x,y,n){
    box(x-3,y-5,7,7,dark);box(x-2,y-4,5,5,'#f79039');box(x-1,y-4,3,4,'#ffeb82');
    box(x,y-3,1,2,'#fffed5');box(x-2,y-6,5,1,'#aa6e50');
    glow(x,y-3,14,'#ed6722',.22+.56*n);
  }
  function road(id,t,n,cabin=null){
    const e=paths[id],x=X(e.a),y=Y(e.a),b=X(e.b),s=slope(e);
    const tan=n>.6?'#cd8c62':'#ffc978',pine='#974b35',ash='#613645';
    if(e.type==='bridge'){
      let prev=y;
      for(let i=x;i<b;i++){
        const z=Math.round(Math.sin((i-x)/(b-x)*Math.PI)*9)+y;
        box(i,z,1,6,i%6?ash:dark);box(i,z,1,2,i%6?tan:pine);
        box(i,z-12,1,2,ash);box(i,z-12,1,1,tan);
        if((i-x)%14===0){box(i,z-14,2,18,dark);box(i,z-14,1,13,pine);box(i,z-14,2,1,tan)}
        if((i-x)%58===0){lamp(i,z-10,n)}
        prev=z;
      }
    }else if(e.type==='lift'){
      for(let k of [-10,10]){
        box(x+k-1,y-198,3,199,dark);box(x+k,y-198,1,198,tan);
        box(x+k-2,y-202,5,9,ash);box(x+k-2,y-202,5,2,tan)
      }
      box(x-15,y-202,31,5,ash);box(x-15,y-202,31,1,tan);
      oval(x,y-202,7,7,dark);oval(x,y-202,5,5,pine);
      for(let j=0;j<6;j++)line(x,y-202,x+5*sin(t+j),y-202+5*cos(t+j),tan);
      let z=round(cabin??y-98-98*cos(t*.5));
      box(x-13,z-1,27,5,dark);box(x-13,z,27,2,tan);
      for(let k of [-12,10]){box(x+k,z-23,3,23,ash);box(x+k,z-23,1,23,tan)}
      box(x-13,z-24,27,4,pine);box(x-13,z-24,27,1,tan);lamp(x+11,z-20,n)
    }else{
      for(let j=0;j<16;j++){
        let a=round(x+s*(j*3-22)),u=y-6*(j+1);
        box(a-5,u+1,12,7,dark);box(a-5,u,12,5,pine);
        box(a-5,u,12,2,tan);box(a-4,u+3,8,1,ash);
        if(j%4===0){box(a-1,u-10,3,14,dark);box(a,u-10,1,14,tan)}
      }
      for(let j=0;j<93;j++){
        let a=x+s*round(j*.49-22);
        box(a-1,y-15-j,3,2,ash);box(a-1,y-15-j,1,2,tan);
      }
      for(let j of [-1,1]){
        let a=x+s*22*j,u=j>0?y-98:y;
        box(Math.min(a,x)-4,u,31,4,ash);box(Math.min(a,x)-4,u,31,1,tan);
        box(a-1,u-18,3,18,pine);lamp(a,u-13,n)
      }
    }
  }
  function garland(x,y,b,u,t,n){
    let d=b-x;
    for(let i=0;i<d;i++){
      const a=x+i,z=y+(u-y)*i/d+sin(i/d*Math.PI)*14;
      box(a,z,1,1,'#372640');
      if(i%11===6){
        if(n>.5)lamp(a,z+6,n);
        else{
          let col=['#fb7054','#ffcc50','#4fbfba','#fff2b7'][Math.floor(i/11)%4];
          for(let j=0;j<7;j++)box(a-3+j/2+sin(t+i)*j*.22,z+1+j,7-j,1,col)
        }
      }
    }
  }
  function falls(x,y,h,t,n){
    c.save();c.globalAlpha=.77;
    for(let i=0;i<19;i++)box(x+i,y,1,h,i<5?'#b3efdc':i<10?'#63ccda':'#3187a8');
    for(let i=0;i<36;i++){
      const z=(i*34.3+t*71)%h;
      box(x+(i*7%18),y+z,1,Math.min(h-z,4+i%14),'#c9fff5');
      if(i%3===0)oval(x+9+round(sin(i+t)*12),y+h-2-i%4,5,3,'#d5f9ec')
    }
    if(n>0){c.globalAlpha=n*.5;box(x,y,19,h,'#282f6b')}
    c.restore()
  }
  function port(t,n){
    for(let j=0;j<2;j++){
      let x=j?1508:0,d=j?1:-1;
      for(let k=0;k<4;k++){
        box(x+k*22*d-3,-7,6,44,'#402535');box(x+k*22*d-2,-6,2,42,'#a66247');
        box(x+k*22*d-3,-7,6,2,'#ecb373')
      }
      box(x+(j?0:-71),0,72,5,'#553342');box(x+(j?0:-71),0,72,2,'#d8995a');
      lamp(x+d*65,-5,n);
      boat(x+100*d,31,t,n)
    }
  }
  function boat(x,y,t,n){
    y=round(y+sin(t*2)*1.5);
    let cl=n>.6?'#c49278':'#fff0ba';
    box(x-1,y-53,2,49,'#552d36');box(x,y-53,12,4,'#ee5940');box(x+1,y-53,5,1,'#ffb954');
    for(let i=0;i<35;i++){
      box(x-2-i*.61,y-46+i,i*.61,1,i>31?'#c07654':cl);
      box(x+1,y-46+i,i*.52,1,i%15<4?'#e06344':cl);
    }
    for(let i=0;i<8;i++)box(x-28+i,y-8+i,56-2*i,1,i===1?'#eca34c':i>5?'#211d35':'#593141');
    for(let j=-2;j<=2;j++){box(x+11*j-2,y-7,5,5,dark);box(x+11*j-1,y-6,3,3,'#efad56')}
    lamp(x-22,y-8,n)
  }
  function water(x0,w,t,n){
    const col=mix('#148ab1','#232e61',n),foam=mix('#96f2e5','#8a97c6',n);
    box(x0,32,w,680,col);
    seed=421;
    for(let i=0;i<400;i++){
      let x=r(1900)-160+sin(i+t*.6)*3,y=32+r(119);
      if(x>x0-18&&x<x0+w)box(x,y,r(16)+1,1,i%3?foam:'#306493')
    }
    for(let x=-100;x<1590;x+=3){
      if(x<x0-3||x>x0+w)continue;
      let y=32+round(sin(x*.12+t)*2+sin(t+x*.45));
      box(x,y,4,6,col);box(x,y,4,1+r(2),foam)
    }
  }
  return {set,sky,terrain,shelf,tuft,road,lamp,port,water,garden,garland,glow,box,oval,line,star,falls,mix,boat};
})();
