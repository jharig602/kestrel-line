// node tools/guideSources.mjs > shared/data/guideSources.js
// Rank alternative sources using seeded, reachable boxes in independent worlds.
// No access to raid state. Keep the preferred route from whereFound first.
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {makeRng} from '../shared/core/rng.js';
import {approach,evidenceSites} from '../shared/world/evidenceSites.js';
import {navFor} from '../shared/world/nav.js';
import {fillContainer} from '../server/loot.js';
import {QUESTS,SCAV_QUESTS} from '../shared/data/quests.js';
import {WHERE_FOUND} from '../shared/data/whereFound.js';
import {SIGHTINGS} from '../shared/data/sightings.js';
const rounds=72,items=new Set([...QUESTS,...SCAV_QUESTS].flatMap(q=>q.goals.map(g=>g.item).filter(Boolean)));
const ranks={};
for(const mapId of mapIds()){
  const map=loadMap(mapId),nav=navFor(map),tally=new Map();
  const proof=new Set([...evidenceSites(map).sites.values()].map(e=>e.box.id));
  for(const site of map.containers){
    if(site.rations||!approach(map,nav,site))continue;
    const c={...site,locked:null,evidence:proof.has(site.id)};
    for(let j=1;j<=rounds;j++){
      const seed=Math.imul(j,0x9e3779b1)>>>0;
      let hash=seed;
      for(const ch of mapId+'/'+c.id)hash=Math.imul(hash^ch.charCodeAt(0),16777619);
      for(const {item:{id}} of fillContainer(c,makeRng(hash),map.danger,null,{mapId,seed,map}).items){
        if(!items.has(id))continue;
        if(!tally.has(id))tally.set(id,{seen:new Set(),boxes:{}});
        const {seen,boxes}=tally.get(id);
        seen.add(j);boxes[c.kind]=(boxes[c.kind]||0)+1;
      }
    }
  }
  for(const [id,{seen,boxes}] of tally){
    const kinds=Object.keys(boxes).sort((a,b)=>boxes[b]-boxes[a]).slice(0,3);
    const rate=[WHERE_FOUND[id],SIGHTINGS[id]].find(row=>row?.[0]===mapId)?.[1]??Math.round(100*seen.size/rounds);
    (ranks[id]??=[]).push([mapId,rate,kinds]);
  }
}
console.log('// Generated with tools/guideSources.mjs. Static alternatives only.\nexport const GUIDE_SOURCES = {');
for(const id of Object.keys(ranks).sort()){
  const best=ranks[id].sort((a,b)=>b[1]-a[1]).slice(0,3);
  console.log('  '+JSON.stringify(id)+': '+JSON.stringify(best)+',');
}
console.log('};');
