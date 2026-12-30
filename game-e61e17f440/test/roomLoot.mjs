import assert from 'node:assert/strict';
import { loadMap, mapIds, mapDef } from '../shared/world/maps/index.js';
import { compileMap, inZone } from '../shared/world/floors.js';
import { clearDoors, thresholds } from '../shared/world/doorways.js';
import { evidenceSites, approach } from '../shared/world/evidenceSites.js';
import { navFor } from '../shared/world/nav.js';
import { reserveAt } from '../shared/items/lineSupply.js';
import { roomStock } from '../server/loot.js';
import { fixtures, raidMap } from '../shared/world/controls.js';
import { containerStyles } from '../client/render/containerStyles.js';

const positions=c=>[c.x,c.y,c.z];
const hist=new Map();
let moved=0,changed=0,clues=0,keys=0,total=0;
for (const id of mapIds()){
  const def=mapDef(id), map=loadMap(id), original=compileMap(def);
  original.floors.forEach((f,z)=>clearDoors(def,f,z));
  const peer=raidMap(map), sites=evidenceSites(map), nav=navFor(map);
  const fixed=new Set([...sites.sites.values()].map(s=>s.box.id));
  assert.deepEqual(sites.issues,[]);
  assert.equal(roomStock(map).size,2);
  assert.deepEqual(containerStyles(map),containerStyles(peer));
  assert.deepEqual(fixtures(map).doors.map(q=>q.id),fixtures(original).doors.map(q=>q.id));
  const boxes=new Map(original.containers.map(c=>[c.id,c]));
  assert.equal(map.containers.length,boxes.size);
  const used=new Set();
  const keep=map.floors.map(thresholds);
  for(const c of map.containers){
    const old=boxes.get(c.id), p=positions(c), label=id+' '+c.id;
    assert.equal(old.kind,c.kind,label);
    assert.equal(old.z,c.z,label);
    assert(!used.has(p.join('/')),label);
    used.add(p.join('/'));
    assert(approach(map,nav,c),label+' is reachable');
    assert.equal(map.floors[c.z].walls.cells[Math.floor(c.y)*map.w+Math.floor(c.x)],original.floors[old.z].walls.cells[Math.floor(old.y)*map.w+Math.floor(old.x)]);
    if(fixed.has(c.id)||reserveAt(id,c)||c.rations)assert.deepEqual(p,positions(old),label);
    if(reserveAt(id,c))keys++;
    if(fixed.has(c.id))clues++;
    if(c.x!==old.x||c.y!==old.y){
      moved++;
      assert(!keep[c.z].has(Math.floor(c.y)*map.w+Math.floor(c.x)),label);
    }
    total++;
  }
  for(const q of map.zones.filter(q=>q.furnish)){
    const count=map.containers.filter(c=>inZone(q,c)).length;
    assert(count>=1&&count<=6,id+' '+q.name);
    if(original.containers.filter(c=>inZone(q,c)).length!==count)changed++;
    if(id==='checkpoint'&&['weaver','orchard','linden','chemist'].includes(q.id))
      assert.equal(count,{weaver:1,orchard:2,linden:3,chemist:4}[q.id]);
    hist.set(count,(hist.get(count)||0)+1);
  }
}
assert(moved>350&&changed>90);
assert.deepEqual([...hist.keys()].sort(),[1,2,3,4,5,6]);
assert.equal(keys,40);
console.log({moved,changed,hist,clues,keys,total});