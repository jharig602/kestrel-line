import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {shed} from '../shared/world/maps/harbor.js';
import {Builder} from '../client/render/surface.js';
import {railDepth} from '../client/render/stockAlignment.js';
import {cargo,seatFreightStock,railOffsets,railPort,shedTurnout} from '../client/render/railPort.js';

const map=loadMap('freight');
const tracks=map.land.lines.filter(l=>l.kind==='rail').map(l=>l.points.map(([x,z])=>[x+.5,z+.5]));
const south=tracks.at(-1);
for(const x of shed.bays){
 const branch=shedTurnout(x,south),edges=railOffsets(branch);
 for(const [u,z] of branch.slice(0,2))assert(Math.abs(z-railDepth(south,u))<1e-6);
 for(const [u,,z] of edges[0]){
  const slope=railDepth(south,u+1)-railDepth(south,u);
  assert(Math.abs(Math.abs(z-railDepth(south,u))/Math.hypot(1,slope)-.82)<1e-6);
 }
 const i=branch.findIndex(([u,z])=>u===x&&z===102);
 for(const j of [i,i+1])for(const [u,,z] of edges[j]){
  assert(Math.abs(Math.abs(u-x)-.82)<1e-6);
  assert.equal(z,j===i?102:130);
 }
}
const models=map.fittings.filter(f=>['wagon','hopper','flat','tanker','loco'].includes(f.kind)&&!f.venue);
assert.equal(models.length,20);
for(const f of models){
 const original={...f},b=new Builder();
 cargo(b,f);
 const x=f.x+f.w/2,z=f.y+f.h/2,d=f.w*.42-.5;
 // Probe both bogie pivots through exactly the same transform as the mesh.
 if(f.w>f.h)for(const s of [-1,1]){b.p.push(x+s*d,0,z);b.n.push(0,1,0);}
 seatFreightStock(b,0,f,map);
 assert.deepEqual(f,original);
 assert(b.p.every(Number.isFinite)&&b.n.every(Number.isFinite));
 if(f.w>f.h)for(const i of [b.p.length-6,b.p.length-3]){
  assert(tracks.some(line=>Math.abs(railDepth(line,b.p[i])-b.p[i+2])<.001),f.kind);
 }
}
const b=new Builder();
railPort(b,map);
assert(b.p.every(Number.isFinite)&&b.n.every(Number.isFinite));
console.log('Through tracks, three turnouts, 20 rail vehicles, shunter and quayside');
