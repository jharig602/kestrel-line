import assert from 'node:assert/strict';
import { routeTo,follow } from '../client/ui/campPath.js';
import { stops,walkable } from '../shared/camp.js';
let walks=0;
for(const [x,y] of Object.values(stops))for(const [tx,ty] of Object.values(stops)){
  const p={x,y},route=routeTo(p,tx,ty);
  for(let i=0;route.length&&i<3000;i++){
    assert(follow(p,route,2.95/[60,30,144,24][i%4]));
    assert(walkable(p.x,p.y));
  }
  assert(!route.length && Math.hypot(p.x-tx,p.y-ty)<.1);
  walks++;
}
const q=[{x:0,y:5}];
assert(follow({x:-4,y:5},q,Number.MIN_VALUE));
assert.equal(q.length,1);
console.log(walks+' frame-by-frame station routes and subnormal budget passed');
