import { itemDef } from './registry.js';
import { addToGrid, allowedIn, makeInvGrid } from './inventory.js';

// Earlier boxes get first refusal when their filters overlap. Several copies
// of a case stay in their current order. Existing contents are never unpacked.
const priority=['case-guest','case-rounds','case-med','case-value','case-guns','case-junk','case-trunk'];
function biggest(a,b) {
  const x=itemDef(a.item.id), y=itemDef(b.item.id);
  return y.w*y.h-x.w*x.h || x.type.localeCompare(y.type) || x.id.localeCompare(y.id);
}
export function tidy(p) {
  const stash=structuredClone(p.stash);
  const boxes=stash.items.map(e=>e.item).filter(it=>itemDef(it.id).type==='case')
    .sort((a,b)=>priority.indexOf(a.id)-priority.indexOf(b.id));
  const left=[];
  for(const entry of [...stash.items].sort(biggest)) {
    const it=entry.item;
    if(!['case','backpack'].includes(itemDef(it.id).type)) {
      for(const box of boxes) {
        if(!allowedIn('pack:'+box.uid,it,box)) continue;
        const grid=box.pack ||= makeInvGrid(...itemDef(box.id).grid);
        // addToGrid can top up a stack and still fail. In that case only
        // the remainder proceeds to the next case or back to its old cell.
        if(addToGrid(grid,it)) { entry.filed=true; break; }
      }
    }
    if(!entry.filed) left.push(entry);
  }
  // If a tightly packed stash cannot be compacted, keep the surviving items
  // in their original cells. Never discard a successful transfer to a case.
  const compact=makeInvGrid(stash.w,stash.h);
  const fits=left.every(e=>addToGrid(compact,{...e.item}));
  stash.items=fits ? compact.items : left;
  p.stash=stash;
  return null;
}
