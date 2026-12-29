import assert from 'node:assert/strict';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { makeRng } from '../shared/core/rng.js';
import { approach,evidenceSites } from '../shared/world/evidenceSites.js';
import { navFor } from '../shared/world/nav.js';
import { itemDef, valueOf } from '../shared/items/registry.js';
import { restockedAreas, roomStock, fillContainer, looseItem } from '../server/loot.js';
import { itemWeights, gradePick, categoryPick } from '../server/lootOdds.js';
import { specialty } from '../server/reserves.js';
import { activityOrders, focusFor } from '../client/ui/raidOrders.js';

for(const [id,n] of Object.entries(itemWeights))assert(itemDef(id)&&n>0);
for(const [name,expected] of [['Hospital','medical'],['Truck Garage','motor'],['Records Office','electronics'],['Barracks','military']]){
  assert.equal(specialty({zones:[{name,x0:0,x1:2,y0:0,y1:2}]},{x:1,y:1,z:0,kind:'locker'}),expected);
}
// A larger pool of weapons in one band cannot change the grade distribution.
// New electronics must not push the existing quest hand-ins out either.
const a=makeRng(412),b=makeRng(412),c=makeRng(22),d=makeRng(22);
for(let i=0;i<1000;i++){
  const odds=[0,0,85,15], ids=['rifle-kestrel','rifle-anvil'];
  assert.equal(itemDef(gradePick(a,ids,odds)).rarity,itemDef(gradePick(b,[...ids,'rifle-pike'],odds)).rarity);
  const quest=['l-wires','l-battery','l-fuse'];
  const handIn=(rng,extra)=>quest.indexOf(categoryPick(rng,'electronics',[...quest,...extra],2));
  assert.equal(handIn(c,['l-circuit']),handIn(d,['l-circuit','l-micro','l-crypto']));
}
const visited = new Set();
for (const id of mapIds()){
  const map=loadMap(id), nav=navFor(map), rooms=roomStock(map);
  const evidence=new Set([...evidenceSites(map).sites.values()].map(s=>s.box.id));
  const pairs=new Set();
  for(let seed=0;seed<100;seed++){
    const {areas,boxes}=restockedAreas(map,seed);
    assert.equal(areas.length,2,id);
    assert(boxes.size>=4&&boxes.size<=6);
    pairs.add(areas.map(z=>z.id).sort().join('/'));
    for(const order of activityOrders([],null,[],areas)){
      const pin=focusFor(map,order);
      assert(order.kind==='activity' && pin && !pin.watch && pin.id===order.track,id+' '+order.zone);
    }
    for(const [key,zone] of boxes){
      const box=map.containers.find(c=>c.id===key);
      assert(!evidence.has(key)&&!rooms.has(key)&&!box.rations&&!box.locked&&box.kind!=='safe');
      if(visited.has(id+'/'+key))continue;
      visited.add(id+'/'+key);
      assert(approach(map,nav,box,areas.find(z=>z.id===zone)));
      const region={map,mapId:id,seed},rng=makeRng(seed+11),plain=makeRng(seed+11);
      const result=fillContainer(box,rng,map.danger,null,region);
      fillContainer(box,plain,map.danger,null,{mapId:id,seed});
      assert.equal(rng.next(),plain.next());
      assert(result.items.length&&result.items.every(e=>e.item.fir));
    }
  }
  assert(pairs.size>10);
}
const rng=makeRng(173);
let last=0;
for(const danger of [1,2,3]){
  let total=0, keepsakes=0,unique=0;
  for(let i=0;i<5000;i++){
    const grid=fillContainer({kind:'safe',gw:5,gh:5},rng,danger);
    for(const {item} of grid.items){
      total+=valueOf(item);
      if(itemDef(item.id).tag==='streamer')keepsakes++;
    }
  }
  for(let i=0;i<50000;i++){
    const it=looseItem(rng,danger),def=itemDef(it.id);
    if(def.rarity!==4)continue;
    assert(it.fir&&!def.origin&&def.tag!=='streamer'&&def.type!=='weapon');
    unique++;
  }
  assert(keepsakes>1520&&keepsakes<1980);
  assert(unique>0&&unique<155);
  const mean=total/5000;
  assert(mean>last+9000&&mean>=100000&&mean<=175000,mean);
  last=mean;
}
console.log('Loot odds, quest protection, safe values, ground jackpots and rotating supply reports passed.',visited.size,'sites');
