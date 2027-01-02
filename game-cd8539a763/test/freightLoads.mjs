import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder} from '../client/render/surface.js';
import {cargo} from '../client/render/railPort.js';
import {industrial} from '../client/render/construction.js';
import {refit,furniture} from '../client/render/specimen.js';
import {hardware} from '../client/render/drops.js';
import {ITEMS} from '../shared/items/registry.js';

const limits={flat:7000,hopper:6800,loco:7900,tanker:7500,wheels:4000};
const counts=new Map();
for(const f of loadMap('freight').fittings){
 if(f.venue||f.motor||f.roadside||!Object.hasOwn(limits,f.kind))continue;
 const b=new Builder();
 b.profile=furniture[f.kind];
 cargo(b,f);
 industrial(b,0,f.kind);
 refit(b,0,b.profile);
 const g=b.build();
 g.computeBoundingBox();
 const {min,max}=g.boundingBox;
 assert(min.x>=f.x&&min.z>=f.y&&max.x<=f.x+f.w&&max.z<=f.y+f.h,f.kind);
 assert(min.y>=-.001&&min.y<.05&&max.y>1.2,[f.kind,min.y,max.y]);
 assert(g.index.count/3<=limits[f.kind],[f.kind,g.index.count/3]);
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),f.kind);
 counts.set(f.kind,(counts.get(f.kind)||0)+1);
}
assert.equal(counts.size,5);
assert.equal([...counts.values()].reduce((a,b)=>a+b,0),19);
console.log(Object.fromEntries(counts));

for(const id of ['d-moth-strike','d-badger-strike','pass-checkpoint-courtyard-apartments']){
 const g=hardware(ITEMS[id]);
 g.computeBoundingBox();
 const {min,max}=g.boundingBox;
 assert(Math.abs(min.y-.015)<1e-5,id);
 assert(min.x<0&&max.x>0&&min.z<0&&max.z>0,id);
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),id);
 if(id.endsWith('-strike')){
  const scout=hardware(ITEMS[id.slice(0,-7)]);
  assert.notDeepEqual(g.attributes.color.array,scout.attributes.color.array,id);
 }
}
