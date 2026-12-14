// 水族画。各種の体を100単位で描き、泳ぎに合わせて尾・触手・翼を動かす。
'use strict';
const Art=(()=>{
  let c;
  const pi=Math.PI,{sin,cos}=Math;
  const ink='#092d46',paper='#fff8db',white='#fff',gold='#ffcd49';
  const paths=new Map();
  function paint(f,s,w=1,path){
    if(f){c.fillStyle=f;path?c.fill(path):c.fill()}
    if(s){c.lineWidth=w;c.strokeStyle=s;path?c.stroke(path):c.stroke()}
  }
  function P(d,f,s,w){let path=paths.get(d);if(!path){path=new Path2D(d);if(paths.size<480)paths.set(d,path)}paint(f,s,w,path)}
  function E(x,y,rx,ry,f,s,w,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,pi*2);paint(f,s,w)}
  function R(x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,l)}
  function C(x,y,r,f,s,w){E(x,y,r,r,f,s,w)}
  function G(y0,y1,...stops){let gr=c.createLinearGradient(0,y0,0,y1);stops.forEach((s,i)=>gr.addColorStop(i/(stops.length-1),s));return gr}
  function glow(x,y,r,color){
    const gr=c.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,color);gr.addColorStop(1,color.slice(0,7)+'00');C(x,y,r,gr)
  }
  function star(x,y,r,col){
    c.save();c.translate(x,y);c.scale(r,r);
    P('M0 -1Q.08 -.09 .74 0Q.08 .09 0 1Q-.08 .09 -.74 0Q-.08 -.09 0 -1',col);
    c.restore();
  }
  function spot(x,y,r,ratio=1){
    c.save();c.translate(x,y);c.scale(r,r*ratio);
    C(0,0,1,paper,ink,.12);C(.14,.04,.78,ink);C(.34,-.22,.27,white);C(-.15,.43,.11,'#86ecff');c.restore();
  }
  function stroke(x,y,m,n,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(m,n);paint(null,col,w)}
  let z,k,t,p,sw,ratio;
  function fin(x,y,u,v,a,color,tip){
    c.save();c.translate(x,y);c.rotate(a);c.scale(u,v);
    P('M0 0Q3 -8 14 -9Q18 -2 13 9Q5 8 0 0',color,tip||ink,1.2);
    P('M3 0L12 -5M5 0L12 0M3 0L11 5',null,'#fff9',.9);c.restore()
  }
  const schemes=[
    [['#ffca31','#ff6b19','#d93429'],['#ffe960','#e97b27','#fb635e'],['#ffff70','#ffc71b','#ff8036']],
    [['#87fff6','#15b9dd','#1660ce'],['#ffcd5a','#ff8453','#ca3e47'],['#e1fd80','#7fcb3c','#228f6d']],
    [['#ffce68','#fc5141','#bb244f'],['#ffeeb8','#fe6d4a','#8d2655'],['#fcf9ff','#f5a6c8','#9158eb']],
    [['#fdffb7','#55ffe8','#28a1ff'],['#adfffd','#40d7ff','#5641d6'],['#fff7db','#83d9ff','#8359e3']],
    [['#fffad2','#ffd640','#ee781c'],['#fcf7ff','#6be8ff','#9761fe'],['#ffbdfa','#b86fff','#7838a9']]
  ];
  function shoal(){
    const [a,b,d]=schemes[z][k],clown=!z&&!k;
    if(z>2)glow(0,0,60,b+'60');
    // 尾びれの付け根を回転軸にする
    c.save();c.translate(-24,0);c.rotate(sw*.24);
    if(clown)fin(-2,0,1.35,2,pi,b);
    else if(k===2&&z>=3){
      P('M0 0 Q-19 -7 -24 -46 Q-19 -33 -3 -24L9 -8 M4 0 Q-19 8 -24 46 Q-15 22 -2 22L9 8',G(-40,39,a,b,d),a,1.4);
    }else P('M3 -6Q-10 -26 -24 -30L-19 0L-25 30Q-8 26 3 6Z',G(-26,26,a,b,d),ink,1.7);
    c.restore();
    const mark=k===2;
    P(mark?'M-25 1Q-28 -42 -12 -48L21 -27L29 0L-9 46Q-27 39 -25 1':'M-26 -8Q-19 -43 -6 -42L-3 -35Q15 -50 26 -25L21 -7 M-25 4Q-20 40 7 40L11 20',G(-43,36,b,d,b),ink,1.8);
    const body=mark?'M-30 0Q-9 -52 21 -30Q39 -20 48 3Q13 43 -8 28Q-24 18 -30 0':'M-32 0C-24 -20 0 -37 22 -28Q44 -19 47 3Q27 38 0 29Q-18 23 -32 0';
    P(body,G(-30,31,a,b,b,d,paper),ink,2);
    c.save();c.clip(paths.get(body)||new Path2D(body));
    if(clown){
      P('M18 -34Q5 -10 17 36L1 36Q-11 2 5 -34ZM-12 -31Q-21 -2 -14 32L-26 25Q-34 -1 -23 -29Z',paper,ink,2.6);
    }else if(z===0){
      P('M35 -30Q18 -7 27 33L12 42L19 -30M-13 -39L-27 33L-12 27L1 -39',ink);
      C(-5,-11,7,ink,white,2)
    }else if(z===1&&mark){
      P('M-31 -20L42 4L-30 12 M-2 -27L7 -5L-8 28M13 -28L16 -4L6 28',null,'#ebffb5',2.4)
    }else if(z===4||z===3){
      P('M-36 8Q3 -4 12 -31L-11 -20Q-20 -4 -36 8',paper);
      star(1,0,12,white);star(10,-13,5,white)
    }else {
      P('M-36 5Q-10 7 41 -3Q6 9 -34 12',a);
      for(let i=0;i<4;i++)E(-15+i*9,-17,2.4,10,d,null,0,.4)
    }
    P('M-20 -12Q6 -35 25 -22',null,'#fffff894',4);
    c.restore();
    fin(10,7,-1,.93,-.41+sw*.24,b,ink);
    spot(30,-6,7.5,ratio);E(29,9,5.6,3.7,'#ff7867a1');
    P('M37 4Q41 9 46 3',null,ink,1.9);
  }
  function petals(x,y,n,r,angle,a,b){
    c.save();c.translate(x,y);c.rotate(angle);
    for(let i=0;i<n;i++){
      c.rotate(2*pi/n);E(0,-r*.63,r*.32,r*.52,i%2?b:a,ink,1);
      E(0,-r*.77,r*.15,r*.22,'#fff8');
    }
    C(0,0,r*.3,gold,ink,1);c.restore();
  }
  function bellFish(){
    const [a,b,d]=schemes[z][1];
    glow(0,0,66,p>.5?a+'66':b+'22');
    if(!z){
      c.save();c.scale(.86+.14*p,.62+.38*p);
      fin(-23,0,1.35,1.8,pi+sw*.23,d);
      for(let i=0;i<14;i++){
        c.save();c.rotate(i*pi/7);
        P('M-6 -34L0 -47L6 -34Z',a,ink,1.6);c.restore()
      }
      E(1,0,39,40,G(-38,35,a,b,paper),ink,2);
      P('M-35 12Q7 0 38 8Q25 46 0 39Q-25 38 -35 12',paper);
      for(let j=0;j<7;j++) C(-24+j*8,-20+cos(j*2)*8,2.65,d);
      fin(-4,5,-1.5,1.1,-.3+sw*.3,d);
      spot(19,-7,7.7);E(34,5,5,4.7,d,ink,1.5);C(35,5,1.9,ink);
      if(p>.1)petals(7,5,5,10*p,t*.3,white,'#ffaecc');
      c.restore();
    }else if(z===1){
      P('M-9 -30Q-35 -37 -30 -4L-16 20Q-24 1 -35 17Q-42 37 -23 40Q9 46 14 16Q20 8 7 -10L26 -7L36 -13L33 -21L22 -19Q16 -46 -9 -30Z',G(-29,41,a,b,d),ink,2);
      P('M-24 31Q13 36 -4 -6Q18 23 -9 34Q-28 45 -33 29Q-33 15 -21 19',paper);
      fin(-17,-1,-1.25,1.22,sw*.42,a);
      spot(9,-20,6);C(34,-17,5,b,ink,1.3);
      if(p>.1)petals(-14,-28,7,17*p,t*.28,'#fff198','#fc6174');
      else E(-13,-31,8,10,d,ink,1.5);
    }else if(z===2){
      c.save();c.scale(.71+p*.29,.64+p*.36);
      for(let j=-5;j<=5;j++){
        c.save();c.rotate(j*.32+sw*.05);
        P('M0 0L-45 -7L-34 0L-44 7Z',j%2?b:paper,d,1.4);
        C(-28,0,2.7,d);c.restore()
      }
      E(7,3,32,23,G(-22,25,a,b,d),ink,1.9);
      P('M-19 -11L-11 20M-7 -19L0 24M6 -21L14 22M18 -17L25 19',null,paper,5);
      fin(4,6,-1.6,1.5,-.82+sw*.3,d);spot(25,-3,6.5);
      c.restore();
    }else if(z===3)jelly(false);
    else{
      for(const dir of [-1,1]){
        c.save();c.scale(dir,1);
        c.rotate((1-p)*-1.04+sin(t*3)*.11);
        P('M0 -8C20 -4 50 -34 45 -10Q33 34 0 7',G(-24,17,a,b,d),a,1.5);
        P('M5 0Q25 0 39 -10M4 5Q26 9 33 -1',null,white,1.5);c.restore()
      }
      P('M0 46Q-17 19 -15 -18L-17 -37L-7 -30Q1 -34 7 -30L17 -37L15 -18Q17 19 0 46',G(-40,40,a,b,d),a,1.9);
      C(-6,-18,2.9,ink);C(6,-18,2.9,ink);
      P('M0 12C-24 -9 -2 -11 0 -4C3 -13 22 -6 0 12','#ff7467',paper,1);
      star(0,-34,12*p,white);
    }
  }
  function jelly(squid){
    const a=squid?'#fff2d5':'#94fffa',b=squid?'#ff99be':'#5386ff',d=squid?'#d95fa2':'#9f59ff';
    c.save();c.scale(1+sw*.04,1-sw*.05);
    if(!squid&&p>.02)glow(0,-8,82*p,'#7afffdcc');
    for(let i=-3;i<=3;i++){
      c.save();c.translate(i*8,1);c.rotate(sin(t*2+i*.52)*.23);
      c.scale(1,1-Math.abs(i)*.12);
      P('M0 0C-14 14 10 20 -1 34Q-8 45 -2 45',null,i%2?b:a,4);c.restore()
    }
    P(squid?'M-24 5Q-36 -6 -19 -19L-20 -39L-6 -44L21 -31L18 -17Q39 8 16 13L-12 14Z':'M-39 6C-32 -59 30 -52 39 6Q30 20 20 9Q7 22 0 10Q-10 21 -17 9Q-29 19 -39 6',G(-39,18,a,b,d),ink,1.9);
    if(p>.5&&!squid){P('M-35 -2Q0 -10 35 -2',null,white,4);star(0,-25,11,white)}
    for(let i=-1;i<2;i+=2)spot(i*12,-4,5.6);
    E(-10,-24,10,4,'#ffffffa3',null,0,-.6);
    P('M-4 4Q0 8 4 4',null,ink,1.4);c.restore()
  }
  function buried(){
    if(!z){
      E(-11,-6,31,32,G(-37,28,'#fff39b','#ff8375','#c33266'),ink,2);
      P('M-31 8C-48 -32 2 -42 6 -15C11 13 -28 9 -23 -10Q-17 -20 -11 -11',null,paper,4);
      for(let i=-1;i<=1;i++){
        c.save();c.translate(i*11,7);c.rotate(sw*.14);P('M4 10L-5 19L-12 35',null,ink,8);P('M4 10L-5 19L-12 35',null,'#ff624c',5);c.restore()
      }
      E(13,13,23,16,'#ff604c',ink,1.9);
      for(let j of [-1,1]){
        const x=14+j*10;stroke(x,7,x+j*3,-7,ink,5);spot(x+j*3,-9,6);
        c.save();c.translate(14+j*22,12);c.rotate(j*.55+sw*.3);
        P('M0 12Q-16 0 -6 -13L0 -5L7 -13Q17 5 0 12','#ff8454',ink,2);c.restore()
      }
      P('M9 10Q14 16 19 10',null,ink,1.8);
    }else if(z===1){
      for(let j=-3;j<=3;j++){
        c.save();c.translate(j*6,8);c.rotate(-j*.21+sin(j+t*4)*.26);
        P('M0 0Q-6 22 4 20Q11 20 8 13',null,ink,10);
        P('M0 0Q-6 22 4 20Q11 20 8 13',null,'#ff9172',7);c.restore()
      }
      E(0,-4,29,25,G(-27,18,'#ffca76','#fa6e6c','#da3659'),ink,2);
      P('M-30 -11Q-27 -43 0 -38Q27 -39 30 -11Q8 -6 -30 -11','#9e512e',ink,1.8);
      for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
        E(i*10,-18-j*9+Math.abs(i)*3,6,6,'#cd7333','#703a31',1.5)
      }
      E(3,-39,4,7,'#8ec45d',ink,1,-.25);
      spot(-11,0,5.4);spot(11,0,5.4);C(0,8,5,ink,'#ffcc81',2.6)
    }else if(z===2){
      c.save();c.rotate(sw*.16);
      P('M-2 20Q-13 -20 12 -23L24 -22',null,ink,27);
      P('M-2 20Q-13 -20 12 -23L24 -22',null,'#8ae8c6',23);
      for(let j=0;j<3;j++)C(-7+j*3,-4-j*9,3,'#159b98');
      E(20,-23,20,14,'#8ae8c6');spot(24,-27,5.7);
      P('M22 -18L39 -22',null,ink,2);c.restore();
      P('M-26 4Q-40 22 -19 41L14 41Q35 20 22 4Z',G(4,40,'#ee9d4e','#a34836','#602443'),ink,2);
      R(-30,0,57,9,3,'#ffca73',ink,2);
      P('M-29 18L-18 25L-8 18L2 25L12 18L24 25',null,'#f4b765',3)
    }else if(z===3){
      fin(-22,6,1.4,1.9,pi+.3*sw,'#fa64c2');
      E(3,7,34,31,G(-25,40,'#b17bf4','#5a4aca','#bdefff'),ink,2);
      P('M0 -18C-5 -46 30 -50 31 -30',null,'#a9f8ff',3);
      glow(32,-28,25,'#ecff99c7');C(32,-28,7,'#faff96',paper,1.4);
      spot(20,-1,7);P('M13 15Q22 28 34 12L13 15',ink);
      P('M17 15L21 19L24 14L27 18L32 13',white);fin(-1,8,-1.15,1,sw*.6,'#fa64c2')
    }else{
      c.save();c.rotate(sw*.2);
      glow(0,0,59,'#ffa754bf');
      for(let j=0;j<5;j++){
        c.rotate(pi*.4);
        P('M-17 -8Q-2 -79 17 -8L0 6Z',G(-43,4,'#fffa91','#ff825b','#f54393'),ink,1.6);
        for(let i=0;i<3;i++)C(0,-17-i*7,2.7-i*.44,paper)
      }
      C(0,0,17,'#f84b81');spot(-7,-1,4);spot(7,-1,4);E(0,6,2.7,3.4,ink);c.restore()
    }
  }
  // エイは翼の縁から尾にかけて波が伝わる。
  function ray(){
    let a=z===0?'#ff7796':'#84ffec',b=z===0?'#922461':'#555af6';
    glow(0,0,57,a+'66');
    c.save();c.translate(-15,0);c.rotate(sw*.13);
    for(let j of [-1,1]){
      c.save();c.scale(1,j);P('M0 0C-16 -13 -20 17 -35 1Q-27 14 -16 8L-3 7Z',a,paper,1.1);c.restore();
    }
    c.restore();
    for(let j of [-1,1]){
      c.save();c.scale(1,j*(.71+.24*sw));
      P('M-21 0Q4 -20 -4 -49Q20 -37 39 0Z',G(-48,0,a,b),ink,1.2);
      P('M0 -41Q8 -26 -7 -12Q2 -16 9 -33',paper);
      for(let l=0;l<7;l++)C(7+sin(l)*6,-9-l*3.9,2-l*.17,a);
      c.restore();
    }
    P('M-25 1Q18 -38 44 -10L37 -3L46 8Q28 33 -25 1',G(-15,15,a,b,paper),ink,1.4);
    spot(31,0,3.6,ratio);star(14,1,9,paper)
  }
  function visitor(){
    if(!z)return ray();
    const a=['','#dded8c','#fff3a4','#ffffff','#ffb5c6'][z],b=['','#348976','#f4a231','#67d7fd','#fc507e'][z],d=['','#353d5b','#c94f36','#4350cd','#83358b'][z];
    glow(0,0,64,b+'60');
    if(z===3){
      for(let j of [-1,1]){
        c.save();c.scale(1,j);c.rotate(sw*.18);
        P('M-20 -10Q-31 -39 -15 -49L7 -20Z',G(-40,0,a,d),ink,1.4);c.restore()
      }
      E(-31,0,10,21,b,ink,1.6);
      E(1,0,33,31,G(-35,31,a,b,d),ink,1.6);
      P('M5 -24Q-30 0 4 23C-27 20 -25 -23 5 -24','#ffffbd');
      spot(21,-3,5);E(34,5,4,3,ink,a,1.4);star(-4,1,6,a);
    }else if(z===4){
      for(let j=0;j<3;j++){
        c.save();c.translate(-18,8);c.rotate(j*.44+sw*.3-.35);
        P('M2 0Q-18 -15 -29 3Q-20 0 -11 8',b,a,1.2);c.restore()
      }
      const body='M-39 12 C-13 -28 -20 39 4 18 Q15 8 10 -11 Q6 -28 23 -23';
      P(body,null,ink,17);P(body,null,b,15);P(body,null,a,7);
      for(let i=0;i<8;i++)C(8+sin(i)*2,-9+i*3,1.7,gold);
      petals(14,-25,8,16,t*.2,'#ff74a9','#ffb282');
      P('M12 -20L24 -43L23 -24Q29 -22 32 -15L43 -12L43 -5L25 -5Q12 -5 12 -20',paper,ink,1.4);
      spot(26,-16,4,ratio);
      P('M43 -7Q51 15 32 22',null,'#ffdc78',1.5)
    }else{
      c.save();c.rotate(.18*sw);
      P('M-19 0Q-29 -26 -46 -26L-41 0L-46 25Q-29 24 -19 0',G(-25,25,a,b,d),ink,1.3);c.restore();
      if(z===1)petals(-1,-23,9,19,.16*sw,'#e6ef86','#9cc651');
      else P('M-18 0Q-16 -34 4 -32L-2 -14L12 -22L10 1',b,ink,1.5);
      P(z===1?'M-34 -1Q-7 -47 25 -25Q40 -17 42 4Q24 45 -6 26Q-22 19 -34 -1':'M-37 0Q-3 -34 27 -11L47 -1L46 4L25 6Q5 33 -37 0',G(-22,28,a,b,d,a),ink,1.5);
      for(let i=0;i<5;i++)C(-19+i*6,-6+sin(i)*4,2,a);
      fin(6,5,-1.25,1.05,-.6+sw*.3,b);spot(23,-5,4.4,ratio);
      if(z===1)P('M35 6Q29 37 45 40M30 5Q16 30 30 42',null,paper,2);
      else P('M10 6Q27 -2 46 2',null,ink,1.2);
    }
  }
  function giant(){
    if(z===3)return ray();
    if(z===0){
      fin(-28,5,-1.25,1,sw*.14,'#449e82');
      E(25,-3,17,11,'#9fd88a',ink,1.4);
      P('M-35 1C-32 -53 14 -53 23 0Q-4 33 -35 1',G(-40,18,'#ffdd66','#fc8651','#ab3856'),ink,1.7);
      for(let i=0;i<3;i++){
        c.save();c.translate(i*15-20,-18+(i-1)**2*6);
        P('M-8 -8L-1 -14L8 -8L8 3L0 11L-8 4Z',i%2?'#fd7954':'#e9533e','#ffe481',1.5);star(0,-2,5,'#ffd481');c.restore()
      }
      P('M-36 1Q-5 9 22 -1Q11 22 -24 12Z',paper,ink,1.3);
      c.save();c.translate(7,6);c.rotate(-.27*sw);
      P('M5 -3Q19 29 -10 40Q-19 19 -5 0',G(0,40,'#ace593','#238b75'),ink,1.3);
      for(let j=0;j<5;j++)C(3-j*3,5+j*5,2,'#cefda1');
      c.restore();
      spot(32,-6,3.6,ratio);P('M35 2Q40 6 42 0',null,ink,1.3);
    }else{
      let a=['','#ffdbd9','#b7fff6','','#a2eee9'][z],b=['','#de8abd','#4694b6','','#327fc2'][z],d=['','#a45189','#214370','','#222a74'][z];
      if(z===4)glow(0,0,60,'#91d1fe39');
      c.save();c.translate(-29,0);c.rotate(sw*.24);
      P('M2 -5Q-8 -33 -20 -34Q-19 -10 -14 0Q-23 10 -20 21Q-8 17 3 4',G(-26,19,a,b,d),ink,1.4);c.restore();
      if(z===2){
        for(let i=-3;i<=3;i++){
          const h=21+cos(i*1.3)*8;
          R(i*6-4,-h-13,5,h+14,2,G(-42,0,'#ffe79c','#c77744'),ink,.9);
          E(i*6-1.5,-h-12,3.2,2,ink,gold,1.3)
        }
      }
      P('M-39 0 C-16 -10 7 -34 27 -26Q46 -21 46 6Q39 37 1 23Q-19 11 -39 0',G(-31,27,a,b,d),ink,1.3);
      P('M-19 7Q-1 13 17 8Q31 0 45 5Q44 26 21 27Q6 28 -19 7',G(5,28,paper,a),ink,1);
      for(let i=0;i<6;i++)stroke(16+i*4,11,13+i*4,23-i*.36,b,.55);
      if(z===1){
        for(let i=-1;i<=1;i++)petals(9+i*10,-22+i*-3,6,8+i,t*.3,'#fe6a8e','#ffd15f');
        E(41,1,7,8,'#ffb5be',ink,.8);C(44,0,1.6,ink);
      }else{
        for(let i=0;i<17;i++){
          const x=-23+i*3.18,y=-4+sin(i*1.23)*(x+27)*.147;
          if(i%3)C(x,y,.55+i%4*.25,a);else star(x,y,2+i*.24,paper);
        }
        P('M-7 -13Q10 -27 25 -23',null,'#ffffff61',2.4);
      }
      c.save();c.translate(2,10);c.rotate(sw*.25);
      P('M-7 -3Q-27 10 -21 30Q-1 26 4 3',G(0,27,b,d),ink,1.2);
      P('M-3 5Q-8 20 -18 25',null,a,1.7);c.restore();
      spot(30,-4,3.4,ratio);E(28,5,3.5,1.7,'#f98689c9');
    }
  }
  function fish(context,zone,type,x,y,w,time,face=1,pose=0,turn=0,tilt=0){
    c=context;z=zone;k=type;t=time;p=pose;sw=sin(t*(k===0?4:k===5?1.65:2.7));
    const [fw,fh]=Tide.box(z,k);ratio=fw/fh;
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(w*.01*face*(1-.31*sin(turn*pi)),w*.01/ratio);
    c.lineJoin='round';c.lineCap='round';
    if(!k||k===2&&z!==2)shoal();
    else if(k===1)bellFish();
    else if(k===2)jelly(true);
    else if(k===3)buried();
    else if(k===4)visitor();
    else giant();
    c.restore();
  }
  // 写真家ミロ。頭部・足ひれ・スカーフを別々に揺らす。
  function cat(context,x,y,scale,time,icon=false){
    c=context;c.save();c.translate(x,y);c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
    const w=sin(time*2.1),cream='#fff2d1',orange='#f99132',red='#f55234';
    if(!icon){
      c.rotate(-.14+w*.028);
      // 背中のタンクとベルト
      c.save();c.translate(103,92);c.rotate(-.73);
      R(-30,-57,62,163,30,G(-48,92,'#fffab6','#ffc62c','#e37213'),ink,6);
      R(-30,-3,62,18,3,'#116680',ink,4);R(-20,-73,39,17,6,'#57bdba',ink,4);
      stroke(-16,-28,-16,-12,white,6);c.restore();
      P('M98 148Q196 203 207 102',null,ink,32);P('M98 148Q196 203 207 102',null,orange,22);
      P('M195 139L181 125M179 154L164 138',null,'#bd5424',8);
      P('M201 128Q206 120 207 102',null,cream,22);
      for(let i=0;i<2;i++){
        c.save();c.translate(52+i*68,171-i*11);c.rotate((i?-1.1:-.32)+(i?1:-1)*w*.23);
        E(0,8,26,46,'#18516a',ink,6);R(-23,23,46,21,10,red,ink,5);
        P('M-18 41Q-28 76 -39 90Q-6 108 37 91L17 42Z',G(40,96,'#37d6cc','#16829d'),ink,6);
        P('M-10 55L-20 84M8 55L14 86',null,'#93fff1',4);c.restore()
      }
      P('M-69 72Q-83 177 58 206Q123 218 151 163Q120 82 55 48Z',G(93,209,'#48cdc1','#146688','#113550'),ink,6);
      P('M76 103Q66 147 29 169Q44 184 74 197Q111 189 126 139Z','#ffc641',ink,5);
      c.save();c.translate(48,72);c.rotate(w*.11);
      P('M-15 0C78 -15 87 67 184 23L163 47L191 65Q142 92 96 67Q57 38 2 41Z',G(0,68,'#ffad47','#fc5536','#ba2739'),ink,5);
      P('M77 28Q140 60 168 40',null,'#ffae52',5);c.restore();
      E(-5,91,93,35,red,ink,6);
    }
    c.save();c.rotate(-.025+.036*w);
    C(0,-12,130,G(-149,118,'#faffe9','#49deed','#00618a'),ink,7);
    C(0,-12,119,G(-127,104,'#87f1eb','#177e9c','#062e58'),ink,5);
    for(let i of [-1,1]){
      c.save();c.scale(i,1);R(108,-46,38,75,17,'#ffa12c',ink,6);
      R(119,-32,18,46,8,'#fff698',ink,3);stroke(128,-22,128,0,orange,4);c.restore()
    }
    // 虎斑。耳と頬の輪郭をひと筆で繋ぐ。
    P('M-96 -7Q-101 -70 -81 -112Q-71 -123 -28 -78Q-8 -83 24 -78Q67 -121 79 -112Q94 -102 94 -12L104 12L97 14Q101 74 5 85Q-102 76 -103 17L-96 16L-105 2Z',G(-106,83,'#ffca50','#ff973b','#f77628'),ink,6);
    P('M-81 -46Q-82 -72 -75 -92Q-59 -83 -48 -65ZM46 -64Q60 -82 73 -93Q80 -77 78 -45Z','#ff7772','#b1542f',4);
    P('M-35 -73Q-27 -46 -16 -42L-19 -76M-8 -78Q0 -21 9 -77M24 -76L17 -44Q28 -48 36 -80','#b45224');
    P('M-96 -3L-65 6L-94 13M95 -7L63 8L93 12','#bd4e24');
    P('M-98 21Q-68 -1 -37 9Q-21 10 -7 -19Q4 1 19 7Q70 -3 95 18Q92 70 0 78Q-91 74 -98 21',cream);
    if(time%5.8>5.59){P('M-59 -12Q-40 -29 -25 -12M19 -12Q37 -29 55 -12',null,ink,7)}
    else{
      E(-44,-13,12,19,ink);C(-47,-20,4.2,white);
      if(icon){E(37,-13,12,19,ink);C(34,-20,4.2,white)}
      else P('M21 -12Q37 -31 57 -14',null,ink,8)
    }
    E(-65,14,13,7,'#ff9e84');E(59,14,14,7,'#ff9e84');
    P('M-25 20Q-7 57 10 20Z','#f36c5f',ink,4);
    P('M-31 16Q-20 30 -7 12Q6 30 17 16',null,ink,4);
    P('M-16 6Q-10 1 2 6Q-7 20 -16 6',ink);
    for(let i of [-1,1]){stroke(i*74,25,i*106,20,ink,3);stroke(i*74,34,i*99,40,ink,3)}
    // 透明ドームに映り込む水面
    P('M-102 -70Q-66 -142 16 -130Q-34 -119 -72 -63Q-93 -41 -102 -70','#f6ffffab');
    P('M85 -91Q109 -64 110 -33',null,'#ecffff9c',7);
    E(-102,-31,7,13,'#f6ffffbd',null,0,.25);C(75,-99,5,'#f7fff7');
    c.restore();
    if(!icon){
      c.save();c.translate(-67,108+sin(time*2+.3)*3);c.rotate(.09);
      R(-75,-38,167,97,17,'#125572',ink,7);
      R(-78,-56,34,22,6,red,ink,5);
      R(-34,-68,63,34,7,'#247688',ink,6);
      R(-23,-62,34,16,4,'#9ceacf',ink,3);
      R(-89,-44,171,94,15,G(-40,50,'#fff794','#ffb42c','#ed7721'),ink,6);
      R(40,-30,25,15,3,paper,ink,4);C(53,2,5,red,ink,3);
      C(-19,6,61,'#215a75',ink,6);C(-28,4,56,'#7dc5c1',ink,5);
      C(-28,4,46,'#103353',ink,5);C(-28,4,35,G(-31,41,'#1a839a','#112746','#29e1dc'),ink,3);
      C(-28,3,19,ink);E(-42,-12,15,8,'#dbffffdf',null,0,-.65);C(-52,4,4,white);
      E(-102,13,19,29,cream,ink,5,-.15);E(75,23,31,25,cream,ink,5,-.48);
      P('M-110 4L-98 5M-110 15L-98 16M65 9L70 19M57 19L62 26',null,'#ce844d',3);
      c.restore();
    }
    c.restore()
  }
  function shell(context,x,y,size,lit,time){
    c=context;c.save();c.translate(x,y);c.scale(size,size);c.lineJoin='round';c.lineCap='round';
    glow(0,0,116,'#fbe98587');
    P('M-64 37Q-80 14 -42 -21L-30 -10Q-6 -47 0 -54Q41 -38 39 -9L58 -9Q55 10 42 23L74 25L52 38Z',G(-42,40,'#fff4b7','#ffaa85','#f96985'),ink,3);
    P('M-37 36C-64 -12 22 -43 25 7Q29 36 -9 27Q-24 14 -14 7Q-2 -3 4 8',null,paper,9);
    P('M-37 36C-64 -12 22 -43 25 7Q29 36 -9 27Q-24 14 -14 7Q-2 -3 4 8',null,'#be5557',2);
    for(let j=0;j<3;j++){
      C(-36+j*36,-69+sin(time*2+j)*4,12,lit>j?gold:ink,paper,3);
      if(lit>j)star(-36+j*36,-69+sin(time*2+j)*4,10,white)
    }
    c.restore();
  }
  return {fish,cat,shell,shine(context,x,y,r,col){c=context;star(x,y,r,col)},halo(context,x,y,r,col){c=context;glow(x,y,r,col)}}
})();
