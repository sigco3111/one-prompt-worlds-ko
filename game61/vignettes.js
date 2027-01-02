// 場面の転機では会話に絵を重ねる。動きの途中でも次の行に進める。
const Vignettes=(()=>{
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const letter='<rect x="-28" y="-19" width="56" height="38" rx="4" fill="#fff4ce" stroke="#a15c33" stroke-width="2"/><path d="M-26 17L0 -3 26 17M-26 -17L0 5 26 -17" stroke="#ba7b35" fill="none" stroke-width="2"/><circle cy="4" r="6" fill="#b73731"/>';
  const fish='<path d="M-37 0Q-12 -28 17 -6L36 -20Q29 0 36 20L17 6Q-12 28 -37 0Z" fill="#ffd555" stroke="#fffbd5" stroke-width="3"/><path d="M-13 -11Q-4 -25 11 -21L7 -9M-8 9L8 8 -1 19" fill="#faa837"/><circle cx="-20" cy="-3" r="3" fill="#562b2b"/>';
  const drawings={
    1:()=>`<g transform="translate(706 297) scale(.45)"><g class="hatch">${Cast('pip','happy')}</g></g>`,
    5:()=>`<g transform="translate(661 185) scale(.29)"><g class="drift">${Cast('whale','sad')}</g></g>
        <g transform="translate(657 181)" fill="#464570"><path opacity=".93" d="M-106 -9Q-102 -44 -73 -41Q-38 -61 -20 -39Q11 -60 46 -39Q92 -48 104 -10Q61 9 -106 -9Z"/><path fill="#ffdc6a" d="M-55 -27L-84 10 -67 5 -77 28 -40 -13 -58 -10Z"/></g>`,
    8:()=>many(12,i=>`<path d="M30 ${190+(i*53)%293}q465 ${i%2?-150:52} 1180 -120" stroke="#fffbd9" fill="none" stroke-width="${2+i%4}" class="gale" style="animation-delay:-${i*.18}s"/>`),
    9:()=>`<path d="M419 302Q542 104 836 123T1230 44" fill="none" stroke="#ffffd9" stroke-width="7" class="thread"/>
       ${many(20,i=>Art.spark(460+36*i,105+146*Math.exp(-i*.25),7+i%8,'#fff5ad',-i*.26))}`,
    11:()=>many(5,i=>`<path d="M-25 ${194+i*12} C420 -65 586 506 1220 61" transform="translate(0 ${i*8})" fill="none" stroke="#ffe29b" stroke-width="3" opacity=".85"/>`)+
       many(9,i=>`<g transform="translate(${74+i*129} ${177+Math.sin((i-2)*.64)*65}) rotate(${Math.cos(i*.6)*20})"><g class="drift" style="animation-delay:-${i*.24}s">${fish}${Art.spark(38,-12,11)}</g></g>`),
    12:()=>many(18,i=>`<g transform="translate(${45+i*67} ${130+Math.sin(i*.86)*34})"><g class="drift" style="animation-delay:-${i*.22}s"><path d="M0 0v-40q34 9 16 23q2 -10 -12 -10V0" fill="#fff3af"/><ellipse cx="-7" rx="12" ry="8" transform="rotate(-26)" fill="#ffdc55" stroke="white" stroke-width="2"/>${Art.spark(-3,16,6)}</g></g>`),
    13:()=>many(19,i=>`<g transform="translate(${25+62*i} ${(i*131)%380+87}) scale(${.52+i%5*.11})"><g class="snow" style="animation-delay:-${i*.51}s">${letter}</g></g>`)
  };
  function draw(g){
    let cue=g.cue||0;
    const frame=document.getElementById('sceneEvent');
    const key=g.place+'-'+cue;
    if(frame.dataset.cue===key)return;
    frame.dataset.cue=key;
    frame.innerHTML=(g.place==='festival'?`<g transform="translate(969 222) scale(.29)"><g class="drift">${Cast('whale','happy')}</g></g>`:'')+(drawings[cue]?.()||'');
    document.getElementById('stage').classList.toggle('sailing',cue===8);
  }
  return {draw};
})();
