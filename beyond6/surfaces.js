// 静止画の寿命だけを管理する。ゲームの進行や絵本の時計は持たない。
window.Surfaces=(()=>{
  'use strict';
  const images=new Map();
  const lost=ctx=>!ctx||ctx.isContextLost?.()===true;
  function context(canvas,options){
    const ctx=canvas.getContext('2d',options);
    if(lost(ctx)){
      const error=new DOMException("그리기 영역을 불러올 수 없어요",'InvalidStateError');
      if(ctx&&canvas.isConnected)error.waitFor=ctx;
      throw error
    }
    return ctx
  }
  let changed=false;
  function damaged(event){
    // 差し替え前の画像から遅れて届いた通知には反応しない。
    const drop=images.get(event.target);
    if(drop){drop();changed=true}
  }
  function cache(){
    let image,ctx,key;
    function drop(){
      if(!image)return;
      images.delete(image);
      image.removeEventListener('contextlost',damaged);
      image.removeEventListener('contextrestored',damaged);
      image=ctx=key=null
    }
    function get(id,w,h,paint,opaque=false){
      if(image&&id===key&&image.width===w&&image.height===h&&!lost(ctx)&&!ctx.imageSmoothingEnabled)
        return image;
      drop();
      const next=document.createElement('canvas');
      next.width=w;next.height=h;
      const pen=context(next,{alpha:!opaque});
      paint(pen);
      if(lost(pen))throw new DOMException("정지 화면을 만드는 중 그리기 영역이 사라졌어요",'InvalidStateError');
      // 完成後は転写元専用。reset() で既定値 true に戻る印を置く。
      // 拡縮補間は転写先の設定で決まるため、表示品質には影響しない。
      pen.imageSmoothingEnabled=false;
      image=next;ctx=pen;key=id;
      images.set(image,drop);
      image.addEventListener('contextlost',damaged);
      image.addEventListener('contextrestored',damaged);
      return image
    }
    return {get,drop}
  }

  // 通知も状態リセットも伴わない消失に備え、定点だけを小さな別紙に集める。
  // 透明な余白の多い肖像と番人は縮小して確認。読出しは一括で一度だけ。
  let probe,readable=true;
  function inspect(visible){
    if(!readable)return false;
    const list=[...images.keys(),...visible];
    if(!list.length)return false;
    const width=8*list.length+1;
    if(lost(probe)||probe.canvas.width<width){
      const strip=document.createElement('canvas');
      strip.width=Math.max(256,width);strip.height=8;
      probe=strip.getContext('2d',{willReadFrequently:false})
    }
    if(lost(probe))return false;
    probe.clearRect(0,0,width,8);
    // 検査面自体が白紙になった時に、正常な絵を一斉に破棄しない。
    probe.fillStyle='#fff';probe.fillRect(width-1,0,1,1);
    for(const [i,canvas] of list.entries()){
      const {width:w,height:h}=canvas;
      if(!w||!h||lost(canvas.getContext('2d')))continue;
      if(w<=360||canvas.classList.contains('farewell')){
        probe.drawImage(canvas,i*8,0,8,8)
      }else{
        const title=canvas.id==='cover',vertical=w<h;
        const x=title&&!vertical?.725:.5,y=title&&vertical?.288:.5;
        probe.drawImage(canvas,Math.floor(w*x),Math.floor(h*y),1,1,i*8,0,1,1)
      }
    }
    let pixels;
    try{pixels=probe.getImageData(0,0,width,8).data}
    catch(error){
      if(error.name!=='SecurityError')throw error;
      // 読み取り制限下では通知・状態の確認と再入場による復旧を続ける。
      readable=false;probe=null;
      return false
    }
    if(lost(probe)||!pixels[4*(width-1)]){probe=null;return false}
    let missing=false;
    for(const [i,canvas] of list.entries()){
      // alpha:false の空の遠景は黒。透明度だけでは判定できない。
      let blank=true;
      for(let row=0;row<8&&blank;row++){
        const start=4*(width*row+i*8);
        for(let p=start;p<start+32;p+=4){
          if(pixels[p]||pixels[p+1]||pixels[p+2]){blank=false;break}
        }
      }
      if(blank){images.get(canvas)?.();missing=true}
    }
    return missing
  }
  function invalidated(){
    const value=changed;changed=false;return value
  }
  function clear(){
    for(const drop of images.values())drop();
    probe=null
  }
  return {cache,context,inspect,invalidated,clear}
})();
