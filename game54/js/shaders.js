/* 月まで、みずきり ― シェーダー（すべて自作。画像素材は使わない） */
(function (root) {
  'use strict';
  const MK = root.MK = root.MK || {};
  const H = '#version 300 es\nprecision highp float;\n';

  /* 空・霧・水面の遠景で共用する空の色 */
  const SKY = `
uniform vec3 uHor, uHorMoon, uZen, uMoonDir, uMoonCol;
uniform float uMoonI;
vec3 skyBase(vec3 d){
  float y = max(d.y, 0.);
  vec2 a = normalize(d.xz + 1e-5), b = normalize(uMoonDir.xz);
  float m = pow(max(dot(a, b) * .5 + .5, 0.), 6.);
  vec3 h = mix(uHor, uHorMoon, m);
  vec3 c = mix(h, uZen, 1. - exp(-y * 3.4));
  float md = max(dot(d, uMoonDir), 0.);
  c += uMoonCol * (pow(md, 14.) * .10 + pow(md, 110.) * .22) * uMoonI;
  return c;
}`;
  const FOG = `
uniform float uFog;
uniform vec3 uCam;
vec3 applyFog(vec3 c, vec3 w, float k){
  vec3 d = w - uCam; float l = length(d); d /= l;
  float f = 1. - exp(-pow(l * uFog, 1.25));
  return mix(c, skyBase(vec3(d.x, max(d.y, 0.) * .6 + .015, d.z)), f * k);
}`;

  MK.Shaders = {
    /* ---- 空 ---- */
    skyV: H + `
in vec2 aP; out vec3 vD;
uniform vec3 uR, uU, uF; uniform vec2 uTan; uniform float uFlip;
void main(){ vD = uF + uR * aP.x * uTan.x + uU * aP.y * uTan.y; vD.y *= uFlip; gl_Position = vec4(aP, .99999, 1.); }`,
    skyF: H + SKY + `
in vec3 vD; out vec4 o;
uniform sampler2D uNoise; uniform float uT, uCloud, uAur;
void main(){
  vec3 d = normalize(vD);
  vec3 c = skyBase(d);
  float y = max(d.y, 0.);
  // 薄い雲。月のそばだけ銀色に縁取られる
  vec2 q = d.xz / (y + .16);
  float n = texture(uNoise, q * .055 + vec2(uT * .0011, 0.)).a * .62 + texture(uNoise, q * .16 + vec2(uT * .0018, .3)).a * .38;
  float cl = smoothstep(.52, .8, n) * smoothstep(.0, .09, y) * (1. - smoothstep(.3, .75, y));
  float md = max(dot(d, uMoonDir), 0.);
  vec3 cc = mix(uHor * 1.25, uMoonCol, .12 + .6 * pow(md, 10.) * uMoonI);
  c = mix(c, cc, cl * uCloud * .5);
  // 天の川
  float band = exp(-pow(dot(d, normalize(vec3(.72, .42, .3))) * 3.6, 2.));
  float mw = texture(uNoise, d.xy * .9 + d.z * .4).a;
  c += vec3(.22, .30, .46) * band * (mw * mw) * smoothstep(.06, .5, y) * (.55 + uAur * .7);
  // 灯が増えるほど、北の空にうすい光の帯
  float ab = sin(d.x * 5. + uT * .07 + n * 5.) * .5 + .5;
  float ah = exp(-pow((y - .30 - .06 * ab) * 7., 2.));
  c += mix(vec3(.10, .42, .40), vec3(.36, .22, .48), ab) * ah * uAur * .42 * smoothstep(.1, -.8, d.z) * (.5 + n);
  o = vec4(c, 1.);
}`,

    /* ---- 月 ---- */
    moonV: H + `
in vec2 aP; out vec2 vP; uniform mat4 uVP; uniform vec3 uC, uR, uU; uniform float uS;
void main(){ vP = aP * 1.0; vec4 p = uVP * vec4(uC + (uR * aP.x + uU * aP.y) * uS, 1.); gl_Position = p.xyww; gl_Position.z = p.w * .9999; }`,
    moonF: H + `
in vec2 vP; out vec4 o;
uniform sampler2D uNoise; uniform float uFill, uHare, uPulse;
float el(vec2 p, vec2 c, vec2 r, float a){ p -= c; float s = sin(a), k = cos(a); p = vec2(k * p.x + s * p.y, -s * p.x + k * p.y); return length(p / r) - 1.; }
void main(){
  float r = length(vP);
  float aa = fwidth(r) * 1.2;
  float disc = 1. - smoothstep(1. - aa, 1., r);
  if (disc <= .001) discard;
  vec3 n = vec3(vP, sqrt(max(0., 1. - r * r)));
  // 満ち欠け：光の向きを横から正面へ
  float a = mix(2.50, .0, uFill);
  vec3 s = vec3(sin(a), -.18 * sin(a), cos(a));
  float lit = smoothstep(-.03, .10 + .1 * uFill, dot(n, normalize(s)));
  float m1 = texture(uNoise, vP * .16 + .31).a, m2 = texture(uNoise, vP * .5 + .1).a;
  vec3 col = mix(vec3(1., .965, .84), vec3(.90, .80, .60), smoothstep(.42, .72, m1) * .55 + (m2 - .5) * .25);
  // うさぎの模様：帰ってくるまでは空いている
  float h = min(el(vP, vec2(-.08, -.22), vec2(.34, .30), .2), el(vP, vec2(.20, .14), vec2(.21, .18), 0.));
  h = min(h, min(el(vP, vec2(.08, .47), vec2(.075, .27), .22), el(vP, vec2(.30, .49), vec2(.075, .27), -.12)));
  h = min(h, el(vP, vec2(-.42, -.18), vec2(.11, .11), 0.));
  h = min(h, el(vP, vec2(.24, -.24), vec2(.18, .07), .5));
  float hh = 1. - smoothstep(-.12, .10, h);
  col = mix(col, vec3(.66, .55, .42), hh * uHare * .8);
  col *= .93 + .07 * n.z + uPulse * .25;
  vec3 dark = vec3(.13, .20, .34) + .05 * m1;
  o = vec4(mix(dark, col, lit), disc * mix(.34, 1., lit));
}`,

    /* ---- 立体（島・うさぎ・住人） ---- */
    meshV: H + `
in vec3 aPos, aNrm, aCol; in vec2 aAux;
uniform mat4 uVP, uM; uniform float uT, uSway, uClip;
out vec3 vN, vC, vW; out float vE;
void main(){
  vec4 w = uM * vec4(aPos, 1.);
  float s = aAux.y * uSway;
  w.x += sin(uT * 1.1 + w.x * .23 + w.z * .19) * s * .34 + sin(uT * 2.7 + w.z * .7) * s * .09;
  w.z += cos(uT * .9 + w.x * .17) * s * .22;
  vW = w.xyz; vN = mat3(uM) * aNrm; vC = aCol; vE = aAux.x;
  gl_Position = uVP * w;
}`,
    meshF: H + SKY + FOG + `
in vec3 vN, vC, vW; in float vE; out vec4 o;
uniform float uWake, uClip, uKey, uFade, uGlowEdge; uniform sampler2D uNoise;
uniform vec3 uLant, uTint;
void main(){
  if (vW.y < uClip) discard;
  float cd = length(vW - uCam);
  // カメラに近すぎるものは網点で透かす
  float near = 1. - smoothstep(2.2 + uFade, 5.0 + uFade * 1.25, cd);
  if (near > 0. && uKey < .5 && vE > -.5) { vec2 g = floor(mod(gl_FragCoord.xy, 4.)); float th = mod(g.x * 5. + g.y * 7., 16.) / 16.; if (th < near) discard; }
  vec3 N = normalize(vN), V = (uCam - vW) / cd;
  if (dot(N, V) < 0. && uKey < .5) N = mix(N, -N, .35);
  vec3 L = uLant - vW; float ld = length(L); L /= ld;
  float w = uWake < -1. ? 0. : 1. - smoothstep(uWake - 5., uWake, length((vW - uLant).xz));
  float lum = dot(vC, vec3(.3, .55, .15));
  vec3 vc = vC; if (vE < -.5) { float g1 = texture(uNoise, vW.xz * .045).a, g2 = texture(uNoise, vW.xz * .21).a; vc *= .70 + .34 * g1 + .30 * g2; }
  vec3 asleep = mix(vec3(.075, .115, .20), vec3(.20, .29, .44), lum);
  vec3 base = mix(asleep, vc, w);
  float hemi = N.y * .5 + .5;
  float md = max(dot(N, uMoonDir) * .55 + .45, 0.); md *= md;
  vec3 amb = mix(uZen * .9 + .10, uHor * 1.5 + .16, hemi) ; amb = mix(amb, vec3(dot(amb, vec3(.3, .5, .2))) * vec3(1.06, 1., .98) * 1.06, w * .72);
  vec3 lit = amb + uMoonCol * md * (.26 + .52 * uMoonI);
  float fall = 1. / (1. + ld * ld * .012);
  lit += vec3(1., .64, .30) * w * fall * (max(dot(N, L) * .6 + .4, 0.)) * 1.35;
  lit = mix(lit, vec3(.50, .54, .66) + vec3(.44, .42, .36) * md + vec3(.10) * hemi + (lit - amb) * .25, min(uKey, 1.));
  vec3 c = base * lit;
  float rim = pow(1. - max(dot(N, V), 0.), 3.);
  c += (uMoonCol * .22 * uMoonI + uHor * .35) * rim * (.35 + hemi * .65) * (uKey > .5 ? 1.5 : 1.);
  c += vC * max(vE, 0.) * mix(.04, 1.25, max(w, step(.5, uKey))) ;
  // 目覚めの波のふち
  float e = 1. - min(abs(length((vW - uLant).xz) - uWake + 2.5) / 3., 1.);
  c += vec3(1., .72, .34) * e * e * uGlowEdge;
  c *= uTint;
  o = vec4(applyFog(c, vW, 1.), 1.);
}`,

    /* ---- 水面 ---- */
    waterV: H + `
in vec2 aP; uniform mat4 uVP; uniform vec3 uCam; out vec3 vW;
void main(){ vW = vec3(uCam.x + aP.x, 0., uCam.z + aP.y); gl_Position = uVP * vec4(vW, 1.); }`,
    waterF: H + SKY + FOG + `
in vec3 vW; out vec4 o;
uniform sampler2D uRefl, uNoise; uniform vec2 uRes; uniform float uT, uWave, uPath, uRefOn;
uniform vec3 uDeep, uShal;
void main(){
  vec3 V = uCam - vW; float dist = length(V); V /= dist;
  vec2 p = vW.xz;
  vec3 a = texture(uNoise, p * .0135 + vec2(uT * .0042, uT * .0075)).xyz * 2. - 1.;
  vec3 b = texture(uNoise, p * .047 + vec2(-uT * .013, uT * .0085)).xyz * 2. - 1.;
  float nearK = 1. / (1. + dist * .05);
  vec3 c3 = texture(uNoise, p * .19 + vec2(uT * .021, uT * .017)).xyz * 2. - 1.;
  vec2 s = (a.xy * .6 + b.xy * .55 + c3.xy * .5 * nearK) * uWave;
  float att = 1. / (1. + dist * .0045);
  vec3 N = normalize(vec3(s.x * att, 1., s.y * att));
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 off = vec2(s.x * .22, s.y * .75) * (.35 + .65 * att);
  vec2 ru = clamp(uv + off, vec2(.002), vec2(.998));
  vec3 rd = reflect(-V, N); rd.y = abs(rd.y);
  vec3 refl = uRefOn > .5 ? texture(uRefl, ru).rgb * .62 + texture(uRefl, clamp(uv + off * vec2(-.5, 1.7), vec2(.002), vec2(.998))).rgb * .38 : skyBase(rd);
  float cs = max(dot(N, V), 0.);
  float F = mix(.20, 1., pow(1. - cs, 3.2));
  vec3 body = mix(uShal, uDeep, smoothstep(.0, .55, cs));
  body += uShal * (b.x * .5 + a.y * .5) * .22;
  vec3 c = mix(body, refl, F * .92);
  // 月の道
  vec3 N2 = normalize(vec3(s.x * 1.9 + c3.x * .05, 1., s.y * 2.6 + c3.y * .05));
  vec3 R = reflect(-V, N2);
  float md = max(dot(R, uMoonDir), 0.);
  float sp = pow(md, 420.) * 1.6 + pow(md, 60.) * .16;
  c += uMoonCol * sp * (.25 + .75 * uMoonI) * (1. + uPath * 1.6);
  // 満月の夜だけ、北へまっすぐ伸びる光の帯
  if (uPath > 0.) {
    float wd = 5. + max(0., -vW.z - 850.) * .02;
    float k = exp(-pow(p.x / wd, 2.)) * smoothstep(-845., -872., vW.z);
    c += uMoonCol * k * uPath * (.16 + .55 * smoothstep(.02, .30, c3.x * .5 + b.y * .6 + .12));
  }
  o = vec4(applyFog(c, vW, 1.), 1.);
}`,

    /* ---- 水面に寝かせる模様（波紋・目印・流れ・岸の泡） ---- */
    decalV: H + `
in vec2 aP; in vec4 iPos; in vec4 iCol; in vec4 iPar; // iPos: x,y,z,size  iPar: kind,a,b,rot
uniform mat4 uVP; out vec2 vP; out vec4 vC; out vec4 vQ; out vec3 vW;
void main(){
  float c = cos(iPar.w), s = sin(iPar.w);
  vec2 q = vec2(c * aP.x - s * aP.y, s * aP.x + c * aP.y);
  vP = aP; vC = iCol; vQ = iPar;
  vW = vec3(iPos.x + q.x * iPos.w, iPos.y, iPos.z + q.y * iPos.w);
  gl_Position = uVP * vec4(vW, 1.);
}`,
    decalF: H + SKY + FOG + `
in vec2 vP; in vec4 vC; in vec4 vQ; in vec3 vW; out vec4 o;
uniform sampler2D uNoise; uniform float uT;
void main(){
  float r = length(vP), a = 0.; int k = int(vQ.x + .5);
  if (k == 0) { // 輪：a=半径(0-1) b=太さ
    float d = abs(r - vQ.y); a = 1. - smoothstep(vQ.z * .35, vQ.z, d);
  } else if (k == 1) { // やわらかい円
    a = pow(max(0., 1. - r), vQ.y);
  } else if (k == 2) { // 流れの筋：縦が進行方向
    float e = 1. - smoothstep(.45, 1., abs(vP.x)), f = 1. - smoothstep(.6, 1., abs(vP.y));
    vec2 u = vec2(vW.x, vW.z); float cs = cos(vQ.w), sn = sin(vQ.w);
    vec2 l = vec2(cs * u.x + sn * u.y, -sn * u.x + cs * u.y);
    float n = texture(uNoise, vec2(l.x * .13, l.y * .018 + uT * .085)).a;
    a = smoothstep(.56, .70, n) * e * f;
  } else if (k == 3) { // 三重の波紋
    float t = vQ.y; for (int i = 0; i < 3; i++) { float q = t - float(i) * .17; if (q > 0.) a += (1. - smoothstep(vQ.z * .3, vQ.z, abs(r - q))) * (1. - q) * (1. - float(i) * .25); }
  } else if (k == 4) { // うず
    float an = atan(vP.y, vP.x); float sw = sin(an * 3. + 9. * pow(r, .55) * 1.6 + uT * 5.);
    a = smoothstep(.35, 1., sw) * smoothstep(1., .72, r) * smoothstep(.05, .3, r);
  } else if (k == 5) { // 氷の板
    float n = texture(uNoise, vW.xz * .03).a, n2 = texture(uNoise, vW.xz * .11).a;
    float ed = .93 + (n - .5) * .16; a = 1. - smoothstep(ed - .012, ed, r);
    float cr = 1. - smoothstep(.0, .022, abs(n2 - .5)); a *= .60 + .3 * cr + .4 * smoothstep(ed - .07, ed, r);
  } else if (k == 6) { // 点線の輪（回る）
    float d = abs(r - vQ.y), an = atan(vP.y, vP.x) + uT * .5; a = (1. - smoothstep(vQ.z * .4, vQ.z, d)) * smoothstep(.0, .3, sin(an * 12.));
  } else if (k == 7) { // 岸の泡
    float an = atan(vP.y, vP.x), n = texture(uNoise, vec2(an * .55, uT * .012 + vQ.w)).a;
    float ph = fract(uT * .11 + n * .6); float rr = mix(vQ.y, vQ.y + .15, ph);
    a = (1. - smoothstep(.006, .022, abs(r - rr))) * (1. - ph) * smoothstep(0., .15, ph);
    a += (1. - smoothstep(.0, .10, abs(r - vQ.y))) * .35;
  } else if (k == 8) { // 矢印（向き）
    float d = abs(abs(vP.x) - vP.y * .8 - .25); a = (1. - smoothstep(.08, .16, d)) * step(abs(vP.x), .7);
  }
  a *= vC.a; if (a < .003) discard;
  vec3 c = vC.rgb;
  float l = length(vW - uCam); float f = exp(-pow(l * uFog, 1.25));
  float solid = k == 5 ? .82 : k == 7 ? .25 : 0.;
  o = vec4(c * a * f, a * solid * f);
}`,

    /* ---- 光の粒・もや ---- */
    sprV: H + `
in vec2 aP; in vec4 iPos; in vec4 iCol; in vec4 iPar; // iPos: x,y,z,size  iPar: kind, additive(0)..normal(1), rot, stretch
uniform mat4 uVP; uniform vec3 uR, uU, uCam; uniform float uClip; out vec2 vP; out vec4 vC; out vec2 vK; out float vF; out vec2 vY; uniform float uFog;
void main(){
  float c = cos(iPar.z), s = sin(iPar.z); vec2 q = aP * vec2(1., 1. + iPar.w); q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
  vP = aP; vC = iCol; vK = iPar.xy;
  vec3 w = iPos.xyz + (uR * q.x + uU * q.y) * iPos.w;
  float l = length(iPos.xyz - uCam); vF = iPar.x > 4.5 ? 1. : exp(-pow(l * uFog * .62, 1.25)) * smoothstep(1.4, 4.2, l);
  if (iPos.y < uClip) vF = 0.;
  vY = vec2(w.y, uClip > 0. ? 0. : iPar.x < .5 ? iPos.w * .30 : abs(iPar.x - 2.) < .5 ? iPos.w * .16 : 0.);   // 大きな光が水面で直線に切れないよう、水ぎわで薄める
  gl_Position = uVP * vec4(w, 1.);
}`,
    sprF: H + `
in vec2 vP; in vec4 vC; in vec2 vK; in float vF; in vec2 vY; out vec4 o;
void main(){
  float r = length(vP), a; int k = int(vK.x + .5);
  if (k == 0) { a = max(0., 1. - r); a = a * a * a + .55 * pow(a, 12.); }        // 光
  else if (k == 1) { a = 1. - smoothstep(.72, 1., r); }                           // 粒
  else if (k == 2) { a = max(0., 1. - r); a = a * a * (3. - 2. * a); }            // もや
  else if (k == 3) { vec2 p = abs(vP); a = max(0., 1. - r) * (.012 / (p.x * p.y + .012)) ; a = min(a, 1.4); } // きらめき
  else if (k == 4) { vec2 p = vP; a = (1. - smoothstep(.8, 1., length(p * vec2(1.7, 1.)))) ; }  // 花びら
  else { a = max(0., 1. - r); a = a * a; }                                        // 星（霧に消えない）
  a *= vC.a * vF; if (vY.y > 0.) a *= smoothstep(0., vY.y, vY.x); if (a < .003) discard;
  o = vec4(vC.rgb * a, a * vK.y);
}`,

    /* ---- 蓮 ---- */
    lotusV: H + `
in vec3 aPet; in vec4 aLay; // aPet: 長さ方向u, 幅v, 花びらの向き  aLay: 閉じ角,開き角,長さ,幅
in vec4 iPos; in vec4 iPar; in vec3 iCol; // iPos: x,y,z,scale  iPar: 開き,回転,光,_
uniform mat4 uVP; uniform float uT, uClip; out vec3 vC; out vec3 vW; out float vU;
void main(){
  float bl = iPar.x, u = aPet.x;
  float ang = mix(aLay.x, aLay.y, bl) - u * u * .55 * bl + .10 * sin(uT * 1.7 + iPos.x) * bl;
  float w = sin(pow(u, .72) * 3.14159) * aLay.w * aPet.y;
  float l = u * aLay.z;
  vec3 p = vec3(w, sin(ang) * l, cos(ang) * l + .10);
  p.y += abs(aPet.y) * aLay.w * .35 * sin(u * 3.14159);
  float a = aPet.z + iPar.y, c = cos(a), s = sin(a);
  p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z) * iPos.w * (.35 + .65 * bl);
  vW = p + iPos.xyz; vU = u;
  vC = mix(iCol, vec3(1., .985, .95), smoothstep(.75, .05, u) * .55) * (.42 + .42 * iPar.z) * (.50 + .55 * u);
  gl_Position = uVP * vec4(vW, 1.);
}`,
    lotusF: H + SKY + FOG + `
in vec3 vC, vW; in float vU; out vec4 o; uniform float uClip;
void main(){ if (vW.y < uClip) discard; o = vec4(applyFog(vC, vW, .85), 1.); }`,

    /* ---- 帯（石の尾・光の柱） ---- */
    ribV: H + `
in vec3 aPos; in vec4 aCol; uniform mat4 uVP; out vec4 vC; void main(){ vC = aCol; gl_Position = uVP * vec4(aPos, 1.); }`,
    ribF: H + `in vec4 vC; out vec4 o; void main(){ o = vec4(vC.rgb * vC.a, 0.); }`
  };
})(window);
