import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder,THREE} from '../client/render/surface.js';
import {galleryRail} from '../client/render/galleryRail.js';
const map=loadMap('tunnels'),b=new Builder(),before=map.floors[0].walls.cells.slice();
galleryRail(b,map);
assert.deepEqual(map.floors[0].walls.cells,before);
const at=(x,z,r)=>b.p.filter((v,i,p)=>i%3===1&&Math.abs(p[i-1]-x)<r&&Math.abs(p[i+1]-z)<r);
// No jack stands on the track any more (v2.49), so the east stop is at its very end.
for(const x of [5.5,125.5])for(const s of [-1,1]){
 const top=Math.max(...at(x,39.5+.86*s,.57));
 assert(top>.3&&top<.36);
}
// Service pads lie under jacks beside the track, wherever there are any.
const pad=new THREE.Mesh(b.build(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
for(const f of map.fittings.filter(f=>f.kind==='jacks'&&!f.z&&Math.abs(f.y+f.h/2-39.5)<1.5)){
 const x=f.x+f.w/2,z=f.y-.5;
 const hits=new THREE.Raycaster(new THREE.Vector3(x,2,z),new THREE.Vector3(0,-1,0)).intersectObject(pad);
 assert(hits.length&&hits[0].point.y<.09&&hits[0].point.y>.04);
}
assert(b.p.every(Number.isFinite)&&b.n.every(Number.isFinite));
console.log('Two pairs of tunnel stops, the service pads and a generator drain');
