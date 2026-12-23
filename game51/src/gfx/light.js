// 光と環境色。キャラクター・舞台で共用する uniform
import * as THREE from 'three';
export const L = {
  uKeyDir: { value: new THREE.Vector3(-0.45, 0.62, 0.64).normalize() },
  uKeyCol: { value: new THREE.Color(1.42, 1.17, 0.96) },
  uSky: { value: new THREE.Color(0.27, 0.35, 0.47) },
  uHor: { value: new THREE.Color(0.66, 0.46, 0.36) },
  uGnd: { value: new THREE.Color(0.17, 0.13, 0.12) },
  uRimA: { value: new THREE.Vector3(0.75, 0.35, -0.75).normalize() }, uRimAC: { value: new THREE.Color(1.7, 0.85, 0.38) },
  uRimB: { value: new THREE.Vector3(-0.8, 0.45, -0.6).normalize() }, uRimBC: { value: new THREE.Color(0.4, 0.7, 1.0) },
  uFill: { value: 0.2 }, uTime: { value: 0 }, uFire: { value: 1 },
};
export const ENV_GLSL = /* glsl */`
uniform vec3 uKeyDir,uKeyCol,uSky,uHor,uGnd,uRimA,uRimAC,uRimB,uRimBC; uniform float uFill,uTime,uFire;
vec3 envDiffuse(vec3 n){ float y=n.y; vec3 c=mix(uHor*0.42,uSky,smoothstep(-0.1,0.9,y)); return mix(uGnd,c,smoothstep(-0.75,0.25,y)); }
// 金属・革の映り込み。粗さで帯をぼかした簡易スタジオ環境
vec3 envSpec(vec3 r,float rough){
  float b=0.06+rough*0.75, y=r.y;
  vec3 c=mix(uHor*1.15,uSky*0.95,smoothstep(0.02-b,0.35+b,y));
  c=mix(uGnd*0.55,c,smoothstep(-0.12-b,0.05+b,y));
  c+=uHor*0.55*exp(-pow((y-0.04)/(0.09+b*0.55),2.0))*(1.0-rough*0.6);
  float k=max(dot(r,uKeyDir),0.0); c+=uKeyCol*0.55*pow(k,mix(48.0,3.0,sqrt(rough)))*(1.0-rough*0.55);
  c+=uRimAC*0.35*pow(max(dot(r,uRimA),0.0),mix(24.0,3.0,rough));
  c+=uRimBC*0.30*pow(max(dot(r,uRimB),0.0),mix(24.0,3.0,rough));
  return c;
}
`;
