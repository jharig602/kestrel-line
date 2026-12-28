import { thawed } from '../shared/world/day.js';
import {inSector} from '../shared/world/sector.js';
import { fieldEvents, beginField, stepField } from './fieldEvents.js';
// Events have their own seeded stream. Scheduling a radio call must not change
// enemy spawns, combat rolls or which normal items appear in a locker.
import { makeRng } from '../shared/core/rng.js';
import { SIM } from '../shared/tuning.js';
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
  const rng=makeRng(raid.seed^0x672af3), length=raid.map.durationTicks/SIM.HZ;
  const options=['shipment','broadcast','outage','airlift'];
  if(raid.mapId!=='tunnels')options.push('blizzard','drop');
  const fieldSlot=rng.int(0,1);
  return [rng.int(115,175),Math.floor(length*rng.range(.48,.65))].map((at,i)=>{
    const kind=i===fieldSlot?rng.pick(Object.keys(fieldEvents)):options.splice(rng.int(0,options.length-1),1)[0];
    return {kind,at,until:at+(kind==='blizzard'?90:150),seed:rng.int(1,2147483646)};
  });
}
const names={...fieldEvents,shipment:'Arms shipment',drop:'Supply drop',outage:'Grid failure',broadcast:'Priority cache',airlift:'Emergency extraction',blizzard:'Blizzard'};
// Keep the event ID, timing and exposure rules, localize only the bulletin.
const bulletinName=(raid,kind)=>kind==='blizzard'&&thawed(raid.map)?'Cold squall':names[kind];
const atOf=({x,y,z=0})=>({x,y,z});
function announce(raid) {
  const e=raid.incident;
  for(const p of raid.players.values())if(!p.over&&p.bulletin!==e) {
    p.bulletin=e;
    if(e?.point&&!inSector(p.actor?.sector,e.point)){
      message(p,bulletinName(raid,e.kind)+' · Outside your sector',null);
      continue;
    }
    message(p,e?bulletinName(raid,e.kind)+' · '+e.text:'Radio clear · Event ended',
      e?{kind:e.kind,name:bulletinName(raid,e.kind),text:e.text,status:e.label,point:e.point,exit:e.exit?.id,until:e.until}:null);
  }
}
export function clearIncident(raid) {
  raid.incident=null;
  announce(raid);
}
export function startIncident(raid,e,drop) {
  const rng=makeRng(e.seed),map=raid.map;
  const sector=[...raid.players.values()].find(p=>!p.over&&p.actor?.sector)?.actor.sector;
  const boxes=[...raid.containers.values()].filter(c=>inSector(sector,c)&&!c.touched&&!c.seenBy&&!c.grid&&!c.locked&&!c.evidence);
  if(fieldEvents[e.kind])beginField(raid,e,rng,drop);
  else if(e.kind==='blizzard')e.text='Get indoors for warmth and better visibility';
  else if(e.kind==='airlift') {
    const local=map.extracts.filter(x=>inSector(sector,x));
    const extra=local.filter(x=>![...raid.players.values()].some(p=>p.exits.includes(x)));
    const exit=rng.pick(extra.length?extra:local);
    e.exit={...exit,require:null}; e.point=atOf(exit);
    e.text=exit.name+' · Free for everyone';
  } else if(e.kind==='drop') {
    const site=rng.pick(map.spawns.filter(p=>inSector(sector,p,4)));
    const [x,y,z]=spawnPointIn(map,site,rng);
    const bag=makeItem('bag-freight',{fir:true});
    bag.pack=makeInvGrid(...itemDef(bag.id).grid);
    for(const id of ['med-kick','l-repairkit','med-tin','mod-reflex','545-ap','g-frag'])
      addToGrid(bag.pack,makeItem(id,{fir:true,n:id==='545-ap'?30:1}));
    e.point={x,y,z};
    drop(raid,bag,e.point.x,e.point.y,e.point.z);
    e.text='Freight Frame with medical and combat supplies · See map';
  } else {
    const preferred=boxes.filter(c=>c.kind===(e.kind==='outage'?'toolbox':'crate'));
    const c=rng.pick(preferred.length?preferred:boxes);
    if(!c)return startIncident(raid,{...e,kind:'airlift'},drop);
    e.point=atOf(c);e.box=c.id;
    if(e.kind==='outage'){
      e.text='Safe power offline · Search the marked '+c.name+' to restart the generator';
    } else {
      c.grid=makeInvGrid(Math.max(c.gw,6),Math.max(c.gh,4));
      const gun=rng.pick(['rifle-heron','carbine-rook','carbine-line']);
      const weapon=makeItem(gun,{fir:true});
      const items=e.kind==='shipment'?[weapon,makeItem(weapon.ammoId,{fir:true,n:25}),makeItem('mod-prism',{fir:true})]:
        ['l-repairkit','l-drill','med-kick','mod-hush'].map(id=>makeItem(id,{fir:true}));
      for(const it of items)addToGrid(c.grid,it);
      e.text=c.name+' · Marked on your map';
    }
  }
  raid.incident=e;
  announce(raid);
}
export function stepIncidents(raid,drop) {
  const t=timeOf(raid);
  if(raid.incident&&t>=raid.incident.until)clearIncident(raid);
  const next=raid.queue?.[0];
  if(next&&t>=next.at) {
    raid.queue.shift();
    if(t<next.until)startIncident(raid,next,drop);
  } else if(next&&!next.warned&&t>=next.at-30){
    next.warned=true;
    // Publish timing only once the shelter warning is public.
    if(next.kind==='blizzard')raid.squallEnd=next.until;
    for(const p of raid.players.values())if(!p.over)message(p,bulletinName(raid,next.kind)+' in 30 seconds'+(next.kind==='blizzard'?' · Find shelter':''),undefined,next.kind==='blizzard'?next.until:undefined);
  }
  const e=raid.incident;
  if(e?.cargo&&!raid.ground.has(e.cargo)&&!e.next)clearIncident(raid);
  else if(e){
    if(fieldEvents[e.kind]&&stepField(raid,e,t,drop))raid.incident={...e};
    announce(raid);
  }
}
export function exposure(raid,p,dt) {
  const a=p.actor;
  const outside=outdoors(raid.map,a),storm=outside&&raid.incident?.kind==='blizzard';
  a.whiteout=storm;
  const lining=(a.wear||[]).includes('coat-parka') ? .48 : 1;
  const cold=(storm ? .96 : .053)*lining*(a.sprinting ? .65 : 1);
  p.warmth=Math.min(100,Math.max(0,(p.warmth??100)+(outside?-cold:1.8)*dt));
  const bleeding=Object.values(a.health.parts).reduce((n,part)=>n+part.bleed,0);
  const recover=a.food>15&&a.water>15 ? .22 : .05;
  p.blood=Math.min(100,Math.max(0,(p.blood??100)+(bleeding?-bleeding*.62:recover)*dt));
  if(a.pulse>.78&&!p.rushLock){p.rush=8;p.rushLock=85;}
  p.rushLock=Math.max(0,(p.rushLock||0)-dt);
  p.rush=Math.max(0,(p.rush||0)-dt);
  return (p.warmth<40?1.25:1)*(p.blood<65?1.28:1)*(p.rush>0 ? .78 : 1);
}
