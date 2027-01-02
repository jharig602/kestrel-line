// Interactions restored after the local worktree loss.
import assert from 'node:assert/strict';
import {MAT} from '../shared/sim/materials.js';
import {makeGrid} from '../shared/sim/grid.js';
import {makeActor} from '../shared/sim/actor.js';
import {makeInventory} from '../shared/items/inventory.js';
import {makeItem} from '../shared/items/registry.js';
import {makeHealth,BLEED} from '../shared/sim/health.js';
import {BTN,emptyCommand} from '../shared/sim/commands.js';
import {stepActor} from '../shared/sim/movement.js';
import {spreadOf} from '../shared/sim/weapon.js';
import {REST_GUN,SIM} from '../shared/tuning.js';
import {treatmentHint,autoHeal} from '../shared/sim/triage.js';
import {mendWall,takeTrophies} from '../server/trophies.js';
import {createRaid,spawnBot} from '../server/raid.js';
import {darkPatrol} from '../server/ai/brain.js';
import {lampOn} from '../shared/sim/beams.js';
import {fixtures,setOutage} from '../shared/world/controls.js';
import {fireLife,toss,stepThrows,throwView} from '../shared/sim/grenades.js';
import {leaveFire} from '../server/ai/hazards.js';
import {trader} from '../shared/data/traders.js';

for(const kind of ['player','guard'])for(const mat of [MAT.LOW,MAT.GLASS,MAT.CONCRETE]){
  const grid=makeGrid(10,10);grid.cells[45]=mat;
  const a=makeActor({kind,x:4.5,y:4.5,weapon:makeItem('carbine-line'),health:makeHealth()});
  const cmd={...emptyCommand(),buttons:BTN.ADS,aim:.20};
  const loose=spreadOf(a,cmd);
  stepActor(a,cmd,grid);
  assert.equal(a.rested,mat!==MAT.CONCRETE);
  if(a.rested){
    assert(Math.abs(a.aim-REST_GUN.TURN*SIM.DT)<1e-6);
    assert.equal(spreadOf(a,cmd),loose*REST_GUN.SPREAD);
  }
  stepActor(a,{...cmd,my:1},grid);assert(!a.rested);
}
const inv=makeInventory(),h=makeHealth();
h.parts.neck.bleed=BLEED.HEAVY;
assert.equal(treatmentHint(h,inv),'Need tourniquet');
const tourniquet=makeItem('med-tourniquet');inv.pockets.items.push({item:tourniquet,x:0,y:0});
assert.equal(treatmentHint(h,inv),'');
assert.equal(autoHeal({inv},h).uid,tourniquet.uid);
const p={};
assert.deepEqual(mendWall({bosses:{ghost:'bad'},rivals:[null]}),{bosses:{},rivals:[]});
const gun=inv.equip.primary=makeItem('carbine-line');
gun.trophy={uid:'wrong',boss:'motorman'};takeTrophies(p,{inv,profileId:'a'});assert.deepEqual(p.trophies,mendWall());
gun.trophy={uid:gun.uid,boss:'motorman'};takeTrophies(p,{inv,profileId:'a'});
assert.equal(p.trophies.bosses.motorman,gun.id);
for(let i=0;i<2;i++){gun.trophy={uid:gun.uid,rival:'a'};takeTrophies(p,{inv,profileId:'a'});}
assert.deepEqual(p.trophies.rivals,[gun.id]);
const raid=createRaid('checkpoint',45,{populate:false});
const panel=fixtures(raid.map).panels[0];
const guard=spawnBot(raid,'guard',panel,42);
setOutage(raid.map,panel.id);darkPatrol(raid,guard,0);assert(lampOn(guard.actor.weapon,false));
setOutage(raid.map,null);darkPatrol(raid,guard,2);assert(!lampOn(guard.actor.weapon,true));
assert(trader('vessel').stock.find(r=>r[0]===4).includes('g-bottle'));
assert.deepEqual([fireLife(false),fireLife(true,{rain:1}),fireLife(false,{rain:1}),fireLife(false,{snow:1})],[12,15,5,6]);
const a=guard.actor,world=raid.world;
Object.assign(a,raid.map.spawns[0],{z:0});
assert.equal(toss(world,a,{kind:'bottle',angle:0,distance:1.5}),null);
let hits=0;
for(let i=0;i<SIM.HZ;i++){world.tick++;stepThrows(raid,()=>hits++);}
const g=world.thrown[0];assert(g.burst);assert(hits>0);
assert.equal(throwView(world,a).items[0].life,g.life);
assert(leaveFire(raid,a,{}));
for(let i=0;i<16*SIM.HZ;i++){world.tick++;stepThrows(raid,()=>hits++);}
assert(!world.thrown.length);
console.log('Resting, triage, trophy provenance, guard lights, fire damage, escape and expiry passed.');
process.exit(0);
