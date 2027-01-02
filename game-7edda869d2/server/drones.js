import {landingSound,CONTACT} from '../shared/sim/sound.js';
import { MAT, isSolid } from '../shared/sim/materials.js';
import { SIM } from '../shared/tuning.js';
import { wallsOf } from '../shared/world/floors.js';
import { lineOfSight, resolveCircle, castRay } from '../shared/sim/grid.js';
import { itemDef, newUid } from '../shared/items/registry.js';
import { locate, stow, takeItem } from '../shared/items/inventory.js';
import { S2C } from '../shared/net/protocol.js';
import { navFor, pointOf, snap } from './ai/nav.js';
import { GRENADES, obscured } from '../shared/sim/throws.js';

// The flyer clears waist-high crates. The rover needs a path around them.
const overhead = material => material!==MAT.LOW && isSolid(material);
const barrier = d => itemDef(d.id).model==='moth' ? overhead : isSolid;
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const linked = (a,d) => a.z===d.z && distance(a,d)<=55;
const available = p => !p.over && !p.awayAt && p.actor.alive && !p.actor.health.down;
const canSee = (grid,a,b,r,clouds) => a.z===b.z && distance(a,b)<=r &&
  lineOfSight(grid,a.x,a.y,b.x,b.y) && !obscured(a,b,clouds);

/** Within an arm's length, where it goes straight back in the bag. */
const HAND=2;
/** Too little left in the battery to take off with, in seconds. */
const SPENT=5;
const toHand=(raid,a,d)=>linked(a,d) && distance(a,d)<=HAND && lineOfSight(wallsOf(raid.world.map,d.z),a.x,a.y,d.x,d.y);

/** Down where it is, for whoever gets there first. Back in the bag if its owner is beside it and has the room. The battery keeps what it had. */
function land(raid,p,why) {
  const d=p.drone, it=d.item, full=itemDef(it.id).battery;
  p.drone=null;
  it.drained=Math.min(full,Math.max(0,Math.round(full-(d.until-raid.world.tick)*SIM.DT)));
  if (why==='asked' && toHand(raid,p.actor,d) && stow({inv:p.inv},it,['bag','pockets'])) {
    raid.world.sounds.push(landingSound(raid.world,p.actor,CONTACT.SOFT));
    return true;
  }
  const nav=navFor(raid.world.map), cell=snap(nav,d.x,d.y,d.z,3), at=cell>=0?pointOf(nav,cell):d, id='d'+newUid();
  raid.ground.set(id,{id,x:at.x,y:at.y,z:d.z,item:it});
  raid.world.sounds.push(landingSound(raid.world,raid.ground.get(id),CONTACT.GEAR));
  if (!p.over && p.actor.alive) p.conn?.send({t:S2C.NOTE,text:(why==='flat'?'Battery flat. ':'')+itemDef(it.id).name.split(' · ')[0]+(p.actor.z===d.z?` is on the ground ${Math.max(1,Math.round(distance(p.actor,d)))} m away`:' is on the ground, on another floor')});
  return false;
}
/** Everything that flies or drives has been on the charger between raids. */
export function charge(items) { for (const it of items) if (it.drained) delete it.drained; }

export function remoteAction(raid,p,m) {
  const a=p.actor, world=raid.world, d=p.drone;
  if (m.do==='launch') {
    if (d) return 'One drone at a time';
    const ctx={inv:p.inv}, at=locate(ctx,m.uid);
    if (!at?.entry || (itemDef(at.item.id).type!=='drone' && at.item.id!=='tool-camera')) return 'Choose a drone you carry';
    const left=itemDef(at.item.id).battery-(at.item.drained||0);
    if (left<SPENT) return 'Battery flat. It charges between raids';
    const it=takeItem(ctx,m.uid,true);
    if (!it) return 'Cannot launch this item';
    p.drone={id:it.id,item:it,x:a.x,y:a.y,z:a.z,angle:a.aim,until:world.tick+left*SIM.HZ};
    return null;
  }
  if (!d || d.id!==m.id) return 'No drone connected';
  if (m.do==='end') { land(raid,p,'asked'); return null; }
  if (!linked(a,d)) return 'Move within 55 m on the same floor';
  if (m.do==='park') { d.goal=null; return null; }
  if (m.do==='go') {
    if(!itemDef(d.id).speed)return 'Fixed camera';
    const {x,y}=m;
    if (!Number.isFinite(x) || !Number.isFinite(y) || distance(d,m)>14) return 'Pick a closer point';
    const angle=Math.atan2(y-d.y,x-d.x);
    if (castRay(wallsOf(world.map,d.z),d.x,d.y,Math.cos(angle),Math.sin(angle),distance(d,m),barrier(d)).hit)
      return 'No clear route';
    d.goal={x,y};
    return null;
  }
  if (m.do!=='detonate' || !itemDef(d.id).strike) return 'No explosive charge';
  // Give nearby players the same visible warning, cover and blast rules as frag.
  (world.thrown ??= []).push({kind:'frag',device:d.id,owner:a.id,x:d.x,y:d.y,z:d.z,
    fromX:d.x,fromY:d.y,height:0,flight:.01,age:0,
    start:world.tick-Math.floor((GRENADES.frag.fuse-.65)*SIM.HZ)});
  p.drone=null;
  return null;
}

function travel(world,d,mx,my) {
  const step=itemDef(d.id).speed*SIM.DT;
  d.angle=Math.atan2(my,mx);
  [d.x,d.y]=resolveCircle(wallsOf(world.map,d.z),d.x+mx*step,d.y+my*step,.2,barrier(d));
}

// Commands carry the same normalized stick as walking. Never repeat an old
// packet indefinitely if the pilot loses their connection.
export function steerDevice(raid,p,cmd) {
  const d=p.drone;
  if (!d || !itemDef(d.id).speed || !available(p) || !linked(p.actor,d) || d.seq===cmd.seq) return;
  d.seq=cmd.seq;
  if (Math.hypot(cmd.mx,cmd.my)<.05) return;
  d.goal=null;
  travel(raid.world,d,cmd.mx,cmd.my);
}

export function tickDevices(raid) {
  for (const p of raid.players.values()) {
    const d=p.drone;
    if (!d) continue;
    if (p.over || !p.actor.alive || raid.world.tick>=d.until) { land(raid,p,raid.world.tick>=d.until?'flat':'left'); continue; }
    if (!available(p) || !linked(p.actor,d)) { d.goal=null; continue; }
    if (!d.goal) continue;
    const remaining=distance(d,d.goal);
    if (remaining<.14) { d.goal=null; continue; }
    travel(raid.world,d,(d.goal.x-d.x)/remaining,(d.goal.y-d.y)/remaining);
    if (distance(d,d.goal)>=remaining-.001) d.goal=null;
  }
}

const round=n=>Math.round(n*100)/100;
export function deviceSnapshot(raid,p,viewer,snap) {
  const a=viewer.actor, world=raid.world, d=p.drone;
  const grid=wallsOf(world.map,a.z);
  for (const q of raid.players.values()) {
    const other=q.drone;
    if (other && canSee(grid,a,other,22,a.clouds))
      (snap.dv ??= []).push([round(other.x),round(other.y),other.id,other.angle]);
  }
  if (!d || p!==viewer || !available(p)) return;
  const cam=snap.cam={id:d.id,seconds:Math.ceil((d.until-world.tick)*SIM.DT),metres:Math.round(distance(a,d))};
  if (toHand(raid,a,d)) cam.hand=1;
  if (!linked(a,d)) { cam.offline=true; return; }
  // Only a local thermal image. No names, actor IDs, loot or off-camera targets.
  const range=itemDef(d.id).model==='moth'?14:10;
  Object.assign(cam,{x:round(d.x),y:round(d.y),z:d.z,angle:d.angle,range,goal:d.goal,heat:[],smoke:[]});
  for (const target of world.actors.values()) {
    if (!target.alive || !canSee(grid,d,target,range,a.clouds)) continue;
    const friend=target===a || (p.squad && raid.drivers.get(target.id)?.squad===p.squad);
    cam.heat.push([round(target.x),round(target.y),round(target.aim),friend?1:0]);
  }
  for (const c of a.clouds || []) if (c.z===d.z && distance(d,c)<range+c.radius)
    cam.smoke.push([round(c.x),round(c.y),round(c.radius)]);
}
