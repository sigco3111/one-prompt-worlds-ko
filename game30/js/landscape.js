// 盤面の地形から、向きを固定しない俯瞰の地形画を一度だけ描く。
(() => {
  'use strict';
  const SEA = '#216e80';
  const sat = n => n < 0 ? 0 : n > 1 ? 1 : n;
  const lerp = (a,b,t) => a + (b-a)*t;
  function sample(array, w, x, y) {
    const ix=x|0, iy=y|0, i=iy*w+ix;
    return lerp(lerp(array[i], array[i+1], x-ix),
                lerp(array[i+w], array[i+w+1], x-ix), y-iy);
  }
  function dice(seed) {
    return () => {
      seed = (Math.imul(seed,1664525)+1013904223) | 0;
      return (seed >>> 0) / 4294967296;
    };
  }

  // 地形を変えたタイルや微小な島でも、必ず中央に選択対象の陸または水を残す。
  // 近傍の実海岸線からの距離を求め、浜・砕波・遠浅の彩色に共用する。
  function bathymetry(world, map) {
    const {tiles,w,h} = world, W=w*8, H=h*8, n=W*H;
    const raw = atob(map.shore), rows = new Uint8Array(w*h*8);
    for(let i=0;i<raw.length;i+=10) {
      const offset=8*(raw.charCodeAt(i)+w*raw.charCodeAt(i+1));
      for(let j=0;j<8;j++) rows[offset+j] = raw.charCodeAt(i+j+2);
    }
    const mask=new Uint8Array(n), d=new Float32Array(n);
    for (let k=0; k<tiles.length; k++) {
      const {x,y,type}=tiles[k], land=type!=='sea';
      let coverage=0;
      for (let j=0; j<8; j++) coverage|=rows[k*8+j];
      for (let j=0; j<8; j++) for (let i=0; i<8; i++) {
        const r=(i-3.5)**2+(j-3.5)**2;
        let v=coverage ? !!(rows[k*8+j] & (128>>i)) : land;
        if (r<4) v = land;
        mask[(y*8+j)*W+x*8+i] = v;
      }
    }
    // 両方向からの距離変換。斜めを √2 とする。
    for(let i=0;i<n;i++) {
      d[i] = i%W && mask[i]!==mask[i-1] || (i>=W && mask[i]!==mask[i-W]) ? .5 : 99;
      if (i%W) d[i]=Math.min(d[i],d[i-1]+1);
      if (i>=W) d[i]=Math.min(d[i],d[i-W]+1);
      if (i>W && i%W && i%W!==W-1) d[i]=Math.min(d[i],d[i-W-1]+1.4143,d[i-W+1]+1.4143);
    }
    for(let i=n-1;i>=0;i--) {
      if(i%W!==W-1) d[i]=Math.min(d[i],mask[i]!==mask[i+1] ? .5 : d[i+1]+1);
      if(i+W<n) d[i]=Math.min(d[i],mask[i]!==mask[i+W] ? .5 : d[i+W]+1);
      if(i+W<n-1 && i%W && i%W!==W-1) d[i]=Math.min(d[i],d[i+W-1]+1.4143,d[i+W+1]+1.4143);
    }
    for(let i=0;i<n;i++) if(!mask[i]) d[i]=-d[i];
    // 距離場を平滑化。1点だけの小島は浅瀬にし、大きな海岸の角を取る。
    const tmp=d.slice();
    for(let j=0;j<2;j++) {
      for(let i=W;i<n-W;i++) {
        if(! (i%W) || i%W===W-1) continue;
        tmp[i]=(2*d[i]+d[i-1]+d[i+1])*.25;
      }
      for(let i=W;i<n-W;i++) d[i]=(2*tmp[i]+tmp[i-W]+tmp[i+W])*.25;
    }
    return d;
  }

  // 起伏、木立、草原、山の強さを別々に補間する。ノイズで植生の縁と尾根をほぐす。
  function landscape(world,map) {
    const {w,h,tiles}=world, W=w*8, H=h*8;
    const rand=dice(158206), paper=Float32Array.from({length:W*H},()=>rand()-.5);
    const noise=(x,y)=>sample(paper,W,Math.abs(x)%(W-2),Math.abs(y)%(H-2));
    const coast=bathymetry(world,map), height=new Float32Array(W*H);
    const grain=new Float32Array(W*H), woods=new Float32Array(W*H), peaks=new Float32Array(W*H);
    const woodsBase=new Float32Array(w*h), peakBase=new Float32Array(w*h), elev=new Float32Array(w*h*4);
    const meters=atob(map.relief);
    for(let i=0,j=0;i<w*h;i++) {
      const {x,y,type}=tiles[i];
      woodsBase[i]=type==='forest'?1:type==='mountain'?.45:type==='plain'?.10:type==='coast'?.24:0;
      peakBase[i]=type==='mountain'?1:type==='forest'?.23:type==='river'?.06:0;
      if(map.rows[y][x]==='.') continue;
      for(let s=0;s<4;s++) {
        const z=meters.charCodeAt(j++)/3;
        elev[2*x+(s>>1)+(2*y+s%2)*w*2]=Math.min(1.5,z*z/1900);
      }
    }
    for(let y=0,i=0;y<H;y++) for(let x=0;x<W;x++,i++) {
      const n0=noise(x*.09,y*.09), n1=noise(y*.18+19.5,x*.19+81), n2=noise(x*.45+74,y*.43+107);
      const n=n0*.50+n1*.30+n2*.15+paper[i]*.05;
      grain[i]=n;
      if(coast[i]<=-3) continue;
      const u=Math.max(0,Math.min(w-1.001,(x+.5)/8-.5+n*1.04));
      const v=Math.max(0,Math.min(h-1.001,(y+.5)/8-.5+n1*.56));
      const woods0=sample(woodsBase,w,u,v);
      const peak=sample(peakBase,w,u,v);
      const z=sample(elev,w*2,2*u+.5,2*v+.5);
      const ridge=1-2*Math.abs(n1+.24*n2+.14*paper[i]);
      woods[i]=sat(woods0+n*.65);
      peaks[i]=sat(peak*.88+Math.min(.32,z*.34)+n*.36);
      height[i]=(z*.41+.40*peak+.28*woods0+.16*n+ridge*(peak*.56+woods0*.13))*sat(.34+coast[i]/7);
    }
    // 外周の海の段差を目立たなくし、北西からの照明で山肌を描き起こす。
    const light=new Float32Array(W*H);
    for(let i=W+1;i<height.length-W-1;i++) {
      const dx=height[i+1]-height[i-1], dy=height[i+W]-height[i-W];
      light[i]=(dx+dy*1.12)/Math.sqrt(.17+dx*dx+dy*dy);
    }
    return {coast,light,height,woods,peaks,grain,W,H};
  }

  function paint(world, p=32) {
    const map=Geo.data(world);
    const {coast,light,height,woods,peaks,grain,W,H}=landscape(world,map);
    const canvas=document.createElement('canvas');
    const cw=canvas.width=world.w*p, ch=canvas.height=world.h*p;
    const ctx=canvas.getContext('2d',{alpha:false});
    const pixels=ctx.createImageData(cw,ch), buf=pixels.data, asia=world.h===110;
    const rand=dice(8362);
    // 重ね刷りの水紋、浅瀬、白波、浜。平滑化後の8分割格子単位。
    const bank=new Uint8ClampedArray(3*4096);
    for(let i=0;i<4096;i++) {
      const d=i/64;
      const shelf=Math.exp(-d*.108), shallows=Math.exp(-d*.29);
      const foam= Math.exp(-d*d*3) + .28*Math.exp(-((d-1.5)**2)*10)
        + .12*Math.exp(-((d-3.4)**2)*5) + .06*Math.exp(-((d-6.7)**2)*3);
      bank[3*i]=33+shelf*12+shallows*36+foam*157;
      bank[3*i+1]=110+shelf*53+shallows*29+foam*55;
      bank[3*i+2]=128+shelf*48+shallows*14+foam*39;
    }
    for(let y=0,k=0;y<ch;y++) {
      const v=Math.max(0,Math.min(H-1.001,(y+.5)*8/p-.5));
      const edgeY=Math.min(y,ch-y)/p;
      for(let x=0;x<cw;x++,k+=4) {
        const u=Math.max(0,Math.min(W-1.001,(x+.5)*8/p-.5));
        const n=sample(grain,W,u,v), speck=rand()-.5;
        const d=sample(coast,W,u,v)-.82*n-.15*speck;
        let r,g,b;
        if(d<0) {
          const edge=sat(Math.min(edgeY,x/p,(cw-x)/p)*.26);
          const i=Math.min(4095,(-d*64)|0)*3;
          const jitter=(n*20+speck*6)*edge;
          r=bank[i]+jitter*.76; g=bank[i+1]+jitter; b=bank[i+2]+jitter;
        } else {
          const shade=sample(light,W,u,v);
          const wood=sat((sample(woods,W,u,v)-.10)*1.24);
          const z=sample(height,W,u,v), rock=sample(peaks,W,u,v);
          const steppe=asia?sat((.30-v/H)*9+(.43-u/W)*4+n-.53)*sat((.23-v/H)*6+.54):0;
          const crag=sat((rock-.42)*2.26);
          const val=shade*(37+crag*17)+speck*16+n*42;
          r=175-wood*112+steppe*(44+wood*39)+val+n*37;
          g=194-wood*64+steppe*(wood*18-8)+val*.85;
          b=101-wood*18+steppe*7+val*.52-n*12;
          if(crag>0) {
            const snow=sat((z+shade*.14+speck*.11-1.20)*4.1);
            r=lerp(r,99+val*1.16+snow*92,crag);
            g=lerp(g,127+val*1.0+snow*74,crag);
            b=lerp(b,122+val*.89+snow*94,crag);
          }
          if(d<1.5) {
            const sand=sat(1.17-d*1.12);
            const base=speck*20+n*26+Math.min(0,shade*29);
            r=lerp(r,234+base,sand); g=lerp(g,212+base,sand); b=lerp(b,152+base,sand);
          }
        }
        buf[k]=r; buf[k+1]=g; buf[k+2]=b; buf[k+3]=255;
      }
    }
    ctx.putImageData(pixels,0,0);

    ctx.scale(p,p);
    ctx.lineJoin='round';
    ctx.lineCap='round';
    function stroke(path,width,color) {
      ctx.lineWidth=width;
      ctx.strokeStyle=color;
      ctx.stroke(path);
    }
    // 野に落ちる斑と草の畝。施設の田畑とは異なる淡い小片で地面の縮尺を出す。
    const blades=new Path2D(), shadow=new Path2D();
    for (const {x,y,type} of world.tiles) {
      if(type!=='plain' && type!=='coast' && type!=='river') continue;
      const u=x+rand(), v=y+rand(), j=(v*8|0)*W+(u*8|0);
      if(coast[j]<3.4 || woods[j]>.40) continue;
      const angle=grain[j]*7;
      const dx=Math.cos(angle), dy=Math.sin(angle);
      for(let i=0;i<12;i++) {
        const s=i/28, a=u-s*dy, b=v+s*dx, l=.12+rand()*.19;
        const path=rand()<.67?blades:shadow;
        path.moveTo(a,b);
        path.lineTo(a+dx*l,b+dy*l);
      }
    }
    stroke(blades,.029,'rgba(246,220,126,.27)');
    stroke(shadow,.024,'rgba(80,115,59,.14)');
    // 川筋の色を連続させるため、全流域の河岸を描いてから水を通す。
    const streams=map.rivers.map(([rank,raw])=>{
      const ps=raw.slice(0,2);
      for(let j=2;j<raw.length;j+=2) {
        const dx=raw[j]-raw[j-2], dy=raw[j+1]-raw[j-1];
        const count=Math.ceil(Math.hypot(dx,dy)/8);
        for(let m=1;m<count;m++) {
          const k=(rand()-.5)*.65/count;
          ps.push(raw[j-2]+dx*m/count-dy*k,raw[j-1]+dy*m/count+dx*k);
        }
        ps.push(raw[j],raw[j+1]);
      }
      const path=new Path2D();
      path.moveTo(ps[0]/32,ps[1]/32);
      for(let i=2;i<ps.length-2;i+=2) {
        path.quadraticCurveTo(ps[i]/32,ps[i+1]/32,(ps[i]+ps[i+2])/64,(ps[i+1]+ps[i+3])/64);
      }
      path.lineTo(ps[ps.length-2]/32,ps[ps.length-1]/32);
      return {path,width:.092+Math.max(0,8-rank)*.024};
    });
    for (const s of streams) stroke(s.path,s.width+.175,'rgba(67,122,77,.28)');
    for (const s of streams) stroke(s.path,s.width+.048,'#e3d29d');
    for (const s of streams) stroke(s.path,s.width,'#358c97');
    for (const s of streams) stroke(s.path,s.width*.47,'rgba(155,226,211,.59)');

    const sea=new Path2D(), field=new Path2D();
    let canopy=new Path2D(), leaves=new Path2D(), buds=new Path2D();
    // 一つのパスに数万個の樹冠を載せると重なり判定が急激に重くなるので分割する。
    function fillTrees() {
      ctx.fillStyle='rgba(15,60,52,.32)';
      ctx.fill(canopy);
      ctx.fillStyle='rgba(125,173,101,.46)';
      ctx.fill(leaves);
      ctx.fillStyle='rgba(189,197,104,.49)';
      ctx.fill(buds);
      canopy=new Path2D();
      leaves=new Path2D();
      buds=new Path2D();
    }
    for(const {x,y,type} of world.tiles) {
      if(x%12===0) fillTrees();
      if(type==='sea') {
        if(rand()>.32 || x===0 || y===0 || x===world.w-1 || y===world.h-1) continue;
        const u=x+rand(), v=y+rand(), s=.04+rand()*.15;
        if(coast[(v*8|0)*W+(u*8|0)]>-3) continue;
        for(let i=0;i<4;i++) {
          const a=u+rand()*.22, b=v+rand()*.17, l=s*rand();
          sea.moveTo(a-l,b);
          sea.quadraticCurveTo(a,b+.042,a+l,b);
        }
      } else if(type==='plain' || type==='forest' || type==='coast') {
        for(let i=0;i<(type==='forest'?34:13);i++) {
          const u=x+rand(), v=y+rand(), j=(v*8|0)*W+(u*8|0);
          if(coast[j]<2) continue;
          if(woods[j]+rand()*.19>.54) {
            const r=.039+rand()*.064;
            canopy.moveTo(u+1.37*r,v+.25*r);
            canopy.arc(u+.2*r,v+.25*r,r*1.17,0,Math.PI*2);
            const leaf=rand()>.21?leaves:buds;
            leaf.moveTo(u+r,v);
            leaf.lineTo(u-r*.08,v+.56*r);
            leaf.lineTo(u-r,v);
            leaf.lineTo(u-r*.9,v-r*.75);
            leaf.lineTo(u-r*.2,v-r*1.28);
            leaf.lineTo(u+.6*r,v-r*.69);
            leaf.closePath();
          } else {
            field.moveTo(u,v);
            field.lineTo(u+.035,v-.04);
          }
        }
      }
    }
    stroke(sea,.024,'rgba(194,238,227,.30)');
    stroke(field,.028,'rgba(237,222,145,.50)');
    fillTrees();
    return canvas;
  }
  Object.assign(Geo,{paint,SEA});
})();
