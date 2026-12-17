'use strict';
const get=id=>document.getElementById(id),surface=document.querySelector('canvas');
const view=theater(surface),cam=view.camera;
const ribbons=[0,1].map(i=>new Ribbon(view.scene,i));
const marker=(g,c)=>{let o=new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.75,depthTest:false}));
 o.renderOrder=10;view.scene.add(o);return o};
const path=marker(new T.CylinderGeometry(1,1,1,16),0xdbf5ec);
const spots=[0,1].map(j=>marker(new T.RingGeometry(.11,.13,28),0x19ffd2));
const skeleton=Array.from({length:10},()=>marker(new T.CylinderGeometry(.008,.008,1,5),0xffe06a));
const labels={idle:'構え',forward:'前進',retreat:'後退',side:'横移動',dodge:'軸ずらし',guard:'防御',block:'受け止め',parry:'弾き',hurt:'被弾',stagger:'崩れ',down:'膝落ち・復帰',intro:'対峙',win:'勝利',lose:'敗北'};
const frames={idle:210,forward:90,retreat:90,side:90,guard:90,block:16,parry:18,dodge:20,hurt:26,stagger:48,down:60,intro:90,win:145,lose:100};
let f,id=0,playing=true,angle=.47,height=.07,zoom=1,action='idle',end=210;
function options(){
 get('act').replaceChildren();
 for(let a of ['idle','forward','retreat','side','dodge',...Object.keys(MOVES[id]),'guard','block','parry','hurt','stagger','down','intro','win','lose'])
  get('act').add(new Option(labels[a]||MOVES[id][a].name,a));
 get('act').value=action
}
function select(a,initial=false){
 let prev=f;action=a;get('act').value=a;get('who').selectedIndex=id;
 for(const rig of view.rigs)rig.root.visible=rig.id===id;
 f=actor(id);f.angle=0;f.stepSide=1;switchTo(f,a,frames[a]||120,5);
 if(prev&&!initial){f.from=sampleForm(prev);f.clock=prev.clock}
 end=f.len;get('scrub').max=end;
 ribbons.forEach(r=>r.clear());display()
}
function display(){
 f.pace=['forward','retreat','side'].includes(action)?1:0;
 f.dir=action==='retreat'?-1:action==='forward'?1:0;f.side=action==='side'?1:0;
 f.walk=f.u*(id?.179:.209);
 view.show(f);const rig=view.rigs[id],po=rig.po;
 ribbons[id].step(f,po);if(!get('trail').checked)ribbons[id].clear();
 const [a,b]=segment(f,po);path.visible=get('line').checked;
 function place(obj,a,b,r=1){
   obj.position.copy(a).lerp(b,.5);obj.scale.set(r,a.distanceTo(b),r);
   obj.quaternion.setFromUnitVectors(UP,b.clone().sub(a).normalize())
 }
 place(path,a,b,f.act==='kick'?.11:id?.092:.06);path.material.color.set(live(f)?0xff1f28:0x50cfff);
 const d=DIMS[id],on=get('contact').checked;
 let j=0;
 for(let p of [...rig.body.legs,...rig.body.arms]){
    place(skeleton[j++],p.upper.position,p.lower.position);place(skeleton[j++],p.lower.position,(p.hand||p.foot).position)
 }
 place(skeleton[8],po.pelvis,po.chest);place(skeleton[9],po.chest,po.head);
 skeleton.forEach(o=>o.visible=on);spots.forEach((o,i)=>{
   o.visible=on;o.rotation.x=-Math.PI/2;
   o.position.copy(po.feet[i]);o.position.y=.012;
   o.material.color.set(po.feet[i].y<=d.heel+.003?0x00ff9c:0xff5444)
 });
 const m=MOVES[id][action];
 get('status').value=f.u+' / '+end+' F　'+(m?live(f)?'判定中':f.u<m.beat?'予備動作':'復帰':'');
 get('scrub').value=f.u
}
function paint(){
 let k=get('shot').selectedIndex,po=view.rigs[id].po;
 const vertical=action==='drop',wide=!!MOVES[id][action];
 let range=([vertical?6.2:wide?5.1:3.87,id?.935:.75,1.78,4.95][k])*(id?1.15:1)*zoom;
 let target=k===1?po.head.clone():k===2?po.chest.clone().add(V(0,.36,0)):V(0,id?1.09:.93,0);
 if(k===1&&id)target.y+=.06;
 if(k===0&&vertical)target.y+=id?.64:.53;
 cam.position.copy(target).add(V(Math.sin(angle)*Math.cos(height),Math.sin(height),Math.cos(angle)*Math.cos(height)).multiplyScalar(range));
 cam.lookAt(target);view.paint(f.clock,false)
}
function seek(u){f.u=Number(u);f.clock=f.u/60;ribbons[id].clear();display();paint()}
function play(v){playing=v;get('play').textContent=v?'停止':'再生'}
function step(){if(f.u>=end)select(action);else {advance(f);display()}}
get('who').onchange=()=>{id=get('who').selectedIndex;options();select(action,true)};
get('act').onchange=()=>select(get('act').value);
get('shot').onchange=()=>{zoom=1;height=.05};
get('scrub').oninput=e=>{play(false);seek(e.target.value)};
get('play').onclick=()=>play(!playing);get('next').onclick=()=>{play(false);step()};get('reset').onclick=()=>select(action,true);
for(let key of ['line','contact','trail'])get(key).onchange=display;
surface.onpointerdown=e=>surface.setPointerCapture(e.pointerId);
surface.onpointermove=e=>{if(surface.hasPointerCapture(e.pointerId)){angle-=e.movementX*.009;height=clamp(height+e.movementY*.007,-1.2,1.3)}};
surface.onwheel=e=>zoom=clamp(zoom*Math.exp(e.deltaY*.001),.42,3);
onkeydown=e=>{
 if(e.code==='KeyH')get('panel').hidden=!get('panel').hidden;
 if(e.code==='Space'){e.preventDefault();play(!playing)}
 if(e.code==='ArrowRight'){e.preventDefault();play(false);step()}
};
onresize=()=>view.resize();
options();select(action);
let prev=performance.now(),bank=0;
function loop(now){
 bank+=Math.min(.1,(now-prev)/1000)*Number(get('rate').value)*60;prev=now;
 while(bank>=1){if(playing)step();bank--}
 paint();requestAnimationFrame(loop)
}
requestAnimationFrame(loop);
