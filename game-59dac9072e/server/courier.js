// Per-raid dispatch. A squad shares destinations but each person owns their
// progress and extraction. No changes to container loot, locks or the raid RNG.
import { makeRng } from '../shared/core/rng.js';
import { ACTION, SIM } from '../shared/tuning.js';
import { canTouch } from '../shared/sim/vision.js';
import { navFor, pointOf, snap } from '../shared/world/nav.js';
import { mapIds } from '../shared/world/maps/index.js';
import { S2C } from '../shared/net/protocol.js';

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
    if(c.kind==='safe'||c.locked||c.evidence||c.corpse)continue;
    const index=snap(nav,c.x,c.y,c.z);
    if(index<0)continue;
    const at=pointOf(nav,index);
    if(!canTouch(map,at,c,ACTION.REACH))continue;
    const room=map.zones.find(q=>(q.z||0)===c.z&&q.x0<=c.x&&c.x<q.x1+1&&q.y0<=c.y&&c.y<q.y1+1);
    result.push({id:c.id,box:c.name,room:room?.name,at});
  }
  return result;
}
export function dispatch(raid,p,first) {
  if(!raid.queue||p.role==='scav')return;
  if(first?.courier)return {legs:first.courier.legs,stage:0};
  const choices=raid.dispatchStops||=stops(raid);
  const rng=makeRng(raid.seed^0x75ac1^Math.floor(p.cameIn.x)*113^Math.floor(p.cameIn.y));
  const legs=[];
  for(let i=0;i<3;i++){
    const last=legs.at(-1)?.at||p.cameIn;
    const candidates=choices.filter(c=>gap(last,c.at)>18&&legs.every(l=>gap(l.at,c.at)>18&&(!l.room||l.room!==c.room)));
    if(!candidates.length)return;
    const local=candidates.filter(c=>gap(last,c.at)<(i===0?55:90)&&c.room);
    legs.push(rng.pick(local.length?local:candidates));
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
  const c=raid.containers.get(leg.id);
  return !!c&&sameFloor(c,p.actor)&&gap(c,p.actor)<=12;
}
export function finishStop(raid,p,c,relay=false) {
  expireDispatch(raid,p);
  if(!active(p)||!runSearch(p,c))return;
  const {stage,legs}=p.courier;
  if((stage===1)!==relay)return;
  for(const q of raid.players.values()){
    const d=q.courier;
    if(!d||d.legs!==legs||stage!==d.stage||!active(q)||d.closed)continue;
    if(q!==p&&(!p.squad||q.squad!==p.squad||!atDispatch(raid,q)))continue;
    expireDispatch(raid,q);
    if(d.closed)continue;
    d.stage++;
    if(d.stage===2)d.until=Math.min(raid.world.tick+180*SIM.HZ,raid.map.durationTicks);
    else delete d.until;
    const prefix=q===p?'':p.name+' · ';
    notice(q,prefix+['Dispatch found · Extract for 2,500 mk or find the relay',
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
