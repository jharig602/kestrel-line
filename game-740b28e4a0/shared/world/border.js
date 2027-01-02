import { MAT } from '../sim/materials.js';

export const PAD=13, MINES=1, SNIPERS=2;

const sectors = {
  mall:[1,5,1,1],
  garrison:[1,1,1,1], tram:[6,6,6,6], checkpoint:[1,0,6,0], freight:[1,2,2,6], mill:[7,7,7,7], blackpine:[0,7,0,7],
  resort:[5,3,3,5], quarry:[4,7,4,4], relay:[1,5,5,1], tunnels:[4,6,4,6]
};
const longSides={freight:[1,2,2,0],relay:[5,5,5,1]};
const sides=map=>map.land&&longSides[map.id]||sectors[map.id];
const directions = [[0,-1],[1,0],[0,1],[-1,0]];
// Rebuilt districts use a single row of VOID instead of the old fence.
// Only these dry stretches open. Each range runs along a side, inclusive,
// with the notice on the shoulder where a road crosses the line.
const crossings={
  mall:[['W',66,78,72,SNIPERS],['E',86,98,92,MINES]],
  garrison:[['W',45,57,51,SNIPERS],['E',82,94,88,SNIPERS]],
  checkpoint:[['N',45,57,51,SNIPERS],['E',27,39,33,MINES],['W',84,95,90,MINES]],
  freight:[['W',122,134,128,MINES],['S',62,73,63,SNIPERS]],
  mill:[['N',29,39,30,SNIPERS],['S',109,120,119,MINES]],
  blackpine:[['N',200,211,205,MINES],['S',48,60,54,MINES],['S',173,185,179,MINES]],
  resort:[['N',95,107,101,SNIPERS],['S',68,80,74,SNIPERS]],
  quarry:[['N',47,59,53,MINES],['E',82,94,88,SNIPERS]],
  relay:[['W',57,69,63,SNIPERS],['W',103,115,109,SNIPERS]]
};
function districtSites(map){
  const {w,h,grid}=map,sites=[],protectedPoints=[...map.extracts,...map.spawns];
  for(const [side,from,to,post,type] of crossings[map.id]){
    const [dx,dy]=directions['NESW'.indexOf(side)];
    const x=dx?(dx>0?w-1:0):post,y=dy?(dy>0?h-1:0):post;
    // Fail closed if a later layout moves a quay, exit or spawn here.
    let clear=true;
    for(let t=from-post;t<=to-post;t++){
      const u=x+t*Math.abs(dy),v=y+t*Math.abs(dx),i=v*w+u,j=i-dy*w-dx;
      if(grid.cells[i]!==MAT.VOID||grid.cells[j]!==MAT.OPEN||!map.floors[0].deck[j]||
        map.land.overWater?.[j]||protectedPoints.some(p=>
          Math.hypot(p.x-u-.5,p.y-v-.5)<5+(p.radius||0))){clear=false;break;}
    }
    if(clear)sites.push({x,y,dx,dy,kind:type-1,rock:false,from,to});
  }
  return sites;
}
export function boundarySites(map) {
  if(map.grid?.border?.sites)return map.grid.border.sites;
  if(map.land?.entries&&Object.hasOwn(crossings,map.id))return districtSites(map);
  if(!sides(map)) return [];
  const {w,h,grid:{cells}}=map, used=new Uint8Array(w*h), result=[];
  const at=(x,y)=>x<0||x>=w||y<0||y>=h ? MAT.VOID : cells[y*w+x];
  // Prefer straight sections over corners. In the mine only mark the
  // outer galleries, not the narrow rock pillars dividing parallel cuts.
  for(const flat of [true,false])for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const m=at(x,y);
    if(used[y*w+x]||m!==MAT.ROCK&&m!==MAT.FENCE)continue;
    if(map.id==='tunnels'&&Math.min(x,w-1-x,y,h-1-y)>14)continue;
    for(const [side,[dx,dy]] of directions.entries()){
      if(at(x-dx,y-dy)!==MAT.OPEN)continue;
      if(flat&&(at(x-dy,y+dx)!==m||at(x+dy,y-dx)!==m)) continue;
      let d=1;
      while(d<4 && at(x+dx*d,y+dy*d)===m)d++;
      if(at(x+dx*d,y+dy*d)!==MAT.VOID)continue;
      // Avoid misleading pointers at the actual extraction markers.
      if(map.extracts.some(e=>Math.hypot(x+.5-e.x,y+.5-e.y)<5))continue;
      const kind=sides(map)[side];
      result.push({x,y,dx,dy,kind,rock:m===MAT.ROCK});
      for(let j=Math.max(0,y-13);j<=Math.min(h-1,y+13);j++)
        for(let i=Math.max(0,x-13);i<=Math.min(w-1,x+13);i++)if((i-x)**2+(j-y)**2<169)used[j*w+i]=1;
      break;
    }
  }
  return result;
}

// Only the outside rim can lose its fence. An open path, extraction gap,
// inland partition or yard fence cannot join a hazard run by proximity.
const rims=new WeakMap();
export function dangerRim(map) {
  if(rims.has(map))return rims.get(map);
  const {w,h,grid:{cells}}=map;
  const run=new Uint8Array(w*h);
  rims.set(map,run);
  if(!sides(map)?.some(k=>k<2))return run;
  const at=(x,y)=>x<0||x>=w||y<0||y>=h?MAT.VOID:cells[y*w+x];
  const sites=boundarySites(map).filter(q=>!q.rock);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(at(x,y)!==MAT.FENCE)continue;
    let rim=false,outer=false;
    for(const [side,[dx,dy]] of directions.entries()){
      if(at(x+dx,y+dy)!==MAT.VOID)continue;
      outer=true;
      if(sides(map)[side]<2)rim=true;
    }
    if(!outer)continue;
    let nearest=Infinity,kind=-1;
    for(const q of sites) {
      const d=(x-q.x)**2+(y-q.y)**2;
      if(d<nearest){nearest=d;kind=q.kind;}
    }
    if(nearest<49?kind>=0&&kind<2:rim&&kind<2&&kind>=0)run[x+y*w]=kind+1;
  }
  // At a stepped corner the diagonal cell abuts the void and both
  // neighbours belong to the same rim. Omit the orphan upright as well.
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=x+w*y;
    if(cells[i]!==MAT.FENCE||run[i])continue;
    for(const dx of [-1,1])for(const dy of [-1,1]){
      if(at(x+dx,y+dy)===MAT.VOID&&run[i+dx]&&run[i+w*dy])run[i]=run[i+dx];
    }
  }
  return run;
}

// A bounded extension of the ground floor. The source grid remains intact
// for signage and pathfinding. No building, inland fence, upper floor or
// unrelated shore is opened. Each byte holds a hazard and distance band.
export function installBorder(map){
  const {w,h,grid}=map;
  const district=map.land?.entries&&Object.hasOwn(crossings,map.id);
  if(!district&&!sides(map)?.some(k=>k<2))return;
  const W=w+2*PAD,H=h+2*PAD,field=new Uint8Array(W*H),queue=[];
  if(district){
    // Extrude straight out, never sideways into adjacent water or exits.
    const sites=districtSites(map);
    for(const {x,y,dx,dy,from,to,kind} of sites){
      for(let t=from;t<=to;t++)for(let d=0;d<PAD;d++){
        const u=dx?x+dx*d:t,v=dy?y+dy*d:t;
        field[(v+PAD)*W+u+PAD]=(d<<2)|(kind+1);
      }
    }
    grid.border={field,W,H,sites};
    return;
  }
  const seed=(x,y,kind)=>{
    const i=(y+PAD)*W+x+PAD;
    if(!field[i]){field[i]=kind;queue.push(i);}
  };
  const rim=dangerRim(map);
  for(let i=0;i<rim.length;i++)if(rim[i])seed(i%w,Math.floor(i/w),rim[i]);
  // The relay uses a rock lip instead of wire. Open only signed outward
  // runs that actually terminate in exterior void, never an inland ridge.
  for(const q of boundarySites(map))if(q.rock&&q.kind<2){
    for(let s=-7;s<=7;s++){
      const x=q.x+q.dy*s,y=q.y-q.dx*s;
      const at=d=>{
        const a=x+q.dx*d,b=y+q.dy*d;
        return a<0||b<0||a>=w||b>=h?MAT.VOID:grid.cells[b*w+a];
      };
      let d=0;
      while(d<=4&&at(d)===MAT.ROCK)d++;
      if(d&&d<=4&&at(d)===MAT.VOID)
        for(let k=0;k<d;k++)seed(x+q.dx*k,y+q.dy*k,q.kind+1);
    }
  }
  for(let n=0;n<queue.length;n++){
    const i=queue[n];
    if((field[i]>>2)>=PAD-1)continue;
    for(const j of [i-1,i+1,i-W,i+W,i-W-1,i-W+1,i+W-1,i+W+1]){
      if(field[j])continue;
      const x=j%W-PAD,y=Math.floor(j/W)-PAD;
      if(x>=0&&y>=0&&x<w&&y<h&&grid.cells[y*w+x]!==MAT.VOID)continue;
      field[j]=field[i]+4;queue.push(j);
    }
  }
  grid.border={field,W,H};
}
export function bandAt(g,x,y){
  if(!g.border)return 0;
  const i=Math.floor(x)+PAD,j=Math.floor(y)+PAD,{W,H,field}=g.border;
  return i<0||i>=W||j<0||j>=H?0:field[j*W+i];
}
