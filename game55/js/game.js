// すべての入力位置と UI は 1440×810 の座標にそろえる。
(()=>{
  'use strict';
  const {c,ivory,gold,mint,dark,light,gothic,serif,text,box,line,ring,glow,icon,flash,star,badge}=Ink;
  const {sin,cos,round,min,max,floor,PI}=Math, canvas=c.canvas;
  const areas=['등대의 작은 만','산호 물길','유빙의 거울','박명의 해구','은하수 앞바다'];
  const key='star-net-55.v1', N=Levels.length;
  let data={best:Array(N).fill(0),fish:0,place:0,path:[],muted:false,read:0};
  let storage=true;
  try{
    const old=JSON.parse(localStorage.getItem(key));
    if(old?.best?.length===N && Array.isArray(old.path) && Levels[old.place])data=old;
  }catch(e){storage=false}
  function save(){
    try{localStorage.setItem(key,JSON.stringify(data))}catch(e){storage=false}
  }
  Sound.set(!data.muted);
  const num=n=>String(n).padStart(2,'0'), clearCount=()=>data.best.filter(Boolean).length;
  const medal=i=>!!data.best[i]&&data.best[i]<=Levels[i].par;
  const medals=()=>Levels.filter((_,i)=>medal(i)).length;
  const owned=id=>!!(data.fish&1<<id), species=()=>Fish.list.filter((_,i)=>owned(i)).length;
  const clock=()=>performance.now()/1000;
  let mode='title', dialog='', zone=0,mapZone=0,t=0,buttons=[],px=-1,py=-1,press=null;
  let index=0,L,s,history=[],route=[],chosen=-1,over=-1,down=null,focus=null,tip='',until=0;
  let hint=null,fx=null,newFish=[],lastTurn=0,special=false,selected=0,turned=0;
  let haul=[],stranded=[],setbacks=0;
  const overBox=(x,y,w,h)=>px>=x&&px<=x+w&&py>=y&&py<=y+h;
  function button(x,y,w,h,label,call,kind='',sym='',sz=23,off=false){
    const hover=!off&&overBox(x,y,w,h);
    if(!off)buttons.push({x,y,w,h,call});
    const main=kind==='main', small=kind==='tiny';
    const color=main?dark:(hover?gold:ivory), ico=main?dark:(hover||sym==='medal'?gold:mint);
    c.save();c.translate(0,hover?(press?2:-3):0);
    if(off)c.globalAlpha=.43;
    box(x,y+5,w,h,main?'#a25a38':'#070e26',null,10);
    box(x,y,w,h,main?(hover?'#fff1b2':'#ffce68'):(hover?'#204d64':'#0b2043ee'),main?'#ffeeb1':hover?gold:'#6296ad',10,main?3:2);
    if(main)box(x+5,y+5,w-10,h-10,null,'#b2683f80',6,1.5);
    if(sym)icon(sym,label?x+(small?27:34):x+w/2,y+h/2,small?23:27,ico);
    if(label)text(label,x+w/2+(sym?17:0),y+h/2,sz,color,'center',gothic,700,main?3:1);
    c.restore();
  }
  function soundBtn(){
    button(1352,26,60,54,'',()=>{
      data.muted=!data.muted;Sound.set(!data.muted);save();
      if(!data.muted)Sound.play('pop');
    },'tiny',data.muted?'silent':'sound');
  }
  function change(next){
    mode=next;dialog='';buttons=[];fx=null;press=null;resetPick();turned=clock();
  }
  function resetPick(){down=null;chosen=over=-1;tip='';focus=null;hint=null}
  function tell(msg){tip=msg;until=clock()+2.3}
  function load(i,resume=false){
    change('play');index=i;zone=floor(i/6);L=Levels[i];s=L.s;history=[];newFish=[];special=false;lastTurn=0;setbacks=0;
    if(resume){
      for(const [a,b] of data.path){
        const m=Net.cast(s,L.w,a,b);
        if(!m?.next || !Net.count(m.next))break;
        history.push({s,a,b});s=m.next;
      }
    }
    record();
  }
  function record(){
    data.place=index;data.path=history.map(h=>[h.a,h.b]);save();
    route=Net.solve(s,L.w);
    // ほかの星を無視しても届かない場所だけを囲う。魚を奪い合う詰みとは区別する。
    stranded=[];
    if(!route){
      for(let i=0;i<s.length;i++)if(s[i]==='*'||s[i]==='@'){
        const alone=s.replace(/[*@]/g,(ch,j)=>i===j?ch:'.');
        if(!Net.solve(alone,L.w))stranded.push(i);
      }
    }
  }
  function undo(){
    const blocked=!route;
    resetPick();fx=null;
    if(!history.length)return;
    s=history.pop().s;record();
    if(blocked&&++setbacks===2){
      if(s.includes('@'))tell('조개를 여는 작은 그물과, 나중에 별을 걷을 그물을 생각해 보자');
      else if(s.includes('+'))tell('물결에 흐르는 물고기가 다른 별에 닿는 실마리일지도');
      else tell('가장자리 별을 둘러쌀 수 있는 물고기부터 찾아보자');
    }
  }
  function guide(){
    if(!route){undo();return}
    fx=null;resetPick();hint=route[0];
  }
  function catchFish(ch){
    if(Net.fish(ch)&&ch!=='~'){
      const id=L.ids[ch.charCodeAt(0)-97];
      if(!owned(id))newFish.push(id);
      data.fish|=1<<id;
    }
  }
  function apply(a,b){
    const m=Net.cast(s,L.w,a,b);
    if(!m || m.blocks.length){
      tell(m?'성게가 그물에 걸린다! 성게를 피해 둘러싸자':'같은 종류의 물고기를 한 마리 더 고르자');
      return;
    }
    const before=s;
    history.push({s,a,b});s=m.next;
    m.cells.forEach(e=>catchFish(before[e.i]));
    resetPick();
    const win=!Net.count(s);
    const depth=m.cells.reduce((max,e)=>Math.max(e.depth,max),0);
    fx={m,before,start:clock(),delay:depth*.14,win,ding:false};
    Sound.play('net');
    if(win){
      haul=[...new Set(Array.from(L.s, (ch,i)=>ch!==s[i] && /[a-f]/.test(ch)?L.ids[ch.charCodeAt(0)-97]:-1).filter(id=>id>=0))];
      data.best[index]=min(data.best[index]||Infinity,history.length);
      data.place=min(index+1,N-1);data.path=[];
      save();
    }else record();
    lastTurn=history.length;
  }
  function map(from){
    mapZone=from==='play'||from==='result'?zone:floor(data.place/6);change('map');
  }
  function openBook(id){
    selected=id??Fish.list.findIndex((_,i)=>owned(i)&&!(data.read&1<<i));
    if(selected<0)selected=Fish.list.findIndex((_,i)=>owned(i));
    if(selected<0)selected=0;
    data.read|=data.fish&1<<selected;save();dialog='book';resetPick();buttons=[];
  }
  function openHelp(){dialog='help';resetPick();buttons=[]}
  function close(){dialog='';buttons=[];resetPick()}
  function title(){
    const z=clearCount()===N?4:0;
    Sea.draw(c,z,t,true);
    const x=431;
    const letter=(str,xx,y,size,angle)=>{
      c.save();c.translate(xx,y+sin(t*1.3+xx)*2);c.rotate(angle);
      c.lineJoin='round';c.lineWidth=10;c.strokeStyle='#0c1a41';
      c.font='900 '+size+'px '+serif;c.textAlign='center';c.textBaseline='middle';c.strokeText(str,0,7);
      text(str,0,6,size,'#428998','center',serif,900);
      text(str,0,0,size,'#fff6cf','center',serif,900);
      c.restore();
    };
    c.save();c.shadowColor='#050b2a';c.shadowBlur=13;
    text('S T A R L I T     T I D E S',x,81,23,gold,'center','Georgia,serif',700,3);
    c.restore();
    for(let k of [-1,1]){
      line(x+192*k,80,x+267*k,80,gold,2);flash(x+280*k,80,9,gold);
    }
    [['별',132,206,136,-.08],['을',262,210,110,-.04],['걷',380,216,106,0],['는',502,211,114,.04],['바',622,224,88,-.03],['다',760,204,140,.09]].forEach(a=>letter(...a));
    c.save();c.shadowColor='#0b143d';c.shadowOffsetY=3;c.shadowBlur=8;
    text('같은 물고기를 이어, 별을 걷는다.',x,337,28,ivory,'center',serif,800,5);
    c.restore();
    star(829,115,26,t);flash(246,137,10,gold);flash(56,236,10);flash(562,150,9,mint);
    button(229,513,398,83,clearCount()===N?'해도 열기':clearCount()||data.path.length?'이어서 하기':'출항하기',()=>clearCount()===N?map('title'):load(data.place,true),'main','next',32);
    button(229,625,188,58,'해 도',()=>map('title'),'','map',22);
    button(439,625,188,58,'도 감',()=>openBook(),'','book',22);
    soundBtn();
    if(!storage)text('이 환경에서는 자동 저장할 수 없습니다',425,744,20,gold);
  }
  // 盤面と同じ座標変換を当たり判定、網のプレビュー、収集の軌道で共用する。
  function geometry(){
    const w=L.w,h=L.s.length/w,d=min(150,872/w,518/h);
    const x=720-d*w/2,y=458-d*h/2;
    const pos=i=>[x+(i%w+.5)*d,y+(floor(i/w)+.5)*d];
    return {x,y,w,h,d,pos};
  }
  function cell(){
    const {x,y,d,w,h}=geometry();
    const u=floor((px-x)/d),v=floor((py-y)/d);
    return u>=0&&u<w&&v>=0&&v<h?u+v*w:-1;
  }
  function sprite(ch,i,x,y,d){
    if(ch==='.')return;
    if(Net.fish(ch)&&ch!=='~'){
      const type=L.ids[ch.charCodeAt(0)-97];
      Fish.draw(c,type,x,y,d*.92,t+2*i,i%L.w>=L.w/2);
    }else badge(ch,x,y,ch==='*'?d*.278:d*.398,t+i);
  }
  function rectangle(rect,geo,bad,alpha=1){
    const {x,y,d}=geo;
    const u=x+d*rect.left+3,v=y+d*rect.top+3,w=d*(rect.right-rect.left+1)-6,h=d*(rect.bottom-rect.top+1)-6;
    const col=bad?'#ff817c':mint;
    c.save();c.globalAlpha*=alpha;
    box(u,v,w,h,bad?'#ff516833':'#71ffce37',col,12,4);
    c.save();c.clip();c.globalAlpha*=.21;
    for(let i=0;i<w+h;i+=28){
      line(u+i,v,u+i-h,v+h,col,2);line(u+w-i,v,u+w-i+h,v+h,col,2);
    }
    c.restore();
    c.setLineDash([8,9]);c.lineDashOffset=-t*26;
    box(u+7,v+7,w-14,h-14,null,col,9,2);
    c.setLineDash([]);
    for(let i of [u,u+w])for(let j of [v,v+h])ring(i,j,6,ivory,2,col);
    c.restore()
  }
  function brack(x,y,d,col){
    const r=d*.42+2*sin(t*4);
    c.save();c.translate(x,y);
    for(let i=0;i<4;i++){
      c.rotate(PI/2);
      line(r-16,r,r,r,col,4);line(r,r-16,r,r+2,col,4);
    }c.restore();
  }
  function field(){
    const geo=geometry(),{x,y,w,h,d,pos}=geo;
    const active=fx&&fx.win?fx.before:s;
    box(x-8,y-8,w*d+16,h*d+16,'#06173150','#9df9ff57',19);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const xx=x+i*d,yy=y+j*d;
      box(xx+3,yy+3,d-6,d-6,'#4ec2cb0e','#86dfe827',8,1.6);
      if(active[j*w+i]==='.')ring(xx+d/2,yy+d/2,2,null,0,'#94deea55');
    }
    const a=!route||fx?.win?-1:chosen>=0?chosen:over;
    const m=chosen>=0&&over!==a?Net.cast(s,w,a,over):null;
    focus=m;
    const plan=m||hint;
    if(plan){
      const bad=plan.blocks.length;
      rectangle(plan.rect,geo,bad,m?1:.7);
      if(!bad)for(let wave of plan.waves){
        const [x0,y0]=pos(wave.i);
        line(x0,y+5,x0,y+h*d-5,'#40efec76',14);
        line(x+5,y0,x+w*d-5,y0,'#40efec76',14);
        line(x0,y+5,x0,y+h*d-5,'#aeffff',2);
        line(x+5,y0,x+w*d-5,y0,'#aeffff',2);
      }
    }
    const matching=Net.fish(s[a]);
    for(let i=0;i<s.length;i++){
      if(fx&&fx.m.cells.some(e=>e.i===i))continue;
      let [u,v]=pos(i);
      const part=plan&&(plan.a===i||plan.b===i);
      const peer=matching&&Net.pair(s[a],s[i]);
      const invalid=plan?.blocks.includes(i);
      if(peer||part||invalid){
        const col=invalid?'#ff6b76':i===chosen||part?gold:mint;
        glow(u,v,d*.65,col,.32);
        brack(u,v,d,col);
      }
      if(matching&&(i===over||i===chosen)&&Net.fish(s[i]))ring(u,v,d*.45,i===chosen?gold:mint,3, '#78ffff20');
      if(!route&&stranded.includes(i))brack(u,v,d,'#ff8488');
      c.save();
      if(matching&&!peer&&Net.fish(s[i])&&!part&&!plan)c.globalAlpha=.56;
      sprite(s[i],i,u,v+sin(t*2+i*7)*3,d*(matching&&i===over?1.07:1));
      c.restore();
    }
    if(index===0&&!matching&&!plan&&!fx&&clearCount()===0){
      const [u,v]=pos(0),[u2,v2]=pos(s.length-1);
      brack(u,v,d,gold);brack(u2,v2,d,gold);
      const q=(t*.53)%1;
      if(q<.76){
        c.save();c.globalAlpha=.75*sin(PI*q/.76);
        c.setLineDash([6,10]);box(u-d*.44,v-d*.44,u2-u+d*.88,v2-v+d*.88,'#ffe98914',gold,9,3);c.restore();
        flash(u+43+(u2-u-86)*q/.76,v+26+(v2-v-52)*q/.76,10,gold);
      }
    }
    if(fx)collect(geo);
  }
  function collect(geo){
    const {m,before,start,delay,win}=fx;
    let elapsed=t-start;
    if(elapsed>.18&&!fx.ding){
      if(m.stars||m.waves.length||m.opened)Sound.play('star');
      fx.ding=true;
    }
    if(elapsed<.28)rectangle(m.rect,geo,false,1-elapsed/.28);
    const {d,pos,x,y,w,h}=geo;
    for(const wave of m.waves){
      let e=(elapsed-wave.depth*.14)/.36;
      if(e<0||e>1)continue;
      const [u,v]=pos(wave.i);
      c.save();c.globalAlpha=1-e;
      for(let n of [32,9,4]){
        const col=n===4?ivory:mint+'9a';
        line(u,y,u,y+d*h,col,n);line(x,v,x+w*d,v,col,n);
      }
      c.restore();
    }
    for(const {i,depth} of m.cells){
      const ch=before[i],isStar=ch==='*',[u,v]=pos(i);
      const q=max(0,elapsed-depth*.14-.023*(i%4));
      if(ch==='@'&&q>.18)sprite('*',i,u,v,d*min(1,(q-.18)*7));
      c.save();
      if(q<.45){
        c.globalAlpha=1-q/.45;
        for(let n=0;n<11;n++){
          const theta=i+n*6.28/11,r=22+q*(110+(n%4)*32);
          const xx=u+r*cos(theta),yy=v+r*sin(theta)-q*68;
          if(n%3===0)flash(xx,yy,7*(1-q),isStar?gold:mint);
          else ring(xx,yy,n%4+2,ivory,2);
        }
      }
      c.restore();
      const a=min(1,q/(isStar?.57:.37));
      if(a<1){
        let xx=u,yy=v;
        const p=a*a;
        if(isStar){xx+=(145-u)*p;yy+=(420-v)*p-130*sin(PI*a)}
        else if(Net.fish(ch)){xx+=(718-u)*p;yy+=(131-v)*p-67*sin(PI*a)}
        if(isStar)glow(xx,yy,72,'#fff690',.7);
        c.save();c.globalAlpha=1-p*p;
        sprite(ch,i,xx,yy,d*(1+.14*sin(a*PI*2)-p*.75));c.restore();
      }
    }
    if(elapsed>delay+(win?.79:.58)){
      fx=null;
      if(win){special=history.length<=L.par;change('result')}
      else if(chosen>=0)return;
      else if(m.opened)tell('조개가 열렸다! 나온 별을 한 번 더 건지자');
      else if(m.waves.length>1)tell('물결이 '+m.waves.length+' 연쇄! 별 '+m.stars+' 개 건졌다');
      else if(m.stars)tell('별 '+m.stars+' 개 건졌다! 남은 '+Net.count(s)+' 개');
      else if(!m.waves.length)tell('그물 안에 별을 들이자　　한 수 되돌릴 수 있다');
    }
  }
  const instructions=[
    '같은 물고기 둘을 이어, 네모난 그물로 별을 둘러싸자　　클릭／드래그',
    '성게를 피해 그물을 치자　　성게가 있는 사각형은 만들 수 없다',
    '하늘색 십자를 둘러싸면 물결이 세로와 가로로 달려, 성게도 쓸어낼 수 있다',
    '조개는 두 번 건지자　　처음에 안의 별이 나온다',
    '무지갯빛 물고기는 어떤 물고기와도 이을 수 있다'
  ];
  function guidance(){
    let msg='',color=ivory;
    if(!route){
      msg=stranded.length?'붉은 표시의 별에는 더 닿을 수 없다　　한 수 되돌려 물고기를 남기자':'별을 모두 건지기엔 물고기가 모자란다　　한 수 되돌려 다른 짝을 시도하자';
      color='#ffb19c';
    }
    else if(fx&&chosen<0){
      msg=fx.m.waves.length>1?'십자 물결　'+fx.m.waves.length+' 연쇄!':fx.m.stars?'별 '+fx.m.stars+' 개 건졌다!':fx.m.opened?'조개가 열렸다!':'그물을 끌어올리는 중';
      color=gold;
    }else if(focus){
      const m=focus;
      msg=m.blocks.length?'성게가 있다! 이 범위에는 그물을 칠 수 없다':
        (m.stars?'별 '+m.stars+' 개':'별 없음')+(m.opened?'　조개 '+m.opened+' 개':'')+(m.waves.length?'　십자 물결 × '+m.waves.length:'')+'　／　'+(down?'놓아서 건지기':'클릭해서 건지기');
      color=m.blocks.length?'#ffafa9':mint;
    }else if(tip&&t<until)msg=tip;
    else if(hint)msg='금빛 표시의 두 마리를 이으면, 여기에 그물을 칠 수 있다';
    else if(chosen>=0){
      msg=Array.from(s).some((ch,i)=>i!==chosen&&Net.pair(s[chosen],ch))?
        '빛나는 동료를 고르자　　오른쪽 클릭으로 해제':'동료가 없는 모양이다　　다른 물고기를 고르자';
    }else if(index===1)msg='세로 한 줄, 가로 한 줄로도 그물을 칠 수 있다';
    else if(index===2)msg='비스듬히 크게 둘러싸면, 한 번에 많이 건질 수 있다';
    else if(index===3)msg='다음 그물에 쓸 물고기를 남기자　　실패해도 한 수 되돌릴 수 있다';
    else if(index%6===0||index===13||index===19||index===25)msg=instructions[zone];
    else if(index===14)msg='물결이 다른 십자에 닿으면 연쇄한다';
    else if(over>=0&&'#@+~'.includes(s[over]))msg=instructions[' #+@~'.indexOf(s[over])];
    else msg='같은 물고기 둘을 이어, 그물 안의 별을 건지자';
    box(251,743,938,54,'#07132bce','#7798b34f',15);
    text(msg,720,770,23,color);
  }
  function heading(){
    button(28,26,137,54,'해 도',()=>map('play'),'tiny','map',21);
    button(1093,26,151,54,'도 감',()=>openBook(),'tiny','book',21);
    if(data.read!==data.fish)ring(1236,30,8,ivory,2,'#ff774c');
    button(1265,26,60,54,'',openHelp,'tiny','help');soundBtn();
  }
  function play(){
    Sea.draw(c,zone,t);
    heading();
    const x=143;
    box(30,226,224,435,'#071732c4','#74b1bd83',15);
    text('해역 '+num(zone+1)+'  ·  '+(index%6+1)+'/6',x,265,20,mint);
    text(L.name,x,311,30,ivory,'center',serif,800);
    line(55,350,228,350,'#62b1c074');flash(143,350,7,gold);
    text('별을 모두 모으자',x,393,20,ivory);
    star(x-49,455,29,t);
    let count=Net.count(L.s)-Net.count(fx&&chosen<0&&t-fx.start<.48?fx.before:s);
    text(count+' / '+Net.count(L.s),x+36,457,Net.count(L.s)>=10?32:40,gold,'center','Arial');
    line(55,512,228,512,'#62b1c074');flash(143,512,7,gold);
    text('그물을 친 횟수',x,551,20,light);
    text(history.length+'번',x,593,31,ivory);
    icon('medal',x-78,632,23,gold);
    text(L.par+'번 이내에 금',x+13,632,20,gold);
    let off=!history.length;
    button(1202,320,212,69,'한 수 되돌리기',undo,route?'':'main','undo',23,off);
    button(1202,413,212,69,'다시 하기',()=>load(index),'','reset',22,off);
    button(1202,506,212,69,'힌트',guide,'','hint',23,!route);
    text('Z 로 한 수 되돌리기',1308,626,19,light);
    field();guidance();
  }
  function screen(title,sub,x,y,w,h){
    c.fillStyle='#03092599';c.fillRect(0,0,1440,810);
    box(x,y,w,h,'#0a1b39f9','#76b5c8',22,3);
    box(x+8,y+8,w-16,h-16,null,'#70a3b759',16);
    for(const u of [x+26,x+w-26])for(const v of [y+26,y+h-26])flash(u,v,7,gold);
    text(title,x+w/2,y+63,40,ivory,'center',serif,800,5);
    text(sub,x+w/2,y+119,22,mint);
  }
  function result(){
    Sea.draw(c,zone,t,true,true);
    const last=index===N-1, regional=index%6===5;
    const elapsed=t-turned;
    c.save();c.shadowColor='#001137';c.shadowBlur=12;c.shadowOffsetY=4;
    text(areas[zone]+'　·　'+L.name,414,63,26,ivory,'center',gothic,700,3);
    text(regional?'별의 길이 이어졌다!':'별이 하늘로 돌아갔다!',418,152,55,ivory,'center',serif,900,4);
    c.restore();
    // 一つの漁場につきひとつ、星の道を空に残す。
    const pathY=j=>249+sin(j*1.62+zone*2)*26;
    for(let j=0;j<6;j++){
      const k=zone*6+j,x=111+120*j,y=pathY(j);
      if(j)line(x-120,pathY(j-1),x,y,data.best[k]?'#fffaaeab':'#acf2ff44',2);
    }
    for(let j=0;j<6;j++){
      const k=zone*6+j,x=111+120*j,y=pathY(j);
      if(data.best[k]){
        const r=k===index?32+sin(PI*min(1,elapsed*2))*15:19;
        glow(x,y,r*2.3,'#ffcf52',.6);
        flash(x,y,r,gold);flash(x,y,r*.72,ivory);
        if(k===index){
          for(let a=0;a<18;a++){
            const q=(a/18+elapsed*.8)%1;
            flash(x+cos(a*7)*q*82,y+sin(a*7)*q*74,6*(1-q),a%2?ivory:gold);
          }
        }
      }else ring(x,y,5,'#c7e9ff9a');
    }
    box(133,335,565,72,'#081634ed',special?gold:mint,13);
    icon(special?'medal':'check',179,371,36,special?gold:mint);
    text('그물 '+lastTurn+'번　｜　'+(special?'금메달 획득!':'클리어　 금 목표 '+L.par+'번'),433,371,26,special?gold:mint);
    const ids=newFish.length?newFish:haul;
    box(51,525,620,227,'#071531bb','#8fdae490',16);
    text(newFish.length?'도감에 새 동료가 늘었다':'이 그물에서 만난 동료',361,563,22,mint);
    ids.forEach((id,i)=>{
      const xx=361+(i-(ids.length-1)/2)*min(183,583/ids.length);
      const hover=overBox(xx-71,591,142,150);
      if(hover)box(xx-71,591,142,150,'#85e4ff1c',gold,10,2);
      Fish.draw(c,id,xx,647+sin(t*3+i)*5,111,t+i);
      text(Fish.list[id].name,xx,717,19,hover?gold:ivory);
      buttons.push({x:xx-71,y:591,w:142,h:150,call:()=>openBook(id)});
    });
    text(last?'모든 바다에 별이 켜졌다':regional?'다음 해역　'+areas[zone+1]:'다음 어장　'+Levels[index+1].name,1043,545,25,ivory);
    button(783,586,520,76,last?'별하늘을 올려다보기':regional?'다음 바다로':'다음 어장으로',()=>last?change('end'):load(index+1),'main','next',28);
    button(730,694,181,53,'해도',()=>map('result'),'tiny','map',21);
    button(936,694,211,53,'한 번 더',()=>load(index),'tiny','reset',21);
    button(1172,694,181,53,'도감',()=>openBook(newFish[0]),'tiny','book',21);
    soundBtn();
  }
  function mapScreen(){
    Sea.draw(c,mapZone,t);
    button(27,25,180,56,'타이틀',()=>change('title'),'tiny','home',22);
    button(1093,26,151,54,'도 감',()=>openBook(),'tiny','book',21);
    button(1265,26,60,54,'',openHelp,'tiny','help');soundBtn();
    text('별 의 해 도',720,238,44,ivory,'center',serif,800);
    text('클리어한 어장　'+clearCount()+' / '+N+'　　 금메달　'+medals()+' / '+N,720,296,22,gold);
    areas.forEach((name,z)=>{
      const locked=z*6>clearCount();
      button(67+264*z,343,247,66,name,()=>{mapZone=z},mapZone===z?'main':'',locked?'lock':'',22,locked);
    });
    for(let j=1;j<6;j++){
      line(199+207*(j-1),529+sin((j-1)*2)*26,199+j*207,529+sin(j*2)*26,mapZone*6+j>clearCount()?'#30476a':'#80c9c6',4);
    }
    for(let j=0;j<6;j++){
      const k=mapZone*6+j,locked=k>clearCount(),x=110+j*207;
      const y=493+sin(j*2)*26;
      button(x,y,178,74,locked?'':num(k+1),()=>load(k,k===data.place),data.best[k]?'':locked?'':'main',locked?'lock':medal(k)?'medal':data.best[k]?'check':'next',28,locked);
      if(!locked){
        text(Levels[k].name,x+89,y+109,23,ivory);
        text(data.best[k]?'기록 '+data.best[k]+'번':k===data.place&&data.path.length?'이어서 하기':'미클리어',x+89,y+147,20,medal(k)?gold:light);
      }
    }
    if(clearCount()===N)button(494,707,455,65,'별하늘을 올려다보기',()=>{zone=4;change('end')},'main','next');
    else button(494,707,455,65,'이어서 하기',()=>load(data.place,true),'main','next');
  }
  function help(){
    screen('그물 치는 법','바다의 별을 모두 건지면, 이 어장은 클리어.',226,66,988,680);
    button(1115,106,56,52,'',close,'tiny','close');
    Fish.draw(c,0,322,260,76,t);
    Fish.draw(c,0,444,342,76,t+.4,true);
    star(383,301,24,t);
    box(280,221,207,162,'#88fff011',mint,15,3);
    text('같은 물고기 둘을 차례로 클릭하거나 드래그.',535,248,24,ivory,'left');
    text('두 마리를 모서리로 한 사각형 안을 모두 건진다.',535,295,23,ivory,'left');
    text('세로·가로 한 줄도 OK. 다음에 쓸 물고기는 남기자.',535,341,22,gold,'left');
    ['성게가 들어가는 그물은 칠 수 없다.','십자를 둘러싸면 세로와 가로를 모두 건진다.','조개는 한 번에 열리고, 다음 그물로 안의 별을 건진다.','무지갯빛 물고기는 어떤 물고기와도 이어진다.'].forEach((msg,i)=>{
      const yy=449+i*54;
      badge('#+@~'[i],345,yy,27,t);text(msg,404,yy,22,ivory,'left');
    });
    line(278,656,1160,656,'#4c768f');
    text('오른쪽 클릭으로 선택 해제　 ／　 Z 로 한 수 되돌리기　 ／　 횟수 제한 없음',720,695,21,mint);
  }
  function book(){
    screen('바다의 도감','그물에서 만난 동료　'+species()+' / 15',132,48,1176,715);
    button(1205,87,56,52,'',close,'tiny','close');
    for(let i=0;i<15;i++){
      const x=198+floor(i/3)*119,y=221+(i%3)*151,yes=owned(i),sel=i===selected;
      const hover=overBox(x,y,105,124);
      box(x,y,105,124,sel?'#25536c':'#091633',sel||hover?gold:'#315578',11,sel?4:2);
      text(num(i+1),x+52,y+23,17,sel?gold:light);
      if(yes)Fish.draw(c,i,x+53,y+77,90,t);else text('？',x+53,y+78,32,'#527a91');
      if(yes&&!(data.read&1<<i))ring(x+94,y+10,7,ivory,2,'#ff774c');
      buttons.push({x,y,w:105,h:124,call:()=>{selected=i;data.read|=data.fish&1<<i;save()}});
    }
    const id=selected,yes=owned(id),f=Fish.list[id];
    glow(1032,333,206,yes?f.color:mint,.27);
    if(yes)Fish.draw(c,id,1032,322+sin(t*2)*8,260,t);
    else icon('lock',1032,317,88,'#6196aa');
    text(yes?f.name:'？？？',1032,497,32,yes?f.color:light);
    text(areas[floor(id/3)],1032,549,22,gold);
    let desc=yes?f.desc:'이 해역에서 찾아보자.';
    const width=Math.ceil(desc.length/Math.ceil(desc.length/16));
    const lines=desc.match(new RegExp('.{1,'+width+'}[。、]?','g'));
    lines.forEach((row,j)=>text(row,1032,605+j*34,22,ivory));
    text('만난 생물을 골라 보자',486,695,22,light);
  }
  function ending(){
    Sea.draw(c,4,t,true,true);
    const dt=t-turned;
    for(let i=0;i<30;i++){
      const x=66+i*45, y=110+sin(i*.57)*30+cos(i)*18;
      if(i<dt*11){
        glow(x,y,25,gold,.4);flash(x,y,6+sin(3*t+i)*4);
      }
    }
    c.fillStyle='#070d3057';c.fillRect(0,0,1440,810);
    text('별을 걷는 바다',434,210,71,ivory,'center',serif,900,8);
    text('밤하늘로 돌아간 별들은, 또 하나의 바다가 되었다.',438,313,25,ivory,'center',serif);
    text('돌아왔구나, 작은 어부야.',438,362,25,gold,'center',serif);
    for(let id=0;id<15;id++)if(owned(id)){
      const y=511+id%3*70+sin(id+t)*10;
      Fish.draw(c,id,(id*104+dt*32)%1560-60,y,97+id%3*9,t+id);
    }
    button(178,711,295,62,'해도로',()=>map('end'),'','map');
    button(572,711,295,62,'도감 '+species()+'/15',()=>openBook(),'','book');
    button(966,711,295,62,'타이틀',()=>change('title'),'','home');
    soundBtn();
  }
  function draw(){
    t=clock();buttons=[];
    if(mode==='title')title();
    else if(mode==='map')mapScreen();
    else if(mode==='play')play();
    else if(mode==='result')result();
    else ending();
    if(dialog){
      buttons=[];
      if(dialog==='book')book();else help();
    }
    const interactive=mode==='play'&&!dialog&&!fx?.win&&route&&Net.fish(s[over]);
    canvas.style.cursor=down?'grabbing':hit()?'pointer':interactive?'grab':'default';
    requestAnimationFrame(draw);
  }
  function hit(){return buttons.find(b=>overBox(b.x,b.y,b.w,b.h))}
  function coords(e){
    const r=canvas.getBoundingClientRect();
    px=(e.clientX-r.left)*1440/r.width;py=(e.clientY-r.top)*810/r.height;
    over=mode==='play'&&!dialog?cell():-1;
  }
  function cancel(){
    press=null;resetPick();
  }
  canvas.addEventListener('contextmenu',e=>{e.preventDefault();cancel()});
  canvas.addEventListener('pointermove',e=>{if(e.isPrimary)coords(e)});
  canvas.addEventListener('pointerleave',()=>{if(!down){over=-1;px=py=-1}});
  canvas.addEventListener('pointercancel',cancel);
  window.addEventListener('blur',cancel);
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    coords(e);canvas.setPointerCapture(e.pointerId);
    if(fx?.win)return;
    press=hit()||null;
    if(press)fx=null;
    if(press||mode!=='play'||dialog)return;
    tip='';
    if(over<0||!Net.fish(s[over])){
      const ch=s[over];resetPick();
      if(ch==='*')tell('별을 둘러싸도록, 같은 물고기 둘을 잇자');
      if(ch&&'#@+'.includes(ch))tell(instructions[' #+@'.indexOf(ch)]);
      return;
    }
    if(!route)return;
    if(hint&&hint.a!==over&&hint.b!==over)hint=null;
    down={prior:chosen,start:over};
    if(chosen<0||!Net.pair(s[chosen],s[over])){
      chosen=over;Sound.play('pop');
    }
  });
  canvas.addEventListener('pointerup',e=>{
    if(!e.isPrimary||e.button!==0)return;
    coords(e);
    if(press){
      const b=press;press=null;
      if(overBox(b.x,b.y,b.w,b.h)){
        Sound.play('pop');b.call();
      }
    }else if(down){
      const {prior,start}=down;down=null;
      if(over===start){
        if(prior===start){resetPick();return}
        if(prior>=0&&Net.pair(s[prior],s[over]))apply(prior,over);
      }else if(Net.fish(s[over])){
        apply(chosen,over);
      }else if(over<0)resetPick();
    }
    if(e.pointerType==='touch')over=-1;
  });
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    if(dialog){if(e.key==='Escape')close();return}
    if(mode==='play'&&e.code==='KeyZ'&&history.length&&!fx?.win){undo();Sound.play('pop');return}
    if(fx)return;
    if(e.code==='Escape'){
      if(mode==='play'&&(chosen>=0||hint))resetPick();
      else if(mode==='play')map('play');
      else if(mode==='map')change('title');
      return;
    }
    if(mode==='play'&&e.code==='KeyH')guide();
    if(mode==='play'&&e.code==='KeyR')load(index);
    if(e.key==='Enter'||e.code==='Space'){
      if(mode==='title'){Sound.play('pop');load(data.place,true)}
      else if(mode==='result'){Sound.play('pop');index===N-1?change('end'):load(index+1)}
    }
  });
  draw();
})();
