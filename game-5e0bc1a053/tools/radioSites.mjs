// Run node tools/radioSites.mjs > radioSites.json from the game root.
// All coordinates use map metres and zero-based floor indices. A radio's
// x/y is its interaction target. The operating point is where a player stands.
import {pathToFileURL} from 'node:url';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {inZone} from '../shared/world/floors.js';
import {EVIDENCE} from '../shared/data/evidence.js';
import {QUESTS,SCAV_QUESTS} from '../shared/data/quests.js';
import {MATERIALS} from '../shared/sim/materials.js';
import {relayStations} from '../shared/world/dispatchRelays.js';
import {evidenceSites} from '../shared/world/evidenceSites.js';
import {personalSites} from '../client/render/personalSites.js';

const quests=[...QUESTS,...SCAV_QUESTS];
const point=({x,y,z})=>({x,y,z});
function place(map,zone,site,at){
  return {map:map.id,floor:site.z,floorLabel:site.z===map.basement?'Basement':'F'+(site.z+1),
    zone:zone.id,room:zone.name,x:site.x,y:site.y,operatingPoint:point(at)};
}
export function radioSites(){
  const radios=[],personal=[];
  for(const id of mapIds()){
    const map=loadMap(id);
    for(const r of relayStations(map).values()){
      const zone=map.zones.find(q=>q.name===r.room&&inZone(q,r.at));
      if(!zone)throw Error('Missing radio room '+id+'/'+r.id);
      const floor=map.floors[r.z],x=Math.floor(r.at.x),y=Math.floor(r.at.y)-1;
      const material=MATERIALS[floor.walls.cells[y*floor.w+x]].name;
      radios.push({id:r.id,...place(map,zone,r,r.at),wall:{x,y,side:'north',material}});
    }
    const {sites}=evidenceSites(map);
    for(const s of personalSites(map).values()){
      const {zone}=sites.get(s.id);
      // The job hands in the proof. Its separate room key belongs to the
      // same job even though the key never appears in its hand-in list.
      const proof=EVIDENCE.find(q=>q.id===s.id||q.lock===s.id);
      const owners=quests.filter(q=>q.goals.some(g=>g.item===proof?.id));
      if(!proof||owners.length!==1)throw Error('Ambiguous objective '+id+'/'+s.id);
      personal.push({itemId:s.id,questId:owners[0].id,questName:owners[0].name,
        type:s.id===proof.id?'evidence':'key',fixture:s.name,containerId:s.box.id,
        ...place(map,zone,s.box,s.at),questBound:true,moveScope:'same-room-only'});
    }
  }
  return {radios,personal};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  process.stdout.write(JSON.stringify(radioSites(),null,2)+'\n');
