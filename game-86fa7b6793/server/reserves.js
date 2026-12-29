// A second compartment in a surveyed container. Its key never gates the
// original loot or personal quest slot. All visitors share released stock.
import {supply,reserveAt} from '../shared/items/lineSupply.js';
export {reserveAt};
import {makeRng} from '../shared/core/rng.js';
import {inZone} from '../shared/world/floors.js';
import {makeItem} from '../shared/items/registry.js';
import {addToGrid,makeInvGrid,unpacked,takeItem} from '../shared/items/inventory.js';

const keys=supply.filter(d=>d.type==='key');
const groups={
  medical:/clinic|medic|ward|aid|germination|lab|dispensary|infirmary|relief|patrol/i,
  motor:/vehicle|garage|truck|motor|diesel|snowcat|engine|haul|impound/i,
  value:/hotel|suite|bank|pay|archive|cash|wealth|wine|loft|vault|assay/i,
  electronics:/signal|switch|office|tape|broadcast|radio|antenna|control|monitor|relay|tracking/i,
  military:/barracks|guard|watch|inspection|ranger|military|bunker|patrol|armory/i,
  house:/café|bake|kitchen|house|dorm|cottage|room|chalet|camp|crew|flats|lodge|canteen|rental/i
};
const fallback={medbox:'medical',locker:'house',crate:'military',cabinet:'electronics',toolbox:'tool',ammobox:'military',safe:'value'};
const weights=[100,34,9,1.4];
function draw(rng,list){
  const d=rng.weighted(list.map(d=>[d,weights[d.rarity]||1]));
  return makeItem(d.id,{fir:true});
}
const stock=new Map();
for(const d of supply){
  if(d.type==='key'||d.type==='case'||d.origin)continue;
  const kind=d.stock||({med:'medical',mod:'military',grenade:'military',wearable:'house',utility:'electronics',drone:'electronics'})[d.type];
  if(!stock.has(kind))stock.set(kind,[]);
  stock.get(kind).push(d);
}
function stream(region,c){
  let seed=region.seed^0x1f327;
  for(const char of region.mapId+'/'+c.id)seed=Math.imul(seed^char.charCodeAt(0),16777619);
  return makeRng(seed);
}
export function districtFind(region,c){
  const rng=stream(region,c);
  const desk=c.kind==='cabinet'||c.kind==='locker';
  if(keys.some(d=>d.map===region.mapId) && rng.chance(desk ? .085 : .025)){
    // Prefer local keys. Never put the only route to a key behind its own lock.
    return draw(rng,keys.filter(d=>d.anchor!==c.id&&d.map===region.mapId));
  }
  if(!rng.chance(.38))return;
  const zones=(region.map.zones||[]).filter(z=>inZone(z,c)).map(z=>z.name).join(' ');
  const kind=c.kind==='medbox'?'medical':Object.keys(groups).find(k=>groups[k].test(zones))||fallback[c.kind]||'tool';
  return draw(rng,stock.get(rng.chance(.76)?kind:fallback[c.kind]||'tool'));
}
export function unlockReserve(raid,c,inv){
  const key=reserveAt(raid.mapId,c);
  if(!key||c.released||!c.grid)return 'No sealed reserve here';
  const token=[...unpacked({inv})].find(it=>it.id===key.id&&it.left>0);
  if(!token)return 'Requires '+key.name;
  const rng=stream({seed:raid.seed^0x318b,mapId:raid.mapId},c);
  const shelf=makeInvGrid(Math.max(4,c.grid.w),3);
  const put=d=>addToGrid(shelf,makeItem(d.id,{fir:true}));
  if(rng.chance(.022))put(rng.pick(supply.filter(d=>d.origin===raid.mapId)));
  const pool=stock.get(key.stock);
  for(let i=0;i<3;i++)addToGrid(shelf,draw(rng,pool));
  const bonus=key.stock==='medical'?'med':key.stock==='military'?'mod':rng.pick(['wearable','utility','mod']);
  addToGrid(shelf,draw(rng,supply.filter(d=>d.type===bonus)));
  if(token.left===1){if(!takeItem({inv},token.uid,true))return 'Key unavailable';}
  else token.left--;
  const grid=c.grid;
  for(const e of shelf.items)grid.items.push({...e,y:e.y+grid.h});
  grid.w=shelf.w;grid.h+=shelf.h;
  c.released=true;
  return null;
}
