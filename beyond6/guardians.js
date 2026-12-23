/* 三人の番人の口絵。黒い糸があった場所に、解放後の仕草を重ねる。 */
window.Guardians=(()=>{
  'use strict';
  const {sin,cos,PI}=Math, tau=2*PI, night='#100f31', gold='#edba73', ivory='#fff2b3';
  let c;
  const clamp=x=>Math.min(1,Math.max(0,x));
  function ease(t,a,b){
   const v=clamp((t-a)/(b-a));return v*v*(3-2*v)
  }
  const swell=(t,a,b)=>sin(PI*ease(t,a,b));
  const fade=(alpha,fn)=>{
   if(alpha<=0)return;
   c.save();c.globalAlpha*=alpha;fn();c.restore()
  };
  const path=(d,f,s,w=2)=>{
   const p=new Path2D(d);
   if(f){c.fillStyle=f;c.fill(p)}
   if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  };
  function oval(x,y,w,h,f,s,width=2){
   c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
   if(f){c.fillStyle=f;c.fill()}
   if(s){c.strokeStyle=s;c.lineWidth=width;c.stroke()}
  }
  const stamp=(x,y,scale,angle,fn)=>{
   c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore()
  };
  const star=(x,y,r,color)=>stamp(x,y,r,0,()=>path(
    'M0 -1Q.11 -.12 .72 0Q.11 .12 0 1Q-.11 .12 -.72 0Q-.11 -.12 0 -1',color));
  const haze=(x,y,r,color)=>{
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');oval(x,y,r,r,g)
  };
  const mirror=fn=>{for(const side of [1,-1]){c.save();c.translate(400,0);c.scale(side,1);fn();c.restore()}};
  function windowPane(chapter){
   const [a,b,gem,light]=[
     null,['#072040','#137871','#65ffe0','#ffe491'],
     ['#081539','#185baa','#8ffdf7','#c0eeff'],
     ['#261547','#975888','#ffbb98','#fff2b3']
   ][chapter];
   const forest=chapter===1,air=chapter===3;

   const grad=c.createLinearGradient(0,0,0,560);
   [a,b,a].forEach((col,i)=>grad.addColorStop(i/2,col));
   c.fillStyle=grad;c.fillRect(0,0,800,560);c.lineJoin=c.lineCap='round';
   haze(400,245,311,gem+'aa');
   // 森の枝、水門の格子、鐘楼の柱。
   mirror(()=>{
    if(forest){
     path('M410 552L313 522Q358 381 321 249Q287 149 167 110Q245 113 294 143L235 -10H410Z',night);
     path('M152 -10Q274 57 349 69L368 310L349 275Q344 89 209 62Z',a);
     path('M376 436Q393 129 256 58',null,'#62939184',4);
     for(let i=0;i<27;i++)stamp(158+i*9,58+Math.cos(i*2)*43,1.1+(i%4)*.27,i*.32,()=>{
      path('M-31 1Q-2 -33 31 0Q4 26 -31 1Z',i%2?'#134454':'#175c65',a);
      path('M-23 0L18 -2',null,'#55baa987')
     })
    }else{
     path('M413 -15H200Q341 115 291 467L416 480Z',night,gold,4);
     for(let i=0;i<6;i++){
      const x=310+i*19;
      c.fillStyle=i%2?b+'88':a;c.fillRect(x,0,15,455);
      path('M'+x+' 0v456',null,i%2?gold+'50':light+'42',2)
     }

    }
    for(const x of [132,241,327]){
     const y=x===132?76:x===241?139:211;
     path('M'+x+' 0V'+y,null,gold,1.8);
     haze(x,y,42,light+'8f');
     stamp(x,y,1,0,()=>{
      if(air){
       path('M-23 11C-10 -3 -27 -20 0 -25C27 -20 10 -3 23 11Z',gold,night,4);
       oval(0,11,23,5,'#813c50',gold);oval(0,15,5,6,light)
      }else{
       path('M0 -22L11 0L0 22L-11 0Z',a,gold);
       path('M0 -12L5 0L0 12L-5 0Z',gem)
      }
     })
    }
   });
   // 土地ごとの円窓。
   oval(400,239,212,212,'#0d154356',gold,3);
   oval(400,239,201,201,null,light,1);
   for(let i=0;i<40;i++)stamp(400,239,1,tau*i/40,()=>{
    path('M0 -191L4 -205L0 -217L-4 -205Z',i%5===0?light:gold);
    if(i%5===0)path('M-33 -195Q0 -111 33 -195Q0 -168 -33 -195',gem+'56',gold)
   });
   for(let i=1;i<75;i++)star((i*307)%800,(i*119)%410,2+i%7,i%3?light:gem);
  }
  // 黒糸の撚り目が光り、結び目から外へほどける。
  function cable(d,w=10){
   path(d,null,'#cb91ff',w+3);path(d,null,'#0a0621',w);
   c.setLineDash([12,19]);path(d,null,'#5d377e',2);c.setLineDash([])
  }
  function knot(x,y,u,t){
   stamp(x,y,1,0,()=>{
    fade(1-u,()=>{
     stamp(0,0,1-u*.8,-u*2,()=>{
      cable('M-33 -11Q0 11 33 -11M-28 -22L24 16M-21 15L25 -22',10);
      oval(0,-3,11,13,'#200c37','#b477fd',3);star(0,-3,10+sin(t*4)*2,'#fe98eb')
     })
    });
    fade(sin(u*PI),()=>{
     haze(0,0,86,'#ffef90');star(0,0,45,ivory);
     for(let i=0;i<12;i++)star(78*u*cos(i*2.4),62*u*sin(i*2.4)-13,5+i%6,ivory)
    })
   })
  }
  // 番人へ視線を向けるリラの後ろ姿。頷きと手振りを別々に動かす。
  function lila(x,y,t,bow,wave){
   stamp(x,y,1.05,0,()=>{
    const velvet=c.createLinearGradient(0,-95,25,22);
    ['#a8bbff','#5552aa','#212355','#100d30'].forEach((v,i)=>velvet.addColorStop(i/3,v));
    path('M-36 5Q-53 73 -101 88Q-29 123 52 100L81 94Q39 76 35 -9Z',velvet,night,6);
    path('M-88 86Q-29 111 54 92M-15 31L-39 82M19 41L28 81',null,gold,3);
    // 腕を上げ、手首から振る。
    stamp(-45,25,1,.7+1.05*wave,()=>{
     path('M-13 -5Q-14 13 -15 52L15 52Q18 12 12 -5Z','#414284',night,5);
     stamp(0,49,1,wave*(.95+.44*sin(t*15)),()=>{
      path('M-14 -3Q-17 9 -15 42L14 42Q19 6 13 -6Q-2 -16 -14 -3Z','#545db0',night,5);
      Embroidery.star(c,0,15,13);
      path('M-13 35H13',null,gold,7);
      path('M-11 42C-25 84 21 83 13 56Q26 48 19 44L11 46L11 42Z','#ffdbc2',night,4)
     })
    });
    fade(wave,()=>path('M-150 -34Q-145 -49 -130 -54M-91 -65Q-81 -62 -75 -52',null,ivory,4));
    stamp(0,10+bow*29,1,-.08-.37*bow,()=>{
     c.scale(1,1-.16*bow);
     path('M-56 -56Q-86 -30 -64 21L-76 36Q-42 45 -26 20L-31 -43Z','#f1edff',night,5);
     path('M-69 -18Q-73 25 -54 24M-58 39L-48 21',null,'#9693d1',4);
     path('M-61 6Q-86 -71 -29 -93Q18 -112 69 -67L48 -58Q90 15 34 34Q-26 54 -61 6Z',velvet,night,6);
     path('M-56 9Q-77 -70 -26 -88Q11 -103 60 -67L44 -61Q66 -28 53 11M-7 19L20 -35L55 -65',null,gold,4);
     path('M19 -44Q-7 -46 -8 -21Q-2 -1 21 -12Q0 7 -16 -15Q-26 -37 0 -50Z',ivory,gold,2);
     path('M64 -66Q80 -61 74 -50',null,gold,3);
     oval(74,-45,5.5,8,'#fd6c90',gold,3);
     star(3,-30,10,ivory)
    })
   })
  }
  function nox(x,y,size,t,bow,mood){
   stamp(x,y,size/176,0,()=>{
    stamp(-8,82,1,.17*sin(t*4),()=>{
     path('M20 20Q98 42 99 -13C99 -55 48 -39 69 -13C70 -32 90 -25 79 -10Q65 11 21 1Z',night,'#7b6abb',3);
     star(94,-27,10,'#91ffef')
    });
    path('M-23 19Q-58 53 -31 97Q0 111 33 97Q51 56 28 22Z','#20183d','#09091c',5);
    path('M-39 38Q-7 61 40 33L39 48Q0 75 -37 52Z','#df375c',night,5);
    oval(0,58,10,11,gold,night,4);star(0,55,7,ivory);
    for(const side of [-1,1])oval(side*20,97,17,12,'#30224c',night,4);
    stamp(0,bow*28+sin(t*3)*3,1,-.06-.22*bow,()=>{
     Storybook.nox(c,0,0,176,t,bow>.38?'rest':mood)
    })
   })
  }
  function bank(color){
   mirror(()=>{
    for(let i=0;i<15;i++)stamp(112+i*21,585-((i*13)%33)-i*i*.21,1+(i%3)*.22,i*.56,()=>{
     path('M-30 0Q4 -28 42 0Q1 28 -30 0',i%2?night:'#193053',color+'87');
     path('M-19 1L26 -2',null,color+'6c')
    });
    for(let i=0;i<9;i++)star(119+i*34,554-(i*23%39),3+i,ivory)
   })
  }
  function grove(t,free){
   windowPane(1);
   const u=free?ease(t,.23,.97):0;
   const bow=free?ease(t,.73,1.46)-ease(t,2.12,3.07):0;
   const thanks=free?swell(t,2.48,3.61):0;
   const hop=free?ease(t,1.2,2.55):0;
   const x=400,y=209+5*bow;
   path('M-10 326Q128 366 347 336Q603 313 819 350V610H-15Z','#0b3946');
   path('M-5 402Q420 460 614 365L879 453L850 575Q643 453 -12 546Z','#257678','#79cfac',3);
   for(let i=0;i<7;i++)oval(82+i*91,483+5*sin(i),55,12,'#58bfa470','#d2fff389');
   for(let i=0;i<23;i++)star((i*181)%800,354+(i*77)%61,3+3*sin(2*t+i),ivory);
   oval(400,349,170,30,'#140e2fad');haze(400,214,235,'#85fbcc9e');
   Actors.draw(c,'crown',x,y,332,t,{ally:u>.5,bow:.37*bow});
   // 枝角に黒い糸。その影が小径を塞ぎ、ほどけると緑の門を作る。
   mirror(()=>{
    const kx=84+142*u,ky=86-39*u;
    fade(1-u,()=>cable('M380 8Q271 102 '+kx+' '+ky+'Q55 80 25 99',9));
    knot(84,86,u,t)
   });
   const move=free?hop:.061*swell(t,.18,1.12)+.045*swell(t,1.52,2.19);
   const rx=133+434*move;
   const bounce=free?Math.abs(sin(hop*PI*3))*20:move*365;
   oval(rx,489,61-16*bounce/31,10,'#100e32aa');
   stamp(349,485,1,0,()=>{
    for(const side of [-1,1])stamp(0,0,1,0,()=>{
     c.scale(side,1);
     const knotY=13-u*38;
     const trunk='M145 0Q143 -103 2 -122M114 -74Q155 -111 139 -148M84 -93Q57 -109 61 -144M117 -74Q159 -56 168 -101';
     c.scale(1,.77+.33*u);
     path(trunk,null,u>.48?'#c3ffce':'#b06cf2',24);
     path(trunk,null,u>.48?'#278373':'#150c30',18);
     path(trunk,null,u>.48?'#75e9ad':'#533377',5);
     fade(1-u,()=>cable('M145 0Q75 -79 0 '+knotY+'M132 -47Q43 0 0 -64',8));
     for(let i=0;i<3;i++)stamp(132-i*24,-119+15*i,1,1+i*.6,()=>{
      fade(u,()=>path('M0 10Q-25 -9 -6 -38Q16 -18 0 10Z','#51cc8f',ivory))
     })
    });
    star(0,-94-40*u,13+4*sin(t*4),ivory)
   });
   Actors.draw(c,'jump',rx,432-bounce,133,t,{ally:true});
   if(!free)fade(swell(t,.6,1.32)+swell(t,1.88,2.52),()=>path('M162 338L166 315M176 343L192 319M184 352L206 340',null,ivory,6));
   lila(697,415,t,thanks,0);
   nox(643,460,101,t,thanks,free?'joy':'guide');
   bank('#69ddbf')
  }
  function canal(t,free){
   windowPane(2);
   const u=free?ease(t,.23,.96):0;
   const open=free?ease(t,1.58,3.45):0;
   // 扉の向こうに丘。両扉の水が引くにつれ、手前の段から浮かび上がる。
   c.save();
   c.clip(new Path2D('M183 429L183 210Q183 98 400 40Q617 98 617 210L617 429Z'));
   const dawn=c.createLinearGradient(0,40,0,370);
   ['#190e48','#537dc4','#ffcca0','#ffecbc'].forEach((v,i)=>dawn.addColorStop(i/3,v));
   c.fillStyle=dawn;c.fillRect(180,39,440,398);
   haze(496,175,110,'#ffec9387');
   oval(496,175,44,44,ivory);
   path('M190 233Q300 125 437 223Q522 167 628 188L650 464H178Z','#40779b');
   path('M140 207Q309 158 430 232Q525 199 642 227L634 460H162Z','#307c78');
   for(let i=0;i<33;i++)star(181+i*14,217+(i*27)%100,4+i%3,ivory);
   mirror(()=>{
    c.translate(190*open,0);
    path('M0 40H227V420H0Z','#1a4a86',gold,9);
    for(let i=0;i<5;i++){
     path('M'+(17+i*46)+' 38v375',null,'#3274a7',21);
     path('M'+(27+i*46)+' 38v375',null,'#7cecf699',3)
    }
    for(const k of [137,351])stamp(0,k,1,0,()=>{
     path('M1 -12H212V13H1Z','#161334',gold,4);
     for(let i=0;i<6;i++)oval(i*38+16,0,6,6,gold)
    });
    stamp(74,227,1,0,()=>{
     path('M0 -51L28 -5Q37 35 0 38Q-37 35 -28 -5Z','#172456',gold,5);
     star(0,0,25,'#79fafd')
    })
   });
   c.restore();
   path('M183 418V211Q183 98 400 40Q617 98 617 211V418',null,'#17396d',24);
   path('M183 418V211Q183 98 400 40Q617 98 617 211V418',null,gold,5);
   path('M0 387Q172 371 405 385T810 385V595H0Z','#0c4174','#93faff',3);
   for(let i=0;i<40;i++){
    const x=(i*59%810)+sin(t*2+i)*8,y=397+i*31%165;
    path('M'+x+' '+y+'h'+(20+i%5*12),null,i%3?'#42b4cc81':'#83e8debd',2+i%3)
   }
   if(free)for(let i=0;i<9;i++){
    const v=ease(t,2.26+.11*(8-i),2.84+.11*(8-i));
    fade(v,()=>{
     stamp(455,242+i*27+119*(1-v),.55+i*.089,0,()=>{
      path('M-78 0L-64 -25H64L78 0V17H-78Z','#554888',night,4);
      path('M-78 0L-64 -25H64L78 0Z','#d6c5d0',ivory,3);
      path('M-70 7H-39M28 -15H51',null,'#9199d3',4);
      for(const side of [-1,1])star(side*73,-5,6+13*sin(v*PI),ivory)
     })
    })
   }
   const x=373-140*open,y=244+sin(t*3)*3, size=332;
   const hello=free?ease(t,.36,.85)-ease(t,2.68,3.13):ease(t,2.09,2.45)-ease(t,3.24,3.79);
   const wings=free?ease(t,.99,1.34)-ease(t,2.82,3.35):0;
   const nod=free?.16*wings:.37*swell(t,2.98,3.91);
   const wave=wings*(.22+.48*sin(12*t));
   for(let i=0;i<3;i++)oval(x,395,120+i*40,16+i*8,i?null:'#111d44ab',i%2?'#85ffe0':'#359acc',2);
   haze(x,y,237,'#71faff96');
   Actors.draw(c,'mio',x,y,size,t,{ally:u>.5,bow:nod,pose:free?{offer:.64*u+.36*wings,smile:true,wave,reach:wings}:{}});
   for(const side of [-1,1])stamp(x,y+sin(2.8*t)*size*.0115,1,0,()=>{
    c.scale(side,1);
    fade(1-u,()=>{
     // 翼から水面へ伸びる手の影だけを鎖のようにつなぎ留める。
     path('M81 64Q127 74 171 148L146 143L153 160Q90 138 81 64Z','#140f31cc','#a16edd',3);
     cable('M110 77Q182 148 245 10T488 118',9);
     cable('M89 67Q128 54 133 100Q87 123 89 67Z',8)
    });
    knot(111,83,u,t);
    fade(wings,()=>{
     const s=sin(t*12);
     path('M201 -44Q232 1 210 54M219 -48Q251 -3 228 60',null,ivory,4);
     star(196,7-s*54,14+4*s,ivory)
    })
   });
   lila(664,420,t,0,hello);
   bank('#70cbf3')
  }
  // ノクスの得意げな声と、鐘の繰り返しは同じ三つの音符。返事だけ逆向き。
  function call(x,y,side,u){
   stamp(x,y,1,0,()=>{
    c.scale(side,1);
    for(let i=0;i<3;i++){
     const v=clamp(u-i*.17);
     fade(sin(PI*v),()=>{
      stamp(43+v*143,5-side*160*v+14*sin(PI*2*v),1+.34*v,-.25+.65*v,()=>{
       c.scale(side,1);
       path('M0 10V-22L14 -17Q26 -10 15 4Q16 -8 6 -8V10Z',ivory,night,3);
       oval(-5,11,10,8,gold,night,3)
      })
     })
    }
   })
  }
  function tower(t,free){
   const x=free?161:475,y=free?292:251,size=free?295:379;
   const u=free?ease(t,.05,.65):0,beat=free?1.05:1.8;
   if(free){
    Crossing.draw(c,'bridge',t*1000);
    path('M-15 410L278 408L363 628H-16Z','#1b1838',night,6);
    path('M-31 386L275 386L305 438H-30Z','#8472ab',gold,5)
   }else{
    windowPane(3);
    oval(461,421,239,42,'#150f35cc',gold,3);
    oval(461,421,219,34,null,ivory)
   }
   const ring=swell(t,beat-.18,beat+.39);
   haze(x,y-82,238,'#ffcd967d');
   Actors.draw(c,'shirabe',x,y,size,t,{skill:'king',ally:u>.5,pose:{wind:.47*swell(t,beat-.48,beat-.1),drive:.79*ring,launch:ring}});
   stamp(x+10*ring,y-.27*size,size/340,0,()=>{
    fade(1-u,()=>{
     cable('M-24 0Q-150 -30 -205 -170T-427 -220M21 0Q152 -28 192 -167T425 -208',8);
     cable('M-74 -35Q-14 21 83 -9Q63 -32 65 -34Q26 3 -85 -6',9)
    });
    knot(0,-5,u,t)
   });
   for(let i=0;i<3;i++){
    const v=clamp((t-beat-.14*i)/.89);
    fade(sin(PI*v),()=>stamp(x,y-.27*size,1,0,()=>{
     c.scale(free?1:-1,1);
     const radius=100+(free?324:147)*v;
     c.beginPath();c.arc(0,0,radius,-.38,.96);
     c.strokeStyle=ivory;c.lineWidth=5;c.stroke();
     star(radius*.88,radius*.46,17,ivory)
    }))
   }
   if(!free){
    const say=swell(t,1.01,1.71);
    path('M-24 467Q130 409 282 481L323 590H-25Z','#3a2553',gold,4);
    nox(152,367-23*say,214,t,0,say>.12?'joy':t>3?'wink':'guide');
    call(198,344,1,(t-1.15)/.66);
    call(397,159,-1,(t-1.8)/.79);
    fade(swell(t,2.68,4.58),()=>{
     star(245,299,17,ivory);star(230,270,9,ivory)
    })
   }
   bank('#d28ed2')
  }
  function draw(ctx,id,ms){
   c=ctx;c.save();c.lineJoin=c.lineCap='round';
   if(id==='N06'||id==='grove')grove(ms/1000,id==='grove');
   else if(id==='N12'||id==='gate')canal(ms/1000,id==='gate');
   else tower(ms/1000,id==='bridge');
   c.restore();c=null
  }
  return {draw}
})();
