// Footprints in local forward and cross-road metres. The same rectangles
// reserve the nav grid, combat cover and model orientation.
const dimensions={
 saloon:[4,2,1],wreck:[4,2],pickup:[5,2,1],tow:[5,2,1],concrete:[3,1],tyres:[2,1],refuse:[2,1],
 hoist:[4,2,1],forklift:[3,2,1],skip:[3,2,1],spools:[3,2],pulp:[2,2],reels:[3,2],cart:[2,1],
 trolley:[2,1],spare:[2,1],valves:[3,2],snowmobile:[3,2],sled:[3,1],bagsCart:[2,1],
 skiRack:[3,1],blocks:[2,2],excavator:[7,3,1],mixer:[4,2,1],pipes:[4,2],compactor:[3,2,1],
 battery:[3,2],diesel:[3,2,1],hoses:[2,1],drill:[3,2,1],jacks:[2,1],pump:[3,2],bits:[2,2],
 deadfall:[5,2],stone:[3,2],snowdrift:[4,2],pallet:[2,2],drums:[2,1],
};
const palettes={
 garrison:'saloon concrete tyres pickup refuse wreck concrete',
 checkpoint:'saloon tow tyres concrete pickup wreck refuse saloon',
 freight:'forklift pallet skip spools hoist drums pallet',
 mill:'reels pulp cart deadfall forklift pickup reels',
 blackpine:'deadfall stone stone pickup deadfall stone',
 resort:'snowmobile snowdrift saloon sled bagsCart skiRack snowdrift',
 quarry:'excavator stone pipes mixer blocks compactor pickup stone',
 relay:'diesel battery pickup spools hoses snowdrift battery',
 tunnels:'trolley jacks pipes pump drill valves bits spare drums',
};
// How far a tile is from a road or a track.
export function offLine(points,x,y){
 let best=Infinity;
 for(let k=1;k<points.length;k++){
  const [a,b]=points[k-1],[u,v]=points[k],dx=u-a,dy=v-b;
  const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
  best=Math.min(best,Math.hypot(a+dx*t-x,b+dy*t-y));
 }
 return best;
}
export function roadside(id,p,land,a,safe,fittings,rand){
 const {w,h}=land,menu=palettes[id].split(' ');
 const placed=[],rails=land.lines.filter(l=>l.kind==='rail');
 function place(kind,u,v,turn,rev){
  const [l,d,tall]=dimensions[kind],W=turn?d:l,H=turn?l:d;
  const x=Math.round(u-W/2+.5),y=Math.round(v-H/2+.5);
  if(x<2||y<2||x+W>w-2||y+H>h-2)return false;
  for(let j=y-1;j<=y+H;j++)for(let i=x-1;i<=x+W;i++){
   if(safe[j*w+i]||a[j][i]!=='.'||land.surface[j*w+i]===4&&id!=='tunnels')return false;
  }
  // Nothing is left lying across a track.
  for(let j=y;j<y+H;j++)for(let i=x;i<x+W;i++)if(rails.some(l=>offLine(l.points,i,j)<l.r+.2))return false;
  for(let j=y;j<y+H;j++)for(let i=x;i<x+W;i++){
   a[j][i]=tall?'v':'o';safe[j*w+i]=1;
  }
  fittings.push({x,y,w:W,h:H,z:0,kind,roadside:true,turn,rev});
  placed.push([u,v]);return true;
 }
 for(const [type,x,y,turn] of p.roadside||[])place(type,x,y,!!turn,rand()<.5);
 for(const {kind,r,points} of land.lines){
  if(kind==='rail'||(id==='garrison'&&kind==='trail'))continue;
  for(let k=1;k<points.length;k++){
   const [x,y]=points[k-1],[u,v]=points[k],dx=u-x,dy=v-y,n=Math.hypot(dx,dy);
   for(let j=3+rand()*5;j<n-1;j+=5.5+rand()*4.5){
    const side=rand()>.5?1:-1,off=r+.28+rand()*1.6;
    const ax=x+dx*j/n,ay=y+dy*j/n;
    if(id==='garrison'&&(rand()<.6||Math.abs(ax-100)<23&&Math.abs(ay-68)<19))continue;
    if(id==='checkpoint'&&ay>50&&ay<93&&ax>107&&ax<226)continue;
    if(id==='quarry'&&Math.abs(ay-82)<6&&ax>54&&ax<152)continue;
    if(id==='freight'&&ax>166&&ax<213&&ay<62)continue;
    if(id==='tunnels'&&Math.hypot(ax-158,ay-42)<26)continue;
    const start=Math.floor(rand()*menu.length);
    for(const sign of [side,-side]){
     const X=ax-sign*dy*off/n,Y=ay+sign*dx*off/n;
     if(placed.some(([a,b])=>Math.hypot(a-X,b-Y)<5))continue;
     if([0,1,2].some(t=>place(menu[(start+t)%menu.length],X,Y,Math.abs(dx)<Math.abs(dy),sign<0)))break;
    }
   }
  }
 }
}
