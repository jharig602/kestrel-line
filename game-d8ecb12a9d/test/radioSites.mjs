import assert from 'node:assert/strict';
import {radioSites} from '../tools/radioSites.mjs';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {inZone} from '../shared/world/floors.js';
import {fixtures,handleAt,raidMap} from '../shared/world/controls.js';
import {handleOf,searchable} from '../shared/world/furniture.js';
import {navFor,findPath} from '../shared/world/nav.js';
import {isCold} from '../shared/world/draws.js';
import {relayStations,RADIOS} from '../shared/world/dispatchRelays.js';
import {canTouch} from '../shared/sim/vision.js';
import {ACTION} from '../shared/tuning.js';
import {MAT,MATERIALS} from '../shared/sim/materials.js';
import {EVIDENCE} from '../shared/data/evidence.js';
import {KEYS} from '../shared/data/fieldwork.js';
import {quest} from '../shared/data/quests.js';
import {Builder} from '../client/render/surface.js';
import {dispatchRadio} from '../client/render/dispatchRadio.js';

const manifest=radioSites(),checked=new Set(),allClues=[...EVIDENCE,...KEYS];
assert.deepEqual(radioSites(),manifest);
assert.equal(manifest.radios.length,RADIOS.MOST*mapIds().length);
assert.equal(manifest.personal.length,allClues.length);
for(const id of mapIds()){
  const m=loadMap(id),relays=relayStations(m),sites=manifest.radios.filter(s=>s.map===id);
  assert.equal(relays.size,sites.length,id);
  assert.equal(relayStations(raidMap(m)),relays);
  // Mostly where hardly anybody goes, never only there, and never in a building a boss may be in.
  const cold=sites.filter(s=>isCold(m,s.zone)).length;
  assert(cold>=sites.length/2&&cold<sites.length,id+' has '+cold+' radios in cold rooms');
  for(const s of sites)assert(!m.haunts?.some(h=>s.x>=h.x0&&s.x<h.x1+1&&s.y>=h.y0&&s.y<h.y1+1&&h.floors.includes(s.floor)),id+'/'+s.id+' is with the boss');
  // On foot from every way in.
  const nav=navFor(m);
  for(const spawn of m.spawns)for(const s of sites)
    assert(findPath(nav,{x:spawn.x,y:spawn.y,z:spawn.z||0},s.operatingPoint)?.length,id+'/'+s.id+' cannot be walked to from '+spawn.id);
  for(const s of sites){
    const r=relays.get(s.id),at=s.operatingPoint;
    assert.deepEqual(at,r.at);
    assert.equal(at.z,s.floor);
    assert(inZone(m.zones.find(q=>q.id===s.zone),at));
    assert(canTouch(m,at,r,ACTION.REACH));
    const {walls,w}=m.floors[s.floor],i=s.wall.x+s.wall.y*w;
    assert([MAT.BRICK,MAT.CONCRETE,MAT.SHEET,MAT.ROCK,MAT.PLYWOOD].includes(walls.cells[i]));
    assert.equal(s.wall.material,MATERIALS[walls.cells[i]].name);
    assert.equal(s.wall.side,'north');
    for(const box of searchable(m)){
      assert.notEqual(box.id,r.id);
      assert(!canTouch(m,at,handleOf(box,at),ACTION.REACH),id+'/'+s.id+' competes with '+box.id);
    }
    for(const fixture of fixtures(m).byId.values()){
      const hand=handleAt(fixture,at);
      assert(!hand||!canTouch(m,at,hand,ACTION.REACH),id+'/'+s.id+' competes with '+fixture.id);
    }
    const b=new Builder();
    dispatchRadio(b,r);
    const box=b.build();
    box.computeBoundingBox();
    const {min,max}=box.boundingBox;
    for(const f of m.fittings)if((f.z||0)===s.floor)
      assert(f.x+f.w<=min.x||f.x>=max.x||f.y+f.h<=min.z||f.y>=max.z,id+'/'+s.id+' intersects '+f.kind);
    box.dispose();
  }
  for(const s of manifest.personal.filter(q=>q.map===id)){
    const clue=allClues.find(c=>c.id===s.itemId);
    assert.equal(clue.map,id);
    assert.equal(clue.zone,s.zone);
    assert(s.questBound&&s.moveScope==='same-room-only');
    const target=clue.key?EVIDENCE.find(e=>e.lock===s.itemId):clue;
    assert(quest(s.questId).goals.some(g=>g.item===target.id));
    const box=m.containers.find(c=>c.id===s.containerId);
    assert.equal(box.z,s.floor);
    assert.equal(box.x,s.x);assert.equal(box.y,s.y);
    assert(inZone(m.zones.find(q=>q.id===clue.zone),box));
    assert(canTouch(m,s.operatingPoint,box,ACTION.REACH));
    checked.add(s.itemId);
  }
}
assert.deepEqual(checked,new Set(allClues.map(c=>c.id)));
console.log(manifest.radios.length,'unobstructed radio operating points and',checked.size,'room-bound quest items');
