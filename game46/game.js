(() => {
'use strict';
const $=id=>document.getElementById(id),R=ClockRules,L=Floors;
const pars=[1,2,2,4,3,5,1,4,4,6,5,5];
const notes=[
 "방패병은 찌르기에 맞은 상대를 밀어냅니다. 대장 너머로 뻗은 빨간 선을 살펴보세요.",
 "포탄은 처음 맞힌 상대에게서 멈춥니다. 괴도가 사선을 가리고 있지 않은지 확인하세요.",
 "갈고리는 멀리 있는 상대를 바로 옆까지 끌어올 수 있습니다. 대장의 반격도 한 번은 버틸 수 있어요.",
 "사선 위의 병사를 치우면 포탄이 끝까지 닿습니다. 방패병이 있는 자리에서 대장을 노려 보세요.",
 "거울은 상대와 내 자리를 맞바꿉니다. 지금 내 자리를 노리는 건 누구일까요?",
 "거울병을 옮기면 거울이 노리는 상대도 바뀝니다. 다음에는 가로줄에서 대장을 맞으세요.",
 "대장 건너편에서 두 포구가 서로 마주 보고 있습니다.",
 "첫 포격으로 자리가 빕니다. 한 걸음 움직여 갈고리가 닿는 가로줄에 서세요.",
 "괴도와 병사도 자리를 바꿀 수 있습니다. 멀리 있는 대장에게 접근하는 발판으로 삼으세요.",
 "대장을 어디로 당길지 생각해 보세요. 방패병이 찌른 뒤에도 갈고리를 쓸 차례가 옵니다.",
 "대장과 포병을 잇는 줄을 보세요. 갈고리로 당기고 밀어낸 뒤 한 번 더 당기세요.",
 "먼저 병사들의 배치를 흐트러뜨리세요. 괴도와 갈고리병이 자리를 바꾸면 무엇이 움직일까요?"
];
const scenes=[
 "마을 한쪽에서 분수의 물방울이 한 방울 떨어졌다.",
 "멈춰 있던 전차가 한 정거장만큼 움직였다.",
 "빵집 창문에서 갓 구운 빵 냄새가 흘러나왔다.",
 "지붕 위 풍향계가 휙 돌아 동쪽을 향했다.",
 "진열창 안에서 오르골 인형이 춤을 추기 시작했다.",
 "종이 여섯 번 울렸다. 먼 항구에서 뱃고동이 답했다.",
 "열기구가 탑을 지나 구름 너머로 사라졌다.",
 "구름이 걷혔다. 저 붉은 지붕이 우리 집이다.",
 "다락방에서 아기 고양이가 몸을 뒤척였다.",
 "아침을 준비하는 새들의 목소리가 들린다.",
 "마지막 시곗바늘이 금빛 왕관에 꿰매어져 있다.",
 "왕관에서 바늘이 풀리고, 열두 소리가 하나가 되었다."
];
const icons={
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2 M12 17v.2',
 menu:'M3 6h18M3 12h18M3 18h18',
 undo:'M4 11l5-5M4 11l5 5M4 11h10q7 0 7 8',
 retry:'M4 11a8 8 0 1 1 1.6 6M4 5v6h6',
 crown:'M3 7l5 4 4-7 4 7 5-4-2 10H5z M5 20h14',
 hint:'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4z M10 21h4',
 next:'M3 12h17m-7-7 7 7-7 7',close:'M5 5l14 14M19 5L5 19',
 fast:'M3 5l9 7-9 7zM13 5l9 7-9 7z',
 star:'M12 1l3.1 7.6L23 12l-7.9 3.3L12 23l-3-7.7L1 12l8-3.4z',
 heart:'M12 21C10 19 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-8 11-10 13z',
 up:'M12 21V3m-7 7 7-7 7 7',all:'M12 22V2M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 tower:'M4 21h16M6 21l2-14h8l2 14M6 7l6-6 6 6zM11 11h2m-2 4h2',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3'
};
function icon(key,size=21,fill='none',turn=0){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" style="transform:rotate('+turn*90+'deg)" fill="'+fill+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'
}
const btn=(a,text,cl='',title='')=>'<button type="button" class="'+cl+'" data-cmd="'+a+'"'+(title?' aria-label="'+title+'" title="'+title+'"':'')+'>'+text+'</button>';
const portrait=u=>'<canvas data-unit="'+u+'" width="108" height="108"></canvas>';
function faces(parent){
 for(const c of parent.querySelectorAll('[data-unit]'))Actors.draw(c.getContext('2d'),c.dataset.unit,54,55,101,.2,{idle:false})
}
const KEY='onePromptWorlds.game46.clockThief.v1';
let data={record:{},sound:true,fast:false,index:0,path:[],started:false,ended:false},canSave=true;
try{
 const raw=JSON.parse(localStorage.getItem(KEY));
 if(raw&&Number.isInteger(raw.index)&&L[raw.index]&&Array.isArray(raw.path)&&raw.path.every(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isInteger))&&raw.record&&typeof raw.record==='object')data={...data,...raw};
}catch{canSave=false}
let idx=data.index,state,history=[],select=0,hover=-1,rowHover=0;
let mode='title',modal='',returnTo='',anim=null,log=[],noticeTimer,winTime=0;
const count=()=>Object.values(data.record).filter(t=>t.gold).length;
const cleared=i=>!!data.record[i],available=i=>i===0||cleared(i-1);
const fx=(name,n)=>Music.fx(name,n);
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(data))}catch{canSave=false}
}
function toast(msg){
 clearTimeout(noticeTimer);$('notice').textContent=msg;
 noticeTimer=setTimeout(()=>$('notice').textContent='',2400)
}
function resize(){
 const w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio||1);
 for(const id of ['sky','cover']){
   const c=$(id);c.width=Math.round(w*d);c.height=Math.round(h*d);c.getContext('2d').scale(d,d)
 }
 const style=document.documentElement.style;
 style.setProperty('--scale',Math.min((w-36)/1100,(h-20)/770));
 style.setProperty('--ts',Math.min(w/1190,h/705))
}
function soundButton(){
 return btn('sound',icon(data.sound?'sound':'mute',23),'solo dark sound',data.sound?"소리 끄기 (M)":"소리 켜기 (M)")
}
function toggle(){
 data.sound=!data.sound;Music.mute(!data.sound);save();
 document.querySelectorAll('button.sound').forEach(b=>b.outerHTML=soundButton());
 if(data.sound)fx('select')
}
function hide(){
 $('shade').hidden=true;modal='';$('dialog').innerHTML='';$('shade').className=''
}
function show(key,html,cls='',closable=false){
 modal=key;$('shade').hidden=false;
 $('shade').className=key==='end'?'ending':'';
 const el=$('dialog');el.className='plate '+cls;
 el.innerHTML=html+(closable?btn('close',icon('close'),'close no-bg',"닫기"):'');
 faces(el);hover=-1;rowHover=0;
}
const eye=t=>'<div class="eyebrow">'+t+'</div>';
const actions=(...a)=>'<div class="actions">'+a.join('')+'</div>';
function title(){
 hide();anim=null;mode='title';$('game').hidden=true;$('title').hidden=false;
 $('title').innerHTML=soundButton()+
 '<div id="marque"><canvas id="crest" width="690" height="212"></canvas>'+eye('CLOCKWORK CAPER')+
 "<h1><span class=\"wordmark\">한 수 도둑</span> <span class=\"subtitle\">검은 고양이는 새벽을 되훔친다</span></h1>"+
 btn('begin',(data.ended?"처음부터":data.started?"이어 하기":"훔치러 가기")+icon('next',25),'gold')+
 '<div class="sub">'+(data.started?btn('map',icon('tower')+"층 선택",'dark'):'')+
 btn('help',icon('help')+"플레이 방법",'dark')+'</div></div>';
 Art.crest($('crest'));Music.scene('title',data.index+1)
}
function intro(){
 show('intro',eye('PROLOGUE')+"<h2>아침을 훔친 시계탑</h2>"+
 "<p class=\"scene\">시계탑의 왕이 마을의 열두 시간을 훔쳤다.<br>밤은 끝나지 않고 아기 고양이들도 잠에서 깨지 못한다.</p>"+
 "<p class=\"scene\">「훔치는 거라면 내 전문이지.」</p>"+
 "<p>검은 고양이 괴도는 맨손으로 탑을 뛰어오른다.<br><strong>적의 기술을 훔쳐 각 층의 대장을 쓰러뜨리세요.</strong></p>"+
 actions(btn('first',"1층으로 "+icon('next'),'gold')),'',true)
}
function help(){
 returnTo=modal;
 show('help',"<h2>괴도의 안내서</h2><div class=\"explain\">"+
 "<div><b>한 수 훔치기</b>판 위의 적이나 오른쪽 기술을 고르고 하늘색 범위를 클릭하세요.<br>괴도가 그 기술을 쓰고, 그 적은 이번에 쉽니다. 바로 다음 수에는 같은 적의 기술을 훔칠 수 없습니다.</div>"+
 "<div><b>한 걸음 움직이기</b>훔치는 대신 괴도 옆의 빛나는 표시를 클릭하세요.</div>"+
 "<div><b>빨간색은 적의 예고</b>조준하면 괴도가 행동한 뒤의 사선이 표시됩니다. 적은 번호순으로 기술을 쓰며 이동한 병사는 새 위치에서 같은 방향을 노립니다. 톱니바퀴는 통과할 수 없고 쓰러진 병사는 쉽니다.</div></div>"+
 '<div class="skilllist">'+['push','gun','king','hook','swap'].map(k=>'<span>'+portrait(k)+'<b>'+R.info[k][1]+'</b>'+R.info[k][2]+'</span>').join('')+'</div>'+
 "<div class=\"explain\"><div><b>승리 조건</b>체력과 남은 수가 떨어지기 전에 대장을 쓰러뜨리면 승리합니다. 다른 병사의 체력은 1입니다. 적의 공격을 대장에게 한 번 이상 맞히고 목표 수 이내에 이기면 금빛 표식을 얻습니다.</div>"+
 "<div>숫자 키로 적 선택, 방향키로 발동·이동. 우클릭 또는 Esc로 취소.<br>Z로 한 수 되돌리기, R로 다시 시작, Space로 연출 빨리 보기.</div></div>"+
 actions(btn('close',"확인",'gold')),'help',true)
}
function map(){
 returnTo=modal;
 show('map',eye('THE CLOCK TOWER')+"<h2>층 선택</h2><div class=\"map\">"+L.map((l,i)=>{
   const r=data.record[i],unlocked=available(i);
   return '<button '+(unlocked?'data-cmd="floor-'+i+'"':'disabled')+' class="'+(idx===i?'here':'')+'"><b>'+String(i+1).padStart(2,'0')+'</b>'+
    (unlocked?l.name:icon('lock'))+'<small>'+(r?(r.gold?icon('star',15,'currentColor')+' ':'')+"최단 "+r.steps+"수":unlocked?"미돌파":'')+'</small></button>'
 }).join('')+"</div><p>금빛 표식 "+count()+" / 12</p><div>각 층은 첫 배치에서 시작합니다. 층을 옮기면 현재 진행이 덮어써집니다.</div>"+
 actions(btn('close',"돌아가기"),cleared(11)?btn('ending',"결말 보기",'gold'):''),'wide',true)
}
function menu(){
 show('menu',eye('PAUSE')+"<h2>시계탑 계단참</h2><p>"+(canSave?"현재 진행까지 자동 저장했습니다.":"이 환경에서는 저장할 수 없습니다.")+'</p>'+
 actions(btn('backtitle',"타이틀"),btn('map',"층 선택"),btn('close',"계속하기",'gold')),'',true)
}
function close(){
 const old=modal;hide();if((old==='map'||old==='help')&&returnTo){
  const key=returnTo;returnTo='';
  if(key==='menu')menu();else if(key==='end')ending();else if(key==='win'||key==='lose')result()
 }
 if(mode==='play'&&!modal)updateUI()
}
function endText(){
 return "<p class=\"scene\">마을의 시계가 모두 한꺼번에 움직이기 시작했다.<br>다락방 창으로 아침 햇살이 쏟아졌다.</p>"+
 "<p class=\"scene\">「좋은 아침. 밥은 아직이야?」</p>"+
 "<p class=\"scene\">열두 시간을 되찾은 괴도는<br>아기 고양이들에게 침대를 도둑맞았다.</p>"
}
function ending(){
 mode='end';if(idx===11&&state?.out==='win')data.ended=true;save();$('game').hidden=true;$('title').hidden=true;
 Music.scene('end',12);
 show('end',eye('FIN')+"<h2>좋은 아침이야, 괴도 씨</h2>"+endText()+
 '<div class="medal">'+icon('star',23,'currentColor')+" 금빛 표식 "+count()+' / 12'+(count()===12?" · 시간을 다스리는 괴도":'')+'</div>'+
 actions(btn('backtitle',"타이틀"),btn('map',"층 선택",'gold')),'end')
}
function enter(i,path=[]){
 hide();mode='play';idx=i;data.index=i;data.started=true;data.ended=false;data.path=[];
 state=R.start(L[i]);history=[];log=[];anim=null;select=0;hover=-1;rowHover=0;
 for(const [src,d] of path){
  if(!R.moves(state).some(a=>a.source===src&&a.d===d))break;
  history.push({state,log});data.path.push([src,d]);const r=R.play(state,src,d);state=r.s;log=r.events
 }
 $('title').hidden=true;$('game').hidden=false;
 $('floorName').textContent=L[i].name;
 $('floorNo').textContent=""+String(i+1).padStart(2,'0')+"층 / 12";
 $('hours').innerHTML=L.map((_,k)=>'<span class="'+(k===i?'now':k<i?'past':'')+'"></span>').join('');
 $('nav').innerHTML=btn('speed',icon('fast',18)+(data.fast?'×2':'×1'),'dark',"연출 속도 변경")+
 btn('help',icon('help',20)+"플레이 방법",'dark')+soundButton()+btn('menu',icon('menu',23),'solo dark',"메뉴");
 Art.dial($('clock'),i,i);updateUI();Music.scene('play',i+1);save();
 if(!canSave)toast("저장할 수 없습니다. 닫으면 진행을 잃습니다.");
 if(state.out)result()
}
function back(){
 if(!history.length)return;
 anim=null;hide();const h=history.pop();state=h.state;log=h.log;data.path.pop();select=0;hover=-1;rowHover=0;
 updateUI();Music.scene('play',idx+1);fx('undo');save()
}
function result(){
 const won=state.out==='win',s=state;
 if(won){
  const old=data.record[idx]||{},gold=s.turn<=pars[idx]&&s.cross>0;
  data.record[idx]={steps:Math.min(old.steps||Infinity,s.turn),gold:old.gold||gold};save();
  winTime=performance.now();
  show('win',eye('FLOOR '+String(idx+1).padStart(2,'0')+'  /  12')+'<canvas id="dial" width="320" height="320"></canvas>'+
   "<h2>시간을 되찾았다</h2><p class=\"scene\">"+scenes[idx]+'</p>'+
   "<div class=\"tally\"><span>걸린 수<b>"+s.turn+"</b></span><span>대장에게 맞힌 적 공격<b>"+s.cross+"</b></span><span>피격<b>"+(2-s.units[0].hp)+'</b></span></div>'+
   '<div class="medal '+(gold?'':'dim')+'">'+icon('star',21,gold?'currentColor':'none')+(gold?"금빛 표식 획득":"금빛 표식 조건")+" · 적의 공격을 대장에게 맞히고 "+pars[idx]+"수 이내에 승리</div>"+
   '<p class="next">'+(idx===11?"꼭대기 · 마지막 종":"다음 층 · "+L[idx+1].name)+'</p>'+
   actions(btn('retry',"한 번 더"),btn('next',(idx===11?"탑 꼭대기로":"다음 층으로")+icon('next'),'gold'))+btn('replay',"한 수 재생",'plain')+btn('map',"층 선택",'plain'));
  Art.dial($('dial'),idx,idx);
 }else{
  const death=state.out==='ko',e=log.at(-1);
  const why=death?e.actor+"번 · "+R.info[state.units[e.actor].kind][0]+"의 「"+R.info[e.kind][1]+"」에 맞아 체력이 다 떨어졌다.":"대장의 남은 체력: "+R.king(s).hp+".";
  show('lose',eye('REWIND')+'<h2>'+(death?"붙잡힌 괴도":"종이 울렸다")+'</h2><p>'+why+"</p><p>시계를 되돌려 다른 수를 써 보세요.</p>"+
   actions(btn('retry',"다시 시작"),btn('undo',icon('undo')+"한 수 되돌리기",'gold'))+
   btn('replay',"한 수 재생",'plain')+btn('map',"층 선택",'plain'))
 }
 Music.scene(won?'win':'lose',idx+1);fx(won?'clear':'fail')
}

function status(s){
 const lives=(u,who)=>'<span class="'+u.kind+'"><label>'+who+'</label>'+Array.from({length:u.max},(_,i)=>icon('heart',18,i<u.hp?'currentColor':'none')).join('')+'</span>';
 $('stats').innerHTML='<div class="bar"><div class="goal">'+icon('crown',26)+"대장 격파</div><span class=\"remain "+(s.left===1?'last':'')+"\">남은 수 <b>"+s.left+"</b></span></div>"+
 '<div class="life">'+lives(s.units[0],"괴도")+lives(R.king(s),"대장")+'</div>'+
 '<div class="contract">'+icon('star',14,s.cross&&s.turn<=pars[idx]?'currentColor':'none')+" 금빛 표식 · 적의 공격을 대장에게 맞히고 "+pars[idx]+"수 이내에 승리</div>"
}
function forecastText(u,s=state){
 const a=R.forecast(s,u.id),hit=a.hits.map(h=>R.info[s.units[h.id].kind][0]).join(" · ");
 return (a.d===4?"사방":R.dirs[a.d])+" 방향: "+R.info[u.kind][1]+" · "+(hit||"빗나감")
}
function queue(s){
 const alive=s.units.slice(1).filter(u=>u.hp);
 const simple={push:"옆 칸을 공격해 밀어냄",gun:"직선상 첫 상대에게 일격",hook:"직선상 첫 상대를 옆으로 당김",swap:"직선상 첫 상대와 자리 교환",king:"사방의 옆 칸을 공격"};
 $('queue').className='count'+alive.length;
 $('queue').innerHTML="<div class=\"qtitle\"><span>적의 행동 순서</span><small>빨간 화살표는 이번 행동 예고</small>"+(history.length&&!anim?btn('replay',"직전 수 보기",'review'):'')+'</div><div class="order">'+alive.map(u=>{
   const current=R.bearing(s,u),other=u.pattern.length>1;
   const info=R.info[u.kind];
   return '<button class="row" data-id="'+u.id+'" aria-label="'+u.id+"번 "+info[0]+' '+forecastText(u,s)+'">'+
    '<span class="num">'+u.id+'</span>'+portrait(u.kind)+'<span class="skill">'+info[1]+(alive.length<=4?'<small>'+simple[u.kind]+'</small>':'')+'</span>'+
    '<span class="dir">'+icon(current===4?'all':'up',22,'none',current)+
    (other?"<span class=\"then\">다음"+icon('up',17,'none',+u.pattern[(s.turn+1)%2])+'</span>':'')+
    '</span><span class="pick"></span></button>'
 }).join('')+'</div>';
 faces($('queue'))
}
function view(){
 const s=anim?anim.board:state;
 const actions=anim?[]:R.moves(s).filter(a=>a.source===select);
 const aim=actions.find(a=>a.cells.includes(hover));
 const hot=anim?0:rowHover||(!aim&&R.at(s,hover)?.id)||0;
 return {s,actions,aim,hot,hover,select,active:anim?.active,off:anim?.source,progress:anim?.progress||0,steal:anim?.steal,combo:anim?.combo||0}
}
function guide(title,body,cl='',cancel=false){
 const value='<h3 class="'+cl+'">'+title+(cancel?btn('cancel',"취소 ×",'cancel'):'')+'</h3><p>'+body+'</p>';
 if($('guide').innerHTML!==value)$('guide').innerHTML=value
}
function reminder(){
 if(idx===0&&state.turn===0)return "판 위의 적이나 오른쪽의 「훔치기」를 고르세요.<br>적의 공격은 다른 적에게도 맞습니다.";
 if(idx===1&&!state.turn)return "괴도 옆의 빛나는 표시로 한 걸음 이동합니다.<br>포탄은 첫 상대에게 맞으면 멈춥니다.";
 if(idx===2&&!state.turn)return "갈고리는 떨어진 상대를 코앞까지 당깁니다.<br>톱니바퀴 칸은 통과할 수 없습니다.";
 if(idx===3&&!state.turn)return "「다음」 화살표가 있는 병사는 매 수 두 방향을 번갈아 겨눕니다. 기술을 훔쳐도 방향은 바뀝니다.";
 if(idx===4&&!state.turn)return "거울을 훔치면 직선상의 상대와 자리를 바꿉니다.<br>적은 이동한 자리에서 원래 방향으로 기술을 씁니다.";
 if(state.turn===1&&idx<=2&&state.stolen>0)return "같은 적에게 연달아 훔칠 수 없습니다.<br>다음 수가 지나면 잠금이 풀립니다.";
 if(state.left===1)return "마지막 한 수입니다. 대장을 쓰러뜨리면 즉시 승리합니다.<br>실패해도 한 수 되돌릴 수 있어요.";
 return "적의 기술 하나를 훔치거나 옆의 빛나는 표시로 움직이세요.<br>적에 마우스를 올리면 기술 효과와 조준 방향을 볼 수 있습니다."
}
function refresh(){
 if(mode!=='play')return;
 const {s,actions,aim,hot,active}=view();
 $('queue').querySelector('.qtitle small').textContent=anim?"번호순으로 행동 중":aim?"빨간색은 조작 직후의 예고":"빨간 화살표는 이번 행동 예고";
 for(const row of $('queue').querySelectorAll('.row')){
  const id=+row.dataset.id,lock=id===s.stolen,off=id===(anim?.source||select);
  row.className='row'+(id===hot?' over':'')+(off?' chosen':'')+(id===active?.actor?' current':'')+(lock?' locked':'')+(!s.units[id].hp?' spent':'');
  row.querySelector('.pick').textContent=!s.units[id].hp?"격파":off?"휴식":anim?(active?.actor===id?"발동":active?.actor>id?"완료":"대기"):lock?"잠김":"훔치기";
 }
 for(const cell of $('cells').children){
  const p=+cell.dataset.p,u=R.at(s,p);
  cell.className=!anim&&(u?.id||actions.some(a=>a.cells.includes(p))||select&&p===s.units[0].p)?'go':''
 }
 if(anim)return;
 if(select){
  const u=s.units[select],info=R.info[u.kind];
  let body=info[2];
  if(aim){
   const hit=aim.hits[0];
   if(!hit)body="이쪽으로 쏘면 빗나갑니다. 기술을 빼앗긴 적은 이번에 쉬어요.";
   else{
    const v=s.units[hit.id];
    if(aim.kind==='push')body=R.info[v.kind][0]+"에게 피해 1."+(v.hp===1?"이 일격으로 격파합니다.":hit.p===hit.to?"뒤가 막혀 밀어낼 수 없습니다.":R.dirs[aim.d]+" 방향으로 한 칸 밀어냅니다.");
    else if(aim.kind==='king')body=aim.hits.map(h=>R.info[s.units[h.id].kind][0]).join(" · ")+"에게 피해 1.";
   }
  }
  guide(select+"번의 「"+info[1]+"」 훔치기",body+"<br><strong>하늘색 칸을 클릭해 발동</strong>",'',true);return
 }
 if(hot){
  const u=s.units[hot],info=R.info[u.kind];
  guide(hot+"번 "+info[0]+" · "+(hot===s.stolen?"다음 수에 잠금 해제":"클릭해 훔치기"),info[2]+"<br><strong>예고: "+forecastText(u)+'</strong>');return
 }
 if(aim){
  const after=R.preview(s,aim);
  const threat=after.units.slice(1).filter(u=>u.hp&&R.forecast(after,u.id).cells.includes(hover));
  guide("한 걸음 이동 · "+R.dirs[aim.d]+" 방향","이 수에는 아무것도 훔치지 않아 모든 적이 움직입니다.<br>"+(threat.length?"이 칸을 노리는 적: "+threat.map(u=>u.id+"번").join(" · ")+".":"클릭해 이동합니다."));return
 }
 guide(state.left===1?"마지막 한 수":state.turn?"다음 수를 고르세요":"기술을 훔치거나 한 걸음 움직이기",reminder(),state.left===1?'bad':'')
}
function updateUI(){
 status(state);queue(state);
 $('tools').innerHTML=btn('undo',icon('undo',19)+"한 수 되돌리기 <kbd>Z</kbd>")+
 btn('retry',icon('retry',18)+"다시 시작 <kbd>R</kbd>")+btn('hint',icon('hint',18)+"힌트",'hint');
 $('tools').firstChild.disabled=!history.length;
 for(const el of $('cells').children){
  const p=+el.dataset.p,u=R.at(state,p);
  el.setAttribute('aria-label',(Math.floor(p/5)+1)+"행 "+(p%5+1)+"열 "+(u?(u.id?u.id+"번 ":'')+R.info[u.kind][0]+" 남은 체력 "+u.hp:state.walls.includes(p)?"톱니바퀴":"빈 칸"))
 }
 refresh()
}
function pick(id){
 const u=state.units[id];
 if(!u?.hp)return;
 if(id===state.stolen){toast("같은 적에게 연달아 훔칠 수 없습니다. 다음 수가 지나면 잠금이 풀립니다.");return}
 select=select===id?0:id;fx(select?'select':'cancel');hover=-1;refresh()
}
function clickCell(p){
 const a=R.moves(state).find(a=>a.source===select&&a.cells.includes(p));
 if(a){commit(a);return}
 const u=R.at(state,p);
 if(u?.id){pick(u.id);return}
 if(select){pick(0);return}
 if(u)toast("괴도 옆의 빛나는 표시를 고르면 한 걸음 이동합니다.");
 else if(state.walls.includes(p))toast("톱니바퀴는 통과할 수 없습니다. 사선도 여기서 막힙니다.");
 else toast("적을 골라 기술을 훔치거나 괴도 옆의 빛나는 표시로 이동하세요.")
}
// 作戦メモでは、今の局面から一手だけ尋ねられる。
function suggest(){
 let layer=[{s:state,first:null}];
 for(let i=0;i<state.left;i++){
  const next=[],seen=new Set();
  for(const {s,first} of layer){
   const effects=new Set();
   for(const a of R.moves(s)){
    const effect=a.source+':'+(a.source?a.hits.map(h=>h.id).join(','):a.d);
    if(effects.has(effect))continue;
    effects.add(effect);
    const b=R.play(s,a.source,a.d,false).s;
    if(b.out==='win')return first||a;
    if(b.out)continue;
    const k=b.units.map(u=>u.hp?u.p+u.hp*25:-1).join(',')+':'+b.stolen;
    if(seen.has(k))continue;
    seen.add(k);next.push({s:b,first:first||a})
   }
  }
  layer=next
 }
}
function hint(more=false){
 let msg=notes[idx];
 if(more){
   const a=suggest();
   msg=a?(a.source?a.source+"번의 「"+R.info[a.kind][1]+"」을 훔쳐 "+(a.d===4?"옆의 하늘색 칸에서 ":R.dirs[a.d]+" 쪽으로 ")+"발동해 보세요.":R.dirs[a.d]+" 쪽으로 한 걸음 움직여 보세요."):
   "지금 배치로는 주어진 수 안에 이기기 어렵습니다.<br>한 수씩 돌아가 다른 방법을 써 보세요."
 }
 show('hint',eye('HINT')+'<h2>'+(more?"다음 한 수의 예시":"작전 메모")+'</h2><p>'+msg+'</p>'+
 actions(more?'':btn('more',"한 수만 보기"),btn('close',"판으로 돌아가기",'gold')),'',true)
}
function replay(){
 if(!history.length||anim)return;
 hide();Music.scene('play',idx+1);
 select=0;hover=-1;rowHover=0;
 anim={replaying:true,source:log[0].source,queue:[...(log[0].source?[null]:[]),...log],board:history.at(-1).state,final:state,combo:0};
 queue(anim.board);phase(performance.now())
}
function commit(a){
 const result=R.play(state,a.source,a.d);
 history.push({state,log});data.path.push([a.source,a.d]);save();
 select=0;hover=-1;rowHover=0;log=result.events;
 anim={source:a.source,queue:[...(a.source?[null]:[]),...log],board:state,final:result.s,combo:0};
 $('tools').firstChild.disabled=false;
 phase(performance.now())
}
function phase(now){
 const v=anim;
 if(!v.queue.length){
  state=v.final;anim=null;updateUI();
  if(state.out)result();else fx('tick');
  return
 }
 const a=v.queue.shift();v.active=a;v.steal=a?0:v.source;v.time=now;v.progress=0;v.impacted=false;
 status(v.board);refresh();
 if(!a){
   fx('steal');v.ms=360;
   guide("한 수 훔쳤다!",v.source+"번의 「"+R.info[v.board.units[v.source].kind][1]+"」을 훔쳤다.<br>이 병사는 이번에 쉰다.");return
 }
 const target=a.hits.map(h=>R.info[v.board.units[h.id].kind][0]).join(" · ");
 const ff=a.actor&&a.hits.some(h=>h.id&&h.damage);
 if(a.hits.some(h=>h.damage&&v.board.units[h.id].kind==='king'))v.combo++;
 const over=a.after.out;
 v.ms=a.kind==='cat'?280:!a.hits.length?210:over?860:ff?675:535;
 fx(a.kind==='cat'?'step':!a.hits.length?'tick':a.kind);
 const text=a.kind==='cat'?"괴도가 "+R.dirs[a.d]+" 쪽으로 한 걸음 이동.":!target?"빗나갔다.":a.kind==='swap'?target+"와 자리 교환.":a.kind==='hook'?target+"을 코앞까지 끌어당겼다.":target+"에게 피해 1.";
 guide((a.actor?a.actor+"번 "+R.info[v.board.units[a.actor].kind][0]:"괴도")+" · "+R.info[a.kind][1],
 (ff?"<strong>적끼리 명중!</strong> ":'')+text+(v.combo>=2?"<br>대장에게 "+v.combo+"연격!":''))
}
function tick(now){
 if(!anim)return;
 const v=anim,a=v.active;
 v.progress=Math.min(1,(now-v.time)/v.ms*(data.fast&&!v.replaying?2:1));
 if(v.progress>=.43&&a&&!v.impacted){
   v.impacted=true;status(a.after);
   if(a.hits.some(h=>h.damage)){
    if(a.hits.some(h=>!h.id))fx('hurt');
    else if(a.actor)fx('chain',v.combo||1);
    else fx('hit');
    if(a.after.out==='win')fx('break');
   }
 }
 if(v.progress>=1){if(a)v.board=a.after;phase(now)}
}
function skip(){
 if(!anim)return;
 anim.queue=[];phase(performance.now())
}

function command(a){
 if(a==='sound'){toggle();return}
 if(a==='speed'){
   data.fast=!data.fast;save();fx('select');$('nav').firstElementChild.innerHTML=icon('fast',18)+(data.fast?'×2':'×1');return
 }
 if(anim&&a==='replay')return;
 if(anim&&!['undo','retry'].includes(a)){skip();if(modal)return}
 if(a!=='undo')fx('select');
 switch(a){
  case 'begin':if(data.ended)intro();else if(data.started)enter(data.index,data.path);else intro();break;
  case 'first':fx('start');enter(0);break;
  case 'help':help();break;
  case 'menu':menu();break;
  case 'hint':hint();break;
  case 'more':hint(true);break;
  case 'map':map();break;
  case 'close':close();break;
  case 'cancel':pick(0);break;
  case 'undo':back();break;
  case 'replay':replay();break;
  case 'retry':enter(idx);fx('undo');break;
  case 'backtitle':title();break;
  case 'ending':fx('final');ending();break;
  case 'next':if(idx===11){fx('final');ending()}else enter(idx+1);break;
  default:if(a.startsWith('floor-'))enter(+a.slice(6));
 }
}
$('cells').innerHTML=Array.from({length:25},(_,i)=>'<button type="button" data-p="'+i+'"></button>').join('');
function hoverOn(el){
 if(modal||mode!=='play'||anim)return;
 const p=el?.closest('[data-p]'),r=el?.closest('[data-id]');
 const q=p?+p.dataset.p:-1,id=r?+r.dataset.id:0;
 if(hover===q&&rowHover===id)return;
 hover=q;rowHover=id;refresh()
}
document.addEventListener('pointerover',e=>hoverOn(e.target));
document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hoverOn(null)});
document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))hoverOn(e.target)});
document.addEventListener('pointerdown',()=>Music.unlock());
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||modal&&!$('dialog').contains(b))return;
 Music.unlock();
 if(b.dataset.cmd){command(b.dataset.cmd);return}
 if(mode!=='play'||anim||modal)return;
 if(b.dataset.p!=null)clickCell(+b.dataset.p);
 else if(b.dataset.id)pick(+b.dataset.id)
});
document.addEventListener('contextmenu',e=>{
 if(mode==='play'&&!modal){e.preventDefault();if(select&&!anim)pick(0)}
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 Music.unlock();
 const k=e.key.toLowerCase();
 if(k==='m'){toggle();return}
 if(k==='tab'&&modal){
  const items=Array.from($('dialog').querySelectorAll('button:enabled'));
  e.preventDefault();let j=items.indexOf(document.activeElement);
  items[(j<0?0:(j+items.length+(e.shiftKey?-1:1))%items.length)].focus();return
 }
 if(k==='enter'&&document.activeElement.matches('button:focus-visible')&&(!modal||$('dialog').contains(document.activeElement)))return;
 if(k==='enter'||k===' ')e.preventDefault();
 if(modal){
   if(k==='escape'&&$('dialog').querySelector('.close'))close();
   else if(k==='enter')$('dialog').querySelector('.gold')?.click();
   else if(k==='z'&&modal==='lose')back();
   else if(k==='r'&&['win','lose'].includes(modal))enter(idx);
   return
 }
 if(mode==='title'){if(k==='enter')command('begin');return}
 if(k==='z'){back();return}
 if(k==='r'){command('retry');return}
 if(anim){if(k===' ')skip();return}
 if(k==='escape'){if(select)pick(0);else menu();return}
 if(k==='h'){hint();return}
 if(/^[1-5]$/.test(k)){pick(+k);return}
 const d=['arrowup','arrowright','arrowdown','arrowleft'].indexOf(k);
 if(d>=0||k==='enter'){
   const a=R.moves(state).find(a=>a.source===select&&(a.d===d||a.d===4));
   if(a)commit(a)
 }
});
function scene(now){
 const w=innerWidth,h=innerHeight,t=now/1000;
 Scenery.draw($('sky').getContext('2d'),w,h,t,mode==='title'?data.index+1:idx+1,mode);
 const c=$('cover').getContext('2d');c.clearRect(0,0,w,h);
 if(mode==='title'||mode==='end'){
   if(mode==='title')Actors.hero(c,w*.713,h*.511+Math.sin(t*1.75)*h*.006,Math.min(w*.47,h*.75),t);
   else Morning(c,w*.739,h*.52,Math.min(w*.488,h*.83),t)
 }else{
   tick(now);
   const vm=view();
   Art.draw($('board'),vm,t);Art.effects($('effects'),vm,t);
   if(modal==='win'){
     const k=Art.ease((now-winTime)/950);
     Art.dial($('dial'),idx+k,idx+1);Art.dial($('clock'),idx+k,idx+1)
   }
 }
}
let lastFrame=0;
function frame(now){
 if(now-lastFrame>(anim?12:30)){
   lastFrame=now;scene(now)
 }
 requestAnimationFrame(frame)
}
window.addEventListener('resize',resize);
resize();Music.mute(!data.sound);title();requestAnimationFrame(frame)
})();
