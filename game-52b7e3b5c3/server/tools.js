// Raid-only consumables. Clients choose a carried UID, never a world position.
import { locate, takeItem } from '../shared/items/inventory.js';
import { itemDef } from '../shared/items/registry.js';
import { SIM, ACTION } from '../shared/tuning.js';
import { makeSound, NOISE } from '../shared/sim/sound.js';
import { handleAt } from '../shared/world/controls.js';
import { canTouch } from '../shared/sim/vision.js';
import { inSector } from '../shared/world/sector.js';
import { switchControl } from './controls.js';
import { castRay } from '../shared/sim/grid.js';
import { wallsOf } from '../shared/world/floors.js';
import { remoteAction } from './drones.js';

export function deployTool(raid,p,uid){
  const {world,map}=raid, a=p.actor, ctx={inv:p.inv};
  const at=locate(ctx,uid);
  if(!at?.entry || itemDef(at.item.id).type!=='utility')return 'Choose a tool you carry';
  const op=itemDef(at.item.id).action;
  if(op==='camera')return remoteAction(raid,p,{do:'launch',uid});
  if(op==='wedge'||op==='breach'){
    const d=map.fixtures.doors.filter(d=>{
      const handle=handleAt(d,a);
      return handle && map.changed.has(d.id) && inSector(a.sector,handle) && canTouch(map,a,handle,ACTION.REACH);
    }).sort((x,y)=>Math.hypot(x.x-a.x,x.y-a.y)-Math.hypot(y.x-a.x,y.y-a.y))[0];
    if(!d)return 'Stand beside a closed door';
    const locks=raid.wedges??=new Map();
    if(op==='wedge'){
      if(locks.get(d.id)>world.tick)return 'Already wedged';
      locks.set(d.id,world.tick+35*SIM.HZ);
    }else{
      locks.delete(d.id);
      switchControl(raid,{id:d.id,active:false},a.id);
      world.sounds.push(makeSound(NOISE.BLAST,d.x,d.y,d.z,55,a.id,world.tick));
    }
    p.toolFlash={id:at.item.id,until:world.tick+2*SIM.HZ};
  }else if(op==='glass'||op==='range'){
    if(p[op]>world.tick)return 'Already in use';
    p[op]=world.tick+90*SIM.HZ;
  }else{
    const kind=({sensor:'whistler',marker:'lark',screen:'smoke'})[op];
    if(!kind)return 'Unknown tool';
    if(a.throwReady>world.tick)return 'Hands busy';
    a.throwReady=world.tick+SIM.HZ;
    (world.thrown??=[]).push({kind,tool:at.item.id,owner:a.id,start:world.tick,age:0,x:a.x,y:a.y,z:a.z,fromX:a.x,fromY:a.y,flight:.05,height:0});
  }
  takeItem(ctx,uid,true);
  return null;
}
export function toolReadout(raid,p){
  const t=raid.world.tick, a=p.actor;
  if(p.toolFlash?.until<=t)delete p.toolFlash;
  if(!(p.glass>t || p.range>t || p.toolFlash))return;
  const out={};
  if(p.toolFlash)out.used=p.toolFlash.id;
  if(p.glass>t)out.glass=Math.ceil((p.glass-t)*SIM.DT);
  if(p.range>t){
    const ray=castRay(wallsOf(raid.map,a.z),a.x,a.y,Math.cos(a.aim),Math.sin(a.aim),60);
    out.range=ray.hit?Math.round(ray.dist*10)/10:60;
  }
  return out;
}
