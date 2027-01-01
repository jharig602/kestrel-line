import {repWindow,repPeriod,soakMs} from '../shared/data/training.js';
import {ITEMS} from '../shared/items/registry.js';

const clocks=new WeakMap();
// Cross the animation's contacts once, including for other squad members.
// A late snapshot or a background tab must not replay an earlier splash.
export function campContacts(actor,me,audible,now,play){
  if(!actor.pose||!actor.activity){clocks.delete(actor);return;}
  const {id,seed,start}=actor.activity,ms=now-start,old=clocks.get(actor);
  clocks.set(actor,{id,start,ms});
  if(!audible||old?.id!==id||old.start!==start||ms-old.ms>250||ms<=old.ms)return;
  const listener=me.pose||me, dx=actor.pose.x-listener.x;
  const d=Math.hypot(dx,actor.pose.y-listener.y);
  if(d>=12)return;
  function pass(time,sound){
    if(old.ms<time&&ms>=time)play(sound,{spatial:true,pan:dx/8,level:actor===me?1:.68*(1-d/12)});
  }
  if(id==='tub'){
    pass(1170,'immerse');pass(soakMs-1430,'emerge');return;
  }
  const period=repPeriod[id];
  if(!period)return;
  const {center,sweep}=repWindow(id,seed,ms);
  const at=f=>period*(sweep+f);
  if(id==='strength'){pass(at(center),'plates');pass(at(.94),'floorWeight');}
  if(id==='endurance'){pass(at(.16),'slide');pass(at(center),'catch');}
  if(id==='speed'){pass(at(center-.25),'stride');pass(at(center),'pivot');pass(at(center+.24),'stride');}
}

// No network queries or timers. A short crossfade between motor grains
// expires even if snapshots stop. The server only sends visible devices.
export function motorCues(){
  let last=[],next=0;
  return (list,ear,t,play)=>{
    if(!list?.length||!ear){last=[];next=0;return;}
    if(t<next)return;
    next=t+.115;
    let near=null,dist=14;
    for(const [x,y,id] of list){
      const model=ITEMS[id]?.model;
      if(model!=='moth'&&model!=='badger')continue;
      const d=Math.hypot(x-ear.x,y-ear.y);
      const delta=Math.min(...last.filter(q=>q[2]===id).map(q=>Math.hypot(x-q[0],y-q[1])));
      const moving=delta>.025&&delta<2.5;
      if(d>=dist||(!moving&&model==='badger'))continue;
      near={pan:(x-ear.x)/9,level:(1-d/14)**2,moving,model};dist=d;
    }
    last=list;
    if(near)play(near);
  };
}
