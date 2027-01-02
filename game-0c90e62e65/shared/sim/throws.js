import {FIRE_BOTTLE} from '../tuning.js';
import { supply } from '../items/lineSupply.js';
// Shared by the aiming guide, practice yard and authoritative raid.
import { clamp } from '../core/mathx.js';
import { castRay } from './grid.js';
import { wallsOf } from '../world/floors.js';

export const TYPES = ['frag', 'smoke', 'flash'];
export const GRENADES = {
  bottle: {name:'Fire bottle',effect:'fire',colour:'#ec7b33',fuse:FIRE_BOTTLE.FUSE,radius:FIRE_BOTTLE.RADIUS,life:FIRE_BOTTLE.DRY},
  frag:  { name:'Frag',  colour:'#ff9554', fuse:1.8, radius:5, life:.85 },
  smoke: { name:'Smoke', colour:'#86ddd1', fuse:1.1, radius:3.5, life:12 },
  flash: { name:'Flash', colour:'#ffdc70', fuse:1.35, radius:8, life:.55 },
};
for(const d of supply)if(d.throwable)GRENADES[d.throwable.kind]=d.throwable;
export const throwKinds=Object.keys(GRENADES);
export const effectOf=kind=>GRENADES[kind]?.effect||kind;
export const MAX_THROW = 16;

export function trajectory(map, a, angle, distance) {
  const dx=Math.cos(angle), dy=Math.sin(angle);
  const reach=clamp(distance, 1, MAX_THROW);
  const wall=castRay(wallsOf(map,a.z),a.x,a.y,dx,dy,reach);
  const d=wall.hit ? Math.max(0,wall.dist-.18) : reach;
  return { x:a.x+dx*d, y:a.y+dy*d, z:a.z, fromX:a.x, fromY:a.y,
    flight:.24+d*.036, height:1+d*.16, distance:d, blocked:wall.hit };
}
export function along(path, fraction) {
  const t=clamp(fraction,0,1);
  return { x:path.fromX+(path.x-path.fromX)*t, y:path.fromY+(path.y-path.fromY)*t,
    z:path.z, up:.12+1.1*(1-t)+4*path.height*t*(1-t) };
}
export function cloudRadius(age) {
  return GRENADES.smoke.radius * Math.max(0,Math.min(1,age*1.8,(GRENADES.smoke.life-age)/2));
}
export function obscured(viewer, target, clouds) {
  if (!clouds?.length) return false;
  const dx=target.x-viewer.x, dy=target.y-viewer.y, dd=dx*dx+dy*dy;
  if (dd<1) return false;
  for (const c of clouds) {
    if (c.z!==viewer.z && c.z!==target.z) continue;
    const t=clamp(((c.x-viewer.x)*dx+(c.y-viewer.y)*dy)/dd,0,1);
    if ((viewer.x+t*dx-c.x)**2+(viewer.y+t*dy-c.y)**2 < c.radius**2) return true;
  }
  return false;
}
