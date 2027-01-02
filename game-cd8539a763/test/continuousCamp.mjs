import assert from 'node:assert/strict';
import {spawn,stops,rangeSpot,onMat,walkable,moveCamp,lineX,lineY,targetPoint} from '../shared/camp.js';
import {routeTo,follow} from '../client/ui/campPath.js';
import {stations} from '../client/render/shelterKit.js';
import {newProfile} from '../server/profiles.js';
import {practice,rangeGuns} from '../shared/sim/practice.js';

const travel=(p,stop)=>{
  const route=routeTo(p,...stop);
  let n=0;
  while(route.length){
    assert(++n<1800,'stalled route to '+stop);
    assert(follow(p,route,[.023,.155,.31,.58][n%4]),'blocked on the way to '+stop);
    assert(walkable(p.x,p.y));
  }
  assert(Math.hypot(p.x-stop[0],p.y-stop[1])<.14,stop.join('/'));
};
for(let i=0;i<6;i++){
  const p=spawn(i+1);
  travel(p,rangeSpot(i));
  assert(onMat(p.x,p.y));
  moveCamp(p,4,0);
  assert(p.x<lineX+1,'cannot cross the firing line');
  const home=spawn(i+1);travel(p,[home.x,home.y]);
  for(const point of Object.values(stops))travel(p,point);
}
const outside=spawn(1);
for(const point of [[0,11],[-15,11],[-15,-16],[-6.8,-16],rangeSpot(0)])travel(outside,point);
assert.equal(new Set(Array.from({length:6},(_,i)=>rangeSpot(i).join('/'))).size,6);
for(const level of [0,1,2,3,4,5]){
  const p=newProfile('Camp');p.stations.range=level;
  const sim=practice(p,rangeGuns(p).guns[0],level?'Steel':'Paper',11);
  const points=[],noop=()=>{};
  stations({box:noop,tube:noop,bar:noop,lit:noop,shine:noop,
    round:(x,y,z,r)=>{if(r===.35)points.push([x,y,z]);}}, {...p.stations,grounds:true});
  for(const t of sim.targets){
    const [x,z]=targetPoint(t.distance,t.base-sim.actor.y);
    assert(points.some(([u,y,v])=>Math.abs(u-x)<.001&&Math.abs(z-v)<.001&&y>0),'missing '+t.distance+' m target');
    assert.equal(x-lineX,t.distance);
    assert(!walkable(x,z)&&!onMat(x,lineY));
  }
}
console.log('Six starts, all stations, both approaches, return walks and physical target alignment at levels 0–5 passed.');

// Reproduce manual steering through the west hall, then go straight through
// both doorways and the new gate, without any pathfinding corrections.
for(const aisle of [-7,-6.8,-6.55]){
  const walker=spawn(1);
  for(const [x,y] of [[0,3.72],[aisle,3.72],[aisle,-2],[aisle,-8],[aisle,lineY],[lineX,lineY],
      [aisle,lineY],[aisle,-8],[-8.8,-8],stops.tub,[-8.8,-8],[aisle,-8],[aisle,3.72],[0,3.72],[0,5.25]]){
    moveCamp(walker,x-walker.x,y-walker.y);
    assert(Math.hypot(walker.x-x,walker.y-y)<.001,'obstruction at '+[x,y]);
  }
}
assert(!walkable(-8.8,-14.1),'privacy fence remains solid');
assert(!walkable(-5.84,-12),'side rail remains solid');
