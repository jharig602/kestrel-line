// The shared survey also places collision, vegetation and spawn cover.
// Keep visual corrections in the renderer, including its two road textures.
const layouts=new WeakMap();
function reroute(id,line){
  const {points,kind}=line;
  const [[x,y]]=points;
  const via=(points,r=line.r)=>({...line,points,r});
  // District diversions use the first survey knot, not the array index.
  if(id==='freight'){
    // Stop at two loading aprons. There isn't a vehicle passage through
    // Dockers' Hall, and the narrow south side is a live rail corridor.
    if(kind==='road'&&x===67&&y===150){
      return [via(points.slice(0,5)),via([[99,61],...points.slice(5)])];
    }
  }
  return [line];
}
export function roadLayout(map){
  const {land}=map;
  if(!layouts.has(land))layouts.set(land,land.lines.flatMap(line=>reroute(map.id,line)));
  return layouts.get(land);
}

// Cut out whole ground-floor footprints, including open door cells. In
// particular, a metal floor in a mine is not evidence of an open gallery.
// Nested hotel rooms must not punch holes back into the exclusion.
const footprints=new WeakMap();
export function clipRoads(g,map){
  if(map.id!=='freight'||!map.zones)return;
  if(!footprints.has(map.zones)){
    const rooms=map.zones.filter(q=>!q.z&&!q.openAir);
    footprints.set(map.zones,rooms.filter((q,i)=>!rooms.some((b,j)=>
      b.x0<=q.x0&&b.y0<=q.y0&&b.x1>=q.x1&&b.y1>=q.y1&&
      (j<i||b.x0<q.x0||b.y0<q.y0||b.x1>q.x1||b.y1>q.y1))));
  }
  g.beginPath();g.rect(-2,-2,map.w+4,map.h+4);
  for(const q of footprints.get(map.zones))g.rect(q.x0,q.y0,q.x1+1-q.x0,q.y1+1-q.y0);
  g.clip('evenodd');
}

// Round the bends once. The asphalt, edge paint and wheel tracks share
// these coordinates even at a change in lane width.
export function roadKnots({points,r,from=r,join=-1,kind}){
 const knots=[];
 const radius=kind==='road'?8:kind==='gallery'?1.6:3;
 const add=(x,y,w)=>knots.push([x,y,w]);
 add(...points[0],from);
 for(let i=1;i<points.length-1;i++){
   const [x,y]=points[i],a=points[i-1],b=points[i+1];
   const weight=p=>Math.min(.43,radius/Math.max(.01,Math.hypot(p[0]-x,p[1]-y)));
   for(let j=0;j<=12;j++){
     const t=j/12,u=(1-t)**2*weight(a),v=t*t*weight(b);
     add(x+u*(a[0]-x)+v*(b[0]-x),y+u*(a[1]-y)+v*(b[1]-y),
         i===join?from+(r-from)*t:i<join?from:r);
   }
 }
 add(...points.at(-1),r);
 return knots;
}
