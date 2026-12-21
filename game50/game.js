'use strict';
(()=>{
  const $=id=>document.getElementById(id),world=$('world'),mini=$('mini');
  const {X,Y,things,combos,homes,peak,pier,paths,crafts,cells,names,group,clan,colors,edges}=Town;
  const {min,max,abs,round,hypot,floor,sin}=Math;
  const sprites={
    sound:'M3 9h4l5-5v16l-5-5H3z M15 8q4 4 0 8 M18 5q7 7 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
    help:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17v.5',
    pause:'M8 5v14M16 5v14',play:'M6 4L20 12L6 20Z',
    book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15 M5 9l4 .5 M15 9l4-.5 M5 13l4 .5 M15 13l4-.5',
    trails:'M5 4q-3 2-1 8l6-1q1-5-2-7z M5 15l5-1q0 6-5 1 M19 7q3 2 1 8l-6-1q-1-5 2-7z M19 18l-5-1q0 6 5 1',
    bell:'M4 17h16l-2-4v-3a6 6 0 0 0-12 0v3zM12 4V2 M10 20q2 3 4 0 M2 8l1-3 M21 5l1 3',
    settings:'M3 6h8m4 0h6M3 12h3m4 0h11M3 18h11m4 0h3M15 6a2 2 0 1 1-4 0a2 2 0 1 1 4 0M10 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0M18 18a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
    undo:'M9 5l-6 6 6 6M4 11h10q7 0 6 9',
    remove:'M2 13L10 5q2-2 4 0l6 6q2 2 0 4l-5 5H8z M8 8l10 10 M8 20h14',
    fit:'M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5 M10 12h4M12 10v4',
    sun:'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0 M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2',
    moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11 M17 3v6M14 6h6'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(k==='pause'?4:1.9)+'"><path d="'+sprites[k]+'"/></svg>';
  const close="<button class=\"close\" aria-label=\"닫기\" data-do=\"close\">×</button>";
  const key='astra.fumiato.1';
  const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
  let muted=!!read(key+'.mute'),saved=read(key),g=null,u=null,modal='',drag=null,mouse=null,last=0,lastSave=0,lastUI=0,lastSfx=0,lastFire=0,toastTimer,storageOK=true,keys={};
  function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
  function sound(){Bard.mute(muted);$('titleSound').innerHTML=icon(muted?'mute':'sound')+(muted?"소리 끔":"소리 켬")}
  function toggle(){muted=!muted;sound();Bard.start();write(key+'.mute',muted)}
  function title(){
    g=null;modal='';$('veil').hidden=$('hud').hidden=true;$('opening').hidden=false;
    sound();
    $('startButtons').innerHTML=saved?"<button class=\"primary\" data-do=\"resume\">이어 하기</button><button class=\"secondary\" data-do=\"restart\">새 마을 만들기</button>":"<button class=\"primary\" data-do=\"new\">마을 만들기</button>";
    Bard.scene(0,false,true)
  }
  function save(){
    if(!g)return;
    saved={town:g.s,cam:u.cam};
    storageOK=write(key,saved);lastSave=performance.now();
    return storageOK
  }
  function start(resume){
    Bard.start();Bard.play('bell');
    g=new Town.Game(resume?saved.town:null,event);
    u={time:0,cam:resume?{...saved.cam}:{x:215,y:-116,z:zoomDefault()},tool:null,person:null,selected:null,vision:null,follow:false,rate:1,paused:false,hover:null,fx:[],network:false,trails:false,clean:false};
    lastSfx=0;
    $('hud').className='';$('hud').hidden=false;$('opening').hidden=true;$('inspector').hidden=true;
    $('toast').hidden=true;$('veil').hidden=true;modal='';lastFire=0;
    if(g.s.market)u.panMarket=true;
    selectTool(null);refresh();bounds();
    if(!save())notify("이 환경에서는 저장할 수 없습니다. 브라우저 저장 설정을 확인하세요.")
  }
  function notify(text,n=null,delay=3800){
    const el=$('toast');clearTimeout(toastTimer);el.hidden=false;el.textContent=text;
    el.onclick=()=>{el.hidden=true;if(n!=null)focus(n)};
    toastTimer=setTimeout(()=>el.hidden=true,delay)
  }
  function burst(type,n,text=''){
    const {x,y}=View.center(n);
    u.fx.push({x,y:y-(type==='text'?31:0),a:0,len:type==='text'?3.8:.72,type,text})
  }
  function event(type,n,data,sub){
    let m=g?.s.market;
    if(!u)return;
    const {x}=View.center(n);
    const pan=max(-1,min(1,(x-u.cam.x)*u.cam.z/innerWidth*2));
    if(type==='wish'){notify(data,n,5800);Bard.play('discover',pan)}
    else if(type==='special')burst('text',n,data);
    else if(type==='build'){
      Bard.play(paths[n]?'road':'build',pan);burst('dust',n);
      if(paths[n]){if(u.network)u.reachTime=25}
      g.s.intro=max(1,g.s.intro);
    }else if(type==='remove'||type==='undo'){Bard.play('undo',pan);burst('dust',n)}
    else if(type==='memo'){
      if(['flag','recipe'].includes(sub)){notify(data,n,5200);Bard.play('discover',pan);burst('dust',n)}
      if(sub==='meet')Bard.play('meet',pan);
      if(sub==='end')Bard.play('end');
    }else if(type==='float')burst('text',n,data);
    else if(type==='pair'){burst('text',n,combos[sub][2]);burst('dust',data)}
    else if(type==='show'){Bard.play('bell');u.panMarket=true}
  }
  function zoomDefault(){return min(3.3,max(1.4,min(innerHeight/366,innerWidth/600)))}
  function zoomAll(){return min((innerWidth-90)/1610,(innerHeight-135)/813)}
  function bounds(){
    let a=u.cam;
    a.z=max(zoomAll(),min(4.6,a.z));
    let {w,h}=View.frame(a);
    a.x=max(min(754,w*.23),min(max(754,1508-w*.23),a.x));
    a.y=max(min(-330,-714+h*.26),min(max(-330,12-h*.26),a.y));
    if(a.z<=zoomAll()+.01){a.x=754;a.y=-330}
    View.frame(a)
  }
  function manual(){u.follow=false;u.panMarket=false;u.returnCam=null}
  function zoom(f,x=innerWidth/2,y=innerHeight/2){
    const a=u.cam,p=View.local(x,y);
    a.z=max(zoomAll(),min(4.6,a.z*f));
    a.x=p.x-(x-innerWidth/2)/a.z;a.y=p.y-(y-innerHeight/2)/a.z;
    manual();bounds();updateHover()
  }
  function fit(){
    if(u.returnCam){u.cam=u.returnCam;u.returnCam=null}
    else{manual();u.returnCam={...u.cam};u.cam={x:754,y:-330,z:zoomAll()}}
    bounds();updateHover()
  }
  function focus(n,off=false){
    const {x,y}=View.center(n);
    manual();u.cam.z=max(u.cam.z,zoomDefault());
    u.cam.x=x-(off?114/u.cam.z:0);u.cam.y=y;bounds();updateHover()
  }
  function portrait(el,id){
    const q=el.getContext('2d');q.imageSmoothingEnabled=false;
    q.scale(2,2);Folk.draw(q,id,15,29,0,'idle',1)
  }
  function portraits(){document.querySelectorAll('[data-folk]').forEach(a=>portrait(a,+a.dataset.folk))}
  function face(i){return '<canvas width="60" height="60" data-folk="'+i+'"></canvas>'}
  function setText(id,html){let a=$(id);if(a._content!==html){a.innerHTML=html;a._content=html}}
  const tools=['road','bridge','lift',...crafts,'remove','undo'];
  const name=k=>things[k]?.[0]||({remove:"철거",undo:"되돌리기"}[k]);
  function belt(){
    $('tools').innerHTML=tools.map((k,i)=>([3,11].includes(i)?'<div class="break"></div>':'')+'<button data-tool="'+k+'">'+(i<11?'<canvas width="104" height="86"></canvas>':icon(k))+name(k)+'</button>').join('');
    for(let b of $('tools').querySelectorAll('button')){
      const k=b.dataset.tool,can=b.querySelector('canvas');
      if(can){
        let q=can.getContext('2d');Land.set(q);
        if(crafts.includes(k))Houses.draw(q,k,52,84,1.6,0,true);
        else{
          if(k==='bridge'){q.scale(.89,1.4);q.translate(-464,126);Land.road('b40',0,0)}
          if(k==='road'){q.translate(52,82);q.scale(1.12,.72);q.translate(-232,0);Land.road('r4',0,0)}
          if(k==='lift'){q.translate(52,89);q.scale(1.5,.49);q.translate(-232,0);Land.road('l4',1,0,-89)}
        }
      }
      b.onclick=()=>{if(k==='undo')undo();else selectTool(k===u.tool?null:k)};
      b.onmouseenter=()=>detail(k);b.onmouseleave=()=>detail(u.tool);
    }
  }
  function detail(k){
    const a=$('detail');a.hidden=!k;
    if(!k)return;
    let text=things[k]?.[1]|| (k==='remove'?"건물이나 길을 골라 철거합니다. 무료로 다시 지을 수 있습니다.":"직전 건설이나 철거를 취소합니다 (Ctrl + Z).");
    a.innerHTML='<b>'+name(k)+'</b>'+text+(u.tool===k?" <small style=\"display:inline\">우클릭으로 종료</small>":'')
  }
  function hideInfo(){
    u.person=null;u.selected=null;u.follow=false;u.vision=null;
    $('inspector').hidden=true
  }
  function selectTool(k){
    if(g.s.market&&k)return;
    u.dreamer=k&&u.vision?.kind===k?u.person:null;
    hideInfo();u.sketch=null;u.tool=k;u.hover=null;u.overPerson=null;
    if(k){Bard.play('select');$('toast').hidden=true}
    for(let el of $('tools').querySelectorAll('button'))el.classList.toggle('on',k===el.dataset.tool);
    detail(k);refreshGuide();updateHover()
  }
  function undo(){
    if(!g.s.history.length||g.s.market)return;
    hideInfo();g.undo();refresh();updateHover()
  }
  function target(p){
    if(p.atMarket)return "야시장에서 춤추는 중";
    if(p.lantern)return p.lantern==='seek'?"야시장 불빛을 맞이하러 동쪽 등대로 가는 중":"등대 불빛을 집으로 가져가는 중";
    if(p.ship)return name(g.kind(p.to))+"으로 "+things[p.goods][3]+" 배달 중";
    let k=g.kind(p.to),place=k?name(k):"바위턱";
    if(p.via||p.to!==p.n)return (p.action==='climb'?"바위를 타고 ":'')+place+" 쪽으로"+(p.goods?" · "+things[p.goods][3]+" 나르는 중":'');
    return place+"에서 "+({talk:"이야기 중",work:"일하는 중",idle:"한숨 돌리는 중",rest:"쉬는 중",walk:"산책 중",climb:"쉬는 중"}[p.action]||"한숨 돌리는 중")
  }
  function see(id){
    selectTool(null);u.person=id;u.follow=true;u.returnCam=null;
    let p=g.s.people.find(p=>p.id===id);
    u.vision=g.imagine(p);
    if(g.s.intro===1)g.s.intro=2;
    Bard.play('select');panel();refreshGuide()
  }
  function inspect(n){
    selectTool(null);u.selected=n;Bard.play('select');panel();refreshGuide()
  }
  function panel(){
    const a=$('inspector'),s=g.s,n=u.selected,k=g.kind(n),o=s.buildings[n];
    if(u.person==null&&n==null){a.hidden=true;return}
    a.hidden=false;
    let html=close;
    if(u.person!=null){
      let p=s.people.find(p=>p.id===u.person),v=u.vision;
      html+='<div class="row">'+face(p.id)+'<div><small style="color:'+colors[group(p)]+'">'+clan[group(p)]+"의 시선</small><h3>"+names[p.id]+'</h3></div></div><p>'+target(p)+'</p><blockquote>'+v.quote+'</blockquote>';
      if(p.memory)html+='<p><small>'+p.memory.day+"일째 · "+p.memory.title+"의 추억</small> 「"+p.memory.words+"」</p>";
      if(v.kind)html+="<small>흰 그림에서도 건물을 고를 수 있습니다. 지을 곳은 자유입니다.</small>";
      html+='<div class="row" style="margin-top:12px"><button class="secondary" data-do="follow">'+(u.follow?"따라가기 그만두기":"따라가기")+'</button>'+(v.kind?'<button class="secondary" data-do="dream">'+name(v.kind)+" 고르기</button>":'')+'</div>'
    }else if(paths[n]){
      const e=paths[n],built=s.roads[n],v=s.traffic[n];
      html+='<h3>'+(built?name(e.type):"바위의 발자국")+"</h3><p>지나간 횟수: "+(v?.total||0)+"회</p>";
      if(!built)html+="<p>계단으로 약 3.5배 빠르게 오를 수 있습니다.</p><button class=\"primary\" data-do=\"direct\">계단 놓기</button>";
      else html+="<button class=\"secondary\" data-do=\"remove\">철거</button>"
    }else if(k){
      html+='<h3>'+name(k)+'</h3><p>'+things[k][1]+'</p>';
      if(o){
        const c=things[k][2];
        let on=s.people.filter(p=>p.to===n);
        html+='<small>'+(g.safe.has(n)?"종탑까지 길 연결됨":"종탑까지 길 연결 안 됨")+'</small>';
        html+="<b>방문 "+o.visits+"회</b> · "+(o.worked?names[o.worked.id]+" 담당":c<0?"모두의 쉼터":clan[c]+"의 일터")+'<p>'+(on.map(p=>names[p.id]+(p.via||p.n!==n?" 오는 중":" 머무는 중")).join(" · ")||"지금은 조용합니다.")+'</p>';
        for(let v of View.potential(g,n,k))html+='<p class="good">'+v.title+"와 "+(s.recipes[v.k]?combos[v.k][2]:"새 특산품이 나올 것 같아요")+'</p>';
        if(!['garden','dry'].includes(k))html+="<div class=\"row swatch\"><small>색 바꾸기</small>"+['#ebe1be','#fc6643','#48b2e3','#82c64f','#e471af','#f6b742'].map((col,i)=>'<button aria-label="'+["원래 색","주홍","바다","새잎","장미","꿀"][i]+'" class="'+(i===o.variant?'chosen':'')+'" style="background:'+col+'" data-paint="'+i+'"></button>').join('')+'</div>';
        html+='<div class="row"><button class="secondary" data-do="decor">'+(o.decor?"깃발 떼기":"깃발 달기")+"</button><button class=\"secondary\" data-do=\"remove\">철거</button></div>"
      }else if(n===peak||n===pier)html+="<button class=\"secondary\" data-do=\"goal\">야시장 준비</button>";
      else html+="<button class=\"secondary\" data-do=\"people\">주민 명부</button>"
    }else{hideInfo();return}
    if(a.innerHTML!==html&&a._content!==html){setText('inspector',html);portraits()}
  }

  function refreshGuide(){
    const el=$('guide'),i=g.s.intro;
    el.hidden=!!u.tool||u.person!=null||u.selected!=null||i>2||!!g.s.market;
    if(!el.hidden)setText('guide','<button class="close" data-do="skip">×</button>'+[
      "<b>어서 오세요, 바람의 목수님</b>금빛 발자국을 클릭해 바위를 오르는 주민에게 계단을 놓아 주세요. 절벽 꼭대기에서 세 일족의 야시장을 여세요.<small>드래그로 이동 · 휠로 확대·축소</small>",
      "<b>저 사람은 어디로 가는 걸까요?</b>주민을 클릭하면 그 사람의 눈에 비친 짓고 싶은 것이 보입니다.",
      "<b>일터를 만들어 보세요</b>아래에서 건물을 골라 초록 표시에 겹쳐 클릭하세요. 오른쪽 위 「야시장」에서 마을 상황을 확인할 수 있습니다."
    ][i])
  }
  function progress(){
    const s=g.s;
    return [Object.keys(s.flags).length,g.menu().length,g.connected().filter(Boolean).length]
  }
  function refresh(){
    if(!g)return;
    const s=g.s,m=s.market;
    const hour=m?20:floor(s.clock*24)%24;
    setText('clockFace',icon(hour>=6&&hour<18?'sun':'moon'));
    setText('date',s.day+"일째<small>"+String(hour).padStart(2,'0')+"시 · "+(hour<5?"밤":hour<9?"아침":hour<16?"낮":hour<19?"저녁":"밤")+'</small>');
    setText('rate',u.rate+'×');setText('pause',icon(u.paused?'play':'pause'));
    $('pause').classList.toggle('on',u.paused);
    $('trails').classList.toggle('on',u.trails);
    $('goal').classList.toggle('ready',g.ready());
    setText('goal',icon('bell')+(g.ready()?"야시장 열기":"야시장 준비"));
    setText('region',(u.cam.z<=zoomAll()+.02?"마을 전경":u.cam.y<-505?"별의 광장":u.cam.y<-327?"바람의 언덕":u.cam.y<-150?"잉걸불 바위턱":u.cam.x>935?"동쪽 항구":"조개껍데기 해변")+' <span>⌖</span>');
    $('tools').lastChild.disabled=!s.history.length;
    $('hud').classList.toggle('market',!!m);
    $('hud').classList.toggle('clean',u.clean);$('showUI').hidden=!u.clean;
    $('parade').hidden=!m;
    if(m){
      let a=s.people.filter(p=>p.atMarket).length;
      setText('parade',m.end?"<button class=\"primary\" data-do=\"ending\">야시장 이야기 읽기</button> <button data-do=\"clean\">풍경만 보기</button>":m.show?"별의 야시장 · "+m.menu.length+"종의 특산품이 모였습니다":"불빛 행렬 · 별의 광장에 "+a+' / '+s.people.length+"명");
      if(m.end&&!m.read&&!modal){m.read=true;dialog('ending')}
    }
    panel();refreshGuide();View.map(g,u,mini)
  }
  function dialog(id){
    if(!id){modal='';$('veil').hidden=true;return}
    modal=id;keys={};drag=null;mouse=null;updateHover();Bard.play('book');
    let s=g?.s,t='',h='';
    const btn=(key,title,cl='secondary')=>'<button class="'+cl+'" data-do="'+key+'">'+title+'</button>';
    const here=(n,content)=>'<button class="tile" data-n="'+n+'">'+content+'</button>';
    if(['memories','people','recipes'].includes(id)){
      t="마을 추억 수첩";
      h+='<div class="tabs row">'+['memories','people','recipes'].map((k,j)=>btn(k,["있었던 일","주민 명부","특산품 도감"][j],k===id?'on':'tab')).join('')+'</div>'
    }
    switch(id){
      case 'restart':
        t="새 마을을 만들까요?";h="<p>현재 마을 기록이 새 마을로 덮어쓰입니다.</p><div class=\"row\">"+btn('close',"취소")+btn('new',"처음부터",'primary')+'</div>';break;
      case 'settings':
        t="바람의 목수 도구함";
        h='<p>'+(storageOK?"이 브라우저에 자동 저장 중입니다.":"이 환경에서는 저장할 수 없습니다.")+'</p><div class="row">'+btn('mute',muted?"소리 켜기":"소리 끄기")+btn('save',"지금 저장")+btn('clean',"풍경만 보기 (Tab)")+'</div><div class="line"></div><div class="row">'+btn('title',"타이틀로 돌아가기")+btn('restart',"새 마을 만들기")+btn('close',"마을로 돌아가기",'primary')+'</div>';break;
      case 'help':
        t="바람의 목수 안내서";
        h="<h3>발자국 따라가기</h3><p>자주 다닐수록 금빛 발자국이 진해집니다. 바위 오르막에는 계단을 놓고 골짜기에는 현수교를 놓으세요. 도르래는 두 층을 바로 잇습니다. 오른쪽 위 발자국 버튼으로 통행 횟수를 볼 수 있습니다.</p><h3>주민의 눈 빌리기</h3><p>주민을 클릭하면 상상이 하얀 선으로 떠오릅니다. 집이나 공방에서 사람이 없는 곳을 클릭하면 시설을 살펴볼 수 있습니다. 추억 수첩의 명부에서도 주민을 따라갈 수 있습니다.</p><h3>마을 만들기</h3><p>아래의 도구를 골라 초록 표시에 맞춰 클릭하세요. 금빛 표시는 새 특산품이 나올 수 있다는 뜻입니다. 장인과 손님이 찾아올 때 들여다보세요. 건설은 언제나 무료입니다. 철거하거나 되돌려 다시 지을 수 있습니다.</p><div class=\"line\"></div><p>드래그·방향키·WASD로 이동 / 휠로 확대·축소<br>우클릭·Esc로 취소 / Ctrl + Z로 한 단계 되돌리기<br>M: 전경 / T: 발자국 / B: 추억 수첩<br>Space: 일시 정지 / F: 배속 / Tab: 풍경만 보기</p><div class=\"row\">"+btn('goal',"야시장 준비")+btn('close',"마을로 돌아가기",'primary')+'</div>';break;
      case 'goal':{
        t="별의 야시장 준비";
        let [f,r,a]=progress(),safe=g.connected();a+=Number(g.safe.has(pier));
        h="<p>절벽 꼭대기에서 세 일족이 가게를 엽니다. 준비가 끝나면 종을 울리세요.</p><h3>일족의 가게 "+f+" / 3 · 물자 수송로 "+a+" / 4</h3><small>일족의 일터에 장인과 다른 일족 손님이 오면 가게가 열립니다. 각 집과 동쪽 등대에서 종탑까지 바위를 타지 않고 걸어갈 길을 이으세요.</small><div class=\"list\">";
        for(let i=0;i<3;i++){
          let v=s.flags[i];
          h+=here(homes[i],'<span style="color:'+colors[i]+'">'+clan[i]+"</span> <span style=\"flex:1\">"+(v?"가게 확정 · "+v.title:crafts[i*2]&&name(crafts[i*2])+" 또는 "+name(crafts[i*2+1]))+'</span><span class="'+(safe[i]?'done':'')+'">'+(safe[i]?"길 연결됨":"길 연결 중")+" ›</span>")
        }
        h+=here(pier,"<span style=\"color:#ffdc95\">동쪽 등대</span> <span style=\"flex:1\">야시장을 밝히는 항구</span><span class=\""+(g.safe.has(pier)?'done':'')+'">'+(g.safe.has(pier)?"길 연결됨":"길 연결 중")+" ›</span>");
        h+="</div><h3>야시장으로 나를 특산품 "+r+"종 (목표 4종)</h3><p>옆이나 위아래 시설에서 일을 시작해 재료가 도착하면 특산품이 만들어집니다. 두 시설에서 종탑까지 길이 이어지면 야시장에 나를 수 있습니다.</p><div class=\"row\">"+btn('recipes',"특산품 도감")+btn('network',"연결된 길 보기")+(g.ready()?btn('begin',"종 울리기",'primary'):btn('peak',"종탑 보기"))+'</div>';
        break
      }
      case 'people':
        h+='<div class="grid">'+s.people.slice().sort((a,b)=>a.id-b.id).map(p=>'<button class="tile" data-id="'+p.id+'">'+face(p.id)+'<span>'+names[p.id]+'<small>'+target(p)+'</small></span></button>').join('')+'</div>';break;
      case 'memories':
        h+="<small>지금까지 "+Object.keys(s.friends).length+"쌍이 처음 만났습니다. 기록을 고르면 해당 장소로 이동합니다.</small><div class=\"list\">"+s.journal.map(e=>here(e.n,'<small style="flex:none">'+e.day+"일째</small><span"+(['recipe','flag'].includes(e.type)?' class="done"':'')+'>'+e.text+'</span>')).join('')+'</div>';
        if(!s.journal.length)h+="<p>새 건물의 첫 방문과 길에서의 첫 만남을 이곳에 적습니다.</p>";break;
      case 'recipes':
        h+="<small>발견 "+Object.keys(s.recipes).length+"종 / 야시장으로 나를 특산품 "+g.menu().length+"종. 양옆, 바로 위아래, 대각선 옆까지 닿습니다. 열이나 바람을 보낼 때는 보내는 쪽을 한 층 아래에 두세요.</small><div class=\"grid\">";
        combos.forEach(([a,b,text,say,up],i)=>{
          const v=s.recipes[i];
          let description='<span><b>'+text+'</b><small>'+say+'</small>';
          if(v){
            const pair=g.pairs.find(pair=>pair.k===i);
            let delivered=g.menu().includes(i);
            const n=pair?!g.safe.has(pair.a)?pair.a:pair.b:v.a;
            h+=here(n,description+'<small class="'+(delivered?'good':'')+'">'+(delivered?"야시장으로 · "+v.trips+"회 배달":pair?"길 확인하기 ›":"원래 시설이 있던 장소 ›")+'</small></span>');
          }else h+="<div class=\"tile\">? · "+name(a)+(up?" 위에 ":"와 ")+name(b)+'</div>'
        });
        h+='</div><br>'+btn('goal',"야시장 준비");break;
      case 'ending':{
        t="바다와 불과 덩굴의 첫 야시장";
        let [a,b,c]=Object.values(s.flags);
        h='<p>'+a.owner+"의 노점 앞에서 "+b.owner+"가 "+c.owner+"에게 손을 흔들었습니다. 한낮엔 그토록 멀던 바다 소리가 오늘은 광장까지 들립니다.</p><p>바람의 목수가 고개를 들자 별 아래 작은 발자국이 여럿 겹쳐 있었습니다. 내일 아침이면 누군가 다시 처음 보는 길을 걷기 시작하겠지요.</p><div class=\"tile\"><div><b>"+s.day+"일째 · "+s.people.length+"명이 사는 마을 · "+Object.keys(s.friends).length+"쌍의 만남</b><small>오늘 밤 차림표 · "+s.market.menu.map(i=>combos[i][2]).join(", ")+'</small></div></div><br><div class="row">'+btn('close',"야시장 바라보기",'primary')+btn('continue',"마을 만들기 계속")+btn('restart',"처음부터")+'</div>';
        break
      }
    }
    $('dialog').innerHTML=close+'<h2>'+t+'</h2>'+h;$('dialog').scrollTop=0;$('veil').hidden=false;portraits()
  }
  function act(id){
    switch(id){
      case 'close':if(modal)dialog('');else selectTool(null);break;
      case 'new':start(false);break;
      case 'resume':start(true);break;
      case 'skip':g.s.intro=3;refreshGuide();break;
      case 'direct':{let n=u.selected;if(!g.build('road',n))notify(g.can('road',n));selectTool(null);break}
      case 'decor':{const o=g.s.buildings[u.selected];o.decor=!o.decor;Bard.play('select');save();panel();break}
      case 'remove':g.build('remove',u.selected);selectTool(null);break;
      case 'dream':{let v=u.vision;selectTool(v.kind);u.sketch=v.n;break}
      case 'follow':u.follow=!u.follow;panel();break;
      case 'peak':dialog('');selectTool(null);focus(peak);break;
      case 'network':dialog('');selectTool(null);u.network=true;u.reachTime=26;if(u.cam.z>zoomAll()+.01)fit();notify("초록색 길은 종탑까지 이어집니다. 각 집과 등대, 특산품을 만드는 시설까지 길을 이으세요.");break;
      case 'mute':toggle();dialog('settings');break;
      case 'save':dialog('');notify(save()?"마을을 저장했습니다.":"이 브라우저에서는 저장할 수 없습니다.");break;
      case 'title':save();title();break;
      case 'begin':dialog('');selectTool(null);$('toast').hidden=true;u.trails=u.network=u.paused=false;u.rate=1;u.panMarket=true;u.clean=false;g.festival();Bard.play('bell');save();refresh();break;
      case 'continue':dialog('');g.finish();u.panMarket=false;u.clean=false;refresh();save();break;
      case 'clean':dialog('');u.clean=!u.clean;refresh();break;
      default:dialog(id)
    }
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.do)act(b.dataset.do);
    if(b.dataset.paint!=null){g.s.buildings[u.selected].variant=+b.dataset.paint;Bard.play('select');save();panel()}
    if(b.dataset.id!=null){dialog('');see(+b.dataset.id)}
    if(b.dataset.n!=null){dialog('');selectTool(null);focus(+b.dataset.n)}
  });
  $('veil').addEventListener('click',e=>{if(e.target===$('veil'))dialog('')});
  function toggleTrail(){
    u.trails=!u.trails;
    if(u.trails)notify("금빛이 진할수록 최근에 자주 다닌 길입니다. 횟수는 지금까지의 합계입니다.");
    refresh()
  }
  function speed(){u.rate=u.rate===4?1:u.rate*2;u.paused=false;refresh()}
  function pause(){u.paused=!u.paused;refresh()}
  for(let [id,fn] of Object.entries({pause,rate:speed,help:()=>dialog('help'),settings:()=>dialog('settings'),book:()=>dialog('memories'),goal:()=>dialog('goal'),trails:toggleTrail,fit,region:fit,in:()=>zoom(1.25),out:()=>zoom(.8),titleSound:toggle,showUI:()=>act('clean')})){
    $(id).onclick=fn;
    if(sprites[id])$(id).innerHTML=icon(id)+({book:"<span class=\"wide\">추억 수첩</span>",trails:"<span class=\"wide\">발자국</span>"}[id]||'')
  }
  $('showUI').innerHTML=icon('fit')+" 되돌리기";

  function lookup(x,y){
    const {x:a,y:b}=View.local(x,y),tool=u.tool;
    let best=Infinity,n=null,person=null;
    if(!tool){
      for(let p of g.s.people){
        const v=g.pos(p),d=hypot(v.x-a,(v.y-12-b)*.73);
        if(d<=max(11,12/u.cam.z)&&d<best){person=p.id;best=d}
      }
      if(person!=null)return {person,n}
    }
    if(!tool&&u.vision?.kind&&abs(a-X(u.vision.n))<=53&&abs(b-Y(u.vision.n)+39)<44)return {n:u.vision.n,person,dream:true};
    const onlyRoad=['road','lift','bridge'].includes(tool);
    for(let e of edges){
      if(onlyRoad?e.type!==tool:e.type==='walk'||tool&&tool!=='remove'||!g.s.roads[e.id]&&!(e.type==='road'&&!tool&&g.s.traffic[e.id]?.total))continue;
      const p=View.center(e.id);
      let dx=abs(p.x-a),dy=abs(p.y-b);
      if(!onlyRoad&&g.s.roads[e.id]&&e.type==='road')dx=abs(p.x-a+(p.y-b)*Town.slope(e)*.47);
      let rx=e.type==='bridge'?(X(e.b)-X(e.a))*.5:onlyRoad?44:tool?19:18;
      let ry=e.type==='bridge'?(onlyRoad?35:17):e.type==='road'?45:87;
      if(dx<=rx&&dy<=ry&&dx/rx+dy/ry<best){n=e.id;best=dx/rx+dy/ry}
    }
    if(n==null&&!onlyRoad)for(let i of cells){
      if(!tool&&!g.kind(i))continue;
      if(abs(X(i)-a)<=(tool?57:47)&&b>=Y(i)-(tool?88:75)&&b<Y(i)+8){n=i;break}
    }
    return {person,n}
  }
  function updateHover(){
    const tip=$('tip');tip.hidden=true;
    if(!g)return;
    u.hover=null;u.overPerson=null;
    if(drag||!mouse||modal||u.clean||g.s.market)return;
    let {x,y}=mouse,{person,n,dream}=lookup(x,y);
    u.hover=n;u.overPerson=person;
    world.style.cursor=u.tool?'crosshair':person!=null||n!=null?'pointer':'grab';
    let msg='';
    if(u.tool){
      const k=u.tool,why=g.can(k,n);
      if(why)msg=why;
      else if(k==='remove')msg=name(paths[n]?.type||g.kind(n))+" 철거";
      else if(paths[n])msg=name(k)+" 놓기 · "+(g.s.traffic[n]?.total||0)+"회 통행";
      else{
        const pairs=View.potential(g,n,k);
        msg=name(k)+" 짓기"+(pairs.length?'\n'+[...new Set(pairs.map(a=>a.title))].join(", ")+"와 함께 새 특산품 예상":'')
      }
    }else if(dream)msg=name(u.vision.kind)+" 고르기";
    else if(person!=null)msg=names[person]+"의 시선으로 보기";
    else if(paths[n])msg=(g.s.roads[n]?name(paths[n].type):"발자국 · 계단 놓기")+" · "+(g.s.traffic[n]?.total||0)+"회";
    else if(n!=null&&g.kind(n))msg=name(g.kind(n))+" 살펴보기";
    if(msg){
      if(tip.textContent!==msg)tip.textContent=msg;
      tip.style.left=max(8,x+(x>innerWidth-322?-284:51))+'px';
      tip.style.top=min(innerHeight-78,max(y-55,12))+'px';
      tip.style.color=u.tool&&g.can(u.tool,n)?'#ffc4a6':'#fff0bf';tip.hidden=false
    }
  }
  function click(x,y){
    if(u.clean||g.s.market)return;
    let {n,person,dream}=lookup(x,y);
    if(dream){act('dream');return}
    if(u.tool){
      let reason=g.can(u.tool,n);
      if(reason){Bard.play('error');notify(reason);return}
      if(g.build(u.tool,n,false,u.dreamer)){
        if(u.dreamer!=null)notify(names[u.dreamer]+"에게 "+name(u.tool)+" 완성 소식을 전했습니다.",n);
        u.sketch=null;u.dreamer=null;
        if(!paths[n]&&u.tool!=='remove'&&g.s.intro===2)g.s.intro=3;
        refresh();save()
      }
    }else if(person!=null)see(person);
    else if(n!=null)inspect(n);
    else selectTool(null)
  }
  world.oncontextmenu=e=>e.preventDefault();
  world.onpointerdown=e=>{
    if(!g||modal)return;
    if(e.button===2){selectTool(null);return}
    drag={x:e.clientX,y:e.clientY,cx:u.cam.x,cy:u.cam.y,move:false};
    world.setPointerCapture(e.pointerId);updateHover()
  };
  world.onpointermove=e=>{
    if(!g||modal)return;
    let x=e.clientX,y=e.clientY;mouse={x,y};
    if(drag){
      if(hypot(x-drag.x,y-drag.y)>5)drag.move=true;
      if(drag.move){
        manual();u.cam.x=drag.cx-(x-drag.x)/u.cam.z;u.cam.y=drag.cy-(y-drag.y)/u.cam.z;
        world.style.cursor='grabbing';bounds()
      }
    }else updateHover()
  };
  world.onpointerup=e=>{
    if(!drag)return;
    const m=drag.move;drag=null;
    if(!m)click(e.clientX,e.clientY);updateHover()
  };
  world.onpointercancel=()=>drag=null;
  world.onpointerleave=()=>{mouse=null;updateHover()};
  world.addEventListener('wheel',e=>{if(!g||modal)return;e.preventDefault();zoom(e.deltaY>0?.86:1/.86,e.clientX,e.clientY)},{passive:false});
  function mapJump(e){
    let b=mini.getBoundingClientRect();
    manual();u.cam.z=max(u.cam.z,zoomDefault());
    u.cam.x=((e.clientX-b.x)/b.width*156-6)*1640/156;
    u.cam.y=((e.clientY-b.y)/b.height*85-71)*1640/156;
    bounds()
  }
  mini.onpointerdown=e=>{mini.setPointerCapture(e.pointerId);mapJump(e)};
  mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId))mapJump(e)};
  addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
    if(modal){if(k==='escape')dialog('');return}
    if(!g)return;
    if(e.ctrlKey||e.metaKey){if(k==='z'){e.preventDefault();undo()}return}
    if(k===' '||k==='tab'||k.startsWith('arrow'))e.preventDefault();
    keys[k]=true;
    if(e.repeat)return;
    if(k==='escape'){if(u.clean)act('clean');else{selectTool(null);u.trails=false;u.network=false}}
    if(k==='tab')act('clean');
    if(k===' ')pause();
    if(k==='f')speed();
    if(k==='m')fit();
    if(g.s.market||u.clean)return;
    if(k==='b')dialog('memories');
    if(k==='h')dialog('help');
    if(k==='t')toggleTrail();
    if(/^[1-9]$/.test(k))selectTool(tools[+k-1])
  });
  addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);
  addEventListener('blur',()=>{keys={};drag=null;if(g)save()});
  addEventListener('resize',()=>{if(g)bounds()});
  addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)save()});
  function animate(dt){
    let s=g.s,a=u.cam,m=s.market;
    let dx=+(keys.arrowright||keys.d||0)-(keys.arrowleft||keys.a||0);
    let dy=+(keys.arrowdown||keys.s||0)-(keys.arrowup||keys.w||0);
    if(dx||dy){manual();a.x+=dx*dt*540/a.z;a.y+=dy*dt*540/a.z;bounds()}
    function glide(x,y,z,k){
      a.x+=(x-a.x)*k;a.y+=(y-a.y)*k;a.z+=(z-a.z)*k;bounds()
    }
    if(u.follow){
      let p=s.people.find(p=>p.id===u.person),v=u.vision,n=v.n,{x,y}=g.pos(p);
      let k=min(1,dt*5.4),z=min(zoomDefault()*1.21,(innerWidth-380)/(abs(X(n)-x)+160),(innerHeight-224)/(abs(Y(n)-y)+160));
      z=max(zoomAll()*1.15,z);
      glide((x+X(n))*.5-148/z,(y+Y(n))*.5-22,z,k)
    }
    if(m&&u.panMarket){
      const z=m.show?min(innerWidth/525,innerHeight/315):zoomAll()*1.04;
      glide(m.show?X(peak):754,m.show?Y(peak)-26:-330,z,min(1,dt*(m.show?1.44:1.95)))
    }
    if(u.network&&(u.reachTime-=dt)<0)u.network=false;
    if(!u.paused&&!modal){
      let d=dt*u.rate;u.time+=d;
      while(d>.00001){let h=min(d,.066);g.tick(h);d-=h}
      for(let f of u.fx)f.a+=dt;
      u.fx=u.fx.filter(f=>f.a<f.len);
      if(m?.show&&u.time-lastFire>1.08){
        let k=floor(u.time*5);lastFire=u.time;
        u.fx.push({x:X(peak)+sin(k*2)*184,y:Y(peak)-115+23*sin(k),type:'firework',a:0,len:1.42,k});Bard.play('firework',sin(k)*.65)
      }
      if(u.time-lastSfx>2.9){
        lastSfx=u.time;
        if(s.people.some(p=>p.action==='work'&&p.goods==='forge'&&abs(X(p.n)-a.x)<innerWidth/a.z/2&&abs(Y(p.n)-a.y)<innerHeight/a.z/2))Bard.play('hammer');
        else if(a.y>-175&&floor(u.time)%4===0)Bard.play('wave')
      }
    }
    Bard.scene(View.light(s)[0],!!m,u.paused||!!modal)
  }
  function loop(now){
    const dt=last?min((now-last)/1000,.15):.016;last=now;
    if(g){
      animate(dt);
      View.render(g,u);
      if(now-lastUI>160){lastUI=now;refresh();updateHover()}
      if(now-lastSave>5000)save()
    }else View.title(now/1000);
    requestAnimationFrame(loop)
  }
  belt();title();requestAnimationFrame(loop)
})();
