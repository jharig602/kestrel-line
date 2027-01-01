import assert from 'node:assert/strict';
import {newProfile} from '../server/profiles.js';
import {assemble} from '../server/assembly.js';
import {sendRally} from '../server/rally.js';
import {createRaid,joinRaid} from '../server/raid.js';
import {questsFor} from '../shared/data/quests.js';
import {SIM} from '../shared/tuning.js';
import {fieldRoute} from '../client/ui/fieldRoute.js';
import {visibleOrders} from '../client/ui/objectiveHud.js';
import {questOrders,activityOrders} from '../client/ui/raidOrders.js';

const raid=createRaid('checkpoint',75,{populate:false}),map=raid.map;
function add(id,squad,quests){
  const profile=newProfile('Test '+id);
  profile.quests={};
  for(const q of questsFor('contractor'))if(quests.includes(q.id))
    profile.quests[q.id]={s:'active',g:q.goals.map(()=>0)};
  const conn={id,profile,log:[],send(m){this.log.push(m);}};
  return joinRaid(raid,conn,profile.name,{inv:profile.inv,role:'pmc',squad,profileId:profile.id});
}
const p=add(1,'a',['night-line-1','district-tare']),q=add(2,'a',['district-tare']);
const rows=()=>questOrders(map,p.conn.profile,'contractor',p.inv,p.pendingVisits,p.exits);
const find=name=>rows().find(t=>t.place?.startsWith(name));
const stops=['Seizure Store','Registry Office','Evidence Lockup'].map(name=>find(name).track.slice(6));
assemble(raid,2,()=>{},p.profileId);
const send=(who,op,args)=>raid.assembly.request(who.conn,{op,id:raid.id,...args});
for(const who of [q,p])assert.equal(send(who,'loaded'),null);
const offer=(who,stops)=>send(who,'planRoute',{stops});
// Anybody may offer a route (the owner asked), and everybody sees whose it is.
assert.equal(offer(q,[stops[1]]),null);
{const at=p.conn.log.at(-1);assert.deepEqual(at.team.find(m=>m.name===q.name).route,{stops:[stops[1]],best:false});assert.deepEqual(at.sharedRoute,[]);}
for(const bad of [[stops[0],stops[0]],['private'],[{x:3}],null])assert(offer(p,bad));
assert.equal(offer(p,stops),null);
assert.deepEqual(q.conn.log.at(-1).sharedRoute,stops);
assert.equal(send(p,'planRoute',{stops,best:true}),null);
assert.deepEqual(q.conn.log.at(-1).team.map(m=>m.route),[{stops,best:true},{stops:[stops[1]],best:false}]);
assert.equal(raid.assembly.start,0);
assert.equal(send(p,'planStart',{on:true}),null);
assert(offer(p,[]));
raid.assembly=null;
add(3,'b',['night-line-1']);
const route=fieldRoute(map,'contractor',stops);
function sync(){
  sendRally(raid,p);
  const team=p.conn.log.filter(m=>m.objectives).at(-1).objectives;
  assert.equal(team.length,2);
  assert(!JSON.stringify(team).includes(p.profileId));
  route.crew(team);
}
sync();
route.update([]);
const directions=route.chart([],null);
assert(directions.length>0&&directions.every(t=>t.remote&&t.label.includes(q.name)));
assert(route.chart([],directions[0].track)[0].pinned);
const event=activityOrders([],{name:'Radio',text:'Listen',at:map.extracts[0],expired:()=>expired},[]);
let expired=false;
route.update([...rows(),...event],0);
const peek=(n=1)=>route.read(null,null,n,p.actor);
assert.deepEqual(peek().items.slice(0,3).map(t=>t.step),[1,2,3]);
assert.equal(peek().primary.place,'Seizure Store');
const shared=peek().items[2];
assert.match(shared.place,/Basement/);
assert.deepEqual(shared.owners.map(o=>o.i),[p.place,q.place]);
assert.equal(visibleOrders(peek().items,peek().primary,2)[1].kind,'event');
expired=true;
assert(!peek().items.some(t=>t.kind==='event'));
const goal=stop=>[stop.split('/')[0],Number(stop.split('/')[1])];
p.conn.profile.quests["night-line-1"].g[1]=1;
q.conn.profile.quests["district-tare"].g[0]=1;
q.pendingVisits.push(["district-tare",1]);
raid.world.tick+=SIM.HZ+1;
sync();
route.update(rows(),500);
assert.match(peek(501).primary.place,/Floor 2/);
assert.match(peek(501).done,/Seizure Store/);
assert(!peek(4000).done);
assert.equal(peek().items.find(t=>t.step===3).owners.length,0);
assert(!route.read(null,true,500,p.actor).primary);
p.pendingVisits.push(goal(stops[1]));
route.update(rows(),4500);
assert.match(peek(4550).primary.place,/Basement/);
const clue={...shared,boxId:15,pickup:'Dispatch key'};
route.update([clue]);
assert.equal(route.pickups.get(15),clue.pickup);
route.update([{...clue,delivery:true}]);
assert(!route.pickups.size);
console.log('Route offers, privacy, squad credit, floor guidance, expiry, pickup hints and advancement passed.');
