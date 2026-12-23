(() => {
'use strict';
const $=id=>document.getElementById(id),R=ClockRules,L=Floors;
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
 feather:'M3 21 16 8M6 18C4 10 11 2 22 2Q22 10 17 14L12 15 14 17Q9 20 6 18Z',
 bell:'M9 4a3 3 0 0 1 6 0M3 17q3-2 3-8a6 6 0 1 1 12 0q0 6 3 8zM10 20q2 3 4 0',
 knot:'M4 20Q13 6 19 6C26 6 22 23 12 12S-2 6 3 13Q7 19 12 10L16 2M12 12L20 20',
 antlers:'M12 1l2.5 3L12 7 9.5 4ZM12 17l2.5 3-2.5 3-2.5-3ZM1 12l3-2.5L7 12l-3 2.5ZM17 12l3-2.5 3 2.5-3 2.5ZM12 12h.01',
 jump:'M12 21Q0 12 13 3M5 5L13 3L15 11M18 13L21 16L18 19L15 16Z',
 up:'M12 21V3m-7 7 7-7 7 7',all:'M12 22V2M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 map:'M2 5L8 2L16 5L22 2V19L16 22L8 19L2 22ZM8 2V19M16 5V22',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3'
};
function icon(key,size=21,fill='none',turn=0){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" style="transform:rotate('+turn*90+'deg)" fill="'+fill+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'
}
const btn=(a,text,cl='',title='')=>'<button type="button" class="'+cl+'" data-cmd="'+a+'"'+(title?' aria-label="'+title+'" title="'+title+'"':'')+'>'+text+'</button>';
// 表示する持ち主と、今使える技を分ける。シラベの技と方向は毎手変わる。
const mio=["수문지기 미오",...R.info.king.slice(1)];
const shirabe=["종지기 시라베","메아리","첫 수와 이동 직후에는 새와 시라베 모두 그림자 칼날을 써요."];
const moon=["그림자의 왕","메아리","직전 수의 기술을 같은 방향으로 되돌려 줘요. 그림자를 빼앗으면 방향을 고를 수 있어요."];
const identity=u=>u.skin==='moon'?moon:u.skin==='shirabe'?shirabe:u.skin==='mio'?mio:R.info[u.kind];
const nameOf=u=>identity(u)[0];
const portrait=(u,skill='king',ally=false)=>'<canvas data-unit="'+u+'" data-skill="'+skill+'"'+(ally?' data-ally':'')+' width="108" height="108"></canvas>';
// DOM の作り直しやフォーカス移動を伴わず、一度だけ描く挿絵も再現する。
const stills='canvas[data-mood],canvas[data-unit],[data-land],[data-guardian],.pairHelp canvas,canvas.farewell';
function paintStills(parent){
 paint(()=>{
   for(const canvas of parent.querySelectorAll(stills)){
     const ctx=Surfaces.context(canvas),d=canvas.dataset;
     ctx.clearRect(0,0,canvas.width,canvas.height);
     if(d.mood)Storybook.nox(ctx,96,97,182,0,d.mood);
     else if(d.unit)Actors.draw(ctx,d.unit,54,55,101,.2,{idle:false,skill:d.skill,ally:canvas.hasAttribute('data-ally')});
     else if(d.land)Scenery.postcard(canvas,+d.land);
     else if(d.guardian)Reunion.map(canvas,+d.guardian,freed);
     else if(canvas.classList.contains('farewell'))Reunion.farewell(canvas,freed);
     else Art.pairIcon(canvas)
   }
 })
}
const progress=Progress.open(L,R),data=progress.data,last=L.length-1;
// 解放は絵と台詞だけに使う。旧版から王城に直行した人には同じ力の刺繍が応える。
const freed={};
function reunion(){
 freed.crown=!!data.record.N06;freed.mio=!!data.record.N12;freed.echo=!!data.record.N18
}
reunion();
const helper=s=>s.loan==='echo'?(freed.echo?"시라베":"종 자수"):(freed.crown?"아르크":"뿔 자수");
const allyFace=s=>s.loan==='echo'?(freed.echo?'shirabe':'bell'):(freed.crown?'crown':'horn');
let returnFromEnd=false;
let idx=L.findIndex(l=>l.id===data.id),state,history=[],select=0,hover=-1,rowHover=0;
let mode='title',modal='',returnTo='',anim=null,log=[],noticeTimer,winTime=0;
let hold=null,redraw=true;
// WebKitでは実際にタップできても maxTouchPoints が 0 の場合がある。
const touch=navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches;
// 王城の一幕は手番に数えず、戦闘の時計・セーブの手順から切り離す。
const visitLength={N20:600,N22:1200,N24:1600};
const seenVisits=new Set();
let visit=null,afterVisit=0;
// 地図は常に現行版。旧配置に戻れるのは移行した一局とその再挑戦だけ。
const legacy=()=>data.activeRevision===1&&L[idx].revision===2;
const playing=()=>legacy()?L.legacy[data.id]:L[idx];
const best=()=>legacy()?data.archive[data.id]?.[1]:data.record[data.id];
const addition=l=>l.revision===2?"개편":l.id.startsWith('X')?"추가":'';
const extras=L.filter(addition);
function distinction(){
 const n=Math.max(0,...data.honors.clear.filter(size=>size<L.length),...data.honors.gold.filter(size=>size<L.length));
 if(!n)return '';
 return "이전 " + n + "개 스테이지 "+(data.honors.gold.includes(n)?"금빛 인장 전부 획득: 별을 꿰매는 소녀":"정복")
}
const count=()=>L.filter(l=>data.record[l.id]?.gold).length;
const cleared=i=>!!data.record[L[i].id],available=i=>data.unlocked.includes(L[i].id);
const fx=(name,n)=>Music.fx(name,n);
const warning=()=>progress.conflict?
 "다른 탭에서 기록이 바뀌어 이 탭의 저장을 중지했어요. 새로고침하면 최신 진행 상황을 불러올 수 있어요.":
 "저장할 수 없어요. 기존 기록은 그대로지만 이번 진행은 저장되지 않아요. 저장 설정을 확인하고 새로고침해 주세요.";
function save(){
 const before=progress.writable;
 progress.save();
 if(before&&!progress.writable)toast(warning())
}
const stageNo=i=>String(i+1).padStart(2,'0');
const chapters=Chapters.map((name,k)=>({name,levels:L.filter(l=>l.chapter===k+1)}));
let chapterPos=0;
function dial(id,k=0){
 const marks=chapters[L[idx].chapter-1].levels.map(l=>!!data.record[l.id]);
 paint(()=>Art.dial($(id),chapterPos+k,marks))
}
function toast(msg){
 clearTimeout(noticeTimer);$('notice').textContent=msg;
 noticeTimer=setTimeout(()=>$('notice').textContent='',progress.writable?2400:6000)
}
let density=1;
function resize(){
 redraw=true;
 // 連続リサイズ中も読み戻しは毎フレーム行わず、次の点検を早める。
 inspectAt=Math.min(inspectAt,performance.now()+150);
 endHold();
 if(visit)visit.targets=null;
 const w=innerWidth,h=innerHeight,d=density=Math.min(2,devicePixelRatio||1);
 for(const id of ['sky','cover']){
   const c=$(id),width=Math.round(w*d),height=Math.round(h*d);
   if(c.width!==width)c.width=width;
   if(c.height!==height)c.height=height
 }
 const style=document.documentElement.style;
 const compact=w/h<=.84;
 style.setProperty('--scale',compact?Math.min((w-12)/660,(h-12)/1290):Math.min((w-32)/1100,(h-20)/770));
 style.setProperty('--pocket',Math.min((w-14)/1208,(h-12)/625));
 style.setProperty('--ds',Math.min((w-20)/550,(h-24)/730));
 style.setProperty('--wide',Math.min((w-20)/(w<=790?555:760),(h-24)/(w<=790?1015:895)));
 style.setProperty('--ts',w<h?Math.min(w/650,h/1190):Math.min(w/1250,h/715));
 style.setProperty('--end',w<h?Math.min((w-16)/550,h/1230):Math.min((w-20)/1130,(h-30)/550))
 if(modal==='help')helpScroll()
}
function soundButton(){
 return btn('sound',icon(data.sound?'sound':'mute',23),'solo dark sound',data.sound?"소리 끄기(M)":"소리 켜기(M)")
}
function toggle(){
 data.sound=!data.sound;Music.mute(!data.sound);save();
 for(const b of document.querySelectorAll('button.sound')){
   b.innerHTML=icon(data.sound?'sound':'mute',23);
   b.title=data.sound?"소리 끄기(M)":"소리 켜기(M)";
   b.setAttribute('aria-label',b.title)
 }
 if(data.sound)fx('select')
}
function hide(){
 $('shade').hidden=true;modal='';$('dialog').innerHTML='';$('shade').className=''
}
function show(key,html,cls='',closable=false){
 redraw=true;
 modal=key;$('shade').hidden=false;
 $('shade').className=key==='end'?'ending':'';
 const el=$('dialog');el.className='plate '+cls;
 el.innerHTML=html+(closable?btn('close',icon('close'),'close no-bg',"닫기"):'');
 el.scrollTop=0;
 el.setAttribute('aria-label',el.querySelector('h2')?.textContent||"그림자를 꿰매는 소녀");
 el.focus({preventScroll:true});
 paintStills(el);hover=-1;rowHover=0;
}
const eye=t=>'<div class="eyebrow">'+t+'</div>';
const actions=(...a)=>'<div class="actions">'+a.join('')+'</div>';
// 表紙の月と針。金の糸で結んだ二つの輪をロゴの上に置く。
const crest='<svg id="crest" viewBox="0 0 410 114" aria-hidden="true">'+
 '<defs><linearGradient id="foil" x1=".2" y1="0" x2=".1" y2="1"><stop stop-color="#fff9c9"/><stop offset=".48" stop-color="#efb358"/><stop offset=".76" stop-color="#fffccb"/><stop offset="1" stop-color="#fdb058"/></linearGradient></defs>'+
 '<g stroke="url(#foil)" fill="none"><path d="M5 78Q37 54 89 71C180 108 197 25 144 49C108 68 198 119 264 55S263 105 322 75Q361 55 405 78" stroke-width="2.3"/>'+
 '<path d="M48 70C124 130 150 13 207 54S308 95 361 70M115 72Q166 19 200 31" stroke-dasharray="3 4"/>'+
 '<path d="M206 13A43 43 0 1 0 246 73A39 39 0 0 1 206 13" fill="url(#foil)"/>'+
 '<path d="M0 79Q20 59 55 69Q30 68 0 79M410 79Q390 59 351 69Q380 68 410 79" fill="#ffd982"/>'+
 '<path d="M26 70l9 -13l-2 11M44 65l13 -12l-4 14M384 70l-9 -13l2 11M365 65l-13 -12l4 14" fill="#b1ebe8"/>'+
 '<g transform="rotate(42 219 50)"><path d="M217 99L211 2Q218 -16 224 2Z M215 4L218 27L221 4Q218 -4 215 4" fill-rule="evenodd" fill="url(#foil)"/></g></g>'+
 '<path fill="#fff7c3" d="M213 22Q214 42 228 43Q214 45 213 65Q212 45 198 43Q212 42 213 22M101 36l3 11l9 3l-9 3l-3 11l-3 -11l-9 -3l9 -3M302 29l3 12l10 3l-10 3l-3 12l-3 -12l-10 -3l10 -3"/>'+
 '<path d="M207 85l9 12l-9 14l-9 -14Z" fill="#79fbd4" stroke="#fff4a8" stroke-width="2"/></svg>';
const nox=(mood='guide')=>'<canvas class="nox" data-mood="'+mood+"\" width=\"192\" height=\"162\" aria-label=\"녹스\"></canvas>";
function title(){
 wake();
 hide();cancelAction();mode='title';returnFromEnd=false;$('game').hidden=true;$('title').hidden=false;
 const pending=data.ended&&L.find(l=>!data.record[l.id]&&data.unlocked.includes(l.id));
 const again=data.ended&&!pending,choice=data.started&&!again;
 const caption=!data.started?"적의 그림자를 꿰매 기술을 한 번만 빌려 보세요.":
   pending?"새 스테이지　"+pending.name:
   data.ended?"금빛 인장　"+count()+' / '+L.length:
   (legacy()?"이전 배치에서 이어하기":"제"+L[idx].chapter+"장")+'　'+stageNo(idx)+'　'+L[idx].name;
 const offer=pending&&data.migrated&&addition(pending);
 $('title').innerHTML=soundButton()+
 '<small class="version">v'+document.documentElement.dataset.version+'</small>'+
 '<div id="marque"'+(choice?' class="choice"':'')+'>'+crest+
 "<h1><span>그림자를</span> <span class=\"kana\">꿰매는</span> <span>소녀</span></h1>"+eye('SHADOW STITCH')+
 '<p>'+(distinction()?'<span class="laurel">✧ '+distinction()+' ✧</span>':'')+(offer?"새 스테이지 6개와 달라진 스테이지 2개":caption)+'</p>'+
 btn(offer?'extras':pending?'chapter-'+pending.chapter:again?'restart':'begin',(pending?"새 스테이지로":again?"처음부터":data.started?"이어서":"여행 시작")+icon('next',25),'gold')+
 (choice?btn('restart',icon('feather',21)+"처음부터",'restart dark'):'')+
 '<div class="sub">'+(data.started?btn('map',icon('map')+"스테이지 선택",'dark'):'')+
 btn('help',icon('help')+"게임 방법",'dark')+'</div></div>';
 if(!progress.writable)toast(warning());
 Music.scene('title',L[idx].bgm)
}
function restartPrompt(){
 show('restart',eye("서장")+"<h2>처음부터 플레이할까요?</h2>"+
   "<p>서장부터 다시 여행을 떠납니다.<br>"+
   (data.ended?'':"1스테이지에 들어가면 현재 진행은 사라집니다.<br>")+
   "<strong>클리어 기록과 금빛 인장은 남습니다.</strong></p>"+
   actions(btn('close',"돌아가기"),btn('restart-confirm',"처음부터",'gold')),'menu confirm',true)
}
// 勝敗とは別に、実際に読んだ（または送った）ページだけにしおりを挟む。
const readPages=new Set();
const storyKey=id=>'onePromptWorlds.beyond6.story.'+id;
const visitKey=id=>'onePromptWorlds.beyond6.welcome.'+id;
let story=null;
function read(id){
 if(readPages.has(id))return true;
 try{return localStorage.getItem(storyKey(id))==='1'}catch{return false}
}
function markPage(id){
 if(read(id))return;
 readPages.add(id);
 if(progress.current())try{localStorage.setItem(storyKey(id),'1')}catch{}
}
function mayRead(id){
 const page=Tales.pages[id];
 if(id==='prologue')return true;
 if(page.after)return !!data.record[page.after];
 return read(id)||!!data.record[id]||data.started&&data.id===id
}
function album(){
 const list=Object.entries(Tales.pages).map(([id,page],index)=>{
  const open=mayRead(id);
  const glyph=!open?icon('lock',22):page.actor?portrait(page.actor):icon('feather',26);
  const caption=page.label.startsWith("제")?"제"+page.chapter+"장":page.label;
  return '<button '+(open?'data-cmd="read-'+id+'"':'disabled')+'><i>'+glyph+'</i><span><small>'+String(index+1).padStart(2,'0')+'　'+caption+'</small>'+
    '<b>'+(open?page.title:"잠김")+'</b></span>'+(open?icon('next',17):'')+'</button>'
 }).join('');
 show('album','<h2>'+icon('feather',25)+"여행 그림책</h2><div class=\"leaves\">"+list+'</div>'+
   actions(btn('close',"지도로 돌아가기"),btn('read-all',"처음부터 읽기",'gold')),'album',true)
}
function openPage(id,review=false,retell=false,tail=[]){
 const page=Tales.edition(id,freed),opening=id==='prologue',lastPage=id==='epilogue';
 const label=tail.length?"다음 페이지":review?"그림책으로 돌아가기":lastPage?"결말로":opening?"별빛 마을로":page.actor?"도전하기":"다음 스테이지";
 const name=opening&&!review?'first':'story-next';
 const text=page.lines.map(([,line,speaker])=>'<p>'+(speaker?'<b>'+speaker+'</b>':'')+line+'</p>').join('');
 const art='<div class="print"><canvas width="1200" height="840" role="img" aria-label="'+page.alt+'"></canvas>'+
   (page.time?'<i class="strand" aria-hidden="true"><i></i></i>':'')+'</div>';
 const controls=soundButton()+(page.time?btn('finish-page',"다음 그림",'leafKey dark'):'')+
   btn(name,label+icon('next',19),'gold');
 Music.cancel();
 show('story',art+'<div class="verse">'+eye(page.label)+'<h2>'+page.title+'</h2><div class="words">'+text+'</div>'+
  '<div class="leafControls">'+controls+'</div></div>','story',opening||review);
 const root=$('dialog');
 root.dataset.story=id;
 story={id,page,review,retell,tail,ms:0,last:performance.now(),still:false,canvas:root.querySelector('canvas'),
   thread:root.querySelector('.strand>i'),lines:root.querySelectorAll('.words p')};
 paintPage();
 if(!page.time)root.classList.add('is-still')
}
function paintPage(){
 const {id,ms,page,canvas,thread,lines}=story;
 paint(()=>Tales.paint(canvas,id,ms,freed));
 if(!thread)return;
 thread.style.width=100*ms/page.time+'%';
 for(const [i,line] of lines.entries()){
   const at=page.lines[i][0];
   line.classList.toggle('spoken',ms>=at&&ms<(page.lines[i+1]?.[0]??page.time));
   // こだまや答えを、先に文字で明かさない。送り操作では全行を表示する。
   line.classList.toggle('unspoken',ms<at)
 }
}
function advancePage(now,restore){
 if(story.still||!story.page.time){if(restore)paintPage();return}
 const v=story,prior=v.ms;
 v.ms=Math.min(v.page.time,v.ms+Math.max(0,now-v.last));v.last=now;
 if(v.ms===v.page.time){finishPage();return}
 // 連続してフレームが抜けても、古い音をまとめて鳴らさない。
 const cue=v.page.cues.find(([at])=>prior<at&&at<=v.ms&&v.ms-at<180);
 if(cue)fx(cue[1]);
 paintPage()
}
function finishPage(){
 Music.cancel();
 if(!(story.retell&&story.id==='prologue'))markPage(story.id);
 story.ms=story.page.time;story.still=true;paintPage();
 $('dialog').classList.add('is-still');
 $('dialog').querySelector('.leafKey').textContent="한 번 더"
}
function leavePage(){
 Music.cancel();story=null;
 Fable.release();Crossing.release();
 $('dialog').removeAttribute('data-story');
 $('dialog').classList.remove('story','is-still');
 hide()
}
function nextPage(){
 const {id,review,retell,tail}=story;
 // 序章の途中で表紙に戻った場合は、前の冒険をそのまま続けられる。
 if(id==='prologue'&&retell&&!progress.restart()){
   leavePage();title();return
 }
 markPage(id);leavePage();
 if(tail.length){openPage(tail[0],review,retell,tail.slice(1));return}
 if(review)album();
 else if(id==='epilogue'){ending();fx('final')}
 else if(id==='prologue'){enter(0);fx('start')}
 else if(visitLength[id])welcome(retell)
}
function turnPage(){
 if(story.page.time&&!story.still)finishPage();else nextPage()
}
function toEnding(completed=false){
 if(completed){data.ended=true;delete data.retold;save()}
 if(data.record.N24)openPage('release',false,false,['epilogue']);
 else{ending();fx('final')}
}
function help(){
 returnTo=modal;
 show('help','<h2>'+nox('wink')+"녹스의 안내서</h2><div class=\"explain\">"+
 "<div><b>승리 조건</b>제한 수 안에 그림자 주인을 쓰러뜨리세요. 동시 격파도 승리예요. 다른 적의 공격을 주인에게 맞히고 목표 수 안에 이기면 금빛 인장을 받아요!</div>"+
 "<div><b>그림자 꿰매기</b>적을 선택한 뒤 하늘색 칸을 누르면 리라가 있는 자리에서 기술을 써요. 그 적은 이번 수에 쉬어요. 다음 수에는 잠겨서 그림자를 빼앗을 수 없지만, 적은 공격해요.</div>"+
 "<div><b>한 걸음 옮기기</b>그림자를 고르지 않은 채 옆에 빛나는 별을 누르세요.</div>"+
 "<div><b>빨간 예고</b>적은 번호 순서로 공격해요. 밀려나도 공격 방향은 그대로예요. "+
 (touch?"칸을 길게 누르면 리라가 행동한 직후의 상황을 미리 보여 줘요.":"이동할 칸에 마우스를 올리면 리라가 행동한 직후의 상황을 미리 보여 줘요.")+'</div>'+
 "<div class=\"pairHelp\"><canvas width=\"120\" height=\"120\" aria-hidden=\"true\"></canvas><span><b>짝 문양</b>공격이 한쪽만 지나면 빈 칸을 때려도 다른 쪽의 말이 피해 1을 입어요. 리라도 피해를 입을 수 있어요. 이동, 실 당기기, 거울 건너기로는 피해가 전달되지 않아요.</span></div></div>"+
 '<div class="skilllist">'+['push','gun','hook','jump','swap','king','crown','mio','echo','shirabe'].map(k=>{
   const info=k==='mio'?mio:k==='shirabe'?shirabe:k==='echo'?["메아리새","메아리","직전 기술을 같은 방향으로 되돌려 줘요. 그림자를 빼앗으면 방향을 다시 고를 수 있어요."]:R.info[k];
   return '<span>'+portrait(k)+'<em>'+info[0]+'</em><b>'+info[1]+'</b>'+info[2]+'</span>'
 }).join('')+'</div>'+
 "<div class=\"explain\"><div><b>왕성의 도움</b>금빛 패에서 그림자를 빌려도 적은 아무도 쉬지 않아요. 다음 수에는 같은 패를 쓸 수 없어요.</div>"+
 (touch?"<div>길게 누른 뒤 손을 떼고 탭하면 기술을 써요. [선택 취소]로 다시 고를 수 있어요.</div>":
 "<div>숫자 키로 선택하고 방향키로 기술을 쓰거나 이동하세요. 사방 공격은 Enter로도 쓸 수 있어요.<br>오른쪽 클릭 또는 Esc: 선택 취소 / Z: 되돌리기 / R: 다시 시작 / H: 힌트 / Space: 연출 넘기기</div>")+'</div>'+
 actions(btn('close',"알겠어요",'gold')),'help',true);
 helpScroll()
}
function helpScroll(){
 const el=$('dialog');
 el.querySelector('.scrollHint')?.remove();
 if(el.scrollHeight>el.clientHeight+1&&getComputedStyle(el).overflowY==='auto'){
   el.querySelector('h2').insertAdjacentHTML('beforeend',"<small class=\"scrollHint\">아래로 ↓</small>")
 }
}
// 地図の閲覧中は進行と盤面に触れない。戻る先は最初に開いた画面だけ。
function map(chapter=0){
 if(modal!=='map'&&modal!=='album')returnTo=modal;
 const next=L.findIndex((l,i)=>available(i)&&!cleared(i));
 const total=L.filter((_,i)=>cleared(i)).length;
 const current=data.ended?-1:idx;
 const picture=n=>'<canvas data-land="'+n+'" width="960" height="420" aria-hidden="true"></canvas>'+
   (n<=3?'<canvas data-guardian="'+n+'" width="360" height="300" aria-hidden="true"></canvas>':'');
 const star=g=>icon('star',17,g?'currentColor':'none');
 const stats=levels=>"<span class=\"stats\">클리어 "+levels.filter(l=>data.record[l.id]).length+' / '+levels.length+
   '<span>'+star(true)+" 금빛 인장 "+levels.filter(l=>data.record[l.id]?.gold).length+' / '+levels.length+'</span></span>';
 function panel(ch,k){
   const n=k+1,here=ch.levels.includes(L[current]),ahead=ch.levels.includes(L[next]);
   const nodes=ch.levels.map(l=>{
    const r=data.record[l.id];
    return '<i class="'+(r?.gold?'gilt':r?'done':l===L[next]?'beacon':'')+'"></i>'
   }).join('');
   const badge=(here?"현재 위치":'')+(here&&ahead?' ・ ':'')+(ahead?"다음: "+stageNo(next):'');
   return btn('chapter-'+n,picture(n)+"<span class=\"landtext\"><span class=\"chapterNo\">제"+n+"장</span>"+
    '<b>'+ch.name+'</b><span class="thread" aria-hidden="true">'+nodes+'</span>'+stats(ch.levels)+'</span>'+
    (badge?'<span class="pin">'+badge+'</span>':!ch.levels.some(l=>available(L.indexOf(l)))?'<span class="pin sealed">'+icon('lock',14)+" 잠김</span>":''),
    'land'+(here?' here':'')+(ahead?' ahead':''))
 }
 function place(l){
   const i=L.indexOf(l),r=data.record[l.id],open=available(i),old=data.archive[l.id]?.[1];
   const tag=data.migrated&&addition(l);
   const past=old?"<small class=\"pastRecord\">이전 배치 "+(old.gold?"★ 금빛 인장":"클리어")+" · 최소 "+old.steps+"수</small>":'';
   const here=current===i?(legacy()?"이전 배치의 현재 위치":"현재 위치")+' ・ ':'';
   const goal=r?.gold?"획득 완료":r&&r.steps<=l.par?"주인에게 적 공격 맞히기":l.par+"수 이내";
   const boss=l.boss||l.enemies.find(([kind])=>R.isLord(kind)&&kind!=='king')?.[0];
   const label=!open?"잠김":r?"클리어":i===next?"다음 도전":"미클리어";
   return '<button data-stage="'+l.id+'" '+(open?'data-cmd="floor-'+i+'"':'disabled')+' class="stop'+(boss?' boss':'')+(current===i?' here':'')+(i===next?' ahead':'')+'">'+
    '<span class="ordinal">'+stageNo(i)+'</span>'+portrait(boss||l.enemies[0][0])+
    '<span class="stopText"><b>'+l.name+(tag?'<em class="added">'+tag+'</em>':'')+(boss?'<em>'+icon('crown',14)+"우두머리</em>":'')+'</b><small>'+here+label+(r?"　최소 "+r.steps+"수":'')+'</small>'+past+'</span>'+
    '<span class="seal'+(r?.gold?' gilt':'')+'">'+(!open?icon('lock',19):star(r?.gold))+
    (open?goal:'')+'</span></button>'
 }
 const ch=chapters[chapter-1],list=ch?.levels||(chapter==='extra'?extras:null);
 const heading='<div class="chartTitle"><h2>'+icon('map',23)+(ch?"스테이지 선택":list?"새로운 여정":"여행 지도")+'</h2>'+stats(L)+'</div>';
 const ribbon=data.migrated?'<div class="ribbon">'+(distinction()?'<span>'+distinction()+'</span>':'')+
   (!list?btn('extras',"6개 추가 · 2개 개편"+icon('next',17),'dark'):'')+'</div>':'';
 const content=list?(ch?'<div class="horizon">'+picture(chapter)+"<div>제"+chapter+"장<b>"+ch.name+'</b>'+stats(list)+'</div></div>':
   "<div class=\"newRoute\">6개 추가 · 2개 개편"+stats(list)+'</div>')+
   '<div class="goldRule">'+star(true)+" 한 번의 클리어에서 목표 수를 지키고 다른 적의 공격을 주인에게 맞히세요.</div>"+
   (legacy()?"<div class=\"oldTurn\">스테이지를 고르면 이전 배치에서의 진행을 끝내고 새 배치에서 시작합니다.</div>":'')+
   '<div class="stops">'+list.map(place).join('')+"</div><div class=\"caution\">고른 스테이지를 처음부터 시작합니다. 현재 진행은 사라집니다.</div>":
   '<div class="lands">'+chapters.map(panel).join('')+'</div>';
 show('map',heading+ribbon+content+actions(list?btn('chapter-0',icon('next',18,'none',2)+"장 선택"):btn('close',"돌아가기"),
   list?'':btn('album',icon('feather',18)+"여행 그림책"),!list&&data.ending?btn('ending',"결말 보기"):'',list?btn('close',"지도 닫기",'gold'):''),
   list?'atlas full':'atlas',true);
 const dialog=$('dialog');
 // 章末もすぐ押せる位置へ。スクロールするのは地図の内側だけ。
 const focus=dialog.querySelector('.stop.here')||dialog.querySelector('.stop.ahead');
 if(focus&&focus.offsetTop+focus.offsetHeight>dialog.clientHeight)
   dialog.scrollTop=focus.offsetTop+focus.offsetHeight-dialog.clientHeight+16;
}
function menu(){
 show('menu',eye("일시정지")+"<h2>잠깐 쉬어 가기</h2><p>"+(progress.writable?"현재 수까지 자동 저장되었어요.":warning())+'</p>'+
 actions(btn('backtitle',"타이틀"),btn('map',"스테이지 선택"),btn('close',"계속하기",'gold'))+
 (progress.writable?btn('reset',"기록 초기화",'plain'):''),'menu',true)
}
function resetPrompt(final){
 // 連打で確定しないよう、次へ進むボタンと消去ボタンの位置を分ける。
 const back=btn('close',"취소",'gold');
 show(final?'reset-final':'reset',eye(final?"초기화　2 / 2":"초기화　1 / 2")+
   (final?"<h2>정말 지울까요?</h2><p>‘그림자를 꿰매는 소녀’의 기록을 지웁니다.<br><strong>지운 기록은 복구할 수 없습니다.</strong></p>"+
      actions(back,btn('reset-confirm',"기록 지우기",'erase')):
    "<h2>기록 초기화</h2><p>이 브라우저의 플레이 기록, 금빛 인장,<br>그림책 책갈피, 설정을 지웁니다.</p>"+
    "<p>기록을 남기고 다시 플레이하려면<br>타이틀에서 <strong>[처음부터]</strong>를 고르세요.</p>"+
      actions(btn('reset-next',"다음"),back)),'menu confirm',true)
}
function resetRecords(){
 const keys=[...Object.keys(Tales.pages).map(storyKey),...Object.keys(visitLength).map(visitKey)];
 if(!progress.reset(keys)){menu();return}
 readPages.clear();seenVisits.clear();reunion();
 idx=chapterPos=select=0;state=null;history=[];log=[];returnTo='';
 title();Music.mute(!data.sound);toast("기록을 초기화했어요.")
}
function close(){
 if(modal==='reset'||modal==='reset-final'){menu();return}
 if(modal==='album'){map();return}
 if(story){const review=story.review;leavePage();if(review)album();return}
 const old=modal;hide();if((old==='map'||old==='help')&&returnTo){
  const key=returnTo;returnTo='';
  if(key==='menu')menu();else if(key==='end')ending();else if(key==='win'||key==='lose')result()
 }
 if(mode==='play'&&!modal)updateUI()
}
function endText(home){
 return '<p class="scene">'+(home?"검은 꼬리가 아침 바람에 흔들렸다.\n":"왕국에 아침이 찾아왔다.\n")+
 "사람도, 마물도 저마다의 그림자와 함께 걷기 시작했다.</p>"
}
function ending(){
 // 地図からの再閲覧では挑戦中の盤面・履歴や、旧版の終幕の記録を上書きしない。
 if(mode!=='end')returnFromEnd=mode==='play'&&!state.out;
 cancelAction();mode='end';$('game').hidden=true;$('title').hidden=true;
 Music.scene('end',L[last].bgm);
 const home=data.record.N24;
 show('end',eye("종장")+"<h2>둘이서 돌아가는 길</h2>"+
   (home?"<canvas class=\"farewell\" width=\"960\" height=\"240\" aria-label=\"세 땅을 지나 돌아가는 길\"></canvas>":'')+endText(home)+
 '<div class="medal">'+icon('star',23,'currentColor')+" 금빛 인장　"+count()+' / '+L.length+(count()===L.length?"　별을 꿰매는 소녀":'')+'</div>'+
   (distinction()?'<div class="heritage">'+distinction()+'</div>':'')+
   actions(returnFromEnd?btn('resume',"게임판으로 돌아가기"):btn('backtitle',"타이틀"),btn('map',"스테이지 선택",'gold')),'end'+(home?' home':''));
}
function enter(i,path=[],route='map'){
 Art.dropTiles();wake();
 clearTimeout(noticeTimer);$('notice').textContent='';
 const target=L[i];
 if(!(['resume','retry'].includes(route)&&target.id===data.id))data.activeRevision=target.revision||1;
 hide();mode='play';returnFromEnd=false;idx=i;data.id=target.id;data.started=true;data.ended=false;data.path=[];
 const floor=playing(),ch=chapters[floor.chapter-1];
 state=R.start(floor);history=[];log=[];cancelAction();select=0;hover=-1;rowHover=0;
 for(const [src,d] of path){
  if(!R.moves(state).some(a=>a.source===src&&a.d===d))break;
  history.push({state,log});data.path.push([src,d]);const r=R.play(state,src,d);state=r.s;log=r.events
 }
 $('title').hidden=true;$('game').hidden=false;
 $('floorName').textContent=floor.name;
 chapterPos=ch.levels.indexOf(target);
 $('floorNo').textContent=(legacy()?"이전 배치에서 이어하기":"제"+floor.chapter+"장 "+ch.name)+'　'+stageNo(i)+' / '+L.length;
 $('hours').innerHTML=ch.levels.map(l=>'<span class="'+(l===target?'now':data.record[l.id]?'past':'')+'"></span>').join('');
 $('nav').innerHTML=btn('speed',icon('fast',18)+(data.fast?'×2':'×1'),'dark',"연출 속도 바꾸기")+
 btn('help',icon('help',20)+"게임 방법",'dark')+soundButton()+btn('menu',icon('menu',23),'solo dark',"메뉴");
 // 「はじめから」の旅だけ、順路で出会う場面を一度ずつ再生する。
 // 絵本の開放や以前のクリア記録とは別に、この旅で上映した面を覚える。
 const pages=Object.keys(Tales.pages).filter(id=>id===floor.id||
   (route==='next'&&i>0&&Tales.pages[id].after===L[i-1].id));
 const retell=route==='next'&&data.retold!==undefined&&!data.retold.includes(floor.id)&&
   !!(pages.length||visitLength[floor.id]);
 if(retell)data.retold.push(floor.id);
 dial('clock');updateUI();Music.scene('play',L[idx].bgm);save();
 if(!progress.writable)toast(warning());
 if(state.out){result();return}
 if(state.turn||route==='retry')return;
 const queue=pages.filter(id=>retell||route!=='resume'&&!cleared(i)&&!read(id));
 if(queue.length){openPage(queue[0],false,retell,queue.slice(1));return}
 if(visitLength[floor.id])welcome(retell)
}
// 旧版から王城へ直行した場合は、後で本人を救ったときにその姿も一度だけ見せる。
function welcome(manual){
 const id=L[idx].id,total=visitLength[id];
 if(!total||state.turn||anim||modal)return;
 const key=visitKey(id);
 const cast=id==='N24'?['crown','mio','echo']:['mio'];
 const mark=cast.map(k=>Number(freed[k])).join('');
 if(!manual){
   if(seenVisits.has(key+mark))return;
   try{if(localStorage.getItem(key)===mark)return}catch{}
 }
 select=rowHover=0;hover=-1;
 afterVisit=0;visit={id,total,key,mark,ms:0,p:0,last:performance.now()};
 $('game').classList.add('visiting');
 $('cover').classList.toggle('giving',id==='N24');
 $('queue').querySelector('.welcome').textContent="연출 넘기기";
 refresh();fx('spring')
}
function finishVisit(skip){
 const {key,mark}=visit;
 seenVisits.add(key+mark);
 if(progress.current())try{localStorage.setItem(key,mark)}catch{}
 if(skip)Music.cancel();
 // 台詞を少し残す間も操作可能。自分に返る紋と王の予告の説明に自然に戻る。
 afterVisit=skip?0:performance.now()+1900;visit=null;
 $('game').classList.remove('visiting');
 $('cover').classList.remove('giving');
 const review=$('queue').querySelector('.welcome');
 review.textContent="함께 싸운 장면 다시 보기";
 // 見返しや送りの直後に数字キー→Enter で技を使うとき、前のボタンを再度押さない。
 if(document.activeElement?.closest('#queue button,#cells button'))document.activeElement.blur();
 refresh()
}
function advanceVisit(now){
 if(document.hidden)return;
 const v=visit,prev=v.p;
 v.ms+=Math.max(0,now-v.last);v.last=now;
 v.p=Math.min(1,v.ms/v.total);
 if(v.p>=1){finishVisit(false);return}
 if(prev<.75&&v.p>=.75)fx(v.id==='N24'?'unite':'bloom');
 else if(prev<.42&&v.p>=.42)fx('streams')
}
function greeting(){
 const id=L[idx].id;
 if(id==='N24'&&freed.mio&&freed.crown&&freed.echo){
   guide(nox('wink')+"녹스　수호자들의 협력","“다들 스스로 와 준 거야!”<br>리라 “응. 힘을 빌려줘.”",'noxTip')
 }else if(id==='N22'&&freed.mio){
   guide(portrait('mio','king',true)+"수문지기 미오　별자리 지도의 방","“떨어져 있어도 물결은 닿아.”<br>리라 “미오…! 고마워.”",'noxTip')
 }else if(id==='N20'&&freed.mio&&visit){
   guide(portrait('mio','king',true)+"수문지기 미오","“물길을 열게.”",'noxTip')
 }else return false;
 return true
}
function back(){
 if(!history.length)return;
 cancelAction();hide();const h=history.pop();state=h.state;log=h.log;data.path.pop();select=0;hover=-1;rowHover=0;
 updateUI();Music.scene('play',L[idx].bgm);fx('undo');save()
}
function nextPlace(){
 const next=L[idx+1];
 const label=next.chapter===L[idx].chapter?"다음 무대":"제"+next.chapter+"장: "+Chapters[next.chapter-1];
 return label+'　'+next.name
}
function result(){
 const won=state.out==='win',s=state;
 if(won){
  const floor=playing(),old=best(),quick=s.turn<=floor.par,cross=s.cross>0,gold=quick&&cross;
  const record={steps:Math.min(old?.steps||Infinity,s.turn),gold:gold||!!old?.gold};
  if(legacy())(data.archive[floor.id]??={})[1]=record;
  else data.record[floor.id]={...record,revision:floor.revision||1};
  save();reunion();
  const check=(ok,label)=>'<span class="'+(ok?'met':'missing')+'"><i aria-label="'+(ok?"달성":"미달성")+'">'+(ok?'✓':"×")+'</i>'+label+'</span>';
  const medal=gold?"금빛 인장을 획득했어요":old?.gold?"이번에는 미달성. 이전에 얻은 금빛 인장은 남아요.":"금빛 인장 조건: 한 번의 도전에서 두 가지를 모두 달성하세요";
  winTime=performance.now();
  show('win',eye((legacy()?"이전 배치 · ":"스테이지 ")+stageNo(idx)+'  /  '+L.length)+'<div class="celebration"><canvas id="dial" width="320" height="320"></canvas>'+nox('joy')+'</div>'+
   '<h2>'+(R.king(s).skin==='moon'?"왕에게 닿은 마지막 한 수":R.king(s).skin==='shirabe'?"종지기 시라베를 해방했어요":R.king(s).skin==='mio'?"수문지기 미오를 해방했어요":R.king(s).kind==='crown'?"숲의 수호자를 해방했어요":"그림자의 지배를 풀었어요")+'</h2>'+
   '<p class="scene">'+floor.scene+'</p>'+
   "<div class=\"tally\"><span>사용한 수<b>"+s.turn+"</b></span><span>적 공격 명중<b>"+s.cross+"</b></span><span>받은 피해<b>"+(2-s.units[0].hp)+'</b></span></div>'+
   '<div class="medal '+(gold?'':'dim')+'">'+icon('star',19,gold?'currentColor':'none')+' '+medal+'</div>'+
   '<div class="checks">'+check(quick,floor.par+"수 이내")+check(cross,"다른 적의 공격을 주인에게 맞히기")+'</div>'+
   '<p class="next">'+(idx===last?"검은 달 너머로":nextPlace())+'</p>'+
   actions(btn('retry',"한 번 더"),btn('next',(idx===last?"결말 보기":"다음으로")+icon('next'),'gold'))+btn('replay',"한 수 다시 보기",'plain')+btn('map',"스테이지 선택",'plain'),'win');
  dial('dial');
 }else{
  const death=state.out==='ko',e=log.at(-1);
  const who=e.actor?e.actor+"번 · "+nameOf(s.units[e.actor]):"리라 자신";
  const through=e.hits.some(h=>h.id===0&&h.via);
  const why=death?who+"의 ‘"+R.info[e.kind][1]+(through?(e.actor?"’ 공격이 문양을 타고 리라에게 닿았어요.":"’ 공격이 짝 문양을 타고 되돌아왔어요."):"’ 공격으로 체력이 다했어요."):
    "남은 수를 모두 썼어요. 그림자 주인의 남은 체력: "+R.king(s).hp+".";
  show('lose',eye("다시 도전")+'<h2>'+(death?"리라, 잠깐 쉬어 가자":"그림자가 차올랐어요")+'</h2><p>'+why+'</p>'+
   '<div class="advice">'+nox('wink')+"<div><b>녹스</b>실이 엉키면 한 코 풀어 보자.<br>봐, 아직 다른 수가 있어.</div></div>"+
   actions(btn('retry',"다시 시작"),btn('undo',icon('undo')+"한 수 되돌리기",'gold'))+
   btn('replay',"한 수 다시 보기",'plain')+btn('map',"스테이지 선택",'plain'),'lose')
 }
 Music.scene(won?'win':'lose',L[idx].bgm);fx(won?'clear':'fail')
}

function status(s){
 const lord=R.king(s);
 const lives=(u,who)=>'<span class="'+u.kind+'"><label>'+who+'</label>'+Array.from({length:u.max},(_,i)=>icon('heart',18,i<u.hp?'currentColor':'none')).join('')+'</span>';
 const royal=lord.skin==='moon';
 $('stats').innerHTML='<div class="bar"><div class="goal">'+icon('crown',26)+(royal?"그림자의 왕 해방하기":"그림자 주인 쓰러뜨리기")+'</div><span class="remain '+(s.left===1?'last':'')+"\">남은 수 <b>"+s.left+"</b></span></div>"+
 '<div class="life">'+lives(s.units[0],"리라")+lives(lord,royal?"그림자의 왕":lord.skin==='shirabe'?"시라베":lord.skin==='mio'?"미오":lord.kind==='crown'?"아르크":"그림자 주인")+'</div>'+
 '<div class="contract">'+icon('star',14,best()?.gold||s.cross&&s.turn<=playing().par?'currentColor':'none')+(best()?.gold?" 금빛 인장 획득 완료":" 금빛 인장")+"　주인에게 적의 공격을 맞히고 "+playing().par+"수 이내 클리어</div>"
}
function blocked(a){
 return !a.cells.length&&(R.isLeap(a.kind)||a.after.units[a.actor].kind==='echo')
}
function forecastText(u,s=state){
 const a=R.forecast(s,u.id),hit=a.hits.map(h=>(h.via?"문양 →":'')+(h.id===a.actor?"자신":nameOf(s.units[h.id]))).join(" · ");
 return (a.d===4?'':R.dirs[a.d]+" 방향: ")+R.info[a.kind][1]+'　'+(hit||(!a.cells.length&&u.kind==='echo'?"불발":R.isLeap(a.kind)&&!a.cells.length?"착지 불가":"빗나감"))
}
function arrowIcon(kind,d){
 return icon(kind==='crown'?'antlers':d===4?'all':kind==='jump'?'jump':'up',22,'none',d)
}
// 札の上段はこの手の予告。下段だけに、次に記憶する技の候補を添える。
function echoLabel(row,s,aim,preview){
 const next=row.querySelector('.reply');
 if(!next)return;
 const id=+row.dataset.id,u=s.units[id];
 const off=id===(anim?.source||select);
 const noRange=!off&&preview.units[id].hp&&!R.forecast(preview,id).cells.length;
 const pending=anim?anim.final.memory:aim?R.remember(aim):null;
 const [kind,d]=pending||[];
 const text=noRange&&(!pending||s.left<=1)?"지금은 불발":s.left<=1?"마지막 수":
   pending?"다음: "+R.info[kind][1]+['↑','→','↓','←','✛'][d]:"다음: 리라의 기술";
 row.classList.toggle('noRange',!!noRange);
 next.textContent=text;
 next.classList.toggle('lit',!!pending&&s.left>1);
 return "메아리　"+(off?"휴식　빌릴 기술: "+R.info[R.skill(s,u)][1]:"이번: "+forecastText(u,preview))+'　'+text
}
function aidCard(s){
 if(!s.loan)return '';
 const kind=R.skill(s,R.provider(s,5));
 const name=helper(s);
 return '<button class="row loan" data-id="5" data-loan="'+s.loan+'">'+
  '<span class="knot">'+icon('knot',21)+"도움</span>"+portrait(allyFace(s),kind,true)+
  '<span class="skill">'+R.info[kind][1]+'<small>'+name+(R.isFour(kind)?'':"<span> · 방향 선택</span>")+'</small></span>'+
  '<kbd>5</kbd><span class="pick"></span></button>'
}
function queue(s){
 const alive=s.units.slice(1).filter(u=>u.hp);
 const simple={crown:"사방으로 두 칸 떨어진 적을 타격",jump:"두 칸 떨어진 적만 타격",push:"옆 칸을 타격하고 밀어냄",gun:"직선상 가장 가까운 적을 타격",hook:"직선상 가장 가까운 적을 옆 칸으로 당김",swap:"직선상 가장 가까운 적과 자리 교환",king:"사방의 옆 칸을 동시에 타격"};
 const count=alive.length+Number(!!s.loan);
 const review=history.length&&!anim?btn('replay',"한 수 다시 보기",'review'):
   !s.turn&&!anim&&visitLength[L[idx].id]?btn('welcome',"함께 싸운 장면 다시 보기",'review welcome'):'';
 $('queue').className='count'+count+(s.loan?' aided':'');
 $('queue').innerHTML="<div class=\"qtitle\"><span>적의 행동 순서</span><small>빨간색: 이번 수 예고</small>"+review+'</div><div class="order">'+alive.map(u=>{
   const current=R.bearing(s,u),other=u.pattern.length>1;
   const kind=R.skill(s,u),echo=u.kind==='echo';
   const skill=R.info[kind][1],arrow=arrowIcon(kind,current);
   const chime=u.skin==='moon';
   const label=echo?'<span class="skill"><span class="echoNow">'+skill+arrow+'</span><span class="echoThen'+(chime?' chime':'')+'">'+icon(chime?'bell':'feather',14)+'<span class="reply"></span></span></span>':
    '<span class="skill">'+skill+(count<=4?'<small>'+simple[kind]+'</small>':'')+'</span>'+
    '<span class="dir">'+arrow+(other?"<span class=\"then\">다음"+icon('up',17,'none',+u.pattern[(s.turn+1)%2])+'</span>':'')+'</span>';
   return '<button class="row" data-id="'+u.id+'"'+(echo?' data-echo="true"':'')+' aria-label="'+u.id+"번 "+nameOf(u)+' '+forecastText(u,s)+'">'+
    '<span class="num">'+u.id+'</span>'+portrait(u.skin||u.kind,kind)+label+
    '<span class="pick"></span></button>'
 }).join('')+aidCard(s)+'</div>';
 paintStills($('queue'))
}
function view(){
 const s=anim?anim.board:state;
 const actions=anim?[]:R.moves(s).filter(a=>a.source===select);
 // 王城で四方を選んだ時点で、タッチでも紋の戻りと王の次の技まで読める。
 const aim=s.loan&&actions[0]?.d===4?actions[0]:actions.find(a=>a.cells.includes(hover));
 const hot=anim?0:rowHover||(!aim&&R.at(s,hover)?.id)||0;
 return {s,freed,visit,firstRipple:!!anim?.active&&anim.active===anim.firstRipple,
   actions,aim,hot,hover,select,active:anim?.active,off:anim?.source,motion:anim?.motion,progress:anim?.motion.progress||0,spell:anim?.steal?anim.queue[0]:null,steal:anim?.steal,combo:anim?.combo||0}
}
function guide(title,body,cl='',cancel=false){
 const value='<h3 class="'+cl+'">'+title+(cancel?btn('cancel',"선택 취소 ×",'cancel'):'')+'</h3><p>'+body+'</p>';
 if($('guide').innerHTML!==value){$('guide').innerHTML=value;if(cl==='noxTip')paintStills($('guide'))}
}
function reminder(){
 if(L[idx].id==='N20'&&!state.turn)return freed.crown?"금빛 패로 아르크의 그림자도 빌릴 수 있어.<br>도움을 빌리면 쉬는 적은 없어.":L[idx].tip;
 if(L[idx].id==='N22'&&!state.turn)return (freed.mio?"“떨어져 있어도 물결은 닿아.”<br>":'')+L[idx].tip;
 if(L[idx].id==='N24'&&!state.turn)return "왕은 직전 기술을 같은 방향으로 되돌려 줘.<br>"+L[idx].tip;
 if(!state.turn&&playing().tip)return playing().tip;
 if(L[idx].id==='N22'&&state.turn===1&&state.stolen!==5&&freed.echo)
  return "시라베 “안녕! 이번에는 내가 먼저 할게.”<br>“…안녕! 내가 메아리치고 있어.”";
 if(['N14','X31'].includes(L[idx].id)&&state.turn===1&&state.memory[1]!==4){
  const [k,d]=state.memory;
  return "이번 메아리: ‘"+R.info[k][1]+"’, 방향: "+R.dirs[d]+".<br>새의 그림자를 빌리면 방향을 다시 고를 수 있어."
 }
 if(state.turn===1&&['O01','O02','O03'].includes(L[idx].id)&&state.stolen>0)return "돌아간 그림자는 잠깐 주인에게 단단히 묶여. 다음 수가 지나면 잠금이 풀려.";
 if(state.left===1)return "그림자에 완전히 지배되기 전에 주인을 쓰러뜨리자.<br>늦었다면 한 수 되돌릴 수 있어.";
 const check=touch?"적을 길게 누르면 기술과 조준 위치를 볼 수 있어.":"적에 마우스를 올리면 기술과 조준 위치를 볼 수 있어.";
 if(state.loan)return (state.stolen===5?"도움은 다음 수가 지나면 잠금이 풀려. 적의 그림자를 빼앗거나 한 걸음 움직여 봐.":"적의 그림자를 빼앗거나, 도움을 빌리거나, 한 걸음 움직여 봐.")+'<br>'+check;
 return "적의 그림자를 빼앗거나 빛나는 별을 눌러 한 걸음 움직여 봐.<br>"+check
}
// 術者へ戻る場合も、どこで当たったかを伝える。紋から来た槍は押し出さない。
function pairDamage(s,a){
 const direct=a.hits.filter(h=>!h.via).map(h=>nameOf(s.units[h.id])).join(" · ");
 const link=a.hits.find(h=>h.via),who=nameOf(s.units[link.id]);
 const prefix=direct?direct+": 피해 1, ":'';
 return prefix+(link.id===a.actor?"문양 경유: "+who+" 자신에게 피해 1.":"짝 문양 경유: "+who+": 피해 1.")
}
function refresh(){
 if(mode!=='play')return;
 const {s,actions,aim,hot,active}=view();
 const preview=aim?R.preview(s,aim):s;
 $('queue').querySelector('.qtitle small').textContent=anim?"번호 순서대로 행동 중":aim?"빨간색: 행동 직후 예고":touch&&!hold?.show?"길게 눌러 예고 보기":"빨간색: 이번 수 예고";
 for(const row of $('queue').querySelectorAll('.row')){
  const id=+row.dataset.id,lock=!anim&&id===s.stolen,off=id===(anim?.source||select);
  if(row.dataset.loan){
   const k=R.skill(s,R.provider(s,id)),verb=lock?"다음 수 이후 해제":off?(anim?"협력 중":"선택 중"):"빌리기";
   row.className='row loan'+(hot===id?' over':'')+(off?' chosen':'')+(lock?' locked':'')+(anim?.steal===id?' sending':'');
   row.querySelector('.pick').innerHTML=lock?icon('lock',15)+" 잠금 상태":verb;
   row.setAttribute('aria-label',"도움: "+helper(s)+' '+R.info[k][1]+' '+verb+(R.isFour(k)?'':", 방향을 선택할 수 있어요")+". 적은 쉬지 않아요. 5번 키");
   row.setAttribute('aria-pressed',String(!!off));
   row.setAttribute('aria-disabled',String(!!lock||!!anim));
   continue
  }
  row.className='row'+(id===hot?' over':'')+(off?' chosen':'')+(id===active?.actor?' current':'')+(lock?' locked':'')+(!s.units[id].hp?' spent':'');
  const u=s.units[id];
  const label=row.dataset.echo?echoLabel(row,s,aim,preview):off?"휴식":forecastText(u,preview);
  const prediction=!preview.units[id].hp?"격파":preview.out?"종료":label;
  row.setAttribute('aria-label',id+"번 "+nameOf(u)+' '+prediction+(lock?"　그림자를 빼앗을 수 없어요":''));
  row.setAttribute('aria-pressed',String(!!off));
  row.setAttribute('aria-disabled',String(!!lock||!!anim));
  row.querySelector('.pick').textContent=!s.units[id].hp?"격파":off?"휴식":anim?(active?.actor===id?"발동":active?.actor>id?"완료":"대기"):lock?"빼앗기 불가":"빼앗기";
 }
 for(const cell of $('cells').children){
  const p=+cell.dataset.p,u=R.at(s,p);
  const action=actions.find(a=>a.cells.includes(p));
  cell.className=!anim&&(u?.id||action||select&&p===s.units[0].p)?'go':'';
  const intent=action?(select?'　'+R.info[action.kind][1]+" 발동":"　이동"):
    u?.id?(u.id===s.stolen?"　그림자를 빼앗을 수 없어요":u.id===select?"　선택 취소":"　그림자 빼앗기"):'';
  const label=cell.dataset.place+(!anim?intent:'');
  if(cell.getAttribute('aria-label')!==label)cell.setAttribute('aria-label',label)
 }
 if(anim)return;
 if((visit||afterVisit)&&greeting())return;
 if(select){
  const u=R.provider(s,select),kind=R.skill(s,u),info=R.info[kind];
  const owner=u.loan?helper(s):select+"번";
  let body=u.kind==='echo'&&!R.isFour(kind)?"메아리를 빌렸어. 방향을 다시 고를 수 있어.":info[2];
  if(!actions.length){guide(owner+"의 ‘"+info[1]+"’","지금은 착지할 수 있는 칸이 없어.<br>다른 그림자를 골라 봐.",'',true);return}
  if(!aim&&s.pair){
   const wave=actions.find(a=>a.other!=null&&a.hits.some(h=>h.via));
   if(wave){
    const who=wave.hits.find(h=>h.via).id;
    body=who?"문양을 겨누면 그 반대편의 "+nameOf(s.units[who])+"도 피해를 입어.":"문양을 겨누면 리라도 피해 1을 입어."
   }
  }
  if(aim){
   const hit=aim.hits[0];
   if(aim.hits.some(h=>h.via))body=pairDamage(s,aim);
   else if(!hit)body=s.memory&&s.left>1&&(s.loan==='echo'||s.units.some(e=>e.hp&&e.kind==='echo'))?"빗나가도 다음 메아리에 남아.":u.loan?"여기로 쏘면 빗나가.":"여기로 쏘면 빗나가지만 상대는 움직이지 않아.";
   else{
    const v=s.units[hit.id];
    if(aim.kind==='push')body=nameOf(v)+": 피해 1."+(v.hp===1?"이 공격으로 격파할 수 있어.":hit.p===hit.to?"뒤가 막혀 밀어낼 수 없어.":R.dirs[aim.d]+" 방향으로 한 칸 밀어내.");
    else if(aim.kind==='jump')body="한 칸을 뛰어넘어 "+nameOf(v)+": 피해 1.";
    else if(aim.kind==='swap'&&s.pair){
     const after=R.preview(s,aim);
     const via=after.units.slice(1).filter(e=>e.hp&&e.id!==select)
       .flatMap(e=>R.forecast(after,e.id).hits).find(h=>h.via);
     if(via)body="교환 직후 예고: 문양을 타고 "+nameOf(after.units[via.id])+" 방향으로."
    }
    else if(R.isFour(aim.kind))body=aim.hits.map(h=>nameOf(s.units[h.id])).join(" · ")+": 피해 1.";
   }
  }
  const how=hold?.show&&aim?"예고 중. 손을 떼고 탭하면 발동":u.loan?"모든 적이 행동해. 하늘색 칸에서 "+(R.isFour(kind)?"동시 발동":"방향을 골라"):R.isFour(kind)?"아무 하늘색 칸이나 누르면 동시 발동":touch?"하늘색 칸 길게 누르기: 예고 / 탭: 발동":"하늘색 칸을 고르면 발동";
  guide(owner+"의 ‘"+info[1]+"’ 사용",body+'<br><strong>'+how+'</strong>','',true);return
 }
 if(hot){
  const u=R.provider(s,hot);
  if(u.loan){
   const k=R.skill(s,u);
   guide("도움: "+helper(s)+"의 ‘"+R.info[k][1]+"’",hot===s.stolen?"같은 상대의 그림자는 연달아 빌릴 수 없어.<br>한 수 더 두면 잠금이 풀려.":
    (R.isFour(k)?R.info[k][2]:"메아리 방향은 다시 고를 수 있어.")+"<br><strong>쉬는 적은 없어.</strong>");return
  }
  const info=identity(u);
  guide(hot+"번 "+info[0]+'　'+(hot===s.stolen?"다음 수 이후 해제":"빼앗기"),(u.kind==='echo'?"직전 기술을 되돌려 줘. 빼앗으면 방향을 다시 고를 수 있어.":info[2])+"<br><strong>예고: "+forecastText(u)+'</strong>');return
 }
 if(aim){
  const after=R.preview(s,aim);
  const threat=after.units.slice(1).filter(u=>u.hp).map(u=>R.forecast(after,u.id))
   .filter(a=>a.cells.includes(hover)||a.other===hover);
  guide("한 걸음 이동: "+R.dirs[aim.d],"그림자를 빼앗지 않아 모든 적이 행동해.<br>"+(threat.length?"이 칸을 노리는 적: "+threat.map(a=>a.actor+"번"+(a.other===hover?"(문양 경유)":'')).join(" · ")+".":hold?.show?"예고 중. 손을 떼고 탭하면 이동해.":"고르면 이동해."));return
 }
 if(!state.turn&&playing().intro){
  const water=L[idx].id==='N22'&&freed.mio;
  guide((water?portrait('mio','king',true)+"수문지기 미오":nox('wink')+"녹스")+'　'+playing().intro,reminder(),'noxTip');return
 }
 if(L[idx].id==='N22'&&state.turn===1&&state.stolen!==5&&freed.echo){
  guide(nox('wink')+"녹스　"+(state.units[1].hp&&state.stolen!==1?"어느 메아리를 쓸래?":"종의 화답"),reminder(),'noxTip');return
 }
 guide(state.left===1?"마지막 한 수":state.turn?"다음 수를 고르자":"그림자를 빼앗거나 한 걸음 움직여",reminder(),state.left===1?'bad':'')
}
function updateUI(){
 status(state);queue(state);
 $('tools').innerHTML=btn('undo',icon('undo',19)+"한 수 되돌리기 <kbd>Z</kbd>")+
 btn('retry',icon('retry',18)+"다시 시작 <kbd>R</kbd>")+btn('hint',icon('hint',18)+"힌트",'hint');
 $('tools').firstChild.disabled=!history.length;
 for(const el of $('cells').children){
  const p=+el.dataset.p,u=R.at(state,p);
  el.dataset.place=(Math.floor(p/5)+1)+"행 "+(p%5+1)+"열 "+(state.pair?.includes(p)?"짝 문양 ":'')+(u?(u.id?u.id+"번 ":'')+nameOf(u)+" 남은 체력 "+u.hp:state.walls.includes(p)?"봉인 결정":"빈 칸")
 }
 refresh()
}
function pick(id){
 afterVisit=0;
 const u=R.provider(state,id);
 if(!u?.hp&&!u?.loan)return;
 if(id===state.stolen){toast(u.loan?"같은 도움은 연달아 빌릴 수 없어요. 다음 수가 지나면 잠금이 풀려요.":"같은 적의 그림자는 연달아 빼앗을 수 없어요. 다음 수가 지나면 잠금이 풀려요.");return}
 select=select===id?0:id;if(select)Music.battle('ready',null,0,data.fast);else fx('cancel');hover=-1;refresh()
}
function clickCell(p){
 const a=R.moves(state).find(a=>a.source===select&&a.cells.includes(p));
 if(a){commit(a);return}
 const u=R.at(state,p);
 if(u?.id){pick(u.id);return}
 if(select){pick(0);return}
 if(u)toast("리라 옆에 빛나는 별을 고르면 한 걸음 이동해요.");
 else if(state.pair?.includes(p))toast("짝 문양이야. 공격이 한쪽만 지나면 다른 쪽에도 닿아.");
 else if(state.walls.includes(p))toast("뜀바늘과 사방 뜀바늘은 봉인 결정을 뛰어넘어요.");
 else toast("적의 그림자를 빼앗거나 리라 옆에 빛나는 별을 눌러 이동하세요.")
}
// ノクスには、今の局面から一手だけ尋ねられる。
function suggest(goldLimit=0){
 const depth=goldLimit?Math.min(state.left,goldLimit-state.turn):state.left;
 let layer=[{s:state,first:null}];
 for(let i=0;i<depth;i++){
  const next=[],seen=new Set();
  for(const {s,first} of layer){
   // 空振りも次のこだまを決める。方向の違う手をここで捨てない。
   const effects=s.memory?null:new Set();
   for(const a of R.moves(s)){
    if(effects){
     const effect=a.source+':'+(a.source?a.hits.map(h=>h.id+'@'+h.to).join(','):a.d);
     if(effects.has(effect))continue;
     effects.add(effect);
    }
    const b=R.play(s,a.source,a.d,false).s;
    if(b.out==='win'&&(!goldLimit||b.cross>0))return first||a;
    if(b.out)continue;
    const k=b.units.map(u=>u.hp?u.p+u.hp*25:-1).join(',')+':'+b.stolen+(b.memory?':'+b.memory.join(','):'')+
      (goldLimit?':'+Number(b.cross>0):'');
    if(seen.has(k))continue;
    seen.add(k);next.push({s:b,first:first||a})
   }
  }
  layer=next
 }
}
function hint(more=false,gold=false){
 const floor=playing();
 const golden=floor.goldNote||(floor.id==='N22'?"세 번째 음은 누구에게 불러 달라고 할까?":
   "한 번의 클리어에서, "+floor.par+"수 이내에 끝내고 다른 적의 공격을 주인에게 맞혀 봐.<br>주인을 노릴 수 있는 적이 움직이게 두자.");
 let msg=gold?golden:floor.note,stuck=false,canFinish=false;
 if(more){
   const a=suggest(gold?floor.par:0);
   stuck=!a;
   canFinish=gold&&stuck&&!!suggest();
   const clue={
     N16:"빗나가도 메아리에는 방향이 남아.",
     N18:"기술을 되돌려 주는 순간, 시라베는 어디에 있을까?",
     N22:"같은 기술이라도 새에게 빼앗느냐, 도움으로 빌리느냐에 따라 쉬는 적이 달라져.",
     O12:"첫 수에 누가 누구와 나란히 서게 될까?",
     N24:"문양 건너편에 공격한 본인이 있다면?"
   }[L[idx].id];
   const who=a?.source&&(R.provider(state,a.source).loan?helper(state)+"의 도움을 빌려 ":a.source+"번의 그림자를 빼앗아 ");
   msg=a?(a.source?who+"‘"+R.info[a.kind][1]+"’ 기술을 "+(a.d===4?"아무 하늘색 칸에서나 ":R.dirs[a.d]+" 방향으로 ")+"발동해 봐.":R.dirs[a.d]+" 방향으로 한 걸음 움직여 봐."):
   canFinish?"지금 배치에서도 클리어할 수 있어.<br>금빛 인장을 노린다면 한 수씩 되돌려 봐.":
   "지금 배치로는 제한 수 안에 끝낼 수 없어.<br>"+(clue||"한 수씩 되돌리고 다른 방법을 써 보자.")
 }
 const heading=stuck?"한 코 풀어 보자":gold?(more?"인장을 노리는 한 수":"금빛 인장 힌트"):more?"다음 한 수의 예":"녹스의 힌트";
 show('hint',eye("녹스")+'<h2>'+heading+'</h2><div class="advice">'+nox(more?'wink':'guide')+'<div>'+msg+'</div></div>'+
 actions(stuck&&history.length?btn('undo',icon('undo',18)+"한 수 되돌리기"):more?'':btn(gold?'gold-more':'more',"한 수만 보기"),
   canFinish?btn('more',"일반 한 수"):!gold&&!more&&best()?btn('gold-hint',"인장 힌트"):'',
   btn('close',"게임판으로 돌아가기",'gold')),'hint',true)
}
function cancelAction(){
 afterVisit=0;
 Music.cancel();
 anim=null;
 paint(()=>Art.clearEffects($('effects')))
}
function begin(board,final,replaying){
 const source=log[0].source;
 select=0;hover=-1;rowHover=0;
 anim={replaying,source,queue:source?[null,...log]:[...log],board,final,combo:0,elapsed:0,last:performance.now()};
 afterVisit=0;
 // 前の手までの行動記録で判定。戻す・再開・一手再生でも同じ波紋にミオが映る。
 if(board.loan&&!history.some(h=>h.log.some(a=>a.other!=null)))
   anim.firstRipple=log.find(a=>a.other!=null);
 if(replaying)queue(board);
 const review=$('queue').querySelector('.review');
 if(review){
   review.disabled=true;
   if(review.classList.contains('welcome'))review.hidden=true
 }
 $('tools').firstChild.disabled=false;
 phase()
}
function replay(){
 if(!history.length||anim)return;
 Music.cancel();hide();Music.scene('play',L[idx].bgm);
 begin(history.at(-1).state,state,true)
}
function commit(a){
 if(progress.writable)$('notice').textContent='';
 const result=R.play(state,a.source,a.d);
 history.push({state,log});data.path.push([a.source,a.d]);save();
 log=result.events;
 begin(state,result.s,false)
}
function finish(){
 state=anim.final;anim=null;updateUI();
 if(state.out)result();else fx('tick')
}
function fast(v){return data.fast&&!v.replaying}
function cue(v,name){
 Music.battle(name,v.active||v.queue[0],v.combo,fast(v))
}
function phase(){
 const v=anim,a=v.queue.shift();
 v.active=a;v.steal=a?0:v.source;
 v.plan=Motion.plan(a);
 v.motion=Motion.sample(v.plan,v.elapsed,fast(v));
 v.played=-1;
 // 大幅に遅れたフレームで、過ぎた行動の効果音をまとめて鳴らさない。
 if(a?.hits.some(h=>h.damage&&a.actor!==h.id&&R.isLord(v.board.units[h.id])))v.combo++;
 if(v.elapsed>=v.plan.total)return;
 status(v.board);refresh();
 if(!a){
   cue(v,'pluck');
   if(R.provider(v.board,v.source).loan){
     guide("그림자 꿰매기!　"+helper(v.board)+"의 도움","맡겨 준 그림자로 ‘"+R.info[v.queue[0].kind][1]+"’를 사용해.<br>적은 모두 행동해.");return
   }
   guide("그림자 꿰매기!",v.source+"번의 그림자를 빼앗아 ‘"+R.info[v.queue[0].kind][1]+"’를 사용해.<br>이 적은 이번 수에 쉬어.");return
 }
 if(a.kind==='cat'){
   fx('step');guide("리라, 한 걸음","리라가 "+R.dirs[a.d]+" 방향으로 한 걸음 이동.");return
 }
 v.heading=(a.actor?a.actor+"번 "+nameOf(v.board.units[a.actor]):"리라")+'　'+R.info[a.kind][1];
 if(blocked(a)){
   guide(v.heading,R.isLeap(a.kind)?"착지할 칸이 없어 불발.":"메아리 방향으로 쏠 수 있는 칸이 없어 불발.");return
 }
 if(v.elapsed<v.plan.launch)cue(v,a.actor?'charge':'take');
 guide(v.heading,(a.actor?'':"그림자 분신이 ")+(a.d===4?"사방":R.dirs[a.d])+" 방향으로 기술을 써.")
}
function contact(v,a){
 status(a.after);
 if(!a.hits.length){
   if(a.other!=null)cue(v,'ripple');
   const miss=a.other!=null?"물결이 닿은 곳도 비어 있었어.":"빗나갔어.";
   guide(v.heading,miss+" "+(a.actor?'':R.provider(v.board,a.source).loan?"쉬는 적은 없어.":a.source+"번은 이번 수에 쉬어."));return
 }
 const target=a.hits.map(h=>nameOf(v.board.units[h.id])).join(" · ");
 const ff=a.hits.some(h=>R.friendly(a,h));
 const text=a.hits.some(h=>h.via)?pairDamage(v.board,a):a.kind==='swap'?target+"와 자리 교환.":
   a.kind==='hook'?(a.hits[0].p===a.hits[0].to?target+": 이미 옆 칸에 있어.":target+": 바로 앞까지 끌어당겼어."):
   target+": 피해 1.";
 const chain=v.combo>=2&&a.hits.some(h=>h.damage&&a.actor!==h.id&&R.isLord(v.board.units[h.id]));
 guide(v.heading,(ff?"<strong>적끼리 공격!</strong> ":'')+text+(chain?"<br>그림자 주인에게 "+v.combo+"연속 공격!":''));
 cue(v,'impact')
}
// 倍率変更前の区間はその時点の倍率で確定する。再生は設定にかかわらず等速。
function advance(now){
 if(!anim||now<=anim.last)return;
 anim.elapsed+=(now-anim.last)*(fast(anim)?2:1);
 anim.last=now
}
function tick(now){
 if(!anim||document.hidden)return;
 advance(now);
 const v=anim;
 while(v.elapsed>=v.plan.total){
   v.elapsed-=v.plan.total;
   if(v.active)v.board=v.active.after;
   if(!v.queue.length){finish();return}
   phase()
 }
 const a=v.active,m=v.motion=Motion.sample(v.plan,v.elapsed,fast(v));
 // 吸い込みは金糸の初音と分け、途中で速度を変えても取得区間の中間で一度だけ鳴らす。
 if(v.steal&&v.played<m.total*.5&&m.progress>=.5)cue(v,'pull');
 if(a&&a.kind!=='cat'&&!blocked(a)){
   if(v.played<m.launch&&m.ms>=m.launch&&m.ms<m.impact)cue(v,'launch');
   if(v.played<m.impact&&m.ms>=m.impact)contact(v,a);
   if(m.bell!=null&&v.played<m.bell&&m.ms>=m.bell)cue(v,'bell');
   const end=m.impact+94;
   if(!a.actor&&v.played<end&&m.ms>=end&&v.played>=m.impact)cue(v,'unravel')
 }
 v.played=m.ms
}
function syncClocks(now){
 if(story)story.last=now;
 if(anim)anim.last=now;
 if(visit)visit.last=now
}
document.addEventListener('visibilitychange',()=>{
 endHold();syncClocks(performance.now());
 if(!document.hidden)wake()
});
function skip(){
 if(!anim)return;
 Music.cancel();paint(()=>Art.clearEffects($('effects')));finish()
}

function command(a){
 if(a==='sound'){toggle();return}
 if(modal==='end'&&(a==='resume'||a==='map'))Music.cancel();
 if(story){
   if(a==='close')close();
   else if(a==='story-next'||a==='first')nextPage();
   else if(a==='finish-page'){
     if(story.still)openPage(story.id,story.review,story.retell,story.tail);
     else finishPage()
   }
   return
 }
 if(a==='speed'){
   advance(performance.now());data.fast=!data.fast;save();fx('select');$('nav').firstElementChild.innerHTML=icon('fast',18)+(data.fast?'×2':'×1');return
 }
 if(visit){finishVisit(true);if(a==='welcome')return}
 if(a==='welcome'){welcome(true);return}
 if(anim&&a==='replay')return;
 if(anim&&!['undo','retry'].includes(a)){skip();if(modal)return}
 if(a!=='undo')fx('select');
 switch(a){
  case 'restart':restartPrompt();break;
  case 'restart-confirm':openPage('prologue',false,true);break;
  case 'reset':resetPrompt(false);break;
  case 'reset-next':resetPrompt(true);break;
  case 'reset-confirm':resetRecords();break;
  case 'begin':
    if(data.started&&!data.ended)enter(idx,data.path,'resume');
    else if(!data.ended&&!read('prologue'))openPage('prologue');
    else{enter(0);fx('start')}
    break;
  case 'help':help();break;
  case 'menu':menu();break;
  case 'hint':hint();break;
  case 'more':hint(true);break;
  case 'gold-hint':hint(false,true);break;
  case 'gold-more':hint(true,true);break;
  case 'map':map();break;
  case 'extras':map('extra');break;
  case 'album':album();break;
   case 'read-all':{
     const book=Object.keys(Tales.pages).filter(mayRead);
     openPage(book[0],true,false,book.slice(1));break
   }
  case 'close':close();break;
  case 'cancel':pick(0);break;
  case 'undo':back();break;
  case 'replay':replay();break;
  case 'retry':enter(idx,[],'retry');fx('undo');break;
  case 'backtitle':title();break;
  case 'ending':toEnding();break;
  case 'resume':
    hide();returnFromEnd=false;mode='play';$('game').hidden=false;
    Music.scene('play',L[idx].bgm);updateUI();break;
  case 'next':if(idx===last)toEnding(true);else enter(idx+1,[],'next');break;
  default:if(a.startsWith('chapter-'))map(+a.slice(8));
     else if(a.startsWith('read-')&&mayRead(a.slice(5)))openPage(a.slice(5),true);
     else if(a.startsWith('floor-')&&available(+a.slice(6)))enter(+a.slice(6));
 }
}
$('cells').innerHTML=Array.from({length:25},(_,i)=>'<button type="button" data-p="'+i+'"></button>').join('');
function hoverOn(el){
 if(modal||mode!=='play'||anim||visit)return;
 const p=el?.closest('[data-p]'),r=el?.closest('[data-id]');
 const q=p?+p.dataset.p:-1,id=r?+r.dataset.id:0;
 if(hover===q&&rowHover===id)return;
 if(q>=0||id)afterVisit=0;
 hover=q;rowHover=id;refresh()
}
// タッチで長押しした時だけ、マウスと同じ予告を出す。指を離しても一手を確定しない。
let ignoreTap=false;
function startHold(e){
 if(hold){endHold();ignoreTap=true;return}
 ignoreTap=false;
 if(e.pointerType!=='touch'||!e.isPrimary||modal||anim||visit||mode!=='play')return;
 const target=e.target.closest('[data-p],[data-id]');
 if(!target)return;
 hold={id:e.pointerId,x:e.clientX,y:e.clientY,show:false};
 hold.timer=setTimeout(()=>{
   if(modal||anim||visit||mode!=='play'){endHold();return}
   hold.show=true;
   hoverOn(target)
 },320)
}
function endHold(e){
 if(!hold||e&&e.pointerId!==hold.id)return;
 clearTimeout(hold.timer);
 const shown=hold.show;
 hold=null;
 // 一部のブラウザは pointerup 後にも click を合成する。次の押下・キー入力は通す。
 ignoreTap=shown||!e||e.type==='pointercancel';
 if(shown)hoverOn(null)
}
document.addEventListener('pointerup',endHold);
document.addEventListener('pointercancel',endHold);
window.addEventListener('blur',()=>endHold());
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='touch'){hoverOn(e.target);return}
 if(!hold||e.pointerId!==hold.id)return;
 if(hold.show)hoverOn(document.elementFromPoint(e.clientX,e.clientY));
 else if(Math.hypot(hold.x-e.clientX,hold.y-e.clientY)>14)endHold()
});
document.addEventListener('pointerout',e=>{if(e.pointerType!=='touch'&&!e.relatedTarget)hoverOn(null)});
document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))hoverOn(e.target)});
// 押している間に一幕が終わっても、その指を離した時の入力を盤面に通さない。
let pressedDuringVisit=false;
// 最初の入力が消音のときは、指を離すまでの間も曲を鳴らさない。
function unlockSound(target){
 if(!data.sound||!target.closest('[data-cmd="sound"]'))Music.unlock()
}
document.addEventListener('pointerdown',e=>{pressedDuringVisit=!!visit;unlockSound(e.target);startHold(e)});
document.addEventListener('click',e=>{
 if(ignoreTap&&e.detail){e.preventDefault();return}
 const b=e.target.closest('button');
 if(story&&!b){turnPage();return}
 if(!modal&&(visit||pressedDuringVisit&&e.detail)&&(!b?.dataset.cmd||b.dataset.cmd==='welcome')){
   pressedDuringVisit=false;
   if(visit)finishVisit(true);
   return
 }
 if(!b||modal&&!$('dialog').contains(b))return;
 unlockSound(b);
 if(b.dataset.cmd){command(b.dataset.cmd);return}
 if(mode!=='play'||anim||modal)return;
 if(b.dataset.p!=null)clickCell(+b.dataset.p);
 else if(b.dataset.id)pick(+b.dataset.id)
});
document.addEventListener('contextmenu',e=>{
 if(hold){e.preventDefault();return}
 if(mode==='play'&&!modal){e.preventDefault();if(select&&!anim)pick(0)}
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 endHold();
 // タップ直後の Space は送りにだけ使う。キーを離す時に同じマスを再度押さない。
 if(e.key===' '&&(anim||visit||story||!document.activeElement.matches('button:focus-visible'))){
   e.preventDefault();
   if(anim||visit||story)document.activeElement?.closest('#cells button,#queue button,#dialog button')?.blur()
 }
 if(e.repeat){if(e.key==='Enter')e.preventDefault();return}
 const k=e.key.toLowerCase();
 if(k==='enter')unlockSound(document.activeElement);
 else if(k!=='tab'&&k!=='shift'&&(k!=='m'||!data.sound))Music.unlock();
 if(k==='m'){toggle();return}
 if(story&&k!=='tab'){
   if(k==='enter'&&document.activeElement.matches('#dialog button:focus-visible'))return;
   e.preventDefault();
   if(k===' '||k==='enter')turnPage();
   if(k==='escape'){
     if(story.review){leavePage();album()}
     else if(story.id==='prologue')close();
     else nextPage()
   }
   return
 }
 if(visit&&[' ','enter','escape','r','h','z','arrowleft','arrowright','arrowup','arrowdown','1','2','3','4','5'].includes(k)){
   e.preventDefault();finishVisit(true);
   if(k==='r')command('retry');
   if(k==='h')command('hint');
   return
 }
 if(k==='tab'&&modal){
  const items=Array.from($('dialog').querySelectorAll('button:enabled'));
  e.preventDefault();let j=items.indexOf(document.activeElement);
  items[(j<0?0:(j+items.length+(e.shiftKey?-1:1))%items.length)].focus();return
 }
 if(k==='enter'&&document.activeElement.matches('button:focus-visible')&&(!modal||$('dialog').contains(document.activeElement)))return;
 if(k==='enter')e.preventDefault();
 if(modal){
   if(k==='escape'&&$('dialog').querySelector('.close'))close();
   else if(k==='enter')$('dialog').querySelector('.gold')?.click();
   else if(k==='z'&&modal==='lose')back();
   else if(k==='r'&&['win','lose'].includes(modal))enter(idx,[],'retry');
   return
 }
 if(mode==='title'){if(k==='enter')$('title').querySelector('.gold').click();return}
 if(k==='z'){back();return}
 if(k==='r'){command('retry');return}
 if(anim){if(k===' ')skip();return}
 if(k==='escape'){if(select)pick(0);else menu();return}
 if(k==='h'){hint();return}
 if(/^[1-5]$/.test(k)){
   // 数字で選んだ直後の Enter は、前にフォーカスしたボタンへ送らない。
   document.activeElement.closest('button')?.blur();
   pick(+k);return
 }
 const d=['arrowup','arrowright','arrowdown','arrowleft'].indexOf(k);
 if(d>=0||k==='enter'){
   const a=R.moves(state).find(a=>a.source===select&&(a.d===d||a.d===4));
   if(a)commit(a)
 }
});
// 時計・効果音・勝敗処理を含めず、現在の盤面だけ描き直せるようにする。
function scene(now){
 const w=innerWidth,h=innerHeight,t=now/1000;
 const sky=Surfaces.context($('sky')),c=Surfaces.context($('cover'));
 // 表示サイズが同じでも復旧後の変換行列は初期値に戻っている。
 sky.setTransform(density,0,0,density,0,0);
 c.setTransform(density,0,0,density,0,0);
 Scenery.draw(sky,w,h,t,L[idx].chapter,mode,chapterPos);
 c.clearRect(0,0,w,h);
 if(mode==='title'||mode==='end'){
   const vertical=w<h,end=mode==='end';
   const x=vertical?w*.51:w*.725, y=vertical?h*.288:h*.519;
   const size=vertical?Math.min(w*.91,h*(end?.468:.504)):Math.min(w*.474,h*(end?.804:.918));
   Storybook.draw(c,x,y,size,t,end);
   if(end&&data.record.N24)Fable.companion(c,x,y,size,t)
 }else{
   const vm=view();
   const health=Art.draw($('board'),vm,t);
   Art.effects($('effects'),vm,t,health);
   if(visit?.id==='N24')Reunion.give(c,visit,$('game'));
   if(modal==='win'){
     const k=Art.ease((now-winTime)/950);
     dial('dial',k);dial('clock',k)
   }
 }
}
let lastFrame=0,lastScene=0,inspectAt=0,repair=false;
let failures=0,retryAt=0,waiting=null;
const delays=[50,150,400,1000,2000];
function wake(){
 if(retryAt)syncClocks(performance.now());
 redraw=repair=true;inspectAt=0;retryAt=0;waiting=null
}
function resumeView(){
 syncClocks(performance.now());wake()
}
// 再試行の単位は描画だけ。途中で途切れた save/clip も次の描画前に戻す。
function paint(draw){
 if(retryAt)return;
 try{draw()}catch(error){
   repair=redraw=true;
   if(error?.waitFor){
     waiting=error.waitFor;retryAt=performance.now()+250;
     return
   }
   retryAt=Infinity;
   if(!(error instanceof DOMException)||
      !['InvalidStateError','OperationError','AbortError','NotReadableError','UnknownError'].includes(error.name)){
     failures++;
     throw error
   }
   if(!failures)console.warn("화면을 다시 그립니다",error);
   if(failures<delays.length)retryAt=performance.now()+delays[failures];
   failures++;
   Surfaces.clear()
 }
}
function inspect(){
 const visible=[...$('dialog').querySelectorAll('canvas')];
 if(mode==='play')visible.push($('clock'),...$('game').querySelectorAll(stills));
 // 動く面は毎回上書きされる。背景まで停止中の場合だけ表示側も検査。
 if(modal&&lastScene&&modal!=='win'&&modal!=='lose'&&modal!=='end'){
   visible.push($('sky'),$(mode==='play'?'board':'cover'))
 }
 if(Surfaces.inspect(visible))repair=redraw=true
}
function updateFrame(now){
 if(document.hidden||!innerWidth||!innerHeight)return;
 if(Math.min(2,devicePixelRatio||1)!==density)resize();
 if(retryAt){
   if(now<retryAt)return;
   // 表示面そのものが使えない間は描画を試さない。復旧通知がなくても再開する。
   if(waiting?.canvas.isConnected&&waiting.isContextLost?.()){
     retryAt=now+250;return
   }
   waiting=null;retryAt=0;syncClocks(now)
 }
 if(failures){
   paint(()=>{
     for(const canvas of document.querySelectorAll('canvas')){
       const c=canvas.getContext('2d');
       if(c?.reset)c.reset();else canvas.width=canvas.width
     }
   })
 }
 if(Surfaces.invalidated())redraw=repair=true;
 if(now>=inspectAt){
   inspectAt=now+2000;
   paint(inspect)
 }
 const paused=story?story.still||!story.page.time:modal&&modal!=='end'&&modal!=='win'&&modal!=='lose';
 if(retryAt||(!redraw&&paused)||(!repair&&now-lastFrame<=(anim||visit||story?12:30)))return;
 const restore=repair,needsBase=redraw;
 repair=redraw=false;lastFrame=now;
 if(restore){
   paintStills($('dialog'));
   if(mode==='play'){paintStills($('game'));dial('clock')}
 }
 if(story){
   if(needsBase)paint(()=>scene(lastScene||now));
   advancePage(now,restore)
 }else{
   if(mode==='play'){
     tick(now);
     if(visit)advanceVisit(now);
     if(afterVisit&&now>=afterVisit&&!modal){afterVisit=0;refresh()}
   }
   if(!paused||!restore||!lastScene)lastScene=now;
   paint(()=>scene(lastScene))
 }
 if(!retryAt)failures=0
}
let lastPulse=0;
function frame(now){
 // 先に次を予約。描画障害でループが切れたり、復帰時に二重に走ったりしない。
 requestAnimationFrame(frame);
 // スリープで表示イベントが来なかった場合も、停止中の時間を一手に加算しない。
 if(lastPulse&&now-lastPulse>30000)resumeView();
 lastPulse=now;
 updateFrame(now)
}
function displayChanged(event){
 if(event.target instanceof HTMLCanvasElement)wake()
}
document.addEventListener('contextlost',displayChanged,true);
document.addEventListener('contextrestored',displayChanged,true);
window.addEventListener('pageshow',resumeView);
window.addEventListener('focus',wake);
window.addEventListener('resize',resize);
resize();Music.mute(!data.sound);title();requestAnimationFrame(frame)
})();
