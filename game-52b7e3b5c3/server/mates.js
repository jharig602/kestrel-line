import { AMMO } from '../shared/items/ammo.js';
import { standable } from '../shared/world/maps/index.js';
import { circleFits } from '../shared/sim/grid.js';
import { BODY } from '../shared/tuning.js';
/**
 * What squadmates can do for each other out there: get somebody up, patch them, point at things, and watch when it is over for you.
 *
 * DOWN, NOT DEAD. While somebody in your squad is still on their feet, what would have killed you puts you on the ground instead,
 * unless it was your head. You can crawl, point, and use a pistol if you have one (ai/floor.js), and that is all. They have SQUAD.DOWN seconds, less each time, to get
 * to you, and the clock stands still while they are at it. It takes something made for it (`revive` in the registry), theirs or your own:
 * with neither of you carrying one, you do not go down, you die. With nobody left to come for you there is nothing to wait for.
 * Alone, none of this exists. shared/sim/health.js decides that you fall; this decides what happens after.
 */
import { SQUAD, SIM, ACTION } from '../shared/tuning.js';
import { turned } from './story.js';
import { S2C } from '../shared/net/protocol.js';
import { isVital } from '../shared/sim/health.js';
import { PARTS } from '../shared/items/armour.js';
import { canTouch } from '../shared/sim/vision.js';
import { itemDef } from '../shared/items/registry.js';
import { locate, takeItem } from '../shared/items/inventory.js';
import { usedUp, MED_FOR } from '../shared/sim/medicine.js';
import { hiresOf } from './ai/hires.js';

export const crewOf = (raid, p) => (p.squad ? [...raid.players.values()].filter((q) => q !== p && q.squad === p.squad) : []);
/** Out there and on their feet. */
export const able = (q) => !q.over && q.actor.alive && !q.actor.health.down;
export const isDown = (p) => !p.over && p.actor.alive && p.actor.health.down;
/** Everybody who would come: the others, and whoever works for them. */
export const partyOf = (raid, p) => [...crewOf(raid, p), ...hiresOf(raid, p)];
// Somebody who works for you has nobody at a screen to tell.
const say = (p, text, soft = false) => p.conn?.send({ t: S2C.NOTE, text, soft });
/** Everywhere something can be got at out there. */
const boxesOf = (inv) => [inv.pockets, inv.bag, inv.secure, inv.equip?.body?.pack].filter(Boolean);
/** What somebody carries that would get a friend up: the best of it. */
export function reviverIn(inv) {
  let best = null;
  for (const box of boxesOf(inv)) for (const { item } of box?.items || []) { const d = itemDef(item.id); if (d.revive && d.revive > (best ? itemDef(best.id).revive : 0)) best = item; }
  return best;
}
export const lifterOf = (raid, p) => partyOf(raid, p).find((q) => (q.action || q.job)?.kind === 'lift' && (q.action || q.job).id === p.actor.id);

/** Once a tick for each player. `drop()` empties their hands. */
export function stepDown(raid, p, drop) {
  const h = p.actor.health, crew = partyOf(raid, p);
  if (!h.down) { p.down = null; h.mercy = p.falls < SQUAD.DOWN.length && crew.some((q) => able(q) && (q.reviver || p.reviver)); return; }
  if (!p.down) {
    p.down = { left: SQUAD.DOWN[p.falls++] }; drop(); turned(raid, p, 'down');
    for (const q of crew) if (!q.over) say(q, `${p.name} is down. Get to them`);
  }
  if (!lifterOf(raid, p)) p.down.left -= SIM.DT;
  if (p.down.left > 0 && crew.some(able)) return;
  h.down = false; h.alive = false; h.causeOfDeath ||= 'thorax';
}

/** Whoever they mean, if they are one of theirs and in reach. */
export function mateAt(raid, p, id, reach = ACTION.REACH) {
  const q = partyOf(raid, p).find((x) => x.actor.id === id);
  return q && !q.over && q.actor.alive && canTouch(raid.map, p.actor, q.actor, reach) ? q : null;
}
/** Yours before theirs. `from` is whose it is. */
export function reviverFor(p, q) { for (const from of [p, q]) { const item = reviverIn(from.inv); if (item) return { item, from }; } return null; }
/** Up, and in no state for another one. Returns whose bag it came out of, or null if it has gone from there meanwhile. */
export function raise(raid, p, q, uid) {
  const from = [p, q].find((x) => locate({ inv: x.inv }, uid)), it = from && locate({ inv: from.inv }, uid).item; if (!it) return null;
  const share = itemDef(it.id).revive; it.left--; if (usedUp(it)) takeItem({ inv: from.inv }, uid);
  const h = q.actor.health; h.down = false; h.grace = 0; q.down = null; q.actor.fellTo = null; turned(raid, q, 'up');
  for (const part of PARTS) if (isVital(part)) h.parts[part].hp = Math.max(h.parts[part].hp, h.parts[part].max * share);
  say(q, `${p.name} got you up. You are in a bad way`, true); say(p, `${q.name} is up`, true);
  return from;
}

/** Point at a place. Only ever a place: a mark says nothing the one who made it was not already looking at. */
export function mark(raid, p, m) {
  const a = p.actor, t = raid.world.tick / SIM.HZ;
  if (!p.squad) return 'There is nobody to show';
  if (!Number.isFinite(m.x) || !Number.isFinite(m.y) || Math.hypot(m.x - a.x, m.y - a.y) > SQUAD.MARK_REACH) return 'Too far away';
  p.marks = (p.marks || []).filter((x) => t - x < 4); if (p.marks.length >= SQUAD.MARKS) return null;
  p.marks.push(t);
  for (const q of [p, ...crewOf(raid, p)]) q.conn.send({ t: S2C.MARK, n: p.place, x: m.x, y: m.y, z: a.z, foe: m.foe ? 1 : 0 });
  return null;
}

/** It is over for you and not for them. Asking again moves on to the next one. */
export function watch(raid, p) {
  if (!p.over) return 'Not while you are out there';
  const all = crewOf(raid, p).filter((q) => !q.over && q.actor.alive).sort((a, b) => a.place - b.place), now = all.indexOf(p.watching);
  look(p, all[(now + 1) % all.length] || null);
  return p.watching ? null : 'Nobody is left out there';
}
function look(p, q) {
  p.watching = q; if (q) q.dirty = true; p.conn.send({ t: S2C.WATCH, id: q ? q.actor.id : null, name: q?.name, n: q?.place });
}
/** Whose eyes this player sees through. Once the one they were watching is done, somebody else, or nobody. */
export function eyesOf(raid, p) {
  if (!p.watching) return p;
  if (p.watching.over || !p.watching.actor.alive) { const q = crewOf(raid, p).find((x) => !x.over && x.actor.alive); look(p, q || null); }
  return p.watching || p;
}

// The person being moved keeps their original bleed-out clock. Only a revive
// can pause that clock, and dragging never teleports a teammate between floors.
export function signal(raid,p,kind) {
  if(kind==='cancel'){p.supply=null;return null;}
  if(!p.squad||!['meds','ammo'].includes(kind))return 'Join a squad first';
  if(raid.world.tick<(p.nextCall||0))return 'Wait before calling again';
  const calibre=kind==='ammo'?AMMO[p.actor.weapon?.ammoId]?.calibre:undefined;
  if(kind==='ammo'&&!calibre)return 'Hold a gun to request matching ammo';
  p.nextCall=raid.world.tick+SIM.HZ*8;
  p.callNumber=(p.callNumber||0)+1;
  p.supply={kind,number:p.callNumber,calibre,until:raid.world.tick+60*SIM.HZ};
  const text=p.name+' needs '+(kind==='meds'?'medical supplies':'ammo · '+calibre);
  for(const q of [p,...crewOf(raid,p)])if(!q.over)say(q,text,true);
  return mark(raid,p,{x:p.actor.x,y:p.actor.y});
}
export function tow(raid,p,id,carry=false) {
  if(p.towing){p.towing=null;p.carrying=false;return null;}
  const q=mateAt(raid,p,id);
  if(!q||!isDown(q)||q.actor.z!==p.actor.z)return 'Move closer to a downed teammate';
  if(p.awayAt||p.drone||p.actor.busy||p.action||p.actor.weapon?.reloading||lifterOf(raid,q)||crewOf(raid,p).some(m=>m.towing===q))return 'Hands busy';
  if(carry&&!q.down?.stable)return 'Stabilize them before carrying';
  p.carrying=carry;p.carryHit=p.stats.taken;
  p.towing=q;say(q,p.name+' is moving you to cover',true);
  return null;
}
export function moveMate(raid,p) {
  const q=p.towing;
  if(!q)return;
  const a=p.actor,b=q.actor;
  if((p.carrying&&p.stats.taken>p.carryHit)||p.awayAt||!able(p)||!isDown(q)||p.action||lifterOf(raid,q)||a.z!==b.z||!mateAt(raid,p,b.id,ACTION.REACH+.35)){
    p.towing=null;p.carrying=false;return;
  }
  const d=Math.hypot(a.x-b.x,a.y-b.y);
  const space=p.carrying ? .18 : .76;
  if(d<space+.02)return;
  const f=Math.min(d-space,(p.carrying?8:3.6)*SIM.DT)/d;
  const x=b.x+(a.x-b.x)*f,y=b.y+(a.y-b.y)*f;
  if(!standable(raid.map,x,y,b.z)||!circleFits(raid.map.floors[b.z].walls,x,y,BODY.RADIUS)){
    p.towing=null;p.carrying=false;return;
  }
  b.x=x;b.y=y;
}

// One dressing per knockdown. This buys time, it never replaces a revive.
// Anything that stops a bleed will do: what is made for it first, and the big kits last.
const DRESSINGS=[...new Set(['med-bandage','med-dressings','med-tourniquet',...MED_FOR['light-bleed'],...MED_FOR['heavy-bleed']])];
const dressingCost=it=>itemDef(it.id).pool?ACTION.BLEED_COST:1;
const dresses=it=>DRESSINGS.includes(it.id)&&it.left>=dressingCost(it);
export function dressing(p){
  const carried=boxesOf(p.inv).flatMap(box=>box.items.map(e=>e.item)).filter(dresses);
  return carried.sort((a,b)=>DRESSINGS.indexOf(a.id)-DRESSINGS.indexOf(b.id))[0];
}
export function stabilize(p,q,uid){
  const it=locate({inv:p.inv},uid)?.item;
  if(!q.down||q.down.stable||!it||!dresses(it))return false;
  it.left-=dressingCost(it);
  if(usedUp(it))takeItem({inv:p.inv},uid);
  q.down.stable=true;
  q.down.left+=30;
  for(const part of Object.values(q.actor.health.parts))part.bleed=0;
  say(q,p.name+' stabilized you · +30s',true);
  say(p,q.name+' stabilized · Move to cover or revive',true);
  p.stats.stabilized=(p.stats.stabilized||0)+1;
  return true;
}
