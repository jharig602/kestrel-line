// Supplementary views are a separate inventory. A ground review alone
// never changes the state of a fitted item. Keep zero and unknown distinct.
import {CLOTHES} from '../shared/data/clothing.js';
import {BOSSES} from '../shared/data/threat.js';
import {ITEMS} from '../shared/items/registry.js';
import {wornRebuilds} from './wornRebuilds.mjs';
import {openingLoads} from './openingLoads.mjs';

export function appearanceOrder(queue, sample=openingLoads(256)) {
  const {actors,items,maps,rounds}=sample, raids=maps.length*rounds;
  const pickup=new Map(queue.slice(1).filter(row=>row[2]==='Pickup').map(row=>[row[1].split('/')[1],row[1]]));
  const rows=[], seen=new Set();
  function add(key,name,source,count=null,link='') {
    if(seen.has(key))throw Error('Duplicate appearance '+key);
    seen.add(key);
    const review=wornRebuilds.get(key);
    if(review&&(!review.note||!review.file||!review.reference||!review.camera||!review.comparison||(review.pickup??'')!==link))
      throw Error('Incomplete appearance record '+key);
    rows.push([key,name,source,count===null?'':(count/raids).toFixed(6),count===null?'':raids,link,
      review?'Rebuilt and inspected':'Pending',review?.note,review?.file,review?.reference,review?.camera,review?.comparison]);
  }
  const roles={contractor:'Contractor',scav:'Scavenger',guard:'Guard'};
  for(const [id,name] of Object.entries(BOSSES))roles['boss/'+id]=name;
  for(const id of Object.keys(actors))if(!Object.hasOwn(roles,id))throw Error('New actor '+id);
  for(const [id,name] of Object.entries(roles))add('actor/'+id,name,'Simulated NPCs',actors[id]??0);
  for(const cut of ['parka','puffer','anorak','jumper','overalls','long'])
    add('actor/scav/cut/'+cut,'Scavenger '+cut,'NPC clothing cut');
  for(const part of ['head','balaclava','goggles','headset'])
    add('player/default/'+part,part,'Operator component');
  for(const {id,name} of CLOTHES)add('player/default/'+id,name,'Operator wardrobe');
  for(const {id,name,type} of Object.values(ITEMS)){
    if(!['body','backpack','helmet','wearable','weapon','magazine','mod'].includes(type))continue;
    if(!pickup.has(id))throw Error('Missing original pickup '+id);
    const {worn,installed}=items[id];
    add('equipped/'+id,name,'Simulated NPC kit and installed parts',worn+installed,pickup.get(id));
  }
  for(const id of wornRebuilds.keys())if(!seen.has(id))throw Error('Unlinked appearance '+id);
  rows.sort((a,b)=>(b[3]||-1)-(a[3]||-1)||a[0].localeCompare(b[0]));
  return [['Appearance ID','Name','Basis','Instances per raid','Sample raids','Related Work ID','Appearance review',
    'Model changes','Implementation','Before revision','Review camera','Matched views'],...rows];
}
