(() => {
'use strict';
const {c,tau,sin,cos,ivory,gold,mint,night,poly,path,ell,circle,box,place,end,gradient,glow,star,ray,diamond,rim,glyph,serif,latin,sans,label,shade}=Ink;
const {color,clamp,reactions}=Weave;
function dust(r,k,n,col,seed){
  for(let j=0;j<n;j++){
    const a=j*2.399+seed,v=(sin(721*j+seed)+2)*.38,d=r*(.2+Math.sqrt(k)*v);
    const x=cos(a)*d,y=sin(a)*d+36*k*k;
    if(j%4===0)star(x,y,9*(1-k),ivory,a);
    else poly([x,y,x+cos(a)*r*.14*(1-k),y+sin(a)*r*.14*(1-k)],null,col,1.1+v);
  }
}
function effect(e){
  const {type,x,y,col,t,d,r,seed}=e,k=t/d,z=1-k,v=1-z**3;
  place(x,y);
  c.globalAlpha*=Math.min(1,z*2);
  if(type==='spirit'){
    const size=(.62+.36*v)*Math.min(1,k*7);
    glow(0,0,246,col,.42);
    c.globalAlpha*=.84;
    place(0,-26*k,size,size);
    Beasts.beast(e.k,t,true);end();
    dust(162,k,46,col,e.seed);
    shade('#061429',7,3);
    label(Weave.spirits[e.k],0,145-k*10,27,ivory);
  }else if(type==='beam'){
    const w=1260;
    place(346-x,0);
    const h=r*(.32+.68*sin(k*Math.PI));
    const light=gradient(0,-h,0,h,col+'00',col+'73','#fff9bd',col+'73',col+'00');
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(182,-h,w,-h);c.lineTo(w,h);c.quadraticCurveTo(182,h,0,0);
    c.fillStyle=light;c.fill();
    glow(0,0,55,col,.81);
    for(const d of [-1,1]){
      const tail=[];
      for(let j=0;j<48;j++)tail.push(j*27,d*h*.55*sin(j*.22-13*k)*Math.min(1,j/15));
      poly(tail,null,'#ffefada6',2);star(0,0,37,ivory);
    }
    for(let j=0;j<15;j++){
      const px=w*((j*.314+k*2)%1),py=sin(j*7.37)*h;
      poly([px-95,py,px+14,py],null,col,2);star(px,py,11,ivory);
    }end();
  }else if(type==='portal'){
    place(0,0,1,.64,.4);
    const h=r*(.45+k*.6);
    circle(0,0,h,'#300d44cc',col,1.6);
    circle(0,0,h+5,null,col+'80');
    rim(0,0,h,6,t,col,1.6,2);
    rim(0,0,h,6,t+1,col,1.6,2);
    for(let j=0;j<6;j++) { c.rotate(tau/6+t*.03);star(h,0,7,col); }
    end();
  }else if(type==='num'){
    shade('#081427',4,1);
    label(e.amount,0,-43*v,r+(k<.2?(1-k*5)*9:0),e.amount>65?'#fff1ac':'#ffffff','center',latin,600);
  }else if(type==='arc'){
    const dx=e.tx-x,dy=e.ty-y,n=4+Math.floor(Math.hypot(dx,dy)/21);
    const arr=[0,0];
    for(let j=1;j<n;j++){
      const a=j*83+seed+Math.floor(t*23);
      const px=dx*j/n+sin(a*46)*10,py=dy*j/n+cos(a*17)*14;
      arr.push(px,py);
      if(j%6===0) poly([px,py,px+8,py-19,px+27,py-16,px+38,py-33],null,col,1.8);
    }
    arr.push(dx,dy);
    poly(arr,null,col+'55',r*11*z);poly(arr,null,col,r*5*z);poly(arr,null,ivory,r*2*z);
    glow(dx,dy,44,col,.88);
  }else if(type==='seal'){
    const h=r*(.4+.6*v);
    c.scale(.6,1);
    circle(0,0,h,null,col,2);circle(0,0,h*.88,null,col);
    rim(0,0,h,7,t*4,col,1.6,2);glyph(0,0,h*.5,e.b);
    glow(0,0,h,col,.62);star(0,0,h*z,ivory,t*4);
  }else if(type==='reaction'){
    if(e.k===1){
      box(-106,-720,212,1600,gradient(-106,0,106,0,col+'00',col+'b9',col+'00'));
      for(let j=0;j<4;j++) {
        const pts=[];
        for(let i=0;i<19;i++)pts.push((j-2)*49+sin(i*31+seed+j+t*42)*39,i*51-y);
        poly(pts,null,col,3*z);
      }
    }else if(e.k===2){
      circle(0,0,r*z,'#160d2bde',col,3);
      ell(0,0,r*1.39*z,r*.54*z,null,col,4,-.48);
    }else if(e.k===3){
      rim(0,0,r*v,9,t,col,2,4);
      rim(0,0,r*v*.7,9,-t,col,2,2);
    }else{
      for(let i=0;i<9;i++){
        c.rotate(tau/9);glow(r*v*.75,0,88,col,z*.76);
      }
    }
    dust(r,k,42,col,seed);
    circle(0,0,r*v,null,col,4*z);
    shade('#200e36',5);
    if(e.k<3)label(reactions[e.k],0,31-84*k,28,'#fff');
  }else if(type==='star'){
    place(0,0,1,1,t*4);
    rim(0,0,r*(1-.7*k),5,0,col,1.7,2);
    glow(0,0,33,col,.62);star(0,0,21,col);end();
  }else if(type==='gust'){
    for(let i=0;i<3;i++){
      ray((i-1)*27-45+40*k,0,r,.1-1.3+.35*i,.87+.33*i,col,5*z);
    }
  }else if(type==='crack'){
    rim(0,0,r*v,6,0,col,3*z);
    for(let j=0;j<6;j++){
      c.rotate(tau/6);
      poly([-7,0,0,r*v*1.68,7,0],col+'8f');
    }
  }else{
    const large=type==='burst', core=type==='pop', u=r*v;
    if(large||core) dust(r,k,large?31:22,col,seed);
    glow(0,0,r*1.4,col,z*.91);
    circle(0,0,u,null,col,large?6*z:2.3*z);
    if(large){
      const b=color(e.b);
      circle(0,0,u*.74,null,b,2*z);
      for(let j=0;j<7;j++){
        c.rotate(tau/7);
        star(u,0,6+z*13,b);ray(0,0,u*1.13,k,k+.33,b,2*z);
      }
      glow(0,0,r*1.48,b,.64*z,r*.28);
    }
    star(0,0,r*z,ivory,seed+k);
    if(!core)star(0,0,r*z*.67,'#ffffff',seed+k+.68);
  }
  end();
}
function shot(s){
  const {x,y,a,b,t,trail,type}=s,A=color(a),B=color(b);
  if(type===3){
    place(x,y,1,1,-.21);
    const r=(a===b?186:144)*Math.min(1,t*6,(s.d-t)*3);
    glow(0,0,r*1.2,A,.34);
    for(let i=0;i<8;i++){
      const p=t*5+i*2, R=r*(.55+.43*sin(i));
      c.beginPath();c.ellipse(0,r*.65*cos(p*.62),R,R*.39,0,p,p+4.5);
      c.lineWidth=2+(i%3);c.strokeStyle=(i%2?B:A)+'ba';c.stroke();
      star(cos(p)*R,r*.65*cos(p*.62)+sin(p)*R*.39,8,ivory);
    }
    end();return;
  }
  for(let j=0;j<trail.length;j++){
    const k=(j+1)/trail.length;
    poly([...trail[j],...(trail[j+1]||[x,y])],null,A+'7d',k*14);
    poly([...trail[j],...(trail[j+1]||[x,y])],null,B,k*5);
    if(j%3===0)star(trail[j][0],trail[j][1]+sin(j+t*18)*17,5*k,B);
  }
  place(x,y);
  glow(0,0,54,A,.94);
  if(type===5){
    path('M-20 4 L-17 -18 L-5 -10 L7 -11 L17 -21 L20 5 Q17 18 0 18 Q-15 18 -20 4','#251234',A,2);
    star(8,2,6,B);star(-8,2,6,B);
    path('M-18 4 Q-29 -17 -44 -4 T-68 -12',null,A,4);
  }else if(type===6){
    for(const j of [-1,1]) {place(0,0,j,1);ell(11,-8,10,18,A,ivory,1,.66);ell(6,7,6,9,B);end();}
  }else if(type===1){
    c.rotate(Math.atan2(s.ty-s.from.y,s.tx-s.from.x));
    poly([-31,0,-8,-10,34,0,-8,10],'#c0fbff',A,2);
    poly([-30,0,23,0,-10,9],B);star(-6,0,15);
  }else{
    c.rotate(t*6);
    circle(0,0,17,B,ivory,2);star(0,0,36,'#ffffff');
    ray(0,0,24,0,4.3,B,3);star(-27,0,9,A);
  }
  end();
}
function field(sky,t,hurt){
  const edge=hurt>0?'#ff7286':mint;
  box(295,110,85,610,gradient(295,0,380,0,edge+'00',edge+'16',edge+'00'));
  for(let i=0;i<5;i++){
    poly([337,137+i*136,337,263+i*136],null,edge+'75',1.8);
    diamond(337,130+i*136,5,night,edge,1.3);
    star(337,138+i*134+(t*61+i*7)%126,4,edge);
  }
  for(const e of sky.effects)if(e.type==='portal')effect(e);
  for(const e of sky.foes) Beasts.draw(e,sky.act);
  for(const s of sky.shots)shot(s);
  for(const e of sky.effects)if(!['num','portal','reaction'].includes(e.type))effect(e);
  for(const e of sky.effects)if(e.type==='num')effect(e);
  for(const e of sky.effects)if(e.type==='reaction')effect(e);
}
window.Spark={field,dust};
})();
