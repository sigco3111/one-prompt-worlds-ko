'use strict';
(() => {
const R=RF,U=R.ui,$=q=>document.querySelector(q),key='realmforge-world-24.v1';
let s,storage=true,mute=false,audio,toastTimer;
try{const raw=localStorage.getItem(key);const saved=raw&&JSON.parse(raw);if(saved?.version===1&&saved.cities?.length===5&&saved.pairs)s=saved;mute=localStorage.getItem(key+'.mute')==='1';}catch{storage=false;}
s=s||R.newGame();
const v={view:'map',selected:0,layer:'trade',modal:null,partner:1,k:'cloth',sell:true,small:false,style:'swift',path:'guild',filter:'all',receipt:null,storage};
const dialog=$('#dialog');dialog.setAttribute('aria-labelledby','sheetTitle');
function save(){try{localStorage.setItem(key,JSON.stringify(s));v.storage=true;}catch{v.storage=false;}}
function tone(kind){
 if(mute)return;
 try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});
 const notes={click:[330],trade:[392,494,587],build:[294,392,494],pact:[330,440,554],battle:[147,196,220],march:[165,196],civic:[330,415,494,660],next:[294,370],error:[155]};
 (notes[kind]||notes.click).forEach((hz,i)=>{const t=audio.currentTime+i*.08,osc=audio.createOscillator(),gain=audio.createGain();osc.type=kind==='battle'?'triangle':'sine';osc.frequency.value=hz;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.051,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+.43);osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.45);});
 }catch{}
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),4200);}
function render(full=true){
 const el=document.activeElement,focused=el?.closest('[data-act],select,[data-city]'),sel=focused?.id?'#'+focused.id:focused?.hasAttribute('data-city')?'[data-city="'+focused.dataset.city+'"]':focused?.dataset.act?'[data-act="'+focused.dataset.act+'"]'+(focused.dataset.k?'[data-k="'+focused.dataset.k+'"]':''):'';
 const sheetTop=$('.sheet-body')?.scrollTop||0;
 if(full){
 $('#topStats').innerHTML=U.stats(s);$('#clock').innerHTML=U.clock(s);$('#viewHead').innerHTML=U.viewHead(s,v);$('#viewScene').innerHTML=U.scene(s,v);$('#stock').innerHTML=U.stock(s);$('#aside').innerHTML=U.aside(s,v);$('#chronicle').innerHTML=U.chronicle(s);
 }
 $('#navigation').innerHTML=U.nav(s,v);
 const sb=$('#sound');sb.innerHTML=R.icon(mute?'mute':'sound');sb.title=mute?'효과음 켜기':'효과음 끄기';sb.setAttribute('aria-pressed',String(!mute));
 if(v.modal){
 $('#sheet').innerHTML=U.sheet(s,v);if(!dialog.open)dialog.showModal();
 $('.sheet-body').scrollTop=sheetTop;
 }else if(dialog.open){dialog.close();$('#sheet').replaceChildren();}
 if(sel&&focused){const tgt=(dialog.open?dialog:document).querySelector(sel);if(tgt&&!tgt.disabled)tgt.focus({preventScroll:true});}
}
let opener=null;
function open(m){
 if(!v.modal)opener=document.activeElement;
 v.modal=m;v.receipt=null;v.notice='';render(false);$('.sheet-body').scrollTop=0;dialog.querySelector('.close')?.focus({preventScroll:true});
}
function close(){
 v.modal=null;v.receipt=null;render();if(opener?.isConnected)opener.focus({preventScroll:true});else document.querySelector('#navigation .active')?.focus({preventScroll:true});
}
function outcome(res,kind,prior){
 if(!res.ok){tone('error');toast(res.msg);return;}
 v.receipt=s.serial!==prior?s.events[0]:null;v.notice=v.receipt?'':res.msg;tone(kind);save();render();toast(res.msg);
 if(v.receipt&&v.modal)$('.sheet-body').scrollTop=0;
}
function season(){
 R.nextSeason(s);const e=s.seasonEvents.find(e=>e.type==='battle'&&(e.a===0||e.b===0))||s.seasonEvents.find(e=>e.type==='march'&&e.b===0);
 v.notice='';v.receipt=e||s.seasonEvents.find(e=>e.type==='gift'&&!e.n)||null;if(e&&!v.modal){v.partner=e.a||e.b;v.modal='politics';}
 tone(e?'battle':'next');save();render();
 const report=s.report,news=s.seasonEvents.find(e=>e.type==='news');
 toast(e?e.message:`${R.date(s.turn)} 영지 금고 ${report.gold>=0?'+':''}${report.gold}은화, ${s.cities[0].pop}세대. ${news?news.message:''}`);
}
function selectCity(n){v.selected=n;if(n)v.partner=n;v.receipt=null;tone('click');render();}
document.addEventListener('click',ev=>{
 const src=ev.target.closest('[data-act],[data-city],#sound');if(!src||src.disabled)return;
 if(src.id==='sound'){mute=!mute;try{localStorage.setItem(key+'.mute',mute?'1':'0');}catch{}tone('click');render(false);return;}
 if(src.hasAttribute('data-city')){selectCity(+src.dataset.city);return;}
 const a=src.dataset.act,k=src.dataset.k,i=Number(src.dataset.i),n=Number(src.dataset.n),prior=s.serial;
 switch(a){
 case 'inspectnew':v.view='city';v.selected=0;close();return;
 case 'map':case 'city':v.view=a;v.modal=null;tone('click');render();return;
 case 'layer':v.layer=k;tone('click');render();return;
 case 'trade':case 'politics':if(i||v.selected)v.partner=i||v.selected;open(a);return;
 case 'build':case 'charter':case 'history':case 'help':case 'menu':case 'stock':case 'restart':open(a);return;
 case 'order':v.partner=i;v.k=k;v.sell=true;v.small=false;open('trade');return;
 case 'event':{const e=s.events.find(item=>item.id===n);open('history');v.receipt=e;render(false);return;}
 case 'close':close();return;
 case 'next':season();return;
 case 'good':v.k=k;break;
 case 'direction':v.sell=k==='sell';break;
 case 'filter':v.filter=k;break;
 case 'path':v.path=k;break;
 case 'reserve':s.reserve=k==='on';save();break;
 case 'deal':outcome(R.trade(s,v.partner,v.k,v.sell,v.small?3:Infinity),'trade',prior);return;
 case 'route':outcome(R.route(s,v.partner,v.k,v.sell),'trade',prior);return;
 case 'cancelroute':s.routes.splice(n,1);save();render();toast('정기편을 해지했습니다.');return;
 case 'erect':outcome(R.buildHome(s,k),'build',prior);return;
 case 'withdraw':case 'pact':case 'envoy':case 'peace':outcome(R.diplomacy(s,v.partner,a),'pact',prior);return;
 case 'sortie':outcome(R.sortie(s,v.partner,v.style),'march',prior);return;
 case 'complete':{const res=R.complete(s,v.path);if(res.ok&&s.won)v.modal='ending';outcome(res,'civic',prior);return;}
 case 'continue':v.view='city';v.selected=0;close();return;
 case 'newgame':s=R.newGame();Object.assign(v,{view:'map',selected:0,layer:'trade',partner:1,k:'cloth',sell:true,small:false,path:'guild',style:'swift',filter:'all'});save();close();toast('새 연대기가 시작되었습니다.');return;
 default:return;
 }
 v.receipt=null;v.notice='';render(false);
});
document.addEventListener('change',ev=>{
 const el=ev.target;if(el.id==='partner')v.partner=+el.value;else if(el.id==='quantity')v.small=el.value==='small';else if(el.id==='strategy')v.style=el.value;else return;
 v.receipt=null;render(false);
});
document.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.matches('[data-city]')){e.preventDefault();selectCity(+e.target.dataset.city);}});
dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();}});
document.querySelector('.utilities [data-act=help]').innerHTML=R.icon('help');document.querySelector('.utilities [data-act=menu]').innerHTML=R.icon('menu');
render();save();
})();