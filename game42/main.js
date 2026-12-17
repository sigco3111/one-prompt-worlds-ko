'use strict';
const el=k=>document.getElementById(k);
const show=(k,v)=>{el(k).hidden=!v};
const names=['세나','오르도'],ranks=['입문','표준','달인'];
const drills=['','정지','가드','세로베기·추일','가로베기·모래의 낫','찌르기·태양의 말뚝','대기·식륜'];
const audio=new Soundtrack();
const keys=new Set(),edges=new Set();
const ctrl=['KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowLeft','ArrowRight','ArrowDown','KeyJ','KeyK','KeyL','KeyU','Space','Enter','Escape','KeyR','KeyT','Tab','KeyQ','KeyM','KeyH','Slash'];
let screenState='title',frames=0,clock=0,match,level=1,practice=0,score=[0,0],round=1,paused=false,low=false,muted=false,tips=true,resetNeeded=false;
let game,cam,trails,fx,shake=0,punch=0,heading=0,range=4.6,finishPos,finishTarget;
const interfaces=Array.from(document.querySelectorAll('.panel'),p=>({
   bar:p.querySelector('.life i'),lost:p.querySelector('.life b'),tokens:p.querySelectorAll('.under b'),icon:p.querySelector('.portrait')
}));
const notices=[...document.querySelectorAll('.notice')],expiry=[0,0];
function say(text=''){
  let box=el('announcement');
  if(box.textContent!==text){box.textContent=text;box.hidden=!text}
}
// 弾きの瞬間にフォントや影を初めて描く負荷を避ける。文字面は起動時に作成する。
const glyphs=new Map();
function makeGlyph(word){
 const c=document.createElement('canvas');c.width=540;c.height=120;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.font='bold 80px "Malgun Gothic","Noto Sans KR",sans-serif';g.textBaseline='middle';
 g.lineJoin='round';g.transform(1,0,-.16,1,20,0);
 g.shadowColor='#30162c';g.shadowBlur=13;g.shadowOffsetY=6;
 g.strokeStyle='#291536bc';g.lineWidth=6;g.strokeText(word,4,60);
 g.shadowBlur=0;g.shadowOffsetY=0;
 g.fillStyle=word==='튕겨냄'?'#87ffff':'#fff2c3';g.fillText(word,4,60);
 glyphs.set(word,{c,width:Math.ceil(g.measureText(word).width)+44})
}
function report(event){
 const {type,id}=event;
 if(type==='reset'){resetNeeded=true;return}
 audio.play(type,event);
 if(['swish','step','end'].includes(type))return;
 if(type==='block'||type==='parry'){
   // 衝撃は受け手の刃に沿って浮かせる
   const defender=match.fighters[1-id],axis=new T.Line3(...segment(defender,pose(defender)));
   event.at.lerp(axis.closestPointToPoint(event.at,true,V()),.86)
 }
 if(practice&&event.dmg)el('damage').textContent=(id?'피격':'위력')+'　'+event.dmg;
 fx.start(event);
 const heavy=event.heavy||type==='parry';
 shake=heavy?.066:type==='block'?.014:.033;punch=heavy?.185:.072;
 const n=type==='parry'||type==='block'?1-id:id;
 const words={parry:'튕겨냄',clash:'CLASH',block:'GUARD',reply:'반격',counter:'COUNTER',break:'BREAK'};
 let text=event.count>1?event.count+' HIT':words[type]||'';
 if(text){
  const note=notices[n],{c,width}=glyphs.get(text);
  const dest=note.firstChild;
  dest.width=width;dest.height=120;dest.getContext('2d').drawImage(c,0,0);
  note.setAttribute('aria-label',text);note.style.opacity=1;expiry[n]=clock+(type==='block'?.39:.78)
 }
}
function bars(){
 let sec=practice?'∞':String(Math.ceil(match.time/60)).padStart(2,'0');
 if(el('seconds').textContent!==sec)el('seconds').textContent=sec;
 for(let j=0;j<2;j++){
  const ui=interfaces[j],t='scaleX('+match.fighters[j].hp/100+')';
  if(ui.bar.style.transform!==t){ui.bar.style.transform=t;ui.lost.style.transform=t}
  ui.tokens.forEach((node,i)=>node.classList.toggle('lit',i<score[j]));
  if(clock>expiry[j])notices[j].style.opacity=0
 }
}
function change(mode){
 screenState=mode;frames=0;say('');
 show('home',mode==='title');show('result',mode==='result');show('intro',mode==='intro');
 show('hud',['round','play','finish'].includes(mode));
 show('tools',mode==='title'||mode==='result');
 show('training',!!practice);show('controls',tips);
 if(mode==='play'&&!practice){say('FIGHT');audio.play('start')}
 if(mode==='round'){say('ROUND  '+round);audio.mode('battle')}
 if(mode==='title'){practice=0;audio.mode('title')}
 if(mode==='result'){
  const i=match.outcome.win;
  el('victory').textContent=i?'DEFEAT':'VICTORY';
  el('winner').textContent=names[i]+' 승리';
  el('quote').textContent=i?'「밤은 아직, 형에게 맡겨 두게.」':'「오라버니. 이번에는 함께, 아침을.」';
  el('score').textContent=ranks[level]+'　 '+score[0]+'  —  '+score[1]+'　 '+match.outcome.reason;
  audio.mode('result');audio.play(i?'lose':'win')
 }
 edges.clear();
}
function align(m){
 match=m;heading=0;range=4.6;resetNeeded=false;
 shake=punch=0;fx.life=0;fx.spark.visible=fx.halo.visible=false;
 trails.forEach(t=>t.clear());expiry.fill(0);
 for(let r of game.rigs)r.root.visible=true;
 el('round').textContent=practice?'TRAIN':'R '+round;
 bars()
}
function title(){
 paused=false;show('modal',false);
 align(new Duel());change('title');
 game.rigs[1].root.visible=false;
 const f=match.fighters[0];
 f.x=0;f.angle=-.64;switchTo(f,'salute');f.u=100;f.from=null;
}
function initRound(withIntro=false){
 align(new Duel({level,practice,notify:report,dist:practice?1.86:3.24}));
 el('damage').textContent='위력　—';
 el('pattern').textContent='Tab　상대  /  '+drills[practice];
 change(practice?'play':withIntro?'intro':'round');
 if(withIntro){
    match.fighters.forEach(f=>switchTo(f,'intro',120));
    introText(0)
 }
 if(practice)audio.mode('battle');
}
function start(pattern=0,replay=false){
 paused=false;show('modal',false);audio.play('select');
 practice=pattern;round=1;score=[0,0];initRound(!practice&&!replay)
}
function introText(id){
 const w=el('who');w.className=id?'right':'';
 w.innerHTML='<strong>'+names[id]+'</strong>'+(id?'「효환을 열면, 네가 모래로 돌아갈 것이다.」':'「아침을 돌려줘, 오라버니.」')
}
function advanceDrill(){if(practice)initTraining(practice%6+1)}
function initTraining(p){practice=p;initRound()}
function showModal(){
 paused=true;keys.clear();edges.clear();
 let help=screenState==='title';
 show('modal',true);show('pauseOptions',!help);
 el('caption').textContent=help?'조작 안내':'일시 정지';
 el('close').textContent=help?'닫기　 Esc':'계속　 Esc';
 if(!help)audio.mode('pause')
}
function resume(){
 paused=false;show('modal',false);keys.clear();edges.clear();
 audio.mode(screenState==='title'||screenState==='intro'?'title':'battle')
}
function setRank(i){
 level=i;document.querySelectorAll('[data-level]').forEach((n,j)=>n.setAttribute('aria-pressed',j===i))
}
function quality(){
 low=!low;game.resize(low);el('quality').textContent=low?'경량':'고화질'
}
function mute(){
 muted=!muted;audio.mute(muted);el('sound').classList.toggle('muted',muted)
}
function press(code){
 if(code==='KeyM'){mute();return}
 if(code==='KeyQ'){quality();return}
 if(paused){
   if(code==='Escape'||code==='Enter'||code==='Slash')resume();
   else if(code==='KeyR'&&screenState!=='title')start(practice,true);
   return
 }
 if(code==='KeyH'){tips=!tips;show('controls',tips)}
 if(screenState==='title'){
   if(code==='ArrowLeft'||code==='KeyA')setRank((level+2)%3);
   if(code==='ArrowRight'||code==='KeyD')setRank((level+1)%3);
   if(code==='Slash')showModal()
 }
 if(screenState==='title'||screenState==='result'){
   if(code==='Enter')start(0,screenState==='result');
   if(code==='KeyT')start(1);
   if(code==='Escape'&&screenState==='result')title();
   return
 }
 if(screenState==='intro'&&code==='Enter'){initRound();return}
 if(code==='Escape'){showModal();return}
 if(practice&&code==='Tab'){advanceDrill();return}
 if(practice&&code==='KeyR'){initRound();return}
 if(screenState==='play'||(screenState==='round'&&frames>41))edges.add(code)
}
function bind(){
 const clicks={duel:()=>start(),drill:()=>start(1),guide:showModal,pause:showModal,close:resume,beginAgain:()=>start(practice,true),toHome:title,
  again:()=>start(0,true),leave:title,learn:()=>start(1),pattern:advanceDrill,restart:()=>initRound(),skip:()=>initRound(),quality,sound:mute};
 for(let [id,fn] of Object.entries(clicks))el(id).onclick=e=>{e.currentTarget.blur();fn()};
 document.querySelectorAll('[data-level]').forEach((n,i)=>n.onclick=()=>{n.blur();setRank(i);audio.play('select')});
 addEventListener('pointerdown',()=>audio.unlock());
 addEventListener('keydown',e=>{
   if(!ctrl.includes(e.code))return;
   if(e.code==='Tab'&&(!practice||paused))return;
   if(e.target.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter'))return;
   e.preventDefault();if(e.repeat)return;
   audio.unlock();keys.add(e.code);press(e.code)
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',()=>{
  keys.clear();edges.clear();
  if(!paused&&['play','round','intro'].includes(screenState))showModal()
 });
 addEventListener('resize',()=>game.resize(low))
}
let padKeys=new Set();
function pollPad(){
 const pad=navigator.getGamepads?.()[0],held=new Set();
 if(pad){
   const x=pad.axes[0],y=pad.axes[1];
   const map=['KeyJ','KeyL','KeyK','KeyU','Space','Space',null,null,'KeyT','Enter',null,null,'ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
   for(let i=0;i<map.length;i++)if(map[i]&&pad.buttons[i]?.pressed)held.add(map[i]);
   if(Math.abs(x)>.46)held.add(x>0?'ArrowRight':'ArrowLeft');
   if(Math.abs(y)>.46)held.add(y>0?'ArrowDown':'ArrowUp')
 }
 for(let code of held)if(!padKeys.has(code)){
   audio.unlock();press(code==='Enter'&&screenState==='play'?'Escape':code)
 }
 padKeys=held
}
function input(){
 const held=(...ks)=>ks.some(k=>keys.has(k)||padKeys.has(k)||edges.has(k));
 const fwd=+held('ArrowRight','KeyD')-held('ArrowLeft','KeyA'),side=+held('ArrowUp','KeyW')-held('ArrowDown','KeyS');
 const key=edges.has('KeyU')?'sun':edges.has('KeyK')?fwd>0?'thrust':'drop':edges.has('KeyJ')?'cut':edges.has('KeyL')?'kick':null;
 const evade=['ArrowUp','KeyW','ArrowDown','KeyS'].some(k=>edges.has(k));
 const guard=held('Space');edges.clear();
 return {fwd,side,key,guard,evade:evade&&!key&&!guard}
}
function finish(){
 const {win,reason}=match.outcome;
 change('finish');say(reason);
 if(win>=0)score[win]++;
 finishPos=cam.position.clone();finishTarget=cam.getWorldDirection(V()).multiplyScalar(range).add(cam.position);
 match.fighters.forEach(f=>{
    if(f.id!==win)switchTo(f,win===-1?'salute':'lose',Infinity,7)
 })
}
function tick(){
 clock+=1/60;frames++;
 let fighters=match.fighters;
 switch(screenState){
  case 'title':advance(fighters[0]);break;
  case 'intro':
   for(let f of fighters)if(f.id===0||frames>=77)advance(f);
   if(frames===77)introText(1);
   if(frames===150)el('who').textContent='';
   if(frames===200){fighters.forEach(f=>switchTo(f,'idle'));change('round')}
   break;
  case 'round':
   fighters.forEach(advance);
   if(frames>=48){const held=[...edges];change('play');held.forEach(k=>edges.add(k))}
   break;
  case 'play':{
   if(frames===26)say();
   let stop=match.stop;
   match.step(input());
   if(resetNeeded){initRound();break}
   if(!stop)fighters.forEach((f,i)=>trails[i].step(f,pose(f)));
   if(match.outcome)finish();
   break
  }
  case 'finish':{
   let {win,reason}=match.outcome;
   for(let f of fighters){
    if(frames===53&&f.id===win)switchTo(f,'win',Infinity,18);
    if(frames>42||frames%3===0){
      if(f.id!==win||frames>=53||f.u<f.len)advance(f);
      trails[f.id].step(f,pose(f))
    }
    if(f.id!==win&&win!==-1&&reason==='RING OUT'){
      f.fall=-(Math.max(0,frames-7)**2)*.0014;shift(f,.017,0,Math.atan2(f.x,f.z))
    }
   }
   if(frames===58)say();
   if(frames>=116){
     if(score.includes(2)){change('result');game.rigs[1-win].root.visible=false}
     else {round++;initRound()}
   }
   break
  }
  case 'result':advance(fighters[match.outcome.win]);break
 }
}

// 頭の世界座標から引きと余白を決める。人物を右へ置くときは注視点を左へ寄せる。
function closeup(f,angle,dist,under,pan,y=.04){
 const head=world(f,game.rigs[f.id].po.head),right=V(Math.cos(angle),0,-Math.sin(angle));
 let target=head.clone();target.y-=under;target.addScaledVector(right,-pan*dist*cam.aspect*.612);
 return {target,pos:target.clone().add(V(Math.sin(angle)*dist,y*dist,Math.cos(angle)*dist))}
}
function duelCam(a,b,dt){
 const diff=ang(Math.atan2(a.z-b.z,b.x-a.x)-heading);
 heading+=clamp(diff*(1-Math.exp(-dt*10)),-dt*2.6,dt*2.6);
 const d=distance(a,b),base=4.89+(d-2.2)*.14;
 const lift=Math.max(...[a,b].map(f=>f.act==='drop'?(f.id?1.02:.65)*(1-span(f.u,MOVES[f.id].drop.beat,MOVES[f.id].drop.beat+13)):f.act==='guard'?.28:0));
 const dest=Math.max(base+lift,(d+2.04)/(.597*cam.aspect));
 range=mix(range,dest,1-Math.exp(-dt*(dest>range?9:4.7)));
 const mid=V((a.x+b.x)/2,1.09+clamp(range-base,0,.98)*.246,(a.z+b.z)/2);
 const r=range-punch;
 const pos=mid.clone().add(V(Math.sin(heading)*r,.39+r*.036,Math.cos(heading)*r));
 return {pos,target:mid}
}
function cameraWork(dt){
 const [a,b]=match.fighters;
 let plan;
 if(screenState==='title'){
  const d=1.37+.038*Math.cos(clock*.63);
  plan=closeup(a,-.091+.037*Math.sin(clock*.47),d,.157,.208,.049);
 }else if(screenState==='result'){
  let i=match.outcome.win,f=match.fighters[i];
  plan=closeup(f,f.angle+.51+.08*Math.sin(clock*.61),i?1.72:1.39,i?.18:.15,.191,.08)
 }else if(screenState==='intro'){
  const i=frames<77?0:1,f=i?b:a,u=frames-i*77;
  plan=closeup(f,f.angle+(i?.64:-.64)+(i?-.19:.19)*span(u,0,77),(i?1.38:1.08)-.155*span(u,0,77),.05,i?.116:-.116,.052);
  if(frames>=150){
    const end=duelCam(a,b,dt),t=span(frames,150,200);
    plan.pos.lerp(end.pos,t);plan.target.lerp(end.target,t)
  }
 }else if(screenState==='finish'&&match.outcome.win!==-1){
   let i=match.outcome.win,f=match.fighters[i],t=span(frames,52,112);
   const end=closeup(f,f.angle+.53,i?1.72:1.39,i?.18:.15,.191,.08);
   plan={pos:finishPos.clone().lerp(end.pos,t),target:finishTarget.clone().lerp(end.target,t)}
   if(frames>70)game.rigs[1-i].root.visible=false
 }else plan=duelCam(a,b,dt);
 cam.position.copy(plan.pos);
 if(shake>.0001){
    plan.target.x+=shake*Math.sin(clock*310);plan.target.y+=shake*Math.sin(clock*247);
    shake*=Math.exp(-dt*19);punch*=Math.exp(-dt*8)
 }else punch=shake=0;
 cam.lookAt(plan.target)
}
function warmup(){
 for(const word of ['튕겨냄','반격','CLASH','GUARD','COUNTER','BREAK','2 HIT','3 HIT'])makeGlyph(word);
 for(let n of notices){n.append(document.createElement('canvas'));n.style.opacity='0'}
 // 一度目の弾きでのシェーダー初期化を、タイトルを出す前に済ませる
 fx.start({type:'parry',at:V(0,1,0)});
 const f=actor(0);switchTo(f,'cut');f.u=12;
 for(let i=0;i<5;i++){advance(f);trails[0].step(f,pose(f))}
 cam.position.set(0,1.5,5);cam.lookAt(0,1,0);
 fx.step(.02,cam);game.paint(0,low);
 fx.life=0;fx.halo.visible=fx.spark.visible=false;trails[0].clear()
}
function portraits(){
 // 同じジオメトリから試合用の小さな肖像を一度だけ描く
 for(let i=0;i<2;i++){
  const f=actor(i);f.angle=0;f.act='salute';f.u=90;
  game.rigs.forEach(r=>r.root.visible=r.id===i);game.show(f);
  const q=closeup(f,i?.46:-.49,i?.76:.57,i?-.044:0,0);
  cam.position.copy(q.pos);cam.lookAt(q.target);game.paint(0,low);
  const src=game.renderer.domElement,side=Math.min(src.width,src.height),ctx=interfaces[i].icon.getContext('2d');
  ctx.drawImage(src,(src.width-side)*.5,(src.height-side)*.5,side,side,0,0,164,164)
 }
}
let lastFrozenFrame;
function render(dt){
 // ヒットストップ中は衣装・骨格と影の深度を使い回し、カメラと火花は動かす
 const frozen=screenState==='play'&&match.stop>0;
 const reuse=frozen&&lastFrozenFrame===match.tick&&game.renderer.shadowMap.enabled;
 if(!reuse)match.fighters.forEach(f=>{if(game.rigs[f.id].root.visible)game.show(f)});
 lastFrozenFrame=frozen?match.tick:undefined;
 game.renderer.shadowMap.autoUpdate=!reuse;
 cameraWork(dt);
 fx.step(dt,cam);game.paint(clock,low);
 if(!el('hud').hidden)bars()
}
let previous=0,carry=0;
function loop(ts){
 let dt=previous?Math.min(.25,(ts-previous)/1000):1/60;
 previous=ts;pollPad();
 if(!paused){
   carry+=dt*60;
   while(carry>=1){tick();carry--}
   render(dt)
 }
 requestAnimationFrame(loop)
}
try{
 game=theater(el('field'));cam=game.camera;
 trails=[0,1].map(i=>new Ribbon(game.scene,i));fx=new Impact(game.scene);
 warmup();portraits();bind();setRank(1);title();render(0);show('loading',false);
 requestAnimationFrame(loop)
}catch(error){
 el('loading').textContent='시작할 수 없습니다. WebGL 2와 브라우저 설정을 확인해 주세요.';throw error
}
