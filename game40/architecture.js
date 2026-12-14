// リーヴェの建物。原点は敷地の中心。輪郭も含めて一列ごとに描く。
(() => {
  'use strict';
  let ctx, night, lastColor;
  const R = Math.round, F = Math.floor, A = Math.abs;
  const ink = '#422b3c', wood = '#743c32', oak = '#b86b3d', pine = '#e29a52';
  const ivory = '#fff4cf', sun = '#ffe5a9', shade = '#e1ac82', clay = '#bd795f';
  const brass = '#e59534', gold = '#ffce50', light = '#fff8af';
  const plum = '#692f4e', scarlet = '#e03945', coral = '#ff9360';
  const darkLeaf = '#235450', leaf = '#42994b', lime = '#aede4a';
  const stone = '#c5b5b0', white = '#fff8e3', gray = '#91798a', slate = '#5a475f';
  // 瓦一枚の内、軒下の影から艶まで
  const red = ['#792b41','#aa3040','#d74134','#ed5031','#ff7b3e','#ffbb62'];
  const blue = ['#2b3460','#344483','#3e60a9','#4e82cb','#71b7e6','#a8f3ff'];
  const teal = ['#243d55','#195565','#1b787e','#239590','#53cab1','#acf0bd'];
  const berry = ['#612851','#992e63','#c53c70','#df5982','#ff89a2','#ffcc9a'];
  const iris = ['#482961','#583a85','#7650ad','#9862ca','#c091ea','#ffd2ef'];
  const amber = ['#7c3b33','#b15a2b','#d68125','#eda133','#ffcc50','#fff594'];
  function box(x,y,w,h,c) {
    if(lastColor!==c) ctx.fillStyle = lastColor = c;
    ctx.fillRect(R(x),R(y),w,h);
  }
  function dot(x,y,c) { box(x,y,1,1,c); }
  function line(x,y,u,v,c,h=1,w=1) {
    const n = Math.max(A(u-x),A(v-y),1);
    for(let i=0;i<=n;i++) box(x+(u-x)*i/n,y+(v-y)*i/n,w,h,c);
  }
  function oval(x,y,rx,ry,c) {
    for(let j=-ry;j<=ry;j++) {
      const r = F((rx+.3)*Math.sqrt(1-(j/(ry+.3))**2));
      box(x-r,y+j,2*r+1,1,c);
    }
  }
  function tri(x,y,u,v,a,b,c) {
    for(let i=Math.min(x,u,a);i<=Math.max(x,u,a);i++) {
      const edges=[];
      function cut(x1,y1,x2,y2) {
        if(x1!==x2&&(i-x1)*(i-x2)<=0) edges.push(R(y1+(y2-y1)*(i-x1)/(x2-x1)));
      }
      cut(x,y,u,v); cut(u,v,a,b); cut(a,b,x,y);
      const top=Math.min(...edges), bottom=Math.max(...edges);
      box(i,top,1,bottom-top+1,c);
    }
  }
  function tint(a,b) {
    let c='#';
    for(let i=1;i<7;i+=2) {
      const from=parseInt(a.slice(i,i+2),16), to=parseInt(b.slice(i,i+2),16);
      c+=R(from+(to-from)*night).toString(16).padStart(2,'0');
    }
    return c;
  }
  function glint(x,y,c=gold) {
    box(x-2,y,5,1,c); box(x,y-3,1,7,c); box(x-1,y-1,3,3,c);
    box(x-1,y,3,1,light); box(x,y-1,1,3,light); dot(x,y,white);
  }
  function flag(x,y,f=1,p=red) {
    box(x,y-12,1,13,ink); box(x-1,y-13,3,3,wood); dot(x,y-12,light);
    for(let i=1;i<=12;i++) {
      const h=R(5-i*.36), a=x+i*f, b=y-11+R(Math.sin(i*.43));
      box(a,b,1,h+2,p[0]); box(a,b,1,h,i<5?p[3]:p[2]);
      dot(a,b,p[5]);
    }
    box(x+3*f,y-9,1,3,gold);
  }
  function flowers(x,y,n=4,p=berry) {
    for(let i=-n;i<=n;i++) {
      const h=R(2+1.5*Math.sin(i*1.7+1.5)+Math.sqrt(n*n-i*i)*.48);
      box(x+i,y-h,1,h+1,darkLeaf);
      if(h>1) box(x+i,y-h,1,h-1,i%3?leaf:lime);
      if(i%2===0) {
        box(x+i,y-h,2,2,i%4?p[2]:p[3]); dot(x+i,y-h,p[5]);
      }
    }
  }
  function vines(x,y,d) {
    for(let i=0;i<d;i++) {
      const a=x+R(Math.sin(i*.74)*1.4);
      box(a-1,y+i,i%4?4:3,2,darkLeaf);
      box(a-2,y+i,i%3?3:5,1,leaf);
      box(a-(i%3?2:1),y+i,i%2?1:2,1,lime);
      if(i%6===0) dot(a+1,y+i,white);
    }
  }
  function barrel(x,y) {
    oval(x,y-3,3,4,ink); box(x-2,y-6,5,6,oak);
    box(x-2,y-6,2,6,pine); box(x+1,y-5,2,5,wood);
    for(const j of [-5,-2]) {
      box(x-3,y+j,7,1,slate); box(x-2,y+j,2,1,stone);
    }
    oval(x,y-7,3,1,wood); box(x-2,y-7,4,1,pine);
  }
  function chimney(x,y,h=13) {
    const top = y-h;
    box(x-3,top,7,h+1,ink); box(x-2,top,3,h,clay); box(x+1,top,2,h,'#92504c');
    for(let i=3;i<h;i+=3) {
      box(x-2,top+i,5,1,wood);
      box(x-2+(i%2),top+i+1,2,1,sun);
    }
    box(x-4,top-2,9,5,ink); box(x-3,top-1,4,3,oak);
    box(x+1,top-1,3,3,wood); box(x-3,top-1,7,1,sun);
    box(x-2,top-2,4,1,plum);
  }
  // 沿道に向いた面。s が -1 なら左、+1 なら右へ広がる。
  function band(x,y,s,w,h,c) {
    for(let i=0;i<=w;i++) box(x+s*i,y-R(i/2),1,h,c);
  }
  function wall(x,y,s,w,h,masonry=false) {
    const lit=s<0, top=y-h;
    band(x,y-h,s,w,h+1,ink);
    band(x+s,top,s,w-2,h-1,masonry ? (lit?'#f3e6ce':'#b5a6ac') : lit?ivory:shade);
    band(x,top,s,w,4,masonry?(lit?stone:gray):lit?shade:'#b5725a');
    band(x,y-3,s,w,3,lit?stone:gray);
    for(let i=1;i<w-1;i+=5) {
      const a=x+s*i,b=y-R(i/2);
      box(a,b-2,1,2,lit?gray:slate);
      if(i%2) box(a+(s<0?-2:1),b-3,2,1,lit?ivory:stone);
      if(masonry) {
        for(let j=8+(i*3)%5;j<h-3;j+=9) {
          if((j*i)%5<3) box(a+(s<0?-2:1),b-j,3,2,lit?stone:gray);
          dot(a,b-j-1,lit?white:ivory);
        }
      }
    }
    if(masonry) return;
    band(x,y-5,s,w,2,wood);
    band(x,top,s,w,2,ink);
    for(const i of [w,0]) {
      const X=x+i*s,Y=y-R(i/2)-h;
      box(X-1,Y,3,h-1,ink); box(X-1,Y,2,h-2,lit?oak:wood);
      if(h>7) box(X-1,Y+3,1,h-7,lit?pine:oak);
    }
    for(const i of [0,w-5]) {
      line(x+i*s,top-R(i/2)+(i?1:7),x+(i+5)*s,top-R((i+5)/2)+(i?7:1),lit?oak:wood,2);
    }
  }
  function lintel(x,y,s,w) {
    band(x,y,s,w,4,ink); band(x,y+1,s,w,1,s<0?pine:oak);
    for(let i=1;i<w;i+=5) box(x+i*s,y-R(i/2)+3,2,2,wood);
  }
  function base(x,y,l,r,h,masonry=false) {
    wall(x,y,1,r,h,masonry); wall(x,y,-1,l,h,masonry);
    if(!masonry) box(x+1,y-h,1,h-1,ink);
  }
  function arch(x,y,r,h,c,s=0) {
    for(let i=-r;i<=r;i++) {
      const dy=R(i*s*.45), q=R(r-Math.sqrt(r*r-i*i));
      box(x+i,y-h+q-dy,1,h-q,c);
    }
  }
  function door(x,y,s,p=teal,h=14) {
    arch(x,y,5,h+2,ink,s);
    arch(x,y,4,h+1,s<0?oak:wood,s); arch(x,y,3,h,ink,s);
    arch(x,y-1,3,h-2,p[1],s);
    for(let i=-2;i<=2;i+=2) {
      const a=y-R(i*s*.45);
      box(x+i,a-h+4,1,h-6,p[3]); dot(x+i,a-h+4,p[5]);
    }
    oval(x,y-h+4,2,2,ink); oval(x,y-h+4,1,1,tint('#98ddde',light));
    dot(x+2,y-5-s,gold);
    if(s) {
      band(x-s*5,y+2,s,10,2,slate); band(x-s*5,y+2,s,10,1,stone);
    } else {
      box(x-5,y-1,11,2,slate); box(x-5,y-1,11,1,stone);
    }
  }
  function pane(x,y,s,h=8,w=3,planter=false) {
    arch(x,y,w,h,ink,s); arch(x,y-1,w-1,h-3,tint('#365170','#ff9226'),s);
    for(let i=-w+1;i<w;i++) {
      if(!i) continue;
      const b=y-R(i*s*.45)-2;
      box(x+i,b-h+6,1,h-5,tint(i<0?'#5396a9':'#40658c',gold));
      if(i%2) box(x+i,b-h+6,1,2,tint('#aee6dd',light));
    }
    box(x,y-h+1,1,h-1,ink);
    if(!s) {
      box(x-w,y-h+4,2*w+1,1,ink); box(x-w-1,y,2*w+3,2,wood);
      return;
    }
    band(x-s*w,y-h+R(w/2)+4,s,w*2,1,ink);
    band(x-s*(w+1),y+R(w/2),s,w*2+2,2,wood);
    if(planter) {
      band(x-s*(w+2),y+R(w/2)+1,s,w*2+3,2,oak);
      flowers(x,y+1,w+1,red);
    }
  }
  function rose(x,y,r,p) {
    oval(x,y,r+1,r+1,ink); oval(x,y,r,r,brass); oval(x,y,r-1,r-1,p[0]);
    const a=tint(p[3],gold), b=tint(p[5],light);
    for(let i=0;i<8;i++) {
      const c=i*Math.PI/4;
      line(x+Math.cos(c)*1.5,y+Math.sin(c)*1.5,x+Math.cos(c)*(r-1.5),y+Math.sin(c)*(r-1.5),i%2?a:b);
    }
    dot(x,y,white); dot(x-1,y-r,light);
  }
  // 切妻の梁。軒が張り出す分だけ瓦の面は手前にずれる。
  function gable(x,y,s,w,h,masonry=false) {
    const m=w/2, top=y-m/2-h;
    tri(x,y+1,x+s*w,y-m+1,x+s*m,top,masonry?(s<0?ivory:stone):s<0?sun:shade);
    band(x,y,s,w,2,masonry?gray:wood);
    if(masonry) return;
    for(let j=1;j<4;j++) {
      const u=R(j*w/4), v=R(h*(1-A(u-m)/m));
      box(x+u*s,y-u/2-v,2,v,wood);
    }
    line(x,y,x+s*m,top,ink,4); line(x+s*m,top,x+s*w,y-m,ink,4);
    band(x+s*3,y-6,s,w-6,2,wood);
  }
  // 斜面を棟から軒へと葺く。段ごとに継ぎ目をずらす。
  function roof(x,y,s,w,d,h,p) {
    const m=w/2+2, n=d+4, X=x+s*m,Y=R(y+2-m/2-h), rows=R((h+m)/6);
    line(x,y+2,x-s*n,y+2-n/2,ink,4);
    line(x,y+3,x-s*n,y+3-n/2,wood);
    line(X,Y,X-s*n,Y-n/2,ink,3);
    for(let j=rows-1;j>=0;j--) {
      const a=R(j*m/rows), b=R((j+1)*m/rows), v=R(j*(h+m/2)/rows), z=R((j+1)*(h+m/2)/rows);
      for(let i=0;i<=n;i++) {
        const u=(i+(j%2)*3), q=F(u/6)*11+j*29, k=s<0?1:0;
        const X0=X-s*(i+a), X1=X-s*(i+b), Y0=Y+v-R(i/2),Y1=Y+z-R(i/2);
        const color=p[u%6===0?1-k:2+(q%7<5?1:0)-k];
        line(X0,Y0,X1,Y1,color,2);
      }
      for(let i=0;i<=n;i++) {
        const k=s<0?1:0, u=(i+(j%2)*3)%6, X1=X-s*(i+b), Y1=Y+z-R(i/2);
        dot(X1,Y1+1,p[(i+2*j)%3===0?0:1-k]);
        dot(X1,Y1,p[u===0?2-k:4-k]);
        if((i+j)%4<2&&u===2) dot(X1,Y1,p[5-k]);
      }
    }
    line(X-s*n,Y-n/2,x-s*n,y+2-n/2,ink);
    // 破風の嵌め板と明るい棟瓦
    line(x-s,y+4,X,Y,ink,4); line(X,Y,x+s*(w+5),y+3-m,ink,4);
    line(x-s,y+4,X,Y,s<0?pine:oak,2); line(X,Y,x+s*(w+5),y+3-m,s<0?oak:wood,2);
    line(x-s,y+2,X,Y-1,p[0],2); line(X,Y-1,x+s*(w+5),y+1-m,p[0],2);
    line(x-s,y+2,X,Y-1,p[5]); line(X,Y-1,x+s*(w+5),y+1-m,p[3]);
    line(X,Y-2,X-s*n,Y-n/2-2,ink,3);
    line(X,Y-1,X-s*n,Y-n/2-1,p[3],2);
    line(X,Y-1,X-s*n,Y-n/2-1,p[5]);
    for(let i=0;i<n;i+=5) dot(X-i*s,Y-R(i/2),p[1]);
    box(X-1,Y-2,3,3,wood); dot(X,Y-2,light);
  }
  function dormer(x,y,s,p) {
    const a=x-s*5;
    base(a,y,s<0?10:7,s<0?7:10,5);
    gable(a,y-5,s,10,7);
    pane(x,y-3,s,7,2);
    roof(a,y-5,s,10,6,7,p);
  }
  function canopy(x,y,s,n,p,d=5) {
    const height=R(d*1.5);
    for(let i=n-1;i>=0;i--) {
      const u=x+i*s,v=y-R(i/2), stripe=F(i/4)%2, k=i%4;
      const a=stripe?p[3]:ivory, b=stripe?p[1]:clay;
      line(u,v,u-s*d,v+height,k===0?stripe?p[2]:sun:a,2);
      box(u-s*d,v+height+1,1,k===0?3:4,ink);
      box(u-s*d,v+height,1,k===0?3:4,b);
      box(u-s*d,v+height,1,2,stripe?p[4]:sun);
    }
    line(x,y,x+s*(n-1),y-R((n-1)/2),wood);
    line(x,y,x-s*d,y+height,wood);
  }
  function cottage(p) {
    base(1,11,24,22,21);
    box(-11,-15,2,16,wood); box(-12,-12,1,11,pine);
    for(const x of [-17,-6]) for(const i of [-4,4]) {
      const b=R((x+i)/2)+8;
      box(x+i-1,b-8,2,8,teal[0]); box(x+i-1,b-7,2,6,teal[3]); dot(x+i-1,b-6,teal[5]);
    }
    pane(-17,0,-1,10,3,true); pane(-6,5,-1,9,3,true);
    door(10,7,1,teal); pane(19,0,1,8,2);
    gable(1,-10,1,22,17); pane(12,-16,1,8,2,true);
    roof(1,-10,1,22,24,17,p);
    dormer(-10,-18,-1,p);
    chimney(-5,-35,10); vines(-22,-17,14);
    flowers(-20,2,4,red); flowers(-2,11,4,amber); flowers(22,3,4);
  }
  // 小さな店の看板と品物
  function loaf(x,y,r) {
    oval(x,y,r+1,4,ink); oval(x,y,r,3,'#d36a28'); oval(x-1,y-1,r-1,2,gold);
    for(let i=3-r;i<=r-2;i+=4) {
      line(x+i-1,y-3,x+i+1,y-1,wood); line(x+i-2,y-3,x+i,y-1,ivory);
    }
    box(x-r+1,y+1,2,1,brass); box(x+1,y+2,2,1,red[2]);
  }
  function sign(x,y,s) {
    line(x,y+6,x+s*8,y-3,ink); line(x,y,x+s*10,y-4,ink,2);
    box(x+s*10,y-5,1,3,gold);
    for(const a of [3,8]) box(x+a*s,y-R(a/2),1,7,ink);
    const a=x+s*6; oval(a,y+6,6,6,ink); oval(a,y+6,5,5,brass);
    oval(a,y+6,4,4,'#41315d'); box(a-2,y+1,3,1,light);
  }
  function breadbox(x,y) {
    for(let i=0;i<3;i++) {
      const u=x+(i-1)*3,v=y-4-i%2*2;
      line(u,v,u+i-1,v-5,wood,6,4);
      line(u+1,v,u+i,v-4,gold,5,2);
      for(let j=-4;j<=0;j+=2) dot(u+2+(i-1),v+j,oak);
    }
    oval(x+1,y-1,6,3,ink); box(x-4,y-3,11,2,pine); box(x-3,y-1,9,2,oak);
    box(x-4,y-3,6,1,gold);
    for(let i=-3;i<=5;i+=3) box(x+i,y-2,1,3,wood);
  }
  function balcony(x,y,s,w,roses) {
    band(x,y,s,w,4,ink); band(x,y+1,s,w,1,oak);
    for(let i=0;i<=w;i+=3) {
      box(x+i*s,y-R(i/2)-5,2,6,wood);
      box(x+i*s,y-R(i/2)-5,1,5,pine);
    }
    band(x,y-7,s,w,2,ink); band(x,y-7,s,w,1,oak);
    if(roses) {
      flowers(x+4*s,y-4,3); flowers(x+(w-4)*s,y-R(w/2),3,red);
    }
  }
  function bakery(p) {
    base(1,10,24,22,30);
    lintel(1,-9,-1,24); lintel(1,-9,1,22);
    pane(-6,-12,-1,8); pane(-16,-17,-1,8);
    pane(12,-14,1,8,4,true);
    door(12,5,1,red,13);
    gable(1,-20,1,22,14); rose(12,-29,3,red);
    roof(1,-20,1,22,24,14,p);
    chimney(-8,-42,14); chimney(-17,-35,9);
    // パン窯から続くガラス張りの売り場
    band(-2,-5,-1,20,11,ink);
    for(let i=0;i<3;i++) {
      const x=-5-i*6, y=-4-i*3;
      band(x+2,y,-1,4,8,tint('#864439','#ff7f26'));
      oval(x,y+4,2,2,brass); box(x-2,y+3,4,1,gold); dot(x-1,y+2,light);
    }
    band(1,6,-1,24,2,wood); band(1,6,-1,24,1,pine);
    canopy(1,-15,-1,25,p);
    loaf(-10,-19,8);
    oval(-4,-17,2,2,berry[2]); box(-5,-18,3,1,berry[5]); dot(-4,-17,light);
    breadbox(-16,6); barrel(-24,2); flowers(3,12,4,red); dot(5,9,leaf); flowers(23,1,3);
  }
  function inn(p) {
    base(-1,12,24,26,36);
    door(-14,6,-1,red,15); pane(7,5,1,10); pane(18,0,1,10);
    lintel(-1,-6,-1,24); lintel(-1,-6,1,26);
    pane(-8,-10,-1,11); pane(-19,-16,-1,11);
    pane(6,-11,1,10); pane(18,-17,1,10);
    gable(-1,-24,-1,24,20);
    pane(-13,-30,-1,10,3,true);
    roof(-1,-24,-1,24,26,20,p);
    chimney(11,-43,11); flag(-4,-52,1,red);
    dormer(11,-33,1,p);
    balcony(-1,-5,-1,25,true); balcony(-1,-5,1,26,true);
    vines(21,-20,13);
    sign(-18,-18,-1);
    oval(-24,-12,3,3,gold); oval(-23,-13,2,2,'#41315d');
    dot(-22,-11,light);
    barrel(15,7); barrel(22,4); flowers(-22,3,3); flowers(-4,11,4,amber);
  }
  function atelier(p) {
    base(4,10,26,18,31);
    door(14,5,1,iris,16);
    pane(-9,1,-1,13,6);
    lintel(4,-9,1,18); lintel(4,-9,-1,26);
    pane(13,-14,1,9,3,true); pane(-3,-13,-1,8); pane(-15,-18,-1,8);
    gable(4,-21,-1,26,20); rose(-9,-32,5,berry);
    roof(4,-21,-1,26,18,20,p);
    // 屋根を飾る仕立て針と、風に干した染め布
    line(-16,-43,-9,-57,ink,1,2); line(-16,-44,-9,-57,light);
    oval(-9,-57,2,3,ink); oval(-9,-57,1,2,gold);
    box(-9,-58,1,3,p[0]);
    line(-9,-57,-3,-53,scarlet,2); line(-3,-53,3,-54,scarlet,2);
    line(3,-54,8,-51,scarlet,2); dot(-9,-58,coral);
    for(let i=0;i<4;i++) {
      const x=-20+i*6,y=-19+i*3, d=[teal,berry,amber,iris][i];
      for(let k=0;k<5;k++) {
        const h=8+R(2*Math.sin(i*2+k*.8));
        box(x+k,y+R(k/2),1,h,d[1]); box(x+k,y+R(k/2)+1,1,h-2,d[k===4?2:4]);
        dot(x+k,y+R(k/2)+h-3,ivory);
      }
    }
    band(4,-9,-1,26,1,ink);
    // トルソー
    box(-7,-6,2,16,wood); box(-10,9,8,1,ink); box(-8,8,4,1,pine);
    oval(-6,-7,1,2,wood); oval(-6,-4,4,3,ink); oval(-6,-4,3,2,berry[3]);
    tri(-12,6,-1,6,-6,-5,ink); tri(-11,5,-2,5,-6,-5,berry[2]);
    line(-7,0,-9,5,berry[4],1,2); box(-8,-1,5,1,gold); dot(-7,-5,ivory);
    flowers(4,11,4); flowers(22,2,4,iris); vines(21,-25,13);
  }
  function stall(p) {
    // 売り台と天幕を支える支柱
    for(const x of [-21,20,0]) {
      const y=x?0:10;
      box(x-1,y-23,3,24,ink); box(x-1,y-22,2,22,oak); box(x-1,y-21,1,19,pine);
    }
    line(-21,-21,20,-21,wood,3); line(-21,-21,20,-21,pine);
    for(let x=5;x<19;x+=5) {
      line(x,-20,x,-16,wood,2);
      tri(x-2,-19,x+2,-19,x,-14,x===10?gold:p[3]);
      box(x-2,-19,5,1,ivory);
    }
    base(0,11,22,22,7);
    for(let i=0;i<2;i++) {
      const s=i?1:-1;
      band(0,3,s,23,3,ink); band(0,3,s,23,1,pine);
      for(let j=0;j<3;j++) {
        const a=(5+7*j)*s,b=1-R((5+7*j)/2),d= [red,amber,teal,berry,iris,red][i*3+j];
        for(let k=0;k<5;k++) {
          const X=a+(k%3-1)*2+F(k/3), Y=b+F(k/3)*2-3;
          oval(X,Y,1,2,d[0]); oval(X,Y,1,1,d[3]); dot(X,Y-1,d[5]);
        }
        dot(a-1,b-5,lime); box(a-3,b+1,6,1,wood);
      }
    }
    // 斜めに張った縞模様。両端をすこし上げる。
    for(let i=23;i>=0;i--) {
      const d=F(i/4)%2, x=11-i, y=-31-R(i/2);
      for(const s of [-1,1]) {
        const X=x+s*13, Y=y+(s<0?18:5);
        line(x,y,X,Y,ink,4);
        line(x,y,X,Y,s<0?(d?p[3]:ivory):(d?p[2]:shade),3);
        if(i%4===0) line(x,y,X,Y,s<0?(d?p[4]:sun):(d?p[1]:clay));
        box(X,Y,1,5,ink); box(X,Y,1,i%4===0?3:4,d?p[2]:shade);
        box(X,Y,1,2,d?p[4]:ivory);
      }
    }
    line(-12,-43,11,-31,wood,2); line(-12,-43,11,-31,gold);
    flag(-9,-41,1,p);
    box(15,-21,1,6,ink);
    oval(15,-13,3,4,ink); oval(15,-13,2,3,tint(brass,gold));
    box(14,-15,2,4,tint(gold,white)); dot(15,-8,scarlet);
    barrel(21,3); flowers(-22,2,4,berry); breadbox(-7,11);
  }
  // 円塔の胴と、胴に沿って巡らせる回廊
  function arc(r,i) { return R(.46*Math.sqrt(Math.max(0,r*r-i*i))); }
  function drum(x,y,r,h,taper=0) {
    const last=[];
    for(let j=0;j<=h;j++) {
      const m=r-R(j*taper/h);
      for(let i=-m;i<=m;i++) {
        const k=i/m,v=y-j+arc(m,i);
        const c=A(i)===m?ink:k<-.8?sun:k<-.13?white:k<.14?ivory:k<.35?'#ead2b1':k<.78?'#c1a3a1':gray;
        box(x+i,v,1,Math.max(1,(last[i+r]??v+2)-v),c);
        last[i+r]=v;
        if(j<4) box(x+i,v,1,2,j===0?ink:i<0?stone:gray);
        else if(j>h-5&&A(i)!==m) dot(x+i,v,i<0?stone:gray);
      }
      if(j%5===3) for(let i=-m+2;i<m-2;i+=5) {
        const v=y-j+arc(m,i),q=A((i*17+j*11)%7);
        if(q<3) {
          box(x+i,v,2,1,i<0?'#e3c4a0':gray);
          dot(x+i+1,v-1,i<0?white:stone);
        }
      }
    }
    oval(x,y-h,r-taper,R((r-taper)*.46),stone);
  }
  function ring(x,y,r,c=wood,d=pine,rail=false) {
    for(let i=-r;i<=r;i++) {
      const v=y+arc(r,Math.max(-r+1,Math.min(i,r-1))),u=x+i;
      box(u,v,1,4,ink); box(u,v,1,2,i<1?d:c);
      if(i%5===0) box(u,v+2,1,3,i<0?c:ink);
      if(rail) {
        if(i%3===0||A(i)===r) box(u,v-5,1,6,i<1?wood:ink);
        box(u,v-6,1,2,ink); dot(u,v-6,i<1?d:c);
      }
    }
  }
  function cone(x,y,r,h,p,dome=false) {
    oval(x,y+1,r,R(r*.46),ink);
    // 塔の胴に沿った瓦の段と反射
    const last=[];
    for(let j=h;j>=0;j--) {
      const u=j/h,m=Math.max(1,R(r*(dome?Math.sqrt(1-u*u):(1-u)*(.98-u*.28))));
      for(let i=-m;i<=m;i++) {
        const k=i/m, a=x+i, b=y-j+arc(m,i);
        const main=k<-.75?3:k<-.4?4:k<-.14?3:k<.21?2:k<.56?1:0;
        let z=main;
        if(j%5===0) z++;
        else if(j%5===4||A(i+j*3)%7===0) z--;
        const v=last[i+r]??y-j;
        box(a,v,1,b-v+1,A(i)===m?ink:p[Math.max(0,Math.min(5,z))]);
        last[i+r]=b+1;
        if(j===0) dot(a,b+1,p[0]);
      }
    }
    box(x-1,y-h-1,3,3,ink); dot(x,y-h,brass);
  }
  function sail(x,y,a) {
    // 羽根の奥行きを少しだけ圧縮し、布を張った方が風を受ける。
    const cs=Math.cos(a),sn=Math.sin(a);
    for(let i=-27;i<=27;i++) for(let j=-28;j<=28;j++) {
      const u=i/.96*cs+j*sn,v=j*cs-i/.96*sn,m=4.8+(u-6)*.13;
      if(u<0||u>26.7||v< -1.5||v>m) continue;
      let c;
      if(v<1.35) c=A(v)<.52?pine:ink;
      else if(u<6) continue;
      else if(u<7||u>25.6||v>m-1.1) c=wood;
      else if(u>=23.5) c=scarlet;
      else c=R(u)%6===0?pine:v>=m-2?sun:ivory;
      dot(x+i,y+j,c);
    }
  }
  function mill(p,t) {
    drum(3,0,15,46,5); ring(3,-24,16,wood,pine,true);
    door(1,7,0,teal,15); pane(12,0,1,9,2);
    cone(3,-45,14,19,p); flag(3,-64,1,teal);
    for(let j=0;j<4;j++) sail(0,-40,j*Math.PI/2+.42+t*Math.PI/6);
    oval(0,-40,4,4,ink); oval(0,-40,3,3,oak); oval(0,-40,1,1,gold);
    dot(-1,-42,light);
    // 収穫した麦と粉袋
    for(let i=0;i<10;i++) {
      const x=-24+i, y=1-R(3*Math.sin(i*.9));
      line(-18,3,x,y-11,wood,1,2); line(-18,3,x,y-11,gold);
      box(x-1,y-14,2,5,i%2?brass:pine); dot(x-1,y-14,light); dot(x,y-12,ivory);
    }
    barrel(-18,1);
    for(const [x,y] of [[-12,6],[-18,7]]) {
      oval(x,y-3,4,5,wood); oval(x,y-3,3,4,pine);
      oval(x-1,y-4,2,3,sun); box(x-2,y-8,4,1,wood); box(x-2,y-9,5,1,ivory);
    }
    flowers(9,7,4); flowers(17,2,4,red);
  }
  function parasol(x,y,p) {
    oval(x,y,7,2,slate);
    for(const i of [-5,4]) box(x+i,y-7,2,8,wood);
    oval(x,y-6,8,4,wood); oval(x,y-7,8,3,pine); oval(x,y-8,7,2,ivory);
    box(x,y-19,2,13,wood); box(x,y-20,1,13,pine);
    box(x-4,y-10,3,2,teal[1]); box(x+3,y-9,3,2,red[1]); box(x+3,y-10,3,1,white);
    for(let i=-10;i<=10;i++) {
      const a=x+i, v=y-24+R(A(i)*.67), h=7+arc(10,i)-R(A(i)*.7);
      box(a,v,1,h+2,ink);
      if(h>0) box(a,v+1,1,h,A(i)<3||A(i)>7?p[i<1?3:2]:i<1?white:sun);
      dot(a,v+h,p[1]);
    }
    oval(x,y-24,1,1,wood); dot(x,y-25,gold);
  }
  function cafe(p) {
    base(-4,9,18,24,26);
    pane(-13,0,-1,14,6); door(3,6,1,teal);
    pane(14,-3,1,10,3,true);
    gable(-4,-17,-1,18,14);
    rose(-13,-24,3,teal);
    roof(-4,-17,-1,18,24,14,p);
    chimney(10,-34,9);
    dormer(7,-25,1,p);
    canopy(-4,-15,1,25,p,4); canopy(-4,-15,-1,19,p,4);
    vines(-22,-21,11); vines(18,-19,11);
    sign(17,-21,1);
    oval(26,-16,2,2,white); dot(26,-16,plum);
    oval(22,-15,3,2,ivory); box(19,-17,7,1,wood); box(19,-12,7,1,gold);
    dot(22,-19,white); dot(21,-18,white);
    parasol(-16,6,p);
    flowers(-3,11); flowers(16,5,4,red); dot(15,0,leaf); flowers(-25,2,3,berry);
  }
  function smith(p) {
    base(-5,9,18,24,19,true);
    gable(-5,-10,-1,18,13);
    roof(-5,-10,-1,18,24,13,p);
    chimney(11,-31,18); chimney(17,-24,15);
    // レンガの炉と火床
    arch(-14,4,7,17,ink,-1);
    arch(-14,3,6,15,clay,-1);
    arch(-14,3,5,14,ink,-1);
    for(let i=-4;i<=4;i++) {
      const h=R(6+Math.sin(i*2)*3), y=2+R(i*.5);
      box(-14+i,y-h,1,h,'#f53e1f');
      box(-14+i,y-h+3,1,h-2,'#ffae2b');
      box(-14+i,y-2,1,3,light);
    }
    band(-9,5,-1,11,2,ink); band(-9,5,-1,11,1,gray);
    for(const i of [0,6,15,23]) box(-5+i,-11-R(i/2),2,20,wood);
    door(5,5,1,blue,12);
    pane(14,-5,1,8,2);
    sign(-18,-18,-1);
    line(-26,-10,-22,-14,pine,2); line(-27,-16,-21,-12,stone,3);
    line(-26,-16,-21,-13,white);
    // 作業台
    barrel(14,7); barrel(19,4); barrel(-3,12);
    box(-11,0,15,3,ink); box(-7,1,7,6,ink); box(-9,6,11,2,ink);
    box(-11,0,14,1,ivory); box(-10,1,13,2,gray);
    box(-8,3,8,1,slate); box(-6,3,3,2,gray); box(-8,6,9,1,gray);
    barrel(-23,2);
  }
  function banner(x,y,p,w=3,h=12) {
    for(let i=-w;i<=w;i++) {
      const m=h-A(i);
      box(x+i,y,1,m+1,p[0]); box(x+i,y,1,m,p[i<0?3:2]);
      dot(x+i,y+m-2,gold);
    }
    box(x-w-1,y-1,w*2+3,1,ink); box(x-w,y-1,w*2+1,1,gold);
    glint(x,y+4);
  }
  function tower(x,y,r,h,k,p,flagColor) {
    drum(x,y,r,h);
    ring(x,y-h+2,r+1,gray,ivory);
    for(const s of [-1,1]) {
      const a=x+s*R(r*.48), b=y-h+R(.45*r);
      arch(a,b+14,2,9,ink,s); arch(a,b+13,1,7,tint('#5691b5',gold),s);
      dot(a,b+7,tint('#acf9fb',light));
      if(h>=40) {
        arch(a,b+27,1,7,slate,s); box(a,b+21,1,5,tint('#77a0b3',gold));
      }
    }
    if(h>33) ring(x,y-h+16,r,gray,stone);
    cone(x,y-h-2,r+3,k,p);
    const b=y-h-k-2;
    if(flagColor) flag(x,b,1,flagColor);
    else {
      box(x,y-h-k-8,1,6,ink); oval(x,b-4,2,2,wood); oval(x,b-4,1,1,gold); dot(x-1,b-5,light);
    }
  }
  function book(x,y) {
    for(const s of [-1,1]) for(let i=0;i<9;i++) {
      const u=x+i*s,v=y-R(Math.sin(i*.37)*2)-R(i*.12);
      box(u,v-4,1,8,ink); box(u,v-3,1,6,i===8?brass:i===0?wood:ivory);
      if(i===2||i===3||i===5) { dot(u,v-1,oak); dot(u,v+1,clay); }
      dot(u,v+3,gold);
    }
    box(x-1,y+4,2,3,scarlet); dot(x,y+7,scarlet);
  }
  function library(p) {
    // 回廊の外に張り出した書架と、読書用の丸窓
    tower(10,-4,9,38,26,p);
    base(-3,10,20,22,30);
    gable(-3,-20,-1,20,21);
    roof(-3,-20,-1,20,22,21,p);
    dot(-23,-31,wood);
    rose(-13,-29,5,iris);
    door(-13,5,-1,p,15);
    lintel(-3,-10,1,22);
    pane(4,-15,1,9); pane(13,-20,1,9);
    pane(-13,-15,-1,8,4);
    band(0,-11,1,18,17,ink);
    for(let i=0;i<3;i++) {
      let u=2;
      for(let j=0;j<10;j++) {
        const col=[teal,red,amber,iris,blue][(j+2*i)%5],h=3+j%2;
        box(u,-6+i*5-R(u/2)-h,j%2+1,h,col[2]);
        dot(u,-6+i*5-R(u/2)-h,col[4]); u+=j%2+1;
      }
      band(0,-6+i*5,1,18,1,oak);
    }
    book(-9,-54);
    glint(2,-52); glint(-21,-58); glint(-5,-63);
    dot(-11,-65,light); dot(1,-60,white);
    flowers(-22,3,4,iris); flowers(-3,11,5,berry); flowers(17,2,4,iris);
    vines(-22,-22,13);
  }
  function observatory(p) {
    // 星見台の裾、螺旋廊、丸屋根
    drum(0,0,17,11,3); drum(0,-9,13,31);
    door(-5,7,-1,p,15);
    for(const x of [-9,0,9]) pane(x,-14-R(A(x)/5),Math.sign(x),12,3);
    rose(9,-1,3,p);
    ring(0,-26,17,wood,gold,true);
    for(let i=-2;i<=2;i++) {
      const x=i*5, y=-33+arc(13,x);
      pane(x,y,Math.sign(i),10,2);
    }
    ring(0,-41,15,wood,gold);
    cone(0,-44,17,20,p,true);
    // 真鍮の経緯線
    for(const s of [-1,1]) {
      for(let i=0;i<21;i++) {
        const a=R(Math.sqrt(1-(1-i/20)**2)*11)*s;
        box(a,-64+i+arc(17,a)*i/20,1,2,s===1?brass:gold);
      }
    }
    for(const [x,y] of [[-6,-48],[4,-55],[12,-52]]) glint(x,y);
    box(0,-74,1,11,wood); oval(0,-72,5,5,brass);
    oval(2,-74,4,4,p[0]); glint(4,-75);
    // 丸屋根からせり出す望遠鏡
    for(let i=0;i<20;i++) {
      const x=6+i,y=-47-R(i*.58),w=3+F(i/7);
      const edge=i%7===0||i%7===1;
      box(x,y-w,1,2*w+2,ink); box(x,y-w+1,1,2*w,edge?wood:p[0]);
      box(x,y-w+1,1,w,edge?brass:p[3]); dot(x,y-w+1,edge?light:p[5]);
      if(edge) dot(x,y+2,brass);
    }
    oval(25,-58,5,7,ink); oval(25,-58,4,6,gold); oval(26,-58,3,5,p[0]);
    oval(26,-57,2,3,'#58c5e6'); box(25,-59,2,2,white);
    banner(12,-19,blue,3,12);
    flowers(11,7,5,iris); flowers(-13,6,5,berry);
    glint(-17,-65); glint(18,-69);
  }
  function chapel(p) {
    // 奥の鐘楼に真鍮の鐘を吊るす
    base(10,-2,12,12,61,true);
    lintel(10,-47,-1,12); lintel(10,-47,1,12);
    arch(4,-50,5,13,ink,-1); arch(16,-50,4,13,ink,1);
    for(const x of [4,16]) {
      box(x,-62,1,3,pine); oval(x,-56,2,3,brass);
      box(x-1,-58,1,5,gold); box(x-3,-54,7,1,gold); dot(x,-52,gold);
    }
    cone(10,-65,15,20,p);
    box(10,-93,1,9,wood); glint(10,-90);
    base(-4,11,22,25,29,true);
    gable(-4,-18,-1,22,18,true);
    roof(-4,-18,-1,22,25,18,p);
    rose(-15,-22,6,teal);
    door(-15,6,-1,p,17);
    for(let i=0;i<3;i++) {
      const x=1+7*i,y=1-R(x/2);
      pane(x,y,1,13,2);
      for(let j=1;j<=3;j++) box(x-1,y-j*3,3,2,tint([blue,berry,teal,amber][(i+j)%4][3],j%2?light:gold));
      box(x+3,y-15,2,18,gray); box(x+3,y-14,1,16,ivory);
    }
    box(-17,-43,1,10,wood); glint(-17,-41);
    vines(20,-21,14); flowers(-24,2,4,berry); flowers(-4,10,5,red); flowers(15,4,5,iris);
  }
  function castle(p) {
    drum(0,5,15,39);
    // 中央塔は前庭の胸壁の奥まで続く
    tower(0,-20,11,34,26,p,red);
    tower(-19,-1,8,42,20,p); tower(19,-1,8,39,20,p);
    ring(0,-38,11,gray,stone);
    ring(0,-33,15,gray,ivory);
    for(let i=-12;i<=12;i+=6) {
      const y=-33+arc(15,i);
      box(i-2,y-5,5,5,ink); box(i-2,y-4,4,4,i>3?stone:sun);
      box(i-2,y-5,4,1,white); box(i-1,y-4,1,3,ivory);
    }
    rose(0,-19,5,p);
    // 扉は設けず、光の差し込むアーチを残す
    arch(0,13,10,24,slate); arch(0,12,9,22,stone); arch(0,12,8,21,gray);
    arch(0,12,7,20,ink); arch(0,11,5,15,wood);
    arch(0,10,4,12,brass); arch(0,9,3,10,tint(sun,light));
    box(-5,7,11,2,pine); box(-6,9,13,2,brass);
    line(-3,7,-6,10,sun,1,2); line(3,7,6,10,sun,1,2);
    for(const s of [-1,1]) {
      tower(16*s,2,6,25,17,p);
      banner(16*s,-8,red,3,11);
      flowers(22*s,4,4,red);
    }
    glint(0,-10); glint(-21,-52); glint(18,-51);
    box(-8,11,17,2,gray); box(-8,11,17,1,ivory);
    box(-9,13,19,2,gray); box(-9,13,19,1,stone);
  }
  const kinds={cottage,bakery,inn,atelier,stall,mill,cafe,smith,library,observatory,chapel,castle};
  const heights={cottage:47,bakery:58,inn:66,atelier:60,stall:54,mill:77,cafe:50,smith:51,library:76,observatory:78,chapel:93,castle:95};
  const chimneys={cottage:[-5,-47],bakery:[-8,-58],inn:[11,-56],cafe:[10,-45],smith:[11,-51]};
  const colors={
    cottage:[red,teal,blue],bakery:[red,amber,teal],inn:[teal,red,blue],
    atelier:[berry,iris,teal],stall:[red,teal,amber],mill:[red,blue,teal],
    cafe:[teal,berry,amber],smith:[blue,red,teal],library:[iris,teal,red],
    observatory:[blue,iris,teal],chapel:[teal,red,blue],castle:[blue,red,iris],
  };
  window.Houses={
    draw(context,kind,style=0,t=0,dark=0) {
      ctx=context; night=dark; lastColor=null;
      kinds[kind](colors[kind][style],t);
    },
    height(kind) { return heights[kind]; },
    chimney(kind) { return chimneys[kind]; }
  };
})();
