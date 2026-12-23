// キャラクター用の質感。肌・髪・布・革・金属を頂点属性で切り替え、模様は静止姿勢の座標から計算する
import * as THREE from 'three';
import { L, ENV_GLSL } from './light.js';
export const MAT = { SKIN: 0, CLOTH: 1, LEATHER: 2, METAL: 3, LINEN: 4, EMBER: 5, BONE: 6, ASH: 7 };

const VERT = /* glsl */`
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
attribute vec4 aCol,aMat; attribute vec2 aTrim;
#ifdef HAIR
attribute vec4 aTan; varying vec3 vT; varying float vLay;
#endif
varying vec3 vP,vN,vW; varying vec4 vC,vM; varying vec2 vTr;
void main(){
  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  vec4 worldPosition=modelMatrix*vec4(transformed,1.0);
  #include <shadowmap_vertex>
  vP=position; vN=normalize(mat3(modelMatrix)*objectNormal); vW=worldPosition.xyz; vC=aCol; vM=aMat; vTr=aTrim;
  #ifdef HAIR
  vec3 t=aTan.xyz; 
  #ifdef USE_SKINNING
  t=(skinMatrix*vec4(t,0.0)).xyz;
  #endif
  vT=normalize(t); vLay=aTan.w;
  #endif
}`;
const FRAG = /* glsl */`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${ENV_GLSL}
varying vec3 vP,vN,vW; varying vec4 vC,vM; varying vec2 vTr;
uniform vec3 uFlashC; uniform float uFlash,uCrack,uEmber,uFade,uWet;
#ifdef FACE
uniform sampler2D uPaint; uniform vec4 uHeadO; uniform float uAge;
#endif
#ifdef HAIR
varying vec3 vT; varying float vLay; uniform vec3 uHairTip; uniform float uTipY;
#endif
float h31(vec3 p){ p=fract(p*0.3183099+vec3(0.1,0.2,0.3)); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return 0.5*vn(p)+0.25*vn(p*2.03)+0.125*vn(p*4.1)+0.0625*vn(p*8.3); }
vec3 bump(vec3 N,float h,float s){ vec3 dx=dFdx(vW),dy=dFdy(vW); vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); vec3 r=abs(det)*N-s*g; float l=dot(r,r); return l>1e-26?r*inversesqrt(l):N; }
float ggx(float nh,float a){ float a2=a*a,d=nh*nh*(a2-1.0)+1.0; return a2/(3.14159*d*d+1e-5); }
float smithV(float nl,float nv,float a){ float k=a*0.5; return 0.25/((nl*(1.0-k)+k)*(nv*(1.0-k)+k)+1e-4); }
void main(){
  #ifdef DITHER
  if(uFade<0.999){ float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))); if(d>uFade) discard; }
  #endif
  vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(!gl_FrontFacing) N=-N;
  vec3 alb=vC.rgb*vC.rgb; float ao=vC.a, rough=vM.y, metal=vM.z, ex=vM.w; int id=int(vM.x*255.0+0.5);
  vec3 emi=vec3(0.0); float sheen=0.0; vec3 sheenC=vec3(1.0);
  float px=length(fwidth(vP)); // 画面1pxが覆う長さ(m)
  float d=vTr.x, s=vTr.y;
  #ifdef FACE
  vec3 hp=(vP-uHeadO.xyz)/uHeadO.w; vec2 fq=vTr/uHeadO.w; vec2 uv=vec2(fq.x/18.0+0.5,(fq.y+13.0)/22.0); vec4 pt=texture2D(uPaint,uv);
  float fr=smoothstep(0.5,3.0,hp.z); if(id==0){ alb=mix(alb,pt.rgb,fr); alb=mix(alb,vec3(0.36,0.095,0.03),ex*(0.45+0.55*vn(vec3(vP.x*500.0,vP.y*900.0,vP.z*160.0)))); }
  #endif
  if(id==0){ // 肌
    float n=vn(vP*900.0)*0.6+vn(vP*2100.0)*0.4; N=bump(N,n,0.00005*(1.0-smoothstep(0.0003,0.0012,px))); alb*=0.97+0.06*vn(vP*140.0);
    #ifdef FACE
    float lip=fr*smoothstep(0.12,0.3,1.0-pt.g/max(pt.r,0.01)-0.42); rough=mix(rough,0.3,lip*step(fq.y,-4.6)*step(-7.4,fq.y)*smoothstep(3.0,2.0,abs(fq.x)));
    #endif
  } else if(id==1||id==4){ // 毛織物・亜麻
    float f=id==1?1250.0:1500.0; float wv=sin((vP.x+vP.z)*f)*sin((vP.y+vP.x*0.3)*f); float vis=1.0-smoothstep(0.0009,0.0024,px); 
    float big=fbm(vP*26.0); N=bump(N,wv*0.5+vn(vP*600.0),0.00016*vis); N=bump(N,big,0.006); alb*=0.82+0.36*big; alb*=1.0+wv*0.07*vis; sheen=id==1?0.5:0.28; sheenC=mix(alb*3.0,vec3(0.5,0.6,0.7),0.35);
  } else if(id==2){ // 革
    float g=vn(vP*520.0)*0.6+vn(vP*1100.0)*0.4; float vis=1.0-smoothstep(0.0008,0.003,px); N=bump(N,g,0.00035*vis); float w=fbm(vP*34.0); alb*=0.72+0.55*w; rough*=0.8+0.4*w;
  } else if(id==3){ // 金属：打ち跡、擦り傷、くすみ
    float g=fbm(vP*42.0), hm=vn(vP*95.0); float vis=1.0-smoothstep(0.001,0.004,px); N=bump(N,hm,0.0011); float sc=smoothstep(0.62,0.95,vn(vec3(vP.x*60.0+vP.y*420.0,vP.y*50.0-vP.x*90.0,vP.z*160.0)))*vis; N=bump(N,g,0.004);
    rough=clamp(rough+(g-0.45)*0.35-sc*0.10,0.12,0.9); alb*=0.72+0.6*g;
  } else if(id==5){ // 燠火
    float n=fbm(vP*60.0+vec3(0.0,-uTime*0.6,0.0)); float k=uEmber*(0.55+0.9*n); emi+=vec3(3.6,1.05,0.22)*k*k*1.3+vec3(1.0,0.12,0.02)*k; alb*=0.2;
  } else if(id==7){ // 灰をかぶった布・外套
    float big=fbm(vP*18.0); N=bump(N,big,0.010); N=bump(N,vn(vP*420.0),0.0003*(1.0-smoothstep(0.001,0.004,px))); alb*=0.65+0.7*big; sheen=0.35; sheenC=vec3(0.42,0.42,0.45);
  }
  // 縁飾り・縫い目：aTrim.x=縁からの距離(m)、aTrim.y=縁に沿う長さ
  #ifndef HAIR
  #ifndef FACE
  { float aa=max(px,0.0002), on=step(0.75,ex); // 金糸の縁
    float b=smoothstep(0.0045-aa,0.0045+aa,d)-smoothstep(0.0115-aa,0.0115+aa,d); float b2=smoothstep(0.0145-aa,0.0145+aa,d)-smoothstep(0.0160-aa,0.0160+aa,d); b=max(b,b2)*on;
    alb=mix(alb,vec3(0.72,0.44,0.16),b); rough=mix(rough,0.38,b); metal=mix(metal,0.85,b); N=bump(N,b,0.0009);
    // 縫い目：合わせの筋と、両脇を走る糸
    float as=min(abs(s),0.02), ln=1.0-smoothstep(0.0,0.0010+aa,as), th=1.0-smoothstep(0.0,0.0006+aa,abs(as-0.0040)), st=smoothstep(0.12,0.22,abs(fract((vP.y+vP.x*0.35)*135.0)-0.5)), vis=1.0-smoothstep(0.0008,0.0026,px);
    N=bump(N,(1.0-smoothstep(0.0,0.006,as))-ln,0.0009); alb*=1.0-ln*0.55; alb=mix(alb,mix(alb*1.8,vec3(0.50,0.38,0.24),0.65),th*(1.0-st)*vis*0.8);
  }
  #endif
  #endif
  float cr=0.0;
  if(uCrack>0.001&&(id==3||id==7||id==2)){ // 守りのひび：割れ目から燠火がのぞく
    vec3 q=vP*13.0; float w1=fbm(q*1.7)*0.9; float c=abs(vn(q+w1)-0.5)+0.35*abs(vn(q*2.3+w1)-0.5); float th=uCrack*0.075; cr=1.0-smoothstep(th*0.35,th+0.004,c); cr*=smoothstep(0.62-uCrack*0.75,0.75-uCrack*0.6,vn(vP*4.2+7.0)); emi+=vec3(3.4,0.95,0.2)*cr*(0.7+0.5*sin(uTime*5.0+vP.y*9.0)); }
  float ndv=max(dot(N,V),0.02), ndl=dot(N,uKeyDir); float sh=1.0;
  #if NUM_DIR_LIGHTS > 0
  sh=getShadowMask();
  #endif
  vec3 H=normalize(uKeyDir+V); float ndh=max(dot(N,H),0.0), vdh=max(dot(V,H),0.0);
  vec3 col;
  #ifdef HAIR
    vec3 T=normalize(vT); float strand=vTr.x*1.0; // aTrim.x: 束を横切る座標, y: 根元→毛先(m)
    float fine=vn(vec3(vTr.x*4200.0,vTr.y*22.0,vLay*40.0))*0.6+vn(vec3(vTr.x*9000.0,vTr.y*30.0,vLay*70.0))*0.4; float fv=1.0-smoothstep(0.0006,0.002,px); fine=mix(0.5,fine,0.35+0.65*fv);
    float tip=smoothstep(uTipY+0.22,uTipY-0.12,vP.y); alb=mix(alb,uHairTip,tip*0.85); alb*=(0.34+1.12*fine)*mix(0.35,1.0,smoothstep(0.25,0.95,ao)); 
    vec3 Ts=normalize(T+N*(fine-0.5)*0.28); float th=dot(Ts,H),sth=sqrt(max(0.0,1.0-th*th)); vec3 T2=normalize(T+N*(0.22+(fine-0.5)*0.35)); float th2=dot(T2,H),sth2=sqrt(max(0.0,1.0-th2*th2));
    float dl=clamp((ndl+0.45)/1.45,0.0,1.0); dl=dl*dl*(3.0-2.0*dl); float s2=mix(0.45,1.0,sh);
    col=alb*(uKeyCol*dl*s2*0.95+envDiffuse(N)*ao*1.25+uKeyCol*uFill*0.55*max(dot(N,V),0.0));
    vec3 lum=max(alb,vec3(0.03)); col+=(vec3(1.0,0.80,0.62)*pow(sth,110.0)*0.20+normalize(lum)*pow(sth2,26.0)*0.16)*uKeyCol*dl*s2*ao;
    float tq=dot(T,normalize(vec3(0.3,1.0,0.2)+V)),tv=sqrt(max(0.0,1.0-tq*tq)); col+=uSky*alb*pow(tv,12.0)*0.8*ao;
    float rim=pow(1.0-ndv,2.6); col+=(uRimAC*max(dot(N,uRimA)+0.25,0.0)*(0.25+alb*2.6)+uRimBC*max(dot(N,uRimB)+0.2,0.0)*(0.12+alb*0.8))*rim*0.85*ao; col+=emi;
  #else
  if(id==0){ // 肌：暗部の境に血色をにじませる
    float w=clamp((ndl+0.38)/1.38,0.0,1.0); float s2=mix(1.0,sh,0.72); float lit=w*w*(3.0-2.0*w)*s2; float term=exp(-pow((lit-0.32)/0.2,2.0));
    vec3 dif=uKeyCol*(lit*0.98+term*vec3(0.17,0.035,0.012));
    vec3 amb=envDiffuse(N)*mix(vec3(1.0),vec3(1.18,0.93,0.88),1.0-ao)*mix(0.55,1.0,ao)*ao*1.18;
    float fi=max(dot(N,normalize(V+vec3(0.0,0.35,0.0))),0.0); col=alb*(dif*mix(0.75,1.0,ao)+amb+uKeyCol*uFill*fi*mix(0.6,1.0,ao));
    float a=rough*rough; float sp=ggx(ndh,a)*smithV(max(ndl,0.0),ndv,a)*max(ndl,0.0)*s2; float F=0.028+0.972*pow(1.0-vdh,5.0); col+=uKeyCol*sp*F*2.2*ao;
    float fre=pow(1.0-ndv,4.0); col+=envSpec(reflect(-V,N),0.55)*(0.02+0.22*fre)*ao;
    float rim=pow(1.0-ndv,3.0); col+=(uRimAC*vec3(1.0,0.8,0.7)*max(dot(N,uRimA)+0.2,0.0)+uRimBC*0.8*max(dot(N,uRimB)+0.15,0.0))*rim*0.55*ao; col+=emi;
  } else {
    vec3 f0=mix(vec3(0.04),alb,metal); vec3 dc=alb*(1.0-metal); float a=max(rough*rough,0.02);
    float w=clamp((ndl+0.12)/1.12,0.0,1.0); float lit=w*mix(0.12,1.0,sh);
    col=dc*(uKeyCol*lit+envDiffuse(N)*ao*1.15+uKeyCol*uFill*max(dot(N,V),0.0)*ao);
    vec3 F=f0+(1.0-f0)*pow(1.0-vdh,5.0); col+=uKeyCol*F*min(ggx(ndh,a)*smithV(max(ndl,0.0),ndv,a),14.0)*max(ndl,0.0)*sh;
    vec3 Fe=f0+(max(vec3(1.0-rough),f0)-f0)*pow(1.0-ndv,5.0); col+=envSpec(reflect(-V,N),rough)*Fe*ao*(0.35+0.65*mix(1.0,sh,0.35))*1.15;
    if(sheen>0.0) col+=sheenC*sheen*pow(1.0-ndv,3.0)*(uKeyCol*max(ndl*0.5+0.5,0.0)*0.12+envDiffuse(N)*0.3)*ao;
    float rim=pow(1.0-ndv,3.0); col+=(uRimAC*max(dot(N,uRimA)+0.15,0.0)+uRimBC*max(dot(N,uRimB)+0.1,0.0))*rim*mix(0.42,0.8,metal)*ao*(0.35+f0*1.6+dc); col+=emi;
  }
  #endif
  col=mix(col,uFlashC,uFlash*(0.35+0.65*pow(1.0-ndv,1.5)));
  gl_FragColor=vec4(col,1.0);
}`;
export function charMaterial(kind, own = {}) {
  const u = THREE.UniformsUtils.merge([THREE.UniformsLib.lights, {}]);
  Object.assign(u, L, { uFlashC: { value: new THREE.Color(1, 1, 1) }, uFlash: { value: 0 }, uCrack: { value: 0 }, uEmber: { value: 1 }, uFade: { value: 1 }, uWet: { value: 0 } }, own);
  const defines = {}; if (kind === 'hair') defines.HAIR = 1; if (kind === 'face') defines.FACE = 1;
  return new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, lights: true, defines, side: kind === 'body' || kind === 'hair' || kind === 'face' ? THREE.DoubleSide : THREE.FrontSide });
}
const EYE_FRAG = /* glsl */`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${ENV_GLSL}
varying vec3 vP,vN,vW; varying vec4 vC,vM; varying vec2 vTr;
uniform vec4 uEyeL,uEyeR; uniform vec3 uIris,uIris2; uniform float uIrisR,uGlow,uPupil; uniform mat3 uHeadRot;
void main(){
  vec4 E=vP.x>0.0?uEyeL:uEyeR; vec3 d=normalize(vP-E.xyz); vec3 N=normalize(vN),V=normalize(cameraPosition-vW);
  vec3 vl=transpose(uHeadRot)*V; // 頭の座標での視線
  if(vM.w>0.5){ // 歯・口の中
    vec3 c=vC.rgb*vC.rgb; float l=max(dot(N,uKeyDir)*0.5+0.5,0.0); gl_FragColor=vec4(c*(uKeyCol*l*0.45+envDiffuse(N)*0.6)*vC.a,1.0); return; }
  vec2 q=d.xy-vec2(sign(vP.x)*0.13,0.02); float r=length(q)*E.w/uIrisR; // 虹彩を1とする半径
  vec2 qi=q-vl.xy*0.055*smoothstep(1.05,0.0,r); float ri=length(qi)*E.w/uIrisR, an=atan(qi.y,qi.x);
  vec3 scl=vec3(0.80,0.79,0.78); scl=mix(scl,vec3(0.72,0.42,0.38),smoothstep(0.62,1.0,abs(q.x))*0.5);
  float fib=0.5+0.5*sin(an*34.0+sin(an*13.0)*2.0); fib=mix(fib,0.5+0.5*sin(an*61.0),0.4);
  vec3 ir=mix(uIris2,uIris,smoothstep(0.35,0.95,ri)); ir*=0.62+0.55*fib*smoothstep(0.3,0.6,ri); ir*=mix(1.55,0.5,smoothstep(-0.75,0.75,qi.y*E.w/uIrisR)); 
  ir+=uIris2*0.9*smoothstep(0.55,0.0,length(qi*E.w/uIrisR-vec2(0.05,-0.52)))*0.6;
  float aa=fwidth(ri)+0.01; ir=mix(ir,vec3(0.010,0.010,0.014),1.0-smoothstep(uPupil-aa,uPupil+aa+0.03,ri)); ir*=1.0-0.82*smoothstep(0.76,1.0,ri);
  vec3 alb=mix(ir,scl,smoothstep(0.98-aa,1.03+aa,r));
  float lidS=smoothstep(0.62,0.02,d.y*1.0+0.10); // 上まぶたの落とす影
  float side=1.0-0.45*smoothstep(0.45,0.85,abs(d.x)); float ndl=clamp(dot(N,uKeyDir)*0.5+0.62,0.0,1.0);
  vec3 col=alb*(uKeyCol*ndl*0.62+envDiffuse(N)*0.9+uKeyCol*uFill*0.8)*mix(0.30,1.0,lidS)*side;
  col+=ir*uGlow*(1.0-smoothstep(0.9,1.02,r));
  // 眼に入る光：カメラに対して固定の2点＋映り込み
  vec3 cr=normalize(cross(vec3(0,1,0),V)),cu=cross(V,cr); vec2 g=vec2(dot(N,cr),dot(N,cu)); vec2 ofs=vec2(dot(normalize(uHeadRot*vec3(0,0,1)),cr),dot(normalize(uHeadRot*vec3(0,0,1)),cu))*0.55; vec2 gg=g-ofs;
  float h1=1.0-smoothstep(0.070,0.100,length((gg-vec2(-0.15,0.175))*vec2(1.0,0.85))); float h2=1.0-smoothstep(0.035,0.06,length(gg-vec2(0.13,-0.12)));
  col+=vec3(3.0,2.8,2.5)*h1+vec3(0.8,0.95,1.1)*h2*0.7; col+=envSpec(reflect(-V,N),0.15)*0.035*lidS;
  gl_FragColor=vec4(col,1.0);
}`;
export function eyeMaterial(own) {
  const u = THREE.UniformsUtils.merge([THREE.UniformsLib.lights, {}]); Object.assign(u, L, own);
  return new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: EYE_FRAG, lights: true });
}
