import { partMax } from '../shared/sim/health.js';
import { conditionOf } from '../shared/data/recovery.js';
// Exercise duo hiring (two seats, one each, or both from whoever has somebody) through the lobby, planning countdown and both clients.
import assert from 'node:assert/strict';
import { S2C, readSnapshot } from '../shared/net/protocol.js';
import { everyItem } from '../shared/items/inventory.js';
import { newProfile, useStore, saveProfile, mend } from '../server/profiles.js';
import { hello, ask } from '../server/session.js';
import { tickRaid } from '../server/raid.js';
import { forgetSquads } from '../server/squads.js';

const files = new Map(); useStore({ read: (k) => files.get(k) ?? null, write: (k, v) => files.set(k, v), has: (k) => files.has(k), list: () => [...files.keys()] });
let i = 0; const conn = () => { const sent = []; return { id: Math.random(), rtt: 0, sent, send(m) { sent.push(m); }, close() {} }; };
const does = (c, op, a = {}) => { ask(c, { i: ++i, op, ...a }); return c.sent.filter((m) => m.t === S2C.ANSWER).at(-1).err || null; }, last = (c, t) => c.sent.filter((m) => m.t === t).at(-1);
const sign = (name, crew = 0) => { const p = newProfile(name), c = conn(); p.stations.crew = crew; mend(p); saveProfile(p); hello(c, { token: p.id, name: '' }); return { c, p: c.profile }; };

const realNow=Date.now;
let clock=realNow();
Date.now=()=>clock;
try {
  for(const [leader,partner,source] of [[1,0,0],[1,1,0],[0,1,1],[1,1,1],[0,0,-1],[3,3,0],[2,3,1]])
    for (const reverse of [false,true]) {
      forgetSquads();
      const duo=[sign('North',leader),sign('South',partner)];
      const [a,b]=duo.map(d=>d.c);
      assert.equal(does(a,'squad',{do:'make'}),null);
      const code=last(a,S2C.SQUAD).code;
      assert.equal(does(b,'squad',{do:'join',code}),null);
      if (source===1) for(const n of duo[0].p.crew.keys()) assert.equal(does(a,'crewStay',{n,on:true}),null);
      b.profile.body={at:clock,food:57.7,water:26.3,parts:{leftFoot:{hp:8,knit:1}}};
      b.profile.inv.equip.primary.fouling=62.7;
      Object.assign(b.profile.sides.contractor,{raids:15,out:9,kills:20,died:5,missing:1,streak:3});
      assert.equal(does(b,'squad',{do:'ready',on:true}),null);
      const lobby=last(a,S2C.SQUAD).members[1].card;
      assert.equal(lobby.role,'contractor');
      assert.deepEqual(lobby.vitals,{health:Math.floor(100*conditionOf(b.profile.body)),food:57,water:26,
        injuries:[['leftFoot',8,partMax('leftFoot'),true]]});
      assert.equal(lobby.gear.find(g=>g.slot==='primary').fouling,62);
      assert.equal(b.profile.inv.equip.primary.fouling,62.7);
      assert.deepEqual(lobby.stats,{raids:15,out:9,kills:20,died:5,missing:1,streak:3});
      assert.equal(lobby.gear.find(row=>row.slot==='primary').id,b.profile.inv.equip.primary.id);
      assert(!JSON.stringify(lobby).includes(b.profile.id));
      assert(!JSON.stringify(lobby).match(/"(uid|keys|pack|money|stash|secure|fir|pockets|token)"/));
      assert.equal(does(a,'squad',{do:'go'}),null);
      // One each in turn from the leader on, whoever stays home left out. Two of one name only if nobody else can come.
      const pairs=[],home=source===1?duo[0]:null;
      for(const twice of [false,true]) for(let n=0;n<4;n++) for(const d of duo) if(d!==home && pairs.length<2){
        const q=d.p.crew.find(q=>!pairs.some(x=>x.q===q) && (twice || !pairs.some(x=>x.q.name===q.name)));
        if(q)pairs.push({q,d});
      }
      const inOrder=duo.flatMap(d=>d.p.crew.filter(q=>pairs.some(x=>x.q===q)).map(q=>({q,d})));
      const expected=inOrder.map(x=>x.q.name),owners=inOrder.map(x=>x.d.p.id);
      if(leader && partner && source===0 && new Set(duo.flatMap(d=>d.p.crew.map(q=>q.name))).size>1 && duo[0].p.crew[0].name!==duo[1].p.crew[0].name) assert.equal(new Set(owners).size,2,'one each');
      assert.equal(expected.length,source<0?0:Math.min(2,(source?0:leader)+partner),'as many as there is room for');
      for(const c of reverse?[b,a]:[a,b]){
        assert.deepEqual(last(c,S2C.SQUAD).crew,expected);
        const plan={map:'checkpoint',role:'pmc',squad:true};
        assert.equal(does(c,'deploy',{...plan,ask:true}),null);
        assert.equal(does(c,'deploy',{...plan,countdown:true}),null);
        assert.equal(does(c,'loaded',{id:c.raid.id}),null);
        tickRaid(c.raid);
      }
      for(const c of [a,b]){
        const stage=last(c,S2C.STAGE);
        assert.deepEqual(stage.crew,expected);
        assert.deepEqual(stage.hires.map(h=>h.name),expected);
        for(const [n,hire] of stage.hires.entries()){
          assert.equal(hire.card.role,'hire');
          assert(hire.card.gear.length);
          const actor=a.raid.bots.filter(q=>q.employer)[n].actor;
          assert.deepEqual(hire.card.vitals,{health:100,food:Math.floor(actor.food),water:Math.floor(actor.water),injuries:[]});
          assert(!hire.card.stats);
        }
        assert.equal(stage.team[stage.me].name,c.profile.name);
        const shown=stage.team.find(m=>m.name===b.profile.name).card;
        assert.deepEqual(shown,{...lobby,face:b.raid.players.get(b.id).actor.face});
        assert.deepEqual(shown.wear,b.raid.players.get(b.id).actor.wear);
        assert(!JSON.stringify(stage).includes(b.profile.id));
      }
      assert.equal(does(a,'planStart',{on:true,id:a.raid.id}),null);
      const raid=a.raid;
      clock+=10001;
      for(let n=0;n<6;n++)tickRaid(raid);
      const hired=raid.bots.filter(bot=>bot.employer);
      assert.deepEqual(hired.map(bot=>bot.name),expected,'duo '+[leader,partner,source,reverse]);
      assert.deepEqual(hired.map(bot=>bot.employer.profileId),owners);
      for(const bot of hired) for(const item of everyItem({inv:bot.inv})) assert(!item.fir);
      for(const c of [a,b]){
        const snap=readSnapshot(last(c,S2C.SNAPSHOT));
        assert.equal((snap.hires||[]).length,expected.length);
        for (const bot of hired) assert(snap.mates.some(m=>m.id===bot.actor.id));
      }
    }
} finally { Date.now=realNow; }
console.log('Kestrel Crossing duo deployments and both player snapshots passed.');
