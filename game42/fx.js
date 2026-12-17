'use strict';
class Ribbon{
 constructor(scene,id){
  this.points=[];this.g=new T.BufferGeometry();
  const buf=this.buf=new T.BufferAttribute(new Float32Array(3*4*25),3);
  const idx=[],cols=[],c=new T.Color(id?0xff5921:0x04dfea);
  for(let i=0;i<25;i++)for(let j=0;j<4;j++){
    const k=i*4+j; if(i<24&&j<3)idx.push(k,k+4,k+1,k+1,k+4,k+5);
    cols.push(...(j===2?[1,1,.86]:c.toArray()),[0,.31,.95,0][j]*Math.pow(1-i/24,1.3))
  }
  this.g.setAttribute('position',buf);this.g.setAttribute('color',new T.Float32BufferAttribute(cols,4));this.g.setIndex(idx);
  this.mesh=new T.Mesh(this.g,new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));
  this.mesh.frustumCulled=false;this.mesh.visible=false;scene.add(this.mesh)
 }
 clear(){this.points.length=0;this.mesh.visible=false}
 step(f,po,all=false){
   let m=MOVES[f.id][f.act], pts=this.points;
   if(m&&f.act!=='kick'&&(all||Math.abs(f.u-m.beat)<m.live+4)){
     let [a,b]=segment(f,po),d=b.clone().sub(a);
     if(pts[0]&&b.distanceTo(pts[0][1])>1.6)this.clear();
     if(pts[0]){
       const [p,q]=pts[0];let v=q.clone().sub(p);
       for(let k=1;k<=3;k++){
         const o=p.clone().lerp(a,k/3);
         pts.unshift([o,o.clone().add(v.clone().lerp(d,k/3).setLength(d.length()))])
       }
     }else pts.unshift([a,b]);
     pts.length=Math.min(25,pts.length)
   }else pts.splice(-4);
   this.mesh.visible=pts.length>1;
   for(let i=0;i<pts.length;i++){
     const [a,b]=pts[i];let j=0;
     for(let u of [.04,.73,.95,1.015]){
       this.buf.setXYZ(4*i+j++,mix(a.x,b.x,u),mix(a.y,b.y,u),mix(a.z,b.z,u))
     }
   }
   this.buf.needsUpdate=true;this.g.setDrawRange(0,18*Math.max(0,pts.length-1))
 }
}
class Impact{
 constructor(scene){
   this.count=40;
   this.spark=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),this.count);
   this.halo=new T.Mesh(new T.RingGeometry(.965,1,64),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}));
   this.obj=new T.Object3D();this.spark.frustumCulled=false;
   this.spark.visible=this.halo.visible=false;scene.add(this.spark,this.halo);
   this.life=0
 }
 start(e){
   const parry=e.type==='parry',blue=parry||e.type==='block'||e.type==='clash';
   this.life=1;this.scale=parry?1.17:e.heavy?1:blue?.58:.74;
   this.p=e.at;this.halo.material.color.set(blue?0x9afcff:0xffef93);
   this.spark.visible=this.halo.visible=true;
   this.spark.count=Math.floor(this.count*this.scale*.83);
   this.sparks=Array.from({length:this.spark.count},(_,i)=>{
     const vel=V().randomDirection().multiplyScalar((.29+Math.random()*.9)*this.scale);
     this.spark.setColorAt(i,new T.Color(i%4===0?0xfffee3:blue?(i%2?0x52ceff:0xb7ffff):(i%2?0xffea67:0xff7724)));
     return vel
   });
   this.spark.instanceColor.needsUpdate=true
 }
 step(dt,camera){
   if(this.life<=0)return;
   this.life=Math.max(0,this.life-dt*3.3);
   let life=this.life,u=1-life,m=this.obj;
   this.halo.quaternion.copy(camera.quaternion);
   this.halo.position.copy(this.p);this.halo.scale.setScalar((.13+Math.sqrt(u)*.83)*this.scale);
   this.halo.material.opacity=Math.pow(life,3);this.spark.material.opacity=clamp(life*1.6);
   this.sparks.forEach((v,i)=>{
     m.position.copy(this.p).addScaledVector(v,.07+1-life**2);
     m.position.y-=u*u*.31;m.scale.set(.011*life,.011*life,.17*life*v.length());
     m.quaternion.setFromUnitVectors(V(0,0,1),v.clone().normalize());m.updateMatrix();this.spark.setMatrixAt(i,m.matrix)
   });
   this.spark.instanceMatrix.needsUpdate=true;this.spark.visible=this.halo.visible=life>0
 }
}
