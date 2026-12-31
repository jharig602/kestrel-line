import { BTN } from '../shared/sim/commands.js';
import { nextRepack } from '../shared/items/repack.js';

// Hold only when there's work to do. Otherwise send the ordinary reload
// immediately, including clearing a jam. No repeat swaps on a held key.
export function reloadInput(){
  let held=0, key, pending=false, packing=false;
  return (buttons,gun,inv,dt)=>{
    const down=buttons&BTN.RELOAD, out=buttons&~BTN.RELOAD;
    const id=gun?.uid||gun?.id;
    if(held && (id!==key || !inv || buttons&BTN.FIRE)) pending=packing=false;
    if(!down){
      const tap=pending;
      held=0;pending=packing=false;
      return tap?out|BTN.RELOAD:out;
    }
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
