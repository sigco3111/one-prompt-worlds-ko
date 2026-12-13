// 空街ベーカリー　画面・入力・島ごとの記録
(()=>{
  'use strict';
  const T=Town,V=View,S=BakeryAudio;
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const icons={
    pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8Z',
    sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 4q7 8 0 16',
    mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
    menu:'M4 6h16M4 12h16M4 18h16',close:'M5 5l14 14M5 19L19 5',
    left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
    book:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',
    map:'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3z M8 3v15m8-12v15',
    blocks:'M2 3h8v8H2z M2 14h8v7H2z M14 14h8v7h-8z M15 6l3-3 4 4-4 4-4-4Z',
    rotate:'M20 10a8 8 0 1 0 0 5M20 4v6h-6',
    route:'M5 18L18 5M9 5h3M5 9v3 M2 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    undo:'M3 10l6-6M3 10l6 6M3 10h11q7 0 7 6v3',
    feather:'M3 21L16 8M6 18Q3 9 13 4q4-2 8-1 0 6-2 9l-5 1 3 2q-5 5-11 3Z',
    eye:'M2 12Q12-3 22 12 12 27 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    yes:'M4 12l5 6L20 6',home:'M2 11l10-8 10 8M5 9v12h14V9M10 21v-7h4v7',
    lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3',
    star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
    alert:'M12 3l10 18H2zM12 9v5M12 17v.5'
  };
  const icon=key=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(key==='pause'?4:2.2)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[key]+'"/></svg>';
  all('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon));
  const pollen=document.createElement('div');
  pollen.className='pollen';
  pollen.innerHTML=Array.from({length:39},(_,i)=>'<i style="--x:'+i*59%100+'%;--y:'+i*17%100+'%;--delay:-'+(i*.841%5)+'s"></i>').join('');
  $('#title').prepend(pollen);
  const recordKey='skytown-bakery-v1', state=load();
  let s=null,l=null,g=null, ui={}, speed=1, paused=false, modal='',page=0,
    w,h,z, clock=0, last=0,stored=0, toastTimer, countdown=-1;
  function load(){
    try{
      const save=JSON.parse(localStorage.getItem(recordKey));
      if(save?.islands?.length===4&&save.stars?.length===4)return save;
    }catch{}
    return {current:0,islands:[null,null,null,null],stars:[0,0,0,0],muted:false}
  }
  function save(){
    try{localStorage.setItem(recordKey,JSON.stringify(state))}
    catch{$('#saveNotice').hidden=false}
  }
  function sound(){
    S.mute(state.muted);
    $('#sound').innerHTML=icon(state.muted?'mute':'sound');
    $('#sound').title=state.muted?"소리 켜기(M)":"소리 끄기(M)"
  }
  document.addEventListener('pointerdown',()=>S.unlock(),true);
  document.addEventListener('keydown',()=>S.unlock(),true);
  $('#sound').onclick=()=>{state.muted=!state.muted;sound();save();S.play('click')};
  sound();
  function resize(){
    z=Math.min(innerWidth/1240,innerHeight/720);
    w=Math.min(1550,innerWidth/z);h=Math.min(890,innerHeight/z);
    Object.assign($('#stage').style,{width:w+'px',height:h+'px',transform:'translate(-50%,-50%) scale('+z+')'});
    $('#game').classList.toggle('observing',!!ui.observe);
    V.resize(w,h,z*devicePixelRatio,l,ui.observe);
    if(s&&!ui.observe)rack()
  }
  window.addEventListener('resize',resize);
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)save()});
  function toast(str){
    clearTimeout(toastTimer);
    const e=$('#toast');e.textContent=str;e.classList.add('on');
    toastTimer=setTimeout(()=>e.classList.remove('on'),1850)
  }
  const num=i=>'0'+(i+1);
  function title(){
    close();save();
    s=l=g=null;ui={};S.scene(-1);
    $('#game').hidden=true;$('#title').hidden=false;
    document.body.className='cover';delete document.body.dataset.level;
    const progress=state.islands.some(Boolean);
    $('#start').innerHTML=icon('play')+(progress?"이어서 하기":"시작하기");
    $('#choose').hidden=!progress;
    $('#titleContent').style.top=progress?'48%':'50%';
    resize()
  }
  function enter(index,fresh=false){
    close();V.reset();
    const newGame=fresh||!state.islands[index];
    if(newGame)state.islands[index]=T.create(index);
    state.current=index;s=state.islands[index];l=T.levels[index];g=T.rebuild(s);
    ui={pick:-1,r:0,hover:null,grab:0,routes:false};
    page=0;paused=false;speed=1;countdown=-1;
    document.body.className='';document.body.dataset.level=index;
    $('#game').hidden=false;$('#title').hidden=true;
    $('#toast').classList.remove('on');
    S.scene(index);resize();
    ui.pick=available()[0]??-1;
    update();save();
    if(newGame)intro();
    else if(g.clear&&!s.cleared)finish()
  }
  $('#start').onclick=()=>{S.play('click');enter(state.current)};
  $('#choose').onclick=()=>map('title');
  $('#guideTitle').onclick=()=>guide('title');
  function clockUI(){
    $('#pause').classList.toggle('active',paused);
    $('#pause').innerHTML=icon(paused?'play':'pause');
    $('#pause').title=paused?"다시 시작(Space)":"시간 멈추기(Space)";
    all('[data-speed]').forEach(b=>b.classList.toggle('active',!paused&&+b.dataset.speed===speed));
    if(s)info()
  }
  $('#pause').onclick=()=>{S.play('click');paused=!paused;clockUI()};
  for(const btn of all('[data-speed]'))btn.onclick=()=>{S.play('click');paused=false;speed=+btn.dataset.speed;clockUI()};
  const available=()=>s.poses.map((pose,i)=>pose?-1:i).filter(i=>i>=0);
  const moving=()=>ui.pick>=0&&s.poses[ui.pick];
  const pageCount=()=>Math.max(1,Math.ceil(available().length/3));
  const inHand=()=>available().slice(page*3,page*3+3);
  function report(t){
    const homes=l.houses.filter(n=>n.t===t);
    const linked=homes.filter(n=>g.by[n.id]?.ok).length;
    const placed=homes.filter(n=>g.by[n.id]).length;
    const sent=homes.reduce((sum,n)=>sum+s.units[n.id].count,0);
    const need=homes.length*l.quota;
    const good=T.needs[t];
    const source=[...T.needs[good]].map(key=>T.goods[key]).join(" + ");
    return '<b>'+T.goods[good]+" · "+sent+' / '+need+"개</b>"+
      '<div class="track"><span style="width:'+100*sent/need+'%"></span></div>'+
      '<small>'+source+' → '+T.names[good]+'</small>'+
      '<small>'+T.names[t]+" · 연결 "+linked+' / '+homes.length+"채"+(homes.length>placed?"(미배치 "+(homes.length-placed)+")":'')+'</small>'
  }
  function records(){
    for(const slot of all('[data-report]')){
      const t=slot.dataset.report, str=report(t);
      if(slot.dataset.msg!==str){
        slot.innerHTML=str;slot.dataset.msg=str
      }
      slot.parentElement.classList.toggle('highlighted',t===ui.filter)
    }
  }
  function note(t){
    const card=document.createElement('button');
    card.className='dispatch';
    card.innerHTML='<canvas width="125" height="121"></canvas><div data-report="'+t+'"></div>';
    V.mini(card.querySelector('canvas'),[{x:0,y:0,t}]);
    card.onclick=()=>{
      S.play('select');
      if(!ui.routes)network(t);
      else{ui.filter=ui.filter===t?null:t;records();info()}
    };
    return card
  }
  function rack(){
    const free=available(), count=pageCount();
    page=Math.max(0,Math.min(page,count-1));
    $('#rack header b').textContent=ui.routes?"배달 노트":"건축 조각";
    $('#remaining').textContent=ui.routes?s.total+"개":"남은 조각 "+free.length;
    $('#ledger').hidden=!ui.routes;
    $('#rack').classList.toggle('read',ui.routes);
    $('#routes').classList.toggle('active',ui.routes);
    $('#undo').disabled=!s.undo.length;
    $('#recipes').replaceChildren();
    const pieces=$('#pieces');pieces.replaceChildren();
    if(ui.routes){
      for(const type of l.types)$('#recipes').appendChild(note(type));
      records();return
    }
    const extra=l.types.slice().sort((a,b)=>{
      const missing=t=>l.houses.filter(n=>n.t===t&&s.units[n.id].count<l.quota).length;
      return missing(b)-missing(a)
    });
    for(let j=0;j<3;j++){
      const i=inHand()[j];
      if(i==null){
        if(extra.length)pieces.appendChild(note(extra.shift()));
        else{
          const empty=document.createElement('div');empty.className='advice';
          empty.innerHTML=j===1?icon('route')+"<b>배달을 지켜봐요</b>집 위 숫자는 남은 주문 수예요.<br>모두 배달하면 깃발이 올라갑니다.":
            icon('rotate')+"<b>배치를 바꾸려면</b>옮길 시설을 클릭하고<br>새 자리를 고르세요.";
          pieces.appendChild(empty)
        }
        continue
      }
      const b=document.createElement('button'), selected=i===ui.pick;
      b.className='piece'+(selected?' selected':'');
      b.dataset.index=i;
      const group=T.cells(s.level,i,{x:0,y:0,r:selected?ui.r:0});
      b.innerHTML='<canvas></canvas><b class="num">'+(j+1)+'</b><span>'+group.map(n=>T.names[n.t]).join("·")+'</span>';
      pieces.appendChild(b);
      const el=b.querySelector('canvas');
      el.width=el.clientWidth*2;el.height=el.clientHeight*2;
      V.mini(el,group);
      b.onclick=()=>select(i===ui.pick?-1:i);
    }
    $('#prev').disabled=$('#next').disabled=count<=1;
    $('#pages').innerHTML=count===1?'1 / 1':Array.from({length:count},(_,j)=>'<button class="'+(j===page?'active':'')+'" title="'+(j+1)+"페이지\"></button>").join('');
    all('#pages button').forEach((b,i)=>b.onclick=()=>changePage(i));
    $('#rotate').disabled=$('#cancel').disabled=ui.pick<0;
    records()
  }
  function changePage(p){
    const count=pageCount();page=(p+count)%count;select(inHand()[0]??-1)
  }
  $('#prev').onclick=()=>changePage(page-1);
  $('#next').onclick=()=>changePage(page+1);
  function quest(){
    const i=s.level, max=l.houses.length, left=l.houses.filter(n=>!g.by[n.id]).length;
    const html="<div class=\"isle\">하늘섬 "+num(i)+'<span>'+T.levels.map((v,j)=>'<em class="'+(i===j?'on':state.stars[j]?'past':'')+'"></em>').join('')+'</span></div>'+
      '<h2>'+l.name+"</h2><div class=\"goal\">모든 집에 "+l.quota+"회씩 배달</div>"+
      "<div class=\"goalrow\"><span>배부른 집</span><b class=\"bigcount\">"+g.served+' / '+max+'</b></div>'+
      '<div class="track"><span style="width:'+100*g.served/max+'%"></span></div>'+
      "<small class=\"spread\">배달 가능 "+g.connected+"채<span>보관 중인 집 "+left+"채</span></small>"+
      '<button class="bonus '+(g.gold?'won':'')+'">'+icon('feather')+"황금 깃털<span>강화 "+g.buffs+' / '+l.bonus+'</span>'+icon('right')+'</button>';
    if($('#quest').dataset.msg!==html){
      $('#quest').dataset.msg=html;
      $('#quest').innerHTML=html;
      $('#quest .bonus').onclick=bonus
    }
    $('#completed').hidden=!s.cleared&&!g.clear
  }
  function describe(n){
    const {t,u}=n, name=T.names[t], range=n.range+"칸";
    if(T.home(t)){
      const shop=T.names[T.needs[t]],want=T.goods[T.needs[t]];
      const status=u.count>=l.quota?"배불러요! 깃발이 올라갔어요":n.ok?"배달 대기 중":n.from.length?shop+" 재료가 부족합니다":range+" 안에 "+shop+" 필요";
      return [name+" · "+want+'  '+u.count+' / '+l.quota+"회",status]
    }
    if(T.raw(t)){
      return [name+" · "+T.goods[t]+" 재고 "+u.stock+" / 2 · 배달처 "+n.to.length+"곳",
        !n.ok?"옆에 꽃밭이 없어 쉬는 중":(n.boost?(t==='h'?"꽃밭 덕분에 가동 중":"수확 속도 2배"):T.names[T.benefits[t]]+" 옆에서는 수확 속도 2배")+" / 배달 거리 "+range]
    }
    if(T.shop(t)){
      return [name+" · "+T.goods[t]+" 재고 "+u.stock+" / 2 · 배달처 "+n.to.length+"채",
        !n.ok?"부족: "+n.missing.map(v=>T.goods[v]).join("·")+" / "+range+" 안에 재료 생산지가 필요합니다":
          [...T.needs[t]].map(v=>T.goods[v]+(u.bag[v]?" 있음":T.incoming(s,n,v)?" 운송 중":" 대기 중")).join(" · ")+" / 배달 거리 "+range]
    }
    return [name,({s:"옆 밀밭의 수확 속도가 2배",f:"옆 양봉장이 가동되고 사과밭의 수확 속도가 2배",m:"옆 시설의 배달 범위가 2칸에서 3칸으로 늘어납니다",t:"섬에 뿌리내린 큰 나무. 제비는 위로 날아갈 수 있어요"})[t]]
  }
  function info(){
    if(!s)return;
    let big='',sub='',tone='',sym='blocks';
    const n=ui.hover&&g.grid.get(ui.hover.x+','+ui.hover.y);
    const action=moving()?"<button class=\"milky\" id=\"stash\">보관함으로</button>":'';
    if(ui.ghost){
      if(ui.bad){
        big=ui.bad;tone='bad';sym='alert';sub="빈 땅에서 돌리거나 다른 곳에 놓아 보세요. 우클릭으로도 돌릴 수 있어요."
      }else{
        const p=ui.preview, change=p.connected-g.connected, bonus=p.buffs-g.buffs;
        const sign=x=>x>0?"+"+x:x<0?'−'+Math.abs(x):'±0';
        const warnings=[];
        const lost=g.nodes.filter(n=>T.home(n.t)&&n.ok&&!p.by[n.id]?.ok);
        if(lost.length)warnings.push("기존 배달처 중 "+lost.length+"채에 배달할 수 없게 됩니다");
        for(const cell of ui.ghost){
          const a=p.by[cell.id];
          if(a.ok)continue;
          if(T.home(a.t)&&!lost.some(n=>n.id===a.id))warnings.push(T.names[a.t]+": "+T.goods[T.needs[a.t]]+" 배달 불가");
          else if(T.shop(a.t))warnings.push(T.names[a.t]+": "+a.missing.map(k=>T.goods[k]).join("·")+" 필요");
          else if(a.t==='h')warnings.push("양봉장 옆에 꽃밭이 필요해요")
        }
        big="배달 가능 "+p.connected+"채("+sign(change)+") · 강화 "+p.buffs+"("+sign(bonus)+")";
        tone=lost.length?'bad':change>0||bonus>0?'good':'';
        const unused=ui.ghost.find(cell=>T.raw(cell.t)&&!p.by[cell.id].to.length);
        sub=warnings.length?warnings.slice(0,2).join(" / "):change>0?"새 배달 경로가 열려요! 클릭해 여기에 배치":
          unused?T.names[unused.t]+" 배달처가 없어요. 나중에 가까운 곳에 가게를 지을 수 있어요.":
          "클릭: 배치 / 우클릭·R: 회전";
        sym=warnings.length?'alert':change>0?'yes':'route'
      }
    }else if(n){
      [big,sub]=describe(n);
      sub+=n.piece<0?" · 고정":" · 클릭해서 이동";
      sym=T.home(n.t)?'home':'route'
    }else if(ui.pick>=0){
      const types=l.shapes[ui.pick].map(n=>n.t);
      big=(moving()?"옮기는 중 · ":'')+types.map(t=>T.names[t]).join(" + ");
      sym=moving()?'rotate':'blocks';
      sub=moving()?"빈 땅 클릭: 이동 / R: 회전 / Esc: 취소":
        !s.level&&!s.poses.some(Boolean)?"빨간 집에서 2칸 안에 빵집을 놓아 보세요. 빈 땅 클릭으로 배치하고 우클릭으로 돌려요.":
        types.includes('h')?"양봉장은 꽃밭 옆에 놓으세요. 케이크 가게에는 밀과 꿀을 보내요.":
        types.includes('p')?"파이 가게에는 밀과 사과가 필요해요. 파이는 파란 집으로 보내세요.":
        types.includes('m')?"풍차에 붙은 시설은 배달 거리가 2칸에서 3칸으로 늘어나요.":
        "클릭: 배치 / 우클릭·R: 회전 / 지은 시설 클릭: 이동"
    }else{
      big=ui.routes?(ui.filter?T.goods[T.needs[ui.filter]]+" 배달망":"마을 전체 배달망"):"시설을 클릭해 이동";
      sym='route';sub=ui.routes?"오른쪽 주문을 선택하면 해당 경로만 보여요. 다시 누르면 전체 경로가 나옵니다.":
        available().length?"시설에 마우스를 올려 가동 상태를 확인하세요. 오른쪽 조각을 고르면 건설할 수 있어요.":"모든 조각을 놓았어요. 배달망을 열면 주문별 경로를 확인할 수 있어요."
    }
    if(paused)big="일시 정지 · "+big;
    const html='<span class="medal">'+icon(sym)+'</span><div class="infoText"><b class="'+tone+'">'+big+'</b><div class="sub">'+sub+'</div></div>'+action;
    if($('#info').dataset.html!==html){
      $('#info').dataset.html=html;$('#info').innerHTML=html;
      if(action)$('#stash').onclick=stash
    }
  }

  function inspect(pos){
    Object.assign(ui,{hover:pos,preview:null,ghost:null,bad:''});
    const n=pos&&g.grid.get(pos.x+','+pos.y);
    let cursor=n&&n.piece>=0?'grab':'default';
    if(pos&&ui.pick>=0&&(!n||n.piece===ui.pick)&&l.ground.has(pos.x+','+pos.y)){
      const p={...pos,r:ui.r};
      const anchor=T.cells(s.level,ui.pick,p)[ui.grab];
      p.x+=pos.x-anchor.x;p.y+=pos.y-anchor.y;
      ui.pose=p;
      ui.ghost=T.cells(s.level,ui.pick,p);
      ui.bad=T.check(s,g,ui.pick,p);
      if(!ui.bad)ui.preview=T.graph(s,ui.pick,p);
      cursor=ui.bad?'not-allowed':'pointer'
    }
    $('#world').style.cursor=cursor;
    info()
  }
  function update(){
    rack();quest();clockUI();inspect(null)
  }
  function select(i,grab=0){
    S.play('select');
    Object.assign(ui,{pick:i,grab,r:s.poses[i]?.r||0,routes:false,filter:null});
    rack();inspect(null)
  }
  function rotate(d=1){
    if(ui.pick<0)return;
    ui.r=(ui.r+d+4)%4;S.play('rotate',ui.r);rack();inspect(ui.hover)
  }
  $('#rotate').onclick=()=>rotate();
  $('#cancel').onclick=()=>select(-1);
  function network(t){
    ui.routes=!ui.routes;
    ui.filter=t;
    if(ui.routes){
      ui.saved=ui.pick;ui.pick=-1
    }else{
      ui.pick=ui.saved??-1
    }
    rack();inspect(null)
  }
  $('#routes').onclick=$('#backRack').onclick=()=>{
    S.play('click');network(null)
  };
  function claimed(){
    if(g.gold&&state.stars[s.level]===1){
      state.stars[s.level]=2;S.play('grow');toast("황금 깃털을 얻었어요!");save()
    }
    if(g.clear&&!s.cleared&&countdown<0)countdown=1.35;
    if(!g.clear)countdown=-1
  }
  function place(){
    const i=ui.pick, movingNow=moving();
    if(ui.bad){S.play('invalid');toast(ui.bad);return}
    if(!ui.preview)return;
    const diff=ui.preview.connected-g.connected;
    g=T.put(s,i,ui.pose);
    for(const n of ui.ghost)V.event('place',n);
    S.play('place',Math.max(0,diff));
    if(diff>0)toast("새로 "+diff+"채에 배달할 수 있어요!");
    else if(diff<0)toast("배달 가능한 집이 "+(-diff)+"채 줄었어요");
    else if(!s.level&&i===0&&!g.connected)toast("빵집을 클릭해 빨간 집 가까이 옮겨 보세요");
    page=Math.min(page,pageCount()-1);
    ui.pick=movingNow?-1:inHand()[0]??-1;ui.r=0;ui.grab=0;
    claimed();update();save()
  }
  function stash(){
    if(!moving())return;
    const i=ui.pick;g=T.put(s,i,null);
    page=Math.floor(available().indexOf(i)/3);ui.grab=0;
    S.play('undo');claimed();update();save()
  }
  function undo(){
    if(!s.undo.length)return;
    if(ui.routes)network(null);
    const i=s.undo[s.undo.length-1].i;
    g=T.undo(s);S.play('undo');ui.pick=s.poses[i]?-1:i;
    if(ui.pick>=0)page=Math.floor(available().indexOf(i)/3);
    ui.grab=0;ui.r=0;claimed();update();save()
  }
  $('#undo').onclick=undo;
  const board=$('#world');
  function observe(){
    S.play('click');
    if(ui.routes)network(null);
    ui.observe=!ui.observe;
    ui.pick=-1;ui.grab=0;ui.r=0;
    inspect(null);resize();
    if(ui.observe&&s.cleared){speed=1;paused=false;clockUI()}
  }
  $('#observe').onclick=$('#exitView').onclick=observe;
  function pointer(e){
    const r=board.getBoundingClientRect();
    return V.hit((e.clientX-r.left)/z,(e.clientY-r.top)/z,g,ui.pick<0)
  }
  board.onpointermove=e=>{
    if(ui.observe)return;
    const p=pointer(e);
    if(p.x!==ui.hover?.x||p.y!==ui.hover?.y)inspect(p)
  };
  board.onpointerleave=()=>{if(s)inspect(null)};
  board.oncontextmenu=e=>{e.preventDefault();if(!modal)rotate()};
  board.onwheel=e=>{e.preventDefault();if(!modal)rotate(e.deltaY>0?1:-1)};
  board.onclick=e=>{
    if(modal||ui.observe)return;
    const p=pointer(e);inspect(p);
    if(ui.ghost){place();return}
    const n=g.grid.get(p.x+','+p.y);
    if(n&&n.piece>=0){
      select(n.piece,l.shapes[n.piece].findIndex(x=>x.id===n.id));return
    }
    if(n){S.play('invalid');toast(T.names[n.t]+": 섬에 고정된 시설입니다")}
    else if(ui.pick<0&&available().length)toast("오른쪽에서 건축 조각을 골라 주세요")
  };
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape'){
      if(modal){const btn=$('.closeX')||$('#sheet [data-escape]');btn?.click()}
      else if(s){if(ui.observe)observe();else if(ui.routes)network(null);else if(ui.pick>=0)select(-1);else menu()}
      return
    }
    if(modal)return;
    if(e.code==='KeyM'){$('#sound').click();return}
    if(!s)return;
    if(['Space','Tab'].includes(e.code))e.preventDefault();
    if(e.repeat)return;
    if(e.code==='KeyV'){observe();return}
    if(e.code==='Space'){$('#pause').click();return}
    if(ui.observe)return;
    if(e.code==='KeyR')rotate(e.shiftKey?-1:1);
    if(e.code==='KeyZ')undo();
    if(e.code==='Tab')$('#routes').click();
    if(e.code==='KeyE')changePage(page+1);
    if(e.code==='KeyQ')changePage(page-1);
    if(e.code==='Delete'||e.code==='Backspace')stash();
    if(/^[123]$/.test(e.key)&&inHand()[+e.key-1]!=null)select(inHand()[+e.key-1])
  });
  function close(){
    modal='';$('#dialog').hidden=true;
    $('#sheet').replaceChildren();last=0
  }
  function show(key,html,actions,back=null,wide=false){
    modal=key;
    if(s)inspect(null);
    $('#dialog').hidden=false;
    const sheet=$('#sheet');sheet.classList.toggle('wide',wide);
    sheet.innerHTML=(back?"<button class=\"closeX\" title=\"닫기\">"+icon('close')+'</button>':'')+html;
    if(back)$('.closeX').onclick=()=>{S.play('click');back()};
    for(const [id,fn] of Object.entries(actions)){
      const btn=$('#sheet [data-do="'+id+'"]');
      if(btn)btn.onclick=()=>{S.play('click');fn()}
    }
  }
  const btn=(id,txt,cls='simple',esc=false)=>'<button data-do="'+id+'" class="'+cls+'" '+(esc?'data-escape':'')+'>'+txt+'</button>';
  function intro(){
    const codes=['wbr','apu','hkv','bpk'][s.level];
    const labels=["밀밭 → 빵집 → 빨간 집","사과밭 + 밀밭 → 파이 가게 → 파란 집","양봉장 + 밀밭 → 케이크 가게 → 보라 집","식빵 · 애플파이 · 꿀 케이크"];
    show('intro',"<div class=\"label\">하늘섬 "+num(s.level)+" / 04</div><h2>"+l.name+'</h2>'+
      '<canvas class="introArt" width="908" height="256"></canvas><h3>'+labels[s.level]+'</h3><p>'+l.intro+'</p>'+
      '<div class="note">'+(s.level===0?"제비는 가로·세로로 합쳐 2칸까지 알아서 배달해요. 보관함의 집도 모두 지어 보세요. 집 위 숫자는 남은 주문 수예요.<br>":'')+l.lesson+'</div>'+
      '<div class="row">'+btn('go',"마을 짓기 "+icon('right'),'primary',true)+'</div>',{go:close});
    V.intro($('.introArt'),[...codes])
  }
  function menu(){
    S.play('click');
    show('menu',"<div class=\"label\">하늘섬 "+num(s.level)+'</div><h2>'+l.name+'</h2><div class="stack">'+
      btn('resume',icon('play')+"마을로 돌아가기",'primary')+btn('guide',icon('book')+"게임 방법과 시설 목록")+
      btn('map',icon('map')+"섬 고르기")+btn('reset',icon('rotate')+"이 섬 다시 하기")+
      btn('title',icon('home')+"타이틀로")+"</div><p>진행 상황은 섬별로 자동 저장됩니다.</p>",
      {resume:close,guide:()=>guide('menu'),map:()=>map('menu'),reset:()=>reset(menu),title},close)
  }
  function reset(back){
    show('reset','<h2>'+l.name+": 다시 할까요?</h2><p>이 섬의 건물과 배달 상태를 초기화합니다.<br>얻은 깃털과 다른 섬의 기록은 남아요.</p><div class=\"row\">"+
      btn('back',"돌아가기")+btn('reset',"다시 하기",'primary')+'</div>',{back,reset:()=>enter(s.level,true)},back)
  }
  function map(origin){
    const back=origin==='menu'?menu:origin==='end'?ending:close;
    const actions={};
    let html="<div class=\"label\">SKYTOWN BAKERY</div><h2>섬 고르기</h2><div class=\"stack\">";
    T.levels.forEach((level,i)=>{
      const open=!i||state.stars[i-1], star=state.stars[i];
      html+='<button data-do="isle'+i+'" class="island '+(star?'done ':'')+(s&&i===s.level?'current':'')+'" '+(!open?'disabled':'')+'>'+
        num(i)+" · "+(open?level.name:"구름 너머")+'<small>'+(star===2?"황금 깃털":star?"배달 마침":state.islands[i]?"건축 중":open?"출발":"잠김")+'</small>'+icon(star?'feather':open?'right':'lock')+'</button>';
      actions['isle'+i]=()=>enter(i)
    });
    show('map',html+'</div>',actions,back)
  }
  function guide(origin){
    const back=origin==='menu'?menu:close;
    const tip=(t,name,desc)=>'<div><div class="row"><canvas width="144" height="132" data-tip="'+t+'"></canvas><span><b>'+name+'</b>'+desc+'</span></div></div>';
    show('guide',"<div class=\"label\">제비의 안내서</div><h2>마을 짓는 법</h2>"+
      "<div class=\"guidegrid\"><div><b>① 조각을 돌려 놓으세요</b>오른쪽에서 조각을 골라 빈 땅을 클릭하세요. 우클릭이나 R로 회전해요. 화살표로 조각 목록의 페이지를 넘길 수 있어요.</div>"+
      "<div><b>② 모든 집을 배부르게</b>보관함의 집도 모두 지으세요. 제비는 가로·세로로 합쳐 2칸까지 배달해요. 대각선으로 붙은 칸은 2칸 거리예요.</div>"+
      tip('b',"빵집 → 빨간 집","밀밭에서 밀을 가져와 식빵을 구워요.")+
      tip('p',"파이 가게 → 파란 집","밀과 사과밭의 사과로 파이를 만들어요.")+
      tip('k',"케이크 가게 → 보라 집","밀과 꿀로 꿀 케이크를 만들어요. 양봉장 옆에는 꽃밭이 있어야 해요.")+
      tip('m',"풍차와 강화","풍차 옆에서는 3칸까지 배달해요. 밀밭은 샘물 옆, 사과밭은 꽃밭 옆에서 수확이 2배 빨라요. 이때 옆 칸은 변을 맞댄 네 칸이에요.")+
      "<div><b>③ 배달이 안 될 때</b>빨간 느낌표는 재료가 부족하다는 뜻이에요. 시설에 마우스를 올려 원인을 확인하고 배달망에서 경로를 살펴보세요. 집 위 숫자는 남은 주문 수예요.</div>"+
      "<div><b>④ 몇 번이든 옮기기</b>건물을 클릭하면 조각째 옮길 수 있어요. 아래의 「보관함으로」를 누르면 보관할 수 있어요. Z로 배치를 되돌리고 Space로 시간을 멈출 수 있어요.</div></div>"+
      '<div class="row">'+btn('back',"닫기",'primary')+'</div>',{back},back,true);
    all('[data-tip]').forEach(c=>V.mini(c,[{x:0,y:0,t:c.dataset.tip}]))
  }
  function bonus(){
    show('bonus','<div class="stamp">'+icon('feather')+"</div><h2>황금 깃털</h2><p>모든 집이 배부른 뒤에도, 한꺼번에 모든 집에 닿는<br>배달망을 만들면 특별한 깃털을 받을 수 있어요.</p>"+
      "<div class=\"note\">배부른 집 "+g.served+' / '+l.houses.length+"채<br>배달 가능 "+g.connected+' / '+l.houses.length+"채<br>생산지 강화 "+g.buffs+' / '+l.bonus+"곳 이상</div>"+
      "<p>밀밭은 샘물 옆, 사과밭과 양봉장은 꽃밭 옆에서 강화돼요. 황금 깃털이 없어도 다음 섬으로 갈 수 있어요.</p>"+
      btn('ok',"마을로 돌아가기",'primary'),{ok:close},close)
  }
  $('#menu').onclick=menu;$('#guide').onclick=()=>guide('game');

  function finish(){
    countdown=-1;
    if(ui.observe)observe();
    if(g.clear){
      s.cleared=true;
      state.stars[s.level]=Math.max(state.stars[s.level],g.gold?2:1);
      save();quest()
    }
    const final=s.level===3;
    const gold=state.stars[s.level]===2;
    S.play('clear');
    const stories=["빵 냄새를 따라 사과섬에서 작은 주문이 날아왔어요.","파란 지붕의 굴뚝에서 피어오른 달콤한 연기가 멀리 꽃섬까지 닿았어요.","제비들이 세 마을의 맛을 한꺼번에 즐길 수 있는 축제 초대장을 가져왔어요.","모든 창에 불이 켜졌어요. 축제의 시작을 알리는 종이 울려요."];
    show('finish','<div class="stamp">'+icon('feather')+' '+(gold?"황금 깃털":"배달 마침")+'</div><h2>'+l.name+"의 식탁</h2>"+
      '<h3>'+l.houses.length+"채가 배불러졌어요!</h3><p>"+stories[s.level]+'</p>'+
      (gold?"<div class=\"note\">모든 집을 연결하고 생산지를 강화했어요. 황금 깃털이 섬의 기록에 추가됐어요.</div>":"<div class=\"note\">추가 도전: 모든 집을 연결하고 생산지를 "+l.bonus+"곳 이상 강화하면 황금 깃털을 받아요.</div>")+
      '<div class="row">'+btn('back',"마을 구경하기",'simple',true)+btn('next',(final?"축제로":"다음 섬으로")+icon('right'),'primary')+'</div>',
      {back:()=>{close();observe()},next:()=>final?ending():enter(s.level+1)})
  }
  function ending(){
    S.scene(4);S.play('finish');
    const gold=state.stars.filter(v=>v===2).length;
    const total=state.islands.reduce((k,v)=>k+(v?.total||0),0);
    show('end',"<div class=\"label\">하늘마을 빵집</div><h2>구름 위 빵 축제</h2>"+
      "<div class=\"festival\"></div><p>빵 향기에 둘러싸인 하늘 위 네 마을.<br>마지막 한 조각은 오늘도 하늘을 누빈<br>작은 배달부를 위해 남겨 둬요.</p>"+
      "<h3>배달한 과자와 빵 "+total+"개 | 황금 깃털 "+gold+' / 4</h3><p>'+(gold===4?"황금 깃털 네 장이 무지갯빛 항로를 그려요.":"내일도 하늘길에서 만나요.")+'</p>'+
      '<div class="row">'+btn('map',"섬 고르기")+btn('title',"타이틀로",'primary',true)+'</div>',{map:()=>map('end'),title},null,true)
  }
  $('#completed').onclick=finish;
  function signal(kind,n){
    V.event(kind,n);
    if(['grow','send','deliver','bake'].includes(kind))S.play(kind,n.u.count);
    if(kind==='grow'){quest();save()}
    if(kind==='deliver'||kind==='grow'||kind==='extra'){
      if(ui.routes)$('#remaining').textContent=s.total+"개";
      records()
    }
  }
  function frame(now){
    const dt=last?Math.min(.125,(now-last)/1000):0;
    last=now;
    if(s&&!modal&&!document.hidden){
      if(!paused){
        let left=dt*speed;
        while(left>.00001){
          const part=Math.min(.05,left);T.step(s,g,part,signal);left-=part
        }
        clock+=dt*(1+(speed-1)*.28);
        claimed();
        if(countdown>=0){
          countdown-=dt;
          if(countdown<=0)finish()
        }
      }
      if(now-stored>2500){save();stored=now}
      if(ui.hover&&now%200<dt*1000)info()
    }
    if(s)V.draw(s,g,ui,clock,modal?0:dt);
    requestAnimationFrame(frame)
  }
  title();requestAnimationFrame(frame)
})();
