// Cosmetic state belongs to this view, not to the predictor. Remember
// a pose across despawn/re-entry without keeping any hidden mesh alive.
import {planFall} from '../../shared/world/fallClearance.js';
import {stairPose} from '../../shared/world/flights.js';
import {registerHit} from './hitResponse.js';

export function physicalCues(){
  const falls=new Map(),hits=new Map();
  function observe(actors){
    for(const a of actors)if(a.perception===2&&a.fallVisual)
      falls.set(a.id,{row:a.fallVisual});
  }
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
    let state=falls.get(a.id);
    if(!state){state={row:ground};falls.set(a.id,state);}
    if(!state.plan){
      const row=state.row;
      const aim=a.aim??0;
      const cue={seed:row?.[0]??a.id,aim,stance:row?.[6]??a.stance,
        vx:row?(row[10]||0)*.1:a.vx,vy:row?0:a.vy,
        part:row?.[9]===1?'rightThigh':row?.[9]===-1?'leftThigh':null};
      state.plan=row?{angle:row[1]*.001,side:row[2],shift:row[3]*.001,
        compact:row[4]*.001,slope:row[5]*.001,lateral:row[7]*.001,constrained:!!row[8]}:planFall(map,a,cue);
      state.cue=cue;
    }
    // Only continue an actor that was actually on screen. A newly
    // discovered body, or a return after losing sight, is already still.
    a.settled=(!p.drawnAlive&&!p.fall)||state.row?.length===9;
    a.fallPlan=state.plan;
    a.fallCue=state.cue;
    a.climb=stairPose(map,a);
    return a;
  }
  return {observe,hit,pose,endFrame:()=>hits.clear(),clear(){hits.clear();falls.clear();}};
}
