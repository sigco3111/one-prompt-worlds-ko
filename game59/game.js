/* 表示と入力。お手本は配達中の状態を変更しない。 */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const {names,signs,colors,item,mark,cover,action,parse,speak,tokens,fresh,toggle}=Letters;
const key='opw59.letters.v1', soundKey='opw59.quiet';
let mode='title', run=null, demo=null, anim=null, quiet=false, panel='', saved=true;
let hint=0, focusReturn, timers=[], pending=false, selectedTab=0;
const paths={
  mail:'M2 5H26V23H2ZM3 6L14 15L25 6M3 22L11 13M25 22L17 13',
  sound:'M3 10H8L14 5V23L8 18H3ZM18 10Q22 14 18 18M21 6Q29 14 21 22',
  mute:'M3 10H8L14 5V23L8 18H3ZM18 10L26 18M26 10L18 18',
  hint:'M10 20C10 16 5 15 5 10A9 9 0 1 1 23 10C23 15 18 16 18 20ZM11 24H17M13 27H15',
  menu:'M4 7H24M4 14H24M4 21H24',
  undo:'M9 5L3 11L9 17M4 11H18A6 6 0 1 1 18 23H14',
  close:'M6 6L22 22M6 22L22 6',
  talk:'M13 3Q25 3 26 12Q27 22 14 22L8 26V21Q2 19 2 12T13 3ZM8 13H8.5M14 13H14.5M20 13H20.5',
  play:'M7 4L23 14L7 24Z',
  redo:'M6 5V12H13M6 12A10 10 0 1 1 6 20',
  next:'M2 14H25L16 5M25 14L16 23',
  book:'M14 7Q9 3 2 5V24Q9 22 14 25Q20 22 26 24V5Q19 3 14 7V25',
  home:'M2 13L14 3L26 13M6 10V25H22V10M12 24V16H16V24',
  erase:'M11 6H26V22H11L2 14ZM14 10L22 18M22 10L14 18',
  post:'M3 5H25M3 12H25M14 13V25',
};
const glyphs={
  r:'M4 20L11 5L18 20L24 8M8 14H15M23 22h.5',
  b:'M4 7H14Q25 7 21 16T6 19L15 11M7 12H7.5',
  y:'M6 5L14 13L22 5M14 13V23M5 12L14 21L23 12',
  s:'M3 19Q6 3 14 12T25 8M5 23Q9 13 15 20L21 20M10 5H10.5',
  m:'M6 20L12 5L18 20ZM17 6L23 21M4 10H4.5',
  l:'M5 7H23L14 22ZM4 15H24M14 4V10',
  a:'M4 16L14 5L24 16M7 21L14 14L21 21M14 22H14.5',
  c:'M6 6Q17 12 6 22M22 6Q11 12 22 22M14 6H14.5M14 21H14.5',
  w:'M14 4L23 13L14 22L5 13ZM5 7V21M14 13H14.5',
  g:'M4 5L10 15L16 5L23 15M4 13L10 23L16 13L23 23',
  e:'M5 14A9 9 0 1 0 14 5V14H22M6 6L14 14L8 20'
};
const svg=d=>'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const icon=k=>svg(paths[k]);
const button=(cmd,label,style='btn',ico)=>'<button type="button" class="'+style+'" data-do="'+cmd+'">'+(ico?icon(ico):'')+label+'</button>';
const ico=(cmd,label,sym)=>'<button class="icon" type="button" data-do="'+cmd+'" title="'+label+'" aria-label="'+label+'">'+icon(sym)+'</button>';
const pad=n=>String(n).padStart(2,'0');
const voice=q=>[...q].map(k=>'<span>'+svg(glyphs[k])+names[k]+'</span>').join('');
const stamp=i=>'<div class="seal"><span>배 달 완 료</span>'+svg(glyphs['rbslyacwmge'[i]]||paths.post)+'<b>POST '+pad(i+1)+'</b></div>';
const now=()=>performance.now()/1000;
const allWords=i=>Stops.slice(0,i+1).map(v=>v.add).join('');
const caption=s=>{$('caption').innerHTML=s};
const show=(id,b)=>{$(id).hidden=!b};
function later(s,f){timers.push(setTimeout(f,1000*s))}
function clear(){timers.forEach(clearTimeout);timers=[];pending=false;anim=null}
function fit(){
  const scale=Math.min(innerWidth/1600,innerHeight/900);
  $('game').style.transform='translate(-50%,-50%) scale('+scale+')';
}
window.addEventListener('resize',fit);fit();
try{
  quiet=localStorage.getItem(soundKey)==='1';
  const r=JSON.parse(localStorage.getItem(key));
  if(r&&Stops[r.i]&&r.state?.birds&&typeof r.phrase==='string'&&Array.isArray(r.history))run=r;
}catch{saved=false}
Sound.set(quiet,false);
function save(){
  try{localStorage.setItem(key,JSON.stringify(run));saved=true}catch{saved=false}
}
function nav(){
  const inGame=mode==='play'&&!demo;
  const studio=inGame&&run.state.free;
  $('nav').innerHTML=(studio?button('sky','하늘 바꾸기','btn','redo')+button('photo','그림엽서 보기','btn primary','mail'):inGame&&!run.state.done?ico('help','힌트','hint'):'')+
    ico('sound',quiet?'소리 켜기':'소리 끄기',quiet?'mute':'sound')+
    (studio?ico('restore','돌아가기','undo'):demo?ico('return','본보기 닫기','close'):mode==='play'?ico('menu','메뉴','menu'):'');
}
function page(id){
  clear();demo=null;mode=id;
  for(const n of ['title','play','ending'])show(n,id===n||(id==='end'&&n==='ending'));
  nav()
}
function title(){
  page('title');
  $('launch').innerHTML=button(run?'resume':'new',run?'이어서 하기':'시작하기','btn primary','mail')+
    '<div class="under">'+(run?button('confirm','처음부터'):'')+(run?.count?button('album','소인첩','btn','book'):'')+button('guide','놀이 방법','btn','hint')+'</div>';
}
function freshStop(i,count=0,returnTo=null){
  run={i,count,state:fresh(Stops[i]),history:[],phrase:'',end:false,seen:!Stops[i].scenes.length,returnTo};
  hint=0;save();resume()
}
function resume(){
  if(run.end)return end();
  page('play');
  if(!run.seen)watch(run.i);
  else render();
}
function end(){
  page('end');run.end=true;save();Sound.ring(true);
  $('ending').innerHTML='<section class="paper">'+stamp(11)+'<small>구름 위의 말 편지</small><h1>처음 받은 답장</h1><p>다음 날 아침, 네 창을 두드린 것은<br>빨간 모자와 작은 편지.<br>받는 사람 칸에, 네 이름.</p><div class="row">'+button('studio','그림엽서 만들기','btn primary','mail')+button('album','소인첩','btn blue','book')+'</div>'+button('title','표지로','flat','home')+'</section>';
}
function studio(){
  const state=fresh({start:'sml',map:'sar mcb lwy'});
  state.free=true;state.sky=0;
  run={i:11,count:12,state:run.drawing||state,history:[],phrase:'',seen:true,returnTo:run};
  save();resume();
}
function preview(){
  const src=Art.postcard(run.state);
  dialog('photo','네 그림엽서','<img alt="지금 하늘의 그림엽서" id="postcard">',button('close','다시 그리기')+button('download','이미지 저장','btn blue','mail'));
  $('postcard').src=src;
}
function header(i){
  if(!demo&&run.state.free){
    $('number').textContent='번외';
    $('stop').textContent='그림엽서 정원';
    $('aim').textContent='좋아하는 색과 배치로, 너만의 한 장을.';return
  }
  $('number').textContent='제 '+pad(i+1)+' 통';
  $('stop').textContent=Stops[i].name;
  $('aim').textContent=demo?'본보기　／　선배 제비의 기억':Stops[i].aim;
}
function goals(state){
  const p=Art.positions(state);
  $('goals').classList.toggle('sync',state.sync);
  if(state.free){$('goals').innerHTML='';return}
  $('goals').innerHTML=state.isles.map(o=>{
    const ok=state.sync?(state.done||state.hits?.includes(o.s)):o.ink===o.target;
    const info=o.block?cover[o.block.slice(-1)]:o.ink&&!ok?(o.ink===o.target?'신호 기다림':'지금은 '+colors[o.ink]):'';
    return '<div class="goal'+(ok?' ok':'')+'" style="left:'+p[o.s].x+'px;--col:'+Art.palette[o.target]+'"><b></b>'+colors[o.target]+' '+item[o.d]+(info?'<small>'+info+'</small>':'')+'</div>'
  }).join('')
}
const suggestions=[
  '아래 <b>말</b>을 골라 바람의 아이에게 말을 걸자. 한마디부터도 괜찮아.',
  '이번엔 바람의 아이 위치가 반대야. 고른 말은 남아. 다시 누르면 빠져.',
  '섬의 패를 보고 방금 한 부름을 바꿔 보자.',
  '새 소리는 빨간 점이 표시. 본보기는 언제든 다시 볼 수 있어.',
  '구름 아래에 뭔가 있다. 우선 저 아이들의 힘을 빌리자.',
  '이번엔 <b>이름을 두 개</b> 늘어놓을 수 있어. 다시 누르면 한 마디만 빠져.',
  '한꺼번에 울린 섬에만 표시가 붙어.',
  '소원의 색을 한마디로. 바람의 아이가 선 자리도 눈여겨봐.',
  '이번엔 섬 하나씩이면 돼. 뭔가 잠들어 있는 모양이야.',
  '바람의 아이 머리 위에 작은 표시가 남게 되었어.',
  '한꺼번에 울린 섬에만 표시가 붙어.',
  '네 목소리를 모두가 기다리고 있어.'
];
function render(){
  header(run.i);nav();$('bubble').innerHTML='';
  goals(run.state);show('cinema',false);
  show('desk',!run.state.done);show('reward',run.state.done);
  if(run.state.done)return reward();
  if(run.history.length){
    const prev=run.history.at(-1);
    caption(observation(speak(prev.state,prev.phrase),prev.state))
  }else caption(run.state.free?'바람의 아이에게 말해 섬을 마음대로 물들이자. 셋을 모으면 무슨 색이 될까?':suggestions[run.i]);
  $('toolbar').innerHTML=button('examples','본보기','replay','book')+ico('undo','한 수 되돌리기','undo')+
  '<div id="phrase"></div>'+ico('erase','문장 지우기','erase')+'<button id="speak" class="btn primary" data-do="send">'+icon('talk')+'말하기</button>';
  $('words').innerHTML=[...allWords(run.i)].map((k,index)=>'<button aria-label="'+names[k]+'" data-word="'+k+'" class="'+(Stops[run.i].add.includes(k)&&run.i?'new':'')+'"><small>'+('1234567890-'[index])+'</small>'+svg(glyphs[k])+names[k]+'</button>').join('');
  sentence()
}
function sentence(){
  const q=run.phrase;
  $('phrase').innerHTML=q?[...q].map(k=>'<button data-word="'+k+'" title="이 소리 빼기">'+names[k]+'</button>').join(''):'말을 고르자';
  for(const el of $('words').children)el.setAttribute('aria-pressed',q.includes(el.dataset.word));
  $('speak').disabled=!q||pending;
  document.querySelector('[data-do="undo"]').disabled=!run.history.length;
  document.querySelector('[data-do="erase"]').disabled=!q;
}
function choose(k){
  if(!allWords(run.i).includes(k))return;
  run.phrase=toggle(run.phrase,k,run.i>=5);
  if(run.phrase.includes(k))Sound.call(k);else Sound.tap();
  sentence();save()
}
function observation(result,old){
  const {who,where,how,effects,results,state,hit}=result;
  const cast=[...who].map(k=>colors[k]).join('과 ');
  if(result.absent)return cast+' 아이가 <b>'+mark[where]+' 패</b>를 찾고 있다. 여기서는 보이지 않는 모양이다.';
  const lead=cast+' 아이'+(where?'가 '+mark[where]+' 섬으로.':'가 응답했다.');
  if(!how)return lead+(where?'　다음엔 뭘 해 볼까?':'　이쪽을 보고 있다.');
  const out=results.map(r=>{
    const is=state.isles.find(q=>q.s===r.s);
    const f=effects.filter(e=>e.s===r.s).map(e=>action[e.a]||'？').join('과 ');
    const reason=old.isles.find(q=>q.s===r.s).block.slice(-1);
    const barrier={a:'아직 타고 있다',c:'아직 잠들어 있다',w:'구름이 움직이지 않는다'};
    const cleared={a:'불꽃이 사라졌다',c:'눈을 떴다',w:'구름이 날아갔다'};
    const desc={
      clear:cleared[reason]+(is.block?' 안쪽에 '+cover[is.block.slice(-1)]+'가 있다':'!'),
      miss:reason?barrier[reason]:item[is.d]+'는 반응하지 않는다',
      hit:colors[is.ink]+' '+item[is.d]+'에 닿았다!',
      dye:colors[is.ink]+'으로 물들었다. 원하는 건 '+colors[is.target],
      empty:'아직 기억하는 목소리가 없다'
    };
    if(results.length>1){
      const brief={...desc,dye:colors[is.ink]+'으로 변화',empty:'기억 없음',hit:'성공!'};
      return mark[is.s]+'에 <b>'+f+'</b>　'+brief[r.outcome]
    }
    return '<b>'+f+'</b>　'+desc[r.outcome]
  });
  if(state.done)return '편지가 도착했다!';
  if(state.sync&&hit)return '방금 한마디로 <b>'+hit+' / '+state.isles.length+' 섬</b>이 울렸다. 다 같이 동시에 보내자.';
  return (out.length===1?lead+'　':'')+out.join('　／　')
}
function perform(old,q,result){
  const travel=!result.absent&&result.where&&[...result.who].some(id=>old.birds[id].at!==result.where);
  const duration=travel?.64:.31;
  anim={...result,old,time:now(),duration};
  [...q].forEach((k,i)=>Sound.call(k,i*.082));
  later(duration,()=>result.effects.forEach((f,i)=>Sound.respond(f.a,i)));
  return duration+.38;
}
function send(){
  const q=run.phrase;
  if(!q||pending||run.state.done)return;
  clear();const old=run.state,result=speak(old,q);
  run.history.push({state:old,phrase:q});
  if(run.history.length>60)run.history.shift();
  run.state=result.state;
  if(run.state.done)run.count=Math.max(run.count,run.i+1);
  save();pending=true;sentence();
  caption('「 '+tokens(q)+' 」');
  const duration=perform(old,q,result);
  later(duration,()=>{
    goals(result.state);
    caption(observation(result,old));
    if(result.state.done){
      Sound.ring(true);
      later(.77,()=>{pending=false;reward()})
    }else{
      pending=false;sentence();
      if(result.hit||result.results.some(o=>o.outcome==='clear'))Sound.ring(false);
    }
  })
}
function reward(){
  const i=run.i,v=Stops[i];show('desk',false);show('reward',true);nav();
  caption('<b>배달 완료</b>　소인 '+run.count+' / '+Stops.length);
  const onward=run.returnTo?button('restore','원래 배달로 돌아가기','btn primary','undo'):button('next',i===11?'편지 열기':'다음 섬으로','btn primary',i===11?'mail':'next');
  $('reward').innerHTML=stamp(i)+'<div><small>'+v.from+' 보냄</small><p>'+v.letter+'</p></div><div class="actions">'+onward+button('album','소인첩 보기','flat','book')+'</div>'
}
function watch(i){
  clear();
  const [map,start,...lines]=Stops[i].scenes[0];
  demo={i,map,start,lines,n:0,state:fresh({map,start})};nav();
  header(i);show('desk',false);show('reward',false);show('cinema',true);
  $('goals').innerHTML='';caption('');
  $('goals').classList.remove('sync');
  demoLine()
}
function demoLine(){
  clear();
  const q=demo.lines[demo.n], old=demo.state;
  const i=demo.i, first=i===0&&run.i===0&&!run.seen;
  const more=demo.n+1<demo.lines.length;
  const note=first?'너는 새내기 우편배달부.\n선배 우체통이 바람의 아이를 부른다.':'우체통 목소리를 들은 바람의 아이가,\n어디서 무엇을 했을까?';
  $('cinema').innerHTML='<div><small>본보기　'+(demo.n+1)+' / '+demo.lines.length+'</small><p>'+note+'</p></div><div class="voice">'+voice(q)+'</div><div class="actions">'+button(more?'line':'return',more?'다음 한마디':run.seen?'배달로 돌아가기':'말해 보기','btn primary',more?'next':'talk')+'<div class="row">'+button('replay','다시 듣기','flat','redo')+(more?button('return','닫기','flat'):'')+'</div></div>';
  $('bubble').classList.toggle('solo',i===0);
  $('bubble').textContent=tokens(q);
  demo.before=old;
  later(.24,()=>{
    const result=speak(old,q);
    demo.state=result.state;
    const duration=perform(old,q,result);
    later(duration,()=>{
      if(result.hit)Sound.ring(false);
      if(first)caption('빨간 아이가 응답해서 꽃봉오리가 열렸다! 너도 불러 보자.')
    })
  })
}
function leaveDemo(){
  clear();demo=null;run.seen=true;save();render()
}
function close(){
  if(!panel)return;
  $('modal').close();panel='';
  for(const id of ['title','play','ending','nav'])$(id).inert=false;
  focusReturn?.focus({preventScroll:true});
}
function dialog(type,title,body,footer=''){
  if(!panel)focusReturn=document.activeElement;
  panel=type;
  for(const id of ['title','play','ending','nav'])$(id).inert=true;
  const m=$('modal');
  m.innerHTML=ico('close','닫기','close')+'<h2>'+title+'</h2>'+body+(footer?'<div class="actions">'+footer+'</div>':'');
  if(!m.open)m.show();
  m.scrollTop=0;m.firstElementChild.focus({preventScroll:true});
}
function menu(){
  const tools=[button('guide','놀이 방법','btn','hint'),button('album','소인첩','btn','book'),button('retry','이 섬 다시 하기','btn','redo'),button('title','표지로','btn','home')].join('');
  dialog('menu','배달 가방','<div class="list">'+tools+'</div><p class="subtle">'+(saved?'이 브라우저에 자동으로 기록합니다.':'저장할 수 없습니다. 페이지를 닫으면 기록이 사라집니다.')+'</p>',(run.returnTo?button('restore','원래 배달로 돌아가기','btn','undo'):'')+button('close','닫기','btn blue'))
}
function examples(){
  const buttons=Stops.map((s,i)=>{
    if(!s.scenes.length||i>run.i)return '';
    const words=s.scenes[0].slice(2).map(p=>tokens(p).replaceAll('　',' '));
    return button('watch'+i,'<b>'+pad(i+1)+'</b><div>'+s.name+'<span>'+words.map(q=>'<em>'+q+'</em>').join(' ／ ')+'</span></div>','')
  });
  dialog('examples','우체통 본보기','<div class="entries">'+buttons.join('')+'</div><p class="subtle">몇 번이든 다시 볼 수 있습니다. 지금 섬의 모습과 문장은 그대로입니다.</p>')
}
function album(){
  const buttons=Stops.map((s,i)=>i<run.count?button('read'+i,'<b>'+pad(i+1)+'</b>'+s.name,'','mail'):'');
  dialog('album','소인첩　'+run.count+' / 12',run.count?'<div class="entries">'+buttons.join('')+'</div>':'<p>편지를 배달하면 여기에 소인과 답장이 모입니다.</p>')
}
function read(i){
  const v=Stops[i];
  dialog('read',v.name,'<div class="archive">'+stamp(i)+'<div><small>'+v.from+' 보냄</small><p>'+v.letter+'</p></div></div>',button('album','소인첩으로')+button('visit'+i,'다시 놀기','btn blue','redo'))
}
function guide(){
  const advanced=mode==='play';
  dialog('guide','구름 위 배달 안내','<p>너는 새내기 우편배달부. 선배 제비의 우체통을 따라 바람의 아이에게 말을 걸어 보자. 섬 위에 떠 있는 소원이 이루어지면 편지가 도착해.</p><p>아래 말을 눌러 문장을 만들고 「말하기」로 전해. 순서는 자동으로 정리돼. 고른 소리를 다시 누르면 그 소리만 빠져.</p>'+
    (advanced?'<p>이름을 빼면 발밑에 노란 표시가 있는 아이가 응답해.'+(run.i>=2?'장소를 빼면 그 자리에서 응답해.':'')+(run.i>=5?'이름은 두 개까지 늘어놓을 수 있어.':'')+'막히면 오른쪽 위 전구를 열어 봐.</p>':'')+
    '<p class="subtle">숫자 1~0 과 − 로 소리 선택　／　Enter 로 말하기<br>Backspace 로 문장 지우기　／　Z 로 한 수 되돌리기　／　Esc 로 메뉴</p>',button('close','알겠어','btn blue'))
}
function help(){
  const tips=Stops[run.i].tip;
  dialog('help',Stops[run.i].name+' 힌트','<div class="tip">'+tips.slice(0,hint+1).join('<br><br>')+'</div>',(hint?'':button('more','조금 더 듣기'))+button('close','해 보기','btn blue'))
}
function command(cmd){
  if(cmd==='sound'){
    quiet=!quiet;
    try{localStorage.setItem(soundKey,quiet?'1':'0')}catch{}
    Sound.set(quiet);nav();return
  }
  Sound.enable();if(cmd!=='send')Sound.tap();
  if(cmd==='close')return close();
  if(cmd==='photo')return preview();
  if(cmd==='download'){
    const a=document.createElement('a');a.download='구름 위의 말 편지.png';a.href=$('postcard').src;a.click();return
  }
  if(cmd==='confirm')return dialog('confirm','첫 섬에서 출발할까?','<p>지금 배달 기록과 모은 소인이 사라집니다.</p>',button('close','그만두기')+button('new','처음부터','btn primary'));
  if(cmd==='guide')return guide();
  if(cmd==='menu')return menu();
  if(cmd==='help')return help();
  if(cmd==='more'){hint=1;return help()}
  if(cmd==='examples')return examples();
  if(cmd==='album')return album();
  if(cmd.startsWith('read'))return read(+cmd.slice(4));
  if(cmd.startsWith('visit')){
    selectedTab=+cmd.slice(5);
    return dialog('visit','「'+Stops[selectedTab].name+'」를 다시 해 볼까?','<p>배달 기록과 소인은 남습니다. 오른쪽 위 메뉴에서 원래 배달로 돌아갈 수 있어요.</p>',button('album','그만두기')+button('jump','출발하기','btn primary'))
  }
  if(cmd==='retry')return dialog('retry','이 섬의 처음으로 돌아갈까?','<p>지금 섬만 다시 합니다. 모은 소인은 남습니다.</p>',button('close','그만두기')+button('reset','다시 하기','btn primary'));
  close();
  if(cmd.startsWith('watch'))return watch(+cmd.slice(5));
  switch(cmd){
    case 'title':title();break;
    case 'resume':resume();break;
    case 'new':freshStop(0);break;
    case 'jump':freshStop(selectedTab,run.count,run.returnTo||run);break;
    case 'restore':
      if(run.state.free)run.returnTo.drawing=run.state;
      run=run.returnTo;hint=0;save();resume();break;
    case 'studio':studio();break;
    case 'sky':run.state.sky=(run.state.sky+1)%5;save();break;
    case 'reset':freshStop(run.i,run.count,run.returnTo);break;
    case 'next':if(run.i===11)end();else freshStop(run.i+1,run.count);break;
    case 'replay':demo.state=demo.before;demoLine();break;
    case 'line':
      if(!anim)demo.state=speak(demo.before,demo.lines[demo.n]).state;
      demo.n++;demoLine();break;
    case 'return':leaveDemo();break;
    case 'send':send();break;
    case 'erase':run.phrase='';sentence();save();break;
    case 'undo':{
      if(!run.history.length)return;
      clear();const old=run.history.pop();run.state=old.state;run.phrase=old.phrase;
      save();render();caption('한 수 전으로 되돌렸어.');break
    }
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn){
    if(panel&&!e.target.closest('dialog'))close();
    return
  }
  if(panel&&!btn.closest('dialog'))return;
  if(btn.dataset.word){Sound.enable();choose(btn.dataset.word)}
  else if(btn.dataset.do)command(btn.dataset.do)
});
document.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key;
  if(k==='Escape'){
    e.preventDefault();
    if(panel)close();else if(demo)leaveDemo();else if(mode==='play'){
      if(run.state.free)command('restore');else menu();
    }
    return;
  }
  if(panel||mode!=='play')return;
  if(k==='Enter'&&!e.target.closest('button')){
    if(demo||run.state.done){
      e.preventDefault();
      if(!pending)document.querySelector(demo?'#cinema .primary':'#reward .primary')?.click();
      return
    }
  }
  if(demo||run.state.done)return;
  const j='1234567890-'.indexOf(k);
  if(j>=0&&j<allWords(run.i).length){e.preventDefault();Sound.enable();choose(allWords(run.i)[j]);$('words').children[j].focus({preventScroll:true})}
  if(k==='Enter'&&(!e.target.closest('button')||e.target.matches('[data-word],#speak'))){e.preventDefault();command('send')}
  if(k==='Backspace'){e.preventDefault();command('erase')}
  if(k.toLowerCase()==='z'){e.preventDefault();command('undo')}
});
function frame(){
  const t=now();
  const state=demo?.state||run?.state;
  Art.frame(t,{mode,state,anim,demo,level:demo?.i??run?.i??0,postTalk:!!demo&&(!anim||t-anim.time<.55),postHappy:!demo&&state?.done&&!pending});
  requestAnimationFrame(frame);
}
title();frame()
})();
