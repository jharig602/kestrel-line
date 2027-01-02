/** A connection is never the owner of a journey. The same checkpoint survives both
 * switching sockets and losing the server between departure and the next welcome. */
import { RIDE, SQUAD } from '../shared/tuning.js';
import { mapDef, mapIds } from '../shared/world/maps/index.js';
import { routeAccess } from '../shared/data/routes.js';
import { platform, aboard } from '../shared/world/rail.js';
import { navFor, randomPoint, pointOf, indexOf, clearWalk } from '../shared/world/nav.js';
import { everyItem } from '../shared/items/inventory.js';
import { activeRaids, openRaid } from './matchmaker.js';
import { randomHex } from './profiles.js';
import { hire, removeBot, wearKit } from './raid.js';
import { takeStock } from './ai/supplies.js';
import { squadReport } from './contracts.js';

const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const conditions = ['health','food','water','stamina','winded','pain','stim','pulse','calmIn',
  'ears','ringIn','face','hand','mobility','noSprint'];
const state = a => structuredClone(Object.fromEntries(conditions.map(k=>[k,a[k]])));
export function leg(id, stops) {
  return { id, leg: stops + 1, bonus: Math.round(100*RIDE.XP*Math.min(stops,RIDE.MAX_BONUS_LEGS)) };
}

export function canContinue(p, player, r) {
  const id = player.continueTo, kind = player.transitKind;
  return r.how==='extracted' && player.role==='pmc' && id && id !== r.map &&
    mapIds().includes(id) && routeAccess(p,mapDef(id)).contractor.open &&
    (kind==='train' || kind==='tram') && !!platform(id,kind);
}

// A boarding party has its own key, never a login, lobby code or public journey label.
// A subsequent departure (even to the same destination) gets a new key.
function departure(raid, player) {
  const groups = raid.departures ??= new Map();
  const key = [player.side,player.transitKind,player.continueTo].join('/');
  if (!groups.has(key)) {
    const count = [...raid.players.values()].filter(q=>q.side===player.side && q.continueTo===player.continueTo).length;
    groups.set(key,{group:randomHex(16),id:player.journey?.id || randomHex(3).toUpperCase(),count: Math.max(1,count)});
  }
  return groups.get(key);
}

function companions(raid, player) {
  const travelling = [];
  for (const bot of raid.bots) {
    if (bot.hiredBy !== player || !bot.actor.alive) continue;
    const home = !bot.actor.health.down;
    if (home && aboard(raid,bot.actor,player.transitKind)) {
      travelling.push({name:bot.name, face:bot.actor.face, level:bot.actor.level, inv:structuredClone(bot.inv),
        body:state(bot.actor), issued:[...bot.issued]});
      player.hires = (player.hires || []).filter(h=>h.name!==bot.name);
    } else if (!(player.hires || []).some(q=>q.name===bot.name)) {
      (player.hires ??= []).push({name:bot.name,home});
    }
    // An employee and their equipment can exist on only one side of a transfer.
    removeBot(raid,bot);
  }
  return travelling;
}

/** Keep the normal inventory in the save as the *only* copy. No recovery clock,
 * free kit, bank deposit, contract payment, or quest extraction along the way. */
export function checkpoint(p, player, r) {
  const raid = player.raidRef, previous = p.ride;
  const group = departure(raid,player);
  const stops = (previous?.stops || 0) + 1;
  r.journey = leg(group.id,stops-1);
  const proof = {
    map:r.map, via:r.detail.via, seconds:r.seconds, stats:r.stats, team:squadReport(player),
    lightRun:player.lightRun && !player.inv.equip.body, contributed:player.contributed,
    teamHaul:player.teamHaul, stage:player.courier?.stage,
    bossCredit:[...player.bossCredit || []], guardCredit:player.guardCredit,
    rescued:[...player.rescued || []].some(q=>q.outcome==='extracted' ||
      !q.over && q.actor.alive && !q.actor.health.down && q.actor.z===player.actor.z && distance(player.actor,q.actor)<8),
  };
  const crew = companions(raid,player);
  p.inv = structuredClone(player.inv);
  // As on a normal extraction, coverage follows retained UIDs. A claim can
  // only be made once, on the map where the item was actually lost.
  const kept = new Set([...everyItem({inv:p.inv})].map(it=>it.uid));
  p.insured = p.insured.filter(uid=>!player.own.uids.has(uid) || kept.has(uid));
  p.ride = { ...group, map:player.continueTo, kind:player.transitKind, stops, crew,
    body:state(player.actor), visits:structuredClone(player.pendingVisits),
    held:[...previous?.held || [],structuredClone(proof)] };
  return p.ride;
}

export function validCheckpoint(p) {
  const t = p.ride;
  return t && mapIds().includes(t.map) && ['train','tram'].includes(t.kind) &&
    /^[0-9a-f]{32}$/.test(t.group) && Number.isSafeInteger(t.stops) && t.stops>0 &&
    Array.isArray(t.held) && Array.isArray(t.visits) && Array.isArray(t.crew) &&
    t.body?.health?.alive && !t.body.health.down && !!platform(t.map,t.kind);
}

// Select a connected tile on the platform with enough neighbouring spaces for
// the party. This also avoids landing on a rail, obstacle or hazardous border.
export function landing(raid,kind) {
  const nav = navFor(raid.map), at = platform(raid.mapId,kind);
  const spaces = [];
  for (let x=-RIDE.PLATFORM;x<=RIDE.PLATFORM;x++) for (let y=-RIDE.PLATFORM;y<=RIDE.PLATFORM;y++) {
    const i = indexOf(nav,at.x+x,at.y+y,at.z||0);
    if (!nav.main[i]) continue;
    const spot = pointOf(nav,i);
    if (distance(spot,at)>RIDE.PLATFORM || [...raid.world.actors.values()].some(a=>
        (a.hired || a.kind==='player') && a.z===spot.z && distance(a,spot)<.8)) continue;
    spaces.push(spot);
  }
  const first = raid.arrival;
  spaces.sort((a,b)=>distance(a,first||at)-distance(b,first||at));
  const spot = first ? spaces.find(q=>clearWalk(nav,first,q)) : spaces.find(q=>
    spaces.filter(s=>distance(q,s)<3 && clearWalk(nav,q,s)).length>=SQUAD.MOST);
  return spot || spaces[0] || first || at;
}

// Relocate, never delete, defenders. Clear the whole landing area before the
// first simulation tick, preserving all enemy loadouts and encounter counts.
function clearPlatform(raid, at) {
  const nav = navFor(raid.map), radius = RIDE.CLEAR+RIDE.PLATFORM;
  for (const bot of raid.bots) {
    if (bot.employer || distance(bot.actor,at)>=radius) continue;
    let point;
    for (let i=0;i<200;i++) {
      const q = randomPoint(nav, raid.rng);
      if (distance(q,at)<radius || q.z!==bot.actor.z ||
          raid.bots.some(b=>b.actor.z===q.z && distance(b.actor,q)<1)) continue;
      point=q;
      break;
    }
    point ||= nav.open.map(i=>pointOf(nav,i)).find(q=>distance(q,at)>=radius &&
      !raid.bots.some(b=>b.actor.z===q.z && distance(b.actor,q)<1));
    if (point) Object.assign(bot.actor,point);
  }
}

export function nextRaid(t, hooks, level) {
  const live = activeRaids().find(r=>r.transfer===t.group && r.mapId===t.map);
  if (live) return live;
  const crew = Math.min(SQUAD.MOST,Math.max(1,t.count || 1));
  const raid = openRaid(t.map, { ...hooks, level, crew, more:(crew-1)*SQUAD.MORE,
    party:crew>1 ? t.group : null });
  raid.transfer=t.group;
  raid.stops=t.stops;
  raid.arrival=landing(raid,t.kind);
  clearPlatform(raid,raid.arrival);
  return raid;
}

export function restoreParty(raid,player,t) {
  Object.assign(player.actor,structuredClone(t.body));
  raid.refresh(player);
  for (const q of t.crew) {
    const bot = hire(raid,player,{name:q.name,face:q.face,level:q.level,grade:0});
    if (!bot) continue;
    bot.actor.inv=bot.inv=structuredClone(q.inv);
    Object.assign(bot.actor,structuredClone(q.body));
    bot.issued=new Set(q.issued);
    wearKit(bot.actor);
    takeStock(bot);
  }
}
