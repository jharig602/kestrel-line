import {inSector} from '../shared/world/sector.js';
import { sectorNav, randomPoint } from '../shared/world/nav.js';
import { canTouch } from '../shared/sim/vision.js';
import { SIM } from '../shared/tuning.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { makeInvGrid, addToGrid } from '../shared/items/inventory.js';
import { tookPart } from './errands.js';
import { respondToCache } from './ai/brain.js';

export const fieldEvents={ambush:'Ambush warning',convoy:'Emergency convoy',hold:'Contested uplink'};
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const active=p=>!p.over&&!p.awayAt&&p.actor.alive&&!p.actor.health.down;
function cargo(raid,e,drop,medical=false){
  const bag=makeItem('bag-freight',{fir:true});
  bag.pack=makeInvGrid(...itemDef(bag.id).grid);
  for(const id of medical?['med-kick','med-tin','med-bandage','med-kick','l-repairkit']:
      ['mod-prism','mod-hush','545-ap','545-ap','med-kick','g-frag'])
    addToGrid(bag.pack,makeItem(id,{fir:true,n:id==='545-ap'?30:1}));
  const {x,y,z}=e.point;
  const id=drop(raid,bag,x,y,z);
  const c=raid.ground.get(id);
  if(c)c.dispatch=e.kind;
  e.cargo=id;
}

export function beginField(raid,e,rng,drop){
  const sector=[...raid.players.values()].find(p=>!p.over&&p.actor?.sector)?.actor.sector;
  const nav=sectorNav(raid.map,sector);
  // Use reachable ground near existing entrances. No district-specific
  // coordinates, new spawn groups or changes to the level.
  const spots=raid.map.spawns.filter(p=>inSector(sector,p,4)).map(near=>randomPoint(nav,rng,{near:{...near,z:near.z||0},range:15})).filter(Boolean);
  e.point=rng.pick(spots.length?spots:[randomPoint(nav,rng)]);
  if(e.kind==='convoy'){
    e.next=spots.filter(s=>s.z===e.point.z).sort((a,b)=>gap(b,e.point)-gap(a,e.point))[0];
    if(!e.next||gap(e.next,e.point)<12)e.next=randomPoint(nav,rng);
    e.stopAt=(e.at??raid.world.tick/SIM.HZ)+55;
    e.text='Stop 1 of 2 · Medical freight unloaded. Next delivery in 55s';
    cargo(raid,e,drop,true);
  }else if(e.kind==='ambush'){
    e.text='Abandoned weapons pack · Patrols may be watching the approach';
    cargo(raid,e,drop);
  }else{
    e.text='Stand within 5 m with a clear view for 8s. Hostiles block the signal';
    e.hold=0;
  }
  respondToCache(raid,e.point,e.kind==='ambush');
}
export function stepField(raid,e,t,drop){
  if(e.kind==='convoy'&&e.next&&t>=e.stopAt){
    e.point=e.next;e.next=null;
    e.text='Stop 2 of 2 · Escort unloading combat supplies';
    cargo(raid,e,drop);
    respondToCache(raid,e.point,false);
    return true;
  }
  if(e.kind==='convoy'&&e.next&&e.cargo&&!raid.ground.has(e.cargo)){
    e.cargo=null;e.point=e.next;
    e.text='First stop cleared · Track the next delivery in '+Math.ceil(e.stopAt-t)+'s';
    return true;
  }
  if(e.kind!=='hold'||e.cargo)return false;
  const inside=a=>canTouch(raid.map,a,e.point,5);
  const team=[...raid.players.values()].filter(p=>active(p)&&inside(p.actor));
  const leader=team[0],key=leader&&(leader.squad?'squad/'+leader.squad:'player/'+leader.actor.id);
  const contested=leader&&(team.some(p=>p!==leader&&(!p.squad||p.squad!==leader.squad))||
    raid.bots.some(b=>b.actor.alive&&!b.actor.health.down&&inside(b.actor)));
  if(!leader||key!==e.owner)e.hold=0;
  e.owner=key;
  if(leader&&!contested)e.hold++;
  const status=!leader?'empty':contested?'blocked':Math.floor(e.hold/SIM.HZ);
  if(status===e.status)return false;
  if(e.status===undefined&&status==='empty'){e.status=status;return false;}
  e.status=status;
  e.label=!leader?null:contested?'Uplink contested':e.hold>=8*SIM.HZ?'Signal secured':'Uplink · '+status+' / 8s';
  if(e.hold>=8*SIM.HZ){
    for(const p of team){tookPart(raid,p,'hold');p.stats.xp+=150;}
    cargo(raid,e,drop);
    e.text='Signal secured · Combat pack delivered to the uplink';
  }else e.text=!leader?'Hold within 5 m for 8s · Keep the uplink in sight':contested?'Contested · Clear the 5 m perimeter':'Transmitting · '+status+' / 8s · Stay within 5 m';
  return true;
}
