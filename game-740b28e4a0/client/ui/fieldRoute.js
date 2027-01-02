import {focusFor} from './raidOrders.js';
import {squadOrders} from './planner.js';
import {zoneAt,objectivePlace} from '../../shared/world/floors.js';
import {guide} from './exfil.js';

const active=t=>t&&!t.done&&!t.held&&!t.delivery&&!t.summary;
const routeKey=t=>t.track?.startsWith('quest/')?t.track.slice(6):t.group==='post'&&t.zone?t.name+'/'+t.zone:null;

export function destinationName(map,pin){
  if(!pin||pin.watch)return '';
  const zone=zoneAt(map,pin.x,pin.y,pin.z||0);
  if(zone&&!zone.id.startsWith('out-')&&!zone.id.startsWith('outer-'))return objectivePlace(map,zone.id);
  const site=map.land?.sites?.reduce((a,b)=>!a||Math.hypot(b.x-pin.x,b.y-pin.y)<Math.hypot(a.x-pin.x,a.y-pin.y)?b:a,null);
  const place=site?.name?'Near '+site.name:pin.name;
  return place+(pin.z===map.basement&&pin.z?' · Basement':pin.z?' · Floor '+(pin.z+1):'');
}

// Resolve the ordered stops from current raid data, never from a previous
// raid's coordinates. Keep remote-only work separate from personal credit.
export function fieldRoute(map,side,stops=[],sector=null){
  let shared=[],me=-1,walk,goal,completed,previous=new Map();
  const state={items:[],pickups:new Map(),stops:[...stops],crew(team){
    me=team.find(t=>t.you)?.n??-1;
    shared=squadOrders(map,side,team,[]).filter(t=>t.at).map(t=>({...t,
      owners:t.owners.map(o=>({...o,i:team[o.i].n})),track:'squad/'+t.key,group:'squad/'+t.key,kind:'quest',series:'Squad objectives'}));
  },
  update(rows,now=performance.now()){
    const jobs=new Map(),other=new Map(shared.map(t=>[t.key,t]));
    const sequence=new Map(stops.map((k,i)=>[k,i+1]));
    state.pickups.clear();
    for(const t of rows){
      const key=routeKey(t);
      if(!active(t))continue;
      if(t.boxId!=null)state.pickups.set(t.boxId,t.pickup);
      const mates=other.get(key);
      if(mates)other.delete(key);
      if(mates||sequence.has(key)||t.starred||t.next||t.pinned||t.kind!=='quest'){
        jobs.set(t.track,{...t,step:sequence.get(key),owners:mates?[...mates.owners,...(me>=0?[{i:me}]:[])].sort((a,b)=>a.i-b.i):[]});
      }
    }
    for(const t of other.values()){
      jobs.set(t.track,{...t,step:sequence.get(t.key),remote:true,
        label:'Squad · '+t.owners.map(o=>(o.i+1)+' '+o.name).join(', ')});
    }
    for(const t of rows){
      const prev=previous.get(t.track);
      if(prev&&(t.held||t.done||t.delivery)&&!prev.remote){
        completed={text:(t.held?'Reached · ':'Done · ')+(prev.place||prev.name),until:now+3200};
        break;
      }
    }
    previous=jobs;
    const rank=t=>t.pinned?-1:t.step|| (t.kind==='event'?40:t.starred?41:t.group==='courier'?42:t.kind==='activity'?43:t.remote?45:44);
    state.items=[...jobs.values()].sort((a,b)=>rank(a)-rank(b)).map(t=>{
      const pin=focusFor(map,t);
      const place=t.exitId?t.via:t.placeId?objectivePlace(map,t.placeId):t.zone?objectivePlace(map,t.zone):destinationName(map,pin);
      return {...t,place,pin};
    }).filter(t=>t.step||t.pinned||t.pin&&!t.pin.watch||t.starred||t.kind!=='quest');
  },
  // Append squad-only directions to the map. They are never fed into the
  // player's quest log, after-action summary or credit calculations.
  chart(rows,pin){
    const order=new Map(state.items.filter(t=>t.step).map(t=>[t.track,t.step]));
    return rows.map(t=>({...t,step:order.get(t.track)}))
      .concat(state.items.filter(t=>t.remote).map(t=>({...t,pinned:t.track===pin})));
  },
  read(tracked,pinnedExit,now,actor){
    const items=state.items.filter(t=>!t.expired?.());
    const primary=tracked?items.find(t=>t.track===tracked.id):pinnedExit?null:items.find(t=>t.step||t.starred);
    const pin=primary?.pin;
    const key=pin&&!pin.watch?[pin.x,pin.y,pin.z].join('/'):'';
    if(key!==goal){goal=key;walk=key?guide(map,pin,sector):null;}
    return {items,primary,walk:walk&&!tracked?walk(actor,now):null,done:completed?.until>now?completed.text:null};
  }};
  return state;
}
