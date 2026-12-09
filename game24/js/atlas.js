'use strict';
(() => {
const R=RF;
const coast='M-35-28H845V41Q815 40 800 65T771 86q-16 6-13 20l-15 5-7 18-18 2q-19-4-27 5l-18 4 4 9 15 2 12 10 22-4 9 7-4 13-17 7 1 10 20-3 12-9 17 2 10 12 15 2 21 19v33l-22-1-8-10-15 4-6-8-19 1-5-11-19 5-3 9-14 4q-17 1-19 11l-19 3-8 13 7 7-13 7 3 9 16 2-3 9-12 7-8-3-7 12-13 4-1 13 13 11-15 4-5-7-15 6-15-3-12 8-8-4-11 7-1 10-21 4-6 11-16-5-4 13-16 3-6 8-15 1-8 10-12-8-14 5-6 12-14 2-6 14-10 4 1 12-15 4-4 18-15 8-12 0-13 10-20 3-16 11-29 5-17 13-21-3-13 13-20 2-15 9-30 8-17 17-28 7H-35Z';
const islands=['M738 337l12-9 15 2 8 8-3 10-13 2-8 7-13-3 5-9Z','M675 395l11-9 10 4 5 10-8 4-12-1-11 5Z','M744 102l6-4 7 3-3 6-8 3Z','M615 436l7-5 5 7-6 6-9 1Z'];
const rivers=['M367 29Q352 58 376 81T380 131q-18 30 11 54t-2 53q-27 29 2 56t60 27q39 2 52 27t68 19q27-6 51 2','M75 128q51 7 72 43t74 44q65 5 96 40t66 34','M227 458q42-25 53-58t54-43q36-7 60-54','M551 141q-7 27-24 43t-18 42q0 26-23 45t-26 50'];
const track=(a,b)=>{
 const l=R.sites[a],r=R.sites[b],key=R.pair(a,b);
 const via={'0-1':[390,189],'0-2':[300,265],'0-3':[342,353],'0-4':[539,266],'1-2':[316,109],'1-4':[587,157],'2-3':[157,314],'3-4':[478,434]};
 const [x,y]=via[key]||[(l.x+r.x)/2,(l.y+r.y)/2];
 return `M${l.x} ${l.y+2}Q${x} ${y} ${r.x} ${r.y+2}`;
};
R.track=track;
function compass(x,y,p){
 return `<g transform="translate(${x} ${y})" stroke="#475e59"><circle r="25" fill="none" stroke-width=".8"/><circle r="21" fill="none" opacity=".65"/>
 ${Array.from({length:8},(_,i)=>`<g transform="rotate(${i*45}) scale(${i%2?.64:1})"><path d="M0-35 5-3 0 0-5-3Z" fill="#eee1bb"/><path d="M0-35 5-3 0 0Z" fill="#516763"/></g>`).join('')}
 <circle r="3" fill="#e1c88d"/><text y="-40" text-anchor="middle" stroke="none" fill="#334c48" font-family="Georgia" font-size="13">N</text></g>`;
}
function terrain(p){
 const rand=R.randomArt(2343),objs=[];
 const add=(id,x,y,z)=>objs.push({y,html:R.use(p+id,x,y,z)});
 let meadow='';
 for(let i=0;i<650;i++){
 const x=Math.round(rand()*820),y=Math.round(rand()*485),n=rand();
 meadow+=n<.35?`<path d="m${x} ${y} -2-2m2 2 1-3m0 3 2-1" stroke="#808753" opacity=".52" stroke-width=".8" fill="none"/>`:`<path d="m${x} ${y} 3-1 3 1" fill="none" stroke="#9c976a" opacity=".38" stroke-width=".75"/>`;
 }
 const clusters=[[87,211,103,68,98],[198,137,80,54,70],[332,196,62,32,32],[81,339,90,46,59],[541,201,61,34,42],[553,303,48,29,29],[324,446,53,32,32],[631,91,62,31,46],[22,15,90,42,36]];
 for(const [cx,cy,w,h,n] of clusters)for(let i=0;i<n;i++){const a=rand()*Math.PI*2,r=Math.sqrt(rand());add(rand()<.15?'oak':rand()<.55?'pine':'fir',cx+Math.cos(a)*r*w,cy+Math.sin(a)*r*h,.36+rand()*.34);}
 for(const [cx,cy,w,h,n] of [[430,70,143,40,40],[587,74,67,32,21],[207,42,51,32,13],[102,294,56,27,10],[523,428,47,20,9]]){
 for(let i=0;i<n;i++){const a=rand()*Math.PI*2,r=Math.sqrt(rand());add('mount',cx+Math.cos(a)*r*w,cy+Math.sin(a)*r*h,.55+rand()*.69);}
 }
 for(const [cx,cy] of [[215,376],[264,380],[292,394],[237,423],[335,301],[372,318],[167,353],[530,246]]){
 for(let j=0;j<4;j++)add('farm',cx+j*5,cy+j*2.9,.56+rand()*.14);
 }
 for(const [x,y,k] of [[218,368,'wind'],[300,407,'wind'],[330,292,'house'],[369,321,'mill'],[534,247,'house'],[146,347,'house'],[473,205,'tower'],[225,283,'mill'],[623,186,'tower']])add(k,x,y,.62);
 return meadow+objs.sort((a,b)=>a.y-b.y).map(v=>v.html).join('');
}
function castle(s,i,p){
 const c=s.cities[i],site=R.sites[i],u=(k,x,y,z)=>R.use(p+k,x,y,z),n=Math.min(12,R.level(c)+3);
 const pts=[[-23,-3],[-16,2],[14,-4],[24,1],[11,6],[-27,5],[28,9],[-12,11],[17,12],[-34,8],[34,-4],[-20,-13]];
 const huts=pts.slice(0,n).map(([x,y],j)=>u(['house','market','mill','loom'][j%4],x,y,.48+j%3*.07)).join('');
 return `<ellipse cy="6" rx="37" ry="9" fill="#807953" opacity=".25"/>${u('tower',-9,-6,.79)}${u('tower',6,-9,i===1?1.08:.87)}
 <path d="m-17-17 23-3v19l-22 4Z" fill="#c6b895" stroke="#685e48"/><path d="m-19-17 4-6 19-2 6 6-9 3Z" fill="#8d604a" stroke="#685e48"/>
 ${u('tower',0,1,.72)}${huts}
 ${i===3?u('wind',-28,7,.98)+u('farm',31,8,.65):i===2?u('pine',-31,4,1.03)+u('mill',22,4,.8):i===4?u('boat',35,13,.8)+u('loom',18,2,.78):i===1?u('mine',-24,2,.74)+u('forge',19,2,.73):u('market',-22,5,.63)}
 ${c.b.fort||s.stage>=2&&i===0?`<path d="m-31 6 24 8 35-8v5l-35 8-24-8Z" fill="#b4aa8d" stroke="#756956"/>`:''}
 <path d="M2-39v-22" stroke="#584d37" stroke-width="1.4"/><path d="M3-61q7-3 14 0t11-1l-4 5 3 4q-9 2-15-1t-9 1Z" fill="${site.color}" stroke="#665941" stroke-width=".8"/>`;
}
let terrainCache='';
R.atlas=(s,selected=0,layer='trade')=>{
 const p='at',u=(k,x,y,z)=>R.use(p+k,x,y,z);if(!terrainCache)terrainCache=terrain(p);
 let roads='',moves='';
 for(const [a,b] of [[0,1],[0,2],[0,3],[0,4],[1,2],[1,4],[2,3],[3,4],[2,4],[1,3]]){
 const rel=R.rel(s,a,b),war=R.enemy(s,a,b),trade=s.routes.some(r=>R.pair(0,r.i)===R.pair(a,b)),recent=s.events.find(e=>e.b!==null&&R.pair(e.a,e.b)===R.pair(a,b)&&['trade','route'].includes(e.type)&&e.t>=s.turn-1);
 if((a===2&&b===4||a===1&&b===3)&&!(war||rel.pact||trade||recent))continue;
 const path=track(a,b),color=war?'#a23f30':layer==='power'&&rel.pact?'#326e62':trade||recent&&layer==='trade'?'#9d602f':'#8b7651';
 roads+=`<path d="${path}" fill="none" stroke="#ebdcb5" stroke-width="4" opacity=".8"/><path d="${path}" fill="none" stroke="${color}" stroke-width="${war||trade||layer==='power'&&rel.pact?2.4:1.45}" stroke-dasharray="${war?'6 3':layer==='power'&&rel.pact?'':'3 4'}"/>`;
 if(recent&&layer==='trade'||war&&s.forces.some(f=>R.pair(f.a,f.b)===R.pair(a,b))){
 const from=war?s.forces.find(f=>R.pair(f.a,f.b)===R.pair(a,b))?.a:recent?.a;
 moves+=`<g pointer-events="none"><animateMotion dur="${war?8:14}s" repeatCount="indefinite" path="${track(from===b?b:a,from===b?a:b)}" begin="-5s"/>${war?R.figure(0,0,'#9e4936',.95):u('cart',0,0,.78)}</g>`;}
 }
 const nodes=R.sites.map((d,i)=>{
 const isSel=i===selected,problem=i===0?'본령':layer==='power'?R.status(s,0,i)+' · 수비 '+R.strength(s,i,0):R.goods[s.cities[i].project.key].name+' 모집';
 return `<g class="map-node" role="button" tabindex="0" data-city="${i}" aria-label="${d.name} 영지 선택" transform="translate(${d.x} ${d.y})"><title>${d.name} · ${d.land}</title><ellipse class="node-ring" cy="4" rx="47" ry="14" fill="none" stroke="${isSel?'#ad702d':'transparent'}" stroke-width="1.6" stroke-dasharray="3 3"/>
 ${castle(s,i,p)}<g class="node-name"><rect x="-45" y="14" width="90" height="23" rx="2" fill="${isSel?'#314c42':'#f3e9cf'}" stroke="${isSel?'#af955f':'#9e906e'}"/><text y="30" text-anchor="middle" font-size="13.2" font-weight="bold" fill="${isSel?'#fff0c9':'#413f32'}">${d.name}</text></g>
 ${problem?`<text y="50" text-anchor="middle" font-size="9.8" fill="#423e2c" stroke="#e3d5ae" stroke-width="3" paint-order="stroke">${problem}</text>`:''}
 <rect x="-46" y="-62" width="92" height="100" fill="transparent"/></g>`;
 }).join('');
 return `<svg class="atlas-svg" viewBox="0 0 820 485" preserveAspectRatio="none" role="group" aria-label="다섯 영지의 광역 지도">${R.artDefs(p)}<defs><clipPath id="landClip"><path d="${coast}"/></clipPath><pattern id="grid" width="74" height="65" patternUnits="userSpaceOnUse"><path d="M74 0H0v65" fill="none" stroke="#776949" opacity=".16" stroke-width=".8"/></pattern><radialGradient id="woods"><stop stop-color="#95a479" stop-opacity=".72"/><stop offset="1" stop-color="#a4b084" stop-opacity="0"/></radialGradient><radialGradient id="wheatland"><stop stop-color="#d3ad61" stop-opacity=".55"/><stop offset="1" stop-color="#d2b77a" stop-opacity="0"/></radialGradient></defs>
 <rect width="820" height="485" fill="url(#atsea)"/><rect width="820" height="485" fill="url(#atwater)"/>
 <g stroke="#6c8980" opacity=".32" stroke-width=".7"><path d="M748 409 20 50m728 359L338 0m410 409L680 0m68 409L0 470m748-61L820 40m-72 369L516 485"/></g>
 <g fill="none" stroke="#d5ddbd"><path d="${coast}" stroke-width="19" opacity=".28"/><path d="${coast}" stroke-width="10" opacity=".65"/></g>
 <path d="${coast}" fill="url(#atland)" stroke="#757c62" stroke-width="2.1"/>
 ${islands.map(d=>`<path d="${d}" fill="#c6c59d" stroke="#d5d8b7" stroke-width="8"/><path d="${d}" fill="#d6ca9f" stroke="#75806b" stroke-width="1.4"/>`).join('')}
 <g clip-path="url(#landClip)"><path d="${coast}" fill="none" stroke="#9eaa80" stroke-width="7" opacity=".5"/>
 <g fill="url(#woods)"><ellipse cx="125" cy="190" rx="144" ry="96"/><ellipse cx="196" cy="117" rx="119" ry="48"/><ellipse cx="523" cy="199" rx="89" ry="55"/><ellipse cx="67" cy="333" rx="121" ry="62"/><ellipse cx="627" cy="94" rx="94" ry="42"/></g><g fill="url(#wheatland)"><ellipse cx="260" cy="387" rx="124" ry="74"/><ellipse cx="365" cy="275" rx="72" ry="55"/></g>
 <g fill="none" stroke="#a59d70" opacity=".33">${Array.from({length:8},(_,i)=>`<path d="M-25 ${92+i*5}q90 10 130-23t113-17q75 7 131-22t121-17M23 ${390+i*5}q68-34 106-22t78-18q68-61 117-52M447 ${197+i*4}q48-57 112-58t97-25"/>`).join('')}</g>
 <g fill="none" stroke-linecap="round">${rivers.map((d,i)=>`<path d="${d}" stroke="#9aa98b" stroke-width="${i?5.3:9}"/><path d="${d}" stroke="#98b8ac" stroke-width="${i?3.2:6.5}"/><path d="${d}" stroke="#dce0c4" stroke-width=".85"/>`).join('')}</g>
 ${terrainCache}</g><rect width="820" height="485" fill="url(#grid)" pointer-events="none"/>${roads}
 <g font-family="Georgia,serif" font-style="italic" letter-spacing="2" text-anchor="middle" fill="#686b50" opacity=".8"><text x="341" y="50" transform="rotate(-9 341 50)" font-size="12">The Greyspine</text><text x="99" y="255" transform="rotate(-12 99 255)" font-size="13">Elderwood</text><text x="349" y="434" transform="rotate(-14 349 434)" font-size="13">Aurean Fields</text><text x="661" y="382" fill="#456e70" transform="rotate(-16 661 382)" font-size="17">The Amber Sea</text></g>
 ${u('boat',718,292,.78)}${u('boat',565,412,.64)}${compass(758,416,p)}
 <rect width="820" height="485" fill="url(#atpaper)" pointer-events="none"/><rect width="820" height="485" filter="url(#atgrain)" opacity=".039" pointer-events="none"/>
 ${moves}${nodes}</svg>`;
};
})();