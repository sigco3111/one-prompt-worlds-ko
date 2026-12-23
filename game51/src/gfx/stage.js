// 舞台：海に突き出た大灯台の露台。空と海は1枚の天球で描き、石畳・灯室・鎖と名札は立体で置く
import * as THREE from 'three';
import { L, ENV_GLSL } from './light.js'; import { rng } from '../math.js';
const NOISE = /* glsl */`
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float f2(vec2 p){ return 0.5*n2(p)+0.25*n2(p*2.03+7.1)+0.125*n2(p*4.1+3.3)+0.0625*n2(p*8.2+1.7); }`;
export const SUN = new THREE.Vector3(0.62, 0.075, -0.78).normalize();
const SKYF = /* glsl */`
varying vec3 vD; uniform vec3 uSun; uniform float uTime,uCamY; ${NOISE}
vec3 sky(vec3 d){
  float e=max(d.y,0.0), az=dot(normalize(d.xz+1e-5),normalize(uSun.xz)); float s=az*0.5+0.5; float sd=max(dot(d,uSun),0.0);
  vec3 hz=mix(vec3(0.30,0.22,0.31),vec3(1.05,0.46,0.20),pow(s,2.2)); vec3 md=mix(vec3(0.17,0.20,0.33),vec3(0.52,0.33,0.33),pow(s,2.0)); vec3 zn=vec3(0.045,0.085,0.165);
  vec3 c=mix(hz,md,smoothstep(0.0,0.20,e)); c=mix(c,zn,smoothstep(0.10,0.75,e));
  vec2 q=d.xz/(e+0.16); float w=f2(q*1.15+vec2(uTime*0.004,0.0)); float cl=smoothstep(0.40,0.66,f2(q*vec2(0.75,1.7)+w*1.3+vec2(uTime*0.006,2.0)))*smoothstep(0.015,0.10,e)*(1.0-smoothstep(0.55,0.95,e));
  float th=f2(q*2.6+w*2.0+5.0); vec3 lit=mix(vec3(0.50,0.33,0.38),vec3(1.45,0.62,0.30),pow(s,1.6)); vec3 dk=mix(vec3(0.13,0.13,0.21),vec3(0.36,0.19,0.20),s); c=mix(c,mix(lit,dk,smoothstep(0.25,0.62,th)),cl*0.82);
  c+=vec3(1.0,0.50,0.22)*(pow(sd,14.0)*0.30+pow(sd,160.0)*0.9)+vec3(4.2,2.5,1.2)*smoothstep(0.99955,0.99985,sd)*(1.0-cl*0.6);
  float st=step(0.9975,h21(floor(d.xz/(e+0.4)*190.0)))*smoothstep(0.35,0.8,e)*(1.0-cl); c+=vec3(0.6,0.7,0.9)*st*0.55*(0.6+0.4*sin(uTime*2.0+q.x*50.0)); return c;
}
void main(){
  vec3 d=normalize(vD); vec3 c;
  if(d.y>-0.0015) c=sky(d); else {
    float t=(72.0+uCamY)/max(-d.y,0.0008); vec2 p=d.xz*t; float far=exp(-t*0.00055);
    vec2 u=p*0.045; float a=f2(u+vec2(uTime*0.05,uTime*0.03)),b=f2(u*2.7-vec2(uTime*0.07,0.0)),k=f2(p*0.6+uTime*0.2); vec2 g=vec2(a-0.45,b-0.45)*0.5*far+(k-0.45)*0.35*exp(-t*0.006);
    vec3 n=normalize(vec3(g.x,1.0,g.y)); vec3 r=reflect(d,n); r.y=abs(r.y)+0.01; float fr=0.05+0.95*pow(1.0-max(-d.y,0.0),5.0);
    vec3 deep=vec3(0.018,0.050,0.075); c=mix(deep,sky(normalize(r))*0.80,clamp(fr*0.9+0.10,0.0,1.0)); float gl=pow(max(dot(normalize(r),uSun),0.0),130.0); c+=vec3(3.0,1.35,0.55)*gl*(0.35+1.2*smoothstep(0.35,0.62,k));
    c+=vec3(0.45,0.42,0.42)*smoothstep(0.60,0.74,a*0.6+b*0.4)*0.22*far; vec3 hz=sky(vec3(d.x,0.002,d.z)); c=mix(c,hz,smoothstep(900.0,9000.0,t)*0.92); 
  }
  // 遠い岬
  float an=atan(d.x,-d.z); float hgt=0.0; hgt=max(hgt,(f2(vec2(an*7.0,1.0))-0.34)*0.095*smoothstep(0.35,0.75,n2(vec2(an*1.7+4.0,9.0)))); float isl=smoothstep(0.0012,-0.0012,d.y-hgt)*step(-0.004,d.y)*step(0.002,hgt); c=mix(c,mix(vec3(0.10,0.09,0.14),c,0.42),isl);
  gl_FragColor=vec4(c,1.0);
}`;
const PROPV = /* glsl */`
#include <common>
#include <shadowmap_pars_vertex>
attribute vec3 aPbr; varying vec3 vW,vN,vC,vL,vM; 
void main(){ mat4 im=modelMatrix;
#ifdef USE_INSTANCING
 im=modelMatrix*instanceMatrix;
#endif
 vec3 transformedNormal=normalMatrix*normal; vec4 worldPosition=im*vec4(position,1.0); vW=worldPosition.xyz; vN=normalize(mat3(im)*normal); vC=color; vM=aPbr; vL=position;
 gl_Position=projectionMatrix*viewMatrix*worldPosition;
 #include <shadowmap_vertex>
}`;
const COMMONF = /* glsl */`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${ENV_GLSL}${NOISE}
varying vec3 vW,vN,vC,vL,vM; uniform vec3 uLampP; uniform float uHazeK;
vec3 bump(vec3 N,float h,float s){ vec3 dx=dFdx(vW),dy=dFdy(vW); vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); vec3 r=abs(det)*N-s*g; float l=dot(r,r); return l>1e-26?r*inversesqrt(l):N; }
vec3 shade(vec3 N,vec3 V,vec3 alb,float rough,float metal,float ao,float sh){
  vec3 f0=mix(vec3(0.035),alb,metal),dc=alb*(1.0-metal); float ndl=max(dot(N,uKeyDir),0.0),ndv=max(dot(N,V),0.03); vec3 H=normalize(uKeyDir+V); float a=max(rough*rough,0.03),nh=max(dot(N,H),0.0),d=nh*nh*(a*a-1.0)+1.0,D=a*a/(3.14159*d*d+1e-5);
  vec3 lp=uLampP-vW; float ld=length(lp); vec3 ld3=lp/ld; float la=uFire*60.0/(ld*ld+30.0); vec3 lc=vec3(1.0,0.50,0.20)*la;
  vec3 c=dc*(uKeyCol*ndl*sh*0.85+envDiffuse(N)*ao*1.05+lc*(max(dot(N,ld3),0.0)*0.7+0.12)*ao); vec3 F=f0+(1.0-f0)*pow(1.0-max(dot(V,H),0.0),5.0); c+=uKeyCol*F*min(D*0.25/(ndv*0.6+0.4),6.0)*ndl*sh;
  vec3 H2=normalize(ld3+V); float n2h=max(dot(N,H2),0.0); c+=lc*f0*pow(n2h,mix(90.0,6.0,rough))*mix(7.0,1.0,rough)*step(0.0,dot(N,ld3)); vec3 Fe=f0+(max(vec3(1.0-rough),f0)-f0)*pow(1.0-ndv,5.0); c+=envSpec(reflect(-V,N),rough)*Fe*ao*(1.0-rough*0.5); return c; }
vec3 haze(vec3 c,vec3 V){ float t=length(cameraPosition-vW); return mix(c,vec3(0.50,0.34,0.36),(1.0-exp(-max(t-14.0,0.0)*0.0065))*uHazeK); }`;
const PROPF = COMMONF + /* glsl */`
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(!gl_FrontFacing) N=-N; vec3 alb=vC; float rough=vM.x,metal=vM.y; float n=f2(vW.xy*3.1+vW.z*2.7),m=n2(vW.xz*11.0+vW.y*9.0); alb*=0.70+0.6*n; if(metal<0.5) N=bump(N,n*0.6+m*0.25,0.03); else { rough=clamp(rough+(n-0.45)*0.5,0.12,0.9); alb=mix(alb,alb*vec3(0.45,0.62,0.55),smoothstep(0.5,0.75,n)*0.6); }
  float sh=1.0;
  #if NUM_DIR_LIGHTS > 0
  sh=getShadowMask();
  #endif
  vec3 c=shade(N,V,alb,rough,metal,1.0,sh)+vC*vM.z*uFire; gl_FragColor=vec4(haze(c,V),1.0); }`;
const FLOORF = COMMONF + /* glsl */`
uniform vec4 uFeet[4]; uniform vec4 uScar[6]; uniform float uWet;
void main(){
  vec3 V=normalize(cameraPosition-vW),N=vec3(0.0,1.0,0.0); vec2 p=vW.xz; float r=length(p),th=atan(p.y,p.x); float px=fwidth(p.x)+fwidth(p.y);
  // 同心円状に敷いた石灰岩。目地・欠け・擦れ
  float ringW=1.02; float ri=floor(r/ringW),rf=fract(r/ringW); float cnt=max(1.0,floor(6.2831*(ri+0.5)*ringW/1.35)); float aa=(th/6.28318+0.5)*cnt+ri*0.37; float ti=floor(aa),tf=fract(aa); float wA=(r*6.28318/cnt);
  float jr=min(rf,1.0-rf)*ringW, jt=min(tf,1.0-tf)*wA; if(r<ringW) jt=1.0; float jn=min(jr,jt); vec2 id=vec2(ri,ti); float tone=h21(id*1.7+3.1);
  float g1=f2(p*2.3),g2=f2(p*9.0+tone*20.0),g3=n2(p*46.0); float chip=(g2-0.45)*0.030; float jo=smoothstep(0.004,0.020+px*0.7,jn+chip*0.35);
  vec3 alb=mix(vec3(0.225,0.195,0.175),vec3(0.365,0.325,0.285),tone*0.55+g1*0.6); alb*=0.74+0.42*g2; alb=mix(alb,vec3(0.21,0.215,0.19),smoothstep(0.50,0.78,g1)*0.30); float rough=0.74-0.16*g2; float hgt=jo*0.012+g2*0.010+g3*0.0022+(tone-0.5)*0.004; float metal=0.0; alb*=mix(0.34,1.0,jo);
  // 中央の真鍮象嵌：灯火の紋（同心円と十六条の光）
  float br=0.0; { float w=0.022; br=max(br,1.0-smoothstep(w,w+px,abs(r-2.36))); br=max(br,1.0-smoothstep(w*0.6,w*0.6+px,abs(r-2.48))); br=max(br,1.0-smoothstep(w,w+px,abs(r-0.62))); float k=16.0,a2=abs(fract(th/6.28318*k+0.5)-0.5)/k*6.28318*r; float len=step(0.72,r)*step(r,2.28); float tp=mix(0.050,0.006,smoothstep(0.72,2.28,r)); br=max(br,(1.0-smoothstep(tp,tp+px,a2))*len); float fl=length(p*vec2(1.0,0.8)); br=max(br,1.0-smoothstep(0.17,0.17+px,abs(length(p)-0.24)+0.10)); br=max(br,(1.0-smoothstep(w*0.8,w*0.8+px,abs(r-7.12)))); }
  float wear=smoothstep(0.30,0.62,g2+g1*0.3); br*=0.35+0.65*wear; alb=mix(alb,vec3(0.72,0.47,0.20)*(0.6+0.6*g2),br); metal=br*0.9; rough=mix(rough,0.38,br); hgt+=br*0.002;
  // 濡れた石：低い所に薄く水
  float wet=smoothstep(0.56,0.74,f2(p*0.62+11.0)+0.05*(1.0-jo))*uWet; rough=mix(rough,0.16,wet*0.85); alb*=mix(1.0,0.60,wet); hgt=mix(hgt,0.012,wet*0.8);
  // 叩きつけの跡（ひびと熾火）
  vec3 emi=vec3(0.0); for(int i=0;i<6;i++){ vec4 s=uScar[i]; if(s.w<=0.0) continue; vec2 q=p-s.xy; float d=length(q),a=atan(q.y,q.x),R=s.z; if(d<R*1.5){ float k=n2(vec2(a*2.6+s.x*9.0,d*2.2))*1.7+n2(vec2(a*7.0+s.y*5.0,d*4.0))*0.5; float cr=1.0-smoothstep(0.0,0.10+px,abs(fract(a/6.28318*7.0+k*0.35)-0.5)*d*0.9); cr*=smoothstep(R*1.35,R*0.2,d); float sc=smoothstep(R*1.2,0.0,d); alb*=1.0-0.55*sc*min(1.0,s.w*2.0); alb*=1.0-0.75*cr*min(1.0,s.w*2.0); hgt-=cr*0.012; emi+=vec3(3.0,0.75,0.13)*cr*smoothstep(0.35,1.0,s.w)*(0.6+0.4*g2); } }
  N=bump(N,hgt,1.0*(1.0-smoothstep(0.006,0.05,px))); float ao=mix(0.55,1.0,jo); 
  float sh=1.0;
  #if NUM_DIR_LIGHTS > 0
  sh=getShadowMask();
  #endif
  for(int i=0;i<4;i++){ vec4 f=uFeet[i]; float d=length((p-f.xz)*vec2(1.0,1.0)); ao*=1.0-0.62*(1.0-smoothstep(0.02,f.w,d))*exp(-max(f.y,0.0)*9.0); }
  vec3 c=shade(N,V,alb,rough,metal,ao,sh)+emi; c*=mix(1.0,0.72,smoothstep(5.6,7.6,r)); gl_FragColor=vec4(haze(c,V),1.0);
}`;
const GLASSF = /* glsl */`
${ENV_GLSL}${NOISE}
varying vec3 vW,vN,vC,vL,vM; uniform vec3 uLampP;
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); float f=pow(1.0-abs(dot(N,V)),2.0); vec3 d=normalize(vW-uLampP); float th=pow(max(dot(-V,-d),0.0),3.0); float s=0.5+0.5*sin(vW.y*38.0); vec3 c=vec3(1.5,0.62,0.20)*uFire*(0.30+1.9*pow(abs(dot(N,V)),3.0)*(0.5+0.5*s))+envSpec(reflect(-V,N),0.1)*(0.25+f)+vec3(0.25,0.5,0.55)*f*0.6; gl_FragColor=vec4(c,0.72); }`;
const FLAMEF = /* glsl */`
varying vec2 vU; uniform float uTime,uFire,uSeed; ${NOISE}
void main(){ vec2 p=vec2(vU.x*2.0-1.0,vU.y); float n=f2(vec2(p.x*2.2+uSeed,p.y*2.6-uTime*1.5))*1.0+f2(vec2(p.x*5.0,p.y*5.5-uTime*2.9+uSeed))*0.5; p.x+=(n-0.42)*0.75*p.y; float w=mix(0.62,0.02,pow(p.y,0.75)); float b=1.0-smoothstep(w*0.25,w,abs(p.x)); b*=smoothstep(0.0,0.06,p.y)*(1.0-smoothstep(0.55,1.0,p.y+n*0.30)); vec3 c=mix(vec3(1.7,0.28,0.04),vec3(3.6,1.7,0.55),smoothstep(0.15,0.8,b)); c=mix(c,vec3(4.4,3.4,2.0),smoothstep(0.75,1.0,b)*(1.0-p.y)); gl_FragColor=vec4(c*b*uFire,b*0.9); }`;
// 頂点色付きの部品をひとつにまとめる
class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; }
  add(g, M, col, pbr = [0.8, 0, 0], jit = 0) { g = g.index ? g : g; const P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(M), b = this.p.length / 3; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(...col); this.m.push(...pbr); } const I = g.index; if (I) for (let i = 0; i < I.count; i++) this.i.push(b + I.getX(i)); else for (let i = 0; i < P.count; i++) this.i.push(b + i); return this; }
  geo() { const g = new THREE.BufferGeometry(), f = (a, k) => new THREE.Float32BufferAttribute(a, k); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('aPbr', f(this.m, 3)); g.setIndex(this.i); return g; }
}
const T = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
export class Stage {
  constructor(R = 7.5) {
    this.g = new THREE.Group(); const u = { uLampP: { value: new THREE.Vector3(-1.2, 6.2, -17.5) }, uHazeK: { value: 0.8 } }; this.lamp = u.uLampP.value; this.u = u; const lit = o => Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.lights, {}]), L, u, o || {});
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uSun: { value: SUN }, uTime: L.uTime, uCamY: { value: 0 } }, vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.0); gl_Position=p.xyww; }', fragmentShader: SKYF })); this.sky.frustumCulled = false; this.sky.renderOrder = -10; this.g.add(this.sky);
    const prop = new THREE.ShaderMaterial({ uniforms: lit(), vertexShader: PROPV, fragmentShader: PROPF, lights: true, vertexColors: true, side: THREE.DoubleSide });
    this.feet = Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0.2)); this.scars = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 1, 0)); this.scarI = 0;
    const floorG = new THREE.CircleGeometry(R + 0.02, 96).rotateX(-Math.PI / 2); floorG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(floorG.attributes.position.count * 3).fill(1), 3)); floorG.setAttribute('aPbr', new THREE.Float32BufferAttribute(new Float32Array(floorG.attributes.position.count * 3), 3)); this.floor = new THREE.Mesh(floorG, new THREE.ShaderMaterial({ uniforms: lit({ uFeet: { value: this.feet }, uScar: { value: this.scars }, uWet: { value: 1 } }), vertexShader: PROPV, fragmentShader: FLOORF, lights: true, vertexColors: true })); this.floor.receiveShadow = true; this.g.add(this.floor);
    const STONE = [0.33, 0.29, 0.26], DARK = [0.17, 0.155, 0.15], IRON = [0.075, 0.075, 0.085], BRASS = [0.56, 0.36, 0.15], k = new Kit(), r = rng(5), cyl = (a, b, h, s = 24, o = false) => new THREE.CylinderGeometry(a, b, h, s, 1, o), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
    // 露台の縁石・持ち送り・塔身
    const N = 40; for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * Math.PI * 2, w = 2 * Math.PI * (R + 0.2) / N - 0.025, h = 0.11 + r() * 0.05; if (r() < 0.06) continue; const tn = 0.8 + r() * 0.35; k.add(box(w, h, 0.42), T(Math.sin(a) * (R + 0.2), h / 2 - 0.02, Math.cos(a) * (R + 0.2), (r() - 0.5) * 0.03, a, (r() - 0.5) * 0.03), STONE.map(v => v * tn), [0.8, 0, 0]); }
    k.add(cyl(R + 0.42, R + 0.30, 0.5, 80, true), T(0, -0.27, 0), STONE); k.add(cyl(R + 0.30, 5.6, 2.4, 64, true), T(0, -1.7, 0), DARK); k.add(cyl(5.6, 6.8, 40, 48, true), T(0, -22.9, 0), DARK); k.add(cyl(5.9, 5.9, 0.6, 48), T(0, -8, 0), STONE); k.add(cyl(6.3, 6.3, 0.6, 48), T(0, -18, 0), STONE);
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; k.add(box(0.34, 1.7, 1.1), T(Math.sin(a) * 6.75, -1.35, Math.cos(a) * 6.75, 0.5, a, 0), STONE.map(v => v * 0.8)); }
    // 低い鉄柱と、そこに結ばれた名札
    const tags = []; for (let i = 0; i < 20; i++) { const a = (i + 0.25) / 20 * Math.PI * 2, x = Math.sin(a) * (R + 0.24), z = Math.cos(a) * (R + 0.24); if (Math.abs(x) < 1.3 && z < 0) continue; k.add(cyl(0.028, 0.040, 0.42, 8), T(x, 0.30, z), IRON, [0.5, 0.8, 0]); k.add(new THREE.SphereGeometry(0.055, 10, 8), T(x, 0.53, z), BRASS, [0.4, 0.9, 0]); for (let j = 0; j < 3; j++) tags.push([x * 1.006 + (r() - 0.5) * 0.08, 0.44 - r() * 0.05, z * 1.006 + (r() - 0.5) * 0.08, r() * 6, 0.7 + r() * 0.5]); }
    // 灯室へ渡る石橋
    k.add(box(2.3, 0.35, 7.2), T(this.lamp.x * 0.45, -0.20, -11.2, 0, 0.09, 0), STONE); for (const s of [-1, 1]) k.add(box(0.22, 0.28, 7.0), T(this.lamp.x * 0.45 + s * 1.08, 0.08, -11.2, 0, 0.09, 0), DARK);
    // 灯塔
    const lx = this.lamp.x, lz = this.lamp.z; k.add(cyl(4.6, 5.0, 44, 40, true), T(lx, -21.6, lz), DARK); k.add(cyl(5.1, 4.7, 0.7, 48), T(lx, 0.2, lz), STONE); k.add(cyl(4.2, 4.4, 1.5, 48), T(lx, 1.1, lz), STONE); k.add(cyl(4.6, 4.3, 0.28, 48), T(lx, 1.95, lz), STONE.map(v => v * 1.15));
    for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * Math.PI * 2, x = lx + Math.sin(a) * 3.95, z = lz + Math.cos(a) * 3.95; k.add(cyl(0.10, 0.12, 8.4, 10), T(x, 6.2, z), IRON, [0.45, 0.85, 0]); k.add(cyl(0.2, 0.2, 0.18, 12), T(x, 2.2, z), BRASS, [0.35, 0.9, 0]); k.add(cyl(0.18, 0.12, 0.3, 12), T(x, 10.3, z), BRASS, [0.35, 0.9, 0]); }
    for (const y of [4.7, 7.6]) k.add(new THREE.TorusGeometry(3.95, 0.05, 6, 60), T(lx, y, lz, Math.PI / 2), IRON, [0.45, 0.85, 0]);
    k.add(cyl(4.5, 4.7, 0.5, 48), T(lx, 10.6, lz), IRON, [0.5, 0.8, 0]); k.add(new THREE.SphereGeometry(4.4, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), T(lx, 10.8, lz, 0, 0, 0, 1, 0.62, 1), [0.10, 0.15, 0.14], [0.45, 0.7, 0]); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, g = new THREE.TorusGeometry(4.43, 0.05, 5, 20, Math.PI / 2); k.add(g, new THREE.Matrix4().multiplyMatrices(T(lx, 10.8, lz, 0, a, 0, 1, 0.62, 1), T(0, 0, 0)), BRASS, [0.4, 0.9, 0]); } k.add(cyl(0.55, 0.7, 0.9, 20), T(lx, 13.8, lz), IRON, [0.5, 0.8, 0]); k.add(new THREE.SphereGeometry(0.42, 16, 12), T(lx, 14.6, lz), BRASS, [0.3, 0.95, 0]);
    k.add(cyl(1.5, 1.0, 0.9, 32), T(lx, 2.7, lz), IRON, [0.5, 0.8, 0]); for (let i = 0; i < 9; i++) k.add(new THREE.TorusGeometry(2.55 - Math.pow(Math.abs(i - 4) / 4, 2) * 1.0, 0.045, 6, 64), T(lx, 3.4 + i * 0.75, lz, Math.PI / 2), BRASS, [0.3, 0.95, 0.05]); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, c = []; for (let j = 0; j <= 16; j++) { const y = -3 + j * 6 / 16, R2 = 2.55 - Math.pow(Math.abs(y) / 3, 2) * 1.0; c.push(new THREE.Vector3(Math.sin(a) * R2, 6.4 + y, Math.cos(a) * R2)); } k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 18, 0.035, 5), T(lx, 0, lz), BRASS, [0.3, 0.95, 0.05]); }
    // 遠くの灯台（いまは灯っていない）と船
    for (const [a, d, h] of [[2.3, 260, 40], [3.7, 340, 52], [4.6, 300, 36], [0.9, 380, 60]]) { const x = Math.sin(a) * d, z = Math.cos(a) * d; k.add(cyl(4, 6, h, 12), T(x, -70 + h / 2, z), DARK); k.add(cyl(5.4, 5.4, 1.4, 12), T(x, -70 + h, z), DARK); k.add(cyl(2.6, 2.6, 6, 10), T(x, -67 + h, z), IRON); k.add(new THREE.ConeGeometry(3.6, 4, 12), T(x, -62 + h, z), IRON); k.add(new THREE.ConeGeometry(34, 26, 9), T(x, -78, z), [0.09, 0.09, 0.10]); }
    for (const [x, z, s] of [[90, -160, 1], [150, -120, 0.8], [-130, -190, 1.1], [-60, 180, 1], [40, 210, 0.8]]) { k.add(new THREE.CylinderGeometry(2.2, 1.2, 14, 6, 1), T(x, -70, z, 0, s * 4, Math.PI / 2, s, s, s), IRON); k.add(new THREE.ConeGeometry(4.6, 13, 3), T(x, -62, z, 0, s * 3, 0, s, s, s * 0.2), [0.42, 0.33, 0.28]); }
    this.props = new THREE.Mesh(k.geo(), prop); this.props.receiveShadow = true; this.g.add(this.props);
    // 鎖に吊るした名札（燃やされた名前）：灯塔から沖の柱へ張った線
    const ch = new Kit(), pole = [[13.5, -9], [-14, -8], [15.5, 5], [-15.5, 6], [8, 15.5], [-8.5, 15]]; for (const [x, z] of pole) { ch.add(cyl(0.13, 0.22, 40, 10), T(x, -13.4, z), DARK); ch.add(cyl(0.10, 0.10, 3.2, 8), T(x, 7.8, z), IRON, [0.5, 0.8, 0]); ch.add(new THREE.SphereGeometry(0.2, 10, 8), T(x, 9.5, z), BRASS, [0.35, 0.9, 0]); }
    const span = [[[lx, 10.5, lz + 4.4], [13.5, 9.2, -9]], [[lx, 10.5, lz + 4.4], [-14, 9.2, -8]], [[13.5, 9.2, -9], [15.5, 9.2, 5]], [[-14, 9.2, -8], [-15.5, 9.2, 6]], [[15.5, 9.2, 5], [8, 9.2, 15.5]], [[-15.5, 9.2, 6], [-8.5, 9.2, 15]], [[8, 9.2, 15.5], [-8.5, 9.2, 15]]]; for (const [A, B] of span) { const c = [], sag = 2.0; for (let j = 0; j <= 20; j++) { const t = j / 20; c.push(new THREE.Vector3(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - sag * 4 * t * (1 - t), A[2] + (B[2] - A[2]) * t)); } const cv = new THREE.CatmullRomCurve3(c); ch.add(new THREE.TubeGeometry(cv, 30, 0.022, 4), T(0, 0, 0), IRON, [0.5, 0.8, 0]); const n = Math.round(cv.getLength() / 0.34); for (let j = 1; j < n; j++) { const q = cv.getPoint(j / n); tags.push([q.x, q.y - 0.05, q.z, r() * 6, 1.5 + r() * 1.3]); } }
    const chm = new THREE.Mesh(ch.geo(), prop); this.g.add(chm);
    const tk = new Kit(); tk.add(box(0.075, 0.15, 0.007), T(0, -0.13, 0), [0.62, 0.42, 0.20], [0.35, 0.9, 0]); tk.add(cyl(0.004, 0.004, 0.08, 4), T(0, -0.03, 0), IRON, [0.5, 0.8, 0]); const tg = tk.geo(), tm = new THREE.ShaderMaterial({ uniforms: Object.assign(lit(), {}), vertexShader: PROPV.replace('mat4 im=modelMatrix;', 'mat4 im=modelMatrix; vec3 position=position;').replace('im=modelMatrix*instanceMatrix;', 'im=modelMatrix*instanceMatrix; { float s=instanceMatrix[3].x*1.7+instanceMatrix[3].z*2.3; float a=sin(uTime*1.6+s)*0.35+sin(uTime*2.9+s*1.7)*0.15; float c=cos(a),n=sin(a); position.yz=mat2(c,n,-n,c)*position.yz; }').replace('#include <common>', '#include <common>\nuniform float uTime;'), fragmentShader: PROPF, lights: true, vertexColors: true }); this.tags = new THREE.InstancedMesh(tg, tm, tags.length); tags.forEach((t, i) => this.tags.setMatrixAt(i, T(t[0], t[1], t[2], 0, t[3], 0, t[4], t[4], t[4]))); this.tags.frustumCulled = false; this.g.add(this.tags);
    // レンズと火
    const pr = []; for (let i = 0; i <= 40; i++) { const y = -3 + i * 6 / 40; pr.push(new THREE.Vector2(2.5 - Math.pow(Math.abs(y) / 3, 2) * 1.0 + (i % 2 ? 0.07 : -0.05), y)); } const gg = new THREE.LatheGeometry(pr, 56); gg.computeVertexNormals(); this.glass = new THREE.Mesh(gg, new THREE.ShaderMaterial({ uniforms: Object.assign({}, L, u), vertexShader: 'varying vec3 vW,vN,vC,vL,vM; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vC=vec3(1.0); vL=position; vM=vec3(0.0); gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: GLASSF, transparent: true, side: THREE.DoubleSide, depthWrite: false })); this.glass.position.set(lx, 6.4, lz); this.g.add(this.glass);
    this.flames = []; const fg = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(fg, new THREE.ShaderMaterial({ uniforms: { uTime: L.uTime, uFire: L.uFire, uSeed: { value: i * 7.3 } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; vec4 c=modelViewMatrix*vec4(0.0,0.0,0.0,1.0); vec2 s=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz)); gl_Position=projectionMatrix*(c+vec4(position.x*s.x,position.y*s.y,0.0,0.0)); }', fragmentShader: FLAMEF, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(lx + (i - 1) * 0.5, 3.0, lz + (i === 1 ? 0.3 : 0)); m.scale.set(i === 1 ? 3.0 : 2.1, i === 1 ? 5.4 : 3.6, 1); this.flames.push(m); this.g.add(m); }
    this.g.traverse(o => { if (o.isMesh && o !== this.sky) { o.matrixAutoUpdate = false; o.updateMatrix(); } });
  }
  scar(x, z, r) { const s = this.scars[this.scarI]; this.scarI = (this.scarI + 1) % 6; s.set(x, z, r, 1); }
  clear() { for (const s of this.scars) s.w = 0; }
  update(dt, cam) { this.sky.material.uniforms.uCamY.value = cam.position.y; const t = L.uTime.value; L.uFire.value = 0.92 + 0.10 * Math.sin(t * 7.3) * Math.sin(t * 3.1) + 0.06 * Math.sin(t * 17.0); for (const s of this.scars) if (s.w > 0.30) s.w = Math.max(0.30, s.w - dt * 0.28); }
}
