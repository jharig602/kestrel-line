import assert from 'node:assert/strict';
import {itemsWhere,makeItem} from '../shared/items/registry.js';
import {series,sideSeries} from '../client/render/series.js';
import {fieldModel,finishes} from '../client/ui/fieldModels.js';
import {raster} from '../client/ui/armory.js';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {Builder} from '../client/render/surface.js';
import {landmarkDetail} from '../client/render/landmarksDetail.js';

const guns=itemsWhere(d=>d.type==='weapon');
const styles={...series,...sideSeries};
assert.deepEqual(Object.keys(styles).sort(),guns.map(d=>d.id.split('-')[1]).sort());
const silhouettes=new Set();
for(const d of guns){
  const stock=makeItem(d.id);
  const faces=fieldModel(stock);
  for(const f of faces){
    assert(f.pts.every(p=>p.every(Number.isFinite)),d.id);
    assert(f.pts.every(([x])=>x>=-12&&x<=finishes[d.id][0]+4),d.id);
  }
  // Ignore paint and markings. Two otherwise identical silhouettes should fail.
  const pixels=raster(faces,256,128,0,0);
  const mask=Buffer.from(pixels.filter((_,i)=>i%4===3)).toString('base64');
  assert(!silhouettes.has(mask),d.id);
  silhouettes.add(mask);
}
for(const id of mapIds()){
  const b=new Builder();
  landmarkDetail(b,loadMap(id));
  // The mill wheel carries its own buckets and pins since art pass 14.
  if(id==='mill'||id==='garrison'||id==='tram'||id==='mall'){ // Hawksgate's are in garrisonLandmarks.js, the depot's in tramDepot.js
assert(!b.p.length);continue;}
  assert(b.p.length>0&&b.p.length===b.n.length&&b.c.every(Number.isFinite),id);
  assert(b.p.every(Number.isFinite)&&b.i.every(i=>i>=0&&i<b.p.length/3),id);
}
console.log(silhouettes.size,'unique factory silhouettes and',mapIds().length,'landmark assemblies verified');
