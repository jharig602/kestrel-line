import {supplyModel} from '../client/render/supplyModels.js';
import {hasEquipment} from '../client/render/equipment.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {artwork} from '../client/ui/lootArt.js';
import {finishes,partModel} from '../client/ui/fieldModels.js';
import {makeRng} from '../shared/core/rng.js';
import {ITEMS, itemDef, makeItem} from '../shared/items/registry.js';
import {allowedIn} from '../shared/items/inventory.js';
import {TRADERS,offerFor} from '../shared/data/traders.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {fillContainer} from '../server/loot.js';

const extras=Object.values(ITEMS).filter(d=>d.extraFind);
assert.equal(extras.length,75);
// Drawn by hand in client/ui/icons.js until Graphics has made a picture.
const drawn=new Set(['case-tags']);
for(const d of Object.values(ITEMS)) {
  assert(d.type==='weapon' ? finishes[d.id] : d.modeled ? partModel(d.id).length>0 : hasEquipment(d.id) || supplyModel(d.id)?.length || artwork.has(d.id) || drawn.has(d.id),d.id);
}
for(const [id,tile] of artwork) {
  assert(ITEMS[id] && tile.cell>=0 && tile.cell<25,id);
}
for(const file of new Set([...artwork.values()].map(t=>t.file))){
  const buf=readFileSync(new URL('../client/art/'+file+'.webp',import.meta.url));
  assert.equal(buf.toString('ascii',8,12),'WEBP');
}
for(const d of extras){
  const it=makeItem(d.id,{fir:true});
  assert(TRADERS.some(t=>offerFor(t,1,it)>0),d.id);
  assert(allowedIn('pack:1',it,makeItem(d.tag==='value'?'case-value':'case-junk')),d.id);
  assert(!allowedIn('pack:2',it,makeItem('case-guest')),d.id);
  if (d.tag==='food') assert(d.eat && d.time>0);
}
const found=new Set();
let total=0,extra=0;
const contents=g=>g.items.map(({x,y,item})=>[x,y,item.id,item.n]);
for (const mapId of mapIds()) {
  const map=loadMap(mapId), boxes=new Map(map.containers.filter(c=>!c.arms).map(c=>[c.kind,c]));
  assert.equal(boxes.size,7);
  for(const c of boxes.values()) for(let seed=1;seed<=350;seed++){
    const a=makeRng(seed),b=makeRng(seed);
    const before=fillContainer(c,a,map.danger);
    const after=fillContainer(c,b,map.danger,null,{mapId,seed});
    assert.equal(a.next(),b.next());
    assert.deepEqual(contents(before),contents(after).slice(0,before.items.length));
    total++;
    if(after.items.length===before.items.length) continue;
    assert(before.items.length && after.items.length===before.items.length+1);
    const item=after.items.at(-1).item,d=itemDef(item.id);
    assert((d.extraFind||d.fieldStock) && item.fir && (!d.region||d.region===mapId));
    if(d.extraFind)found.add(item.id);extra++;
  }
}
assert.deepEqual(extras.filter(d=>!found.has(d.id)).map(d=>d.id),[]);
console.log('Passed',Object.keys(ITEMS).length,'item art mappings,',found.size,'new finds,',extra,'bonus items in',total,'paired containers across all maps.');
