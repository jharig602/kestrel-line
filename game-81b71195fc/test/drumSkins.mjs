import assert from 'node:assert/strict';
import {itemsWhere} from '../shared/items/registry.js';
import {fieldModel,magazineModel} from '../client/ui/fieldModels.js';
import {appearance} from '../client/render/weaponMesh.js';
let n=0;
for(const d of itemsWhere(d=>d.drum&&d.gunId!=='carbine-line')){
  const item=appearance(d.gunId,[],'drum');
  assert.equal(item.magazine.id,d.id);
  for(const [floor,studio] of [[false,false],[false,true],[true,false],[true,true]]){
    const mag=fieldModel(item,false,floor,studio).filter(f=>f.mag);
    const shell=mag.filter(f=>f.material==='rolled'&&f.pts.length===(studio?32:16));
    assert.equal(shell.length,12,d.id);
    const pts=shell[0].pts;
    const bottom=Math.min(...pts.map(p=>p[1]));
    const top=Math.max(...pts.map(p=>p[1]));
    const left=Math.min(...pts.map(p=>p[0]));
    const right=Math.max(...pts.map(p=>p[0]));
    const cx=(left+right)*.5, cy=(top+bottom)*.5, r=(top-bottom)*.5;
    assert(top<=-15&&r>=30&&r<=43&&Math.abs(right-left-2*r)<1e-6,d.id);
    for(const {pts} of mag)for(const [x,y,z] of pts){
      assert(Number.isFinite(x+y+z));
      if(y<=cy)assert(Math.hypot(x-cx,y-cy)<=r+.00001,d.id+' protrusion');
    }
    if(floor&&studio){
      const loose=magazineModel(d);
      assert.equal(Math.min(...loose.flatMap(f=>f.pts.map(p=>p[1]))),bottom,d.id);
      assert(loose.every(f=>f.mag),d.id);
    }
    n++;
  }
}
assert.equal(n,124);
console.log(n,'drum silhouettes, 25 loose models and matching seated lower profiles verified');

