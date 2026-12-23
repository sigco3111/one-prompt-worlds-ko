/* 旅の地図と帰り道。解放した姿だけを別布に描き、土地の絵には焼き込まない。 */
(() => {
  'use strict';
  const ink='#151337',gold='#ffd483',sun='#fff5b6',aqua='#98fff1';
  const names=['','crown','mio','shirabe'], keys=['','crown','mio','echo'];
  let c;

  function at(x,y,s=1,angle=0){
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(s,s);
  }
  function pop(){ c.restore() }
  function path(d,fill,line,width=3){
    const p=new Path2D(d);
    if(fill){ c.fillStyle=fill; c.fill(p) }
    if(line){ c.strokeStyle=line; c.lineWidth=width; c.stroke(p) }
  }
  function stroke(d,line,width=3){ path(d,null,line,width) }
  function oval(x,y,w,h,col){
    c.fillStyle=col; c.beginPath(); c.ellipse(x,y,w,h,0,0,Math.PI*2); c.fill();
  }
  function halo(x,y,r,col){
    const light=c.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,col); light.addColorStop(1,col.slice(0,7)+'00');
    oval(x,y,r,r,light);
  }
  function star(x,y,r,col=sun){
    at(x,y,r); path('M0 -1Q.1 -.1 .83 0Q.1 .1 0 1Q-.1 .1 -.83 0Q-.1 -.1 0 -1',col); pop();
  }
  function ground(){
    oval(0,5,123,21,'#0b1238b0');
    stroke('M-117 5Q-107 -10 -49 -10M59 -10Q111 -9 117 5Q89 30 -35 20M-65 18L-89 15',gold,2.4);
    star(-112,10,11); star(72,19,7);
  }

  // 月兎の耳、船のマスト、灯火は、番人に会う前にも訪れた土地のしるし。
  function ears(x,y,s){
    at(x,y,s,.04);
    for(const side of [-1,1]){
      at(side*9,0,1,side>0?.37:-.29);
      path('M-6 2C-19 -33 -7 -59 3 -56Q20 -50 7 2Z','#fffbeb',ink,4);
      path('M-3 -6Q-10 -50 2 -46Q9 -41 3 -7Z','#ff9ca6');
      pop();
    }
    pop();
  }
  function sprig(x,y,s,dir){
    at(x,y,s); c.scale(dir,1);
    path('M0 0Q16 -3 41 -21Q18 -24 6 -11Q10 -21 0 -36Q-13 -28 0 0','#268e82',ink,3);
    stroke('M2 -3L24 -15M0 -8L-1 -22',aqua,2.5);
    star(15,-8,8); pop();
  }
  function boat(x,y,s){
    at(x,y,s);
    stroke('M-72 6Q0 15 56 8M-30 18H17M-67 14H-52M52 15H77',aqua);
    stroke('M0 -74V-12',ink,7);
    stroke('M0 -74V-12',gold,3);
    path('M-5 -66L-37 -25Q-25 -13 -5 -21ZM5 -66L43 -23L5 -23Z','#ffe6b4',ink,3);
    path('M10 -48L25 -29L10 -30Z','#ef8972');
    path('M-58 -24Q-20 -10 57 -20L41 0L-37 2Z','#593765',ink,4);
    stroke('M-49 -18Q-11 -6 50 -16',gold,4);
    halo(0,-73,34,'#ffb962ba'); star(0,-73,12);
    pop();
  }
  function lamp(x,y,s){
    at(x,y,s);
    stroke('M0 -4V-39',ink,10); stroke('M0 -6V-38',gold,4);
    path('M-12 -57L0 -72L12 -57L8 -38H-8Z',sun,ink,5);
    halo(0,-52,46,'#ffab54e0'); star(0,-52,15,'#fffef2'); pop();
  }
  function bridge(x,y,s){
    at(x,y,s);
    path('M-156 15Q-50 -22 0 -12Q50 -22 156 15L114 30Q0 1 -114 30Z',ink);
    stroke('M-149 14Q0 -35 149 14',gold,5);
    lamp(-121,9,1); lamp(121,9,1);
    pop();
  }

  function start(canvas,w,h){
    c=Surfaces.context(canvas);
    c.save(); c.scale(canvas.width/w,canvas.height/h); c.clearRect(0,0,w,h);
    c.lineCap=c.lineJoin='round';
  }
  function map(canvas,n,freed){
    start(canvas,360,300);
    if(!keys[n]){ pop();c=null;return }
    const seen=freed[keys[n]];
    at(180,259,seen?1:.72);
    if(seen){
      halo(0,-114,163,['','#fff784c9','#78fffdda','#ffbd87d6'][n]);
      ground();
    }
    if(n===1){
      if(seen){
        ears(0,-193,.89);
        oval(0,-184,26,25,ink);
        oval(0,-184,22,22,'#fffaf6');
        for(const k of [-1,1])oval(k*8,-193,3,4.6,ink);
        Actors.draw(c,'crown',0,-104,237,.5,{bow:.11});
      }else ears(0,-7,1.47);
      for(const k of [-1,1])sprig(k*(seen?108:10),8,1.23,k);
      star(-47,seen?-210:-78,11); star(74,seen?-176:-65,8);
    }
    if(n===2){
      if(seen)Actors.draw(c,'mio',0,-105,250,3.9,{pose:{drive:.42}});
      boat(seen?-68:14,15,seen?.84:1.5);
      halo(103,1,25,'#5bffe1ba'); star(103,1,12,aqua);
      stroke('M86 8H120M58 15H80',aqua);
    }
    if(n===3){
      if(seen)Actors.draw(c,'shirabe',0,-110,245,.52,{pose:{launch:.25}});
      bridge(0,-1,1);
      star(97,seen?-140:-76,13); star(-120,seen?-120:-100,7);
    }
    pop();pop();c=null;
  }

  // 帰り道では二人の後ろ姿を手前に。鐘には耳、水音にはひげ、森ではお辞儀で応える。
  function travelers(n){
    const bow=n===1;
    at(96,82,.84);
    path('M-24 -45Q-50 -39 -52 16Q-9 3 49 12L28 -50Z','#2d3869',ink,5);
    stroke('M8 -30L-5 0M26 -28L38 -6','#9b88cf',4);
    at(2,bow?-33:-47,1,bow?-.47:-.11);
    path('M-35 -34Q-66 -23 -54 13L-66 20L-51 22L-58 36Q-21 37 -18 -15Z','#f1e4ff',ink,4);
    path('M-44 20C-61 -21 -47 -67 -7 -65Q26 -66 75 -38L45 -34L53 16Q7 37 -44 20Z','#354483',ink,5);
    stroke('M-45 13Q-56 -36 -23 -56Q-3 -65 34 -50',gold,4);
    stroke('M-35 19Q2 31 46 14',gold,3);
    path('M11 -41C-14 -27 -7 -4 19 -9C-3 12 -39 -25 11 -41Z',gold);
    star(12,-25,9); pop();
    at(-65,bow?-6:-12,1,bow?-.52:0);
    path('M-18 -5Q-26 1 -25 23L23 18L15 -14','#13122f',ink,3);
    path('M-23 -11Q-39 -23 -32 -56L-13 -44Q-3 -47 6 -44L27 -57Q42 -21 15 -11Z','#10102f','#a1b1e1',3);
    stroke('M-22 -10Q-9 -4 14 -10','#f6506b',6);
    if(n===3)stroke('M-43 -52L-52 -54M-39 -62L-43 -71',sun,4);
    if(n===2)stroke('M-25 -26L-46 -31M-23 -20L-43 -19',aqua,2.8);
    pop(); pop();
  }
  function patch(n,seen,land){
    const border='M-140 32Q-143 -98 0 -98Q143 -98 140 32Q140 94 0 94Q-140 94 -140 32Z';
    at(0,0);
    c.clip(new Path2D(border));
    c.drawImage(land,448,0,512,420,-144,-104,288,208);
    halo(-34,-15,134,['','#fff0a5db','#bafafac9','#ffa2c4e6'][n]);
    if(n===3)bridge(-12,47,.94);
    if(n===1){
      if(!seen)ears(-36,14,1.16);
      sprig(-58,48,1.9,-1); sprig(-17,45,1.4,1);
    }
    if(seen){
      const opts=[null,{bow:1},{bow:.15},{pose:{launch:.59,drive:.41}}];
      Actors.draw(c,names[n],-37,n===1?-17:-9,179,.63,opts[n]);
    }
    if(n===3){
      if(!seen)lamp(-31,43,1.68);
      stroke('M34 -52Q44 -42 39 -27M46 -58Q60 -40 52 -22',sun,4);
    }
    if(n===2){
      if(!seen)boat(-26,27,1.23);
      stroke('M-119 49Q-76 34 3 49M-74 61Q-20 57 70 65',aqua);
      star(-74,41,11); star(-5,49,10,aqua);
    }
    travelers(n);
    if(n===1){sprig(-84,68,1,-1); sprig(-69,78,.82,1)}
    star(-105,-44,10); star(41,-67,8);
    pop();
    stroke(border,ink,11); stroke(border,gold,5);
    at(0,0,1.079); c.setLineDash([5,8]); stroke(border,gold,2.8); pop();
  }
  function farewell(canvas,freed){
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',[
      "세 땅을 지나 돌아가는 길.",
      freed.echo?"종지기 시라베의 목소리에 녹스의 귀가 쫑긋 섰다.":"구름다리에 불빛이 들어왔다.",
      freed.mio?"수문지기 미오가 일으킨 물결에 녹스의 수염이 흔들렸다.":"운하에 떠 있는 작은 돛.",
      freed.crown?"리라와 녹스는 뿔왕관 아르크와 서로 인사했다.":"나무 사이에서 내민 하얀 귀."
    ].join(''));
    start(canvas,960,240);
    for(const n of [3,2,1]){
      at(480+(2-n)*316,120); patch(n,freed[keys[n]],Scenery.card(n)); pop();
    }
    // 星を縫う一本の金糸で、三つの刺繍の端を渡す。
    const thread='M6 177Q32 147 59 182T155 205Q247 193 269 167C320 116 336 210 395 210Q465 210 510 199T653 181Q698 195 790 209T944 155';
    stroke(thread,ink,7); stroke(thread,gold,3.4);
    for(const [x,y] of [[27,164],[318,166],[636,178],[937,165]]){
      halo(x,y,35,'#ffb44aee'); star(x,y,20,'#ffffdb');
    }
    pop();c=null;
  }
  // 王城。盤と札の間を渡る2本の糸は、配置の変わる端末でも同じ印に結ぶ。
  function destinations(game){
    const board=game.querySelector('#board').getBoundingClientRect();
    const scale=board.width/660;
    const target=selector=>{
      const box=game.querySelector(selector).getBoundingClientRect();
      return [(box.left+box.width/2-board.left)/scale,(box.top+box.height/2-board.top)/scale]
    };
    return {board,scale,crown:target('.loan canvas'),echo:target('.chime svg')};
  }
  function give(ctx,visit,game){
    if(visit.p<.5)return;
    const where=visit.targets??=destinations(game);
    c=ctx;at(where.board.left,where.board.top,where.scale);
    c.lineCap='round';
    for(const id of ['crown','echo']){
      const horn=id==='crown',col=horn?'#88ffca':'#ffbd82';
      const k=Math.min(1,Math.max(0,(visit.p-(horn?.5:.54))/.32));
      if(!k)continue;
      const [x,y]=Blessing.gifts[id],[tx,ty]=where[id];
      const fade=1-visit.p;
      const point=f=>{
        const a=1-f;
        // 角の糸は外套の下をくぐり、鐘は王の予告欄へ短い弧を描く。
        const below=ty>660;
        const bx=horn?x+100:below?tx+78:tx-61;
        const by=horn?Math.max(y+226,ty-173):below?y+85:ty-42;
        return [x*a*a+2*bx*a*f+tx*f*f,y*a*a+2*by*a*f+ty*f*f]
      };
      c.save();c.globalAlpha*=Math.min(1,9*fade);
      const f=k*k*(3-2*k),[cx,cy]=point(f);
      const start=Math.max(0,f-.57+Math.max(0,visit.p-.86)*4);
      if(start<f){
        c.beginPath();
        for(let i=0;i<=22;i++)c.lineTo(...point(start+(f-start)*i/22));
        for(const [color,width] of [[ink+'99',7],[gold,4],['#fffdd9',1.6]]){
          c.strokeStyle=color;c.lineWidth=width;c.stroke()
        }
        for(let i=0;i<6;i++){
          const [a,b]=point(start+(f-start)*(i+.5)/6);
          star(a,b+Math.sin(i*4+k*8)*9,4+i,col);
        }
      }
      halo(cx,cy,47,col);star(cx,cy,20);
      if(k<1){
        at(cx,cy,1,-.25+.6*f);
        if(horn){
          const knot='M-25 4Q-17 -8 -7 -2C2 3 12 15 22 4C29 -6 16 -13 5 -3C-5 8 -19 17 -25 4Z';
          stroke(knot,ink,7);stroke(knot,gold,4)
        }else{
          oval(0,10,5,5,sun);
          path('M-17 8C-6 2 -15 -13 0 -15C15 -13 6 2 17 8Z',gold,ink,3);
          oval(0,-16,3,4,sun)
        }
        pop()
      }else{
        const r=16+(visit.p-(horn?.82:.86))*180;
        c.beginPath();c.arc(tx,ty,r,0,Math.PI*2);
        c.lineWidth=2.8;c.strokeStyle=sun;c.stroke();
        for(let i=0;i<6;i++)star(tx+Math.cos(i*1.047)*r,ty+Math.sin(i*1.047)*r,8,col)
      }
      c.restore()
    }
    pop();c=null
  }
  window.Reunion={map,farewell,give};
})();
