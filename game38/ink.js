(() => {
'use strict';
const canvas = document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false});
const tau=Math.PI*2, {sin,cos}=Math, ivory='#fff3d6',gold='#f2cf88',mint='#8ff5e5',night='#081326';
const paths=new Map(),glows=new Map();
function paint(fill,line,w=1,p){
  if(fill){c.fillStyle=fill;p?c.fill(p):c.fill();}
  if(line){c.strokeStyle=line;c.lineWidth=w;p?c.stroke(p):c.stroke();}
}
function path(d,...style){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  paint(style[0],style[1],style[2],paths.get(d));
}
function poly(points,fill,line,w){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(fill)c.closePath();
  paint(fill,line,w);
}
function ell(x,y,rx,ry,fill,line,w,rot=0){
  c.beginPath();c.ellipse(x,y,rx,ry,rot,0,tau);paint(fill,line,w);
}
function circle(x,y,r,...style){ell(x,y,r,r,...style);}
function box(x,y,w,h,fill,line,l=1,r=0){
  c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,line,l);
}
function place(x,y,xs=1,ys=xs,rot=0){
  c.save();c.translate(x,y);if(rot)c.rotate(rot);if(xs!==1||ys!==1)c.scale(xs,ys);
}
function end(){c.restore();}
function gradient(x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((z,i)=>g.addColorStop(i/(colors.length-1),z));return g;
}
function glow(x,y,r,col,p=1,h=r){
  if(!glows.has(col)){
    const a=document.createElement('canvas');a.width=a.height=144;
    const ctx=a.getContext('2d'),g=ctx.createRadialGradient(72,72,0,72,72,72);
    for(const [v,k] of [[0,1],[.24,.59],[.54,.21],[1,0]])g.addColorStop(v,col+Math.round(255*k).toString(16).padStart(2,'0'));
    ctx.fillStyle=g;ctx.fillRect(0,0,144,144);glows.set(col,a);
  }
  const alpha=c.globalAlpha;c.globalAlpha*=p;
  c.drawImage(glows.get(col),x-r,y-h,2*r,2*h);c.globalAlpha=alpha;
}
function star(x,y,r,col=ivory,rot=0,thin=1){
  place(x,y,r*thin,r,rot);
  path('M0 -1 Q.07 -.08 .86 0 Q.07 .08 0 1 Q-.07 .08 -.86 0 Q-.07 -.08 0 -1',col);
  end();
}
function ray(x,y,r,start,stop,col,w=1){
  c.beginPath(); c.arc(x,y,r,start,stop);paint(null,col,w);
}
function diamond(x,y,r,fill,line,w=1){
  poly([x-r,y,x,y-r,x+r,y,x,y+r,x-r,y],fill,line,w);
}
function rim(x,y,r,n,angle,col,w=1,skip=1){
  const pts=[];
  for(let i=0;i<=n;i++)pts.push(x+cos(angle+tau*i*skip/n)*r,y+sin(angle+tau*i*skip/n)*r);
  poly(pts,null,col,w);
}
const glyphs=[
  'M-3 23 C-28 20 -18 1 -11 -5 Q-14 3 -9 5 Q0 -1 -4 -23 C15 -11 7 -5 12 0 Q16 -4 14 -9 Q30 15 4 23 Q13 13 1 1 Q2 8 -4 11 Q-9 17 -3 23Z',
  '',
  'M-1 -21 L16 -23 L3 -5 L17 -6 L-11 24 L-5 4 L-16 6 Z',
  'M-23 0 Q-14 -9 -2 -7 C14 -5 14 -21 4 -16 Q4 -23 14 -20 C24 -15 15 -1 2 -2 Q-15 -4 -23 0 M-24 8 C-13 -8 10 11 23 -8 Q18 10 -4 8 C-9 23 13 17 8 11 C20 17 8 27 -4 21 Q-14 19 -12 8 Q-19 6 -24 8',
  'M0 -26 Q4 -5 22 0 Q4 5 0 26 Q-4 5 -22 0 Q-4 -5 0 -26',
  'M7 -23 C-23 -19 -12 21 19 7 C14 28 -18 26 -21 3 Q-23 -21 7 -23'
];
function glyph(x,y,size,i,col){
  place(x,y,size/24);col=col||Weave.color(i);
  if(i===1){
    for(let j=0;j<6;j++){
      poly([0,0,0,-22],null,col,2.6);poly([-6,-15,0,-10,6,-15],null,col,2.4);
      c.rotate(tau/6);
    }
    rim(0,0,7,6,0,col,2);
  }else path(glyphs[i],col);
  if(i===5) star(8,-7,11,col);
  if(i===4){diamond(0,0,5,night);star(15,-15,6,col);star(-15,15,5,col);}
  end();
}
const serif='"Noto Serif KR","Nanum Myeongjo","Malgun Gothic","NanumGothic",serif';
const latin='Baskerville,"Baskerville Old Face",Georgia,serif';
const sans='"Malgun Gothic","Noto Sans KR","NanumGothic",sans-serif';
function label(s,x,y,size,fill=ivory,align='center',font=serif,weight=600,ls=0,maxWidth){
  c.font=weight+' '+size+'px '+font;c.fillStyle=fill;c.textAlign=align;c.textBaseline='middle';
  if(ls)c.letterSpacing=ls+'px';
  if(maxWidth)c.fillText(s,x,y,maxWidth);else c.fillText(s,x,y);
  if(ls)c.letterSpacing='0px';
}
function shade(color,blur,off=0){c.shadowColor=color;c.shadowBlur=blur;c.shadowOffsetY=off;}
window.Ink={canvas,c,tau,sin,cos,ivory,gold,mint,night,paint,path,poly,ell,circle,box,place,end,gradient,glow,star,ray,diamond,rim,glyph,serif,latin,sans,label,shade};
})();
