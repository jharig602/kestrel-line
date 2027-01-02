// Scav bunks share a building, with separate names, equipment and leave.
import assert from 'node:assert/strict';
import { S2C, readSnapshot } from '../shared/net/protocol.js';
import { everyItem } from '../shared/items/inventory.js';
import { newProfile, useStore, saveProfile, mend } from '../server/profiles.js';
import { hello, ask } from '../server/session.js';
import { tickRaid } from '../server/raid.js';
import { forgetSquads } from '../server/squads.js';
import { hostile } from '../server/ai/brain.js';
import { going, hurryCost, scavGrade } from '../shared/data/crew.js';
import { comeBack } from '../server/crew.js';
import { damagePart } from '../shared/sim/health.js';
const files = new Map(); useStore({ read: (k) => files.get(k) ?? null, write: (k, v) => files.set(k, v), has: (k) => files.has(k), list: () => [...files.keys()] });
let i = 0; const conn = () => { const sent = []; return { id: Math.random(), rtt: 0, sent, send(m) { sent.push(m); }, close() {} }; };
const does = (c, op, a = {}) => { ask(c, { i: ++i, op, ...a }); return c.sent.filter((m) => m.t === S2C.ANSWER).at(-1).err || null; }, last = (c, t) => c.sent.filter((m) => m.t === t).at(-1);
const sign = (name, crew = 0) => { const p = newProfile(name), c = conn(); p.stations.crew = crew; mend(p); saveProfile(p); hello(c, { token: p.id, name: '' }); return { c, p: c.profile }; };
const out = (c) => c.raid.players.get(c.id), hired = (c) => c.raid.bots.filter((b) => b.employer);
const plan={map:'checkpoint',role:'scav'};
const ticks=(c,n=6)=>{for(let k=0;k<n;k++)tickRaid(c.raid);};
{
  const {p,c}=sign('Old save',2);
  Object.assign(p.crew[0],{stay:true,out:2});
  const before=structuredClone(p.crew);
  delete p.scav.crew;
  mend(p);
  const roster=structuredClone(p.scav.crew);
  assert.equal(new Set(roster.map(q=>q.name)).size,2);
  assert.deepEqual(p.crew,before);
  assert.equal(does(c,'crewStay',{role:'scav',n:0,on:true}),null);
  assert.deepEqual(going(p,1,true),[roster[1]]);
  saveProfile(p);
  const fresh=conn();
  hello(fresh,{token:p.id,name:''});
  assert.deepEqual(fresh.profile.scav.crew,[{...roster[0],stay:true},roster[1]]);
  assert.deepEqual(fresh.profile.crew,before);
  assert.equal(does(fresh,'crewStay',{role:'scav',n:0,on:false}),null);
  for(const [rep,count] of [[-1,0],[0,1],[1,2],[5,2]]){
    fresh.profile.scav.rep=rep;
    for(const players of [1,2,3,4,5,6])
      assert.equal(going(fresh.profile,players,true).length,Math.min(count,Math.max(0,4-players)));
  }
  assert.equal(scavGrade(1,5),scavGrade(1,4)+1);
}
for(const [beds,rep,count] of [[0,5,0],[1,5,1],[2,-1,0],[2,0,1],[2,1,2],[3,5,3],[3,0,1]]){
  const {p,c}=sign('Field',beds);
  p.scav.rep=rep;
  const kit=structuredClone(p.inv);
  assert.equal(does(c,'deploy',plan),null);
  const me=out(c), crew=hired(c);
  assert.equal(crew.length,count);
  assert.deepEqual(p.inv,kit);
  assert.deepEqual(crew.map(b=>b.name),going(p,1,true).map(q=>q.name));
  for(const b of crew){
    assert.equal(b.kind,'scav');
    assert.equal(b.actor.team,me.actor.team);
    assert.equal(b.actor.sector,me.actor.sector);
    assert.equal(b.inv.secure,null);
    assert(b.reviver);
    const items=[...everyItem({inv:b.inv})];
    assert(items.every(it=>!it.fir));
    if(rep>=5)assert(items.some(it=>['med-tin','med-dressings'].includes(it.id)));
    const local=c.raid.bots.find(z=>z.kind==='scav'&&!z.employer)?.actor
      || {id:-300,team:me.actor.team};
    assert(!hostile(c.raid,b.actor,local)&&!hostile(c.raid,local,b.actor));
    assert(hostile(c.raid,b.actor,{id:-301,team:'other'}));
    c.raid.outlaws.add(local.id);
    assert(hostile(c.raid,b.actor,local));
    c.raid.outlaws.delete(local.id);
    assert(!hostile(c.raid,b.actor,me.actor));
  }
  if(count!==2)continue;
  for(const op of ['hold','quiet','follow'])assert.equal(does(c,'order',{do:op,on:true}),null);
  ticks(c);
  const snap=readSnapshot(last(c,S2C.SNAPSHOT));
  assert.equal(snap.hires.length,2);
  assert(snap.hires.every(q=>q.quiet&&!q.hold));
  const [lost,kept]=crew;
  lost.actor.health.mercy=false;
  damagePart(lost.actor.health,'head',999,c.raid.rng);
  ticks(c,3);
  me.actor.health.mercy=kept.actor.health.mercy=false;
  damagePart(me.actor.health,'head',999,c.raid.rng);
  ticks(c,3);
  assert.deepEqual(p.last.detail.crew,[{name:lost.name,home:false,out:3},{name:kept.name,home:true}]);
  assert.deepEqual(p.crew.map(q=>q.out),[0,0]);
  p.crew[0].out=3;
  comeBack(p,{role:'pmc'},{seconds:400});
  comeBack(p,{role:'scav'},{seconds:60});
  assert.equal(p.scav.crew[0].out,3);
  comeBack(p,{role:'scav'},{seconds:400});
  assert.equal(p.scav.crew[0].out,2);
  does(c,'leave');
  p.money=hurryCost(p.scav.crew[0]);
  assert.equal(does(c,'crewCare',{role:'scav',n:0}),null);
  assert.equal(p.money,0);
  assert.equal(p.scav.crew[0].out,0);
  assert.equal(p.crew[0].out,2);
}

// Both browsers get the same reserved companion, regardless of load order.
const realNow=Date.now;
let clock=realNow();
Date.now=()=>clock;
try {
  for(const [beds,source] of [[[2,2],0],[[0,2],1],[[2,2,2],0],[[2,2,2,2],-1]]){
    for(const reverse of [true,false]){
      forgetSquads();
      const squad=beds.map((n,k)=>sign('Station'+k,n).c);
      const [a]=squad;
      assert.equal(does(a,'squad',{do:'make'}),null);
      const code=last(a,S2C.SQUAD).code;
      for(const c of squad.slice(1))assert.equal(does(c,'squad',{do:'join',code}),null);
      assert.equal(does(a,'squad',{do:'role',role:'scav'}),null);
      // At rep 0 one each: the leader's, and with room for two the friend's as well.
      const from=source<0?[]:squad.slice(source).slice(0,4-squad.length);
      if(squad.length===4)assert.equal(from.length,0);
      const expected=from.map(c=>c.profile.scav.crew[0].name);
      for(const c of squad.slice(1))assert.equal(does(c,'squad',{do:'ready',on:true}),null);
      assert.equal(does(a,'squad',{do:'go'}),null);
      for(const c of reverse?[...squad].reverse():squad){
        assert.deepEqual(last(c,S2C.SQUAD).crew,expected);
        assert.equal(does(c,'deploy',{...plan,squad:true,ask:true}),null);
        assert.equal(does(c,'deploy',{...plan,squad:true,countdown:true}),null);
        assert.equal(does(c,'loaded',{id:c.raid.id}),null);
        ticks(c,1);
      }
      const bots=hired(a);
      assert.deepEqual(bots.map(b=>b.name),expected);
      assert.deepEqual(bots.map(b=>b.employer.profileId),from.map(c=>c.profile.id));
      for(const c of squad){
        const stage=last(c,S2C.STAGE);
        assert.deepEqual(stage.crew,expected);
        assert.deepEqual(stage.hires,last(a,S2C.STAGE).hires);
        assert.equal(stage.hires.length,bots.length);
        for(const [n,{card}] of stage.hires.entries()){
          assert.equal(card.role,'hire');
          assert.equal(card.scav,true);
          assert.equal(card.gear.find(q=>q.slot==='primary').id,bots[n].inv.equip.primary.id);
          assert(!hostile(c.raid,bots[0].actor,out(c).actor));
        }
      }
      assert.equal(does(a,'planStart',{on:true,id:a.raid.id}),null);
      clock+=10001;
      ticks(a);
      for(const c of squad){
        const snap=readSnapshot(last(c,S2C.SNAPSHOT));
        assert.equal((snap.hires||[]).length,bots.length);
        for(const b of bots)assert(snap.mates.some(m=>m.id===b.actor.id));
      }
    }
  }
} finally { Date.now=realNow; }
console.log('Scav Bunk Room recruitment, kits, orders, hostility, recovery and shared deployment passed.');
