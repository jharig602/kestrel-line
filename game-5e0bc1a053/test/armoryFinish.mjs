import assert from 'node:assert/strict';
import {frontierProfiles} from '../client/render/frontierKit.js';
import {legend} from '../client/render/metalwork.js';
import {appearance} from '../client/render/weaponMesh.js';
import {fieldModel,finishes} from '../client/ui/fieldModels.js';
import {raster} from '../client/ui/armory.js';

// Measure the visible transfer from each engraving in the actual inspection
// raster. A stamped face behind the receiver must not satisfy this check.
for(const id of ['smg-wasp',...Object.keys(frontierProfiles)]){
  const item=appearance(id);
  const live=fieldModel(item,false,true);
  const body=fieldModel(item,false,false,true);
  const silhouette=live.flatMap(f=>f.pts.map(p=>p[0]));
  assert.equal(Math.min(...silhouette),0,id);
  assert.equal(Math.max(...silhouette),finishes[id][0],id);
  assert(live.length<1500,id+' held model');
  assert(body.length>live.length,id+' inspection details missing');
  const finishesUsed=new Set(body.filter(f=>!f.mag&&f.material).map(f=>f.material));
  for(const key of ['rubber','satin','check'])assert(finishesUsed.has(key),id+' '+key);
  const marks=body.filter(f=>f.stamp);
  assert.deepEqual(new Set(marks.map(f=>f.stamp.side)),new Set([1,-1]),id);
  const expected=legend(id.split('-')[1]);
  for(const f of marks)assert.deepEqual(f.stamp.letters,expected,id);
  const unmarked=body.map(f=>f.stamp?{...f,stamp:null}:f);
  const visible=[];
  for(const yaw of [.38,Math.PI-.38]){
    const show=faces=>raster(faces,720,280,yaw,.32,true);
    const a=show(body), b=show(unmarked);
    let hits=0;
    for(let i=0;i<a.length;i+=4)if(a[i]-b[i]>30)hits++;
    assert(hits>=30,id+' name obscured at '+yaw+' ('+hits+')');
    visible.push(hits);
  }
  console.log(id,'held faces',live.length,'inspection faces',body.length,'visible name pixels',...visible);
}
