import {walkable,moveCamp} from '../../shared/camp.js';

// Only point-and-walk needs a grid. Build it once, on the first tap.
const size=201, scale=8, origin=100+112*size;
const x=i=>(i%size-100)/scale, y=i=>(Math.floor(i/size)-112)/scale;
let grid;
export function routeTo(p,tx,ty){
  grid??=Uint8Array.from({length:size*size},(_,i)=>+walkable(x(i),y(i)));
  // After steering by hand the nearest grid cell might be inside a wall.
  // Join the graph with a short legal step before following its long edges.
  const center=origin+Math.round(p.x*scale)+Math.round(p.y*scale)*size;
  let start=-1,nearest=Infinity;
  for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){
    const i=center+v*size+u;
    if(!grid[i])continue;
    const dx=x(i)-p.x,dy=y(i)-p.y,d=Math.hypot(dx,dy);
    if(d>=nearest)continue;
    const q={x:p.x,y:p.y};
    moveCamp(q,dx,dy);
    if(Math.hypot(q.x-x(i),q.y-y(i))<.0001){start=i;nearest=d;}
  }
  if(start<0)return [];
  const prev=new Int32Array(grid.length),open=new Int32Array(grid.length);
  let head=0,tail=1,goal=start,best=Infinity;
  prev[start]=-1;open[0]=start;
  while(head<tail){
    const i=open[head++],d=(x(i)-tx)**2+(y(i)-ty)**2;
    if(d<best){goal=i;best=d;if(d<=.008)break;}
    for(const step of [1,-1,size,-size,size+1,size-1,-size+1,-size-1]){
      const j=i+step;
      if(!grid[j]||prev[j])continue;
      if(Math.abs(step)>1&&Math.abs(step)!==size){
        const v=Math.sign(step)*size;
        if(!grid[i+v]||!grid[j-v])continue;
      }
      prev[j]=i;open[tail++]=j;
    }
  }
  const path=[];
  let direction=0;
  for(let i=goal;i!==start;i=prev[i]){
    if(prev[i]-i!==direction)path.push({x:x(i),y:y(i)});
    direction=prev[i]-i;
  }
  if(nearest>.0001)path.push({x:x(start),y:y(start)});
  return path.reverse();
}

/** Walk `budget` metres along `route`, dropping the corners passed. False if something is in the way. */
export function follow(p,route,budget){
  while(route.length){
    const q=route[0],d=Math.hypot(q.x-p.x,q.y-p.y);
    // Short of this corner: that is the whole step. Never take the budget down to
    // nothing by subtraction: rounding can leave a crumb for ever, and the page hangs.
    if(d>budget){
      moveCamp(p,(q.x-p.x)*budget/d,(q.y-p.y)*budget/d);
      return true;
    }
    moveCamp(p,q.x-p.x,q.y-p.y);
    if(Math.hypot(q.x-p.x,q.y-p.y)>.0001)return false;
    route.shift();budget-=d;
  }
  return true;
}
