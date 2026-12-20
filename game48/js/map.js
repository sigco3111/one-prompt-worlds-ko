const Board=(()=>{
  const W=World,R=38.1,dx=Math.sqrt(3)*R;
  const cache=document.createElement('canvas'),labels=document.createElement('canvas');
  labels.width=1440;labels.height=810;
  cache.width=1440;cache.height=810;
  const points=W.map.map(({p})=>{const [x,y]=W.xy(p);return [55+(x+(y%2)*.5)*dx,161+y*1.5*R]});
  const cream='#fff7cd',ink='#123e41';
  function hex(c,x,y,r){
    c.beginPath();
    for(let i=0;i<6;i++)c.lineTo(x+r*Math.sin(i*Math.PI/3),y+r*Math.cos(i*Math.PI/3));
    c.closePath();
  }
  function line(c,a,b,color,width,dash=[]){
    c.beginPath();c.moveTo(...points[a]);c.lineTo(...points[b]);c.setLineDash(dash);c.lineWidth=width;c.strokeStyle=color;c.stroke();c.setLineDash([]);
  }
  function dot(c,x,y,r,fill,border='',lw=1.5){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,7);c.fill();
    if(border){c.strokeStyle=border;c.lineWidth=lw;c.stroke()}
  }
  function glow(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(c,x,y,r,g);
  }
  function label(c,x,y,text,bg=ink,color=cream){
    c.save();c.font='bold 14px "Malgun Gothic", "Noto Sans KR", sans-serif';c.textAlign='center';c.textBaseline='middle';
    const w=c.measureText(text).width+14;
    c.beginPath();c.roundRect(x-w*.5,y-10,w,21,9);c.fillStyle=bg;c.fill();
    c.lineWidth=1.2;c.strokeStyle='#ffedb7';c.stroke();
    c.fillStyle=color;c.fillText(text,x,y+1);c.restore();
  }
  function star(c,x,y,r){
    c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+1,y-1,x+r*.7,y);
    c.quadraticCurveTo(x+1,y+1,x,y+r);c.quadraticCurveTo(x-1,y+1,x-r*.7,y);c.quadraticCurveTo(x-1,y-1,x,y-r);c.fill();
  }
  function drop(c,x,y){
    c.save();c.translate(x,y);c.shadowColor='#0f6e7ecc';c.shadowBlur=7;
    let g=c.createLinearGradient(0,-10,0,11);g.addColorStop(0,'#a1ffff');g.addColorStop(.65,'#159edc');g.addColorStop(1,'#1475a6');
    c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(4,-4,10,-4,10,3);c.bezierCurveTo(10,16,-10,16,-10,3);c.bezierCurveTo(-10,-4,-4,-4,0,-14);
    c.fillStyle=g;c.fill();c.lineWidth=2;c.strokeStyle='#fffceb';c.stroke();c.shadowBlur=0;
    dot(c,-3,1,2.7,'#edffff');c.restore();
  }
  function stamp(s,ids,ending=false){
    const c=cache.getContext('2d'),badges=labels.getContext('2d');c.save();
    badges.clearRect(0,0,1440,810);
    let g=c.createLinearGradient(0,0,600,810);
    g.addColorStop(0,'#184549');g.addColorStop(.5,'#387076');g.addColorStop(1,'#113c41');c.fillStyle=g;c.fillRect(0,0,1440,810);
    // 海図のような等高線と金粉
    for(let i=0;i<130;i++){
      c.beginPath();for(let a=0;a<1450;a+=10)c.lineTo(a,i*8-80+22*Math.sin(a/73+i*.069)+12*Math.cos(a/34+i*.11));
      c.lineWidth=1;c.strokeStyle='#fce98e18';c.stroke();
    }
    for(const {p,kind} of W.map){
      const seen=ending||s.seen.includes(p);
      const green=ending||s.road.includes(p)&&(kind!=='ruin'||s.tuned.includes(p))&&kind!=='spring';
      const [x,y]=points[p];Tiles.draw(c,seen?kind:'fog',x,y,R+.32,233+p*173,green);
      if(!seen){hex(c,x,y,R+.4);c.fillStyle='rgba(53,106,124,'+(.16+.035*(p%4))+')';c.fill()}
    }
    for(const e of s.edges){
      const a=Math.floor(e/200),b=e%200;
      line(c,a,b,ending?'#137e9966':'#865f4077',5);line(c,a,b,ending?'#a4f9ff':'#fff5bf',3,[4,4]);
    }
    for(const {p,kind,ruin} of W.map){
      const [x,y]=points[p],seen=s.seen.includes(p)||ending;
      if(!seen){
        if(ruin||kind==='spring'){
          glow(c,x,y,47,'#fffcaf');
          if(ruin){
            dot(c,x,y,14,'#35575d','#fff2ac');c.fillStyle='#ffdd75';star(c,x,y,11);
          }else{
            Tiles.draw(c,kind,x,y,R,5,false);
            label(badges,x,y+23,"샘",'#754b2f');
          }
        }
        continue;
      }
      if(ending||s.wild.some(a=>a.p===p))continue;
      const req=W.gate(s,p,ids), heal=s.run?W.refill(s,p):0;
      if(req) {hex(c,x,y,R-1);c.fillStyle='#441f2750';c.fill()}
      if(typeof kind==='number'&&!s.road.includes(p)){
        label(badges,x,y+19,W.genes[kind],req?'#833c34':'#125344');
      }
      if(kind==='arch'&&!s.road.includes(p))label(badges,x,y+19,"별의 문",req?'#68365a':'#125344');
      if(ruin||kind==='home'||kind==='well'||kind==='spring'){
        let title=ruin?(s.tuned.includes(p)?"빗소리 비석":"유적"):kind==='home'?"언덕":kind==='well'?"샘":"샘";
        if(heal&&(kind==='well'||s.tuned.includes(p)))title+='+'+heal;
        label(badges,x,y+19,title,kind==='well'||s.tuned.includes(p)?'#166577':kind==='home'?'#39703a':'#8b571e');
      }
    }
    c.restore();
  }
  function woods(c,t,s,ending){
    const sites=new Set(s.wild.map(a=>a.p));
    for(const p of sites){
      const [x,y]=points[p],trees=s.wild.filter(a=>a.p===p);
      const first=W.kid(s,trees[0].id);
      if(trees.length>1)Flora.tree(c,W.kid(s,trees[1].id),x+14,y+13,48,t);
      Flora.tree(c,first,x-(trees.length>1?9:0),y+15,62,t);
      if(!ending)label(c,x,y+20,trees.length>1?trees.length+"그루":first.name.split(" · ")[0]);
    }
  }
  function draw(c,t,s,state){
    c.drawImage(cache,0,0);
    const {ids,hover,reading,motion,ending}=state;
    const r=s.run;
    if(ending){
      woods(c,t,s,true);
      for(const e of s.edges){
        const a=points[Math.floor(e/200)],b=points[e%200];
        const u=(Math.sin(t*2+e)+1)/2;
        const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;
        glow(c,x,y,12,'#e7ffff');dot(c,x,y,2,'#efffff');
      }
      for(const p of [...s.tuned,W.spring,W.home]){
        const [x,y]=points[p],u=(t*.52+p*.17)%1;
        dot(c,x,y,78*u,'transparent','rgba(207,255,255,'+(1-u)+')',3*(1-u));
        glow(c,x,y,46,'#fffb99aa');c.fillStyle='#fffde0';star(c,x,y-7,10+8*u);
      }
      for(let i=0;i<200;i++){
        const x=(i*269)%1440,y=(i*349+330*t)%840;
        c.strokeStyle='#d8ffff88';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+14);c.stroke();
      }
      return;
    }
    const origin=reading?W.home:r.p;
    const pulse=Math.sin(t*3);
    for(const {p,ruin,drop:hasDrop} of W.map){
      const [x,y]=points[p];
      const bob=3*Math.sin(t*2+p);
      if(!s.seen.includes(p)){
        if(ruin||p===W.spring){
          c.fillStyle='#fff9bf';star(c,x+13,y-12,4+pulse*2);
          glow(c,x,y,27+pulse*8,'#ffdf7127');
        }else if(p%3===1){glow(c,x+21*Math.sin(p+t*.37),y,51,'#fffef565')}
        continue;
      }
      if(hasDrop&&!s.looted.includes(p)&&!r?.found.includes(p))drop(c,x,y-3+bob);
      if(ruin&&!s.tuned.includes(p)&&p!==r?.song){
        glow(c,x,y-24,26,'#ffe787');c.fillStyle='#fffef5';star(c,x,y-27+bob,10);
      }
    }
    woods(c,t,s,false);
    if(!reading){
      for(const p of W.around[origin]){
        const [x,y]=points[p],lock=W.gate(s,p,ids);
        if(lock)continue;
        hex(c,x,y,R-3);c.strokeStyle='#12665f';c.lineWidth=4.7;c.stroke();
        c.lineWidth=2.7;c.strokeStyle='#fff6bc';c.stroke();
        c.fillStyle='rgba(255,249,158,'+(.085+.06*pulse)+')';c.fill();
      }
      if(hover!==null){
        const route=W.path(s,origin,hover,ids);
        for(let i=0;i<route.length;i++) {
          const from=i?route[i-1]:origin;
          line(c,from,route[i],'#0a3c42',6.5);line(c,from,route[i],'#fff390',4,[6,5]);
        }
      }
    }
    if(hover!==null){
      hex(c,...points[hover],R-3);
      c.strokeStyle=W.gate(s,hover,ids)&&s.seen.includes(hover)?'#fc8c76':'#fff284';c.lineWidth=4;c.stroke();
    }
    c.drawImage(labels,0,0);
    if(reading)return;
    let [x,y]=points[origin],frac=1;
    if(motion){
      frac=Math.min(1,(performance.now()-motion.at)/motion.len);
      const [ax,ay]=points[motion.from];x=ax+(x-ax)*frac;y=ay+(y-ay)*frac-Math.sin(frac*Math.PI)*14;
    }
    dot(c,x,y,32,'#ffe7a887','#fffdd2',4);
    dot(c,x,y,34,'transparent','#b67327',2);
    const party=W.members(s);
    for(let i=party.length-1;i>=0;i--)Flora.kid(c,party[i],x+([0,-19,19][i]),y+(i?10:21),i?44:53,t,frac<1?'walk':'idle');
    c.save();c.translate(x,y-40+3*pulse);c.fillStyle='#ffe66a';c.strokeStyle='#553b1c';c.lineWidth=2;
    c.beginPath();c.moveTo(-9,-6);c.lineTo(9,-6);c.lineTo(0,4);c.closePath();c.fill();c.stroke();c.restore();
  }
  return {stamp,draw,points};
})();
