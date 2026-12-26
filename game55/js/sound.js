// Sound の録音から泡、網、星の区間を選んで再生する。file: 起動にも対応。
window.Sound=(()=>{
  const bg=new Audio('audio/music-85s-96630c6f2ff3.wav');
  const clips={};
  for(const name of ['pop','net','star']){
    const a=clips[name]=new Audio('audio/'+name+'.wav');
    a.volume={pop:.23,net:.39,star:.34}[name];
  }
  let started=false, on=true;
  bg.loop=true;
  function resume(){
    if(!on || document.hidden || !started) return;
    if(bg.paused){bg.volume=.18;bg.play().catch(()=>{});}
  }
  function play(name){
    if(!on || document.hidden) return;
    started=true; resume();
    const a=clips[name];
    a.currentTime=0;
    a.play().catch(()=>{});
  }
  function stop(){bg.pause();for(const a of Object.values(clips))a.pause()}
  function set(value){
    on=value;
    if(!on)stop();
    else resume();
  }
  bg.addEventListener('timeupdate',()=>{
    bg.volume=.18*Math.min(1,Math.max(.03,(85-bg.currentTime)/3),.25+bg.currentTime);
  });
  document.addEventListener('visibilitychange',()=>document.hidden?stop():resume());
  return {play,set};
})();
