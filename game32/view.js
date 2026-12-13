// 空の街を斜め上から描く。絵の倍率とマスの当たり判定には同じ変換を用いる。
const View=(()=>{
  'use strict';
  const A=Art,T=Town, {use,at,line,poly,dot,oval,box,tile,food}=A;
  const canvas=document.querySelector('#world'), c=canvas.getContext('2d');
  const tau=Math.PI*2;
  let w,h,scale,ox,oy,cache,l,fx=[],dpr;
  function loc(n){return {x:ox+(n.x-n.y)*60*scale,y:oy+(n.x+n.y-l.size+1)*32*scale}}
  function hit(x,y,g,allowRoof){
    const a=(x-ox)/(scale*120), b=(y-oy)/(scale*64)+(l.size-1)/2;
    const ix=Math.round(b+a), iy=Math.round(b-a);
    if(allowRoof&&!g.grid.has(ix+','+iy)){
      for(const n of g.nodes){
        const p=loc(n), height=(p.y-y)/scale;
        if(height>0&&height<(T.shop(n.t)?50:'ruvatm'.includes(n.t)?42:21)&&Math.abs(p.x-x)<25*scale)
          return {x:n.x,y:n.y}
      }
    }
    return {x:ix,y:iy}
  }
  function resize(width,height,density,level,observe){
    w=width; h=height; dpr=Math.min(2,Math.max(1,density));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);cache=null;
    if(!level)return;
    if(l!==level)fx=[];
    l=level;
    const across=l.size-l.cut;
    scale=Math.min((w-462)/(120*across),(h-245)/(64*across),1.69);
    ox=(w-139)/2;oy=h/2-24;
    if(observe){
      scale=Math.min((w-76)/(120*across),(h-174)/(64*across));
      ox=w/2;oy=h/2-17
    }
  }
  const drawAt=(n,fn,dy=0,z=1)=>{const p=loc(n);at(p.x,p.y+dy,scale*z,fn)};
  function land(){
    const pad=document.createElement('canvas');
    pad.width=canvas.width;pad.height=canvas.height;
    const g=pad.getContext('2d');use(g);g.scale(dpr,dpr);
    const tiles=l.tiles.slice().sort((a,b)=>a.x+a.y-b.x-b.y);
    const edge=(n,d)=>!l.ground.has((n.x+(d===1?1:0))+','+(n.y+(d===-1?1:0)));
    for(const n of tiles)drawAt(n,()=>{
      for(let d of [-1,1])if(edge(n,d))A.cliff(d,(n.x*11+n.y)*31+d)
    });
    for(const n of tiles)drawAt(n,()=>A.lawn(n.x*9+n.y));
    for(const n of tiles)drawAt(n,()=>{
      const r=A.rnd(n.x*127+n.y*7);
      for(let d of [-1,1])if(edge(n,d)){
        for(let j=0;j<6;j++){
          const x=r()*59,y=32-x*32/60;
          if(r()<.4)A.tuft(d*x,y,2+r()*4,0);
          else line([d*x-2,y-4,d*x,y,d*x+2,y-5],'#90ba42',1.8);
          if(r()<.24)A.bloom(d*x,y-2,j%2?'#fff6d3':'#ffad64',.64)
        }
      }
    });
    use(c);cache=pad
  }
  function text(x,y,str,size,col,border='#18384a',stroke=4){
    c.font='900 '+size+'px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR","NanumGothic","Noto Sans JP",Meiryo,sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    if(border){c.strokeStyle=border;c.lineWidth=stroke;c.strokeText(str,x,y)}
    c.fillStyle=col;c.fillText(str,x,y)
  }
  function link(a,b,good,clock,strong){
    const p=loc(a),q=loc(b), x=q.x-p.x,y=q.y-p.y;
    p.y-=24*scale;q.y-=24*scale;
    const rise=Math.min(54,Math.hypot(x,y)*.19);
    c.save();c.globalAlpha=strong?.98:.68;
    c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(p.x+x/2,p.y+y/2-rise,q.x,q.y);
    c.strokeStyle=good?'#144962':'#9f4141';c.lineWidth=strong?5.6:4.3;c.stroke();
    c.strokeStyle=good?'#fff69c':'#ffb49a';c.setLineDash([5,7]);c.lineDashOffset=-clock*18;c.lineWidth=strong?3:2;c.stroke();
    c.restore();
    at(p.x+x*.57,p.y+y*.57-rise*.49,1,()=>{
      poly([-5,-5,6,0,-5,5],good?'#ffe358':'#ff957b',good?'#284553':'#8c3f3f',1.5)
    },Math.atan2(y+.28*rise,x));
  }
  function badge(n,clock,full,overlap){
    const {t,u}=n, house=T.home(t), shop=T.shop(t);
    const px=loc(n), z=Math.min(1.17,Math.max(.87,scale));
    if(house){
      const done=u.count>=l.quota;
      const y=px.y-(done?65:51)*scale;
      at(px.x,y,z,()=>{
        if(done){
          box(-10,-10,20,18,'#13856e',8,'#fff7cf',2);
          line([-5,-1,-1,3,5,-5],'white',2.5);
        }else{
          const bg=n.ok?'#1b5969':'#ab4937';
          box(-21,-14,42,27,'#fff8df',11,bg,2.2);
          poly([-5,13,0,18,5,13],bg);
          at(-7,-2,.83,()=>food(T.needs[t]));
          if(!n.ok)text(10,-1,'!',16,bg,null);
          else text(10,-1,String(l.quota-u.count),14,bg,null);
          for(let i=0;i<l.quota;i++)box(-14+30*i/l.quota,7,30/l.quota-2,3,i<u.count?'#149574':'#d4bd98',2);
        }
      });
    }else if((shop||t==='h')&&!n.ok){
      const missing=t==='h'?['f']:n.missing;
      const y=px.y-(shop?60:43)*scale;
      at(px.x,y,z,()=>{
        const width=17*missing.length+20;
        box(-width/2,-12,width,22,'#fff6dc',9,'#ae4c36',2);
        text(-width/2+8,0,'!',14,'#ae4c36',null);
        missing.forEach((key,i)=>at(6+(i-(missing.length-1)/2)*16,-1,.72,()=>{
          if(key==='f')A.bloom(0,0,'#f56f76',2.35);else food(key)
        }))
      });
    }else if((T.raw(t)||shop)&&!overlap){
      const y=px.y+16*scale;
      at(px.x,y,z,()=>{
        const f=n.boost?'#ffe454':'#a6f1e7';
        box(-17,-3.5,34,7,'#235468',3.5,'#fff8dc',1);
        box(-15,-1.7,30*(u.stock>=2?1:u.progress),3.4,f,2);
        if(n.boost)poly([-23,-8,-16,-8,-20,-1,-16,-1,-25,8,-22,1,-26,1],'#ffde42','#764819',1.4);
        if(full && u.stock){
          dot(21,0,8,'#ffffe8','#27536a',1.5);text(21,0,String(u.stock),12,'#24485d',null)
        }
      })
    }
  }
  function flight(f,g,clock){
    const p=loc(g.by[f.a]), q=loc(g.by[f.b]), a=f.p, right=q.x>=p.x;
    const x=p.x+(q.x-p.x)*a,y=p.y+(q.y-p.y)*a;
    const curve=Math.sin(a*Math.PI);
    const z=.88+curve*.22;
    const yy=y-32*scale-curve*(33+Math.abs(q.x-p.x)*.13);
    oval(x,y+1,9,3,'#24442b33');
    at(x,yy,z,()=>{
      line([-6,4,-11,13,11,13,6,4],'#744d32',1.5);
      box(-11,8,22,17,'#fff7cd',6,'#754630',1.5);
      at(0,16,.74,()=>food(f.t));
      at(0,0,right?1:-1,()=>A.bird(clock+f.duration),-.08,1)
    })
  }
  function event(kind,n){
    if(['place','grow','deliver','bake','harvest','extra','arrive'].includes(kind)){
      fx.push({kind,n,age:0,life:['grow','deliver'].includes(kind)?1.38:kind==='place'?.52:.6})
    }
  }
  function effect(e){
    const a=e.age/e.life, p=loc(e.n), large=e.kind==='grow', stars=large?16:6;
    c.save();c.globalAlpha=Math.min(1,2-a*2);
    for(let j=0;j<stars;j++){
      const t=j*tau/stars, x=p.x+Math.sin(t)*(14+a*(large?56:25)),y=p.y-13+Math.cos(t)*(18+a*14)-a*(large?55:25);
      const r=(1-a)*4+1;
      poly([x-r,y,x-r*.27,y-r*.28,x,y-r*1.6,x+r*.27,y-r*.28,x+r,y,x+r*.27,y+r*.28,x,y+r*1.6,x-r*.27,y+r*.28],j%2?'#fffbd3':'#ffcf35')
    }
    if(large||e.kind==='deliver')text(p.x,p.y-63*scale-30*a,large?"배불러요!":"+1",large?21:18,large?'#ffe569':'#ffffff');
    c.restore()
  }
  function ambient(clock,cover){
    for(let j=0;j<36;j++){
      const x=(j*199.35+clock*(8+j%8))%(w+100)-50, y=(j*267.77+Math.sin(clock*.8+j)*19+clock*4)%h;
      const k=(1+Math.sin(j+clock*1.8))*.5;
      if(j%5===0){
        at(x,y,.8+k,()=>oval(0,0,3.3,1.2,j%10?'#fff9dbab':'#ffe994ab'),Math.sin(clock*.6+j))
      }else dot(x,y,.8+k,'rgba(255,255,255,'+k*.72+')')
    }
    if(!cover)for(let j=0;j<4;j++){
      const x=((clock*17+150*j+200)%(w+170))-85, y=56+18*Math.sin(j+clock*.7)+j*21;
      c.save();c.globalAlpha=.47;at(x,y,.46,()=>A.bird(clock*.5+j));c.restore()
    }
  }
  function draw(s,g,ui,clock,dt){
    use(c);c.clearRect(0,0,w,h);
    ambient(clock,!s);
    if(!s)return;
    if(!cache)land();
    c.drawImage(cache,0,0,w,h);
    const {preview,pick,hover,bad,ghost,routes,filter}=ui;
    const focus=hover&&g.grid.get(hover.x+','+hover.y), group=ghost?.length;
    const graph=preview||g;
    const hot=new Set();
    if(group){
      for(const n of ghost)hot.add(n.id);
    }else if(focus)hot.add(focus.id);
    if(pick>=0&&s.poses[pick])for(const n of g.nodes)if(n.piece===pick)drawAt(n,()=>tile('#ffffb173','#fffad9',4));
    if(focus&&!group){
      for(const n of l.tiles){
        const d=T.dist(n,focus);
        if(d>0 && d<=(T.raw(focus.t)||T.shop(focus.t)||T.home(focus.t)?focus.range:1))
          drawAt(n,()=>tile('#fff8ad60','#fff9cd',1.6))
      }
      for(const n of g.nodes)if(n.id===focus.id||n.piece!==-1&&n.piece===focus.piece)
        drawAt(n,()=>tile('#ffe6798c','#fffdd9',4));
    }
    const relevant=n=>!filter||n.t===filter||T.needs[filter]===n.t||n.to.some(m=>m.t===T.needs[filter]);
    const links=graph.edges.filter(([a,b])=>hot.has(a.id)||hot.has(b.id)||
      (routes && (!filter || b.t===filter || b.t===T.needs[filter])));
    if(preview)for(const n of preview.nodes){
      if(T.home(n.t)&&!n.ok&&g.by[n.id]?.ok)drawAt(n,()=>tile('#ff6f6277','#e54d39',4));
      if(n.boost&&(hot.has(n.id)||!g.by[n.id]?.boost)){
        for(const src of n.near)if(src.t===T.benefits[n.t])drawAt(src,()=>tile('#fff59762','#fffaca',4))
      }
    }
    for(const [a,b] of links){
      if(!hot.has(a.id)&&!hot.has(b.id))continue;
      for(const n of [a,b])if(!hot.has(n.id))drawAt(n,()=>tile('#ffdf5577','#fff3b1',3))
    }
    if(group)for(const n of ghost)drawAt(n,()=>{
      tile(bad?'#ff675570':'#91ffcc8a',bad?'#cf3f34':'#008c76',4);
      at(0,0,.89,()=>tile(null,bad?'#ffd5b8':'#ffffec',2))
    });
    if(group&&s.poses[pick])c.globalAlpha=.95;
    const nodes=g.nodes.filter(n=>!group||n.piece!==pick).concat(group?ghost:[]).sort((a,b)=>a.x+a.y-b.x-b.y);
    for(const n of nodes){
      const fake=group&&n.piece===pick;
      const state=graph.by[n.id]||n, done=T.home(n.t)&&state.u?.count>=l.quota;
      const drop=fx.find(e=>e.n.id===n.id&&e.kind==='place');
      const dy=fake?-5+Math.sin(clock*5)*2:drop?-13*Math.sin(drop.age/drop.life*Math.PI*2)*Math.pow(1-drop.age/drop.life,2):0;
      c.save();
      if(fake)c.globalAlpha=bad?.46:.87;
      else if(routes&&filter&&!relevant(n)&&!hot.has(n.id))c.globalAlpha=.34;
      drawAt(n,()=>{
        A.sprite(n.t,done);
        A.detail(n.t,clock+n.x*2+n.y*.7,done,state.ok&&(!T.shop(n.t)||T.ready(state)))
      },dy);
      c.restore();
    }
    c.globalAlpha=1;
    for(const [a,b] of links)link(a,b,a.ok&&b.ok,clock,hot.has(a.id)||hot.has(b.id));
    for(const n of graph.nodes){
      if(ui.observe)break;
      if(group&&bad&&n.piece===pick)continue;
      if(routes&&filter&&!relevant(n)&&!hot.has(n.id))continue;
      // 前の列の注文吹き出しが重なるときは、奥の生産バーを省く。
      const next=graph.grid.get((n.x+1)+','+(n.y+1));
      const overlap=next&&(T.home(next.t)||((T.shop(next.t)||next.t==='h')&&!next.ok));
      badge(n,clock,routes||hot.has(n.id),overlap);
      if(preview&&n.boost&&!g.by[n.id]?.boost){
        const p=loc(n);
        text(p.x,p.y-32*scale, n.t==='h'?"가동":'×2',17,'#ffe87a','#774220',3)
      }
    }
    for(const f of s.flights)if(!routes||relevant(g.by[f.b]))flight(f,g,clock);
    fx=fx.filter(e=>(e.age+=dt)<e.life);
    for(const e of fx)if(!ui.observe||!['deliver','extra'].includes(e.kind))effect(e);
  }
  function mini(el,group){
    const ctx=el.getContext('2d'), W=el.width,H=el.height;
    use(ctx);ctx.clearRect(0,0,W,H);
    const pts=group.map(n=>({x:(n.x-n.y)*60,y:(n.x+n.y)*32,t:n.t}));
    const xl=Math.min(...pts.map(p=>p.x))-63, xr=Math.max(...pts.map(p=>p.x))+63,
      yt=Math.min(...pts.map(p=>p.y-('wfs'.includes(p.t)?39:70))), yb=Math.max(...pts.map(p=>p.y))+41;
    const k=Math.min((W-20)/(xr-xl), (H-10)/(yb-yt));
    at(W/2-(xl+xr)*k/2,H/2-(yb+yt)*k/2,k,()=>{
      pts.sort((a,b)=>a.y-b.y);
      for(const p of pts)at(p.x,p.y,1,()=>{at(0,6,1,()=>tile('#9c743d','#624831',2));A.lawn(2,true)});
      for(const p of pts)at(p.x,p.y,1,()=>{A.sprite(p.t);A.detail(p.t,.1)})
    });
    use(c);
  }
  function intro(el,codes){
    const ctx=el.getContext('2d');use(ctx);ctx.scale(2,2);
    codes.forEach((t,j)=>{
      const x=el.width/4+(j-(codes.length-1)*.5)*145;
      at(x,82,.99,()=>{
        at(0,8,1,()=>tile('#987648','#634124'));
        A.lawn(j+1,true);A.sprite(t);A.detail(t,.16)
      });
      if(j+1<codes.length)at(x+73,54,.9,()=>{
        line([-13,0,11,0,4,-7,11,0,4,7],'#a56a38',3)
      });
    });
    use(c)
  }
  return {resize,draw,event,hit,mini,intro,loc,reset:()=>{fx=[]}};
})();
