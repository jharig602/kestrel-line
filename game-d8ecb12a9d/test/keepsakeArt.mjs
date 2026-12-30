import {bigFindModel} from '../client/render/bigFindModels.js';
import {STREAMERS,SHELF} from '../shared/items/streamers.js';
import {ITEMS} from '../shared/items/registry.js';
import {raster} from '../client/ui/armory.js';
import {hardware} from '../client/render/drops.js';
import assert from 'node:assert/strict';

const seen=new Set();
for(const [id] of STREAMERS.slice(SHELF)){
 const d=ITEMS[id],m=bigFindModel(id);
 assert.equal(m,bigFindModel(id));assert(d.modelled&&m.length>40,id);
 for(const f of m)assert(f.pts.every(p=>p.every(Number.isFinite))&&Number.isFinite(f.color),id);
 const g=hardware(d);g.computeBoundingBox();const b=g.boundingBox;
 const w=d.w===1&&d.h===2?80:128,h=d.w===2&&d.h===1?80:128;
 const r=raster(m,w,h,.16,.23,true),tiny=raster(m,18,18,.25,-.49,true);
 const key=Buffer.from(tiny).toString('base64');assert(!seen.has(key));seen.add(key);
 const count=tiny.filter((a,i)=>i%4===3&&a).length;
 console.log(id,m.length,g.index.count/3,count,b.min.y,b.max.y);
 assert(count>=31&&Math.abs(b.min.y-.015)<1e-5&&b.max.y<=.215001,id);
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),id);
 assert(r.some(v=>v),id);
}
assert.equal(seen.size,18);
