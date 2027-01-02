import assert from 'node:assert/strict';
import {openingLoads} from '../tools/openingLoads.mjs';
import {usageOrder} from '../tools/usageOrder.mjs';
import {ITEMS} from '../shared/items/registry.js';
import {plantSnapshot} from '../tools/plantSnapshot.mjs';

assert.throws(()=>openingLoads(0));
const sample=openingLoads(1);
assert.deepEqual(Object.keys(sample.items).sort(),Object.keys(ITEMS).sort());
assert.deepEqual(sample.maps,Object.keys(plantSnapshot));
assert.ok(sample.actors.contractor>0 && sample.actors.scav>0);
for(const kind of ['ground','worn','pack','installed','box']){
  assert.ok(Object.values(sample.items).some(v=>v[kind]>0),kind);
}
const row=(n,id,batch,asset,count=1)=>[n,id,batch,asset,'','','','','','',count,'placement'];
const q=[[],row(4,'road','Route','road',23),row(3,'roof','Roof','roof'),row(1,'pickup/helm-signals/drops','Pickup','Signals Helmet'),row(2,'pickup/carbine-marker/weaponmesh','Pickup','Marker'),row(5,'gate','Route','gate',23),row(6,'fir','Vegetation and rock','fir'),row(7,'mat','Material','unknown')];
const result=usageOrder(q,[],sample).slice(1);
assert.deepEqual(result.map(r=>r[9]),[1,2,3,6,4,5,7]);
assert.equal(result.at(-1)[1],'0.000000');
assert.equal(Number(result[0][1]),Number((Object.values(sample.items['helm-signals']).reduce((a,b)=>a+b)/sample.maps.length).toFixed(6)));
assert.equal(Number(result[3][1]),Number((Object.values(plantSnapshot).reduce((n,x)=>n+(x.fir||0),0)/sample.maps.length).toFixed(6)));
console.log('Opening loads, worn gear, installed equipment, vegetation, ties and zero-count rows checked.');
