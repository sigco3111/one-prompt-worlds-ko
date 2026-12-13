// すべての絵に共通の画材。寸法は論理座標。乱数は絵ごとの固定シードで進める。
(() => {
  'use strict';
  const tau=Math.PI*2, {cos,sin}=Math;
  function surface(w,h,scale=1) {
    const a=document.createElement('canvas');
    a.width=Math.round(w*scale);a.height=Math.round(h*scale);
    a.getContext('2d').scale(scale,scale);
    return a;
  }
  function brush(c,seed=411){
    function rnd(n=1){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return n*seed/4294967296;
    }
    function apply(g,colors){
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    const grad=(x,y,u,v,...colors)=>apply(c.createLinearGradient(x,y,u,v),colors);
    const down=(y,v,...colors)=>grad(0,y,0,v,...colors);
    const across=(x,u,...colors)=>grad(x,0,u,0,...colors);
    const radial=(x,y,r,...colors)=>apply(c.createRadialGradient(x,y,0,x,y,r),colors);
    function p(d,fill,line,w=1){
      const a=typeof d==='string'?new Path2D(d):d;
      if(fill){c.fillStyle=fill;c.fill(a)}
      if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(a)}
      return a;
    }
    const l=(d,line,w)=>p(d,null,line,w);
    function mark(x,y,u,v,col,w=1){
      c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke();
    }
    function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function o(x,y,rx,ry,fill,line,w=1,a=0){
      const d=new Path2D();d.ellipse(x,y,rx,ry,a,0,tau);return p(d,fill,line,w);
    }
    function at(x,y,sx,sy,a,fn){
      c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(sx,sy);fn();c.restore();
    }
    function cut(d,fn){c.save();c.clip(typeof d==='string'?new Path2D(d):d);fn();c.restore()}
    function glow(x,y,r,col,opacity=1,h=r){
      c.save();c.translate(x,y);c.scale(1,h/r);c.globalAlpha*=opacity;c.globalCompositeOperation='lighter';
      box(-r,-r,2*r,2*r,radial(0,0,r,col,col+'65',col+'17',col+'00'));c.restore();
    }
    function star(x,y,r,col='#fff7c7',n=4,s=.23,a=0){
      const d=new Path2D();
      for(let j=0;j<2*n;j++){
        const t=Math.PI*j/n+a,rr=j%2?r*s:r;
        d.lineTo(x+rr*sin(t),y-rr*cos(t));
      }
      d.closePath();p(d,col);return d;
    }
    function jewel(x,y,r,base='#338dc3',tip='#97fcff'){
      at(x,y,r,r,0,()=>{
        p('M0 -1.25 L.86 0 0 1.27 -.86 0Z',metal(-1,1),'#492340',.07);
        p('M0 -1 L.66 0 0 1 -.66 0Z',base);
        p('M0 -1 L-.66 0 0 -.23 .66 0Z',tip);
        p('M0 1 L.66 0 0 .23Z',tip);p('M0 .25 L-.66 0 0 -.23Z','#fff8');
        star(-.18,-.47,.33,'#fff');
      });
    }
    const metal=(a,b)=>down(a,b,'#ffe9a1','#b66524','#ffeeb0','#eca34a','#793729');
    function brooch(x,y,r){
      star(x,y,r*1.1,'#6a3529',8,.46);
      for(let i=0;i<8;i++)at(x,y,r,r,i*tau/8,()=>{
        p('M-.18 -.29L0 -1 0 0Z','#fffabd');p('M.18 -.29L0 -1 0 0Z','#f79b26');
      });
      star(x,y,r*.52,'#fffce6',4,.46);glow(x,y,1.5*r,'#ffae36',.35);
    }
    // 歯の縁にも反射を入れる金属の歯車。
    function gear(x,y,r,n,a,deep=false){
      at(x,y,r/100,r/100,a,()=>{
        const edge=deep?'#a85028':'#ffda76',ink='#3b1927';
        const m=deep?down(-94,100,'#2a1429','#b05325','#461624','#ae4c15'):metal(-100,90);
        for(let i=0;i<n;i++)at(0,0,1,1,i*tau/n,()=>{
          const w=135/n;
          box(-w,84,w*2,16,ink);box(-w,84,w*2,13,m);box(-w,96,w*2,1.5,edge);
          box(-w,87,1,8,edge);
        });
        for(let j=0;j<8;j++)at(0,0,1,1,j*tau/8,()=>{
          p('M-15 15Q-2 62 -12 80L12 80Q2 62 15 15Z',m,ink,1.5);
          l('M-13 15Q0 62 -10 80',edge,1.4);
        });
        o(0,0,82,82,null,ink,19);o(0,0,82,82,null,m,16);
        for(const v of [74,79,89,27])o(0,0,v,v,null,edge,1);
        o(0,0,24,24,m,ink,2);o(0,0,14,14,ink,edge,2);
        for(let j=0;j<n;j++)o(82*cos(tau*j/n),82*sin(tau*j/n),1.9,1.9,ink,edge,.7);
      });
    }
    c.lineJoin='round';c.lineCap='round';
    return {c,rnd,p,l,mark,box,o,grad,down,across,radial,at,cut,glow,star,jewel,metal,brooch,gear};
  }
  window.Atelier={brush,surface,tau};
})();
