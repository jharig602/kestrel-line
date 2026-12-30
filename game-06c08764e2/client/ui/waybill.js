import { personalSites } from '../render/personalSites.js';
import { handleOf } from '../../shared/world/furniture.js';
import { containerStyles } from '../render/containerStyles.js';
import { ACTION, RAID, SIM } from '../../shared/tuning.js';
import { canTouch } from '../../shared/sim/vision.js';
import { inSector } from '../../shared/world/sector.js';
import { guide, exitDistance } from './exfil.js';

// Use the same doors, storeys and interaction reach as the live raid. Never look at box contents.
export function firstStop(map, me, searched, now) {
  const sites=personalSites(map);
  const boxes = map.containers.filter(c => !sites.has(c.id) && c.z === me.z && c.kind !== 'safe' &&
    !searched.has(c.id) && inSector(me.sector, c) && exitDistance(me, c) <= 80)
    .sort((a,b) => exitDistance(me,a) - exitDistance(me,b));
  for (const box of boxes.slice(0, 6)) {
    const walk = guide(map, box, me.sector);
    const route = walk(me, now);
    if (route && route.metres <= 100 && canTouch(map, route.path.at(-1), handleOf(box, route.path.at(-1)), ACTION.REACH))
      return { box, walk, name:containerStyles(map).get(box.id)?.name || box.name };
  }
  return null;
}

// All state lives for one deployment. A late arrival gets their own clock.
export function waybill(mapId, profile, role, touch) {
  if (mapId !== 'checkpoint' || !profile || profile.stats?.raids > 1) return null;
  const scav = role === 'scav';
  let start, origin, stop, lastSearch, moved = false, openedAt, injuredAt, nextCheck = 0;
  return s => {
    if (s.practice || s.watching || s.dead || s.down || !s.total) return '';
    const left = s.pred.ticksLeft * SIM.DT;
    if (left <= 0) return '';
    start ??= left;
    const age = start - left;
    if (age >= 900) return '';
    const me = s.me;
    origin ??= {x:me.x,y:me.y};
    moved ||= exitDistance(origin,me) >= 1.4;
    const count = s.searched.size;
    if (s.bagOpen || s.action || s.exitHere || s.pred.extract > 0) return '';
    if (count && openedAt == null) openedAt = age;
    const pad = s.key?.('use');
    const use = pad || (touch ? 'Search' : 'F');
    const heal = s.key?.('heal') || (touch ? 'Heal' : 'H');
    const chart = s.key?.('map') || (touch ? 'Map' : 'M');
    const hurt = Object.values(s.pred.health || {}).some(p => p.bleed || p.hp < p.max);
    if (!hurt) injuredAt = null;
    else injuredAt ??= age;
    if (hurt && age-injuredAt < 9 && left > 45) return heal+' · Use carried meds. Bleeding comes first.';
    if (age < 6 && !moved && !count && s.near?.verb !== 'Search') return scav ? 'Die here and you lose this kit and its loot.' :
      'On death, gear drops. Secure case contents stay.';
    if (!moved && !count && s.near?.verb !== 'Search' && left > 120 && !s.tracked && !s.exits.some(e=>e.pinned))
      return (pad ? 'Left stick' : touch ? 'Move pad' : 'W A S D')+' · Move toward cover';
    if (!count && left > 120 && age < 240 && !s.tracked && !s.exits.some(e=>e.pinned)) {
      if (s.near?.verb === 'Search') return touch && !pad ? 'Search, then tap loot to take it' : use+' · Search, then '+(pad?'take an item':'Shift-click loot to take it');
      if (s.now >= nextCheck) {
        nextCheck = s.now + 4000;
        if (!stop || lastSearch !== s.map.revision) stop = firstStop(s.map, me, s.searched, s.now);
        lastSearch = s.map.revision;
      }
      const route = stop?.walk(me,s.now);
      if (route) {
        const target=route.metres<2 ? stop.box : route.target;
        const octant=Math.round(Math.atan2(target.y-me.y,target.x-me.x)*4/Math.PI);
        const arrow='→↘↓↙←↖↑↗'[(octant+8)%8];
        if (s.near?.control && !s.near.active && s.near.name === 'Steel door')
          return (pad || (touch ? s.near.verb : 'F'))+' · Open door. Face loot for Search.';
        if (s.near && route.metres < 2.5) return arrow+'  Face the '+stop.name+' until Search appears';
        return arrow+'  '+(route.turn || stop.name)+' · '+Math.ceil(route.metres)+' m · '+use+' to search';
      }
      if (stop) { stop=null; nextCheck=s.now+1000; }
      return 'Look for a crate or locker · '+use+' to search';
    }
    if (openedAt != null && age-openedAt < 10 && left > 120)
      return 'Wounded? '+heal+' uses carried meds. Bleeds first.';
    if (s.tracked && left>120) return '';
    const free = s.exits.filter(e=>!e.blocked && !e.cost);
    const exit = s.exits.find(e=>e.pinned&&!e.blocked) ||
      free.sort((a,b)=>exitDistance(me,a)-exitDistance(me,b))[0];
    // Leave the picture clear between reminders once they know their way around.
    const since = age - (openedAt ?? 240);
    if (since > 32 && since % 90 > 9 && left > 120 && (!exit || exitDistance(me,exit)>14)) return '';
    if (!exit) return chart+' · Check exit costs and opening times';
    if (exit.pinned || exitDistance(me,exit)<14)
      return exit.name+' · Stay in the exit for '+RAID.EXTRACT_SECONDS+' s';
    return chart+' · Pick '+exit.name+' to trace a way out';
  };
}
