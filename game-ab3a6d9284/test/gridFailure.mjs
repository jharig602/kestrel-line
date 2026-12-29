import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const long=process.argv.includes('--long');
globalThis.location={search:long?'?scale=long':''};
const {loadMap,mapIds}=await import('../shared/world/maps/index.js');
const {raidMap,recognition,circuitAt,circuitOff,doorSeconds,syncControls,setControl}=await import('../shared/world/controls.js');
const {sectorFor,inSector}=await import('../shared/world/sector.js');
const {sectorNav,indexOf}=await import('../shared/world/nav.js');
const {createRaid,joinRaid,rejoin,raidAsk,tickRaid}=await import('../server/raid.js');
const {startIncident,stepIncidents,generatorSite}=await import('../server/incidents.js');
const {makeRng}=await import('../shared/core/rng.js');
const {canTouch}=await import('../shared/sim/vision.js');
const {SIM,ACTION}=await import('../shared/tuning.js');
const {S2C}=await import('../shared/net/protocol.js');
const {botDoors}=await import('../server/controls.js');
const {updateControls}=await import('../client/render/controls.js');
for(const id of mapIds()){
  const map=raidMap(loadMap(id));
  for(const side of ['scav','contractor']){
    const sector=sectorFor(map,side),nav=sectorNav(map,sector);
    for(let seed=1;seed<=12;seed++){
      const site=generatorSite(map,sector,makeRng(seed));
      assert(site,id+' '+side);
      const {point,panel}=site;
      assert(inSector(sector,point)&&inSector(sector,panel));
      assert(nav.main[indexOf(nav,point.x,point.y,point.z)]);
      assert(canTouch(map,point,panel,ACTION.REACH));
    }
  }
}
console.log(long?'Long':'Standard','generator reachability passed on every map for both roles');
if(!long){
  const raid=createRaid('checkpoint',73),map=raid.map;
  const conn=id=>({id,messages:[],send(m){this.messages.push(m);}});
  const join=(id,squad='red')=>joinRaid(raid,conn(id),id,{squad,profileId:id});
  const a=join('a'),b=join('b'),c=join('c','other'),far=join('far');
  const start=()=>startIncident(raid,{kind:'outage',seed:83,until:140});
  const step=n=>{for(let i=0;i<n;i++)tickRaid(raid);};
  const restart=p=>raidAsk(raid,p.conn,{op:'operate',id:map.outage,active:!map.changed.has(map.outage),restart:true});
  const door=map.fixtures.doors.find(d=>circuitAt(map,d));
  const local=circuitAt(map,door);
  setControl(map,local,true);
  assert.equal(doorSeconds(map,door),1.8);
  // A safe being searched as the outage begins must also be disabled.
  const safe=[...raid.containers.values()].find(c=>c.kind==='safe');
  assert(safe);
  Object.assign(c.actor,{x:safe.x,y:safe.y,z:safe.z});
  safe.locked=null;
  const search=()=>raidAsk(raid,c.conn,{op:'search',id:safe.id});
  assert.equal(search(),null);
  assert.equal(c.action.kind,'search');
  start();
  step(1);
  assert(!c.action && c.open==null);
  assert.match(search(),/offline/);
  const target=map.fixtures.byId.get(map.outage),at=raid.incident.point;
  const peer=raidMap(loadMap('checkpoint'));
  rejoin(raid,'a',conn('back'));
  const hello=a.conn.messages.findLast(m=>m.t===S2C.WELCOME);
  syncControls(peer,hello.controls,hello.outage);
  assert.equal(peer.outage,target.id);
  assert.equal(recognition(peer,target,0),.68);
  assert.equal(recognition(peer,target,1),1);
  assert(!circuitOff(peer,undefined));
  const alt=map.fixtures.panels.find(p=>p!==local);
  const lamps=[{circuit:local.id},{circuit:alt.id},{emergency:true},{exit:true}].map(l=>({...l,colour:[1,1,1]}));
  const floor={hardware:[],lanterns:lamps,glowing:{geometry:{attributes:{tint:{getW:()=>1,setXYZW(){}}}}},lamp:{},animating:new Set()};
  const refresh=()=>updateControls({map:peer,floors:[floor]},0,()=>{});
  refresh();
  assert.deepEqual(lamps.map(l=>!!l.off),[true,true,false,false]);
  for(const p of [a,b,c])Object.assign(p.actor,at);
  Object.assign(far.actor,{...at,x:at.x+12});
  assert(restart(far));
  assert.equal(restart(a),null);
  assert.equal(a.action.time,4);
  a.stats.taken++;
  step(2);
  assert(!a.action&&map.outage);
  assert.equal(restart(a),null);
  assert.equal(restart(b),null);
  step(4*SIM.HZ+3);
  assert(!map.outage&&!raid.incident&&!a.action&&!b.action);
  assert.deepEqual([a,b,c,far].map(p=>p.stats.repairs||0),[1,1,0,0]);
  assert(a.stats.fieldEvent&&b.stats.fieldEvent);
  const state=b.conn.messages.findLast(m=>m.t===S2C.CONTROLS);
  syncControls(peer,state.controls,state.outage);
  refresh();
  assert.deepEqual(lamps.map(l=>!!l.off),[true,false,false,false]);
  assert.deepEqual([...map.changed],[local.id]);
  assert.deepEqual([...peer.changed],[local.id]);
  Object.assign(c.actor,{x:safe.x,y:safe.y,z:safe.z});
  assert.equal(search(),null);
  raidAsk(raid,c.conn,{op:'cancel'});
  c.open=safe.id;
  start();
  assert.match(search(),/offline/);
  assert.equal(c.open,null);
  raid.incident.until=0;
  stepIncidents(raid);

  const side=door.horizontal?{x:door.x,y:door.y-1.2}:{x:door.x-1.2,y:door.y};
  Object.assign(a.actor,{...side,z:door.z});
  setControl(map,door,true);
  assert.equal(raidAsk(raid,a.conn,{op:'operate',id:door.id,active:false}),null);
  step(SIM.HZ);
  assert(map.changed.has(door.id));
  step(SIM.HZ);
  assert(!map.changed.has(door.id));
  setControl(map,door,true);
  const cmd=door.horizontal?{mx:0,my:1}:{mx:1,my:0};
  for(let i=0;i<2*SIM.HZ;i++){
    botDoors(raid,a.actor,cmd);
    if(i<SIM.HZ)assert(map.changed.has(door.id));
    raid.world.tick++;
  }
  assert(!map.changed.has(door.id));
  start();
  Object.assign(a.actor,at);
  assert.equal(restart(a),null);
  raid.incident.until=0;
  stepIncidents(raid);
  step(1);
  assert(!map.outage&&!a.action&&a.stats.repairs===1);
  assert.deepEqual([...map.changed],[local.id]);
  const child=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--long'],{stdio:'inherit'});
  assert.equal(child.status,0);
  console.log('Cranks, patrols, lighting, reconnect, competing restarts, timeout and squad credit passed.');
}
