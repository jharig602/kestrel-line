import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder,THREE} from '../client/render/surface.js';
import {galleryDeck,galleryRails,gallerySectors,turbineApron} from '../client/render/gallery.js';
const m=loadMap('tunnels'),b=new Builder(),floor=m.floors[1];
galleryDeck(b,floor);galleryRails(b);
const mesh=new THREE.Mesh(b.build(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
const hits=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,3,z),new THREE.Vector3(0,-1,0)).intersectObject(mesh);
assert.equal(new Set(gallerySectors.map(s=>s.colour)).size,4);
for(const {x,z} of gallerySectors){
 const h=hits(x,z);assert(h[0].point.y>.03&&h[0].point.y<.06);
 assert.equal(floor.walls.cells[Math.floor(z)*floor.w+Math.floor(x)],0);
}
for(const s of [-1,1])for(const t of [-1,1]){
 assert.equal(hits(158.5+s*7,42.5+t*7).length,0);
 for(const dz of [-1.4,-.5,0,.5,1.4])assert.equal(hits(158.5+s*18+.39*t,42.5+dz).length,0);
}
assert(hits(138.42,39.85)[0].point.y>1.3);
const offsets=[],labels=[];let depth=0;
const ctx=new Proxy({
 save(){depth++;},restore(){depth--;},
 translate(x,z){offsets.push([x,z]);},
 fillText(text){labels.push(text);}
},{get:(o,k)=>o[k]??(()=>{})});
turbineApron(ctx);
assert.equal(depth,0);assert.deepEqual(offsets.at(-1),[5,-8]);assert.deepEqual(labels,['LIFT']);
console.log('Four rotor sectors, two open stairs, four open wells and a lifting bay below the trolley');
