import { unpacked } from '../shared/items/inventory.js';
import { ACTION, SIM } from '../shared/tuning.js';
import { shutOut } from './ai/brain.js';
import { S2C } from '../shared/net/protocol.js';
import { makeSound, NOISE } from '../shared/sim/sound.js';
import { canTouch } from '../shared/sim/vision.js';
import { inSector } from '../shared/world/sector.js';
import { doorSeconds, setOutage, handleAt, overlaps, setControl } from '../shared/world/controls.js';

export function controlError(raid,a,{id,active,restart,manual}) {
  const map=raid.map, d=map.fixtures.byId.get(id);
  if(raid.wedges?.get(id)>raid.world.tick)return 'Wedged · Use a breach bar or wait '+Math.ceil((raid.wedges.get(id)-raid.world.tick)/SIM.HZ)+'s';
  if (!d || typeof active!=='boolean') return 'Unknown control';
  if (!!restart!==(map.outage===id)) return 'Grid status changed · Try again';
  if (d.kind==='door' && manual===false && doorSeconds(map,d)>.4) return 'Power lost · Crank the door by hand';
  if (map.changed.has(id)===active) return 'Already switched';
  const handle=handleAt(d,a);
  if (!handle || !inSector(a.sector,handle) || !canTouch(map,a,handle,ACTION.REACH)) return 'Out of reach';
  if (d.key&&!active&&a.y>=d.y) {
    const inv=raid.players.get(a.id)?.inv||a.inv;
    if(!inv||![...unpacked({inv})].some(it=>it.id===d.key&&it.left>0))return 'Bank Vault · Bank Pass required';
  }
  if (active && d.kind==='door') {
    for (const other of raid.world.actors.values())
      if (other.alive && overlaps(d,other)) return 'Stand clear of the doorway';
    for (const item of raid.ground.values())
      if (overlaps(d,item,.12)) return 'Something is in the doorway';
  }
  return null;
}

export function switchControl(raid,{id,active},source=0) {
  const {map,world}=raid, d=map.fixtures.byId.get(id);
  setControl(map,d,active);
  const door=d.kind==='door';
  world.sounds.push(makeSound(door?NOISE.DOOR:NOISE.POWER,d.x,d.y,d.z,door?15:22,source,world.tick));
  broadcast(raid);
}

export function gridFailure(raid,id) {
  setOutage(raid.map,id);
  broadcast(raid);
}

function broadcast(raid) {
  const {map}=raid;
  // Reliable state changes only. Late arrivals also get the full set in WELCOME.
  const msg={t:S2C.CONTROLS,controls:[...map.changed],outage:map.outage};
  for (const p of raid.players.values()) if (!p.awayAt && (!p.over || p.watching)) p.conn.send(msg);
}

// Route smoothing can skip several waypoints. Test the next metre of
// actual movement, so a patrol opens a shutter only when walking into it.
export function botDoors(raid,a,cmd) {
  const {map}=raid;
  if (map.changed.size===map.powerCuts || a.busy || !a.alive) return;
  const speed=Math.hypot(cmd.mx,cmd.my);
  if (!speed) return;
  const ahead={x:a.x+cmd.mx/speed,y:a.y+cmd.my/speed,z:a.z};
  for (const id of map.changed) {
    const d=map.fixtures.byId.get(id);
    if (d.kind!=='door'|| !overlaps(d,ahead)) continue;
    const action={id,active:false};
    if (controlError(raid,a,action)) { if (raid.wedges?.get(id)>raid.world.tick) shutOut(raid,raid.drivers.get(a.id),d); return; }
    const seconds=doorSeconds(map,d);
    if(seconds>.4){
      const tick=raid.world.tick;
      const job=a.cranking;
      if(!job||job.id!==id||tick-job.last>1)a.cranking={id,start:tick,last:tick};
      a.cranking.last=tick;
      if(tick-a.cranking.start<seconds*SIM.HZ)return;
    }
    a.cranking=null;
    switchControl(raid,action,a.id);
    return;
  }
}
