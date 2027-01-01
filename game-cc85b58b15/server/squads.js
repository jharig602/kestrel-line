import { lineReport } from '../shared/sim/lineEffects.js';
import {pendingSoak,soakMs,repPeriod,maxSweeps} from '../shared/data/training.js';
import { walkable, onMat, stops } from '../shared/camp.js';
import { inspection } from './roster.js';
import { coatShown } from './coat.js';
import { clearTrade, tradeView, swap } from './swap.js';
import { sharePlan } from '../shared/data/logistics.js';
/**
 * People who go in together. A squad is a number to pass on, up to SQUAD.MOST people, and one raid at a time.
 *
 * It belongs to the menu, not to the raid: the raid is only told that these players are on one side (`squad` in joinRaid),
 * and the squad is still there when they are back. Nothing here is saved. Profile ids are logins, so no message to one person
 * may hold another's: they are only ever told a name and a place in the list.
 */
import { going, room } from '../shared/data/crew.js';
import { reviverIn } from './mates.js';
import { SQUAD, SIM } from '../shared/tuning.js';
import { LONG, SIGNS, newCode, restLeft, restSays, wrongAgain } from '../shared/number.js';
import { S2C } from '../shared/net/protocol.js';
import { mapDef, mapIds } from '../shared/world/maps/index.js';
import { levelAs } from '../shared/data/sides.js';
import { openRaid } from './matchmaker.js';
import { raidExpired } from './raid.js';

const squads = new Map(), tries = new Map();
let reach = () => null, load = () => null, mayGo = () => null, persist;
/** `reach(id)` is their connection, `load(id)` their profile, `mayGo(profile, map, scav)` why they cannot go there, or null. */
export function useSquads(o) { ({ reach, load, mayGo, persist } = o); }

const of = (id) => { for (const s of squads.values()) if (s.members.some((q) => q.id === id)) return s; return null; };
const nameOf = (id) => load(id)?.name || 'Somebody';
const inRaid = (id) => !!reach(id)?.raid;
/** Is there a raid they could still walk into? Once each: dying does not put you back at the start of it. */
const late = (s, id) => !!s.raid && !s.raid.assembly && !s.raid.been.has(id) && s.raid.world.phase === 'running' && s.raid.world.tick < SQUAD.LATE * SIM.HZ && !raidExpired(s.raid)
  && [...s.raid.players.values()].some((p) => !p.over);

// Use roster order, never browser load order. Only names go on the wire.
function crewPlan(s) {
  // One each in turn, the leader first, until there are four of you: with two players that is one each. Whoever has nobody
  // to bring leaves the seat to the next. Somebody with a name you already have only if nobody else can come.
  const rosters=s.members.map(member=>{
    const p=reach(member.id)?.profile || load(member.id);
    return {owner:member.id,can:p?going(p,1,s.role==='scav').map(q=>q.name):[],come:new Set()};
  });
  const most=room(s.members.length),count=()=>rosters.reduce((n,r)=>n+r.come.size,0);
  const known=name=>rosters.some(r=>r.come.has(name));
  for(const twice of [false,true]) for(let more=true;more && count()<most;){
    more=false;
    for(const r of rosters){
      const name=count()<most && r.can.find(n=>!r.come.has(n) && (twice || !known(n)));
      if(name){r.come.add(name);more=true;}
    }
  }
  const by=rosters.filter(r=>r.come.size).map(r=>({owner:r.owner,names:r.can.filter(n=>r.come.has(n))})),names=by.flatMap(b=>b.names);
  return names.length?{names,by}:null;
}

function view(s, id, plans) {
  const scav = s.role === 'scav';
  return {
    trade:tradeView(s,id),
    crew:(s.going && (!s.raid || s.raid.assembly) && s.going.until>Date.now()
      ? s.going.crew : crewPlan(s))?.names || [],
    update:s.update ? {n:s.update.n,stage:s.update.stage} : null,
    refresh: s.refresh ? (s.refresh.size === s.members.length ? 'now' : 'vote') : null,
    t: S2C.SQUAD, code: s.code, map: s.map, role: s.role, most: SQUAD.MOST, more: SQUAD.MORE,
    members: s.members.map((q, i) => { const p = load(q.id); return { n: i, plan:plans?.[i]?.plan, card:plans?.[i]?.card, agreed: !!s.refresh?.has(q.id), friend: q.id === id ? undefined : q.friend, carded: q.id === id ? !!q.friend : undefined, seat:q.seat, name: p?.name || '', level: p ? levelAs(p, scav ? 'scav' : 'contractor') : 0,
      coatAt: scav ? p?.scav.at || 0 : 0, gun: scav ? null : p?.inv.equip.primary?.id || p?.inv.equip.secondary?.id || p?.inv.equip.sidearm?.id || null, revive: !scav && !!p && !!reviverIn(p.inv), ready: q.ready, leader: i === 0, you: q.id === id, here: !!reach(q.id), raid: inRaid(q.id) }; }),
    going: s.going && (!s.raid || s.raid.assembly) && s.going.who.has(id) && Date.now() < s.going.until ? { n: s.going.n, map: s.going.map, role: s.going.role } : null, lateRole: s.going?.role, late: late(s, id) ? s.raid.mapId : null,
  };
}
export function tell(s) {
  const plans=s.members.map(q=>{
    const p=reach(q.id)?.profile;
    const scav=s.role==='scav';
    return p?.inv && p?.scav ? {
      // Everybody's next borrowed kit is settled, so the squad can look at each other's before going. The face is part of it.
      plan:sharePlan(p,s.map,scav),card:scav?inspection(p,true,coatShown(p).inv,undefined,{face:coatShown(p).face}):inspection(p,false,p.inv)
    } : null;
  });
  for(const q of s.members) reach(q.id)?.send(view(s,q.id,plans));
}
// Positions shift as people leave. Never retarget a letter to a replacement.
export function teammate(id, code, seat) {
  const s = of(id);
  if (!s || s.code !== code) return null;
  const q = s.members.find(m => m.seat === seat && m.id !== id);
  return q && reach(q.id);
}
// This short-lived pose is private to the current squad. The connection
// supplies the identity, the roster supplies the seat. No profile writes,
// roster redraws or raid state pass through this channel.
// Transient visual cues only. Awards and recovery still go through session.js.
function campActivity(conn,x,y,activity){
  if(!Array.isArray(activity))return;
  const [id,ms]=activity;
  if(typeof id!=='string'||!Number.isSafeInteger(ms)||ms<0)return;
  if(id==='tub'){
    if(ms<soakMs&&pendingSoak(conn.profile)&&Math.hypot(x-stops.tub[0],y-stops.tub[1])<.21)return [id,ms,0];
    return;
  }
  const set=conn.gymSet;
  if(!set||set.profile!==conn.profile.id||set.id!==id||!Object.hasOwn(repPeriod,id))return;
  const duration=repPeriod[id]*maxSweeps,elapsed=Date.now()-set.started;
  if(ms>=duration||ms>elapsed+100||elapsed>duration+5000||Math.hypot(x-stops.gym[0],y-stops.gym[1])>=.21)return;
  return [id,ms,set.seed];
}
export function campWalk(conn,{code,x,y,aim,out,activity}) {
  const id=conn.profile.id,s=of(id);
  if(!s || s.code!==code || reach(id)!==conn)return null;
  const me=s.members.find(q=>q.id===id);
  if(out || conn.raid){delete me.camp;return null;}
  if(!walkable(x,y)||!Number.isFinite(aim)||Math.abs(aim)>Math.PI)return null;
  const now=performance.now();
  me.camp={x,y,aim,at:now,activity:campActivity(conn,x,y,activity)};
  const others=[];
  for(const q of s.members){
    const c=q.camp;
    if(q===me || !c || now-c.at>1800 || !reach(q.id) || inRaid(q.id))continue;
    const pose=[q.seat,c.x,c.y,c.aim],drill=reach(q.id).drill;
    if(onMat(c.x,c.y) && drill?.line?.code===s.code)pose.push(lineReport(drill,Date.now()));
    if(c.activity){
      const [id,ms,seed]=c.activity;
      const age=ms+Math.round(now-c.at);
      if(age<(id==='tub'?soakMs:repPeriod[id]*maxSweeps))pose.push(null,[id,age,seed]);
    }
    others.push(pose);
  }
  return others;
}
export const inSquad = (id) => !!of(id);
/** Something about them changed: their name, their gun, whether they are here. */
export function changed(id) { const s = of(id); if (s) tell(s); }

export function trade(conn,other,m) {
  const s=of(conn.profile.id);
  if(!s||s.refresh||s.update||s.going?.until>Date.now())return 'Trade when the lobby is idle';
  const err=swap(s,conn,other,m);
  tell(s);
  return err;
}
function leave(id) {
  clearTrade(of(id),id);
  const s = of(id); if (!s) return;
  if (s.going?.who.has(id) && (!s.raid || s.raid.assembly)) cancelLaunch(s);
  s.refresh = null;
  s.members = s.members.filter((q) => q.id !== id);
  reach(id)?.send({ t: S2C.SQUAD, code: null });
  if (s.members.length) tell(s); else squads.delete(s.code);
}

/** Gone without a word. They have a while to come back before the place is given up. */
export function away(id) {
  clearTrade(of(id),id);
  const s = of(id); if (!s) return;
  if (s.going?.who.has(id) && (!s.raid || s.raid.assembly)) cancelLaunch(s);
  if (s.update?.stage==='check') s.update=null;
  s.refresh = null;
  const q=s.members.find(q=>q.id===id);
  q.ready=false;delete q.camp;tell(s);
  setTimeout(() => { if (!reach(id)) leave(id); }, SQUAD.AWAY * 1000).unref?.();
}
/** Here, or here again: they need telling what they are in. */
export function back(id) { const s = of(id); if (s) tell(s); }

// A new browser worker can restore its own empty lobby. Peers still join normally.
export function restoreLobby(p, {code,map,role}) {
  if (of(p.id) || squads.has(code) || typeof code!=='string' || code.length!==LONG ||
      [...code].some(c=>!SIGNS.includes(c)) || !mapIds().includes(map) || !['pmc','scav'].includes(role)) return 'Cannot recover this lobby';
  const s = { code, map, role, serial:1, members:[{id:p.id,seat:1,ready:false}], going:null,raid:null,n:0,out:new Set() };
  squads.set(code,s); tell(s); return null;
}
// Keep the lobby fixed until every browser has received its save, checked
// its rejoin ticket and fetched the same build. No guest vote is required.
let serial=0;
export const updating=id=>!!of(id)?.update;
const available=s=>!s.raid?.assembly && (s.raid || !(s.going?.until>Date.now())) &&
  s.members.every(q=>{const c=reach(q.id);return c && !c.raid && !c.drill;});
function cancelUpdate(s) {
  s.update=null;
  tell(s);
}
const DO = {
  forceUpdate(p,m,s) {
    if (s.members[0].id!==p.id || !reach(p.id)?.localOwner || s.members.length<2) return 'Only the host can update the squad';
    if (!available(s)) return 'Wait for everyone to return to the lobby';
    const update=s.update={n:++serial,acks:new Set(),stage:'check'};
    for (const q of s.members) {
      const c=reach(q.id);
      persist?.(c.profile);
      c.flushSave?.();
    }
    tell(s);
    setTimeout(()=>{ if(s.update===update) cancelUpdate(s); },15000).unref?.();
    return null;
  },
  updateCheck(p,m,s) {
    const check=s.update;
    if (check?.stage!=='check' || check.n!==m.n) return 'Update expired';
    if (!available(s) || typeof m.build!=='string' || !/^game-[a-f0-9]{10}$/.test(m.build) ||
        (check.build && check.build!==m.build)) {
      cancelUpdate(s);
      return null;
    }
    check.build=m.build;
    check.acks.add(p.id);
    if(check.acks.size===s.members.length) {
      check.stage='reload';
      for(const q of s.members) q.ready=false;
      tell(s);
    }
    return null;
  },
  refresh(p,m,s) {
    if (s.members[0].id!==p.id || !reach(p.id)?.localOwner || s.members.length<2 || s.refresh) return 'Only the host can request a refresh';
    if (s.members.some(q=>!reach(q.id) || inRaid(q.id)) || (!s.raid && s.going?.until>Date.now())) return 'Wait for everyone to return';
    s.refresh = new Set([p.id]);
    for(const q of s.members) q.ready=false;
    tell(s); return null;
  },
  agree(p,m,s) {
    if(!s.refresh || s.members.some(q=>!reach(q.id) || inRaid(q.id))) return 'Refresh cancelled';
    s.refresh.add(p.id);
    if(s.refresh.size===s.members.length) for(const q of s.members) reach(q.id)?.flushSave?.();
    tell(s); return null;
  },
  decline(p,m,s) { s.refresh=null; tell(s); return null; },
  make(p) {
    leave(p.id); let code; do code = newCode(); while (squads.has(code));
    return restoreLobby(p,{code,map:'checkpoint',role:'pmc'});
  },
  join(p, m) {
    // Nobody gets to sit there and guess.
    const now = Date.now(), rest = restLeft(tries.get(p.id), now); if (rest) return restSays(rest);
    const s = squads.get(String(m.code || '').toUpperCase().replace(/[^A-Z\d]/g, ''));
    if (!s) { tries.set(p.id, wrongAgain(tries.get(p.id), now)); return 'No squad has that code'; }
    tries.delete(p.id); if (s.members.some((q) => q.id === p.id)) return null;
    if (s.update) return 'Squad update in progress';
    if (s.raid?.assembly) return 'The squad is loading';
    if (s.out.has(p.id)) return 'They took you out of that squad';
    if (s.members.length >= SQUAD.MOST) return 'That squad is full';
    leave(p.id); s.refresh=null; s.members.push({ id: p.id, seat:++s.serial, ready: false }); tell(s); return null;
  },
  /** How the others can ask to be friends (client/friendLines.js). An address and a key anybody may see, and nothing to do with the login. */
  card(p, m, s) {
    if (!/^[2-9A-HJKMNP-Z]{16}$/.test(m.card?.code) || !/^B[A-Za-z0-9_-]{86}$/.test(m.card?.key)) return 'That is not a friend card';
    s.members.find((q) => q.id === p.id).friend = { code: m.card.code, key: m.card.key }; tell(s); return null;
  },
  leave(p) { leave(p.id); return null; },
  role(p, m, s) {
    if (s.members[0].id !== p.id) return 'The leader chooses the squad role';
    if (!['pmc','scav'].includes(m.role)) return 'Choose a squad role';
    if (s.role === m.role) return null;
    if (s.members.some(q=>inRaid(q.id))) return 'Wait for the squad to return';
    s.role = m.role;
    s.going = null; s.raid = null;
    for (const q of s.members) q.ready = false;
    tell(s);
    return null;
  },
  ready(p, m, s) { const why = m.on && mayGo(p, s.map, s.role === 'scav'); if (why) return why; s.members.find((q) => q.id === p.id).ready = !!m.on; tell(s); return null; },
  map(p, m, s) {
    if (s.members[0].id !== p.id) return 'The leader picks the place'; if (!mapIds().includes(m.map)) return 'No such place'; if (s.map === m.map) return null;
    // They said yes to somewhere else.
    s.map = m.map; for (const q of s.members) q.ready = false; tell(s); return null;
  },
  out(p, m, s) { if (s.members[0].id !== p.id) return 'Only the leader can do that'; const q = s.members[m.n | 0]; if (!q || q.id === p.id) return 'Nobody there';
    // A guest has to ring and be let in again. On a shared server the number is all there is, and a slip of the finger should not be for good.
    if (reach(q.id)?.guest) s.out.add(q.id); leave(q.id); return null; },
  go(p, m, s) {
    if (s.members[0].id !== p.id) return 'The leader says when';
    for (const q of s.members) {
      if (inRaid(q.id)) return `${nameOf(q.id)} is still in a raid`;
      if (q.id !== p.id && !q.ready) return `${nameOf(q.id)} is not ready`;
      if (!reach(q.id)) return nameOf(q.id) + ' is disconnected';
      const why = mayGo(load(q.id), s.map, s.role === 'scav'); if (why) return q.id === p.id ? why : `${nameOf(q.id)}: ${why}`;
    }
    s.trades=[];
    s.going = { crew:crewPlan(s), n: ++s.n, map: s.map, role: s.role, until: Date.now() + SQUAD.GO_MOST * 1000, who: new Set(s.members.map((q) => q.id)) }; s.raid = null;
    // Both browsers can be compiling terrain at the same time. A host that
    // cannot forward a guest's pong yet still has a live guest connection.
    const deadline=performance.now()+SQUAD.GO_MOST*1000;
    for (const q of s.members) {
      q.ready=false;
      reach(q.id).terrainDeadline=deadline;
    }
    tell(s);return null;
  },
};
export function squadAsk(p, m) {
  const s = of(p.id); if (!Object.hasOwn(DO, m.do)) return 'Unknown request'; if (!s && m.do !== 'make' && m.do !== 'join') return m.do === 'leave' ? null : 'You are not in a squad';
  if (s?.update && m.do!=='updateCheck') return 'Squad update in progress';
  if (s?.refresh && !['agree','decline','leave','out'].includes(m.do)) return 'Finish or cancel the refresh first';
  if (s?.raid?.assembly && m.do!=='leave') return 'The squad is loading';
  return DO[m.do](p, m, s);
}

/** Why they cannot walk into their squad's raid on this map, or null. */
export function whyNot(id, map, role = 'pmc') {
  const s = of(id); if (!s) return 'You are not in a squad';
  if (s.going && role !== s.going.role) return 'Choose the same role as the squad';
  if (s.raid?.assembly) return s.going.who.has(id) && !s.raid.been.has(id) && s.going.map===map ? null : 'The squad is loading';
  if (late(s, id)) return s.raid.mapId === map ? null : `They are at ${mapDef(s.raid.mapId).name}`;
  return !s.raid && s.going && s.going.map === map && s.going.who.has(id) && Date.now() < s.going.until ? null : 'They have gone in without you. Catch the next one';
}
/** What the contractors on the other side go by. A veteran who brings a beginner meets people in between. */
function averageLevel(s) {
  const side = s.going.role === 'scav' ? 'scav' : 'contractor', all = [...s.going.who].map((id) => reach(id)?.profile || load(id)).filter(Boolean).map((p) => levelAs(p, side));
  return all.length ? all.reduce((n, l) => n + l, 0) / all.length : 1;
}
/** The raid itself. Whoever finishes loading first opens it. */
export function enter(id, opts) {
  const s=of(id), total=s.raid ? 0 : s.going.who.size;
  s.raid ||= openRaid(s.going.map, { ...opts, party: s.code, more: (s.going.who.size - 1) * SQUAD.MORE, crew: s.going.who.size, level: averageLevel(s) });
  s.raid.been.add(id);
  return {raid:s.raid,crew:s.going.crew,party:s.going.who.size,squad:s.code,leaderId:s.members[0].id,total,reset:()=>cancelLaunch(s)};
}

function cancelLaunch(s) {
  if (s.raid?.assembly) return s.raid.assembly.cancel('Deployment cancelled. A squad member left.');
  for(const member of s.members){
    const conn=reach(member.id);
    if(conn)delete conn.terrainDeadline;
  }
  s.going=null; s.raid=null;
  tell(s);
}
export function forgetSquads() { squads.clear(); tries.clear(); }
