// Only rank targets which the raid client has already checked for reach,
// sector and cover. Server actions still validate the selected target.
function key(t){
  return t.mate!=null?'mate:'+t.mate:t.stair?'step:'+t.stair:'object:'+t.id;
}

export function shownTarget(target,aiming){
  return aiming&&target?.loot?null:target;
}

export function interactionFocus(){
  let choices=[],current,manual,lockedAim;
  function reset(){choices=[];current=manual=null;}
  function cycle(aim){
    if(choices.length<2)return;
    const i=choices.findIndex(t=>key(t)===current);
    manual=current=key(choices[(i+1)%choices.length]);
    lockedAim=aim;
  }
  function pick(list,me,pointDistance){
    choices=list;
    if(!list.length){reset();return null;}
    // Preserve an explicit choice until you turn away, leave range or act.
    if(manual&&Math.cos(lockedAim-me.aim)<.4)manual=null;
    let chosen=manual&&list.find(t=>key(t)===manual);
    if(!chosen){
      manual=null;
      let best=Infinity;
      for(const t of list){
        const dx=t.x-me.x,dy=t.y-me.y,dist=Math.hypot(dx,dy);
        const facing=dist<.07?0:Math.cos(Math.atan2(dy,dx)-me.aim);
        const pointer=list.length>1&&pointDistance?pointDistance(t):Infinity;
        const priority=t.downed?-9:t.mate!=null?-.32:t.body?-.23:t.door ? .23 : 0;
        // Give the object under the pointer a strong lead. On sticks use
        // facing. A small tie margin prevents chatter at a door threshold.
        const score=dist*.58-facing+priority-(key(t)===current ? .12 : 0)
          -Math.max(0,1-pointer/38)*3;
        if(score<best){best=score;chosen=t;}
      }
    }
    current=key(chosen);
    chosen.count=list.length;
    return chosen;
  }
  return {pick,cycle,reset};
}
