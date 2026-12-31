// Per-raid dispatch. A squad shares destinations but each person owns their
// progress and extraction. No changes to container loot, locks or the raid RNG.
import { handleOf } from '../shared/world/furniture.js';
import { makeRng } from '../shared/core/rng.js';
import { ACTION, SIM, MOVE } from '../shared/tuning.js';
import { canTouch } from '../shared/sim/vision.js';
import { navFor, pointOf, snap, findPath } from '../shared/world/nav.js';
import { mapIds } from '../shared/world/maps/index.js';
import { S2C } from '../shared/net/protocol.js';

import { relayStations } from '../shared/world/dispatchRelays.js';

const titles=['Dispatch','Relay','Dead drop'];
const payout=[0,2500,6500,12500], experience=[0,80,180,325];
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const sameFloor=(a,b)=>a.z===b.z;
const active=p=>!p.over&&!p.awayAt&&p.actor.alive&&!p.actor.health.down;

// Only connected, reachable interaction tiles. Test the hand ray as well
// as the walking grid so a nearby spot behind the locker won't qualify.
function stops(raid) {
  const map=raid.map,nav=navFor(map),result=[];
  for(const c of raid.containers.values()){
    if(c.soft||c.kind==='safe'||c.locked||c.evidence||c.corpse)continue;
    const index=snap(nav,c.x,c.y,c.z);
    if(index<0)continue;
    const at=pointOf(nav,index);
    if(!canTouch(map,at,handleOf(c,at),ACTION.REACH))continue;
    const room=map.zones.find(q=>(q.z||0)===c.z&&q.x0<=c.x&&c.x<q.x1+1&&q.y0<=c.y&&c.y<q.y1+1);
    result.push({id:c.id,box:c.name,room:room?.name,at});
  }
  return result;
}
export function dispatch(raid,p,first) {
  if(!raid.queue||p.role==='scav')return;
  if(first?.courier)return {legs:first.courier.legs,stage:0};
  const choices=raid.dispatchStops||=stops(raid);
  const radios=raid.relays||=relayStations(raid.map);
  const rng=makeRng(raid.seed^0x75ac1^Math.floor(p.cameIn.x)*113^Math.floor(p.cameIn.y));
  const legs=[];
  for(let i=0;i<3;i++){
    const last=legs.at(-1)?.at||p.cameIn;
    const candidates=(i===1?[...radios.values()]:choices).filter(c=>gap(last,c.at)>18&&legs.every(l=>gap(l.at,c.at)>18&&(!l.room||l.room!==c.room)));
    if(!candidates.length)return;
    const local=candidates.filter(c=>gap(last,c.at)<(i===0?55:90)&&c.room);
    // On an outlying spur the next stop should still be in the district.
    const fallback=raid.map.land?candidates.sort((a,b)=>gap(last,a.at)-gap(last,b.at)).slice(0,4):candidates;
    legs.push(rng.pick(local.length?local:fallback));
  }
  return {legs,stage:0};
}
export function dispatchInfo(p) {
  const d=p.courier;
  if(!d)return;
  const i=d.stage,leg=!d.closed&&d.legs[i];
  return {stage:i,pay:payout[i],until:d.until,closed:d.closed,
    ...(leg?{...leg,name:titles[i],next:payout[i+1]}:{})};
}
function notice(p,text,objective=false) {
  p.conn.send({t:S2C.NOTE,soft:true,objective,text,courier:dispatchInfo(p)});
}
export function expireDispatch(raid,p) {
  const d=p.courier;
  if(d?.until!=null&&raid.world.tick>=d.until){
    d.closed=true;delete d.until;
    notice(p,'Dead drop closed · Extract for 6,500 mk');
  }
}
export function runSearch(p,c) {
  const d=p.courier;
  return d&&!d.closed&&d.legs[d.stage]?.id===c.id;
}
export function atDispatch(raid,p) {
  const d=p.courier,leg=d&&!d.closed&&d.legs[d.stage];
  if(!leg||!active(p))return false;
  const c=raid.relays?.get(leg.id)||raid.containers.get(leg.id);
  return !!c&&sameFloor(c,p.actor)&&gap(c,p.actor)<=12;
}
// Keep the original three-minute sprint for short legs. For longer legs
// include time for the actual path around water, a search and a brief fight.
export function dropSeconds(map,from,to){
  if(!map.land)return 180;
  const path=findPath(navFor(map),from,to);
  let metres=0;
  if(path){
    for(let i=1;i<path.length;i++)metres+=path[i].z===path[i-1].z?gap(path[i],path[i-1]):6;
  }else metres=gap(from,to)*1.5;
  return Math.max(180,Math.ceil((60+metres*1.25/MOVE.SPEED_WALK)/15)*15);
}
export function finishStop(raid,p,c,relay=false) {
  expireDispatch(raid,p);
  if(!active(p)||!runSearch(p,c))return;
  const {stage,legs}=p.courier;
  if((stage===1)!==relay)return;
  const seconds=stage===1?dropSeconds(raid.map,legs[1].at,legs[2].at):0;
  for(const q of raid.players.values()){
    const d=q.courier;
    if(!d||d.legs!==legs||stage!==d.stage||!active(q)||d.closed)continue;
    if(q!==p&&(!p.squad||q.squad!==p.squad||!atDispatch(raid,q)))continue;
    expireDispatch(raid,q);
    if(d.closed)continue;
    d.stage++;
    if(d.stage===2)d.until=Math.min(raid.world.tick+seconds*SIM.HZ,raid.map.durationTicks);
    else delete d.until;
    const prefix=q===p?'':p.name+' · ';
    notice(q,prefix+['Dispatch found · Extract for 2,500 mk or find the dispatch radio',
      'Relay sent · Extract for 6,500 mk or race to the dead drop',
      'Dead drop recovered · Extract for 12,500 mk'][stage],true);
  }
}
export function payDispatch(p,player,r) {
  const d=player.courier;
  if(!d?.stage||player.role==='scav'||d.settled)return;
  d.settled=true;
  const i=d.stage,base=payout[i];
  r.courier={stage:i,lost:r.how!=='extracted',pay:base};
  if(r.courier.lost)return;
  const reward=(name,pay,xp)=>{
    p.money+=pay;r.stats.xp+=xp;r.bounties.push({name,pay,xp});
  };
  reward('Courier · '+titles[i-1]+' · '+i+'/3',base,experience[i]);
  if(i!==3)return;
  const log=p.courierLog||={};
  const first=!log[r.map];
  log[r.map]=(log[r.map]||0)+1;
  if(first){
    reward('First delivery · District stamp',5500,150);
    if(mapIds().every(id=>log[id]))reward('All districts · Courier circuit',21000,600);
  }
}
