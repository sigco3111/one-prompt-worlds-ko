// 町の家並み。瓦・木組み・石の飾りは等倍で描き、動く部分だけ毎フレーム重ねる。
(() => {
  "use strict";
  const ink = '#352843', dark = '#5a3345', timber = '#925043', ochre = '#d8874a',
    honey = '#fabc5e', gold = '#ffdc61', glint = '#fffbaa', milk = '#fff9da',
    plaster = '#ffe5ae', tan = '#dfa375', stone = '#a4929a', slate = '#5a556f',
    pearl = '#fffdec', pale = '#ede6de', cool = '#bfc3cd', shade = '#807b99',
    aqua = '#85f0e4', rose = '#e4394a', leaf = '#45964d', lime = '#a6da4a';
  // 瓦は陰、半陰、地色、光、縁取りの順。棟を明るくして空と区別する。
  const red = ['#692e47','#ad3444','#dd4641','#fc743b','#ffb452'],
    blue = ['#302659','#343f8a','#2769c1','#359edc','#92e6fa'],
    pine = ['#24364a','#175468','#15837b','#39b783','#9fdf80'],
    grape = ['#412353','#68377c','#8c53b8','#b984e0','#ffb8da'],
    straw = ['#763842','#b85b2d','#eb9025','#ffd243','#fff59a'],
    bark = ['#4e2936','#793c33','#ac5d38','#cf8247','#f6bd62'];
  const round = Math.round, floor = Math.floor, sin = Math.sin, cos = Math.cos;
  const cache = new Map();
  let c, motions;
  function box(x,y,w,h,col) {
    c.fillStyle = col;
    c.fillRect(round(x),round(y),w,h);
  }
  const dot = (x,y,col) => box(x,y,1,1,col);
  function line(x,y,X,Y,col) {
    const n = Math.max(Math.abs(X-x),Math.abs(Y-y),1);
    for (let i=0; i<=n; i++) dot(x+(X-x)*i/n,y+(Y-y)*i/n,col);
  }
  function oval(x,y,w,h,col) {
    for (let j=-h; j<=h; j++) {
      const d = floor((w+.4)*Math.sqrt(1-j*j/((h+.3)**2)));
      box(x-d,y+j,2*d+1,1,col);
    }
  }
  function stamp(x,y,rows,palette) {
    rows.forEach((row,j) => {
      for (let i=0; i<row.length; i++) if (palette[row[i]]) dot(x+i,y+j,palette[row[i]]);
    });
  }
  function shadow(r) {
    oval(3,-1,r,5,'rgba(33,39,64,.2)');
    oval(2,-1,r-3,4,'rgba(33,39,64,.32)');
  }
  function smoke(x,y) {
    motions.push(t=>{
      const alpha=c.globalAlpha;
      for (let i=0;i<5;i++) {
        const u=(t*.36+i*.2)%1;
        c.globalAlpha=alpha*(1-u)*.67;
        oval(x+u*8+sin(8*u+t*3),y-u*14,1+floor(3*u),1+floor(2*u),milk);
      }
      c.globalAlpha=alpha;
    });
  }
  function pole(x,y,len=9,p=red) {
    const h=len>10?5:3;
    box(x,y-h-4,1,h+5,ink);
    dot(x,y-h-5,ochre);
    dot(x-1,y-h-5,gold);
    motions.push(t=>{
      for (let i=0;i<len;i++) {
        const v=y-h-3+round(sin(t*5+x*.2-i*.55)*Math.min(i*.4,1.25));
        const end=len-i<=3;
        if (end&&h===5) {
          const j=len-i===1?1:2;
          box(x+1+i,v,1,j,p[2]);
          box(x+1+i,v+h-j,1,j,p[1]);
        } else {
          box(x+1+i,v,1,h,end?p[2]:p[1]);
          box(x+1+i,v,1,h-1,i%7<4?p[2]:p[3]);
        }
        if (i===0||!end&&h===5&&i===3) box(x+1+i,v,1,h-1,gold);
      }
    });
  }
  function gem(x,y) {
    box(x-2,y-1,5,3,dark); box(x-1,y-3,3,7,dark);
    box(x-1,y-1,3,3,gold); box(x,y-2,1,5,honey);
    dot(x,y,rose); dot(x-1,y-1,glint);
  }
  function flower(x,y,p=red) {
    box(x-3,y-1,7,2,'#275952');
    box(x-2,y-3,4,3,leaf); box(x-3,y-2,6,1,leaf);
    dot(x-3,y-2,lime); dot(x-1,y-4,lime); dot(x+2,y-3,lime);
    box(x-2,y-3,2,2,p[2]); dot(x-2,y-3,pearl); dot(x+1,y-2,p[3]);
    dot(x+1,y-4,p[4]); dot(x,y-1,gold);
  }
  function fence(x,y,n) {
    box(x-1,y-3,n*5+2,2,timber); box(x-1,y-3,n*5+2,1,plaster);
    for (let i=0;i<=n;i++) {
      box(x+i*5,y-4,2,5,dark); box(x+i*5,y-4,1,4,ochre);
      box(x+i*5,y-4,2,1,honey);
    }
  }
  function flue(x,y,h=8) {
    box(x-2,y-h,5,h+1,dark); box(x-1,y-h,3,h,timber);
    box(x-1,y-h,1,h,ochre); box(x-2,y-h,5,2,ink);
    box(x-2,y-h,4,1,tan); dot(x,y-h+3,tan); dot(x-1,y-1,tan);
    smoke(x,y-h-1);
  }
  function windowPane(x,y,n=5,lit=false) {
    box(x-2,y-n+1,5,n,dark);
    box(x-1,y-n,3,n,ink);
    box(x-1,y-n+1,3,n-1,lit?honey:'#286282');
    box(x-1,y-n+2,1,n-2,lit?glint:aqua);
    if (n>=5) {
      box(x,y-n+1,1,n-1,ink);
      box(x-1,y-n+2,3,1,ink);
    }
    box(x-3,y,7,1,timber); box(x-2,y,4,1,ochre);
  }
  function arch(x,y,r,h,col) {
    oval(x,y-h+r,r,r,col);
    box(x-r,y-h+r,2*r+1,h-r+1,col);
  }
  function door(x,y,r=3,h=9) {
    arch(x,y,r,h,dark); arch(x,y,r-1,h-1,ink);
    arch(x,y,r-2,h-2,timber);
    box(x-r+2,y-h+r,1,h-r,ochre);
    if (r>3) box(x,y-h+2,1,h-2,dark);
    dot(x+1,y-3,gold);
    box(x-r,y,r*2+1,1,tan);
    box(x-r+1,y+1,r*2-1,1,slate);
  }

  // 切妻。屋根と梁を一緒に伸ばし、奥の壁を2ドットだけ上げる。
  function house(x,y,r,h,s,k,p,open=true) {
    const b=y-h, a=b-k, e=x+r, l=x-r;
    box(l,b,2*r+1,h+1,dark);
    box(l+1,b+2,2*r-1,h-3,plaster);
    box(l+1,b+2,2*r-2,h-5,milk);
    box(l+1,b+1,2*r-1,2,tan);
    box(l+1,y-1,2*r-1,1,stone);
    for (let i=0;i<s;i++) {
      const v=round(2*i/s);
      box(e+i,b-1-v,1,h+2,ink);
      box(e+i,b+1-v,1,h-2,i%6===0?dark:i%6===1?timber:tan);
      box(e+i,b-v,1,2,timber);
      if (i%6===4) box(e+i,b+4-v,1,Math.min(h-5,4),ink);
    }
    for (const d of [-1,1]) {
      box(x+d*(r-1),b,1,h-1,timber);
      line(x+d*(r-1),b+5,x+d*(r-5),b+1,timber);
      if (r>=7) windowPane(x+d*(r-4),y-3,4,d===1);
    }
    if (h>=17) {
      box(l,b+8,2*r+1,2,timber); box(l,b+8,2*r+1,1,ochre);
      for (const d of [-1,1]) windowPane(x+d*(r-4),b+7,5,true);
      box(x,b,1,9,timber);
    }
    if (open) door(x,y,Math.min(3,floor(r/2)),Math.min(9,h-2));
    for (let j=0;j<=k;j++) {
      const w=round((r+1)*j/k);
      box(x-w,a+j,w*2+1,1,j<k/2?tan:plaster);
      box(x-w,a+j,Math.min(3,w),1,ochre);
      box(x+w-1,a+j,2,1,tan);
    }
    box(x,a,1,k,timber);
    box(l-1,b,2*r+3,2,dark); box(l,b,2*r+1,1,ochre);
    if (k>=9) windowPane(x,b-1,5);
    // 正面の破風板、奥の軒、瓦の継ぎ目。
    for (let i=-1;i<=s+1;i++) {
      const u=round(2*i/s);
      for (let j=0;j<=k+2;j++) {
        const w=round((r+2)*Math.min(j/k,1));
        const pos=x+w+i, height=a+j-u;
        const seam=(i+(j%6<3?1:3))%5===0;
        const tone=j%3===0?1:seam?1:j%3===1&&i%4===1?3:2;
        box(pos,height,2,1,j>k||i>s?ink:p[tone]);
      }
    }
    for (const d of [-1,1]) {
      const end=x+d*(r+2);
      for (let j=2;j>=-2;j--) {
        line(x,a+j,end,b+j,j===2||j===-2?ink:p[j===1?1:d<0?4:3]);
      }
      dot(end,b,gold);
    }
    line(x,a-2,x+s,a-4,dark); line(x,a-1,x+s,a-3,p[4]);
    line(x+1,a,x+s+1,a-2,p[3]);
  }

  function cone(x,y,r,h,p) {
    for (let j=0;j<=h;j++) {
      const w=round((r-1)*(j/h)**1.35)+(j===h?1:0);
      box(x-w-1,y-h+j,2*w+3,1,ink);
      const k=j%4===0?1:0;
      box(x-w,y-h+j,w*2+1,1,p[1-k]);
      box(x-w,y-h+j,round(1.35*w)+1,1,p[2-k]);
      box(x-w,y-h+j,round(.8*w)+1,1,p[3-k]);
      if (w>1) dot(x-round(w*.6),y-h+j,p[4-k]);
    }
    box(x-r-1,y+1,r*2+3,1,ink);
    box(x-r,y,r*2+1,1,ochre); box(x-r,y,r+1,1,gold);
    box(x-1,y-h-1,3,2,dark); box(x-1,y-h-1,2,1,gold); dot(x,y-h-2,glint);
  }
  function drum(x,y,r,h,ivory=true) {
    const b=y-h;
    box(x-r,b,r*2+1,h+1,ink);
    box(x-r+1,b,r*2-1,h,ivory?shade:timber);
    box(x-r+1,b,r*2-3,h-1,ivory?cool:tan);
    box(x-r+1,b,r+1,h-1,ivory?pale:plaster);
    box(x-r+2,b,Math.max(1,r-2),h-1,ivory?pearl:milk);
    box(x-r+1,b,r*2-2,3,ivory?stone:tan);
    box(x-r+1,b,r*2-2,1,ivory?slate:timber);
    box(x-r+1,y-2,r*2-1,2,ivory?slate:timber);
    box(x-r+1,y-2,r+2,1,ivory?cool:tan);
    for (let i=4;i<h-2;i+=4) {
      dot(x-r+1+(i%3),b+i,ivory?cool:tan);
      dot(x+r-2-(i%4),b+i,ivory?shade:timber);
    }
  }
  function spire(x,y,r,h,k,p=blue,flag=0) {
    const b=y-h;
    drum(x,y,r,h);
    for (let i=4;i<h-6;i+=10) {
      for (const d of r>5?[-3,1]:[-1]) {
        box(x+d,b+i,2,5,slate);
        box(x+d,b+i+1,1,3,p[0]);
        dot(x+d+1,b+i+2,p[3]);
      }
      box(x-r,b+i+6,r*2+1,1,shade);
      box(x-r+1,b+i+6,r+1,1,stone);
    }
    box(x-r-1,b+1,r*2+3,3,slate);
    box(x-r,b+2,2*r,1,stone);
    box(x-r,b+2,r+1,1,pearl);
    cone(x,b,r+2,k,p);
    if (flag) pole(x,b-k,flag);
  }
  function bell(x,y) {
    stamp(x-4,y-7,[
      '...dbd...','..dffbd..','..dfgbd..','..dfybd..',
      '.dfyybbd.','dfggyybbd','..ddbdd..','....g....'
    ],{d:ink,b:ochre,y:honey,g:gold,f:glint});
  }
  function belfry(x,y,h,p,flag) {
    const b=y-h;
    drum(x,y,7,h,false);
    box(x-6,b+2,13,12,dark);
    arch(x,b+12,5,10,ink);
    bell(x,b+12);
    for (const d of [-7,6]) {
      box(x+d,b+1,2,14,timber); box(x+d,b+2,1,12,honey);
    }
    box(x-8,b+13,17,2,dark); box(x-7,b+13,15,1,honey);
    cone(x,b,9,12,p); pole(x,b-12,flag);
  }
  function banner(x,y,p=red) {
    box(x-2,y,5,8,p[1]); box(x-2,y,3,8,p[2]);
    box(x-1,y+8,3,1,p[1]); dot(x,y+9,p[1]);
    box(x-3,y,7,1,ochre); box(x-3,y,4,1,gold);
    box(x,y+2,1,5,gold); box(x-1,y+4,3,1,gold);
  }
  function castle(l) {
    if (l<=2) {
      shadow(l===1?21:25);
      if (l===2) {
        spire(-18,-2,5,21,13,red);
        house(9,-1,9,18,7,11,red);
        banner(15,-16);
      } else house(7,-1,8,13,7,9,red);
      belfry(-7,0,l===1?24:29,red,l===1?8:12);
      door(-7,0,4,10);
      flower(-16,0); flower(17,0); flower(21,-1,straw);
      return;
    }
    const max=l===5, mid=l>=4, span=max?38:mid?30:24;
    shadow(span+4);
    if (max) {
      spire(11,-14,5,35,20);
      spire(-14,-14,5,33,16);
    }
    spire(-3,-8,mid?10:8,max?45:mid?43:30,max?25:mid?20:18,blue,mid?16:11);
    if (mid) {
      arch(-3,max?-38:-36,5,11,shade);
      arch(-3,max?-38:-36,4,10,ink);
      bell(-3,max?-39:-37);
    } else {
      arch(-3,-25,5,10,ink);
      bell(-3,-26);
    }
    for (const d of [-1,1]) {
      const j=d>0?3:0;
      if (mid) {
        spire(d*(span-13),-8,6,max?34-j:26-j,max?17:15,blue,d===-1?9:0);
        banner(d*(span-13),max?-35+j:-28+j);
      }
      spire(d*(span-3),-5,5,max?24:19,mid?15:11,blue,d===1?9:0);
      if (max) spire(d*26,-4,4,23,11);
    }
    if (mid) house(-2,-5,13,max?20:18,7,11,blue,false);
    drum(0,-2,span-5,13);
    for (let i=-span+5;i<=span-5;i+=5) {
      box(i-1,-17,4,4,slate); box(i-1,-17,3,3,pale);
      box(i-1,-17,3,1,pearl); box(i-1,-9,2,4,shade);
    }
    for (const d of [-1,1]) {
      spire(d*(span-2),-2,5,14,10);
      if (mid) banner(d*(span-11),-14);
      if (max) windowPane(d*19,-7,5);
    }
    drum(0,0,12,18);
    for (const d of [-1,1]) {
      spire(d*12,-1,4,18,11);
      banner(d*12,-14);
    }
    arch(0,0,7,14,slate); arch(0,0,6,13,stone);
    door(0,0,5,12);
    box(-4,-2,9,1,dark); box(-4,-8,9,1,dark);
    for (const x of [-3,3]) { dot(x,-2,honey); dot(x,-8,honey); }
    cone(0,-19,10,7,blue);
    gem(0,-17);
    for (const d of [-1,1]) {
      flower(d*8,0,red); flower(d*19,-1,straw);
      if (mid) flower(d*(span+2),-1);
    }
  }

  function home(seed) {
    shadow(10);
    const p=[red,red,bark,blue,red,straw,pine][Math.abs(seed)%7];
    house(-2,0,5,8,5,5,p);
    if (seed%3===1) flower(-7,0,straw);
    if (seed%4===2) flue(4,-10,6);
  }
  function pineTree(x,y,h) {
    box(x-1,y-h+4,3,h-3,dark); box(x-1,y-h+4,1,h-5,timber);
    for (let i=2;i>=0;i--) {
      const w=3+i*2, at=y-h+round(i*h*.24);
      const n=round(h*(i===2?.39:.31));
      for (let j=0;j<=n;j++) {
        const a=round(w*j/n);
        box(x-a-1,at+j,2*a+3,1,pine[0]);
        box(x-a,at+j,2*a+1,1,pine[1]);
        box(x-a-1,at+j,Math.max(1,a+1),1,j===n?pine[1]:leaf);
        if (j<n && j%3!==1) dot(x-a-1,at+j,lime);
      }
    }
  }
  function grain(x,y,n) {
    for (let j=0;j<3;j++) {
      const xx=x-j*2, yy=y+j*3;
      box(xx-1,yy-1,n+2,4,bark[1]);
      box(xx,yy,n,2,straw[1]);
      for (let i=0;i<n;i+=2) {
        const u=xx+i, v=yy-(i*3+j*7)%5%3;
        box(u,v-2,1,4,straw[2]); box(u,v-2,1,2,gold);
        dot(u+1,v-1,straw[3]); dot(u+1,v-3,glint);
      }
    }
  }
  function farm(l) {
    shadow(23);
    if (l>1) {
      drum(-15,-5,5,l===3?24:17,false);
      cone(-15,l===3?-29:-22,7,8,red);
      windowPane(-15,l===3?-20:-13,5);
      if (l===3) pole(-15,-37,9,straw);
    }
    if (l===3) {
      drum(16,-4,5,18,false);
      cone(16,-22,7,8,red);
    }
    const x=l===1?-6:-3, h=l===1?13:17;
    house(x,-3,9,h,8,10,red,false);
    box(x-5,-14,11,12,dark); box(x-4,-13,9,10,red[1]);
    for (const d of [-1,1]) line(x+4*d,-13,x-4*d,-5,plaster);
    box(x,-13,1,10,ochre); box(x-4,-14,9,1,honey);
    fence(-22,-2,2);
    grain(11,-9,l===3?16:12);
    grain(-18,-9,l===1?9:12);
    if (l>1) grain(7,-7,11);
    flower(-11,0); flower(21,0,straw);
  }
  function logs(x,y,n) {
    for (let j=n-1;j>=0;j--) {
      for (let i=0;i<n-j;i++) {
        const u=x+i*5+j*2, v=y-j*4;
        for (let k=6;k>=0;k--) oval(u+k,v-round(k/2),2,2,k===6?ink:bark[1]);
        line(u,v-2,u+5,v-5,ochre); line(u,v,u+6,v-3,timber);
        oval(u,v,2,2,ink); oval(u,v,1,1,honey); dot(u,v,timber); dot(u-1,v-1,milk);
      }
    }
  }
  function wood(l) {
    shadow(23);
    pineTree(-15,-5,24);
    if (l>1) {
      pineTree(-9,-8,29); pineTree(15,-6,24);
    }
    if (l===3) {
      pineTree(10,-6,36);
      house(-12,-2,7,12,6,8,bark);
    }
    const h=11+l*2;
    house(1,-2,8,h,10,10,pine,false);
    for (let i=0;i<h-2;i+=3) {
      box(-7,-5-i,16,2,bark[2]); box(-7,-5-i,16,1,bark[3]);
      box(-7,-6-i,16,1,bark[1]);
    }
    door(0,-2,4,10);
    logs(-20,0,l>1?3:2);
    logs(9,0,2);
    if (l>1) {
      oval(12,-12,6,6,ink); oval(12,-12,5,5,cool);
      for (let i=0;i<12;i++) {
        const u=i*Math.PI/6;
        box(11+cos(u)*5,-13+sin(u)*5,2,2,i<6?shade:pearl);
      }
      oval(12,-12,2,2,dark); dot(12,-12,gold);
    }
    if (l===3) flue(4,-26,11);
    flower(-5,0,straw);
  }
  function sails(x,y,r) {
    motions.push(t=>{
      for (let j=0;j<4;j++) {
        const a=.72*t+j*Math.PI/2, dx=cos(a), dy=sin(a);
        const at=(i,s,col) => box(x+dx*i-dy*s,y+dy*i+dx*s,2,2,col);
        for (let i=0;i<=r;i++) {
          const w=i<4?0:i<8?2:4;
          for (let s=-1;s<=w;s++) at(i,s,ink);
        }
        for (let i=1;i<r;i++) {
          const w=i<5?0:i<9?1:3;
          for (let s=0;s<=w;s++) {
            const col=s===0?ochre:i>r-4?red[2]:i%5===0?tan:s===1?milk:pearl;
            at(i,s,col);
          }
        }
      }
      oval(x,y,3,3,dark); oval(x,y,2,2,timber); oval(x,y,1,1,honey); dot(x,y-1,milk);
    });
  }
  function mill(l) {
    shadow(21);
    if (l===3) {
      house(-13,-2,7,11,6,8,red);
      flue(-18,-17,9);
    }
    if (l>1) house(11,-2,7,12,5,8,red);
    const h=25+2*l;
    drum(-2,-1,8,h,false);
    drum(-2,-1,9,10,false);
    cone(-2,-h-1,10,10,red);
    box(-12,-13,21,2,timber); box(-12,-13,20,1,ochre);
    if (l>1) fence(-12,-11,4);
    door(-3,-1,3,8);
    sails(-3,-h+4,14+l);
    grain(-16,-8,9); flower(6,0); flower(13,-1,straw);
    stamp(8,-9,['..ddd..','.dyfyd.','dyfyfyd','dyyoyod','.ddddd.'],
      {d:dark,o:ochre,f:glint,y:honey});
  }
  function craft(l) {
    shadow(21);
    if (l>=2) {
      drum(11,-3,5,26);
      cone(11,-29,7,6,bark);
      flue(11,-32,6);
    }
    house(-7,-2,9,l===3?19:14,9,10,blue);
    flue(-4,l===3?-28:-23,9);
    drum(10,-1,9,14);
    cone(10,-15,10,6,bark);
    if (l===1) flue(10,-19,10);
    arch(10,-3,6,9,slate); arch(10,-3,5,8,ink);
    motions.push(t=>{
      for (let i=-3;i<=3;i++) {
        const h=round((4-Math.abs(i)*.55)*(1+.4*sin(i*7+t*9)));
        box(10+i,-3-h,1,h,red[2]);
        box(10+i,-2-h,1,h-1,straw[2]);
        box(10+i,-5,1,2,Math.abs(i)<2?glint:gold);
      }
    });
    if (l===3) banner(-7,-19,red);
    stamp(-22,-13,[
      '....dddd...','...dfhhd...','..dfhhhd...',
      '.dfhhhdod..','dfhhhd.ood.','dhhhd...ood',
      '.ddd.....od'
    ],{d:ink,o:ochre,h:gold,f:glint});
    stamp(-21,-5,['kkkkkkkkkkk','.kppppsssk.','..kssssk...','....kss....','...ksssk...','..kkkkkkk..'],
      {k:ink,p:cool,s:slate});
    logs(16,0,1);
  }
  function lamb(x,y,d) {
    motions.push(t=>{
      const n=sin(t*1.8+x)>.4?1:0;
      box(x-3,y,6,1,ink); box(x-2,y,1,2,ink); box(x+2,y,1,2,ink);
      oval(x,y-3,5,3,dark); oval(x,y-4,5,3,dark);
      oval(x,y-3,4,2,cool); oval(x,y-4,4,2,pearl);
      oval(x-2*d,y-5,2,2,pearl); oval(x+2*d,y-5,2,2,pearl);
      const u=x+4*d,v=y-4+n*2;
      box(u-2,v,4,4,ink); box(u-3,v,6,1,slate);
      box(u-1,v-1,3,1,milk); dot(u,v+1,pearl); dot(u+d,v+3,tan);
    });
  }
  function sheep(l) {
    shadow(22);
    if (l>=2) pineTree(-13,-7,25);
    if (l===3) {
      pineTree(-6,-7,31);
      house(-3,-7,8,12,7,9,straw);
      pole(-3,-31,8,pine);
    }
    house(6,-5,8,l===1?11:15,6,8,straw);
    fence(-22,-10,4); fence(10,-2,2); flower(21,0);
    flower(-21,-3,straw); flower(9,1);
    lamb(-13,-1,-1); lamb(0,-2,1);
    if (l>1) lamb(12,-6,1);
    if (l>2) lamb(-10,-10,-1);
  }
  // 軒先の縞模様は手前を明るく、布の裾は丘の風で丸く垂らす。
  function stall(x,y,n,h,p) {
    const a=x-n*2, b=y-h;
    box(a,b,n*4,h,dark); box(a+2,b+1,n*4-4,h-1,ink);
    box(a+1,b,1,h,ochre); box(a+n*4-2,b,1,h,ochre);
    box(a-1,y-4,n*4+2,5,ink); box(a,y-3,n*4,3,timber);
    box(a,y-4,n*4,1,honey);
    for (let i=0;i<n;i++) {
      const u=a+i*4, fruit=[red,straw,pine,grape][(i+n)%4], paleBand=i%2;
      box(u,y-6,4,2,fruit[1]); box(u+1,y-7,2,3,fruit[2]); dot(u+1,y-6,fruit[4]);
      box(u+1,y-3,1,3,ochre);
      box(u,b,4,4,dark); box(u+1,b+2,2,2,paleBand?tan:p[1]);
      box(u,b+1,4,2,paleBand?plaster:p[2]);
    }
    for (let j=0;j<=7;j++) {
      const inset=round(n*j/9);
      const width=n*4-inset*2;
      box(a+inset-1,b-j,width+2,1,ink);
      for (let i=0;i<n;i++) {
        const z=round(width*i/n);
        box(a+inset+z,b-j,round(width*(i+1)/n)-z,1,i%2?milk:p[j<3?2:3]);
      }
    }
    box(a+n-2,b-8,n*2+4,1,dark); box(a+n-1,b-7,n*2+2,1,honey);
  }
  function boxCrate(x,y) {
    box(x-3,y-6,7,7,dark); box(x-2,y-5,5,5,ochre);
    line(x-2,y-5,x+2,y-1,timber); line(x-2,y-1,x+2,y-5,honey);
    box(x-3,y-6,6,1,plaster);
  }
  function market(l) {
    shadow(24);
    if (l===3) {
      for (let i=-16;i<=16;i+=4) {
        const y=-30+round(4*cos(i*.1));
        line(i,y,i+4,-30+round(4*cos((i+4)*.1)),ink);
        box(i+1,y+1,3,3,[gold,aqua,rose][(i+16)%3]); dot(i+2,y+4,milk);
      }
      stall(11,-7,6,13,straw);
    }
    if (l>1) {
      pole(16,-26,7,straw);
      box(16,-27,1,17,dark);
      stall(15,-1,5,11,blue);
    } else {
      stall(13,-3,4,10,blue);
    }
    pole(-15,l===3?-30:-21,9,red);
    box(-15,l===3?-30:-21,1,l===3?13:4,dark);
    stall(-7,0,7,14,red);
    boxCrate(-22,0); boxCrate(7,0);
    flower(18,0,straw);
  }
  function inn(l) {
    shadow(23);
    if (l===3) spire(13,-4,6,24,13,pine,8);
    if (l>=2) house(-13,-2,7,13,6,9,red);
    const h=19+l;
    house(0,-1,11,h,9,11,red);
    flue(6,-27,10);
    if (l===3) {
      banner(-7,-19,pine); banner(7,-19,pine);
    }
    box(-11,-12,21,2,timber); box(-11,-12,21,1,ochre);
    for (let j=0;j<5;j++) {
      box(-5-j,-15+j,11+j*2,1,ink); box(-4-j,-15+j,9+j*2,1,pine[4-j]);
    }
    flower(-8,-11,red); flower(8,-11,red);
    door(0,-1,4,9);
    box(-21,-20,12,2,dark); box(-18,-19,1,5,dark);
    box(-22,-16,9,10,ink); box(-21,-15,7,8,honey); box(-21,-15,6,7,pine[0]);
    oval(-18,-12,2,2,gold); oval(-17,-13,2,2,pine[0]);
    dot(-16,-11,glint); dot(-20,-19,gold); dot(-16,-16,gold);
    flower(12,0); flower(-11,0,straw);
    if (l>1) boxCrate(17,-2);
  }
  function dome(x,y,r,p,glass=false) {
    oval(x,y,r+1,r+1,ink);
    oval(x,y,r,r,p[1]); oval(x-2,y-1,r-2,r-1,p[2]);
    oval(x-floor(r/3),y-floor(r/3),floor(r*.55),floor(r*.52),p[3]);
    if (glass) {
      box(x,y-r,1,r,milk);
      for (const d of [-1,1]) {
        for (let i=0;i<r;i++) {
          const w=round(.6*r*Math.sqrt(1-(i/r)**2));
          dot(x+d*w,y-i,plaster);
        }
      }
      const w=round(r*.85); box(x-w,y-round(r*.5),w*2,1,milk);
    }
    box(x-4,y-r+3,2,2,p[4]); box(x-6,y-r+5,1,2,p[4]);
    box(x-r-2,y,r*2+5,3,ink); box(x-r-1,y,r*2+3,2,ochre);
    box(x-r-1,y,r*2,1,gold);
    box(x-1,y-r-3,3,3,ochre); box(x-1,y-r-3,2,2,gold);
  }
  function sparkle(x,y,n) {
    motions.push(t=>{
      for (let i=0;i<n;i++) {
        const a=t*1.7+i*1.18;
        if (sin(a)<0) continue;
        const u=x+(i*29%37)-18, v=y-i*13%17;
        const size=round(sin(a)**3*1.5);
        box(u-size,v,1+size*2,1,gold);
        box(u,v-size,1,1+size*2,milk);
      }
    });
  }
  function garden(l) {
    shadow(23);
    const glass=['#264261','#198389','#3ecfbd','#91eee3','#edffdb'];
    if (l===3) {
      dome(-12,-13,9,glass,true); dome(12,-13,9,glass,true);
      drum(-12,-3,9,8); drum(12,-3,9,8);
    }
    const b=-12-3*l;
    dome(0,b,11,glass,true);
    drum(0,-1,11,-b-3);
    for (const x of [-7,7]) {
      box(x-2,b+3,5,-b-6,pine[1]);
      box(x-1,b+4,3,-b-7,glass[2]); box(x-1,b+4,1,-b-7,aqua);
    }
    arch(0,-1,4,-b-5,slate); arch(0,-1,3,-b-6,pine[0]);
    if (l>1) {
      gem(0,b-14);
      for (const d of [-1,1]) {
        line(0,b+2,d*12,b-3,leaf);
        flower(9*d,b-1,red); flower(4*d,b+2,grape);
      }
    }
    for (const d of [-1,1]) {
      for (let i=0;i<4;i++) {
        const u=d*(19-4*i);
        oval(u,-6,4,5,pine[1]); oval(u-1,-7,3,4,leaf);
        flower(u,-7,[grape,red,straw][i%3]); flower(u+1,-2,[red,straw,grape][i%3]);
      }
      flower(d*5,0,red);
    }
    sparkle(0,b-2,5+l);
  }
  function tower(l) {
    shadow(19);
    if (l>1) spire(-13,-2,5,l===2?16:22,11,blue);
    if (l>2) spire(13,-2,5,16,12,blue);
    const b=-23-2*l;
    dome(-2,b,10,blue);
    drum(-2,-2,9,-b-4);
    windowPane(-3,b+10,6,true); windowPane(3,b+10,6,true);
    box(-12,b+12,21,2,slate); box(-12,b+12,19,1,honey);
    door(-2,-2,4,10);
    if (l===3) banner(-8,-14,blue);
    for (let i=0;i<20;i++) {
      const y=b-5-round(i*.45), w=i>=11?3:2;
      box(1+i,y-w-1,1,2*w+3,ink);
      box(1+i,y-w,1,2*w+1,i%6===0?timber:ochre);
      box(1+i,y-w,1,w,i%6===0?ochre:gold);
    }
    oval(21,b-14,3,5,ink); oval(21,b-14,2,4,honey);
    oval(21,b-14,1,3,blue[1]); box(20,b-16,1,3,aqua);
    flower(-12,0,grape); flower(10,-1,blue);
    sparkle(0,b-4,5);
  }
  function port(l) {
    shadow(22);
    // 桟橋の支柱と、係留した気嚢船。船体と索具は風に合わせて一緒に上下する。
    if (l>1) {
      drum(-17,-2,4,19);
      cone(-17,-21,6,11,red);
      pole(-17,-32,7,red);
    }
    for (let i=0;i<14;i++) {
      const x=-22+i*3, y=-2-round(i/5);
      box(x,y-6,4,10,dark); box(x,y-6,3,7,timber); box(x,y-6,2,7,ochre);
      box(x,y-6,3,1,honey);
    }
    for (const i of [-19,-6,6,18]) {
      box(i,-7,3,9,ink); box(i,-6,2,7,timber); box(i,-7,3,1,plaster);
    }
    boxCrate(-11,-4);
    if (l>1) boxCrate(-18,-3);
    if (l===3) {
      box(19,-28,2,24,dark); pole(19,-28,8,pine);
      fence(-6,-5,3);
    }
    motions.push(t=>{
      const y=round(sin(t*2)*1.5)-25-l*2, x=2;
      const r=11+l*2;
      for (const d of [-1,1]) {
        line(x+d*r,y+1,x+d*6,y+12,ink);
        line(x+d*6,y+14,x+d*14,-8,dark);
      }
      box(x-10,y+11,21,2,ink); box(x-8,y+13,16,3,dark);
      box(x-7,y+15,13,2,timber); box(x-8,y+12,17,1,honey);
      for (let i=-5;i<=5;i+=3) dot(x+i,y+14,gold);
      box(x-r-5,y-4,8,8,ink); box(x-r-4,y-3,6,6,red[2]);
      oval(x,y,r+1,9,ink); oval(x,y,r,8,tan);
      oval(x,y-2,r,6,plaster); oval(x-1,y-3,r-1,4,milk);
      for (let i=-r+3;i<r;i+=6) {
        const h=round(8*Math.sqrt(1-(i/r)**2));
        for (let j=-h;j<=h;j++) {
          const shift=round(-i*.22*(j/h)**2);
          box(x+i-1+shift,y+j,3,1,red[j<0?3:j<h/2?2:1]);
        }
      }
      box(x-r,y+1,r*2,1,ochre);
      box(x-r,y,r*2,1,gold); gem(x,y);
    });
  }
  function shrine(l) {
    shadow(22);
    if (l>1) spire(-14,-3,5,20+l*2,15,red);
    if (l>2) spire(17,-3,5,26,15,red);
    const y=-33-l*2;
    house(0,-2,10,16+l*2,l>2?4:9,13,red,false);
    line(0,y-6,0,y+1,dark); box(-3,y-5,7,2,dark);
    line(-2,y-5,2,y-5,gold); line(0,y-7,0,y,glint);
    const v=-18-l;
    oval(0,v,7,7,dark); oval(0,v,6,6,ochre); oval(0,v,5,5,blue[1]);
    for (let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      oval(4*cos(a),v+4*sin(a),1,1,i%2?rose:aqua);
    }
    gem(0,v);
    arch(0,-2,6,11,tan); door(0,-2,5,10);
    flower(-12,-1,red); flower(10,-1,grape);
    sparkle(0,-21,3+l);
  }
  function school(l) {
    shadow(22);
    if (l>1) spire(-15,-3,5,20,14,grape);
    if (l>2) spire(15,-3,5,22,15,grape);
    drum(0,-2,11,17);
    for (const x of [-7,0,7]) windowPane(x,-8,6,true);
    door(0,-1,4,10);
    // 魔法使いの帽子をかたどった屋根と星晶の飾り。
    for (let j=0;j<22;j++) {
      const w=round(12*(j/21)**2)+1;
      const x=round(10*(1-j/21)**3);
      box(x-w-1,j-41,2*w+3,1,ink); box(x-w,j-41,2*w+1,1,grape[1]);
      box(x-w,j-41,w+1,1,grape[2]); box(x-w,j-41,Math.max(1,w>>1),1,grape[3]);
    }
    oval(0,-19,17,4,ink); oval(0,-20,16,3,grape[1]);
    box(-10,-25,21,3,ochre); box(-10,-25,20,2,gold);
    gem(0,-24); gem(10,-41);
    stamp(-8,-20,['...b...','..bfb..','.bfafb.','bfaacdb','.bacdb.','..bdb..','...b...'],
      {b:ink,f:pearl,a:aqua,c:blue[3],d:blue[1]});
    flower(12,0,blue); flower(-14,-1,grape);
    sparkle(2,-25,5+2*l);
  }
  const types={hall:castle,home,farm,wood,mill,craft,sheep,market,inn,garden,tower,port,shrine,school};
  function draw(ctx,kind,x,y,level=1,time=0,seed=0) {
    const drawKind=types[kind];
    if (!drawKind) return;
    const key=kind==='home'?kind+(seed%84):kind+level;
    let entry=cache.get(key);
    if (!entry) {
      const canvas=document.createElement('canvas');
      const w=kind==='hall'?100:kind==='home'?26:64;
      canvas.width=w; canvas.height=w+6;
      c=canvas.getContext('2d');
      c.translate(w/2,w);
      motions=[];
      drawKind(kind==='home'?seed:level);
      entry={canvas,motions,w};
      cache.set(key,entry);
    }
    ctx.save();
    ctx.translate(round(x),round(y));
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(entry.canvas,-entry.w/2,-entry.w);
    c=ctx;
    for (const move of entry.motions) move(time+seed*.19);
    ctx.restore();
    c=null;
  }
  window.Buildings={draw};
})();
