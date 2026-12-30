import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {structures} from '../client/render/works.js';
import {boards} from '../client/render/districtDetails.js';
import {millSeat} from '../client/render/millLandings.js';
import {THREE} from '../client/render/surface.js';
const m=loadMap('mill'),floor=m.floors[0],spans=m.land.spans;
const seats=spans.flatMap(span=>[-1,1].map(side=>millSeat(spans,span,side)));
assert.equal(seats.filter(s=>s.shared&&!s.duplicate&&s.x===72).length,1);
assert.equal(seats.filter(s=>s.duplicate).length,1);
assert(boards.mill.some(s=>s[0].includes('DEPARTURES')));
const b=structures(m);
for(const a of [b.p,b.c,b.n,b.uv])assert(a.every(Number.isFinite));
const mesh=new THREE.Mesh(b.build(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
const height=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,10,z),new THREE.Vector3(0,-1,0))
 .intersectObject(mesh)[0]?.point.y;
for(const x of [70.58,73.42])assert(height(x,114.5)<.08);
assert(height(72,114.5)>4);
for(const [x,z] of [[75.5,9.7],[75.5,13.5],[75.5,16.14],[76.51,16.14],[75.5,17.5],[139.8,105.2],
 [139.8,110.7],[139.8,118.7],[139.8,124.8],[145.5,125.5],[153,125.5],[153,124.5]]){
 assert.equal(floor.walls.cells[Math.floor(z)*floor.w+Math.floor(x)],0,[x,z]);
 const y=height(x,z);
 assert(y>0&&y<.17,[x,z,y]);
}
assert(height(38,75.5)>.07);
console.log('Shared centre pier, Upper Lock turn, loading apron and Ferry Post route');
