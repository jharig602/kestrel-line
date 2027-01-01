import assert from 'node:assert/strict';
import {ITEMS} from '../shared/items/registry.js';
import {droppedItem,hardware,releaseDrops} from '../client/render/drops.js';
import {THREE} from '../client/render/surface.js';
const ids='cash med-bandage l-water med-tourniquet med-tin med-splint 545-standard l-saline l-watch l-rusks 12g-buck l-seal med-kick 9mm-ball wallet l-soap l-matches l-mittens 762-standard l-fuse l-battery l-wires l-clean l-tape l-screws l-hose l-pliers med-pills l-tin l-antibiotic l-powder med-field l-flask l-cocoa med-dressings med-mend med-pouch l-wrench l-drill l-repairkit l-circuit l-motor g-smoke g-frag 20g-buck 12g-slug usd eur l-chain l-whistle l-icon keyring l-radio l-meter l-valve g-flash 57-ball l-micro'.split(' ');
assert.equal(new Set(ids).size,58);
const lamp={value:null};
let count=0;
for(const id of ids){
 const d=ITEMS[id];assert(d,id);
 const m=droppedItem(d,lamp,.4),n=droppedItem(d,lamp,.1);
 assert.equal(m.geometry,n.geometry);
 assert.notEqual(m.material,n.material);
 assert(!m.material.map && m.castShadow && m.receiveShadow);
 const g=m.geometry;
 g.computeBoundingBox();
 const span=g.boundingBox.getSize(new THREE.Vector3());
 assert(Math.abs(g.boundingBox.min.y-.015)<.0001,id);
 assert(Math.max(span.x,span.z)<=.52 && Math.max(span.x,span.z)>=.255 && span.y>.003 && span.y<.26,id);
 for(const {array} of Object.values(g.attributes))assert(array.every(Number.isFinite),id);
 assert(g.index.count/3<=(id.startsWith('g-')?2600:1300),id);
 count+=g.index.count/3;
 m.material.dispose();n.material.dispose();
}
releaseDrops();
console.log(ids.length,'floor miniatures,',count,'triangles total');
