import {circleFits,lineOfSight} from '../../sim/grid.js';
import {BODY} from '../../tuning.js';
import {makeRng} from '../../core/rng.js';
import {MAT} from '../../sim/materials.js';
import {DECK} from '../../sim/deck.js';

// Understorey is soft. Only the trunk of a mature tree stops a moving
// body. Choose stable clumps on natural ground with clear approaches.
export function plantBrush(map){
 const {w,h,grid,land,id}=map,f=map.floors[0],brush=land.brush=[];
 if(id==='tunnels')return;
 grid.trunkRadius=.19;
 const rng=makeRng(w*1709+h),mask=new Uint8Array(w*h);
 const avoid=(x,y,d)=>{
  for(let j=Math.max(0,Math.floor(y-d));j<=Math.min(h-1,y+d);j++)
   for(let i=Math.max(0,Math.floor(x-d));i<=Math.min(w-1,x+d);i++)mask[j*w+i]=1;
 };
 for(const q of [...map.spawns,...map.extracts,...map.containers,...map.posts,...land.entries])
  if(!q.z)avoid(q.x,q.y,q.radius?5:3);
 const limit={mall:16,garrison:14,checkpoint:37,freight:22,mill:45,blackpine:94,resort:54,quarry:24,relay:35}[id];
 for(let k=0;k<3*w*h&&brush.length<limit;k++){
  const x=rng.int(3,w-4),y=rng.int(3,h-4),i=y*w+x;
  if(mask[i]||land.surface[i]||f.surface[i]||id==='blackpine'&&Math.hypot((x-104)/1.45,y-25)<19)continue;
  let free=true,edge=false;
  for(let j=-2;j<=2;j++)for(let a=-2;a<=2;a++){
   const b=i+j*w+a;
   if(Math.max(Math.abs(j),Math.abs(a))<2){
    if(grid.cells[b]!==MAT.OPEN||f.deck[b]!==DECK.SOLID||land.surface[b]||f.surface[b])free=false;
   }else if(grid.cells[b]===MAT.TREE||land.surface[b])edge=true;
  }
  if(!free||!edge&&rng.next()<.87)continue;
  if(![1,-1].every(s=>circleFits(grid,x+.5+1.2*s,y+.5,BODY.RADIUS)&&circleFits(grid,x+.5,y+.5+1.2*s,BODY.RADIUS)))continue;
  brush.push({x:x+.5,y:y+.5,r:rng.next()});
  avoid(x,y,5);
 }
}

// Keep both patrol anchors and their rotating offsets screened from the
// centre and shoulders of a five-person Blackpine insertion.
const formation=[[0,0],[-1,0],[1,0],[0,1],[0,-1]];
export function screenedPost(map,x,y){
 return !map.spawns.some(s=>{
  const d=Math.hypot(s.x-x,s.y-y);
  return d<29||d<75&&formation.some(([u,v])=>
   lineOfSight(map.grid,x,y,s.x+u,s.y+v)||lineOfSight(map.grid,s.x+u,s.y+v,x,y));
 });
}
