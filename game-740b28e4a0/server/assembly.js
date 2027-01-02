import { fieldPlan } from '../shared/data/logistics.js';
import { inspection } from './roster.js';
// This raid has terrain and assigned exits, but no running clock or inputs.
// The server releases the whole squad on the first tick at or after zero.
import { S2C } from '../shared/net/protocol.js';
import { SQUAD } from '../shared/tuning.js';

export function assemble(raid,total,onCancel,leaderId) {
  // What anybody in the squad offers the others. `sharedRoute` is the leader's, for a game from before v2.67.
  const routes=new Map();
  const loaded=new Set(),ready=new Set(),ink=[],rates=new Map();
  let until=Date.now()+SQUAD.GO_MOST*1000, next=0;
  const send=(p,m)=>p.conn.send({t:S2C.STAGE,id:raid.id,...m});
  function announce() {
    const left=gate.start ? Math.max(0,gate.start-Date.now()) : null;
    const list=[...raid.players.values()];
    const sharedRoute=list.flatMap(p=>p.profileId===leaderId&&routes.get(p)?.stops||[]);
    const team=list.map(p=>({name:p.name,route:routes.get(p),leader:p.profileId===leaderId,loaded:loaded.has(p),ready:ready.has(p),
      plan:total>1&&raid.mapId&&p.conn.profile?fieldPlan(p.conn.profile,raid.mapId,p.role==='scav'):undefined,
      card:p.conn.profile && inspection(p.conn.profile,p.role==='scav',p.inv,undefined,p.actor)}));
    const hires=(raid.bots||[]).filter(b=>b.employer).map(b=>({
      name:b.name,card:inspection(null,b.role==='scav',b.inv,b.actor?.level,b.actor)
    }));
    list.forEach((p,me)=>send(p,{sharedRoute,total,count:ready.size,left,team,me,hires,crew:hires.map(b=>b.name),
      transit:Math.min(350,Math.max(0,(p.conn.rtt || 0)/2))}));
  }
  function stroke(p,m,initial=false) {
    const index=[...raid.players.values()].indexOf(p);
    const key=Math.floor(Date.now()/1000),r=rates.get(p);
    if (!initial && r?.key===key && ++r.n>12) return 'Slow down a little';
    if (r?.key!==key) rates.set(p,{key,n:1});
    const {z,points,tool}=m;
    if (!Number.isInteger(z)||!raid.map.floors[z]) return 'Unknown floor';
    if (tool==='undo' || tool==='clear') {
      for (let i=ink.length-1;i>=0;i--) if(ink[i].n===index && ink[i].z===z) {
        ink.splice(i,1);
        if (tool==='undo') break;
      }
    } else {
      if (!Array.isArray(points)||points.length<2||points.length%2||points.length>160||
          points.some((v,i)=>!Number.isInteger(v)||v<0||v>(i%2?raid.map.h:raid.map.w)*10)) return 'Invalid line';
      const first=ink.findIndex(s=>s.n===index);
      if (ink.filter(s=>s.n===index).length>=16) ink.splice(first,1);
      ink.push({n:index,z,points});
    }
    for (const member of loaded) send(member,{edit:{n:index,z,tool:tool==='undo'||tool==='clear'?tool:'draw',
      ...(tool==='undo'||tool==='clear'?{}:{points})}});
    return null;
  }
  /** Whose fault, in words. Somebody who has not even reached the raid has no name here. */
  function late() {
    const slow=[...raid.players.values()].filter(p=>!loaded.has(p)).map(p=>p.name);
    if (raid.players.size<total) slow.push(slow.length?'somebody else':'Somebody');
    return slow.length ? slow.join(' and ')+' did not finish loading in time.' : 'The squad was not ready in time.';
  }
  const gate=raid.assembly={
    start:0,
    announce,
    canPrepare(conn,id){
      const p=raid.players.get(conn.id);
      if(id!==raid.id||!p||!loaded.has(p)||p.profileId!==conn.profile.id)return 'Planning is not available';
      if(gate.start)return 'Deployment countdown in progress';
      if(p.role==='scav')return 'Borrowed kits cannot be serviced';
      return null;
    },
    request(conn,m) {
      const p=raid.players.get(conn.id);
      if (m.id!==raid.id || !p) return 'That deployment has ended';
      if (m.op==='loaded') {
        if (loaded.has(p)) return null;
        loaded.add(p);
        // Replay one small message per stroke, including for a slow phone.
        for (const s of ink) send(p,{edit:s});
        if(Array.isArray(m.sketch)) for(const line of m.sketch.slice(0,16)) {
          if(line) stroke(p,{z:line.z,points:line.points},true);
        }
        // Keep lobby readiness. No loading or ready event can start a raid.
        ready.add(p);
        if (loaded.size===total){
          for(const member of loaded)delete member.conn.terrainDeadline;
          until=Date.now()+600000;
        }
      } else if (!loaded.has(p)) return 'Still loading';
      else if (m.op==='sketch') return gate.start ? 'Already deploying' : stroke(p,m);
      else if(m.op==='planRoute'){
        if(gate.start||total<2)return 'Routes are shared with a squad, before the countdown';
        if(!Array.isArray(m.stops)||m.stops.length>32||new Set(m.stops).size!==m.stops.length)return 'Invalid route';
        const allowed=new Set();
        for(const mate of raid.players.values()){
          if(!mate.conn.profile)continue;
          const {jobs,pickups,post}=fieldPlan(mate.conn.profile,raid.mapId,mate.role==='scav');
          for(const j of [...jobs,...pickups])allowed.add(j.id+'/'+j.step);
          if(post)for(const id of post.stops)allowed.add('Postmaster · Circuit '+post.round+'/'+id);
        }
        if(m.stops.some(k=>!allowed.has(k)))return 'Choose current squad objectives';
        routes.set(p,{stops:[...m.stops],best:m.best===true});
      }
      else if (m.op==='planStart') {
        // A guest may finish loading first. The leader comes from the lobby,
        // never the order of connections or a flag sent by the client.
        if (p.profileId!==leaderId) return 'Only the leader can start the raid';
        if (m.on===false) gate.start=0;
        else if (m.on!==true || ready.size!==total) return 'Wait for everyone to be ready';
        else if (!gate.start) gate.start=Date.now()+10000;
      } else if (m.op==='planReady') {
        if (p.profileId===leaderId) return 'Use Start raid when you are ready';
        if (gate.start) return m.on ? null : 'Already deploying';
        if (m.on) ready.add(p);
        else ready.delete(p);
      } else return 'Unknown request';
      announce(); next=Date.now()+1000;
      return null;
    },
    cancel(reason) {
      if (raid.assembly!==gate) return;
      raid.cancelled=true;
      raid.assembly=null;
      for(const p of raid.players.values()) {
        p.conn.raid=null;
        send(p,{error:reason});
      }
      raid.players.clear();onCancel();
    },
    advance() {
      const now=Date.now();
      if (!gate.start && now>=until) gate.cancel('Deployment cancelled. '+late());
      if (!gate.start || now<gate.start) {
        if (gate.start && now>=next) { announce(); next=now+1000; }
        return false;
      }
      raid.assembly=null;
      return true;
    }
  };
}
