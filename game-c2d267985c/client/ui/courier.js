import { SIM } from '../../shared/tuning.js';
import { mapIds, mapDef } from '../../shared/world/maps/index.js';
import { navFor, snap, pointOf } from '../../shared/world/nav.js';
import { h, mk, clock } from './dom.js';

export function courierBoard(log={}) {
  const districts=mapIds();
  return h('details.courier-log',{},
    h('summary',{},'Dead drops · '+districts.filter(id=>log[id]).length+'/'+districts.length+' districts'),
    h('p',{},'Open the raid map as a contractor and track Dispatch. Each leg raises your payout. Extract at any stage to collect. Dying costs the whole run.'),
    h('p',{},'Search the dispatch, transmit at the relay for six seconds, then beat the dead drop timer. Longer routes give you extra time, up to raid end. Squadmates on the same leg within 12 m on your floor get credit.'),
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
    count:d.until==null?'Optional':clock((d.until-ticks())*SIM.DT),
    timer:d.until==null?null:()=>clock((d.until-ticks())*SIM.DT)}];
}

// Use reachable ground inside the visit zone. Do not send a player to
// the other side of a wall when a building's geometric centre is solid.
export function taskPin(map,t) {
  let at=t.at;
  if(!at&&t.zone){
    const zone=map.zones.find(q=>q.id===t.zone);
    if(!zone)return;
    const {x0,x1,y0,y1,z=0}=zone,nav=navFor(map);
    const i=snap(nav,(x0+x1+1)/2,(y0+y1+1)/2,z,6);
    if(i<0)return;
    at=pointOf(nav,i);
    if(at.z!==z||at.x<x0||at.x>=x1+1||at.y<y0||at.y>=y1+1)return;
  }
  if(at&&!t.reached)return {...at,z:at.z||0,id:t.track||'zone/'+t.zone,name:t.via||t.name,task:true,pinned:t.pinned};
}
