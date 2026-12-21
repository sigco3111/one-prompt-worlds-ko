'use strict';
const View=(()=>{
  const {X,Y,peak,at,paths,edges,cells,things,group,colors}=Town;
  const L=Land, {line,box,oval,star,glow}=L;
  const {floor,round,min,max,sin,cos,abs}=Math;
  const world=document.getElementById('world'),c=world.getContext('2d',{alpha:false});
  let w,h,t,night,dusk,left,top,opener;
  function setup(z){
    w=round(innerWidth/z);h=round(innerHeight/z);
    if(world.width!==w||world.height!==h){world.width=w;world.height=h}
    c.setTransform(1,0,0,1,0,0);L.set(c);
  }
  function title(time){
    t=time;
    setup(min(innerHeight/364,innerWidth/579));
    const x=round(w*.47),y=h-47;
    L.sky(w,h,0,0,t,0,.04,y+30,true);
    if(!opener){
      opener=document.createElement('canvas');opener.width=710;opener.height=414;
      const q=opener.getContext('2d');L.set(q);q.translate(25,340);
      for(let j of [2,1,0]){
        q.save();q.translate([0,77,175][j],0);
        L.shelf(0,5,j);
        q.restore()
      }
      for(let [a,b,k] of [[6,1,13],[64,-3,8],[80,-100,9],[170,-192,10],[290,-194,12],[343,-99,6],[390,-197,15]])L.tuft(a,b,k,true);
      L.set(c)
    }
    c.save();c.translate(x,y);
    c.drawImage(opener,-25,-340);
    L.falls(155,-96,128,t,0);
    for(let [a,b,k] of [[55,0,'homeSea'],[218,0,'fish'],[316,0,'inn'],[130,-98,'bakery'],[257,-98,'loom'],[227,-196,'mill'],[327,-196,'homeLeaf'],[431,-196,'bell'],[364,-98,'garden']]){
      Houses.draw(c,k,a,b,t+1.45,0,true)
    }
    for(let [a,b] of [[125,0],[195,-98],[351,0]]){
      c.save();c.translate(a-232,b);L.road('r4',t,0);c.restore()
    }
    L.garland(17,-35,100,-57,t,0);L.garland(137,-155,212,-195,t,0);
    L.garland(252,-151,348,-182,t,0);
    L.garland(82,-113,153,-86,t,0);
    L.port(t,0);L.water(-x,w,t,0);
    Folk.draw(c,1,-33,0,t,'idle',-1);
    Folk.draw(c,2,15+round(29*sin(t*.55)),0,t,'walk',cos(t*.55)>0?1:-1);
    Folk.draw(c,4,131,-98,t,'work',1,0,'bakery');
    Folk.draw(c,8,190+round(31*sin(t*.55)),-196,t,'walk',cos(t*.55)>0?1:-1);
    Folk.draw(c,6,125-round(21*sin(t*.6)),round(-49-46*sin(t*.6)),t,'walk',cos(t*.6)>0?-1:1);
    Folk.draw(c,9,262,-98,t,'idle',-1);
    c.restore();
  }
  function frame(cam){setup(cam.z);left=round(cam.x-w/2);top=round(cam.y-h/2);return {w,h,left,top}}
  function screen(x,y){return {x:(x-left)*innerWidth/w,y:(y-top)*innerHeight/h}}
  function local(x,y){return {x:x*w/innerWidth+left,y:y*h/innerHeight+top}}
  function visible(x,y,p=110){return x>=left-p&&x<=left+w+p&&y>=top-p&&y<=top+h+p}
  function light(s){
    const angle=(s.clock-.5)*Math.PI*2, sun=cos(angle);
    let n=max(0,min(1,(.14-sun)*2.85));
    if(s.market)n=max(n,min(1,s.market.time/6));
    return [n,max(0,1-Math.abs(sun-.06)*2.9)]
  }

  function mark(x,y,cl,size=4){
    box(x-size,y,2*size+1,1,cl);box(x,y-size,1,2*size+1,cl)
  }
  function badge(x,y,cl,sign){
    oval(x,y,7,7,'#10192e');oval(x,y,6,6,cl);oval(x,y,5,5,'#213048');
    if(sign)mark(x,y,cl,3);else box(x-3,y,7,1,cl)
  }
  function steps(s,e,focus){
    const x=X(e.a),y=Y(e.a),b=X(e.b),built=s.roads[e.id];
    let v=s.traffic[e.id]?.heat||0;
    if(v<.12||built&&!focus||e.type!=='road'&&!focus)return;
    if(e.type==='lift'&&!built)return;
    const len=max(b-x,y-Y(e.b)),dir=(x===b);
    const col=v>3?'#fff09e':v>1?'#f8c776':'#ffddae';
    c.globalAlpha=min(1,(focus?.65:.29)+v*.18);
    for(let j=6;j<len-3;j+=9){
      let right=(j-6)%18===0?1:-1,u=x+(dir?right*3:j),a=y+(dir?-j:-2+right*2);
      if(e.type==='bridge')a+=sin(j/len*Math.PI)*9;
      if(e.type==='road'&&built)u+=Town.slope(e)*(j/98-.5)*46;
      const k=dir?3:2;
      if(v>1||focus){box(u-1,a-1,k+2,7,'#392335')}
      box(u,a,k,2,col);box(u+(right>0?1:0),a+2,k-1,1,col);box(u,a+4,k,1,col);
      if(focus&&v>=2)glow(u,a,7,'#ffc14c',.35)
    }
    c.globalAlpha=1;
  }
  function center(id){
    const e=paths[id];
    if(e)return {x:(X(e.a)+X(e.b))/2,y:(Y(e.a)+Y(e.b))/2+(e.type==='bridge'?6:0)};
    return {x:X(id),y:Y(id)-35}
  }
  function guide(g,u){
    let s=g.s;
    const kind=u.tool,road=['road','lift','bridge'].includes(kind);
    for(let k of Object.keys(s.roads))if(u.network&&!s.market&&g.safe.has(paths[k].a)){
      let {x,y}=center(k);star(x,y,'#b2ff9a',5);
    }
    if(u.network&&!kind&&!s.market)for(let n of Town.nodes){
      if(n%2){
        box(X(n)-54,Y(n)+1,108,3,g.safe.has(n)?'#adff9f':'#562e3f');
        if(!g.safe.has(n)&&s.buildings[n])badge(X(n),Y(n)-41,'#ff9e70',false)
      }
    }
    if(u.trails&&!kind){
      for(let e of edges){
        let tr=s.traffic[e.id];
        if(e.type==='walk'||!tr?.total)continue;
        let p=center(e.id);if(visible(p.x,p.y,25))label(p.x+9,p.y,tr.total+"회")
      }
    }
    if(!kind)return;
    const col=kind==='remove'?'#ff9c86':'#a6ffcf';
    if(road||kind==='remove'){
      for(let e of edges){
        if(g.can(kind,e.id))continue;
        let {x,y}=center(e.id);if(!visible(x,y))continue;
        let a=X(e.a),b=Y(e.a);
        if(kind==='lift'){
          box(x-6,y-6,13,13,'#16263b');
          for(let d of [-1,1]){line(x-5,y+5*d,x+5,y+5*d,col,2);line(x-5,y+6*d,x-5,y+10*d,col,2)}
        }
        if(road){
          let len=max(X(e.b)-a,b-Y(e.b));
          for(let i=0;i<len;i+=6){
            let xx=a+(kind==='bridge'?i:0),yy=b-(kind==='bridge'?0:i);
            box(xx-1,yy-1,4,4,'#1e3545');box(xx,yy,2,2,col)
          }
        }
        badge(x,y,col,road)
      }
    }
    if(!road)for(let i of cells){
      if(g.can(kind,i))continue;
      let x=X(i),y=Y(i);
      if(!visible(x,y))continue;
      let good=kind!=='remove'&&potential(g,i,kind).length;
      const fill=good?'#ffd15a':col;
      if(kind!=='remove'){
        box(x-51,y-4,102,3,'#28434b');box(x-49,y-3,98,2,fill);
        for(let a of [-50,50])box(x+a,y-8,2,7,fill)
      }
      badge(x,y-32,fill,kind!=='remove');
      if(good)star(x+11,y-40,fill,3)
    }
    if(u.sketch!=null&&u.sketch!==u.hover)chalk(kind,X(u.sketch),Y(u.sketch));
    const id=u.hover;
    if(id==null||g.can(kind,id))return;
    const {x,y}=center(id);
    if(kind!=='remove'){
      c.globalAlpha=.83;
      if(road)L.road(id,t,night);
      else Houses.draw(c,kind,x,y+35,t,night,true);
      c.globalAlpha=1
    }
    corners(x,y,paths[id]?20:49,paths[id]?19:37,col);
    if(!road&&kind!=='remove'){
      for(let b of potential(g,id,kind))sparkTrail(x,y,X(b.n),Y(b.n)-35,'#ffe281')
    }
  }
  function potential(g,i,k){
    const a=[];
    for(let [j,o] of Object.entries(g.s.buildings)){
      const idx=Town.matches(i,k,+j,o.kind);if(idx>=0)a.push({n:+j,k:idx,title:things[o.kind][0]})
    }
    return a
  }
  function corners(x,y,w,h,col){
    for(let dx of [-1,1])for(let dy of [-1,1]){
      let a=x+w*dx,b=y+h*dy;
      line(a,b,a-dx*8,b,'#243348',3);line(a,b,a,b-dy*8,'#243348',3);
      line(a,b,a-dx*8,b,col,2);line(a,b,a,b-dy*8,col,2)
    }
  }
  function sparkTrail(x,y,a,b,col){
    for(let j=0;j<15;j++){
      let k=(j/15+t*.28)%1,u=x+(a-x)*k,v=y+(b-y)*k-sin(k*Math.PI)*12;
      if(j%4===0)star(u,v,col,1);else box(u,v,1,1,col)
    }
  }
  const chalks={};
  function chalk(k,x,y){
    if(!chalks[k]){
      let a=document.createElement('canvas');a.width=110;a.height=90;
      const q=a.getContext('2d');Houses.draw(q,k,55,89,1.4,0,true);
      const im=q.getImageData(0,0,110,90),d=im.data,b=d.slice();
      for(let i=0;i<b.length;i+=4){
        if(!b[i+3])continue;
        let edge=[-4,4,-440,440].some(j=>!b[i+j+3]||abs(b[i]-b[i+j])+abs(b[i+1]-b[i+1+j])>180);
        d[i]=255;d[i+1]=249;d[i+2]=214;d[i+3]=edge?228+25*sin(i):36+18*cos(i)
      }
      q.putImageData(im,0,0);chalks[k]=a;
    }
    c.drawImage(chalks[k],x-55,y-89)
  }
  const labels=document.getElementById('labels');
  let index=0;
  function label(x,y,text,cls='',alpha=1){
    const p=screen(x,y);
    if(p.x<0||p.y<0||p.y>innerHeight||p.x>innerWidth)return;
    let el=labels.children[index++]||labels.appendChild(document.createElement('div'));
    if(el.className!==cls)el.className=cls;
    if(el.textContent!==text)el.textContent=text;
    el.style.cssText='left:'+round(max(74,min(innerWidth-74,p.x)))+'px;top:'+round(p.y)+'px;opacity:'+alpha
  }
  function firework(x,y,t,k){
    const cl=['#ffd67e','#ff7892','#85fcf9','#c5f481','#eba5ff'][k%5];
    for(let i=0;i<53;i++){
      let a=i*2.4,r=(.53+.47*sin(i*3.7)**2),d=(1-(1-t)**3)*40*r;
      let u=x+sin(a)*d,v=y+cos(a)*d+19*t*t;
      c.globalAlpha=1-t**3;
      line(u,v,u-sin(a)*(1-t)*4,v-cos(a)*(1-t)*4,cl);
      if(!(i%3)){star(u,v,'#fff3b7',1);glow(u,v,6,cl,.38)}
    }
    c.globalAlpha=1
  }
  function beacon(x,y){
    const gold='#fbb865',ink='#2a223b',cream=night>.55?'#b19090':'#fff0be';
    for(let j=0;j<55;j++){
      let d=10+floor((55-j)/9),stripe=floor((j+3)/13)%2;
      box(x-d-2,y-j-1,2*d+4,1,ink);
      box(x-d,y-j-1,2*d,1,stripe?'#a23243':'#846477');
      box(x-d,y-j-1,d*1.43,1,stripe?'#e14d36':cream);
      box(x-d,y-j-1,4,1,stripe?'#ff8057':'#ffe199')
    }
    for(let j of [24,43]){
      box(x-4,y-j-6,7,9,ink);box(x-3,y-j-5,4,7,gold);box(x-2,y-j-4,2,4,cream)
    }
    oval(x,y-11,6,6,ink);box(x-6,y-12,13,12,ink);
    box(x-4,y-12,9,12,'#8b4a40');box(x+2,y-7,2,2,gold);
    box(x-17,y-60,35,7,ink);box(x-15,y-57,31,2,gold);
    box(x-11,y-76,23,17,ink);box(x-9,y-75,19,14,gold);
    for(let j of [-8,0,8])box(x+j-1,y-75,3,14,'#ffed97');
    for(let j=0;j<11;j++){
      box(x-16+j,y-76-j,33-j*2,1,ink);
      box(x-14+j,y-77-j,28-j*2,1,'#ba3a3c');
      box(x-14+j,y-77-j,13-j,1,'#f47140')
    }
    box(x-1,y-90,3,5,ink);star(x,y-89,gold);
    L.lamp(x-13,y-9,night);
    glow(x,y-68,32,'#ffa836',.38+.58*night);star(x+6*sin(t),y-68,'#fffedf',4);
    if(night>.4){
      for(let i=10;i<132;i++){
        c.globalAlpha=(1-i/132)*.23;
        let h=i*.074;box(x+i,y-68-h-i*(.2+.2*sin(t)),1,2*h+5,'#ffdd76')
      }
      c.globalAlpha=1
    }
    for(let i of [-1,1]){
      const a=x+29*i;
      box(a-8,y-11,16,11,ink);box(a-7,y-10,14,9,'#945339');line(a-6,y-9,a+5,y-2,gold);
      L.lamp(a,y-12,night)
    }
  }
  function render(g,u){
    const {s}=g,m=s.market;
    frame(u.cam);index=0;t=u.time;
    [night,dusk]=light(s);
    L.sky(w,h,left,top,t,night,dusk,32-top,false);
    c.save();c.translate(-left,-top);
    L.terrain(t,night);
    L.falls(612,-190,222,t,night);
    L.falls(1017,-490,97,t,night);
    for(let n of cells){
      let x=X(n),y=Y(n);
      if(!visible(x,y))continue;
      let k=g.kind(n);
      if(!k){
        if(!(n===u.hover&&Town.crafts.includes(u.tool)))L.garden(n,x,y,t,night);
      }
      else{
        let active=s.people.some(p=>p.n===n&&p.action==='work'&&!p.via);
        if(night>.35)glow(x,y-24,57,'#f98035',.19*night);
        if(k==='pier'){
          beacon(x,y);
          if(!u.tool&&!u.trails&&!m&&(u.network||u.cam.z<1.03))label(x,y-90,"동쪽 등대"+(g.safe.has(n)?' ✓':''));
        }else Houses.draw(c,k,x,y,t,night,active,s.buildings[n]?.variant);
        if(s.buildings[n]?.decor){
          for(let a of [x-46,x+46]){
            box(a-1,y-37,3,38,'#522e3c');box(a-1,y-37,1,35,'#db9851');
            star(a,y-37,'#ffdd7a',3);L.lamp(a,y-24,night)
          }
          L.garland(x-46,y-36,x+46,y-36,t,night)
        }
        if(active&&k==='forge')glow(x-13,y-8,30,'#fb6324',.48+sin(t*12)*.13);
      }
      if(m&&(n>>5)===6&&n!==peak)Houses.draw(c,'festival',x,y,t,night,true,n%3);
      if(k&&Town.homes.includes(n)){
        let i=Town.homes.indexOf(n);
        if(!u.tool&&!u.trails&&!m&&(u.network||u.cam.z<1.03))label(x,y-66,Town.clan[i]+(g.safe.has(n)?' ✓':''));
        if(s.flags[i])star(x-35,y-53,colors[i],4);
        if(s.flags[i]?.lit)L.garland(x-45,y-48,x+43,y-44,t,night)
      }
    }
    if(m||s.cleared){
      for(let i=-2;i<2;i++)L.garland(X(peak)+i*89,-646,X(peak)+(i+1)*89,-646,t,1)
    }
    if(!u.tool&&!u.trails&&!m&&(u.network||u.cam.z<1.03))label(X(peak),Y(peak)-78,"별의 종탑");
    L.port(t,night);L.water(left,w,t,night);
    for(const e of edges){
      if(!visible(X(e.a),Y(e.a),220))continue;
      if(s.roads[e.id]){
        let p=e.type==='lift'&&s.people.find(p=>p.via===e.id);
        L.road(e.id,t,night,p?g.pos(p).y:null)
      }
      if(!m)steps(s,e,u.trails)
    }
    for(const {a,b,k} of g.pairs)if(s.recipes[k]&&visible(X(a),Y(a))){
      const v=Town.combos[k][4],x=X(a),y=Y(a)-44;
      if(v||u.selected===a||u.selected===b||u.tool)sparkTrail(x,y,X(b),Y(b)-44,v?'#ffad6a':'#f9e695');
      else if(sin(t+k)>.24)star((x+X(b))/2,(y+Y(b)-44)/2,'#ffd771',2);
    }
    if(u.person!=null&&!u.tool){
      const p=s.people.find(p=>p.id===u.person),v=u.vision;
      let a=g.pos(p);
      box(left,top,w,h,'#12153250');
      if(v?.kind){
        let x=X(v.n),y=Y(v.n);
        glow(x,y-32,62,'#4ab9b5',.24);
        sparkTrail(a.x,a.y-17,x,y-30,'#fff8cc');chalk(v.kind,x,y);
        label(x,y-78,things[v.kind][0]+"…?",'skywrite')
      }
    }
    if(u.selected!=null){
      let {x,y}=center(u.selected);
      corners(x,y,48,36,'#ffda70')
    }
    let visiblePeople=s.people.filter(p=>visible(X(p.n),Y(p.n),230));
    for(let p of visiblePeople){
      let {x,y}=g.pos(p);
      if(p.id===u.person||u.overPerson===p.id){
        glow(x,y-12,22,'#ffda76',.48);
        corners(round(x),round(y)-12,12,15,'#ffe184')
      }
      if(p.action!=='climb'&&!p.via)oval(round(x),round(y),8,1,'#1a1838aa');
      if(p.ship&&u.cam.z>1.35&&u.person==null&&!u.tool)star(x,y-29,'#ffdf77',3);
      if(m&&!p.atMarket||p.lantern==='carry')L.lamp(x+9,y-12,1);
      if(night>.5)glow(x,y-11,14,'#fcb458',.23);
      Folk.draw(c,p.id,x,y,t,p.talk>0?'talk':p.action,p.dir,night,p.goods);
      if(p.talk>0){let z=round(y-32-sin(t*6)*2);box(x-3,z-1,7,3,'#ff6582');box(x-3,z-2,3,1,'#ff9b96');box(x+1,z-2,3,1,'#ff9b96');box(x-1,z+2,3,1,'#ff6582')}
      if(u.person===p.id)label(x,y-30,Town.names[p.id]);
      if(u.trails&&u.cam.z>1.5&&!p.via&&p.action==='work')label(x,y-28,Town.names[p.id]+" · 일하는 중")
    }
    guide(g,u);
    for(let f of u.fx){
      let q=f.a/f.len,x=f.x,y=f.y;
      if(f.type==='text'&&!m){
        if(!u.trails&&!u.tool&&(u.cam.z>1.1||f===u.fx.filter(v=>v.type==='text').at(-1)))label(x,y-q*22,f.text,'pop',min(1,4-4*q))
      }
      else if(f.type==='firework')firework(x,y,q,f.k);
      else for(let j=0;j<24;j++){
        let a=x+sin(j*2.4)*q*47,b=y-q*80+q*q*82+cos(j*2.4)*q*44;
        c.globalAlpha=1-q;
        star(a,b,['#ffda6c','#82ffdd','#fff2c2'][j%3],q>.55?1:2);c.globalAlpha=1
      }
    }
    c.restore();
    while(labels.children.length>index)labels.lastChild.remove();
  }
  function map(g,u,can){
    const q=can.getContext('2d'),s=g.s,z=can.width/1640;
    q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,can.width,can.height);
    q.translate(6,71);
    for(let n of cells){
      q.fillStyle=g.safe.has(n)?'#a7e694':'#91a2af';q.fillRect(round(X(n)*z)-5,round(Y(n)*z),11,2);
      if(g.kind(n)){q.fillStyle=n===peak?'#ffe77d':colors[Town.homes.indexOf(n)]||'#f29a6d';q.fillRect(round(X(n)*z)-2,round(Y(n)*z)-5,5,5)}
    }
    for(let i in s.roads){let e=paths[i];q.fillStyle='#ffe394';q.fillRect(round(X(e.a)*z),round(Y(e.b)*z),round((X(e.b)-X(e.a))*z)+1,round((Y(e.a)-Y(e.b))*z)+1)}
    for(let p of s.people){let a=g.pos(p);q.fillStyle=colors[group(p)];q.fillRect(round(a.x*z)-1,round(a.y*z)-2,2,2)}
    q.strokeStyle='white';q.strokeRect(floor(left*z)+.5,floor(top*z)+.5,round(w*z),round(h*z))
  }
  return {title,render,frame,center,local,screen,light,map,potential}
})();
