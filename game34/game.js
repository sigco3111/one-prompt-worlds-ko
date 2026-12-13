// ゲーム進行。購入前のプレビューは保存状態や実戦には書き込まない。
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const frame=$('frame'),canvas=$('world'),ctx=canvas.getContext('2d',{alpha:false});
  const KEY='last_train_34_v1';
  function load(){
    try{const d=JSON.parse(localStorage.getItem(KEY));if(d?.s?.pairs&&d.s.stage<10)return d;}catch{}
    return null;
  }
  function save(ride=false){
    try{
      const value=JSON.stringify({s:u.s,check:u.check,ride});
      localStorage.setItem(KEY,value);
      u.save=JSON.parse(value);
    }catch{u.save=null;}
  }
  function resize(){
    const r=Math.min(innerWidth/1600,innerHeight/900);
    frame.style.transform='translate(-50%,-50%) scale('+r+')';
    const k=Math.min(1.6,Math.max(1,r*devicePixelRatio));
    canvas.width=Math.round(1600*k);canvas.height=Math.round(900*k);ctx.setTransform(k,0,0,k,0,0);
  }
  addEventListener('resize',resize);resize();
  const u={mode:'title',save:load(),op:null,pred:null,sel:null,b:null,s:null,mute:false,paused:false,speed:1,focus:-1,dialog:'',watch:false};
  try{u.mute=localStorage.getItem(KEY+'mute')==='1';}catch{}
  Sound.mute(u.mute);
  let toastTimer,delay=0,carry=0;
  function toast(str,ms=1800){
    clearTimeout(toastTimer);$('toast').textContent=str;
    toastTimer=setTimeout(()=>$('toast').textContent='',ms);
  }
  function wipe(){
    $('curtain').classList.remove('fade');void $('curtain').offsetWidth;$('curtain').classList.add('fade');
  }
  function music(){
    const boss=u.b?.enemies.some(e=>e.k==='king');
    Sound.scene(u.dialog||u.paused?'pause':u.mode==='ride'&&boss?'boss':u.mode,u.s?.stage||0);
    if(u.dialog||u.paused)Sound.speed(0);
  }
  function refresh(){
    $('tip').innerHTML='';
    if(u.mode==='station'){
      u.pred=u.op?LT.plan(u.s,u.op):null;
      u.sel=UI.movable(u.op)?u.op.pos:u.op?.kind==='up'?u.op.index:null;
      u.cars=LT.lineup(u.pred?.next||u.s);
    }
    UI.display(u);
  }
  function close(){
    u.dialog='';$('modal').innerHTML='';music();
  }
  function modal(key){
    u.dialog=key;$('tip').innerHTML='';UI.dialog(u,key);music();
  }
  function mode(to){
    u.mode=to;u.paused=false;u.op=null;u.focus=-1;u.watch=false;u.dialog='';
    $('modal').innerHTML='';toast('');music();refresh();
  }
  function title(){
    u.save=load();u.b=null;u.s=null;u.speed=1;
    World.reset();mode('title');
  }
  function station(arriving=false){
    u.b=null;World.reset();mode('station');save();wipe();
    if(arriving){
      Sound.play('arrive');
      const healed=LT.num(u.s.hp-u.s.history.at(-1).hp);
      toast("도착 · 금화 +"+u.s.last.income+(healed?" · 내구도 +"+healed:" · 내구도 가득 참"),2200);
    }
  }
  function depart(){
    save(true);delay=0;carry=0;
    u.b=LT.run(u.s,(kind,ev)=>World.emit(kind,ev,u));
    u.b.stage=u.s.stage;
    u.cars=u.b.cars;
    mode('ride');World.launch();
    toast("출발 · 방벽 +"+u.b.spare*5+" · 작동 속도 +"+u.b.spare*3+'%',1850);
  }
  function finish(){
    if(u.b.done==='fail'){
      Sound.play('lose');mode('fail');return;
    }
    LT.arrive(u.s,u.b);u.check=structuredClone(u.s);
    if(u.s.stage===10){
      try{localStorage.removeItem(KEY);}catch{}
      u.save=null;u.cars=LT.lineup(u.s);u.b=null;
      World.reset();mode('end');Sound.play('win');wipe();
    }else station(true);
  }
  function begin(op){
    u.op=op;toast('');Sound.play('select');refresh();
  }
  function act(key){
    const [id,value]=key.split(':'),n=Number(value);
    Sound.unlock();
    if(u.watch){u.watch=false;frame.classList.remove('watch');return;}
    if(['log','help','menu','list','new'].includes(id)){
      Sound.play('tap');modal(id);return;
    }
    if(id==='close'){close();return;}
    if(id==='sound'){
      Sound.mute(u.mute=!u.mute);
      try{localStorage.setItem(KEY+'mute',u.mute?'1':'0');}catch{}
      Sound.play('tap');refresh();return;
    }
    if(id==='title'){Sound.play('tap');title();return;}
    if(id==='start'){
      u.s=LT.start(crypto.getRandomValues(new Uint32Array(1))[0]);
      u.check=structuredClone(u.s);u.speed=1;
      Sound.play('select');station();return;
    }
    if(id==='continue'){
      const {s,check,ride}=structuredClone(u.save);
      u.s=s;u.check=check;
      if(ride)depart();else station();
      return;
    }
    if(id==='retry'&&u.mode==='fail'){
      u.s=structuredClone(u.check);u.s.rescues++;u.s.gold+=3;
      u.check=structuredClone(u.s);Sound.play('select');station();
      toast("구호 물자 · 금화 +3 · 도착 당시 편성으로 돌아왔습니다");return;
    }
    if(id==='watch'){u.watch=true;frame.classList.add('watch');return;}
    if(u.mode==='station'){
      const s=u.s,op=u.op;
      if(id==='depart'){depart();return;}
      if(id==='buy'){begin({kind:id,index:n,pos:s.pairs.length,flip:false});return;}
      if(id==='heal'||id==='reroll'){begin({kind:id});return;}
      if(id==='pair'&&u.dialog)close();
      if(id==='pair'&&!op){begin({kind:'move',index:n,pos:n,flip:false});return;}
      if(id==='cancel'){u.op=null;Sound.play('tap');refresh();return;}
      if(!op)return;
      if(id==='commit'){
        if(!LT.apply(s,op))return;
        const index=u.sel;u.op=null;
        refresh();save(s.heat===10);
        if(index!==null)World.link(index,op.kind==='up');else Sound.play(op.kind==='heal'?'mend':'flip');
        if(s.heat===10){depart();return;}
        toast(({buy:"차량 2량을 연결했습니다",up:"차량 2량의 출력이 높아졌습니다",move:"재편성했습니다",heal:"차체를 수리했습니다",reroll:"상품이 바뀌었습니다"})[op.kind],1250);
        return;
      }
      if(id==='up'){begin({kind:'up',index:op.index});return;}
      if(id==='revert'){begin({kind:'move',index:op.index,pos:op.index,flip:false});return;}
      if(UI.movable(op)){
        if(id==='flip')op.flip=!op.flip;
        else if(id==='prev'||id==='next')op.pos=Math.min((u.cars.length-3)/2,Math.max(0,op.pos+(id==='prev'?-1:1)));
        else if(id==='slot'||id==='pair')op.pos=n;
        else return;
        Sound.play('flip');refresh();
      }
    }else if(u.mode==='ride'){
      if(id==='pause'){u.paused=!u.paused;music();}
      if(id==='speed')u.speed=u.speed===1?2:u.speed===2?3:1;
      if(id==='focus')u.focus=u.focus===n?-1:n;
      if(id==='all')u.focus=-1;
      if(u.paused&&(id==='focus'||id==='all')){World.draw(ctx,u,0);Sound.speed(0);}
      if(id==='auto')u.b.auto=!u.b.auto;
      if(id==='blast'){
        if(u.b.whistle<100){toast("기적을 충전 중입니다. 가득 차면 전 차량이 6초간 가속합니다.",1200);return;}
        if(u.paused){toast("운행을 재개하면 울릴 수 있습니다");return;}
        u.b.blast();
      }
      Sound.play('tap');refresh();
    }
  }
  frame.addEventListener('pointerdown',()=>Sound.unlock());
  frame.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(u.watch)return act('watch');
    if(btn&&!btn.disabled){act(btn.dataset.act);return;}
    if(e.target.hasAttribute('data-back')){close();return;}
    if(u.dialog||u.mode!=='ride')return;
    const r=frame.getBoundingClientRect(),x=(e.clientX-r.left)*1600/r.width,y=(e.clientY-r.top)*900/r.height;
    const enemy=u.b.enemies.find(o=>Math.hypot(x-o.x,y-o.y)<(o.k==='king'?153:63));
    if(enemy){u.b.target=u.b.target===enemy.id?null:enemy.id;Sound.play('select');}
  });
  frame.addEventListener('pointermove',e=>{
    if(u.dialog)return;
    const el=e.target.closest('[data-car],[data-tip]');
    if(el)UI.tip(e,u,el);else $('tip').innerHTML='';
  });
  frame.addEventListener('pointerleave',()=>$('tip').innerHTML='');
  addEventListener('keydown',e=>{
    if(e.repeat)return;
    if(u.watch)return act('watch');
    if(e.key==='Escape'){
      if(u.dialog)close();
      else if(u.op)act('cancel');
      else if(u.mode!=='title')act('menu');
    }else if(!u.dialog&&u.mode==='ride'&&e.code==='Space'){e.preventDefault();act('pause');}
    else if(!u.dialog&&UI.movable(u.op)){
      if(e.key==='ArrowLeft')act('prev');
      if(e.key==='ArrowRight')act('next');
      if(e.code==='KeyR')act('flip');
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&u.mode==='ride'&&!u.paused&&!u.dialog)act('pause');
  });
  let last=performance.now(),gaugeTime=0;
  function tick(now){
    const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
    const frozen=u.paused||u.dialog||u.mode==='fail';
    if(!frozen){
      const play=u.mode==='ride',elapsed=dt*(play?u.speed:1);
      if(play){
        if(u.b.done){
          delay+=dt;
          if(delay>.96){finish();requestAnimationFrame(tick);return;}
        }else{
          carry+=elapsed;
          while(carry>=1/60&&!u.b.done){
            u.b.step(1/60);carry-=1/60;
          }
        }
        gaugeTime+=dt;
        if(gaugeTime>.06){UI.gauges(u);gaugeTime=0;}
      }
      World.draw(ctx,u,elapsed);
    }
    requestAnimationFrame(tick);
  }
  title();requestAnimationFrame(tick);
})();
