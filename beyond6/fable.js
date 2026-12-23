// 始まりと結びは同じ針、同じ窓、同じ子の手を別の順に動かす。
// 音と既読は呼び出し側が担当。どの時刻の絵でも 800×560 の一枚に戻せる。
window.Fable = (() => {
  'use strict';
  const {PI,sin,cos}=Math, ink='#1a1638', gold='#ffcf71', silk='#fff7ce', mint='#93ffef';
  let c;
  const cut=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
  function ease(x,a,b){
    const u=cut(x,a,b);
    return u*u*(3-2*u)
  }
  function place(x,y,s=1,r=0,h=s){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,h)
  }
  function pop(){c.restore()}
  function grad(g,colors){
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g
  }
  const wash=(y,h,...colors)=>grad(c.createLinearGradient(0,y,0,y+h),colors);
  const foil=(y,h)=>wash(y,h,'#fff7b7','#f8ae47','#b35d31','#ffe78c','#fffcd0','#e49841');
  function path(d,fill,stroke,w=3){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  const line=(d,col,w=3)=>path(d,null,col,w);
  function oval(x,y,r,h,col,stroke,w=2){
    c.beginPath();c.ellipse(x,y,r,h,0,0,2*PI);
    if(col){c.fillStyle=col;c.fill()}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
  function glow(x,y,r,f){
    const g=grad(c.createRadialGradient(x,y,0,x,y,r),[f,f.slice(0,7)+'00']);
    rect(x-r,y-r,r*2,r*2,g)
  }
  function spark(x,y,r,col=silk,a=0){
    place(x,y,r,a);
    path('M0 -1Q.05 -.08 .77 0Q.05 .08 0 1Q-.05 .08 -.77 0Q-.05 -.08 0 -1',col);pop()
  }
  function thread(d,w=1){
    line(d,'#ffac4942',13*w);line(d,'#ffa850',5*w);line(d,silk,2.7*w)
  }
  function gem(x,y,s){
    place(x,y,s);
    path('M0 -25L18 0L0 25L-18 0Z',foil(-25,50),ink);
    path('M0 -18L12 0L0 18L-12 0Z',wash(-18,36,'#274785','#00b4c5','#a8ffe9'),ink,2);
    path('M0 -18L-1 5L-12 0ZM0 18L3 -3L12 0Z','#baffe9a6');
    spark(-5,-5,8);pop()
  }
  function fireflies(t,n,day=false){
    for(let i=0;i<n;i++){
      const x=(i*79.3+31)%780+12*sin(i+t), y=580-(i*139.8+29*t)%613;
      const r=(1+i%4)*(.62+.38*sin(4*i+3*t));
      if(i%3===0){glow(x,y,6*r,day?'#fff9c09e':'#ffb84d80');spark(x,y,2.4*r)}
      else oval(x,y,r*.5,r*.5,i%2?mint:silk)
    }
  }
  // 下絵の細かな窓や星は、紙を切り替えたときだけ描く。現在の一枚だけ保持する。
  const sheet=Surfaces.cache(),leaf=Surfaces.cache();
  function pageLayer(layer,key,paint){
    return layer.get(key,1200,840,pen=>{
      const dest=c;
      try{
        c=pen;place(0,0,1.5);c.lineJoin=c.lineCap='round';
        paint();pop()
      }finally{c=dest}
    })
  }
  function paper(key,paint){
    c.drawImage(pageLayer(sheet,key,paint),0,0,800,560)
  }
  function sky(day){
    rect(0,0,800,560,day?wash(0,512,'#568cc5','#97dbed','#ffd1b6','#ffedb8','#fa917b'):
      wash(0,500,'#110d33','#282767','#4770ad','#e99498','#5a408b'));
    if(day){
      glow(555,116,310,'#ffffdbf4');
      for(let i=0;i<23;i++){
        place(555,116,1,i*2.4);
        path('M0 0L-48 -680H8Z','#fffde02a');pop()
      }
    }else{
      glow(342,203,290,'#5c74c07a');
      for(let i=0;i<420;i++){
        const x=i*307.119%800,y=(i*i*71.23)%431,r=.62+.48*sin(5*i);
        if(i%12===0){glow(x,y,12,'#b0eeff68');spark(x,y,4*r)}
        oval(x,y,r,r,i%3?'#fffae7c7':mint)
      }
      glow(555,116,184,'#fd955bce');
      glow(555,116,113,'#fff77d');
    }
    for(let i=0;i<122;i++){
      place(555,116,1,i*2.4);
      path('M-3 -73L0 -'+(78+i%27)+'L3 -73',day?'#fffddd23':'#ffd0794f');pop()
    }
    oval(555,116,74,74,day?'#ffffdf':'#100d30',silk,3.5);
    oval(555,116,81,81,null,'#ffdc8795',1);
    spark(604,60,19);spark(499,165,10);
    for(let i=0;i<10;i++){
      place((i*163+113)%800,183+i*15,.4+(i%3)*.3);
      path('M-266 12Q-220 7 -185 3Q-180 -28 -119 -27Q-118 -50 -66 -48C-43 -113 17 -92 29 -54Q88 -62 103 -17Q125 -23 139 -7L238 10L260 27H-232',wash(-86,120,day?'#fffad9':'#efb2cb9a','#fdc6d605'));pop()
    }
  }
  function house(x,y,s,day){
    place(x,y,s);
    const edge=day?'#74405c':'#221938';
    rect(-58,-120,116,148,day?'#e28973':'#434374');
    rect(18,-185,20,75,edge);
    path('M-77 -94Q-16 -129 -9 -206Q21 -123 77 -98Q24 -99 -7 -130Q-61 -92 -77 -94',wash(-196,111,day?'#be5561':'#454177',day?'#fc8669':'#ad5382',edge),edge,5);
    path('M-9 -208Q19 -134 72 -101Q12 -126 -9 -208',gold);
    line('M-44 -105V42M43 -104V40M-67 1H63M-53 -82H54',edge,8);
    for(const n of [-1,1]){
      place(n*19,-28,1);
      path('M-13 11V-28Q-1 -54 14 -28V11Z',wash(-34,44,'#ff9f55','#ffed93'),ink,4);
      line('M0 -42V10M-12 -16H14',edge,3);
      glow(0,-10,48,'#ffaf5390');pop()
    }
    oval(-5,-106,15,15,silk,ink,5);spark(-5,-106,16,'#ff8e4a');pop()
  }
  function landscape(day){
    sky(day);
    path('M0 274Q195 172 395 311C473 383 603 200 800 255V560H0',day?'#a6a1b8':'#3a3f7f');
    path('M0 247Q252 274 383 331Q633 230 800 284V560H0',day?'#7a8595':'#293666');
    for(let i=0;i<10;i++)house(i*91,369,.59+.42*cos(i*2.4),day);
    glow(420,306,240,day?'#fff9cdad':'#ffbd8183')
  }
  function petals(t,day){
    for(let i=0;i<17;i++){
      const x=(i*471+t*81)%930-63;
      place(x,(i*109+70*t)%590-15,1+i%3*.44,t+i);
      path('M-7 -6Q2 -8 7 6Q-7 6 -7 -6',day?'#ffc2b1':'#78fff3bf');pop()
    }
  }
  // 金の針。軸を横に描いて、針穴と月の光を同じ位置でつなぐ。
  function needle(s){
    place(0,0,s);
    path('M-359 0L-39 -10Q-13 -11 0 -22C37 -22 37 22 0 22Q-14 12 -40 10Z',foil(-19,38),'#793752',3.5);
    line('M-331 0L-41 -4M-34 -5L-15 -13',silk,2.2);
    oval(3,0,17,14,'#160f33','#984332',3);
    oval(3,0,18,16,null,silk,1.8);
    gem(-55,0,.77);
    spark(14,-13,10);pop()
  }
  function pinch(){
    const skin=wash(-79,138,'#ffc4a6','#fff1cc','#ffcaae','#f57989');
    path('M44 -5C16 -28 -25 -79 -93 -63Q-137 -60 -159 -31Q-168 -11 -147 -8L-106 -18Q-87 9 -55 27L2 72L115 28Z',skin,'#712f4e',4);
    line('M-146 -15Q-145 -40 -124 -40M-119 -14Q-96 -11 -93 2','#f49992');
    for(let i=0;i<3;i++){
      place(-125+i*17,9+16*i,1-.08*i,-.32);
      path('M-20 -13Q-46 -7 -25 11L21 18Q44 17 38 -3Q34 -14 -20 -13',skin,'#772d4e',3.5);
      line('M-22 -5L-14 -6',silk,4);pop()
    }
    path('M112 3Q43 -27 2 -22L-101 -31Q-129 -26 -121 -6Q-114 17 -68 18L-35 29Q-7 64 64 76L160 100L210 -3',skin,'#712f4e',4);
    path('M-115 -16Q-117 -8 -103 0Q-83 7 -83 -19Q-110 -25 -115 -16','#ffd4c6','#e99287',2);
    line('M-109 -14L-100 -14',silk,4);
    path('M94 -29L178 -43L200 93L34 95Q88 67 94 -29',wash(-30,155,'#ffd481','#fff6d6','#db8c55'),ink,5);
    path('M130 -36L930 -226L920 277L72 120Q128 43 130 -36',wash(-30,137,'#8095ea','#393f7b','#1c193c'),ink,5);
    gem(101,56,1.1)
  }
  function sleeve(t){
    paper('cuff',()=>{
      rect(0,0,800,560,wash(0,560,'#100d29','#483973','#171431'));
      glow(170,109,268,'#e1548077');
      // 裏地の見える袖口。ほつれを綴じた縫い目だけ、左端が少し不揃い。
      path('M-50 52Q44 112 115 69C398 -55 520 81 532 285L382 534L-50 490',wash(15,368,'#912450','#ef6587','#b53759','#622043'),ink,5);
      path('M-70 68L168 26Q234 94 368 88Q511 83 627 272L695 555L-55 530Z',wash(66,382,'#817cce','#414480','#222452','#101331'),ink,6);
      const edge='M-26 82Q100 79 158 49Q219 110 367 105Q515 93 610 287';
      line(edge,ink,17);line(edge,foil(39,117),11);
      line('M-20 128Q79 110 131 156Q110 93 254 138M-50 358Q54 302 128 334L111 313Q175 319 214 354','#939ce054',6);
      for(let i=0;i<8;i++)spark(9+i*62,94+i*9+(i%3)*21,i%2?6:12,gold);
      path('M-30 407C176 378 274 405 346 385Q506 340 571 295Q688 205 859 310V609H-40',wash(287,261,'#696ec3','#454882','#232454','#3d2154'),ink,6);
      const curve='M-10 428Q108 401 282 415C463 418 582 213 818 325';
      line(curve,ink,13);line(curve,foil(268,126),9);
      c.setLineDash([10,8]);line('M-53 469C107 402 239 450 314 431C506 401 624 240 865 355',gold,2.7);c.setLineDash([]);
      for(let j=0;j<7;j++){
        place(-65+147*j,498-94*ease(j,2,5),.92);
        line('M-85 28Q-47 -27 0 14Q47 -27 86 28',gold);
        path('M-10 3Q-50 0 -52 -30Q-22 -32 -10 3M10 3Q34 -36 52 -31Q43 -3 10 3',wash(-30,40,'#9cffee','#1594ad'),ink);
        gem(0,-7,1.06);spark(68,2,12);pop()
      }
      const seam='M-20 223Q68 202 104 236T213 245';
      line(seam,ink,7);line(seam,'#5666a2',3);
      for(let i=0;i<8;i++){
        const x=i*28,y=221+33*ease(i,2,5)-10*ease(i,6,8);
        place(x,y,1,.24*sin(i*3));
        line('M-6 -13L5 13M7 -12L-5 12','#cf813c',6);
        line('M-6 -13L5 13M7 -12L-5 12',silk,2);pop()
      }
    });
    fireflies(t,32);
    const p=.12+.88*cut(t,0,1.66),pull=ease(t,1.66,2.24);
    const [px,py]=Embroidery.star(c,289,267,122,p);
    const dir=-.0019*py-.08*sin(p*PI*4)+.26*pull;
    const press=sin(PI*10*p)**2,rise=12*press+65*pull;
    const x=px+321*cos(dir)+rise, y=py+321*sin(dir)-.44*rise;
    // 金糸は描き終えた刺繍の先から針穴まで。最後のひと引きで輪を締める。
    const slack=91*(1-pull);
    thread('M'+px+' '+py+'C'+(px+164)+' '+(py+slack)+' '+(x-164)+' '+(y-102-slack)+' '+x+' '+y,1.09);
    place(x,y,1,dir);needle(.895);pop();
    place(x-148*cos(dir)+96,y-148*sin(dir)+22,.92,.25-.07*press);pinch();pop();
    thread('M'+x+' '+y+'q27 -55 123 -69',.95);
    glow(x,y,41,'#ffad5b91');spark(x+13,y-19,12+4*sin(t*6));
    glow(px,py,37,'#ffba4ca8');spark(px,py,10+11*press);
    const glint=sin(PI*cut(t,1.58,2.46));
    glow(289,267,152,'#ffba452b');
    spark(213,230,24*glint);spark(360,369,18*glint)
  }
  // 同じ広場、同じ手の動き。夜は影が先、朝は子どもが先。
  function village(day){
    landscape(day);
    const edge=day?'#76587b':'#34355f';
    path('M389 458V249L810 122V459Z',day?wash(206,240,'#ffb27d','#fff0c2','#ca8491'):wash(212,235,'#826996','#8893c9','#6a6298'),ink,5);
    for(let i=0;i<9;i++){
      const x=430+(i*139)%342,y=235+(i*119)%210;
      rect(x,y,38,13,'#6d446432');rect(x-24,y+14,47,11,'#fff8cc22')
    }
    path('M346 265Q693 194 786 29L849 95V170L791 120Q658 234 346 265',wash(127,140,day?'#c34d66':'#752d67',edge),ink,6);
    line('M357 262Q625 223 780 140',gold,4);
    line('M415 258V453M726 186V451M387 444H824',edge,16);
    house(125,445,1.7,day);
    path('M-43 435Q397 470 859 434V586H-44Z',day?wash(430,143,'#fec19a','#ffd890','#f0808a'):wash(430,148,'#4e4a74','#78719c','#272349'));
    for(let i=0;i<28;i++){
      const x=(i*319)%812,y=461+((i*269)%111);
      oval(x,y,9+i%29,2,i%2?'#fff6b258':'#211a423a')
    }
    glow(212,316,155,'#ffcb7670')
  }
  function arch(day){
    for(const sign of [1,-1]){
      place(sign>0?0:800,0,sign,0,1);
      const wood=day?'#694362':'#141134';
      path('M-10 -10H311Q124 26 90 145Q53 203 60 580H-16Z',wood);
      line('M282 -9C99 28 29 126 43 524',gold,4);
      line('M147 30L120 65V136',wood,7);
      path('M120 124L140 158L120 197L100 158Z',foil(124,73),ink,5);
      glow(120,158,59,'#ffcb5ac5');spark(120,158,23);
      for(let i=0;i<17;i++){
        place(24+13*i,16+60*cos(i*.1),.78,i*.66);
        path('M0 0Q-42 -8 -46 -48Q-12 -45 0 0',day?'#398567':'#195070',ink,3);pop()
      }
      for(let i=0;i<12;i++){
        place(i*14,510+i*4+sin(i*4)*26,1+i%3*.27,i*2.7);
        oval(0,0,28,16,day?'#316765':'#223858',ink,3);
        for(let j=0;j<5;j++){c.rotate(.4*PI);oval(0,-10,6,10,day?'#fff2d6':'#b592ef')}
        spark(0,0,9,gold);pop()
      }
      pop()
    }
    path('M0 537Q411 519 830 542V566H-10',day?'#b6716e':'#282347',ink,5);
    line('M121 539Q275 527 611 536','#ffdc8b',3)
  }
  function child(x,angle,day,shade,t){
    const black=day?'#855870':'#1b103a',coat=shade?black:wash(-131,101,'#93ece1','#267e92','#17466d');
    const skin=shade?black:'#ffd3aa',edge=shade?black:'#4d2441';
    place(x,452,shade?1.02:1);
    for(const sign of [-1,1]){
      place(sign*19,0,sign,0,1);
      path('M-11 -63L7 -63L14 -17Q36 -9 23 0H-7Z',shade?black:'#642c46',edge,4);pop()
    }
    place(0,-36,1,day?.03*sin(7*t):-.04*ease(angle,0,2));
    place(42,-68,1,-angle);
    path('M-26 -9Q-11 -24 20 -12L60 -17L64 15L6 19Q-18 15 -26 -9',coat,edge,4);
    if(!shade)line('M44 -15V14',gold,5);
    place(62,0,1,-.12-.66*angle);
    path('M-5 -11L8 -13Q13 -28 21 -24L18 -14Q41 -21 41 -9L38 4Q35 14 18 14L-5 9Z',skin,edge,4);
    if(!shade)line('M38 -5L29 -4M37 3L29 3','#d97967',2);
    pop();
    pop();
    path('M-38 -97Q-57 -56 -77 -16Q-32 -1 0 -10Q33 3 56 -9L38 -98Z',coat,edge,5);
    if(!shade){
      line('M-66 -22Q-40 -10 -6 -20Q24 -7 48 -16',gold,4);
      path('M-32 -68L-63 -35L-45 -33L-45 -22L-6 -58','#d03b5c',ink)
    }
    oval(-31,-42,16,21,skin,edge,4);
    path('M-40 -83Q-5 -60 41 -93L40 -69Q6 -44 -48 -62Z',shade?black:'#e44262',edge,4);
    if(!shade)gem(5,-63,.66);
    place(0,-126,1,day?.05*sin(t*8):-.12*ease(angle,0,2));
    const hair=shade?black:wash(-108,156,'#f6b248','#d75d31','#8b2942','#521b42');
    oval(-23,-60,34,32,hair,edge,5);
    oval(-1,-4,69,62,hair,edge,5);
    oval(5,8,57,48,skin,edge,4);
    path('M-53 33Q-98 -24 -33 -59Q49 -83 69 -14L48 -24L58 -6Q35 -9 18 -36Q15 -11 -21 -5L-16 -20Q-35 4 -43 2L-33 41Z',hair,edge,4);
    if(!shade){
      line('M-60 -15Q-53 -44 -21 -49M-46 -26Q-26 -43 7 -43M-22 -77L-36 -71','#ffbf70',5);
      spark(-53,-6,17);
      oval(-29,26,11,5,'#ef9188');oval(47,24,9,4,'#ef9188');
      if(day)path('M3 28Q11 31 24 26Q16 52 3 28','#c74b5b',edge,2);
      else oval(14,33,6,7,'#a74349',edge);
    }
    for(const k of [-1,1]){
      place(k*26+11,12);
      if(day)line('M-10 1Q-1 -12 10 1',shade?black:edge,5);
      else {
        oval(0,0,10,14,shade?'#fb5290':'#471633');
        oval(3,-4,5,7,silk);
        if(shade)glow(0,-2,31,'#ff448567')
      }
      pop()
    }
    pop();pop();pop()
  }
  function blackThread(d,p=1){
    place(0,0);c.globalAlpha*=p;
    line(d,'#aa61df8a',17);line(d,'#160c2b',10);line(d,'#7c59b0',2);pop()
  }
  function morningChild(t){
    glow(517,229,240,'#fffdd58f');
    oval(394,452,168,11,'#94557298');
    const wave=s=>-.51+ease(s,2.67,3.1)*(1.29+.2*sin(10*s));
    child(503,wave(t-.6),true,true,t);child(285,wave(t),true,false,t)
  }
  function square(t,day){
    paper(day?'dawn':'night',()=>village(day));
    if(day){
      morningChild(t);fireflies(t,31,true);arch(true);return
    }
    const lead=ease(t,3.08,3.86),drag=ease(t,3.82,4.84);
    const a=-.42+1.13*drag,b=-.42+1.22*lead;
    const x=235+54*drag,y=429+105*lead;
    oval((x+y)/2,452,(y-x)/2+59,11,'#291439aa');
    child(y,b,day,true,t);
    child(x,a,day,false,t);
    const u=x+42+62*cos(a)+18*cos(a*1.66),v=347-62*sin(a)-18*sin(a*1.66);
    const end=y+42+63*cos(b)+19*cos(b*1.66),h=347-63*sin(b)-19*sin(b*1.66);
    const tension=lead-drag*.42;
    blackThread('M608 165Q'+(740-50*lead)+' 199 '+end+' '+h+'q7 -18 17 -5t-14 13C'+(end-50)+' '+(534-237*tension)+' '+(u+78)+' '+(473-123*lead)+' '+u+' '+v,
      ease(t,2.67,3.19));
    glow(end,h,58,'#f24088ad');spark(end,h,8+6*sin(7*t),'#ffc0cf');
    if(lead)glow(u,v,49*lead,'#f24088ad');
    fireflies(t,31,day);arch(day)
  }
  // 夜の村と同じ円盤を横糸で満たす。上から一本ずつ外すと奥から日が差す。
  function sunrise(t){
    const p=ease(t,.23,1.94),sun=ease(t,.25,2.18),zoom=1-ease(t,.78,2.5);
    place(555-155*zoom,116+153*zoom,1+1.91*zoom);c.translate(-555,-116);
    paper('dawn',()=>village(true));
    place(555,116);
    if(sun<1){
      c.globalAlpha*=1-sun;
      rect(-555,-116,800,560,wash(-116,245,'#130d34','#3d3077','#522e66ad'));
      for(let i=0;i<80;i++)spark(237*sin(i*2.71),99*cos(i*2.41),1+i%4,silk);
      glow(0,0,126,'#ff7ea1c0');glow(0,0,95,'#ffcc5ae8');
      oval(0,0,75,75,'#fff7dd')
    }
    pop();
    if(p<1){
      place(555,116,1,-.27);
      const y=150*p-75,r=Math.sqrt(75*75-y*y);
      // 横糸はほどく前だけ見せる。両端がほどける点でひとつながりになる。
      place(0,0);c.beginPath();c.rect(-80,y,160,150);c.clip();
      oval(0,0,75,75,wash(-75,150,'#322254','#0c0926','#21143d'));
      c.beginPath();c.arc(0,0,75,0,2*PI);c.clip();
      for(let i=-72;i<75;i+=6){
        line('M-76 '+i+'h152','#372551',1);
        line('M-76 '+(i+1)+'h152','#160e2e',1.6)
      }
      pop();
      place(0,0);c.globalAlpha*=1-p;c.setLineDash([4,5]);
      oval(0,0,81,81,null,silk,1.8);pop();
      for(const side of [-1,1]){
        const lift=ease(t,.25,1.87);
        place(0,y,side,0,1);c.globalAlpha*=1-ease(t,1.53,1.94);
        const d='M0 0H'+r+'C'+(r+52)+' 0 57 '+(-103-75*lift)+' 127 '+(-75-40*lift)+'S221 18 389 -112';
        line(d,'#1b1033',7);line(d,'#aa85da',1);
        glow(r,0,17,'#ffce55ff');spark(r,0,8);pop()
      }
      pop()
    }
    for(let i=0;i<28;i++){
      const flight=cut(t,.24+.05*i,.99+.05*i),f=sin(PI*flight);
      if(f>.01)spark(555+(37+129*flight)*sin(i*2.24),58+4.5*i-flight*65,(3+i%4)*f,silk,flight)
    }
    if(t>1.64){
      place(0,0);c.globalAlpha*=ease(t,1.64,2.08);morningChild(t);pop()
    }
    pop();
    if(zoom<1){
      place(0,0);c.globalAlpha*=1-zoom;
      fireflies(t,31,true);arch(true);pop()
    }
  }
  function road(day){
    landscape(day);
    path('M-20 311Q236 268 840 325V579H-30Z',day?wash(281,266,'#ffa276','#ffe9a2','#dd8189'):wash(303,300,'#33375a','#8382af','#252455'));
    for(let i=0;i<65;i++){
      const y=326+i*184.62%247,x=i*177%814;
      oval(x,y,7+i%43,4, i%2?'#29144432':'#fff69e45')
    }
    for(let i=0;i<16;i++){
      const x=i%2?15+13*i:790-11*i;
      place(x,550-13*sin(i*8),.6+.71*(i%3),i*.39);
      oval(0,-18,27,13,'#23716d',ink);
      for(let j=0;j<5;j++){c.rotate(.4*PI);oval(0,-12,7,12,wash(-25,26,day?'#ffeed4':'#efc6ff',day?'#d0607f':'#773cb0'))}
      spark(0,0,9);pop()
    }
  }
  function rescue(t){
    paper('rescue',()=>road(false));
    const ready=ease(t,5.61,6.07),pull=ease(t,6.23,6.96),cast=ease(t,6.81,7.21);
    const release=ease(t,7.91,8.79),k=pull-release,stop=ease(t,7.08,7.58);
    const a=.71-.95*cast;
    // 針穴の位置は盤面と同じ描画から受け取る。カメラ倍率と解像度を打ち消す。
    const [ex,ey]=Actors.draw(c,'cat',182,286,350,t,{pose:{
      ready:ready*(1-cast),pull:pull*(1-cast),cast:cast*(1-release),d:2
    }});
    const unit=c.canvas.width/660;
    const eye=c.getTransform().inverse().transformPoint({x:ex*unit,y:ey*unit});
    const x=648-379*k,y=449+50*sin(k*PI)+8*k;
    const size=.84-.35*k-.22*sin(k*PI);
    // 前の見開きと同じ子の影を、リラの靴先まで運んでから返す。
    glow(575,346,152,'#ffbf8080');
    oval(466,448,61,8,'#21133988');
    place(466,448,.9);c.translate(0,-452);
    child(0,a,stop>.14,false,t);pop();
    if(pull<1)blackThread('M612 161Q764 179 '+(x+48*size)+' '+(y-144*size),1-ease(pull,0,.62));
    const join=1-k;
    if(k>0){
      const trace='M648 450Q'+(358+285*join)+' 542 '+x+' '+y;
      place(0,0);c.globalAlpha*=sin(PI*k);
      line(trace,'#ad76ef7b',41);line(trace,'#291547',26);line(trace,'#7f60c7',7);pop()
    }
    oval(x,y,56*size,9,'#1b103a');
    if(x>466)oval((x+466)/2,451,((x-466)*.5+42)*join,7,'#281845ac');
    place(x,y,size,-.3*sin(PI*k)*(release?1:-1));c.translate(0,-452);
    child(0,.8-1.06*cast,release>.32,true,t);pop();
    const lock=ease(t,6.9,7.25)*(1-release);
    if(ready&&release<.42){
      place(0,0);c.globalAlpha*=ready*(1-ease(release,0,.42));
      const pinch=x-8*size,heel=y-20*size;
      const d='M'+eye.x+' '+eye.y+'C'+(eye.x-18+63*k)+' '+(eye.y+235-148*k)+' '+(pinch-208+291*k)+' '+(545-92*k)+' '+pinch+' '+heel;
      thread(d,1.06);
      place(pinch,heel,size,-.28);
      oval(0,0,81,18,null,'#ffaa44',6);oval(0,0,81,18,null,silk,3);pop();
      spark(pinch,heel,21+6*sin(11*t));pop()
    }
    if(lock){
      place(224,453);c.globalAlpha*=lock;
      glow(0,0,151,'#ffdc71ae');
      oval(0,0,135,29,null,gold,7);oval(0,0,135,29,null,silk,2);
      for(let j=0;j<15;j++){
        const a=PI*j/15;
        place(135*cos(a),29*sin(a),.88,.56);
        line('M0 -11V11',silk,4);pop()
      }
      for(let j=0;j<11;j++){
        const h=(64*j+136*t)%166;
        spark(133*cos(j*2.7),13-h,(11+j%6)*(1-h/166))
      }
      pop()
    }
    fireflies(t,39)
  }
  function castle(){
    // 月から垂れた黒糸が、奥の王城からこちらへ延びている。
    path('M388 291Q520 207 610 216Q708 169 821 220V377Q513 328 388 291','#252758');
    for(const [x,y,k] of [[530,238,.7],[624,206,1.25],[685,222,.99],[580,236,.91],[731,211,.66]]){
      place(x,y,k);
      path('M-24 28V-59L0 -73L24 -59V21Z',wash(-60,88,'#a276bb','#383165','#232353'),ink,3);
      path('M-34 -42Q-11 -66 0 -122Q13 -64 32 -42L-2 -51Z','#302256',ink,4);
      line('M-34 -42L0 -51L32 -42M0 -122Q13 -64 32 -42',gold,2);
      spark(0,-121,9);
      for(let j=-1;j<=1;j++)oval(j*12,-26,2.5,7,'#ffdb85');
      pop()
    }
    blackThread('M573 185Q670 158 684 252C701 351 409 222 410 309Q411 368 265 384',.91)
  }
  function crownedShadow(t){
    const show=ease(t,7,7.83),bow=ease(t,8,8.48)-ease(t,8.71,9.25);
    const dark='#27163f',rise=60*show;
    // 小さな冠は、王の黒い月と両脇の星をそのまま身につけている。
    place(631,487);
    path('M-397 -1Q-364 -14 -259 -13C-176 -12 -80 -31 -33 -28L81 -6Q16 7 -397 -1Z',wash(-34,35,'#422653','#613763'));
    oval(-16,-14,125,22,'#40224f');
    place(0,-14,1,-.03*sin(2*t)-.11*bow,.71+.29*show);
    path('M-72 2Q-57 -17 -65 -42Q-86 -31 -123 -44Q-79 -62 -63 -105Q-47 -129 19 -124Q37 -84 89 -56Q64 -46 39 -58Q44 -23 111 -3Q54 7 24 -3Q-32 10 -72 2',wash(-95,103,dark,'#412250'));
    line('M-113 -44Q-69 -40 -47 -72M23 -66Q52 -54 76 -56','#bd8bbb',2);
    Embroidery.star(c,-23,-65+35*bow,14,1,'#ffdb99');
    place(-21-25*bow,-92-rise+54*bow+4*sin(t*3),1,.06-.29*bow,1-.23*bow);
    path('M-79 -26Q-66 -66 -15 -68Q39 -63 81 -86Q66 -65 72 -22L84 18L55 11L69 46Q27 69 5 50Q-44 73 -86 37L-67 26L-88 19Z',
      wash(-67,140,'#593778','#29163f','#1a1235','#33193e'),dark,4);
    line('M-71 8Q-63 -43 -8 -43Q54 -27 57 13','#8e5b9b',4);
    line('M81 -82L86 -59','#322455',2);spark(86,-55,9,gold);
    for(const s of [-1,1]){
      place(23*s-11,13+15*bow,s,0,1-.51*bow);
      if(t>7.9&&t<9.38)line('M-11 1Q-3 13 11 1',silk,5);
      else{
        oval(0,0,7,12,'#ffb666');oval(-1,-2,4,8,silk);
        glow(-2,-2,23,'#ff996986')
      }
      oval(14,16,9,3,'#f07ca68c');pop()
    }
    line('M-19 34Q-11 40 -2 33','#ffbc90',3);
    place(1,-84+26*bow,.95,-.13+.09*bow);
    path('M-65 -3L-40 16L-31 -12L0 9L31 -12L40 16L65 -3L51 42L0 56L-51 42Z',foil(-9,62),dark,5);
    path('M-53 14L-38 26L-26 12L0 24L26 12L38 26L53 14L45 35L0 48L-45 35Z','#a53465',dark,2);
    for(const s of [-1,1]){
      glow(32*s,-10,18,'#ffde6699');spark(s*32,-10,14)
    }
    oval(0,8,25,25,foil(-20,52),ink,3);
    oval(0,8,20,20,dark);
    path('M-17 6Q-12 27 12 19Q-10 37 -17 6Z',silk);
    spark(12,-4,11);gem(0,48,.58);pop();
    pop();pop();pop()
  }
  function portrait(t,day){
    paper(day?'home':'start',()=>{
      landscape(day);
      const base=day?'#376879':'#12214a';
      path('M0 323Q246 411 446 409Q695 410 812 342V596H0',wash(330,252,day?'#ffda91':'#77eadd',day?'#eca8ac':'#4771b4',base));
      for(let i=0;i<164;i++){
        const x=i*163%793,y=418+i*61%135;
        oval(x,y,4+i%27,.81+i%3,'#fff6be55')
      }
      if(!day)castle();
      glow(521,263,250,day?'#fff8cc':'#8f65d4ab');
      for(const side of [1,-1]){
        place(side===1?0:800,day?39:0,side,0,1);
        path('M0 567V392Q47 381 80 456Q139 455 236 569Z',base);
        for(let i=0;i<23;i++){
          const x=11+i*8;
          place(x,402+.85*x+25*sin(i),.45+(i*7.12%1),1.1*i);
          const color=day?'#fff4c9':i%2?'#c18aff':'#7ce3f5';
          path('M0 0Q-69 -8 -56 -44Q-33 -41 0 0','#328572',ink);
          for(let j=0;j<5;j++){
            c.rotate(PI*.4);oval(0,-14,9,15,wash(-28,25,color,day?'#cc4861':'#46439e'))
          }
          spark(0,0,11,gold);pop()
        }
        pop()
      }
    });
    fireflies(t,61,day);petals(t,day);
    if(day){
      const jump=ease(t,6.55,7.22),show=ease(t,7.03,7.85);
      place(400,400,1+.03*show);c.translate(-400,-400);
      Storybook.draw(c,300,308,416,t,true,jump);
      crownedShadow(t);
      glow(167,127,132,'#fffbd14e');
      const glint=sin(PI*cut(t,7.04,7.68));
      for(let i=0;i<13;i++){
        const a=i*1.7+t,r=57+8*(i%5);
        spark(286+cos(a)*r,347+sin(a)*r,12*glint)
      }
      pop()
    }else{
      const p=ease(t,9,10.73);
      Storybook.draw(c,303,293+(1-p)*24,482+48*p,t)
    }
  }
  // 袖と黒月の間は溶かして重ね、朝の村は続けて映し、他は金糸がページをめくる。
  // 前の場面は切り替わりの瞬間を焼き、送り・途中表示でも同じ絵を参照する。
  function paint(n,t,day){
    if(n===0)day?sunrise(t):sleeve(t);
    else if(n===1)square(t,day);
    else if(n===2)rescue(t);
    else portrait(t,day)
  }
  function draw(ctx,id,ms){
    c=ctx;place(0,0);c.lineCap=c.lineJoin='round';
    const day=id==='epilogue',t=ms/1000;
    const a=2.5,b=day?4.5:5.3,d=9;
    const n=t<a?0:t<b?1:!day&&t<d?2:3;
    const cutTime=n===1?a:(n===2||day)?b:d;
    const u=ease(t,cutTime,cutTime+.4);
    if(n>0&&u<1&&!(day&&n===1)){
      const previous=pageLayer(leaf,id+n,()=>paint(day?1:n-1,cutTime,day));
      paint(n,t,day);
      if(n===1&&!day){
        c.globalAlpha*=1-u;c.drawImage(previous,0,0,800,560)
      }else{
        const x=-165+1130*u;
        const seam='M'+(x+115)+' -18q-225 182 -142 334t-107 277';
        c.save();c.clip(new Path2D(seam+'H1010V-20Z'));c.drawImage(previous,0,0,800,560);pop();
        thread(seam,1.42);
        for(let i=1;i<7;i++)spark(x+sin(5*i)*46,i*77,7+i%4*3)
      }
    }else paint(n,t,day);
    pop()
  }
  // 終幕の記録画面にも、靴先から伸びる影を残す。お辞儀は絵本で一度だけ。
  function companion(ctx,x,y,size,t){
    c=ctx;
    place(x+size*.252,y+size*.528,size/1350);
    c.lineJoin=c.lineCap='round';
    c.translate(-631,-487);
    crownedShadow(10+t);
    pop()
  }
  return {draw,companion,release(){sheet.drop();leaf.drop();c=null}}
})();
