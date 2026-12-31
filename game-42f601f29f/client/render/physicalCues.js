import {registerHit} from './hitResponse.js';

export function physicalCues(){
  const hits=new Map();
  function hit(e,me){
    const id=e.onMe?me.id:e.targetId;
    if(id==null||e.killed)return;
    const prev=hits.get(id);
    if(!prev||e.damage>prev.damage)hits.set(id,e);
  }
  function pose(map,p,a,ground){
    if(a.alive!==false){
      if(a.perception===2&&hits.has(a.id))registerHit(p,hits.get(a.id));
      return a;
    }
    return a;
  }
  return {hit,pose,endFrame:()=>hits.clear(),clear:()=>hits.clear()};
}
