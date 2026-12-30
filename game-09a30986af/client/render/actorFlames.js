// The server sends one position per burn tick, without an actor ID.
// Only attach a pulse to one unambiguous, fully visible rig. Never draw
// loose fire at the wire position or carry it across a gap in visibility.
import {BURN} from '../../shared/tuning.js';
import {THREE} from './surface.js';

// A visible flag on a detached child isn't enough. The rig may have been
// replaced, hidden by a parent, or removed after the presenter queued it.
function shown(node,parent){
  while(node && node!==parent){
    if(!node.visible)return false;
    node=node.parent;
  }
  return !!parent && node===parent && parent.visible;
}

export function actorFlames(position,tint,size,mobile,scene){
  const pulses=[],posed=new Map(),active=new Map(),anchor=new THREE.Vector3();
  const layer=mobile?3:5;
  let resolved=false;
  function pulse(event,now){
    pulses.push({event,until:now+BURN.EVERY*1000});
  }
  function pose(person,visible){
    if(pulses.length||active.size)posed.set(person,visible===true);
  }
  function resolve(now,storey,inSight){
    for(const {event:e,until} of pulses){
      if(e.z!==storey||now>=until||!inSight(e.x,e.y,e.z))continue;
      let found=null;
      for(const p of posed.keys()){
        const at=p.root.position;
        // Allow for the short interpolation delay on remote actors. Even a
        // sensed neighbour makes the match ambiguous in close quarters.
        if(p.z!==e.z||!(Math.hypot(at.x-e.x,at.z-e.y)<=.6))continue;
        if(found){found=null;break;}
        found=p;
      }
      if(found)active.set(found,{until,storey});
    }
    for(const [p,tick] of active){
      const at=p.root.position;
      if(!posed.get(p)||now>=tick.until||tick.storey!==storey||p.z!==storey||!inSight(at.x,at.z,p.z))active.delete(p);
    }
    resolved=true;
  }
  function clear(){
    pulses.length=0;posed.clear();active.clear();resolved=false;
  }
  function write(n,storey){
    if(!resolved){clear();return n;}
    resolved=false;pulses.length=0;posed.clear();
    for(const p of active.keys()){
      const mat=p.mesh?.material,chest=p.mesh?.skeleton?.bones[1];
      if(p.z!==storey||p.sensed||p.fall||!Number.isFinite(p.age)||!mat?.visible||
        mat.colorWrite===false||(mat.transparent&&mat.opacity<=0)||
        !shown(p.mesh,p.root)||!shown(chest,p.root)||!shown(p.root,scene)){
        active.delete(p);continue;
      }
      if(n+2*layer>size.length)continue; // other effects own the budget first
      // Bone 1 is the chest on the standard and stand-in skeletons. Read
      // the actual pose so crawling and leaning move the point of origin.
      chest.updateWorldMatrix(true,false);
      for(let side=-1;side<=1;side+=2){
        anchor.set(-.08,side===1?.30:.18,side*.24).applyMatrix4(chest.matrixWorld);
        const age=p.age+side*.33;
        for(let i=0;i<layer;i++){
          // Staggered repeating parcels, hot at the fabric and cooler at
          // the tip. World-up buoyancy stays upright with a prone rig.
          const phase=age*(side===1?3.9:3.4)+i/layer;
          const t=phase-Math.floor(phase);
          const sway=Math.sin(age*21+i*1.7);
          const at=n*3,rgba=n*4;
          position[at]=anchor.x+t*(.07*sway+.035);
          position[at+1]=anchor.y+t*(.42+.052*Math.sin(14*age+side));
          position[at+2]=anchor.z+side*.045*Math.sin(t*Math.PI);
          tint[rgba]=1.9-.52*t;
          tint[rgba+1]=1.12-1.02*t;
          tint[rgba+2]=.38-.34*t;
          tint[rgba+3]=.93*(1-t*t)*Math.min(1,t*12);
          size[n++]=(.231+.024*sway)*(1-.79*t);
        }
      }
    }
    return n;
  }
  return {pulse,pose,resolve,write,clear};
}
