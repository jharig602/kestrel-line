import { services } from '../shared/world/rail.js';
import { ticket, railTick, serviceNotice } from './train.js';
import { hawkTeam, hawkLook, wearsHawk } from '../shared/data/hawks.js';
import {fallVisual} from './fallVisual.js';
import { shotDirection } from './shotDirection.js';
import { hearPass } from './shotPass.js';
import {deployTool,toolReadout} from './tools.js';
import { reserveAt, unlockReserve } from './reserves.js';
import { visibleWear, wearSlots, wearEffect } from '../shared/items/lineSupply.js';
import { equipmentDrain, treatmentFactor } from '../shared/items/outfit.js';
import { zonesAt } from '../shared/world/floors.js';
import { raidMap, setControl, doorSeconds } from '../shared/world/controls.js';
import { botDoors, controlError, switchControl } from './controls.js';
import {sectorFor,inSector,entriesFor} from '../shared/world/sector.js';
import {sectorNav} from '../shared/world/nav.js';
import { stepBorder } from './border.js';
import { prepareWork,finishWork } from './fieldWork.js';
import { handOver } from './aid.js';
import { suggestExit, sendRally } from './rally.js';
import { dispatch, dispatchInfo, runSearch, finishStop, expireDispatch } from './courier.js';
import { departing } from './contracts.js';
import { stepLairs } from './lairs.js';
import { handleOf, searchable } from '../shared/world/furniture.js';
import { stepWalks, walkHit, walkFell } from './walks.js';
import { stopPay } from './oneMore.js';
import { stepStay, timeLock, foundIt, jobDid, jobDone } from './stay.js';
import { busyPlaces } from '../shared/world/busy.js';
import { schedule, stepIncidents, clearIncident, restartGrid, exposure } from './incidents.js';
import { signal, tow, moveMate } from './mates.js';
import { treatment, actionPose, reloadPose, encodePose } from '../shared/sim/gestures.js';
import { exitState } from '../shared/world/exfils.js';
import {raidMinute,DAY_RATE} from '../shared/world/day.js';
import { scrub } from './maintenance.js';
import {pastWeather} from './weatherHistory.js';
import {calendarAt,raidDay,solar,EPOCH,YEAR_S} from '../shared/world/year.js';
/**
 * One live raid: the authoritative world, everyone in it, and everything lying about.
 *
 * Everything a client believes about the raid originates here. The jobs that look small and
 * are not:
 *
 *   DRAINING INPUT   the network delivers commands in bursts and gaps. See drainCommand().
 *   WHAT TO SEND     every snapshot, sound, tracer and dropped item goes through a vision
 *                    query. Anything sent here is something a modified client can draw.
 *   HANDS            looting, healing and extracting take time, can be interrupted, and are
 *                    decided here. The client only ever asks.
 */

import { RIVAL, SIM, NET, RAID, SOUND, ACTION, MOVE, STRAIN, NEEDS, SQUAD, BOT, LEVELS, pace } from '../shared/tuning.js';
import { reloadWork, rackDelay, advanceReload, reloadSeconds, reloadFactor, switchWork, switchAction, advanceSwitch } from '../shared/sim/weapon.js';
import { hasBeam, nextBeam, nightSight } from '../shared/sim/beams.js';
import { makeWorld, addActor, removeActor, stepWorld } from '../shared/sim/world.js';
import { charge, remoteAction, steerDevice, deviceSnapshot, tickDevices } from './drones.js';
import { toss, stepThrows, throwView, evade } from '../shared/sim/grenades.js';
import { stepBurning } from './burning.js';
import { leaveFire, mindTheFire } from './ai/hazards.js';
import { gunXP, SKILLS, trainingOf } from '../shared/data/training.js';
import { makeActor, TEAM, STANCE } from '../shared/sim/actor.js';
import { sanitiseCommand, emptyCommand, BTN } from '../shared/sim/commands.js';
import { rotatingExits } from './exitRotation.js';
import { assignments, forestPosts } from './longRoutes.js';
import { BOSSES, headcount, threat } from '../shared/data/threat.js';
import { loadMap, mapDef, spawnPointIn } from '../shared/world/maps/index.js';
import { makeSnapshot, packMate, S2C, EVENT } from '../shared/net/protocol.js';
import { perceivedBy, visibilityOf, canTouch, SEEN } from '../shared/sim/vision.js';
import { magShape } from '../shared/items/registry.js';
import { soundsFor, makeSound, CONTACT, landingSound, strideFor, NOISE, WOUND, audibility } from '../shared/sim/sound.js';
import { makeRng, randomSeed } from '../shared/core/rng.js';
import { stopped } from '../shared/data/gunStory.js';
import { applyMed, holdsStill, treats, usedUp } from '../shared/sim/medicine.js';
import { healthOf } from '../shared/data/recovery.js';
import { makeHealth, damagePart, injuries, workOf, breathOf, BLEED } from '../shared/sim/health.js';
import { stress, settle, needs, deafen, clearEars, tension, handsOf, thirsty, hungry, worthEating, swallow } from '../shared/sim/strain.js';
import { triage, autoHeal, treatmentHint } from '../shared/sim/triage.js';
import { sameRegion, partName } from '../shared/items/body.js';
import { PARTS } from '../shared/items/armour.js';
import { weapon } from '../shared/items/weapons.js';
import { nextRepack } from '../shared/items/repack.js';
import { cancelReload, retrofit, spareLocations, swap, service } from '../shared/items/magazines.js';
import { postStatus } from '../shared/data/postmaster.js';
import { evidenceSites } from '../shared/world/evidenceSites.js';
import { BOSS_FILES } from '../shared/data/evidence.js';
import { EVIDENCE } from '../shared/data/evidence.js';
import { dropHere, startDrop, finishDrop, barred, didHere, stepField, tookPart, felled } from './errands.js';
import { capacityOf, fitsMag, itemDef, valueOf, newUid, makeItem } from '../shared/items/registry.js';
import {
  moveItem, nested, takeItem, carriedGrids, everyItem, unpacked, stow, stowLoot, locate, consume, countCarried, carriedWeight, isFull, layOut, gridsIn, addToGrid, makeInvGrid,
  cashOn, pourable, sizeOf, entryAt, stackable, WEAPON_SLOTS, painkillers,
} from '../shared/items/inventory.js';
import { makeHistory, recordHistory } from './rewind.js';
import { crewPosts } from './ai/haunts.js';
import { raidRole, struck, gave, account, leftover, noticed } from './story.js';
import { holster, pistolOut, reach } from './ai/floor.js';
import { gearUp, moveOver, plate } from './ai/gearing.js';
import { dressing, stabilize, crewOf, isDown, stepDown, lifterOf, partyOf, mateAt, raise, reviverIn, reviverFor, mark, watch, eyesOf } from './mates.js';
import { onFire, onActorHit, onProjectileEvent, onDeath, onSegment, recordHit } from './combat.js';
import { looseItem, makeKit } from './loot.js';
import { rollBox } from './trace.js';
import { bigFinds } from './bigFinds.js';
import { supplyReport, reportSupplies } from './supplies.js';
import { navFor, randomPoint, clearWalk, pointOf, indexOf } from './ai/nav.js';
import { gridCell } from '../shared/world/mapGrid.js';
import { gridFor } from '../shared/items/inventory.js';
import { placeToll,tollPublic,tollCommand,tollTick,tollAsk } from './toll.js';
import { roster, muster, organize } from './ai/sections.js';
import { joinRun, supplyRuns } from './ai/patrols.js';
import { takeJob } from './ai/orders.js';
import { makeBot, driveBot, hear, onHurt, witness } from './ai/brain.js';
import { bleedOn } from './ai/pursuit.js';
import { stepTracks, treadOn } from './tracks.js';
import { available } from './ai/reach.js';
import { provision, takeStock, settleLoad, short, wants, canShoot } from './ai/supplies.js';
import { pocketGrenades } from './ai/lobs.js';
import { stepAid } from './ai/aid.js';
import { hiresOf, order } from './ai/hires.js';

let nextRaidId = 1;
let nextActorId = 1;

/** What the after-action report calls people. */
const NAMES = {
  scav: ['Dov', 'Marek', 'Pell', 'Yusk', 'Tomaz', 'Hesk', 'Brann', 'Ivo', 'Garrick', 'Senna', 'Ostap', 'Wen', 'Mirka', 'Jory', 'Pasha', 'Lenk', 'Oda', 'Rusk', 'Teodor', 'Bela', 'Karol', 'Nils', 'Vesna', 'Grigo', 'Edda', 'Milos', 'Runa', 'Stepan', 'Tova', 'Zoltan'],
  scavTag: ['Old', 'Little', 'Lucky', 'Red', 'One-Eye', 'Quiet', 'Long', 'Mad', 'Sleepy', 'Cousin', 'Uncle', 'Limping', 'Frostbit', 'Two-Coat'],
  contractor: ['Ferro', 'Lacquer', 'Hollis', 'Quill', 'Sable', 'Anders', 'Tack', 'Moreau', 'Rook', 'Vance', 'Isker', 'Juno', 'Cinder', 'Brandt', 'Halyard', 'Mercer', 'Stroud', 'Pike', 'Tamsin', 'Coil', 'Drummond', 'Slate', 'Orrin', 'Keel', 'Marlow', 'Thorne', 'Vesper', 'Locke', 'Garnet', 'Wick'],
  contractorTag: ['Sgt.', 'Cpl.', 'Lt.', 'Doc', 'Chief'],
  boss: BOSSES,
};

/**
 * Raid creation. Bare by default - an empty map with two people on it is what the netcode
 * tests want. `populate` fills it with bots and loot, which is what players want.
 */
export function createRaid(mapId, seed = randomSeed(), opts = {}) {
  const map = raidMap(loadMap(mapId));
  if(mapId==='mall')for(const d of map.fixtures.doors)if(d.key)setControl(map,d,true);
  const world = makeWorld({ map, seed });
  // Weasels come in when it has been going for a while. The clock everybody sees is what is left of it.
  const late = opts.late ? Math.round(makeRng(seed ^ 0x3a81c5).range(...RAID.LATE) * pace(map) * SIM.HZ) : 0;
  world.ticksLeft = map.durationTicks - late;

  const ms=Date.now(),now=calendarAt(ms);
  const startDay=opts.startDay??now.day,startMinute=opts.startMinute??now.minute;
  const year=Math.floor((ms-EPOCH)/(1000*YEAR_S));
  const weatherStart=year*YEAR_S+(startDay*1440+startMinute)*60/DAY_RATE;
  const raid = {
    weatherStart,weatherHistory:pastWeather(mapId,weatherStart),
    startDay, startMinute, daylight: solar(startDay,startMinute).daylight,
    id: nextRaidId++,
    mapId, seed, map, world, recordHit, late,
    open: !!opts.open,
    /** The squad it was opened for, how many contractors they brought on themselves, and which of them have been in it. */
    party: opts.party || null, more: opts.more || 0, crew: Math.max(1, Math.min(SQUAD.MOST, opts.crew || 1)), been: new Set(),
    danger: opts.danger || 1,
    /** What the people coming in are, on average. Contractors are picked round it: contractorLevel. */
    level: opts.level || 1,
    /** connection id -> player record */
    players: new Map(),
    /** actor id -> whoever is driving it, so nothing has to search. */
    drivers: new Map(),
    rng: makeRng(seed ^ 0x9e3779b9),
    snapAccum: 0,
    emptyTicks: 0,
    history: makeHistory(),
    /** Combat events this tick, before filtering. An event is a moment, not a state. */
    events: [],
    bots: [], outings: [], quiet: [],
    /** Who the dead were, for whoever is still bleeding from something they did. */
    names: new Map(), squads: new Map(), outlaws: new Set(), nextWave: 0, nextSquad: 1,
    /** How many locals this map is used to, and how many contractors have got away. */
    locals: 0, left: 0,
    containers: new Map(searchable(map).map((c) => [c.id, { ...c, locked: c.kind === 'safe' ? map.key : null, grid: null, touched: false }])),
    /** Loose items and corpses: id -> { id, x, y, z, item } or { ..., corpse } */
    ground: new Map(),
    /** Called with (player, result) when somebody's raid ends. */
    onEnd: opts.onEnd || (() => {}),
    onProgress: opts.onProgress || (() => {}),
    payToll:opts.payToll,
  };
  const evidence=evidenceSites(map);
  for(const [id,site] of evidence.sites) raid.containers.get(site.box.id)[id.startsWith('plant-')?'drop':'evidence']=id;
  if(evidence.issues.length) console.warn('Quest placement',evidence.issues);
  raid.botLoots = (bot) => botLoots(raid, bot);
  raid.gearUp = (bot, id) => { const got = gearUp(raid, bot, id, putBack, wearKit); if (got.length) boxChanged(raid, id); return got; };
  raid.rustle = (bot) => rustle(raid, bot);
  raid.refresh = (p) => refresh(raid, p);
  raid.bodyChanged = id => boxChanged(raid,id);
  raid.onHit = (target, p, record, dir) => hitTaken(raid, target, p, record, dir);
  raid.services=opts.populate||opts.events?services(mapId,seed,world.ticksLeft/SIM.HZ):[];
  if (opts.populate) populate(raid);
  if (opts.populate) placeToll(raid,p=>nearEntry(raid,p));
  if(opts.populate||opts.events)raid.queue=schedule(raid);
  return raid;
}

// ---------------------------------------------------------------------------
// Filling the map
// ---------------------------------------------------------------------------

/**
 * About your level, and never below what the map asks for. A team has a level of its own near that, and everybody in it is
 * somewhere round theirs: mostly close to it, now and then a beginner somebody took along, or a veteran. See LEVELS.
 */
function contractorLevel(raid, squad) {
  const { rng } = raid, low = mapDef(raid.mapId).level, teams = raid.teamLevels ||= new Map();
  if (!teams.has(squad)) teams.set(squad, Math.max(raid.level, low * LEVELS.MAP + LEVELS.MAP_MORE) + rng.range(-LEVELS.TEAM, LEVELS.TEAM));
  const far = rng.chance(LEVELS.ODD) ? rng.range(...LEVELS.FAR) * (rng.chance(0.5) ? 1 : -1) : rng.range(-LEVELS.NEAR, LEVELS.NEAR);
  return Math.max(1, Math.round(teams.get(squad) + far));
}

export function spawnBot(raid, kind, at, squad, { home = null, leader = null, bossId = null, issue = null, level = 0, name = null, face = faceOf(raid, nextActorId), grade = 0, fit = null, hawk = kind === 'contractor' && hawkTeam(raid.mapId, raid.seed, squad) } = {}) {
  const scav = kind !== 'contractor';
  // A level is worth what yours is, in skills, whoever they are. Only a contractor's also buys better gear:
  // that, and not their hands, is what makes a local the easier fight.
  level ||= scav ? mapDef(raid.mapId).level + face % 10 : contractorLevel(raid, squad);
  const inv = makeKit(kind, raid.rng, bossId, scav ? grade : Math.min(BOT.GEAR_MOST, level * BOT.GEAR) + grade + SQUAD.GEAR * (raid.crew - 1),0,issue);
  fit?.(inv);
  const actor = addActor(raid.world, makeActor({
    id: nextActorId++, kind, team: scav ? TEAM.SCAVENGER : TEAM.CONTRACTOR,
    name: name || bossId && NAMES.boss[bossId] || nameFor(raid, scav ? 'scav' : 'contractor'),
    x: at.x, y: at.y, z: at.z, health: makeHealth(), aim: raid.rng.next() * 6 - 3,
  }));
  actor.inv = inv; actor.face = face;
  actor.bossId = bossId;
  if (!scav) actor.level = level; // on their tag
  if (hawk) { actor.hawk = true; actor.wear = hawkLook(face); }
  actor.skill = Math.min(10, Math.round(level * BOT.LEARNED));
  actor.training = trainingOf(Object.fromEntries(Object.entries(SKILLS).map(([k, s]) => [k, s.per * actor.skill ** 2])));
  wearKit(actor);
  if (kind==='boss' && actor.weapon)actor.weapon.trophy={boss:bossId,uid:actor.weapon.uid};
  if (kind==='guard' && actor.weapon) {
    const w=actor.weapon;
    w.mods ||= {};
    w.mods.light ||= makeItem('mod-dawn',{fir:true});
    w.dark=true;
  }
  // A boss is not a bigger damage sponge everywhere - just harder to put down with one burst.
  if (kind === 'boss') for (const p of PARTS) { const q = actor.health.parts[p]; q.max *= 1.7; q.hp = q.max; }
  const bot = makeBot(actor, { kind, squad, home, leader, rng: raid.rng });
  pocketGrenades(bot); provision(bot);
  bot.patrolSlot = raid.bots.length % RAID.PATROL_STRIDE;
  raid.bots.push(bot);
  raid.squads.set(actor.id, squad);
  raid.drivers.set(actor.id, bot);
  return bot;
}

/** As if they had never come: before the first tick, for somebody else to have their place. */
export function removeBot(raid, bot) {
  raid.bots = raid.bots.filter((b) => b !== bot); raid.squads.delete(bot.actor.id); raid.drivers.delete(bot.actor.id); removeActor(raid.world, bot.actor.id);
}

const HAULED = new Set(['loot', 'money', 'cash', 'doc', 'case', 'key', 'mod', 'wallet']);
/** Somebody who works for this player, beside them. Returns them, or null if there is nowhere to stand. See ai/hires.js. */
export function hire(raid, p, { level = p.actor.level || 1, name, face, grade, medic=false } = {}) {
  const scav=p.role==='scav';
  const nav = scav?sectorNav(raid.map,sectorFor(raid.map,'scav')):navFor(raid.map), l = p.actor; let at = null;
  for (let k = 0; k < 40 && !at; k++) { const q = randomPoint(nav, raid.rng, { near: l, range: 1.5 + k * 0.06 }); if (q && q.z === l.z && clearWalk(nav, l, q) && ![...raid.world.actors.values()].some((o) => o.z === q.z && Math.hypot(o.x - q.x, o.y - q.y) < 0.8)) at = q; }
  if (!at) return null;
  const bot = spawnBot(raid, scav?'scav':'contractor', at, p.side, { level, name, face, grade, hawk: !scav && !!l.hawk }), taken = [p, ...partyOf(raid, p)].map((q) => q.place);
  Object.assign(bot, { hiredBy:p, employer: p, name: bot.actor.name, inv: bot.actor.inv, order: { hold: null, quiet: false }, place: Math.max(0, SQUAD.COLOURS.findLastIndex((_, n) => !taken.includes(n))) });
  // What gets people up is what they are there for. And nothing they brought was found out here.
  if (!bot.reviver) { const kit = makeItem('med-kick'); if (!stow({ inv: bot.inv }, kit, ['pockets', 'bag'])) { bot.inv.pockets.items.pop(); stow({ inv: bot.inv }, kit, ['pockets', 'bag']); } }
  // They come to work, not with a bag full of somebody's teaspoons.
  for (const grid of carriedGrids(bot.inv)) for (const it of grid.items.map((q) => q.item || q)) if (HAULED.has(itemDef(it.id).type) && !itemDef(it.id).eat) takeItem({ inv: bot.inv }, it.uid);
  if(scav){
    bot.role='scav';
    bot.actor.level=level;
    bot.actor.sector=l.sector;
    // The revive item takes priority. Never replace ammunition to fit a bonus.
    if(medic && !stow({inv:bot.inv},makeItem('med-tin'),['pockets','bag'])){
      // A small coat can have only single cells left. Upgrade the issued dressing.
      const spareDressing=[...everyItem({inv:bot.inv})].find(it=>it.id==='med-bandage');
      if(spareDressing)takeItem({inv:bot.inv},spareDressing.uid);
      stow({inv:bot.inv},makeItem('med-dressings'),['pockets','bag']);
    }
  }
  for (const it of everyItem({ inv: bot.inv })) it.fir = false;
  bot.issued = new Set(Object.values(bot.inv.equip).filter(Boolean).map((it) => it.uid));
  takeStock(bot);
  bot.actor.hired = true; bot.actor.aim = l.aim;
  return bot;
}

/** Names repeat between raids, never inside one: a kill list should read like six people. */
function nameFor(raid, kind) {
  const { rng } = raid, taken = (n) => [...raid.world.actors.values()].some((a) => a.name === n);
  for (let k = 0; ; k++) {
    const n = `${rng.chance(0.3) ? `${rng.pick(NAMES[`${kind}Tag`])} ` : ''}${rng.pick(NAMES[kind])}`;
    if (k > 20 || !taken(n)) return n;
  }
}

/** A number the client grows a person from: build, coat, hat, beard. Says nothing about them. */
const faceOf = (raid, id) => (Math.imul(id + 1, 2654435761) ^ Math.imul(raid.seed | 0, 1597334677)) >>> 0;

function nearEntry(raid,p) {
  // Keep the enclosed station clear at deployment; the two protected
  // insertions still get the usual larger clearance.
  if(raid.mapId==='tunnels'){
    const stop=raid.map.land?.railway?.stop;
    if(stop && p.z===stop.z && Math.hypot(p.x-stop.x,p.y-stop.y)<16)return true;
  }
  return raid.map.spawns.some(s=>Math.hypot(s.x-p.x,s.y-p.y)<(raid.quiet.includes(s) ? RAID.SPAWN_CLEAR : 13));
}

/** Place the one remaining body on accessible ground, using the normal
 * corpse visibility and search protocol. Reveal only a map square. */
export function plantReturnBody(raid,p,record) {
  const nav=navFor(raid.map);
  let at=null,best=Infinity;
  if(record.x<raid.map.w&&record.y<raid.map.h&&nav.main[indexOf(nav,record.x,record.y,record.z)])at={x:record.x,y:record.y,z:record.z};
  if(!at)for(const i of nav.open){
    const q=pointOf(nav,i),d=Math.hypot(q.x-record.x,q.y-record.y)+Math.abs(q.z-record.z)*10000;
    if(d<best){at=q;best=d;}
  }
  if(!at)return false;
  const actorId=nextActorId++,id='c'+actorId,grid=layOut(null);
  grid.parts.pockets=gridFor(record.items,8);
  const looks=Array.isArray(record.looks)?[actorId,...record.looks.slice(1)]:null;
  const bodyKind = looks?.[7] == null ? 'player' : raidRole({kind:'player',team:looks[7],hawk:wearsHawk(looks[10])});
  raid.ground.set(id,{id,...at,corpse:actorId,bodyKind,name:record.name||p.name,grid,looks,fall:record.fall,touched:false});
  raid.names.set(actorId,{name:record.name||p.name,kind:'player'});
  const cell=gridCell(at.x,at.y);
  p.returnBodyArea={col:cell.col,row:cell.row,z:at.z,name:cell.name};
  p.conn.send({t:S2C.NOTE,returnBodyArea:p.returnBodyArea,text:'Your last body may be somewhere in '+cell.name+' · Search the area',soft:true});
  // Do not add another team or move actors after players could see them.
  if(record.camp&&!raid.world.tick&&!nearEntry(raid,at)){
    const eligible=raid.bots.filter(b=>!b.employer&&!b.section&&!b.home&&!b.camping&&b.actor.alive);
    const named=eligible.find(b=>b.actor.name===record.killer),known=Array.isArray(record.killerTeam)?record.killerTeam.filter(q=>typeof q?.name==='string'&&['scav','contractor'].includes(q.kind)).slice(0,5):[];
    const groups=[...Map.groupBy(eligible.filter(b=>b.squad),b=>b.squad).values()];
    const returningTeam=known.length&&groups.filter(g=>g.length>=known.length&&g[0].kind===known[0].kind).sort((a,b)=>Math.hypot(a[0].actor.x-at.x,a[0].actor.y-at.y)-Math.hypot(b[0].actor.x-at.x,b[0].actor.y-at.y))[0];
    const locals=eligible.filter(b=>b.kind==='scav').sort((a,b)=>Math.hypot(a.actor.x-at.x,a.actor.y-at.y)-Math.hypot(b.actor.x-at.x,b.actor.y-at.y));
    const team=(named&&named.squad?eligible.filter(b=>b.squad===named.squad):returningTeam||locals.slice(0,3)).slice(0,5);
    const spots=[];
    for(const b of team){
      let q;
      for(let k=0;k<35&&!q;k++){
        const s=randomPoint(nav,raid.rng,{near:at,range:13});
        if(s&&!nearEntry(raid,s)&&Math.hypot(s.x-at.x,s.y-at.y)>3&&
          ![...raid.world.actors.values(),...spots].some(a=>a.z===s.z&&Math.hypot(a.x-s.x,a.y-s.y)<(a.kind==='player'?22:1.2)))q=s;
      }
      if(q)spots.push(q);
    }
    if(team.length&&spots.length===team.length){
      const seat=raid.nextSquad++,members=new Set(team);
      for(const b of raid.bots)if(b.leader&&members.has(b.leader)&&!members.has(b))b.leader=null;
      team.forEach((b,i)=>{
        Object.assign(b.actor,spots[i]);b.home={...at,area:{x0:at.x-15,y0:at.y-15,x1:at.x+15,y1:at.y+15,floors:[at.z]}};b.path=null;b.goal=null;b.orders=null;b.camping=true;
        b.squad=seat;b.leader=i?team[0]:null;raid.squads.set(b.actor.id,seat);
        if(!named&&returningTeam&&team[i]===returningTeam[i]&&known[i]){
          const old=known[i];b.actor.name=old.name.slice(0,18);b.actor.face=Number.isFinite(old.face)?old.face:b.actor.face;b.actor.hawk=b.kind==='contractor'&&!!old.hawk;b.actor.wear=b.actor.hawk?hawkLook(b.actor.face):null;b.actor.looks=null;
        }
      });
    }
  }
  return true;
}

/** Far enough from every living player that nobody watches somebody appear. */
function quietSpot(raid, minDist, opts = {}) {
  const nav = navFor(raid.map);
  for (let k = 0; k < 40; k++) {
    // A place that is all too close to somebody will never do. Stop insisting on it.
    const p = randomPoint(nav, raid.rng, k < 12 ? opts : {});
    if (!p) continue;
    const near = [...raid.players.values()].some((q) => q.actor.alive && Math.hypot(q.actor.x - p.x, q.actor.y - p.y) < minDist);
    const taken = (!raid.players.size||raid.mapId==='tunnels'&&raid.world.tick*SIM.DT<60) && nearEntry(raid,p);
    if (near || taken) continue;
    if (opts.local && raid.bots.some(b => b.actor.alive && b.actor.z === p.z &&
        Math.hypot(b.actor.x-p.x, b.actor.y-p.y) < (k >= 28 ? 4 : b.kind === 'scav' ? RAID.LOCALS_APART : 12))) continue;
    return p;
  }
  return null;
}

function populate(raid) {
  const { map, rng } = raid;
  const size = Math.min(26,(map.contour?.area ?? map.w * map.h) / 3200);
  // Two ways in are kept properly clear, and pickSpawn prefers them. All of them, and there
  // would be nowhere left for anybody to be. Never one with guards posted beside it.
  const due = threat(map), held = due.posts.length > 0 && rng.chance(Math.max(due.chance, Math.min(0.95, due.chance + SQUAD.BOSS * (raid.crew - 1))));
  if(held && map.land?.hides.length)due.posts=forestPosts(map,due.posts,rng);
  else if (held && map.haunts.length) due.posts = crewPosts(map, due.posts.filter((p) => p.role === 'boss'), due.guards, rng);
  const guarded = (s) => (held ? Math.min(...due.posts.map((p) => Math.hypot(p.x - s.x, p.y - s.y))) < RAID.SPAWN_CLEAR : false);
  const ways = [...map.spawns];
  rng.shuffle(ways);
  raid.quiet = ways.sort((a, b) => guarded(a) - guarded(b)).slice(0, 2);

  raid.runs = supplyRuns(map,rng);
  raid.locals = (RAID.LOCALS_ON[map.id] || [0, RAID.LOCALS_END])[1];
  if (held) {
    const squad = raid.nextSquad++;
    for(const boss of due.posts.filter(p=>p.role==='boss')) spawnBot(raid, 'boss', boss, squad, { home: boss, bossId: boss.id });
    const stood = due.posts.filter((p) => p.role === 'guard');
    for (const g of stood) spawnBot(raid, 'guard', g, squad, { home: g });
    // More of them than the map has posts for: near a boss, on the same floor, and not on top of anybody.
    const nav = navFor(map), bosses = due.posts.filter((p) => p.role === 'boss');
    for (let n = stood.length, k = 0; n < due.guards && k < 240; k++) {
      const by = bosses[n % bosses.length], at = randomPoint(nav, rng, { near: by, range: 4 + k / 30 });
      if (!at || at.z !== (by.z || 0) || !clearWalk(nav, by, at) || due.posts.some((p) => (p.z || 0) === at.z && Math.hypot(p.x - at.x, p.y - at.y) < 1.8)) continue;
      const post = { ...by, role: 'guard', id: undefined, x: at.x, y: at.y, z: at.z }; due.posts.push(post); n++;
      spawnBot(raid, 'guard', post, squad, { home: post });
    }
  }
  // One on each supply run. The rest join somebody, or keep to themselves.
  const first = [];
  for (let i=0, n=localsDue(raid); i<n; i++) {
    const other = i >= raid.runs.length && rng.chance(RAID.LOCALS_TOGETHER) && companion(raid, first);
    const local = other && joinLocal(raid, other, 0) || spawnLocal(raid,0,raid.runs[i]);
    if (local && !local.leader) first.push(local);
  }

  const count=headcount(map,raid.seed),plans=roster(map,raid.seed,count);
  const patrolRng=makeRng(raid.seed^0x719db6);
  raid.sections=[];
  let run=0;
  // Each team walks a supply route of its own.
  const regular=count+raid.more-plans.reduce((n,p)=>n+p.size,0);
  for(let left=regular;left>0;){
    // Nobody comes on their own: what is left over goes with the last lot.
    const [least,most]=RAID.TEAM, size=left<least*2?Math.min(left,most):rng.int(least,Math.min(most,left-least));
    left-=spawnSquad(raid,size,raid.runs[run++%raid.runs.length]);
  }
  for(const plan of plans){
    const places=muster(raid,plan,patrolRng,nearEntry);
    if(!places){
      // Preserve the population and protected starts even on a custom map
      // without a clear area large enough for an entire formation.
      for(let left=plan.size;left>0;)left-=spawnSquad(raid,Math.min(2,left),raid.runs[run++]);
      continue;
    }
    const squad=raid.nextSquad++,members=[],leaveAt=departure(raid);
    for(const [i,p] of places.entries()){
      const issue=i===0?plan.role:null;
      const bot=spawnBot(raid,'contractor',p,squad,{leader:members[0]||null,issue});
      bot.leaveAt=leaveAt;
      members.push(bot);
    }
    const team=organize(raid,plan,members,patrolRng);
    if(plan.role!=='sniper')team.orders=takeJob(raid,members[0],'contractor');
    raid.sections.push(team);
  }

  // Thin only the initial loose spawns. Containers, quest placements and drops stay intact.
  for (let i = Math.round((14 * size + 6) * 0.85); i > 0; i--) {
    const p = randomPoint(navFor(map), rng, { zone: rng.pick(map.zones) });
    if (p) dropItem(raid, looseItem(rng, map.danger), p.x + rng.range(-0.25, 0.25), p.y + rng.range(-0.25, 0.25), p.z);
  }
  for (const f of bigFinds(map, raid.seed, (zone, r) => randomPoint(navFor(map), r, { zone }))) dropItem(raid, f.item, f.x, f.y, f.z);
  raid.nextWave = SIM.HZ * 40;
  if (raid.late) before(raid);
}

/** What happened before a Weasel came in: some teams have gone home, and some lie where they were fighting. */
function before(raid) {
  const rng = makeRng(raid.seed ^ 0x5be0c1), nav = navFor(raid.map), places = busyPlaces(raid.map);
  const teams = [...Map.groupBy(raid.bots.filter((b) => b.kind === 'contractor' && !b.employer), (b) => b.squad).values()];
  let owed = Math.round(teams.flat().length * RAID.LATE_GONE); rng.shuffle(teams);
  for (const team of teams) {
    if (team.length > owed + 1 || owed <= 0) continue; owed -= team.length;
    const fell = rng.chance(0.6) && places.length ? rng.pick(places) : null;
    for (const b of team) {
      const at = fell && randomPoint(nav, rng, { near: fell, range: 14 }), a = b.actor;
      if (!at) { raid.bots = raid.bots.filter((q) => q !== b); raid.squads.delete(a.id); raid.drivers.delete(a.id); removeActor(raid.world, a.id); continue; }
      Object.assign(a, { x: at.x, y: at.y, z: at.z, alive: false }); a.health.causeOfDeath = 'thorax'; bury(raid, a);
    }
  }
}

function spawnLocal(raid, clearance, run) {
  const zone = !run && raid.rng.chance(0.75) ? raid.rng.pick(raid.map.zones) : null;
  const at = quietSpot(raid, clearance, { zone, near: run?.[0], range: 10, local: true });
  if (!at) return;
  const local = spawnBot(raid, 'scav', at, 0);
  joinRun(local,run);
  local.orders = takeJob(raid, local, 'scav');
  if (clearance) local.deafUntil = raid.world.tick * SIM.DT + RAID.SETTLE_IN;
  return local;
}
/** Which of these locals somebody would fall in with: one on their own, or now and then a pair. */
function companion(raid, locals) {
  const size = (b) => raid.bots.filter((o) => b.squad && o.squad === b.squad).length || 1;
  const pairs = locals.filter((b) => size(b) === 2), alone = locals.filter((b) => size(b) === 1);
  const from = pairs.length && raid.rng.chance(RAID.LOCALS_THREE) ? pairs : alone;
  return from.length ? raid.rng.pick(from) : null;
}
/** Another local, beside one who is already there and going where they go. Null if there is no room. */
function joinLocal(raid, lead, clearance) {
  const nav = navFor(raid.map), l = lead.actor;
  for (let k = 0; k < 16; k++) {
    const p = randomPoint(nav, raid.rng, { near: l, range: 3.5 });
    if (!p || p.z !== l.z || Math.hypot(p.x - l.x, p.y - l.y) < 1 || !clearWalk(nav, l, p) || (!raid.players.size||raid.mapId==='tunnels'&&raid.world.tick*SIM.DT<60) && nearEntry(raid, p)) continue;
    if ([...raid.players.values()].some((q) => q.actor.alive && Math.hypot(q.actor.x - p.x, q.actor.y - p.y) < clearance)) continue;
    if (!lead.squad) { lead.squad = raid.nextSquad++; raid.squads.set(l.id, lead.squad); }
    const local = spawnBot(raid, 'scav', p, lead.squad, { leader: lead });
    if (clearance) local.deafUntil = raid.world.tick * SIM.DT + RAID.SETTLE_IN;
    return local;
  }
  return null;
}

/** Pick the best available gap if the last teams cannot get full spacing.
 * Even then, never use the two approaches reserved for player arrivals. */
function departure(raid){
  const fraction=raid.rng.range(...RAID.LEAVE_AT);
  if(!raid.map.land)return fraction;
  const allowance=(Math.hypot(raid.map.w,raid.map.h)/MOVE.SPEED_WALK+60)*SIM.HZ/raid.map.durationTicks;
  return Math.min(fraction,1-allowance);
}

function spawnSquad(raid, size, run) {
  const nav = navFor(raid.map);
  const roomAt = (p, own) => {
    let room = Infinity;
    for (const b of raid.bots) {
      if (own && b.squad === own) continue;
      const gap = Math.hypot(b.actor.x-p.x, b.actor.y-p.y);
      room = Math.min(room, b.kind === 'scav' ? gap * 1.5 : gap);
    }
    return room;
  };
  let at = null, best = -1;
  for (let k=0; k<24; k++) {
    const p = quietSpot(raid,0,k<5 && run ? { near:run.at(-1), range:14 } : {});
    if (!p) continue;
    const room = roomAt(p);
    if (room > best) { at=p; best=room; }
    if (room >= RAID.SQUAD_APART) break;
  }
  if (best < RAID.SQUAD_APART) {
    // A bad sequence of random picks must not abort the raid or fill a protected spawn.
    for (const i of nav.open) {
      const p=pointOf(nav,i);
      if (nearEntry(raid,p)) continue;
      const room = roomAt(p);
      if (room > best) { best=room; at=p; }
      if (room >= RAID.SQUAD_APART) break;
    }
    if (!at) throw Error('No clear Viper start on '+raid.map.id);
  }
  const squad = raid.nextSquad++, lead = spawnBot(raid,'contractor',at,squad);
  joinRun(lead,run);
  lead.orders = takeJob(raid, lead, 'contractor');
  // Leave a walking allowance for AI contractors plus a minute to disengage.
  lead.leaveAt = departure(raid);
  let men = 1;
  if (size > 1) {
    for(let k=0; k<16*size && men<size; k++) {
      const p = randomPoint(nav,raid.rng,{near:at,range:2+men+k/16});
      if (!p || Math.hypot(p.x-at.x,p.y-at.y)<1 || !clearWalk(nav,at,p) || nearEntry(raid,p)) continue;
      if (roomAt(p,squad) < RAID.SQUAD_APART || raid.bots.some(b=>b.squad===squad && Math.hypot(b.actor.x-p.x,b.actor.y-p.y)<.9)) continue;
      spawnBot(raid,'contractor',p,squad,{leader:lead}).leaveAt=lead.leaveAt;
      men++;
    }
  }
  return men;
}

/** How many locals ought to be about by now. */
function localsDue(raid) {
  const gone = Math.min(1, 1 - raid.world.ticksLeft / raid.map.durationTicks) / RAID.LOCALS_FULL;
  // Whoever you put down mostly stays down: clearing a place has to be worth something.
  const cleared = [...raid.players.values()].reduce((n, p) => n + p.stats.kills.filter((k) => k.kind === 'scav').length, 0);
  const least = (RAID.LOCALS_ON[raid.map.id] || [RAID.LOCALS_START])[0];
  return Math.round(Math.max(least, least + (raid.locals - least) * Math.min(1, gone) - cleared * 0.7));
}

/** The sound of somebody going through something. */
function rustle(raid, bot) {
  const c = raid.containers.get(bot.looting) || raid.ground.get(bot.looting);
  if (c) bot.look = Math.atan2(c.y - bot.actor.y, c.x - bot.actor.x);
  noise(raid, bot.actor, NOISE.HANDLING, SOUND.HANDLING_LOUDNESS);
}

/** Bots compete for the loot. Whatever they take is on them when you drop them. */
function botLoots(raid, bot) {
  const id = bot.looting, c = raid.containers.get(id) || raid.ground.get(id), a = bot.actor;
  bot.passed.add(id);
  if (!available(raid,bot)) return false;
  const keep = (it) => {
    if (!stow({ inv:a.inv }, it, ['bag', 'pockets'])) return false;
    bot.haul = (bot.haul || 0) + valueOf(it);
    return true;
  };
  if (c.item) { if (!keep(c.item)) return false; raid.ground.delete(id); } else {
    if (!c.corpse) openGrid(raid, c);
    c.touched = true;
    const piles = [...gridsIn({ loot: c.grid })].map(([, g]) => g);
    dressFrom(a, piles, c.grid.parts?.pockets, c.grid.parts?.sidearm, !canShoot(bot) && !bot.loose);
    wearKit(a); takeStock(bot);
    // First what they are short of. Then contractors know what things are worth, and locals take what they like the look of.
    const need = short(bot);
    const all = piles.flatMap((g) => g.items.map((e) => ({ g, item: e.item }))), pick = bot.kind === 'contractor' ? all.sort((p, q) => valueOf(q.item) - valueOf(p.item)) : raid.rng.shuffle(all) || all;
    for (const e of pick.map((q) => [wants(bot, q.item, need), q]).sort((p, q) => q[0] - p[0]).map(([, q]) => q).slice(0, BOT.HAUL)) {
      const it = takeItem({ loot: c.grid }, e.item.uid);
      if (it && !keep(it)) putBack(e.g, it, c.grid.parts?.pockets);
    }
  }
  wearKit(a); takeStock(bot); a.looks = null;
  return true;
}

/** On a body it goes in the `pockets` if not where it came from. Wide enough first: a narrow box can grow taller for ever and still not hold a wide thing. */
export function putBack(grid, it, pockets = grid) {
  if (addToGrid(grid, it)) return;
  grid = pockets;
  grid.w = Math.max(grid.w, Math.min(...sizeOf(it)));
  while (!addToGrid(grid, it)) grid.h++;
}

/** Better armour or a much better gun than their own: they put it on and leave the old one. */
function dressFrom(a, piles, pockets, holster, empty = false) {
  const worth = { body: plate, primary: (it) => (it.durability < 40 || itemDef(it.id).sidearm || !(it.mag > 0) ? 0 : itemDef(it.id).price / 1.4) };
  worth.helmet = worth.body;
  for (const [slot, type] of [['body', 'body'], ['helmet', 'helmet'], ['primary', 'weapon']]) {
    const mine = a.inv.equip[slot], had = mine && !(empty && slot === 'primary') ? (slot === 'primary' ? itemDef(mine.id).price : worth[slot](mine)) : 0;
    const [grid, e] = piles.flatMap((g) => g.items.filter((q) => itemDef(q.item.id).type === type).map((q) => [g, q])).sort((p, q) => worth[slot](q[1].item) - worth[slot](p[1].item))[0] || [];
    if (!e || worth[slot](e.item) <= had) continue;
    grid.items.splice(grid.items.indexOf(e), 1);
    a.inv.equip[slot] = e.item;
    if (mine && slot === 'body') moveOver(a.inv, mine);
    if (mine) putBack(grid === holster && !itemDef(mine.id).sidearm ? pockets : grid, mine, pockets);
    if (slot === 'primary') a.hand = 'primary';
  }
}

/** Out through an exit, like anybody else, with everything they were carrying. */
function depart(raid, bot) {
  const a = bot.actor;
  raid.names.set(a.id, { name: a.name, kind: a.kind, team: a.team, hawk: !!a.hawk, bossId: null });
  removeActor(raid.world, a.id); raid.drivers.delete(a.id); raid.squads.delete(a.id);
  raid.bots = raid.bots.filter((b) => b !== bot);
  for (const b of raid.bots) if (b.leader === bot) b.leader = null;
  raid.left++;
}

function noise(raid, a, kind, loud, tag = 0) {
  raid.world.sounds.push(Object.assign(makeSound(kind, a.x, a.y, a.z, loud, a.id, raid.world.tick), { tag }));
}

// One voice per actor, even with several open wounds or a whole shotgun pattern.
// Use simulation time, without advancing the gameplay random stream.
function woundVoice(raid, a) {
  const tick = raid.world.tick;
  const hit = a.painGrunt;
  a.painGrunt = false;
  if (!a.alive || !a.health?.alive) return;
  let tag, reach;
  if (hit && tick >= (a.nextGrunt || 0)) {
    a.nextGrunt = tick + Math.ceil(1.25 * SIM.HZ);
    a.nextBreath = tick + 2 * SIM.HZ;
    tag = WOUND.GRUNT;
    reach = 15;
  } else {
    if (tick < a.nextBreath) return;
    let bleed = BLEED.NONE;
    for (const k of PARTS) bleed = Math.max(bleed, a.health.parts[k].bleed);
    if (!bleed) return;
    const heavy = bleed === BLEED.HEAVY;
    a.nextBreath = tick + Math.round(((heavy ? 4 : 7) + ((tick + a.id) % 13) / 10) * SIM.HZ);
    tag = WOUND.BREATH;
    reach = heavy ? 9 : 6;
  }
  noise(raid, a, NOISE.WOUND, reach, tag);
  // soundsFor excludes the source. Send the owner's dry, centred take separately.
  const p = raid.drivers.get(a.id);
  if (p?.conn && !p.over && !p.awayAt && p.heard.length < SOUND.MARKER_MAX)
    p.heard.push({kind:NOISE.WOUND, tag:tag | WOUND.SELF, x:a.x, y:a.y, z:a.z, strength:1});
}

function openGrid(raid, c, p = null) {
  if (!c.grid) {
    // Decided already if the Intelligence Office is looking for something in this raid.
    c.grid = c.planned || rollBox(raid, c, raid.rng); c.planned = null;
  }
  return c.grid;
}

function dropItem(raid, item, x, y, z) {
  const id = `d${newUid()}`;
  raid.ground.set(id, { id, x, y, z, item });
  return id;
}

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

/** Make the actor's armour and gun be the ones in its inventory. Same objects, not copies. */
export function wearKit(actor) {
  const e = actor.inv.equip;
  actor.loadout = { body: e.body, helmet: e.helmet };
  if (!actor.hand || !e[actor.hand]) actor.hand = WEAPON_SLOTS.find(slot => e[slot]) || 'primary';
  const next = e[actor.hand] || null;
  if (actor.weapon !== next) {
    // Also covers a bot trading its old gun for one on a body.
    cancelReload(actor.weapon);
    cancelReload(next);
    actor.weapon = next;
  }
  actor.bagBulk = e.backpack ? itemDef(e.backpack.id).bulk : 0;
}

/** What somebody walked in with: which things, and how many of whatever comes in stacks. */
function broughtIn(inv) {
  const uids = new Set(), n = {};
  for (const it of unpacked({ inv })) { uids.add(it.uid); if (itemDef(it.id).stack > 1) n[it.id] = (n[it.id] || 0) + it.n; }
  return { uids, n };
}

/**
 * What they are holding that they did not bring. Worked out from what is there rather than added up
 * as it goes past, so taking a thing out of the same box ten times is still finding it once.
 */
function foundIn(p) {
  const rows = new Map();
  for (const it of unpacked({ inv: p.inv })) {
    if (itemDef(it.id).stack <= 1 && p.own.uids.has(it.uid)) continue;
    const r = rows.get(it.id) || { id: it.id, n: 0, worth: 0 }; rows.set(it.id, r);
    r.n += it.n; r.worth += valueOf(it);
  }
  for (const r of rows.values()) if (itemDef(r.id).stack > 1) { const mine = Math.max(0, r.n - (p.own.n[r.id] || 0)); r.worth *= mine / r.n; r.n = mine; }
  return [...rows.values()].filter((r) => r.n > 0).sort((a, b) => b.worth - a.worth);
}
const foundWorth = (p) => Math.round(foundIn(p).reduce((n, r) => n + r.worth, 0));

/** Steps, distance and blood, for the raid log. Going up a flight is not a forty metre step. */
function tally(p) {
  const a = p.actor, f = p.fight, hp = PARTS.reduce((n, k) => n + a.health.parts[k].hp, 0);
  if (f.at) {
    const d = f.at.z === a.z ? Math.hypot(a.x - f.at.x, a.y - f.at.y) : 0;
    if (d < 1) {
      p.stats.metres += d; p.stats.steps += d / strideFor(a.stance);
      const add=k=>{ p.gains[k]=(p.gains[k]||0)+d; };
      if (a.sprinting) add('speed');
      if (a.stance !== STANCE.STAND) add('stealth');
      if (p.kg > MOVE.FREE_KG) add('strength');
    }
    const lost=Math.max(0, f.at.hp - hp);
    p.stats.taken += lost;
    // Being struck, by a bullet, a blast or the ground, knocks things out of their hands. Thirst, hunger and a bleed only wear them down.
    if (lost > .5 || f.taken !== f.felt) { p.blows++; f.felt = f.taken; }
  }
  f.at = { x: a.x, y: a.y, z: a.z, hp };
}

// Replace only the uncommitted contractor kit before the assembly clock
// starts. Keep raid ownership, spawn, exits and the selected hand intact.
export function syncPreparation(raid,p,profile,perks){
  const a=p.actor,body=profile.body;
  p.perks=perks;
  p.inv=a.inv=structuredClone(profile.inv);
  p.own=broughtIn(p.inv);
  Object.assign(a,{health:healthOf(body),food:body.food,water:body.water,training:perks.training,weapon:null});
  refresh(raid,p);
}

function refresh(raid, p) {
  const a = p.actor;
  const before = a.weapon;
  if(p.inv.equip.body)p.lightRun=false;
  if (p.action?.kind === 'insert') {
    const own = { inv: p.inv };
    const mag = locate(own, p.action.part);
    if (!locate(own, p.action.uid) || mag?.c !== p.action.from || mag.root !== p.action.source) stopAction(p, 'Reload cancelled');
  }
  wearKit(a);
  // Nobody goes on reloading a gun that is no longer in their hands. It would be half way through for good.
  if (before && a.weapon !== before) { before.reloading = 0; delete before.swapPending; }
  if (before && a.weapon && a.weapon !== before) {
    // An inventory replacement also needs to be readied. A timed draw
    // already pays the full cost and must not get a second cooldown.
    a.weapon.cooldown = p.action?.kind === 'switch' ? 0 : switchWork(a,before,a.weapon)*reloadFactor(a);
  }
  retrofit(a.weapon);
  const choices = spareLocations(p.inv, a.weapon);
  // During a reload, picking up a fuller mag must not change what is in hand.
  let next = choices[0];
  if (a.weapon?.reloading > 0 && p.nextMag) {
    const held = choices.find(at => at.item.uid === p.nextMag.uid && at.c === p.nextMag.c && at.root === a.magSource);
    if (held) next = held;
    else { a.weapon.reloading = 0; p.wasReloading = false; }
  }
  p.nextMag = next && { uid: next.item.uid, c: next.c };
  a.magSource = next?.root || null;
  a.reserve = !a.weapon ? 0 : itemDef(a.weapon.id).magId
    ? (next?.item.mag || 0) : countCarried(p.inv, a.weapon.ammoId);
  p.kg = carriedWeight(p.inv); p.reviver = !!reviverIn(p.inv);
  if (a.alive) p.stats.looted = foundWorth(p);
  if(p.squad&&!p.over && (p.stats.looted||p.stats.opened||p.stats.damage||p.stats.lifts))p.contributed=true;
  a.looks = null;
  p.dirty = true;
}

/** The kit handed out when nobody brought one: tests, and running as a local. */
export function issueKit(rng, kind = 'contractor', grade = 0, finds = 0) { return makeKit(kind, rng, null, grade, finds); }

function pickSpawn(raid,role) {
  const entries=entriesFor(raid.map,role);
  const used = new Set([...raid.players.values()].map((p) => p.spawnId));
  // Bots wander, so the clear ground around a spawn at the start is not clear for long. Take
  // any that still is, or failing that the one with the most room.
  const room = (s) => Math.min(...raid.bots.filter((b) => b.actor.alive).map((b) => Math.hypot(b.actor.x - s.x, b.actor.y - s.y)), 99);
  const free = entries.filter((s) => !used.has(s.id)), all = free.length ? free : entries;
  const occupied=[...raid.players.values()].map(p=>p.actor).filter(a=>a.alive);
  const apart=s=>Math.min(...occupied.map(a=>Math.hypot(s.x-a.x,s.y-a.y)));
  const separation=raid.map.land?Math.min(150,Math.hypot(raid.map.w,raid.map.h)*.14):0;
  const spread=all.filter(s=>apart(s)>=separation);
  const clear = (spread.length?spread:all).filter((s) => room(s) >= RAID.SPAWN_CLEAR);
  // Better still, nobody with orders within sight of it: a whole team at the edge of the screen in the first minute is not a fight, it is bad luck.
  const armed = raid.bots.filter((b) => b.actor.alive && b.kind !== 'scav' && !b.employer), far = (s) => Math.min(...armed.map((b) => Math.hypot(b.actor.x - s.x, b.actor.y - s.y)), RAID.SPAWN_FAR);
  const best = Math.max(0, ...clear.map(far)), calm = clear.filter((s) => far(s) >= best);
  if (calm.length) return calm[raid.rng.int(0, calm.length - 1)];
  return all.reduce((a, b) => (room(b) > room(a) ? b : a));
}

/** Put somebody in the raid. `inv` null means issue a kit; see exitsFor for which ways out are theirs. */
export function joinRaid(raid, conn, name, { arrival = null, pendingVisits = [], inv = null, coat = null, post = null, role = 'pmc', scavRep=0, profileId = null, level = 1, perks = {}, grade = 0, finds = 0, body = null, squad = null, wear = null } = {}) {
  // A squad comes in by the same way, side by side, and has the same ways out.
  const mates = squad ? [...raid.players.values()].filter((q) => q.squad === squad) : [], first = mates[0];
  const group = first ? raid.map.spawns.find((s) => s.id === first.spawnId) : pickSpawn(raid,role);
  let [x, y, z] = arrival ? [arrival.x,arrival.y,arrival.z] : spawnPointIn(raid.map, group, raid.rng);
  const sector=sectorFor(raid.map,role);
  const nav = sectorNav(raid.map,sector), at = { x, y, z };
  for (let k = 0; k < 60 && mates.some((q) => Math.hypot(q.actor.x - x, q.actor.y - y) < 0.8); k++) {
    const p = randomPoint(nav, raid.rng, { near: at, range: 1.2 + k * 0.03 }); if (p && p.z === z && clearWalk(nav, at, p)) ({ x, y } = p);
  }
  const kit = inv || coat?.inv || issueKit(raid.rng, role === 'scav' ? 'scav' : 'contractor', grade, finds);
  if(!arrival)charge(everyItem({ inv: kit }));
  if (role === 'scav') { kit.secure = null; if (perks.pockets) [kit.pockets.w, kit.pockets.h] = perks.pockets; }

  const actor = addActor(raid.world, makeActor({
    id: nextActorId++, kind: 'player', team: role === 'scav' ? TEAM.SCAVENGER : TEAM.CONTRACTOR,
    name, x, y, z, health: makeHealth(),
    // Face into the map. Spawning with your nose against a rock face is a poor welcome.
    aim: inv ? Math.atan2(raid.map.h / 2 - y, raid.map.w / 2 - x) : 0,
  }));
  actor.sector=sector;
  actor.level = level;
  if(role==='scav' && scavRep<0) raid.outlaws.add(actor.id);
  actor.training = perks.training;
  actor.inv = kit; actor.face = coat ? coat.face : faceOf(raid, actor.id); actor.wear = wear; actor.hawk = wearsHawk(wear); actor.quiet = perks.quiet || 1; actor.thrift = perks.thrift || 1;
  // Whatever was still wrong with them when they set out.
  if (body) Object.assign(actor, { health: healthOf(body), food: body.food, water: body.water });

  const player = {
    conn, actor, name, role, profileId, perks, squad, place: SQUAD.COLOURS.map((_, n) => n).find((n) => !mates.some((q) => q.place === n)) || 0, side: first ? first.side : -actor.id, inv: kit, spawnId: group.id,
    // Pending objectives belong to this body until extraction, even across reconnects.
    post, pendingVisits, snapshotHeld: false,
    /** Commands received but not yet consumed by a tick. The jitter buffer. */
    queue: [],
    /** Repeated when the queue runs dry: a late packet should not freeze you mid-stride. */
    last: emptyCommand(0, actor.aim),
    /** Highest seq accepted. Duplicates below it are dropped, not renumbered. */
    highSeq: 0,
    heard: [], seen: [], knownGround: new Map(), knownLooks: new Set(),
    action: null, open: null, frisk: null, extract: 0, zone: null, falls: 0, down: null, watching: null, kg: 0, dirty: true, over: false, awayAt: 0,
    gains: {},
    stats: { kills: [], xp: 0, looted: 0, metres: 0, steps: 0, taken: 0, lifts: 0, zones: new Set(), damage: 0, shots: 0, healed: 0, opened: 0 },
    /** How the shooting went, for the raid log. `blows` is who hit them lately. */
    blows: 0, fight: { hits: 0, hurt: 0, taken: 0, felt: 0, unseen: 0, off: 0, seen: false, first: null, most: 0, blows: [], log: [], gave: new Map(), from: {}, met: new Map(), got: new Set(), reel: [], runTick: -1, lastTick: -1e9, openAt: -999, shotAt: -999, foes: 0, others: 1, health: 1 },
    startTick: raid.world.tick, cameIn: { x, y, z },
    own: broughtIn(kit),
    exits: first ? first.exits : raid.map.active ? rotatingExits(raid.map,x,y,raid.seed,role) : exitsFor(raid.map, x, y),
  };
  // How many of them there were, for the raid log. Somebody who goes home early was still there.
  player.party = mates.length + 1; for (const q of mates) q.party = Math.max(q.party, player.party);
  player.courier=dispatch(raid,player,first);
  raid.players.set(conn.id, player);
  raid.drivers.set(actor.id, player);
  raid.squads.set(actor.id, player.side);
  raid.emptyTicks = 0;
  refresh(raid, player);
  if (inv === null && role !== 'scav') { actor.reserve = null; actor.magSource = null; }
  if (raid.assembly) conn.send({t:S2C.STAGE,id:raid.id,map:raid.mapId,exits:player.exits.map(e=>e.id)});
  else greet(raid, player);
  return player;
}

/**
 * Which ways out are yours. You have to cross the map: an exit beside your spawn would make
 * every raid a choice about whether to have one. One exit with no strings is always open,
 * and never fewer than two in all, however far off the farthest is.
 */
export function exitsFor(map, x, y) {
  if(map.land)return assignments(map,x,y);
  const far = map.extracts.map((e) => [e, Math.hypot(e.x - x, e.y - y)]).sort((a, b) => b[1] - a[1]);
  // Pick two different free approaches first. Also offer a paid shortcut
  // and a timed alternative when they aren't on top of the spawn.
  const choices = far.filter(([,d])=>d>=Math.min(44,far[0][1]*RAID.EXIT_MIN_SHARE));
  const free = choices.filter(([e])=>!e.require);
  const select = new Set();
  function add(list) {
    let best, score = -1;
    for (const [e,d] of list) {
      if (select.has(e)) continue;
      const gap = Math.min(d, ...Array.from(select,q=>Math.hypot(q.x-e.x,q.y-e.y)));
      if (gap+d > score) { best=e; score=gap+d; }
    }
    if (best) select.add(best);
  }
  add(free.length ? free : far.filter(([e])=>!e.require));
  add(free);
  add(choices.filter(([e])=>e.require?.fee));
  add(choices.filter(([e])=>e.require?.after));
  for (let i=select.size; i<Math.min(4,choices.length); i++) add(choices);
  if (select.size<2) add(far);
  return [...select];
}

function greet(raid, p) {
  p.rallySent=null;
  p.staySent=null;
  p.bulletin=null;
  p.conn.send({
    restocked:supplyReport(raid,p),
    removed:[...raid.containers.values()].filter(c=>claimed(c,p)).map(c=>c.id),
    t: S2C.WELCOME, controls:[...raid.map.changed], outage:raid.map.outage, training:p.actor.training, you: p.actor.id, name: p.name, map: raid.mapId, role: p.role,
    startDay: raid.startDay, startMinute: raid.startMinute, squallEnd: raid.squallEnd, weatherHistory: raid.weatherHistory, hz: SIM.HZ, snapHz: NET.SNAPSHOT_HZ, tick: raid.world.tick, seed: raid.seed,
    post:p.post && postStatus(p.post,p.stats), courier:dispatchInfo(p), reached: p.pendingVisits, from: p.spawnId, extracts: p.exits.map((e) => e.id), total: raid.map.durationTicks - raid.late, late: raid.late, returnBodyArea:p.returnBodyArea,tollSite:tollPublic(raid.toll),
  });
  p.dirty = true;
  p.knownGround.clear();
  p.knownFalls?.clear();
  p.railNote=null;
  for(const s of raid.services)serviceNotice(raid,p,s,raid.world.tick/SIM.HZ);
  p.knownLooks.clear();
}

/** Somebody came back within the window. Same body, new socket. */
export function rejoin(raid, profileId, conn) {
  for (const [key, p] of raid.players) {
    if (p.profileId !== profileId || p.over) continue;
    raid.players.delete(key);
    p.conn = conn; p.awayAt = 0; p.queue = []; p.highSeq = 0; p.last = emptyCommand(0, p.actor.aim); p.actor.lastSeq = 0;
    raid.players.set(conn.id, p);
    greet(raid, p);
    closeBox(p);                                              // their page has just started and shows no box
    if (p.action) sendAction(p);
    return p;
  }
  return null;
}

/** The socket closed. A live body stays where it is for a while; see RAID.RECONNECT_SECONDS. */
export function leaveRaid(raid, conn, { linger = false } = {}) {
  if (raid.assembly) { raid.assembly.cancel('Deployment cancelled. A player disconnected.'); return; }
  const p = raid.players.get(conn.id);
  if (!p) return;
  if (linger && !p.over && p.actor.alive) {
    p.awayAt = raid.world.tick || 1; p.last = emptyCommand(p.actor.lastSeq, p.actor.aim); p.queue = [];
    return;
  }
  if (p.actor.alive) { removeActor(raid.world, p.actor.id); raid.drivers.delete(p.actor.id); }
  raid.players.delete(conn.id);
}

/** Accept a batch of commands off the wire. Sanitising happens HERE, at the boundary. */
export function acceptCommands(raid, conn, cmds) {
  if (raid.assembly) return;
  const p = raid.players.get(conn.id);
  if (!p) return;
  for (const raw of cmds) {
    // Clients repeat recent commands in every packet, so a duplicate is the redundancy
    // working. Drop it: renumbering would replay old input as new movement.
    if (raw && Number.isInteger(raw.seq) && raw.seq <= p.highSeq) continue;
    const cmd = sanitiseCommand(raw, p.highSeq);
    p.highSeq = cmd.seq;
    p.queue.push(cmd);
  }
  // Drop the OLDEST in a flood; dropping the newest would hold the player in the past.
  while (p.queue.length > NET.INPUT_QUEUE_MAX) p.queue.shift();
}

/**
 * This tick's command. One per tick normally, two when the queue has grown past its target
 * so a burst is absorbed instead of becoming permanent latency.
 */
function drainCommand(p) {
  if (p.queue.length === 0) {
    // A disconnected controller must not keep loading on the last input.
    if(p.last.buttons&BTN.REPACK && ++p.repackMisses>Math.ceil(SIM.HZ*.25))
      p.last={...p.last,buttons:p.last.buttons&~BTN.REPACK};
    return p.last;
  }
  p.repackMisses=0;
  let cmd = p.queue.shift();
  if (p.queue.length > NET.INPUT_QUEUE_TARGET) {
    const next = p.queue.shift();
    // A tap that lived entirely in the skipped command must still count.
    cmd = { ...next, buttons: next.buttons | (cmd.buttons & ~BTN.REPACK) };
  }
  p.last = cmd;
  return cmd;
}

// ---------------------------------------------------------------------------
// Hands: things a player asks to do
// ---------------------------------------------------------------------------

const near = (raid, a, b, reach = ACTION.REACH) => inSector(a.sector,b)&&canTouch(raid.map, a, handleOf(b, a), reach);

function begin(raid, p, action) {
  if (!Number.isFinite(action.time)) action.time = 1;        // a time that is not a number would never be over
  p.action = { ...action, left: action.time, time: action.time };
  p.actor.busy = true; p.actor.pinned = !!action.pinned;
  p.actor.changingMag = action.kind === 'insert' || action.kind === 'switch';
  if (action.kind === 'insert') noise(raid, p.actor, NOISE.RELOAD, SOUND.HANDLING_LOUDNESS);
  else if (action.kind !== 'load') noise(raid, p.actor, NOISE.HANDLING, SOUND.HANDLING_LOUDNESS);
  sendAction(p);
}
function stopAction(p, why = null) {
  if (!p.action) return;
  if(p.action.repack && p.action.n>0)p.repackDone=true;
  // Hands on a pickup, and they pull the trigger: that pull counts. A single-shot gun waits for a fresh one, so it would only have let go of the loot.
  if ((p.action.kind === 'transfer' || p.action.kind === 'backpack') && p.last?.buttons & BTN.FIRE && p.actor.weapon) p.actor.weapon.triggerHeld = false;
  p.action = null;
  p.actor.busy = p.actor.pinned = p.actor.changingMag = false;
  sendAction(p);
  if (why) p.conn.send({ t: S2C.NOTE, text: why });
}
function sendAction(p) {
  const a = p.action;
  p.conn.send({ t: 'act', a: a ? { kind: a.kind, motion: a.motion, part: a.kind === 'heal' ? a.part : undefined, other: !!a.to, each: a.each, uid: a.uid, op: a.op,
    order:a.queue?[a.uid,...a.queue.map(q=>q.uid)]:undefined,
    label: a.queue?.length?a.label+' · +'+a.queue.length+' queued':a.label, ...(a.rack?{rack:a.rack}:{}), ...(a.empty?{empty:true}:{}),
    time:reloadSeconds(a.time,a.factor||1,a.rack), left:reloadSeconds(a.left,a.factor||1,a.rack) } : null });
}

// The empty grid is the receipt. Never put a personal copy in the bot/shared
// loot pool, and never send another player's grid in an OPENED refresh.
// A missing slot can also mean locked, unavailable or never inspected.
const claimed=(c,p)=>c.claims?.get(p.profileId??p.actor.id)?.items.length===0;
function personalSlot(p, c, create = false) {
  if (!c.evidence || !p.evidenceNeeded?.has(c.evidence)) return;
  if (c.corpse && !RAID.FRISK.slice(0,c.known?.get(p.actor.id)||0).some(([part])=>part==='pockets')) return;
  const lock = EVIDENCE.find((q) => q.id === c.evidence)?.lock;
  if (barred(p, lock)) { if (create && p.toldOf !== c.id) { p.toldOf = c.id; p.conn.send({ t: S2C.NOTE, text: `A locked compartment. Needs the ${itemDef(lock).name}`, soft: true }); } return; }
  const key = p.profileId ?? p.actor.id;
  const claims = c.claims ||= new Map();
  if (create && !claims.has(key)) {
    const slot = makeInvGrid(1, 1);
    addToGrid(slot, makeItem(c.evidence, { fir: true }));
    claims.set(key, slot);
  }
  const slot = claims.get(key);
  return slot?.items.length ? slot : undefined;
}

function openBox(raid, p, id) {
  const c = raid.containers.get(id) || raid.ground.get(id);
  if (!c) return;
  if (p.open !== id) p.frisk = null;
  p.open = id;
  if (!c.corpse) { p.conn.send({ t: S2C.OPENED, id, reserve:c.released?null:reserveAt(raid.mapId,c)?.id, name: c.name || itemDef(c.item.id).name, holder: c.item && { id: c.item.id }, grid: c.item ? c.item.pack : openGrid(raid, c, p), evidence: personalSlot(p, c, true), claimed:claimed(c,p) }); return; }
  const k = c.known?.get(p.actor.id) || 0, f = p.frisk ||= friskOf(p, c, k);
  p.conn.send({ t: S2C.OPENED, id, name: c.name, bodyKind:c.bodyKind, grid: lootOf(p, c), evidence:personalSlot(p,c,true), search: f && { at: RAID.FRISK[k][0], time: f.time, left: f.left, rest: RAID.FRISK.slice(k + 1).map(([area]) => area) } });
}
/** The slots that are looked at together. */
const partsOf = (area) => (area === 'guns' ? WEAPON_SLOTS : area==='body' ? ['body',...wearSlots] : [area]);
/** What this player can reach in there: on a body, only where they have looked. What they have not found they are not told of either. */
function lootOf(p, c) {
  if (!c.corpse) return c.item ? c.item.pack : c.grid;
  const seen = RAID.FRISK.slice(0, c.known?.get(p.actor.id) || 0).flatMap(([area]) => partsOf(area));
  return { parts: Object.fromEntries(seen.map((k) => [k, c.grid.parts[k]])) };
}
function friskOf(p, c, k) {
  if (k >= RAID.FRISK.length) return null;
  const [area, secs] = RAID.FRISK[k], any = partsOf(area).some((s) => c.grid.parts[s]?.items.length), time = (any ? secs : RAID.FRISK_NOTHING) * (p.perks.search || 1) * workOf(p.actor.health);
  return { time, left: time };
}
/** On to the next place, once this one has been gone through. It waits while their hands are doing something else. */
function frisk(raid, p, c) {
  if (!p.frisk || p.action || (p.frisk.left -= SIM.DT) > 0) return;
  const k = (c.known?.get(p.actor.id) || 0) + 1; (c.known ||= new Map()).set(p.actor.id, k); p.frisk = null;
  noise(raid, p.actor, NOISE.HANDLING, SOUND.HANDLING_LOUDNESS);
  if (k === RAID.FRISK.length) { p.stats.opened++; raid.onProgress(p, 'search', { kind: 'corpse', map: raid.mapId }); }
  openBox(raid, p, c.id);
}
function closeBox(p) {
  if (p.open === null) return;
  p.waiting = null;
  if (p.action?.boxId != null||p.action?.kind==='transfer') stopAction(p);
  p.open = p.frisk = null;
  p.conn.send({ t: S2C.OPENED, id: null });
}
/** Everyone looking into the same box sees the same thing. */
function boxChanged(raid, id) {
  for (const q of raid.players.values()) if (q.open === id) openBox(raid, q, id);
}

// A timed action stays bound to its original source. Only the searched
// sections of this body count. Never expose personal evidence to service().
function fieldContext(raid, p, boxId, uid) {
  const inv = p.inv;
  if (boxId == null) return { inv };
  if (p.open !== boxId) return null;
  const box = raid.containers.get(boxId) || raid.ground.get(boxId);
  if (!box || !near(raid, p.actor, box, ACTION.REACH + 0.4)) return null;
  const ctx = { inv, loot: lootOf(p, box), lootHolder: box.item };
  return locate(ctx, uid)?.root === 'loot' ? ctx : null;
}
// Both backpacks stay where they are until the last tick. Somebody else
// can still loot the same body, so the offer must match at completion.
const packState=(p,bag)=>JSON.stringify([p.inv.equip.backpack?.uid,p.inv.bag,bag]);
function startPackSwap(raid,p,ctx,src,to,m) {
  if(p.action||p.actor.weapon?.reloading)return later(raid,p,m);
  const dest={c:'equip',slot:'backpack',leaveContents:to.leaveContents===true};
  const err=moveItem(structuredClone(ctx),src.item.uid,dest);
  if(err)return err;
  const cargo=dest.leaveContents?[]:(p.inv.bag?.items||[]).filter(e=>e.item!==src.item);
  const time=1.5+Math.min(6,cargo.length*.25);
  begin(raid,p,{kind:'backpack',uid:src.item.uid,dest,boxId:src.root==='loot'?p.open:null,
    blows:p.blows,before:packState(p,src.item),time,
    label:cargo.length?'Moving gear · '+cargo.length+' items':'Changing backpack'});
  return null;
}
function finishPackSwap(raid,p,act) {
  const ctx=fieldContext(raid,p,act.boxId,act.uid);
  const bag=ctx&&locate(ctx,act.uid)?.item;
  const err=!bag||packState(p,bag)!==act.before?'Backpack contents changed · Try again'
    :moveItem(ctx,act.uid,act.dest);
  if(err){p.conn.send({t:S2C.NOTE,text:err});return;}
  const from=act.boxId!=null && (raid.containers.get(act.boxId)||raid.ground.get(act.boxId))?.dispatch;
  if(from)tookPart(raid,p,from);
  fieldChanged(raid,p,act.boxId);
  gesture(raid,p,'take');
}
function fieldChanged(raid, p, boxId) {
  refresh(raid, p);
  if (boxId == null) return;
  const box = raid.containers.get(boxId) || raid.ground.get(boxId);
  box.touched = true;
  boxChanged(raid, boxId);
}

/** Shaking hands drop things. The seconds that costs, which is usually none. */
function fumble(raid, p, what) {
  if (!raid.rng.chance(tension(p.actor) * STRAIN.FUMBLE)) return 0;
  p.stats.fumbles = (p.stats.fumbles || 0) + 1;
  p.conn.send({ t: S2C.NOTE, text: `Hands shaking: fumbled the ${what}` });
  return STRAIN.FUMBLE_SECONDS;
}

/** The cheapest thing they are carrying for whichever they are shorter of. Never anything worth keeping to sell. */
function snack(p) {
  const a = p.actor, lowNeeds = ['water', 'food'].filter((k) => a[k] < NEEDS.SNACK).sort((x, y) => a[x] - a[y]);
  for (const k of lowNeeds) {
    const all = [...everyItem({ inv: p.inv })].filter((i) => { const e = itemDef(i.id).eat; return e && e[k] > 0 && !e.calm; });
    if (all.length) return all.sort((x, y) => valueOf(x) - valueOf(y))[0].uid;
  }
  return null;
}
function startEating(raid, p, uid, boxId = null) {
  const ctx = fieldContext(raid, p, boxId, uid);
  const at = ctx && locate(ctx, uid);
  if (!at) return 'Item out of reach';
  const def = itemDef(at.item.id);
  if (!def.eat) return 'You cannot eat that';
  if (!worthEating(p.actor, def.eat)) return def.eat.food > 0 ? 'You are not hungry' : 'You are not thirsty';
  begin(raid, p, { kind: 'eat', boxId, motion: !def.eat.food || def.eat.water > def.eat.food ? 'drink' : 'eat', uid, time: def.time, label: def.name });
  return null;
}
function finishEating(raid, p, act) {
  const ctx = fieldContext(raid, p, act.boxId, act.uid);
  const at = ctx && locate(ctx, act.uid);
  if (!at) return;
  const it = at.item, def = itemDef(it.id);
  swallow(p.actor, def.eat);
  didHere(raid, p, 'use', it.id);
  // Anything found before food could be eaten has no `left`, and is full.
  it.left = (it.left ?? def.uses ?? 1) - 1;
  if (it.left <= 0) takeItem(ctx, it.uid);
  p.stats.ate = (p.stats.ate || 0) + 1;
  const used = p.stats.consumed ||= {};
  used[it.id] = (used[it.id] || 0) + 1;
  fieldChanged(raid, p, act.boxId);
}

/** Seconds of painkillers left below which another one is not wasted. */
const BUFF_LEFT = 15;

function finishHeal(raid, p, act) {
  const ctx = fieldContext(raid, p, act.boxId, act.uid);
  const at = ctx && locate(ctx, act.uid);
  if (!at) return;
  const who = act.to ? mateAt(raid, p, act.to, ACTION.REACH + 0.5) : p; if (!who) return;
  const it = at.item, def = itemDef(it.id), a = who.actor;
  if (def.buff) { a[def.buff] = def.dur; if(def.thirst)a.water=Math.max(0,a.water-def.thirst); it.left--; }
  else {
    const hp = applyMed(def, it, a.health, act.part, hungry(a) ? NEEDS.WEAK_MEND : 1);
    if (hp === null) return;
    p.stats.healed += hp;
  }
  if (usedUp(it)) takeItem(ctx, it.uid);
  p.stats.meds = (p.stats.meds || 0) + 1;
  fieldChanged(raid, p, act.boxId);
  // Only repeat the same treatment when that region is still the priority.
  // Another injury or a different item needs a fresh press of Heal.
  if (def.pool && !usedUp(it)) {
    const next = triage(a.health)[0];
    if (next?.kind === 'wounded' && sameRegion(act.part).includes(next.part)) {
      startHeal(raid, p, it.uid, next.part, who, act.boxId);
    }
  }
}

/** `who` is whoever it is for: yourself, or somebody in your squad. */
function startHeal(raid, p, uid, part, who = p, boxId = null) {
  const h = who.actor.health;
  const ctx = fieldContext(raid, p, boxId, uid);
  const at = ctx && locate(ctx, uid);
  if (!at) return 'Item out of reach';
  const def = itemDef(at.item.id);
  if (def.type !== 'med') return 'That is not medicine';
  if (def.revive) return 'That is for a friend who is down';
  if (!def.buff) {
    if (usedUp(at.item)) return 'That medicine is used up';
    if (!PARTS.includes(part)) {
      const best = autoHeal(p, h, at.item);
      if (!best) return 'Nothing for it to fix';
      part = best.part;
    }
    if (!treats(def, h, part)) return 'That will not help there';
  }
  const pinned = holdsStill(def, h, part), other = who !== p;
  begin(raid, p, { kind: 'heal', boxId, motion: treatment(def), uid, part: def.buff ? undefined : part, pinned, to: other ? who.actor.id : null, time: def.time * treatmentFactor(p.inv.equip,at.c) * (p.perks.heal || 1) * (def.rarity ? 1 : p.perks.patch || 1) * workOf(p.actor.health) * handsOf(p.actor) + fumble(raid, p, def.name.toLowerCase()), label: other ? `${who.name}: ${def.name.toLowerCase()}, ${partName(part).toLowerCase()}${pinned ? '. You cannot move' : ''}` : def.buff ? def.name : `${def.name}: ${partName(part).toLowerCase()}${pinned ? '. You cannot move. Heal again to stop' : ''}` });
  return null;
}
/** Rounds move one at a time in either direction. Stopping keeps completed transfers. `one` is a single round, and asking again adds another. */
function startPacking(raid, p, m, boxId, repack=false) {
  const unloading = m.op === 'unload', ammo = unloading ? null : m.ammo;
  const same = p.action?.kind === 'pack' && p.action.boxId === boxId && p.action.uid === m.uid && p.action.op === m.op && p.action.ammo === ammo ? p.action : null;
  if (p.actor.weapon?.reloading || p.action && !same) return 'Your hands are busy';
  // Tried on a copy, so that anything wrong with it is said now and not after a wait.
  const ctx = fieldContext(raid, p, boxId, m.uid);
  if (!ctx) return 'Item out of reach';
  const err = service(structuredClone(ctx), { ...m, one: true });
  if (err) return err;
  const it = locate(ctx, m.uid).item;
  const most = unloading ? it.mag : Math.min(capacityOf(it) - it.mag, countCarried(p.inv, ammo));
  const n = Math.min(most, m.one ? (same?.n || 0) + 1 : Infinity);
  if (!same) {
    const each = (ACTION.ROUND - .01*(p.actor.training?.packingLevel || 0)) * handsOf(p.actor);
    const rack=unloading?0:rackDelay(it);
    begin(raid, p, { kind: 'pack', boxId, seated: it.magazine?.uid, op: m.op, uid: m.uid, ammo, n, each, rack, time: n * each+rack,
      ...(repack?{repack:true,gun:p.actor.weapon.uid}:{}),
      label: repack ? 'Packing '+itemDef(it.id).name+' · '+itemDef(ammo).name :
        unloading ? 'Unloading rounds' : 'Loading rounds' });
    return null;
  }
  same.left += (n - same.n) * same.each; same.time += (n - same.n) * same.each; same.n = n; sendAction(p);
  return null;
}
// Explicitly combining two ammo piles uses the same interruptible clock as
// filling a magazine. Keep both identities so another looter cannot redirect it.
function restack(raid, p, ctx, src, target, m) {
  if (p.actor.weapon?.reloading || p.action) return later(raid, p, m);
  if (m.n!=null && (!Number.isSafeInteger(m.n) || m.n<=0)) return 'Choose how many rounds';
  const err = moveItem(structuredClone(ctx), m.uid, m.to, m.n);
  if (err) return err;
  const lootUid = src.root === 'loot' ? m.uid : target.root === 'loot' ? target.item.uid : null;
  const n = Math.min(itemDef(src.item.id).stack - target.item.n, src.item.n, Math.floor(m.n || src.item.n));
  const each = ACTION.ROUND * handsOf(p.actor);
  begin(raid, p, { kind:'pack', op:'restack', uid:m.uid, from:src.c, dest:{...m.to}, target:target.item.uid,
    lootUid, boxId:lootUid ? p.open : null, n, each, time:n*each, label:'Stacking rounds' });
  return null;
}
function stackRound(ctx, act) {
  const src = locate(ctx, act.uid), end = locate(ctx, act.target);
  if (src?.c !== act.from || end?.c !== act.dest.c || !end.entry ||
      end.entry.x !== act.dest.x || end.entry.y !== act.dest.y || !stackable(src.item, end.item)) return 'Stack moved';
  return moveItem(ctx, act.uid, act.dest, 1);
}
/** Whatever is due by now. False when it cannot go on: the magazine was dropped, or the rounds were. */
function packRounds(raid, p, act) {
  for (; act.n > 0 && act.left <= (act.n - 1) * act.each + 1e-6; act.n--) {
    const ctx = fieldContext(raid, p, act.boxId, act.lootUid ?? act.uid);
    const stacking = act.op === 'restack';
    if (!ctx || (!stacking && act.boxId != null && locate(ctx, act.uid).item.magazine?.uid !== act.seated)) return false;
    const err = stacking ? stackRound(ctx, act) : service(ctx, { op: act.op, uid: act.uid, ammo: act.ammo, one: true });
    if (err) { p.conn.send({ t: S2C.NOTE, text: err }); return false; }
    // Only completed transfers count. Putting rounds back after unloading
    // them in the same raid must not generate an endless supply of XP.
    if (!stacking) {
      if (act.op==='unload') p.unpacked=(p.unpacked||0)+1;
      else if (p.unpacked) p.unpacked--;
      else p.gains.reload=(p.gains.reload||0)+1;
    }
    fieldChanged(raid, p, act.boxId);
    if (p.actor.weapon) p.actor.weapon.cooldown = Math.max(p.actor.weapon.cooldown, ACTION.SWITCH_TIME * handsOf(p.actor));
  }
  return true;
}
const noRoom = (item, rotation) => 'No room · Needs a clear ' + sizeOf(item, rotation).join('×') + ' space';

/** Everything a player may ask for mid-raid. Returns an error string, or null. */
// The queue lives on the current action. Losing the action discards every
// unstarted request. Nothing is removed from either player while waiting.
function startTransfer(raid,p,job,queue=[]){
  begin(raid,p,{kind:'transfer',motion:'take',uid:job.uid,label:job.label,time:job.time,
    blows:p.blows,job,queue});
}
/**
 * Asked for while the hands are doing something else: it is next, instead of being refused. It was refused, and somebody loading a magazine or a
 * shotgun was told for a quarter of a minute that their hands were busy. Loading loose rounds gives way at once: what is in stays in.
 */
function later(raid,p,m){
  if(p.action?.kind==='pack'){stopAction(p);return handleRequest(raid,p.conn,m,null);}
  const list=p.waiting||=[],key=[m.op,m.id,m.uid].join('/');
  if(list.some(q=>q.key===key))return 'Already queued';
  if(list.length>=12)return 'Loot queue full · 12 items';
  list.push({key,boxId:p.open,m:structuredClone(m)});
  if(list.length===1)p.conn.send({t:S2C.NOTE,soft:true,text:(p.action?.label||'Reloading')+' · Loot is next'});
  return null;
}
/** The hands are free again. */
function takeWaiting(raid,p){
  p.actor.handsWanted=!!p.waiting?.length;
  if(!p.waiting?.length||p.action||p.actor.weapon?.reloading>0||p.actor.weapon?.swapPending||isDown(p))return;
  const list=p.waiting;p.waiting=null;p.actor.handsWanted=false;
  while(list.length&&(!p.action||p.action.kind==='transfer')){
    const q=list.shift();
    if(q.boxId!==p.open)continue;
    const err=handleRequest(raid,p.conn,q.m,null);
    if(err){p.conn.send({t:S2C.NOTE,text:err});return;}
  }
  if(list.length)p.waiting=list;
}
function enqueue(raid,p,m,src,boxId,many=false){
  if(p.action?.kind==='insert'&&m.op==='drop'&&p.action.part===src.item.uid)stopAction(p,'Reload cancelled');
  const work=p.action;
  if((work&&work.kind!=='transfer')||p.actor.weapon?.reloading)return later(raid,p,m);
  const {item,c}=src,[w,h]=sizeOf(item);
  const verb=m.op==='drop'?'Dropping':c==='floor'||src.root==='loot'?'Taking':'Stowing';
  const request={op:m.op,id:m.id,uid:m.uid,n:m.n,to:m.to&&{...m.to}};
  const job={request,boxId,uid:item.uid,from:c,before:JSON.stringify(item),
    label:verb+' '+itemDef(item.id).name,time:Math.min(.75,.25+.05*(w*h-1))};
  if(!work)startTransfer(raid,p,job);
  else{
    if(!many&&work.queue.length>=11)return 'Loot queue full · 12 items';
    if(work.uid===job.uid||work.queue.some(q=>q.uid===job.uid))return 'Already queued';
    work.queue.push(job);
    if(!many)sendAction(p);
  }
  return null;
}
/**
 * Everything in here that there is room for, one after another, exactly as if each had been asked for by hand: it takes as long,
 * and it stops as soon as the hands are wanted for something else. Your quest item goes first, then what you said you need
 * (`first`), then whatever is worth most for the room it takes. Something packed goes in as it is, or else what is in it does.
 */
function takeAll(raid,p,ctx,first){
  const need=new Set(Array.isArray(first)?first.slice(0,80):[]), work=p.action;
  if((work&&work.kind!=='transfer')||p.actor.weapon?.reloading)return later(raid,p,{op:'takeAll',first});
  const queued=new Set(work?[work.uid,...work.queue.map(q=>q.uid)]:[]), inv=structuredClone(p.inv);
  for(const uid of queued){const at=locate(ctx,uid);if(at?.root==='loot')stowLoot(inv,structuredClone(at.item));}
  const all=[...gridsIn(ctx)].filter(([,,root])=>root==='loot').flatMap(([c,g])=>g.items.map(entry=>({c,entry,item:entry.item})));
  const worth=({c,item})=>{
    const [w,h]=sizeOf(item);
    return (c==='evidence'?2e12:need.has(item.uid)?1e12:0)+[item,...(item.pack?[...nested(item.pack)].flatMap(([g])=>g.items.map(e=>e.item)):[])].reduce((n,it)=>n+valueOf(it),0)/(w*h);
  };
  const jobs=[], whole=new Map(), byUid=new Map(all.map(at=>[at.item.uid,at])); let left=0;
  const fits=at=>jobs.length<60&&stowLoot(inv,structuredClone(at.item))&&!!jobs.push(at);
  for(const {at} of all.map(at=>({at,n:worth(at)})).sort((q,r)=>r.n-q.n)){
    // The outermost bag it is in first, then the one in that.
    const chain=isFull(at.item)?[at]:[];
    for(let c=at.c;c.startsWith('pack:');){const h=byUid.get(c.slice(5));if(!h)break;chain.unshift(h);c=h.c;}
    if(chain.some(({item},i)=>{
      if(!whole.has(item.uid))whole.set(item.uid,queued.has(item.uid)||fits(chain[i]));
      return whole.get(item.uid);
    })||isFull(at.item))continue;
    if(!queued.has(at.item.uid)&&!fits(at))left++;
  }
  if(!jobs.length)return all.length&&!queued.size?'No room for anything here':all.length?'Already queued':'Nothing here';
  for(const at of jobs)enqueue(raid,p,{op:'take',uid:at.item.uid},at,p.open,true);
  sendAction(p);
  if(left)p.conn.send({t:S2C.NOTE,text:'No room for '+left+' of them',soft:true});
  return null;
}
function finishTransfer(raid,p,{job,queue}){
  const err=handleRequest(raid,p.conn,job.request,job);
  if(err){p.conn.send({t:S2C.NOTE,text:err+(queue.length?' · Queue stopped':'')});return;}
  if(queue.length){const next=queue.shift();startTransfer(raid,p,next,queue);}
}

export function raidAsk(raid,conn,m){
  const p=raid.players.get(conn.id),err=handleRequest(raid,conn,m,null);
  if(p)p.almost=null;
  // The page is a few steps ahead of here: whoever presses as the words come up is not there yet.
  // So the hands of somebody who is walking go on reaching for a moment. How far a hand goes stays the same.
  if(!p||!FAR.includes(err)||!['search','help','operate'].includes(m.op)||Math.hypot(p.actor.vx,p.actor.vy)<.3)return err;
  p.almost={m,until:raid.world.tick+ACTION.CATCH_UP*SIM.HZ};
  return null;
}
const FAR=['Too far away','Out of reach'];
/** Once a tick: is what they reached for in reach by now? */
function stepReach(raid,p){
  const q=p.almost;if(!q)return;
  const err=p.action?null:handleRequest(raid,p.conn,q.m,null);
  if(FAR.includes(err)&&raid.world.tick<q.until)return;
  p.almost=null;
  if(err)p.conn.send({t:S2C.NOTE,text:err});
}
function handleRequest(raid, conn, m, finishing) {
  const p = raid.players.get(conn.id);
  if (p && m.op === 'watch') return watch(raid, p);
  if (!p || p.over || !p.actor.alive) return 'You are not in a raid';
  const a = p.actor;
  if(m.op==='supplyCall')return signal(raid,p,m.need);
  if (m.op === 'mark') return mark(raid, p, m);
  if (m.op === 'order') return order(raid, p, m);
  if (isDown(p)) return 'You are down. All you can do is hold on';
  if(m.op==='ticket')return ticket(raid,p,m);
  if(m.op==='toll')return p.action||p.open!=null?'Finish what you are doing first':tollAsk(raid,p,m);
  if(p.action?.kind==='backpack'&&!['close','cancel'].includes(m.op))return 'Finish changing backpacks or cancel first';
  if(p.action?.kind==='transfer'&&!['move','take','takeAll','drop','cancel','close','lootPing'].includes(m.op))
    return 'Finish moving loot or cancel the queue';
  if(m.op==='passSupply')return handOver(raid,p,m,refresh);
  if(m.op==='suggestExit')return suggestExit(raid,p,m.id);
  if(p.action?.kind==='craft'&&!['close','cancel'].includes(m.op))return 'Finish making supplies or cancel first';
  if(m.op==='tow'||m.op==='carry'){
    const err=tow(raid,p,m.id,m.op==='carry');
    if(!err)closeBox(p);
    return err;
  }
  if(p.towing&&m.op!=='close')return 'Release your teammate first';
  if (p.action?.kind === 'switch' && m.op !== 'close') {
    if (m.op === 'cancel' && !p.action.drawn) { stopAction(p); return null; }
    if (['search', 'take', 'takeAll', 'drop'].includes(m.op) || m.op === 'move' && p.open !== null && !locate({ inv: p.inv }, m.uid)) return later(raid, p, m);
    return 'Changing weapons';
  }
  if(raid.map.outage && raid.containers.get(p.open)?.kind==='safe')closeBox(p);
  const box = p.open !== null ? raid.containers.get(p.open) || raid.ground.get(p.open) : null;
  const ctx = { inv: p.inv, lootHolder: box?.item, loot: box ? lootOf(p, box) : null, evidence: box && personalSlot(p, box) };
  if(finishing){
    const {boxId,from,uid,before}=finishing;
    const at=from==='floor'?{c:from,item:raid.ground.get(m.id)?.item}:locate(ctx,uid);
    if(at?.c!==from||at?.item?.uid!==uid||JSON.stringify(at.item)!==before)return 'Loot changed · Try again';
    if(boxId!=null&&(!box||p.open!==boxId||!near(raid,a,box,ACTION.REACH+.4)))return 'Loot out of reach';
  }
  if (ctx.evidence && ctx.evidence.items[0].item.uid === m.uid &&
      m.op !== 'take' && !(m.op === 'move' && ['bag', 'pockets', 'secure'].includes(m.to?.c))) return 'Take your quest item first';

  // Resolve the source on the server. Quick heal and other operations
  // (including reload, insert and Gunsmith) remain inventory-only.
  if(m.op==='lootPing'){
    const mate=crewOf(raid,p).find(q=>q.actor.id===m.id && !q.over && !q.awayAt);
    const at=box && locate(ctx,m.uid);
    if(!mate || !at?.entry || at.root!=='loot' || at.c==='evidence')return 'Choose visible loot and a squadmate in this raid';
    if(!Number.isFinite(box.x)||!Number.isFinite(box.y)||(box.z||0)!==(a.z||0)||Math.hypot(box.x-a.x,box.y-a.y)>4)return 'Return to the loot first';
    if(raid.world.tick<(p.nextLootPing||0))return 'Wait a moment before marking more loot';
    p.nextLootPing=raid.world.tick+SIM.HZ*2;
    mate.conn.send({t:S2C.MARK,n:p.place,x:box.x,y:box.y,z:a.z,foe:0});
    mate.conn.send({t:S2C.NOTE,text:p.name+' marked '+itemDef(at.item.id).name+' ×'+at.item.n+' for you',soft:true});
    p.conn.send({t:S2C.NOTE,text:'Marked for '+mate.name,soft:true});
    return null;
  }
  const source = () => box && locate(ctx, m.uid)?.root === 'loot' ? p.open : null;
  switch (m.op) {
    case 'deployTool': {
      if(p.action || box || a.busy || a.weapon?.reloading || p.awayAt)return 'Hands busy';
      const err=deployTool(raid,p,m.uid);
      if(!err)refresh(raid,p);
      return err;
    }
    case 'reserve': {
      if(!box || box.id!==m.id || !near(raid,a,box) || p.action || p.awayAt)return 'Search the locker first';
      const err=unlockReserve(raid,box,p.inv);
      if(err)return err;
      refresh(raid,p);
      for(const other of raid.players.values())if(other.open===box.id && !other.awayAt)openBox(raid,other,box.id);
      return null;
    }
    case 'drone': {
      if (p.action || box || a.busy || a.weapon?.reloading) return 'Hands busy';
      const err = remoteAction(raid,p,m);
      if (!err && m.do === 'launch') gesture(raid,p,'drone');
      if (!err && (m.do === 'launch' || m.do === 'end')) refresh(raid,p);
      return err;
    }
    case 'throw': {
      if (p.action || box) return 'Hands busy';
      const err = toss(raid.world, a, m, p.inv);
      if (!err) { didHere(raid, p, 'signal', 'g-' + m.kind, raid.world.thrown.at(-1)); gesture(raid,p,'throw'); refresh(raid, p); }
      return err;
    }
    case 'operate': {
      if (p.action || box || a.busy || a.weapon?.reloading || p.drone || p.awayAt) return 'Hands busy';
      const err=controlError(raid,a,m);
      if (err) return err;
      const device=raid.map.fixtures.byId.get(m.id),door=device.kind==='door';
      const restart=raid.map.outage===m.id;
      const time=restart?4:door?doorSeconds(raid.map,device):1.35;
      const manual=door&&time>.4;
      const label=restart?'Restarting generator':manual?'Cranking steel door':
        door ? (m.active?'Closing door':'Opening door') : (m.active?'Cutting local power':'Restoring local power');
      begin(raid,p,{kind:'operate',motion:'search',id:m.id,active:m.active,restart,manual,time,label,blows:p.blows});
      return null;
    }
    case 'search': {
      if (p.action?.kind === 'insert') return later(raid, p, m);
      // A dispatch radio has no inventory. Never invoke the loot path for it.
      const radio=raid.relays?.get(m.id);
      if(radio){
        if(!near(raid,a,radio))return 'Too far away';
        if(!runSearch(p,radio)||p.courier.stage!==1)return 'No pending transmission';
        if(p.action?.kind==='relay')return null;
        stopAction(p);closeBox(p);
        begin(raid,p,{kind:'relay',motion:'search',id:radio.id,time:6,label:'Transmitting dispatch',blows:p.blows});
        return null;
      }
      const c = raid.containers.get(m.id) || raid.ground.get(m.id);
      if (!c || !near(raid, a, c)) return 'Too far away';
      if (c.item) {
        // Keep both sides untouched if even part of this stack would be left.
        if(!stowLoot(structuredClone(p.inv),structuredClone(c.item))){
          if(isFull(c.item)){
            openBox(raid,p,m.id);
            p.conn.send({t:S2C.NOTE,text:'Empty or equip this pack · '+sizeOf(c.item).join('×')});
            return null;
          }
          return noRoom(c.item);
        }
        if(!finishing)return enqueue(raid,p,m,{item:c.item,c:'floor'},null);
        stowLoot(p.inv,c.item);
        gesture(raid,p,'take');
        if(c.dispatch)tookPart(raid,p,c.dispatch);
        raid.ground.delete(m.id);
        noise(raid, a, NOISE.HANDLING, SOUND.HANDLING_LOUDNESS * 0.5);
        refresh(raid, p);
        return null;
      }
      if (dropHere(p, c) && !p.action && !a.busy) { const act = startDrop(p, c); if (act) { begin(raid, p, act); return null; } }
      if(raid.map.outage && c.kind==='safe')return 'Safe offline · Restart the marked generator';
      const shut = timeLock(raid, c); if (shut) return shut;
      if (c.locked) {
        if (!countCarried(p.inv, c.locked)) return `Locked. Needs the ${itemDef(c.locked).name}`;
        c.locked = null;
      }
      if (c.seenBy?.has(a.id)&&runSearch(p,c))finishStop(raid,p,c);
      if (c.corpse || c.seenBy && c.seenBy.has(a.id)) {
        // It opens at once, so whatever was being done at another box is over. That went on, and everything in here was refused meanwhile.
        if (['search', 'relay', 'plant'].includes(p.action?.kind) || p.action?.kind === 'transfer' && p.open !== m.id) stopAction(p);
        openBox(raid, p, m.id); return null;
      }
      begin(raid, p, { kind: 'search', id: m.id, time: (c.time || 1.6) * (1-wearEffect(p.inv.equip,'hands')) * (p.perks.search || 1) * workOf(a.health), label: c.evidence?'Inspecting':`Searching: ${c.name}` });
      return null;
    }
    case 'close':
      if(['transfer','backpack'].includes(p.action?.kind))stopAction(p);
      closeBox(p);return null;
    case 'cancel': p.waiting = null; stopAction(p); return null;
    case 'move': {
      if (box && !near(raid, a, box, ACTION.REACH + 0.4)) { closeBox(p); return 'Too far away'; }
      const src = locate(ctx, m.uid);
      if (src?.entry && itemDef(src.item.id).type === 'ammo' && Number.isInteger(m.to?.x) && Number.isInteger(m.to.y)) {
        const grid = [...gridsIn(ctx)].find(([c]) => c === m.to.c)?.[1];
        const under = grid && entryAt(grid, m.to.x, m.to.y);
        if(under&&stackable(src.item,under.item)&&(finishing||p.action?.kind==='transfer'))return 'Finish moving loot before restacking';
        if (under && stackable(src.item, under.item)) return restack(raid, p, ctx, src, locate(ctx, under.item.uid), m);
      }
      if(src?.entry && itemDef(src.item.id).type==='backpack' && m.to?.c==='equip' &&
         m.to.slot==='backpack' && p.inv.equip.backpack)return startPackSwap(raid,p,ctx,src,m.to,m);
      // Shift-click sends no coordinates. On a body, only use the backpack
      // visible to this player. Never silently leave gear in the corpse's pockets.
      let dest=m.to;
      const quickBag=ctx.loot?.parts && src && src.root!=='loot' && dest?.c==='loot' && dest.x===undefined;
      if (quickBag) {
        const slot=ctx.loot.parts.backpack;
        if (!slot) return 'Finish searching the backpack first';
        const bag=slot.items[0]?.item;
        if (!bag) return 'No backpack on this body';
        if (dest.bagUid && dest.bagUid!==bag.uid) return 'The backpack changed';
        m={...m,to:{...dest,bagUid:bag.uid}};
        dest={c:'pack:'+bag.uid};
      }
      const transfer=src&&(src.root==='loot'||dest?.c==='loot'||dest?.c?.startsWith?.('loot:')||
        (dest?.c?.startsWith?.('pack:')&&locate(ctx,dest.c.slice(5))?.root==='loot')||
        (dest?.uid&&locate(ctx,dest.uid)?.root==='loot'));
      if(!transfer&&p.action?.kind==='transfer')return 'Finish moving loot or cancel the queue';
      const preview=transfer&&!finishing;
      const onto=src&&Number.isInteger(dest?.x)&&[...gridsIn(ctx)].find(([c])=>c===dest.c)?.[1],into=onto&&entryAt(onto,dest.x,dest.y)?.item;
      const mixed=into&&pourable(into,src.item)&&(p.own.uids.has(into.uid)||p.own.uids.has(m.uid));
      const err = moveItem(preview?structuredClone(ctx):ctx, m.uid, dest, m.n);
      if(quickBag && err?.startsWith('No room')) return 'Their backpack is full · '+noRoom(src.item);
      if(preview&&!err)return enqueue(raid,p,m,src,p.open);
      if(!err&&box?.dispatch&&src?.root==='loot'&&m.to?.c!=='loot')tookPart(raid,p,box.dispatch);
      if (err) return src && err.startsWith('No room') ? noRoom(src.item, m.to?.r) : err;
      if (mixed) p.own.uids.add(into.uid);                     // what they brought does not become a find by being poured into one
      refresh(raid, p);
      gesture(raid,p,box ? 'take' : 'sort');
      if (box) { box.touched = true; boxChanged(raid, p.open); }
      return null;
    }
    case 'take': {                                              // shift-click: wherever it fits
      const at = locate(ctx, m.uid);
      if (!at?.entry || at.root !== 'loot' || !near(raid, a, box, ACTION.REACH + 0.4)) return 'Too far away';
      if(!stowLoot(structuredClone(p.inv),structuredClone(at.item)))
        return isFull(at.item)?'Empty or swap it first · '+sizeOf(at.item).join('×'):noRoom(at.item);
      if(!finishing)return enqueue(raid,p,m,at,p.open);
      at.grid.items.splice(at.grid.items.indexOf(at.entry),1);
      stowLoot(p.inv,at.item);
      if(box.dispatch)tookPart(raid,p,box.dispatch);
      gesture(raid,p,'take');
      fieldChanged(raid,p,p.open);
      return null;
    }
    case 'takeAll':
      return box && near(raid,a,box,ACTION.REACH+.4) ? takeAll(raid,p,ctx,m.first) : 'Too far away';
    case 'drop': {
      const source=locate(ctx,m.uid);
      if(source?.root==='loot'&&!near(raid,a,box,ACTION.REACH+.4))return 'Too far away';
      if(!finishing&&source)return enqueue(raid,p,m,source,source.root==='loot'?p.open:null);
      const it = takeItem(ctx, m.uid);
      if (!it) return 'That is no longer there';
      gesture(raid,p,'drop');
      const id=dropItem(raid, it, a.x + Math.cos(a.aim) * 0.6, a.y + Math.sin(a.aim) * 0.6, a.z);
      // Only completed transfers make a sound. Loose loot and dropped
      // grenades remain ordinary inventory items, with no fuse or blast.
      const type=itemDef(it.id).type;
      const object=type==='grenade' ? CONTACT.DROP :
        ['weapon','magazine','ammo','helmet','armour','attachment'].includes(type) ? CONTACT.GEAR : CONTACT.SOFT;
      raid.world.sounds.push(landingSound(raid.world,raid.ground.get(id),object));
      refresh(raid, p);
      if (box) boxChanged(raid, p.open);
      return null;
    }
    case 'heal': {
      // Caught in the open with a leg in pieces: the same key gets you up again.
      if (p.action) { if (p.action.pinned && !m.uid) stopAction(p, 'You stopped'); return null; }
      if (m.uid) return startHeal(raid, p, m.uid, m.part, p, source());
      if (m.food) {
        const food = snack(p);
        return food ? startEating(raid, p, food) : Math.min(a.food, a.water) < NEEDS.SNACK ? 'You have nothing for that' : 'You are not hungry or thirsty';
      }
      if (m.pain) {
        if (a.pain > BUFF_LEFT) return 'Your painkillers are still working';
        const pills = painkillers(p.inv);
        return pills ? startHeal(raid, p, pills.uid) : 'You have no painkillers';
      }
      const pick = autoHeal(p);
      if (pick) return startHeal(raid, p, pick.uid, pick.part);
      if (m.wounds) return treatmentHint(a.health,p.inv) || 'Nothing to treat';
      // Nothing to treat, or nothing to treat it with. The same button sees to the rest of you.
      const food = snack(p);
      return food ? startEating(raid, p, food) : 'Nothing you carry will help';
    }
    case 'stabilize': {
      const q=mateAt(raid,p,m.id);
      if(!q||!isDown(q)||!q.down)return 'Move closer to a downed teammate';
      if(q.down.stable)return 'Already stabilized';
      if(p.action||a.busy||a.weapon?.reloading||p.drone||p.awayAt)return 'Hands busy';
      const it=dressing(p);
      if(!it)return 'You carry nothing that stops bleeding';
      begin(raid,p,{kind:'stabilize',motion:treatment(itemDef(it.id)),id:q.actor.id,uid:it.uid,
        pinned:true,time:2*(p.perks.heal||1),blows:p.blows,label:'Stabilizing '+q.name});
      return null;
    }
    case 'help': {                                              // somebody in your squad: up if they are down, patched if they are not
      const q = mateAt(raid, p, m.id); if (!q) return 'Too far away';
      if (p.action) return null;
      if (isDown(q)) {
        const kit = reviverFor(p, q); if (!kit) return `It takes a ${itemDef('med-kick').name} or a defibrillator to get them up`;
        const def = itemDef(kit.item.id); begin(raid, p, { kind: 'lift', motion: treatment(def), id: q.actor.id, uid: kit.item.uid, pinned: true, time: def.time * (p.perks.heal || 1) * workOf(a.health), label: `Reviving ${q.name} with ${kit.from === p ? 'your' : 'their'} ${def.name.toLowerCase()}` }); return null;
      }
      const pick = autoHeal(p, q.actor.health);
      return pick ? startHeal(raid, p, pick.uid, pick.part, q) : 'Nothing you carry will help them';
    }
    case 'eat': return p.action ? null : startEating(raid, p, m.uid, source());
    case 'switch': {
      if (!p.inv.equip[m.slot] || !WEAPON_SLOTS.includes(m.slot) || a.hand === m.slot) return null;
      stopAction(p);
      if (!a.weapon) { a.hand=m.slot; refresh(raid,p); return null; }
      a.weapon.reloading=0;
      p.wasReloading=false;
      begin(raid,p,switchAction(a,m.slot,p.inv.equip[m.slot]));
      return null;
    }
    case 'fieldWork': {
      if(p.action||a.busy||a.weapon?.reloading||a.weapon?.jam||p.drone||p.awayAt)return 'Hands busy';
      const work=prepareWork(p,m);
      if(typeof work==='string')return work;
      begin(raid,p,work);
      return null;
    }
    case 'cleanField': {
      if(p.action||a.weapon?.reloading||a.weapon?.jam)return 'Finish handling your weapon first';
      // Any gun they carry, not only the one in their hands.
      const gun=m.uid?locate({inv:p.inv},m.uid)?.item:a.weapon;
      if(!gun||itemDef(gun.id).type!=='weapon')return 'Select a weapon';
      if(!(gun.fouling>=1))return 'Already clean';
      if(!countCarried(p.inv,'l-clean'))return 'You need a cleaning kit';
      begin(raid,p,{kind:'clean',uid:gun.uid,pinned:true,time:6,label:'Cleaning '+itemDef(gun.id).name});
      return null;
    }
    // Goggles down or up, and everything on the gun that shines: always on, only while aiming, or off.
    case 'nvg':
      if (!nightSight(p.inv.equip)) return 'You have no night vision on';
      if (p.action?.kind === 'med') return 'Your hands are busy';
      a.nvg = !a.nvg; noise(raid, a, NOISE.HANDLING, SOUND.HANDLING_LOUDNESS); return null;
    case 'beam':
      if (!hasBeam(a.weapon)) return 'Nothing on this gun to switch on';
      nextBeam(a.weapon); a.looks = null; p.dirty = true; return null;
    case 'mode': {
      const w = a.weapon, modes = w && weapon(w.id).modes;
      if (modes && modes.length > 1) { w.mode = modes[(modes.indexOf(w.mode) + 1) % modes.length]; p.dirty = true; }
      return null;
    }
    case 'load': case 'unload': return startPacking(raid, p, m, m.op === 'unload' ? source() : null);
    case 'insert': {
      if (a.weapon?.reloading || p.action) return 'Your hands are busy';
      const own = { inv: p.inv }, gun = locate(own, m.uid)?.item, mag = locate(own, m.part);
      if (!gun || !itemDef(gun.id).magId || !mag?.entry || !fitsMag(gun, mag.item)) return 'Select a matching magazine';
      // Keep only the two IDs until the work is done. Switching, dropping or
      // cancelling must never move a magazine or silently pick another spare.
      begin(raid, p, { kind: 'insert', motion: gun === a.weapon ? 'reload' : 'exchange', uid: m.uid, part: m.part, from: mag.c, source: mag.root, factor: reloadFactor(a), rack:rackDelay(gun), empty:!gun.mag,
        time: reloadWork(a, gun, mag.root) + fumble(raid, p, 'magazine'), label: 'Reloading ' + itemDef(gun.id).name });
      return null;
    }
    case 'eject': case 'fit': case 'strip': {
      if (a.weapon?.reloading || p.action) return m.op === 'eject' && source() != null ? later(raid, p, m) : 'Your hands are busy';
      const boxId = m.op === 'eject' ? source() : null;
      const from = fieldContext(raid, p, boxId, m.uid);
      if (!from) return 'Item out of reach';
      const err = service(from, m);
      if (err) return err;
      // The inventory changes immediately, but the gun still takes time to ready.
      if (a.weapon) a.weapon.cooldown = Math.max(a.weapon.cooldown, ACTION.SWITCH_TIME * handsOf(a));
      noise(raid, a, NOISE.HANDLING, SOUND.HANDLING_LOUDNESS);
      fieldChanged(raid, p, boxId);
      return null;
    }
    default: return 'Unknown request';
  }
}

// ---------------------------------------------------------------------------
// Consequences
// ---------------------------------------------------------------------------

function hitTaken(raid, target, projectile, record, dir) {
  const shooter = raid.world.actors.get(projectile.ownerId);
  const hitBy = raid.drivers.get(projectile.ownerId);
  const drv = raid.drivers.get(target.id);
  walkHit(raid, target, shooter, record.damage);
  stress(target, STRAIN.HIT);
  if (record.damage > 0 && !record.killed) target.painGrunt = true;
  if (drv && drv.skill) onHurt(raid, drv, dir, shooter);
  if (drv && drv.conn && drv.action && drv.action.kind !== 'switch') stopAction(drv, 'Interrupted');
  if (hitBy && hitBy.conn && hitBy.actor !== target) {
    if(record.damage>0 && hitBy.squad && hitBy.squad!==drv?.squad)
      (raid.assisters||=new Map()).set(target.id,(raid.assisters.get(target.id)||new Set()).add(hitBy));
    hitBy.stats.damage += record.damage; gave(hitBy, target, record);
    if (!projectile.blast && record.damage>0) hitBy.gains.marksman=(hitBy.gains.marksman||0)+record.damage;
    // One pull of the trigger is one hit, however many pellets landed.
    if (!projectile.blast && !projectile.volley?.hit) {
      if (projectile.volley) projectile.volley.hit=true;
      hitBy.fight.hits++;
      if (record.damage > 0) gunXP(hitBy.gains,projectile.weaponId,'hit');
    }
  }
  // Your own grenade is not somebody after you.
  if (drv && drv.conn && !drv.over && target.alive && shooter && shooter !== target) {
    const f = drv.fight, t = (raid.world.tick - drv.startTick) * SIM.DT;
    if (raid.world.tick - f.lastTick > RAID.WARNING_QUIET * SIM.HZ) f.runTick = raid.world.tick;
    f.lastTick = raid.world.tick;
    f.taken++; f.hurt += record.damage; f.first ??= t;
    f.seen = visibilityOf(raid.map, target, shooter) === SEEN.SEEN;
    if (!f.seen) f.unseen++;
    if (Math.hypot((shooter.x - target.x) * RAID.PICTURE, shooter.y - target.y) > RAID.PICTURE_REACH) f.off++;
    f.blows = [...f.blows.filter((b) => b.id !== shooter.id && t - b.t < LATELY), { id: shooter.id, t, dir }];
    struck(raid, drv, shooter, projectile, record, f.seen);
  }
  // Locals look after each other. Shoot one and every one of them knows about it.
  if (shooter && shooter !== target && shooter.team === TEAM.SCAVENGER && target.team === TEAM.SCAVENGER && shooter.kind === 'player' && !raid.outlaws.has(target.id) && !excused(raid, shooter, target)) {
    // One stray burst is an accident, and they say so. Anything after that is not.
    const p = raid.drivers.get(shooter.id), t = raid.world.tick * SIM.DT;
    if (!raid.outlaws.has(shooter.id)) {
      if (p && p.strayAt === undefined) { p.strayAt = t; p.conn?.send({ t: S2C.NOTE, text: 'You hit a Weasel · Hit another and they all turn on you' }); return; }
      if (p && t - p.strayAt < RAID.STRAY) return;
      p?.conn?.send({t:S2C.NOTE,text:'Weasels are hostile for the rest of this raid'});
    }
    raid.outlaws.add(shooter.id);
  }
}

/** Between friends, or they started it: they hit you or somebody with you a moment ago. Neither makes you a traitor. */
function excused(raid, shooter, target) {
  const mine = raid.squads.get(shooter.id), them = raid.squads.get(target.id);
  if (mine && mine === them) return true;
  for (const p of raid.players.values()) {
    if (p.actor !== shooter && !(mine && raid.squads.get(p.actor.id) === mine)) continue;
    const t = (raid.world.tick - p.startTick) * SIM.DT;
    if (p.fight.blows?.some((b) => b.id === target.id && t - b.t < LATELY)) return true;
  }
  return false;
}

/** Seconds before the end that count as the same fight, in the raid log. */
const LATELY = 20;
const XP = { scav: 90, contractor: 210, guard: 170, boss: 900, player: 400 };

function creditKill(raid,p,kill) {
  if(kill.kind==='boss'&&kill.boss)(p.bossCredit||=new Set()).add(kill.boss);
  if(kill.kind==='guard')p.guardCredit=(p.guardCredit||0)+1;
  p.stats.engaged=(p.stats.engaged||0)+1;
  if(kill.kind==='contractor')jobDid(raid,p,'viper');
  raid.onProgress(p,'kill',kill);
}

/** Seconds without a shot before somebody counts as not having fired, and before the next one starts another fight. */
const SILENT = 30;
const firedLately = (raid, a) => (raid.world.tick - (a.firedAt ?? -1e9)) * SIM.DT < SILENT;
/** The first shot of a fight, if it was theirs: who had already been shooting by then. Told apart so that a mission can ask for it. */
function openedFire(raid, p) {
  const f = p.fight, t = raid.world.tick;
  if ((t - (f.lastShot ?? -1e9)) * SIM.DT > SILENT) f.loud = new Set(raid.bots.filter((b) => firedLately(raid, b.actor)).map((b) => b.actor.id));
  f.lastShot = t;
}
/** How somebody was stopped, for the missions: before they fired (`cold`), in a fight you began (`first`), from upstairs, with one of theirs, a better one than you. */
const manner = (raid, p, a, k) => ({
  cold: !firedLately(raid, a), first: !!p.fight.loud && !p.fight.loud.has(a.id), above: p.actor.z > a.z,
  taken: !!p.actor.weapon && p.actor.weapon.id === k.weaponId && !!raid.foeGuns?.has(p.actor.weapon.uid), up: (a.level || 1) > (p.actor.level || 1),
});

/** Somebody died, one way or another. Turn them into something you can search. */
function bury(raid, a) {
  if (a.buried) return;
  a.fallVisual=fallVisual(raid,a);
  a.buried = true; if (a.health) a.health.down = false; walkFell(raid, a, a.killer?.id || a.health?.killedBy);
  const id = `c${a.id}`, own = raid.drivers.get(a.id), left = own?.conn ? leftover(own) : null;
  cancelReload(a.weapon);
  // The Bunk Room's guns and armour are not yours to sell. What was in their pockets you can have.
  const looks = looksOf(a);
  // Keep the simulation kind for contracts and XP. Identify the role worn on this run separately.
  const bodyKind = raidRole(a);
  const side = a.kind === 'player' ? { raidSide: bodyKind } : {};
  if (own?.employer) for (const k of ['primary', 'secondary', 'sidearm', 'body', 'helmet']) if (!own.issued || own.issued.has(a.inv.equip[k]?.uid)) a.inv.equip[k] = null;
  if (own && !own.conn && !own.employer) for (const k of ['primary', 'secondary', 'sidearm']) if (a.inv.equip[k]) (raid.foeGuns ||= new Set()).add(a.inv.equip[k].uid);
  raid.ground.set(id, {
    id, x: a.x, y: a.y, z: a.z, corpse: a.id, fall:a.fallVisual, name: a.name, bodyKind,
    evidence: a.kind==='boss' ? BOSS_FILES.find(file=>file.boss===a.bossId)?.id : undefined,
    grid: layOut(a.inv), touched: false, looks,
  });
  a.buriedAt = raid.world.tick;
  raid.names.set(a.id, { name: a.name, kind: a.kind, team: a.team, bossId: a.bossId || null, hawk: !!a.hawk });
  if (a.killer) witness(raid, a);
  const bot = raid.bots.find((b) => b.actor === a);
  a.chief = !!bot && (a.kind === 'boss' || a.kind === 'contractor' && !bot.leader && raid.bots.some((b) => b.leader === bot));
  raid.squads.delete(a.id);
  raid.bots = raid.bots.filter((b) => b.actor !== a);

  const k = a.killer || { id: a.health.killedBy, part: a.health.causeOfDeath };
  const who = !k.name && k.id ? raid.world.actors.get(k.id) || raid.names.get(k.id) : null;
  const by = k.name ? k : who && { name: who.name, kind: who.kind, boss: who.bossId || null };
  const killer = raid.world.actors.get(k.id) || raid.names.get(k.id);
  const loser = raid.drivers.get(a.id), hawk = !!killer?.hawk;
  if (a.kind==='contractor' || a.kind==='player') {
    // Stamp exactly once, on the searchable body, even with full pockets.
    // Copy only public details. A victim may already be carrying other tags.
    const tag=makeItem(loser?.role==='scav'?'l-scav-tags':'l-tags',{fir:!loser?.employer});
    const cause=k.border?k.name:loser?.gaveUp ? 'Abandoned raid' : !a.killer && loser?.awayAt ? 'Disconnected'
      : k.bled || !a.killer ? 'Bled out' : k.weaponId?.startsWith('g-') || k.weaponId?.startsWith('d-') ? 'Explosion' : 'Shot';
    tag.dogtag={name:a.name, level:a.level || 1, cause, ...(a.hawk && loser?.role!=='scav' ? {hawk:true} : {}),
      killer:k.id===a.id?'Self':by?.name || null, weapon:k.weaponId || null,
      part:a.killer ? k.part || null : null, metres:Math.round(k.metres || 0), map:raid.mapId};
    putBack(raid.ground.get(id).grid.parts.pockets,tag);
  }
  const winner = k.id ? raid.drivers.get(k.id) : null;
  if (raid.rival || raid.grudges?.size) raid.onFell?.(raid, a, k.id);
  // A grenade or a delayed bleed can kill without another direct hit.
  if(winner?.role==='scav' && winner.actor!==a && !winner.over &&
     (a.kind==='scav' || loser?.role==='scav') && !raid.outlaws.has(a.id) && !excused(raid,winner.actor,a)) {
    raid.outlaws.add(winner.actor.id);
    winner.betrayals=(winner.betrayals||0)+1;
    winner.conn?.send({t:S2C.NOTE,text:'Weasel killed · Reputation lost · Locals hostile'});
  }
  if (winner && winner.conn && winner.actor !== a && !winner.over) {
    // Nobody is paid for one of their own.
    const own = !!winner.squad && loser?.squad === winner.squad || !!loser?.employer && loser.squad === winner.side;
    const xp = own ? 0 : Math.round((XP[a.kind] || 100) * (k.part === 'head' ? 1.4 : 1));
    winner.stats.xp += xp;
    const kill = { kind: a.kind, ...side, ...(a.hawk ? { hawk: true } : {}), level:a.level, boss: a.bossId || null, part: k.part, weapon: k.weaponId, metres: k.metres || 0, name: a.name, map: raid.mapId, t: (raid.world.tick - winner.startTick) * SIM.DT, ...manner(raid, winner, a, k) };
    if (!own) {
      for(const mate of raid.assisters?.get(a.id)||[]) if(mate!==winner&&!mate.over&&mate.squad===winner.squad){
        mate.stats.assists=(mate.stats.assists||0)+1;
        mate.stats.xp+=Math.round(xp*.3);
      }
      const gun = [winner.actor.weapon, ...WEAPON_SLOTS.map((s) => winner.inv.equip[s])].find((it) => it && it.id === k.weaponId); if (gun) stopped(gun, k.metres, !!a.bossId);
      winner.stats.kills.push(kill); winner.fight.got.add(a.id); creditKill(raid,winner,kill); felled(raid,winner,a);
      // Whoever was there with them did it too, as far as a job goes. Not for a job that says how: that is your own to do.
      for (const q of raid.players.values()) if (q !== winner && q.squad && q.squad === winner.squad && !q.over && q.actor.alive && Math.hypot(q.actor.x - a.x, q.actor.y - a.y) < SQUAD.SHARE) creditKill(raid,q,{ ...kill, part: null, weapon: null, metres: 0 });
    }
    winner.conn.send({ t: S2C.NOTE, kill: { name: a.name, kind: a.kind, ...side, hawk: !!a.hawk, part: k.part, metres: Math.round(k.metres || 0), xp } });
  }
  raid.assisters?.delete(a.id);
  if (loser?.employer) (raid.lostHires ||= []).push(loser);
  if (loser && loser.conn) {
    loser.killerId = k.id === a.id ? null : k.id || null;
    finish(raid, loser, 'killed', {
      story: k.border || loser.gaveUp || loser.awayAt ? null : account(raid, loser, k.id, looksOf, left),
      border:k.border, gaveUp: !!loser.gaveUp, away: !!loser.awayAt, own: k.id === a.id,
      by: by ? { name: by.name, kind: by.kind, boss: by.boss, ...(killer?.kind==='player' ? {raidSide:raidRole(killer)} : {}), ...(hawk ? { hawk: true } : {}), ...(crewOf(raid, loser).some((q) => q.actor.id === k.id) ? { mate: true } : {}) } : null,
      weapon: k.weaponId || null, ammo: k.ammoId || null, part: k.part || null, metres: Math.round(k.metres || 0),
      throughCover: !!k.throughCover, bled: !a.killer || !!k.bled,
    }, id);
  }
}

function finish(raid, p, how, detail = {}, corpseId = null) {
  if (p.over) return;
  p.over = true; p.outcome=how; p.result={seconds:Math.round((raid.world.tick-p.startTick)*SIM.DT),found:p.stats.looted};
  // The saved inventory, scav haul and insurance use the actual raid items.
  cancelReload(p.actor.weapon);
  if (!detail.away) tally(p);
  if(p.squad&&(p.stats.looted||p.stats.opened||p.stats.kills.length||p.stats.lifts||p.stats.assists))p.contributed=true;
  stopAction(p);
  closeBox(p);
  payOff(raid, p);
  jobDone(raid, p, how, detail); stopPay(raid, p, how, detail, p.stats.looted);
  departing(raid,p);
  if (how === 'extracted') {
    if(p.covered)p.stats.coveredExit=true;
    p.stats.xp += Math.round(220 * Math.min(1, (raid.world.tick - p.startTick) * SIM.DT / RAID.FULL_XP_SECONDS)) + Math.round(p.stats.looted / 260);
    removeActor(raid.world, p.actor.id);
    raid.drivers.delete(p.actor.id);
  }
  p.stats.xp += p.stats.opened * 14 + Math.round(p.stats.healed * 0.4) + p.stats.zones.size * 12;
  const seconds = (raid.world.tick - p.startTick) * SIM.DT, h = p.actor.health.parts;
  p.fight.foes = p.fight.blows.filter((b) => seconds - b.t < LATELY).length; p.fight.others = raid.players.size;
  p.fight.health = PARTS.reduce((n, k) => n + h[k].hp, 0) / PARTS.reduce((n, k) => n + h[k].max, 0);
  // Capture both gauges before the contractor starts recovering at home.
  const food = Math.round(p.actor.food), water = Math.round(p.actor.water);
  raid.onEnd(p, { how, detail, seconds, corpseId, map: raid.mapId, stats: { ...p.stats, food, water, zones: [...p.stats.zones], hits: p.fight.hits, loot: foundIn(p) } });
}

/** It is over for the last of them. Whoever works for them and is on their feet gets home. Down when you go is left behind. */
function payOff(raid, p) {
  // Follow orders may pass to a survivor. Recovery belongs only to the bunk
  // that supplied this companion, even if two saves rolled the same name.
  const last=![...raid.players.values()].some(q=>q!==p && q.side===p.side && !q.over);
  const assigned=[...(raid.lostHires||[]),...hiresOf(raid,p)].filter(b=>b.hiredBy===p);
  p.hires=assigned.filter(b=>last || !b.actor.alive).map(b=>({name:b.name,home:b.actor.alive && !b.actor.health.down}));
  if(!last)return;
  for (const b of hiresOf(raid, p)) if (b.actor.alive && !b.actor.health.down && p.outcome === 'extracted') b.gone = true;
}

/** Why an extraction is not available right now, or null. */
export function extractBlocked(raid, p, e) {
  const elapsed = (raid.map.durationTicks - raid.world.ticksLeft) * SIM.DT;
  return exitState(e,elapsed,p.role,p.perks.money == null ? Infinity : p.perks.money + cashOn(p.inv),raid.map).blocked;
}

// Measure overlapping time at a live exit. Keep each player's proof until
// their own countdown finishes so the first departure cannot strand the last.
function coverExit(raid,p,zone) {
  if(!p.squad || p.awayAt || p.actor.health.down || !p.extract){
    p.coverStart=null;p.covered=false;return;
  }
  // Use the same world tick for both players. On the last tick of the
  // overlap, the first player can finish before the second is stepped.
  const tick=raid.world.tick;
  p.coverStart??=tick;
  const held=mate=>mate.coverStart!=null && tick-mate.coverStart+1>=4*SIM.HZ;
  if(p.covered||!held(p))return;
  for(const q of raid.players.values()){
    if(q===p||q.squad!==p.squad||q.over||q.awayAt||!q.actor.alive||q.actor.health.down)continue;
    if(q.zone?.id!==zone.id||!held(q)||q.actor.z!==zone.z||
      Math.hypot(q.actor.x-zone.x,q.actor.y-zone.y)>zone.radius||extractBlocked(raid,q,zone))continue;
    for(const mate of [p,q])if(!mate.covered){
      mate.covered=true;
      mate.conn.send({t:S2C.NOTE,soft:true,text:'Exit covered · Stay here to bank the squad challenge'});
    }
    return;
  }
}

function repackHeld(p,cmd){
  const a=p.actor;
  return !!(cmd.buttons&BTN.REPACK) && !(cmd.buttons&(BTN.RELOAD|BTN.FIRE|BTN.PILOT)) &&
    a.alive && !a.health.down && !p.awayAt && !p.towing && !p.drone && p.open===null &&
    !p.over && a.weapon && !a.weapon.jam;
}

function repackStep(raid,p){
  if(!(p.last.buttons&BTN.REPACK)){p.repackDone=false;return;}
  if(p.repackDone || p.action || p.waiting?.length || p.actor.weapon?.reloading)return;
  if(!repackHeld(p,p.last) || p.actor.busy)return;
  const job=nextRepack(p.inv,p.actor.weapon);
  if(!job){p.repackDone=true;return;}
  const error=startPacking(raid,p,{op:'load',uid:job.uid,ammo:job.ammo},null,true);
  if(error){p.repackDone=true;p.conn.send({t:S2C.NOTE,text:error});}
}

function stepPlayer(raid, p) {
  const a = p.actor;
  if (p.over) return;
  // A shell can finish loading on the same tick a projectile kills its
  // owner. Pay for that shell before transferring the gun to the corpse.
  const w = a.weapon;
  if (w && w.loaded) {
    if (a.reserve !== null) consume(carriedGrids(p.inv), w.ammoId, w.loaded);
    gunXP(p.gains,w.id,weapon(w.id).shellTime?'shell':'mag');
    w.loaded = 0;
    if (a.reserve !== null) a.reserve = countCarried(p.inv, w.ammoId);
    p.dirty = true;
  }
  if (!a.alive) return;
  tally(p); bleedOn(raid, p); treadOn(raid, p, p.kg);
  stepDown(raid, p, () => { p.waiting = null; stopAction(p); closeBox(p); });
  const wield = (slot) => { cancelReload(p.actor.weapon); p.actor.hand = slot; refresh(raid, p); };
  if (!isDown(p)) { if (p.actor.floorFor) holster(p.actor, wield); }
  else if (reach(p.actor, wield)) p.conn?.send({ t: S2C.NOTE, text: 'Pistol out. Shoot and they will shoot back', soft: true });
  if (!a.health.alive) return;

  if (p.awayAt && raid.world.tick - p.awayAt > RAID.RECONNECT_SECONDS * SIM.HZ) {
    // Left behind. Whatever they were carrying is now lying in the snow.
    a.health.mercy = false; a.health.grace = 0;
    damagePart(a.health, 'thorax', 999, raid.rng, { blunt: true });
    a.alive = false;
    return;
  }

  if (w?.swapPending) {
    delete w.swapPending;
    const next = p.nextMag && locate({ inv: p.inv }, p.nextMag.uid);
    if (next?.item.mag && next.c === p.nextMag.c && !swap(w, next)) gunXP(p.gains,w.id,'mag');
    refresh(raid, p);
  }
  if (w && w.reloading > 0 && !p.wasReloading) { noise(raid, a, NOISE.RELOAD, SOUND.HANDLING_LOUDNESS); w.reloading += fumble(raid, p, weapon(w.id).shellTime ? 'shell' : 'magazine'); }
  // A fresh shell has its own clock even when the reload flag never drops.
  const sameLoad=p.reloadMag===w?.mag && p.reloadGun===w?.id;
  p.reloadDuration = w?.reloading ? Math.max(sameLoad ? p.reloadDuration || 0 : 0,w.reloading) : 0;
  p.reloadMag=w?.mag; p.reloadGun=w?.id;
  p.wasReloading = !!(w && w.reloading > 0);
  if (w && w.justFired) {
    p.stats.shots++;
    openedFire(raid, p);
    // Report the ammunition actually fired, including mixed magazines.
    p.ammoSpent=(p.ammoSpent||0)+itemDef(w.firedAmmo || w.ammoId).price;
    p.kg = Math.max(0, p.kg - itemDef(w.firedAmmo || w.ammoId).kg);
    if (w.firedAmmo && w.firedAmmo !== w.ammoId && !itemDef(w.id).magId && a.reserve !== null)
      a.reserve = countCarried(p.inv,w.ammoId);
  }

  a.burden = a.stim > 0 ? 0 : (1 + Math.max(0, p.kg - MOVE.FREE_KG - (p.perks.carry || 0)) * MOVE.DRAIN_PER_KG) * (p.perks.stamina || 1) * breathOf(a.health) * (thirsty(a) ? NEEDS.DRY_BREATH : 1);
  expireDispatch(raid,p);
  a.burden*=exposure(raid,p,SIM.DT)*equipmentDrain(p.inv.equip);
  needs(a, SIM.DT);
  if (a.nvg && !nightSight(p.inv.equip)) a.nvg = false;

  const act = p.action;
  if (act?.kind === 'switch') {
    const factor=act.factor;
    if (p.inv.equip[act.slot]?.uid!==act.uid) stopAction(p,'Weapon moved');
    else if (advanceSwitch(a,act,SIM.DT,slot=>{ a.hand=slot; refresh(raid,p); })) stopAction(p);
    else if (factor!==act.factor) sendAction(p);
  } else if (act?.kind === 'insert') {
    // Work and gait use the same units as stepWeapon. Resync the progress bar
    // only when the player changes pace.
    const factor = reloadFactor(a);
    act.left=advanceReload(act.left,SIM.DT,factor,act.rack);
    if (act.left <= 0) {
      const gun = locate({inv:p.inv},act.uid)?.item;
      const improved = gun && locate({inv:p.inv},act.part)?.item.mag > gun.mag;
      const err = service({ inv: p.inv }, { op: 'insert', uid: act.uid, part: act.part });
      if (!err && improved) gunXP(p.gains,gun.id,'mag');
      stopAction(p, err);
      if (!err) refresh(raid, p);
    } else if (factor !== act.factor) {
      act.factor = factor;
      sendAction(p);
    }
  } else if (act) {
    const c = act.kind==='relay' ? raid.relays?.get(act.id) : act.kind === 'search' || act.kind === 'plant' ? raid.containers.get(act.id) || raid.ground.get(act.id) : null;
    const controlIssue=act.kind==='operate' && controlError(raid,a,act);
    const rescue=act.kind==='lift'||act.kind==='stabilize';
    const friend = rescue ? act.id : act.to, mate = friend && mateAt(raid, p, friend, ACTION.REACH + 0.5);
    if(act.kind==='stabilize'&&(p.awayAt||p.blows>act.blows||!mate?.down||mate.down.stable||p.last.buttons&(BTN.FIRE|BTN.RELOAD)))
      stopAction(p,'Stabilization interrupted');
    else if(act.kind==='transfer'&&(p.awayAt||p.blows>act.blows||p.last.mx||p.last.my||p.last.buttons&(BTN.FIRE|BTN.RELOAD)))
      stopAction(p,'Loot queue interrupted');
    else if(act.kind==='backpack'&&(p.awayAt||p.blows>act.blows||p.last.mx||p.last.my||p.last.buttons&(BTN.FIRE|BTN.RELOAD)))
      stopAction(p,'Backpack swap interrupted');
    else if(act.kind==='craft'&&(p.awayAt||p.blows>act.blows||p.last.mx||p.last.my||p.last.buttons&(BTN.FIRE|BTN.RELOAD)))
      stopAction(p,'Work interrupted · Nothing used');
    else if(act.kind==='relay'&&(!c||!runSearch(p,c)||!near(raid,a,c)||p.awayAt||p.blows>act.blows||p.last.buttons&(BTN.FIRE|BTN.RELOAD)))
      stopAction(p,'Transmission interrupted');
    else if (act.kind==='operate' && (p.awayAt || p.blows>act.blows || p.last.buttons&(BTN.FIRE|BTN.RELOAD)))
      stopAction(p,'Interrupted');
    else if (act.kind === 'plant' && (p.awayAt || p.blows>act.blows || !c || !near(raid, a, c, ACTION.REACH + 0.3) || p.last.buttons & (BTN.FIRE | BTN.RELOAD))) stopAction(p, 'Interrupted. You still have it');
    else if (controlIssue) stopAction(p,controlIssue);
    else if (act.kind==='search' && raid.map.outage && c?.kind==='safe') stopAction(p,'Safe offline');
    else if (act.kind === 'search' && (!c || !near(raid, a, c, ACTION.REACH + 0.3))) stopAction(p, 'You moved away');
    else if (act.boxId != null && !fieldContext(raid, p, act.boxId, act.lootUid ?? act.uid)) stopAction(p, 'Item out of reach');
    else if (friend && (!mate || isDown(mate) !== rescue)) stopAction(p, 'You lost hold of them');
    // A trigger or a reload is somebody who has changed their mind.
    else if (act.kind === 'pack' && p.last.buttons & (BTN.FIRE | BTN.RELOAD)) stopAction(p);
    else if ((act.left -= SIM.DT, act.kind === 'pack') && !packRounds(raid, p, act)) stopAction(p);
    else if (act.left <= 0 || (act.kind==='pack' && act.n===0)) {
      stopAction(p);
      if (act.kind === 'pack') { /* the last round just moved */ }
      else if(act.kind==='transfer')finishTransfer(raid,p,act);
      else if(act.kind==='backpack')finishPackSwap(raid,p,act);
      else if(act.kind==='operate' && act.restart) restartGrid(raid,p);
      else if(act.kind==='operate') {
        switchControl(raid,act);
        const device=raid.map.fixtures.byId.get(act.id);
        if (device.kind==='breaker') raid.onProgress(p,act.active?'cut':'restore',
          {map:raid.mapId,zones:zonesAt(raid.map,device)});
      }
      else if(act.kind==='relay')finishStop(raid,p,c,true);
      else if (act.kind === 'plant') { if (finishDrop(raid, p, c)) refresh(raid, p); }
      else if(act.kind==='craft'){
        const err=finishWork(p,act);
        if(err)p.conn.send({t:S2C.NOTE,text:err});
        else refresh(raid,p);
      }
      else if(act.kind==='clean'){
        const gun=locate({inv:p.inv},act.uid)?.item;
        if(gun?.fouling>=1){
          const came=scrub(carriedGrids(p.inv),gun);
          if(came){p.gains.maintenance=(p.gains.maintenance||0)+Math.min(30,Math.floor(came));refresh(raid,p);}
        }
      }
      else if(act.kind==='stabilize'){if(stabilize(p,mate,act.uid))refresh(raid,p);}
      else if (act.kind === 'lift') { const from = raise(raid, p, mate, act.uid); if (from) { p.stats.lifts++; if (mate.conn) (p.rescued||=new Set()).add(mate); if (from.conn) refresh(raid, from); else takeStock(from); } }
      else if (act.kind === 'heal') finishHeal(raid, p, act);
      else if (act.kind === 'eat') finishEating(raid, p, act);
      else {
        if(raid.incident?.box===c.id){
          p.stats.fieldEvent=true;
          clearIncident(raid);
        }
        (c.seenBy ||= new Set()).add(a.id);
        p.stats.opened++;
        finishStop(raid,p,c);
        reportSupplies(raid,p,c);
        foundIt(raid, p, c); jobDid(raid, p, 'search', c);
        raid.onProgress(p, 'search', { kind: c.kind, map: raid.mapId, zones: zonesAt(raid.map,c) });
        openBox(raid, p, act.id);
      }
    }
  }
  takeWaiting(raid, p);
  repackStep(raid,p);
  stepReach(raid, p);
  if (p.open !== null) {
    const c = raid.containers.get(p.open) || raid.ground.get(p.open);
    if (!c || (raid.map.outage && c.kind==='safe') || !near(raid, a, c, ACTION.REACH + 0.5)) closeBox(p);
    else if (c.corpse) frisk(raid, p, c);
  }

  const atExit=e=>inSector(a.sector,e)&&a.z===e.z&&Math.hypot(a.x-e.x,a.y-e.y)<=e.radius;
  const bonus=raid.incident?.exit;
  const zone = bonus&&atExit(bonus)?bonus:p.exits.find(atExit);
  if (zone !== p.zone) { p.zone = zone; p.extract = 0; p.covered=false; p.coverStart=null; }
  if (zone && !extractBlocked(raid, p, zone)) {
    p.extract += SIM.DT;
    coverExit(raid,p,zone);
    // Seven seconds at 30 Hz accumulates to 6.999999999999985. Honour the final tick.
    if (p.extract + 1e-9 >= RAID.EXTRACT_SECONDS) finish(raid, p, 'extracted', { via: zone.id, name: zone.name, fee: p.role === 'scav' ? 0 : zone.require?.fee || 0 });
  } else {p.extract=0;p.covered=false;p.coverStart=null;}

  if (raid.world.tick % 15 === 0) {
    stepField(raid, p);
    p.fight.most = Math.max(p.fight.most, raid.bots.filter((b) => b.target === a.id).length);
    for (const z of raid.map.zones) {
      if (z.z === a.z && a.x >= z.x0 && a.x <= z.x1 + 1 && a.y >= z.y0 && a.y <= z.y1 + 1 && !p.stats.zones.has(z.id)) {
        p.stats.zones.add(z.id);
        raid.onProgress(p, 'visit', { zone: z.id, map: raid.mapId });
      }
    }
    if(p.post&&!p.over){
      const post=postStatus(p.post,p.stats),last=p.postSent;
      if(post.count!==(last?.count||0)||post.reached.length!==(last?.reached.length||0)){
        const stop=post.reached.length>(last?.reached.length||0);
        const ready=post.ready&&!last?.ready;
        p.postSent=post;
        p.conn.send({t:S2C.NOTE,post,soft:true,objective:ready,
          text:ready?'Postmaster · Extract alive':stop?'Postmaster · '+post.reached.length+'/2 stops':null});
      }
    }
  }
}

// ---------------------------------------------------------------------------
// What each player is told
// ---------------------------------------------------------------------------

/** Cap on how many combat events one snapshot may carry, so a firefight cannot flood. */
const EVENTS_PER_SNAPSHOT = 48;

/** Whether a point is inside the viewer's cone or awareness radius, with line of sight. */
function visibleAt(raid, viewer, x, y, z) {
  return visibilityOf(raid.map, viewer, { id: -1, x, y, z, stance: 2 }) !== SEEN.NONE;
}

/**
 * Whether one player may see one combat event, and in what form.
 *
 * Damage to YOUR OWN body always reaches you: pillar 3 says a death must be legible. Your
 * own shots always come back. Everything else has to be somewhere you can see - and a
 * tracer is CLIPPED to the part you can see, because a line drawn all the way back to an
 * unseen rifle would undo the fog. You learn the direction. You do not learn the window.
 */
function eventFor(raid, player, e) {
  const me = player.actor;
  const mine = e.shooterId === me.id;

  if (e.kind === EVENT.HIT) {
    if (e.targetId === me.id) return { ...e, onMe: true };
    if (mine) return { ...e, mine: true };
  }
  if (e.kind === EVENT.DEATH && (e.actorId === me.id || e.killerId === me.id)) return e;
  // Own sounds are excluded from the enemy noise indicators. Attach the
  // audible level to the shooter's existing impact instead.
  if (mine && e.kind === EVENT.IMPACT) {
    return { ...e, strength: audibility(raid.map, me, { ...e, loudness: SOUND.IMPACT_LOUDNESS }) };
  }
  if (mine) return { ...e, mine: true };
  if (e.kind !== EVENT.SHOT) return visibleAt(raid, me, e.x, e.y, e.z) ? e : null;

  const dx = e.x2 - e.x, dy = e.y2 - e.y, d = Math.hypot(dx, dy);
  if (d < 0.01) return null;
  let a = -1, b = -1;
  for (let k = 0, n = Math.ceil(d / 1.5); k <= n; k++) {
    if (!visibleAt(raid, me, e.x + dx * k / n, e.y + dy * k / n, e.z)) continue;
    if (a < 0) a = k / n;
    b = k / n;
  }
  if (a < 0 || b - a < 1e-6) return null;
  return { ...e, x: e.x + dx * a, y: e.y + dy * a, x2: e.x + dx * b, y2: e.y + dy * b, first: e.first && a === 0 };
}

/** What somebody looks like: enough to draw them, nothing you could not see for yourself. */
function looksOf(a) {
  if (!a.looks) {
    const e = a.inv ? a.inv.equip : {};
    a.looks = [a.id, a.kind, a.weapon ? a.weapon.id : null, e.helmet ? e.helmet.id : null, e.body ? e.body.id : null, e.backpack ? e.backpack.id : null, a.bossId || null, a.team, Object.values(a.weapon?.mods || {}).filter(Boolean).map((m) => m.id), a.face || 0, a.wear || null, magShape(a.weapon), visibleWear(e), a.weapon?.dark ? 1 : a.weapon?.lit === 'aim' ? 2 : 0];
  }
  return a.looks;
}

function groundView(g) {
  const {id,x,y,z,item}=g;
  if(!item)return {id,x,y,z,corpse:g.corpse,name:g.name,bodyKind:g.bodyKind,fall:g.fall?.slice(0,9)};
  const view={id,x,y,z,item:item.id,n:item.n};
  if(itemDef(item.id).type==='weapon'){
    const parts=Object.values(item.mods||{}).filter(Boolean).map(m=>m.id);
    const shape=magShape(item);
    if(parts.length)view.parts=parts;
    if(shape)view.magShape=shape;
  }
  return view;
}

// Instant actions have a short visual follow-through, never a busy flag.
function gesture(raid,p,kind) {
  p.gesture={kind,start:raid.world.tick};
}

function gestures(raid) {
  const poses=new Map();
  for (const p of raid.players.values()) {
    const a=p.actor;
    if (!a.alive || p.over || isDown(p)) continue;
    let pose=p.action ? actionPose(p.action) : reloadPose(a,p.reloadDuration);
    if (!pose && p.gesture) {
      const t=(raid.world.tick-p.gesture.start)*SIM.DT/.46;
      if (t<1) pose={kind:p.gesture.kind,t};
    }
    if (!pose && p.open!=null) pose={kind:'search',t:.5};
    if (pose) poses.set(a.id,encodePose(pose));
  }
  for (const bot of raid.bots) {
    if (!bot.actor.alive) continue;
    const thrown=bot.gesture && (raid.world.tick-bot.gesture.start)*SIM.DT/.46;
    const work = bot.work;
    const fieldwork = work && !work.watch && bot.state === 'listen' && {kind:'search', t:(raid.world.tick*SIM.DT-work.start)/(work.end-work.start)};
    const pose=thrown<1 ? {kind:'throw',t:thrown} : reloadPose(bot.actor) || fieldwork || (bot.job && actionPose(bot.job)) || (bot.state === 'loot' && bot.looting && bot.handsIn && {kind:'search',t:Math.max(0,Math.min(1,1-(bot.until-raid.world.tick*SIM.DT)/Math.max(.1,bot.rummage)))});
    if (pose) poses.set(bot.actor.id,encodePose(pose));
  }
  return poses;
}

function broadcastSnapshots(raid) {
  const poses=gestures(raid);
  const slow = raid.world.tick % 4 < 2;
  for (const p of raid.players.values()) {
    if (p.awayAt || p.over&&p.continueTo) continue;
    // Yourself, or whoever you are watching now that you are out of it. They are in your squad, so it is nothing you were not told.
    const was = p.watching, v = eyesOf(raid, p); if (was && !p.watching) continue;
    // Their line is full. What is true now can wait until there is room and be true then; what they heard and what hit them is kept.
    p.snapshotHeld = !!p.conn.behind?.(); if (p.snapshotHeld) continue;
    const side = raid.squads.get(v.actor.id), perception = perceivedBy(raid.world, v.actor, side ? (id) => raid.squads.get(id) === side : null); if (v === p && !p.over) noticed(raid, p, perception, looksOf);
    // Somebody at your shoulder is a shape in the dark, unless they are yours: you know very well who that is.
    const mates = partyOf(raid, v); for (const q of mates) if (perception.get(q.actor.id) === SEEN.AWARE) perception.set(q.actor.id, SEEN.SEEN);
    const snap = makeSnapshot(raid.world, v.actor, perception, v.heard, v.seen, mates, v.witnessedShots);
    deviceSnapshot(raid, p, v, snap);
    for (const row of snap.e) {
      if (row[7] !== 2 && row[0] !== v.actor.id) continue;
      // One reliable cue on first full sight. The body packet also has
      // the resting pose for late arrivals after the actor is forgotten.
      if(!(row[6]&1)&&!p.knownFalls?.has(row[0])){
        const dead=raid.world.actors.get(row[0]);
        if(dead?.fallVisual){
          row[9]=raid.world.tick-dead.buriedAt>SIM.HZ ? dead.fallVisual.slice(0,9) : dead.fallVisual;
          (p.knownFalls??=new Set()).add(row[0]);
        }
      }
      const pose=poses.get(row[0]);
      if (pose) row[8]=pose;
    }
    const effects = throwView(raid.world, v.actor);
    if (effects) snap.gn = effects;
    // Only the server can measure round-trip time; it owns both ends of the ping.
    snap.r = Math.round(p.conn.rtt);
    snap.foul=Math.floor(v.actor.weapon?.fouling||0);
    if(v===p && (p.glass||p.range||p.toolFlash))snap.tools=toolReadout(raid,p);
    snap.vitals=[Math.round(v.warmth??100),Math.round(v.blood??100),Math.ceil(v.rush||0),v.towing?(v.carrying?2:1):0];
    if (v.extract > 0 && !v.over) snap.x = Math.round(v.extract * 100);
    const mine = hiresOf(raid, v); if (mine.length) snap.ho = mine.map((b) => [b.actor.id, (b.order.hold ? 1 : 0) | (b.order.quiet ? 2 : 0)]);
    if (isDown(v)) snap.d = [Math.max(0, Math.ceil(v.down?.left ?? 0)), lifterOf(raid, v) ? 1 : 0];
    if (mates.length) {
      if (mates.length) snap.q = mates.map((q) => { const down = isDown(q), by = !p.over && !down && !isDown(p) && Math.abs(q.actor.x - p.actor.x) < 3 && Math.abs(q.actor.y - p.actor.y) < 3 && !!autoHeal(p, q.actor.health), h = Object.values(q.actor.health.parts); return packMate(q.actor.id, q.place, q.name, q.actor, h.reduce((n, x) => n + x.hp, 0) / h.reduce((n, x) => n + x.max, 0), !q.actor.alive ? 2 : q.over ? 1 : down ? 3 : 0, down ? Math.max(0, Math.ceil(q.down?.left ?? 0)) : 0, by ? 1 : 0,down&&q.down?.stable); });
    }

    const looks = [];
    for (const id of perception.keys()) {
      const a = raid.world.actors.get(id), l = a && looksOf(a);
      if (l && !p.knownLooks.has(l)) { p.knownLooks.add(l); looks.push(l); }
    }
    if (looks.length) p.conn.send({ t: S2C.LOOKS, l: looks });
    if (p.watching) { const l = looksOf(v.actor); if (l && !p.knownLooks.has(l)) { p.knownLooks.add(l); p.conn.send({ t: S2C.LOOKS, l: [l] }); } }
    p.conn.send(snap);

    if (v.dirty && !v.over) p.conn.send({ t: S2C.KIT, inv: v.inv, hand: v.actor.hand, kg: v.kg });
    if (slow) sendGround(raid, p, v.actor);
  }
  // Not before now: somebody may be watching them.
  for (const p of raid.players.values()) { if (p.awayAt || p.snapshotHeld) continue; p.heard.length = p.seen.length = 0; p.dirty = false; }
}

/** Things on the ground, both appearing and being gone, are only learned by looking. */
function sendGround(raid, p, a = p.actor) {
  const add = [], gone = [], looks = [];
  for (const g of raid.ground.values()) {
    if (p.knownGround.has(g.id) || Math.hypot(g.x - a.x, g.y - a.y) > 34) continue;
    if (!visibleAt(raid, a, g.x, g.y, g.z)) continue;
    p.knownGround.set(g.id, g); add.push(groundView(g));
    // They may have died long before you got here. This is how you know what they were wearing.
    if (g.looks && !p.knownLooks.has(g.looks)) { p.knownLooks.add(g.looks); looks.push(g.looks); }
  }
  if (looks.length) p.conn.send({ t: S2C.LOOKS, l: looks });
  for (const [id, g] of p.knownGround) {
    if (!raid.ground.has(id) && visibleAt(raid, a, g.x, g.y, g.z)) { p.knownGround.delete(id); gone.push(id); }
  }
  if (add.length || gone.length) p.conn.send({ t: S2C.GROUND, add, gone });
}

// ---------------------------------------------------------------------------
// The tick
// ---------------------------------------------------------------------------

export function tickRaid(raid) {
  if (raid.world.tick === SIM.HZ * RIVAL.TOLD) for (const p of raid.players.values()) if (p.rivalNote && !p.over) p.conn.send({ t: S2C.NOTE, text: p.rivalNote });
  if (raid.cancelled) return;
  if (raid.assembly) {
    if (!raid.assembly.advance()) return;
    for (const p of raid.players.values()) {
      p.commitEntry();
      delete p.commitEntry;
      greet(raid,p);
    }
  }
  raid.events.length = 0;
  const { world } = raid;

  if(raid.queue||raid.incident)stepIncidents(raid,dropItem);
  stepWalks(raid);
  if(world.tick%Math.ceil(SIM.HZ/2)===0){stepLairs(raid);stepTracks(raid);if(raid.nextWave)stepStay(raid);for(const p of raid.players.values())sendRally(raid,p);}
  if(raid.toll&&world.tick%Math.ceil(SIM.HZ/2)===0)for(const p of raid.players.values())tollTick(raid,p);
  const sunTime=world.tick*SIM.DT;
  raid.daylight=solar(raidDay(raid.startDay,raid.startMinute,sunTime),raidMinute(raid.startMinute,sunTime)).daylight;
  stepWorld(world, (actor) => {
    const d = raid.drivers.get(actor.id);
    if (!d) return null;
    if (!d.skill) {
      const cmd = drainCommand(d);
      if(raid.toll)tollCommand(raid,d,cmd);
      if(d.action?.repack && (!repackHeld(d,cmd) || actor.weapon.uid!==d.action.gun)){
        stopAction(d);
        if(actor.weapon && cmd.buttons&BTN.FIRE)actor.weapon.triggerHeld=false;
      }
      if (actor.health.down) return { ...cmd, buttons: BTN.PRONE | (pistolOut(actor) && !lifterOf(raid, d) ? cmd.buttons & (BTN.FIRE | BTN.RELOAD | BTN.STOP) : 0) };
      if(d.towing)return {...cmd,buttons:d.carrying?0:BTN.WALK};
      if (cmd.buttons & BTN.PILOT) {
        steerDevice(raid,d,cmd);
        return { ...cmd, mx:0, my:0, buttons:cmd.buttons & (BTN.PRONE|BTN.CROUCH) };
      }
      return cmd;
    }
    if (!actor.health.down && (world.thrown?.length || actor.dazzled > 0)) {
      const dodge = emptyCommand(actor.lastSeq + 1, actor.aim);
      if (leaveFire(raid, actor, dodge) || evade(world, actor, dodge)) {
        d.target = null;
        d.job = null; d.windup = null;
        actor.busy = false;
        if (d.state === 'fix') d.state = 'idle';
        return dodge;
      }
    }
    bleedOn(raid, d); treadOn(raid, d, d.kg || 12); const cmd = driveBot(raid, d);
    mindTheFire(raid, d, cmd);
    botDoors(raid, actor, cmd);
    return cmd;
  }, SIM.DT, {
    onLoad: (actor) => {
      const driver = raid.drivers.get(actor.id);
      if (driver?.skill) settleLoad(driver);
    },
    onFire: (actor, cmd) => {
      // Check at ignition too. An enemy can come into view between a
      // hidden shot and the next snapshot. Hearing it grants no visual.
      for(const p of raid.players.values()){
        if(p.over || p.actor===actor || !p.actor.alive)continue;
        if(visibilityOf(raid.map,p.actor,actor)===SEEN.SEEN)
          (p.witnessedShots??=new Map()).set(actor.id,world.tick);
      }
      onFire(raid,actor,cmd);
    },
    onActorHit: onActorHit(raid),
    onProjectileEvent: onProjectileEvent(raid),
    onSegment: onSegment(raid),
    onDeath: onDeath(raid),
  });

  for(const p of raid.players.values())if(p.towing)moveMate(raid,p);
  tickDevices(raid);
  stepBorder(raid);
  stepThrows(raid); stepBurning(raid);
  const bangs = world.sounds.filter((s) => s.kind === NOISE.GUNSHOT);
  for (const a of world.actors.values()) {
    if (!a.alive) continue;
    woundVoice(raid, a);
    if (a.weapon?.justFired) stress(a, STRAIN.SHOT);
    for (const s of bangs) if (s.z === a.z) deafen(a, s.loudness, s.sourceId === a.id ? 0 : Math.hypot(s.x - a.x, s.y - a.y));
    settle(a, SIM.DT); clearEars(a, SIM.DT);
  }

  // Recorded AFTER the step, so tick N's frame is where everyone ended up during tick N.
  recordHistory(raid);

  stepAid(raid);
  for (const p of [...raid.players.values()]) stepPlayer(raid, p);
  for (const a of [...world.actors.values()]) {
    if (a.alive) continue;
    if (!a.buried) bury(raid, a);
    // What is left is the body, which is on the ground with everything it had. Nobody needs the person.
    else if (raid.drivers.get(a.id)?.skill && world.tick - a.buriedAt > RAID.FORGET_DEAD * SIM.HZ) { removeActor(world, a.id); raid.drivers.delete(a.id); }
  }

  if (raid.events.length) {
    for (const p of raid.players.values()) {
      if (p.awayAt || p.over && !p.watching && p.snapshotHeld) continue;
      // Audio survives visual clipping and the independent tracer budget.
      if (!p.over) for (const e of raid.events) if (e.kind === EVENT.SHOT) hearPass(raid.map,p,e);
      for (const e of raid.events) {
        const full = p.seen.length >= EVENTS_PER_SNAPSHOT; if (full && !p.snapshotHeld) break;
        const ev = eventFor(raid, p, e);
        // Being hit is never what gets left out to make room.
        if (full) { const k = ev && (ev.onMe || ev.kind === EVENT.DEATH) ? p.seen.findIndex((q) => q.kind === EVENT.SHOT || q.kind === EVENT.IMPACT) : -1; if (k < 0) continue; p.seen.splice(k, 1); }
        if (ev) p.seen.push(ev);
      }
    }
  }

  // SOUNDS EVERY TICK, NOT EVERY SNAPSHOT. A footstep exists for one tick; resolving it
  // only when a snapshot goes out would silently discard half of them.
  if (world.sounds.length) {
    const sounds = world.sounds.slice();
    const byId = new Map(sounds.map((s) => [s.id, s]));
    for (const p of raid.players.values()) {
      if (p.awayAt || p.over) continue;
      for (const s of soundsFor(raid.map, p.actor, sounds)) {
        if (p.heard.length >= SOUND.MARKER_MAX) break;
        if (s.kind === NOISE.GUNSHOT) {
          const source=byId.get(s.id);
          // Kept on the server. Only a visible shooter's last shot can
          // suppress the slide return sound in that viewer's packet.
          const w=world.actors.get(source?.sourceId)?.weapon;
          if(w?.id.startsWith('pistol-') && w.mag===0)s.slideSource=source.sourceId;
          const direction = shotDirection(source, p.actor);
          if (direction != null) s.direction = direction;
        }
        p.heard.push(s);
      }
    }
    for (const b of raid.bots) {
      for (const s of soundsFor(raid.map, b.actor, sounds)) {
        // Cosmetic cues. Keep bot reactions tied to existing sight and blast checks.
        if (s.kind!==NOISE.THROW && s.kind!==NOISE.LAND)
          hear(raid, b, s, world.actors.get(byId.get(s.id).sourceId));
      }
    }
  }

  for (const b of raid.bots) if (b.gone && b.actor.alive) depart(raid, b);

  // Locals keep drifting in, more of them as it gets later. Contractors only ever get fewer.
  if (raid.nextWave && world.tick >= raid.nextWave && world.phase === 'running') {
    raid.nextWave = world.tick + SIM.HZ * raid.rng.int(25, 45);
    const vacancies = localsDue(raid) - raid.bots.filter((b) => b.kind === 'scav' && !b.employer).length;
    let last = null;
    for (let i = Math.min(RAID.LOCALS_WAVE, vacancies); i > 0; i--) {
      if (last && raid.rng.chance(RAID.LOCALS_TOGETHER) && joinLocal(raid, last, RAID.WAVE_CLEAR)) continue;
      const run = raid.runs?.length && raid.rng.chance(0.4) ? raid.rng.pick(raid.runs) : null;
      last = spawnLocal(raid,RAID.WAVE_CLEAR,run);
    }
  }

  if(raid.services.length)railTick(raid,finish,closeBox,stopAction);
  if (world.phase === 'over') for (const p of raid.players.values()) if (!p.over && p.actor.alive) finish(raid, p, 'missing');

  raid.snapAccum += NET.SNAPSHOT_HZ / SIM.HZ;
  if (raid.snapAccum >= 1) {
    raid.snapAccum -= 1;
    broadcastSnapshots(raid);
    // Evict even when transport backpressure skipped this snapshot.
    for(const p of raid.players.values())p.witnessedShots?.clear();
  }

  raid.emptyTicks = [...raid.players.values()].some((p) => !p.over) ? 0 : raid.emptyTicks + 1;
}

/** Empty long enough to tear down. Lingers so a reconnect finds the same raid. */
export function raidExpired(raid) {
  return !!raid.cancelled || raid.emptyTicks > RAID.EMPTY_LINGER * SIM.HZ;
}

// The clock that calls tickRaid lives in server/matchmaker.js - ONE loop for every raid on
// the process, not a timer each. See the header there.
