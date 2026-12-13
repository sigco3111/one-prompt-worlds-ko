// 地図は章と地理データから再生成し、変化する部分だけ保存する。
globalThis.Field = class Field {
  constructor(chapter) {
    Object.assign(this, Geo.create(chapter));
    this.chapter=chapter;
    const layout=chapter===1?Era.japan:Era.asia;
    this.towns=layout.map(([name,lon,lat,house,troops,note,seat],i)=>{
      const p=this.xy(lon,lat);
      let t=this.at(p.x,p.y);
      if(t.type==='sea'){
        const near=this.tiles.filter(q=>q.type!=='sea'&&this.dist(q,t)<=1.5).sort((a,b)=>this.dist(a,t)-this.dist(b,t));
        if(near.length) t=near[0];
        else t.type='coast';
      }
      if(t.type==='mountain')t.type='plain';
      t.town=i;
      return {name,home:house,key:t.y*this.w+t.x,note:note||'',seat:!!seat};
    });
    this.tiles.forEach((t,k)=>{
      t.key=k;
      t.around=[];
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const q=this.at(t.x+dx,t.y+dy);
        if(q&&(dx||dy))t.around.push(q);
      }
      t.shore=t.type!=='sea'&&t.around.some(q=>q.type==='sea');
      t.water=t.around.some(q=>q.type==='river');
      if(t.type==='sea')return;
      let best=Infinity;
      this.towns.forEach(({key},i)=>{
        const d=this.dist(t,this.tiles[key]);
        if(d<best){best=d;t.region=i;t.distance=d}
      });
      if(best>(chapter===1?18:15))t.region=undefined;
    });
    const links=chapter===1?
      [[1,0],[0,2],[2,4],[2,5],[0,3],[1,6],[6,7],[3,10],[10,11],[4,12],[11,13],[5,12],[5,11]]:
      [[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,7],[11,12],[12,5],[14,15],[15,10],[16,17],[16,5],[17,4]];
    this.roads=links.map(([a,b])=>{
      const route=[this.towns[a].key,...this.path(this.towns[a].key,this.towns[b].key,null,true)];
      for(const k of route)if(this.tiles[k].type!=='sea')this.tiles[k].road=true;
      return route;
    });
    for(const t of this.tiles)t.byRoad=t.road||t.around.some(q=>q.road);
  }
  at(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h?this.tiles[y*this.w+x]:null}
  dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
  step(a,b,sea=1.35,survey=false){
    let cost=({plain:1,coast:1,forest:1.6,mountain:3.4,river:2.1,sea:survey?32:sea})[b.type];
    if(!survey&&a.road&&b.road)cost=.63;
    if(b.type==='sea'&&a.type!=='sea')cost+=1.5;
    return cost*(a.x!==b.x&&a.y!==b.y?Math.SQRT2:1);
  }
  // A*。城は経由不可、敵の布陣は迂回の対象。軍が動いた後の接触は別途判定。
  path(from,to,rules,survey=false){
    if(from===to)return [];
    const score=new Float64Array(this.tiles.length).fill(Infinity);
    const prev=new Int32Array(this.tiles.length);
    const end=this.tiles[to],heap=[[0,from,0]];
    score[from]=0;
    while(heap.length){
      const [_,k,cost]=heap[0],last=heap.pop();
      if(k===to){
        const path=[];
        for(let j=to;j!==from;j=prev[j])path.push(j);
        return path.reverse();
      }
      if(heap.length){
        let i=0;
        while(i*2+1<heap.length){
          let m=i*2+1;
          if(m+1<heap.length&&heap[m+1][0]<heap[m][0])m++;
          if(last[0]<=heap[m][0])break;
          heap[i]=heap[m];i=m;
        }
        heap[i]=last;
      }
      if(cost>score[k])continue;
      const t=this.tiles[k];
      for(const b of t.around){
        if(b!==end&&!survey&&b.town!=null)continue;
        const g=cost+this.step(t,b,rules?.sea,survey)+(b===end?0:rules?.danger.get(b.key)||0);
        const j=b.key;
        if(g>=score[j])continue;
        score[j]=g;prev[j]=k;
        const rank=g+this.dist(b,end)*(survey?1:.6);
        let i=heap.length;
        while(i&&heap[(i-1)>>1][0]>rank){heap[i]=heap[(i-1)>>1];i=(i-1)>>1}
        heap[i]=[rank,j,g];
      }
    }
    return [];
  }
}
