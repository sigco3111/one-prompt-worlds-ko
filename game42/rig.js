'use strict';
// 両端と曲げたい側を与えて肘・膝を解く。部品のローカル -Y を骨軸とする。
function basis(y,z){
 const x=V().crossVectors(y,z).normalize();
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,V().crossVectors(x,y).normalize()))
}
function limb(parts,start,end,pole,len1,len2,arm){
 const axis=end.clone().sub(start),d=clamp(axis.length(),Math.abs(len1-len2)+.001,len1+len2-.0001);
 axis.normalize();pole.addScaledVector(axis,-axis.dot(pole)).normalize();
 const along=(len1*len1-len2*len2+d*d)/(2*d);
 let joint=start.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,len1*len1-along*along)));
 if(arm)pole.negate();
 parts.upper.position.copy(start);
 parts.lower.position.copy(joint);
 parts.upper.quaternion.copy(basis(start.clone().sub(joint).normalize(),pole));
 const tip=start.clone().addScaledVector(axis,d);
 parts.lower.quaternion.copy(basis(joint.clone().sub(tip).normalize(),pole));
 return tip
}
// 星の両面を色付きの三角面に彫り分け、柄・鍔・刃までまとめる
function regalia(enemy){
 const pos=[],col=[],light=enemy?0xff7f28:0x33fff5,gem=enemy?0xca2f17:0x079eaa,
  gold=0xffc657,gilt=0xffeb9c,bronze=0x955225,dark=0x222035;
 function tri(a,b,c,color){
   const hue=new T.Color(color);pos.push(...a,...b,...c);
   for(let i=0;i<3;i++)col.push(hue.r,hue.g,hue.b)
 }
 function bridge(a,b,c,d,color){tri(a,b,c,color);tri(b,d,c,color)}
 function rod(start,end,r,r2,color){
   for(let i=0;i<12;i++){
    let pt=(j,w,z)=>[Math.sin(j*TAU/12)*w,Math.cos(j*TAU/12)*w,z];
    bridge(pt(i,r,start),pt(i+1,r,start),pt(i,r2,end),pt(i+1,r2,end),color)
   }
 }
 const r=enemy?.023:.018,tail=enemy?-.39:-.18;
 rod(tail,.17,r,r,dark);
 for(let z=tail;z<.14;z+=.032)rod(z,z+.009,r*1.08,r*1.08,z<-.098||z>.08?gold:bronze);
 rod(tail-.05,tail,0,.04,gilt);rod(tail,tail+.045,.04,r,gold);
 rod(.085,.145,.031,.05,gold);
 // 截面ごとの稜線。頂点は握りからの長さ、反り、幅、厚さ
 const rows=enemy?[[.14,0,.032,.023],[.3,0,.047,.026],[.39,0,.124,.04],[.48,-.016,.111,.038],
 [.68,-.018,.084,.035],[1.01,-.011,.119,.034],[1.22,.023,.141,.028],[1.32,.102,.085,.017],[1.405,.173,0,.001]]:
 [[.132,0,.026,.016],[.235,0,.05,.017],[.35,-.005,.039,.015],[.68,-.01,.042,.013],[.853,.009,.045,.012],[.994,.055,.024,.006],[1.045,.093,0,.001]];
 for(const side of [-1,1]){
  const dyes=enemy?[gold,bronze,0x323752,gold,0x202237,light,0x4a4460,0xffe395,0xfff4cd]:
   [gilt,bronze,0x156074,gold,0x296c7b,light,0x87ebf3,0xb5f9fc,0xfaffff];
  let prev;
  for(let [z,y,w,h] of rows){
   let row=[-1,-.88,-.76,-.53,-.44,-.2,-.11,.4,.75,1].map((v,i)=>[side*h*[0,.48,.56,.78,.87,1,1,.77,.39,0][i],y+w*v,z]);
   if(prev)for(let k=0;k<row.length-1;k++)bridge(prev[k],prev[k+1],row[k],row[k+1],dyes[k]);
   prev=row
  }
 }
 function solar(y,z,r){
  for(let i=0;i<32;i++){
   const pt=(j,x,w)=>[x,y+Math.cos(j*TAU/32)*w,z+Math.sin(j*TAU/32)*w];
   for(let sign of [-1,1]){
    const a=sign*r*.33,b=sign*r*.61;
    bridge(pt(i,0,r),pt(i+1,0,r),pt(i,a,r*.82),pt(i+1,a,r*.82),i%4===0?gilt:gold);
    bridge(pt(i,a,r*.82),pt(i+1,a,r*.82),pt(i,a,r*.57),pt(i+1,a,r*.57),bronze);
    tri(pt(i,a,r*.57),pt(i+1,a,r*.57),[b,y,z],i<12?light:gem);
    if(i%4===0)tri(pt(i-1,0,r),pt(i+1,0,r),pt(i,0,r*(i%8===0?1.73:1.25)),gilt)
   }
  }
 }
 solar(0,.152,enemy?.106:.078);
 if(enemy)solar(0,.424,.079);
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
 let blade=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xffeeca,shininess:45}));
 return blade
}
class Rig{
 constructor(id){
   this.id=id;
   this.root=new T.Group();
   this.body=makeBody(!!id);this.face=makeHead(!!id);this.blade=regalia(!!id);
   const {pelvis,chest,arms,legs}=this.body;
   this.root.add(pelvis,chest,this.face.root,this.blade);
   for(let limb of [...arms,...legs])this.root.add(limb.upper,limb.lower,limb.hand||limb.foot);
   this.root.traverse(n=>{if(n.isMesh)n.castShadow=true});
 }
 apply(f){
   const po=this.po=pose(f),e=f.id,d=DIMS[e],{pelvis,chest,arms,legs}=this.body;
   const [dy,lean,turn,tilt]=po.p;
   const m=MOVES[e][f.act],phase=clamp(f.u/(isFinite(f.len)?f.len:110));
   const energy=clamp(f.pace*.52+(m?Math.sin(Math.PI*phase):0)+(f.act==='dodge'?1:0));
   this.root.position.set(f.x,f.fall||0,f.z);this.root.rotation.y=f.angle;
   pelvis.position.copy(po.pelvis);pelvis.quaternion.copy(po.base);
   chest.position.copy(po.chest);chest.quaternion.copy(po.spine);
   let nod=f.act==='win'?Math.sin(phase*Math.PI)*-6+span(phase,.58,.92)*(e?11:-1):f.act==='intro'?12*(1-span(f.u,0,57)):0;
   this.face.root.position.copy(po.head);
   this.face.root.quaternion.copy(rotation((e?5:-3)+lean*.36+nod+po.kneel*24+Math.sin(f.clock*2.6)*1.5,turn*.18+Math.sin(f.clock*1.9)*1.1,tilt*.42));
   for(let j=0;j<2;j++){
     let sign=j?1:-1,leg=legs[j],arm=arms[j],foot=po.feet[j],hand=arm.hand;
     let hip=bodyPoint(sign*d.hip,0,0,po.base,po.pelvis);
     limb(leg,hip,foot,V(sign*(j?.63:.25),0,1),d.thigh,d.shin,false);
     leg.foot.position.copy(foot);
     leg.foot.quaternion.copy(rotation(j?po.kneel*64:po.fire*14,-sign*(j?-43:-9),0));
     let sh=bodyPoint(sign*d.shoulder,d.sh,0,po.spine,po.chest);
     let wrist=j?po.off:po.wrist;
     const pole=V(sign*(e?.86:.62),-.98,-.67).applyAxisAngle(UP,turn*RAD*.5);
     const end=limb(arm,sh,wrist,pole,d.arm,d.fore,true);
     hand.position.copy(end);
     if(j){
       hand.quaternion.copy(arm.lower.quaternion).multiply(rotation(-13,27,-7))
     }else{
       hand.quaternion.copy(basis(po.palm,po.dir));
       this.blade.position.copy(po.grip);
       this.blade.quaternion.copy(hand.quaternion);
       // 横の大振りでは側面を寝かせる
       if(['cut','back','sun'].includes(f.act))this.blade.rotateZ((f.act==='back'?-1:1)*1.2*Math.sin(phase*Math.PI));
     }
   }
   this.face.update(f.clock,f.act,phase,energy);this.body.update(f.clock,f.act,phase,energy);
 }
}
function theater(canvas,small=false){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.024,180);
 scene.background=new T.Color(0xe9c99c);
 const sun=new T.DirectionalLight(0xffead3,2);sun.position.set(-3,6,4);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-5.8,right:5.8,top:5.8,bottom:-5.8,near:.1,far:19});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;sun.shadow.normalBias=.007;
 const rim=new T.DirectionalLight(0xffdf94,2.25);rim.position.set(2,3,-4);
 scene.add(sun,rim,new T.HemisphereLight(0xfff8f6,0xdfb9b0,1.7));
 renderer.shadowMap.type=T.PCFShadowMap;
 const stage=makeStage(scene),rigs=[new Rig(0),new Rig(1)];
 const mask=document.createElement('canvas');mask.width=mask.height=96;
 const ctx=mask.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48);
 grad.addColorStop(0,'rgba(50,20,29,.8)');grad.addColorStop(.54,'rgba(48,25,32,.39)');grad.addColorStop(1,'rgba(70,27,13,0)');
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(mask),transparent:true,depthWrite:false});
 for(let rig of rigs){
   scene.add(rig.root);
   rig.shadows=[0,1,2].map(i=>{
     let sh=new T.Mesh(new T.PlaneGeometry(i===2?1.1:.32,i===2?.93:.52),mat);
     sh.rotation.x=-Math.PI/2;rig.root.add(sh);return sh
   })
 }
 function resize(low=false){
   let w=canvas.clientWidth,h=canvas.clientHeight;
   renderer.setPixelRatio(Math.min(devicePixelRatio,(low?1136:2048)/Math.max(w,h),low?.86:1.65));
   renderer.setSize(w,h,false);renderer.shadowMap.enabled=!low;
   camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 function show(f){
   let rig=rigs[f.id];rig.apply(f);
   for(let i=0;i<3;i++){
     const foot=i<2?rig.po.feet[i]:V(),sh=rig.shadows[i];
     sh.position.set(foot.x,.006+i*.001,foot.z+(i<2?.052:0));sh.visible=foot.y<.23&&!f.fall;
   }
 }
 function paint(t,low){stage.update(t,camera,low);renderer.render(scene,camera)}
 resize(small);
 return {renderer,scene,camera,rigs,show,resize,paint}
}
