import {announceFront} from './weatherHistory.js';
import { wearEffect } from '../shared/items/lineSupply.js';
import {climateAfter} from '../shared/world/year.js';
import {inSector} from '../shared/world/sector.js';
import { quarryOf } from './hunters.js';
import { fieldEvents, busySite, busySpot, beginField, stepField } from './fieldEvents.js';
// Events have their own seeded stream. Scheduling a radio call must not change
// enemy spawns, combat rolls or which normal items appear in a locker.
import { makeRng } from '../shared/core/rng.js';
import { tookPart } from './errands.js';
import { gridFailure } from './controls.js';
import { sectorNav,indexOf,pointOf } from '../shared/world/nav.js';
import { canTouch } from '../shared/sim/vision.js';
import { ACTION,AMBUSH,BOUNTY,SIM,STAY } from '../shared/tuning.js';
import { S2C } from '../shared/net/protocol.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { makeInvGrid, addToGrid } from '../shared/items/inventory.js';
import { spawnPointIn } from '../shared/world/maps/index.js';
import { SURFACES } from '../shared/world/floors.js';

const message=(p,text,incident,squallEnd)=>p.conn.send({t:S2C.NOTE,soft:true,text,incident,squallEnd});
const timeOf=raid=>raid.world.tick/SIM.HZ;
const outdoors=(map,a)=>{
  const f=map.floors[a.z],i=Math.floor(a.y)*f.w+Math.floor(a.x);
  return !f.basement && (!!f.openAir?.[i]||['snow','rock','road'].includes(SURFACES[f.surface?.[i]]));
};
export function schedule(raid) {
  const rng=makeRng(raid.seed^0x672af3), length=raid.world.ticksLeft/SIM.HZ;
  const options=['shipment','broadcast','outage'], field=Object.keys(fieldEvents);
  if(raid.mapId!=='tunnels')options.push('blizzard','drop');
  const fieldSlot=rng.int(0,1), out=[];
  // Every other one is something to fight over, and none of them comes twice.
  for(const [i,window] of STAY.EVENTS.entries()){
    // A way out for nothing is no use to anybody who has only just got here.
    if(i===2)options.push('airlift');
    const from=i%2===fieldSlot?field:options, kind=from.splice(rng.int(0,from.length-1),1)[0];
    const at=Math.max(rng.int(...window),(out.at(-1)?.until||0)+20), seed=rng.int(1,2147483646);
    if(at<=length-STAY.LAST_EVENT)out.push({kind,at,until:at+lasts(kind),seed});
  }
  return out;
}
export const lasts=kind=>kind==='blizzard'?90:kind==='ambush'?AMBUSH.LASTS:kind==='hunted'?BOUNTY.LASTS:150;
const names={...fieldEvents,shipment:'Arms shipment',drop:'Supply drop',outage:'Grid failure',broadcast:'Priority cache',airlift:'Emergency extraction',blizzard:'Blizzard'};
// Keep the event ID, timing and exposure rules, localize only the bulletin.
function bulletinName(raid,kind,event=raid.incident){
  if(kind!=='blizzard')return names[kind];
  const c=climateAfter(raid.mapId,raid.startDay,raid.startMinute,(event?.until??90)-90);
  return c.degrees<=.8?'Blizzard':c.degrees<10?'Cold squall':'Squall';
}
const atOf=({x,y,z=0})=>({x,y,z});
function announce(raid) {
  const e=raid.incident;
  for(const p of raid.players.values())if(!p.over&&p.bulletin!==e) {
    p.bulletin=e;
    if(e?.kind==='hunted'&&p.side!==e.side){
      if(!p.heard?.has(e.seed)){(p.heard??=new Set()).add(e.seed);message(p,'Hunted · '+e.others,null);}
      continue;
    }
    if(e?.point&&!inSector(p.actor?.sector,e.point)){
      message(p,bulletinName(raid,e.kind)+' · Outside your sector',null);
      continue;
    }
    message(p,e?bulletinName(raid,e.kind)+' · '+(e.told?.has(p)?e.label:e.text):raid.lastWord?.side===p.side&&raid.lastWord.text||'Radio clear · Event ended',
      e?{kind:e.kind,name:bulletinName(raid,e.kind),text:e.text,status:e.label,point:e.point,area:e.area||undefined,exit:e.exit?.id,until:e.until}:null);
  }
}
export function clearIncident(raid) {
  if(raid.map.outage)gridFailure(raid,null);
  raid.incident=null;
  announce(raid);
}
// Pin a reachable standing position on the service side of the cabinet.
// Check the permanent floor plan so closing a door can't remove the objective.
export function generatorSite(map,sector,rng) {
  const nav=sectorNav(map,sector);
  const panels=map.fixtures.panels.filter(d=>inSector(sector,d));
  rng.shuffle(panels);
  for(const panel of panels){
    for(const offset of [.72,0,1.15]){
      const dx=panel.horizontal?0:panel.side*offset,dy=panel.horizontal?panel.side*offset:0;
      const i=indexOf(nav,panel.x+dx,panel.y+dy,panel.z);
      if(!nav.main[i])continue;
      const point=pointOf(nav,i);
      if(inSector(sector,point)&&canTouch(map.baseMap,point,panel,ACTION.REACH))return {panel,point};
    }
  }
}

export function restartGrid(raid,player) {
  const event=raid.incident;
  if(event?.kind!=='outage')return;
  clearIncident(raid);
  for(const p of raid.players.values()){
    if(p.over||p.awayAt)continue;
    const help=p===player || (p.squad && p.squad===player.squad && p.actor.alive &&
      !p.actor.health.down && canTouch(raid.map,p.actor,event.point,8));
    if(help){
      tookPart(raid,p,'outage');
      p.stats.repairs=(p.stats.repairs||0)+1;
      p.stats.xp+=150;
    }
    p.conn.send({t:S2C.NOTE,soft:true,objective:!!help,text:'Grid restored · Safes online'+(help?' · +150 XP':'')});
  }
}

export function startIncident(raid,e,drop) {
  const rng=makeRng(e.seed),map=raid.map;
  const sector=[...raid.players.values()].find(p=>!p.over&&p.actor?.sector)?.actor.sector;
  const boxes=[...raid.containers.values()].filter(c=>inSector(sector,c)&&!c.touched&&!c.seenBy&&!c.grid&&!c.locked&&!c.evidence);
  if(fieldEvents[e.kind])beginField(raid,e,rng,drop);
  else if(e.kind==='outage'){
    const site=generatorSite(map,sector,rng);
    if(!site)return startIncident(raid,{...e,kind:'airlift'},drop);
    e.point=site.point;
    e.text='Safes offline · Crank doors by hand · Restart at the marked panel for 150 XP';
    gridFailure(raid,site.panel.id);
  }
  else if(e.kind==='blizzard')e.text='Get indoors for shelter and better visibility';
  else if(e.kind==='airlift') {
    const local=map.extracts.filter(x=>inSector(sector,x));
    const extra=local.filter(x=>![...raid.players.values()].some(p=>p.exits.includes(x)));
    const exit=rng.pick(extra.length?extra:local);
    e.exit={...exit,require:null}; e.point=atOf(exit);
    e.text=exit.name+' · Free for everyone';
  } else if(e.kind==='drop') {
    const busy=busySpot(raid,rng);
    const [x,y,z]=busy?[busy.x,busy.y,busy.z]:spawnPointIn(map,rng.pick(map.spawns.filter(p=>inSector(sector,p,4))),rng);
    const bag=makeItem('bag-freight',{fir:true});
    bag.pack=makeInvGrid(...itemDef(bag.id).grid);
    for(const id of ['med-kick','l-repairkit','med-tin','mod-reflex','545-ap','g-frag'])
      addToGrid(bag.pack,makeItem(id,{fir:true,n:id==='545-ap'?30:1}));
    e.point={x,y,z};
    const left=raid.ground.get(drop(raid,bag,e.point.x,e.point.y,e.point.z));
    if(left)left.dispatch='drop';
    e.text='Freight Frame with medical and combat supplies'+(busy?' by '+busy.place:'')+' · See map';
  } else {
    const preferred=boxes.filter(c=>c.kind==='crate');
    const c=rng.pick(preferred.length?preferred:boxes);
    if(!c)return startIncident(raid,{...e,kind:'airlift'},drop);
    e.point=atOf(c);e.box=c.id;c.dispatch=e.kind;
    c.grid=makeInvGrid(Math.max(c.gw,6),Math.max(c.gh,4));
    const gun=rng.pick(['rifle-heron','carbine-rook','carbine-line']);
    const weapon=makeItem(gun,{fir:true});
    const items=e.kind==='shipment'?[weapon,makeItem(weapon.ammoId,{fir:true,n:25}),makeItem('mod-prism',{fir:true})]:
      ['l-repairkit','l-drill','med-kick','mod-hush'].map(id=>makeItem(id,{fir:true}));
    for(const it of items)addToGrid(c.grid,it);
    e.text=c.name+' · Marked on your map';
  }
  raid.incident=e;
  announce(raid);
}
export function stepIncidents(raid,drop) {
  const t=timeOf(raid);
  if(raid.incident&&t>=raid.incident.until)clearIncident(raid);
  const next=raid.queue?.[0];
  // One at a time. What was moved back by a job somebody has does not cut off the one before.
  if(next&&!next.warned&&raid.incident&&raid.incident.until+15>next.at){const d=raid.incident.until+15-next.at;next.at+=d;next.until+=d;}
  // Nobody here worth hunting: something else, before the warning says so.
  if(next?.kind==='hunted'&&!next.warned&&t>=next.at-30&&(next.side=quarryOf(raid,makeRng(next.seed)))==null){next.kind='ambush';next.until=next.at+AMBUSH.LASTS;}
  if(next&&t>=next.at) {
    raid.queue.shift();
    if(t<next.until)startIncident(raid,next,drop);
  } else if(next&&!next.warned&&t>=next.at-30){
    next.warned=true;
    // Publish timing only once the shelter warning is public.
    if(next.kind==='blizzard')announceFront(raid,next.until);
    if(next.kind==='ambush')next.area=busySite(raid,makeRng(next.seed^0x51f3));
    for(const p of raid.players.values())if(!p.over)message(p,(next.kind==='hunted'&&p.side!==next.side?'Trouble for somebody':bulletinName(raid,next.kind,next))+(next.area?' · '+next.area.name:'')+' in 30 seconds'+(next.kind==='blizzard'?' · Find shelter':''),undefined,next.kind==='blizzard'?next.until:undefined);
  }
  const e=raid.incident;
  if(e?.cargo&&!raid.ground.has(e.cargo)&&!e.next)clearIncident(raid);
  else if(e){
    const news=fieldEvents[e.kind]&&stepField(raid,e,t,drop);
    if(news==='over'){raid.lastWord={side:e.side,text:e.done};clearIncident(raid);raid.lastWord=null;return;}
    if(news){
      if(e.kind==='hunted')e.told=new Set(raid.players.values());
      raid.incident={...e};
    }
    announce(raid);
  }
}
export function exposure(raid,p,dt) {
  const a=p.actor;
  const outside=outdoors(raid.map,a),storm=outside&&raid.incident?.kind==='blizzard';
  a.whiteout=storm;
  const lining=(a.wear||[]).includes('coat-parka') ? .48 : 1;
  const cold=(storm ? .96 : .053)*lining*(a.sprinting ? .65 : 1);
  p.warmth=Math.min(100,Math.max(0,(p.warmth??100)+(outside?-cold*(1-wearEffect(p.inv?.equip,'face')-wearEffect(p.inv?.equip,'hands','warm')):1.8)*dt));
  const bleeding=Object.values(a.health.parts).reduce((n,part)=>n+part.bleed,0);
  const recover=a.food>15&&a.water>15 ? .22 : .05;
  p.blood=Math.min(100,Math.max(0,(p.blood??100)+(bleeding?-bleeding*.62:recover)*dt));
  if(a.pulse>.78&&!p.rushLock){p.rush=8;p.rushLock=85;}
  p.rushLock=Math.max(0,(p.rushLock||0)-dt);
  p.rush=Math.max(0,(p.rush||0)-dt);
  return (p.warmth<40?1.25:1)*(p.blood<65?1.28:1)*(p.rush>0 ? .78 : 1);
}
