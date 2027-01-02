import { BTN } from '../shared/sim/commands.js';
import { nextRepack } from '../shared/items/repack.js';

// Hold only when there's work to do. Otherwise send the ordinary reload
// immediately, including clearing a jam. No repeat swaps on a held key.
// A press while it is going on stops it, though not straight after it began,
// so that two quick taps are still one reload.
/** Seconds into a reload before the key stops it. */
const RELOAD_STOP=.3;
export function reloadInput(){
  let held=0, key, pending=false, packing=false, going=0, stopped=false;
  return (buttons,gun,inv,dt)=>{
    const down=buttons&BTN.RELOAD, out=buttons&~BTN.RELOAD;
    const id=gun?.uid||gun?.id;
    going=gun?.reloading>0?going+dt:0;
    if(held && (id!==key || !inv || buttons&BTN.FIRE)) pending=packing=false;
    if(!down){
      const tap=pending;
      held=0;pending=packing=stopped=false;
      return tap?out|BTN.RELOAD:out;
    }
    if(!held && going>0){
      held=dt;key=id;stopped=true;
      return going>RELOAD_STOP?out|BTN.STOP:out;
    }
    if(stopped)return out;
    if(!held){
      key=id;
      pending=!!(gun && inv && !gun.jam && !(buttons&BTN.FIRE) && nextRepack(inv,gun));
      held=dt;
      if(!pending)return buttons;
    }else held+=dt;
    if(pending && held>=.38){pending=false;packing=true;}
    return packing?out|BTN.REPACK:out;
  };
}
