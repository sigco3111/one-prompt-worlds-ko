'use strict';
/* ほねおこし ― 空と地層の描画。
   ・動かない模様（土の色、奥の壁の色）は、場所ごとに一度だけ計算して「型紙」に残し、毎こまは光・輪郭・時間で変わるものだけを計算する。
   ・画面を 10×10 の升に分け、土の中／土のふち／空洞／空 に仕分けて、それぞれに要る計算だけをする（見えない所は計算しない）。
   掘った穴の形は型紙に入れない。輪郭はいつも、いまの地形から計算する。 */
(function (root) {
  const HO = root.HO, W = HO.W, GW = W.GW, GH = W.GH, GY0 = W.GY0;
  const T = 128;                                  // 型紙の1枚の大きさ（画素）
  const KIND = { C: { t: T, n: 2 }, W: { t: T / 2, n: 1 } };   // C 土（縮小した絵も持つ） W 奥の壁（なだらかなので、半分の細かさ）
  const ZMIN = .74;                               // ふつうに遊ぶあいだの、いちばん引いたカメラ
  const SB = 1.6, WB = .4;                        // 型紙に入れる明るさの上限（土・壁）

  const HEAD = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2D;
  uniform sampler2D uField; uniform sampler2D uNoise; uniform sampler2D uLayer; uniform sampler2D uLight; uniform sampler2D uTexC; uniform sampler2D uTexW; uniform sampler2D uMac; uniform sampler2D uCol;
  uniform vec2 uCam; uniform vec2 uView; uniform vec2 uRes; uniform float uTime; uniform float uWind; uniform float uDawn; uniform float uSurf; uniform float uVein; uniform float uL; uniform vec2 uCS; uniform float uCL;
  const vec2 GSZ=vec2(${GW}.,${GH}.); const float GY0=${GY0}.;
  vec2 fuv(vec2 p){ return (vec2(p.x,p.y-GY0)/10.+.5)/GSZ; }
  vec2 field(vec2 p){ return textureLod(uField,fuv(p),0.).rg; }
  float surfY(float x){ float a=(x-1500.)/330.,b=(x-560.)/300.,c=(x-2950.)/420.; return -150.*exp(-a*a)-70.*exp(-b*b)-60.*exp(-c*c)-12.*sin(x/170.)+6.*sin(x/61.); }
  vec4 nz(vec2 p){ return texture(uNoise,p); }
  vec3 soft(vec3 l){ float m=max(l.r,max(l.g,l.b)); return l/(1.+m*.62); }
  int layerOf(vec2 p){ return int(textureLod(uLayer,fuv(p),0.).r*255.+.5); }
  `;
  const PAL_SOIL = `
  const vec3 soilA[7]=vec3[7](vec3(.46,.30,.20),vec3(.62,.27,.18),vec3(.27,.32,.42),vec3(.17,.36,.41),vec3(.50,.60,.40),vec3(.30,.17,.18),vec3(.36,.25,.17));
  const vec3 soilB[7]=vec3[7](vec3(.60,.42,.27),vec3(.80,.45,.28),vec3(.40,.46,.57),vec3(.28,.50,.53),vec3(.78,.82,.54),vec3(.46,.24,.21),vec3(.52,.38,.24));
  const vec3 soilC[7]=vec3[7](vec3(.31,.20,.15),vec3(.44,.16,.13),vec3(.17,.20,.29),vec3(.11,.24,.31),vec3(.31,.42,.33),vec3(.19,.10,.13),vec3(.24,.16,.13));`;
  const PAL_RIM = `
  const vec3 rimC[7]=vec3[7](vec3(.88,.70,.42),vec3(1.,.66,.42),vec3(.62,.74,.92),vec3(.50,.88,.86),vec3(.98,.97,.80),vec3(1.,.52,.30),vec3(.96,.78,.48));`;
  const PAL_WALL = `
  const vec3 wallA[7]=vec3[7](vec3(.155,.098,.092),vec3(.200,.082,.088),vec3(.085,.105,.170),vec3(.055,.110,.180),vec3(.105,.190,.165),vec3(.120,.050,.072),vec3(.130,.085,.075));`;

  /* ---------- 型紙（場所だけで決まる模様） ---------- */
  const VS_TILE = `#version 300 es
  layout(location=0) in vec4 r; uniform vec2 uN; uniform float uU; out vec2 p;
  void main(){ vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1); p=(r.zw+k)*uU; gl_Position=vec4((r.xy+k)/uN*2.-1.,0.,1.); }`;
  const FS_TSOIL = HEAD + PAL_SOIL + PAL_RIM + `
  in vec2 p; out vec4 o;
  void main(){
    vec2 warp=(nz(p/150.).rg-.5)*9.+(nz(p/46.).rg-.5)*4.;
    float isBed=smoothstep(.47,.53,mix(field(p+warp),field(p),.35).g);
    int L=layerOf(p+(nz(p/130.).rg-.5)*46.); if(L>6) L=0;
    vec4 n=nz(p/760.); vec4 n2=nz(p/240.+vec2(.2,.7)); vec4 n3=nz(p/92.);
    // 地層のしま
    float yy=p.y+ (n.r-.5)*190.+p.x*.05;
    float band=nz(vec2(.37,yy/620.)).r; float band2=nz(vec2(.11+p.x*.00005,yy/170.)).g;
    vec3 c=mix(soilA[L],soilB[L],smoothstep(.30,.72,band*.55+band2*.45));
    c=mix(c,soilC[L],smoothstep(.56,.72,nz(vec2(.71,yy/330.)).r)*.75);
    float ln=abs(fract(yy/58.)-.5); c*=1.-.22*smoothstep(.06,.0,ln)*step(.45,nz(vec2(.9,floor(yy/58.)*.13)).b+.2);
    c*=.86+.30*(n2.r-.5)+.24*(n3.g-.5)+.10*(nz(p/23.).a-.5)*1.6;
    // 小石
    float cell=n2.a; float ped=smoothstep(.80,.84,cell); c=mix(c,mix(soilB[L],rimC[L],.28)*1.05,ped*.65);   // 小石のふちの線は細いので、ぼけないように毎こま描く（dirt）
    float ve=L==5?smoothstep(.035,.0,abs(n.g-.5))*smoothstep(.42,.6,n2.r):0.;      // 熱い筋（明るさは毎こま変わるので、場所だけを残す）
    float sp=nz(p/310.).b, ro=nz(vec2(p.x/420.,p.y/1100.)).g;
    if(L==3){ c+=vec3(.25,.75,.85)*smoothstep(.955,.985,sp)*.6; }
    if(L==0){ float rt=smoothstep(.028,.0,abs(ro-.5))*smoothstep(230.,20.,p.y-surfY(p.x)); c=mix(c,vec3(.52,.44,.26),rt*.6); }
    // 岩盤
    vec3 bc=vec3(.062,.066,.098); vec2 bp=p/vec2(330.,210.); float cr=nz(bp).a; float fac=nz(bp*.7+.4).r;
    bc*=.8+1.1*fac; bc+=vec3(.05,.06,.10)*smoothstep(.70,.76,cr); float hat=abs(fract((p.x+p.y*.8+n2.r*60.)/34.)-.5); bc*=1.-.24*smoothstep(.10,.02,hat);
    c=mix(c,bc,isBed);
    o=vec4(sqrt(clamp(c/${SB},0.,1.)),.5+.5*isBed-.5*ve*(1.-isBed));       // a：0 熱い筋 … .5 ふつうの土 … 1 岩盤
  }`;
  const FS_TWALL = HEAD + PAL_WALL + `
  in vec2 p; out vec4 o;
  void main(){
    vec4 n=nz(p/980.); vec4 n2=nz(p/310.+.3);
    vec2 wp=p+(n2.rg-.5)*90.; vec3 wc=vec3(0.); for(int i=0;i<8;i++){ float an=float(i)*.785; int q=layerOf(wp+vec2(cos(an),sin(an))*(i%2==0?26.:62.)); wc+=wallA[q>6?0:q]; }
    vec3 w=wc*.125*(.72+.62*n.r+.30*(n2.g-.5));
    float st=sin((p.y+n.r*150.+p.x*.06)*.075)*.5+.5; w*=.88+.20*smoothstep(.55,.9,st);
    o=vec4(sqrt(clamp(w/${WB},0.,1.)),1.);
  }`;
  /* 地形を大きくぼかした値（土の深さ）。掘ったまわりだけ計算しなおす */
  const FS_MAC = HEAD + `
  out vec4 o;
  void main(){ vec2 u=gl_FragCoord.xy/GSZ; o=vec4(textureLod(uField,u,3.4).r,textureLod(uField,u,4.6).r,0.,1.); }`;

  /* ---------- 毎こま ---------- */
  const VS_CELL = `#version 300 es
  layout(location=0) in vec4 r; uniform vec2 uCam; uniform vec2 uView;
  void main(){ vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1); vec2 q=(mix(r.xy,r.zw,k)-uCam)/uView*2.; gl_Position=vec4(q.x,-q.y,0.,1.); }`;
  /* 画面の列ごとに決まるもの：とおくの丘3つの高さと、地表の高さ */
  const HILL = `
  float hill(float x,float s){ vec3 l=max(vec3(0.),log2(s*512.*uView.x/uRes.x*vec3(1.,2.7,7.))); return textureLod(uNoise,vec2(x*s,.13),l.x).r*.62+textureLod(uNoise,vec2(x*s*2.7,.57),l.y).r*.26+textureLod(uNoise,vec2(x*s*7.,.81),l.z).g*.12; }
  float hillY(float x0,int i){ float fi=float(i); float pf=.10+.13*fi; float x=(x0-uCam.x)+uCam.x*pf; float base=-52.+fi*34.+(uCam.y+120.)*(1.-pf)*.85; return base-hill(x+fi*777.,.00022+.0001*fi)*(300.-62.*fi)+100.; }
  vec4 colOf(float x){ return vec4(hillY(x,0),hillY(x,1),hillY(x,2),surfY(x)); }`;
  const FS_COL = HEAD + HILL + `
  out vec4 o; void main(){ o=colOf(uCam.x+(gl_FragCoord.x/uRes.x-.5)*uView.x); }`;
  const MAIN = (col) => (col ? '' : HILL) + `
  out vec4 o; vec2 v; vec2 p; vec4 K;
  void at(){ v=gl_FragCoord.xy/uRes; p=uCam+(v-.5)*vec2(1.,-1.)*uView; K=vec4(1e4); if(uSurf>0.) K=${col ? 'texelFetch(uCol,ivec2(gl_FragCoord.x,0),0)' : 'colOf(p.x)'}; }
  float skyAt(float a,float b){ return uSurf>0.?1.-smoothstep(a,b,p.y-K.w):0.; }`;
  const FS_SKY = (col) => HEAD + MAIN(col) + `
  void main(){
    at(); vec2 q=(v-.5)*vec2(uView.x/uView.y,1.);
    float par=(uCam.y+150.)*.0006;
    // とおくの丘は手前から見て、かくれる所は計算しない
    vec3 m=smoothstep(vec3(-2.),vec3(2.),p.y-K.xyz); vec3 c=vec3(0.);
    if(m.z<1.&&m.y<1.&&m.x<1.){
      // 夕空
      float h=clamp(v.y+par*.9,0.,1.5);
      vec3 dusk=mix(vec3(.99,.63,.36),vec3(.86,.38,.36),smoothstep(.25,.52,h));
      dusk=mix(dusk,vec3(.42,.24,.42),smoothstep(.42,.80,h)); dusk=mix(dusk,vec3(.13,.13,.31),smoothstep(.70,1.15,h));
      vec3 dawn=mix(vec3(1.25,.92,.52),vec3(.62,.98,1.16),smoothstep(.22,.55,h)); dawn=mix(dawn,vec3(.14,.52,1.06),smoothstep(.48,1.1,h));
      c=mix(dusk,dawn,uDawn);
      vec2 sun=vec2(.34-uCam.x*.00006,-.16+par+uDawn*.22); float d=length(q-sun);
      c+=vec3(1.,.62,.30)*(.55*exp(-d*3.4))+vec3(1.,.86,.62)*smoothstep(.062,.055,d)*.9;
      // 雲
      float px=uCam.x*.00004, sl=log2(512./uRes.y);
      float cl=textureLod(uNoise,vec2(q.x*.21+px+uTime*.0006*(1.+uWind*2.),q.y*.72-par*.7),max(0.,sl-.474)).r*.7+textureLod(uNoise,vec2(q.x*.63+px+uTime*.0011*(1.+uWind*2.),q.y*2.1-par*2.),max(0.,sl+1.070)).r*.3;
      float cb=smoothstep(.52+uDawn*.08,.74+uDawn*.10,cl+.10*(1.-abs(h-.62)*2.2));
      vec3 cc=mix(mix(vec3(1.,.66,.48),vec3(.52,.28,.42),smoothstep(.3,.85,h)),mix(vec3(1.40,1.06,.80),vec3(1.16,1.18,1.20),smoothstep(.3,.8,h)),uDawn);
      c=mix(c,cc,cb*(.62-uDawn*.24));
      // 星
      if(h>.75&&uDawn<1.){ float st=textureLod(uNoise,q*1.7+vec2(px,0.),max(0.,sl+.766)).b; c+=vec3(.9,.9,1.)*smoothstep(.985,1.,st)*smoothstep(.75,1.05,h)*(1.-uDawn)*.8; }
    }
    for(int i=0;i<3;i++){ float fi=float(i); vec3 hc=mix(vec3(.62,.32,.40),vec3(.27,.15,.27),fi/2.); hc=mix(hc,mix(vec3(.48,.80,.92),vec3(.16,.48,.34),fi/2.),uDawn);
      hc+=vec3(.42,.20,.08)*(1.-uDawn)*smoothstep(26.,0.,p.y-K[i])*.35; c=mix(c,hc,m[i]); }
    o=vec4(c,1.);
  }`;
  const FS_WALL = (col) => HEAD + MAIN(col) + `
  void main(){
    at(); vec3 w=textureLod(uTexW,p*uCS,0.).rgb; w*=w*${WB};
    w*=1.-.35*smoothstep(.60,.75,textureLod(uNoise,p/310.+.3,max(0.,uL-8.276)).b);   // 細かな点々は、ぼけないように毎こま計算する
    vec2 fu=fuv(p); float ao=1.-.62*smoothstep(.05,.62,max(textureLod(uField,fu,1.6).r,textureLod(uField,fu-vec2(0.,2.6/GSZ.y),1.6).r*.9));
    vec3 lt=soft(textureLod(uLight,v,0.).rgb);
    vec3 amb=mix(vec3(.50,.52,.66),vec3(1.15,.90,.76),skyAt(-10.,300.));
    float a=uSurf>0.?smoothstep(K.w-4.,K.w+3.,p.y):1.;
    o=vec4(w*ao*(amb+lt*2.6)*a,a);
  }`;
  const LIT = `
  vec3 dirt(){ vec4 q=textureLod(uTexC,p*uCS,uCL); vec3 c=q.rgb*q.rgb*${SB}; float k=textureLod(uNoise,p/240.+vec2(.2,.7),max(0.,uL-7.907)).a; c*=1.-.35*smoothstep(.74,.80,k)*(1.-smoothstep(.80,.84,k))*min(1.,2.-q.a*2.);
    if(uVein>0.) c+=vec3(1.,.34,.10)*max(0.,1.-q.a*2.)*(.55+.30*sin(uTime*1.3+textureLod(uNoise,p/760.,max(0.,uL-9.570)).r*20.)); return c; }
  vec3 ambAt(float sky){ return mix(vec3(.42,.43,.55),mix(vec3(1.02,.76,.62),vec3(1.05,1.05,1.),uDawn),sky); }`;
  /* 土の中（ふちから離れていて、すきまのない所） */
  const FS_SOLID = (col) => HEAD + MAIN(col) + LIT + `
  void main(){
    at(); vec2 mc=textureLod(uMac,fuv(p),0.).rg; float inside=smoothstep(.45,1.,mc.r), deep=smoothstep(.5,1.,mc.g);
    vec3 lt=soft(textureLod(uLight,v,0.).rgb); float sky=skyAt(-20.,260.);
    o=vec4(dirt()*(ambAt(sky)*(1.-.42*deep*(1.-sky*.6))+lt*(1.7-.9*inside)),1.);
  }`;
  /* 土のふち */
  const FS_EDGE = (col) => HEAD + PAL_RIM + MAIN(col) + LIT + `
  float solidAt(vec2 q){ vec2 f=field(q); return max(f.r,f.g); }
  float lum(vec2 u){ return dot(textureLod(uLight,u,0.).rgb,vec3(.4)); }
  void main(){
    at();
    vec2 warp=(textureLod(uNoise,p/150.,max(0.,uL-7.229)).rg-.5)*9.+(textureLod(uNoise,p/46.,max(0.,uL-5.524)).rg-.5)*4.;
    vec2 f=mix(field(p+warp),field(p),.35);
    float soil=f.r, bed=f.g; float d=max(soil,bed);
    float aw=max(.018,.063*uView.y/900.);
    float al=smoothstep(.5-aw,.5+aw,d);
    if(al<=0.003){ o=vec4(0.); return; }
    float isBed=smoothstep(.47,.53,bed);
    vec2 mc=textureLod(uMac,fuv(p),0.).rg; float inside=smoothstep(.45,1.,mc.r), deep=smoothstep(.5,1.,mc.g);
    vec3 lt=soft(textureLod(uLight,v,0.).rgb); float sky=skyAt(-20.,260.); vec3 amb=ambAt(sky);
    vec3 col=dirt()*(amb*(1.-.42*deep*(1.-sky*.6))+lt*(1.7-.9*inside));
    if(d<.97){
      int L=layerOf(p+(textureLod(uNoise,p/130.,max(0.,uL-7.022)).rg-.5)*46.); if(L>6) L=0;
      float e=6.; vec2 fd=vec2(solidAt(p+vec2(e,0.))-solidAt(p-vec2(e,0.)),solidAt(p+vec2(0.,e))-solidAt(p-vec2(0.,e)));
      vec2 nn=-fd/(length(fd)+.0001);                         // 空いている方を向く
      float edge=1.-smoothstep(.5,.97,d); float top=max(0.,-nn.y);
      vec2 lp=3./vec2(textureSize(uLight,0)); float l0=dot(lt,vec3(.4));
      vec2 lg=vec2(lum(v+vec2(lp.x,0.))-lum(v-vec2(lp.x,0.)),lum(v-vec2(0.,lp.y))-lum(v+vec2(0.,lp.y)));
      float facing=clamp(dot(normalize(lg+1e-5),nn),-1.,1.)*smoothstep(.0,.05,length(lg));
      vec3 rim=mix(rimC[L],vec3(.42,.46,.66),isBed);
      col+=rim*edge*(.08+.42*top*(sky*.8+l0*1.1)+max(0.,facing)*l0*.95)*(1.-.35*isBed);
      col*=1.-.55*smoothstep(.62,.5,d)*(1.-top*.75);
    }
    // 地表の草
    if(uSurf>0.&&p.y-K.w<30.){
      float gd=p.y-K.w; float gr=textureLod(uNoise,vec2(p.x/70.,.4),max(0.,uL-6.129)).a*.5+textureLod(uNoise,vec2(p.x/19.,.8),max(0.,uL-4.248)).a*.6;
      float g=smoothstep(3.,0.,gd-9.-gr*15.)*smoothstep(.45,.55,soil); vec3 gc=mix(vec3(.36,.40,.16),vec3(.80,.66,.26),smoothstep(12.,-2.,gd))*(.8+.4*gr); gc=mix(gc,gc*vec3(.75,1.25,.8),uDawn);
      col=mix(col,gc*(amb+lt*.8),g*(1.-isBed));
    }
    o=vec4(col*al,al);
  }`;

  class Ground {
    constructor(G) {
      this.G = G; const gl = this.gl = G.gl; const c = G.hdr, P = (fs) => G.prog(VS_CELL, fs);
      this.pTC = G.prog(VS_TILE, FS_TSOIL); this.pTW = G.prog(VS_TILE, FS_TWALL); this.pMac = G.prog(G.VS_FULL, FS_MAC); if (c) this.pCol = G.prog(G.VS_FULL, FS_COL);
      this.pSky = P(FS_SKY(c)); this.pWall = P(FS_WALL(c)); this.pSolid = P(FS_SOLID(c)); this.pEdge = P(FS_EDGE(c));
      this.MAXR = 40000; this.L = {}; for (const k of ['sky', 'wallS', 'wall', 'solid', 'edge', 'tile']) this.L[k] = { a: new Float32Array((k === 'sky' || k === 'tile' ? 2000 : this.MAXR) * 4), n: 0, off: 0 };
      this.vao = gl.createVertexArray(); this.vb = gl.createBuffer(); this.vbSize = 0; gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 1); gl.bindVertexArray(null);
      const n = GW * GH; this.tField = G.tex(GW, GH, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, new Uint8Array(n * 2), { mip: true }); this.tLayer = G.tex(GW, GH, gl.R8, gl.RED, gl.UNSIGNED_BYTE, null, { near: true }); this.mac = G.fbo(GW, GH);
      this.soil0 = new Uint8Array(n); this.bed0 = new Uint8Array(n); this.layer0 = new Uint8Array(n); this.cls = new Uint8Array(n); this.up = new Uint8Array(n * 2); this.fresh = true;
      this.sLo = new Float32Array(GW); this.sHi = new Float32Array(GW); for (let i = 0; i < GW; i++) { let a = 1e9, b = -1e9; for (let k = 0; k <= 4; k++) { const y = W.surf(i * 10 + k * 2.5); a = Math.min(a, y); b = Math.max(b, y); } if (i === 0 || i >= GW - 2) { a = Math.min(a, -19); b = Math.max(b, 19); } this.sLo[i] = a - .5; this.sHi[i] = b + .5; }
      this.NX = this.NY = 0; this.S = 0; this.vein = [1e9, 1e9, -1e9, -1e9]; this.fills = 0;
    }

    /* ---------- 地形 → GPU ---------- */
    setLayer(g) {
      const gl = this.gl, a = g.layer, b = this.layer0; let same = !this.fresh; for (let i = 0; same && i < a.length; i++) if (a[i] !== b[i]) same = false; if (same) return;
      b.set(a); gl.bindTexture(gl.TEXTURE_2D, this.tLayer); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RED, gl.UNSIGNED_BYTE, a);
      const v = this.vein = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < a.length; i++) if (a[i] === 5) { const x = i % GW * 10, y = ((i / GW) | 0) * 10 + GY0; if (x < v[0]) v[0] = x; if (y < v[1]) v[1] = y; if (x > v[2]) v[2] = x; if (y > v[3]) v[3] = y; }
      this.wipe();
    }
    /* 前に送った地形と見くらべて、変わった範囲だけを送る（どこから変えられても、取りこぼさない） */
    setField(g) {
      const n = GW * GH, S = g.soil, B = g.bed, s0 = this.soil0, b0 = this.bed0; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; let bx0 = 1e9, by0 = 1e9, bx1 = -1, by1 = -1;
      if (this.view !== S) { this.view = S; const q = (a) => new Uint32Array(a.buffer, a.byteOffset, n >> 2); this.w = [q(S), q(B), q(s0), q(b0)]; }
      const [ws, wb, vs, vb] = this.w;
      const mark = (i, bed) => { const x = i % GW, y = (i / GW) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (bed) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; } };
      if (this.fresh) { mark(0, true); mark(n - 1, true); }
      else {
        for (let k = 0, m = n >> 2; k < m; k++) if (ws[k] !== vs[k] || wb[k] !== vb[k]) for (let i = k * 4, e = i + 4; i < e; i++) { if (S[i] !== s0[i]) mark(i, false); if (B[i] !== b0[i]) mark(i, true); }
        for (let i = n & ~3; i < n; i++) if (S[i] !== s0[i] || B[i] !== b0[i]) mark(i, true);
      }
      if (x1 < 0) return; this.fresh = false; const gl = this.gl, w = x1 - x0 + 1, h = y1 - y0 + 1, u = this.up; let k = 0;
      for (let j = y0; j <= y1; j++) for (let i = j * GW + x0, e = i + w; i < e; i++) { u[k++] = s0[i] = S[i]; u[k++] = b0[i] = B[i]; }
      gl.bindTexture(gl.TEXTURE_2D, this.tField); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, w, h, gl.RG, gl.UNSIGNED_BYTE, u, 0); gl.generateMipmap(gl.TEXTURE_2D);
      this.classify(Math.max(0, x0 - 2), Math.max(0, y0 - 2), Math.min(GW - 1, x1 + 1), Math.min(GH - 1, y1 + 1));
      this.macDirty = this.macDirty ? [Math.min(this.macDirty[0], x0), Math.min(this.macDirty[1], y0), Math.max(this.macDirty[2], x1), Math.max(this.macDirty[3], y1)] : [x0, y0, x1, y1];
      if (bx1 >= 0) this.wipe(bx0 * 10 - 20, by0 * 10 + GY0 - 20, bx1 * 10 + 20, by1 * 10 + GY0 + 20);
    }
    /* 升の仕分け：まわり（ゆがみのぶんを含む）が全部つまっていれば 2、全部空いていれば 0、ほかは 1 */
    classify(i0, j0, i1, j1) {
      const S = this.soil0, B = this.bed0, C = this.cls;
      for (let j = j0; j <= j1; j++) { const a = Math.max(0, j - 1), b = Math.min(GH - 1, j + 2);
        for (let i = i0; i <= i1; i++) { const c = Math.max(0, i - 1), d = Math.min(GW - 1, i + 2); let lo = 255, hi = 0; for (let y = a; y <= b; y++) for (let k = y * GW + c, e = y * GW + d; k <= e; k++) { const s = S[k], q = B[k]; if (s < lo) lo = s; if (s > hi) hi = s; if (q > hi) hi = q; } C[j * GW + i] = lo >= 248 ? 2 : hi <= 48 ? 0 : 1; } }
    }

    /* その場所の升の種類（0 空洞 1 ふち 2 土の中） */
    at(x, y) { let i = x / 10, j = (y - GY0) / 10; i = i < 0 ? 0 : i > GW - 2 ? GW - 2 : i | 0; j = j < 0 ? 0 : j > GH - 2 ? GH - 2 : j | 0; return this.cls[j * GW + i]; }

    /* ---------- 型紙 ---------- */
    wipe(x0, y0, x1, y1) { // 型紙をやぶく（範囲なしなら全部）
      if (!this.keyC || !this.S) return; if (x0 === undefined) { this.keyC.fill(-1); this.keyW.fill(-1); return; }
      const u = T / this.S; for (let tj = Math.floor(y0 / u); tj <= Math.floor(y1 / u); tj++) for (let ti = Math.floor(x0 / u); ti <= Math.floor(x1 / u); ti++) { const s = this.slot(ti, tj); if (this.keyC[s] === this.key(ti, tj)) this.keyC[s] = -1; }
    }
    key(ti, tj) { return (tj + 4096) * 16384 + ti + 8192; }
    slot(ti, tj) { const NX = this.NX, NY = this.NY; return ((tj % NY + NY) % NY) * NX + (ti % NX + NX) % NX; }
    /* 画面の細かさに合わせて、型紙の細かさと枚数を決める */
    fit(c) {
      const G = this.G, gl = this.gl, wz = c.w * c.z, hz = c.h * c.z, sig = G.w + ',' + G.h + ',' + Math.round(wz) + ',' + Math.round(hz);
      if (sig !== this.sig) {
        this.sig = sig; let S0 = Math.max(.75, Math.ceil(G.h * 1.18 / hz * 1.1 * 4) / 4); const max = gl.getParameter(gl.MAX_TEXTURE_SIZE); let nx, ny; for (;;) { nx = Math.ceil((wz / ZMIN + 30) * S0 / T) + 2; ny = Math.ceil((hz / ZMIN + 30) * S0 / T) + 2; if (Math.max(nx, ny) * T <= max || S0 <= .5) break; S0 -= .25; } this.S0 = S0;
        if (nx !== this.NX || ny !== this.NY) {
          this.NX = nx; this.NY = ny; for (const k in KIND) { const o = this['t' + k], q = KIND[k]; if (o) { gl.deleteTexture(o.t); o.f.forEach((f) => gl.deleteFramebuffer(f)); } const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, q.n, gl.RGBA8, nx * q.t, ny * q.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const f = [0, 1].slice(0, q.n).map((l) => { const b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, l); return b; }); this['t' + k] = { t, f }; }
          this.keyC = new Float64Array(nx * ny).fill(-1); this.keyW = new Float64Array(nx * ny).fill(-1); this.need = new Uint8Array(nx * ny); this.S = 0;
        }
      }
      let S = this.S0; while ((c.w * S / T + 2.1 > this.NX || c.h * S / T + 2.1 > this.NY) && S > .01) S /= 2; if (S !== this.S) { this.S = S; this.wipe(); }
    }
    want(x0, y0, x1, y1, bit) { const u = this.S / T, m = 3 / this.S, a = Math.floor((x0 - m) * u), b = Math.floor((x1 + m) * u), c = Math.floor((y0 - m) * u), d = Math.floor((y1 + m) * u); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) this.need[this.slot(i, j)] |= bit; }
    fill(kind, bit, P) {
      const gl = this.gl, c = this.G.cam, u = T / this.S, L = this.L.tile, K = this['key' + kind]; L.n = 0; const v = this.vis, m = 3 / this.S; const i0 = Math.floor((v[0] - m) / u), i1 = Math.floor((v[2] + m) / u), j0 = Math.floor((v[1] - m) / u), j1 = Math.floor((v[3] + m) / u);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const s = this.slot(i, j), k = this.key(i, j); if (!(this.need[s] & bit) || K[s] === k) continue; K[s] = k; const a = L.a, n = L.n++ * 4; a[n] = s % this.NX; a[n + 1] = (s / this.NX) | 0; a[n + 2] = i; a[n + 3] = j; }
      if (!L.n) return; this.fills += L.n; gl.disable(gl.BLEND); gl.useProgram(P.p); this.common(P); gl.uniform2f(P.u.uN, this.NX, this.NY); gl.uniform1f(P.u.uU, u); this.send([L]);
      const q = KIND[kind]; for (let l = 0; l < q.n; l++) { gl.bindFramebuffer(gl.FRAMEBUFFER, this['t' + kind].f[l]); gl.viewport(0, 0, this.NX * q.t >> l, this.NY * q.t >> l); this.drawList(L); }
    }

    /* ---------- 升を集める ---------- */
    put(L, x0, y0, x1, y1) { if (L.n >= this.MAXR) return; const a = L.a, k = L.n++ * 4; a[k] = x0; a[k + 1] = y0; a[k + 2] = x1; a[k + 3] = y1; }
    collect(c) {
      const L = this.L; for (const k in L) L[k].n = 0; this.need.fill(0); const X0 = c.x - c.w / 2 - 1, X1 = c.x + c.w / 2 + 1, Y0 = c.y - c.h / 2 - 1, Y1 = c.y + c.h / 2 + 1; this.vis = [X0, Y0, X1, Y1]; this.surf = Y0 < 330 ? 1 : 0;
      const cl = (v, m) => v < 0 ? 0 : v > m ? m : v; const i0 = cl(Math.floor(X0 / 10), GW - 2), i1 = cl(Math.floor(X1 / 10), GW - 2), j0 = cl(Math.floor((Y0 - GY0) / 10), GH - 2), j1 = cl(Math.floor((Y1 - GY0) / 10), GH - 2); const C = this.cls;
      if (Y0 < 30) { const st = 20; for (let x = Math.floor(X0 / st) * st; x < X1; x += st) { let b = -1e9; for (let k = 0; k <= 4; k++) b = Math.max(b, W.surf(x + k * 5)); b = Math.min(Y1, b + 5); if (b > Y0) this.put(L.sky, x, Y0, x + st, b); } }
      for (let j = j0; j <= j1; j++) {
        let y0 = j * 10 + GY0, y1 = y0 + 10; if (j === j0 && y0 > Y0) y0 = Y0; if (j === j1 && y1 < Y1) y1 = Y1; const near = y0 < 60, row = j * GW; let kind = -1, xs = 0;
        for (let i = i0; i <= i1 + 1; i++) {
          let k = -1; if (i <= i1) { k = C[row + i]; if (near) { if (k === 2) { if (y0 < this.sHi[i] + 31) k = 5; } else if (y1 < this.sLo[i] - 6) k = k ? 6 : 7; else if (y0 < this.sHi[i] + 4) k += 3; } }
          if (k === kind) continue; const x = i > i1 ? Math.max(i * 10, X1) : i * 10;
          if (kind >= 0) { // 0 空洞 1 ふち 2 土の中 3 空洞(地表) 4 ふち(地表) 5 土の中(地表) 6 ふち(空) 7 空
            if (kind === 0) this.put(L.wall, xs, y0, x, y1); else if (kind === 1) { this.put(L.wall, xs, y0, x, y1); this.put(L.edge, xs, y0, x, y1); } else if (kind === 2) this.put(L.solid, xs, y0, x, y1);
            else if (kind === 3) this.put(L.wallS, xs, y0, x, y1); else if (kind === 4) { this.put(L.wallS, xs, y0, x, y1); this.put(L.edge, xs, y0, x, y1); } else if (kind < 7) this.put(L.edge, xs, y0, x, y1);
            const bit = [2, 3, 1, 2, 3, 1, 1, 0][kind]; if (bit) this.want(Math.max(xs, X0), y0, Math.min(x, X1), y1, bit);
          }
          kind = k; xs = i === i0 ? Math.min(i * 10, X0) : i * 10;
        }
      }
    }
    send(lists) { const gl = this.gl; let n = 0; for (const l of lists) { l.off = n * 16; n += l.n; } gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); if (n > this.vbSize) { this.vbSize = Math.ceil(n * 1.5) + 256; } gl.bufferData(gl.ARRAY_BUFFER, this.vbSize * 16, gl.STREAM_DRAW); for (const l of lists) if (l.n) gl.bufferSubData(gl.ARRAY_BUFFER, l.off, l.a, 0, l.n * 4); }
    drawList(l) { if (!l.n) return; const gl = this.gl; gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, l.off); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, l.n); }
    common(P) { // どの描画でも同じ値
      const gl = this.gl, G = this.G, u = P.u, c = G.cam, e = this.env; const t = [['uField', this.tField], ['uNoise', G.tNoise], ['uLight', G.fL.t], ['uLayer', this.tLayer], ['uTexC', this.tC && this.tC.t], ['uTexW', this.tW && this.tW.t], ['uMac', this.mac.t], ['uCol', this.col && this.col.t]];
      for (let i = 0; i < t.length; i++) if (u[t[i][0]]) { G.bind(i, t[i][1]); gl.uniform1i(u[t[i][0]], i); }
      if (u.uCam) gl.uniform2f(u.uCam, c.x, c.y); if (u.uView) gl.uniform2f(u.uView, c.w, c.h); if (u.uRes) gl.uniform2f(u.uRes, G.w, G.h); if (u.uTime) gl.uniform1f(u.uTime, e.time); if (u.uWind) gl.uniform1f(u.uWind, e.wind); if (u.uDawn) gl.uniform1f(u.uDawn, e.dawn);
      if (u.uSurf) gl.uniform1f(u.uSurf, this.surf); if (u.uL) gl.uniform1f(u.uL, Math.log2(512 * c.h / G.h)); if (u.uCS) gl.uniform2f(u.uCS, this.S / (this.NX * T), this.S / (this.NY * T)); if (u.uCL) gl.uniform1f(u.uCL, Math.min(1, Math.max(0, Math.log2(this.S * c.h / G.h) + this.bias)));
      if (u.uVein) { const b = this.vein, v = this.vis; gl.uniform1f(u.uVein, v[2] > b[0] - 60 && v[0] < b[2] + 60 && v[3] > b[1] - 60 && v[1] < b[3] + 60 ? 1 : 0); }
    }
    run(P, l) { if (!l.n) return; this.gl.useProgram(P.p); this.common(P); this.gl.bindVertexArray(this.vao); this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.vb); this.drawList(l); }
    back(env) {
      const gl = this.gl, G = this.G, c = G.cam, L = this.L; this.env = env; this.fit(c); this.collect(c); gl.disable(gl.BLEND);
      if (this.macDirty) { const [x0, y0, x1, y1] = this.macDirty, m = 90; this.macDirty = null; gl.bindFramebuffer(gl.FRAMEBUFFER, this.mac.f); gl.viewport(0, 0, GW, GH); gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.max(0, x0 - m), Math.max(0, y0 - m), x1 - x0 + 1 + m * 2, y1 - y0 + 1 + m * 2); gl.useProgram(this.pMac.p); this.common(this.pMac); gl.bindVertexArray(G.full); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST); }
      this.fill('C', 1, this.pTC); this.fill('W', 2, this.pTW);
      if (this.surf && this.pCol) { if (!this.col || this.col.w !== G.w) { if (this.col) { gl.deleteFramebuffer(this.col.f); gl.deleteTexture(this.col.t); } const t = G.tex(G.w, 1, gl.RGBA32F, gl.RGBA, gl.FLOAT, null, { near: true }), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); this.col = { t, f, w: G.w }; } gl.bindFramebuffer(gl.FRAMEBUFFER, this.col.f); gl.viewport(0, 0, G.w, 1); gl.useProgram(this.pCol.p); this.common(this.pCol); gl.bindVertexArray(G.full); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      this.send([L.sky, L.wall, L.wallS, L.solid, L.edge]); gl.bindFramebuffer(gl.FRAMEBUFFER, G.fS.f); gl.viewport(0, 0, G.w, G.h);
      this.run(this.pSky, L.sky); this.run(this.pWall, L.wall); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.run(this.pWall, L.wallS);
    }
    front() { const gl = this.gl; gl.disable(gl.BLEND); this.run(this.pSolid, this.L.solid); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.run(this.pEdge, this.L.edge); }
  }
  Ground.prototype.bias = -.35;                   // 型紙の細かさの選び方（0＝画面と同じ細かさ。小さいほど、くっきり）
  HO.Ground = Ground;
})(window);
