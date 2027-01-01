import {screenedPost} from '../shared/world/maps/brush.js';
import {sectorFor} from '../shared/world/sector.js';
import {sectorNav} from '../shared/world/nav.js';
import { makeRng } from '../shared/core/rng.js';
import { navFor, indexOf, findPath } from '../shared/world/nav.js';

// One flood per insertion, not a separate search per exit. Distances are actual
// metres walked along a shortest-step route. Do not cut corners or use a hazard.
const walked=path=>path?path.reduce((n,p,i)=>n+(i?Math.hypot(p.x-path[i-1].x,p.y-path[i-1].y):0),0):-1;
export function assignments(map,x,y,seed=0,role='pmc'){
 const count=role==='scav'?Math.max(3,map.active-1):map.active;
 const rng=makeRng(seed^0x3194d1);
 const sector=sectorFor(map,role);
 const nav=sectorNav(map,sector),{n,w,main}=nav;
 const start=indexOf(nav,x,y,0);
 if(!main[start])throw Error('Insertion outside the connected floor');
 const cache=nav.exitDistances ||= new Map();
 let distances=cache.get(start);
 if(!distances){
   const dist=new Float32Array(n), queue=new Uint32Array(n);
   let tail=1;
   queue[0]=start;dist[start]=1;
   const offsets=[1,w,-1,-w,1+w,w-1,-1-w,1-w];
   for(let k=0;k<tail;k++){
     const i=queue[k];
     for(let j=0;j<8;j++){
       const next=i+offsets[j];
       if(dist[next]||!main[next]||next>=n)continue;
       if(j>=4&&(!main[i+offsets[j-4]]||!main[i+offsets[(j-3)%4]]))continue;
       queue[tail++]=next;
       dist[next]=dist[i]+(j<4?1:Math.SQRT2);
     }
   }
   // A way out on another floor is reached by stairs, which the flood above does not climb.
   distances=map.extracts.map(e=>({e,d:e.z?walked(findPath(nav,{x,y,z:0},e)):dist[indexOf(nav,e.x,e.y,0)]-1}));
   cache.set(start,distances);
 }
 const span=sector?Math.hypot(sector.w,sector.h):Math.hypot(w,map.h);
 const min=span*(sector ? .16 : .235);
 const eligible=distances
  .filter(({e,d})=>d>=min&&Math.hypot(x-e.x,y-e.y)>=min*.85);
 // The two northern hotel trailheads have similar bearings. Give both a turn.
 const jitter=map.id==='resort'?.30:.21;
 const selected=[];
 // One small building: the farthest ways out are yours, whatever they come to in metres.
 if(!sector&&span<160)for(const q of distances.filter(q=>q.d>16&&!eligible.includes(q)).sort((a,b)=>b.d-a.d)){
   if(eligible.length>=count&&eligible.filter(r=>!r.e.require).length>=2)break;
   eligible.push(q);
 }
 if(sector || (role==='scav' && map.land.entries && map.id==='checkpoint')){
   // Scavenger job s7 requires this exit. Fee exits are free for locals.
   const cut=distances.find(({e,d})=>e.id==='smuggler-cut'&&d>0);
   if(cut)selected.push(cut.e);
   // Small sectors can have too few distant exits. Prefer distance, then
   // relax that preference only for other connected destinations.
   const spare=distances.filter(q=>q.d>10&&!eligible.includes(q)).sort((a,b)=>b.d-a.d);
   for(const q of spare){
     if(eligible.length>=count+1&&eligible.filter(r=>!r.e.require).length>=2)break;
     eligible.push(q);
   }
 }
 function take(filter){
  let score=-1, best;
  for(const {e,d} of eligible){
    if(selected.includes(e)||!filter(e))continue;
    const separation=Math.min(span*.52,...selected.map(a=>Math.hypot(e.x-a.x,e.y-a.y)));
    const value=(separation+Math.min(d,span*.8)-Math.max(0,d-span*.87))*rng.range(1-jitter,1+jitter);
    if(value>score){best=e;score=value}
  }
  if(best)selected.push(best);
 }
 take(e=>!e.require);take(e=>!e.require);
 if(selected.length<count&&(count>3||rng.chance(.5)))take(e=>e.require?.fee);
 if(selected.length<count)take(e=>e.require?.after);
 for(let i=selected.length;i<count;i++)take(()=>true);
 if(selected.filter(e=>!e.require).length<2||selected.length<count)throw Error('Too few reachable exits for '+map.id);
 return selected;
}

// Keep the rotating crew and its normal appearance odds. Choose the ground
// afresh every raid and offset each guard onto a different connected tile.
export function forestPosts(map,posts,rng){
 const points=map.land?.hides;
 if(!points?.length)return posts;
 const home=rng.chance(.8)?rng.pick(points.slice(0,5).concat(points[6])):rng.pick([points[5],points[7],points[8]]);
 const nav=navFor(map),used=[];
 return posts.map((p,i)=>{
  let a=home;
  for(let j=0;i&&j<80;j++){
   const x=home.x+rng.int(-8,8),y=home.y+rng.int(-8,8);
   if(nav.main[indexOf(nav,x,y,0)]&&screenedPost(map,x,y)&&used.every(q=>Math.hypot(q.x-x,q.y-y)>2)){a={x,y,z:0};break}
  }
  used.push(a);
  return {...p,...a,forest:true};
 });
}
