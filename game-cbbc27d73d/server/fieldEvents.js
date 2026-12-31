import {inSector} from '../shared/world/sector.js';
import { sectorNav, randomPoint } from '../shared/world/nav.js';
import { canTouch } from '../shared/sim/vision.js';
import { SIM, AMBUSH, DRAW } from '../shared/tuning.js';
import { isStar } from '../shared/world/draws.js';
import { busyPlaces } from '../shared/world/busy.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { makeInvGrid, addToGrid } from '../shared/items/inventory.js';
import { tookPart } from './errands.js';
import { beginHunt, stepHunt } from './hunters.js';
import { respondToCache, closeIn } from './ai/brain.js';

export const fieldEvents={ambush:'Ambush warning',convoy:'Emergency convoy',hold:'Contested uplink',hunted:'Hunted'};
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

const sectorOf=raid=>[...raid.players.values()].find(p=>!p.over&&p.actor?.sector)?.actor.sector;
// Somewhere people go anyway, near enough for somebody to take it up and not on
// top of anybody. Settled when the warning goes out, so that it can say where.
export function busySite(raid,rng,not=null){
  const sector=sectorOf(raid),here=[...raid.players.values()].filter(active).map(p=>p.actor);
  const places=busyPlaces(raid.map).filter(q=>inSector(sector,q,4)&&q.id!==not?.id).slice(0,8);
  const near=q=>Math.min(...here.map(a=>gap(a,q)));
  const fits=here.length?places.filter(q=>near(q)>AMBUSH.CLEAR&&near(q)<AMBUSH.WITHIN):places;
  // With one in reach it would be there every raid: take the nearest few that are not on top of anybody.
  const clear=here.length?places.filter(q=>near(q)>AMBUSH.CLEAR).sort((a,b)=>near(a)-near(b)).slice(0,3):[];
  const from=fits.length>1?fits:clear.length?clear:places, q=from.length?rng.weighted(from.map(q=>[q,isStar(raid.map,q.id)?DRAW.EVENT:1])):null;
  return q&&{id:q.id,name:q.name,x:q.x,y:q.y,z:0,r:AMBUSH.AREA};
}
// Supplies and radios are out of doors, beside one of those places: { x, y, z, place, id }.
export function busySpot(raid,rng,not=null){
  const q=busySite(raid,rng,not); if(!q)return null;
  const nav=sectorNav(raid.map,sectorOf(raid));
  const roofed=p=>raid.map.zones.some(r=>!r.z&&r.furnish&&!r.openAir&&p.x>=r.x0&&p.x<r.x1+1&&p.y>=r.y0&&p.y<r.y1+1);
  let any=null;
  for(let k=0;k<30;k++){
    const p=randomPoint(nav,rng,{near:q,range:10+k*.5}); if(!p)continue;
    if(!roofed(p))return {...p,place:q.name,id:q.id};
    any??=p;
  }
  return any&&{...any,place:q.name,id:q.id};
}
const bare=({x,y,z})=>({x,y,z});
export function beginField(raid,e,rng,drop){
  const sector=sectorOf(raid);
  const nav=sectorNav(raid.map,sector);
  if(e.kind==='hunted'){
    if(beginHunt(raid,e,rng))return;
    e.kind='ambush';
  }
  if(e.kind==='ambush'){
    e.area??=busySite(raid,rng);
    const point=e.area&&randomPoint(nav,rng,{near:e.area,range:8});
    if(point){
      e.point=point;
      e.text='Weapons pack abandoned at '+e.area.name+' · Patrols are closing in on the marked area';
      cargo(raid,e,drop);closeIn(raid,point);
      return;
    }
    e.area=null;
  }
  // Use reachable ground near existing entrances. No district-specific
  // coordinates, new spawn groups or changes to the level.
  const spots=raid.map.spawns.filter(p=>inSector(sector,p,4)).map(near=>randomPoint(nav,rng,{near:{...near,z:near.z||0},range:15})).filter(Boolean);
  const site=busySpot(raid,rng);
  e.point=site?bare(site):rng.pick(spots.length?spots:[randomPoint(nav,rng)]);
  if(e.kind==='convoy'){
    const second=site&&busySpot(raid,rng,site);
    e.next=second?bare(second):spots.filter(s=>s.z===e.point.z).sort((a,b)=>gap(b,e.point)-gap(a,e.point))[0];
    if(!e.next||gap(e.next,e.point)<12)e.next=randomPoint(nav,rng);
    e.stopAt=(e.at??raid.world.tick/SIM.HZ)+55;
    e.stop2=second?.place;
    e.text='Stop 1 of 2 · Medical freight unloaded'+(site?' at '+site.place:'')+'. Next delivery'+(second?' at '+second.place:'')+' in 55s';
    cargo(raid,e,drop,true);
  }else if(e.kind==='ambush'){
    e.text='Abandoned weapons pack · Patrols may be watching the approach';
    cargo(raid,e,drop);
  }else{
    e.text=(site?'Uplink at '+site.place+' · ':'')+'Stand within 5 m with a clear view for 8s. Hostiles block the signal';
    e.hold=0;
  }
  respondToCache(raid,e.point,e.kind==='ambush');
}
export function stepField(raid,e,t,drop){
  if(e.kind==='hunted')return stepHunt(raid,e,t);
  if(e.kind==='convoy'&&e.next&&t>=e.stopAt){
    e.point=e.next;e.next=null;
    e.text='Stop 2 of 2 · Escort unloading combat supplies'+(e.stop2?' at '+e.stop2:'');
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
