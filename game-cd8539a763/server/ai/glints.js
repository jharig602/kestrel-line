/** A visible beam gives a patrol a patch to check, never a shooter ID. */
import { GLINT, RAID, SIM, VISION } from '../../shared/tuning.js';
import { gunUp, lampOn, laserEnd, laserOn, nightSight, SHOULDER, REACH, BODY } from '../../shared/sim/beams.js';
import { BTN } from '../../shared/sim/commands.js';
import { lineOfSight } from '../../shared/sim/grid.js';
import { obscured } from '../../shared/sim/throws.js';
import { SEEN, visibilityOf } from '../../shared/sim/vision.js';
import { shoulderOf } from '../../shared/sim/actor.js';
import { wallsOf } from '../../shared/world/floors.js';

/** How dark it is there, from 0 at noon to 1. */
export const gloom = (raid, z) => (raid.map.light === 'dark' || raid.map.basement != null && z === raid.map.basement ? 1 : 1 - (raid.daylight ?? (raid.map.light === 'night' ? 0 : 1)));
/** They put it on when it gets dark, if they have it. */
export const goggled = (raid, a) => (a.kind === 'player' ? !!a.nvg : !!nightSight(a.inv?.equip) && gloom(raid, a.z) > 0.6);

/** What this one is shining, for whoever could see it, or null. */
export function shining(raid, a, infrared) {
  if (!gunUp(a) || a.busy) return null;
  const aiming = !!(raid.drivers.get(a.id)?.last?.buttons & BTN.ADS), laser = laserOn(a.weapon, aiming), lamp = lampOn(a.weapon, aiming), seen = (d) => d && (!d.ir || infrared);
  const line = seen(laser), glow = !!seen(lamp);
  if (!line && !glow) return null;
  const s = shoulderOf(a), tick = raid.world.tick;
  // A distance belongs to one ray. Never reuse a previous length down
  // a different corridor, even when two bots think on the same tick.
  raid.glints ??= new Map();
  let b = raid.glints.get(a.id);
  if (!b || b.tick !== tick || b.x !== s.x || b.y !== s.y || b.z !== a.z || b.aim !== a.aim) {
    b = { tick, x:s.x, y:s.y, z:a.z, aim:a.aim, dx:Math.cos(a.aim), dy:Math.sin(a.aim) };
    raid.glints.set(a.id,b);
  }
  if (line && b.end == null) {
    const bodies = [...raid.world.actors.values()].filter(o => o !== a && o.alive && o.z === a.z);
    b.end = laserEnd(wallsOf(raid.map,a.z), b.x,b.y,b.aim,SHOULDER,bodies);
  }
  return { ...b, line, glow, beam:glow && lamp.beam };
}

// Only the visible sample survives this check. A light point has no
// flanks or all-round awareness radius, including at very close range.
function sample(raid, bot, b, reach) {
  const a = bot.actor;
  if (a.dazzled > 0 || a.z !== b.z) return null;
  const eye = shoulderOf(a), fx = Math.cos(a.aim), fy = Math.sin(a.aim);
  const grid = wallsOf(raid.map,a.z);
  function visible(x,y) {
    const u=x-eye.x, v=y-eye.y, r=Math.hypot(u,v);
    return r > .05 && u*fx + v*fy >= r*Math.cos(VISION.CONE_HALF_ANGLE)
      && Math.hypot(u*RAID.PICTURE,v) <= reach
      && lineOfSight(grid,eye.x,eye.y,x,y)
      && visibilityOf(raid.map,a,{x,y,z:a.z,stance:0}) === SEEN.SEEN;
  }
  const u=a.x-b.x, v=a.y-b.y, along=u*b.dx+v*b.dy;
  if (b.line) {
    const x=b.x+b.dx*b.end, y=b.y+b.dy*b.end;
    if (b.end < REACH && Math.hypot(x-a.x,y-a.y) <= BODY+.005 && visible(x,y))
      return {kind:'on',x,y};
    const mid=Math.max(0,Math.min(b.end,along));
    for (const d of [mid,mid-4,mid+4,mid-8,mid+8,b.end-.3]) {
      if (d<0 || d>b.end) continue;
      const x=b.x+b.dx*d, y=b.y+b.dy*d;
      if (Math.hypot(x-a.x,y-a.y)>BODY && visible(x,y)) return {kind:'line',x,y};
    }
  }
  if (!b.glow || !b.beam || along<=0) return null;
  // Use each lamp's real cone and throw. Outside direct glare, the
  // observer can still notice a lit patch on the floor or near a wall.
  const [cosine,length]=b.beam, distance=Math.hypot(u,v);
  if (distance <= length && along >= cosine*distance && visible(b.x,b.y))
    return {kind:'lamp',x:b.x,y:b.y};
  if (distance > length + reach/RAID.PICTURE) return null;
  const half = Math.acos(cosine);
  for (const offset of [0,-.8*half,.8*half]) {
    const angle=b.aim+offset, dx=Math.cos(angle), dy=Math.sin(angle);
    const end=laserEnd(grid,b.x,b.y,angle,SHOULDER,[],length)-.06;
    for (const d of [end,end*.5]) {
      if (d<.5) continue;
      const x=b.x+dx*d, y=b.y+dy*d;
      if (visible(x,y) && !obscured(b,{x,y,z:a.z},a.clouds)) return {kind:'pool',x,y};
    }
  }
  return null;
}

export function catches(raid,bot,o,b,reach) {
  return b && b.aim===o.aim ? sample(raid,bot,b,reach)?.kind ?? null : null;
}

/** Only a light visible on the person makes their silhouette easier to pick out. */
export function illuminated(raid,bot,o,reach) {
  const b=shining(raid,o,goggled(raid,bot.actor));
  if (!b) return false;
  const point=sample(raid,bot,b,reach);
  return !!point && (point.kind==='on' || point.kind==='lamp' ||
    point.kind==='line' && Math.hypot(point.x-b.x,point.y-b.y)<1);
}

export function glints(raid,bot,reach,every,investigate,hostile) {
  const a=bot.actor, t=raid.world.tick*SIM.DT, infrared=a.infrared=goggled(raid,a);
  if (a.dazzled>0 || bot.target || t<(bot.glintAt??-99)+GLINT.AGAIN) return;
  for (const o of raid.world.actors.values()) {
    if (o===a || !o.alive || o.z!==a.z || !o.weapon?.mods || Math.hypot(o.x-a.x,o.y-a.y)>REACH+reach/RAID.PICTURE) continue;
    if (!o.weapon.mods.laser && !o.weapon.mods.light || !hostile(raid,a,o)) continue;
    const b=shining(raid,o,infrared), point=b && sample(raid,bot,b,reach);
    if (!point) continue;
    const dark=gloom(raid,a.z), odds=(GLINT.DAY+(GLINT.DARK-GLINT.DAY)*dark)*(point.kind==='on'?GLINT.ON_THEM:1);
    if (!raid.rng.chance(1-Math.exp(-odds*every*SIM.DT))) continue;
    bot.glintAt=t;
    investigate(bot,t,Math.atan2(point.y-a.y,point.x-a.x));
    return;
  }
}
