// A second compartment in a surveyed container. Its key never gates the
// original loot or personal quest slot. All visitors share released stock.
import {supply,reserveAt} from '../shared/items/lineSupply.js';
export {reserveAt};
import {gradePick,premium,weightOf} from './lootOdds.js';
import {makeRng} from '../shared/core/rng.js';
import {inZone} from '../shared/world/floors.js';
import {makeItem} from '../shared/items/registry.js';
import {addToGrid,makeInvGrid,unpacked,takeItem} from '../shared/items/inventory.js';

const keys=supply.filter(d=>d.type==='key');
const groups={
  motor:/vehicle|garage|truck|motor|diesel|snowcat|engine|haul|impound|workshop|repair|machine hall|mechanic/i,
  medical:/hospital|pharmacy|clinic|medic|ward|aid|germination|lab|dispensary|infirmary|relief|patrol/i,
  value:/suite|bank|pay|cash|wealth|wine|vault|assay|jewel|bonded|auction/i,
  electronics:/archive|records|studio|computer|signal|switch|office|tape|broadcast|radio|antenna|control|monitor|relay|tracking/i,
  military:/armoury|inspection|garrison|sentry|checkpoint|ammunition|ordnance|barracks|guard|watch|ranger|military|bunker|armory/i,
  house:/hotel|canteen|restaurant|cinema|apartment|café|bake|kitchen|house|dorm|cottage|room|chalet|camp|crew|flats|lodge|rental/i
};
const fallback={medbox:'medical',locker:'house',crate:'military',cabinet:'electronics',toolbox:'tool',ammobox:'military',safe:'value'};
export function specialty(map,c){
  if(c.kind==='medbox')return 'medical';
  const zones=map.zones.filter(z=>inZone(z,c)).sort((a,b)=>
    (a.x1-a.x0+1)*(a.y1-a.y0+1)-(b.x1-b.x0+1)*(b.y1-b.y0+1));
  for(const z of zones){
    const kind=Object.keys(groups).find(k=>groups[k].test(z.name));
    if(kind)return kind;
  }
  return fallback[c.kind]||'tool';
}
const weights=[100,34,9,1.4];
function draw(rng,list){
  const d=rng.weighted(list.map(d=>[d,(weights[d.rarity]||1)*weightOf(d.id)]));
  return makeItem(d.id,{fir:true});
}
const stock=new Map();
for(const d of supply){
  if(d.type==='key'||d.type==='case'||d.origin||d.kind==='smart')continue;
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
  const kind=specialty(region.map,c);
  const options=stock.get(rng.chance(.9)?kind:fallback[c.kind]||'tool');
  const tier=(region.map.danger||1)-1;
  const id=gradePick(rng,options.map(d=>d.id),[[70,24,5,.5],[44,35,18,3],[24,34,31,11]][tier]);
  return makeItem(id,{fir:true});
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
  // Pay for a key use before adding general merchandise. The premium
  // slot follows the room even where the base stock has no Exotic grade.
  const tier=(raid.map?.danger||1)-1;
  addToGrid(shelf,premium(rng,key.stock,[.16,.4,.7][tier]));
  const bonus=key.stock==='medical'?'med':key.stock==='military'?'mod':rng.pick(['wearable','mod']);
  const id=gradePick(rng,supply.filter(d=>d.type===bonus).map(d=>d.id),[[10,45,40,5],[4,25,56,15],[2,8,60,30]][tier]);
  addToGrid(shelf,makeItem(id,{fir:true}));
  const pool=stock.get(key.stock);
  // A valuables cache already pays out jewellery in its premium slot.
  const count=key.stock==='value'?1:3;
  for(let i=0;i<count;i++)addToGrid(shelf,draw(rng,pool));
  if(token.left===1){if(!takeItem({inv},token.uid,true))return 'Key unavailable';}
  else token.left--;
  const grid=c.grid;
  for(const e of shelf.items)grid.items.push({...e,y:e.y+grid.h});
  grid.w=shelf.w;grid.h+=shelf.h;
  c.released=true;
  return null;
}
