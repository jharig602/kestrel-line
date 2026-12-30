import assert from 'node:assert/strict';
import { SIM, ACTION } from '../shared/tuning.js';
import { dressing,stabilize } from '../server/mates.js';
import { makeItem,itemDef,itemsWhere } from '../shared/items/registry.js';
import { addToGrid,makeInventory,makeInvGrid } from '../shared/items/inventory.js';
import { mapIds } from '../shared/world/maps/index.js';
import { createRaid,tickRaid,joinRaid,raidAsk } from '../server/raid.js';
import { stepIncidents,startIncident } from '../server/incidents.js';
import { gunXP,modelKey,trainingOf,mastery,credit } from '../shared/data/training.js';
import { newProfile,perksOf,useStore,mend } from '../server/profiles.js';
import { chapter,campaign } from '../shared/data/line.js';
import { settleContracts } from '../server/contracts.js';
import { buy } from '../server/economy.js';
import { rotation,reserve,remaining,askPrice } from '../shared/data/rotation.js';
import { trader,offerFor } from '../shared/data/traders.js';

function join(raid,id,squad){
  const inv=makeInventory();
  inv.pockets=makeInvGrid(5,3);
  for(const k of ['med-bandage','med-kick'])addToGrid(inv.pockets,makeItem(k));
  return joinRaid(raid,{id,log:[],send(m){this.log.push(m);}},'Rescuer '+id,{inv,squad,profileId:'rescue'+id});
}
const drop=(raid,item,x,y,z)=>{
  const id='freight'+(raid.cargoNumber=(raid.cargoNumber||0)+1);
  raid.ground.set(id,{item,x,y,z,id});
  return id;
};
const move=(p,{x,y,z})=>Object.assign(p.actor,{x,y,z});
for(const map of mapIds()){
  const raid=createRaid(map,246,{events:true});
  const p=join(raid,1,'alpha'),q=join(raid,2,'alpha'),other=join(raid,3,'beta');
  const start=kind=>startIncident(raid,{kind,seed:43,at:0,until:140},drop);
  start('convoy');
  const first=structuredClone(raid.incident);
  assert.equal(raid.ground.get(first.cargo).dispatch,'convoy');
  if(map==='checkpoint'){
    raid.ground.delete(first.cargo);
    stepIncidents(raid,drop);
    assert.deepEqual(raid.incident.point,first.next);

  }
  raid.world.tick=55*SIM.HZ;
  stepIncidents(raid,drop);
  assert.deepEqual(raid.incident.point,first.next);assert.notDeepEqual(first.point,first.next);
  assert.notEqual(raid.incident.cargo,first.cargo);
  const count=map==='checkpoint'?1:2;
  assert.equal(raid.ground.size,count);
  assert.equal(p.conn.log.at(-1).incident.text.includes('Stop 2'),true);
  start('ambush');
  assert(raid.ground.get(raid.incident.cargo).item.pack.items.length>=4);
  start('hold');
  const point=raid.incident.point;
  for(const v of [p,q,other])move(v,point);
  const advance=n=>{for(let i=0;i<n;i++){raid.world.tick++;stepIncidents(raid,drop);}};
  advance(3*SIM.HZ);
  assert.equal(raid.incident.hold,0);
  other.actor.z++;
  advance(7*SIM.HZ);
  assert(!raid.incident.cargo);
  advance(2*SIM.HZ);
  assert(raid.incident.cargo);
  assert(p.stats.fieldEvent&&q.stats.fieldEvent&&!other.stats.fieldEvent);
  assert.equal(raid.ground.size,count+2);
  const id=raid.incident.cargo;
  move(other,point);
  assert.equal(raidAsk(raid,other.conn,{op:'search',id}),null);
  while(other.action)tickRaid(raid);
  if(other.open===id){
    assert(!other.stats.fieldEvent);
    const uid=raid.ground.get(id).item.pack.items[0].item.uid;
    assert.equal(raidAsk(raid,other.conn,{op:'take',uid}),null);
  }
  while(other.action)tickRaid(raid);
  assert(other.stats.fieldEvent);
}
{
  const raid=createRaid('checkpoint',723,{populate:true});
  startIncident(raid,{kind:'ambush',seed:23,at:0,until:120},drop);
  assert(raid.bots.some(b=>['investigate','camp'].includes(b.state)));
}
{
  const r=createRaid('checkpoint',234);
  const p=join(r,1,'a'),q=join(r,2,'a'),out=join(r,3,'b');
  move(q,p.actor);move(out,p.actor);
  q.actor.health.down=true;tickRaid(r);
  const ask=(op,who=p)=>raidAsk(r,who.conn,{op,id:q.actor.id});
  assert(ask('stabilize',out));assert(ask('carry'));
  const left=q.down.left,bandage=p.inv.pockets.items[0].item;
  assert.equal(ask('stabilize'),null);assert.equal(ask('cancel'),null);
  assert.equal(bandage.left,2);
  assert.equal(ask('stabilize'),null);
  for(let i=0;i<3*SIM.HZ;i++)tickRaid(r);
  assert(q.down.stable&&q.down.left>left+26);
  assert.equal(bandage.left,1);assert(ask('stabilize'));
  // Everything that stops a bleed will do, the cheap things first, and a kit pays for it out of its points.
  {
    const kept=p.inv.pockets.items,most=q.down.left;
    const having=(...items)=>{p.inv.pockets.items=items.map((item,i)=>({item,x:i,y:0}));return dressing(p);};
    const all=itemsWhere(d=>d.type==='med'&&d.fixes?.some(f=>/bleed/.test(f)));
    assert(all.length>12);
    for(const d of all){
      const it=makeItem(d.id),had=it.left;
      assert.equal(having(it),it,d.id);
      q.down.stable=false;assert(stabilize(p,q,it.uid),d.id);
      assert.equal(had-it.left,d.pool?ACTION.BLEED_COST:1,d.id);
    }
    assert.equal(having(makeItem('med-satchel'),makeItem('aid-stopline-gauze')).id,'aid-stopline-gauze');
    assert.equal(having(makeItem('med-splint')),undefined);
    const empty=makeItem('med-tin');empty.left=ACTION.BLEED_COST-1;assert.equal(having(empty),undefined);
    p.inv.pockets.items=kept;q.down.left=most;
  }
  assert.equal(ask('carry'),null);assert(p.carrying);
  assert(ask('help'));assert.equal(ask('tow'),null);assert(!p.towing);
  assert.equal(ask('carry'),null);p.stats.taken++;
  tickRaid(r);assert(!p.towing);
  assert.equal(ask('help'),null);
  for(let i=0;i<10*SIM.HZ;i++)tickRaid(r);
  assert(!q.down);assert.equal(p.stats.lifts,1);
}
const files=new Map();
useStore({read:k=>files.get(k),write:(k,v)=>files.set(k,v)});
const profile=newProfile('Night');
const gains={};
for(let i=0;i<5;i++)gunXP(gains,'carbine-line','hit');
credit(profile.skills,gains);mend(profile);
assert.equal(profile.skills[modelKey('carbine-line')],100);
const a={training:trainingOf(profile.skills)};
assert.equal(mastery(a,'carbine-line'),1.5);
assert.equal(mastery(a,'carbine-slate'),1);
const day=rotation();
const handler=['vessel','ridgeway'].map(trader).find(t=>t.stock.some(row=>row.includes(day.short)));
const price=askPrice(1,day.short);
profile.money=500000;
assert(buy(profile,handler.id,day.short,1,price+1));
for(let n=3;n>0;n--){
  assert.equal(remaining(profile),n);
  assert.equal(buy(profile,handler.id,day.short,1,price),null);
}
assert.match(buy(profile,handler.id,day.short,1),/shortage/);
assert(reserve(profile,[{id:day.short,n:1}]));
const tomorrow=rotation(Date.now()+86400000);
assert.equal(remaining(profile,tomorrow),3);
const buyer=['vessel','ridgeway'].map(trader).find(t=>offerFor(t,1,makeItem(day.wanted)));
const it=makeItem(day.wanted);
assert(offerFor(buyer,1,it,day)>offerFor(buyer,1,it,tomorrow));
assert(askPrice(1,day.deal)<itemDef(day.deal).price);
const base=perksOf(profile);
const settle=(role,how)=>settleContracts(profile,{role},{how,seconds:190,stats:{
  xp:0,zones:[1,2,3,4,5],kills:[{weapon:'carbine-line'},{weapon:'smg-rattle'}],
  damage:200,loot:[],looted:85000,fieldEvent:true,opened:5
}});
settle('scav','extracted');settle('pmc','dead');assert.equal(chapter(profile),0);
for(const [i,row] of campaign.entries()){
  settle('pmc','extracted');mend(profile);
  assert.equal(chapter(profile),i+1);
  assert.equal(profile.returns.at(-1).items[0].id,row[4]);
}
const n=profile.returns.length;
settle('pmc','extracted');assert.equal(profile.returns.length,n);
const upgraded=perksOf(profile);
assert(upgraded.search<base.search&&upgraded.heal<base.heal&&upgraded.carry===base.carry+2);
console.log('Radio events, response, rescue, mastery, limited stock, demand and campaign persistence passed');
