import { ITEMS, itemDef } from '../shared/items/registry.js';
import assert from 'node:assert/strict';
import { EQUIP_SLOTS } from '../shared/items/inventory.js';
import { equipmentGrid, scaleEquippedArt, SLOT_NAME } from '../client/ui/equipmentGrid.js';

// No renderer required. A missing item must reserve the same slot, and
// read-only inspection cards must never become inventory drop targets.
const make = tag=>({
  nodeType:1, tag, style:{}, dataset:{}, children:[],
  append(...children){ this.children.push(...children); },
  setAttribute(k,v){ this[k]=v; }
});
globalThis.document={createElement:make,createTextNode:s=>String(s)};
const names=['ears','helmet','eyes','primary','face','secondary','hands','body','backpack','sidearm','feet'];
assert.deepEqual([...names].sort(),[...EQUIP_SLOTS].sort());
assert.deepEqual(Object.keys(SLOT_NAME),names);
for(const present of [[], ['backpack','secondary','eyes'], names]){
  const grid=equipmentGrid('example',(slot,label)=>{
    assert.equal(label,SLOT_NAME[slot]);
    return present.includes(slot) ? make('button') : null;
  });
  assert.deepEqual(grid.children.map(el=>el.dataset.gear),names);
  const rows=grid.style.gridTemplateAreas.match(/"[^"]+"/g).map(r=>r.slice(1,-1).trim().split(/\s+/));
  assert.deepEqual(rows.map(r=>r[1]),['helmet','face','body','feet']);
  assert.deepEqual(rows.flat(),[...names,'backpack']);
  for(const cell of grid.children){
    const slot=cell.dataset.gear;
    assert.equal(cell.style.gridArea,slot);
    assert.equal(cell.dataset.slot,undefined);
    assert.equal(cell.tag,present.includes(slot)?'button':'div');
  }
}

for(const def of Object.values(ITEMS)){
  const img=make('img');
  assert.equal(scaleEquippedArt(img,def),img);
  assert.equal(!!img.dataset.size,!!def.sidearm);
}
assert.equal(scaleEquippedArt(make('img'),itemDef('pistol-mk3')).dataset.size,'handgun');
assert.equal(scaleEquippedArt(make('img'),itemDef('shotgun-twin')).dataset.size,'large-sidearm');
console.log('Equipment layout and sidearm sizing passed for empty, partial and full kits.');
