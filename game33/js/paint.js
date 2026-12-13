// 盤上の光、紋章と役者。UIと盤面は同じ座標系・同じ紋章を共有する。
(() => {
  'use strict';
  const {PI,cos,sin,min,max,hypot,pow}=Math, tau=2*PI;
  const {spells}=Starlit;
  const shapes=[
    'M0 -17 C-3 -10 -12 -2 -12 4 A12 12 0 0 0 12 4 C12 -2 4 -10 0 -17 M-8 2 Q-9 10 -2 12 Q-6 7 -8 2',
    'M2 -16 L-13 3 -3 3 -7 17 14 -5 3 -5 10 -16Z',
    'M-10 -6 Q-10 -1 -6 -1 Q-2 -7 -5 -17 Q5 -13 5 -5 L9 -9 C18 5 11 13 3 16 C9 8 1 6 2 1 Q-8 10 -3 16 Q-18 12 -10 -6',
    'M0 -17 L15 -3 9 0 0 -8 -9 0 -15 -3Z M0 -3 L13 8 8 11 0 6 -8 11 -13 8Z M0 10 L4 14 0 18 -4 14Z',
    'M0 -14 A14 14 0 1 0 14 0 L9 0 A9 9 0 1 1 0 -9 L0 -5 9 -11 0 -18Z M-1 -5 L4 0 -1 5 -6 0Z M11 -12 L13 -8 17 -6 13 -5 11 -1 10 -5 6 -6 10 -8Z',
    'M3 -16 A16 16 0 1 0 16 5 A14 14 0 0 1 3 -16 M9 -13 L11 -8 16 -6 11 -4 9 1 7 -4 2 -6 7 -8Z',
    'M0 -18 L4 -6 12 -12 7 -4 18 0 7 4 12 12 4 6 0 18 -4 6 -12 12 -7 4 -18 0 -7 -4 -12 -12 -4 -6Z'
  ];
  const glyphs=shapes.map(s=>new Path2D(s));
  const rune=id=>'<svg viewBox="-20 -20 40 40" fill="currentColor" fill-rule="evenodd"><path d="'+shapes[id]+'"/></svg>';
  const parts=[],plates=new Map(),lightCache=new Map();
  const main=document.querySelector('#field');
  let c=main.getContext('2d'),clock=0;
  const clamp=(x,l=0,h=1)=>min(h,max(l,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const interp=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
  const ease=x=>x*x*(3-2*x);
  const rand=x=>Math.abs(sin(x*722.91+61)*1783)%1;
  const make=(w,h=w)=>{const t=document.createElement('canvas');t.width=w;t.height=h;return t};
  function arc(r,col,width=1,a=0,b=tau){
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.arc(0,0,r,a,b);c.stroke();
  }
  function segment(x,y,X,Y,color,w){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function light(x,y,r,col,alpha=.8,ry=r){
    if(r<=0||ry<=0||alpha<=0)return;
    if(!lightCache.has(col)){
      const g=make(96),p=g.getContext('2d'),s=p.createRadialGradient(48,48,0,48,48,48);
      s.addColorStop(0,col);s.addColorStop(.35,col+'84');s.addColorStop(1,col+'00');p.fillStyle=s;p.fillRect(0,0,96,96);
      lightCache.set(col,g);
    }
    c.save();c.globalAlpha*=alpha;c.globalCompositeOperation='lighter';
    c.drawImage(lightCache.get(col),x-r,y-ry,r*2,ry*2);c.restore();
  }
  function star(x,y,size,col='#fff3c1',ratio=1){
    c.save();c.translate(x,y);c.scale(size,size*ratio);c.fillStyle=col;
    c.beginPath();c.moveTo(0,-1);for(let i=0;i<4;i++){c.quadraticCurveTo(.08,-.08,1,0);c.rotate(PI/2)}c.fill();c.restore();
  }
  function label(text,x,y,size,col='#fff3cb',face='"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR","NanumGothic","Noto Sans JP",sans-serif',border=5) {
    c.save();c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px '+face;c.lineJoin='round';
    c.strokeStyle='#04132be0';c.lineWidth=border;c.strokeText(text,x,y);
    c.fillStyle=col;c.fillText(text,x,y);c.restore();
  }
  async function init(){
    for(let id=0;id<6;id++)parts.push(Guardians.make(id));
    parts.push(Travelers.prepare());
    for(let i=0;i<6;i++)plate(i);
  }
  function plate(id){
    const old=c,p=make(256);c=p.getContext('2d');c.scale(2,2);c.translate(64,64);
    const tint=spells[id].color;
    light(0,0,60,tint,.4);
    const s=c.createRadialGradient(-7,-12,2,0,0,37);
    s.addColorStop(0,'#28557b');s.addColorStop(.65,'#07162d');s.addColorStop(1,'#13284b');
    c.fillStyle=s;c.beginPath();c.arc(0,0,36,0,tau);c.fill();
    arc(36,'#04132b',5);arc(36,tint,1.7);arc(31,tint+'9a',1);arc(28,tint+'67',.8);
    for(let j=0;j<8;j++){
      c.rotate(PI/4);arc(39,'#efda9d',1,.13,.65);
      segment(0,30,0,36,tint,1.3);
      star(0,39,j%2?3:5,'#fff2c2',1.35);
      for(let k=1;k<=5;k++){
        c.rotate(PI/24);segment(0,33,0,34.5,tint,1);
      }
      c.rotate(-5*PI/24);
    }
    c.shadowBlur=17;c.shadowColor=tint;c.fillStyle=tint;c.scale(1.29,1.29);
    c.fill(glyphs[id],'evenodd');c.lineWidth=.7;c.strokeStyle='#fffade';c.stroke(glyphs[id]);
    c.shadowBlur=0;
    plates.set(id,p);c=old;
  }
  function sprite(id,x,y,w,flip=false,flash=0){
    const p=parts[id],h=p.height*w/p.width;
    c.save();c.imageSmoothingQuality="high";c.translate(x,y);if(flip)c.scale(-1,1);
    if(flash>.01)c.filter='brightness('+(1+flash*.63)+')';
    c.drawImage(p,-w/2,-h/2,w,h);c.restore();
  }
  function sigil(x,y,r,col,squash=1,spin=1){
    c.save();c.translate(x,y);c.scale(1,squash);c.rotate(clock*.26*spin);
    arc(r,col,2);arc(r*.9,col,1.4);arc(r*.66,col,.7);
    for(let j=0;j<12;j++){
      c.rotate(PI/6);segment(0,r*.89,0,r,col,1.3);
      if(j%2===0){
        segment(0,r*.9,r*.78,-r*.45,col,.9);
        star(0,r,r*.095,col);
      }
      arc(r*1.08,col,1,.1,.39);
    }
    c.restore();
  }
  function altar(n,isGoal,taken){
    c.save();c.translate(n.x,n.y);
    const tint=isGoal?'#ffd575':'#8afaff';
    light(0,0,116,tint,.5,32);
    c.fillStyle='#09172e';c.beginPath();c.ellipse(0,4,72,24,0,0,tau);c.fill();
    sigil(0,0,73,tint,.34,isGoal?1:-1);
    light(0,-24,61,tint,.34,56);
    if(isGoal&&!taken){
      const y=-60+sin(clock*2)*5;
      light(0,y,100,'#ffa52b',.7);
      sigil(0,y,50,'#ffdb91b5');
      c.save();c.translate(0,y);c.scale(2.17,2.53);
      c.fillStyle='#ffa72b';c.fill(glyphs[6]);c.lineWidth=1.05;c.strokeStyle='#fff1ac';c.stroke(glyphs[6]);
      c.scale(.74,.74);c.fillStyle='#ffe67d';c.fill(glyphs[6]);c.restore();
      star(0,y,29,'#fffdf3',1.24);light(0,y,30,'#ffde75',.65);
    }
    label(isGoal?"별의 보물":"입구",0,47,20,tint);
    c.restore();
  }
  function background(s){
    const home=s.mode==='title'||s.mode==='ending';
    if(!home){
      const g=c.createLinearGradient(0,120,0,605);g.addColorStop(0,'#030d2700');g.addColorStop(.4,'#020b2438');g.addColorStop(1,'#01122d3d');
      c.fillStyle=g;c.fillRect(0,0,1440,660);
    }
    for(let i=1;i<112;i++){
      const x=rand(i)*1440+12*sin(clock*.45+i),y=home?rand(i+7)*455:640-(rand(i+4)*550+clock*(6+rand(i+5)*12))%544;
      const r=rand(i+16)*(.56+.44*sin(clock*1.6+i*1.3)),col=i%3===1?'#a4faff':'#ffde8c';
      if(i%5===0)star(x,y,r*5,col,1.6);
      light(x,y,1+r*4,col,.23+.73*r);
    }
    if(home){
      const t=(clock+1)%7;
      if(t<1.2){
        c.save();c.globalAlpha=sin(t*PI/1.2);const x=972-t*535,y=18+t*253;
        const g=c.createLinearGradient(x,y,x+166,y-78);g.addColorStop(0,'#fff1c9');g.addColorStop(1,'#ffc88f00');
        segment(x,y,x+166,y-78,g,1.8);star(x,y,7);light(x,y,19,'#ffdb92');c.restore();
      }
    }
  }
  const bursts=[];
  function burst(n,col,count=12,r=45){
    for(let i=0;i<count;i++){
      const a=Math.random()*tau,d=r*(.5+Math.random()*.6);
      bursts.push({x:n.x,y:n.y,dx:cos(a)*d,dy:sin(a)*d,color:col,start:clock,life:.32+Math.random()*.55,size:Math.random()*6+3});
    }
  }
  function sparkles(){
    for(let i=bursts.length-1;i>=0;i--){
      const p=bursts[i],t=(clock-p.start)/p.life;
      if(t>=1){bursts.splice(i,1);continue}
      const d=1-pow(1-t,3),x=p.x+p.dx*d,y=p.y+p.dy*d+t*t*19;
      light(x,y,p.size*2,p.color,1-t);star(x,y,p.size*(1-t),'#fffada',1.3);
    }
  }
  function pathLine(a,b,tint,active=false){
    const p=interp(a,b,.5);
    if(active) {
      segment(a.x,a.y,b.x,b.y,'#ff951d39',16);segment(a.x,a.y,b.x,b.y,'#ffb8448f',8);
      segment(a.x,a.y,b.x,b.y,tint,4.5);segment(a.x,a.y,b.x,b.y,'#fffce7',1.8);
      const pt=interp(a,b,(clock*1.18)%1);star(pt.x,pt.y,6);light(pt.x,pt.y,18,tint);
      c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
      c.lineCap='round';c.lineJoin='round';c.strokeStyle='#ffe4a0';c.lineWidth=4;
      c.beginPath();c.moveTo(-3,-7);c.lineTo(5,0);c.lineTo(-3,7);c.stroke();c.restore();
    }else{
      segment(a.x,a.y,b.x,b.y,'#02092088',6);segment(a.x,a.y,b.x,b.y,tint,2.2);
      star(p.x,p.y,4,tint);
    }
  }
  function dungeon(s,dt){
    const {stage,map,path,ink,battle,hover}=s,b=battle,plan=!b;
    const {nodes,start,goal}=map;
    const last=nodes[path.at(-1)],big=stage.index%5===4;
    const elapsed=b?.elapsed||0,beat=b?.t||0,ev=b?.ev;
    const dissolved=b?.defeated!=null?clamp((clock-b.defeated)/.56):0;
    if(stage.index===14){
      c.save();c.translate(721,159);
      const sun='#ffc265';
      light(0,0,156,sun,.37);
      c.fillStyle='#0c072dd9';c.beginPath();c.arc(0,0,58,0,tau);c.fill();
      arc(58,sun,2.4);arc(60,'#ffe59c5b',6);
      c.rotate(clock*.083);
      for(let i=0;i<60;i++){
        c.rotate(tau/60);segment(0,66,0,i%5?69:83,'#ffd79e91',1.5);
      }
      star(58,0,17,'#fff7b7');light(58,0,46,sun);
      c.restore();
    }
    const flash=b?.impact||0;
    if(b){
      c.fillStyle='rgba(4,4,34,'+(.36*clamp(elapsed*2))+')';c.fillRect(0,0,1440,810);
      c.translate(sin(clock*107)*flash*6,cos(clock*82)*flash*5);
    }
    c.save();
    if(b)c.globalAlpha=.24;
    for(const [a,d] of map.edges){
      const hot=(a===last.k||d===last.k)&&last!==goal;
      pathLine(nodes[a],nodes[d],hot?'#ffe2a8':'#9edff0ae');
    }
    c.restore();
    const count=b?max(0,path.length-1-max(b.step,0)):path.length-1;
    for(let i=1;i<=count;i++){
      let a=nodes[path[i-1]],d=nodes[path[i]];
      if(b){[a,d]=[d,a];if(i===count&&b.step>=0)a=interp(a,d,clamp(beat*2.8))}
      pathLine(a,d,'#ffd676',true);
    }
    if(plan&&s.drag&&last!==goal){
      const p=s.pointer;segment(last.x,last.y,p.x,p.y,'#ffe09b72',4);light(p.x,p.y,12,'#fff497');
    }
    altar(start,false,false);altar(goal,true,!!b);
    const radius=stage.index<2?1.11:stage.index>11?.86:1;
    for(const n of nodes){
      if(n.id<0)continue;
      const ind=path.indexOf(n.k),selected=ind>=0&&ind<=count;
      const can=plan&&last!==goal&&last.links.includes(n.k)&&path.length<=stage.limit;
      const over=plan&&hover===n.k,now=ev?.k===n.k;
      const id=ink?.k===n.k?ink.id:n.id,col=spells[id].color;
      c.save();c.translate(n.x,n.y);const z=radius*(over?1.13:now?1.17:1);c.scale(z,z);
      if(b&&!selected&&!now)c.globalAlpha=.26;
      if(selected||can||now){
        const f=.5+sin(clock*3+n.k)*.12;
        light(0,0,72,selected?'#ffb74e':col,f);
        arc(44,selected?'#ffd878':'#ffedbaae',selected?2.8:1.6);
        c.save();c.rotate(clock*1.24);
        for(let i=0;i<4;i++){
          c.rotate(PI*.5);arc(47,'#ffe7a7',2,.15,.58);star(0,46,5);
        }
        c.restore();
      }
      c.drawImage(plates.get(id),-64,-64,128,128);
      if(n.k===stage.shard){
        light(33,-32,22,'#ffcb54');c.save();c.translate(33,-32);
        c.fillStyle='#ffe294';c.strokeStyle='#51350e';c.lineWidth=3;
        c.scale(.93,.93);c.stroke(glyphs[6]);c.fill(glyphs[6]);star(0,0,10,'white');c.restore();
      }
      if(ink?.k===n.k)label('✎',-33,-27,23,'#fbe1a4');
      if(selected&&plan){
        c.save();c.translate(30,30);c.fillStyle='#ffe295';c.beginPath();c.arc(0,0,13,0,tau);c.fill();arc(13,'#56441d',1.5);
        label(s.score.events.find(e=>e.k===n.k).order,0,1,17,'#142139','Georgia',0.01);c.restore();
      }
      c.restore();
    }
    const base={x:1260,y:224+sin(clock*1.6)*7};
    const dest=b?.to||last;
    if(!s.person)s.person={...start};
    s.person=b?interp(b.from||goal,dest,ease(clamp(beat*3))):interp(s.person,dest,1-Math.exp(-dt*17));
    const hero=s.person;
    let enemy=base;
    if(b?.step>=0){
      const tx=max(dest.x+183,b.from.x+24),ty=clamp(dest.y-102,211,505);
      const next={x:clamp(tx,315,1298),y:ty};
      enemy=interp(b.enemy||base,next,1-Math.exp(-dt*12*b.speed));
      b.enemy=enemy;
    }
    if(b?.step===-1){
      const t=clamp(elapsed/1.25);light(goal.x,goal.y-58,420*t,'#ffe7a9',(1-t)*1.3);
      sigil(goal.x,goal.y-55,55+200*t,'#ffdd8c'+Math.round((1-t)*255).toString(16).padStart(2,'0'),1,6);
    }
    let retreat=clamp((b?.finish||0)*1.3);
    if(b?.finish&&b.won)c.globalAlpha=1-retreat;
    const aura=['#33efff','#ff6431','#ee96ff'][stage.chapter];
    light(enemy.x,enemy.y,158,aura,b?.step>=0?.52:.28);
    if(big||b)sigil(enemy.x,enemy.y,112+sin(clock*3)*4,aura+'91',1,-1);
    c.save();c.globalAlpha*=1-dissolved;
    sprite(stage.beast,enemy.x+flash*28,enemy.y-flash*12,(big?259:221)*(1+.018*sin(clock*2))*(b?.step===-1?1+.09*sin(elapsed*3):1),false,flash+retreat);
    c.restore();
    if(dissolved){
      light(enemy.x,enemy.y,103,'#ffab39',dissolved);
      star(enemy.x,enemy.y,44*dissolved,'#fff3b6',1.2);
      c.save();c.translate(enemy.x,enemy.y);c.rotate(PI/4);star(0,0,29*dissolved,'#fff9cc');c.restore();
    }
    c.globalAlpha=1;
    const moving=plan&&last!==start;
    const hw=b?113:last===goal?99:moving?78:147;
    const hy=hero.y-hw*.51-(moving||b?22:2)+sin(clock*3)*4;
    const hx=hero.x-(plan&&last===goal?66:0);
    light(hx,hy,hw*.78,'#77eaff',.23);
    sprite(6,hx,hy,hw,!!b);
    if(b){
      light(hero.x-34,hy-43,40,'#ffbb47');star(hero.x-34,hy-43,13,'#ffe694',1.3);
    }
    if(ev&&b.step>=0){
      Sorcery.draw(c,ev,beat,dest,enemy,clock);
      if(beat>=.52&&ev.id!==3){
        const a=clamp((beat-.48)/.18);
        const color=ev.combo||ev.repeat?'#ffe379':'#fffbf0';
        const x=min(1305,enemy.x+55),y=max(152,enemy.y-62-a*22);
        if(ev.combo||ev.repeat)label(ev.combo||(ev.element<0?"빗나감":"메아리"),x,y-47,22,color);
        label(ev.power||"무효",x,y,(ev.power>=60?65:51)+13*sin(a*PI),color,'Georgia,"Noto Serif KR","Nanum Myeongjo","NanumGothic","Noto Serif JP",serif',8);
        if(ev.meteor&&beat>.73)label("별비 +"+ev.meteor,x-20,y+58,29,'#ffe8a6');
      }
    }
    if(s.mode==='battle'&&b?.finish&&b.bonus)label("잔광 +"+b.bonus,hero.x+82,hero.y-165,29,'#ffdc75');
    if(b?.step===-1)label("수호자가 깨어난다",720,325,48,'#ffebba','"Noto Serif KR","Nanum Myeongjo","NanumGothic","Noto Serif JP",serif',9);
    if(s.mode==='battle'&&b?.finish)label(b.won?"별을 데리고 돌아가요":"아직 "+(stage.hp-s.score.total)+" 부족해요",720,334,42,'#fff2ce','"Noto Serif KR","Nanum Myeongjo","NanumGothic","Noto Serif JP",serif');
  }
  function render(s,t,dt){
    clock=t;c.clearRect(0,0,1440,810);c.save();Scenery.live(c,clock);background(s);
    if(s.mode!=='title'&&s.mode!=='ending')dungeon(s,dt);
    sparkles();c.restore();
  }
  window.Paint={init,render,rune,burst};
})();
