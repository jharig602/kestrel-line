import { arrangeSections, sectionKind, sectionPlan } from './sections.js';
import { fixed, locked } from '../data/logistics.js';
import { findSpot, locate, nested } from './inventory.js';
import { itemDef } from './registry.js';
import { addToGrid, allowedIn, makeInvGrid } from './inventory.js';

// Earlier boxes get first refusal when their filters overlap. Several copies
// of a case stay in their current order. What is in
// a box already only leaves it for one that suits it better.
// What comes with the Bivouac first: it holds the most.
const built=id=>!!itemDef(id).built;
const priority=['case-guest','case-rounds','case-med','case-value','case-guns','case-junk','case-trunk'];
/** The box made for one sort of thing, then those for a few, and one that takes nearly anything last. */
const breadth=box=>{
  const d=itemDef(box.id), n=d.takes?.length || 99, at=priority.indexOf(box.id);
  return built(box.id) ? 2 : n===1 ? 1 : at<0 ? n : 10+at;
};
const ownBox=(box,kind)=>!!itemDef(box.id).takes&&(box.id!=='case-junk'||kind==='loot');
function biggest(a,b) {
  const x=itemDef(a.item.id), y=itemDef(b.item.id);
  return y.w*y.h-x.w*x.h || x.type.localeCompare(y.type) || x.id.localeCompare(y.id);
}
/**
 * Everything in a grid put close together, biggest first, with what is locked or insured left where it is. A grid that would not
 * all go back in that way stays as it was.
 */
function sorted(p,grid) {
  const stays=e=>fixed(p,e.item)||p.insured?.includes(e.item.uid);
  const out=makeInvGrid(grid.w,grid.h);
  out.items.push(...grid.items.filter(stays));
  for(const e of grid.items.filter(e=>!stays(e)).sort(biggest)) {
    const slot=findSpot(out,e.item);
    if(!slot)return grid.items;
    out.items.push({item:e.item,...slot});
  }
  return out.items;
}
/** One case or bag in the stash, sorted inside and otherwise left alone. */
export function tidyPack(p,uid) {
  const it=locate({stash:p.stash},uid)?.item;
  if(!it?.pack)return it&&itemDef(it.id).grid ? null : 'That is no longer there';
  if(locked(p,it))return 'It is locked';
  it.pack.items=sorted(p,it.pack);
  return null;
}
export function tidy(p) {
  const stash=structuredClone(p.stash);
  const plan=sectionPlan(p.logistics?.sections,stash)||[];
  const assigned=new Set(plan.map(s=>s.kind));
  const anchors=stash.items.filter(e=>fixed(p,e.item)||p.insured?.includes(e.item.uid));
  const movable=stash.items.filter(e=>!anchors.includes(e));
  // A box that stays where it is still takes what belongs in it, unless it is the box itself you locked.
  const boxes=stash.items.map(e=>e.item).filter(it=>itemDef(it.id).type==='case'&&!locked(p,it))
    .sort((a,b)=>breadth(a)-breadth(b));
  const left=[];
  for(const entry of [...movable].sort(biggest)) {
    const it=entry.item;
    // Its own box first, then the section drawn for it, then Overflow. A trunk that takes anything is nobody's own box, and the
    // salvage crate only that of salvage: with a section drawn, food and medicine do not end up between the scrap.
    if(!['case','backpack'].includes(itemDef(it.id).type)) {
      const kind=sectionKind(it), drawn=assigned.has(kind);
      for(const box of boxes) {
        if(drawn&&!ownBox(box,kind)) continue;
        if(!allowedIn('pack:'+box.uid,it,box)) continue;
        const grid=box.pack ||= makeInvGrid(...itemDef(box.id).grid);
        // addToGrid can top up a stack and still fail. In that case only
        // the remainder proceeds to the next case or back to its old cell.
        if(addToGrid(grid,it)) { entry.filed=true; break; }
      }
    }
    if(!entry.filed) left.push(entry);
  }
  // What went into the crate before there was a chest for it, or while the chest was full.
  for(const [i,box] of boxes.entries()) {
    if(locked(p,box))continue;
    for(const e of [...box.pack?.items || []]) {
      if(fixed(p,e.item)||p.insured?.includes(e.item.uid))continue;
      // Some went in when this box still took them. Those go to whichever does now.
      const stray=!allowedIn('pack:'+box.uid,e.item,box);
      const better=(stray?boxes:boxes.slice(0,i)).find(b=>b!==box&&(stray||breadth(b)<breadth(box))&&allowedIn('pack:'+b.uid,e.item,b)
        &&addToGrid(b.pack ||= makeInvGrid(...itemDef(b.id).grid),e.item));
      if(better)box.pack.items.splice(box.pack.items.indexOf(e),1);
    }
  }
  // If a tightly packed stash cannot be compacted, keep the surviving items
  // in their original cells. Never discard a successful transfer to a case.
  if(plan.length){
    stash.items=arrangeSections(stash,plan,anchors,left);
  }else{
    const compact=makeInvGrid(stash.w,stash.h);
    compact.items.push(...anchors);
    const fits=left.every(e=>{
      if(!anchors.length)return addToGrid(compact,{...e.item});
      const slot=findSpot(compact,e.item);
      if(slot)compact.items.push({item:e.item,...slot});
      return !!slot;
    });
    stash.items=fits ? compact.items : [...anchors,...left];
  }
  p.stash=stash;
  for(const [grid,up] of [...nested(stash)])if(up.length&&!up.some(it=>locked(p,it)))grid.items=sorted(p,grid);
  return null;
}
