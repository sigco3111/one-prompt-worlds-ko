(()=>{
'use strict';
const W=World,{icon:I,crown}=Art, $=sel=>document.querySelector(sel);
const stage=$('#stage'),ui=$('#ui'),overlay=$('#overlay'),ctx=$('#scene').getContext('2d');
const key='onePrompt.game48.kinTree.v1';
let s=null,view='title',selected=[],pick=null,hover=null,motion=null,walking=false,route=[],page=0,modal='',returnTo='',memoryPage=0,journeyMsg='',mute=false,toastTimer,portraitList=[],sparks=[],lastTime=0,history=[];
let volatileSave=null,shadeVisit=null,ghost=null,floats=[];
const get=id=>W.kid(s,id),ids=()=>view==='scout'?selected:s.run.party;
const b=(act,label,cls='btn',attrs='')=>'<button class="'+cls+'" data-act="'+act+'" '+attrs+'>'+label+'</button>';
const circle=(a,i,label)=>b(a,I(i),'circle','title="'+label+'" aria-label="'+label+'"');
const soundBtn=()=>circle('audio',mute?'silent':'audio',mute?"소리 켜기":"소리 끄기");
const controls=()=>'<div class="topright">'+circle('help','help',"플레이 방법")+soundBtn()+'</div>';
const primary=(a,l,disabled=false,cls='')=>b(a,l+I('next'),'action '+cls,disabled?'disabled':'');
const join=arr=>arr.map(i=>get(i).name).join(" · ");
const tags=k=>k.genes.map(i=>'<span class="tag g'+i+'">'+W.genes[i]+'</span>').join('');
const twist=k=>W.combo(k)?'<span class="tag fusion">'+W.combo(k).name+'</span>':'';
const hr='<div class="hr"></div>';
const num=(n,max)=>'<b>'+n+'</b> / '+max;
function save(){
  s.selected=selected.slice();
  const data=JSON.stringify(s);
  try{localStorage.setItem(key,data);volatileSave=null}
  catch{volatileSave=data;$('#error').textContent="이 브라우저에서는 저장할 수 없습니다. 탭을 닫으면 여행 기록이 사라집니다."}
}
function read(){
  try{
    const data=JSON.parse(volatileSave||localStorage.getItem(key));
    if(data?.v===1&&data.roster.length===6&&Array.isArray(data.road)&&Array.isArray(data.plots))return data;
  }catch{}
  return null;
}
function fit(){
  const ratio=Math.min(innerWidth/1440,innerHeight/810);
  stage.style.transform='translate(-50%,-50%) scale('+ratio+')';
}
window.addEventListener('resize',fit);fit();
function notice(line){
  const el=$('#notice');el.textContent=line;el.className='show';
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.className='',2300);
}
function portrait(k,height=114,pose='idle',kind='kid'){
  let n=portraitList.push({k,height,pose,kind});
  return '<canvas class="portrait" data-art="'+(n-1)+'" width="'+height*2+'" height="'+Math.ceil(height*2.16)+'" style="width:'+height+'px;height:'+height*1.08+'px" aria-hidden="true"></canvas>';
}
function paintPortraits(t,init=false){
  for(const cv of document.querySelectorAll('.portrait')){
    const a=portraitList[+cv.dataset.art];
    if(!a||(!init&&a.kind==='tree'))continue;
    const c=cv.getContext('2d');
    c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,cv.width,cv.height);
    Flora[a.kind](c,a.k,a.height/2,a.height*1.034,a.height,t,a.pose);
  }
}
function burst(x,y,count=24){
  for(let j=0;j<count;j++){
    const a=6.283*j/count,v=60+Math.random()*138;
    sparks.push({x,y,dx:Math.sin(a)*v,dy:Math.cos(a)*v-44,start:performance.now(),r:Math.random()*4+2});
  }
}
function floatAt(p,text,tone){
  const [x,y]=Board.points[p];
  floats=floats.filter(f=>Math.abs(f.x-x)>92||Math.abs(f.y-y)>30);
  floats.push({x,y,text,tone,start:performance.now()});
}
function drawFloats(ms){
  ctx.save();ctx.font='bold 17px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.textAlign='center';ctx.lineWidth=4;ctx.lineJoin='round';
  floats=floats.filter(f=>{
    const a=(ms-f.start)/1100;
    if(a>=1)return false;
    ctx.globalAlpha=Math.min(1,(1-a)*3);ctx.strokeStyle='#153d39';ctx.fillStyle=f.tone;
    const y=Math.max(111,f.y-42-39*Math.sqrt(a));
    ctx.strokeText(f.text,f.x,y);ctx.fillText(f.text,f.x,y);return true;
  });
  ctx.restore();
}
function frame(ms){
  requestAnimationFrame(frame);
  if(ms-lastTime<31)return;
  lastTime=ms;
  const t=ms/1000;
  ctx.save();
  if(['walk','song','root','scout','awakening'].includes(view)){
    Board.draw(ctx,t,s,{reading:view==='scout',ending:view==='awakening',ids:ids(),hover,motion});
    drawFloats(ms);
  }else if(view==='title'||view==='intro'||view==='ending'){
    Land.draw(ctx,view==='ending'?'end':'title',t,s?.trees.length||0);
    const actors=view==='ending'?W.members(s):W.members(s,[1,2,3]);
    const positions=[[869,733,200],[716,708,161],[1022,711,164]];
    [1,2,0].forEach(i=>{
      if(!actors[i])return;
      const [x,y,h]=positions[i];
      ctx.save();ctx.translate(x,y);if(i!==2)ctx.scale(-1,1);
      Flora.kid(ctx,actors[i],0,0,h,t,view==='ending'?'happy':'back');ctx.restore();
    });
  }else{
    Land.draw(ctx,'hill',t,s.trees.length);
    if(view==='plant'||view==='grove')drawGrove(t);
  }
  sparks=sparks.filter(e=>{
    const d=(ms-e.start)/1000;
    if(d>.89)return false;
    ctx.globalAlpha=1-d/.89;ctx.fillStyle=e.r>4?'#ffdd55':'#ffffde';
    const x=e.x+e.dx*d,y=e.y+e.dy*d+105*d*d;
    ctx.beginPath();ctx.moveTo(x,y-e.r*2);ctx.lineTo(x+e.r,y);ctx.lineTo(x,y+e.r*2);ctx.lineTo(x-e.r,y);ctx.fill();
    return true;
  });
  ctx.restore();
  if(ms%132<36)paintPortraits(t);
}
function header(title){
  const n=s.tuned.length;
  return '<header><div class="brand"><span class="round">'+I('tree',32)+'</span>'+title+"<b>제"+s.trip+"차 여행</b></div>"+
    "<span class=\"stat\" title=\"빗소리를 여섯 가지 이상 언덕에 전하세요\">"+I('song')+"빗소리 "+(n>W.goal?n+"가지 "+I('tick',18):num(n,W.goal))+'</span>'+
    "<span class=\"stat\" title=\"물방울 4개를 가져올 때마다 물통 용량 +1 (최대 16)\">"+I('drop')+"언덕에 모은 물방울 <b>"+s.bank+'</b></span>'+
    '<span class="stat">'+I('tree')+"언덕의 나무 <b>"+s.trees.length+'</b></span>'+
    '<nav>'+b('book',I('book',22)+"일족의 기록")+circle('help','help',"플레이 방법")+soundBtn()+circle('menu','menu',"메뉴")+'</nav></header>';
}
function title(){
  const has=read();
  return controls()+'<section class="logo">'+crown+"<h1>가계수</h1><div class=\"sub\">네 그늘에서 다시 만나</div>"+
    "<p>여행에서 돌아온 아이는 나무가 되고,<br>열매에서는 그 모습을 이은 아이가 태어난다.</p>"+
    (has?primary('resume',"이어 하기")+b('new',"처음부터",'secondary btn'):primary('new',"시작하기"))+'</section>';
}
function intro(){
  return controls()+'<section class="intro paper">'+crown+"<h2>비를 잊은 언덕</h2>"+
    "<p>마지막 비는 할머니가 아직<br>걸어 다니던 시절에 내렸다.<br>이제 할머니는 언덕에서 가장 큰 나무다.</p>"+
    "<p>새싹 일족의 우두머리인 당신은<br>새싹 아이들을 셋씩 황야로 보낸다.</p>"+
    "<p>유적에 잠든 <b class=\"ochre\">여섯 가지 빗소리</b>를 언덕에 가져오자.<br>후손들과 함께 동쪽 샘에 비를 부르자.</p>"+
    primary('team',"새싹 아이들 만나기")+'</section>';
}
function card(k){
  const on=selected.includes(k.id),power=k.genes.map(g=>W.powers[g]).join(" · ");
  return b('choose:'+k.id,'<div class="sky" style="--tint:'+Flora.colors[k.genes[0]]+'5a">'+portrait(k,127,on?'happy':'idle')+'</div>'+
    '<span class="born">'+(s.born.includes(k.id)?"새싹 · ":'')+k.gen+"세대</span><span class=\"check\">"+I(on?'tick':'plus',21)+'</span>'+
    '<h3>'+k.name+'</h3>'+tags(k)+twist(k)+'<div class="powers">'+power+'</div>',
    'card paper'+(on?' chosen':''),'data-kid="'+k.id+'" aria-pressed="'+on+'"');
}
function clue(){
  if(s.tuned.length>=6)return "두 가지 특징을 이어받은 아이를 동쪽 샘으로 데려가세요.";
  const left=W.ruins.filter(r=>s.seen.includes(r.p)&&!s.tuned.includes(r.p));
  if(!left.length)return "안개 속 금빛이 유적의 표지입니다. 새로운 길을 열어 보세요.";
  return left.slice(0,2).map(r=>'<b class="goldtext">'+r.name+"</b> · "+(r.need.length?r.need.map(i=>W.genes[i]).join(" · "):"누구나 노래할 수 있음")).join('<br>');
}
function team(){
  return header("고향 언덕")+"<section class=\"team\"><div class=\"heading paper line\"><h2>여행에 나설 세 아이를 고르세요</h2><span>탐험대 "+num(selected.length,3)+'</span></div>'+
    '<div class="deck">'+W.members(s,s.roster).map(card).join('')+'</div></section>'+
    "<section class=\"dark panel\"><div class=\"line\"><h2>여행 준비</h2><span>"+I('drop')+" 물통 "+W.capacity(s)+'</span></div>'+
    '<div class="order">'+[0,1,2].map(i=>{const k=get(selected[i]);return k?b('choose:'+k.id,portrait(k,68)+'<small>'+k.name+'</small>','slot filled',"title=\"탐험대에서 빼기\""):'<span class="slot">'+(i+1)+'</span>'}).join('')+'</div>'+
    '<p>'+(s.tuned.length>=6?"빗소리 여섯 가지를 모두 모았습니다.":"유적에서 빗소리를 듣고 언덕으로 돌아오세요.<br>동료의 능력에 따라 갈 수 있는 길이 달라져요.")+'</p>'+
    '<div class="hint" style="margin-top:12px">'+clue()+'</div>'+
    '<div id="bio">'+(selected.length?bio(get(selected.at(-1))):"새싹 아이에게 커서를 올리면 가족 이야기와 한마디를 읽을 수 있습니다.")+'</div>'+
    '<div class="actions">'+b('scout',I('map')+" 황야 지도 보기",'btn flat')+primary('depart',"황야로 출발",selected.length!==3,'gold wide')+'</div></section>';
}
function bio(k){
  const f=W.combo(k);
  return '<b>'+k.name+"</b> 「"+W.sayings[k.voice]+"」<br>"+(k.parents.length?"부모 나무: "+join(k.parents):"언덕의 오래된 씨앗에서 태어난 아이")+(f?'<br><b>'+f.name+"</b> · "+f.effect:'');
}
function render(){
  portraitList=[];hover=null;
  Music.scene(view);
  if(!['walk','song','root','scout'].includes(view))motion=null;
  const parts={title,intro,team,scout:mapView,walk:mapView,root:mapView,song:mapView,plant:grove,grove,birth,awakening,ending};
  ui.innerHTML=parts[view]();
  if(['walk','song','root','scout'].includes(view))Board.stamp(s,ids());
  if(view==='awakening')Board.stamp(s,[],true);
  paintPortraits(performance.now()/1000,true);
  if(view==='song'||view==='root')show(view);
}
function go(next){view=next;modal='';overlay.innerHTML='';floats=[];ghost=null;shadeVisit=null;$('#notice').className='';render()}
function enter(){
  selected=s.phase==='team'?(s.selected||[]):[];pick=s.run?.party[0];history=[];journeyMsg='';
  if(s.phase==='plant')setupPlant();
  go(s.phase);
}
// 荒野では、マスに触れた時点で費用と行き先を同時に見せる。
function terrain(p){
  const c=W.map[p],r=s.run,party=ids(),field=view!=='scout',visited=s.road.includes(p);
  if(!s.seen.includes(p))return [c.ruin?"먼 유적":p===W.spring?"말라버린 샘":"안개 너머",c.ruin?"금빛으로 빛나는 곳에서 희미한 소리가 들립니다.":p===W.spring?"빗소리 여섯 가지를 언덕에 전한 뒤, 특징을 두 가지 이어받은 아이와 오세요.":"가까이 걸어가면 안개 아래 지형이 보입니다."];
  let note=[];
  const g=W.gate(s,p,party),shade=s.wild.filter(t=>t.p===p),restore=field?W.refill(s,p):0;
  if(shade.length)note.push(join(shade.slice(0,3).map(t=>t.id))+(shade.length>3?" 일행":'')+"의 나무 그늘");
  if(g)note.push(g);
  else if(typeof c.kind==='number'&&!visited)note.push(W.has(s,c.kind,party).name+"의 "+W.genes[c.kind]+" 특성으로 길을 열 수 있습니다.");
  else if(c.kind==='arch'&&!visited)note.push("꽃 조합으로 문을 열 수 있습니다.");
  else if(c.kind==='ruin'){
    const need=W.need(s,p,party);
    note.push(s.tuned.includes(p)?"빗소리 비석에 언덕으로 가져온 빗소리가 울립니다.":r?.song!=null?"빗소리는 여행마다 한 가지":need.length?need.join(" · ")+" 특성이 있으면 노래할 수 있음":"빗소리를 들을 수 있습니다.");
  }else if(p===W.home)note.push("돌아온 아이는 언덕의 나무가 됩니다.");
  else if(p===W.spring)note.push(W.ready(s,party)||"비를 부를 준비가 되었습니다.");
  else if(c.drop&&!s.looted.includes(p)&&!r?.found.includes(p))note.push("물방울 +1. 언덕으로 가져가세요.");
  else if(c.kind==='well'&&!field)note.push("여행 중 한 번, 물 +3");
  else if(visited&&c.kind!=='well')note.push("전에 걸었던 길");
  else if(c.kind==='plain')note.push("시야가 트인 초원");
  if(restore)note.push("물 +"+restore);
  if(r?.used.includes(p)&&!restore&&(shade.length||c.kind==='well'||s.tuned.includes(p)))note.push("이미 쉰 곳");
  return [W.tileName(p),note.join(" · ")];
}
function hint(p){
  let a,d,cost='',cls='';
  if(p===null){
    a=view==='scout'?"여행 미리보기":"이동 방법";
    d=view==='scout'?"지형에 커서를 올려 필요한 능력을 살펴보세요.":"빛나는 옆 칸을 클릭하세요. 걸었던 길은 먼 곳을 눌러 한 번에 이동할 수 있습니다.";
  }else{
    [a,d]=terrain(p);
    if(view!=='scout'){
      const r=s.run,path=W.path(s,r.p,p);
      if(path.length){
        const f=W.predict(s,path),dry=f.stopped<path.length||(!f.water&&p!==W.home);
        const back=W.path(s,p,W.home);
        const homeward={...s,run:{...r,water:f.water,used:r.used.concat(path)}};
        const danger=W.predict(homeward,back).stopped<back.length;
        cls=dry||danger?'warn':'';
        cost=path.length+"걸음 · "+(dry?"물 부족 주의":"남은 물 "+f.water);
        if(p===W.spring&&!W.ready(s))cost=path.length+"걸음 · 비를 부를 수 있음";
        else if(p!==W.home&&!dry)cost+="<br><small>여기서 언덕까지 "+back.length+"걸음"+(danger?" · 보충 필요":'')+'</small>';
      }else cost=p===r.p?"현재 위치":!s.seen.includes(p)?"미탐험":W.gate(s,p)?"지나갈 수 없음":"가까운 칸부터 이동하세요.";
    }
  }
  return '<div><h3>'+a+'</h3><span>'+d+'</span></div><b class="'+cls+'">'+cost+'</b>';
}
function mapView(){
  const r=s.run,read=view==='scout';
  const map='<section id="map">'+W.map.map(c=>{
    const [x,y]=Board.points[c.p];
    const name=s.seen.includes(c.p)?W.tileName(c.p):"안개";
    return '<button class="hex" data-p="'+c.p+'" aria-label="'+name+'" style="left:'+(x-33)+'px;top:'+(y-38)+'px"></button>';
  }).join('')+'</section><div id="forecast" class="paper line">'+hint(null)+'</div>';
  const heading=header(read?"여행 미리보기":"황야 지도");
  if(read)return heading+map+"<section class=\"dark panel narrow\"><h2>유적을 찾아보세요</h2><p>안개 속 금빛은 빗소리가 잠든 유적입니다.<br>원하는 빗소리 여섯 가지를 언덕에 전하세요.</p>"+hr+
    "<h3>선택한 동료의 능력</h3><p>"+(selected.map(id=>tags(get(id))).join(' ')||"아직 아무도 고르지 않았습니다.")+'</p>'+
    '<div class="hint">'+clue()+'</div>'+hr+"<p>현재 동료로 지날 수 있는 장애물은 초록색, 다른 능력이 필요한 곳은 빨간색으로 표시됩니다.</p><div class=\"actions\">"+b('team',I('back')+" 탐험대 선택으로 돌아가기",'action gold')+'</div></section>';
  const homePath=W.path(s,r.p,W.home),back=W.predict(s,homePath);
  const risk=back.stopped<homePath.length,song=r.song!==null;
  const msg=journeyMsg||(s.tuned.length>=6?W.ready(s)||"드디어 동쪽 샘으로. 지금껏 전해 온 빗소리를 울리자.":!r.steps?"빛나는 옆 칸으로 움직이세요. 금빛 유적에 빗소리가 잠들어 있습니다.":song?"빗소리는 한 여행에 한 가지. 무사히 언덕으로 가져가세요.":"안개 속 빛을 따라 유적에서 빗소리를 들으세요.");
  const backLine=!r.steps?"출발 전에는 탐험대 선택으로 돌아갈 수 있습니다.":risk?"걸었던 길은 "+homePath.length+"걸음 · 도중에 물이 떨어짐<br><small>지름길이나 물을 보충할 곳을 찾아보세요.</small>":"걸었던 길로 "+homePath.length+"걸음 · 돌아갈 때 남는 물 "+back.water;
  const rest=shadeVisit&&get(shadeVisit.id);
  const text=rest?b('person:'+rest.id,portrait(rest,76,'idle','tree')+
    "<span><small>제"+shadeVisit.trip+"차 여행의 어린 나무</small><br><b class=\"goldtext\">"+rest.name+"의 나무 그늘에서 물 +"+shadeVisit.heal+"</b><br><small>추억 읽기 "+I('next',17)+'</small></span>','remember'):msg;
  return heading+map+"<aside class=\"dark panel narrow travel\"><div class=\"line\"><h2>물통</h2><span class=\"water "+(risk?'goldtext':'')+'">'+num(r.water,r.max)+'</span></div>'+
    '<div class="gauge">'+Array.from({length:r.max},(_,i)=>'<i class="'+(i<r.water?'wet':'')+'"></i>').join('')+'</div>'+
    "<div class=\"line\"><small>한 걸음마다 물 −1</small><small>샘에서 보충</small></div>"+
    '<div class="travelers">'+W.members(s).map(k=>b('person:'+k.id,portrait(k,76)+'<b>'+k.name+'</b><small>'+k.genes.map(i=>W.genes[i]).join(" · ")+'</small>','traveler')).join('')+'</div>'+
    '<div class="line haul"><span>'+I('drop',23)+" 물방울 <b>"+r.bag+'</b></span><span class="goldtext">'+I('song',22)+' '+(song?W.map[r.song].ruin.song:"아직 비어 있음")+'</span></div>'+
    '<div class="hint" id="journey">'+text+'</div>'+
    '<div class="actions"><div class="center '+(risk?'danger':'')+'">'+backLine+'</div>'+
    (r.steps?b('home',I('home')+" 언덕으로 돌아가기",'action gold'):b('change',I('back')+" 탐험대 선택으로 돌아가기",'btn flat'))+'</div></aside>';
}
function startWalk(p,force=false){
  if(walking||s.phase!=='walk')return;
  const r=s.run;
  if(p===r.p&&W.map[p].ruin&&r.song===null&&!s.tuned.includes(p)&&!W.need(s,p).length){
    s.phase='song';save();go('song');return;
  }
  const path=W.path(s,r.p,p);
  if(!path.length){notice(p===r.p?"현재 위치입니다.":s.seen.includes(p)&&W.gate(s,p)||"빛나는 옆 칸부터 이동하세요.");return}
  const f=W.predict(s,path);
  if(!force&&(f.stopped<path.length||(!f.water&&p!==W.home&&(p!==W.spring||W.ready(s))))) {
    show('risk',p);return;
  }
  walking=true;route=path;shadeVisit=null;walkOne();
}
function walkOne(){
  const r=s.run,from=r.p,p=route.shift(),result=W.step(s,p);
  if(!result){walking=false;return}
  const len=route.length?93:192;
  motion={from,at:performance.now(),len};
  if(result.pick||result.heal||result.guide)burst(...Board.points[p],18);
  if(result.shade)shadeVisit={...result.shade,heal:result.heal};
  if(result.heal)floatAt(p,"물 +"+result.heal,'#9bffff');
  else if(result.pick)floatAt(p,"물방울 +1",'#fff3a7');
  else if(result.guide)floatAt(p,"길이 열렸다!",'#fff9ba');
  Music.sound(result.guide?'gate':result.pick?'drop':result.heal?'heal':'step');
  if(result.notes.length)journeyMsg=result.notes.join(" · ");
  else if(!route.length){
    if(!W.ready(s))journeyMsg="동쪽 샘으로. 지금까지 전해 온 빗소리를 울리자.";
    else if(r.song!==null)journeyMsg="빗소리를 얻었다. 언덕에서 기다리는 동료들에게 전하자.";
    else if(result.isNew&&r.steps%4===0){
      const k=W.members(s)[r.steps%r.party.length];journeyMsg=k.name+"「"+W.sayings[k.voice]+"」";
    }else journeyMsg="금빛은 유적이에요. 물방울 4개를 언덕에 가져올 때마다 물통 용량이 1 늘어요.";
  }
  save();
  if(s.phase==='walk'){
    render();
    if(!route.length){walking=false;return}
    setTimeout(walkOne,len);
  }else{
    route=[];
    Board.stamp(s,r.party);
    setTimeout(()=>{
      walking=false;
      if(s.phase==='plant'){setupPlant();Music.sound('land')}
      if(s.phase==='song')Music.sound('song',p);
      if(s.phase==='root')Music.sound('root');
      if(s.phase==='ending'){Music.sound('finish');go('awakening');Music.finale(s.tuned);return}
      go(s.phase);
    },len+60);
  }
}
const plotPos=slot=>[92+slot%7*132+Math.floor(slot/7)%2*34,290+Math.floor(slot%35/7)*109];
function setupPlant(){
  history=[];page=W.page(s);
  pick=s.run.party.find(i=>!s.plots.some(t=>t.id===i))??s.run.party.at(-1);
}
function drawGrove(t){
  const all=(view==='plant'?[...s.trees,...s.plots]:s.trees).filter(a=>Math.floor(a.slot/35)===page).sort((a,b)=>a.slot-b.slot);
  if(ghost!==null&&!modal&&pick&&view==='plant'&&!all.some(a=>a.slot===ghost)){
    const [x,y]=plotPos(ghost);
    ctx.save();ctx.globalAlpha=.63;
    Flora.tree(ctx,get(pick),x,y+10,100,t);
    ctx.lineWidth=4;ctx.strokeStyle='#fff6a4';ctx.setLineDash([6,5]);
    for(const a of all)if(a.id!==pick&&W.near(a.slot,ghost)){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...plotPos(a.slot));ctx.stroke();
    }
    ctx.restore();
  }
  for(const a of view==='plant'?s.plots:[]){
    const partner=W.matches(s,a)[a.choice];
    if(!partner)continue;
    const other=all.find(v=>v.id===partner.id);
    if(!other)continue;
    const [x,y]=plotPos(a.slot),[xx,yy]=plotPos(other.slot);
    ctx.save();ctx.lineWidth=6;ctx.strokeStyle='#fff9b0';ctx.shadowColor='#fb7121';ctx.shadowBlur=7;
    ctx.setLineDash([7,4]);ctx.lineDashOffset=t*-10;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();ctx.restore();
  }
  for(const a of all){
    const [x,y]=plotPos(a.slot);
    Flora.tree(ctx,get(a.id),x,y+11,view==='plant'&&pick===a.id?105:94,t);
  }
}
function plantRow(id){
  const a=get(id),t=s.plots.find(o=>o.id===id),options=t?W.matches(s,t):[];
  let desc="빈자리에 심으세요.",image=a,trait=tags(a);
  if(t){
    image={...a,...W.preview(s,id)};
    desc=options.length?get(options[t.choice].id).name+"와 함께 열매 맺기":"홀로 열매 맺기";
    trait=tags(image)+twist(image)+(W.combo(image)?'<small class="ability">'+W.combo(image).effect+'</small>':'');
  }
  return '<div class="plantRow '+(pick===id?'sel':'')+'">'+b('select:'+id,portrait(image,71)+'<div><strong>'+a.name+(t?"의 아이":'')+'</strong><small>'+desc+'</small>'+trait+'</div>','')+
    (options.length>1?b('pair:'+id,I('swap',21),'circle',"aria-label=\"이어받을 특징 바꾸기\" title=\"특징을 물려줄 나무나 특징 바꾸기\""):'')+'</div>';
}
function grove(){
  const planting=view==='plant',r=s.run,all=planting?[...s.trees,...s.plots]:s.trees,log=s.logs.at(-1),lost=planting&&!r.party.length;
  let head='',side='',buttons='';
  const last=Math.floor((s.trees.at(-1)?.slot||0)/35);
  if(planting){
    const gain=W.capacity(s)-r.max;
    head='<h2>'+(lost?"황야에 뿌리를 내렸다":"어서 와, 새싹 아이들아")+'</h2><p>'+
      (lost?"세 아이의 나무는 다음 여행의 이정표가 됩니다.":(log.song!==null?"「"+W.map[log.song].ruin.song+"」을 전했다 · ":'')+"물방울 +"+r.bag+" · "+(gain?"물통 용량 +"+gain:r.max===16?"물통 용량 최대":"다음 용량까지 물방울 "+(4-s.bank%4)+"개"))+'<br>'+
      (s.wild.filter(o=>o.trip===s.trip).map(o=>get(o.id).name).join(" · ")?(s.wild.filter(o=>o.trip===s.trip).map(o=>get(o.id).name).join(" · ")+" 일행은 황야에서 나무가 되었다."):r.steps+"걸음의 여행을 마쳤다.")+'</p>';
    const done=s.plots.length===r.party.length;
    side=lost?"<h2>다음 봄으로</h2><p>빗소리와 물방울은 황야에 남았다.<br>그래도 열어 둔 길은 사라지지 않는다.</p>"+hr+"<p>언덕에 잠든 씨앗이 빈자리를 채웁니다.</p><div class=\"order\">"+W.members(s,r.start).map(k=>portrait(k,101,'idle','tree')).join('')+'</div><div class="actions">'+primary('bloom',"잠든 씨앗 깨우기",false,'gold')+'</div>':
      "<div class=\"line\"><h2>나무를 심으세요</h2><span>"+num(s.plots.length,r.party.length)+"</span></div><p>아이를 골라 언덕의 빈 곳을 클릭하세요.<br>위아래와 양옆 나무의 특징을 이어받습니다.</p>"+
      '<div class="plantList">'+r.party.map(plantRow).join('')+'</div>'+
      '<p>'+(done?(s.plots.some(t=>W.matches(s,t).length>1)?I('swap',20)+" 아이콘으로 이웃에게서 이어받을 특징을 고를 수 있어요.<br>":'')+"아이의 모습을 보며 다시 심을 수 있습니다.":"부모의 첫 특징은 반드시 이어받습니다. 밝은 빈자리에는 이웃 나무가 있습니다.")+'</p>'+
      '<div class="actions"><div class="row">'+b('undo',I('back',18)+" 한 단계 되돌리기",'btn flat',history.length?'':'disabled')+b('auto',I('leaf',19)+" 자동으로 심기",'btn flat',done?'disabled':'')+'</div>'+primary('bloom',"봄 맞이하기",!done,'gold')+'</div>';
  }else{
    head="<h2>일족의 숲</h2><p>나무를 고르면 여행의 추억을 읽을 수 있습니다."+(last?" · 구역 "+(page+1)+' / '+(last+1):'')+'</p>';
    const active=get(pick);
    side=(active?details(active):"<h2>시작의 언덕</h2><p>여행을 마친 아이는 이곳에 뿌리를 내립니다.</p>")+
      '<div class="actions">'+(last?'<div class="row">'+b('prevGrove',"이전 구역",'btn flat',page?'':'disabled')+b('nextGrove',"다음 구역",'btn flat',page===last?'disabled':'')+'</div>':'')+b('leaveGrove',I('back')+" 돌아가기",'btn flat')+'</div>';
  }
  for(let i=page*35;i<(page+1)*35;i++){
    const tree=all.find(o=>o.slot===i),[x,y]=plotPos(i);
    if(tree){
      const a=get(tree.id);
      buttons+=b(s.plots.includes(tree)?'select:'+a.id:planting?'person:'+a.id:'tree:'+a.id,'<span>'+a.name+'</span>','plot'+(pick===a.id?' mark':''),'style="left:'+(x-57)+'px;top:'+(y-44)+'px"');
    }else if(planting&&!lost)buttons+=b('put:'+i,I('plus',26),'plot empty'+(all.some(t=>W.near(t.slot,i))?' near':''),"aria-label=\"빈터 "+(i+1)+'" style="left:'+(x-47)+'px;top:'+(y-27)+'px"');
  }
  return header(planting?"귀환과 식목":"고향 언덕")+'<div class="groveHead paper line">'+head+'</div>'+buttons+'<aside class="dark panel plant">'+side+'</aside>';
}
function put(slot,auto=false){
  if(!pick)return;
  const prev=JSON.stringify(s.plots);
  if(W.place(s,pick,slot)){
    if(!auto)history.push(prev);
    pick=s.run.party.find(id=>!s.plots.some(t=>t.id===id))||pick;
    burst(...plotPos(slot));
    if(!auto){Music.sound('plant');save();render()}
  }
}
function autoPlant(){
  history.push(JSON.stringify(s.plots));
  for(const i of s.run.party){
    if(s.plots.some(t=>t.id===i))continue;
    pick=i;
    const trees=[...s.trees,...s.plots];
    const choices=[];
    for(let slot=page*35;slot<(page+1)*35;slot++){
      if(trees.some(t=>t.slot===slot))continue;
      const near=trees.filter(t=>W.near(t.slot,slot));
      const [x,y]=plotPos(slot);
      choices.push({slot,score:near.length*600-Math.abs(x-500)-Math.abs(y-490)});
    }
    put(choices.sort((a,b)=>b.score-a.score)[0].slot,true);
  }
  Music.sound('plant');save();render();
}
function birth(){
  return header("새싹이 돋는 봄")+"<section class=\"birth\"><h2>새 생명이 싹을 틔웠다</h2><p>부모 나무를 클릭하면 그 아이의 여행을 돌아볼 수 있습니다.</p><div class=\"birthCards\">"+
    W.members(s,s.born).map((k,n)=>'<div class="paper baby" style="animation-delay:'+(.12*n)+'s"><div class="parents row">'+
      (k.parents.length?k.parents.map(i=>b('person:'+i,portrait(get(i),59,'idle','tree')+get(i).name,'')).join(I('plus',16)):I('leaf',32)+" 언덕에 잠들어 있던 씨앗")+'</div>'+
      '<span class="sparkle">'+I('star',27)+'</span>'+portrait(k,150,'happy')+'<h2>'+k.name+'</h2>'+tags(k)+twist(k)+
      '<p>'+k.genes.map(i=>W.powers[i]).join(" · ")+'<br><span class="ochre">'+(W.combo(k)?.effect||"제"+k.gen+"세대")+'</span></p>'+
      "<div class=\"words\">「"+W.sayings[k.voice]+"」</div></div>").join('')+'</div>'+primary('next',"다음 여행 계획하기")+'</section>';
}
function awakening(){
  return '<section class="awake dark"><div class="row">'+W.members(s).map(k=>portrait(k,90,'happy')).join('')+"</div><h2>비가 내린다.</h2><p>"+join(s.run.party)+"가<br>언덕에서 기억해 둔 빗소리를 노래한다.<br>황야의 모든 뿌리가 화답한다.</p>"+hr+'<div class="choir">'+s.tuned.map(p=>'<span>'+I('song',17)+' '+W.map[p].ruin.song+'</span>').join('')+'</div>'+primary('ending',"비를 따라",false,'gold')+'</section>';
}
function ending(){
  const ancestor=get(s.trees[0]?.id),wild=get(s.wild[0]?.id);
  return controls()+'<section class="epilogue paper">'+crown+"<h2>네 그늘에서 다시 만나</h2>"+
    "<p>비는 우리가 걸었던 길을 따라 언덕까지 돌아왔다.<br>"+(wild?"황야의 "+wild.name+"의 가지를 천천히 흔들고,":"풀숲 사이 작은 발자국을 채우고,")+"<br>첫 봄에 심은 "+(ancestor?.name||"친구들")+"의 잎을 울렸다.</p>"+
    "<p>「있잖아, 들려? 돌아왔구나, 하고 인사하네.」<br>이번에는 어느 나무 아래에서 태어날까?</p>"+hr+
    '<h3>'+s.trip+"번의 여행 · "+s.trees.length+"그루의 가계수</h3><p>황야의 어린 나무 "+s.wild.length+"그루 · 빗소리 "+s.tuned.length+"가지</p>"+
    '<div class="row">'+b('book',I('book')+"일족의 기록")+b('title',"타이틀로",'btn')+'</div></section>';
}
function details(k){
  const family=k.parents.map(i=>b('person:'+i,get(i).name,'btn')).join(' ');
  const a=s.trees.find(t=>t.id===k.id)||s.wild.find(t=>t.id===k.id);
  return '<div class="treeInfo"><div class="row">'+portrait(k,106)+(a?portrait(k,128,'idle','tree'):'')+'</div>'+
    '<h2>'+k.name+"</h2><small>제"+k.gen+"세대"+(a?" · 제"+a.trip+"차 여행":'')+'</small><p>'+tags(k)+twist(k)+'</p>'+
    '<p>'+k.genes.map(g=>W.powers[g]).join(" · ")+'<br>'+(W.combo(k)?.effect||'')+'</p>'+
    "<p class=\"serif\">「"+W.sayings[k.voice]+"」</p><p>"+(k.memory||'')+(k.rest||'')+'</p>'+
    (family?"<div class=\"row\">부모 나무: "+family+'</div>':"언덕의 오래된 씨앗에서 태어난 아이")+'</div>';
}
function book(){
  const logs=s.logs.slice().reverse(),part=logs.slice(memoryPage*4,memoryPage*4+4);
  return "<h2>일족의 기록</h2><div class=\"row\">"+b('grove',I('tree')+"언덕 바라보기")+b('songs',I('song')+"빗소리의 기억")+'</div>'+
    "<h3>여행 일기</h3><div class=\"history\">"+(part.map(l=>"<article><b>제"+l.trip+"차 여행</b><div>"+l.steps+"걸음 · 물방울 "+l.bag+"개<br>"+(l.song!==null?W.map[l.song].ruin.song:"귀환 "+l.back.length+"명")+'</div>'+
    l.ids.map(i=>b('person:'+i,(l.back.includes(i)?'':I('tree',17))+get(i).name,'btn','title="'+(l.back.includes(i)?"귀환":"황야의 나무")+'"')).join('')+'</article>').join('')||"첫 여행을 마치면 이곳에 기록이 남습니다.")+'</div>'+
    (logs.length>4?'<div class="row">'+b('older',"이전 여행",'btn',logs.length<=memoryPage*4+4?'disabled':'')+b('newer',"최근 여행",'btn',memoryPage?'':'disabled')+'</div>':'')+
    "<small>이름을 눌러 부모 나무를 찾아볼 수 있습니다. 나무 표시는 황야에 남은 어린 나무입니다.</small>";
}
function help(){
  return "<h2>여행 안내서</h2><div class=\"help\"><section><h3>1. 비를 부르려면</h3><p>금빛 유적에서 빗소리를 듣고 언덕으로 돌아갑니다. 한 여행에 한 가지씩, 여덟 가지 중 여섯 가지를 모은 뒤 두 가지 특징을 이어받은 아이와 동쪽 샘으로 갑니다.</p>"+
    "<h3>2. 황야 걷기</h3><p>빛나는 옆 칸으로 한 걸음 이동하면 물을 1 씁니다. 한 번 넘은 장애물은 다음 여행에도 지날 수 있습니다. 걸었던 길에서는 목적지를 눌러 한 번에 움직입니다. 샘이나 빗소리가 울리는 유적에서는 여행마다 한 번씩 물을 보충합니다.</p>"+
    "<h3>3. 돌아갈 때</h3><p>「언덕으로 돌아가기」를 누르면 최단 경로로 자동 이동합니다. 물이 떨어지면 한 아이가 어린 나무가 되어 물 4를 남깁니다. 다음 여행부터는 그늘에서 물 2를 얻습니다. 모두 나무가 되면 이번 여행의 짐을 잃습니다.</p></section>"+
    "<section><h3>4. 언덕과 세대 교체</h3><p>물방울 4개를 가져올 때마다 물통 용량이 1 늘어납니다 (최대 16). 돌아온 아이를 위아래나 양옆에 심으면 부모의 첫 특징에 더해 이웃 나무의 특징과 생김새를 이어받습니다. 황야에 남은 아이 몫으로 언덕의 묵은 씨앗이 싹을 틔웁니다.</p>"+
    "<h3>5. 특별한 꽃 조합</h3><p>한 아이가 아래 두 특징을 갖추면 별의 문을 열 수 있고 특별한 능력이 생깁니다.</p>"+
    W.combos.map((f,i)=>'<div style="margin-top:9px">'+tags({genes:[i*2,i*2+1]})+' <b>'+f.name+'</b><br>'+f.effect+'</div>').join('')+
    '</section></div>';
}
const fixed=['root','song'];
let breadcrumb=[];
function show(type,id=0){
  const r=s.run;
  modal=type;
  let content='',wide=false;
  const cancel=b('close',"취소",'btn plain');
  if(type==='menu')content="<h2>여행 중 잠깐 휴식</h2><p>움직일 때마다 이 브라우저에 자동으로 저장합니다.<br>타이틀에서 이어 할 수 있습니다.</p><div class=\"actions\">"+b('close',"여행으로 돌아가기",'action')+b('title',"타이틀로 돌아가기")+'</div>';
  if(type==='new')content="<h2>새 일족을 키울까요?</h2><p>현재 일족의 기록을 덮어씁니다.</p><div class=\"row\">"+cancel+b('begin',"처음부터",'action')+'</div>';
  if(type==='risk')content="<h2>물이 곧 떨어집니다</h2><p>더 가면 언덕으로 돌아오기 전에 물이 다 떨어집니다.<br>"+(r.party.length>1?"한 아이가 이곳에 뿌리내리고 남은 동료에게 물 4를 맡깁니다.":"마지막 아이까지 뿌리내리면 짐을 가져갈 수 없습니다.")+'</p><div class="row">'+cancel+b('force:'+id,"그래도 계속",'action')+'</div>';
  if(type==='help'){content=help();wide=true}
  if(type==='book'){content=book();wide=true}
  if(type==='songs'){
    content="<h2>빗소리의 기억</h2><div class=\"history\">"+(s.tuned.map(p=>{const a=W.map[p].ruin;return '<article><div><b>'+a.name+" · "+a.song+'</b><br>'+a.story+'</div>'+b('play:'+p,I('audio')+"듣기")+'</article>'}).join('')||"아직 가져온 빗소리가 없습니다.")+'</div>'+b('backBook',"기록으로 돌아가기");wide=true;
  }
  if(type==='person'){
    const kids=s.people.filter(k=>k.parents.includes(id));
    content=details(get(id))+(kids.length?hr+"<h3>이 나무에서 태어난 아이</h3><div class=\"row children\">"+kids.map(k=>b('person:'+k.id,portrait(k,62)+k.name,'')).join('')+'</div>':'')+
      (breadcrumb.length?hr+b('crumb',I('back')+"돌아가기",'btn plain'):'');
  }
  if(type==='song'){
    const a=W.map[r.p].ruin;
    content='<div class="ochre">'+I('song',42)+'</div><h2>'+a.name+"</h2><h3>「"+a.song+"」</h3><p class=\"serif\">"+a.story.replace(".",".<br>")+'</p>'+
      "<p class=\"explain note\">빗소리는 여행마다 한 가지. 언덕에 돌아가면 기록되고<br>다음 여행부터 이곳에서 물을 보충할 수 있습니다.<br>물방울 +2"+(W.gift(s,2)?" · 별울림으로 물 +3":'')+'</p>'+
      '<div class="row">'+b('decline',"나중에",'btn plain')+b('listen',I('song')+"빗소리 맡기",'action')+'</div>';
  }
  if(type==='root'){
    content="<h2>난 여기서 나무가 될게</h2><p>물이 떨어졌습니다."+(r.party.length>1?"여기 뿌리내려 동료에게<br>물 4를 남길 아이를 골라 주세요.":"마지막 아이도 황야에 뿌리를 내립니다.<br>짐은 잃지만 열어 둔 길은 남습니다.")+'</p>'+
      '<div class="row">'+W.members(s).map(k=>b('root:'+k.id,portrait(k,112)+'<b>'+k.name+'</b>'+tags(k)+"<small>나무 되기</small>",'sacrifice')).join('')+'</div>'+
      "<p class=\"note\">다음 여행부터 이곳의 나무 그늘에서 물 +2.<br>언덕에서는 같은 혈통의 묵은 씨앗이 깨어납니다.</p>";
  }
  overlay.innerHTML='<div class="veil"><section class="popup '+(wide?'wider':'')+'" role="dialog" aria-modal="true">'+(fixed.includes(type)?'':b('close',I('close'),'circle x',"aria-label=\"닫기\""))+content+'</section></div>';
  paintPortraits(performance.now()/1000,true);
}
function close(){
  if(fixed.includes(modal))return;
  modal='';overlay.innerHTML='';breadcrumb=[];
}
function act(action){
  const [a,str]=action.split(':'),v=+str;
  if(a==='audio'){
    mute=!mute;Music.mute(mute);
    try{localStorage.setItem(key+'.mute',String(mute))}catch{}
    document.querySelectorAll('[data-act="audio"]').forEach(el=>el.outerHTML=soundBtn());
    if(!mute)Music.sound('pick');return;
  }
  Music.start();
  if(walking)return;
  switch(a){
    case 'new': if(read())show('new');else act('begin');break;
    case 'begin':s=W.fresh();selected=[];save();Music.sound('go');go('intro');break;
    case 'team':go('team');break;
    case 'resume':s=read();if(s)enter();break;
    case 'title':s=read()||W.fresh();selected=[];go('title');break;
    case 'help':case 'menu':show(a);break;
    case 'book':memoryPage=0;show(a);break;
    case 'older':memoryPage++;show('book');break;
    case 'newer':memoryPage--;show('book');break;
    case 'songs':show('songs');break;
    case 'play':Music.sound('song',v);break;
    case 'backBook':show('book');break;
    case 'grove':
      if(view!=='grove'){returnTo=view;historyPick=pick}
      pick=s.trees.at(-1)?.id;page=Math.floor((s.trees.at(-1)?.slot||0)/35);go('grove');break;
    case 'prevGrove':case 'nextGrove':
      page+=a==='prevGrove'?-1:1;pick=s.trees.find(t=>Math.floor(t.slot/35)===page)?.id;render();break;
    case 'tree':pick=v;render();break;
    case 'leaveGrove':pick=historyPick;if(returnTo==='plant')page=W.page(s);go(returnTo);break;
    case 'person':
      if(modal==='book')breadcrumb=['book'];
      else if(modal==='person')breadcrumb.push(detailId);
      else breadcrumb=[];
      detailId=v;show('person',v);break;
    case 'crumb':{
      const i=breadcrumb.pop();if(i==='book')show('book');else{detailId=i;show('person',i)}break;
    }
    case 'close':close();break;
    case 'choose':
      if(selected.includes(v)){selected=selected.filter(i=>i!==v);Music.sound('back')}
      else if(selected.length<3){selected.push(v);Music.sound('pick',get(v).genes[0])}
      else{notice("한 아이를 빼면 다른 아이를 고를 수 있습니다.");break}
      save();render();break;
    case 'scout':go('scout');break;
    case 'depart':
      if(W.depart(s,selected)){journeyMsg='';Music.sound('go');save();go('walk')}break;
    case 'change':if(!s.run.steps){selected=s.run.party.slice();s.phase='team';s.run=null;save();go('team')}break;
    case 'home':startWalk(W.home);break;
    case 'force':close();startWalk(v,true);break;
    case 'listen':case 'decline':
      W.listen(s,a==='listen');save();
      if(a==='listen'){Music.sound('drop');burst(...Board.points[s.run.p]);journeyMsg="빗소리와 물방울 두 개를 맡았다. 언덕에 돌아가면 이 유적은 다음 여행의 쉼터가 된다."}
      else journeyMsg="지금 있는 유적을 누르면 다시 들을 수 있습니다.";
      go(s.phase);break;
    case 'root':
      W.root(s,v);save();Music.sound('root');burst(...Board.points[s.run.p]);
      journeyMsg=get(v).name+"가 이곳에 뿌리를 내렸다. 다음 여행에는 나무 그늘에 들러 보자.";
      if(s.phase==='plant')setupPlant();
      go(s.phase);break;
    case 'select':pick=v;render();break;
    case 'put':put(v);break;
    case 'pair':{
      const t=s.plots.find(t=>t.id===v);history.push(JSON.stringify(s.plots));
      t.choice=(t.choice+1)%W.matches(s,t).length;pick=v;
      Music.sound('pick',W.preview(s,v).genes[1]);save();render();break;
    }
    case 'auto':autoPlant();break;
    case 'undo':if(history.length){s.plots=JSON.parse(history.pop());pick=s.run.party.find(i=>!s.plots.some(t=>t.id===i))||s.plots.at(-1).id;Music.sound('back');save();render()}break;
    case 'bloom':
      if(W.bloom(s)){Music.sound('birth');save();go('birth')}
      break;
    case 'next':W.next(s);selected=[];save();go('team');break;
    case 'ending':go('ending');break;
  }
}
let detailId,historyPick;
stage.addEventListener('click',e=>{
  const el=e.target.closest('button');
  if(!el){if(e.target.classList.contains('veil'))close();return}
  if(el.disabled||(modal&&!overlay.contains(el)))return;
  if(el.dataset.act)act(el.dataset.act);
  else if(el.dataset.p!==undefined&&view==='walk'){Music.start();startWalk(+el.dataset.p)}
});
function focus(e){
  const el=e.target.closest?.('button');
  if(modal||walking)return;
  ghost=el?.dataset.act?.startsWith('put:')?Number(el.dataset.act.split(':')[1]):null;
  if(el?.dataset.kid)$('#bio').innerHTML=bio(get(+el.dataset.kid));
  const p=el?.dataset.p;
  if($('#forecast')&&(p!==undefined?+p:null)!==hover){
    hover=p!==undefined?+p:null;
    $('#forecast').innerHTML=hint(hover);
    if(el&&view==='walk'&&hover!==null)el.classList.toggle('open',!!W.path(s,s.run.p,hover).length||hover===s.run.p);
  }
}
stage.addEventListener('pointerover',focus);stage.addEventListener('focusin',focus);
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!walking){
    if(modal)close();
    else if(view==='grove')act('leaveGrove');
    else if(view==='scout')act('team');
    else if(!['title','intro','ending','awakening'].includes(view))show('menu');
  }
});
try{mute=localStorage.getItem(key+'.mute')==='true'}catch{}
if(mute)Music.mute(true);
s=W.fresh();go('title');requestAnimationFrame(frame);
})();
