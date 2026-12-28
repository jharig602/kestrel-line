import { ACTION } from '../shared/tuning.js';
import { S2C } from '../shared/net/protocol.js';
import { makeSound, NOISE } from '../shared/sim/sound.js';
import { canTouch } from '../shared/sim/vision.js';
import { inSector } from '../shared/world/sector.js';
import { handleAt, overlaps, setControl } from '../shared/world/controls.js';

export function controlError(raid,a,{id,active}) {
  const map=raid.map, d=map.fixtures.byId.get(id);
  if (!d || typeof active!=='boolean') return 'Unknown control';
  if (map.changed.has(id)===active) return 'Already switched';
  const handle=handleAt(d,a);
  if (!handle || !inSector(a.sector,handle) || !canTouch(map,a,handle,ACTION.REACH)) return 'Out of reach';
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
  // Reliable state changes only. Late arrivals also get the full set in WELCOME.
  const msg={t:S2C.CONTROLS,controls:[...map.changed]};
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
    if (!controlError(raid,a,action)) switchControl(raid,action,a.id);
    return;
  }
}
