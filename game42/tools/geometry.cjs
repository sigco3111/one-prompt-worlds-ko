// 頭・胴の中心に沿う線分、足裏、握りの変化、判定と描画のずれの点検
global.window=global;require('../vendor/three.min.js');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
for(let n of ['motion','duel','rig'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'..',n+'.js'),'utf8'));
for(let i of [0,1]){
 for(const [act,m] of Object.entries({...MOVES[i],win:{end:140},lose:{end:65},guard:{end:40},dodge:{end:20},down:{end:58}})){
   let f=actor(i),d=DIMS[i],head=5,torso=5,speed=0,jump=0,min=5,last,prev,poses=[],oh=-1;f.angle=0;
   switchTo(f,act,m.end,4);
   for(;f.u<=m.end;advance(f)){
     const p=pose(f),q=basis(p.palm,p.dir),tip=p.grip.clone().addScaledVector(p.dir,d.tip),a=p.grip.clone().addScaledVector(p.dir,d.edge);
     const seg=new THREE.Line3(a,tip);
     const gap=v=>seg.closestPointToPoint(v,true,V()).distanceTo(v);
     let mid=p.chest.clone().lerp(p.head,.43);
     head=Math.min(head,gap(p.head));torso=Math.min(torso,gap(mid),gap(p.chest));min=Math.min(min,tip.y);
     if(last){
       let delta=q.angleTo(last)/RAD;
       if(delta>speed){oh=f.u;speed=delta}
       jump=Math.max(jump,p.wrist.distanceTo(prev));
     }
     if(p.grip.distanceTo(p.wrist.clone().add(V(0,-d.palm,0).applyQuaternion(q)))>.001)throw Error('握りがずれています');
     last=q;prev=p.wrist
   }
   console.log(i,act, ...[head,torso,min,jump].map(v=>v.toFixed(3)),Math.round(speed)+'deg@'+oh)
 }
}
