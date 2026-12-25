/* 夜光図譜 — シェーダー。海・岩・図版・光・仕上げ */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};

  const FULL = `in vec2 aPos; out vec2 vUv; void main(){ vUv=aPos*.5+.5; gl_Position=vec4(aPos,0.,1.); }`;

  // 海と岩で共通：画面 → 海の座標、深さごとの色、にじみ
  const COMMON = `
  uniform vec2 uRes,uCam; uniform float uZ,uT; uniform vec4 uWorld; // W,H,surface,Y0
  uniform sampler2D uField,uPaint,uLight,uNoise,uLut; uniform float uWarm,uGhost;
  vec2 world(){ vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y); return uCam+(p-uRes*.5)/uZ; }
  vec2 wuv(vec2 w){ return vec2(w.x/uWorld.x,(w.y-uWorld.w)/uWorld.y); }
  // 海面より上は、岩がしだいに細って島の頂になる
  float field(vec2 w){ vec2 u=wuv(w); float up=max(0.,uWorld.z-w.y); return texture(uField,vec2(u.x,max(u.y,.0004))).r+up*.62+up*.3*texture(uNoise,vec2(w.x/700.,.4)).r; }
  vec3 lut(float d,float row){ return texture(uLut,vec2(clamp(d,.002,.998),(row+.5)/8.)).rgb; }
  float lum(vec3 c){ return dot(c,vec3(.32,.5,.18)); }
  float bleed(vec2 w,out vec3 tint){ vec4 P=texture(uPaint,wuv(w))*smoothstep(-10.,70.,min(w.x,uWorld.x-w.x))*smoothstep(-10.,60.,w.y-uWorld.w); tint=P.a>.003?P.rgb/max(P.a,.003):vec3(0.);
    float n=texture(uNoise,w/760.).r, n2=texture(uNoise,w/210.+.37).g; float e=P.a+((n-.5)*.34+(n2-.5)*.2)*smoothstep(0.,.12,P.a);
    return smoothstep(.2,.42,e); }
  `;

  /* ---------- 海 ---------- */
  const WATER = COMMON + `
  in vec2 vUv; out vec4 o;
  float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  void main(){
    vec2 w=world(); float d=wuv(w).y; vec3 L=texture(uLight,vUv).rgb; float l=lum(L);
    vec3 tint; float p=bleed(w,tint); float n=texture(uNoise,w/1300.+vec2(uT*.0012,0.)).r, n2=texture(uNoise,w/420.-vec2(0.,uT*.002)).g;
    vec3 ink=lut(d,0.), wat=lut(d,1.);
    vec3 col=ink*(.82+.36*n);
    // 遠くの岩影（視差のある二枚）
    for(int i=0;i<2;i++){ float k=i==0?.3:.55; vec2 q=uCam*k+(w-uCam)*(i==0?1.25:1.)+vec2(700.*float(i),310.); float s=(texture(uNoise,q/vec2(2900.,3700.)).r-(i==0?.52:.45))*900.+(texture(uNoise,q/610.).g-.5)*110.;
      float m=smoothstep(10.,-26.,s); vec3 sh=i==0?ink*1.3+wat*.10:ink*.8+wat*.035; col=mix(col,sh,m*.7);
      float cl=abs(fract(-s/19.)-.5)*19.*uZ; float ln=smoothstep(2.,.5,cl)*smoothstep(-150.,-4.,s)*m; col+=lut(d,4.)*ln*(i==0?.035:.05); }
    // にじんだ色
    vec3 paint=wat*mix(vec3(1.),tint*1.5+.35,.34)*(.58+.62*n2);
    col=mix(col,paint*.66+col*.28,p*.82);
    // 光の筋（浅い海）
    float sh=max(0.,1.-(w.y-uWorld.z)/1900.); if(sh>0.){ float ax=w.x+w.y*.4; float r=texture(uNoise,vec2(ax/2600.+uT*.0011,.2+uT*.0016)).r*.6+texture(uNoise,vec2(ax/1150.-uT*.0017,.7)).g*.4;
      float bm=smoothstep(.44,.95,r); col+=vec3(.30,.55,.66)*bm*sh*sh*.42; col+=vec3(.04,.11,.15)*pow(sh,3.); }
    // 光に照らされた水は、版画の横線で濃淡がつく
    float yy=w.y+9.*sin(w.x*.011+uT*.22)+26.*n2; float ln=abs(fract(yy/9.5)-.5)*2.; float th=clamp(l*1.15,0.,.86); float hl=smoothstep(th,th-.35,ln)*smoothstep(.015,.09,l);
    col+=L*(.17+.15*hl);
    // マリンスノー
    for(int i=0;i<3;i++){ float fi=float(i), s=86.+46.*fi; vec2 g=(uCam+(w-uCam)*(1.+.28*fi)+vec2(sin(uT*.13+fi*2.)*22.,-uT*(5.+3.*fi)))/s; vec2 id=floor(g), f=fract(g)-.5; float h=h21(id+fi*31.7);
      vec2 of=vec2(h,h21(id+7.3))*.66-.33; float r=length(f-of)*s; float b=smoothstep(2.3-.4*fi,.5,r)*step(.36,h)*(.5+.5*sin(uT*(.4+h)+h*40.)); col+=b*(vec3(.05,.075,.09)+L*1.35+wat*p*.5); }
    // 海面と、その上の夜空
    float sf=uWorld.z+7.*sin(w.x*.013+uT*.8)+5.*sin(w.x*.031-uT*1.1); float a=w.y-sf;
    if(a<140.){ float under=smoothstep(140.,0.,a)*step(0.,a); float g=texture(uNoise,vec2(w.x/520.+uT*.01,uT*.012)).r; col+=vec3(.26,.5,.6)*under*under*(.22+.6*pow(g,2.4)); 
      float line=smoothstep(3.2,0.,abs(a)); col+=vec3(.75,.95,1.)*line*(.4+.7*g); if(a<0.) { col=mix(vec3(.010,.018,.046),vec3(.045,.095,.17),exp(a/520.)); col+=vec3(.020,.026,.052)*smoothstep(.45,.85,texture(uNoise,w/vec2(3600.,1500.)+.3).r);
        for(int i=0;i<3;i++){ float s=(i==0?46.:i==1?88.:150.)*max(1.,.5/uZ); vec2 g=w/s+float(i)*13.7, id=floor(g); float h=h21(id+float(i)*5.1); vec2 of=vec2(h21(id+2.3),h21(id+9.1))*.8+.1; float r=length(fract(g)-of)*s*uZ; float sz=.7+1.1*h*h; col+=mix(vec3(.72,.84,1.),vec3(1.,.9,.74),h21(id+4.4))*smoothstep(sz+.7,sz*.2,r)*step(.42,h)*(.22+.5*h*h)*(.72+.28*sin(uT*(.7+2.*h)+h*90.)); } } }
    o=vec4(col,1.);
  }`;

  /* ---------- 岩（距離場にそって彫る） ---------- */
  const ROCK = COMMON + `
  in vec2 vUv; out vec4 o;
  void main(){
    vec2 w=world(); float n=texture(uNoise,w/300.).r, nf=texture(uNoise,w/84.).g; float s=field(w)+(n-.5)*26.+(nf-.5)*9.;
    float px=1./uZ; float m=smoothstep(px*.9,-px*.9,s); if(m<=.001) discard;
    float dep=-s, d=wuv(w).y; float e=14.;
    vec2 g=vec2(field(w+vec2(e,0.))-field(w-vec2(e,0.)),field(w+vec2(0.,e))-field(w-vec2(0.,e))); g=normalize(g+1e-4);
    vec3 L=texture(uLight,vUv).rgb; vec2 t=1.6/vec2(textureSize(uLight,0)); float l=lum(L);
    vec2 lg=vec2(lum(texture(uLight,vUv+vec2(t.x,0.)).rgb)-lum(texture(uLight,vUv-vec2(t.x,0.)).rgb),-(lum(texture(uLight,vUv+vec2(0.,t.y)).rgb)-lum(texture(uLight,vUv-vec2(0.,t.y)).rgb)));
    float ndl=.5+.5*dot(g,normalize(lg+1e-5)); float up=.5-.5*g.y;
    vec3 tint; float p=bleed(w,tint);
    vec3 ink=lut(d,2.), lc=lut(d,4.);
    // 輪郭にそった彫り。奥ほど細く、まばら
    float sp=11.+dep*.045; float wob=(texture(uNoise,w/150.+.5).r-.5)*7.; float q=abs(fract((dep+wob)/sp)-.5)*sp; 
    float tone=(.35+.65*up)*exp(-dep/150.)+l*1.3*ndl*exp(-dep/210.); float tw=sp*.5*clamp(tone,0.,.82); float aa=px*.75;
    float cont=smoothstep(tw+aa,tw-aa,q)*smoothstep(0.,.12,tone);
    // 影側に斜めの彫りを重ねる
    float dg=abs(fract((w.x*.72+w.y*.7+wob*1.6)/9.)-.5)*9.; float hs=clamp((1.-up)*.62*exp(-dep/85.)-l*.4,0.,.6); float hat=smoothstep(4.5*hs+aa,4.5*hs-aa,dg)*step(.03,hs);
    float rim=smoothstep(3.4,0.,abs(s+1.6))*1.;
    vec3 col=ink*(.9+.3*n);
    vec3 lit=lc*(.12+.30*up)*exp(-dep/170.);
    col+=lit*cont*.95+lc*hat*.075+lc*rim*(.24+.4*up);
    col+=L*(cont*.62+rim*.95+.10)*(.35+.9*ndl)*exp(-dep/260.);
    // 手彩色：灯った場所の岩に色がもどる
    vec3 ca=lut(d,3.), cb=lut(d,5.); float sm=smoothstep(.42,.62,texture(uNoise,w/240.+.21).g+up*.14); 
    vec3 pc=mix(ca,cb,sm)*mix(vec3(1.),tint*1.7+.25,.4); pc*=(.5+.62*up)*exp(-dep/230.)+.05; float dots=smoothstep(.62,.7,texture(uNoise,w/52.).b)*exp(-dep/60.)*up; pc+=cb*dots*.5;
    vec3 inkc=pc*.24; vec3 pt=mix(pc,inkc,clamp(cont*.58+hat*.5,0.,1.)); pt+=mix(vec3(1.),tint,.5)*rim*.34*(.3+up); pt+=pc*L*1.7;
    col=mix(col,pt,p*.94);
    float a=m*mix(1.,.16+.5*cont*exp(-dep/90.)+.5*rim,uGhost);
    o=vec4(col*a,a);
  }`;

  /* ---------- 図版（インスタンス） ---------- */
  const SPRITE_VS = `
  in vec2 aPos; layout(location=1) in vec4 iA; // x,y,w,h
  layout(location=2) in vec4 iUV; layout(location=3) in vec4 iB; // rot, ax, ay, reveal
  layout(location=4) in vec4 iC; // alpha, flash, deform, phase
  layout(location=5) in vec4 iD; // amp, boost, flipY, layerDim
  layout(location=6) in vec3 iT;
  uniform vec2 uRes,uCam; uniform float uZ,uT; out vec2 vUv,vL; out vec4 vC; out vec3 vT; out vec2 vE; out vec2 vR;
  void main(){
    vec2 q=aPos; vec2 p=(q-iB.yz)*vec2(iA.z,iA.w*iD.z); int ty=int(iC.z+.5); float ph=iC.w, am=iD.x; float up=clamp(iB.z-q.y,0.,1.);
    if(ty==1){ float s=up*up; p.x+=am*s*(sin(uT*.8+ph)+.45*sin(uT*1.7+ph*2.3+up*2.2)); p.y+=am*.16*s*cos(uT*1.6+ph); }
    else if(ty==2){ float tl=1.-q.x; float k=.12+tl*tl; p.y+=am*k*sin(ph-tl*3.4)*iD.z; }
    else if(ty==3){ float c=sin(ph); float low=smoothstep(iB.z,1.,q.y); p.x*=1.+(.1*c)*(1.-low*.6); p.y*=1.-.07*c; p.x+=am*low*(sin(ph*.5+q.y*4.)+.5*sin(uT*1.1+q.y*7.)); }
    else if(ty==4){ p.y+=am*sin(ph+q.x*5.); }
    else if(ty==5){ float s=1.-q.y; p.x+=am*s*s*sin(uT*1.4+ph+s*3.); }
    float c=cos(iB.x), sn=sin(iB.x); vec2 r=vec2(p.x*c-p.y*sn,p.x*sn+p.y*c); vec2 sc=(iA.xy+r-uCam)*uZ;
    gl_Position=vec4(sc.x/uRes.x*2.,-sc.y/uRes.y*2.,0.,1.); vUv=mix(iUV.xy,iUV.zw,q); vL=(q-iB.yz)*vec2(abs(iA.z),iA.w)/max(abs(iA.z),iA.w); vC=vec4(iB.w,iC.x,iC.y,iD.w); vT=iT; vE=vec2(iD.y,ph); vR=q;
  }`;
  const SPRITE_FS = `
  uniform sampler2D uLine,uColor,uGlow,uLight,uNoise; uniform vec2 uRes; uniform vec3 uLineC,uInk; uniform float uT,uAmb;
  in vec2 vUv,vL; in vec4 vC; in vec3 vT; in vec2 vE; in vec2 vR; out vec4 o;
  void main(){
    vec4 ln=texture(uLine,vUv), cl=texture(uColor,vUv); vec3 gl=texture(uGlow,vUv).rgb; vec3 L=texture(uLight,gl_FragCoord.xy/uRes).rgb;
    float n=texture(uNoise,vR*.9+vE.y).r; float rv=smoothstep(0.,.22,vC.x*1.5-length(vL)-(n-.5)*.5); if(vC.x>=1.) rv=1.; if(vC.x<=0.) rv=0.;
    vec3 lc=uLineC*(uAmb+vE.x*.8)+L*1.05; float gt=.5+.5*sin(uT*1.6+vE.y*3.);
    vec3 un=uInk*ln.a+lc*(ln.r*.95+ln.g*.5)+ln.b*(vec3(.5,.72,.85)*(.34+.34*gt)+vec3(1.,.72,.3)*vE.x*1.4);
    vec3 li=cl.rgb*(.44+L*.6+vC.z*.5)+gl*vT*(.92+vC.z*2.6);
    float edge=smoothstep(.0,.5,rv)*(1.-smoothstep(.5,1.,rv)); vec3 c=mix(un,li,rv)+vT*edge*1.3*max(ln.a,cl.a); float a=mix(ln.a,cl.a,rv);
    c*=vC.w; o=vec4(c,a)*vC.y;
  }`;

  /* ---------- 光（加算） ---------- */
  const FX_VS = `
  in vec2 aPos; layout(location=1) in vec4 iA; layout(location=2) in vec4 iB; layout(location=3) in vec4 iC; // x,y,w,h / rot,r,g,b / type,p,q,s
  uniform vec2 uRes,uCam; uniform float uZ; out vec2 vP; out vec3 vCol; out vec4 vC; out vec2 vS;
  void main(){ vec2 q=(aPos-.5)*2.; vec2 p=q*iA.zw*.5; float c=cos(iB.x), s=sin(iB.x); vec2 r=vec2(p.x*c-p.y*s,p.x*s+p.y*c); vec2 sc=(iA.xy+r-uCam)*uZ; gl_Position=vec4(sc.x/uRes.x*2.,-sc.y/uRes.y*2.,0.,1.); vP=q; vCol=iB.yzw; vC=iC; vS=iA.zw*.5*uZ; }`;
  const FX_FS = `
  in vec2 vP; in vec3 vCol; in vec4 vC; in vec2 vS; out vec4 o; uniform float uT;
  void main(){ int t=int(vC.x+.5); float r=length(vP), a=0.; vec3 c=vCol;
    if(t==0){ float f=max(0.,1.-r); a=f*f*(.55+.45*f); }
    else if(t==1){ float px=1./vS.x; float th=max(vC.z,px*1.1); float d=abs(r-vC.y); a=smoothstep(th,0.,d)+vC.w*smoothstep(vC.y,vC.y*.2,r)*step(r,vC.y); a+=.35*exp(-d*14.)*step(r,1.)*(1.-r*.6); }
    else if(t==2){ float w=abs(vP.y); float hd=vC.y; float x=vP.x*.5+.5; float on=step(x,hd)*smoothstep(vC.z,vC.z+.14,x+.0001); a=(smoothstep(.22,0.,w)*1.4+exp(-w*5.)*.5)*on*vC.w; }
    else if(t==3){ vec2 p=abs(vP); float s=max(0.,1.-r); a=s*s*.7+max(0.,1.-p.x*18.-p.y*1.1)*max(0.,1.-p.y)+max(0.,1.-p.y*18.-p.x*1.1)*max(0.,1.-p.x); }
    else if(t==4){ float px=1./vS.x; a=smoothstep(max(.12,px*1.5),0.,abs(r-.82))*.8+smoothstep(.22,0.,length(vP-vec2(-.35,-.38)))*.9+.06*step(r,.82); }
    else if(t==5){ float an=atan(vP.y,vP.x); float k=6.2831853/6.; float hx=cos(floor(.5+an/k)*k-an)*r; float d=abs(hx-vC.y*.86); a=smoothstep(vC.z>0.?vC.z:.03,0.,d)+smoothstep(.014,0.,abs(hx-vC.y*.6))*.6+smoothstep(.01,0.,abs(sin(an*3.))*r)*step(hx,vC.y*.86)*step(vC.y*.6,hx)*.6; a*=vC.w; }
    else if(t==6){ float an=atan(vP.y,vP.x)/6.2831853; float lr=log(max(r,.004))*1.05; float s=abs(fract(lr*1.6-an+uT*.12)-.5); a=smoothstep(.13,0.,.5-s)*smoothstep(vC.y,vC.y*.55,r)*smoothstep(.02,.14,r)*vC.w; }
    else { a=smoothstep(1.,.3,r); }
    o=vec4(c*a,0.); }`;

  /* ---------- 線（糸・提灯の竿） ---------- */
  const LINE_VS = `layout(location=0) in vec2 aP; layout(location=1) in vec2 aUv; layout(location=2) in vec4 aC; layout(location=3) in vec2 aS; uniform vec2 uRes,uCam; uniform float uZ; out vec2 vUv; out vec4 vC; out vec2 vS;
  void main(){ vec2 s=(aP-uCam)*uZ; gl_Position=vec4(s.x/uRes.x*2.,-s.y/uRes.y*2.,0.,1.); vUv=aUv; vC=aC; vS=aS; }`;
  const LINE_FS = `in vec2 vUv; in vec4 vC; in vec2 vS; out vec4 o; uniform float uT;
  void main(){ float a=smoothstep(1.,.25,abs(vUv.y)); int t=int(vS.x+.5); // vS.y = 長さ
    if(t==1){ float s=fract(vUv.x*vS.y/15.-uT*1.5); a*=.3+.9*smoothstep(.5,.36,abs(s-.5)*1.4); }
    else if(t==2){ float s=fract(vUv.x*vS.y/9.); a*=smoothstep(.34,.2,abs(s-.5)); }
    else if(t==3){ a*=.55+.45*sin(vUv.x*vS.y*.02-uT*7.); }
    o=vec4(vC.rgb*vC.a*a,vC.a*a); }`;

  /* ---------- 仕上げ ---------- */
  const DOWN = `in vec2 vUv; out vec4 o; uniform sampler2D uS; uniform vec2 uP; uniform float uCut;
  void main(){ vec3 s=texture(uS,vUv).rgb*4.; s+=texture(uS,vUv+uP*vec2(1.,1.)).rgb+texture(uS,vUv+uP*vec2(-1.,1.)).rgb+texture(uS,vUv+uP*vec2(1.,-1.)).rgb+texture(uS,vUv+uP*vec2(-1.,-1.)).rgb; s/=8.;
    if(uCut>0.){ float m=max(s.r,max(s.g,s.b)); s*=smoothstep(uCut*.45,uCut*1.7,m); s=min(s,vec3(6.)); } o=vec4(s,1.); }`;
  const UP = `in vec2 vUv; out vec4 o; uniform sampler2D uS; uniform vec2 uP; uniform float uK;
  void main(){ vec3 s=(texture(uS,vUv+uP*vec2(-1.,0.)).rgb+texture(uS,vUv+uP*vec2(1.,0.)).rgb+texture(uS,vUv+uP*vec2(0.,1.)).rgb+texture(uS,vUv+uP*vec2(0.,-1.)).rgb)*2.;
    s+=texture(uS,vUv+uP*vec2(-.7,.7)).rgb+texture(uS,vUv+uP*vec2(.7,.7)).rgb+texture(uS,vUv+uP*vec2(.7,-.7)).rgb+texture(uS,vUv+uP*vec2(-.7,-.7)).rgb; o=vec4(s/12.*uK,1.); }`;
  const FINAL = `in vec2 vUv; out vec4 o; uniform sampler2D uS,uB,uNoise; uniform vec2 uRes; uniform float uT,uFade,uBloom,uWhite; uniform vec3 uFadeC;
  void main(){ vec3 c=texture(uS,vUv).rgb+texture(uB,vUv).rgb*uBloom; vec2 q=vUv-.5; float v=1.-dot(q,q)*.92; c*=v;
    // 光が重なって明るすぎる所は、色あいを保ったまま おさえる（白くつぶさない）
    float m=max(c.r,max(c.g,c.b)); if(m>1.05){ float s=(1.05+(m-1.05)/(1.+(m-1.05)*.80))/m; c*=mix(1.,s,.82); }
    c=c*(1.+c*.12)/(1.+c*.62); c=pow(max(c,0.),vec3(.94)); 
    float g=texture(uNoise,gl_FragCoord.xy/256.+fract(uT*vec2(3.1,7.7))).a-.5; c+=g*.016;
    c=mix(c,uFadeC,uFade); c=mix(c,vec3(1.,.985,.94),uWhite); o=vec4(c,1.); }`;

  YZ.SH = { FULL, COMMON, WATER, ROCK, SPRITE_VS, SPRITE_FS, FX_VS, FX_FS, LINE_VS, LINE_FS, DOWN, UP, FINAL };
})(typeof window !== 'undefined' ? window : globalThis);
