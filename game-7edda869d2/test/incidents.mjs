import assert from 'node:assert/strict';
import { SIM,RAID } from '../shared/tuning.js';
import { mapIds } from '../shared/world/maps/index.js';
import { makeItem } from '../shared/items/registry.js';
import { addToGrid,makeInventory,countCarried,carriedGrids,pointsIn } from '../shared/items/inventory.js';
import { BTN,emptyCommand } from '../shared/sim/commands.js';
import { stepWeapon } from '../shared/sim/weapon.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { jamChance } from '../shared/items/weapons.js';
import { createRaid,tickRaid,joinRaid,raidAsk } from '../server/raid.js';
import { stepIncidents,exposure,startIncident,clearIncident,schedule } from '../server/incidents.js';
import { moveMate } from '../server/mates.js';

const join=(raid,id=1,squad='au')=>{
 const inv=makeInventory();
 inv.equip.primary=makeItem('carbine-line');addToGrid(inv.pockets,makeItem('l-clean'));
 const conn={id,log:[],send(m){this.log.push(m);}};
 return joinRaid(raid,conn,'Operative '+id,{inv,squad,profileId:'p'+id});
};
for(const map of mapIds()) {
 const raid=createRaid(map,7041,{events:true});
 assert.deepEqual(raid.queue,schedule(raid));
 const due=map==='tram'?2:4; // twelve minutes, not twenty-five
 assert.equal(raid.queue.length,due);assert.equal(new Set(raid.queue.map(e=>e.kind)).size,due);
 const p=join(raid);
 for(const kind of ['outage','broadcast','shipment','airlift','blizzard','drop']){
  let dropped;
  startIncident(raid,{kind,seed:45,until:330},(...args)=>{dropped=args;});
  const e=raid.incident;
  assert.equal(e.kind,kind);
  if(e.point)assert([e.point.x,e.point.y,e.point.z].every(Number.isFinite));
  assert.equal(p.conn.log.at(-1).incident.kind,kind);
  if(kind==='drop')assert(dropped[1].pack.items.length>=5);
  if(kind==='shipment'||kind==='broadcast')assert(raid.containers.get(e.box).grid.items.every(q=>q.item.fir));
  clearIncident(raid);
  assert.equal(p.conn.log.at(-1).incident,null);
 }
}
const raid=createRaid('checkpoint',46);
const p=join(raid),q=join(raid,2),other=join(raid,3,'bb');
const ask=(p,op,m={})=>raidAsk(raid,p.conn,{op,...m});
const n=other.conn.log.length;
assert.equal(ask(p,'supplyCall',{need:'ammo'}),null);
assert(q.conn.log.some(m=>m.text?.includes('needs ammo')));
assert.equal(other.conn.log.length,n);
assert(ask(p,'supplyCall',{need:'ammo'}));
assert(ask(p,'tow',{id:q.actor.id}));
const a=p.actor,b=q.actor;
const [x,y]=[a.x,a.y];
Object.assign(b,{x:x+1.15,y,z:a.z});b.health.down=true;
assert.equal(ask(p,'tow',{id:b.id}),null);
moveMate(raid,p);
assert(b.x<x+1.15);assert(ask(p,'drone',{do:'launch'}));
assert.equal(ask(p,'tow'),null);
b.health.down=false;
const w=a.weapon;
assert(jamChance({...w,fouling:100})>jamChance(w));
w.jam=9;
const input=emptyCommand();input.buttons=BTN.FIRE;
assert.equal(stepWeapon(a,input,SIM.DT),0);assert.equal(w.jam,9);
input.buttons=BTN.RELOAD;stepWeapon(a,input,SIM.DT);
assert(w.jam>0&&w.jam<9);input.buttons=0;
for(let i=0;i<3*SIM.HZ;i++)stepWeapon(a,input,SIM.DT);
assert.equal(w.jam,0);
// Any gun they carry, by name.
w.fouling=45;assert.equal(ask(p,'cleanField',{uid:'nobody'}),'Select a weapon');assert.equal(ask(p,'cleanField',{uid:w.uid}),null);
assert.equal(ask(p,'cancel'),null);assert.equal(w.fouling,45);assert.equal(countCarried(p.inv,'l-clean'),1);
assert.equal(ask(p,'cleanField'),null);
for(let i=0;i<7*SIM.HZ;i++)tickRaid(raid);
assert.equal(w.fouling,0);assert.equal(pointsIn(carriedGrids(p.inv),'l-clean'),155);
const field=raid.map.floors[a.z],i=Math.floor(a.y)*field.w+Math.floor(a.x);
field.openAir ||= new Uint8Array(field.w*field.h);field.openAir[i]=1;
raid.incident={kind:'blizzard'};
p.warmth=100;exposure(raid,p,60);
const winter=p.warmth;assert(winter<50);
assert.equal(visibilityOf(raid.map,a,{x:a.x+26,y:a.y,z:a.z}),SEEN.NONE);
p.warmth=100;a.wear=['coat-parka'];exposure(raid,p,60);assert(p.warmth>winter);
field.openAir[i]=0;field.surface[i]=3;
a.health.parts.thorax.bleed=2;exposure(raid,p,12);assert(p.blood<90);assert(!a.whiteout);
const low=p.blood;a.health.parts.thorax.bleed=0;exposure(raid,p,10);assert(p.blood>low);
const run=createRaid('checkpoint',314,{events:true});const runner=join(run);
run.queue=[{kind:'airlift',seed:9,at:30,until:210}];
stepIncidents(run);assert(runner.conn.log.some(m=>m.text?.includes('30 seconds')));
run.world.tick=30*SIM.HZ;stepIncidents(run);const exit=run.incident.exit;
Object.assign(runner.actor,{x:exit.x,y:exit.y,z:exit.z});
for(let i=0;i<SIM.HZ*(RAID.EXTRACT_SECONDS+1);i++)tickRaid(run);
assert.equal(runner.outcome,'extracted');run.world.tick=211*SIM.HZ;stepIncidents(run);assert(!run.incident);
console.log('Seeded events across all maps, weather, blood, squad support, stoppages, cleaning and emergency extraction passed.');
