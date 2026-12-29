import assert from 'node:assert/strict';
import { mapIds,loadMap } from '../shared/world/maps/index.js';
import { fixtures,raidMap,setControl,syncControls,handleAt,circuitAt,recognition } from '../shared/world/controls.js';
import { ACTION,BODY,SIM } from '../shared/tuning.js';
import { MAT } from '../shared/sim/materials.js';
import { NOISE } from '../shared/sim/sound.js';
import { circleFits,lineOfSight } from '../shared/sim/grid.js';
import { canTouch } from '../shared/sim/vision.js';
import { S2C } from '../shared/net/protocol.js';
import { createRaid,joinRaid,rejoin,raidAsk,tickRaid } from '../server/raid.js';
import { botDoors } from '../server/controls.js';
import { bakeLight } from '../client/render/level.js';
import { wireLights } from '../client/render/controls.js';

const side=(d,n)=>({x:d.x+(d.horizontal?0:n),y:d.y+(d.horizontal?n:0),z:d.z});
let doors=0,panels=0;
for (const id of mapIds()) {
  const base=loadMap(id),map=raidMap(base),layout=fixtures(map);
  assert(layout.doors.length && layout.panels.length);
  doors+=layout.doors.length; panels+=layout.panels.length;
  assert.equal(layout.byId.size,layout.doors.length+layout.panels.length);
  for (const d of layout.doors) {
    const g=map.floors[d.z].walls;
    assert(d.gap.every(i=>g.cells[i]===MAT.OPEN));
    setControl(map,d,true);
    assert(!circleFits(g,d.x,d.y,BODY.RADIUS));
    assert(d.gap.every(i=>base.floors[d.z].walls.cells[i]===MAT.OPEN));
    for (const n of [-1,1]) {
      const a=side(d,n);
      assert(circleFits(g,a.x,a.y,BODY.RADIUS));
      assert(canTouch(map,a,handleAt(d,a),ACTION.REACH));
    }
    setControl(map,d,false);
  }
  for (const p of layout.panels) {
    const a=side(p,p.side*.66);
    assert(circleFits(map.floors[p.z].walls,a.x,a.y,BODY.RADIUS));
    assert(canTouch(map,a,p,ACTION.REACH));
    assert.equal(circuitAt(map,p),p);
  }
}

const client=id=>({id,messages:[],send(m){this.messages.push(structuredClone(m));}});
const raid=createRaid('checkpoint',217,{populate:false}), map=raid.map, peer=raidMap(loadMap('checkpoint'));
const one=client('one'),two=client('two');
const A=joinRaid(raid,one,'A',{profileId:'owner'}),B=joinRaid(raid,two,'B');
const d=map.fixtures.doors[0],panel=map.fixtures.panels[0];
const operate=(conn,obj,active)=>raidAsk(raid,conn,{op:'operate',id:obj.id,active});
function advance(time) { for (let i=0;i<Math.ceil(time*SIM.HZ);i++) tickRaid(raid); }
Object.assign(A.actor,side(d,1.2)); Object.assign(B.actor,side(d,-1.2));
assert(operate(one,{id:'no'},true));
assert(operate(one,d,1));
assert(operate(one,map.fixtures.doors.at(-1),true));
assert.equal(operate(one,d,true),null);
assert.equal(operate(two,d,true),null);
advance(.5);
assert(map.changed.has(d.id));
assert(!lineOfSight(map.grid,A.actor.x,A.actor.y,B.actor.x,B.actor.y));
assert.equal(two.messages.filter(m=>m.t===S2C.CONTROLS).length,1);
syncControls(peer,two.messages.findLast(m=>m.t===S2C.CONTROLS).controls);
assert.equal(peer.grid.cells[d.gap[0]],MAT.SHEET);
assert.equal(peer.baseMap.grid.cells[d.gap[0]],MAT.OPEN);
assert.equal(operate(two,d,false),null);
advance(.5);
assert(lineOfSight(map.grid,A.actor.x,A.actor.y,B.actor.x,B.actor.y));
Object.assign(B.actor,side(d,0));
assert.match(operate(one,d,true),/clear/);
Object.assign(B.actor,side(d,-1.2));
raid.ground.set('test',{id:'test',...side(d,0)});
assert.match(operate(one,d,true),/doorway/);
raid.ground.delete('test');
assert.equal(operate(one,d,true),null);
Object.assign(B.actor,side(d,0));
advance(.5);
assert(!map.changed.has(d.id));
Object.assign(B.actor,side(d,-1.2));
setControl(map,d,true);
const toward={mx:d.horizontal?0:1,my:d.horizontal?1:0};
botDoors(raid,B.actor,{mx:-toward.mx,my:-toward.my});
assert(map.changed.has(d.id));
botDoors(raid,B.actor,toward);
assert(!map.changed.has(d.id));
assert.equal(raid.world.sounds.at(-1).kind,NOISE.DOOR);

const atPanel=()=>Object.assign(A.actor,side(panel,.66*panel.side));
atPanel();
assert.equal(operate(one,panel,true),null);
advance(.25);
Object.assign(A.actor,side(d,1.2));
advance(1.5);
assert.equal(map.powerCuts,0);
atPanel();
assert.equal(operate(one,panel,true),null);
advance(1.5);
assert.equal(map.powerCuts,1);
assert.equal(recognition(map,panel,0),.68);
assert.equal(recognition(map,panel,1),1);
assert.equal(recognition(map,map.fixtures.panels[1],0),1);
const back=client('back');
rejoin(raid,'owner',back);
const greeting=back.messages.findLast(m=>m.t===S2C.WELCOME);
syncControls(peer,greeting.controls);
assert.deepEqual([...peer.changed],[panel.id]);
assert.equal(peer.grid.cells[d.gap[0]],MAT.OPEN);
assert.equal(operate(back,panel,false),null);
advance(1.5);
assert.equal(map.powerCuts,0);
assert(!A.action);
assert.equal(recognition(map,panel,0),1);

// Compare a local switch to a full, clean light bake, byte for byte,
// including nearby emergency lighting and the indoor/outdoor alpha mask.
const base=map.baseMap, mood={lamp:.8},lights=[];
const e={...panel,colour:[.25,1,.35],power:.4,r:7};
lights.push({...e,exit:true},{...e,emergency:true});
wireLights(base,0,lights);
assert(!lights[0].circuit && !lights[1].circuit);
const atlas=bakeLight(base,0,lights,mood),original=atlas.image.data.slice();
const dirty=lights.filter(l=>l.circuit===panel.id);
assert(dirty.length);
for (const off of [true,false]) {
  for (const l of dirty) l.off=off;
  bakeLight(base,0,lights,mood,atlas,dirty);
  assert.deepEqual(atlas.image.data,bakeLight(base,0,lights,mood).image.data);
  assert.equal(atlas.image.data.some((n,i)=>n!==original[i]),off);
}
console.log('Passed',doors,'doors and',panels,'circuits, co-op, access, collision, sight, patrols and light restoration.');
