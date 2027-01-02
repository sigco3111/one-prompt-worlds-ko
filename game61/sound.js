// 場所別の組曲に、入力と動きに同期する短いガラス音・風音を重ねる。
const Sound=(()=>{
  let ctx, music, track='', enabled=true;
  try{enabled=localStorage.getItem('opw61.sound')!=='off'}catch{}
  function start(){
    if(!enabled)return;
    try{
      ctx ||= new (window.AudioContext||window.webkitAudioContext)();
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      if(music?.paused&&!document.hidden)music.play().catch(()=>{});
    }catch{}
  }
  function scene(id){
    let key=id==='festival'?'home':['ruins','storm','heart'].includes(id)?'voyage':'school';
    if(key===track)return;
    if(music)music.pause();
    track=key;
    music=new Audio('audio/'+key+'.wav');
    music.loop=true;
    music.volume=.46;
    if(enabled&&ctx&&!document.hidden)music.play().catch(()=>{});
  }
  function ring(hz,dur,delay,level,type='sine',end=hz){
    if(!ctx||!enabled)return;
    let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
    o.type=type;
    o.frequency.setValueAtTime(hz,t);
    o.frequency.exponentialRampToValueAtTime(end,t+dur);
    g.gain.setValueAtTime(.00001,t);
    g.gain.exponentialRampToValueAtTime(level,t+.015);
    g.gain.exponentialRampToValueAtTime(.00001,t+dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);o.stop(t+dur+.02);
  }
  function play(key,el){
    if(!enabled)return;
    const freq={l:880,w:587.33,a:698.46,sub:392,add:523.25,send:659.25,swap:620}[el]||540;
    if(key==='cast'){
      ring(freq/3,.48,0,.064,'sine',freq*1.4);
      ring(freq*1.5,1,.26,.06);
      ring(freq*2,1.5,.31,.02);
      ring(freq,.9,.24,.042);
    }else if(key==='bell'){
      [440,881,1103,1321,1820].forEach((f,i)=>ring(f,2.6-i*.28,.35,.066/(1+i)));
    }else if(key==='whale'){
      ring(280,1.35,.24,.041,'sine',523);
      ring(548,1.01,.65,.031,'sine',291);
    }else if(key==='release'){
      ring(freq,.66,.05,.048,'sine',freq/3);
      ring(freq*1.5,.64,.06,.02,'sine',freq*.6);
    }else if(key==='win'){
      [523.25,784,1046.5,1318.51,1568].forEach((f,i)=>{ring(f,1.4+i*.14,.2+i*.095,.055);ring(f*2.007,.7,.2+i*.095,.012)});
    }else if(key==='fail'){ring(392,.41,0,.043,'triangle',220);ring(349,.36,.11,.036,'sine',174)}
    else if(key==='word'){ring(freq,.4,0,.045);ring(freq*2.004,.3,.01,.012)}
    else if(key==='paper'){ring(330,.32,0,.036,'triangle',520);ring(493,.22,.045,.023)}
    else ring(720,.13,0,.022,'sine',440);
  }
  function toggle(){
    enabled=!enabled;
    try{localStorage.setItem('opw61.sound',enabled?'on':'off')}catch{}
    if(!enabled){music?.pause();ctx?.suspend().catch(()=>{})}else start();
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){music?.pause();ctx?.suspend().catch(()=>{})}
    else if(ctx)start();
  });
  return {start,scene,play,toggle,get on(){return enabled}};
})();
