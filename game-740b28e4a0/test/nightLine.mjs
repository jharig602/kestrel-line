import assert from 'node:assert/strict';
import { createRaid,joinRaid,tickRaid,raidAsk } from '../server/raid.js';
import { evidenceNeeded,progress } from '../server/quests.js';
import { newProfile,useStore,saveProfile,loadProfile } from '../server/profiles.js';
import { settleContracts } from '../server/contracts.js';
import { S2C } from '../shared/net/protocol.js';
import { POSTMASTER } from '../shared/data/clothing.js';
import { circuit,postRun,routes } from '../shared/data/postmaster.js';
import { postTasks } from '../client/ui/planner.js';
import { locate } from '../shared/items/inventory.js';

const files=new Map(),store={read:k=>files.get(k)??null,write:(k,v)=>files.set(k,v)};
useStore(store);
let raid,boss;
for(let seed=1;seed<=30&&!boss;seed++){
  raid=createRaid('checkpoint',seed,{populate:true,onProgress:(p,what,info)=>
    progress(p.profile,what,info,p.pendingVisits)});
  boss=raid.bots.find(b=>b.actor.bossId==='registrar')?.actor;
}
assert(boss);
for(const b of raid.bots)if(b.actor!==boss)raid.world.actors.delete(b.actor.id);
raid.bots=raid.bots.filter(b=>b.actor===boss);
function join(id,near,active=true){
  const conn={id,send(m){if(m.t===S2C.OPENED)this.box=structuredClone(m);}};
  const p=joinRaid(raid,conn,id,{squad:'team',profileId:id});
  p.profile=newProfile(id);
  if(active)p.profile.quests['night-line-1']={s:'active',g:[0,0,0,0]};
  p.evidenceNeeded=evidenceNeeded(p.profile,'contractor');
  if(near)Object.assign(p.actor,{x:boss.x,y:boss.y+.4,z:boss.z});
  else Object.assign(p.actor,{x:boss.x+60,y:boss.y,z:boss.z});
  return p;
}
const a=join('Host',true),b=join('Guest',true),d=join('Far',false),other=join('Observer',true,false);
boss.killer={id:a.actor.id,part:'thorax'};
boss.alive=false;boss.health.alive=false;
tickRaid(raid);
const credit=p=>p.profile.quests['night-line-1'].g[2];
assert.deepEqual([a,b,d].map(credit),[1,1,0]);
assert.equal(b.stats.kills.length,0);
assert.equal(b.stats.engaged,1);
assert(b.bossCredit.has('registrar') && a.bossCredit.has('registrar') && !d.bossCredit);
const search=p=>assert.equal(raidAsk(raid,p.conn,{op:'search',id:'c'+boss.id}),null);
for(const p of [a,b,other]){
  search(p);
  assert(!p.conn.box.evidence);
  for(let i=0;i<8&&p.frisk;i++){p.frisk.left=.001;tickRaid(raid);}
}
assert(!other.conn.box.evidence);
const copy=p=>p.conn.box.evidence.items[0].item;
const first=copy(a),second=copy(b);
assert.equal(first.id,'proof-pass');
assert.equal(first.id,second.id);
assert.notEqual(first.uid,second.uid);
const take=(p,it)=>raidAsk(raid,p.conn,{op:'take',uid:it.uid});
assert(take(b,first));
for(const [p,it] of [[a,first],[b,second]]){
  assert.equal(take(p,it),null);
  while(p.action)tickRaid(raid);
  assert(locate({inv:p.inv},it.uid).item.fir);
  raidAsk(raid,p.conn,{op:'close'});search(p);
  assert(!p.conn.box.evidence);
}

let p=newProfile('Courier');
assert(!postRun(p,'checkpoint'));
p.wardrobe.owned.push(POSTMASTER.id);
const run=postRun(p,'checkpoint');
assert.equal(postTasks(raid.map,p,'contractor').length,3);
assert.deepEqual(postTasks(raid.map,p,'scav'),[]);
function settle(map,job,how='extracted',role='pmc',missing=false,short=false){
  const zones=job.stops.slice(0,missing?1:2);
  if(job.key==='zones')while(zones.length<job.target)zones.push('z'+zones.length);
  const stats={xp:0,kills:[],loot:[],looted:0,opened:0,damage:0,zones};
  if(job.key!=='zones')stats[job.key]=job.target-(short?1:0);
  const r={how,map,seconds:70,stats};
  settleContracts(p,{role},r);
  return (r.bounties||[]).filter(j=>/^(Postmaster|Circuit complete)/.test(j.name));
}
assert.equal(settle('checkpoint',run,'killed').length,0);
assert.equal(settle('checkpoint',run,'extracted','scav').length,0);
assert.equal(settle('checkpoint',run,'extracted','pmc',true).length,0);
assert.equal(settle('checkpoint',run,'extracted','pmc',false,true).length,0);
assert.deepEqual(circuit(p).cleared,[]);
for(let round=0;round<2;round++){
  for(const [i,id] of routes.entries()){
    const job=postRun(p,id);
    assert.equal(job.round,round+1);
    const gains=settle(id,job);
    assert.equal(gains.length,i===routes.length-1?2:1);
    assert.equal(gains[0].pay,job.pay);
    saveProfile(p);useStore(store);p=loadProfile(p.id);
    if(i<7){
      assert(!postRun(p,id));
      assert.equal(settle(id,job).length,0);
    }
  }
  assert.deepEqual(circuit(p),{rounds:round+1,cleared:[]});
  assert.equal(p.returns.filter(b=>b.from==='Postmaster').length,round+1);
  assert(p.wardrobe.owned.includes('coat-express'));
  assert.notDeepEqual(postRun(p,'checkpoint').stops,run.stops);
}
console.log('Squad kill credit, personal boss pockets and two persistent Postmaster circuits passed.');
