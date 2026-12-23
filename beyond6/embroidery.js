// 玉座の三場面。刺繍と手の動きをそれぞれ共通化し、同じ癖を二度見せる。
window.Embroidery=(()=>{
  'use strict';
  let c;
  const {PI,cos,sin}=Math,ink='#170f35',gold='#ffd478',cream='#fff8cc',plum='#6e335b';
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
  function at(x,y,s=1,angle=0,h=s){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(s,h)
  }
  function pop(){c.restore()}
  function path(d,f,k,w=3){
    const g=new Path2D(d);
    if(f){c.fillStyle=f;c.fill(g)}
    if(k){c.strokeStyle=k;c.lineWidth=w;c.stroke(g)}
  }
  function line(d,k,w){path(d,null,k,w)}
  function oval(x,y,r,h,f,k,w=3){
    c.beginPath();c.ellipse(x,y,r,h,0,0,2*PI);c.fillStyle=f;c.fill();
    if(k){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
  }
  function grad(y,j,...colors){
    const g=c.createLinearGradient(0,y,0,j);
    colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g
  }
  const foil=(y,j)=>grad(y,j,'#fff9be','#ffd875','#cb643a','#ffb645','#fff7ae');
  const hair=(y,j)=>grad(y,j,'#bbbbff','#fffff5','#ece8ff','#928cd2');
  function glow(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function glint(x,y,r,k=cream){
    at(x,y,r/10);
    path('M0 -13Q1 -1 9 0Q1 1 0 13Q-1 1 -9 0Q-1 -1 0 -13',k);pop()
  }
  function gem(x,y,r){
    at(x,y,r/10);
    path('M-11 0L0 -15L11 0L0 15Z',foil(-9,11),ink,2);
    path('M-7 0L0 -9L7 0L0 9Z',grad(-9,8,'#301960','#406ebe','#5efffb'));
    glint(-2,-3,4);pop()
  }
  // 左右非対称を保つため、袖を反転させるときも星は正面から縫う。
  const points=[[0,-1],[.26,-.33],[.96,-.30],[.44,.17],[.59,.81],[0,.48],
    [-.59,.81],[-.44,.17],[-.62,-.30],[-.26,-.33],[0,-1]];
  function star(ctx,x,y,r,p=1,color='#ffda78'){
    let a=0,b=-1;
    ctx.save();ctx.translate(x,y);ctx.scale(r,r);
    ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(a,b);
    for(let i=0;i<10&&i<p*10;i++){
      const [u,v]=points[i+1],j=clamp(p*10-i);
      a+=(u-a)*j;b+=(v-b)*j;ctx.lineTo(a,b)
    }
    for(const [k,w] of [['#341637',.21],['#b26327',.16],[color,.115],['#fffbdc',.036]]){
      ctx.strokeStyle=k;ctx.lineWidth=w;ctx.stroke()
    }
    ctx.restore();return [x+a*r,y+b*r]
  }
  function motes(t){
    for(let i=1;i<65;i++){
      const x=i*137%820+7*sin(t+i),y=(i*59+660-t*12)%660-50;
      glint(x,y,(.5+.5*cos(i+t*2))*(i%8+1),i%3?'#fff2beaa':'#ffeada')
    }
  }
  function cloth(t){
    const zoom=ease(t,1.24,2.54),lift=ease(t,1.69,2.65);
    at(400-72*zoom,216-268*zoom,1+1.04*zoom);
    path('M-425 -230H425V365H-425Z',grad(-210,335,'#231348','#93529c','#241740'));
    glow(0,-60,420,'#efa1c6');
    for(const side of [1,-1]){
      at(0,0,side,0,1);
      // 宮殿の尖塔と天蓋
      path('M0 -238L194 -120L226 -154L241 70H0Z','#361c57',gold,9);
      path('M226 271V-129L262 -205L299 -129V271Z',grad(-175,272,'#ffb570','#53264e','#281337'),ink,7);
      line('M240 267V-122L262 -170L284 -122V267',gold,5);
      gem(262,-115,22);
      path('M177 -240Q207 -82 359 58L293 364H438V-240Z',grad(-225,280,'#461f5c','#a3456c','#492359','#240f37'),ink,9);
      line('M195 -235Q229 -80 376 51L314 364M210 -230Q261 -100 383 18',gold,4);
      line('M270 -248Q326 -87 410 -30M390 95L348 341','#e0618444',22);
      path('M212 368V150Q242 77 306 100L298 358Z',grad(120,320,'#feae57','#8c314b','#260d34'),ink,9);
      gem(268,137,24);pop()
    }
    path('M-209 -247H209V307L0 373L-209 307Z',grad(-200,340,'#180e36','#4b3177','#1c1a48','#5f3161'),ink,7);
    line('M-197 -236V301L0 359L197 301V-236',foil(-221,350),7);
    c.setLineDash([8,7]);line('M-185 -236V293L0 349L185 293V-236',gold,2.5);c.setLineDash([]);
    for(let i=0;i<100;i++){
      const x=i*97%360-180,y=i*53%510-226;
      if(x*x+y*y>20200)glint(x,y,1+i%6,i%3?'#ccaef499':gold)
    }
    glow(0,0,215,'#ffb264');
    for(let i=0;i<32;i++){
      at(0,0,1,i*PI/16);line('M0 -126V-'+(i%4?148:165),gold,i%4?2:4);
      if(i%4===0)glint(0,-161,13);pop()
    }
    oval(0,0,130,130,'#0e0929',foil(-130,130),7);
    c.setLineDash([8,6]);oval(0,0,121,121,'#110923','#d98c5c',2);c.setLineDash([]);
    c.save();c.clip();
    for(let i=-15;i<=15;i++){
      at(0,i*9,1,-.25);
      line('M-144 1Q-6 -12 144 6',i%2?'#493463':'#312244',4);
      line('M-144 5Q-6 -8 144 10','#0a0921',4);pop()
    }
    pop();
    line('M88 85Q141 107 107 137C92 152 74 125 91 120Q113 113 119 139',ink,7);
    line('M88 85Q141 107 107 137C92 152 74 125 91 120Q113 113 119 139',gold,3);
    star(c,119,187,48);
    for(const s of [-1,1]){
      at(0,0,s,0,1);
      path('M18 293Q39 246 75 264Q64 291 18 293M78 266Q108 229 151 257Q130 277 78 266','#28808a',gold,2);
      line('M0 317Q53 255 161 267',gold,3);pop()
    }
    gem(0,301,15);pop();
    // 自分の袖をかざす。どちらの縫い終わりにも同じ形の照り返し。
    if(lift>0){
      at(219,290+470*(1-lift),1,-.2*(1-lift));
      path('M-159 -88Q-41 -159 138 -96L45 53Z','#b43055',ink,8);
      path('M-91 96L-63 -82Q-92 -131 -51 -181C-5 -219 57 -194 62 -164Q104 -156 75 -102L60 -67L73 96Z',
        grad(-193,-24,'#ffe8c9','#ffca9d','#c46772'),ink,7);
      line('M-72 -137Q-45 -110 -28 -131Q-2 -104 24 -122M-28 -132L-22 -152M74 -151Q20 -170 22 -130L39 -102L62 -94',plum,5);
      path('M-142 359Q-101 159 -156 -86Q-21 -42 136 -96Q111 75 192 359Z',grad(-108,274,'#5d63b6','#333479','#111541','#392762'),ink,9);
      line('M-150 -73Q-14 -22 131 -81M-125 124Q4 175 145 111',foil(-75,168),10);
      c.setLineDash([10,10]);line('M-142 -54Q-7 -3 130 -62M-126 103Q-11 154 135 94',gold,3.5);c.setLineDash([]);
      for(const side of [-1,1]){
        at(0,171,side,0,1);line('M0 4Q51 25 121 -14',gold,5);
        path('M20 8Q40 59 86 58Q76 12 20 8M69 9Q106 35 128 9Q110 -16 69 9','#41bdbd',ink,4);
        pop()
      }
      gem(0,184,28);
      for(let x=-107;x<-55;x+=19){
        at(x,17,1,.09*sin(x));
        const seam='M-5 -9L5 9M5 -9L-5 9';
        line(seam,'#b5653d',5);line(seam,cream,2);pop()
      }
      star(c,0,40,80);pop()
    }
    if(t>2.6){
      for(const [x,y,j] of [[510,300,3],[169,306,3.6]]){
        const r=Math.max(0,1-Math.abs(t-j)/.4);
        if(r){glow(x,y,80*r,'#ffcf6fcc');glint(x,y,28*r)}
      }
    }
    motes(t)
  }
  function lila(t,closed,joy){
    at(-63,-43,1,.09*sin(t*2));
    line('M0 0Q-10 8 -7 21',ink,5);line('M0 0Q-10 8 -7 21',gold,2);gem(-7,24,6);pop();
    path('M-65 28Q-84 -16 -54 -38L-84 -45Q-37 -85 7 -77Q78 -69 69 28L77 42Q-11 85 -65 28Z',
      grad(-74,50,'#9094ff','#344488','#1e2253','#101339'),ink,4.5);
    path('M-74 -46Q-24 -79 4 -72Q-25 -66 -45 -51L-39 -59ZM15 -70Q53 -61 60 -27Q42 -58 15 -70','#a1d4ff');
    line('M-58 23C-69 -79 55 -94 63 10',ink,12);
    line('M-58 23C-69 -79 55 -94 63 10',foil(-53,16),7);
    c.setLineDash([5,5]);line('M-67 7Q-67 -25 -43 -45M16 -64Q52 -58 64 -25','#ffe6af',1.7);c.setLineDash([]);
    path('M-55 -16Q-32 -69 29 -47Q59 -36 59 4Q60 29 70 39L53 37L57 46Q6 63 -38 49L-56 54L-53 45L-68 43Q-57 20 -55 -16Z',hair(-42,55),ink,3.5);
    oval(6,6,50,41,grad(-27,43,'#dd777b','#ffdaad','#ffefd0'),plum,2.4);
    for(const side of [-1,1]){
      at(6+22*side,7,side,0,1);
      oval(14,14,10,5,'#ff9f89');line('M10 12L8 16M15 12L13 16M20 12L18 16','#df6b74',1.4);
      if(!closed){
        oval(0,0,14,17,'#fffcf5');
        oval(4*side,0,11,16,grad(-13,15,'#212040','#5a39a4','#ac72e9','#ffd4ff'),ink,1.8);
        oval(4*side,-2,5,9,'#261638');
        oval(0,-7,4.3,4.3,'#fff');oval(9*side,4,2.4,2.4,cream);
        line('M-8 10Q-4 14 1 11','#ffd7f5',1.8)
      }
      path(closed?'M-14 5Q0 9 18 -2L15 2L20 0Q4 14 -14 5':
        'M-15 -6Q-2 -22 14 -8L22 -14L16 -14L21 -20L13 -16Q-4 -26 -15 -6',ink);
      pop()
    }
    line(joy?'M-1 29Q7 36 15 28':'M4 29Q7 27 11 28',plum,2.3);
    path('M-37 36Q-57 15 -51 -10Q-44 -49 0 -51Q48 -54 59 -11Q64 16 48 32Q52 11 43 -4Q23 -9 16 -25Q12 -12 -4 -5L0 -19L-17 -5L-16 -13Q-24 -4 -38 -2Q-43 10 -37 36Z',
      grad(-51,30,'#c4bcfb','#fffff8','#edf2ff','#aeabd9'),'#50376a',2.4);
    path('M-47 -12Q-20 -44 -9 -39L-24 -35L-17 -35ZM-13 -35Q8 -42 21 -38L7 -34L14 -34L-7 -28L0 -35Z','#fff');
    line('M-41 -11Q-30 -14 -24 -24M-8 -23L-2 -33M14 -26L16 -33Q17 -24 24 -21','#b3a7d8',1.9);
    at(-50,23,1,.09*sin(t*2));
    for(let i=0;i<3;i++){
      at(-i*2,i*11,1,i%2?.55:-.55);oval(0,0,9,12,hair(-8,14),'#38255a',2.4);pop()
    }
    path('M-4 26L-1 44L-15 46Z','#fff',ink,3);oval(-6,31,6,6,'#d7295d',ink,2);pop();
    at(48,-33,1,-.18);
    path('M3 -20C-9 -5 2 12 19 7C11 29 -23 22 -20 -3Q-18 -18 3 -20Z',foil(-21,20),ink,3);
    glint(10,-7,12,gold);glint(10,-7,8);pop()
  }
  function king(t,closed,sad){
    for(const s of [-1,1]){
      at(40*s,0,s,.025*sin(t*2),1);
      path('M-4 -34Q32 -36 22 -4Q21 4 35 11L21 14Q21 28 31 36Q6 40 -6 27Z',hair(-28,31),ink,4);
      line('M15 -14Q9 8 19 10L14 13L16 25','#9f7abb',2.5);pop()
    }
    path('M-52 -15Q-47 -44 0 -44Q47 -44 52 -15L43 17L0 46L-43 17Z',
      grad(-29,41,'#673b88','#1a1039','#261e4e','#5f3376'),ink,5);
    for(const s of [-1,1]){
      at(0,0,s,0,1);
      path('M2 0Q24 -22 49 -28L39 9L0 30Z','#130929');
      line('M6 33L37 14L42 4',gold,2.5);
      if(closed)line('M10 3Q21 14 33 2',cream,3.4);
      else{
        at(22-s*4,1+4*sad,1,.15-.28*sad);
        oval(0,0,11,14,grad(-12,13,'#c11f62','#ff529f','#ffc589'),ink,2.4);
        oval(0,1,4.9,10,cream);oval(-4,-7,4,4,'#fff');pop();
        line('M10 '+(-14-3*sad)+'Q19 -10 35 '+(-12+7*sad),'#efdcfd',2.7)
      }
      glint(32,15,5);pop()
    }
    if(sad>.15&&!closed){
      at(-27,14+5*sad,sad);
      path('M0 -4Q-9 6 0 8Q7 7 0 -4','#c4f7ff','#4972c5',.7);glint(-1,2,3);pop()
    }
    at(0,-75);
    path('M-63 0L-40 16L-31 -12L0 9L31 -12L40 16L63 0L51 42L0 56L-51 42Z',foil(-11,54),ink,4.5);
    path('M-53 14L-38 26L-26 12L0 21L26 12L38 26L53 14L46 34L0 47L-46 34Z','#9d2756',ink,2);
    for(const s of [-1,1]){
      oval(s*31,-10,7,7,gold,ink,2);glint(31*s,-10,9);glint(43*s,30,7)
    }
    oval(0,9,25,25,foil(-14,37),ink,4);
    oval(0,8,20,20,grad(-11,26,'#452974','#0a0a28','#151530'),ink,2);
    path('M-18 6Q-12 30 10 20Q-15 40 -18 6Z',cream);glint(16,-6,12);
    path('M-51 36Q0 48 51 36L47 48Q17 48 0 65Q-17 48 -47 48Z',foil(36,58),ink,3);
    gem(0,47,11);pop()
  }
  function portrait(t,royal,x,y,s,tilt,closed,sad=0){
    at(x,y+sin(2*t)*2,s);
    const robe=grad(43,129,royal?'#cb619c':'#776abd',royal?'#612875':'#313e7d','#24123b');
    for(const side of [1,-1]){
      at(0,0,side,0,1);
      path('M-8 28Q51 33 72 79L112 165L77 151L94 199H-8Z',robe,ink,4);
      line('M48 53L98 153L69 141L84 190',foil(41,160),3);
      path('M0 52Q53 38 69 19Q76 54 40 79L35 69L0 90Z',robe,ink,3);
      line('M7 81L36 63L42 71L57 54',gold,2.5);
      glint(44,56,6);
      line('M14 90L47 75L78 126L57 120L79 149',gold,1.8);
      glint(42,100,7);glint(24,115,4);glint(52,125,3);pop()
    }
    line('M0 61V160',gold,1.7);
    if(!royal){
      for(const side of [1,-1]){
        at(0,0,side,0,1);
        path('M0 58Q38 40 27 76L19 74L22 97L8 86Z',grad(48,92,'#ff6177','#981043'),ink,3);
        pop()
      }
    }
    gem(0,64,royal?18:12);
    at(0,0,1,tilt+.014*sin(2.5*t));
    if(royal)king(t,closed,sad);else lila(t,closed,!sad);
    pop();pop()
  }
  // 袖口を基準に、握った指を一本ずつ伸ばす。二人で同じ形を反転して使う。
  function hand(p,royal){
    const shade=royal?'#6b518e':'#a34c54',skin=royal?hair(-68,41):grad(-59,36,'#fff8d5','#ffd9af','#f99a8f');
    const fingers=[[-23,-26-23*p],[-8,-30-40*p],[9,-32-47*p],[26,-28-42*p]];
    path('M-25 66L-22 35Q-37 22 -35 -15L30 -17L36 9Q34 25 22 38L25 66Z',skin,ink,5);
    for(let i=0;i<4;i++){
      const [x,y]=fingers[i],u=x*(.94+.48*p);
      const d='M'+(x-10)+' 1L'+(u-9)+' '+(y+11)+'q0 -17 15 -9q4 3 4 10L'+(x+8)+' -1';
      path(d,skin,ink,3)
    }
    path('M-32 -11L31 -12L31 12L-31 8Z',skin);
    for(let i=0;i<4;i++){
      const [x,y]=fingers[i];
      const ex=x+(x*1.42-x)*p;
      if(p<.91)line('M'+(x-8)+' '+(-9-7*p)+'Q'+(x-1)+' '+(20-39*p)+' '+(x+7)+' '+(-9-7*p),shade,2*(1-p)+.2);
      line('M'+(ex-4)+' '+(y+11)+'l1 -2',cream,2.5)
    }
    // 親指は最後に緩む
    at(25,16,1,1.43*p-.92);
    const thumb='M-19 5Q-22 -13 -9 -24L-6 -45Q-4 -56 7 -49Q16 -43 11 -22Q14 -5 7 2';
    path(thumb,royal?hair(-61,8):grad(-47,10,'#fff8d5','#ffd9af','#fdbe96'),ink,3.2);
    line('M-12 -11Q-8 -17 1 -16',shade,2);pop();
    path('M-35 50Q0 34 34 50L82 292H-91Z',grad(36,210,royal?'#c183e2':'#5463ae','#34205d','#221235'),ink,5);
    line('M-34 59Q0 44 35 59M-37 73Q0 57 37 73',foil(46,78),5);
    c.setLineDash([5,7]);line('M-38 84Q0 68 38 84M-29 91L-48 211M29 91L48 211',gold,1.8);c.setLineDash([]);
    if(royal)gem(0,63,12);
    else star(c,0,126,29)
  }
  function cord(d,w){
    line(d,'#dca4fd',w+2.5);line(d,'#120827',w);
    line(d,'#4d2477',w*.22)
  }
  function knot(t,q){
    // 手のひらの黒糸がゆるみ、最後に結び目の輪が抜ける
    if(q>=1)return;
    at(0,-9+3*sin(t),1+.25*q,.18*sin(2*t));
    c.globalAlpha*=1-ease(q,.54,1);
    const a=60*(1-q);
    cord('M0 0C-'+a+' -60 -'+a+' 32 0 0C'+a+' -63 '+a+' 37 0 0',7);
    cord('M-9 -6Q1 3 18 36M5 -6Q-17 5 -21 31',6);
    oval(0,0,8,8,'#1a0c34','#bd8aeb',1.5);glint(-2,-3,6,'#edaafa');pop()
  }
  function chamber(t,light,warm=0){
    path('M0 0H800V560H0Z',grad(0,560,'#140e35','#412d80','#ba73a4','#321854'));
    glow(400,278,384,'#b995f9');
    for(const side of [1,-1]){
      at(400,0,side,0,1);
      path('M0 -24Q176 77 184 204V560H416V-25Z',grad(0,560,'#442058','#13133a','#441b51'),ink,11);
      line('M0 -16Q181 68 195 204V560M16 -29Q201 68 206 204V560','#c47b8d',4);
      path('M294 0Q322 65 416 145V-4Z','#6e294e');
      line('M221 -19Q239 59 410 166M240 -16Q294 60 448 113','#e3a08d',4);
      for(const x of [128,288]){
        const y=x===128?120:59;
        line('M'+x+' -8V'+y,'#976798',2);
        gem(x,y,10);glint(x,y,6*light)
      }
      line('M0 11Q146 129 146 204V560M0 16L68 202L0 308L147 202L0 101L146 305L0 418','#ddd7fd4f',3);
      pop()
    }
    // 灯りの消えた夜。窓の灯りが戻っても王はうつむいたまま。
    if(light<1)path('M0 0H800V560H0Z','rgba(12,9,36,'+(.85*(1-light))+')');
    c.save();c.globalAlpha*=light;
    glow(400,156,273,'#fff9bb9f');
    for(let i=0;i<13;i++){
      const x=i*65+10,y=89+51*cos(i*1.7);
      glow(x,y,62,'#ffb363ab');glint(x,y,7+2*sin(i+t*5))
    }
    pop();
    if(warm){
      c.save();c.globalAlpha*=warm;
      path('M0 0H800V560H0Z',grad(0,550,'#f79f80a1','#ffe4b09a','#ffcf7744'));
      glow(400,225,353,'#fff4be');pop()
    }
  }
  // 3本の糸は指まで届く。紐が長く伸びても顔を横切らない配置。
  function strings(t,x,y,loose){
    const n=16*sin(t*3);
    for(let i=0;i<3;i++){
      const k=400+(-1+i)*104,a=k-42,b=55+i*17;
      const d='M'+k+' -32 Q'+(a-12)+' 20 '+a+' '+b+' C'+(a+20+n)+' '+(b+79)+' '+(x+78-i*62)+' '+(y-152)+' '+x+' '+y;
      cord(d,7);
      at(a,b,1,.17*sin(t+i));
      path('M-9 -31Q10 -5 19 -21Q27 18 0 19Q-29 19 -9 -31','#170c30','#c987ef',2);
      for(let j of [-1,1])oval(j*7,-1,3,5,'#ffbcf8');pop()
    }
    cord('M'+x+' '+y+'Q'+(x-138-loose)+' '+(y+92)+' 405 589',9)
  }
  function mirror(t){
    const dark=ease(t,3.4,3.95)-ease(t,4,5.18),fear=ease(t,5.18,5.9);
    const sad=ease(t,3.5,5);
    chamber(t,1-dark);
    portrait(t,false,166,260,1.92,.075-.19*sad,t>3.35&&t<3.54,1);
    portrait(t,true,636,260+19*sad,1.92,-.08-.17*sad,t>3.6&&t<4.12,sad);
    const raise=u=>ease(u,1.6,2.17);
    const a=raise(t),b=raise(t-.60),fall=ease(t,3.41,4.68);
    const x=480-18*b+53*fear+3*fear*sin(t*39),y=418-166*b+120*fall+3*fear*sin(t*45);
    strings(t,x,y,45*fall);
    at(303+35*a,425-173*a+175*fall,1.1,.11*(a-fall));
    hand(.23+.77*(a-fall),false);pop();
    at(x,y,-1.1,-.11*(b-fall),1.1);
    hand(.12+.88*b-.98*fear,true);
    cord('M-31 -21Q0 1 37 -18M-32 7Q0 -19 32 0',7);knot(t,0);pop();
    for(const u of [t,t-.6]){
      const k=ease(u,1.91,2.16)-ease(u,2.2,2.58);
      if(k)glint((u===t?338:462),131,15*k)
    }
    motes(t)
  }
  function allies(t,freed){
    chamber(t,1,.14);
    const friends=['crown','mio','echo'].filter(k=>freed[k]);
    // 途中版から遊び続けている場合も、実際に力を貸した番人だけを描く。
    friends.forEach((key,i)=>{
      const kind=key==='echo'?'shirabe':key;
      const x=267+163*(i-(friends.length-1)/2),u=ease(t,.07+.15*i,.45+.15*i);
      const y=125+18*(1-u)+(key==='mio'?3:0);
      glow(x,y,155,'#fff4be');
      Actors.draw(c,kind,x,y,178+11*u,t+.21*i,
        {ally:true,bow:.08,pose:{offer:.67*u,smile:true,launch:kind==='shirabe'?.32:0}});
      glint(x+45,y-49,18*4*u*(1-u))
    });
    const nod=ease(t,.7,1)-ease(t,1.05,1.35);
    portrait(t,false,221,friends.length?386+9*nod:290,2.04,.08+.12*nod,t>.77&&t<1.23);
    portrait(t,true,646,297-18*ease(t,.73,1.85),1.96,-.24+.18*ease(t,.7,1.8),t>1.3&&t<1.48,.7);
    at(492,420,-1.3,-.22,1.3);
    hand(.04,true);
    cord('M-30 -20Q0 1 38 -18M-32 7Q0 -19 33 0',7);knot(t,0);pop();
    cord('M496 406Q363 391 403 577M495 409Q515 500 368 573',8);
    motes(t)
  }
  function freedom(t){
    const p=ease(t,2.77,3.55),u=ease(t,3.28,3.86),v=ease(t,3.5,4.49);
    chamber(t,.47+.53*p,.5*v);
    glow(400,280,328,'#ab81ff');
    const push=1-ease(t,2.28,2.65);
    at(404+83*push,281+39*(1-p)+93*push,-3.12+.29*p,-.16+.24*p,3.12-.29*p);
    hand(p,true);
    if(v<1){
      // 指に巻きついた黒糸が外れる。ほどけた糸は影のほうへ戻る。
      for(let i=0;i<3;i++){
        const d=i-1,direction=i===1?1:-1;
        const x=d*(29+127*v),y=direction*(16+123*v);
        const curve='M'+x+' '+y+' Q'+(d*105)+' '+(direction*(38+83*v))+' '+(135*d)+' '+(direction*168);
        cord(curve,5);
        if(v>0)glint(x,y,7)
      }
      if(u<1){
        c.save();c.globalAlpha*=1-u;
        at(0,0,1+u,.37*u);cord('M-33 -23Q0 1 40 -18M-32 7Q0 -19 34 0',7/(1+u));pop();pop()
      }
      knot(t,u)
    }
    pop();
    const flash=1-clamp(Math.abs(t-3.62)/.33);
    if(flash){glow(400,256,210*flash,'#fff8c2');glint(400,256,44*flash)}
    for(let i=0;i<18&&v>0;i++){
      const a=PI*i*.763,d=(49+i%5*16)*(1+3*v);
      glint(400+cos(a)*d,256+sin(a)*d,18*sin(v*PI))
    }
    motes(t)
  }
  function together(t){
    const r=ease(t,4.64,5.88),s=ease(t,5.24,5.91),lean=ease(t,5.95,6.78);
    chamber(t,1,.55+.45*lean);
    portrait(t,true,615-76*s,245+17*lean,1.85,-.09-.16*lean,t>6.17,.39*(1-s));
    portrait(t,false,185+81*r,250+21*lean,1.85,.06+.20*lean,t>6.01);
    // 一拍遅れて伸ばした白い手を、今度はリラが下から受け止める。
    at(514-90*s,445-42*s+28*lean,-1.17,-.51*s,1.17);
    hand(.33+.48*s-.31*lean,true);pop();
    at(288+88*r,444-18*r+22*lean,1.2,.64*r);
    hand(.42+.37*r-.47*lean,false);pop();
    if(t>5.65){
      const g=ease(t,5.65,5.93)-ease(t,6.01,6.7);
      glow(400,365,128,'#ffdd8c94');
      glint(393,340,28*g);glint(445,353,14*g)
    }
    motes(t)
  }
  // 金糸の輪が次のページを開く。カットの間も残像を重ねない。
  function turn(t,start,x,y,paint){
    if(t<=start)return;
    const r=645*ease(t,start,start+.34);
    if(r>=645){paint();return}
    c.save();c.beginPath();c.arc(x,y,r,0,2*PI);c.clip();
    paint();pop();
    c.beginPath();c.arc(x,y,r,0,2*PI);c.strokeStyle=gold;c.lineWidth=5;c.stroke();
    for(let i=1;i<=9;i++)glint(x+r*cos(PI*i/4.5),y+r*sin(PI*i/4.5),10)
  }
  function release(t,freed){
    if(t<2.62)allies(t,freed);
    if(t<4.69)turn(t,2.28,486,395,()=>freedom(t));
    turn(t,4.35,400,256,()=>together(t))
  }
  function draw(ctx,id,ms,freed={}){
    c=ctx;c.save();c.lineJoin=c.lineCap='round';
    const t=ms/1000;
    if(id==='stitch')cloth(t);
    if(id==='N24')mirror(t);
    if(id==='release')release(t,freed);
    pop();c=null
  }
  return {star,draw}
})();
