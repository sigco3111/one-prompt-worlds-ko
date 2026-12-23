/* 月長石の盤、封晶、予告、影と刺繍の紋章を描く。座標系は盤面660×660。 */
window.Art=(()=>{
'use strict';
const R=ClockRules,pi=Math.PI,tau=pi*2,dx=[0,1,0,-1],dy=[-1,0,1,0];
const xy=p=>[86+p%5*122,86+(p/5|0)*122];
const mix=(a,b,t)=>a+(b-a)*t;
// 鏡渡りの駒、足元の門、軌跡は同じ弧を通る。最外周では二つの弧を盤内に寄せる。
function exchange(x,y,tx,ty,d,k,actor){
  const inward=(x<=86?1:x>=574?-1:0)*dy[d]-(y<=86?1:y>=574?-1:0)*dx[d];
  const offset=Math.sin(k*pi)*((actor?32:-32)+inward*25);
  return [mix(x,tx,k)+dy[d]*offset,mix(y,ty,k)-dx[d]*offset]
}
const ease=x=>1-(1-Math.min(1,Math.max(0,x)))**3;
function paint(c,f,s,w=1){
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
function circle(c,x,y,r,f,s,w){c.beginPath();c.arc(x,y,r,0,tau);paint(c,f,s,w)}
function box(c,x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);paint(c,f,s,l)}
function path(c,p,f,s,l,close=false){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  if(close)c.closePath();paint(c,f,s,l);
}
function grad(c,y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
}
function star(c,x,y,r,f,s,w){
  path(c,[x,y-r,x+r*.24,y-r*.24,x+r,y,x+r*.24,y+r*.24,x,y+r,x-r*.24,y+r*.24,x-r,y,x-r*.24,y-r*.24],f,s,w,true)
}
function text(c,x,y,msg,font,f,s,l){
  c.font=font;c.textAlign='center';c.textBaseline='middle';
  if(s){c.strokeStyle=s;c.lineJoin='round';c.lineWidth=l;c.strokeText(msg,x,y)}
  c.fillStyle=f;c.fillText(msg,x,y)
}
function ellipse(c,x,y,rx,ry,f,s,w){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);paint(c,f,s,w)
}
function curve(c,p,fill,line,w=1){
  const shape=new Path2D(p);
  if(fill){c.fillStyle=fill;c.fill(shape)}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(shape)}
}
function gem(c,x,y,r,lit){
  c.save();c.translate(x,y);c.scale(r/10,r/10);
  path(c,[0,-12,9,0,0,12,-9,0],lit?'#ffd977':'#c89d57','#362640',1.5,true);
  path(c,[0,-9,6.3,0,0,9,-6.3,0],lit?'#179aab':'#2e3961','#fff3b2',1,true);
  if(lit){
    path(c,[0,-8,5,0,0,-1,-5,0],'#bffbf6');
    path(c,[0,8,5,0,0,-1],'#155b82');
    circle(c,-1.6,-2.8,1.6,'#fff')
  }
  c.restore()
}
// 解放した場所を縫い継ぐ、小さな刺繍枠。
function dial(canvas,hour,marks){
  const c=Surfaces.context(canvas),size=canvas.width;
  c.save();c.clearRect(0,0,size,size);c.translate(size/2,size/2);c.scale(size/160,size/160);
  c.lineCap=c.lineJoin='round';
  const gold=grad(c,-75,145,'#ffeb98','#b87c53','#fff1aa','#db945f');
  circle(c,0,0,74,gold,'#1e142a',2);
  circle(c,0,0,70,grad(c,-70,140,'#141630','#2a2151','#1d3e5d'),'#6e4c3d',2);
  circle(c,0,0,52,null,'#8c6f5e',2);
  circle(c,0,0,49,null,'#ffdd97',1);
  c.save();
  c.rotate(-pi/2);c.strokeStyle='#ffe29b';c.lineWidth=2.3;
  c.setLineDash([4.5,6.2]);c.beginPath();c.arc(0,0,61,0,tau);c.stroke();
  c.setLineDash([]);c.strokeStyle='#84ffdd';c.beginPath();c.arc(0,0,61,0,hour*tau/marks.length);c.stroke();
  c.restore();
  for(let i=1;i<=marks.length;i++){
    c.save();c.rotate(i*tau/marks.length);
    gem(c,0,-62,11, marks[i-1]);c.restore()
  }
  c.save();c.rotate(hour*tau/marks.length);
  star(c,0,-61,11,'#fff9c1','#b7734a',1.4);c.restore();
  curve(c,'M18 -35 C-16 -35 -28 -7 -12 12 Q2 29 29 18 C12 45 -28 38 -36 8 C-45 -25 -11 -47 18 -35Z',
    grad(c,-34,69,'#fff6bc','#efb659','#fff6be'),'#d19054',1.6);
  // 金の糸をすくい、三日月に針を通す。
  curve(c,'M-18 -18 C-42 -10 -37 31 -8 30 C27 29 13 -13 38 -4 C47 0 34 13 17 9 Q9 8 4 19',null,'#ffd98a',2.8);
  c.save();c.translate(6,2);c.rotate(.57);
  curve(c,'M0 -50 Q8 9 4 21 Q0 30 -4 21 Q-8 9 0 -50Z',gold,'#402338',1.7);
  ellipse(c,0,16,1.8,5,'#55425c');
  c.restore();
  star(c,4,-16,14,'#93ffec','#17768e',1.6);
  star(c,4,-16,9,'#fffdd5');star(c,31,-14,6,'#ffe589');star(c,-8,4,4,'#fcd799');
  c.restore()
}
function seal(c){
  // 封晶。足元の黒い蔓が三本の結晶を束ねる。
  box(c,-59,-59,118,118,9,grad(c,-59,118,'#262347','#4e5375','#332e56'),'#292242',2);
  box(c,-53,-52,106,102,7,grad(c,-52,102,'#39315b','#665699','#231d49'),'#1b163b',2);
  for(let i=0;i<4;i++){
    path(c,[-52,-34,-52,-51,-32,-51,-47,-46],'#aa9bde');
    c.rotate(pi/2)
  }
  ellipse(c,0,32,48,14,'#111531');
  function shard(x,y,a,k){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
    path(c,[-23,-17,2,-48,23,-17,20,31,-4,40,-19,26],grad(c,-46,79,'#e1dbff','#735bda','#161844'),'#15143b',3,true);
    path(c,[-23,-17,2,-48,-9,-15],'#c8ceff');
    path(c,[2,-48,23,-17,9,-12,-9,-15],'#9687ef');
    path(c,[2,-48,9,-12,-9,-15],grad(c,-45,32,'#f0e4ff','#777af4'));
    path(c,[9,-12,23,-17,20,31,3,35],grad(c,-17,52,'#4c358b','#252357','#60398a'));
    path(c,[-23,-17,-9,-15,-4,38,-18,24],grad(c,-17,50,'#756bd9','#33287b','#191549'));
    path(c,[-9,-15,9,-12,3,35,-4,38],grad(c,-15,53,'#6540bc','#35329b','#a56acc'));
    path(c,[-21,-14,-8,-11,-7,6,-19,16],'#adb6ff5c');
    path(c,[-22,-17,9,-12,23,-17],null,'#d8caff',1.8);
    path(c,[-22,-17,2,-47,9,-12,7,14],null,'#a4deff',1.8);
    path(c,[2,-47,-9,-15,-6,22],null,'#e9dcff',1.5);
    c.restore()
  }
  shard(-28,10,-.38,.6);shard(29,2,.43,.58);shard(0,-1,-.05,1);
  curve(c,'M-45 4 Q-46 31 8 30 Q25 31 35 39 C10 28 -18 59 -47 21 Q-42 24 -38 24 Q-45 17 -45 4Z M48 -8 Q46 10 32 17 L47 13 C16 38 -17 14 -30 43 Q-29 25 5 18 Q31 12 32 -1 L33 6 Q40 5 48 -8Z','#171336','#171336',1.4);
  curve(c,'M-44 12 Q-38 25 -24 25 M-24 34 C-4 13 31 31 46 -2 M-15 38 Q3 36 12 34',null,'#8f69c3',2);
  star(c,-9,-18,6,'#ffefff');star(c,37,-28,3,'#92f6ff')
}
// 織り目と石目は静止画に焼き込み、各手では同じ盤面を再利用する。
// 合わせ紋は通行できる床。花びらのある四隅は駒の下からも見える位置に残す。
function pairTile(c,opening=1){
  c.save();
  const rim=grad(c,-58,116,'#fffbd5','#ffc56a','#fff9c4','#d4954d');
  box(c,-59,-59,118,116,9,grad(c,-59,116,'#174065','#128c9b','#244876'),'#112b49',3);
  box(c,-55,-55,110,108,8,null,rim,3);
  box(c,-50,-50,100,98,16,'#11365982','#82f6e4',1.8);
  for(let j=0;j<4;j++){
    curve(c,'M-52 -26 Q-48 -47 -25 -52 Q-29 -33 -52 -26Z','#092e4a',rim,2);
    curve(c,'M-48 -49 Q-32 -47 -37 -37 Q-46 -32 -48 -49Z','#83ffed','#fff7bb',1.7);
    curve(c,'M-20 -55 Q-9 -47 0 -47 Q9 -47 20 -55',null,rim,2);
    c.rotate(pi/2)
  }
  circle(c,0,-1,41,null,'#7fe6eb',1.3);
  c.setLineDash([3,5]);circle(c,0,-1,38,null,'#afffe8',1.6);c.setLineDash([]);
  // 水面に開いた睡蓮。駒の脇と手引きにも同じ意匠を使う。
  ellipse(c,0,14,34,10,null,'#79faee',2);
  ellipse(c,0,19,26,10,null,'#fff7b9',2);
  lotus(c,rim,opening);
  c.globalAlpha*=opening;
  curve(c,'M0 13 Q-21 0 0 -29 Q21 0 0 13Z',null,rim,2.6);
  curve(c,'M0 8 Q-11 0 0 -16 Q11 0 0 8Z','#12698b');
  star(c,-19,-20,5,'#ffffdd');star(c,22,-14,4,'#b9ffff');
  c.restore()
}
const petals=new Path2D('M0 14 Q-19 20 -31 -5 Q-8 -6 0 14Z M0 14 Q19 20 31 -5 Q8 -6 0 14Z');
const bud=new Path2D('M0 13 Q-21 0 0 -29 Q21 0 0 13Z');
function lotus(c,rim,opening=1){
  // 翼をひらくミオに合わせて、中央の蕾の根元から両側の花びらを広げる。
  c.save();
  c.translate(0,14);c.scale(.23+.77*opening,1.5-.5*opening);c.translate(0,-14);
  c.fillStyle='#47c7ce';c.fill(petals);
  c.lineWidth=3.8;c.strokeStyle=rim;c.stroke(petals);
  c.restore();
  c.lineWidth=5;c.strokeStyle='#143655';c.stroke(bud);
  c.fillStyle='#fff3ac';c.fill(bud);
  if(opening<1){
    c.save();c.globalAlpha*=1-opening;c.fillStyle='#74ebe2';c.fill(bud);c.restore()
  }
}
function pairBadge(c,q,opening=1,size=1){
  const [x,y]=xy(q);
  c.save();c.translate(x+41,y+18);c.scale(size,size);
  circle(c,0,0,16,'#064963','#11213c',4);
  circle(c,0,0,16,null,'#ffe397',2.6);
  c.translate(0,2);c.scale(.41,.41);lotus(c,'#c0fff1',opening);c.restore()
}
function pairIcon(canvas){
  const c=Surfaces.context(canvas);
  c.save();c.translate(60,60);pairTile(c);c.restore()
}
// 伝わる先は狙えるマスとは別の二重の波。端から端を線でつながない。
function resonance(c,q,enemy,t,focus){
  const [x,y]=xy(q),color=enemy?'#ff654f':'#65fff5',edge=enemy?'#741133':'#003e59';
  const k=focus?Math.sin(t*5)*2:0;
  c.save();c.translate(x,y);c.lineCap='round';
  for(let i=0;i<4;i++){
    c.beginPath();c.arc(0,0,51+k,-.49,.49);
    paint(c,null,edge,8);paint(c,null,color,4.5);
    c.beginPath();c.arc(0,0,44+k,-.29,.29);
    paint(c,null,edge,5);paint(c,null,'#fff9c2',2.5);
    c.rotate(pi/2)
  }
  c.restore()
}
// 王城の盤縁。王の外套の星図を両脇に縫い込み、対になる雫を水門の印にする。
// 解放履歴を参照せず、未解放の土地でも刺繍だけが同じ働きをする。
function embroidery(c,royal){
  for(const side of [1,-1]){
    c.save();c.translate(330,330);c.scale(side,1);c.translate(-330,-330);
    if(royal){
      for(const y of [96,456]){
        c.save();c.translate(12,y);
        curve(c,'M7 -34C0 -22 -4 4 1 23L-3 46L6 83L2 108L9 144L7 -34Z','#351c53','#a38cc9',1.5);
        path(c,[4,-9,-3,23,5,48,-2,86,4,109],null,'#ffd2ad',1.5);
        star(c,5,48,8,'#ffc786','#451635',1.3);
        star(c,-2,86,5,'#fffecc');
        circle(c,4,-9,3,'#a6fff0');
        c.restore()
      }
      circle(c,13,330,10,'#ffdb92','#151130',1);
      circle(c,15,327,8,'#181436');
      star(c,18,323,5,'#fffbc9');
    }
    c.translate(275,14);
    curve(c,'M0 -11C-3 -4 -15 0 0 10C15 0 3 -4 0 -11Z','#3bbfe1','#321336',4);
    curve(c,'M0 -11C-3 -4 -15 0 0 10C15 0 3 -4 0 -11Z',null,'#ffdf90',2);
    circle(c,-2,0,2,'#fff');c.restore()
  }
}
const floor=Surfaces.cache();
function tiles(walls,pair,loan,royal){
  const key=walls.join()+'|'+(pair?.join()||'')+(royal?'|moon':loan?'|loan':'');
  return floor.get(key,1320,1320,c=>paintTiles(c,walls,pair,loan,royal))
}
function paintTiles(c,walls,pair,loan,royal){
  c.scale(2,2);c.lineJoin=c.lineCap='round';
  const gold=grad(c,2,656,'#fff4bf','#c58b55','#ffeda5','#a56842','#ffde94');
  box(c,2,3,656,655,24,'#181933','#070d24',3.5);
  box(c,4,4,652,651,22,grad(c,0,660,'#29315b','#203f5b','#1e284a'),gold,2.6);
  box(c,8,8,644,644,18,null,'#91704d',1.4);
  box(c,20,20,620,620,11,'#375468',gold,2.5);
  box(c,23,23,614,614,9,null,'#1a273c',2.5);
  let seed=613;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let p=0;p<25;p++){
    const [x,y]=xy(p);
    c.save();c.translate(x,y);
    if(walls.includes(p))seal(c);
    else if(pair?.includes(p))pairTile(c);
    else{
      const light=p%2===0;
      const jade=c.createLinearGradient(-44,-60,31,54);
      const stops=light?['#f4f7dc','#d6ead7','#d5e9e2','#b4dad8']:['#d1eede','#b4dbce','#b4d5d8','#97c4cf'];
      stops.forEach((col,i)=>jade.addColorStop(i/3,col));
      box(c,-60,-60,120,120,7,light?'#80aab2':'#678faa','#263e52',1.5);
      box(c,-59,-59,118,114,6,jade,'#faffde',1.4);
      path(c,[-55,-55,50,-55,-50,-48,-56,48],'#ffffe977');
      path(c,[54,-50,56,50,-50,51,48,45],'#30737d23');
      c.save();
      c.beginPath();c.rect(-57,-57,114,110);c.clip();
      for(let i=0;i<7;i++){
        const v=-53+random()*114;
        c.beginPath();c.moveTo(-79,v);c.bezierCurveTo(-34,v-22,random()*66,v+random()*71-53,75,v-39);
        c.strokeStyle=i%2?'#fffddc20':'#5695b40d';c.lineWidth=random()*7+1;c.stroke()
      }
      for(let i=0;i<260;i++){
        c.fillStyle=random()<.5?'#fffbe666':'#236d7516';
        c.fillRect(random()*116-58,random()*112-57,random()*1.3+.4,random()*1.3+.4)
      }
      c.restore();
      c.translate(0,-2);
      for(let i=0;i<4;i++){
        curve(c,'M-51 -32 L-51 -50 L-33 -50 M-51 -39 Q-44 -40 -40 -50',null,'#467a8150',1.2);
        star(c,-46,-45,3.1,'#fffedf');
        c.rotate(pi/2)
      }
      // 中央は淡い花紋。移動先の光る星と区別する。
      c.save();c.rotate(random()*pi/4);
      for(let i=0;i<6;i++){
        curve(c,'M0 -2 Q-7 -9 0 -18 Q7 -9 0 -2Z','#4a949414','#437b862b',.9);
        c.rotate(tau/6)
      }
      c.restore()
    }
    c.restore()
  }
  for(let i=0;i<4;i++){
    c.save();c.translate(330,330);c.rotate(i*pi/2);c.translate(-330,-330);
    c.save();c.setLineDash([5,5]);path(c,[32,14,628,14],null,'#ffe399',1.6);c.restore();
    for(let j=1;j<5;j++){
      const x=25+j*122;
      c.save();c.translate(x,14);
      curve(c,'M-32 0 Q-16 0 0 -9 Q16 0 32 0 Q16 0 0 8 Q-16 0 -32 0Z','#22233e','#eab770',1.2);
      star(c,0,0,6,'#ffee9d');
      c.restore()
    }
    c.save();c.translate(330,13);
    curve(c,'M-56 1 Q-33 2 -21 -6 Q-21 -1 -14 0 L0 -10 L14 0 Q21 -1 21 -6 Q33 2 56 1 Q14 0 0 12 Q-14 0 -56 1Z','#263455',gold,1.4);
    gem(c,0,0,10,true);
    c.restore();
    for(let f=0;f<2;f++){
      c.save();
      if(f)c.transform(0,1,1,0,0,0);
      curve(c,'M5 23 Q6 4 22 4 C47 3 55 21 97 12 Q77 20 56 20 Q36 19 27 27 L17 17Z','#283057','#f2c27b',1.4);
      curve(c,'M10 24 Q21 0 49 15 Q32 6 31 24 Q34 18 43 17 Q28 23 27 33Z','#fcd78f','#845132',1);
      curve(c,'M35 13 Q45 9 58 15 Q43 18 35 13Z','#f8d083');
      c.restore()
    }
    circle(c,16.5,16.5,13,grad(c,3,27,'#fff3aa','#996137','#f6b65c'),'#40223c',2);
    circle(c,16.5,16.5,10,'#16254b','#ffedb3',1);
    gem(c,16.5,16.5,9.6,true);c.restore()
  }
  if(loan)embroidery(c,royal);
}
function arrow(c,x,y,d,len,color,width=6,cap=14,outline='#4e1821'){
  c.save();c.translate(x,y);c.rotate(d*pi/2);c.lineJoin='round';
  const w=width*.5;
  path(c,[-w,0,-w,cap-len,-cap*.79,cap-len,0,-len,cap*.79,cap-len,w,cap-len,w,0],color,outline,2.3,true);c.restore()
}
function badge(c,x,y,id,on){
  circle(c,x,y,14.3,on?'#06414b':'#221936','#322643',2.4);
  circle(c,x,y,13.2,null,on?'#94fff2':'#ffdc86',2.1);
  text(c,x,y+.9,id,'bold 19px Georgia',on?'#a1fff1':'#fff1c0')
}
function playerTag(c,x,y){
  box(c,x-19,y-11,40,22,7,'#04545b','#083447',3);
  box(c,x-19,y-11,40,22,7,null,'#adffeb',1.6);
  text(c,x+1,y+.5,"리라",'bold 14px "OPW Sans KR",sans-serif','#effffb')
}
function hpBar(c,x,y,u,hp){
  const left=x-8*u.max;
  box(c,left-3,y+37,16*u.max+6,16,6,'#311932','#140f30',3);
  box(c,left-3,y+37,16*u.max+6,16,6,null,'#ffdf93',1.7);
  for(let i=0;i<u.max;i++){
    const k=left+16*i+1;
    box(c,k,y+40,14,10,3,i<hp?'#f55260':'#534556',i<hp?'#ffbaa6':'#6c526a',1);
    if(i<hp)path(c,[k+3,y+42,k+9,y+42],null,'#fff5d4',1.5)
  }
}
function rest(c,x,y){
  c.save();c.translate(x+43,y-42);
  path(c,[-14,-15,14,-15,14,17,0,11,-14,17],'#176773','#37304d',4,true);
  path(c,[-14,-15,14,-15,14,17,0,11,-14,17],null,'#ffedb0',2,true);
  text(c,0,-1.5,"쉼",'900 18px "OPW Sans KR",sans-serif','#ffffdf');c.restore()
}
function lock(c,x,y){
  c.save();c.translate(x+43,y-43);
  circle(c,0,0,15,'#242044','#322647',2.7);
  circle(c,0,0,14.3,null,'#ffd883',1.7);
  box(c,-5.4,-10,10.8,13,5,null,'#ffe395',2.8);
  box(c,-8.4,-3,16.8,12.5,2.8,'#ffd47d');
  circle(c,0,2,2.3,'#35244d');
  path(c,[0,3,0,6],null,'#35244d',2.4);c.restore()
}
// 敵の足元だけに影が宿る。金の輪は選択、二重の帯は影を再び奪えない状態。
const flame=new Path2D('M-46 36 Q-58 29 -50 12 Q-50 23 -42 25 Q-48 13 -42 6 Q-44 21 -26 21 L-18 26 Q19 23 31 18 Q44 17 42 -3 Q50 6 48 18 Q56 12 53 5 Q64 31 45 39 Q34 56 -6 55 Q-40 55 -46 36Z');
const flares=new Path2D('M-48 23 Q-42 34 -29 29 Q-40 37 -48 23 M46 13 Q44 28 35 26 Q44 33 46 13 M49 26 Q56 20 54 15 Q54 21 49 26');
const gaze=new Path2D('M-14 -4 L-4 0 Q-5 5 -10 3 Q-14 1 -14 -4 M14 -4 L4 0 Q5 5 10 3 Q14 1 14 -4');
function shadow(c,t,selected,locked,fade){
  c.save();
  c.globalAlpha*=fade;
  c.translate(0,53);c.scale(1,.97+.04*Math.sin(2.3*t));c.translate(0,-53);
  c.fillStyle=selected?'#402353':'#291542';c.fill(flame);
  c.strokeStyle=selected?'#ffdb71':'#7d4597';c.lineWidth=2.1;c.stroke(flame);
  c.fillStyle='#a16fe0';c.fill(flares);
  ellipse(c,1,37,46,16,'#120b32');
  if(selected||locked){
    c.save();c.translate(0,35);
    for(let f of [-1,1]){
      c.rotate(f===-1?-.19:.38);
      ellipse(c,0,0,52,14,null,selected?'#ffe58a':'#a785cf',2.5)
    }
    c.restore()
  }
  c.translate(0,45);
  c.fillStyle=selected?'#fff399':'#ee83ff';c.fill(gaze);
  c.restore()
}
// リラには薄い接地の光だけを置き、敵の影と区別する。
function lightRing(c,t){
  ellipse(c,0,36,51,16,'#008e9799','#14727d',3);
  ellipse(c,0,36,49,15,null,'#aaffdc',2);
  ellipse(c,0,36,40,11,'#bcfff574','#e0ffff',1);
  for(let j=0;j<3;j++){
    const a=t*.7+j*tau/3;
    star(c,Math.cos(a)*49,36+Math.sin(a)*15,5,'#ffffc4')
  }
}
function stepMark(c,x,y){
  circle(c,x,y,15,'#07747e','#f5ffeb',2.5);
  circle(c,x,y,14.5,null,'#154963',1.8);
  star(c,x,y,10,'#b6ffed');star(c,x,y,5,'#fffdd7')
}
function direction(from,to){
  if(from%5===to%5)return to>from?2:0;
  return to>from?1:3
}
// 角から同時に飛ぶ四方跳ね。手前で二発が重ならないよう、外周側へ開く。
function alongRim(s,a){
  return s.loan&&a.kind==='crown'&&(a.from===0||a.from===4||a.from===20||a.from===24)
}
function route(c,s,a,hot,selected,t,lanes){
  const color=selected?'#62fff2':hot?'#ff6241':'#f74639',edge=selected?'#024d55':'#701934';
  if(R.isLeap(a.kind)){
    // 飛び越すマスには印を付けず、着地点だけに菱形を置く。
    const [x,y]=xy(a.from);
    c.save();c.lineCap='round';
    for(const q of a.cells){
      const [tx,ty]=xy(q),d=direction(a.from,q),dest=R.at(s,q);
      // 月兎と角冠が互いを狙うときは弧を上下（左右）に分ける。
      const counter=a.kind==='crown'&&dest?.kind==='jump'&&(lanes[a.from]&(1<<((d+2)%4)));
      const rim=alongRim(s,a);
      // リラの側では分身の肩が盤の内側に出る。縦の針をそのまま内側に逃がし、顔を避ける。
      const bx=dx[d]?0:rim&&a.actor?(x<110?-1:1):x>550||counter&&x>110?-1:1;
      const by=dy[d]?0:rim?(y<110?-1:1):y<110||counter&&y<550?1:-1;
      // 下から主を狙う印は体力の横へ。手前の封晶に着弾するように見せない。
      const beside=d===0&&dest&&R.isLord(dest),pad=dest?44:0;
      const ex=beside?tx+bx*42:tx-dx[d]*pad,ey=beside?ty+25:ty-dy[d]*pad;
      c.beginPath();c.moveTo(x+dx[d]*40+bx*32,y+dy[d]*40+by*32);
      c.quadraticCurveTo((x+tx)/2+bx*93,(y+ty)/2+by*93,ex,ey);
      c.setLineDash([6,10]);paint(c,null,edge,7);paint(c,null,color,3.8);c.setLineDash([]);
      const r=(selected||hot?14:11)+(hot?Math.sin(t*6)*2:0);
      path(c,[ex,ey-r,ex+r,ey,ex,ey+r,ex-r,ey],edge,color,3,true);
      star(c,ex,ey,r*.68,color)
    }
    c.restore();return
  }
  for(const q of a.cells){
    const [tx,ty]=xy(q);
    const d=direction(a.from,q);
    // 下向きの始点を少し離し、影の目や影の主の体力を隠さない。
    const inset=d===2&&q===a.from+5?10:0;
    const x0=tx-78*dx[d],y0=ty-78*dy[d]+inset;
    const dest=R.at(s,q);
    const crossed=lanes[q]&(1<<((d+1)%4));
    const len=(dest?(d===0&&dest.id?(R.isLord(dest)?23:28):42):crossed?50:76)-inset;
    c.save();
    const margin=selected?16:12;
    c.translate(-dy[d]*margin,dx[d]*margin);
    c.globalAlpha=selected||hot ? .99 : .89;
    if(!dest){
      const last=q===a.cells.at(-1)||a.kind==='king'||a.kind==='push';
      const end=last?(crossed?-28:-2):45;
      path(c,[x0,y0,tx+dx[d]*end,ty+dy[d]*end],null,edge,5);
      path(c,[x0,y0,tx+dx[d]*end,ty+dy[d]*end],null,color,3);
    }
    arrow(c,x0,y0,d,len+(hot?Math.sin(t*6)*3:0),color,selected||hot?9:6,hot||selected?19:15,edge);
    c.restore()
  }
}
function halo(c,p,color,edge,weight=4){
  const [x,y]=xy(p);
  box(c,x-57,y-58,114,111,5,color,edge,weight)
}
function draw(board,vm,t){
  const {s,select,hover,hot,actions,aim,active,progress,off,steal}=vm;
  const base=tiles(s.walls,s.pair,s.loan,s.units.at(-1).skin==='moon');
  const c=Surfaces.context(board);c.save();c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,660,660);
  c.lineJoin='round';c.drawImage(base,0,0,660,660);
  const opening=vm.visit?ease((vm.visit.p-.75)/.16):1;
  if(opening<1)for(const q of s.pair){
    c.save();c.translate(...xy(q));pairTile(c,opening);c.restore()
  }

  const lines=[];
  const future=aim?R.preview(s,aim):s;
  const guides=vm.visit?ease((vm.visit.p-.87)/.13):1;
  if(!active&&!steal&&guides){
    c.save();c.globalAlpha*=guides;
    for(const u of future.units.slice(1)){
      if(!u.hp||u.id===select||u.id===off||future.out)continue;
      const a=R.forecast(future,u.id);lines.push(a);
      for(const q of a.cells)halo(c,q,u.id===hot?'#f537445b':'#ff553329',u.id===hot?'#ba293e':'#be392a58',2);
    }
    for(const a of actions)for(const p of a.cells){
      if(select>0)halo(c,p,'#28f0d570','#087776',3);
      else if(a!==aim){
        let [x,y]=xy(p);
        if(s.pair?.includes(p)||lines.some(a=>a.cells.includes(p)||a.other===p)){x+=33;y+=33}
        stepMark(c,x,y)
      }
    }
    if(aim)for(const q of aim.cells)halo(c,q,'#42ffcb63','#047175',4)
    c.restore()
  }else if(active)for(const q of active.cells)halo(c,q,active.actor?'#ff4f3761':'#45ffe963',active.actor?'#c73829':'#13858a');
  const cat=s.units[0];
  if(!active&&!steal)halo(c,cat.p,'#19e1ce42','#00868a',3.6);
  if(active&&active.actor===0)halo(c,cat.p,'#ffaa4424','#e8a156',3.6);
  if(active?.kind==='swap'&&active.hits.length&&vm.motion.move>0)Strikes.trails(c,active,vm.motion);
  function markCat(x,y){
    const dest=future.units[0].p;
    const above=lines.some(a=>a.cells.includes(dest)&&a.from<dest&&a.from%5===dest%5);
    // 鏡で入れ替わるときは移動先に元の敵の番号が残る。
    const swapped=dest!==cat.p&&aim?.kind==='swap';
    playerTag(c,swapped&&!above?x:x-35,y+(above?44:-45))
  }
  const m=vm.motion,cast=active?.source>0;
  const [cx,cy]=xy(cat.p);
  const source=(select||steal)&&R.provider(s,select||steal);
  // 左端では角冠の分身が右へ現れる。針で顔を隠さないようリラは左を向く。
  const faceOf=a=>a?.d===3||a?.kind==='jump'&&a.d%2===0&&a.from%5===4||
    (a?.kind==='crown'||s.units[a?.source]?.skin==='mio')&&a.from%5===0?-1:1;
  const facing=faceOf(aim??vm.spell??(cast?active:null));
  const origin=source?.loan?Weave.edge(cx,cy):source&&xy(source.p);
  let needle;
  // 照準中の糸は駒と矢印より奥。確定した瞬間から、足元を滑る影に視線を渡す。
  if(select)Weave.link(c,cx,cy,...origin,t,aim,facing,source.loan);
  if(source?.loan)Weave.knotMark(c,vm,...origin,t);
  const poses=Weave.poses(vm);
  if(vm.visit?.id==='N24')poses.lila={ready:ease(vm.visit.p/.16)*(1-ease((vm.visit.p-.78)/.22))};
  const place=active?new Array(s.units.length):null;
  let health;
  function drawUnit(u){
    if(!u.hp)return;
    const me=!u.id,sel=!me&&(u.id===select||u.id===off),hi=(!me&&hot===u.id)||u.id===active?.actor;
    let [x,y]=xy(u.p),power=0,hit=0,opacity=1;
    if(sel||hi&&!me){
      halo(c,u.p,sel?'#1e546f93':'#fff38d47',sel?'#5c3652':'#e8a156',5);
      halo(c,u.p,null,sel?'#ffe17c':'#fff2bc',2.7)
    }
    const pose=me?poses.lila:hi&&active?poses.enemy:u.id===steal?poses.tug:null;
    if(active){
      const dest=active.after.units[u.id];
      if(hi&&active.kind!=='cat'){
        power=pose.drive;
        if(active.d!==4){
          const reach=active.kind==='gun'?-6:active.kind==='push'?10:5;
          const thrust=power*reach-pose.wind*4;
          x+=dx[active.d]*thrust;y+=dy[active.d]*thrust
        }
      }
      if(dest.p!==u.p){
        const k=m.move,[tx,ty]=xy(dest.p);
        if(active.kind==='swap'){
          [x,y]=exchange(x,y,tx,ty,active.d,k,hi);
          opacity=1-.34*Math.sin(k*pi)
        }else{
          x=mix(x,tx,k);y=mix(y,ty,k);
          if(active.kind!=='hook')y-=Math.sin(k*pi)*12
        }
      }
      if(dest.hp<u.hp&&m.ms>=m.impact){
        const recoil=Math.max(0,1-(m.ms-m.impact)/148);
        hit=recoil*recoil;
        if(active.hits.some(h=>h.id===u.id&&h.via))y-=hit*5;
        else{
          const d=direction(active.from,u.p);
          x+=dx[d]*hit*8;y+=dy[d]*hit*8
        }
        if(!dest.hp){
          // リラは解放される影ではない。敗北の直前までその場で膝をつく。
          if(me){y+=m.release*10;opacity*=1-.44*m.release}
          else opacity*=1-m.release
        }
      }
      place[u.id]=[x,y]
    }
    c.save();c.translate(x,y);c.globalAlpha=opacity;
    if(aim&&future.units[u.id].p!==u.p)c.globalAlpha=aim.kind==='swap' ? .14 : .32;
    if(me){
      if(!cast||poses.fall>0){
        c.save();if(cast)c.globalAlpha*=poses.fall;lightRing(c,t);c.restore()
      }
    }
    else{
      const fade=steal===u.id?1-ease((progress-.06)/.34):off===u.id?0:1;
      if(fade>0)shadow(c,t+u.id,sel,!active&&!steal&&u.id===s.stolen,fade);
      if(fade<1)ellipse(c,0,37,38,9,'#394c5d44')
    }
    const face=me?facing:hi&&active?faceOf(active):((R.bearing(s,u)===3||R.bearing(s,u)!==1&&u.p%5>cat.p%5)?-1:1);
    const tuck=me&&cast?poses.rise:0;
    const size=(me||R.isLord(u)?106:99)+(hi&&!active?5:0)-tuck*12;
    const point=Actors.draw(c,u.skin||u.kind,0,me?-6+8*tuck:-7,size,t+u.id*.42,{
      face,hit,power,skill:R.skill(s,u),pose:pose||undefined,bow:active&&!active.after.units[u.id].hp?m.release:0
    });
    if(me)needle=point;
    else if(hi&&active?.kind==='crown')vm.antlers=point;
    c.restore()
  }
  // 分身は発動前のマスから立ち上がる。リラが鏡を抜けても起点は移さない。
  for(let i=1;i<s.units.length;i++)drawUnit(s.units[i]);
  if(cast)Weave.echo(c,vm,cx,cy,poses,facing);
  drawUnit(cat);
  if(cast&&active.kind==='jump')vm.needle=needle;
  if(select||cast)Weave.knot(c,vm,needle,poses,t,cx,cy,facing,origin);
  if(!active&&guides){
    c.save();c.globalAlpha*=guides;
    // 射線を進行方向の右へずらしたので、時計回り90度の射線だけが矢じりの手前を横切る。
    // 位置を動かす技を狙うときは、通常の射線に代えて後段で移動矢印を描く。
    const targets=select?actions.filter(a=>a!==aim||!a.hits.some(h=>h.to!==h.p&&future.units[h.id].hp)):[];
    const lanes=new Uint8Array(25);
    for(const a of [...lines,...targets]){
      for(const q of a.cells)lanes[q]|=1<<direction(a.from,q)
    }
    if(s.pair){
      for(const a of lines)if(a.other!=null)resonance(c,a.other,true,t,a.actor===hot);
      for(const a of actions)if(a.other!=null&&(!aim||a===aim))resonance(c,a.other,false,t,a===aim)
    }
    for(const a of lines)if(a.actor!==hot)route(c,future,a,false,false,t,lanes);
    for(const a of lines)if(a.actor===hot)route(c,future,a,true,false,t,lanes);
    for(const a of targets)route(c,s,a,aim===a,true,t,lanes)
    c.restore()
  }
  for(const u of s.units){
    if(!u.hp)continue;
    if(active&&!active.after.units[u.id].hp&&m.ms>=m.impact)continue;
    const [x,y]=active?place[u.id]:xy(u.p);
    if(!u.id){
      if(!cast&&!steal&&future.units[0].p===u.p)markCat(x,y);
      continue
    }
    // 隣同士の鏡渡りで、相手の顔に重なる札だけをすれ違う間薄くする。
    const swapId=active?.kind==='swap'?active.hits[0]?.id:undefined;
    const peer=swapId!=null&&m.move>0&&m.move<1&&
      (u.id===swapId?place[active.actor]:u.id===active.actor?place[swapId]:null);
    if(peer){
      c.save();
      c.globalAlpha=ease((Math.hypot(x-44-peer[0],y-33-peer[1])-28)/40)
    }
    // 右端の上向きの針と角冠の光に重なる番号札は、残光の手前に描く。
    if(active?.actor===u.id&&(active.kind==='crown'||active.kind==='jump'&&active.d===0&&active.from%5===4)){
      vm.jumpBadge={x:x-44,y:y-45,id:u.id}
    }else badge(c,x-44,y-45,u.id,u.id===select||hot===u.id);
    if(peer)c.restore();
    if(R.isLord(u)&&future.units[u.id].p===u.p){
      const hp=active&&m.ms>=m.impact?active.after.units[u.id].hp:u.hp;
      if(active&&active.kind!=='cat')health={x,y,u,hp};
      else hpBar(c,x,y,u,hp)
    }
    if(u.id===select||u.id===off){
      c.save();
      if(peer)c.globalAlpha=ease((Math.hypot(x+43-peer[0],y-30-peer[1])-28)/40);
      if(active?.kind==='crown')vm.restBadge={x,y};
      else rest(c,x,y);
      c.restore()
    }
    else if(u.id===s.stolen&&!active&&!steal)lock(c,x,y)
  }
  if(steal)Weave.gather(c,vm,...origin,cx,cy,needle,facing,source.loan);
  if(!active&&aim){
    // 投影は一手後の移動先だけ。元の駒と番号は選択のため残す。
    for(const v of future.units){
      if(!v.hp||v.p===s.units[v.id].p)continue;
      const [x,y]=xy(v.p);
      circle(c,x,y,36,'#133549b5','#cdffec',2);
      Actors.draw(c,v.skin||v.kind,x,y,70,t,{idle:false,skill:R.skill(future,v)});
      if(!v.id)markCat(x,y);
    }
    for(const h of aim.hits) {
      const [x,y]=xy(h.p),[tx,ty]=xy(h.to);
      if(h.to!==h.p&&s.units[h.id].hp>h.damage){
        if(aim.kind!=='swap')box(c,tx-56,ty-57,112,109,4,null,'#015654',3);
        const d=direction(h.p,h.to);
        const len=Math.abs(tx-x)+Math.abs(ty-y);
        // 移動方向はマスの端に寄せ、中央の赤い射線を残す。
        const offset=aim.kind==='swap'?34:20;
        c.save();c.translate(-dy[d]*offset,dx[d]*offset);
        arrow(c,x+dx[d]*30,y+dy[d]*30,d,len-59,'#adfff8',7,16,'#074b50');
        c.restore();
        if(aim.kind==='swap'){
          c.save();c.translate(dy[d]*offset,-dx[d]*offset);
          arrow(c,tx-dx[d]*30,ty-dy[d]*30,(d+2)%4,len-59,'#adfff8',7,16,'#074b50');c.restore()
        }
      }
      if(h.damage){
        const corner=h.id===s.stolen||h.id===select?0:32;
        text(c,x+corner,y-37,'−1','bold 26px Georgia','#fff9cf','#81222b',5)
      }
    }
    if(aim.cells.includes(hover)){
      const [x,y]=xy(hover);
      box(c,x-56,y-57,112,110,6,null,'#fffcd0',3)
    }
  }
  // 交換・押し出し先の投影と移動矢印の上に、床を示す小さな花を一度だけ置く。
  if(vm.visit)Blessing.draw(c,vm,needle);
  if(!active&&s.pair)for(const q of s.pair){
    if(R.at(future,q)||R.at(s,q)){
      const size=vm.visit?1+(.55+.5*opening)*(1-ease((vm.visit.p-.85)/.15)):1;
      pairBadge(c,q,opening,size)
    }
  }
  c.restore();
  return health
}
// 演出終了時の一度だけ消去。待機中は透明な面を繰り返し描き直さない。
let dirty=false;
function clearEffects(canvas){
 if(!dirty)return;
 Surfaces.context(canvas).clearRect(0,0,canvas.width,canvas.height);
 dirty=false
}
function effects(canvas,vm,t,health){
 clearEffects(canvas);
 if(!vm.active||vm.active.kind==='cat')return;
 const c=Surfaces.context(canvas);
 dirty=true;
 c.save();c.setTransform(2,0,0,2,90,90);c.lineJoin='round';c.lineCap='round';
 Strikes.draw(c,vm);
 if(vm.restBadge)rest(c,vm.restBadge.x,vm.restBadge.y);
 if(vm.jumpBadge){
   const {x,y,id}=vm.jumpBadge;badge(c,x,y,id,false)
 }
 // 射線が下から来ても主の残り体力が読めるよう、同じ座標で最後に載せる。
 if(health)hpBar(c,health.x,health.y,health.u,health.hp);
 c.restore()
}
return {draw,effects,clearEffects,dial,xy,exchange,ease,pairIcon,alongRim,dropTiles:floor.drop};
})();
