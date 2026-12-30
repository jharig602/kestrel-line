import { ACTION, SIM } from '../../shared/tuning.js';
import { inZone } from '../../shared/world/floors.js';
import { fixtures } from '../../shared/world/controls.js';
import { sectorFor, inSector } from '../../shared/world/sector.js';
import { canTouch } from '../../shared/sim/vision.js';
import { besides, handleOf, searchable } from '../../shared/world/furniture.js';
import { mapIds, mapDef } from '../../shared/world/maps/index.js';
import { navFor, sectorNav, indexOf, snap, pointOf } from '../../shared/world/nav.js';
import { h, mk, clock } from './dom.js';

export function courierBoard(log={}) {
  const districts=mapIds();
  return h('details.courier-log',{},
    h('summary',{},'Dead drops · '+districts.filter(id=>log[id]).length+'/'+districts.length+' districts'),
    h('p',{},'Open the raid map as a Viper and track Dispatch. Each leg raises your payout. Extract at any stage to collect. Dying costs the whole run.'),
    h('p',{},'Search the dispatch, transmit at the dispatch radio for six seconds, then beat the dead drop timer. Longer routes give you extra time, up to raid end. Squadmates on the same leg within 12 m on your floor get credit.'),
    h('p',{},'Your first full run in each district adds 5,500 mk and 150 XP. Complete the circuit for 21,000 mk and 600 XP.'),
    districts.map(id=>h('div',{},h('span',{},mapDef(id).name),h('strong',{},log[id]?'✓ '+log[id]:'—'))));
}
export function courierTask(d,ticks) {
  if(!d)return [];
  const reward=mk(d.pay);
  if(!d.at)return [{name:d.closed?'Dead drop closed':'Courier complete',text:'Extract alive for '+reward,count:'Extract'}];
  const verb=d.stage===1?'Transmit for 6s at':'Search';
  return [{track:'courier',at:d.at,via:d.name,name:d.name+' · '+(d.stage+1)+'/3',
    text:verb+' '+d.box+(d.room?' · '+d.room:'')+'. '+(d.pay?'Extract for '+reward+' now or push for ':'Extract after this stop for ')+mk(d.next)+'.',
    count:d.until==null?'Optional':clock(Math.max(0,(d.until-ticks())*SIM.DT)),
    timer:d.until==null?null:()=>clock(Math.max(0,(d.until-ticks())*SIM.DT))}];
}

// Stand on reachable ground beside an actual box or panel. Prefer an
// unlocked box so an outage or missing key cannot block an assignment.
function districtStop(map,zone,action,side) {
  const sector=sectorFor(map,side), nav=sectorNav(map,sector);
  const z=zone.z||0, x=(zone.x0+zone.x1+1)/2, y=(zone.y0+zone.y1+1)/2;
  if (action==='visit') {
    let best,dist=Infinity;
    for (let v=zone.y0;v<=zone.y1;v++) for (let u=zone.x0;u<=zone.x1;u++) {
      const i=indexOf(nav,u,v,z);
      if (!nav.main[i]) continue;
      const d=(u+.5-x)**2+(v+.5-y)**2;
      if (d<dist) {dist=d;best=pointOf(nav,i);}
    }
    return best;
  }
  const sites=action==='search'?searchable(map):fixtures(map).panels;
  for (const site of sites) {
    if (site.kind==='safe'||!inZone(zone,site)||!inSector(sector,site)) continue;
    for (const [x,y] of besides(site)) {
      const i=indexOf(nav,x,y,z);
      if (!nav.main[i]) continue;
      const p=pointOf(nav,i);
      if (canTouch(map,p,handleOf(site,p),ACTION.REACH)) return p;
    }
  }
}

// A box or a panel is pinned where it is, whoever asked for it.
export const pinAction=(q,g)=>q.district||['search','cut','restore'].includes(g.do)?g.do:null;
// Use reachable ground inside the visit zone. Do not send a player to
// the other side of a wall when a building's geometric centre is solid.
// A visit and a search in one district can point to different places.
export const taskId=t=>t.track || 'zone/'+t.zone+(t.action?'/'+t.action:'');
export function taskPin(map,t) {
  let at=t.at;
  if(!at&&t.zone){
    const zone=map.zones.find(q=>q.id===t.zone);
    if(!zone)return;
    if (t.action) {
      // Errands are done standing in the room. Only these three want a box or a panel.
      const stop=districtStop(map,zone,['search','cut','restore'].includes(t.action)?t.action:'visit',t.side);
      if (stop && !t.reached) return {...stop,id:taskId(t),name:zone.name,task:true,pinned:t.pinned};
      return;
    }
    const {x0,x1,y0,y1,z=0}=zone,nav=navFor(map);
    const i=snap(nav,(x0+x1+1)/2,(y0+y1+1)/2,z,6);
    if(i<0)return;
    at=pointOf(nav,i);
    if(at.z!==z||at.x<x0||at.x>=x1+1||at.y<y0||at.y>=y1+1)return;
  }
  if(at&&!t.reached)return {...at,z:at.z||0,id:taskId(t),name:t.via||t.name,task:true,pinned:t.pinned};
}
