// 正方タイルの中心を (x,y) とする平行投影。ラベルを除いた入力は必ず逆変換する。
class Atlas {
  constructor(canvas){
    this.el=canvas;this.c=canvas.getContext('2d',{alpha:false});
    this.hits=[];this.angle=0;this.z=52;this.x=0;this.y=0;this.flash=[];
    this.dirty=true;
    this.resize();
  }
  resize(){
    this.w=innerWidth;this.h=innerHeight;
    this.ratio=Math.min(devicePixelRatio,1.6);
    this.el.width=this.w*this.ratio;this.el.height=this.h*this.ratio;
    this.dirty=true;
  }
  use(g,land=null){
    this.g=g;this.f=g.f;
    this.land=land||Geo.paint(this.f,32);
    this.hits=[];this.flash=[];this.anim=null;this.dirty=true;
    this.woods=this.f.tiles.filter(t=>t.type==='forest');
    if(!this.canopies)this.makeCanopies();
    this.borders();
  }
  borders(){
    this.edges=[];
    for(const t of this.f.tiles){
      if(t.region==null)continue;
      for(const [dx,dy] of [[1,0],[0,1]]){
        const q=this.f.at(t.x+dx,t.y+dy);
        if(q?.region==null||q.region===t.region)continue;
        const x=t.x+dx*.5,y=t.y+dy*.5;
        this.edges.push([t.region,q.region,x-dy*.5,y-dx*.5,x+dy*.5,y+dx*.5]);
      }
    }
  }
  basis(){this.cos=Math.cos(this.angle);this.sin=Math.sin(this.angle)}
  pt(x,y){
    x-=this.x;y-=this.y;
    return [this.w*.5+this.z*(x*this.cos-y*this.sin),this.h*.5+this.z*.72*(y*this.cos+x*this.sin)];
  }
  pos(k){const t=this.f.tiles[k];return this.pt(t.x,t.y)}
  unproject(x,y){
    x=(x-this.w/2)/this.z;y=(y-this.h/2)/(this.z*.72);
    return [this.x+x*this.cos+y*this.sin,this.y+y*this.cos-x*this.sin];
  }
  at(x,y,exact=false){
    if(!exact){
      const tile=this.at(x,y,true);
      if(this.allowPlot&&this.g.s.plots[tile]&&!this.hits.some(r=>!r.object&&Math.abs(x-r.x)<r.w/2&&Math.abs(y-r.y)<r.h/2))return tile;
      const label=this.hits.find(r=>Math.abs(x-r.x)<r.w/2&&Math.abs(y-r.y)<r.h/2);
      if(label)return label.k;
    }
    const [a,b]=this.unproject(x,y);
    return this.f.at(Math.round(a),Math.round(b))?.key??null;
  }
  clip(){
    this.x=Math.max(0,Math.min(this.f.w-1,this.x));
    this.y=Math.max(0,Math.min(this.f.h-1,this.y));
    this.dirty=true;
  }
  shift(dx,dy){
    this.basis();
    [this.x,this.y]=this.unproject(this.w/2-dx,this.h/2-dy);this.clip();
  }
  zoom(z,x=this.w/2,y=this.h/2){
    this.basis();
    const [a,b]=this.unproject(x,y);
    this.z=Math.max(6,Math.min(156,z));
    const [u,v]=this.unproject(x,y);
    this.x+=a-u;this.y+=b-v;this.clip();
  }
  focus(k,z=this.z,offset=0){
    const t=this.f.tiles[k];
    this.x=t.x;this.y=t.y;this.zoom(z);
    if(offset)this.shift(offset,0);
  }
  all(){
    const towns=this.f.towns.map(t=>this.f.tiles[t.key]);
    const spread=a=>[Math.min(...towns.map(t=>t[a])),Math.max(...towns.map(t=>t[a]))];
    const [l,r]=spread('x'),[u,b]=spread('y');
    this.angle=0;this.x=(l+r)/2;this.y=(u+b)/2;
    const left=this.w>1170?388:348, right=92;
    this.zoom(Math.min((this.w-left-right)/(r-l),(this.h-248)/((b-u)*.72)));
    const edge=left-this.pt(l,u)[0];
    this.shift(this.g.asia?edge:(left-right)/2,17);
  }
  matrix(){
    const c=this.c;c.translate(this.w/2,this.h/2);c.scale(this.z,this.z*.72);c.rotate(this.angle);c.translate(-this.x,-this.y);
  }
  tint(k,color,line='',lw=1){
    const t=this.f.tiles[k],c=this.c;
    c.fillStyle=color;c.fillRect(t.x-.49,t.y-.49,.98,.98);
    if(line){c.strokeStyle=line;c.lineWidth=lw/this.z;c.strokeRect(t.x-.49,t.y-.49,.98,.98)}
  }
  road(){
    const c=this.c;
    for(const [width,color] of [[.135,'#7d613fab'],[.082,'#f2d59d']]){
      c.lineWidth=width;c.strokeStyle=color;c.lineCap='round';c.lineJoin='round';c.beginPath();
      for(const r of this.f.roads){
        let last=null;
        for(const k of r){
          const t=this.f.tiles[k];
          if(!t.road){last=null;continue}
          if(last)c.lineTo(t.x,t.y);else c.moveTo(t.x,t.y);
          last=t;
        }
      }
      c.stroke();
    }
    if(this.title)return;
    for(const [color,w] of [['#39352970',4],['#ffedb8bb',1.4]]){
      c.beginPath();c.lineWidth=w/this.z;c.strokeStyle=color;
      for(const [i,j,x,y,u,v] of this.edges){
        if(this.g.s.owners[i]===this.g.s.owners[j])continue;
        c.moveTo(x,y);c.lineTo(u,v);
      }
      c.stroke();
    }
  }
  path(keys,color,active=false,dotted=false){
    if(keys.length<2)return;
    const c=this.c,pts=keys.map(k=>this.pos(k)),w=active?5:3.3;
    c.save();c.lineJoin='round';c.lineCap='round';
    c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));
    c.lineWidth=w+3;c.strokeStyle='#12243295';c.stroke();
    if(dotted)c.setLineDash([5,8]);
    c.lineWidth=w;c.strokeStyle=color;c.stroke();c.setLineDash([]);
    for(let i=1;i<pts.length;i++){
      if(i%Math.max(2,Math.floor(55/this.z))!==0&&i!==pts.length-1)continue;
      const [x,y]=pts[i], [u,v]=pts[i-1];
      c.save();c.translate(.65*x+.35*u,.65*y+.35*v);c.rotate(Math.atan2(y-v,x-u));
      c.fillStyle=color;c.strokeStyle='#192933';c.lineWidth=1;
      c.beginPath();c.moveTo(7,0);c.lineTo(-5,-6);c.lineTo(-3,0);c.lineTo(-5,6);c.closePath();c.stroke();c.fill();c.restore();
    }
    c.restore();
  }
  pill(k,x,y,text,color,accent,small=false,addHit=true){
    const c=this.c;
    c.font=(small?'bold 12px ':'bold 15px ')+ '"Malgun Gothic","Noto Sans KR",sans-serif';
    const w=Math.ceil(c.measureText(text).width)+18,h=small?22:28;
    x=Math.round(x);y=Math.round(y);
    if(addHit){
      for(let d=0;d<5&&this.hits.some(r=>!r.object&&Math.abs(x-r.x)<(w+r.w)*.5+1&&Math.abs(y-r.y)<(h+r.h)*.5+2);d++)y+=h+3;
      this.hits.push({k,x,y,w,h});
    }
    c.fillStyle=color;c.strokeStyle=accent;c.lineWidth=1.4;
    c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,3);c.shadowColor='#001420b0';c.shadowBlur=5;c.shadowOffsetY=2;c.fill();c.shadowBlur=c.shadowOffsetY=0;c.stroke();
    c.fillStyle='#fff9df';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y+1);
  }
  // 一度描いた樹冠を使い、密林でも一株ごとの描画負荷を抑える。
  makeCanopies(){
    this.canopies=Array.from({length:12},(_,i)=>{
      const el=document.createElement('canvas');el.width=72;el.height=88;
      const c=el.getContext('2d');
      c.fillStyle='#14322659';c.beginPath();c.ellipse(39,73,27,10,.04,0,7);c.fill();
      c.fillStyle='#623b22';c.fillRect(30,46,6,29);
      const pine=i<7;
      const shades=(i%3===0?['#103d3a','#245746','#447354','#719852','#a3af5c']:
                    i%3===1?['#214037','#305539','#4a783b','#84a443','#b6BF61']:
                    ['#183c36','#1c5146','#31644f','#5b8851','#809e60']);
      if(pine){
        for(let j=0;j<4;j++){
          const r=28-j*5,v=59-j*12;
          for(let m=0;m<4;m++){
            c.fillStyle=shades[m];c.beginPath();c.moveTo(33,v-28);
            c.quadraticCurveTo(30-r*.41,v-5,33-r,v);
            c.lineTo(33-r*.45,v-2);c.lineTo(33-r*.72,v+4);
            c.lineTo(33-r*.21,v+1);c.lineTo(31,v+6);
            if(m<2){c.lineTo(33+r*.38,v+1);c.lineTo(33+r*.7,v+3);c.lineTo(33+r*.49,v-2);c.lineTo(33+r,v-m*4)}
            else c.lineTo(32-m,v-6);
            c.closePath();c.fill();
          }
        }
      }else{
        for(let j=0;j<22;j++){
          const u=32+Math.cos(2.4*j)*Math.sqrt(j)*4.8,v=54-j*1.45+Math.sin(j*2.4)*10;
          for(let d=0;d<3;d++){
            c.fillStyle=shades[Math.min(4,d+(j>9?1:0)+(u<30?1:0))];
            c.beginPath();c.arc(u-d*2,v-3*d,14-3*d,0,7);c.fill();
          }
        }
      }
      return el;
    });
  }
  tree(t,x,y){
    const c=this.c,z=this.z;
    const a=t.key*173%53;
    for(let j=0;j<(a%3)+2;j++){
      const u=x+((a*7+j*31)%43-21)*z/55,v=y+((a+j*23)%31-15)*z/52;
      const r=z*(.07+((a+j)%6)*.011);
      const tree=this.canopies[(a+j*5)%this.canopies.length];
      c.drawImage(tree,u-r*1.38,v-r*3.1,r*3,r*3.66);
    }
  }
  draw(ui,now){
    this.dirty=false;this.basis();
    const c=this.c,g=this.g,f=this.f,s=g.s,z=this.z;
    this.title=ui.title;this.hits=[];this.allowPlot=ui.mode==='view';
    const build=ui.mode==='build',march=ui.mode==='march',key=ui.key;
    const range=ui.range,sites=ui.sites||[],hover=ui.hover;
    c.setTransform(this.ratio,0,0,this.ratio,0,0);
    c.fillStyle=g.asia?'#123345':'#216e80';c.fillRect(0,0,this.w,this.h);
    if(g.asia){
      c.lineWidth=1;c.strokeStyle='#e9c4891d';c.beginPath();
      for(let y=0;y<this.h+30;y+=24)for(let x=y%48?0:34;x<this.w+48;x+=68){
        for(let r=10;r<=34;r+=8){c.moveTo(x-r,y);c.arc(x,y,r,Math.PI,Math.PI*2)}
      }
      c.stroke();
    }
    c.save();this.matrix();
    c.drawImage(this.land,-.5,-.5,f.w,f.h);
    if(g.asia){
      c.strokeStyle='#f6ce86';c.lineWidth=2/z;c.strokeRect(-.5,-.5,f.w,f.h);
      c.lineWidth=1/z;c.strokeRect(-.5-5/z,-.5-5/z,f.w+10/z,f.h+10/z);
    }
    this.road();
    if(!ui.title){
      if(march&&range)for(const [k] of range)this.tint(k,'#72e5f42e','#cef8ff88');
      if(build){
        for(const t of sites)this.tint(t.key,t.key===hover?'#ffed81b3':'#05373544','#ffed98',2);
      }else if(hover!=null&&z>17)this.tint(hover,'#fdefb544','#ffedb6',1.5);
      if(key!=null)this.tint(key,'#fff37846','#fff6af',2.5);
    }
    c.restore();
    const inView=(x,y,size=z*2)=>x>-size&&y>-size&&x<this.w+size&&y<this.h+size;
    if(z>24)for(const t of this.woods){
      if(t.road||t.town!=null||s.plots[t.key])continue;
      const [x,y]=this.pt(t.x,t.y);
      if(inView(x,y,z))this.tree(t,x,y);
    }
    if(!ui.title){
      for(const h of g.partners())if(g.own(0)){
        const city=g.cities(h)[0];
        if(city!=null)this.path([g.town(0).key,g.town(city).key],'#ffdc71',false,true);
      }
      for(const a of s.armies){
        const target=f.tiles[g.target(a)].town;
        this.path([a.k,...a.route],a.h==='oda'?'#6ceaff':g.own(target)?'#ff503a':'#ffe5c1',a.k===key);
      }
      if(march&&ui.plan)this.path([key,...ui.plan.route],'#fff69a',true);
    }
    const objects=[],labels=[];
    for(const [id,kind] of Object.entries(s.plots)){
      const k=+id,[x,y]=this.pos(k),i=f.tiles[k].region;
      if(inView(x,y))objects.push({x,y,k,kind,i});
    }
    f.towns.forEach((t,i)=>{
      const k=t.key,[x,y]=this.pos(k);
      if(!inView(x,y,Math.max(80,z*2)))return;
      objects.push({k,x,y,kind:'castle',i});labels.push({k,x,y,i});
    });
    let fraction=1;
    if(this.anim){
      fraction=Math.max(0,Math.min(1,(now-this.anim.time)/540));
      if(fraction>=1)this.anim=null;else this.dirty=true;
    }
    const marching=this.anim?g.moves:[];
    const armies=[...s.armies.filter(a=>!marching.some(b=>b.id===a.id)),...marching];
    for(const a of armies){
      const t=f.tiles[a.k];
      let [x,y]=this.pos(a.k),heading=this.angle,water=t.type==='sea';
      if(a.track){
        const pos=(a.track.length-1)*fraction,i=Math.floor(pos);
        const [u,v]=this.pos(a.track[i]),[r,b]=this.pos(a.track[i+1]??a.track[i]);
        x=u+(r-u)*(pos-i);y=v+(b-v)*(pos-i);heading=Math.atan2(b-v,r-u);water=f.tiles[a.track[i]].type==='sea';
      }else if(a.route.length){
        const [u,v]=this.pos(a.route[0]);heading=Math.atan2(v-y,u-x);
        if(t.town!=null){x+=Math.cos(heading)*z*.88;y+=Math.sin(heading)*z*.6}
      }
      if(inView(x,y,80))objects.push({x,y,k:a.k,a,heading,water});
    }
    if(!ui.title&&key!=null){
      const [x,y]=this.pos(key);
      c.lineWidth=3;c.strokeStyle='#fff7b5';c.beginPath();c.ellipse(x,y,Math.max(12,z*.91),Math.max(9,z*.6),0,0,7);c.stroke();
    }
    objects.sort((a,b)=>a.y-b.y);
    for(const o of objects){
      const {x,y,a,kind,i,heading,water}=o;
      if(a)Mini.army(c,x,y,Math.max(z,23),heading,Era.houses[a.h][2],water,a.track?fraction*4%1:0);
      else {
        const color=Era.houses[s.owners[i]][2],culture=Era.houses[f.towns[i].home][3];
        const size=kind==='castle'?Math.max(z,16):z;
        const hidden=kind==='castle'&&(build&&ui.key===o.k||
          [ui.plot,...this.flash.map(p=>p.k),ui.key].some(k=>{
            if(k==null||!s.plots[k])return false;
            const [px,py]=this.pos(k);
            return Math.abs(px-x)<.86*z&&py<y&&y-py<1.75*z;
          }));
        if(hidden)c.globalAlpha=.3;
        Mini.draw(c,kind,culture,x,y,size,this.angle,color,kind==='castle'?Math.min(3,g.count('',s.owners[i],i)+(i===0?1:0)):0);
        c.globalAlpha=1;
      }
    }
    if(ui.title)return;
    if(build){
      const top=g.yieldAt(sites[0]||{},ui.kind);
      for(const t of sites){
        const [x,y]=this.pos(t.key),value=g.yieldAt(t,ui.kind);
        this.pill(t.key,x,y,'+'+value+(ui.kind==='barracks'?'00':''),value===top?'#ad4c25':'#173a37','#ffe6a3',true,false);
      }
    }else{
      for(const {k,x,y,i} of labels.sort((a,b)=>Number(b.k===key)-Number(a.k===key))){
        const h=s.owners[i],danger=g.warnings(i).length&&g.own(i);
        const small=z<30,text=(danger?'⚠ ':f.towns[i].seat?'◆ ':'')+g.name(i)+(small?'':'  '+number(s.g[i]));
        this.pill(k,x,y+z*.55+12,text,g.own(i)?'#113a61':s.ally===h?'#216450':Era.houses[h][2],k===key?'#fff390':danger?'#ff9c58':'#ffedc3',small);
        if(z>=18)this.hits.push({k,x,y:y-z*.38,w:z*1.18,h:z*1.55,object:true});
      }
      for(const {a,x,y,k} of objects.filter(o=>o.a)){
        this.pill(k,x,y-Math.max(22,z*.94),(a.route.length?'➤ ':"수비 ")+number(a.n),Era.houses[a.h][2],'#ffdb94',true);
        this.hits.unshift({k,x,y,w:Math.max(z,24),h:Math.max(z*.84,24)});
      }
    }
    this.flash=this.flash.filter(p=>now-p.time<1200);
    for(const p of this.flash){
      const t=Math.max(0,(now-p.time)/1200),[x,y]=this.pos(p.k);
      c.save();c.globalAlpha=Math.min(1,2-2*t);c.fillStyle=p.loss?'#ff957a':'#fff2a4';
      for(let j=0;j<23;j++){
        const r=z*(.28+t*(.6+j%4*.22));
        c.fillRect(x+Math.sin(j*1.7)*r,y+Math.cos(j*1.7)*r*.56-55*t,3+j%4,4);
      }
      c.restore();this.dirty=true;
    }
  }
}
