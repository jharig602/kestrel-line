// The original queue is a stable index. This second view estimates how
// often each asset occurs at the start of one equally weighted raid.
// It does not measure time on screen, visibility or player behaviour.
import {stops} from '../shared/world/maps/cordon.js';
import {ITEMS} from '../shared/items/registry.js';
import {plantSnapshot} from './plantSnapshot.mjs';
import {openingLoads} from './openingLoads.mjs';

// Physical assemblies counted once at each site, not once per triangle.
// Two moored canoes, two landings for coils plus the two life rings,
// six fender/cleat positions, and two shielded feeds at the transmitter.
const assemblies={
 'Canoe ribs, dry bags and bow plates':2,
 'Dock runners, cleats and fenders':6,
 'Life rings and coils':4,
 'Feeder cables and junction boxes':2,
 'Inspection booths':stops.flat().length
};
export function usageOrder(queue,records,sample=openingLoads(256)){
  const [headers,...rows]=queue;
  const {rounds,maps,items}=sample,raids=rounds*maps.length;
  const swatches=new Map(),trees=new Map();
  for(const r of records)if(r[10])swatches.set(r[10],(swatches.get(r[10])??0)+r[9]);
  for(const map of maps){
    if(!Object.hasOwn(plantSnapshot,map))throw Error('Measure plant instances on '+map);
    for(const [id,n] of Object.entries(plantSnapshot[map]))trees.set(id,(trees.get(id)??0)+n);
  }
  const ranked=rows.map(row=>{
    const [order,id,batch,asset]=row,key=id.split('/')[1];
    let priority=3,count=row[10]*rounds,method='Map '+row[11],stats=null;
    if(batch==='Roof'||batch==='Street elevation')priority=2;
    if(batch==='Pickup'){
      const item=ITEMS[key];
      if(!item||!items[key])throw Error('Missing item '+key);
      const {ground,box,worn,pack,installed}=items[key];
      stats=[ground,box,worn,pack,installed];
      if(['weapon','mod','magazine'].includes(item.type))priority=1;
      else if(['helmet','body','backpack','wearable'].includes(item.type))priority=0;
      count=stats.reduce((a,b)=>a+b,0);
      method='Simulated item instances including contents and NPC kit';
    }else if(batch==='Material'){
      count=(swatches.get(asset)??0)*rounds;
      method='Proxy from tagged base materials only';
    }else if(batch==='Vegetation and rock'){
      count=(trees.get(asset)??0)*rounds;
      method='Renderer instance including distant scenery';
    }else if(batch==='Assembly'){
      count=assemblies[asset]*rounds;
      method='Counted assembly sites';
    }
    if(!Number.isFinite(count))throw Error('Check usage of '+id);
    return {order,priority,count,method,row,stats};
  });
  // Preserve every reviewed and zero-frequency row. One-offs from the
  // catalog still have a stable place even if no sampled raid produced one.
  ranked.sort((a,b)=>a.priority-b.priority||b.count-a.count||a.order-b.order);
  const names=['People and worn gear','Weapons and fittings','Buildings','Remaining'];
  return [['Track','Instances per raid','Basis','Sample raids','Loose','Container','Equipped','Carried','Installed',...headers],
    ...ranked.map(({priority,count,method,row,stats})=>[
       names[priority],(count/raids).toFixed(6),method,stats?raids:'',...(stats??['','','','','']),...row
    ])];
}
