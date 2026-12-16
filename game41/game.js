(() => {
'use strict';
const $=id=>document.getElementById(id), canvas=$('space'), ctx=canvas.getContext('2d');
const key='opw41.rv07.', pressed=new Set();
function read(k){try{return Number(localStorage.getItem(key+k))||0}catch{return 0}}
function store(k,n){try{localStorage.setItem(key+k,n)}catch{}}
let best=read('best'),muted=!!read('silent'),mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let book=-1,bookTime=0;
let mode='title',g,t=0,T=0,last=0,stick=null,boost=false,cut=false,paused=false,info=false,upright=false,rank='';
let quality=1,slow=0,frames=0,ratio=1;
Sound.mute(muted);
function ui(){
  $('menu').hidden=mode!=='title'||info;
  $('endmenu').hidden=!['lost','result'].includes(mode);
  $('again').textContent=mode==='result'?'다시 한 번':'재출격';
  $('pause').hidden=!['fight','launch','end'].includes(mode)||paused;
  $('info').hidden=book>=0||!info&&!paused;
  $('hangar').hidden=book<0;
  $('heading').textContent=paused?'일시 정지':'조작 설명';
  $('back').textContent=paused?'전투 재개':'돌아가기';
  $('leave').hidden=!paused;
  $('bar').hidden=info||paused;
  $('audio').classList.toggle('muted',muted);$('audio').setAttribute('aria-pressed',String(!muted));
  $('touch').hidden=mode!=='fight'||paused||!mobile;
  $('turn').hidden=!upright;
  document.body.classList.toggle('mobile',mobile);
}
function clear(){pressed.clear();stick=null;boost=cut=false}
function pause(on){
  if(!['fight','launch','end'].includes(mode))return;
  if(!on&&upright)return;
  paused=on;clear();last=0;
  Sound.pause(on);if(!on)Sound.unlock();
  ui();
}
function resize(keep=false){
  const w=$('screen').clientWidth,h=$('screen').clientHeight;
  let sy=Math.min(w/1280,h/720),sx=Math.min(w/1280,sy*1.11);
  upright=h>w;
  if(upright){
    sx=sy=w/720;
    $('screen').style.setProperty('--turn',Math.max(188,Math.min(375,h/sy*.22))+'px');
  }
  canvas.style.width=upright?'720px':'1280px';canvas.style.height=upright?(h/sy)+'px':'720px';
  $('screen').style.setProperty('--sx',sx);$('screen').style.setProperty('--sy',sy);
  ratio=Math.min(quality?1.5:1,Math.max(.65,sx*devicePixelRatio));
  canvas.width=Math.round((upright?720:1280)*ratio);canvas.height=Math.round((upright?h/sy:720)*ratio);
  if(keep!==true)clear();if(upright)pause(true);ui();
}
function modeTo(m){
  mode=m;t=0;clear();Sound.thrust(0);ui()
}
function title(){
  paused=info=false;g=null;View.reset();Sound.pause(false);Sound.music('off');modeTo('title')
}
function start(){
  if(upright)return;
  Sound.unlock();Sound.pause(false);Sound.music('launch');Sound.fx('boot');modeTo('launch')
}
function enter(again=false){
  if(again)Battle.retry(g);else g=Battle.start();
  modeTo('fight');events()
}
function events(){
  for(const e of g.events){
    if(e.kind==='sound')Sound.fx(e.s,e.n);
    if(e.kind==='scene')Sound.music(e.scene);
    View.handle(e);
    if(e.kind==='down'){modeTo('lost');Sound.music('lost')}
    if(e.kind==='clear'){
      modeTo('end');Sound.music('home');
      let s=g.stat,b=s.score+Math.max(0,20000-240*s.hits-3300*s.deaths)+Math.max(0,Math.round((470-g.elapsed)*28));
      s.score=b;rank=b>=96000&&s.deaths===0?'S':b>=82000?'A':b>=64000?'B':'C';
      if(b>best){best=b;store('best',b)}
    }
  }
  g.events.length=0;
}
function again(){
  if(upright||t<.3)return;
  Sound.unlock();if(mode==='lost')enter(true);else start()
}
function browse(n){book=n;bookTime=0;ui()}
function back(){if(book>=0){browse(-1);return}if(paused)pause(false);else{info=false;ui()}}
function audio(){Sound.unlock();muted=!muted;Sound.mute(muted);store('silent',+muted);if(!muted)Sound.fx('ui');ui()}
for(const [id,fn] of Object.entries({
  go:start,how:()=>{info=true;ui()},back,leave:title,home:title,again,audio,pause:()=>pause(true),
  catalog:()=>browse(0),close:back,prev:()=>browse((book+4)%5),next:()=>browse((book+1)%5)
})){
  $(id).addEventListener('click',e=>{e.currentTarget.blur();fn()})
}
$('boost').onpointerdown=e=>{e.preventDefault();boost=true};
$('slash').onpointerdown=e=>{e.preventDefault();cut=true};
function point(e){
  const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height}
}
canvas.addEventListener('pointerdown',e=>{
  if(mode==='launch'&&!paused){enter();return}
  if(mode!=='fight'||paused)return;
  if(e.pointerType!=='mouse'&&!mobile){mobile=true;ui()}
  let {x,y}=point(e);
  if(x>790&&mobile){cut=true;return}
  if(!stick){stick={id:e.pointerId,x,y,dx:0,dy:0};canvas.setPointerCapture(e.pointerId)}
});
canvas.onpointermove=e=>{
  if(!stick||stick.id!==e.pointerId)return;
  let {x,y}=point(e),dx=x-stick.x,dy=y-stick.y,d=Math.hypot(dx,dy);
  const l=Math.max(64,d);
  stick.dx=dx/l;stick.dy=dy/l;
  if(d>119){stick.x=x-119*dx/d;stick.y=y-119*dy/d}
};
canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>{if(stick?.id===e.pointerId)stick=null};
document.oncontextmenu=e=>e.preventDefault();
document.addEventListener('keydown',e=>{
  const k=e.code;
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(['Enter','Space'].includes(k)&&document.activeElement?.tagName==='BUTTON'&&mode!=='fight')return;
  if(!['Space','KeyZ','KeyX','KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyM','KeyP','Escape','ShiftLeft','ShiftRight','Enter'].includes(k))return;
  e.preventDefault();if(e.repeat)return;
  pressed.add(k);
  if(k==='KeyM'){audio();return}
  if(book>=0&&(k==='ArrowLeft'||k==='ArrowRight')){browse((book+(k==='ArrowLeft'?4:1))%5);return}
  if(k==='Escape'||k==='KeyP'){if(info||paused)back();else pause(true);return}
  if(paused||info){if(k==='Enter')back();return}
  if(upright)return;
  if(k==='Enter'||k==='Space'&&mode==='title'){
    if(mode==='title')start();
    else if(mode==='launch')enter();
    else if(mode==='result'||mode==='lost')again();
  }
  if(mode==='fight'){
    if(k==='Space'||k==='KeyZ')cut=true;
    if(k.startsWith('Shift')||k==='KeyX')boost=true;
  }
});
document.addEventListener('keyup',e=>pressed.delete(e.code));
function hidden(){clear();pause(true);if(document.hidden)Sound.pause(true)}
window.addEventListener('blur',hidden);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hidden();else if(!paused)Sound.pause(false)});
window.addEventListener('resize',resize);
function axis(r,l,d,a){return +(pressed.has(r)||pressed.has(d))-(pressed.has(l)||pressed.has(a))}
function update(dt){
  const before=t;t+=dt;T+=dt;
  if(mode==='launch'){
    if(t>=3.5&&before<3.5)Sound.fx('launch');
    if(t>5)enter();
  }else if(mode==='fight'){
    const a={x:stick?stick.dx:axis('ArrowRight','ArrowLeft','KeyD','KeyA'),y:stick?stick.dy:axis('ArrowDown','ArrowUp','KeyS','KeyW'),cut,boost};
    cut=boost=false;
    View.tick(dt);
    Battle.update(g,dt,a);events();
    if(mode==='fight'){
      const p=g.p;
      Sound.thrust(g.cut||p.dash?.98:Math.min(.64,.12+Math.hypot(p.vx,p.vy)*.0011));
      if(mobile){
        const count=g.targets.length;
        $('touch').classList.toggle('over',g.stage===4||p.x>892&&p.y>453||g.en.some(e=>e.y>449&&e.x>900&&e.x<1280));
        $('slash').classList.toggle('ready',!!count&&!p.cool);
        $('boost').classList.toggle('dim',p.jet>0);
        $('slash').classList.toggle('dim',!count||p.cool>0);
        const label=p.cool>0?p.cool.toFixed(1):'연섬'+(count?'×'+count:'');
        if($('slash').textContent!==label)$('slash').textContent=label;
      }
    }
  }else if(mode==='end'&&t>=12){modeTo('result');Sound.music('result')}
}
function draw(){
  ctx.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);
  if(upright){ctx.setTransform(ratio,0,0,ratio,0,0);View.upright(T,canvas.height/ratio);return}
  if(book>=0){View.catalog(book,bookTime);return}
  if(mode==='title')View.title(T,best);
  if(mode==='launch')View.launch(t,T,quality);
  if(mode==='fight')View.battle(g,T,quality,mobile,stick);
  if(mode==='end')View.ending(t,T,quality);
  if(mode==='lost'||mode==='result')View.result(g,T,mode==='result',best,rank);
}
function loop(now){
  let dt=last?Math.min(.1,(now-last)/1000):0;last=now;
  if(book>=0)bookTime+=dt;
  if(!paused&&!info){
    if(mode==='fight'&&quality){
      frames++;if(dt>.031)slow++;
      if(frames>=105){
        if(slow>45){quality=0;resize(true)}
        frames=slow=0;
      }
    }
    while(dt>.00001){let d=Math.min(1/60,dt);update(d);dt-=d}
  }
  draw();
  requestAnimationFrame(loop)
}
resize();requestAnimationFrame(loop);
})();
