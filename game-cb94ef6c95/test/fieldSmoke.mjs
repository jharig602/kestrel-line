import assert from 'node:assert/strict';
import { visibleClouds,drawThrows } from '../client/ui/grenades.js';
import { GRENADES,cloudRadius,obscured } from '../shared/sim/throws.js';
const p={x:5,y:4,z:0,kind:'smoke',age:0,up:.12};
const me={x:0,y:4,z:0},target={x:10,y:4,z:0};
assert.equal(visibleClouds(null),null);
for(const t of [-1,0,.1,.75,3,10,11.6,12,14]){
  const items=[{...p,age:GRENADES.smoke.fuse+t},{...p,age:1.45,kind:'frag'}];
  const clouds=visibleClouds({items});
  const r=cloudRadius(t);
  assert.equal(clouds.length,Number(r>0));
  if(r>0)assert(Math.abs(r-clouds[0].radius)<1e-6);
  assert.equal(obscured(me,target,clouds),r>0);
  assert(!obscured({...me,z:1},{...target,z:1},clouds));
}
drawThrows(null,{me},{items:[{...p,z:1},{...p,age:15}]});
console.log('Smoke, expiry, elevation and interaction sight lines passed.');
