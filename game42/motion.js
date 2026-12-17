'use strict';
// 単位は m と 1/60秒。左右は演者から見たもの。共通の姿勢関数を描画と判定に使う。
const T = THREE, V = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const UP=V(0,1), RAD=Math.PI/180, TAU=Math.PI*2;
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)), mix=(a,b,t)=>a+(b-a)*t;
function ease(x){x=clamp(x);return x*x*(3-2*x)}
const span=(t,a,b)=>ease((t-a)/(b-a));
function ang(a){return Math.atan2(Math.sin(a),Math.cos(a))}
const DIMS=[
 {hip:.105,shoulder:.203,chest:.15,neck:.575,sh:.363,arm:.303,fore:.264,palm:.078,thigh:.436,shin:.428,heel:.081,tip:1.045,edge:.145},
 {hip:.13,shoulder:.27,chest:.17,neck:.665,sh:.433,arm:.36,fore:.317,palm:.09,thigh:.49,shin:.48,heel:.095,tip:1.405,edge:.27}
];
// 発生、持続、全長、踏込量、威力、押し出し。発生は軌道の中心フレーム。
function move(name,beat,live,end,step,power,push){return {name,beat,live,end,step,power,push}}
const MOVES=[
 {cut:move('風切り',15,4,41,.24,12,.23), back:move('返し燕',13,4,46,.25,11,.24),
  drop:move('天裂き',26,5,61,.43,24,.72), thrust:move('一条',19,4,53,.61,16,.45),
  kick:move('踏み崩し',12,4,35,.23,7,.66), sun:move('朱輪',32,6,69,.62,30,1.08)},
 {cut:move('砂の鎌',23,6,59,.23,16,.4), back:move('宵返し',19,5,55,.23,14,.38),
  drop:move('墜日',37,6,82,.44,29,1.13), thrust:move('陽の杭',23,5,63,.46,19,.6),
  kick:move('門払い',14,4,44,.18,10,.72),sun:move('蝕輪',43,7,91,.52,33,1.24)}
];
// 各キーは 骨盤高補正・胸の前傾・捻り・横傾斜・重心前後、拳xyz、刃の方位/仰角、遊手xyz、脚の開き
const REST=[
 [0,8,31,-5,0, -.24,1.06,.46, 17,22, .44,1.26,.12,0],
 [0,4,-25,3,-.02, -.51,1.16,.28, 25,12, .37,1.29,.495,0]
];
const FORMS={
 cut:[
 [-.075,14,-54,9,-.08,-.61,1.39,-.14,-124,21, .17,1.3,.45,.07],
 [-.06,20,53,-9,.13, -.07,1.24,.7,3,0, .38,1.19,-.38,.19],
 [-.08,18,79,-13,.11, .43,1.14,.37,116,-15, .54,1,-.19,.15]],
 back:[
 [-.09,20,63,-12,.03,.46,1.02,.34,119,-22,.51,1.33,-.18,.12],
 [-.07,12,40,4,.14,-.03,1.18,.71,2,5,.43,1.03,-.36,.2],
 [-.025,6,-42,5,.01,-.63,1.46,.08,-111,17,.25,1.24,.37,.09]],
 drop:[
 [.035,-12,7,5,-.105,-.19,1.88,.05,-8,152,.17,1.51,.38,-.06],
 [-.05,23,38,-5,.12,-.065,1.43,.71,2,-2,.41,1.16,-.27,.22],
 [-.14,36,55,-10,.15,-.08,.8,.62,5,-42,.32,1.31,-.43,.18]],
 thrust:[
 [-.13,13,-46,2,-.14,-.32,1.02,-.32,15,5,.13,1.26,.63,.04],
 [-.115,25,64,-9,.16,-.025,1.16,.89,1,0,.41,1.23,-.39,.29],
 [-.115,24,64,-9,.16,-.03,1.16,.9,1,-2,.37,1.13,-.43,.28]],
 kick:[
 [.01,2,-14,-8,-.04,-.32,1.35,.15,-62,47,.26,1.37,.39,-.12],
 [.025,-21,-16,11,-.02,-.45,1.21,-.26,-93,33,.36,1.44,.2,0],
 [.02,-12,-14,7,0,-.5,1.2,-.17,-80,36,.3,1.29,.29,.09]],
 sun:[
 [-.157,22,-75,15,-.08,-.54,.76,-.26,-139,-22,.12,1.04,.55,.12],
 [-.055,18,50,-17,.14,-.08,1.07,.73,4,4,.46,1.39,-.25,.26],
 [.01,-4,85,-15,.09,.36,1.76,.36,116,48,.53,1.2,-.16,.13]]
};
const OTHER={
 guard:[-.09,12,13,-6,-.028,-.23,1.17,.43,75,58,.19,1.39,.32,.1],
 parry:[-.056,9,51,-12,.06,.18,1.52,.52,78,23,.39,1.17,-.23,.11],
 hurt:[-.069,-21,-18,16,-.12,-.53,1.11,.03,-22,19,.36,1.09,.24,.07],
 stagger:[-.14,25,-31,22,-.07,-.54,1.24,-.21,-77,16,.24,.98,.46,.11],
 dodge:[-.15,24,47,-9,.04,-.35,.95,.2,22,22,.4,1.25,-.11,.19],
 down:[-.41,38,-12,13,.03,-.4,.32,.47,-8,-7,.2,.24,.61,.11],
 win:[.05,-4,12,-5,0,-.33,1.44,.19,-49,73,.27,1.39,.23,-.16],
 salute:[.045,2,7,1,.01,-.33,.92,.12,-52,-34,.09,1.32,.23,-.14]
};
function interp(a,b,s){return a.map((x,i)=>mix(x,b[i],s))}
function sampleForm(f){
 let e=f.id,a=f.act,u=f.u,clock=f.clock,m=MOVES[e][a],b=Math.sin(clock*(e?2.22:3.1)),p=REST[e].slice();
 let gait=Math.sin(f.walk), v=f.pace;
 p[0]+=b*.009+(.009-.033*Math.abs(gait))*v;
 p[1]+=b*.94+v*f.dir*6; p[2]+=gait*9*v+b*2;
 p[6]+=b*.024+gait*.04*v;p[9]+=b*2.8;p[11]-=b*.029;
 if(m){
  let [w,h,z]=FORMS[a];
  // 兄は骨盤を深く沈め、構えを早めに作ってから振る
  if(e&&a==='cut')w=[-.126,13,-68,13,-.11,-.63,1.19,-.19,-133,9,.09,1.28,.51,.17];
  if(e&&a==='thrust')w=[-.092,8,-47,6,-.09,-.43,1.19,-.31,16,0,.14,1.25,.55,.1];
  // 長い刃を振り下ろした時、石床より上に切先を収める
  if(e && a==='drop'){
   w=[-.013,-10,-6,9,-.09,-.23,1.79,.06,-7,163,.29,1.35,.45,.02];
   z=[-.138,34,56,-10,.14,-.08,.81,.64,4,-35,.32,1.3,-.42,.16];
  }
  if(e&&a==='sun'){
   w=[-.148,21,-65,11,-.13,-.57,.73,-.24,-144,-16,.32,1.43,.35,.15];
   z=[-.022,5,75,-10,.08,.43,1.45,.27,125,29,.51,.99,-.25,.21]
  }
  if(e&&a==='kick')h=[.006,-13,-23,6,-.045,-.44,1.03,-.29,-86,11,.32,1.31,.18,.04];
  const during=u<m.beat?span(u,m.beat-m.live-2,m.beat):span(u,m.beat,m.beat+m.live+3);
  const load=span(u,0,(m.beat-m.live-2)*(e?.82:1)),recover=span(u,m.beat+m.live+4,m.end);
  p=interp(p,u<m.beat?interp(w,h,during):interp(h,z,during),load*(1-recover));
 } else {
  let key=a==='lose'?'down':a==='block'?'guard':a;
  let dst=OTHER[key];
  if(e&&key==='guard')dst=[-.082,9,-2,3,-.06,-.31,1.13,.39,83,46,.29,1.27,.27,.09];
  if(e&&key==='hurt')dst=[-.084,-15,-31,7,-.112,-.47,.99,-.1,-26,18,.39,1.14,.22,.15];
  if(e&&key==='down')dst=[-.426,31,-9,7,.045,-.35,.355,.48,-19,-9,.25,.28,.45,.13];
  if(a==='intro') {dst=OTHER.salute;p=interp(p,dst,1-span(u,30,78))}
  else if(a==='win'){
    const finish=e?[.036,5,-15,0,-.01,-.41,1.23,.04,-50,-37,.16,1.43,.2,-.12]:OTHER.salute;
    p=interp(interp(p,OTHER.win,span(u,0,45)),finish,span(u,54,108));
  }else if(dst){
    let w=a==='lose'||a==='down'?span(u,0,24)*(a==='down'?1-span(u,29,49):1):
       a==='guard'||a==='salute'||a==='block'?1:a==='dodge'?Math.sin(Math.PI*clamp(u/20)):1-span(u,f.len*.38,f.len);
    if(a==='down'||a==='lose')p=interp(p,OTHER.hurt,span(u,0,5)*(1-span(u,5,19)));
    p=interp(p,dst,w)
  }
 }
 if(a==='salute'||a==='win'||a==='guard'||a==='intro'){
   p[0]+=b*.007;p[2]+=b*1.9;p[1]+=b*.91;p[11]+=b*.013;p[9]-=b*2
 }
 // 遷移時に直前の姿勢を短く保持する
 if(f.from)p=interp(f.from,p,span(u,0,f.blend||5));
 return p;
}
function bodyPoint(x,y,z,quat,origin){return V(x,y,z).applyQuaternion(quat).add(origin)}
function rotation(x,y,z){return new T.Quaternion().setFromEuler(new T.Euler(x*RAD,y*RAD,z*RAD,'YXZ'))}
function pose(f){
 const p=sampleForm(f), [dy,lean,turn,tilt,shift,gx,gy,gz,yaw,pitch,ox,oy,oz,reach]=p;
 const e=f.id,d=DIMS[e],s=e?1.165:1,h=e?.951:.835,m=MOVES[e][f.act],a=f.act,u=f.u;
 let falling=a==='down'||a==='lose',kneel=falling?span(u,3,23)*(a==='down'?1-span(u,29,49):1):0;
 const kick=a==='kick'?span(u,1,m.beat-2)*(1-span(u,m.beat+4,m.end-4)):0;
 const fire=kick?span(u,m.beat-5,m.beat)*(1-span(u,m.beat+2,m.beat+10)):0;
 const slip=a==='dodge'?Math.sin(Math.PI*clamp(u/20)):0;
 const pelvis=V((f.side*f.pace*.05+.065*kick+.085*slip*f.stepSide)*s,h+dy*s,shift*s);
 const base=rotation(lean*.29,turn*.42,tilt*.42);
 const chest=bodyPoint(0,d.chest,0,base,pelvis), spine=rotation(lean,turn,tilt);
 const head=bodyPoint(0,d.neck,-.011,spine,chest);
 const shoulder=bodyPoint(-d.shoulder,d.sh,0,spine,chest);
 const grip=V(gx*s,gy*s,gz*s);
 const dir=V(Math.sin(yaw*RAD)*Math.cos(pitch*RAD),Math.sin(pitch*RAD),Math.cos(yaw*RAD)*Math.cos(pitch*RAD));
 // 拳の捻りを刃の方位・仰角から連続に決める。腕と刃が一直線でも手首が反転しない。
 const bank=clamp((-gx-.28)*-75-tilt,-38,32);
 const palm=UP.clone().applyQuaternion(rotation(-pitch,yaw,bank));
 const wrist=grip.clone().addScaledVector(palm,d.palm);
 const diff=wrist.clone().sub(shoulder);
 if(diff.length()>d.arm+d.fore-.002){
   wrist.copy(shoulder).add(diff.setLength(d.arm+d.fore-.002));
   grip.copy(wrist).addScaledVector(palm,-d.palm)
 }
 const feet=[];
 for(let j=0;j<2;j++){
   let sign=j?1:-1,cycle=f.walk+j*Math.PI, stride=Math.sin(cycle)*f.pace, lift=Math.max(0,Math.cos(cycle))*f.pace;
   let x=sign*(e?.232:.179)+stride*.21*f.side;
   let z=-sign*((e?.21:.24)+reach*.63)+stride*.243*f.dir+reach*.27;
   let y=d.heel+lift*.095;
   if(slip){
    const lead=(f.stepSide||1)===sign;
    const step=lead?span(u,0,8):span(u,7,17);
    y+=(lead?.13:.103)*Math.sin(step*Math.PI);
    x+=clamp((step-span(u,0,16))*.5,-.16,.16)*(f.stepSide||1)
   }
   if(m&&a!=='kick'){
     const footTime=j?span(u,m.beat+2,m.beat+16):span(u,m.beat-12,m.beat);
     y+=(j?.073:.088)*Math.sin(Math.PI*footTime);
     z+=j?-.095*Math.sin(Math.PI*footTime):.069*Math.sin(Math.PI*footTime);
   }
   if(!j){y+=s*(.49*kick+.36*fire);z+=s*(.13*kick+.53*fire); x+=.085*kick}
   if(j){z=mix(z,-.54*s,kneel);y+=(e?.146:.108)*kneel}
   let hip=bodyPoint(sign*d.hip,0,0,base,pelvis);
   // 地面を優先し、歩幅が脚長を超える場合は足裏を股関節側へ寄せる
   const dist=Math.hypot(x-hip.x,z-hip.z);
   let r=clamp(Math.sqrt(Math.max(.0001,(d.thigh+d.shin-.001)**2-(hip.y-y)**2))/Math.max(.001,dist));
   feet.push(V(mix(hip.x,x,r),y,mix(hip.z,z,r)));
 }
 return {p,pelvis,base,chest,spine,shoulder,head,grip,dir,wrist,palm,off:V(ox*s,oy*s,oz*s),feet,kneel,kick,fire};
}
function world(f,pt){
 const c=Math.cos(f.angle),s=Math.sin(f.angle);
 return V(f.x+pt.x*c+pt.z*s,pt.y,f.z+pt.z*c-pt.x*s)
}
function segment(f,po){
 if(f.act==='kick')return [world(f,po.feet[0]),world(f,po.feet[0].clone().add(V(0,.02,.16)))];
 let d=DIMS[f.id];
 return [d.edge,d.tip].map(r=>world(f,po.grip.clone().addScaledVector(po.dir,r)))
}
