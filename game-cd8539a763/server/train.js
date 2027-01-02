import { SIM, TRAIN } from '../shared/tuning.js';
import { S2C } from '../shared/net/protocol.js';
import { makeItem } from '../shared/items/registry.js';
import { addToGrid, makeInvGrid } from '../shared/items/inventory.js';
import { makeRng } from '../shared/core/rng.js';
import { aboard, casesAt, coachCells, platform, setTrainCover } from '../shared/world/rail.js';
import { fillContainer } from './loot.js';
import { respondToCache } from './ai/brain.js';
import { destination } from './ride.js';

const canBoard=(r,p,s)=>s.standing&&!p.over&&p.actor.alive&&!p.actor.health.down&&aboard(r,p.actor,s.kind);
export function ticket(r,p,m){
  const service=r.services.find(s=>s.kind===m.kind&&canBoard(r,p,s));
  if(!service)return 'Step into the open coach first';
  if(m.to&&m.to!==destination(r,p,m.kind))return 'That connection is unavailable';
  p.ticket=m.to?{kind:m.kind,to:m.to}:null;
  p.railNote=null;
  return null;
}

function baggage(r) {
  const rng=makeRng(r.seed^0x9217);
  for(const c of casesAt(r.mapId)){
    const grid=makeInvGrid(c.gw,c.gh);
    addToGrid(grid,c.kind==='crate'?makeItem('l-watch',{fir:true}):makeItem('545-ap',{fir:true,n:TRAIN.ROUNDS}));
    for(const e of fillContainer(c,rng,3).items)addToGrid(grid,e.item);
    r.containers.set(c.id,{...c,grid,touched:false});
  }
}

// Send only a schedule that's already been announced. Changes are reliable,
// not tied to snapshot loss. Rejoining players receive current platform state.
export function serviceNotice(r,p,s,now){
  if(p.over||p.awayAt||now<s.start)return;
  const phase=now>=s.end?'gone':now>=s.until?'leaving':now>=s.at?'standing':'approach';
  const inCar=canBoard(r,p,s);
  if(!inCar&&p.ticket?.kind===s.kind)p.ticket=null;
  const prior=p.railNote?.[s.kind];
  if(phase==='gone'&&!prior)return;
  const second=Math.floor(now);
  if(prior&&prior.phase===phase&&prior.inCar===inCar&&prior.second===second)return;
  const to=inCar?destination(r,p,s.kind):null;
  if(p.ticket?.kind===s.kind&&to!==p.ticket.to)p.ticket=null;
  const chosen=inCar&&p.ticket?.kind===s.kind&&!!to;
  const note={kind:s.kind,phase,at:s.at,until:s.until,end:s.end,start:s.start,now,inCar,to,chosen};
  if(s.kind==='train'&&phase==='standing'&&prior?.phase!=='standing')note.cover=r.map.trainCover;
  p.conn.send({t:S2C.NOTE,service:note});
  p.railNote||={};
  p.railNote[s.kind]=phase==='gone'?null:{phase,inCar,second};
}

// Take one photograph of the whole party before finish() removes the first
// passenger. A changed destination, a missed choice or a Weasel always goes home.
export function railTick(r,finish,closeBox,stopAction){
  const t=r.world.tick/SIM.HZ;
  for(const s of r.services){
    if(t<s.start||s.done)continue;
    if(!s.called){
      s.called=true;
      if(s.kind==='train')s.responders=respondToCache(r,platform(r.mapId,s.kind),false,true);
    }
    if(!s.standing&&t>=s.at&&t<s.until){
      s.standing=true;
      if(s.kind==='train'){
        setTrainCover(r.map,coachCells(r.map,r.world.actors.values()));
        baggage(r);
      }
    }
    if(s.standing&&t>=s.until){
      const riders=[...r.players.values()].filter(p=>canBoard(r,p,s));
      for(const p of riders){
        p.transitKind=s.kind;
        const to=destination(r,p,s.kind);
        p.continueTo=p.ticket?.kind===s.kind&&p.ticket.to===to?to:null;
      }
      s.standing=false;
      if(s.kind==='train'){
        setTrainCover(r.map,null);
        for(const c of casesAt(r.mapId)){
          for(const p of r.players.values()){
            if(p.open===c.id)closeBox(p);
            if(p.action?.id===c.id||p.action?.boxId===c.id)stopAction(p);
          }
          r.containers.delete(c.id);
        }
      }
      for(const p of riders)finish(r,p,'extracted',{via:s.kind==='train'?'train217':'tram17',name:s.kind==='train'?'Train 217':'Tram 17',fee:0});
    }
    for(const p of r.players.values())serviceNotice(r,p,s,t);
    if(t>=s.end)s.done=true;
  }
}
