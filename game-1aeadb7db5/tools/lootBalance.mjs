// node tools/lootBalance.mjs [rounds per site] [seed offset] [--json]
// Compare potential contents at first opening, before players and bots take anything.
import { mapIds, loadMap } from '../shared/world/maps/index.js';
import { makeRng } from '../shared/core/rng.js';
import { approach, evidenceSites } from '../shared/world/evidenceSites.js';
import { navFor } from '../shared/world/nav.js';
import { itemDef, makeItem, valueOf } from '../shared/items/registry.js';
import { fillContainer, looseItem, restockedAreas } from '../server/loot.js';
import { reserveAt, unlockReserve } from '../server/reserves.js';
import { addToGrid, makeInventory, makeInvGrid } from '../shared/items/inventory.js';
import { QUESTS, SCAV_QUESTS } from '../shared/data/quests.js';
const rounds = Number(process.argv[2]) || 500, offset = Number(process.argv[3]) || 0;
const requested = new Set([...QUESTS,...SCAV_QUESTS].flatMap(q=>q.goals.map(g=>g.item).filter(Boolean)));
const sets = {};
function record(name,items) {
  const s = sets[name] ??= {n:0,empty:0,sum:0,grades:[0,0,0,0,0],gear:[0,0,0,0,0],keepsakes:0,
    rare:0,high:0,unique:0,keys:0,relics:0,quest:{}};
  s.n++;
  if (!items.length) s.empty++;
  let best=-1;
  for (const {item} of items) {
    const d=itemDef(item.id), r=d.rarity;
    s.sum+=valueOf(item);
    if (d.tag==='streamer') s.keepsakes++;
    if (['weapon','body','helmet','backpack','wearable'].includes(d.type)) s.gear[r]++;
    if (d.lineSupply&&d.type==='key') s.keys++;
    if (d.origin) s.relics++;
    if (requested.has(item.id)) s.quest[item.id]=(s.quest[item.id]||0)+1;
    s.grades[r]++;
    best=Math.max(r,best);
  }
  if (best>=2) s.rare++;
  if (best>=3) s.high++;
  if (best===4) s.unique++;
}
for (const mapId of mapIds()) {
  const map=loadMap(mapId), nav=navFor(map);
  const proof=new Set([...evidenceSites(map).sites.values()].map(e=>e.box.id));
  for (const site of map.containers) {
    if (site.rations || !approach(map,nav,site)) continue;
    const c={...site,locked:null,evidence:proof.has(site.id)};
    const type=c.kind==='safe'?'safe':'ordinary', k=reserveAt(mapId,c);
    const inv=makeInventory(), ring=makeItem('keyring');
    if(k) addToGrid(inv.pockets,ring);
    for (let j=1;j<=rounds;j++) {
      const seed=Math.imul(j+offset,0x9e3779b1)>>>0;
      let key=seed;
      for (const ch of mapId+'/'+c.id) key=Math.imul(key^ch.charCodeAt(0),16777619);
      const region={mapId,seed,map};
      const grid=fillContainer(c,makeRng(key),map.danger,null,region);
      for(const label of [type,type+map.danger,type+'.'+mapId,'kind.'+c.kind])record(label,grid.items);
      if(type==='ordinary')record(restockedAreas(map,seed).boxes.has(c.id)?'restocked':'other',grid.items);
      if(k) {
        ring.keys=[makeItem(k.id)];
        const box={...c,grid:makeInvGrid(c.gw,c.gh)};
        const err=unlockReserve({mapId,seed,map},box,inv);
        if(err)throw Error(err);
        for(const label of ['reserve','reserve'+map.danger,'stock.'+k.stock])record(label,box.grid.items);
      }
    }
  }
  const rng=makeRng(247517+map.danger*100+map.containers.length+offset);
  for (let i=0;i<rounds*20;i++) {
    const items=[{item:looseItem(rng,map.danger)}];
    record('loose',items);
    record('loose'+map.danger,items);
  }
}
if(process.argv.includes('--json')) console.log(JSON.stringify(sets));
else {
  const rows={};
  for(const [label,s] of Object.entries(sets)){
    // Separate collection rolls from grade percentages, keep their economic value.
    const grades=s.grades.slice();
    grades[4]-=s.keepsakes;
    const n=grades.reduce((a,b)=>a+b);
    const split=grades.map(x=>(100*x/n).toFixed(2)).join(' / ');
    rows[label]={opens:s.n,marks:Math.round(s.sum/s.n),'C / U / R / E / Unique %':split,
      'Rare+ %':(100*s.rare/s.n).toFixed(2),'Exotic+ %':(100*s.high/s.n).toFixed(2),
      'Keepsakes %':(100*s.keepsakes/s.n).toFixed(2),'Exotic gear per 100':(100*s.gear[3]/s.n).toFixed(2)};
  }
  console.table(rows);
}
