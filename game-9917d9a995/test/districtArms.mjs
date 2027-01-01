import assert from 'node:assert/strict';
import {districtProfiles} from '../client/render/districtArms.js';
import {fieldModel,finishes} from '../client/ui/fieldModels.js';
import {raster} from '../client/ui/armory.js';
import {ITEMS,itemsWhere,fitsPart} from '../shared/items/registry.js';
import {engraving} from '../client/render/engraving.js';
import {inspectionRings} from '../client/render/inspectionRings.js';

const weapons=Object.keys(districtProfiles);
assert.equal(weapons.length,13);
for(const id of weapons){
  const [tip,,,depth]=districtProfiles[id];
  assert(finishes[id] && ITEMS[id],id);
  const loose=fieldModel({id,looseMagazine:true});
  assert.equal(loose.length>0,depth>0,id);
  assert(loose.every(f=>f.mag));
  const live=fieldModel({id},false,true);
  assert.equal(Math.max(...live.flatMap(f=>f.pts.map(p=>p[0]))),tip,id);
  assert(live.some(f=>f.stroke),id);
  assert.equal(live.some(f=>f.lever),id==='rifle-saddler');
  assert(!fieldModel({id,magazine:null}).some(f=>f.mag));
  const faces=inspectionRings(fieldModel({id},false,false,true),false);
  for(const f of [...faces,...live]){
    assert(f.pts.length>=3&&f.pts.every(p=>p.every(Number.isFinite)),id);
    if(f.stamp)assert(engraving(f.stamp).every(g=>g?.length),id);
  }
  for(const [yaw,pitch] of [[.32,.26],[Math.PI-.32,.26],[.07,1.22]]){
    const image=raster(faces,360,145,yaw,pitch,true);
    assert(image.filter((v,i)=>i%4===3&&v).length>500,id);
  }
  if(id==='rifle-boulder'){
    // The removable carry handle is taller than a reflex sight.
    const top=fs=>Math.max(...fs.flatMap(f=>f.pts.map(p=>p[1])));
    assert(top(live)>50);
    const optics=itemsWhere(d=>d.slot==='optic'&&fitsPart(ITEMS[id],d));
    assert(optics.length);
    for(const optic of optics){
      const scoped=fieldModel({id,mods:{optic}},false,true);
      const rail=top(scoped.filter(f=>!f.part));
      const foot=Math.min(...scoped.filter(f=>f.part===optic.id).flatMap(f=>f.pts.map(p=>p[1])));
      // The 9-unit supply clamp straddles the rail. The factory shoe sits on top.
      assert.equal(rail,23,optic.id);
      assert(Math.abs(rail-foot-(optic.lineSupply?4.5:.4))<.01,optic.id);
    }
  }
  // Use an existing bench part to probe the socket, regardless of which
  // attachment IDs the gameplay package ultimately permits.
  const mounted=fieldModel({id,mods:{muzzle:{id:'mod-brake'}}},false,true);
  const muzzle=mounted.filter(f=>f.part==='mod-brake');
  assert(muzzle.length&&Math.min(...muzzle.flatMap(f=>f.pts.map(p=>p[0])))<=tip-1,id);
}
console.log('13 models, both sides, overhead, floor geometry, moving parts, loose magazines and muzzle sockets passed.');
