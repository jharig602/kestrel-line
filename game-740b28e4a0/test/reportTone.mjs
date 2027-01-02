import assert from 'node:assert/strict';
import { WEAPONS } from '../shared/items/weapons.js';
import { AMMO } from '../shared/items/ammo.js';
import { ITEMS, magShape, makeItem } from '../shared/items/registry.js';
import { signature,timbre } from '../shared/sim/reportTone.js';
import { makeActor } from '../shared/sim/actor.js';
import { makeGrid } from '../shared/sim/grid.js';
import { MAT } from '../shared/sim/materials.js';
import { NOISE, heardAs } from '../shared/sim/sound.js';
import { makeSnapshot,readSnapshot } from '../shared/net/protocol.js';
import { hearPass } from '../server/shotPass.js';
import { casePool,mechanism } from '../client/ejection.js';

const mods=Object.values(ITEMS).filter(d=>d.type==='mod');
const guns=Object.values(WEAPONS), rounds=Object.values(AMMO);
const me=makeActor({id:1,x:4,y:4}),world={actors:new Map([[1,me]]),tick:1};
const encode=s=>makeSnapshot(world,me,null,[s]);
for(const round of rounds){
  const compatible=guns.filter(d=>d.calibre===round.calibre);
  assert(compatible.length,round.id);
  for(const def of compatible){
    for(const m of [null,...mods.filter(d=>d.slot==='muzzle')]){
      const code=signature(def,round,m);
      assert.equal(!!(code&64),def.velocityFactor*round.velocity<=343);
      if(m)assert.notEqual(code&7,0,m.id);
      const p=timbre(code,true);
      assert(p.gain>0 && p.gain<1.25 && p.cut>0 && p.rate>0);
    }
  }
}
for(const m of mods)assert(['muzzle','grip','optic','stock','light','laser'].includes(m.slot) && Number.isFinite(m.kg));
const mags=Object.values(ITEMS).filter(d=>d.type==='magazine');
for(const m of mags)assert.equal(magShape({magazine:m}),m.drum?'drum':m.reserve?'reserve':m.extended?'extended':null);
for(const tone of [0,1,63,124,255,undefined]){
  const s=heardAs({x:1,y:1,z:0,kind:NOISE.GUNSHOT,id:42,tone,tag:1},1,.7);
  for(const direction of [1,0,-1,undefined]){
    const msg=encode({...s,direction}),sound=readSnapshot(msg).sounds[0];
    assert.equal(sound.tone,tone);assert.equal(sound.direction,direction);
    assert.equal(msg.n[0].length,tone!=null?8:direction!=null?7:6);
  }
}
const floor={w:12,h:12,surface:new Uint8Array(144).fill(4),walls:makeGrid(12,12)};
const map={w:12,h:12,floors:[floor],id:'practice'};
for(const slow of [true,false]){
  const p={actor:me,heard:[]};
  hearPass(map,p,{x:1,y:4.1,x2:9,y2:4.1,z:0,passListeners:new Set(),slow});
  assert.equal(p.heard[0].tag,slow?1:0);
}
for(const def of guns){
  const hits=[],pool=casePool(12,(c,s)=>hits.push(s),()=>.5);
  const w=me.weapon=makeItem(def.id);
  w.justFired=true;pool.observe(me,map);w.justFired=false;
  const hold=['cylinder','hinge'].includes(mechanism(def));
  assert.equal(pool.cases.length,hold?0:1,def.id);
  w.reloading=.4;pool.observe(me,map);pool.observe(me,map);
  assert.equal(pool.cases.length,1,def.id);
  for(let i=0;i<160;i++)pool.update(1/60,map,me);
  assert(pool.cases[0].rest && hits.length>0 && hits.length<=3,def.id);
  assert(hits.every(s=>s==='metal'));
  pool.reset();assert.equal(pool.cases.length,0);
}
// A wall next to the port must actually deflect the case, followed by
// one damped landing in powder. Cases never get a second impact timer.
floor.surface.fill(0);floor.walls.cells.fill(MAT.BRICK,5*12,6*12);
const hits=[],pool=casePool(5,(c,s)=>hits.push(s),()=>.5);
me.weapon=makeItem('carbine-line');me.weapon.justFired=true;me.aim=0;
pool.observe(me,map);
for(let i=0;i<100;i++){pool.update(.016,map,me);assert(pool.cases[0].y<5);}
assert.deepEqual(hits,['rock','snow']);
console.log(guns.length,'weapons,',mods.length,'attachments,',rounds.length,'loads,',mags.length,'magazines, shot packets and ejection passed.');
