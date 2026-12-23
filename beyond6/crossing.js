/* 章をつなぐ旅と王城の助け。時計は外から受け取り、一枚絵に近景・人物・光を重ねる。 */
window.Crossing=(()=>{
 'use strict';
 const {sin,cos,PI}=Math,ink='#141337',ivory='#fff7c0',gold='#ffcb78',aqua='#a2fff5';
 const clamp=x=>Math.min(1,Math.max(0,x));
 function ease(x,a,b){const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
 let c;
 const back=Surfaces.cache();
 function at(x=0,y=0,s=1,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)}
 function pop(){c.restore()}
 function grad(y,h,...colors){
   const g=c.createLinearGradient(0,y,0,h);
   colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
 }
 function paint(fill,k,w){
   if(fill){c.fillStyle=fill;c.fill()}
   if(k){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
 }
 function path(d,fill,k,w=2){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(k){c.strokeStyle=k;c.lineWidth=w;c.stroke(p)}
 }
 function line(d,k,w=2){path(d,null,k,w)}
 function oval(x,y,w,h,f,k,l=2){
   c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);paint(f,k,l)
 }
 function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function halo(x,y,r,col,h=r){
   at(x,y);c.scale(1,h/r);
   const g=c.createRadialGradient(0,0,0,0,0,r);
   g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
   rect(-r,-r,r*2,r*2,g);pop()
 }
 function star(x,y,r,f=ivory){
   at(x,y,r);path('M0 -1Q.13 -.11 .8 0Q.1 .11 0 1Q-.12 .11 -.8 0Q-.13 -.11 0 -1',f);pop()
 }
 // 静止している遠景は章を移るときに差し替える。三章ぶんは保持しない。
 function backdrop(id,w,h,draw){
   const dpi=id==='castle'?2.25:1.5;
   const sheet=back.get(id,w*dpi,h*dpi,pen=>{
     const dest=c;
     try{
       c=pen;
       c.lineCap=c.lineJoin='round';c.scale(dpi,dpi);draw();
     }finally{c=dest}
   },true);
   c.drawImage(sheet,0,0,w,h)
 }
 function firmament(w,h,...colors){
   rect(0,0,w,h,grad(0,h,...colors));
   for(let i=1;i<=200;i++){
     const x=w*((i*.61479)%1),y=h*((i*.7934)%1);
     if(i%13===0){
       halo(x,y,29,'#fffab741');star(x,y,5+i%6)
     }else oval(x,y,.8+i%3*.35,.8+i%3*.35,i%2?'#e6ecffcf':'#fff0bb82')
   }
 }
 function spire(x,y,h,k,roof){
   at(x,y,h/200);
   path('M-16 0V-96L-21 -115H21L16 -96V0Z',k);
   path('M-24 -114Q-8 -128 0 -200Q8 -128 24 -114Z',roof,k,3);
   path('M0 -190L-3 -118L-16 -118Z','#e9cae151');
   line('M-18 -113H18M-13 -91H13',gold);
   for(const x0 of [-10,0,10])rect(x0-1.8,-82,3.6,16,'#ffcc96');
   star(0,-200,7)
   pop()
 }
 function ripples(w,y,h,t){
   for(let i=0;i<140;i++){
     const u=(.7422*i)%1,x=((i*.857073)%1)*w+12*sin(t+i),v=y+u*h;
     oval(x,v,(4+i%24)*(.4+u),.6+u,i%7?'#8cecff47':'#ffedbfba');
     if(i%17===0)star(x,v,3+3*(1+sin(i+3*t)),ivory)
   }
 }
 function wave(x,y,r,k=aqua){
   oval(x,y,r,r*.19,null,k,2);
   oval(x-r*.08,y,r*.64,r*.1,null,k,1.6)
 }
 function leaf(x,y,s,theta,k){
   at(x,y,s,theta);
   path('M0 0Q-17 -42 20 -56Q26 -19 0 0Z',k,ink,1.5);
   line('M0 0Q9 -19 13 -37','#a7fae38c');pop()
 }
 function bough(x,y,s,t){
   at(x,y,Math.abs(s));if(s<0)c.scale(-1,1);
   path('M-40 263Q10 81 206 75Q275 78 437 -42H-40Z',ink);
   for(let i=0;i<18;i++){
     const x=18*i,y=162-23*Math.sqrt(i)-i*2.7+13*sin(i*23);
     line('M'+x+' '+y+'q15 -72 68 -122',ink,8);
     leaf(x,y,1.1+.43*sin(3*i),3.55+.37*cos(i)+.09*sin(t+i),['#174772','#197681','#232456'][i%3]);
     leaf(x+4,y-10,.8+.29*cos(i),4.3+.1*sin(t+i),'#213668');
   }
   pop()
 }
 function bloom(x,y,s,t,color){
   at(x,y,s,.2*sin(t+x));
   for(let i=0;i<5;i++){
     c.rotate(2*PI/5);oval(0,-10,7,10,color,ink,1.4);
     oval(0,-13,2,4,'#fff4fbba')
   }
   oval(0,0,6,6,gold,ink);star(0,0,11);pop()
 }
 function bank(x,y,s,t){
   at(x,y,s);
   path('M-208 88C-181 -17 -83 -5 -5 1Q90 -34 193 72Q84 34 65 76L38 52Q-75 99 -109 47Z','#101632');
   for(let i=0;i<17;i++){
     const a=i*19-147,b=19*sin(i*4)+19+Math.abs(a)*.18;
     line('M'+a+' '+b+'l-4 28','#19435b',4);
     leaf(a,b,1+.44*sin(6*i),sin(i)+.12*sin(3*t+i),['#277386','#18315c','#16626f'][i%3]);
     if(i%2)bloom(a,b,1+i%4*.24,t,['#b791ef','#fff6bf','#ff8f8f'][i%3])
   }
   pop()
 }
 function fireflies(t,k){
   for(let i=0;i<33;i++){
     const x=25+(493*i%762)+19*cos(i+t),y=(i*97+520-22*t)%560;
     const r=4+3.5*cos(5*t+2*i);
     halo(x,y,r*3,k+'58');star(x,y,r,k)
   }
 }

 // 一　角をくぐる月兎を追う。幹と草は近く、水車小屋は対岸に。
 function millBank(){
   firmament(1440,360,'#111845','#313d89','#437fbc','#ffafa6');
   halo(815,240,470,'#fff2a693',170);
   for(let a=0;a<2;a++)for(let i=0;i<58;i++){
     const x=i*26-12,y=170+a*69+41*cos(i*.53)+24*sin(i*.23)+41*sin(i*21);
     const k=a?'#294272':'#5265a6';
     at(x,y,.85+.2*cos(i));
     path('M0 0L-16 54L-8 45L-32 87L-14 80L-52 147L-34 126L-52 185H60L29 120L44 126L16 80L29 89L9 40L20 54Z',k);
     pop();
     rect(x-31,Math.min(y+102,338),65,124,k)
   }
   // 交差する水路橋と灯り。
   for(let i=0;i<13;i++){
     at(i*122,295);
     path('M0 65V-22H123V65H110C110 -30 12 -30 12 65Z','#223057');
     rect(0,-23,122,4,'#cf97ad');rect(0,-34,3,12,gold);
     if(i%3===0)spire(12,-19,84+i*3,'#21264e','#2c1d4d');
     else star(1,-33,7);pop()
   }
   for(let i=0;i<21;i++){
     at(70*i,355,.84+.28*sin(4*i));
     path('M-55 0V-63L3 -104L59 -63V0Z','#131c49');
     path('M-61 -61L0 -111L59 -61L47 -62L-1 -96L-49 -60Z','#874277');
     for(let x=-32;x<47;x+=22){
       rect(x,-54,10,17,i%3?gold:'#f29180');
       rect(x,-47,10,2.8,'#382552')
     }
     oval(1,-72,6,6,gold);
     rect(-24,-24,12,26,'#643260');
     line('M-40 -30H43','#9f5775',3);
     halo(0,-43,77,'#ff994556');pop()
   }
   rect(0,356,1440,210,grad(356,560,'#50c1cc','#147699','#173964','#0c1939'));
   for(let i=0;i<40;i++){
     const x=i*39+19*sin(i*13);
     halo(x,366,16,'#ffde6679',51);
     for(let j=0;j<3+i%4;j++)oval(x+sin(j*3+i)*8,364+j*9,4+4*sin(j+i)+j,1+j*.14,'#ffdf85a8');
   }
   // 瑠璃の瓦と灯窓。
   at(1398,351,1.15);
   path('M-187 0V-156L-78 -253L38 -150V0Z',grad(-203,0,'#5d4684','#262150','#1b1842'),ink,6);
   path('M-217 -149Q-151 -176 -77 -284Q4 -163 57 -155L13 -150L-77 -235L-180 -141Z',grad(-270,-141,'#191436','#665b9e','#2a3970'),ink,7);
   line('M-204 -150Q-142 -175 -77 -271L27 -164',gold,4);
   line('M-78 -277V-302',gold,3);star(-78,-302,10);
   for(let i=0;i<4;i++){
     at(i*35-121,-66);
     path('M-13 0V-39Q0 -64 13 -39V0Z',grad(-49,0,'#fff5b5','#ff9d57'),ink,5);
     line('M-12 -24H12M0 -48V-1',ink,3);pop()
   }
   oval(-78,-161,24,24,gold,ink,8);
   line('M-100 -161H-55M-78 -181V-139',ink,5);halo(-78,-161,82,'#ffc94f89');star(-78,-161,18);
   line('M-148 -49H55M-148 -39H55','#110f30',6);
   halo(-59,-85,108,'#ff9b495c');pop();
   for(let i=0;i<8;i++){
     at(i*69-40,403,1.5+i%3*.28);
     path('M-54 0C24 -94 -44 -190 2 -341H62Q-2 -122 38 0Z',i%2?'#161b48':'#0d1637');
     line('M2 -7Q26 -60 17 -138T42 -326','#297188',3);
     line('M0 -28Q11 -70 3 -118T5 -221','#39416d',2);
     path('M25 -115Q30 -142 -35 -171Q42 -160 28 -134L23 -135Z','#1c2557');
     pop()
   }
   halo(240,267,308,'#70fdd084');
   for(let i=0;i<45;i++)leaf(i*10-25,393,1+.7*sin(i),sin(i*4)*.65,i%2?'#257b7d':'#193658');
   at(971,365,.72);
   line('M0 -85V2',ink,5);
   path('M5 -78Q14 -56 49 -31H5ZM-6 -77Q-39 -66 -48 -29L-6 -26Z','#fff7d4',ink,2);
   path('M-62 -23Q-17 -10 61 -19L39 -1H-40Z','#804c70',ink,4);
   star(0,-81,11);wave(0,1,59);pop();
 }
 function wheel(t){
   at(1170,251,1,-t*.46);
   for(let i=0;i<16;i++){
     c.rotate(PI/8);
     path('M-4 0L-10 -146H10L4 0Z','#714275',ink,4);
     line('M0 -30V-132',gold,2.8);
     path('M-32 -148L-30 -161L20 -161L32 -146Z','#a65b5d',ink,4);
     line('M-21 -158H18',gold)
   }
   for(let r of [63,140]){
     oval(0,0,r,r,null,ink,21);oval(0,0,r,r,null,'#995563',12);oval(0,0,r-4,r-4,null,gold,3);
   }
   oval(0,0,29,29,'#33204d',ink,5);oval(0,0,23,23,'#298fa3',gold,4);star(0,0,28);
   pop();
   for(let i=0;i<29;i++){
     const f=(i*.371+t*2.2)%1,x=1054+i*7.19%78-13*sin(f*PI),y=337+i%7*4+f*f*77;
     oval(x,y,1+i%4,2+f*7,'#bafffdc7')
   }
   halo(1107,419,115,'#54faff79',33);
   for(let i=0;i<3;i++)wave(1108+i*35,410+i*5,34+6*sin(i+4*t),'#a8fff6ad')
 }
 function stone(x,y,w){
   at(x,y,w/110);
   path('M-105 0L-77 -27L45 -34L91 -16L110 5L60 18L-69 20Z','#202452',ink,4);
   path('M-100 -1L-77 -30L45 -34L95 -14L62 -3L-72 6Z','#6986b4');
   line('M-93 -8L-71 -26L27 -32M65 -5L90 -12',aqua,3);pop()
 }
 function canal(t){
   const dx=136+499*ease(t,.25,2.14);
   at(-dx,0);
   backdrop('canal',1440,560,millBank);
   ripples(1440,372,181,t);
   if(dx>196)wheel(t);
   stone(521,420,93);stone(863,436,108);
   path('M0 559V376Q200 361 375 388L463 487L527 560Z',grad(374,526,'#17797c','#232955','#171437'),ink,6);
   // 二跳び。水面をたどる影の耳も、少しだけ遅れて跳ねる。
   const leap=u=>{
     const a=clamp((u-.1)/.76),b=clamp((u-.99)/.73),h=4*(a*(1-a)+b*(1-b));
     return [322+199*a+342*b,427-19*a+15*b-119*h,h]
   };
   const [x,y,lift]=leap(t),[sx,sy]=leap(t-.12);
   const crouch=sin(PI*ease(t,0,.19))+sin(PI*ease(t,.8,1.07))+sin(PI*ease(t,1.66,1.97));
   for(const [start,cx,cy] of [[.86,521,417],[1.72,863,437]]){
     const v=clamp((t-start)/.72);
     if(v===0||v===1)continue;
     at(cx,cy);c.globalAlpha=1-v*v;wave(0,0,85+80*v);
     for(let i=0;i<11;i++)oval((i-5)*(15+v*21),-v*(1-v)*(93+217*(i%4)/3),3,4,aqua);
     pop()
   }
   at(sx-25,433+(sy-435)*.28,1,-.15*lift);
   path('M27 -4Q71 22 -20 32C-120 105 -121 62 -56 31C-167 64 -141 11 -58 16Q-61 -13 27 -4Z','#121136db');
   pop();
   at(x,y,1,.15*lift);halo(0,-70,108,'#d3ffeebb');
   Actors.draw(c,'jump',0,-71,165,t+.82,{pose:{d:1,wind:crouch,drive:lift}});pop();
   pop();
   bough(0,0,.86,t);bough(800,0,-.56,t);
   bank(56,524,1.1,t);bank(722,535,1.2,t);
   fireflies(t,ivory);
   // 消灯。古い記憶だけを残した水鏡の枠を、二人が出会うまで広げる。
   const night=ease(t,2.05,2.74);
   if(night){
     at();c.globalAlpha=night*(1-.42*ease(t,4.17,5.32));rect(0,0,800,560,'#0b0e31f5');pop();
     at(400,269,.78+.22*night);
     c.globalAlpha=night;
     halo(0,0,411,'#447fdace',298);
     oval(0,0,320,202,'#161435ab',gold,3);
     oval(0,0,330,212,null,'#ffedbd8a',1.5);
     c.beginPath();c.ellipse(0,0,320,202,0,0,2*PI);c.clip();
     const warm=ease(t,3.91,5.2);
     at();c.globalAlpha*=warm;halo(0,0,342,'#ffb46ebd');pop();
     reflection(t);
     pop();
     for(let i=0;i<16;i++){
       const a=PI*i/8;star(400+330*cos(a),269+212*sin(a),night*(6+4*sin(t*4+i)))
     }
     wave(407,493,177+41*sin(2*t),'#acfbffa5')
   }
 }
 function cloud(x,y,s){
   at(x,y,s);
   path('M-212 6Q-176 -1 -132 0Q-121 -32 -86 -25C-62 -72 24 -115 67 -39Q113 -62 145 -20Q163 -27 191 -5L241 6Z',grad(-82,7,'#fffcca','#ecaaba','#926fb7'));
   line('M-193 6H223M-100 17H51M-141 18H-124','#fff5d6b0',3);pop()
 }
 function island(x,y,s){
   at(x,y,s);
   path('M-101 -6L-61 38L-55 26L-9 92L2 63L11 71L32 35L51 48L69 18L78 23L102 -9Z','#2a255c');
   path('M-83 -5L-59 19L-57 4L-14 65L-18 10L7 34L8 5L66 15L92 -8Z','#6a5499');
   spire(29,0,147,'#2c2762','#56327d');spire(0,-6,111,'#393474','#4d2359');
   spire(61,-8,86,'#28265f','#4d2359');
   path('M-101 -6Q-38 -38 28 -9Q58 -28 102 -9Q17 18 -101 -6Z','#258393',gold,3);
   for(let i=0;i<12;i++)star(16*i-89,6*sin(i)-8,5);
   pop()
 }
 function valley(){
   firmament(800,373,'#261761','#5752ac','#eb9bc2','#ffde9c');
   halo(489,201,222,'#ffe5acc9');
   for(let i=0;i<3;i++)cloud(136+i*274,171+34*sin(i*9),.68);
   for(let i=0;i<5;i++)cloud(i*194,257+21*cos(i),.94);
   island(163,209,1.06);island(685,158,.57);
   for(let i=0;i<3;i++)cloud(373*i,301+15*sin(i),1.3);
   path('M-10 270Q300 287 403 403Q614 279 807 286V617H-10Z',grad(280,500,'#427a95','#192044'));
   path('M-10 321C203 247 473 481 804 321V596H-10Z',grad(320,580,'#54b9ac','#124872','#111937'));
   path('M-10 411Q520 356 671 329L765 376Q312 423 -10 541Z','#61a9a259');
   path('M364 375Q279 337 215 337Q334 339 436 375Z','#c4d696');
   for(let i=0;i<3;i++){
     at(492+i*57,351-i*12,1+i*.2);
     line('M0 8V-72','#262045',4);
     path('M0 -69Q18 -83 47 -70L31 -64L44 -51Q24 -63 0 -51Z','#e66b8a',ivory,1.6);
     star(0,-73,9);pop()
   }
   rect(0,474,800,705,grad(474,1170,'#326d98','#0d6694','#103568','#171447'));
   for(let i=0;i<3;i++){
     const y=702+i*154;
     halo(407,y,440,'#60e4ee6f',135);
     for(let j=0;j<82;j++){
       const x=j*167%850-20,v=y+(i+j*55)%191-71;
       star(x,v,1+j*4.2%8,j%4?'#b1f4ff64':'#fff1ad88')
     }
   }
   for(const side of [1,-1]){
     at(side===1?0:800,535);c.scale(side,1);
     path('M-10 -166Q134 -49 189 158L144 206L-42 144Z','#162350',ink,5);
     line('M-2 -86Q103 -4 152 112','#7294ce',8);
     for(let i=0;i<14;i++)leaf(i*12,133*sin(i*.114),1.7,sin(i)*.8,'#168181');
     for(let i=0;i<4;i++)bloom(36+i*44,67+22*i,1.35,0,'#ed96bb');
     pop()
   }
 }
 function reflection(t){
   // 水面に出会った夜の二人を映し、さざ波を重ねる。
   at();
   halo(8,0,365,'#6bf6fdcf',251);
   wave(0,92,290+24*sin(t*2),'#97f6ffaf');
   at();c.globalAlpha*=.9;
   c.beginPath();c.ellipse(0,-16,333,188,0,0,PI*2);c.clip();
   const part=1-ease(t,3.45,4.53);
   at(-103-10*part,44+3*sin(4*t),.91,-.08+.22*part);
   Actors.draw(c,'cat',0,0,363,t+.42);pop();
   at(118+155*part,41+6*sin(3*t)-58*sin(part*PI),.85,-.21);c.globalAlpha*=1-part;
   oval(0,79,63,69,ink);oval(0,59,56,12,'#de3a6d');
   Storybook.nox(c,0,0,233,t+.3,'wink');pop();
   rect(-334,-209,668,399,grad(-203,173,'#5bd7fd8a','#0266bb15','#06a5b7a3'));
   pop();
   for(let i=0;i<12;i++){
     const x=208*cos(i*8)+sin(3*t+i)*23,y=i*24-151;
     oval(x,y,45,1.9,aqua+'91');
     if(i%2)star(x,y,7,ivory)
   }
   wave(-14,146,265+17*sin(4*t),aqua);pop()
 }
 function grass(t){
   for(let i=0;i<88;i++){
     const x=(i*494.43)%800,y=370+42*sin(x*.007-1.7)+i*1.66;
     if(x>311&&x<517)continue;
     const lean=.24+.41*sin(5*t-x*.009);
     at(x,y,.45+i*.01,lean);
     path('M0 0Q-13 -32 3 -65L1 -16Q8 -35 22 -39Q7 -23 0 0Z',i%2?'#74d1b4':'#239292');
     if(i%3===0)bloom(3,-63,.48+i*.002,t,i%4?'#eb95ba':ivory);pop()
   }
 }
 function sky(t){
   const dy=448*(1-ease(t,0,2.4));
   at(0,-dy);
   backdrop('sky',800,1160,valley);
   if(dy<543)grass(t);
   if(dy>36)ripples(800,600,555,t);
   for(let i=0;i<14;i++){
     const s=1.66-i*.094,y=1085-i*66+i*i*.84,x=399+32*sin(i*.6);
     at(x,y,s);
     path('M-115 -7L-77 -27H81L115 -7V14Q0 32 -115 14Z',grad(-24,20,'#fffdd2','#8892cc','#344675'),ink,2);
     path('M-115 -7L-77 -27H81L115 -7Q0 10 -115 -7Z',grad(-27,6,'#ffffff','#94d4ef'));
     line('M-113 -7Q0 10 113 -7',ivory,3);
     star(0,11,9,ivory);pop()
   }
   if(dy<320){
     at(505,181,1.15);
     halo(0,0,141,'#fff9bfbd');
     path('M-58 52V-29H58V54H42V6C42 -31 -42 -31 -42 6V54Z',grad(-31,50,'#2e245a','#763759'),ink,3);
     for(const side of [-1,1]){
       at(52*side,0);line('M0 -25V49','#eeb398',3);
       rect(-10,30,20,9,gold);rect(-10,-24,20,7,gold);pop()
     }
     line('M0 -25V-15',ink,4);
     path('M-74 -30Q-20 -44 0 -95Q14 -49 74 -30Z','#493162',gold,4);
     path('M-30 15Q-19 7 -19 -9Q0 -36 19 -9Q19 7 30 15Z',gold,ink,3);
     oval(0,18,7,6,gold,ink);line('M-18 5H18',ivory,3);star(0,-7,7);star(0,-92,15);
     cloud(-8,61,.49);pop()
   }
   bank(25,510,1.26,t);bank(757,532,1.01,t);
   if(dy>426){
     bank(68,1158,1.7,t);bank(762,1138,1.42,t)
   }
   pop();
   for(let i=0;i<28;i++){
     const x=(i*171+t*146)%955-70,y=432+201*sin(12*i)-85*t+dy*.6;
     at(x,y,1+.5*cos(i),t*3+i);
     path('M-10 1Q-7 -12 13 -6Q6 6 -10 1',i%4?'#ff96b6':'#fff6bb');
     pop()
   }
   fireflies(t,ivory);walkers(t+1.25)
 }

 // 三　鐘の音が伝わった順に、橋の両側の灯が揺れる。
 function palace(){
   firmament(800,560,'#140e37','#58318c','#dd799e','#302856');
   halo(336,127,171,'#ffbc79db');
   oval(336,127,75,75,grad(52,199,'#100f36','#241c4a'),gold,2);
   star(283,74,15);
   cloud(184,209,1.19);cloud(615,196,.83);
   for(let i=0;i<17;i++){
     const h=145+109*cos(i*4);
     spire(38+i*48,315,h,'#5d3777','#3f2669')
   }
   for(let i=0;i<5;i++)cloud(i*168,355+61*cos(i),1.29);
   at(490,275);
   for(const s of [-1,1]){
     at();c.scale(s,1);
     path('M0 38V-111L66 -169L83 -107L156 -89L382 -122V14L182 73Z',grad(-145,44,'#675490','#302653','#201944'),ink,3);
     for(let i=0;i<9;i++){
       const x=123+i*28;
       path('M'+x+' -64l5 -9 5 9v24h-10Z',i%4?'#ffce84':'#f68675',ink,2);
       rect(x+3,-6,3,19,gold)
     }
     spire(138,0,226,'#242051','#20143e');spire(202,-32,144,'#49306e',ink);
     spire(86,-8,282,'#292452','#201739');
     path('M55 28L65 -166H102L114 39Z',grad(-164,39,'#3c3769','#1a173e'),ink,3);
     line('M68 -162L60 8M98 -162L106 8','#b18fb2');
     path('M72 -147V-74L84 -54L96 -74V-147Z','#8c2458',gold,2);
     star(84,-112,13);star(84,-88,5);
     pop()
   }
   // 城門の布。糸がほどける先へ目が向くよう、最初は金糸の下縫いだけを見せる。
   const gate='M-58 6V-81Q-58 -123 0 -159Q58 -123 58 -81V6Z';
   path(gate,grad(-150,0,'#643460','#28183d','#101233'),ink,15);
   line(gate,gold,4);
   c.setLineDash([2,4]);at(0,0,.92);line(gate,ivory,1);pop();c.setLineDash([]);
   line('M0 -152V0M-53 -19H53M-52 -25H52','#875d86',1.6);
   for(const s of [-1,1]){
     at();c.scale(s,1);
     line('M0 -36C15 -18 40 -34 43 -57Q25 -56 34 -35M43 -57Q23 -48 22 -38M0 -42Q20 -62 47 -66M12 -41L10 -28M46 -90Q25 -86 27 -111M28 -95Q44 -96 12 -130',gold,1.4);
     for(let i=0;i<5;i++)star(5+i*11,-13,3,gold);
     star(45,-78,5);star(16,-116,4);pop()
   }
   oval(0,-80,29,29,'#1a143f',gold,1.9);
   oval(0,-80,24,24,null,'#b28697',1.2);
   path('M0 -112L5 -85L24 -80L5 -75L0 -48L-5 -75L-24 -80L-5 -85Z',gold);
   oval(0,-80,8,8,'#442254',ivory,1.8);
   star(0,-80,7,aqua);pop()
 }
 function light(x,y,s,f){
   at(x,y,s);
   rect(-4,-72,8,72,ink);rect(-2,-72,4,65,gold);
   path('M-12 4H12L6 -21H-6Z','#493564',ink,3);
   const k=clamp(f/.73);
   at(0,-65,1,sin(2*PI*k)*.49*(1-k));
   const on=f>=0;
   if(on)halo(0,-22,97-32*k,'#ffb744c9');
   path('M0 0L-16 -26L0 -51L16 -26Z',on?'#fff9b2':'#bc7793',ink,4);
   path('M-17 -29L0 -57L17 -29L0 -39Z','#56326b',gold,2);
   star(0,-27,on?21:8,on?'#fffef0':gold);pop();pop()
 }
 function walkers(t){
   const a=clamp((t-2.15)/1.3),step=2*PI*a;
   at(392,792-236*ease(t,1.9,2.79)-45*ease(t,2.79,3.46),1-.2*a);
   for(let s of [-1,1])oval(23*s,-13-15*Math.max(0,s*sin(step)),15,17,'#552649',ink,5);
   at(0,-Math.abs(sin(step))*8,1,.053*sin(step));
   path('M-34 -134L-90 -42Q-34 -7 68 -31L38 -131Z',grad(-123,-27,'#26224b','#46559d','#151639'),ink,5);
   line('M-76 -49Q-25 -23 57 -39',gold,4);
   line('M-36 -83L-50 -53M20 -82L36 -51','#656abb',3);
   star(-21,-61,7);star(26,-53,4);
   path('M56 -132Q88 -108 66 -75L84 -85Q84 -60 53 -56Q34 -81 38 -133Z','#f4e7ff',ink,4);
   path('M-66 -100Q-83 -200 -205 -155Q-167 -188 -115 -192Q104 -274 65 -99Q-5 -64 -66 -100Z',grad(-208,-81,'#6773bd','#252653','#151531'),ink,6);
   line('M-177 -173Q-126 -182 -93 -190Q37 -238 60 -151M-61 -111Q-9 -81 60 -107',gold,4);
   path('M5 -175C-44 -154 -13 -104 22 -134C-1 -123 -21 -151 5 -175',gold);
   star(11,-153,10);star(-198,-155,14);pop();
   at(120,-14-7*Math.abs(sin(step)),1,.06*sin(step));
   at(24,-17,1,.16*sin(t*6));
   path('M-7 6Q43 7 39 -29Q41 -71 76 -64Q58 -53 62 -24Q57 25 -7 19Z',grad(-58,11,'#93fff4','#32346e','#0f112b'),ink,4);pop();
   oval(0,-20,34,35,ink);
   for(const s of [-1,1])oval(s*19,1-9*Math.max(0,s*sin(step)),11,10,ink);
   path('M-16 -36Q-58 -41 -44 -109L-13 -90H12L42 -109Q59 -37 16 -36Z',grad(-100,-40,'#3d325d','#0b0e26'),ink,5);
   line('M-41 -90L-40 -102L-22 -91M38 -89L37 -101L21 -92',gold,3);
   line('M-24 -38Q0 -31 23 -38','#ee425b',8);pop();pop()
 }
 function castle(t,bridge=false){
   const zoom=bridge?0:ease(t,0,3.85);
   at(490-90*zoom,275+53*zoom,1+.85*zoom);c.translate(-490,-275);
   backdrop('castle',800,560,palace);
   at(490,275);
   path('M-55 0H55L429 316H-429Z',grad(0,316,'#a86988','#504076','#171633'),ink,5);
   for(let i=1;i<=14;i++){
     const y=i*5+i*i*1.1;
     rect(-49-y*1.18,y,98+y*2.36,1.5,'#161638b8')
   }
   for(const s of [-1,1]){
     at();c.scale(s,1);
     line('M59 0L431 316',ink,15);line('M57 0L423 316',gold,3);
     line('M60 -32L431 242',ink,6);
     line('M60 -34L431 239',gold,2);
     for(let i=0;i<=5;i++){
       const y=18+i*17+5.5*i*i;
       light(63+y*1.18,y,.51+y*.0042,bridge?t-1.3-(5-i)*.25:t+2)
     }
     pop()
   }
   const arrive=ease(t,2.56,3.78);
   // 灯の先に、結び目を縫い上げる金の光。
   at();
   c.setLineDash([3,4]);c.lineDashOffset=-t*4;
   line('M-171 308L-34 0M171 308L34 0',gold+'a4',1.6);
   c.setLineDash([]);
   c.globalAlpha=.22+.7*arrive;
   for(const s of [1,-1]){
     at();c.scale(s,1);
     line('M0 6C75 53 -34 62 0 6Q30 -6 34 41',gold,1.3);
     star(34,42,4);pop()
   }
   pop();
   halo(0,-80,94,'#ffb44985');
   halo(0,-80,18+arrive*34,'#ffac66c7');star(0,-80,7+arrive*16);
   if(!bridge){
     // 同じ三拍が近づいてくる。橋の糸も、最後の一拍で引き締まる。
     const k=t%2.25,tension=sin(PI*ease(k,1.22,2.1));
     const thread='M167 336C-226 118 '+(194-215*tension)+' 116 0 -80';
     line(thread,'#05051d',7);line(thread,'#8d7ab2',1);
     const glint=sin(PI*ease(k,.25,.63))+sin(PI*ease(k,.85,1.23));
     at(0,-80);halo(0,0,80*glint+3,'#c0afffbe');
     at(-19+21*glint,20-22*glint,1,.67);
     path('M0 -50Q9 -34 0 31Q-9 -34 0 -50Z',ivory,ink,1);
     oval(0,-32,1,6,ink);pop();star(0,0,6+18*glint);pop()
   }
   pop();pop();
   fireflies(t,gold);
   if(!bridge)walkers(t+1.5)
 }
 // 角の影が二人を包み、助けの札へつながる。
 function pathfinder(t,freed){
   backdrop('castle',800,560,palace);
   rect(0,0,800,560,grad(0,500,'#1610386a','#161035d0','#131038'));
   for(const side of [-1,1]){
     at(400,0);c.scale(side,1);
     path('M245 0H406V560H308V113L245 58Z',grad(0,560,'#553965','#201735'),ink,5);
     line('M269 0V46L330 100V550M337 106V550',gold,3);
     for(let i=0;i<6;i++)star(367,100+71*i,12);
     pop()
   }
   const reach=ease(t,0,1.45),rise=ease(t,1.08,2.06),give=ease(t,2.39,3.15);
   at(305,482);oval(0,0,127,23,'#3d327c',aqua,2);
   c.transform(1,0,-.42,reach,0,0);
   for(const side of [-1,1]){
     at();c.scale(side,1);
     path('M0 0Q0 -84 77 -123Q162 -158 148 -307Q176 -268 170 -222Q213 -241 207 -313Q246 -217 166 -179Q146 -133 90 -102Q19 -65 0 0','#0b0b2b','#ad93e8',4);
     pop()
   }
   pop();
   at(542,217+88*(1-rise),.74+.26*rise);
   c.globalAlpha=rise;
   halo(0,0,260,'#ffc079aa');oval(0,0,156,174,'#281435b0',gold,3);
   Actors.draw(c,freed.crown?'crown':'horn',0,0,327,t,{ally:true,bow:.26*sin(give*PI)});pop();
   Actors.draw(c,'cat',225,361,273,t);
   at(395,368+39*(1-give),.62+.38*give,.12);
   c.globalAlpha=give;halo(0,0,131,'#ffdc78bb');
   path('M-47 -65H47V65H-47Z','#ffda8d',ivory,5);
   path('M-37 -55H37V55H-37Z','#492945','#ab6228',4);
   for(const side of [-1,1]){
     at();c.scale(side,1);line('M0 23Q5 -5 19 -7Q31 -14 26 -31M13 -4Q16 -17 11 -23',gold,6);pop()
   }
   star(0,30,10);pop();fireflies(t,ivory)
 }
 const chapters={canal,sky,castle:t=>castle(t),N20:pathfinder,bridge:t=>castle(t,true)};
 function draw(ctx,id,ms,freed){
   c=ctx;
   at();c.lineCap=c.lineJoin='round';
   chapters[id](ms/1000,freed);
   pop()
 }
 return {draw,release(){back.drop();c=null}}
})();
