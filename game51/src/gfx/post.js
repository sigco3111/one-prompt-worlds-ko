// 描画後処理：HDR → ブルーム → 階調変換・色調・周辺減光
import * as THREE from 'three';
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
export class Post {
  constructor(renderer, { samples = 4 } = {}) {
    this.r = renderer; const T = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
    this.main = T(4, 4, { samples, depthBuffer: true }); this.b = [0, 1, 2].map(() => [T(4, 4), T(4, 4)]);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.quad);
    const M = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
    this.mBright = M({ t: { value: null }, px: { value: new THREE.Vector2() } }, `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.0); for(int i=-1;i<=1;i+=2) for(int j=-1;j<=1;j+=2){ vec3 s=clamp(texture2D(t,vUv+vec2(i,j)*px).rgb,vec3(0.0),vec3(12.0)); float l=max(s.r,max(s.g,s.b)); c+=s*smoothstep(1.0,2.4,l)/(1.0+l*0.12); } gl_FragColor=vec4(c*0.25,1.0); }`);
    this.mBlur = M({ t: { value: null }, d: { value: new THREE.Vector2() } }, `varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,vUv).rgb*0.227; c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*0.316; c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*0.0703; gl_FragColor=vec4(c,1.0); }`);
    this.mOut = M({ t: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, uBloom: { value: 0.5 }, uVig: { value: 0.36 }, uExp: { value: 1.0 }, uSat: { value: 1.06 }, uFlash: { value: 0 }, uBlack: { value: 0 }, uAsp: { value: 1.7 }, uGrey: { value: 0 } }, `varying vec2 vUv; uniform sampler2D t,b0,b1,b2; uniform float uBloom,uVig,uExp,uSat,uFlash,uBlack,uAsp,uGrey;
      vec3 tm(vec3 x){ x*=0.80; return clamp((x*(2.43*x+0.06))/(x*(2.35*x+0.62)+0.15),0.0,1.0); }
      float hh(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c=texture2D(t,vUv).rgb; c+=(texture2D(b0,vUv).rgb*0.5+texture2D(b1,vUv).rgb*0.6+texture2D(b2,vUv).rgb*0.7)*uBloom; c*=uExp;
        vec2 q=(vUv-0.5)*vec2(min(uAsp,2.0)/1.78,1.0); float v=1.0-uVig*smoothstep(0.28,0.86,length(q)*1.35); c*=v; c=tm(c); float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,uSat*(1.0-uGrey)); 
        c=mix(c,c*vec3(0.965,1.0,1.045)+vec3(0.0,0.004,0.012),1.0-smoothstep(0.0,0.45,l)); c=mix(c,c*vec3(1.025,1.0,0.965),smoothstep(0.45,1.0,l)); c=mix(c,vec3(1.0,0.97,0.9),uFlash); c*=1.0-uBlack;
        c=pow(c,vec3(1.0/2.2)); c+=(hh(gl_FragCoord.xy)-0.5)/255.0; gl_FragColor=vec4(c,1.0); }`);
    this.bloom = true;
  }
  setSize(w, h) { this.main.setSize(w, h); this.w = w; this.h = h; let a = w >> 2, b = h >> 2; for (const p of this.b) { a = Math.max(2, a); b = Math.max(2, b); p[0].setSize(a, b); p[1].setSize(a, b); a >>= 1; b >>= 1; } this.mOut.uniforms.uAsp.value = w / h; }
  pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  render(scene, camera) {
    const r = this.r; r.setRenderTarget(this.main); r.clear(); r.render(scene, camera);
    const am = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    if (this.bloom) {
      this.mBright.uniforms.t.value = this.main.texture; this.mBright.uniforms.px.value.set(1 / this.w, 1 / this.h); this.pass(this.mBright, this.b[0][0]);
      for (let i = 0; i < 3; i++) { const [A, B] = this.b[i]; if (i) { this.mBlur.uniforms.t.value = this.b[i - 1][0].texture; this.mBlur.uniforms.d.value.set(0.5 / A.width, 0.5 / A.height); this.pass(this.mBlur, A); } this.mBlur.uniforms.t.value = A.texture; this.mBlur.uniforms.d.value.set(1 / A.width, 0); this.pass(this.mBlur, B); this.mBlur.uniforms.t.value = B.texture; this.mBlur.uniforms.d.value.set(0, 1 / A.height); this.pass(this.mBlur, A); }
    }
    const u = this.mOut.uniforms; u.t.value = this.main.texture; u.b0.value = this.b[0][0].texture; u.b1.value = this.b[1][0].texture; u.b2.value = this.b[2][0].texture;
    this.pass(this.mOut, null); r.shadowMap.autoUpdate = am;
  }
}
