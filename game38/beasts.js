(() => {
'use strict';
const {c,tau,sin,cos,path,poly,ell,circle,box,place,end,gradient,glow,star,ray,diamond,rim}=Ink;
const pink='#ff7999', ruby='#ff3267', plum='#753c85', ink='#190f36', lilac='#de85ef';
function mirror(f){for(const d of [1,-1]){place(0,0,d,1);f(d);end();}}
function eye(x,y,s,col){
  place(x,y,s);
  glow(0,0,26,col,.78);
  path('M-15 0 Q-2 -14 15 0 Q0 14 -15 0',col,'#ffe2ca',1.4);
  ell(0,0,3.2,7,ink);circle(-3,-3,2.6,'#fff');
  end();
}
function minion(kind,t,w,ec,act){
  const wing=sin(t*6.4)*.31;
  if(kind==='boss'){beast(act,t);return;}
  if(kind==='bolt'){
    path('M-15 0 Q0 -21 59 -13 Q20 -8 10 -5 L44 -2 Q10 14 -15 0',ruby);
    glow(0,0,40,ruby);diamond(0,0,16,'#ffbd90','#fff',1.6);star(0,0,22,'#fff');
    return;
  }
  if(kind==='shell'){
    place(0,0,1,1,t*.48);
    rim(0,0,46,8,0,ec,1.5);
    for(let k=0;k<8;k++){
      c.rotate(tau/8);
      path('M-13 -23 L0 -54 L15 -25 L7 -15Z',ink,ec,1.4);
      path('M-12 -24 L0 -52 L-3 -25 L7 -15Z','#85459e');
      diamond(0,-36,3.1,'#ffd8a7');
    }end();
    circle(0,0,27,ink,ec,2);
    eye(-5,1,1.22,ruby); return;
  }
  if(kind==='lance'){
    place(0,0,1,1,sin(t*2)*.13);
    for(const d of [1,-1]){
      place(0,0,1,d);
      path('M-43 0 L19 -9 Q24 -18 53 -25 L32 -6 L42 -7 L26 0',ink,pink,1.4);
      path('M-37 0 L2 -6 L-6 0 M16 -6 L47 -21 L24 -5',plum);end();
    }
    eye(6,0,.75,ruby);end();return;
  }
  if(kind==='eye'){
    place(0,0,1,1,t*.32);
    rim(0,0,40,5,0,ec,1.4,2);
    for(let i=0;i<5;i++){
      c.rotate(tau/5);
      path('M-11 -14 Q-27 -40 4 -47 Q-6 -38 7 -20',ink,ec,1.5);
      star(-6,-32,7,pink);
    }end();
    circle(0,0,26,ink,pink,2);eye(0,0,1.45,ruby);
    return;
  }
  if(kind==='bud'){
    for(let i=-2;i<=2;i++){
      c.beginPath();c.moveTo(i*10,0);
      const x=i*16+sin(t*3+i)*8,y=50-Math.abs(i)*5;
      c.bezierCurveTo(i*10+10,21,i*11-13,30,x,y);
      c.strokeStyle=ink;c.lineWidth=5;c.stroke();c.strokeStyle=ec;c.lineWidth=1.45;c.stroke();
      diamond(x,y,4,pink);
    }
    path('M-43 6 Q-27 -32 -8 -32 L0 -44 L9 -32 Q31 -27 42 6 Q15 21 -43 6',ink,ec,2);
    mirror(()=>{
      path('M1 -36 Q24 -30 34 5 L18 -1Z',plum);
      path('M2 -33 Q8 -12 17 -6',null,pink,2);
    });
    eye(0,0,.88,ruby);return;
  }
  if(kind==='swift'||kind==='seed'){
    mirror(()=>{
      place(0,0,1,1,wing*1.8);
      path('M3 -6 Q16 -26 39 -26 Q24 -14 28 -4 Q17 -11 15 6 L5 13Z',ink,ec,1.7);
      path('M9 -5 L33 -23 L16 -6Z',ruby);end();
    });
    path('M-13 -16 L0 -8 L12 -16 L10 10 L0 22 L-10 10Z',ink,pink,1.4);
    eye(0,1,.68,ruby);return;
  }
  mirror(()=>{
    place(0,1,1,.9,wing);
    path('M6 -6 Q15 -19 43 -29 C36 -12 47 -2 22 3 Q36 13 30 33 Q24 20 15 23 Q5 19 5 2Z',ink,ec,1.6);
    path('M11 -6 L38 -24 Q34 -5 28 -5 L12 1 L17 -6 M12 9 Q24 5 27 22 L16 17Z',plum);
    diamond(28,-10,4,pink);circle(20,12,2.5,ec);end();
    path('M0 -10 Q7 -26 19 -25',null,ec,1.6);
  });
  path('M-8 -11 L0 -15 L9 -10 L9 8 L0 27 L-9 6Z',ink,pink,1.3);
  eye(0,0,.7,ruby);
}
// 四つの星座。夜の影と、色を取り戻した姿を同じ輪郭で描く。
function beast(k,t,free=false){
  const edge=free?'#ffe6a7':'#ff99bf',spark=free?'#fff4cc':'#ff396f',base=free?'#2a7792':'#191335',
    mid=free?'#8ce9e7':'#884393',dark=free?'#265686':'#372353',pale=free?'#f2fffe':'#eeb0d1';
  const flap=sin(t*2.7), bg=gradient(0,-82,0,95,mid,base,dark);
  place(0,0,1,1,t*.15);
  circle(0,0,112,null,edge+'98',1.4);circle(0,0,108,null,edge+'62',1);
  rim(0,0,127,8,0,edge+'a0',1.2,3);
  for(let j=0;j<8;j++){c.rotate(tau/8);star(0,127,7,edge);}
  end();
  if(k===0){
    mirror(()=>{
      place(0,0,1,1,flap*.04);
      path('M26 -31 C91 -76 35 -90 62 -142 Q55 -111 77 -99 Q103 -90 97 -132 Q108 -112 101 -101 Q127 -104 143 -136 Q138 -111 126 -104 Q146 -100 167 -118 Q151 -88 94 -89 Q101 -75 91 -66 Q123 -63 147 -84 Q126 -48 78 -54 L43 -18Z',bg,edge,2);
      path('M57 -38 Q97 -90 68 -99 M90 -96 L124 -106',null,edge,1.6);
      for(const [x,y] of [[61,-142],[98,-134],[143,-137],[167,-118],[146,-84]]){
        glow(x,y,19,spark);star(x,y,10,pale);
      }end();
      path('M37 -21 Q71 -46 118 -30 Q90 -21 75 0 L31 19Z',base,edge,2);
      path('M51 -10 L99 -29 L60 1',mid);
      path('M28 -8 Q53 0 75 31 L56 26 Q77 52 75 70 L51 57 L62 94 L24 75 L0 123 L0 -8Z',dark,mid,2);
    });
    path('M0 -71 L53 -27 L41 24 L13 67 L0 74 L-13 67 L-41 24 L-53 -27Z',bg,edge,2.5);
    mirror(()=>{
      path('M50 -26 L17 8 L34 27 L10 49 L8 26 L0 -24Z',mid);
      path('M47 -17 L10 17 Q37 14 47 -17Z',spark,pale,1.7);
      star(27,5,15,pale);path('M0 86 L42 56 L26 86 L11 109',null,edge,1.8);
    });
    diamond(0,-26,16,base,edge,2);star(0,-26,13,pale);ell(0,56,10,6,base);
  }else if(k===1){
    place(0,0,1,1,.06*flap);
    path('M98 -3 Q131 -9 152 -63 Q144 -100 98 -113 Q133 -125 168 -103 Q193 -124 232 -114 Q188 -100 179 -67 Q169 13 107 37',bg,edge,2);
    path('M-170 -4 C-158 -75 -51 -105 32 -57 Q110 -11 144 -26 C122 10 103 52 48 71 Q-6 89 -94 62 Q-160 39 -170 -4',bg,edge,2);
    path('M-169 3 Q-88 43 -20 14 Q57 -5 117 16 Q34 113 -97 57 Q-149 38 -169 3',mid,edge,1.6);
    for(let i=0;i<6;i++) {
      c.beginPath();c.moveTo(-140+i*23,15+i);c.quadraticCurveTo(-65+i*16,80,18+i*10,44);
      c.strokeStyle=dark;c.lineWidth=2;c.stroke();
    }
    path('M-20 6 Q51 33 122 126 Q7 108 -40 40',base,edge,2.2);
    path('M-8 34 L95 109 L37 86Z',mid);
    eye(-95,-15,1.2,spark);
    for(let i=0;i<8;i++)star(-60+24*i,-49+cos(i*.46)*-12+i*4,7,edge);
    end();
  }else if(k===2){
    mirror(()=>{
      place(24,0,1,1,.35*flap);
      for(let i=0;i<7;i++){
        place(10,5,1-i*.06,1,i*.205);
        path('M0 -41 Q79 -92 175 -79 Q158 -39 96 -22 L17 25Z',bg,edge,1.4);
        path('M45 -26 L157 -70 L111 -40',mid);diamond(108,-49,6,pale);
        end();
      }end();
    });
    path('M-49 3 L-56 49 L0 118 L56 49 L49 3',bg,edge,2);
    for(let i=0;i<4;i++)poly([-40+i*7,31+i*16,0,59+i*14,40-i*7,31+i*16],null,edge,2);
    path('M-86 -94 L-38 -73 Q0 -89 38 -73 L86 -94 L68 -52 Q78 11 0 53 Q-78 11 -68 -52Z',bg,edge,2);
    mirror(()=>{
      circle(33,-17,27,base,edge,2);eye(33,-15,1.22,spark);
      path('M4 -16 Q14 -58 71 -66 Q27 -40 4 -16',mid,edge,1.7);
    });
    poly([-10,3,0,-6,10,3,0,27],edge);star(0,-49,14,pale);
  }else{
    place(0,0,1,1,t*.34);
    for(let i=0;i<26;i++){
      c.rotate(tau/26);
      const r=103+7*sin(i*tau/13+t*2);
      place(0,r,.95+.2*sin(i*tau/26),1);
      path('M-19 20 L-34 51 L-5 32 L16 21 L19 -13 L-6 -22 L-24 -10Z',bg,edge,1.3);
      path('M-14 -17 L2 1 L-12 26 L11 17 L15 -4Z',mid);diamond(-2,17,4,edge);end();
    }end();
    place(0,0,1,1,.14*flap);
    mirror(()=>{
      path('M20 -49 L103 -127 Q91 -65 52 -32 L98 -49 L65 -10 L94 6 L53 20 L76 47 L18 36Z',bg,edge,2);
      path('M33 -38 L88 -100 L56 -51 M49 -19 L76 -33 L56 -11Z',mid);
    });
    path('M0 -83 L60 -31 L40 28 L25 69 L0 78 L-25 69 L-40 28 L-60 -31Z',bg,edge,2);
    mirror(()=>{
      path('M7 8 L52 -20 Q28 27 7 8Z',spark,pale,2);
      star(29,0,15,pale);
      path('M17 58 Q41 88 72 73 T124 90 M29 38 L41 52 L48 33',null,edge,2);
    });
    diamond(0,-34,20,base,edge,2);star(0,-34,15,pale);end();
  }
}
function draw(e,act){
  const {kind,x,y,seed,t}=e,w=t+seed,ec=kind==='moth'?'#ec9cd8':'#ff92ac';
  const size=e.boss?1:Math.min(1,t*5+.25)*(kind==='swift'?.84:kind==='seed'?.6:1);
  place(x,y,size);
  glow(0,0,e.r*2.1,'#380f52',.75);
  if(e.attack<.83&&['eye','lance','boss'].includes(kind)){
    const r=e.r*(1.25+Math.max(0,e.attack));
    circle(0,0,r,null,pink,1.8);glow(0,0,e.r*2,ruby,.74);
    if(kind==='lance')poly([-e.r,0,338-x,0],null,'#ff7596a8',1.8);
  }
  minion(kind,w,w,ec,act);
  if(e.flash>0){glow(0,0,e.r*1.5,'#fff1de',e.flash*4);star(0,0,e.flash*e.r*6,'#fff',.41);}
  if(e.ice>0){
    for(let i=0;i<4;i++)star(sin(i*4+w)*e.r,cos(i*4+w)*e.r,8,'#b1faff');
    if(e.frozen>0){rim(0,0,e.r+9,6,0,'#9decff',2);circle(0,0,e.r,'#7df7ff4a');}
  }
  if(e.curse>0)ray(0,0,e.r+6,w,w+4.4,'#ef83fb',2);
  if(!e.boss && e.hp<e.max){
    box(-22,e.r+11,44,5,'#120d24');
    box(-22,e.r+11,44*e.hp/e.max,4,pink);
  }
  if(e.markTime>0){
    const col=Weave.color(e.mark);
    circle(0,-e.r-11,12,'#111933',col);Ink.glyph(0,-e.r-11,8,e.mark);
  }
  end();
}
window.Beasts={draw,beast};
})();
