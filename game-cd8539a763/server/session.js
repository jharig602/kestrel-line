import { canContinue, checkpoint, leg, validCheckpoint, landing, nextRaid, restoreParty } from './journey.js';
import { chooseSide } from '../shared/data/hawks.js';
import { prepare } from './preparation.js';
import { actions, protect, recordRun, rememberItems } from './logistics.js';
import { fixed, consolidate } from '../shared/data/logistics.js';
import { postRun } from '../shared/data/postmaster.js';
import { chapter } from '../shared/data/line.js';
import { cleanAtHome } from './maintenance.js';
import { saveKit, applyKit, capture, kitQuote } from './loadouts.js';
import { settleContracts, board, missionEvents } from './contracts.js';
import { closest } from '../shared/data/closest.js';
import { GUNS } from './strange.js';
import {takeTrophies} from './trophies.js';
import * as rivals from './rivals.js';
import { rememberBody, settleRaidBodies, takeReturnBody } from './returnBody.js';
import { cameHome } from '../shared/data/gunStory.js';
import { promise } from './errands.js';
import { rangeRequest } from './training.js';
import { workout, workoutError, validSet, soak, credit } from '../shared/data/training.js';
import { dump } from '../shared/items/dump.js';
import { assemble } from './assembly.js';
import { tidy, tidyPack } from '../shared/items/tidy.js';
import { gameRecord } from '../shared/data/diversions.js';
/**
 * One connected person: who they are, and everything they can ask for outside a raid.
 *
 * Every request is { op, ... } and gets exactly one answer. Whatever changed is pushed as a
 * whole fresh profile rather than a delta: a profile is a few kilobytes, and a menu that
 * can never disagree with the server is worth more than the bytes.
 */

import { S2C } from '../shared/net/protocol.js';
import { build } from './builds.js';
import { service } from '../shared/items/magazines.js';
import { itemDef, newUid, valueOf } from '../shared/items/registry.js';
import { carriedValue, sizeOf, makeInventory, moveItem, topUp, locate, stow, everyItem, takeItem, takeCash } from '../shared/items/inventory.js';
import { mapIds, mapDef } from '../shared/world/maps/index.js';
import { levelOf } from '../shared/data/traders.js';
import { newProfile, loadProfile, saveProfile, hasSave, perksOf } from './profiles.js';
import * as eco from './economy.js';
import * as care from './care.js';
import { broughtHome } from '../shared/data/recovery.js';
import * as quests from './quests.js';
import * as record from './record.js';
import { SIM, SCAVENGER, TRACE } from '../shared/tuning.js';
import { lookFor } from './trace.js';
import { routeAccess, lockReason } from '../shared/data/routes.js';
import { whose, levelAs, coatOf, tally } from '../shared/data/sides.js';
import { nextCoat, coatShown } from './coat.js';
import { openRaid, raidWith } from './matchmaker.js';
import * as squads from './squads.js';
import { buyClothes, wearClothes } from './tailor.js';
import { fitPockets, wornLook } from '../shared/data/clothing.js';
import { joinRaid, rejoin, leaveRaid, raidAsk, syncPreparation, plantReturnBody } from './raid.js';
import { bring, comeBack, hurry, stay } from './crew.js';
import { mendCrew } from './crewList.js';

const online = new Map();
const profileOf = (id) => loadProfile(id);
/** Milliseconds other people get with your body before what is insured on it is sent home. */
const PICKED_OVER = 90000;
function closeBodies(raid,closed=false) {
  settleRaidBodies(raid,loadProfile,p=>{saveProfile(p);online.get(p.id)?.flushSave?.();},closed);
}
function returnToBody(p,player,raid) {
  const body=takeReturnBody(p,raid);
  if(body)plantReturnBody(raid,player,body);
}
function payToll(player,price){
  const p=loadProfile(player.profileId);
  if(!p||p.money<price)return false;
  p.money-=price;player.perks.money=p.money;
  saveProfile(p);player.conn.flushSave?.();
  return true;
}

function boardChanged(except) {
  for (const c of online.values()) if (c !== except && !c.raid) c.send({ t: S2C.FLEA_CHANGED });
}
function updateSeller(p) {
  const seller = online.get(p.id);
  if (seller) { seller.flushSave?.(); push(seller); }
}
function advanceBoard() {
  let changed = false;
  eco.tickMarket(Date.now(), Math.random, profileOf, p => { updateSeller(p); changed = true; });
  if (changed) boardChanged();
}

export function hello(conn, m) {
  let p = loadProfile(m.token);
  const name = String(m.name || '').replace(/[^\w .'-]/g, '').trim().slice(0, 18);
  if (!p) {
    p = newProfile(name || `Viper ${Math.floor(Math.random() * 900 + 100)}`,
      conn.localOwner && !m.token ? conn.startingCases : [],
      conn.localOwner && !m.token ? conn.startingSide : undefined);
    if (hasSave(m.token)) { console.error(`[save] ${m.token} cannot be read; left where it is`); p.mail.push('Your old save could not be read. It has been kept, and this is a fresh start.'); }
  }
  // One body per person. A second window takes over from the first.
  const other = online.get(p.id);
  if (other && other !== conn) { const r = other.raid; other.profile = null; other.raid = null; if (r) leaveRaid(r, other, { linger: true }); other.close('opened somewhere else'); }
  conn.drill=null;
  rememberItems(p,everyItem(p));
  conn.profile = p;
  online.set(p.id, conn);
  record.arrived(p);
  eco.openStall(p, conn.local || conn.guest);
  advanceBoard();
  push(conn);
  if (p.fleaOffers.length) boardChanged(conn);
  const live = raidWith(p.id);
  if (live && rejoin(live, p.id, conn)) conn.raid = live;
  else if (validCheckpoint(p)) resume(conn,p);
  squads.back(p.id);
}

export function goodbye(conn) {
  if (conn.raid) leaveRaid(conn.raid, conn, { linger: true });
  if (conn.profile && online.get(conn.profile.id) === conn) {
    const p = conn.profile;
    online.delete(p.id);
    eco.closeStall(p.id);
    if (p.fleaOffers.length) boardChanged(conn);
    saveProfile(p);
    squads.away(p.id);
  }
}

/** What the client sees of a profile. The id doubles as the login, so it goes only to its owner. */
function push(conn, objective = false) {
  const p = conn.profile;
  conn.send({
    t: S2C.PROFILE, objective,
    p: {
      logistics:p.logistics, pastimes:p.pastimes, token: p.id, name: p.name, money: p.money, xp: p.xp, inv: p.inv, stash: p.stash, traders: p.traders, quests: p.quests,
      faction:p.faction,sided:p.sided,bosses:p.bosses,trophies:p.trophies,rivals:(p.rivals||[]).map(rivals.shown),postmaster:p.postmaster,loadouts:p.loadouts,lastKit:p.lastKit, builds: p.builds || {}, stations: p.stations, parts: p.parts, workouts:p.workouts, needsSoak:p.needsSoak, skills: p.skills, wardrobe: p.wardrobe, body: p.body, scav: p.scav, coat: coatShown(p), miner: p.miner, crew: p.crew, sides: p.sides, insured: p.insured, stats: p.stats, last: p.last || null, mail: p.mail || [], mailSeen: p.mailSeen || 0,
      ration:p.ration,buybackCount:p.buyback.length, haul: p.haul, returns: p.returns, insureCost: eco.insuranceQuote(p),
    },
    now: Date.now(),
  });
}

const OPS = {
  ...actions,
  saveKit, applyKit, cleanGun:cleanAtHome,
  workout: (p,m)=>workout(p,m),
  soak: (p,m)=>soak(p,m),
  gameRecord,
  saveBuild: build, applyBuild: build,
  move: (p, m) => moveItem({ inv: p.inv, stash: p.stash }, m.uid, m.to, m.n),
  /** Shift-click: from the stash onto you, or from you into the stash. */
  quick: (p, m) => {
    const ctx = { inv: p.inv, stash: p.stash };
    const at = locate(ctx, m.uid);
    if (!at) return 'That is no longer there';
    if (at.root !== 'stash') return moveItem(ctx, m.uid, { c: 'stash' });
    const { grid, entry } = at;
    grid.items.splice(grid.items.indexOf(entry), 1);
    if (stow({ inv: p.inv }, at.item)) return null;
    grid.items.push(entry);
    return 'No room on you · Needs a clear '+sizeOf(at.item).join('×')+' space';
  },
  topUp: (p, m) => topUp({ inv: p.inv, stash: p.stash }, m.uid),
  ...Object.fromEntries(['load', 'unload', 'insert', 'eject', 'fit', 'strip'].map(op =>
    [op, (p, m) => service({ inv: p.inv, stash: p.stash }, m)])),
  // With a uid it is that one box or bag, and nothing goes in or out of it.
  sort: (p,m)=>m.uid ? consolidate(p,m.uid)||tidyPack(p,m.uid) : tidy(p)||consolidate(p)||tidy(p), dump,
  buy: (p, m) => eco.buy(p, m.from, m.id, m.n,m.quoted),
  buyBack: eco.buyBack,
  sell: (p, m) => eco.sell(p, m.to, m.uid,m.day),
  sellBest: (p, m) => eco.sellBest(p, m.uid, m.quoted),
  side: (p, m) => chooseSide(p, m.side),
  clothes: (p, m) => buyClothes(p, m.id),
  wear: (p, m) => wearClothes(p, m.id, m.on),
  exchange: (p, m) => eco.exchange(p, m.id),
  haul: (p, m) => eco.settleMail(p, m),
  sellMail: (p, m) => eco.settleMail(p, m),
  fitMail: (p, m) => eco.settleMail(p, m),
  repair: (p, m) => eco.repair(p, m.uid, !!m.kit),
  insure: (p) => eco.insure(p),
  collect: (p, m) => eco.settleMail(p, m),
  // Up to now it mended at the old speed.
  craft: (p,m) => eco.craft(p,m.id),
  unmake: (p,m) => eco.unmake(p,m.at,m.id),
  reclaim: (p,m) => eco.reclaim(p,m.uid),
  /** Parts for a level that is not paid for yet: one kind, or all there are. */
  addParts: (p, m) => eco.addParts(p, m.id, m.item),
  upgrade: (p, m) => { care.settle(p); const err = eco.upgrade(p, m.id); if (!err && m.id === 'crew') { p.crew = mendCrew(p); p.scav.crew = mendCrew(p,true); } return err; },
  coins: (p) => eco.takeCoins(p),
  crewCare: hurry, crewStay: stay,
  heal: (p, m) => care.treat(p, m.uid),
  eat: (p, m) => care.eat(p, m.uid),
  patch: (p) => care.patch(p),
  accept: (p, m) => quests.accept(p, m.id),
  give: (p, m, onGoal) => quests.handOver(p, m.id, m.goal, onGoal),
  turnInAll: quests.turnInAll,
  finish: (p, m) => quests.turnIn(p, m.id),
  fleaBuy: (p, m) => { const e = eco.fleaBuy(p, m.id, profileOf, updateSeller); eco.saveMarket(); return e; },
  fleaList: (p, m) => { const e = eco.fleaList(p, m.uid, m.price); eco.saveMarket(); return e; },
  mailRead: (p) => { p.mailSeen = p.mail.length; return null; },
  rename: (p, m) => { const n = String(m.name || '').replace(/[^\w .'-]/g, '').trim().slice(0, 18); if (!n) return 'Pick a name'; p.name = n; return null; },
};

/** Requests that only read. No save, no push. */
const VIEWS = {
  kitQuote, contracts:p=>({jobs:board(p),guns:{had:Object.keys(p.firsts||{}),of:GUNS},chapter:chapter(p),team:p.crewStats,courier:p.courierLog||{}}),
  sales: p => ({sales:p.buyback}),
  flea: (p) => { advanceBoard(); return { offers: eco.fleaView(p) }; },
  /** Every raid they have been on, to be exported. */
  report: (p) => record.report(p),
  repairQuote: (p, m) => { const at = locate({ inv: p.inv, stash: p.stash }, m.uid); return { trader: at && eco.repairQuote(p, at.item, false), kit: at && eco.repairQuote(p, at.item, true) }; },
};

function teamMail(conn, m) {
  const p = conn.profile, other = squads.teammate(p.id, m.code, m.seat);
  if (!other?.profile) return 'Choose a connected squadmate';
  const to = other.profile;
  if (conn.raid || other.raid || raidWith(p.id) || raidWith(to.id)) return 'Both players must be out of raid';
  const note = typeof m.note === 'string' ? m.note.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,' ').trim() : '';
  if (note.length > 160 || (!note && !m.uid)) return 'Send a short message or an item';
  const from = 'Squad · ' + p.name;
  const sender = {...p}, recipient = {...to};
  let message = from;
  if (m.uid != null) {
    const at = locate({stash:p.stash}, m.uid);
    if (!at?.entry || at.root !== 'stash') return 'Choose an item in your stash';
    const it = at.item;
    if (fixed(p,it)) return 'Unlock this item first';
    if (itemDef(it.id).built) return 'That is bolted to the floor';
    if (it.n !== m.quantity) return 'The stack changed. Choose it again';
    if (it.pack?.items?.length || it.keys?.length || it.funds?.length || it.cash) return 'Empty it first';
    // Cross-save items get fresh identities. Gifts do not count as raid finds.
    const gift = structuredClone(it);
    for (const part of [gift, gift.magazine, ...Object.values(gift.mods || {})]) {
      if (part) { part.uid = newUid(); part.fir = false; }
    }
    sender.stash = structuredClone(p.stash);
    if (!takeItem({stash:sender.stash}, it.uid, true)) return 'Empty it first';
    message += ' sent ' + itemDef(it.id).name + (it.n > 1 ? ' × ' + it.n : '');
    sender.insured = p.insured.filter(uid => uid !== it.uid);
    recipient.returns = [...to.returns, {at:0,from,items:[gift]}];
  }
  recipient.mail = [...to.mail, message + (note ? ' — ' + note : '')];
  try {
    if (m.uid) saveProfile(sender);
    saveProfile(recipient);
  } catch {
    // Restore both original saves if either local write failed.
    try { if (m.uid) saveProfile(p); } catch {}
    try { saveProfile(to); } catch {}
    return 'Could not save this delivery';
  }
  Object.assign(p,sender);
  Object.assign(to,recipient);
  if (m.uid) { conn.flushSave?.(); push(conn); }
  other.flushSave?.();
  push(other);
  squads.changed(p.id);
  return null;
}

export function ask(conn, m) {
  const p = conn.profile;
  const answer = (err, data) => conn.send({ t: S2C.ANSWER, i: m.i, err: err || undefined, data });
  if (!p || typeof m.op !== 'string') return answer('Not signed in');

  if (p.ride && !conn.raid) return answer('In transit · Reconnect to the next stop');
  if (m.op === 'campWalk') return answer(null,squads.campWalk(conn,m));
  if (m.op === 'here') {
    const me = conn.raid?.players.get(conn.id);
    record.here(p, me && !me.over ? (conn.raid.world.tick - me.startTick) / SIM.HZ : 0);
    return answer(null);
  }
  // How smoothly the raid that just ended ran on their machine. Allowed until they are back at the menu, and after.
  if (m.op === 'ran') { record.ran(p, m.ran); return answer(null); }
  if(m.op==='prepareKit'){
    const raid=conn.raid,gate=raid?.assembly;
    if(raid&&!gate||!raid&&m.id!=null)return answer('Planning has ended');
    if(squads.updating(p.id))return answer('Squad update in progress');
    const blocked=gate?.canPrepare(conn,m.id);
    if(blocked)return answer(blocked);
    const {err,data,applied}=prepare(conn,m,OPS);
    if(applied){
      if(gate){
        const player=raid.players.get(conn.id);
        care.settle(p);
        syncPreparation(raid,player,p,perksOf(p));
      }
      saveProfile(p);
      conn.flushSave?.();
      push(conn);
      squads.changed(p.id);
      gate?.announce();
    }
    return answer(err,data);
  }
  if (conn.raid?.assembly) {
    if (['loaded','planReady','planStart','planRoute','sketch'].includes(m.op)) return answer(conn.raid.assembly.request(conn,m));
    if (m.op==='cancelLoad' || m.op==='leave') {
      conn.raid.assembly.cancel('Deployment cancelled. Back to the lobby.');
      return answer(null);
    }
    return answer('Still loading');
  }
  if (m.op === 'recoverLobby' && conn.localOwner && !conn.raid) return answer(squads.restoreLobby(p,m));
  if (m.op === 'squad') return answer(squads.squadAsk(p, m));
  if (squads.updating(p.id)) return answer('Squad update in progress');
  if (m.op === 'deploy') { conn.drill=null; return answer(deploy(conn, m)); }
  if (m.op === 'leave') { abandon(conn); return answer(null); }
  if(m.op==='squadTrade'){
    const other=squads.teammate(p.id,m.code,m.seat);
    if(!other?.profile||conn.raid||other.raid||raidWith(p.id)||raidWith(other.profile.id))return answer('Trade with a connected squadmate in the lobby');
    const err=squads.trade(conn,other,m);
    if(!err){
      push(conn);push(other);
      if(m.do==='offer')other.send({t:S2C.NOTE,text:p.name+' offered a raid find · Team → Supply desk',soft:true});
    }
    return answer(err);
  }
  if (m.op === 'teamMail') return answer(teamMail(conn, m));
  if (conn.raid) return answer(raidAsk(conn.raid, conn, m));
  if(m.op==='workoutStart'){
    const started=Date.now(), err=workoutError(p,m.id,started);
    if(err)return answer(err);
    const seed=Math.floor(Math.random()*13);
    conn.gymSet={id:m.id,profile:p.id,started,seed};
    return answer(null,{seed});
  }
  if(m.op==='workout'){
    const set=conn.gymSet;
    conn.gymSet=null;
    if(!set||set.profile!==p.id||!validSet(set,m,Date.now()))return answer('Complete a fresh set at the gym');
  }
  if (m.op==='rangeStart' || m.op==='rangeInputs') {
    // A full profile push rebuilds the lodge and interrupts both shooters.
    const line=m.op==='rangeInputs' && conn.drill?.line;
    let changed=false;
    const err=rangeRequest(conn,m,()=>{
      changed=true;
      if(line)line.dirty=true;
      else{saveProfile(p);conn.flushSave?.();push(conn);}
    });
    // Automatic bursts can earn credit several times a second. Checkpoint
    // during fire and always flush outstanding gains on the final batch.
    if(line?.dirty && !err && (m.end || Date.now()>=(line.saveAt||0))){
      saveProfile(p);conn.flushSave?.();
      line.dirty=false;line.saveAt=Date.now()+1500;
    }
    return answer(err,line && changed ? p.skills : undefined);
  }
  if (Object.hasOwn(VIEWS, m.op)) {
    const before = p.mail.length + p.returns.length, data = VIEWS[m.op](p, m);
    if (p.mail.length + p.returns.length !== before) push(conn);
    return answer(null, data);
  }
  if (!Object.hasOwn(OPS, m.op)) return answer('Unknown request');

  let err, objective = false;
  try { err = protect(p,m,draft=>OPS[m.op](draft,m,()=>{objective=true;})); } catch (e) { console.error(`[ask] ${m.op}`, e); err = 'That did not work'; }
  if (!err) {
    rememberItems(p,everyItem(p));
    saveProfile(p);
    if (Object.hasOwn(actions,m.op)||['turnInAll','saveKit','applyKit','workout','soak','gameRecord','sort','dump','haul'].includes(m.op)) conn.flushSave?.();
    if (m.op === 'fleaBuy' || m.op === 'fleaList') { conn.flushSave?.(); boardChanged(conn); }
    push(conn, objective);
    squads.changed(p.id);
  }
  answer(err);
}

/** Why they cannot go there, or null. */
function cannot(p, map, scav = false) {
  const def = mapDef(map);
  const access = routeAccess(p, def)[scav ? 'scav' : 'contractor'];
  if (!access.open) return lockReason(def, access);
  if (scav && Date.now() < p.scav.at) return 'Nobody will lend you a coat yet';
  return !scav && !p.inv.equip.primary && !p.inv.equip.secondary && !p.inv.equip.sidearm ? 'Take a weapon. Any weapon' : null;
}
squads.useSquads({ persist:saveProfile, reach: (id) => online.get(id), load: (id) => loadProfile(id), mayGo: cannot });

function deploy(conn, m) {
  const p = conn.profile;
  if (conn.raid || p.ride) return 'Already deployed';
  if (!mapIds().includes(m.map)) return 'No such place';
  const scav = m.role === 'scav', side = scav ? 'scav' : 'contractor';
  const why = (m.squad && squads.whyNot(p.id, m.map, scav ? 'scav' : 'pmc')) || cannot(p, m.map, scav);
  if (why) return why;

  if (m.ask) return null;                       // Only asking whether you could. They load the map first, then come back.

  const hooks = { onEnd: ended, onProgress: progressed, payToll }, { raid, squad, total, reset, leaderId, crew, party = 1 } = m.squad ? squads.enter(p.id, { ...hooks, late: scav }) : { raid: openRaid(m.map, { ...hooks, late: scav && !m.shared, shared: !!m.shared, level: levelAs(p, side) }), squad: null };
  raid.payToll=payToll;
  raid.onClose=closeBodies;
  if (total || (!squad && m.countdown && !raid.players.size && !raid.world.tick))
    assemble(raid,total || 1,reset || (()=>{}),leaderId ?? p.id);
  conn.raid = raid;
  // The raid gets its own copy. The one in the profile is what you get back if the server dies.
  const inv = scav ? null : structuredClone(p.inv);
  const coat = scav ? coatOf(p) : null;
  const player = joinRaid(raid, conn, p.name, { inv, post:scav?null:postRun(p,raid.mapId), role: scav ? 'scav' : 'pmc', profileId: p.id, scavRep:p.scav.rep, level:levelAs(p,side), perks: perksOf(p, side), body: scav ? null : care.settle(p), coat: scav ? nextCoat(p) : null, grade: coat?.grade, finds: coat?.finds, squad, wear: scav ? null : wornLook(p) });
  player.raidRef = raid;
  // Wait for every human spawn before placing the reserved hires. If a
  // promised seat cannot be filled, cancel before anyone commits their kit.
  if (!raid.world.tick && !squad && !m.shared) bring(raid,player,p,1);
  if (squad && crew && raid.assembly && raid.players.size===party) {
    const team=crew.by.flatMap(({owner:id,names})=>{
      const owner=[...raid.players.values()].find(q=>q.profileId===id);
      return owner?bring(raid,owner,owner.conn.profile,party,names):[];
    });
    if(team.length!==crew.names.length || team.some((b,i)=>b.name!==crew.names[i])){
      const reason='Crew unavailable. Check the Bunk Room and deploy again.';
      raid.assembly.cancel(reason);
      return reason;
    }
  }
  // Everybody is in and nothing has moved yet: somebody they know may be out here.
  if (!scav && !m.shared && !raid.world.tick && raid.players.size === (squad ? party : 1)) {
    raid.onFell = rivalFell;
    const back = rivals.comeAgain(raid, [...raid.players.values()].filter((q) => q.role === 'pmc').map((q) => [q, loadProfile(q.profileId)]).filter(([, q]) => q));
    for (const q of back ? raid.players.values() : []) q.rivalNote = `${back.r.name} is out here${back.r.gun ? `, with ${q === back.player ? 'your' : back.player.name + "'s"} ${itemDef(back.r.gun).name}` : ''} · Bounty ${back.r.bounty.toLocaleString('en-US')} mk`;
  }
  player.evidenceNeeded = quests.evidenceNeeded(p, side);
  player.tasks = quests.fieldTasks(p, side, raid.mapId);
  for (const kinds of [...quests.eventsWanted(p, side, raid.mapId), ...(scav ? [] : missionEvents(p))]) promise(raid, kinds);
  const commit=()=>{
    returnToBody(p,player,raid);
    if(!scav) {
      player.entryWorth=carriedValue(player.inv);
      player.entryGear=Object.values(player.inv.equip).filter(Boolean).map(it=>({uid:it.uid,id:it.id,worth:valueOf(it)}));
      p.lastKit=capture(p.inv,'Previous deployment');
      player.lightRun=!p.inv.equip.body;
    }
    if (scav) p.scav.at = Date.now() + coat.wait * 60000;
    // What the Intelligence Office was asked to look for. Most of the money is back at once if it is not out there.
    const orders=scav?[]:p.logistics.trace||[];
    if(orders.length){
      const found=lookFor(raid,player,orders.map(t=>t.id),p.stations.intel);
      for(const [i,t] of orders.entries())if(!found[i])p.money+=Math.round(t.paid*TRACE.BACK);
      p.logistics.trace=[];
    }
    p.stats.raids++; p.sides[side].raids++;
    saveProfile(p);
    record.began(p, player, { map: m.map, touch: m.touch });
  };
  if (raid.assembly) player.commitEntry=commit;
  else commit();
  if (squad) squads.changed(p.id);
  return null;
}

/** Back to the menu. Doing it while alive is leaving your body behind. */
function abandon(conn) {
  const raid = conn.raid;
  if (!raid) return;
  const me = raid.players.get(conn.id);
  if (me && !me.over && me.actor.alive) { me.gaveUp = true; me.actor.health.alive = false; me.actor.health.causeOfDeath = 'thorax'; me.actor.alive = false; return; }
  leaveRaid(raid, conn);
  conn.raid = null;
  push(conn); squads.changed(conn.profile?.id);
}

function progressed(player, what, info) {
  const p = loadProfile(player.profileId);
  let objective = false;
  if (p && quests.progress(p, what, info, player.pendingVisits, player.role === 'scav' ? 'scav' : 'contractor', () => { objective = true; })) {
    // The counts go along, or the list on the map would show what is already done until they are home.
    const jobs = whose(p, player.role === 'scav' ? 'scav' : 'contractor').quests;
    const report = what === 'visit' && info.map === 'checkpoint' && info.zone === 'warehouse' &&
      player.pendingVisits.some(([id]) => id === 'm4');
    const text = report ? 'Warehouse reached · Searches '+jobs.m4.g[1]+'/5 · Extract alive' :
      what === 'visit' ? 'Been there. Now get out alive' : what === 'plant' ? 'It is in there. Now get out alive' : what === 'event' ? 'You were there. Now get out alive' : 'Task updated';
    player.conn.send({ t: S2C.NOTE, text, objective, soft: true, reached: player.pendingVisits, jobs: Object.fromEntries(Object.entries(jobs).filter(([, st]) => st.s === 'active').map(([id, st]) => [id, st.g])) });
  }
}

const TRAINING = { endurance: (s) => s.seconds, medic: (s) => s.healed, scavenge: (s) => s.opened };

// A failed extraction keeps the contents, including nested keys and currency,
// but they no longer qualify for hand-ins, construction or flea listings.
function loseRaidStatus(it) {
  if (!it) return;
  it.fir = false;
  for (const key of it.keys || []) loseRaidStatus(key);
  for (const e of it.funds || []) loseRaidStatus(e.item);
  for (const e of it.pack?.items || []) loseRaidStatus(e.item);
  for (const mod of Object.values(it.mods || {})) loseRaidStatus(mod);
  if (it.magazine) loseRaidStatus(it.magazine);
}

/** The worker already clocks every active raid, including private ones with no
 * host character in them. Keep the squad in one instance independently of who
 * hosted, and let people left behind play out the first clock. */
function resume(conn,p) {
  const t = p.ride;
  const level = levelAs(p,'contractor');
  const raid = nextRaid(t,{onEnd:ended,onProgress:progressed},level);
  raid.payToll=payToll;
  raid.onClose=closeBodies;
  const arrival = landing(raid,t.kind);
  conn.raid = raid;
  const player = joinRaid(raid,conn,p.name,{
    arrival, pendingVisits:structuredClone(t.visits), inv:structuredClone(p.inv),
    role:'pmc', profileId:p.id, level, perks:perksOf(p), wear:wornLook(p),
    post:postRun(p,raid.mapId), squad:t.count>1 ? t.group : null
  });
  player.raidRef = raid;
  player.journey = leg(t.id,t.stops);
  player.entryWorth = carriedValue(player.inv);
  player.entryGear = Object.values(player.inv.equip).filter(Boolean).map(it=>({uid:it.uid,id:it.id,worth:valueOf(it)}));
  player.lightRun = !player.inv.equip.body;
  player.evidenceNeeded = quests.evidenceNeeded(p,'contractor');
  player.tasks = quests.fieldTasks(p,'contractor',raid.mapId);
  for (const kinds of [...quests.eventsWanted(p,'contractor',raid.mapId),...missionEvents(p)]) promise(raid,kinds);
  restoreParty(raid,player,t);
  returnToBody(p,player,raid);
  raid.onFell = rivalFell;
  if (!t.counted) {
    p.stats.raids++;
    p.sides.contractor.raids++;
    t.counted=true;
    saveProfile(p);
  }
  record.began(p,player,{map:t.map});
  saveProfile(p);
  conn.flushSave?.();
  if (online.get(p.id)!==conn) player.awayAt=raid.world.tick || 1;
  else conn.send({t:S2C.NOTE,soft:true,text:`Journey ${t.id} · Leg ${player.journey.leg} · +${player.journey.bonus}% XP`});
}

// XP and the raid log are per stop. Cash, jobs requiring extraction and the
// inventory stay on the passenger until the final ride home.
function transfer(p,player,r) {
  const conn=player.conn;
  checkpoint(p,player,r);
  const gains=player.gains || {};
  for (const [k,f] of Object.entries(TRAINING)) gains[k]=f({...r.stats,seconds:r.seconds});
  credit(p.skills,gains);
  p.xp+=r.stats.xp;
  for (const s of [p.stats,p.sides.contractor]) tally(s,r.how,r.stats.kills.length,r.stats.looted);
  comeBack(p,player,r);
  saveProfile(p);
  record.ended(p,player,r);
  closeBodies(player.raidRef);
  conn.flushSave?.();
  // The old raid may still send sounds or updates while the new one opens.
  // Leave the score line for squad history, but detach the transport.
  player.conn={id:conn.id,send(){},close(){}};
  player.awayAt=player.raidRef.world.tick || 1;
  conn.raid=null;
  if (conn.profile===p) push(conn);
  resume(conn,p);
}

function settleJourney(p,r,held) {
  for (const proof of held) {
    const prior={role:'pmc',map:proof.map,seconds:proof.seconds,stats:{...proof.stats,xp:0},
      detail:{via:proof.via},how:r.how};
    const passenger={role:'pmc',transferTeam:proof.team,lightRun:proof.lightRun,inv:{equip:{}},
      contributed:proof.contributed,teamHaul:proof.teamHaul,courier:{stage:proof.stage},
      bossCredit:new Set(proof.bossCredit),guardCredit:proof.guardCredit,
      rescued:proof.rescued?[{outcome:'extracted'}]:[]};
    settleContracts(p,passenger,prior);
    recordRun(p,prior);
    r.stats.xp+=prior.stats.xp;
    r.bounties.push(...prior.bounties);
  }
}

/** A raid is over for one person. Work out what they keep and tell them the whole story. */
function ended(player, r) {
  const p = loadProfile(player.profileId);
  if (!p) return;
  // For their eyes, once. Not for the save.
  const story = r.detail.story || null; delete r.detail.story;
  let haulIds, objective = false;
  const out = r.how === 'extracted';
  if (player.journey) {
    r.journey=player.journey;
    r.stats.xp+=Math.round(r.stats.xp*player.journey.bonus/100);
  }
  if (canContinue(p,player,r)) return transfer(p,player,r);
  const held=p.ride?.held || [];
  delete p.ride;
  const scav = player.role === 'scav';
  const side = scav ? 'scav' : 'contractor', who = whose(p, side), before = levelOf(who.xp), rep = p.scav.rep;

  // Notes are only notes out there. Dead, that leaves what was in the secure container.
  r.detail.banked = takeCash(out ? [player.inv.pockets, player.inv.bag, player.inv.secure] : scav ? [] : [player.inv.secure]);
  p.money += r.detail.banked;
  const fee=out&&!scav?Math.min(p.money,r.detail.fee||0):0;
  if (out) {
    takeTrophies(p,player);
    if (r.detail.stop) p.money += r.detail.stop.money;
    for (const k of ['primary', 'secondary', 'sidearm']) if (player.inv.equip[k]) cameHome(player.inv.equip[k]);
    if (scav) {
      // Borrowed clothes come home with you. It all waits until they have said what to keep.
      const haul=[...everyItem({inv:player.inv})].map(({pack,...it})=>it);
      haulIds=haul.map(it=>it.uid);
      p.haul.push(...haul); r.detail.haul = p.haul.length;
      if (r.detail.job?.done) { p.money += r.detail.job.money; p.scav.rep += r.detail.job.rep; }
    } else {
      p.inv = player.inv;
      // What they had on them is banked above, so the way out is paid from that first and then from the account.
      if(r.detail.fee>0 && p.money>=r.detail.fee) p.scav.rep++;
      p.money = Math.max(0, p.money - (r.detail.fee || 0));
    }
    // Places you reached count now that you are back, for whichever side you went as.
    const onGoal = () => { objective = true; };
    quests.settleHeld(p, player.pendingVisits, onGoal);
    for (const prior of held) {
      quests.progress(p,'extract',{map:prior.map,via:prior.via},[],side,onGoal);
      quests.progress(p,'leave',{map:prior.map,shots:prior.stats.shots,seconds:prior.seconds,worth:prior.stats.looted},[],side,onGoal);
    }
    quests.progress(p, 'extract', { map: r.map, via: r.detail.via }, [], side, onGoal);
    quests.progress(p, 'leave', { map: r.map, shots: r.stats.shots, seconds: r.seconds, worth: r.stats.looted }, [], side, onGoal);
  } else {
    if (!scav) {
      const secure = player.inv.secure;
      for (const e of secure.items) loseRaidStatus(e.item);
      // Use the same inventory scope as the quote. An insured spare gun
      // in a bag is a separate claim. Secure items never leave the owner.
      const left = [...everyItem({ inv: { ...player.inv, secure: null } })];
      p.inv = makeInventory(); fitPockets(p);
      p.inv.secure = secure;
      // Written down at once, so nothing that happens to the server in the next minute and a half can
      // lose it. Where other people might get to the body first, what they took is crossed off later.
      const ids = eco.claim(p, left, Date.now() + PICKED_OVER);
      if ((player.raidRef.open || player.raidRef.party) && ids.length) setTimeout(crossOff, PICKED_OVER, p.id, ids, player.raidRef, r.corpseId);
      r.detail.insured = ids.length;
      const foe = rivals.gotAway(p, player, player.killerId, left, ids); if (foe) { player.raidRef.onFell ||= rivalFell; r.detail.rival = foe; }
      rememberBody(p,player,r,ids);
    }
  }
  if (!scav) {
    // Only deployed items can be lost. Compare stable IDs so a slot change
    // or a trip through the stash never charges the owner a second time.
    const kept = new Set([...everyItem({ inv: p.inv })].map(it => it.uid));
    p.insured = p.insured.filter(uid => !player.own.uids.has(uid) || kept.has(uid));
    p.body = broughtHome(player.actor, Date.now());
  }
  // Value retained items after banking loose cash, before rewards. Borrowed
  // equipment costs nothing to deploy. Never send inventory instances or IDs.
  const retained=scav?(out?player.inv:null):p.inv;
  const keptIds=new Set(retained?[...everyItem({inv:retained})].map(it=>it.uid):[]);
  const ledger={start:player.entryWorth||0,kept:retained?carriedValue(retained):0,
    cash:r.detail.banked,fee,ammo:player.ammoSpent||0,
    lost:(player.entryGear||[]).filter(it=>!keptIds.has(it.uid)).map(({id,worth})=>({id,worth}))};
  settleContracts(p,player,r);
  r.role=player.role;
  recordRun(p,r);
  if (held.length) settleJourney(p,r,held);
  if(r.bounties?.length)objective=true;
  who.xp += r.stats.xp;
  for (const s of [p.stats, p.sides[side]]) tally(s, r.how, r.stats.kills.length, r.stats.looted);
  if (scav) {
    // Coming home is what they think well of you for. Killing one of them is what they do not.
    const own=player.betrayals||0;
    p.scav.rep = Math.max(-6, p.scav.rep + (out ? SCAVENGER.OUT : 0) - own * SCAVENGER.BETRAYED);
  } else {
    const gains=player.gains || {};
    for (const [k, f] of Object.entries(TRAINING)) gains[k]=f({ ...r.stats, seconds:r.seconds });
    credit(p.skills,gains);
    r.training=gains;
  }

  // Your gun, and somebody else has it by now.
  const had = rivals.carried(player.raidRef, loadProfile); if (had && had !== p) saveProfile(had);
  const went=comeBack(p,player,r);
  if(went.length)r.detail.crew=went.map(q=>({...q,...(q.home?{}:{out:who.crew.find(w=>w.name===q.name)?.out||0})}));
  p.last = { ...r, role: player.role, at: Date.now(), levelUp: levelOf(who.xp) > before ? levelOf(who.xp) : 0, rep: p.scav.rep - rep };
  saveProfile(p);
  closeBodies(player.raidRef);
  try {
    record.ended(p, player, r);
    // Whoever got out before this one has them down as still in there.
    for (const q of player.raidRef.players.values()) if (q !== player && q.over && q.squad && q.squad === player.squad && q.recordAt && q.conn.profile && record.together(q.conn.profile, q)) q.conn.flushSave?.();
  } catch (e) { console.error('[record]', e); }
  // Send the guest their updated save before they can leave the results screen.
  player.conn.flushSave?.();
  player.conn.send({ t: S2C.RESULT, ledger, recordAt: player.recordAt, objective, r: story ? { ...p.last, story } : p.last, haulIds, next: closest(p, side, board(p), r.map) });
}

/** A rival is dead, whoever did it. The ones they had killed hear of it, in the raid or in the mail. */
function rivalFell(raid, a, killerId) {
  for (const { profileId, paid, text } of rivals.fell(raid, a, killerId, loadProfile)) {
    const p = loadProfile(profileId), conn = online.get(profileId), there = [...raid.players.values()].find((q) => q.profileId === profileId && !q.over);
    if (there) { there.conn.send({ t: S2C.NOTE, text }); if (paid) there.stats.bounty = (there.stats.bounty || 0) + paid; } else p.mail.push(text.replaceAll(' · ', '. ') + '.');
    saveProfile(p); if (conn && !conn.raid) push(conn);
  }
}

/** Take off the delivery whatever is no longer on the body: somebody else is wearing it. */
export function crossOff(id, insuredIds, raid, corpseId) {
  const p = loadProfile(id), body = raid.ground.get(corpseId);
  if (!p || !body) return;
  const there = new Set([...everyItem({ loot: body.grid })].map((it) => it.uid));
  for (const r of p.returns) r.items = r.items.filter((it) => !insuredIds.includes(it.uid) || there.has(it.uid));
  p.returns = p.returns.filter((r) => r.items.length);
  saveProfile(p);
  const conn = online.get(id);
  if (conn && !conn.raid) push(conn);
}

export function saveAll() { for (const c of online.values()) if (c.profile) saveProfile(c.profile); eco.saveMarket(); }

