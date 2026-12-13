// 花の中に眠っているもの。
(() => {
  'use strict';
  const {sin,cos,abs,PI} = Math;
  const paths = new Map();
  const pearl='#fffee0', gold='#ffda7c', pale='#bffff4';
  const colors=['#71fff0','#ffbd6d','#bfebff','#ff9a44','#ffe786'];
  function draw(c,level,x,y,scale,angle,t) {
    const light=colors[level];
    const flow=t*2.9;
    const beat=sin(flow);
    const rise=sin(flow-.9);
    function at(x,y,a=0,s=1,h=s) {
      c.save(); c.translate(x,y); c.rotate(a); c.scale(s,h);
    }
    const pop=()=>c.restore();
    at(x,y,0,scale*(cos(angle)<0?-1:1),scale);
    c.rotate(Math.atan2(sin(angle),abs(cos(angle))));
    c.lineJoin=c.lineCap='round';
    function paint(spec,f,l,w=1) {
      let p=spec;
      if(typeof spec==='string'){
        if(!paths.has(spec)) paths.set(spec,new Path2D(spec));
        p=paths.get(spec);
      }
      if(f) {c.fillStyle=f;c.fill(p)}
      if(l) {c.strokeStyle=l;c.lineWidth=w;c.stroke(p)}
    }
    const line=(p,l,w)=>paint(p,null,l,w);
    function dot(a,b,r,f,h=r) {
      c.beginPath();c.ellipse(a,b,r,h,0,0,2*PI);c.fillStyle=f;c.fill();
    }
    function grad(a,b,u,v,...colors) {
      const g=c.createLinearGradient(a,b,u,v);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      return g;
    }
    function glow(a,b,r,color,h=r) {
      at(a,b,0,1,h/r);
      const g=c.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,color);
      g.addColorStop(1,color.slice(0,7)+'00');
      dot(0,0,r,g);
      pop();
    }
    function star(a,b,r) {
      at(a,b,0,r);
      paint('M0-1Q.07-.07.76 0Q.07.07 0 1Q-.07.07-.76 0Q-.07-.07 0-1',pearl);
      pop();
    }
    function eye(a,b,r) {
      at(a,b,0,r);
      paint('M-2-.5Q-.7-2 1.6-.4Q.2 1.7-2-.5',pearl);
      dot(0,-.16,1,'#142542');
      dot(.14,.02,.62,light);
      dot(.24,-.15,.51,'#172347');
      dot(-.27,-.55,.26,pearl);
      dot(.5,.03,.12,pearl);
      pop();
    }
    // 背後の光芒。周囲の欠片は泳ぐ向きと逆に流す。
    glow(0,0,352,light+'69',191);
    for(let i=0;i<28;i++) {
      const f=(i*.618+t*.16)%1;
      const a=241-580*f;
      const b=(87+i%5*12)*sin(i*4.65+f*2);
      c.save();
      c.globalAlpha*=sin(PI*f)*.78;
      if(i%4===0) star(a,b,3+i%8);
      else dot(a,b,1+i%3,light);
      pop();
    }
    // 尾柄と尾びれを別々に動かし、うねりを遅らせる。
    function tail(koi,back) {
      const dy=4-9*beat;
      const peduncle=new Path2D();
      peduncle.moveTo(-131,-9);
      peduncle.quadraticCurveTo(-147,-3,-186,dy-9);
      peduncle.lineTo(-186,dy+9);
      peduncle.quadraticCurveTo(-156,12,-131,15);
      paint(peduncle,back,light,1.8);
      at(-179,dy,.25*sin(flow-.83),1,.81+.17*cos(flow));
      for (const s of [-1,1]) {
        at(0,0,s*.11*rise,1,s);
        if(koi) {
          const membrane='M11-6C-26-62-67-46-102-93Q-117-52-86-22L-100-28Q-86-4-65-5L-70 3Q-33-8 1 7Z';
          paint(membrane,
            grad(-90,-70,-38,0,'#fff5b9','#ff9667','#dd4955ba'),gold,2);
          c.clip(paths.get(membrane));
          for(let j=0;j<4;j++) {
            at(0,0,-j*.126);
            line('M0 0Q-69-26-95-71','#ffedbcab',1.8);
            pop();
          }
        }else{
          paint('M9-8Q-11-56-85-69Q-63-48-83-23Q-56-34-33-12Q-16 8 1 6',back,light,2);
          line('M-80-66Q-34-41-19-17L-53-36M-68-52L-70-39',pale,1.9);
          paint('M-77-64L-38-41L-46-39Z',gold);
        }
        pop();
      }
      pop();
    }
    function whale() {
      const crowned=level===4;
      const back=crowned ? grad(0,-64,0,61,'#fff6a7','#457b98','#333d7b','#739ad1','#fff5ac')
        : grad(0,-74,0,58,'#abffed','#309dba','#23396d','#13496b','#80eddb');
      tail(false,back);
      paint('M-112-21Q-82-31-103-59Q-68-57-48-33Z',back,light,2);
      at(101,40,-.24*beat);
      paint('M0 0Q2 47-63 87Q-43 33-49-14','#33728b',light,2);
      pop();
      if(crowned) {
        at(140,-44,-.19);
        paint('M-10 0C24-53 82-38 135-80Q102-35 67-29L107-26Q87-13 46-18Q21-17 12 13',
          grad(51,-74,74,1,'#fffde5','#ffe888','#bb692d','#ffdd64'),pearl,2);
        line('M3-1C27-42 86-31 130-75M41-30L46-18M56-35L62-23M75-41L81-33',pearl,2);
        star(133,-78,12+beat*2);
        pop();
      }
      paint('M-160-5C-83-10-17-77 119-77C188-77 250-58 260-15Q267-4 257 4Q255 27 221 51Q175 86 69 72C-23 67-89 17-158 12',
        back,light,2.7);
      paint('M67 20C121 24 220 23 258 2Q256 57 150 71Q41 86-68 31Q14 51 67 20',
        grad(0,14,0,77,'#397399','#6ecddd','#dbffed'),light,1.6);
      for(let j=0;j<6;j++){
        const p=new Path2D();
        p.moveTo(255-15*j,7+2.3*j);
        p.quadraticCurveTo(219-14*j,67-4*j,105-26*j,74-j*6.6);
        line(p,'#356693b5',2.1);
      }
      line('M94 15Q175 34 258 2','#12244f',3.7);
      line('M-103-17Q123-118 224-47',light+'92',2);
      paint('M122-70Q202-63 224-37L198-45L207-34Q173-51 122-70',light+'a7');
      paint('M87 1Q101-17 139-5L114 3L103 11Z',pearl);
      eye(117,-1,7.8);
      // 星座と瞬く天の川。
      for(let i=0;i<75;i++) {
        const u=i*113%215-64;
        const v=(i*29%51-25)*(.56+(u+65)*.0027)-u*.125-12;
        dot(u,v,.64+(i%6)*.25,i%4?light+'af':pearl);
      }
      const points=[[-102,0],[-62,-14],[-19,-9],[9,-34],[44,-19],[82,-44],[112,-35],[148,-54],[171,-25],[209,-15]];
      const map=new Path2D();
      points.forEach(p=>map.lineTo(...p));
      line(map,pearl,1.4);
      points.forEach(([u,v],i)=>{
        const r=7+2*sin(flow+i*1.7);
        glow(u,v,2*r,light+'cf');
        star(u,v,r);
      });
      at(61,29,.27*rise);
      paint('M30-9C-11-1-53-7-116 77Q-79 60-71 63L-64 59Q-27 60 4 27Q23 12 30-9',
        grad(5,7,-79,67,crowned?'#828eda':'#04699b','#378aad',light),light,2);
      line('M20 1Q-55 38-96 67M3 8Q-34 18-61 41','#ceffed',1.8);
      paint('M-61 51L-14 35L-45 51Z',gold);
      pop();
      if(crowned) {
        line('M132-8Q151-17 162-32L173-8L204-1L144 10',gold,2.1);
        paint('M153-42L162-32L156-18L146-28Z',gold,pearl,1.4);
      }
    }
    function koi() {
      const back=grad(0,-50,0,69,'#ffb370','#fc5744','#fff4c6','#f8b089');
      tail(true,back);
      // 背びれに伸びる珊瑚。
      for(let i=0;i<4;i++) {
        at(-40+41*i,-37,-.32+.22*i+.07*beat,.77+.35*sin(i));
        line('M0 0Q9-39-21-74M0-11Q-35-24-36-51M-22-29Q-47-30-52-41M-4-46Q15-50 11-71M-9-57Q-35-63-28-82',
          grad(-11,-80,-11,5,'#ffebaa','#fd835b','#cf3346'),7);
        dot(-28,-81,4.1,pearl);
        dot(11,-71,4.5,gold);
        pop();
      }
      paint('M-141-5C-57-22-48-75 86-62Q187-60 247-7Q267-10 258 6Q265 15 244 16Q182 65 88 70C-51 75-63 22-149 12',
        back,gold,2.7);
      paint('M-60-28Q2-32 26-54L15-30Q38-34 52-47Q82-33 96-59L126-53Q115-19 125-5Q86 42 47 2Q24 30-5 24Q-25 41-68 26Z',
        grad(0,-60,0,37,'#fffad1','#fff5dd','#f5ce7c'));
      paint('M-52-22Q-15-38 9-22Q-1-2-30 6L-28 16Q-56 16-52-22M24 14Q70-20 77 3Q69 32 45 30Z','#d94244');
      for(let j=-3;j<=3;j++){
        for(let i=0;i<10-abs(j);i++) {
          at(122-i*21+10*(j%2),j*12);
          line('M0-8Q-20-1 0 8','#a9393648',2.1);
          line('M0-7Q-16-1 0 7','#fff6b8bb',1.7);
          pop();
        }
      }
      paint('M111-56Q175-61 228-20Q201-27 184-4Q158-11 151-22Q120-8 111-56',pearl);
      line('M159-42Q139 11 169 43L151 40Q138 41 139 21','#cc4141',3);
      paint('M165-13Q199-37 219-6Q198 18 165-13',gold);
      eye(196,-9,10);
      line('M213 14Q228 21 254 4','#923947',2.5);
      for(let j=0;j<2;j++) {
        const p=new Path2D();
        p.moveTo(243,6);
        p.bezierCurveTo(261,62,174,41,138,81+j*10);
        p.quadraticCurveTo(110,98+j*8,46,81+rise*18+j*31);
        line(p,pearl,2.3);
      }
      at(120,12,.3*rise);
      const membrane='M14-4Q-40-14-99 104Q-66 84-30 84Q-20 65-12 66Q13 54 14-4';
      paint(membrane,
        grad(0,0,-36,95,'#a52d42','#ff895a','#fff4ac'),pearl,2.2);
      c.clip(paths.get(membrane));
      for(let j=0;j<5;j++) {
        at(10,3,-j*.118);
        line('M0 0Q-59 37-100 92','#ffedaf',1.75);
        pop();
      }
      pop();
    }
    function ray() {
      // 水晶の刃のように透ける翼。先端だけがわずかに遅れる。
      for(const s of [-1,1]) {
        at(2,-9,s*.08*rise,1,s*(.81+.25*beat));
        const p=new Path2D();
        p.moveTo(182,-10);
        p.bezierCurveTo(119,42,-30,167,-171,153+rise*23);
        p.quadraticCurveTo(-64,67,-98,0);
        paint(p,grad(-88,157,12,-2,'#c4f5ffbe','#a089e0cf','#285398','#5c78b2'),pale,2);
        paint('M153 12L26 83L-84 98L-66 34Z','#78dff9b8');
        paint('M-64 23L-83 117L-14 65L16 89L71 48Z','#354b93');
        line('M-101 109L-46 93L-65 62L-12 77L53 48M-15 39L-31 92L30 58',pale,1.77);
        for(let j=0;j<9;j++){
          at(103-j*24,40+11*j-j*j*.32);
          paint('M0-6L9 0L0 7L-9 0Z',j%2?pale:'#94a3f6');
          pop();
        }
        pop();
      }
      const tail=new Path2D();
      tail.moveTo(-64,0);
      tail.bezierCurveTo(-160,5+beat*27,-168,-46*rise,-286,30*rise);
      line(tail,'#7571ba',9); line(tail,pale,3);
      star(-286,30*rise,10);
      paint('M-135 3Q-66-12-34-29Q44-69 172-40Q228-21 266-44Q263-12 204-1Q241 14 267 6Q237 40 171 31C82 66 1 44-135 3',
        grad(0,-53,0,47,pale,'#6655b7','#283370','#7ea5f1',pale),pale,2.3);
      paint('M-96 3L45-6L190 18L70 39Z','#baeeff98');
      line('M-82 3L70-28L106-12L136-30L184-16M34-21L65 2L111-12L148 4','#dbfdff',2);
      paint('M-7-10L28-32L90-19L42-6Z','#b2b1fc');
      paint('M-7-10L28-32L42-6Z',pale);
      for(let j=0;j<6;j++) {
        at(141-j*11,20-j*.54);
        line('M0-7Q-6 3-2 10','#26588f',3);
        pop();
      }
      eye(171,-13,8);
      line('M207 3Q183 9 161 7','#142e57',3);
      for(let j=0;j<11;j++)star(-69+j*20,6*sin(j*5),4+beat);
    }
    function phoenix() {
      // 長くたなびく尾羽と、折り返す大きな風切り羽。
      for(let j=-2;j<=2;j++) {
        at(-5,15,j*.17+.13*sin(flow+.7*j),1-.067*abs(j),1);
        const p=new Path2D();
        const a=sin(flow-1+j)*37;
        p.moveTo(15,-8);
        p.bezierCurveTo(-66,-32,-138,59+a,-272,a);
        p.bezierCurveTo(-199,102+a,-105,16,15,13);
        paint(p,grad(-26,0,-266,21,'#b11d46','#f04432','#ff9e26','#fff59f'),gold,1.7);
        star(-242,a+13,7);
        pop();
      }
      function wing(s) {
        at(74,-3,.12*rise,1,s*(.65+.33*beat));
        for(let i=8;i>=0;i--) {
          at(-i*5,-21+i*5,.53-.084*i+.05*sin(flow-i*.37),1-i*.058,1);
          paint('M20-2Q-40-74-187-54Q-119-52-93-35L-123-35Q-61 13 6 17Z',
            grad(-178,-44,-1,11,'#fff9ae','#ffbb3e','#eb3528','#961642'),gold,1.6);
          line('M0 0Q-48-28-114-42','#fff5b8',1.75);
          pop();
        }
        paint('M23 17Q-41 17-86-40Q-49-28-62-47L-121-84Q-19-80 23 17',
          grad(2,7,-50,-74,'#df221f','#ff9324','#ffef86'),pearl,2);
        line('M-95-76Q-57-59-18-23L-51-30L-27-8',pearl,2);
        pop();
      }
      wing(-1);
      paint('M-45 8Q61-3 110-28Q146-55 186-54Q212-56 233-33Q220-1 171-1Q134 13 107 32Q43 67-45 8',
        grad(36,-50,36,46,gold,'#fb6d28','#d83934','#ff9836',pearl),gold,2);
      paint('M121 7Q150-28 176-30Q189-15 216-19Q204-1 171-1Q143 8 103 34L144 2Z',pearl);
      paint('M214-39Q245-42 266-18Q247-24 211-14L225-30Z',gold,pearl,2);
      line('M220-24L257-24','#ab4342',1.7);
      eye(202,-35,6);
      at(190,-51,.08*beat);
      paint('M18 1Q-58-17-106-75Q-97-42-74-33L-103-36Q-63 1-28 2L-44 8Z',
        grad(0,0,-105,-65,'#d62538','#f56921',gold),gold,2);
      line('M2-2Q-54-15-85-47',pearl,2);
      pop();
      wing(1);
      glow(92,-8,81,'#ffb62399');
      star(92,-8,13);
    }
    if(level===1) koi();
    else if(level===2) ray();
    else if(level===3) phoenix();
    else whale();
    pop();
  }
  window.Spirits={draw};
})();
