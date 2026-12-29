import assert from 'node:assert/strict';
import { SIM, ACTION } from '../shared/tuning.js';
import { mapIds } from '../shared/world/maps/index.js';
import { navFor,findPath } from '../shared/world/nav.js';
import { canTouch } from '../shared/sim/vision.js';
import { makeInventory } from '../shared/items/inventory.js';
import { createRaid,joinRaid,rejoin,raidAsk,tickRaid } from '../server/raid.js';
import { dispatchInfo, payDispatch, finishStop } from '../server/courier.js';
import { settleContracts } from '../server/contracts.js';
import { courierTask,taskPin } from '../client/ui/courier.js';

const socket=id=>({id,log:[],send(m){this.log.push(m);}});
const join=(r,id=1,squad=null,role='pmc')=>joinRaid(r,socket(id),'Runner '+id,{inv:makeInventory(),squad,role,profileId:'user'+id});
for(const map of mapIds()){
  const routes=new Set();
  for(let seed=1;seed<=12;seed++){
    const r=createRaid(map,seed,{events:true}),p=join(r),nav=navFor(r.map);
    const legs=p.courier.legs;
    assert.equal(new Set(legs.map(l=>l.id)).size,3);
    routes.add(legs[0].id);
    let last=p.actor;
    for(const leg of legs){
      const c=r.containers.get(leg.id);
      assert(!c.evidence&&!c.locked&&c.kind!=='safe');
      assert(findPath(nav,last,leg.at)?.length>1);
      assert(canTouch(r.map,leg.at,c,ACTION.REACH));
      last=leg.at;
    }
    const info=dispatchInfo(p);
    assert.equal(info.legs,undefined);
    const task=courierTask(info,()=>0)[0];
    assert.equal(taskPin(r.map,task).id,'courier');
    assert.equal(taskPin(r.map,{...task,reached:true}),undefined);
  }
  assert(routes.size>=3);
}
const r=createRaid('checkpoint',104,{events:true});
const p=join(r,1,'amber'),mate=join(r,2,'amber'),other=join(r,3,'blue'),late=join(r,4,'amber');
assert(!join(r,5,'green','scav').courier);
assert(!join(createRaid('checkpoint',1)).courier);
const [a,b,c]=p.courier.legs;
const ask=(who,id)=>assert.equal(raidAsk(r,who.conn,{op:'search',id}),null);
const step=n=>{for(let k=0;k<n;k++)tickRaid(r);};
const move=(who,leg)=>Object.assign(who.actor,leg.at);
assert(raidAsk(r,p.conn,{op:'search',id:a.id}));
move(p,a);move(mate,a);move(other,a);move(late,a);late.actor.health.down=true;
ask(p,a.id);step(4*SIM.HZ);
assert.deepEqual([p,mate,other,late].map(q=>q.courier.stage),[1,1,0,0]);
assert.equal(raidAsk(r,p.conn,{op:'close'}),null);
move(p,b);move(mate,b);
finishStop(r,p,r.containers.get(b.id)); // a normal search cannot skip the upload
assert.equal(p.courier.stage,1);
ask(p,b.id);step(SIM.HZ);assert.equal(p.action.kind,'relay');
move(p,a);step(2);assert(!p.action);assert.equal(p.courier.stage,1);
move(p,b);ask(p,b.id);p.stats.taken++;step(1);assert(!p.action);
ask(p,b.id);step(6*SIM.HZ-2);assert.equal(p.courier.stage,1);
step(4);assert.equal(p.courier.stage,2);assert.equal(mate.courier.stage,2);
assert.equal(courierTask(dispatchInfo(p),()=>p.courier.until-65*SIM.HZ)[0].timer(),'1:05');
const replacement=socket(9);
assert(rejoin(r,p.profileId,replacement));
assert.equal(replacement.log[0].courier.until,p.courier.until);
move(p,c);move(mate,a);
r.containers.get(c.id).seenBy=new Set([p.actor.id]);
ask(p,c.id);assert.equal(p.courier.stage,3);assert.equal(mate.courier.stage,2);
mate.courier.until=r.world.tick+1;
step(2);assert(mate.courier.closed);assert.equal(dispatchInfo(mate).pay,6500);
move(mate,c);ask(mate,c.id);step(4*SIM.HZ);
assert.equal(mate.courier.stage,2);
const profile={money:0},result=(map='checkpoint',how='extracted')=>({map,how,stats:{xp:0,kills:[],zones:[],loot:[],looted:0},bounties:[]});
const lost=result('checkpoint','killed');
payDispatch(profile,mate,lost);
assert(lost.courier.lost);assert.equal(profile.money,0);
const report=result();
p.squad=null;
settleContracts(profile,p,report);
assert.equal(profile.money,18000);assert.equal(report.stats.xp,475);
payDispatch(profile,p,report);assert.equal(profile.money,18000);
const deliver=(map,stage=3)=>payDispatch(profile,{courier:{stage}},result(map));
deliver('checkpoint');assert.equal(profile.money,30500);
deliver('relay',1);deliver('relay',2);assert.equal(profile.money,39500);assert(!profile.courierLog.relay);
for(const map of mapIds())if(map!=='checkpoint')deliver(map);
assert.equal(profile.money,39500+7*18000+21000);
deliver('relay');assert.equal(profile.money,39500+7*18000+21000+12500);
console.log('Courier passed · 96 routes across 8 maps, shared stops, interrupted relays, reconnect, expiry and one-time rewards.');
