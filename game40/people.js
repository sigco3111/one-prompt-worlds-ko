// 星灯りのリーヴェ ── 住民の肖像と街歩き
(() => {
  'use strict';
  // 髪・布・虹彩は一人ずつ、影から反射光までを共通の色で描く。
  const ink = '#312039', iris = '#26192d', snow = '#fffcef';
  const palette = s => s.split(' ').map(c => '#' + c);
  const gold = palette('88422d c57732 f6b947 ffe483 fff5be');
  const white = palette('725773 a798b1 d9ccd0 fff3df fffff9');
  const rust = palette('702139 af293e df4644 ff8252 ffc580');
  const teal = palette('194254 136169 1a9890 54c6a1 b6efbb');
  const navy = palette('272242 383567 425491 6084b2 97cbda');
  const plum = palette('361f45 573067 774497 ad68c3 e297dc');
  const skin = palette('9c4745 cf6757 e99673 ffcb94 ffdfad fff0cc');
  const casts = [
    ['73223a a83635 d94d2b f98539 ffbc54',rust,teal],
    ['1a434e 14645f 279166 65bf60 b6e764',teal,gold],
    ['362535 503745 70474b a6745d e2ae7d',navy,teal],
    ['30183f 532251 87265c ca4667 ff866d',plum,gold],
    ['64517e 8a82b3 bbbedf ece9f5 fffcea',teal,rust],
    ['232042 2b3375 2d5aab 3c8eda 87d9ff',navy,gold]
  ].map(([h,c,e]) => [palette(h),c,e]);

  // 細い線をぼかさないよう、塗りも輪郭も整数座標でラスタライズ。
  function brush(ctx) {
    function box(c,x,y,w=1,h=1){
      ctx.fillStyle = c;
      ctx.fillRect(x,y,w,h);
    }
    function line(c,...xy){
      for(let i=0;i<xy.length-2;i+=2){
        const x=xy[i], y=xy[i+1], dx=xy[i+2]-x, dy=xy[i+3]-y;
        const n=Math.max(1,Math.abs(dx),Math.abs(dy));
        for(let k=0;k<=n;k++) box(c,x+Math.round(dx*k/n),y+Math.round(dy*k/n));
      }
    }
    function poly(c,...xy){
      let lo=Infinity, hi=-Infinity;
      xy.push(xy[0],xy[1]);
      for(let i=1;i<xy.length;i+=2){
        lo=Math.min(lo,xy[i]); hi=Math.max(hi,xy[i]);
      }
      for(let y=lo;y<hi;y++){
        const crosses=[];
        for(let i=0;i<xy.length-2;i+=2){
          const a=xy[i+1], b=xy[i+3];
          if((a>y)!==(b>y)) crosses.push(Math.round(xy[i]+(y-a)*(xy[i+2]-xy[i])/(b-a)));
        }
        crosses.sort((a,b)=>a-b);
        for(let i=0;i<crosses.length;i+=2) box(c,crosses[i],y,crosses[i+1]-crosses[i]+1);
      }
      line(c,...xy);
    }
    function part(c,...xy){
      poly(c,...xy);
      line(ink,...xy,xy[0],xy[1]);
    }
    function oval(c,x,y,w,h=w){
      for(let i=-h;i<=h;i++){
        const a=Math.round(w*Math.sqrt(1-(i/(h+.3))**2));
        box(c,x-a,y+i,2*a+1);
      }
    }
    function star(x,y,s=2,c=gold){
      poly(c[0],x,y-s-1,x+1,y-1,x+s+1,y,x+1,y+1,x,y+s+1,x-1,y+1,x-s-1,y,x-1,y-1);
      poly(c[2],x,y-s,x+1,y,x+s,y,x,y+1,x,y+s,x-1,y,x-s,y,x,y-1);
      line(c[3],x,y-s,x,y,x-s,y); box(snow,x,y);
    }
    function jewel(x,y,c,r=3){
      oval(ink,x,y,r+1,r+2); oval(gold[2],x,y,r,r+1);
      line(gold[4],x-r,y,x-1,y-r-1,x+1,y-r-1);
      oval(c[0],x,y,r-1,r); oval(c[2],x,y+1,r-1,r-1);
      box(c[4],x,y+r-1,1); box(snow,x-1,y-1);
    }
    return {box,line,poly,part,oval,star,jewel};
  }

  function bust(ctx,id,happy){
    const {box:b,line:l,poly:p,part:a,oval:o,star,jewel} = brush(ctx);
    const [h,c,e]=casts[id], elder=id===2, boy=id===1, tall=id>=4;
    const coat=elder ? rust : c;
    // 後ろ髪と肩
    if(id===3 || id===4 || id===5){
      a(h[0],13,22,50,24,50,39,54,45,59,47,54,50,58,53,55,58,27,62,6,62,4,56,8,52,3,54,7,45,6,40,11,34);
      p(h[1],14,26,25,45,12,56,14,51,6,52,11,46,8,41);
      p(h[2],46,27,49,40,56,47,50,45,54,51,46,48);
      l(h[3],11,33,10,41,12,45,9,49);
    }
    a(coat[1],1,65,6,56,16,51,23,49,27,46,39,45,43,49,54,53,61,60,63,65);
    p(coat[2],3,64,8,56,18,52,28,54,34,65);
    p(coat[3],6,60,9,56,17,53,13,57);
    a(skin[2],25,40,40,41,40,52,35,60,27,54,22,52,25,47);
    p(skin[1],25,42,40,43,39,50,32,50,26,47);
    p(skin[4],25,46,37,52,34,56,27,52);
    switch(id){
      case 0: // リコのスモックと、生成りのエプロン
        a(white[2],14,51,21,49,29,58,46,58,50,52,54,54,52,65,21,65);
        p(white[3],16,52,21,51,29,59,46,59,49,55,49,63,23,64);
        l(white[4],17,52,24,61,27,60);
        a(white[3],20,49,25,46,35,54,41,48,46,50,45,55,42,58,35,55,30,58,24,56);
        l(rust[2],24,54,30,56,34,54,42,56,44,54);
        a(teal[2],33,56,41,62,42,65,36,65,35,61,34,65,28,65);
        jewel(35,56,teal);
        break;
      case 1: // フィンの葉の外套
        a(teal[1],39,51,45,47,51,48,49,52,55,53,60,62,52,60,54,65,46,65);
        p(teal[2],44,53,49,51,56,58,50,56,52,61);
        a(teal[2],27,51,11,49,12,52,3,54,6,55,0,62,12,60,9,65,25,61,29,65,38,64);
        p(teal[3],25,53,7,55,11,56,3,60,17,57,15,61);
        a(gold[2],18,46,29,51,44,48,48,51,47,57,43,60,39,65,31,61,24,58,18,53);
        p(gold[1],20,50,31,55,45,53,39,57,31,56,41,61,45,57,39,64,25,57);
        l(gold[4],22,49,32,53,42,52);
        l(gold[3],20,52,25,56,38,61);
        jewel(22,55,rust,3);
        break;
      case 2: // ガルドのマントと肩当て
        a(navy[0],5,49,12,39,23,48,41,50,51,42,57,52,65,56,65,66,-1,66,0,54);
        a(rust[1],4,45,14,40,29,49,48,55,55,48,57,58,49,65,19,66,10,59);
        p(rust[2],6,46,13,43,26,50,16,49,31,57,48,59,55,54,51,61,41,63,45,65,23,62,12,57);
        l(rust[3],7,46,16,51,16,50,28,57);
        a(navy[2],-1,57,5,50,13,49,19,51,25,59,27,65,-1,65);
        p(navy[3],0,58,7,51,13,50,17,52,21,57,11,56,2,59);
        p(navy[4],2,57,8,51,13,51,16,53,11,53);
        l(white[3],7,52,11,51,13,51);
        l(gold[2],0,62,10,58,18,58,24,62);
        l(gold[4],3,60,10,57,15,57);
        jewel(26,59,teal,4);
        break;
      case 3: // ミナの星刺繍のケープ
        a(plum[1],13,44,24,44,35,53,41,49,48,46,56,55,62,64,54,62,50,65,34,59,19,65,4,64);
        p(plum[2],15,46,22,48,30,54,17,59,8,62);
        p(plum[3],16,47,22,52,13,57);
        l(gold[2],13,52,11,57,9,61,16,61,33,55,51,61,57,60,49,52);
        l(gold[4],12,57,10,61,18,60);
        a(rust[2],35,54,44,52,48,56,47,61,36,57,26,61,24,54);
        l(rust[3],27,55,34,56,42,54);
        star(36,56,4);
        star(19,57,1);
        break;
      case 4: // スイの重ね襟
        a(rust[1],46,47,50,51,38,65,29,65);
        l(gold[3],48,51,36,65);
        a(white[3],21,45,34,54,48,64,35,65,19,50);
        a(rust[2],19,45,44,65,36,65,16,51);
        l(gold[3],20,48,40,65);
        a(teal[1],20,51,37,65,26,65,18,57);
        l(teal[3],23,56,34,65);
        star(52,57,2);
        break;
      case 5: // ノアの紺青の高い襟
        a(navy[0],9,39,21,44,34,52,42,48,54,41,47,54,57,58,60,65,11,65,18,55);
        p(navy[2],12,42,19,46,31,54,21,53);
        l(gold[2],11,41,18,52,37,59,47,52,52,44);
        l(gold[4],13,43,19,52,27,55);
        p(navy[2],8,57,18,54,34,60,17,57,10,61,14,56);
        l(navy[4],8,56,16,54,20,55);
        l(gold[1],19,58,27,62,35,62,43,60,48,54);
        for(let x=23;x<=40;x+=4)b(gold[4],x,62-Math.round((x-32)**2/40));
        jewel(37,57,teal);
        star(18,56,3);
        break;
    }
    // 頭部の輪郭・耳
    o(ink,31,24,21,20);
    o(h[0],31,24,20,19);
    if(boy){
      a(skin[2],46,32,60,25,57,33,50,38,46,38);
      l(skin[5],50,31,58,27,55,32);
    }
    if(elder){
      a(skin[3],13,23,21,13,43,11,51,20,49,27,51,33,49,44,42,50,26,49,17,43,16,36,13,34);
      p(skin[2],16,26,22,31,25,36,31,43,18,40);
    }else{
      a(skin[4],16,24,24,13,42,11,49,20,48,33,49,37,46,42,39,47,34,48,26,45,20,41,17,36,14,31);
      p(skin[2],16,31,19,29,23,35,23,40,29,45,35,47,27,44,21,40,18,35);
      p(skin[3],19,23,35,16,47,20,47,29,44,27,40,28,39,24,34,28,29,27,23,33);
      p(skin[5],24,32,36,26,39,29,43,37,38,42,32,43,27,40);
    }
    if(boy){
      a(skin[3],21,33,14,31,3,25,4,32,9,38,17,40,21,38);
      p(skin[1],17,34,6,28,8,34,12,37,17,36);
      l(skin[5],5,27,13,32,18,33);
      l(skin[3],11,33,16,35,13,37);
      l(gold[2],8,31,7,35,9,37);
      b(gold[4],8,32);
      jewel(15,39,rust,2);
    } else {
      a(skin[3],20,32,16,29,13,30,13,35,16,39,21,39);
      p(skin[1],15,32,17,32,20,37,16,36);
      l(skin[4],15,35,17,34,18,35,17,37);
      if(id===5){
        l(gold[3],17,38,17,44);
        star(17,44,2);
      }
    }
    // 虹彩の縁と反射光。輪郭の鋭さや笑い方を変える
    function eye(x,y,far){
      const d=far ? -1:1, size=far ? 5:7;
      const X=n=>x+d*n;
      if(!elder){
        l(h[0],X(-1),y-4,X(2),y-6,X(size),y-(happy?5:tall?4:5));
        if(tall||boy) l(h[1],X(0),y-5,X(2),y-5,X(size),y-3);
      }
      if(happy){
        l(iris,X(-1),y+1,x,y+2,X(2),y,X(size-2),y,X(size),y+2);
        l(iris,x,y+3,X(2),y+1,X(size-2),y+1,X(size-1),y+2);
        return;
      }
      const bottom=elder ? 3 : id===5 ? 4 : tall||boy ? 5 : 6;
      b(snow,Math.min(x,X(size)),y+1,size+1,bottom-1);
      b(snow,Math.min(X(1),X(size-1)),y+bottom,size-1);
      const cx=far?x-3:x+4, w=far||elder?1:2;
      b(e[0],cx-w,y+1,w*2+1,bottom);
      b(e[2],cx-w,y+bottom-2,2*w+1,2);
      b(e[3],cx-w+1,y+bottom-1,2*w-1,2);
      b(e[4],cx,y+bottom);
      b(iris,cx,y+1,1,bottom-1);
      b(iris,cx-1,y+1,1,bottom-2);
      l(iris,X(-1),y-1,x,y+1,X(2),y-1,X(size-2),y-1,X(size),y+(tall?1:0));
      l(iris,x,y+2,X(1),y,X(size-1),y);
      b(iris,x,y,1,3);
      b(snow,cx-1,y+1,bottom>5?2:1,elder?1:2);
      if(!elder){
        b(e[4],cx+w,y+bottom-2);
        l(skin[1],X(1),y+bottom,X(3),y+bottom+1);
        if(id===4){
          l(iris,X(-2),y-2,X(1),y+1,X(4),y,X(size),y+1);
          b(skin[4],X(size),y+2);
        }
        if(id===5){
          l(iris,X(-1),y-1,X(2),y,X(size),y+1);
          b(snow,cx-1,y+1);
        }
      }
    }
    eye(24,elder?29:30, false);
    eye(47,elder?29:30, true);
    for(const x of [25,45]){
      b(skin[3],x-2,38,5,2);
      b(skin[2],x-2,38,5);
      b(skin[1],x-1,38); b(skin[1],x+1,38);
      if(happy) b('#ff8673',x-2,39,5);
      if(boy){b(skin[0],x-2,37); b(skin[0],x+1,39); b(skin[1],x,37);}
    }
    l(skin[2],38,36,39,37,37,38);
    b(skin[5],38,36); b(skin[1],38,38);
    if(happy&&id===1){
      p(skin[0],31,40,35,41,41,40,39,44,35,45,33,44);
      p(snow,33,41,40,41,39,43,35,43);
      b(rust[3],35,44,3);
    }else if(happy&&id===5){
      l(skin[0],32,41,35,42,38,42,40,41);
      b(skin[3],35,43,3);
    }else if(happy&&id!==4){
      p(skin[0],32,40,36,41,40,40,38,44,35,44);
      b(snow,34,41,5); b('#fc6d73',35,43,4);
    }else if(boy){
      p(skin[0],32,41,38,41,41,40,39,43,35,43);
      b(snow,34,42,5);
    }else if(id===3){
      o(skin[0],37,42,1,1); b(rust[3],37,43);
    }else if(id===5){
      l(skin[0],34,42,39,42);
      b(skin[3],36,43,3);
    }else if(id===4){
      l(skin[0],33,41,34,42,36,41,38,42,40,41);
      b(skin[3],35,43,3);
    }else{
      l(skin[0],33,41,35,42,38,42,40,41);
      b(skin[3],35,43,3);
    }
    hair(id,happy,{b,l,p,a,o,star,jewel,h});
    // 仕事道具も会話の絵に。小さな肖像でも特徴が伝わるように。
    switch(id){
      case 0:
        a(gold[1],43,65,49,51,53,47,59,47,62,51,62,55,58,65);
        p(gold[2],45,64,50,52,54,48,58,48,60,51,60,55,56,62);
        p(gold[3],47,62,51,52,55,48,58,48,55,51,54,56);
        for(let i=0;i<3;i++){
          const x=53-2*i, y=50+5*i;
          l(gold[0],x,y,x+3,y+1,x+5,y+3);
          l(gold[4],x,y+1,x+4,y+3);
          b(snow,x,y+1);
        }
        a(skin[3],53,64,55,60,61,57,62,59,60,60,62,61,61,63,60,65);
        l(skin[5],55,61,60,58);
        l(skin[1],57,63,61,60);
        break;
      case 1: {
        const x=55,y=happy?40:44;
        a(plum[3],x,y,x-4,y-2,x-5,y-6,x-2,y-6,x,y-4);
        a(plum[3],x,y,x+1,y-5,x+5,y-6,x+4,y-1);
        p(plum[4],x-4,y-5,x-2,y-5,x-1,y-2);
        p(plum[4],x+2,y-4,x+4,y-5,x+3,y-2);
        b(ink,x-1,y-1,2,4); b(ink,x-3,y,2,2); b(ink,x+1,y,2,2);
        b(gold[3],x,y-1); b(snow,x-3,y-4); b(snow,x+3,y-4);
        l(ink,x,y-2,x-1,y-6);
        break;
      }
      case 2:
        l(gold[3],5,63,10,61,18,62);
        b(gold[4],10,61,4); star(12,62,2);
        break;
      case 3: {
        const x=54,y=happy?40:45;
        a(skin[3],44,65,46,58,49,56,48,52,50,51,53,55,58,52,60,52,59,54,62,53,62,56,57,60,55,65);
        l(skin[1],52,58,58,56,60,54);
        l(skin[5],49,52,53,56,58,53);
        l(skin[5],47,59,51,56);
        a(plum[3],43,61,49,60,56,64,55,66,44,66);
        l(gold[3],45,61,49,61,54,64);
        star(x+1,y+1,4); star(x+6,y-5,1);
        b(snow,x+4,y+4); b(snow,x-3,y-3); b(gold[2],x+5,y-2);
        break;
      }
      case 4:
        o(ink,52,71,13); o(gold[2],52,71,12); o(gold[0],52,71,11); o(white[2],52,71,10);
        l(ink,57,62,61,49,62,49,62,51,57,63);
        l(white[4],57,62,61,50);
        l(rust[1],61,49,60,47,57,47,56,51,55,52,55,56,53,59,53,63);
        l(rust[2],57,47,56,51);
        b(snow,62,49);
        break;
      case 5:
        a(navy[3],46,65,49,54,61,51,59,65);
        p(navy[1],48,65,50,56,59,53,57,65);
        l(gold[3],48,63,50,56,59,53);
        l(white[2],50,54,60,52);
        star(54,60,2);
        break;
    }
  }

  function hair(id,happy,{b,l,p,a,o,star,jewel,h}){
    const [z,s,m,k,v]=h;
    switch(id){
      case 0: {
        // リコ ─ 空気を含んだ白い三角巾と焼き色の三つ編み
        a(white[2],5,31,7,20,11,10,17,5,25,3,34,3,43,6,48,11,47,15,26,21,16,32,9,36);
        p(white[3],7,27,10,17,15,10,20,7,28,4,38,5,46,10,32,9,22,13,15,18);
        p(white[4],10,20,13,12,20,7,29,4,34,5,24,8,17,15,18,11);
        l(white[1],7,29,11,23,12,26,14,20);
        a(white[3],9,30,2,35,2,41,9,39,6,46,10,46,15,37);
        l(white[1],4,39,9,34,8,39,12,36);
        l(rust[2],3,37,4,39,6,39);
        l(rust[2],10,44,12,40);
        a(s,39,10,46,10,51,15,54,23,53,33,50,40,48,40,49,30,43,26,40,21,38,15);
        p(m,42,12,47,13,51,17,53,23,52,28,50,23,48,29,42,22);
        l(k,44,14,47,17,50,22);
        l(v,47,18,50,20);
        a(s,8,27,14,18,24,11,36,8,43,10,45,13,44,20,47,24,44,24,40,20,39,25,35,28,36,24,34,20,30,24,22,27,22,33,19,39,18,33,14,30,12,36,10,33);
        p(m,10,27,15,19,24,13,36,9,43,11,40,14,39,20,37,17,37,22,34,16,30,21,23,25,20,24,21,30,18,28,15,28,12,32);
        p(k,12,25,19,17,29,12,36,10,40,11,35,14,30,18,24,21,26,18,20,22,16,22);
        l(z,22,28,25,23,30,21,34,16);
        l(z,39,20,40,16,42,14);
        l(k,18,28,20,24);
        l(v,15,22,21,17,19,21,23,18,25,18,29,15,27,18,34,14);
        b(snow,20,18,2); b(v,35,14,2,2); b(v,12,26,2);
        l(rust[2],8,23,15,15,21,11,30,8,38,7);
        l(white[4],10,20,14,16);
        // 編み目
        for(let i=0;i<4;i++){
          const x=[15,13,15,18][i], y=35+i*6;
          a(s,x-3,y-2,x,y,x+3,y-1,x+5,y+3,x+3,y+6,x,y+7,x-5,y+4,x-5,y+1);
          p(m,x-4,y+1,x-2,y,x+2,y+3,x+1,y+5,x-3,y+3);
          l(k,x-4,y+2,x-2,y+1,x+1,y+3);
          l(z,x+3,y+2,x,y+5,x,y+6);
          l(k,x+2,y+2,x+3,y+1);
          b(v,x-3,y+1,2);
        }
        a(teal[2],21,58,25,56,28,61,22,61,18,65,14,63,15,60);
        b(teal[4],17,60,4);
        jewel(21,60,rust,2);
        break;
      }
      case 1: {
        // フィン ── 木漏れ日の跳ね毛と一輪の花
        a(s,15,33,10,30,11,26,5,27,10,21,6,20,11,16,8,13,17,11,15,7,24,8,25,4,34,6,38,3,44,8,50,8,49,13,55,17,53,19,57,24,51,23,53,27,49,32,48,25,43,24,40,19,39,24,36,29,34,24,31,25,27,26,30,21,23,25,20,30,19,36,16,31);
        p(m,11,24,13,20,9,20,15,15,11,14,21,12,18,9,28,10,26,5,34,8,38,5,44,9,48,9,46,13,54,17,50,19,54,22,49,21,50,25,46,21,43,22,42,17,40,15,38,21,36,25,34,20,30,24,33,18,23,23,24,19,17,25,17,21);
        p(k,12,20,18,15,15,14,24,12,21,10,29,11,28,7,35,10,38,6,41,9,38,11,43,12,39,15,35,13,32,17,33,15,24,20,27,16,20,18,23,14);
        p(k,43,14,48,16,49,19,44,18,45,20);
        l(z,20,28,23,22,26,20);
        l(s,13,23,20,21,18,24,26,19);
        l(v,15,18,21,15,20,17,25,14,28,14,28,16,34,12);
        l(v,24,10,31,11,29,9,32,10);
        l(v,42,14,45,15,43,16,47,17);
        b(snow,25,14,2); b(snow,32,13); b(v,33,18,2);
        b(v,11,20,2); b(v,36,15); b(v,18,22);
        l(h[0],34,8,33,5,29,2,25,2,21,4);
        l(h[1],35,7,34,5,30,1,25,1);
        a(k,13,23,7,16,7,12,13,15,15,20);
        l(v,8,14,12,21);
        a(m,14,23,19,19,23,19,21,24,16,26);
        l(k,15,24,20,21);
        for(const [x,y] of [[14,20],[17,22],[16,26],[12,26],[11,22]]){
          o(rust[0],x,y,3); o(rust[2],x,y,2); b(rust[3],x-1,y-1,3,2);
          b('#ffefc4',x-1,y-1);
        }
        o(gold[1],14,23,2); o(gold[3],14,23,1); b(snow,13,22);
        break;
      }
      case 2: {
        // ガルド ── 年輪の皺、厚い眉、白くなった髭
        a(z,13,30,9,26,9,18,6,17,12,13,11,7,18,8,22,3,28,5,34,2,42,4,50,4,48,8,56,12,52,14,53,18,50,24,47,18,43,16,38,17,30,15,25,18,21,25,20,34,17,30);
        p(s,12,26,11,19,9,17,16,14,13,8,21,10,22,5,30,9,28,6,37,4,43,7,48,5,46,9,54,12,47,13,51,16,44,15,36,16,30,13,23,16,18,24,17,29);
        p(m,10,17,18,15,14,10,21,12,27,10,23,6,33,11,30,7,37,5,44,8,42,10,49,11,44,13,30,11,20,16,19,19,16,22,17,18);
        l(k,14,16,20,15,19,13,28,12,32,13);
        l(k,31,7,35,9,33,7,36,6,40,8);
        l(v,15,11,19,13,23,13);
        l(white[2],13,22,16,21,14,25,17,24,18,28);
        l(white[1],11,23,14,28,13,24,16,26);
        l(skin[2],32,19,39,20,44,19);
        l(skin[4],33,21,40,21);
        l(skin[2],35,23,36,27);
        l(skin[1],31,35,36,30,39,31,40,35,43,37,39,39,34,38);
        p(skin[4],36,32,38,32,39,35,41,36,35,36);
        l(skin[5],36,35,38,35);
        l(skin[1],21,33,23,32,20,31);
        l(skin[1],49,32,47,31,49,30);
        p(z,21,25,24,23,30,23,34,25,34,28,27,26,24,26,23,27);
        p(z,40,25,44,23,48,23,50,25,48,27,45,26,40,28);
        l(m,22,25,26,24,33,26);
        l(m,41,26,46,24,48,24);
        l(k,24,24,29,24);
        l(skin[1],25,34,29,35,32,34);
        l(skin[1],41,34,44,35,47,34);
        a(z,17,34,23,39,29,40,35,38,39,39,43,38,47,39,50,35,51,42,49,50,46,49,43,54,41,53,37,57,32,55,28,56,23,52,20,52,17,46,15,45,16,39,14,36);
        p(s,18,38,23,42,32,44,40,43,48,40,49,44,44,50,45,46,41,51,40,50,36,55,31,52,27,53,22,47,22,49,18,45);
        p(m,17,39,24,44,31,46,27,47,33,51,29,51,23,46,24,49,18,44);
        l(k,18,42,22,45,21,42,27,46);
        l(white[1],27,48,34,53,32,50,36,52,39,50);
        a(s,19,36,25,38,30,36,34,36,38,39,41,37,45,37,48,39,51,38,50,42,46,44,42,43,38,41,32,43,26,44,22,42);
        p(m,21,38,25,39,31,37,34,37,36,39,30,41,25,42);
        l(k,22,39,27,40,32,38,35,38);
        l(k,40,39,43,38,47,41,49,40);
        if(happy){
          p(ink,29,43,37,40,46,43,42,47,39,49,36,49,33,47);
          p(snow,32,43,37,41,43,43,41,44,34,44);
          p(rust[1],34,46,43,45,39,48,36,48);
          b(rust[3],36,47,5);
        } else {
          l(ink,32,43,38,41,44,43,41,44,36,45,33,44,32,43);
          p(snow,33,43,37,42,43,43,39,44,36,44);
        }
        break;
      }
      case 3: {
        // ミナ ── ふた色の房と、内側に星を縫った魔法帽
        a(s,42,17,51,22,51,32,54,39,51,46,56,52,52,56,48,55,46,51,48,44,50,39,48,27,44,24);
        p(m,49,24,50,33,52,38,49,45,50,50,54,52,51,54,47,52,48,48,50,40);
        l(k,51,35,52,38,50,41);
        a(s,11,21,43,15,47,20,49,28,45,27,43,24,44,28,37,27,35,24,34,27,29,26,30,25,25,27,23,25,21,37,18,44,19,49,23,48,23,53,18,56,11,53,8,48,10,43,12,39,9,34);
        p(m,13,20,40,19,43,26,39,25,35,22,33,25,23,24,19,38,16,42,16,49,20,52,16,54,11,51,10,47,15,38,13,32);
        p(k,14,23,35,20,31,23,24,23,18,27,16,32,14,32);
        l(k,15,34,14,40,12,45,11,49,15,52);
        l(v,13,42,18,41,15,44,17,43);
        l(z,12,31,12,39,10,42);
        a(plum[1],1,24,11,18,17,16,14,7,6,9,11,4,21,1,33,2,44,8,51,15,59,19,63,24,60,27,52,30,45,23,26,21,15,23,7,29,2,28);
        p(plum[2],4,23,13,19,21,16,15,6,10,7,16,4,25,2,33,4,46,12,32,10,21,15,49,14,39,15,26,16,12,21,7,26);
        p(plum[3],13,6,22,2,29,3,19,5,22,6,25,12,17,6);
        l(plum[4],11,6,19,3,24,3);
        l(plum[0],4,27,17,20,25,18,36,17,47,18,57,22,61,25);
        p(plum[0],49,22,57,24,60,27,52,29);
        l(plum[3],4,24,13,20,25,17,40,16,54,19);
        l(gold[2],2,26,17,20,24,19,35,18,48,19,57,22,62,25);
        l(gold[4],7,24,13,21,24,19);
        a(rust[1],17,12,28,10,38,10,46,11,50,15,39,14,28,14,18,16);
        l(rust[3],19,13,29,11,42,11);
        l(rust[2],20,14,33,12,46,13);
        star(20,14,5);
        star(30,12,1);
        star(55,26,1);
        l(gold[2],9,6,7,10,7,13);
        star(7,14,2);
        a(plum[2],11,35,14,32,19,34,24,33,23,39,19,38,13,41);
        star(18,36,3);
        break;
      }
      case 4: {
        // スイ ── 雪色の耳、長い垂れ髪と朱の飾り紐
        a(m,36,13,45,6,53,1,54,15,50,23);
        p(k,43,11,52,3,53,13,50,16);
        a('#cf7c91',43,13,51,5,50,17);
        l(v,47,14,50,11,49,14,51,12);
        a(m,41,12,51,18,51,35,55,42,51,46,55,52,53,58,50,59,54,64,48,63,45,57,47,51,46,43,49,39,49,30);
        p(k,45,15,50,19,50,37,53,41,50,43,51,49,50,54,48,51,47,44,50,40,49,37);
        a(m,9,29,7,23,11,15,19,9,33,5,43,9,50,16,51,25,49,33,46,24,39,18,40,24,35,29,36,25,33,21,29,25,24,26,25,21,22,27,20,34,22,40,20,49,24,57,21,54,21,59,26,65,17,64,12,59,8,59,6,56,6,48,10,42,8,37);
        p(k,11,30,10,20,19,10,32,6,42,10,47,14,50,22,46,20,44,18,46,21,40,17,38,14,39,22,36,24,35,18,29,23,27,23,28,18,22,22,20,32,17,39,18,46,14,52,17,59,21,63,16,61,11,55,10,57,7,55,8,49,13,43,12,35);
        p(v,16,18,23,10,33,7,43,11,36,10,39,13,34,11,28,14,30,11,23,16);
        l(v,19,24,26,18,24,21,29,16,33,16,32,18,36,14);
        l(v,40,15,45,15,47,18);
        l(v,13,30,13,35,15,37,15,41,9,51,11,48,10,53);
        l(v,17,46,14,52,15,57);
        l(s,18,42,14,52,16,56);
        l(s,11,40,11,44,8,48);
        l(s,19,19,17,24,19,32);
        a(k,11,23,6,14,6,1,16,5,24,11,23,15);
        p(v,7,3,16,6,21,10,16,9,13,7,10,15);
        a('#cf7c91',10,17,9,5,17,10,20,14,14,19);
        p('#ffb3af',11,8,17,12,13,16,11,13);
        p(v,11,20,9,14,14,16,13,13,17,16,20,14,16,20);
        l(rust[1],10,23,8,31,10,39,9,45);
        l(rust[2],14,25,16,33,16,36,14,43);
        l(gold[2],10,24,10,32,15,36,18,34,18,31);
        jewel(10,40,rust,2);
        jewel(16,35,gold,2);
        for(const [x,y] of [[15,20],[19,23],[18,27],[13,27],[11,23]]){
          o(rust[0],x,y,3); o(rust[2],x,y,2);
          b(rust[3],x-1,y-2,2,2); b(snow,x,y-1);
        }
        star(15,24,3);
        break;
      }
      case 5: {
        // ノア ── 夜空を写す髪と星座の金鎖
        a(s,11,32,6,33,10,28,6,27,10,20,9,15,13,15,14,10,19,10,21,5,28,6,34,2,41,5,48,5,46,9,52,12,56,22,52,21,53,30,49,26,46,20,43,17,41,21,40,29,37,25,36,20,34,25,28,29,30,24,25,27,23,34,26,40,21,37,18,31,16,29,13,31);
        p(m,10,29,13,24,8,26,12,20,11,16,16,15,16,11,22,11,23,6,30,8,34,3,40,8,46,6,43,9,50,12,53,19,49,16,50,23,44,14,40,16,38,22,38,16,34,22,30,26,33,18,27,24,24,24,21,29,20,33,17,27,13,26);
        p(k,14,20,22,14,19,14,25,11,25,8,30,10,36,6,35,10,41,10,37,13,34,15,34,13,27,18,28,15,24,19,20,21,22,18);
        l(k,44,11,49,13,50,16,46,13,47,15);
        l(v,11,23,17,20,16,22,22,18,24,18,27,15,25,19,32,15,31,17,35,14);
        l(v,21,11,25,11,25,10,29,12);
        l(v,45,13,47,13,50,15);
        l(s,16,22,14,26,20,24,25,20);
        l(z,33,24,35,18,38,14);
        l(gold[1],12,14,13,23,19,26,25,24,32,18,34,14);
        l(gold[2],13,14,14,22,18,24,25,23,31,18);
        star(16,24,4);
        star(26,22,2);
        b(snow,14,18); b(snow,23,24);
        break;
      }
    }
  }

  const portraits = new Map();
  function portrait(ctx,id,happy=false){
    const key = id*2 + (happy?1:0);
    if(!portraits.has(key)){
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 64;
      bust(canvas.getContext('2d'),id,happy);
      portraits.set(key,canvas);
    }
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(portraits.get(key),0,0);
    ctx.restore();
  }
  // 列は左から右、足元の真上を中央の9列目とする。
  // 各人の頭頂部に、正面・横・後ろの各図案をつなぐ。
  const heads = [
    [
      [
        '......XXXXX......',
        '....XXwwwwwXX....',
        '...XwwwwwwwWtX...',
        '..XwwwtRRRRRtWX..',
        '..XwtRMMMMMmmRX..',
        '..XwRMvvMMmMmmX..'
      ],[
        '..XHMMmMhmMmmHX..',
        '.XXHmmhabbmhahX..',
        '.XwhHhabbbaaaHX..',
        '.XthHakbbbkbahX..',
        '..XMHaibbbibbX...',
        '..XHmobbabbobX...',
        '..XhHXbbbbbXX....',
        '...X..XXXXX......'
      ],[
        '..XwtRMMMmMhHMX..',
        '..XwWtHmhhbaaHX..',
        '.XwwtHmaabbbaaX..',
        '.XwtHhHakbbbkX...',
        '..XHMHaaibbbibX..',
        '..XhmHXaobbobX...',
        '..XHHhXXbbbXX....',
        '...XX...XXX......'
      ],[
        '..XwwwwwwwwtWtX..',
        '..XtWWttttttWWX..',
        '..XtwwwttwwttWX..',
        '..XHMtwwwtHHmHX..',
        '..XHMtwttwHmmX...',
        '...XhmHtWhmhX....',
        '....XXhhhhhX.....',
        '......XXXXX......'
      ]
    ],[
      [
        '.....XX..X.......',
        '....XMMXXvXX.....',
        '...XmvMvMMmmXX...',
        '..XMMvMMMMMmHXX..',
        '.XXmMmmMMmMmHX...',
        '..XrRMmMMmmHmXX..'
      ],[
        '.XRYRmMmhHmHmmX..',
        '..XrmmhaabhahHX..',
        'XXXmHhaabbbbahXXX',
        'XbaHHakbbbkbshbaX',
        '.XaGHaibbbibbsaX.',
        '..XXhobbabbobXX..',
        '....HXbbbbbXh....',
        '......XXXXX......'
      ],[
        '.XRYRMMmmmhMmmX..',
        '..XrmmMmHhbaahX..',
        'XXXmHmHHabbaaaX..',
        'XbaXXhHakbbbkX...',
        '.XabGaHaibbbibX..',
        '..XXhsHaobbobX...',
        '....XHhXbbbXX....',
        '.....XX.XXX......'
      ],[
        '..XmMMmMmmMMRYRX.',
        '..XHmmmMmHmHmrX..',
        'XXXmHHmHmmHmHHXXX',
        'XaHHmHHmHHhHHHaaX',
        '.XaHhHhHHhHHhGaX.',
        '..XXHhHhHHhHHXX..',
        '....XHhhhHhhX....',
        '.....XXhXXXX.....'
      ]
    ],[
      [
        '......XX.XX......',
        '...XXXMMXmmXXX...',
        '..XMvvMMMMMmmX...',
        '..XmmMmHmmHHHHX..',
        '.XmHHHhHHhhhHHX..'
      ],[
        '..XHHhassaashHX..',
        '..XtHaaaaaaaatX..',
        '..XtXhhhaaahhhX..',
        '..XsHaaaaaaaaHX..',
        '..XaHakabbakaHX..',
        '..XshaaaaaaaahX..',
        '...XHmhhHmmhHX...',
        '...XHHXwwwXHHX...',
        '....XhHmmmHhX....',
        '.....XXhhhXX.....'
      ],[
        '..XHHHHHhassahX..',
        '..XtmHHhaaaaaaX..',
        '..XttmmHhhhaahhX.',
        '..XsHHHaaaasaHX..',
        '..XaaHhakabbakX..',
        '..XssHHaaaaaabbX.',
        '...XHmmmhhHmmhX..',
        '...XhHHHhXwwwXX..',
        '....XhHHmHmmhX...',
        '.....XXXhhhXX....'
      ],[
        '..XHHmmmHmmmHHX..',
        '..XtmHHHmHHHmtX..',
        '..XtttmmmmmtttX..',
        '..XsHtttttttHsX..',
        '..XaHHmmmmmHHsX..',
        '...XhHHmmHHhhX...',
        '....XHhhHhhHX....',
        '.....XXXXXXX.....',
        '.................',
        '.................'
      ]
    ],[
      [
        '....XXXXXX.......',
        '...XYXEDDCX......',
        '.....XEDDCCX.....',
        '....XDEDDCCCX....',
        '...XDGrrRrrrCX...',
        '..XEGYGrCCCCCCX..',
        '.XGDGGDdddddCCGX.',
        'XGGDDmmmmmmmddGGX'
      ],[
        '.XXmMMmMmmmHmXXX.',
        '..XHmakaaakamHX..',
        '..XmHaibbbibaHX..',
        '..XHmobbabbobHX..',
        '..XHmXbbbbbXHmX..',
        '.XHmHX.XXX.XHhmX.'
      ],[
        '.XXmMMMMmmmmHXXX.',
        '..XHhmmakaaakHX..',
        '..XmHHsaibbbibX..',
        '..XHmHhaobbobX...',
        '..XHmHhXbbbXX....',
        '.XHmHHX.XXX......'
      ],[
        '.XXmMMMmMMmmHXXX.',
        '..XHmmmMmmmmHHX..',
        '..XmHhmHhHhmhmX..',
        '..XHmhmhHhmhhHX..',
        '..XHmhHmhHmHhmX..',
        '.XHmHHmhHhmHHhmX.'
      ]
    ],[
      [
        '..XX........XX...',
        '..XMX..XXX.XMX...',
        '..XvaXXvvvXaMX...',
        '..XvavvvvMMmMX...',
        '..XvMMvMvMvvMMX..',
        '.XMMMvMMvmmMmmX..'
      ],[
        '.XMRRMMmmhmMMmX..',
        '.XRYRMhaabbmhMX..',
        '.XMrmmabbbbbamX..',
        '.XmGmbkbbbkbaMX..',
        '.XmRmbibbbibbmX..',
        '.XmmHobbabbobmX..',
        '.XmMmXbbbbbXHmX..',
        '.XmMHhXXXXXhmMX..'
      ],[
        '.XMRRMMMMmMMmmX..',
        '.XRYRMMmmhhhmmX..',
        '.XMrmMmhabbbaaX..',
        '.XmGmMmakbbbkX...',
        '.XmRmMmaibbbibX..',
        '.XmmHmhHobbobX...',
        '.XmMmHmHbbbXX....',
        '.XmMMmhHXXX......'
      ],[
        '.XMvMMMvMvMRRmX..',
        '.XMMmMMmMMmRYRX..',
        '.XmMmMmmMmmmrmX..',
        '.XmmHMmmHmHmGmX..',
        '.XmMmmHmhmHmRmX..',
        '.XmHmmMhmhmHhmX..',
        '.XmMmHmmmHmmHmX..',
        '.XmMhmmhHmhHmMX..'
      ]
    ],[
      [
        '.....XXX.XX......',
        '....XMmMXMmXX....',
        '...XMMvMMmmMHX...',
        '..XMMvMMMmHmmXX..',
        '.XGMvMMmmHMMmHX..',
        '..XGMMmMmHhMmHX..'
      ],[
        '.XGYGGmMhhHmHHX..',
        '..XGmHmHaahHahX..',
        '..XHmhhaabbhaaX..',
        '..XahakbbbkbaaX..',
        '..XGhaibbbibaX...',
        '...YhabbabbabX...',
        '....XXbbbbbXX....',
        '......XXXXX......'
      ],[
        '.XGmMMGmMhHmHHX..',
        '..XGGGYGHhabhaX..',
        '..XHmHGHaabbaHX..',
        '..XHhahakbbbkX...',
        '..XhaGhaibbbibX..',
        '...XhYhHabbaaX...',
        '....XhhXbbbXX....',
        '.....XX.XXX......'
      ],[
        '.XHmMMmMMmHmmHGX.',
        '..XHmHmHHmHHhGX..',
        '..XHhHHHhmHHhHX..',
        '..XaHhHhhHHhHaX..',
        '..XXhHhHhHhhHGX..',
        '...XHhHhHhHhHY...',
        '....XXXhHhhXX....',
        '.......XX.X......'
      ]
    ]
  ];

  function paintFrame(ctx,id,side,back,act,phase){
    ctx.translate(16,30);
    const {box:b,line:l,part:a,oval:o,star} = brush(ctx);
    const [h,c,e] = casts[id];
    const [h0,h1,h2,h3,h4] = h;
    const [c0,c1,c2,c3] = c;
    const colors = {
      X:ink, h:h0,H:h1,m:h2,M:h3,v:h4, d:c0,C:c1,D:c2,E:c3,
      s:skin[1], a:skin[3], b:skin[4], o:'#fa815c', k:iris, i:e[1],
      W:white[1],t:white[2],w:snow,r:rust[1],R:rust[2],G:gold[2],Y:gold[4]
    };
    const walk=act==='walk', joy=act==='joy', work=act==='work';
    const step=walk?[0,1,2,1,0,-1,-2,-1][phase]:0;
    const bounce=joy?[0,-1,-3,-4,-4,-3,-1,0][phase] : 0;
    const reach=work?[0,1,2,2,1,1,0,0][phase]:0;
    const bob=walk?Number(step===0):work?Number(reach===2):joy?0:phase%2;
    const blink=joy||(!walk&&!work&&phase>1);
    const bulky=id===2, wide=bulky?4:3, flowing=id===3||id===4||id===5;
    const round=side?2:wide;
    ctx.translate(0,bounce);
    // 靴。正面で左右交互に持ち上げ、横歩きでは歩幅を見せる。
    function boot(d){
      const x=side?d*(walk?step:1):d*2;
      const y=walk? (d*step>0 ? -2 : 0) : joy&&d===1?-1:0;
      b(ink,x-1,y-5,3,6);
      b(ink,x+(side?1:d===-1?-2:1),y-1,2,2);
      b('#864236',x,y-3,1,3);
      b('#b46232',x+(side?1:d===-1?-1:0),y-1,2);
    }
    boot(-1); boot(1);
    ctx.translate(0,bob);
    function hand(d){
      let x=side?d*(-step+1):d*(wide+1);
      let y=-5;
      if(walk&&!side) y += Math.round(d*step/2);
      if(joy){x=d*(wide+4); y=-12;}
      if(work){x=side?3+reach:d*(3+reach); y=-8+reach;}
      const shoulder=(side?0:d*round);
      const sleeve=bulky?navy:(id===0||id===1?white:c);
      const button=bulky?gold[2]:sleeve[3];
      l(ink,shoulder-2,-10,x-2,y,x+1,y,shoulder+2,-10);
      l(sleeve[0],shoulder,-10,x,y);
      l(sleeve[1],shoulder+1,-10,x+1,y);
      l(sleeve[2],shoulder-1,-10,x-1,y);
      l(sleeve[2],shoulder,-10,x,y);
      b(ink,x-1,y-1,3,3);
      b(button,x-1,y-1,2);
      b(skin[3],x,y);
      b(skin[4],x-1,y);
    }
    if(!side||joy) hand(-1);
    // 襟から裾。各職業の色が遠くからでも見えるように。
    if(flowing||back||bulky){
      const cape=bulky?rust:c;
      const fx=side?-(walk?6:4):-wide-1;
      a(cape[1],-round,-11,round,-11,round+1,-4,fx,-4,fx+1,-7);
      l(cape[2],-round,-10,fx+1,-5,fx+2,-6);
      if(id!==4)b(gold[2],fx,-5,2);
    }
    const cloth=bulky&&back?rust:c;
    b(ink,-round,-11,round*2+1,9);
    b(cloth[1],1-round,-10,round*2-1,7);
    b(cloth[2],1-round,-9,round+1,5);
    b(cloth[3],1-round,-9,1,4);
    const f=side?1:0;
    if(!back){
      switch(id){
        case 0:
          b(white[2],f-2,-9,4,6);
          b(white[3],f-2,-8,3,5);
          b(teal[1],f-1,-9,2,2);
          b(teal[3],f,-9);
          break;
        case 1:
          l(gold[1],f-2,-9,f,-7,f+2,-9);
          b(gold[3],f-2,-9,4);
          b(gold[2],f-1,-8,2);
          b(ink,f-2,-5,4);
          b(gold[2],f,-5);
          break;
        case 2:
          b(rust[1],f-3,-10,6,3);
          b(rust[2],f-2,-8,5);
          b(navy[3],f-2,-7,4,2); b(navy[4],f-2,-7,2);
          b(gold[2],f-1,-5,2);
          b(gold[4],f-2,-9);
          break;
        case 3:
          b(plum[3],f,-7,1,3);
          b(gold[2],f-2,-4,4);
          b(rust[2],f-1,-9,3,2);
          b(gold[3],f,-8);
          break;
        case 4:
          l(white[3],f-2,-9,f+1,-6);
          l(rust[2],f+1,-9,f-2,-6);
          b(rust[1],f-2,-6,4,2);
          b(gold[2],f-2,-6,4);
          break;
        case 5:
          l(gold[2],f-2,-9,f,-7,f+1,-8);
          b(teal[3],f,-7);
          b(gold[2],f,-5);
          break;
      }
    }else{
      if(id===0) b(white[3],-3,-6,7);
      if(id===3||id===5) l(gold[2],-2,-4,0,-5,2,-4);
      if(id===4) b(rust[2],-2,-6,5,2);
      if(id===1) b(gold[2],-3,-9,7,2);
    }
    hand(1);
    // 向きによって変わる耳、帽子、前髪。立ち止まったときは瞬きもする。
    const stamp=heads[id][0].concat(heads[id][back?3:side?2:1]);
    const shift=side&&work&&reach===2?1:0;
    for(let j=0;j<stamp.length;j++){
      const y=j-(id===2?24:23);
      for(let i=0;i<17;i++){
        const key=stamp[j][i], x=i-8+shift;
        if(key==='.') continue;
        if(back&&id===0&&j>=3&&j<=5&&i>2&&i<14){
          b(i<5||i>11?white[2]:snow,x,y);
          continue;
        }
        if(key==='k'||key==='i'){
          if(blink){
            b(skin[4],x,y);
            if(key==='k') b(iris,x-1,y,2);
          }else{
            b(snow,x-1,y);
            b(colors[key],x,y);
          }
        }else b(colors[key],x,y);
      }
    }
    if(joy&&!back&&!bulky) b(skin[0],side?2:0,-12);
    const sway=walk?Math.sign(step):0;
    if(id===0){
      const x=side?-5:back?4:-4;
      l(ink,x-1,-12,x-1+sway,-7,x+sway,-6,x+1+sway,-7,x+1,-12);
      l(h1,x,-12,x+sway,-8);
      b(h3,x-1,-11,2); b(h2,x+sway,-9,2);
      b(teal[2],x+sway-1,-7,3);
      b(teal[4],x+sway,-7);
    }
    if(id===3||id===4){
      for(const d of (side?[-1]:[-1,1])){
        const x=5*d;
        l(ink,x-1,-12,x-1+sway,-8,x+sway,-7,x+1+sway,-8,x+1,-11);
        l(h2,x,-12,x+sway,-8);
        b(h3,x,-10);
      }
    }
    if(work&&!back){
      ctx.translate(side?4+reach:0,-7+reach);
      switch(id){
        case 0: // 焼きたてのパン
          o(ink,0,0,4,2); b(gold[0],-3,0,7);
          b(gold[2],-3,-1,7); b(gold[3],-2,-2,5);
          b(snow,-2,-1); b(snow,0,-1);
          break;
        case 1: // 花束
          l(teal[0],1,-4,0,2,-2,-1);
          o(rust[1],1,-3,2); o(rust[3],1,-3,1);
          b(gold[3],1,-3); b(h3,-2,-1,2);
          break;
        case 2: // 旅の茶碗
          b(ink,-2,-2,5,4); b(navy[4],-1,-1,3,2);
          b(white[3],-2,-2,5); b(gold[1],-1,-2,3);
          b(snow,1-reach,-4-reach);
          break;
        case 3: // 魔法の光
          l(ink,0,2,2,-3); l(gold[2],0,1,2,-3);
          star(2,-3,1+reach,plum); b(snow,-2,-2-reach);
          break;
        case 4: // 刺繍枠
          o(gold[0],0,-1,3); o(white[3],0,-1,2);
          b(rust[2],-1,-2,3,2); b(gold[3],0,-1);
          b(snow,2,-3-reach,1,3);
          break;
        case 5: // 星図
          b(ink,-3,-2,7,4); b(navy[2],-2,-2,5,3);
          b(gold[3],0,-2,1,3); b(snow,-2,-1);
          b(snow,1,-2);
          break;
      }
    }
  }
  // 同じ動作で切り替わるコマは一枚の短冊にしておく。
  const strips = new Map();
  function strip(id,side,back,act){
    const key=id+'-'+(side?1:back?2:0)+'-'+act;
    if(!strips.has(key)){
      const sheet = document.createElement('canvas');
      const count = act==='idle' ? 4 : 8;
      sheet.width=32*count;
      sheet.height=32;
      const ctx=sheet.getContext('2d');
      for(let phase=0;phase<count;phase++){
        ctx.save();
        ctx.translate(32*phase,0);
        paintFrame(ctx,id,side,back,act,phase);
        ctx.restore();
      }
      strips.set(key,sheet);
    }
    return strips.get(key);
  }
  function draw(ctx,id,t=0,dir='down',act='idle'){
    const side=dir==='left'||dir==='right', back=dir==='up';
    const phase=act==='idle' ? (Math.floor(t*1.8)%2 + (t%3.9>3.76 ? 2:0))
              : Math.floor(t*(act==='joy'?12:act==='walk'?10:7))%8;
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    if(dir==='left') ctx.scale(-1,1);
    ctx.drawImage(strip(id,side,back,act),32*phase,0,32,32,dir==='left'?-17:-16,-30,32,32);
    ctx.restore();
  }
  window.People = {portrait,draw};
})();
