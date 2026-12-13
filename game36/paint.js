// 光の実、浮岩、根、花、小さな住人。描画は論理画面 1280 × 720 に統一。
(() => {
  'use strict';
  const c=document.querySelector('canvas').getContext('2d',{alpha:false});
  const {PI,sin,cos,sqrt,max,min,abs,floor}=Math,A=2*PI;
  const {rand,near,clamp,T}=SkyWorld;
  function at(x,y,s=1,a=0,v=s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,v)}
  function end(){c.restore()}
  function fill(f){c.fillStyle=f;c.fill()}
  function line(f,w=1){c.lineWidth=w;c.strokeStyle=f;c.stroke()}
  function shape(f,...ps){
    c.beginPath();c.moveTo(ps[0],ps[1]);
    for(let i=2;i<ps.length;i+=2)c.lineTo(ps[i],ps[i+1]);
    c.closePath();fill(f);
  }
  function dot(x,y,r,f,ry=r,a=0){
    c.beginPath();c.ellipse(x,y,r,ry,a,0,A);fill(f);
  }
  function circle(x,y,r,f,w=1,start=0,arc=A){
    c.beginPath();c.arc(x,y,r,start,start+arc);line(f,w);
  }
  function path(p,f,l,w=1){
    const q=new Path2D(p);
    if(f){c.fillStyle=f;c.fill(q)}
    if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke(q)}
  }
  function ramp(g,colors){
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
  }
  function grad(x,y,w,h,...colors){return ramp(c.createLinearGradient(x,y,w,h),colors)}
  const glows={};
  function glow(x,y,r,color,alpha=1,h=r){
    if(!glows[color]){
      let el=document.createElement('canvas');el.width=el.height=192;
      const k=el.getContext('2d');
      k.fillStyle=ramp(k.createRadialGradient(96,96,0,96,96,96),
        [color,color+'92',color+'45',color+'13',color+'00']);
      k.fillRect(0,0,192,192);glows[color]=el;
    }
    const old=c.globalAlpha;c.globalAlpha*=clamp(alpha,0,1);
    c.drawImage(glows[color],x-r,y-h,r*2,h*2);c.globalAlpha=old;
  }
  function star(x,y,r,f,v=1){
    at(x,y,r,0,r*v);
    path('M0 -1 Q.08 -.08 1 0 Q.08 .08 0 1 Q-.08 .08 -1 0 Q-.08 -.08 0 -1',f);
    end();
  }
  const hues=[
    ['#080e2a','#18234a','#234366','#39628b','#428484','#5ffcd6','#baffdd','#22c9a2'],
    ['#200e2c','#421c42','#723852','#a85155','#d17a52','#ff8c67','#ffdf91','#ff6246'],
    ['#131133','#22225b','#443f84','#6164a9','#6975c7','#a4daff','#fcfaff','#9579ff'],
    ['#1c0c26','#381333','#602139','#843347','#ab3c41','#ff8551','#fff080','#f13947'],
    ['#101438','#182756','#324680','#526997','#7595b4','#e4d491','#ffffcf','#ffb047']
  ];
  const outline='#141133';
  function vertex(i,j){
    const rng=rand((i*33583+j*6211+46989));
    return [T*i+22*rng()-11,T*j+22*rng()-11];
  }
  // 隣の岩と頂点を共有し、斜めに割れた断面を重ねる。
  function tile(t,grid,h,time){
    const {i,j,k}=t,r=rand(k*1553);
    const mid=[t.x+26*r()-13,t.y+28*r()-14];
    const pts=[vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1)];
    const edges=[-128,1,128,-1],w=grid[k-128]?0:1;
    shape(h[0],...pts.flat());line(h[0],2.5);
    for(let m=0;m<4;m++){
      const a=pts[m],b=pts[(m+1)%4],nearby=grid[k+edges[m]];
      const f=(m===0?1:0)+floor(r()*2);
      const inner=(a,t)=>[a[0]+(mid[0]-a[0])*t,a[1]+(mid[1]-a[1])*t];
      const aa=inner(a,.23+r()*.39),bb=inner(b,.29+r()*.28);
      shape(h[f],...a,...b,...mid);
      shape(h[f+(nearby?0:1)],...a,...aa,...bb,...b);
      shape(h[f],...a,...aa,...inner(a,.86),...bb);
      if(nearby){
        const v=inner(a,r()*.6),w=inner(b,r()*.6);
        shape('#02082038',...v,...w,...mid);
        for(let q=0;q<3;q++){
          const p=inner(a,.15+r()*.65);
          dot(...p,r()*2+.6,'#a7cfff23',r()*1.1+.2,r());
        }
      }
      if(!nearby){
        for(let k=0;k<9;k++){
          const z=k/9,z2=(k+1)/9;
          const px=a[0]+(b[0]-a[0])*z,py=a[1]+(b[1]-a[1])*z;
          const ex=a[0]+(b[0]-a[0])*z2,ey=a[1]+(b[1]-a[1])*z2;
          const d=4+12*r(),ox=(ey-py)*d/10,oy=(px-ex)*d/10;
          shape(h[f+1],px,py,px+ox,py+oy,ex+ox*.7,ey+oy*.7,ex,ey);
          shape(h[3],px+ox,py+oy,ex+ox*.7,ey+oy*.7,ex,ey);
        }
        shape(h[f+2],...a,...inner(a,.16),...inner(b,.06),...b);
        shape(h[4],...a,...inner(a,.065),...b);
        if(m===2){
          for(let z=0;z<4;z++){
            const px=a[0]-(a[0]-b[0])*r();
            const py=a[1]+(b[1]-a[1])*(a[0]-px)/(a[0]-b[0]);
            const len=8+r()*33;
            shape(h[0],px-7,py-4,px+1,py+len,px+10,py-3);
            shape(h[2],px+1,py+len,px+10,py-3,px+4,py+3);
          }
        }
      }
    }
    if(w){
      const [a,b]=pts;
      for(let z=0;z<15;z++){
        const f=r(),x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
        const len=7+24*r()**2,offset=sin(time*1.5+x)*3+r()*12-6;
        shape(h[r()<.19?5:4],x-4,y+2,x+offset,y-len,x+3,y+2);
        if(z<6)dot(x,y,4+5*r(),h[3],3);
        if(z<3)dot(x+offset,y-len,2,h[6]);
      }
    }
    if(t.gem){
      at(...mid,.8,.15);
      glow(0,0,50,h[5],.33);
      for(let n=-1;n<=1;n++){
        at(n*8,1,n?.66:1,n*.74);
        shape(h[7],0,-32,-10,-13,-3,13,7,11,11,-12);
        shape(h[5],0,-32,2,-11,-3,13,-10,-13);
        shape(h[6],0,-32,-6,-13,-3,5,-10,-13);
        end();
      }
      end();
    }
  }
  function fruit(x,y,time,s=1,hp=1,hit=0){
    at(x,y,s*(1+.042*sin(time*3)),sin(time*2)*.09);
    glow(0,0,75,'#ffa218',.64);
    circle(0,0,33,'#2f1831aa',4);
    circle(0,0,33,'#ffea87',1.6);
    for(let k=0;k<4;k++){
      at(0,0,1,k*PI/2+time*.55);
      shape('#fff2a2',-3,33,0,39,3,33,0,27);
      end();
    }
    if(hp===2){
      for(let k=0;k<6;k++){
        at(0,0,1,k*PI/3-time*.32);
        path('M-17 -32 L0 -46 L17 -32 L0 -36Z','#c7e5ff','#372d5d',2);
        end();
      }
    }
    path('M0 -27 C9 -12 26 -8 19 10 Q15 24 0 26 Q-25 21 -19 -3 Q-16 -10 0 -27',
      grad(0,-26,0,23,'#ffffc1','#ffbb22','#f06a0b'),'#64253b',3);
    path('M0 -26 Q-13 -3 -10 4 Q-7 19 6 21 Q-15 22 -19 6 Q-22 -4 0 -26','#fff699');
    star(0,3,15,'#fffdeb',1.32);
    glow(0,2,33,'#fff077',.38);
    star(14,-17,8+sin(time*4)*5,'#ffffff');
    if(hit>0)glow(0,0,50,'#ffffff',hit*2);
    end();
  }
  function petal(size,f,ink){
    at(0,0,size);
    path('M0 0 Q-32 -24 -18 -57 Q-5 -78 0 -101 C10 -67 54 -40 0 0',f,ink,1.8);
    path('M0 -95 Q1 -62 -5 -43 L0 -5 Q-2 -45 10 -60 Q3 -56 0 -48 Z',ink);
    end();
  }
  function flower(b,t,h){
    const open=b.open?clamp(b.age/1.12,0,1):0;
    const k=1-(1-open)**3;
    at(b.x,b.y);
    glow(0,0,220+k*300,h[7],.25+k*.35);
    if(k){
      glow(0,0,137,h[5],.56*k,720);
      for(let i=0;i<44;i++){
        const x=sin(i*67)*230, y=330-(t*46+432*i)%715;
        dot(x+sin(t+x)*14,y,1+1.7*sin(i*2.3)**2,h[6],4+3*sin(i));
      }
    }
    for(let i=-3;i<=3;i++){
      at(i*7,36,1);
      c.beginPath();c.moveTo(0,0);
      const yy=148+cos(i*5)*38+k*155,xx=i*22+12*sin(t+i);
      c.bezierCurveTo(i*22,50,i*-2,yy*.78,xx,yy);
      line(outline,5);line(grad(0,0,0,yy,h[5],h[3],h[5]),2.5);
      dot(xx,yy,3,h[6],6);
      end();
    }
    if(k)for(let i=0;i<22;i++){
      at(0,0,k,(i*A/22)+sin(t*.4+i)*.06);
      petal((i%2?1.56:2)+sin(t+i)*.08,grad(0,0,0,-100,h[1],h[7],h[6]),h[6]);
      end();
    }
    for(let i=-3;i<=3;i++){
      at(0,50-45*k,1,i*(.36+k*.53)+sin(t*1.5+i)*.05);
      petal(1.25-abs(i)*.1+.1*k,grad(0,0,0,-100,h[0],k?h[7]:h[2],k?'#fffea5':h[4]),k?'#fffae3':h[5]);
      end();
    }
    glow(0,0,97,'#ffc53e',k);
    dot(0,0,30+k*22,'#251737');circle(0,0,29+k*22,'#ffd87c',3);
    if(k){
      dot(0,0,42,grad(0,-40,0,43,'#fffbb7','#ff8e14'));
      star(0,0,37,'#fffef1');glow(0,0,114,'#ffe552',.52);
    }else{
      b.seeds.forEach((s,i)=>{
        const a=i*A/b.n-PI/2;
        dot(19*cos(a),19*sin(a),4.3,s.hp?'#67455e':'#ffe566');
      });
      star(0,0,11,'#fff8d8');
    }
    end();
  }
  function vine(b,s,t){
    const dx=s.x-b.x,dy=s.y-b.y;
    at(b.x,b.y,1,Math.atan2(dy,dx));
    const d=Math.hypot(dx,dy),v=sin(s.j*5+1)*93;
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d*.5,2*v,d,0);
    line('#0c112ccc',7);line('#d99f51',2);
    for(let i=0;i<7;i++){
      const f=1-(i/7+t*.26)%1;
      dot(d*f,4*v*f*(1-f),2.6,'#fff5a1');
    }
    end();
  }
  function enemy(f,t,p){
    const warn=f.wait<.65&&f.type!=='thorn'&&near(p,f,650);
    at(f.x,f.y,1,sin(t*4+f.x)*.09);
    glow(0,0,warn?100:63,'#ff165b',warn?.92:.42);
    if(f.type==='manta')for(let j of [-1,1]){
      at(0,0,j,0,1);
      c.rotate(sin(t*7)*.35);
      path('M8 -14 Q32 -40 64 -24 Q41 -15 27 19 L25 7 L15 17 Z','#64204a','#ff5677',2);
      path('M18 -4 L55 -24 L25 -6 L28 1 Z','#ff7486');end();
    }
    for(let i=0;i<9;i++){
      at(0,0,1,i*A/9+t*(f.type==='eye'?.5:1));
      const len=f.type==='thorn'?42:29;
      shape('#ac1747',-11,-16,4,-len,10,-16);
      shape('#ff7284',-11,-16,4,-len,0,-20);
      end();
    }
    dot(0,0,22,outline);circle(0,0,22,'#fd6475',2);
    path('M-17 0 Q0 -23 17 0 Q2 23 -17 0',warn?'#fff6d6':'#ff3970');
    dot(0,0,5,outline,10);dot(-4,-4,3,'#fff');
    if(warn)circle(0,0,31+f.wait*36,'#ff4263',3);
    end();
  }
  function egg(x,y,t,s=1) {
    at(x,y,s,sin(t*3)*.14);
    glow(0,4,130,'#34ffde',.76);
    circle(0,0,51,'#6dfff3',2);
    for(let j of [-1,1]){
      at(0,0,j,0,1);
      path('M12 -6 Q32 4 51 -25 Q48 -5 36 -2 L45 -5 Q38 11 16 12','#c5ffff',outline,1.6);end();
    }
    path('M0 -33 C22 -33 44 32 0 32 C-44 32 -22 -33 0 -33',grad(-17,-3,23,7,'#fffffa','#72ffe5','#218cc3'),outline,3);
    path('M-23 -4 L-14 2 L0 -12 L14 2 L23 -4 L17 10 L0 18 L-17 10Z','#19778d');
    star(0,4,11,'#fff');end();
  }
  function gate(x,y,t,h){
    at(x,y);
    glow(0,0,246,h[5],.75);
    for(let i=0;i<6;i++){
      at(0,0,1,t*(i%2?1:-1)*.61+i*.06);
      const r=83+i*6;
      circle(0,0,r,i%2?h[6]:h[5],2,0,PI*1.68);
      star(r,0,12,h[6]);end();
    }
    dot(0,0,76,h[0]);glow(0,0,76,h[5]);
    for(let i=0;i<5;i++){
      at(0,0,1,i*1.25+t);
      path('M-75 0 Q-44 -98 36 -45 Q-26 -70 0 0 Q-20 -49 -75 0',i%2?h[5]:h[7]);
      end();
    }
    star(0,0,66,'#fff',1.3);
    end();
  }
  function layer(w,v,t){
    const h=hues[w.level],p=w.p;
    const show=(o,l=150)=>abs(o.x-v.x)<640/v.z+l&&abs(o.y-v.y)<360/v.z+l;
    for(const s of w.spirits){
      if(!show(s,500)||s.t<.61)continue;
      c.save();
      const k=clamp((s.t-.61)*1.35,0,1);
      c.globalAlpha=min(k,6.3-s.t)*.91;
      const a=cos(s.angle)<0?PI-Math.atan2(sin(s.angle),-cos(s.angle))*.62:s.angle*.62;
      Spirits.draw(c,w.level,s.x,s.y,(.37+k*.77),a+.14*sin(t*2),t);
      c.restore();
    }
    for(const b of w.buds)if(show(b,810)&&!b.open)
      for(const s of b.seeds)if(s.hp)vine(b,s,t);
    for(let i=max(0,floor((v.x-640/v.z)/T)-2);i<=min(92,(v.x+640/v.z)/T+1);i++)
      for(let j=max(0,floor((v.y-360/v.z)/T)-2);j<=min(40,(v.y+360/v.z)/T+2);j++){
        const rock=w.grid[i+128*j];if(rock)tile(rock,w.grid,h,t);
      }
    for(const b of w.buds)if(show(b,320))flower(b,t,h);
    if(w.boss){
      const b=w.boss;
      Guardians.draw(c,w.level,b.x,b.y,b.t,b.phase,clamp(1-b.wait/.65,0,1));
    }
    if(w.level===3)for(const e of w.eruptions){
      const erupt=e.t>=1.68;
      at(e.x,v.y);
      c.globalAlpha=erupt?clamp((2.4-e.t)*3,0,1):.48+.24*sin(t*15);
      c.fillStyle=grad(-85,0,85,0,'#ff003000','#ff2b36',erupt?'#fff6bc':'#ff371b55','#ff2b36','#ff003000');
      c.fillRect(-85,-700,170,1400);
      for(let i=0;i<28;i++){
        const y=640-(i*43+t*(erupt?1030:90))%1280;
        const x=sin(i*8+t*2)*39;
        if(erupt)dot(x,y,5,'#fff076',34);
        else shape('#fff2a0',-14,y,0,y-13,14,y,0,y-6);
      }
      end();
    }
    if(w.exit&&show(w.exit,295))gate(w.exit.x,w.exit.y,t,h);
    if(!w.egg.found&&show(w.egg))egg(w.egg.x,w.egg.y,t);
    for(const s of w.targets())if(s.hp&&show(s))fruit(s.x,s.y,t+(s.j||0),.98,s.hp,s.hit);
    for(const f of w.foes)if(!f.dead&&show(f))enemy(f,t,p);
    for(const h of w.shots){
      at(h.x,h.y,1,Math.atan2(h.vy,h.vx));
      glow(0,0,35,'#ff293d',.9);
      shape('#ff1357',-42,0,0,-11,9,0,0,11);line('#580f3b',2);
      dot(0,0,6,'#ffead8');end();
    }
    for(const q of w.rings){
      const f=1-q.d/q.r;
      if(f<=0)continue;
      const hue=q.type==='bloom'?h[5]:q.type==='gem'?h[7]:'#ffcf5c';
      c.save();c.globalAlpha=f;
      circle(q.x,q.y,q.d,hue,12*f);circle(q.x,q.y,q.d*.94,'#fff7c2',2.3);
      if(q.r>400){
        glow(q.x,q.y,q.d,hue,.31);
        for(let i=0;i<48;i++){
          at(q.x,q.y,1,i*A/48+f*.26);
          star(q.d,0,14,hue,1.52);end();
        }
      }
      c.restore();
    }
  }
  globalThis.Brush={c,at,end,line,path,fill,dot,shape,star,circle,glow,grad,fruit,egg,hues,layer,flower,petal};
})();
