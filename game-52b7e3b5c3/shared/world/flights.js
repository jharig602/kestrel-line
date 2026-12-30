// One survey for collision, AI, wire position reconstruction and geometry.
// Floor IDs are storage indices. The basement always sits below ground.
import {DECK,stairsOf} from '../sim/deck.js';
import {MAT} from '../sim/materials.js';
import {fixtures} from './controls.js';

export const RISE=2.25, COUNT=12, RUN=3, GOING=RUN/COUNT, STEP=RISE/COUNT;
const cache=new WeakMap();
const directions=[[1,0],[-1,0],[0,-1],[0,1]];
export function flights(map){
  map=map.baseMap||map;
  if(cache.has(map))return cache.get(map);
  const {w,floors=[]}=map;
  const list=[],cells=floors.map(()=>new Map()),reserved=floors.map(()=>new Set());
  const result={list,cells};
  if(!map.land?.entries||!floors.some(f=>f.deck?.includes(DECK.STAIR_UP))){cache.set(map,result);return result;}
  if(map.zones && map.containers && map.posts){
    for(const d of fixtures(map).doors)for(const i of d.gap)reserved[d.z].add(i);
    for(const p of [...map.posts,...map.spawns,...map.extracts])
      reserved[p.z||0].add(Math.floor(p.y)*w+Math.floor(p.x));
  }
  const clear=(z,i)=>floors[z].deck[i]===DECK.SOLID && floors[z].walls.cells[i]===MAT.OPEN && !reserved[z].has(i);
  const todo=[];
  for(const [lo,f] of floors.entries())for(const p of stairsOf(f)){
    if(p.dir!==1)continue;
    const hi=f.basement||lo===map.basement?0:lo+1;
    const i=Math.floor(p.y)*w+Math.floor(p.x);
    if(floors[hi]?.deck[i]!==DECK.STAIR_DOWN)throw Error('Unpaired flight '+map.id+' '+i);
    const choices=[];
    const pair=map.land.returnRuns?.[lo+":"+i];
    for(const shift of [0,1,-1])for(const [dx,dy] of directions){
      if(pair&&(shift||dx!==pair.dx||dy!==pair.dy))continue;
      if(map.id==='freight'&&i%w===143&&Math.floor(i/w)<73&&dy!==1)continue;
      const stride=dx+w*dy,side=dx*w-dy,mid=i+shift*stride;
      let cost=Math.abs(shift)*2;
      for(const z of [lo,hi]){
        for(const j of [-1,0,1,z===lo?-2:2]){
          const k=mid+j*stride;
          if(k!==i&&!clear(z,k))cost=Infinity;
          for(const b of [k+side,k-side]){
            if(floors[z].walls.cells[b]===MAT.LOW)cost+=4;
            if(reserved[z].has(b))cost+=6;
          }
        }
      }
      if(Number.isFinite(cost))choices.push({lo,hi,dx,dy,mid,stride,cost,x:mid%w+.5,y:Math.floor(mid/w)+.5});
    }
    todo.push({choices:choices.sort((a,b)=>a.cost-b.cost),i,lo});
  }
  // A run against a wall can trap a tile or seal a locker. Rank by
  // connectivity among neighbours, including already fitted flights.
  function penalty(q){
    let score=q.cost;
    for(const z of [q.lo,q.hi]){
      const grid=floors[z].walls.cells, skip=cells[z];
      const neighbours=new Set(), seen=new Set(), loot=new Set();
      const dirs=[1,-1,w,-w];
      const open=k=>grid[k]===MAT.OPEN&&!skip.has(k)&&k!==q.mid&&Math.abs(k-q.mid)!==Math.abs(q.stride);
      for(const j of [-1,0,1])for(const d of dirs){
        const k=q.mid+j*q.stride+d;
        if(open(k))neighbours.add(k);
        if(grid[k]===MAT.LOW)loot.add(k);
      }
      for(const k of loot)if(!dirs.some(d=>open(k+d)))score+=500;
      const queue=[q.mid+(z===q.lo?-2:2)*q.stride];
      seen.add(queue[0]);
      for(let i=0;i<queue.length;i++)for(const d of dirs){
        const k=queue[i]+d;
        if(open(k)&&!seen.has(k)&&Math.abs(k%w-q.mid%w)<=8&&Math.abs(k-q.mid)<9*w){seen.add(k);queue.push(k)}
      }
      for(const k of neighbours)if(!seen.has(k))score+=100;
    }
    return score;
  }
  // Fit tight quarters first. Never reuse another stair's landing.
  for(const {choices,i,lo} of todo.sort((a,b)=>a.choices.length-b.choices.length)){
    const candidates=choices.filter(q=>[q.lo,q.hi].every(z=>[-1,0,1,z===q.lo?-2:2].every(j=>!reserved[z].has(q.mid+j*q.stride))));
    for(const q of candidates)q.score=penalty(q);
    const f=candidates.sort((a,b)=>a.score-b.score)[0];
    if(!f)throw Error('No clear stair run '+map.id+' '+lo+' '+i%w+','+Math.floor(i/w)+' choices '+choices.length);
    list.push(f);
    for(const z of [f.lo,f.hi]){
      for(const j of [-1,0,1]){
        const k=f.mid+j*f.stride;
        cells[z].set(k,f);reserved[z].add(k);
      }
      reserved[z].add(f.mid+(z===f.lo?-2:2)*f.stride);
    }
  }
  cache.set(map,result);
  return result;
}

export function landing(f,z){
  const s=z===f.lo?-2:2;
  return {x:f.x+f.dx*s,y:f.y+f.dy*s,z};
}
export function flightAt(map,x,y,z){
  return flights(map).cells[z]?.get(Math.floor(y)*map.w+Math.floor(x));
}
export const along=(f,x,y)=>(x-f.x)*f.dx+(y-f.y)*f.dy;
export const across=(f,x,y)=>(y-f.y)*f.dx-(x-f.x)*f.dy;
export function treadAt(f,x,y){
  return Math.max(0,Math.min(COUNT,(along(f,x,y)+RUN/2)/GOING));
}
// A riser lifts the hips, then the foot settles onto the flat of the tread.
// Ease through each transfer of weight without averaging the entire climb.
export function heightAt(t){
  const step=Math.floor(t), phase=t-step;
  return (step+phase*phase*(3-2*phase))*STEP;
}
export function stairPose(map,a){
  const f=flightAt(map,a.x,a.y,a.z);
  if(!f)return null;
  const t=treadAt(f,a.x,a.y), height=heightAt(t);
  return {t,height,dx:f.dx,dy:f.dy,offset:height-(a.z===f.hi?RISE:0)};
}
