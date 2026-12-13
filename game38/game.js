(() => {
'use strict';
const {canvas,c}=Ink;
const {Sky,count,names,seals,part}=Weave;
const key='hoshiori38.v1';
const fresh=()=>({n:0,found:[],cur:null,echo:null,rx:[],called:[],best:[],finish:false});
function load(){
  try{
    const s=JSON.parse(localStorage.getItem(key));
    if(s&&Number.isInteger(s.n)&&s.n>=0&&s.n<12&&Array.isArray(s.found)&&Array.isArray(s.rx)&&Array.isArray(s.best))return {...fresh(),...s};
  }catch{}
  return fresh();
}
const g=window.Game={
  mode:'title',page:'',sky:null,save:load(),mute:false,t:0,age:0,down:false,
  pointer:{x:-1,y:-1},aim:{x:930,y:390},hover:'',buttons:[],first:null,entry:0,
  flash:0,hurt:0,snap:0,toast:null,readOnly:false,fresh:[],slow:0,
  get n(){return this.sky?.n??this.save.n;},
  get found(){return this.save.found.length;},
  get limit(){return count(this.save.finish?11:this.save.n);},
  get playing(){return this.mode==='lab'||this.mode==='fight';},
  get hasEcho(){return this.save.n>0;},
  get freed(){return this.save.finish?4:part(this.save.n);},
  get summon(){return Weave.constellation(this.save.cur,this.save.echo,this.freed);},
  get ready(){return this.save.cur!==null&&this.save.found.includes(this.save.cur)&&this.first===null;},
  get onField(){return this.pointer.y>=102&&this.pointer.y<717&&this.pointer.x>0&&this.pointer.x<1600;},
  get exists(){return this.save.n>0||this.found>0;}
};
function persist(){
  try{localStorage.setItem(key,JSON.stringify(g.save));}
  catch{g.readOnly=true;}
}
try{g.mute=localStorage.getItem(key+'.mute')==='1';}catch{g.readOnly=true;}
Music.mute(g.mute);
function sound(){
  const mode=g.page?'pause':g.mode==='fight'&&g.sky.boss?'boss':g.mode;
  Music.scene(mode,part(g.n));
}
function message(head,sub='',col=Ink.gold,time=2.9){
  g.toast={head,sub,col,time,d:time};
}
function menu(page=''){
  g.down=false;g.buttons=[];g.page=page;g.hover='';
  if(page==='book')g.entry=g.save.cur??0;
  sound();
}
function back(){
  if(g.page==='help'&&g.playing)menu('pause');
  else menu();
}
function setMode(mode){
  g.mode=mode;g.age=0;g.first=null;g.hurt=g.flash=g.slow=g.snap=0;
  g.toast=null;menu();
}
function event(type,v,extra){
  const s=g.save;
  switch(type){
    case 'cast':
      if(!extra)g.flash=1;
      Music.fx('cast',Math.floor(v/6),!extra&&v%7===0);
      if(!s.found.includes(v)){
        s.found.push(v);g.fresh.push(v);persist();Music.fx('discover',v%6);
        message(g.found===36?"모든 술식 완성 · "+names[v]:"새 마법 발견 · "+names[v],
          Weave.notes[v],seals[v%6][1],3.35);
      }break;
    case 'reaction':
      if(!s.rx.includes(v)){
        s.rx.push(v);persist();message("새 공명 발견 · "+Weave.reactions[v],"서로 다른 끝 문양이 반응했어요. 마법서에 기록했습니다.",Ink.mint);
      }
      g.snap=1;Music.fx('boom',v,true);break;
    case 'hit':Music.fx('hit',v);break;
    case 'summon':
      if(!s.called.includes(v)){s.called.push(v);persist();}
      Music.fx('heal');break;
    case 'kill':Music.fx('kill',g.save.cur%6,v.kind==='shell'||v.boss);break;
    case 'hurt':g.hurt=1;Music.fx('hurt');break;
    case 'boss':
      sound();Music.fx('boss');message("별자리를 덮은 그림자","붉은 탄환을 마법으로 지우며 본체를 노리세요.",'#ffadc3',3.4);break;
    case 'win':case 'lose':
      g.down=false;g.slow=type==='win'?1:.42;g.toast=null;
      if(type==='win'){
        const n=g.n;
        s.best[n]=Math.max(s.best[n]||0,g.sky.hp);
        if(n===11)s.finish=true;
        s.n=Math.max(s.n,Math.min(11,n+1));
        if(n===0&&s.echo===null)s.echo=s.cur;
        persist();
      }
      Music.fx(type);break;
  }
}
function lab(n=g.save.n){
  const recap=g.mode==='clear';
  g.fresh=[];g.sky=new Sky(n,true,event);setMode('lab');
  if(recap&&[1,3,6].includes(n))message("새 문양 · "+seals[count(n)-1][0],"아래 문양으로 새 조합을 시험해 보세요.",seals[count(n)-1][1],3.8);
  if(n===1&&g.hasEcho)message("메아리별이 깨어났어요","지금 마법을 복제하면 자동으로 함께 발사해요. 오른쪽 아래 「복제」로 바꿀 수 있어요.",Ink.mint,6);
}
function fight(){
  if(g.mode!=='lose'&&!g.ready){message("먼저 시험 발사","문양 두 개를 고르고 하늘을 클릭하세요.");return;}
  if(g.mode!=='lab')g.fresh=[];
  g.sky=new Sky(g.n,false,event);setMode('fight');Music.fx('start');persist();
}
function choose(id){
  g.first=null;g.save.cur=id;g.toast=null;
  if(g.mode==='lab')g.sky.cool=g.sky.echoCool=g.sky.summonWait=0;
  Music.fx('select',id%6,true);persist();
}
function select(i){
  if(i<0||i>=g.limit)return;
  if(g.first===null){g.first=i;g.toast=null;Music.fx('select',i);}
  else choose(g.first*6+i);
}
function copy(){
  if(!g.hasEcho)return;
  if(!g.ready){message("복제하기 전에 한 번 쏴 보세요.");return;}
  g.save.echo=g.save.cur;Music.fx('bookmark');
  if(g.mode==='lab')g.sky.summonWait=g.sky.echoCool=0;
  message("메아리별 · "+names[g.save.echo],"이번엔 다른 문양을 골라 함께 발사하세요.",Ink.mint,2.2);
  persist();
}
function toggleMute(){
  Music.mute(g.mute=!g.mute);
  try{localStorage.setItem(key+'.mute',g.mute?'1':'0');}catch{g.readOnly=true;}
  if(!g.mute)Music.fx('tap');
}
function action(id){
  const s=g.save;
  if(id==='sound'){toggleMute();return;}
  if(id.startsWith('rune')){select(Number(id.slice(4)));return;}
  if(id.startsWith('spell')){choose(Number(id.slice(5)));menu();return;}
  if(id.startsWith('visit')){lab(Number(id.slice(5)));return;}
  Music.fx('tap');
  switch(id){
    case 'play': if(s.finish)menu('map');else lab(); Music.fx('start');break;
    case 'restart':menu('confirm');break;
    case 'erase':g.save=fresh();persist();lab();break;
    case 'fight':case 'retry':fight();break;
    case 'lab':lab(g.n);break;
    case 'book':menu(g.page==='book'?'':'book');break;
    case 'stars':menu('stars');break;
    case 'pause':menu('pause');break;
    case 'map':menu('map');break;
    case 'help':menu('help');break;
    case 'close':back();break;
    case 'title':g.sky=null;setMode('title');break;
    case 'copy':copy();break;
    case 'flip':if(s.cur!==null)choose(s.cur%6*6+Math.floor(s.cur/6));break;
    case 'cancel':g.first=null;break;
    case 'next':if(g.n===11)setMode('end');else lab(g.n+1);break;
    case 'epilogue':setMode('end');break;
  }
}
function aim(ev){
  const r=canvas.getBoundingClientRect();
  g.pointer.x=(ev.clientX-r.left)*1600/r.width;
  g.pointer.y=(ev.clientY-r.top)*900/r.height;
  if(g.playing&&!g.page&&g.onField){
    g.aim.x=Weave.clamp(g.pointer.x,360,1560);g.aim.y=Weave.clamp(g.pointer.y,140,680);
  }
}
function button(){
  const {x,y}=g.pointer;
  for(let i=g.buttons.length-1;i>=0;i--){
    const b=g.buttons[i];
    if(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)return b.id;
  }
  return '';
}
canvas.addEventListener('pointermove',aim);
canvas.addEventListener('pointerleave',()=>{g.down=false;g.pointer.x=-1;});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',ev=>{
  ev.preventDefault();Music.unlock();aim(ev);
  if(g.slow>0)return;
  if(ev.button===2 && !g.page && g.playing){
    if(g.first!==null)g.first=null;else copy();
    return;
  }
  if(ev.button!==0)return;
  const id=button();
  if(id){action(id);return;}
  if(g.page||!g.playing||!g.onField)return;
  if(g.first!==null||g.save.cur===null){
    message(g.first!==null?"문양을 하나 더 고르세요":"먼저 아래 문양에서 두 개를 고르세요","같은 문양을 두 번 골라도 돼요.",Ink.mint,2);return;
  }
  g.down=true;fire();
});
window.addEventListener('pointerup',()=>{g.down=false;});
window.addEventListener('pointercancel',()=>{g.down=false;});
window.addEventListener('keydown',ev=>{
  if(ev.repeat||ev.ctrlKey||ev.altKey||ev.metaKey)return;
  Music.unlock();const k=ev.key.toLowerCase();
  if(k==='m'){toggleMute();return;}
  if(g.slow)return;
  if(k==='escape'){
    if(g.page)back();
    else if(g.first!==null)g.first=null;
    else if(g.playing)menu('pause');
    return;
  }
  if(k==='b'&&g.playing&&(!g.page||g.page==='book'||g.page==='stars')){action('book');return;}
  if(g.page)return;
  if(k==='enter'){
    if(g.mode==='title')action('play');
    else if(g.mode==='lab'&&g.ready)fight();
    else if(g.mode==='clear')action('next');
    else if(g.mode==='lose')fight();
    else if(g.mode==='end')menu('map');
    return;
  }
  if(!g.playing)return;
  if(k>='1'&&k<='6')select(+k-1);
  if(k==='x')action('flip');
  if(k==='c')copy();
  if(k===' ')menu('pause');
});
window.addEventListener('blur',()=>{
  g.down=false;
  if(!g.page&&g.mode==='fight'&&!g.slow)menu('pause');
});
function fire(){
  g.sky.fire(g.aim,g.save.cur,g.hasEcho?g.save.echo:null,g.found,g.freed);
}
function advance(dt){
  if(g.page)return;
  g.t+=dt;g.age+=dt;
  if(!g.playing)return;
  if(g.slow>0){
    g.hurt=Math.max(0,g.hurt-dt*2);
    g.snap=Math.max(0,g.snap-dt*4);
    g.flash=Math.max(0,g.flash-dt*2);
    g.slow=Math.max(0,g.slow-dt);
    if(!g.slow)setMode(g.sky.hp>0?'clear':'lose');
    return;
  }
  if(g.toast && (g.toast.time-=dt)<=0)g.toast=null;
  g.flash=Math.max(0,g.flash-dt*2.6);
  g.snap=Math.max(0,g.snap-dt*4.2);
  g.hurt=Math.max(0,g.hurt-dt*2);
  if(g.down&&g.onField&&g.first===null&&g.save.cur!==null)fire();
  g.sky.update(dt);
}
let last=0;
function frame(now){
  let dt=last?Math.min((now-last)/1000,.12):0;last=now;
  while(dt>0){advance(Math.min(1/60,dt));dt-=1/60;}
  c.lineJoin=c.lineCap='round';
  g.buttons=[]; Screens.draw();
  const id=button();
  if(id!==g.hover&&id&&!id.startsWith('spell'))Music.fx('hover');
  g.hover=id;
  canvas.style.cursor=id?'pointer':g.playing&&!g.page&&g.onField?'none':'default';
  requestAnimationFrame(frame);
}
// 静的配信で画面定義の取得が遅れても、読み込み完了前に描画しない。
window.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(frame),{once:true});
})();
