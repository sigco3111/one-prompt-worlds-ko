// 潜水と写真帖。海だけを別キャンバスに描き、撮影時に切り取る。
'use strict';
const canvas=document.getElementById('sea'), ctx=canvas.getContext('2d',{alpha:false});
const world=document.createElement('canvas');
world.width=1280;world.height=720;
const water=world.getContext('2d',{alpha:false});
const {clip,Sea,dist,names,zones,frameWidths,quests}=Tide;
const id='umiiro39-v1',storeKey=i=>id+'-photo'+i;
const g={mode:'title',t:0,age:0,zoom:1,z:0,q:0,sea:null,cam:{x:0,y:0},
  mouse:{x:640,y:360},keys:new Set(),drag:null,buttons:[],hover:null,
  record:{progress:0,stars:[],muted:false},images:[],canSave:true,
  hint:0,aim:null,flash:0,toast:'',noteTime:0,card:null,particles:[],album:0,
  returnTo:'title',view:0,free:false,nav:null,moving:0,back:[],oldWidth:1280};
function loadRecord(){
  try{
    const d=JSON.parse(localStorage.getItem(id));
    if(d&&Number.isInteger(d.progress)&&d.progress>=0&&d.progress<=35&&Array.isArray(d.stars)){
      g.record=d;
      for(let i=0;i<40;i++){
        if(i>=d.progress&&i<35)continue;
        const url=localStorage.getItem(storeKey(i));
        if(url){const im=new Image();im.src=url;g.images[i]=im}
      }
    }
  }catch{g.canSave=false}
  Music.mute(g.record.muted);
}
function save(){
  try{localStorage.setItem(id,JSON.stringify(g.record))}
  catch{g.canSave=false}
}
function sound(){
  g.record.muted=!g.record.muted;Music.mute(g.record.muted);save();Music.play('click')
}
function message(s,t=2){g.toast=s;g.noteTime=t}
function event(name,f){
  if(name==='wake'||name==='whale'||name==='echo'){
    Music.play(name==='whale'?'whale':'new');
    for(let j=0;j<26;j++)g.particles.push({x:f.x,y:f.y,angle:Math.random()*6.28,r:22+Math.random()*122,life:1});
  }else Music.play(name);
}
function mode(m){
  g.mode=m;g.age=0;g.buttons=[];g.hover=null;g.keys.clear();g.drag=null;g.noteTime=0;g.placing=false;
}
function pop(){Music.play('page');mode(g.back.pop()||'title')}
function openPanel(m){g.back.push(g.mode);mode(m);Music.play('page')}
function album(){
  g.album=g.mode==='title'?Math.floor(Math.max(0,g.record.progress-1)/7):g.z;
  openPanel('album');
}
function showPhoto(n){g.view=n;openPanel('photo')}
function center(x,y){g.cam.x=clip(x-640,0,2560);g.cam.y=clip(y-360,0,720)}
function start(n=Math.min(34,g.record.progress),replay=false){
  g.studio=false;
  g.z=Math.floor(n/7);g.q=n%7;g.free=replay;g.back=[];
  g.sea=new Sea(g.z,g.q,event);g.zoom=1;g.particles=[];g.nav=null;
  const p=g.sea.start;
  center(p.x,p.y);
  g.mouse={x:p.x-g.cam.x,y:p.y-g.cam.y};
  g.flash=0;g.hint=0;g.moving=0;g.card=null;g.last=null;
  Music.zone(g.z);Music.play('dive');
  mode('play');
}
// その海域の写真が揃ったら、今までの仲間を自由に配置できる。
function studio(z){
  start(z*7+6,true);g.studio=true;g.sea.studio=true;
  g.sea.task={need:[]};g.zoom=0;g.catalog=z;g.hideWild=false;
}
function chooseFish(z,k){
  g.sea.task.echo={sea:z,k,name:names[z][k]};
  g.placing=true;Music.play('page');
}
function toTitle(){g.sea=null;g.back=[];Music.zone(0);mode('title')}
function victory(){
  g.back=[];g.z=4;mode('ending');Music.zone(4);Music.play('finish');
}
function advance(){
  if(g.mode!=='result'||g.age<.28)return;
  Music.play('page');
  if(g.free){
    if(g.q===6&&g.z===4){victory();return}
    if(g.z*7+g.q+1>g.record.progress){toTitle();album();return}
    if(g.q===6){start((g.z+1)*7,g.record.progress>(g.z+1)*7);return}
    if(g.z*7+g.q+1===g.record.progress)g.free=false;
  }
  if(g.q===6){
    if(g.z===4)victory();
    else start((g.z+1)*7);
    return;
  }
  g.q++;g.sea.setTask(g.q);g.hint=0;g.nav=null;g.last=null;g.moving=0;mode('play');
}
function zoom(delta){
  const z=clip(g.zoom+delta,0,2);if(z===g.zoom)return;
  g.zoom=z;Music.play('zoom',delta);
}
function ring(x=g.mouse.x,y=g.mouse.y){
  if(g.mode!=='play')return;
  g.sea.ring(x+g.cam.x,y+g.cam.y);g.noteTime=0;
}
function summon(){
  if(!g.sea.task.echo)return;
  g.placing=false;g.noteTime=0;
  g.sea.echo(g.cam.x+g.mouse.x,g.cam.y+g.mouse.y);
  if(g.studio)g.sea.echoes.at(-1).face=g.mouse.x<640?1:-1;
}
function targetFrame(){
  const w=frameWidths[g.zoom];
  const x=clip(g.mouse.x,w/2+4,1276-w/2),y=clip(g.mouse.y,w/3+4,716-w/3);
  return g.sea.assess(x+g.cam.x,y+g.cam.y,g.zoom);
}
function miss(a){
  const task=g.sea.task;
  if(!a.lensOK)return ["광각","표준","망원"][task.zoom]+" 렌즈로 바꾸자";
  if(!g.z&&g.q===1&&!g.sea.rang)return "물고기 떼 안에서 오른쪽 클릭으로 종을 울려 보자";
  if(task.echo&&a.missing[6])return "Q를 눌러 프레임 안으로 「"+task.echo.name+"」 부르기";
  if(a.cut.some(f=>a.missing[f.k]))return "프레임 밖으로 잘렸어. 몸 전체를 안에 넣어 보자";
  if(!a.poseOK&&a.counts[1])return names[g.z][1]+" 옆에서 종을 울려 보자";
  const lack=a.missing.map((n,i)=>n?names[g.z][i]+" · 앞으로 "+n+"마리":'').filter(Boolean);
  return lack.join(" · ")||"다시 조준해 보자";
}
function shoot(){
  const a=targetFrame();g.flash=a.ok?1:.37;Music.play('shutter');
  if(!a.ok){message(miss(a),2);return}
  const photo=document.createElement('canvas');
  photo.width=648;photo.height=432;
  // 望遠でも輪郭がぼけないよう、シャッター時の座標で被写体を描き直す。
  const p=photo.getContext('2d');
  p.scale(photo.width/a.w,photo.height/a.h);
  p.translate(g.cam.x-a.x+a.w/2,g.cam.y-a.y+a.h/2);
  UI.drawSea(p);
  if(g.studio){
    g.card={photo};mode('print');Music.play('success',2);return;
  }
  const n=g.z*7+g.q;
  g.card={photo,stars:a.stars,clean:a.clean,center:a.center,repeat:!!g.images[n]};
  g.record.progress=Math.max(g.record.progress,n+1);
  g.record.stars[n]=Math.max(a.stars,g.record.stars[n]||0);
  save();
  if(!g.card.repeat)keepPhoto();
  g.nav=null;mode('result');Music.play('success',a.stars);
}
function keepPhoto(){
  const n=g.studio?35+g.z:g.z*7+g.q;
  g.images[n]=g.card.photo;
  try{localStorage.setItem(storeKey(n),g.card.photo.toDataURL('image/jpeg',.86))}
  catch{g.canSave=false}
  g.card.kept=true;
}
function download(i,im=g.images[i]){
  if(!im)return;
  const a=document.createElement('a');
  a.href=im.src||im.toDataURL('image/jpeg',.97);
  a.download='umiiro-'+String(i+1).padStart(2,'0')+'.jpg';a.click();
}
function aimAt(x,y){
  g.nav={x:clip(x-640,0,2560),y:clip(y-360,0,720)};
  g.hint=3;Music.play('click')
}
function hint(){g.hint=g.hint>1?0:9;Music.play('click')}
function move(dt){
  let keys=g.keys;
  let x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
  let y=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
  if(x||y){g.nav=null;const v=dt*(keys.has('shift')?1060:659)/Math.hypot(x,y);center(g.cam.x+640+x*v,g.cam.y+360+y*v)}
  if(g.nav){
    const d=dist(g.nav,g.cam),r=Math.min(1,dt*1370/Math.max(.01,d));
    g.cam.x+=(g.nav.x-g.cam.x)*r;g.cam.y+=(g.nav.y-g.cam.y)*r;
    if(r===1)g.nav=null;
  }
  if(x||y||g.nav||g.drag?.moved)g.moving+=dt;
}
function buttonAt(p){return g.buttons.findLast(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)}
function position(e){
  const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height}
}
function resumeSound(){Music.start()}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
  e.preventDefault();resumeSound();g.mouse=position(e);
  const b=buttonAt(g.mouse);
  if(e.button===2){if(g.mode==='play'&&!b)ring();return}
  if(e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  if(b){g.drag=null;b.action();return}
  if(g.mode==='play')g.drag={...g.mouse,cam:{...g.cam},moved:false};
  else if(g.mode==='result'&&g.age>.86)advance();
});
canvas.addEventListener('pointermove',e=>{
  g.mouse=position(e);
  if(g.drag){
    if(dist(g.drag,g.mouse)>5)g.drag.moved=true;
    if(g.drag.moved){
      g.nav=null;
      center(g.drag.cam.x+g.drag.x-g.mouse.x+640,g.drag.cam.y+g.drag.y-g.mouse.y+360);
    }
  }
});
canvas.addEventListener('pointerup',e=>{
  if(e.button!==0)return;
  const d=g.drag;g.drag=null;g.mouse=position(e);
  if(d&&!d.moved&&dist(d,g.mouse)<=6&&g.mode==='play'){
    if(g.placing)summon();else shoot();
  }
});
canvas.addEventListener('pointercancel',()=>{g.drag=null});
canvas.addEventListener('wheel',e=>{
  e.preventDefault();
  if(g.mode==='play'&&g.t-(g.lastWheel||-1)>.15){zoom(-Math.sign(e.deltaY));g.lastWheel=g.t}
  else if(g.mode==='album'&&g.t-(g.lastWheel||-1)>.24){g.album=clip(g.album+Math.sign(e.deltaY),0,4);g.lastWheel=g.t}
},{passive:false});
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.key.toLowerCase(); if(k===' '||k.startsWith('arrow')||k==='tab')e.preventDefault();
  g.keys.add(k);if(e.repeat)return;
  resumeSound();
  if(k==='m'){sound();return}
  if(k==='escape'){
    if(g.placing){g.placing=false;return}
    if(g.mode==='play'){openPanel('menu');return}
    if(g.mode==='result'){advance();return}
    if(g.mode==='print'){mode('play');return}
    if(g.mode==='ending'){toTitle();return}
    if(g.mode!=='title')pop();
    return;
  }
  if(k==='b'&&g.mode==='album'){pop();return}
  if(g.mode==='play'){
    if(k===' '||k==='e')ring();
    if(k==='q')summon();
    if(k==='z'&&g.studio)g.sea.echoes.pop();
    if(k==='enter'||k==='f')shoot();
    if(k==='b')album();
    if(k==='h'||k==='tab')hint();
    if('123'.includes(k))zoom(Number(k)-1-g.zoom);
  }else if(g.mode==='result'){
    if(k==='enter'||k===' ')advance();
  }else if(g.mode==='title'){
    if(k==='enter')g.record.progress===35?album():start();
    if(k==='b')album();
  }else if(g.mode==='album'){
    if(k==='arrowleft'||k==='arrowright')g.album=clip(g.album+(k==='arrowleft'?-1:1),0,4);
  }
});
window.addEventListener('keyup',e=>g.keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{g.keys.clear();g.drag=null});
function tick(dt){
  g.t+=dt;g.age+=dt;g.flash=Math.max(0,g.flash-dt*3);g.noteTime-=dt;
  if(g.mode==='play'){
    g.hint=Math.max(0,g.hint-dt);move(dt);
    for(let i=0;i<Math.ceil(dt*60);i++)g.sea.update(dt/Math.ceil(dt*60));
    for(const p of g.particles)p.life-=dt*.98;
    g.particles=g.particles.filter(p=>p.life>0);
    g.aim=targetFrame();
  }
}
let lastT=0;
function frame(t){
  const dt=Math.max(0,Math.min(.06,(t-lastT)/1000));lastT=t;
  tick(dt);g.buttons=[];UI.draw();g.hover=buttonAt(g.mouse);
  canvas.style.cursor=g.drag?.moved?'grabbing':g.hover?'pointer':g.mode==='play'?'crosshair':'default';
  requestAnimationFrame(frame);
}
window.addEventListener('DOMContentLoaded',()=>{loadRecord();requestAnimationFrame(frame)});
