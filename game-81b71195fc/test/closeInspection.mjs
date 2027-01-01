import assert from 'node:assert/strict';
import {itemsWhere,makeItem} from '../shared/items/registry.js';
import {partModel,fieldModel} from '../client/ui/fieldModels.js';
import {raster} from '../client/ui/armory.js';
import {inspectionRings} from '../client/render/inspectionRings.js';
import {engraving} from '../client/render/engraving.js';
import {shape} from '../client/render/people.js';

const parts=itemsWhere(d=>d.type==='mod'),weapons=itemsWhere(d=>d.type==='weapon');
let curved=0,letters=0;
for(const item of [...parts,...weapons]){
  const part=item.type==='mod',id=item.id;
  const raw=part?partModel(id,true):fieldModel(makeItem(id),false,false,true);
  const count=raw.length,faces=inspectionRings(raw,part);
  assert(faces.length>=count&&raw.length===count,id);
  if(faces.length>count)curved++;
  for(const f of faces){
    assert(f.pts.length>=3&&f.pts.every(p=>p.every(Number.isFinite)),id);
    if(f.stamp){
      for(const glyph of engraving(f.stamp)){
        assert(glyph?.length,id+' missing glyph');
        letters++;
      }
    }
  }
  for(const yaw of [.53,Math.PI-.53]){
    const pixels=raster(faces,256,124,yaw,.31,true);
    let visible=0,bright=0;
    for(let i=0;i<pixels.length;i+=4){
      if(pixels[i+3])visible++;
      if(pixels[i]>35)bright++;
    }
    assert(visible>150 && bright>50,id+' blank inspection');
  }
}
assert(curved>30 && letters>100);
const looks=[
 ['#73755b','#42494b','coat-issue','legs-issue','feet-issue'],
 ['#394344','#39352f','coat-parka','legs-cargo','feet-mountain'],
 ['#374553','#242d28','coat-smock','legs-freight','feet-felt']
];
for(const wear of looks){
  const look=[1,'player','rifle-drift',null,'rig-sorter',null,null,0,[],3,wear];
  const live=shape(look,true).arrays;
  const still=shape(look,true,true).arrays;
  assert(still.position.length>live.position.length);
  assert(still.position.every(Number.isFinite)&&still.normal.every(Number.isFinite));
  assert(still.index.every(i=>i<still.position.length/3));
  assert.equal(still.skinWeight.length,4*still.position.length/3);
  assert.deepEqual(shape(look,true).arrays.position,live.position);
}
console.log(weapons.length,'weapons and',parts.length,'attachments from both sides,',curved,'refined meshes,',letters,'engraved characters and 3 fitted wardrobes.');
