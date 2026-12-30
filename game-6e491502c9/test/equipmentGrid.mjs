import assert from 'node:assert/strict';
import { EQUIP_SLOTS } from '../shared/items/inventory.js';
import { equipmentGrid, SLOT_NAME } from '../client/ui/equipmentGrid.js';

// No renderer required. A missing item must reserve the same slot, and
// read-only inspection cards must never become inventory drop targets.
const make = tag=>({
  nodeType:1, tag, style:{}, dataset:{}, children:[],
  append(...children){ this.children.push(...children); },
  setAttribute(k,v){ this[k]=v; }
});
globalThis.document={createElement:make,createTextNode:s=>String(s)};
const expected=[
  ['primary','secondary','sidearm'], ['helmet','body','backpack'],
  ['ears','eyes','face'], ['hands','feet']
];
const names=expected.flat();
assert.deepEqual([...names].sort(),[...EQUIP_SLOTS].sort());
assert.deepEqual(Object.keys(SLOT_NAME),names);
for(const present of [[], ['backpack','secondary','eyes'], names]){
  const grid=equipmentGrid('example',(slot,label)=>{
    assert.equal(label,SLOT_NAME[slot]);
    return present.includes(slot) ? make('button') : null;
  });
  assert.deepEqual(grid.children.map(el=>el.dataset.gear),names);
  for(const cell of grid.children){
    const slot=cell.dataset.gear, y=expected.findIndex(row=>row.includes(slot));
    const x=expected[y].indexOf(slot), span=6/expected[y].length;
    assert.equal(cell.style.gridArea,(y+1)+' / '+(1+x*span)+' / span 1 / span '+span);
    assert.equal(cell.dataset.slot,undefined);
    assert.equal(cell.tag,present.includes(slot)?'button':'div');
  }
}
console.log('Equipment layout passed for empty, partial and full kits.');
