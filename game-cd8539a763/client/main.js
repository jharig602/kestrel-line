import { bodyLabel } from './kinds.js';
import {rangeSky} from './rangeWeather.js';
import { railDesk } from './ui/railDesk.js';
import { tollDesk } from './ui/tollDesk.js';
import { directMove } from './menuAudio.js';
import { readTracks, ageTracks } from './tracks.js';
import { reloadInput } from './reloadInput.js';
import { faults, watchFaults } from './faults.js';
import { fieldRoute } from './ui/fieldRoute.js';
import { fromHere } from './ui/routePicker.js';
import {startLog,fieldLog} from './ui/missionIndex.js';
import { pointerAim, bearingPitch } from './bodyAim.js';
import { reserveAt } from '../shared/items/lineSupply.js';
import { rollingForecast } from './accumulation.js';
import { questOrders, activityOrders, continueOrder, progressNote } from './ui/raidOrders.js';
import { postTasks } from './ui/planner.js';
import { raidMap, doorSeconds, syncControls, handleAt, overlaps } from '../shared/world/controls.js';
import {sectorFor,inSector} from '../shared/world/sector.js';
import { containerStyles } from './render/containerStyles.js';
import { workMenu } from './ui/fieldWork.js';
import { aimFromShoulder } from '../shared/sim/actor.js';
import { actionPose, reloadPose } from '../shared/sim/gestures.js';
import { activeSlot, clearStartingSide } from './careers.js';
import { shareCount } from '../shared/items/aid.js';
import { personalSites } from './render/personalSites.js';
import { courierTask } from './ui/courier.js';
import { waybill } from './ui/waybill.js';
import { guide } from './ui/exfil.js';
import { exitState } from '../shared/world/exfils.js';
import { daylight, raidMinute, minuteAt, footSurface } from '../shared/world/day.js';
/**
 * Client boot, the state machine (menu, raid, result) and the two clocks.
 *
 *   The COMMAND clock is fixed at SIM.HZ and runs on setInterval. The server consumes exactly
 *   one command per tick, so a client producing them at monitor rate would starve or flood it.
 *
 *   The RENDER clock is requestAnimationFrame. It draws whatever the sim currently believes
 *   and never advances anything.
 *
 * The command clock is NOT on requestAnimationFrame because rAF stops when the tab is not
 * composited. A client that went silent on alt-tab would leave you sprinting in a straight
 * line: the server repeats the last command it heard. So commands keep flowing, and going
 * hidden releases the keys instead.
 */

import { SIM, NET, ACTION, SOUND, SQUAD } from '../shared/tuning.js';
import { angleDelta } from '../shared/core/mathx.js';
import { loadMap, mapDef, stairNear } from '../shared/world/maps/index.js';
import { handleOf } from '../shared/world/furniture.js';
import { surfaceAt, zoneAt } from '../shared/world/floors.js';
import { canTouch } from '../shared/sim/vision.js';
import { tension, bpmOf } from '../shared/sim/strain.js';
import { BTN } from '../shared/sim/commands.js';
import { beamWords, hasBeam, idlePart, nextBeam, nightSight } from '../shared/sim/beams.js';
import { AMMO } from '../shared/items/ammo.js';
import { WEAPONS, playerWeapon, weapon, gunTag, modEffects } from '../shared/items/weapons.js';
import { itemDef } from '../shared/items/registry.js';
import { locate, everyItem, countCarried, cashOn, WEAPON_SLOTS } from '../shared/items/inventory.js';
import { fieldCues, workCues, gunCues, travelCues } from './actionAudio.js';
import { confirmations } from './combatCues.js';
import { S2C, EVENT } from '../shared/net/protocol.js';
import { whose } from '../shared/data/sides.js';
import { wanted } from '../shared/data/wanted.js';
import { connect } from './net.js';
import { installTouch, touchLayout } from './touch.js';
import { remotePanel } from './ui/drones.js';
import { throwControls, visibleClouds } from './ui/grenades.js';
import { throwView } from '../shared/sim/grenades.js';
import { NOISE, soundsFor } from '../shared/sim/sound.js';
import { interactionFocus,shownTarget } from './ui/interactionFocus.js';
import { makeInput, buildCommand } from './input.js';
import { watchSteamPads } from './steampad.js';
import { makeGamepad } from './gamepad.js';
import { mouseLock } from './mouseLock.js';
import { startOf } from './padPlaces.js';
import { onDeck } from './deck.js';
import { makePointer } from './padpointer.js';
import { makeLead } from './ui/lootLead.js';
import { label as keyOf } from './padmap.js';
import { strengths } from './aimAssist.js';
import { padPage } from './ui/padPage.js';
import { makePredictor, adoptSelf, holdWeapon, predictTick, applySnapshot, visibleRemote, renderTickFor, pruneRemotes } from './predict.js';
import { makePace } from './pace.js';
import { shelterRenderer } from './render/shelter.js';
import { makeView } from './render/view.js';
import { makeHud, mapSheet, figure } from './ui/hud.js';
import { practice, rangeGuns, drillInput } from '../shared/sim/practice.js';
import { mountTargets } from './render/targets.js';
import { rangeMenu } from './ui/range.js';
import { isInsured } from './ui/insurance.js';
import { raidMenu } from './ui/raidMenu.js';
import { fullButton, toggleFull } from './ui/full.js';
import { closeBench, refreshBench } from './ui/gunsmith.js';
import { archiveReport } from './ui/reportArchive.js';
import { makeMenu, resultScreen, goalLine } from './ui/menu.js';
import { nextRaid } from './ui/nextRaid.js';
import { labels, shortages } from '../shared/data/logistics.js';
import { whenOpened, setHost, isDragging, closeMenu, refreshMenu, hideTip } from './ui/inv.js';
import { h, clock } from './ui/dom.js';
import { makeFieldKit } from './ui/fieldKit.js';
import { CELL, watchCell, icon } from './ui/icons.js';
import * as sound from './audio.js';
import { operatorLook } from './operatorLook.js';
import { watchBar } from './ui/squad.js';
import { friendAhead } from './friends.js';
import { keepAwake } from './awake.js';
import { makeFriends } from './friendDesk.js';
import { readCard } from './friendLines.js';
import { hostIdentity, newInvite, inviteURL, parseInvite } from './invite.js';
import { recoverLobby, trackLobby, memberInvite, isSolo, hostSquad, isAway, visit, goHome, onHome } from './solo.js';
import { installDebug } from '../debug/dbg.js';

const canvas = document.getElementById('view');
const ui = document.getElementById('ui');
const view = makeView(canvas);
view.onFlock=sound.startledFlock;
const pred = makePredictor();
/** How smoothly this raid is running. Goes into the raid log at the end of it. */
const pace = makePace(undefined, () => ({
  people: view.people.size, shaders: view.gl.info.programs.length, pictures: view.gl.info.memory.textures, shapes: view.gl.info.memory.geometries,
  sharp: view.sharp, storey: pred.me.z, jumps: pred.stats.reconciles, off: pred.stats.lastError,
}));
/** What it is running on: the graphics chip, the size of the picture, and how much memory the page has taken. */
const machine = () => {
  const c = view.gl.getContext(), x = c.getExtension('WEBGL_debug_renderer_info');
  return { gpu: String(c.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : c.RENDERER)), w: canvas.width, h: canvas.height, cores: navigator.hardwareConcurrency || 0, mb: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576) };
};

let training = null;
const game = {
  mode: 'menu', status: 'connecting', map: null, role: 'pmc', extracts: [], total: 0,
  inv: null, reached: [], wants: () => [], hand: 'primary', kg: 0, action: null, box: null, searched: new Set(),
  bagOpen: false, showDebug: false, fps: 0, dead: false, result: null, buttons: 0,
};

// --- screens ------------------------------------------------------------------------------

const toasts = h('div.toasts');
const toast = (text, cls = '', ms = 3600) => { const n = h(`div${cls ? `.${cls}` : ''}`, {}, text); toasts.append(n); setTimeout(() => n.remove(), ms); };
const fieldKit = makeFieldKit(figure(), () => closeBag(), touchLayout);
const hud = makeHud(ui, fieldKit);
const railwayUI=railDesk(ui,game,args=>net.ask('ticket',args),sound.railSound,text=>hud.say(text));
const tollUI=tollDesk(ui,args=>net.ask('toll',args),text=>hud.say(text,'bad'));
const bag = fieldKit.el, paper = h('div'), over = h('div'), pause = h('div');
const shelter = shelterRenderer(view.gl);
const menu = makeMenu(ui, { shelter, ask: (op, a) => net.ask(op, a), note: toast, onDeploy: deploy, onMake: makeLobby, onVisit: (code, how) => visit(code, () => localStorage.getItem(SLOT), how), onRange: enterRange, onControls: () => touch?.edit(), onPad: openPads, solo: isSolo(), slot: () => SLOT });
ui.append(bag, paper, over, pause, toasts);
hud.show(false); bag.style.display = 'none';
watchCell(() => { if (game.mode === 'menu') menu.draw(); else if (game.bagOpen) drawBag(); });

watchSteamPads();                                          // before anything else listens: Steam types along with its controller
const input = makeInput(canvas, { onTap: tap, onWheel: (d) => { if (game.mode === 'raid') view.zoomTo = Math.max(0.72, Math.min(1.2, view.zoomTo + d * 0.08)); } });
const touch = installTouch(ui, input, tap, game, paper, pause);
let grenades = null;
const throws = throwControls(touch?.throwButton,game,input,pred,view,
  () => game.mode==='raid' && input.active && !game.dead && !game.result && !game.bagOpen &&
    !paper.firstChild && !pause.firstChild && !pred.awaitingFirstFix && (!touch || !touch.hidden()),
  args => {
    if (!training) return doing('throw',args);
    const err=rangeInput(['throw',args.kind,args.angle,args.distance]);
    if (err) hud.say(err,'bad'); else sound.throwRelease();
  }, msg=>hud.say(msg));
input.cancelThrow = throws.cancel;
/** How much help aiming gets, on a phone and on a controller alike. */
const HELP = 'kestrel.aimAssist', help = () => { const v = localStorage.getItem(HELP); return Object.hasOwn(strengths, v) ? v : 'Medium'; };
const covered = () => game.mode !== 'raid' || game.bagOpen || !!(paper.firstChild || pause.firstChild || over.firstChild || document.querySelector('.padpage,.loading'));
const remote = remotePanel(ui,doing,()=>covered() || game.dead || game.down || game.watching || !!training);
let devices = null;
let quiet = false;
// Going through a box with a controller: a press takes what the pointer is on, and it goes on to the next by itself.
const inBox = (uid) => game.mode === 'raid' && game.bagOpen && !!game.box && locate(bagHost.ctx(), uid)?.root === 'loot';
const pointer = makePointer({
  back: () => { if (game.mode === 'raid' && !game.result) tap('escape', true); }, close: () => { if (game.mode === 'raid' && !game.result) tap('escape', true); }, cell: () => CELL,
  take(el) { if (!el || !inBox(el._inventoryUid)) return false; if (!bagHost.queueNumber(el._inventoryUid)) { bagHost.quick(el._inventoryUid); } lead.took(el); return true; },
  start: (top, long) => (top.matches('.bagscreen') && game.box ? false : top.matches('.bagscreen') ? top.querySelector('[data-c="bag"] .item,[data-c="pockets"] .item,.item') : startOf(top, long)),
  all() { if (game.mode !== 'raid' || !game.bagOpen || !game.box) return false; takeAll(); return true; },
});
const lead = makeLead({ pointer, cell: () => CELL, queued: (uid) => bagHost.queueNumber(uid) > 0, items: () => [...bag.querySelectorAll('.finds .item')].filter((e) => inBox(e._inventoryUid)) });
whenOpened((el) => { const to = el.querySelector('.item') || el.querySelector('button'); if (gamepad.live() && to) pointer.onto(to); });
const gamepad = input.gamepad = makeGamepad({
  input, tap, game, covered, throws, facing: () => pred.me.aim, strength: () => strengths[help()],
  pointer,
  onLive: (on) => { document.documentElement.classList.toggle('padded', on); if (game.mode === 'menu') menu.draw(); else if (game.bagOpen) drawBag(); },
  // A browser plays nothing until it has been clicked or touched, and a button on a controller is neither.
  onUse: (pressed) => { used = performance.now(); if (!pressed) return; sound.wake(touchLayout); if (!quiet && navigator.userActivation?.hasBeenActive === false) { quiet = true; toast(onDeck ? 'Tap the screen once to turn the sound on' : 'Click or press a key once to turn the sound on'); } },
});
/** Out in the raid with nothing lying over it: where the pointer is hidden anyway. */
const outThere = () => game.mode === 'raid' && input.active && document.body.classList.contains('raid') && !training && !touchLayout && !gamepad.live() && !game.bagOpen && !game.dead && !game.result && !game.watching && !paper.firstChild && !pause.firstChild;
const lock = input.lock = mouseLock(canvas, { playing: outThere, escaped: () => tap('escape', true) });
function openPads() { document.querySelector('.padpage') || ui.append(padPage({ pad: gamepad, help, setHelp: (v) => { localStorage.setItem(HELP, v); touch?.setLevel(v); } })); }
// A phone only counts a finger coming UP as permission to make a sound.
for (const e of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(e, () => sound.wake(touchLayout));

/** Whatever was over everything lets go of its pictures first. */
const showOver = (...page) => { over.firstChild?.dispose?.(); over.replaceChildren(...page); };
let cameraOffline=false;
function setMode(mode) {
  railwayUI.reset();
  tollUI.reset();
  cameraOffline=false;
  reloadButton(0); trackWork(null); trackField(null); trackGun(null); travel(null);
  sound.dull(0); sound.headset(null);
  if (mode==='menu') sound.musicScene('menu');
  else if (training) sound.musicScene(null);
  canvas.style.filter='';
  game.mode = mode; grenades = null; devices = null; sound.motors(null); remote.update(null);
  input.active = mode === 'raid'; input.release();
  document.body.classList.toggle('raid', mode === 'raid');
  hud.show(mode === 'raid'); menu.show(mode === 'menu');
  closeBag(true); paper.replaceChildren(); pause.replaceChildren(); showOver();
  touch?.sync();
  if (mode === 'menu') { view.unload(); sound.ambience(0.05); if (leaving) { leaving = false; goHome(); } }
}

// --- the server ---------------------------------------------------------------------------

/** `?p=2` is a second person on the same machine, for playing against yourself. */
const SLOT = isSolo() ? activeSlot(localStorage, location.search) : `kestrel.token${new URLSearchParams(location.search).get('p') || ''}`;
let recovery = isSolo() && recoverLobby(SLOT);
let lobbyCode=null;
const recoveringUntil = recovery ? Date.now()+30000 : 0;
let startingLobby=false, identity=null;
async function makeLobby(replace=false) {
  if (startingLobby || isAway() || crew>1) return {err:'Wait for the squad to be empty'};
  startingLobby=true;
  try {
    try { identity=await hostIdentity(SLOT,replace?'replace':'create'); }
    catch {
      if(replace) return {err:'Could not save the new invite'};
      // Storage can be blocked even when this browser supports signed links.
      // A session-only key never replaces the saved invite on disk.
      try { identity={...await newInvite(),temporary:true}; }
      catch {
        identity=null;
        toast('Invite links unavailable here. Share the squad code.', 'bad');
        return await net.ask('squad',{do:'make'});
      }
    }
    if (replace && lobbyCode) {
      const r=await net.ask('squad',{do:'leave'});
      if (r.err) return r;
    }
    return await net.ask('recoverLobby',{code:identity.code,map:'checkpoint',role:'pmc'});
  } finally { startingLobby=false; }
}
/** Friends, for the game that runs in this browser. `inviteNow` is the way into the squad we are in, once others can use it. */
let pals = null, inviteNow = null, carding = false;
const wayIn = () => { if (crew >= SQUAD.MOST) return null; if (isAway()) { const u = memberInvite(isAway())?.url; return u ? parseInvite(u) : null; } return inviteNow; };
function startFriends() {
  if (pals || !isSolo() || !crypto.subtle) return;
  pals = menu.friends = makeFriends({ store: localStorage, id: localStorage.getItem(SLOT), name: () => menu.p?.name || 'Somebody',
    where: () => { const sq = menu.team; return { at: game.mode === 'raid' && !training ? 'raid' : sq ? 'squad' : 'menu', map: game.mode === 'raid' ? game.map?.id || sq?.map || null : sq?.map || null, n: sq?.members.length || 0, room: !!wayIn() }; },
    way: wayIn,
    async gather() { if (isAway()) return null; if (!menu.team) { const r = await makeLobby(); if (r?.err) return null; } for (let n = 0; n < 60 && !wayIn(); n++) await new Promise((r) => setTimeout(r, 200)); return wayIn(); },
    async go(invite) {
      if (game.mode !== 'menu' || loading) return { err: 'Finish this raid first' }; if (isAway()) return { err: 'Leave the squad you are in first' };
      return { err: await visit(invite.code, () => localStorage.getItem(SLOT), { invite }).then((err) => { if (!err) inviteNow = null; return err; }) };
    },
    say: (text, kind) => (game.mode === 'raid' ? hud.say(text, kind) : toast(text, kind, 9000)), redraw: () => menu.friendsMoved(),
    offer: (f, go) => { if (game.mode === 'menu' && !training && !loading) menu.offerJoin(f, go); } });
  setInterval(() => { pals.moved(); showCard(menu.team); }, 2000);
}
/** Whoever is in our squad can ask to be friends with a button. */
function showCard(sq) {
  // The squad says whether it has ours: it forgets when its host starts the game again, and we may have been slower than it was.
  if (!pals?.card || carding || !sq || sq.members.length < 2 || sq.members.find((m) => m.you)?.carded !== false) return;
  carding = true; net.ask('squad', { do: 'card', card: pals.card }).finally(() => { setTimeout(() => { carding = false; }, 3000); });
}
function readInvite() {
  if (isSolo() && location.hash.startsWith('#friend=')) {
    const card = readCard(location.href, location.href); history.replaceState(history.state, '', location.pathname + location.search);
    if (!card || !pals) toast('That friend link does not work. Ask for a new one.', 'bad'); else menu.offerFriend(card); return;
  }
  if(!isSolo() || !location.hash.startsWith('#squad='))return;
  const invite=parseInvite(location.href);
  history.replaceState(history.state,'',location.pathname+location.search);
  if(!invite) return toast('Invalid squad link. Ask for a fresh invite.', 'bad');
  if(game.mode!=='menu' || lobbyCode || recovery || isAway() || loading)
    return toast('Leave your current squad or raid before joining another.', 'bad');
  menu.offerInvite(invite);
}
window.addEventListener('hashchange',()=>{ if(menu.p) readInvite(); });
async function advertise(code,attempt=0) {
  if (code!==lobbyCode) inviteNow=null;
  lobbyCode=code;
  if(code && identity?.code!==code) {
    try { identity=await hostIdentity(SLOT); } catch { identity=null; }
    if(lobbyCode!==code)return;
    if (identity?.code!==code && crypto.subtle) {
      try {
        const temporary=await newInvite();
        if(lobbyCode!==code)return;
        identity={...temporary,code,temporary:true};
      } catch { /* Code sharing still works without Web Crypto. */ }
    }
  }
  const host=identity?.code===code ? identity : null;
  hostSquad(code, s => {
    if (s==='taken' || s==='failed') {
      if (code && code===recovery?.code && Date.now()<recoveringUntil)
        return setTimeout(()=>{ if(lobbyCode===code) advertise(code); },1500);
      if(s==='taken' && host && attempt<5) {
        setTimeout(()=>{if(lobbyCode===code)advertise(code,attempt+1);},1500);
        return;
      }
      if(s==='taken' && !host) { net.ask('squad',{do:'make'}); return; }
    }
    if(s==='live') recovery=null;
    inviteNow = host && code && s==='live' ? { code:host.code, key:host.key } : null;
    menu.live(s,host && s==='live' ? inviteURL(host) : null);
  },{...door,identity:host,proofs:recovery?.proofs});
}
let returning = 0, fresh = true, leaving = false, crew = 0;
/** What our own squad needs of us when somebody comes to the door. */
const door = {
  full: () => crew >= SQUAD.MOST,
  trouble: (text) => (game.mode === 'raid' ? hud.say(text, 'bad') : toast(text, 'bad', 25000)),
};
onHome((why) => { menu.squad(null); leaving = false; if (game.mode === 'raid' && !training) setMode('menu'); if (why) toast(why, 'bad'); });

const net = connect({
  hello: () => ({ token: localStorage.getItem(SLOT) || '', name: '' }),
  onStatus: (s) => {
    game.status = s; if (s === 'connected') fresh = true;
    if (s==='reconnecting') loading?.finish('Disconnected during deployment');
    if (!training && s === 'reconnecting' && game.mode === 'raid') hud.say('Connection lost. Your body is still out there...', 'bad');
    // Without a server there is no game behind this, so say it where it cannot be missed.
    const boot = document.getElementById('boot'), why = { 'open in another tab': 'Already open in another tab. Close that one and this one carries on.', 'failed to start': 'Part of the game did not load. Reload the page to try again.' }[s];
    if (why) boot.querySelector('p').textContent = why;
    if (why || s === 'connected') boot.classList.toggle('gone', !why);
    if (s === 'cannot save') toast('This browser is not letting the game save', 'bad');
    if (s === 'opened in another window') toast('This profile is open in another window', 'bad');
  },
  on: pace.timed({
    [S2C.PROFILE]: (m) => {
      if (m.objective) sound.objective();
      localStorage.setItem(SLOT, m.p.token);
      if (fresh && isSolo() && !isAway()) clearStartingSide(localStorage, SLOT);
      if (recovery && fresh && !isAway() && !lobbyCode) {
        const {code,map,role}=recovery;
        net.ask('recoverLobby',{code,map,role}).then(r=>{if(r.err) toast(r.err,'bad');});
      }
      if (isAway() && fresh) net.ask('squad', { do: 'join', code: isAway() }).then((r) => { if (r.err) goHome(r.err); });
      fresh = false;
      menu.profile(m.p, m.now);
      startFriends();
      readInvite();
      // Reconnected, but the raid did not follow: the server restarted, or it ended without us.
      if (!training && game.mode === 'raid' && !game.result && pred.serverTickAt < performance.now() - 1000) {
        clearTimeout(returning); returning = setTimeout(() => { setMode('menu'); toast('That raid is over', 'bad'); }, 800);
      }
    },
    [S2C.FLEA_CHANGED]: () => menu.refreshFlea(),
    [S2C.SQUAD]: (m) => {
      const sq = m.code ? m : null; if (sq && sq.members.length > crew && !sq.members.at(-1).you) toast(`${sq.members.at(-1).name} is in your squad`, 'good', 6000); crew = sq?.members.length || 0; menu.squad(sq);
      showCard(sq);
      if (isSolo()) {
        if (!isAway()) advertise(sq?.code || null);
        trackLobby(sq,SLOT,toast,
          ()=>game.mode==='menu' && !training && !loading && !document.querySelector('.arcade-box,.letter'),
          (n,build)=>net.ask('squad',{do:'updateCheck',n,build}));
      }
      // Out of their squad is out of their game, once the raid is over.
      if (!sq && isAway()) { if (game.mode === 'menu') goHome(); else leaving = true; }
      // The leader has said go. Once for each time they do.
      if (sq?.going && sq.going.n !== went && training) leavePractice();
      if (sq?.going && sq.going.n !== went && game.mode === 'menu' && !training) { menu.closeGame(); went = sq.going.n; deploy({ map: sq.going.map, role: sq.going.role || 'pmc', squad: true }); }
      if (!sq) went = 0;
      keepAwake('squad', !!sq);
    },
    [S2C.STAGE]: prepareRaid,
    [S2C.WELCOME]: (m) => {
      clearTimeout(returning);
      loading?.page?.zero();
      enterRaid(m);
      loading?.finish();
    },
    [S2C.SNAPSHOT]: onSnapshot,
    [S2C.MARK]: (m) => { if (game.mode !== 'raid') return; game.marks = [...game.marks.filter((k) => k.n !== m.n), { ...m, at: performance.now() }]; sound.ui(m.foe ? 'bad' : 'move'); },
    [S2C.WATCH]: watching,
    [S2C.KIT]: (m) => {
      game.inv = m.inv; game.hand = m.hand; game.kg = m.kg; game.wants = menu.p ? wanted(menu.p, m.inv) : () => []; game.needs=menu.p?shortages(menu.p,m.inv):[];
      if(game.mode==='raid'&&!training) refreshOrders();
      holdWeapon(pred, m.inv.equip[m.hand] || null, m.inv.equip[m.hand]?.cooldown || 0);
      const e = m.inv.equip, w = e[m.hand];
      if (!game.watching) view.setLook(operatorLook(pred.youId, game.role, menu.p, e, w));
      if (game.bagOpen) drawBag();
    },
    [S2C.CONTROLS]: (m) => { if (game.mode==='raid' && game.map?.fixtures) syncControls(game.map,m.controls,m.outage); },
    [S2C.GROUND]: (m) => view.ground(m.add, m.gone),
    [S2C.LOOKS]: (m) => m.l.forEach(view.setLook),
    [S2C.OPENED]: (m) => {
      if (m.id === null) { game.box = null; if (game.bagOpen) drawBag(); return; }
      const style = game.map && containerStyles(game.map).get(m.id);
      const site=game.map && personalSites(game.map).get(m.id);
      if(m.bodyKind) m.name=bodyLabel(m);
      else if(site){
        m.name=site.name;
        m.fixture=true;
        const piece=view.level?.personal?.get(m.id);
        if(piece && m.claimed)piece.visible=false;
      }else if (style) m.name = style.name;
      m.at = performance.now(); if (game.box?.id !== m.id) lead.opened(); game.box = m; if (!m.search) game.searched.add(m.id);
      if (!game.bagOpen) openBag(); else drawBag();
    },
    [S2C.NOTE]: (m) => {
      if(m.toll!==undefined){tollUI.note(m.toll);return;}
      if(m.returnBodyArea){game.returnBodyArea=m.returnBodyArea;if(paper.firstChild)openChart();}
      if(m.lair!==undefined){sound.lair(m.lair,m.close);return;}
      if(m.service){railwayUI.note(m.service,pred.me);return;}
      if(m.tracks){readTracks(game.tracks||=[],m,performance.now());return;}
      if(m.stay){game.stay=m.stay;if(game.mode==='raid')refreshOrders();return;}
      if(m.squallEnd)game.squallEnd=m.squallEnd;
      if(m.incident?.kind==='blizzard')game.squallEnd=m.incident.until;
      if(m.rally){
        if(m.objectives&&game.mode==='raid'&&game.fieldRoute){
          const key=JSON.stringify(m.objectives);
          if(key!==game.crewKey){
            game.crewKey=key;game.fieldRoute.crew(m.objectives);refreshOrders();
          }
        }
        const changed=m.rally.length!==game.rally?.length||m.rally.some((r,i)=>r.id!==game.rally[i].id||r.supply?.number!==game.rally[i].supply?.number);
        game.rally=m.rally;
        if(changed&&game.bagOpen&&!game.dead)drawBag();
        return;
      }
      if(m.courier)game.courier=m.courier;
      if(m.incident!==undefined){
        const prior=game.incident;
        if(prior?.exit===game.pin && game.pin && m.incident?.exit!==game.pin && !game.extracts.some(e=>e.id===game.pin))trackDestination(null);
        game.incident=m.incident;
        if(prior?.kind==='hold'&&m.incident?.kind==='hold'){
          if(m.incident.text.includes('secured'))sound.objective();
          refreshOrders();
          return;
        }
      }
      if(m.objective)sound.objective();
      const changed=new Set();
      if(m.jobs&&menu.p){
        const mine=whose(menu.p,game.role==='scav'?'scav':'contractor').quests;
        for(const [id,g] of Object.entries(m.jobs))if(mine[id]){
          if(g.some((n,i)=>n!==mine[id].g[i]))changed.add('quest/'+id);
          mine[id].g=g;
        }
        for(const [id,i] of m.reached||[])if(!game.reached.some(([a,b])=>a===id&&b===i))changed.add('quest/'+id);
        game.reached=m.reached||[];
      }
      if(m.post)game.post=m.post;
      if(m.supply)game.restocked=m.supply;
      let text=m.text;
      if(game.mode==='raid'&&(m.jobs||m.post||m.courier||m.supply||m.incident!==undefined)){
        const rows=refreshOrders();
        if(m.jobs)text=progressNote(rows,changed)||text;
        else if(text)text=(m.post||m.courier||m.supply?'Activity · ':'Event · ')+text;
      }
      if(m.kill)hud.kill(m.kill);
      else if(text&&game.mode==='raid')hud.say(text,m.jobs?'job-active':m.post||m.courier||m.supply?'activity-update':
        m.incident!==undefined?'event-update':m.objective?'job-met':m.soft?'':'bad');
      else if(text)toast(text);
    },
    act: (m) => {
      if(m.a?.kind==='relay' && game.action?.kind!=='relay')sound.ui('dispatch');
      if (m.a?.kind==='switch' && pred.me.weapon) pred.me.weapon.reloading=0;
      if (m.a?.kind==='switch' || game.action?.kind==='switch') pred.me.busy=!!m.a;
      if(m.a?.kind==='craft')recipesOpen=false;
      game.action = m.a ? { ...m.a, until: performance.now() + m.a.left * 1000 } : null;
      if (!m.a) trackWork(null);
      touch?.near(shownTarget(nearest,game.buttons&BTN.ADS)); if (game.bagOpen) drawBag();
    },
    [S2C.RESULT]: (m) => {
      if (m.objective) sound.objective();
      sound.ambience(.05);
      sound.musicScene(m.r.how);
      const ran = pace.stop(machine()); if (ran) net.ask('ran', { ran });
      const fieldChanges=fieldLog(game.journalStart,menu.p,game.reached,m.r);
      if(m.ledger)m.r.ledger=m.ledger;
      void archiveReport(menu.p?.token,m.recordAt,m.r,fieldChanges,goalLine);
      game.result = m.r; game.dead = m.r.how !== 'extracted';
      railwayUI.reset(); tollUI.reset(); input.active = false; input.release(); closeBag(true); pause.replaceChildren(); paper.replaceChildren(); touch?.sync();
      setTimeout(() => {
        if (game.result !== m.r) return;
        document.body.classList.remove('raid'); hud.show(false);
        sound.ui(game.dead ? 'lost' : 'good');
        const done=async (dump=false,next='stash')=>{
          if(game.result!==m.r)return;
          game.result=null;
          await net.ask('leave');
          if(dump && m.r.role==='scav')await menu.dumpHaul(m.haulIds||[]);
          if(dump && m.r.role!=='scav')menu.openDump();
          setMode('menu');
          if(next==='rebuild')menu.rebuild();
          else {
            if(next==='deploy'&&m.r.role!=='scav')menu.st.showCheck=true;
            menu.go(next);
          }
        };
        showOver(resultScreen(m.r,fieldChanges,()=>done(),
          friends().some(q=>q.how===0||q.how===3)?()=>net.ask('watch'):null,()=>done(true),shelter.inspect,()=>done(false,'deploy'),false,
          game.dead && m.r.role!=='scav' ? ()=>done(false,'rebuild') : null,
          nextRaid(m.next, m.r.role, menu.team || m.r.role==='scav' && !game.dead ? null : (map) => { menu.st.map = map; done(false,'deploy'); })));
      }, game.dead ? 2600 : 500);
    },
  }, { [S2C.GROUND]: 'things', [S2C.LOOKS]: 'things' }),
});

watchFaults(); faults().place(() => [game.mode, game.map?.id, game.role, gamepad.live() ? 'controller' : touchLayout ? 'touch' : 'keys'].filter(Boolean).join(' '));
let went = 0;
// Only the host releases the screen. The countdown is a display, never
// permission to enter early. A late join to a running raid goes straight in.
let loading=null;
async function prepareRaid(m) {
  const job=loading;
  if (!job?.page || (job.id && m.id!==job.id)) return;
  if (m.error) { job.finish(m.error); return; }
  if (!m.map) { job.page.status(m); return; }
  job.id=m.id;
  try {
    const map=loadMap(m.map);
    job.page.step(.78,'Loading your route');
    const exits=map.extracts.filter(e=>m.exits.includes(e.id));
    const active=()=>loading===job && !job.done;
    const prepared=await view.prepare(map,exits,active,text=>job.page.step(.83,text),painted);
    if(!active())return;
    await painted();
    if (loading!==job || job.done) return;
    job.prepared=map;
    job.page.step(.9,'Waiting for the squad');
    job.page.connect(view.level.floors,(op,args)=>net.ask(op,{...args,id:m.id}).then(r=>{
      if(r.err&&op!=='prepareKit') toast(r.err,'bad');
      return r;
    }),prepared.portraits);
    const reply=await net.ask('loaded',{id:m.id,sketch:job.page.sketch});
    if (reply.err) job.finish(reply.err);
  } catch (e) {
    if (loading!==job || job.done) return;
    console.warn('[deployment]',e); faults().note(e,'loading');
    net.ask('cancelLoad');
    job.finish('Terrain failed to load. Try again.');
  }
}

async function deploy(o) {
  if (loading) return;
  let resolve;
  const released=new Promise(done=>{resolve=done;});
  const job=loading={finish(error) {
    if(job.done) return;
    job.done=true; resolve(error);
  }};
  let timer;
  try {
    const check=await net.ask('deploy',{...o,ask:true});
    if (check.err) { sound.ui('bad');toast(check.err,'bad');return; }
    sound.musicScene('deploy');
    const page=job.page=menu.loading(o);
    ui.append(page.el);
    await painted(); page.step(.15,'Preparing terrain'); await painted();
    page.step(.62,'Preparing squad entry');
    await painted();
    if (!job.done) {
      const reply=await net.ask('deploy',{...o,countdown:true,touch:touchLayout});
      if (reply.err) job.finish(reply.err);
    }
    timer=setTimeout(()=>{
      if (job.done) return;
      net.ask('cancelLoad');
      job.finish('Deployment timed out');
    },(SQUAD.GO_MOST+630)*1000);
    const error=await released;
    if (error) { toast(error,'bad');return; }
    for(const t=performance.now();pred.awaitingFirstFix && performance.now()-t<6000;) await painted();
    await painted();
  } finally {
    clearTimeout(timer);
    job.page?.off(); loading=null;
    if (game.mode==='menu') { view.unload(); sound.musicScene('menu'); }
  }
}
/** The next picture is on the screen. A hidden tab draws none, so do not wait for one for ever. */
const painted = () => new Promise((done) => { const t = setTimeout(done, 250); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); done(); })); });

// Practice is local for instant feedback. Only the separate range replay
// receives inputs, never the live raid. Flush before replacing the world.
function sendRange(op,data) {
  const session=training;
  net.ask(op,data).then(r=>{
    if (r.err && !session.warned) { session.warned=true; toast(r.err,'bad'); }
  });
}
function flushRange(end=false) {
  if(!training.sim || (!end && !training.inputs.length)) return;
  sendRange('rangeInputs',{seed:training.seed,seq:training.seq++,inputs:training.inputs,end});
  training.inputs=[];
}
function rangeInput(row) {
  training.inputs.push(row);
  if(training.inputs.length>=60) flushRange();
  return drillInput(training.sim,row);
}
function enterRange(profile,chosen,mode='Paper') {
  if(game.mode!=='menu') return;
  const {guns,index}=rangeGuns(profile,chosen);
  training={profile,guns,index};
  startPractice(index,mode);
}

function practiceLook() {
  const a=training.sim.actor, w=a.weapon, e=game.inv.equip;
  game.hand=a.hand;
  view.setLook(operatorLook(a.id, 'practice', training.profile, e, w));
}

function startPractice(index,mode) {
  flushRange(true);
  const seed=Date.now(), gun=training.guns[index];
  training.profile=menu.p;
  const sim=practice(training.profile,gun,mode,seed);
  Object.assign(training,{inputs:[],seed,seq:0,warned:false});
  sendRange('rangeStart',{seed,uid:gun.uid,mode});
  training.targets?.dispose();
  Object.assign(training,{index,sim});
  Object.assign(game,{map:sim.world.map,role:'practice',total:0,extracts:[],inv:sim.inv,kg:sim.kg,
    action:null,box:null,dead:false,result:null,buttons:0});
  adoptSelf(pred,sim.actor.id,sim.actor.x,sim.actor.y);
  pred.me=sim.actor; pred.health=sim.actor.health.parts;
  pred.awaitingFirstFix=false; pred.ticksLeft=0;
  trackGun(null); others=[]; nearest=null;targets.reset();
  // A change of target or gun doesn't require rebuilding the terrain.
  if(view.level?.map.id==='practice') view.fx.setMap(view.level);
  else view.load(game.map,[]);
  training.targets=mountTargets(view.level,sim);
  practiceLook();
  view.snapTo(pred.me); prev.x=pred.me.x; prev.y=pred.me.y;
  document.body.classList.add('training');
  setMode('raid'); touch?.near(null);
  if(input.pad) input.pad.aim=0;
  gamepad.face(0);
  input.cursorX=innerWidth*.8; input.cursorY=innerHeight*.46;
  hud.say(sim.challenge?.rule || (sim.score.left!==null?'First shot starts the clock':'Targets to the right · Free reloads'));
  sound.ambience(.16); sound.around(sim.world.map,sim.actor); last=performance.now(); accum=0;
}

function leavePractice() {
  flushRange(true);
  training.targets.dispose(); training=null;
  game.inv=null; game.map=null; game.buttons=0; game.action=null;
  document.body.classList.remove('training');
  trackGun(null); setMode('menu');
}

function resumePractice() {
  input.release({keepStance:true});
  pause.replaceChildren(); document.body.classList.add('raid');
  last=performance.now(); accum=0; touch?.sync();
}

function practiceTap(what) {
  if(what==='escape' || what==='bag' || what==='map') {
    if(pause.firstChild) {
      if(!training.sim.score.ended) resumePractice();
      return;
    }
    input.release({keepStance:true});
    document.body.classList.remove('raid');
    flushRange();
    pause.replaceChildren(rangeMenu(training,resumePractice,startPractice,leavePractice,touch,openPads));
    touch?.sync();
  } else if(!pause.firstChild) {
    if(what==='mode') { rangeInput(['mode']); sound.ui('tick'); }
    if(what==='nvg'||what==='beam') flick(what);
    if(WEAPON_SLOTS.includes(what)) rangeInput(['swap',what]);
  }
}

function enterRaid(m) {
  game.returnBodyArea=m.returnBodyArea||null;
  if(training) leavePractice();
  game.startMinute = m.startMinute ?? minuteAt();
  game.startDay=m.startDay; game.late=m.late||0;
  const base=loadMap(m.map);
  game.map=raidMap(base);
  game.restocked=m.restocked||[];
  game.squallEnd=m.squallEnd;
  game.forecast=rollingForecast(base,m.seed,game.startMinute,game.startDay,m.weatherHistory);
  syncControls(game.map,m.controls,m.outage);
  game.role = m.role; game.total = m.total;
  game.journalStart=startLog(menu.p,m.role);
  game.waybill = waybill(m.map, menu.p, m.role, touchLayout);
  game.extracts = game.map.extracts.filter((e) => m.extracts.includes(e.id));
  game.pin = null; game.guide = null; game.tracked=null; game.hitAt = undefined; game.courier=m.courier; game.rally=[];
  game.incident=null; game.stay=[]; game.tracks=[]; game.crewTold=false; game.tools=null;game.vitals=null; game.dead = false; game.result = null; game.mates = []; game.marks = []; game.down = null; game.watching = null; game.reached = m.reached || []; game.post=m.post; game.box = null; game.action = null; game.searched.clear();
  adoptSelf(pred, m.you, 0, 0); pred.me.training=m.training;
  pred.me.sector=sectorFor(game.map,m.role);
  trackGun(null);
  if (loading?.prepared!==base) view.load(base, game.extracts);
  view.level.map=game.map;
  view.setToll(m.tollSite);
  for(const [id,piece] of view.level.personal||[])piece.visible=!m.removed?.includes(id);
  setMode('raid');
  nearest = null; targets.reset(); touch?.near(null);
  if (input.pad) input.pad.aim = pred.me.aim;
  gamepad.face(pred.me.aim);
  game.crewKey=null;
  game.fieldRoute=fieldRoute(game.map,m.role==='scav'?'scav':'contractor',fromHere(game.map,loading?.page?.stops||[],pred.me,pred.me.sector),pred.me.sector);
  game.fieldRoute.update(tasksHere());
  game.joined = true;
  pace.start();
  sound.musicScene('raid');
  sound.ambience(game.map.light === 'dark' ? 0.05 : 0.16);
  const near = game.map.marks.find((k) => k.id === game.map.spawns.find((s) => s.id === m.from)?.mark);
  hud.say(pred.me.sector?`${game.map.name} · Snipers beyond the amber line · Stay inside`:`${game.map.name}, ${near ? `by the ${near.name}` : 'somewhere quiet'}. ${mapDef(m.map).minutes} minutes.`);
}

function onSnapshot(snap) {
  if (game.mode !== 'raid') return;
  if (!game.watching && !game.result && snap.camera && cameraOffline!==!!snap.camera.offline)
    sound.handling(snap.camera.offline?'loss':'device');
  cameraOffline=!!snap.camera?.offline;
  devices=snap.devices; remote.update(snap.camera,game.map);
  game.tools=snap.tools;game.vitals=snap.vitals; grenades=snap.grenades; game.down = snap.down; game.mates = snap.mates || []; for (const c of snap.hires || []) { const m = game.mates.find((q) => q.id === c.id); if (m) m.hired = c; } if (snap.hires?.length && !game.crewTold) { game.crewTold = true; if (!touchLayout) hud.say(keyOf('mark') ? `${keyOf('mark')}: your crew stays or follows. More in your bag` : 'T: your crew stays or follows. Y: they hold fire'); } view.mates = new Set(game.mates.map((m) => m.id));
  const first = pred.awaitingFirstFix, w = game.watching; if (w) w.from = first ? null : w.now;
  pace.heard();
  view.physical.observe(snap.actors);
  applySnapshot(pred, snap, game.map, performance.now());
  const held = game.inv?.equip[game.hand];
  if(held&&!w&&snap.weapon)held.fouling=snap.foul||0;
  if (held && !w && snap.weapon && (held.mag !== snap.weapon.mag || held.ammoId !== snap.weapon.ammoId)) {
    held.mag = snap.weapon.mag;
    held.ammoId = snap.weapon.ammoId || held.ammoId;
    held.layers = snap.weapon.layers;
    if (game.bagOpen) drawBag();
  }
  if (w) { const a = snap.actors.find((q) => q.id === pred.youId); if (a) Object.assign(pred.me, { aim: a.aim, x: a.x, y: a.y, vx: a.vx, vy: a.vy, stance: a.stance, peek: a.peek, sprinting: a.sprinting }); w.to = { x: pred.me.x, y: pred.me.y, aim: pred.me.aim }; w.at = performance.now(); }
  if (first) { view.snapTo(pred.me); prev.x = pred.me.x; prev.y = pred.me.y; }
  pace.run('sound', () => {
    sound.motors(game.result?null:devices,pred.me);
    sound.hearSnapshot(snap.sounds, pred.me, game.map,view.climate);
    if(snap.sounds?.some(e=>e.kind===NOISE.GUNSHOT&&e.strength>=.35))view.reportToAir();
    if (snap.tick % 4 < 2) sound.around(game.map, pred.me);
    sound.dull(pred.me.ears); sound.headset(game.result||game.dead?null:game.inv?.equip);
  });
}

// --- keys -----------------------------------------------------------------------------------

const instantSounds = {eject:'mag',
  passSupply:'take', deployTool:'device', tow:'pull', lootPing:'radio'};
async function doing(op, args) {
  const map=game.map;
  let moveCue;
  if (op==='move' && game.inv) {
    const ctx=bagHost.ctx(), at=locate(ctx,args.uid);
    if (at) moveCue=directMove(at,args.to,itemDef(at.item.id),ctx);
  }
  const r=await net.ask(op,args);
  if (r.err) { sound.ui('bad'); hud.say(r.err,'bad'); }
  else if (game.mode==='raid' && map===game.map && !game.result && !game.watching) {
    if(moveCue && !['transfer','backpack','pack'].includes(game.action?.kind)) sound.ui(moveCue);
    else if(op==='drone') sound.handling(args.do==='launch'?'device':args.do==='end'?'shutdown':'tick');
    else if(op==='throw') sound.throwRelease();
    else if(Object.hasOwn(instantSounds,op)) sound.handling(instantSounds[op]);
  }
  return r;
}

function tap(what, down) {
  if (what === 'escape' && down && lock.echo()) return;
  // The menu lies over everything else, so it is what Esc is for while it is there. The map and the bag take its place.
  if (down && pause.firstChild && !training && input.active) {
    if (what === 'escape') { pause.firstChild.back(); return; }
    if (what === 'map' || what === 'bag') endPause();
  }
  // Esc puts a grenade away first. The menu is for the next press.
  if (down && what === 'escape' && throws.active()) { throws.cancel(); return; }
  if (down && ['bag','map'].includes(what)) throws.cancel();
  if (what === 'full') { if (down) toggleFull(); return; }
  if (what === 'debug') { if (down) game.showDebug = !game.showDebug; return; }
  if (training) { if (down) practiceTap(what); return; }
  if (game.watching) return;                   // the bar has all there is to press
  if(what==='nextTarget'){
    if(down&&game.mode==='raid'&&input.active&&nearest?.count>1&&!game.action&&!game.bagOpen&&!(game.buttons&BTN.ADS)){
      targets.cycle(pred.me.aim);
      nearest=findNearest();
      touch?.near(nearest);
    }
    return;
  }
  if (what === 'interact') {
    if (!down) { input.down.delete('use'); return; }
    if (game.mode !== 'raid' || !input.active) return;
    if(game.vitals?.[3]){doing('tow');return;}
    if (nearest?.mate) { doing('help', { id: nearest.mate }); return; }
    if (nearest?.stair) { input.down.add('use'); input.tapped = 'use'; }
    else if (nearest?.control) doing('operate', { id:nearest.id, active:nearest.active, restart:nearest.restart });
    else if (nearest) doing('search', { id: nearest.id });
    // Your own drone within reach, and nothing else there to do.
    else if (remote.hand()) doing('drone', { do: 'end', id: remote.hand() });
    return;
  }
  if (!down || game.mode !== 'raid' || !input.active) return;
  switch (what) {
    case 'bag': if (game.bagOpen) closeBag(); else openBag(); break;
    case 'map': if(gamepad.live()&&railwayUI.switchTrip())break; if(paper.firstChild)paper.replaceChildren();else {closeBag();openChart();} break;
    case 'exits':
      if(railwayUI.switchTrip())break;
      if (!game.bagOpen && !paper.firstChild && !pause.firstChild && !game.dead && !game.down) hud.toggleExits();
      break;
    // On the keys food has one of its own. A controller and a phone have one button for both.
    case 'heal': doing('heal', keyOf('heal') || touch?.hidden?.() === false ? {} : { wounds: true }); break;
    case 'food': doing('heal', { food: true }); break;
    case 'pills': doing('heal', { pain: true }); break;
    // Alone with your crew there is nobody to point things out to, and a controller has no button to spare.
    case 'mark': if (friends().length) pointOut(); else tellCrew(); break;
    case 'crew': tellCrew(); break;
    case 'crewFire': tellCrew(true); break;
    case 'mode': net.ask('mode'); sound.ui('tick'); break;
    case 'nvg': case 'beam': flick(what); break;
    case 'primary': case 'secondary': case 'sidearm': doing('switch', { slot: what }); break;
    case 'escape':
      if (paper.firstChild) paper.replaceChildren();
      else if (game.bagOpen) closeBag();
      else if (game.action) net.ask('cancel');
      else showPause();
      break;
    default:
  }
  touch?.sync();
}

/** Goggles down or up, or what shines on the gun: always on, only while aiming, or off. Nothing said where there is nothing to switch. */
function flick(what) {
  const me = pred.me, has = what === 'nvg' ? nightSight(game.inv?.equip) : hasBeam(me.weapon); if (!has) return;
  if(what==='nvg') sound.handling('lever');
  else sound.handling('switchBeam',me.weapon.mods);
  // Said at once. The server steps through the same three.
  if (what === 'beam') { const set = { ...me.weapon }; nextBeam(set); const words = beamWords(set); hud.say(words[0].toUpperCase() + words.slice(1)); }
  if (!training) { net.ask(what); return; }
  if (what === 'nvg') me.nvg = !me.nvg; else nextBeam(me.weapon);
}
const hiredHands = () => game.mates.filter((m) => m.hired), friends = () => game.mates.filter((m) => !m.hired);
/** One word to all of them: stay here or come along, or with `fire`, hold it or do not. */
async function tellCrew(fire = false) {
  const all = hiredHands(); if (!all.length || game.down || game.dead) return;
  const on = !all.some((m) => fire ? m.hired.quiet : m.hired.hold), r = await doing('order', fire ? { do: 'quiet', on } : { do: on ? 'hold' : 'follow' });
  if (!r.err) { sound.ui('tick'); hud.say(fire ? on ? 'Crew holds fire until somebody shoots' : 'Crew shoots on sight' : on ? 'Crew stays here' : 'Crew follows you'); }
}

/** What you are looking at, for the others. With sticks there is no cursor, so it is whoever you are facing, or a little way ahead. */
function pointOut() {
  if (!game.mates.length || game.bagOpen || paper.firstChild || pause.firstChild) return;
  const me = pred.me, friend = (o) => view.mates.has(o.id), foes = others.filter((o) => o.alive && !friend(o) && o.z === me.z), bearing = input.hands()?.aim; let x, y;
  if (bearing != null) {
    const seen = foes.map((o) => ({ o, off: Math.abs(angleDelta(bearing, Math.atan2(o.y - me.y, o.x - me.x))) })).filter((q) => q.off < 0.2).sort((a, b) => a.off - b.off)[0]?.o;
    x = seen ? seen.x : me.x + Math.cos(bearing) * 9; y = seen ? seen.y : me.y + Math.sin(bearing) * 9;
  } else [x, y] = view.aimPoint(input.cursorX, input.cursorY, me, others);
  if (game.down) ({ x, y } = me);
  doing('mark', { x, y, foe: !game.down && foes.some((o) => Math.hypot(o.x - x, o.y - y) < 1.4) });
}

/** The server has given us somebody else's eyes, or said that nobody is left to watch. */
function watching(m) {
  if (game.mode !== 'raid' || !game.dead && !game.result && !game.watching) return;
  const leave = async () => { game.watching = game.result = null; await net.ask('leave'); setMode('menu'); menu.go('stash'); };
  if (m.id === null) { toast('Nobody is left out there'); leave(); return; }
  sound.musicScene('raid');
  game.watching = { id: m.id, name: m.name, from: null, to: null, now: null, at: 0 }; game.result = null; game.box = null;
  adoptSelf(pred, m.id, 0, 0); trackGun(null); nearest = null; targets.reset(); hud.show(true); touch?.sync();
  showOver(watchBar(m, { next: () => net.ask('watch'), leave }));
}

/** How things stand, for the menu. All of it is on the HUD, the map or in the bag already. */
const pauseInfo = () => ({
  map: game.map, place: `${zoneAt(game.map, pred.me.x, pred.me.y, pred.me.z)?.name || 'Out in the open'}`, left: pred.ticksLeft, total: game.total, me: pred.me, health: pred.health, blood: game.vitals?.[1],
  exits: exitsNow(), tasks: tasksHere(), mates: game.mates, inv: game.inv, insured: menu.p?.insured, hitAt: game.hitAt ?? -Infinity,
});
function endPause() { pause.replaceChildren(); document.body.classList.add('raid'); touch?.sync(); }
function showPause() {
  input.release({ keepStance: true });
  document.body.classList.remove('raid');
  pause.replaceChildren(raidMenu({
    onMovement: () => input.release({keepStance:true}),
    local: game.role === 'scav', raids: menu.p?.stats?.raids, aimSetting: touch?.settings(), editControls: touch?.edit, pads: openPads, full: fullButton(true), touch: touchLayout, resume: endPause, leave: () => { endPause(); net.ask('leave'); }, info: pauseInfo,
    go: { map: () => tap('map', true), journal: () => { endPause(); openChart('quests'); }, bag: () => tap('bag', true) },
  }));
}

// --- the bag, and whatever you are looking into ------------------------------------------------

const bagHost = {
  queueNumber:uid=>(game.action?.order?.indexOf(uid)??-1)+1,
  extras: it=>labels(menu.p,menu.team,it,game.needs),
  insured: it => game.role !== 'scav' && !game.watching && isInsured(menu.p, it),
  service: doing,
  roundTime: () => game.action?.each,
  swapping: () => game.action?.kind === 'insert' ? game.action.label : '',
  unloading: () => game.action?.op === 'unload',
  packing: () => (game.action?.kind === 'pack' ? game.action.uid : null), stop: () => net.ask('cancel'),
  ctx: () => ({ inv: game.inv, lootHolder: game.box?.holder, loot: game.box?.grid || null, evidence: game.box?.evidence }), wanted: (it) => game.wants(it),
  move: (uid, to, n) => doing('move', { uid, to, n }),
  across: () => (game.box ? 'Put in' : 'Drop'),
  drops: () => !game.box, fills: true,
  quick(uid) {
    const at = locate(bagHost.ctx(), uid);
    if (at?.root === 'loot') doing('take', { uid });
    else if (game.box) {
      const bagUid=game.box.grid?.parts?.backpack?.items[0]?.item.uid;
      doing('move', {uid,to:{c:'loot',bagUid}});
    } else doing('drop', { uid });
  },
  drop: (uid) => doing('drop', { uid }),
  load: (uid, ammo) => doing('load', { uid, ammo }),
  use: (uid, part) => doing('heal', { uid, part }),
  menu(item, at) {
    const d = itemDef(item.id), rows = [];
    if(d.type==='utility' && at?.root!=='loot' && !training)rows.push(['Use '+d.name,async()=>{
      closeBag();
      await doing('deployTool',{uid:item.uid});
    },true]);
    if (d.type==='drone' && at?.root!=='loot' && !training) rows.push(['Launch drone'+(item.drained?' · '+(d.battery-item.drained)+' s left':''),async()=>{
      closeBag();
      await doing('drone',{do:'launch',uid:item.uid});
    },true]);
    if(at?.root==='loot'&&at.c!=='evidence'&&!training)for(const mate of game.mates||[]){
      if(!mate.hired&&!mate.how)rows.push(['Mark for '+mate.name,()=>doing('lootPing',{uid:item.uid,id:mate.id}),true]);
    }
    if (at?.root === 'loot') rows.push(['Take', () => doing('take', { uid: item.uid })]);
    if (d.type === 'med' && !d.revive) rows.push([at?.root === 'loot' && !d.buff ? 'Heal' : 'Use', () => doing('heal', { uid: item.uid }), true]);
    if (d.eat) rows.push([d.eat.water > d.eat.food ? 'Drink' : 'Eat', () => doing('eat', { uid: item.uid }), true]);
    if (!training && !game.dead && at?.root !== 'loot' && (item.id === 'l-clean' || d.type === 'weapon' && countCarried(game.inv, 'l-clean')))
      for (const gun of item.id === 'l-clean' ? [...everyItem({ inv: game.inv })].filter((it) => itemDef(it.id).type === 'weapon') : [item])
        if (gun.fouling >= 1) rows.push(['Clean ' + (gun === item ? '' : itemDef(gun.id).name + ' ') + '· ' + Math.floor(gun.fouling) + '% fouled · 6s', async () => { if (!(await doing('cleanField', { uid: gun.uid })).err) closeBag(); }, true]);
    if (at?.root === 'loot' && (d.type === 'weapon' || d.type === 'magazine')) {
      const act = (op) => () => doing(op, { uid: item.uid });
      if (bagHost.packing() === item.uid) rows.push(['Stop unloading', bagHost.stop, true]);
      else {
        if (d.magId && item.magazine) rows.push(['Take magazine', act('eject'), true]);
        if (item.mag > 0) rows.push([d.type === 'magazine' ? 'Unpack magazine' : 'Unload ammo', act('unload'), true]);
      }
    }
    if(!training&&!game.dead&&at?.entry)for(const r of game.rally?.slice(1)||[]){
      const count=shareCount(at,r.supply);
      if(!count)continue;
      const mate=game.mates.find(m=>m.id===r.id&&!m.how);
      if(!mate)continue;
      rows.push(['Pass '+count+' to '+mate.name,()=>doing('passSupply',{uid:item.uid,id:r.id,request:r.supply.number,count}),true]);
    }
    if (at?.root !== 'loot') rows.push(['Drop', () => doing('drop', { uid: item.uid })]);
    return rows;
  },
};

/** Everything in here there is room for. The server puts it in order and takes as long over it as it would by hand. */
function takeAll() {
  return doing('takeAll', { first: [...everyItem({ loot: game.box?.grid })].filter((it) => game.wants(it)?.length).map((it) => it.uid) });
}

let recipesOpen=false;
function openBag() {
  // A box that answers after the last shot must not lay the bag over the death screen.
  if (game.dead || game.result || game.me?.dead || game.watching) return;
  recipesOpen=false; game.bagOpen = true; document.body.classList.add('field-open'); bag.style.display = ''; document.body.classList.remove('raid'); paper.replaceChildren(); input.mouseLeft = input.mouseRight = false; setHost(bagHost, drawBag); sound.handling('open'); drawBag(); touch?.sync(); }
function closeBag(quiet = false) {
  if (!game.bagOpen) return;
  if (!quiet) sound.handling('close');
  closeBench(); game.bagOpen = false; document.body.classList.remove('field-open'); bag.style.display = 'none'; closeMenu(); hideTip(); setHost(null, null);
  if (game.mode === 'raid') document.body.classList.add('raid');
  touch?.sync();
  if(!quiet&&!game.box&&['transfer','backpack'].includes(game.action?.kind))bagHost.stop();
  if (game.box) { game.box = null; if (!quiet) net.ask('close'); }
}
function drawBag() {
  pace.note('bag open');
  if (!game.inv || isDragging()) return;
  refreshBench(); refreshMenu(); hideTip();
  const work=game.action;
  const working=work && ['pack','insert','eat','heal','clean','craft','backpack','transfer'].includes(work.kind);
  const elapsed=working ? work.time-(work.until-performance.now())/1000 : 0;
  const cancel=working && h('button.small.hot.handwork',{
    onclick:bagHost.stop,style:`--work:${work.time}s;--spent:${-elapsed}s;--round:${work.each || 0}s`},
    work.kind==='pack' && h('i.feed-round'+(work.op==='unload'?'.reverse':'')),
    work.kind==='transfer'?('Cancel all · '+work.label):work.kind==='backpack'?'Cancel · '+work.label:work.label+' · Cancel');
  const calls=[];
  if(game.box?.reserve)calls.push(h('button.small',{onclick:()=>doing('reserve',{id:game.box.id})},
    'Unlock reserve · '+itemDef(game.box.reserve).name+' · 1 use'));
  if(!training&&!game.dead&&!game.down&&!work)
    calls.push(workMenu(game.inv,recipesOpen,()=>{recipesOpen=!recipesOpen;drawBag();},doing));
  const held=game.inv.equip[game.hand];
  if(!training&&!game.dead&&held?.fouling>=1&&!working)
    calls.push(h('button.small',{disabled:!countCarried(game.inv,'l-clean'),onclick:async()=>{if(!(await doing('cleanField')).err)closeBag();}},
      'Clean '+itemDef(held.id).name+' · '+Math.floor(held.fouling)+'% fouled · '+(countCarried(game.inv,'l-clean')?'6s':'Needs a cleaning kit')));
  if(hiredHands().length&&!game.dead&&!game.down&&!training){
    const tell=(label,fire)=>h('button.small',{onclick:()=>{closeBag();tellCrew(fire);}},label);
    calls.push(tell(hiredHands().some(m=>m.hired.hold)?'Crew: follow me':'Crew: stay here',false),tell(hiredHands().some(m=>m.hired.quiet)?'Crew: shoot on sight':'Crew: hold fire',true));
  }
  if(game.mates.length&&!game.dead&&!training) {
    const call=(label,op,params)=>h('button.small',{onclick:async()=>{if(!(await doing(op,params)).err)closeBag();}},label);
    if(friends().length)calls.push(call('Need meds','supplyCall',{need:'meds'}),call('Need ammo','supplyCall',{need:'ammo'}));
    if(game.rally?.[0]?.supply)calls.push(call('Cancel request','supplyCall',{need:'cancel'}));
    for(const r of game.rally?.slice(1)||[]){
      const m=r.supply&&game.mates.find(q=>q.id===r.id&&!q.how);
      if(m)calls.push(h('span.supply-note',{},m.name+' needs '+(r.supply.kind==='meds'?'meds':(r.supply.calibre||'')+' ammo')+' · '+(touchLayout?'Hold item':'Right-click item')+' nearby to pass'));
    }
    const mate=game.mates.filter(m=>m.how===3&&m.z===pred.me.z).sort((a,b)=>Math.hypot(a.x-pred.me.x,a.y-pred.me.y)-Math.hypot(b.x-pred.me.x,b.y-pred.me.y))[0];
    if(mate&&!game.vitals?.[3])calls.push(mate.stable?
      call('Carry '+mate.name,'carry',{id:mate.id}):call('Stabilize · +30s','stabilize',{id:mate.id}));
    if(game.vitals?.[3]||mate)calls.push(call(game.vitals?.[3]?'Release teammate':'Drag '+mate.name,'tow',{id:mate?.id}));
  }
  fieldKit.render(game, menu.p?.money ?? 0, cancel, bagHost.quick,calls,{all:takeAll,key:gamepad.live()?keyOf:null});
  if(gamepad.live())lead.drawn();
}

// --- what is around you --------------------------------------------------------------------------

let nearest = null;
const targets=interactionFocus();
const nextTarget=()=>tap('nextTarget',true);

function findNearest() {
  const me=pred.me,choices=[];
  const consider = (id, x, y, z, name, verb, wants, footprint, extra, whole) => {
    if (z !== me.z) return;
    if (whole) ({ x, y } = handleOf(whole, me));
    const d = Math.hypot(x - me.x, y - me.y);
    if (!inSector(me.sector,{x,y}) || d > ACTION.REACH || !canTouch(game.map, me, { x, y, z }, ACTION.REACH)) return;
    choices.push({id,x,y,z,name,verb,wants,footprint,loot:true,...extra});
  };
  const styles = containerStyles(game.map), sites=personalSites(game.map);
  const radio=game.courier;
  if(radio?.stage===1 && radio.id && !radio.closed)
    consider(radio.id,radio.x,radio.y,radio.z,'Dispatch radio','Transmit · 6s',null,null,{height:1.7});
  for(const c of game.coachCases||[])consider(c.id,c.x,c.y,c.z,c.name,game.searched.has(c.id)?'Open':'Search');
  for (const c of game.map.containers) {
    const job=game.courier?.id===c.id?game.courier:null;
    const pickup=!training&&(game.stay?.find(q=>q.box===c.id)?.name.split(' · ')[0]||game.fieldRoute?.pickups.get(c.id));
    const site=sites.get(c.id);
    if(site){
      const title=pickup?'★ '+pickup+' · '+site.name:site.name;
      consider(c.id,c.x,c.y,c.z,job?job.name+' · '+title:title,'Inspect',null,null,{height:1.1});
      continue;
    }
    const label=styles.get(c.id)?.name || c.name;
    const name=reserveAt(game.map.id,c)?label+' · Reserve':label;
    if(game.map.outage && c.kind==='safe'){
      consider(c.id,c.x,c.y,c.z,'Safe · Grid offline','Inspect');
      continue;
    }
    consider(c.id,c.x,c.y,c.z,job?job.name+' · '+name:pickup?'★ '+pickup+' · '+name:name,game.searched.has(c.id)?'Open':'Search',null,null,c.host?{height:c.tall?1.5:.8}:undefined,c.host?c:undefined);
  }
  // The practice range is compiled without the district furniture pass.
  for (const c of game.map.furniture ?? []) { const sought = game.stay?.find((q) => q.box === c.id)?.name.split(' · ')[0]; consider(c.id, c.x, c.y, c.z, sought ? `★ ${sought} · ${c.name}` : c.name, game.searched.has(c.id) ? 'Open' : 'Search', null, null, { height: c.tall ? 1.5 : 0.8 }, c); }
  for (const [id, l] of view.loose) { const d = l.userData, def = itemDef(d.item); consider(id, d.x, d.y, d.z, def.stack > 1 ? `${def.name} x${d.n}` : def.name, 'Take', game.wants({ id: d.item, fir: true }), def, {itemId:d.item}); }
  for (const [id, c] of view.corpses) if (c.owner !== pred.youId) consider(id, c.at.x, c.at.y, c.at.z, c.bodyLabel || 'the body', game.searched.has(id) ? 'Open' : 'Search',null,null,{body:true});
  if (game.map.fixtures) for (const d of game.map.fixtures.byId.values()) {
    const handle=handleAt(d,me);
    if (!handle) continue;
    const door=d.kind==='door', active=!game.map.changed.has(d.id);
    // A door you are standing in must not steal the prompt from nearby loot.
    if (door && active && overlaps(d,me)) continue;
    const restart=game.map.outage===d.id;
    const name=restart?'Generator · 4s':door?'Steel door':'Local power';
    const verb=restart?'Restart':door?(doorSeconds(game.map,d)>.4?(active?'Crank shut':'Crank open'):(active?'Close':'Open')):(active?'Cut':'Restore');
    consider(d.id,handle.x,handle.y,handle.z,name,verb,null,null,
      {loot:false,control:true,door,active,restart});
  }
  if(!training)for(const m of game.mates){
    if(m.how!==3&&(m.how||!m.need))continue;
    const o=others.find(q=>q.id===m.id)||m;
    if(m.z!==me.z||!canTouch(game.map,me,{x:o.x,y:o.y,z:m.z},ACTION.REACH))continue;
    choices.push({mate:m.id,x:o.x,y:o.y,z:m.z,name:m.name,downed:m.how===3,
      verb:m.how===3?'Revive':'Patch up'});
  }
  const stair=!game.map.land?.entries&&stairNear(game.map,me.x,me.y,me.z);
  if(stair)choices.push({stair:stair.dir,x:stair.x,y:stair.y,z:me.z,name:stair.dir>0?'upstairs':'downstairs',verb:'Go'});
  // A teammate can be indicated at the feet or at the torso. Screen-space
  // tests are for the mouse only. A stick has direction but no pointer.
  const distance=t=>{
    const height=t.mate!=null?(t.downed ? .5 : 1.65):t.control?1.1:styles.get(t.id)?.height??.4;
    const [x,y]=view.project(t.x,t.y,t.z,.08);
    const [tx,ty]=view.project(t.x,t.y,t.z,height);
    const dx=tx-x,dy=ty-y,px=input.cursorX-x,py=input.cursorY-y;
    const u=Math.max(0,Math.min(1,(px*dx+py*dy)/(dx*dx+dy*dy||1)));
    return Math.hypot(px-u*dx,py-u*dy);
  };
  return targets.pick(choices,me,input.hands()?null:distance);
}

function exitsNow() {
  const elapsed = (game.total - pred.ticksLeft + (game.late||0)) * SIM.DT;
  const bonus=game.incident?.exit&&game.map.extracts.find(e=>e.id===game.incident.exit);
  const list=bonus?[{...bonus,name:'Emergency · '+bonus.name,require:null},...game.extracts.filter(e=>e.id!==bonus.id)]:game.extracts;
  return list.map((e) => {
    return { ...e, pinned:game.pin===e.id, ...exitState(e,elapsed,game.role,(menu.p?.money??0)+(game.inv?cashOn(game.inv):0),game.map) };
  });
}
function trackDestination(e) {
  game.pin=e?.id;
  game.tracked=e?.task?{...e,pinned:true}:null;
  game.guide=e&&!e.watch?guide(game.map,e,pred.me.sector):null;
}
function tasksHere() {
  if (!menu.p) return [];
  const side = game.role === 'scav' ? 'scav' : 'contractor';
  const ticks=()=>game.total-pred.ticksLeft;
  const e=game.incident, timer=()=>clock(Math.max(0,e.until-ticks()*SIM.DT));
  const live=e&&{name:e.name,text:e.text,count:timer(),timer,expired:()=>e.until<=ticks()*SIM.DT,...(e.point?{at:e.point,via:e.name,area:e.area}:{})};
  const activities=activityOrders(courierTask(game.courier,ticks),live,postTasks(game.map,menu.p,side,game.post),
    (game.restocked||[]).filter(r=>r.have<r.n).map(r=>({...game.map.zones.find(z=>z.id===r.id),have:r.have,n:r.n})),game.stay,ticks);
  const jobs=questOrders(game.map,menu.p,side,game.inv,game.reached,exitsNow());
  for(const row of jobs)row.starred=menu.jobPinned(row.group.slice(6));
  jobs.sort((a,b)=>Number(b.starred)-Number(a.starred));
  return jobs.concat(activities).map(t=>({...t,pinned:game.pin===t.track}));
}

function refreshOrders(){
  const rows=tasksHere();
  if(game.tracked?.order){
    const remote=game.tracked.id?.startsWith('squad/');
    if(remote)game.fieldRoute?.update(rows);
    const list=remote&&game.fieldRoute?game.fieldRoute.chart(rows,game.pin):rows;
    const target=continueOrder(game.map,list,game.tracked);
    trackDestination(target);
    for(const t of rows)t.pinned=t.track===game.pin;
  }
  game.fieldRoute?.update(rows);
  const sheet=paper.firstChild;
  if(sheet){
    const exits=exitsNow();
    if(sheet.exitIds!==exits.map(e=>e.id).join())openChart(sheet.section?.());
    else sheet.refreshOrders?.(game.fieldRoute?.chart(rows,game.pin)||rows);
  }
  return rows;
}
function openChart(section){
  const channel=!training&&!game.dead&&friends().length?
    {rows:()=>game.rally,disabled:()=>game.dead||!!game.down,vote:id=>doing('suggestExit',{id})}:null;
  const rows=tasksHere(),list=!training&&game.fieldRoute?game.fieldRoute.chart(rows,game.pin):rows;
  paper.replaceChildren(mapSheet(game.map,pred.me,exitsNow(),list,game.mates,e=>{trackDestination(e);game.fieldRoute?.update(tasksHere());},
    view.level?.floors,null,channel,section,icon,view,game.marks,game.returnBodyArea,game.inv));
}

// --- the command clock -----------------------------------------------------------------------------

const trackWork=workCues(sound.handling,sound.own.reload), trackField=fieldCues(sound.handling);
const trackGun=gunCues(sound.own,sound.handling);
const reloadButton=reloadInput();
let accum = 0, last = performance.now();
const prev = { x: 0, y: 0 };
let others = [];

function commandTick() {
  const me = pred.me;
  prev.x = me.x; prev.y = me.y;
  const aimAt = (px, py) => pointerAim(view,px,py,me,others) || view.aimPoint(px, py, me, others);
  const cmd = buildCommand(input, me, aimAt);
  if (gamepad.live()) gamepad.adjust(cmd, me, others, pred, view, training?.sim); else touch?.adjust(cmd, me, others, pred, view, training?.sim);
  if (input.hands()?.aim != null) cmd.pitch = bearingPitch(view.level?.map, me, others, cmd.aim);
  if (throws.active() || game.bagOpen || paper.firstChild || pause.firstChild) cmd.buttons &= ~(BTN.FIRE | BTN.ADS);
  const allowPack=!training && !game.bagOpen && !game.down && !game.box && !game.watching &&
    !game.result && !game.dead && !pause.firstChild && !paper.firstChild && !throws.active() &&
    !document.hidden && document.hasFocus() && input.active;
  cmd.buttons=reloadButton(cmd.buttons,me.weapon,allowPack?game.inv:null,SIM.DT);
  if (game.bagOpen || paper.firstChild) cmd.aim = me.aim;
  if(game.vitals?.[3])cmd.buttons=game.vitals[3]===2?0:BTN.WALK;
  const floor = game.down && !game.down.helped && !!(me.weapon && weapon(me.weapon.id)?.sidearm);
  if (game.down) cmd.buttons = BTN.PRONE | (floor ? cmd.buttons & (BTN.FIRE | BTN.RELOAD | BTN.STOP) : 0);
  me.fallen = !!game.down; game.floor = floor;
  const radio = remote.command(cmd);
  game.buttons = cmd.buttons;
  if (game.watching) return;
  if (training) {
    pred.freshEvents.push(...rangeInput([cmd.mx,cmd.my,cmd.aim,cmd.buttons]));
    if (game.hand!==me.hand) practiceLook();
    const swap=training.sim.swapping;
    game.action=swap ? {...swap,time:swap.time*swap.factor,until:performance.now()+swap.left*swap.factor*1000} : null;
    const world=training.sim.world;
    grenades=throwView(world,me);
    for(const ev of world.sounds) if(ev.kind===NOISE.BLAST) {
      const d=Math.hypot(ev.x-me.x,ev.y-me.y);
      sound.detonation(ev.tag,(ev.x-me.x)/Math.max(6,d),Math.min(1,12/Math.max(1,d)));
    } else if(ev.kind===NOISE.LAND || ev.kind===NOISE.THROW || ev.kind===NOISE.POWER || (ev.kind===NOISE.GUNSHOT&&ev.sourceId===-1)) {
      sound.hearSnapshot(soundsFor(world.map,me,[ev]),me,world.map,view.climate);
    }
    hands(me,cmd);
    if(training.sim.score.ended) {
      sound.handling('radio');
      const {score,challenge}=training.sim;
      if(challenge) {
        const prior=menu.p.pastimes?.[challenge.id]?.best || 0;
        if(score.points>prior) {
          net.ask('gameRecord',{id:challenge.id,score:score.points}).then(r=>{
            if(r.err) toast(r.err,'bad');
            else if(prior<challenge.goal && score.points>=challenge.goal) toast('Unlocked · '+challenge.prize,'good');
          });
        }
      }
      practiceTap('escape');
    }
    return;
  }
  if (!game.dead && !game.result) predictTick(pred, cmd, game.map);
  net.send(radio || cmd);
  if (!game.dead) hands(me, cmd);
}

/** Your own gun, which cannot wait for the round trip. Flash now; the server owns the bullet. */
function currentReload(me) {
  const pose=pred.gesture, state=pred.weaponState;
  const same=state?.mag===me.weapon.mag && (pose?.kind==='reload' || pose?.kind==='shell');
  const total=same && pose.t<1 ? state.reloading/(1-pose.t) : 0;
  return reloadPose(me,total);
}

function hands(me, cmd) {
  const w = me.weapon;
  view.fx.brass(me,game.map,view.climate,sound.caseContact,view.me);
  if (!w) { trackGun(null); return; }
  if (w.justFired && view.me) {
    const def = playerWeapon(w.id), quiet = modEffects(w, itemDef).loud < .6, p = view.me.muzzle();
    view.fx.flash(p, quiet ? 0.35 : w.mods?.muzzle ? itemDef(w.mods.muzzle.id).flare || 1 : 1, me.aim, def, quiet, me.z);
    view.fx.shake = Math.min(1, view.fx.shake + (0.16 + def.recoilPerShot * 4) * (touch?.shakeScale() ?? 1)); view.me.fire(w.id,w.mag===0);
    gamepad.rumble(Math.min(1, 0.12 + def.recoilPerShot * 9), 0.35, 60);
    const load = AMMO[w.firedAmmo || w.ammoId]?.loud || 1;
    const hushed = load === 1 ? quiet : modEffects(w, itemDef).loud * load < .6;
    if(!hushed)view.reportToAir();
    pace.note('shooting'); pace.run('sound', () => sound.own.shot(gunTag(def.id, hushed), game.map, pred.me, view.climate));
  }
  trackGun(w, !!(cmd.buttons & BTN.FIRE), !!weapon(w.id).shellTime,!!(cmd.buttons & BTN.ADS),w.reloading?currentReload(me):null);
}

function pumpCommands(now = performance.now()) { return pace.run('hands', () => pump(now)); }

function pump(now) {
  if (game.mode !== 'raid' || (training ? pause.firstChild : !net.ready) || pred.awaitingFirstFix) { last = now; accum = 0; return 0; }
  accum += Math.min((now - last) / 1000, 1); last = now;
  let steps = 0;
  while (accum >= SIM.DT && steps < SIM.MAX_CATCHUP_TICKS && !(training && pause.firstChild)) { commandTick(); accum -= SIM.DT; steps++; }
  // Debt past the cap is written off: a tab hidden for a minute must not send a minute of
  // backdated input the instant it returns.
  if (accum > SIM.DT * SIM.MAX_CATCHUP_TICKS) accum = 0;
  if (steps && !training) net.flush();
  return steps;
}
setInterval(() => pumpCommands(), Math.max(1, Math.floor(1000 / SIM.HZ / 2)));

// --- the render clock --------------------------------------------------------------------------------

let lastFrame = performance.now(), fpsT = 0, fpsN = 0, drip = 0, heart = 0;

function resize() { const w = Math.max(1, canvas.clientWidth), q = Math.max(1, canvas.clientHeight); if (w !== view.w || q !== view.h) view.resize(w, q); }

function renderOnce(now) {
  resize();
  const dt = Math.min((now - lastFrame) / 1000, 0.25); lastFrame = now;
  fpsT += dt; fpsN++; if (fpsT > 0.5) { game.fps = fpsN / fpsT; fpsT = fpsN = 0; }
  if (game.mode !== 'raid') return;
  if (pred.awaitingFirstFix) { view.scenic(now, dt); return; }
  pace.frame(now);
  pumpCommands(now);

  const tick = renderTickFor(pred, now);
  pruneRemotes(pred, tick);
  others = [];
  for (const r of pred.remotes.values()) { const s = visibleRemote(r, tick); if (s) others.push(s); }

  // The sim moves you thirty times a second and the screen refreshes faster than that, so
  // you are drawn between your last two positions. Aim is not delayed: it follows the hand.
  const a = Math.min(1, accum / SIM.DT), p = pred.me, w = p.weapon, far = Math.hypot(p.x - prev.x, p.y - prev.y) > 1;
  const me = { ...p, x: far ? p.x : prev.x + (p.x - prev.x) * a, y: far ? p.y : prev.y + (p.y - prev.y) * a };
  const eyes = game.watching;
  if (eyes?.to) { const k = Math.min(1, (now - eyes.at) * NET.SNAPSHOT_HZ / 1000), f = eyes.from || eyes.to; Object.assign(me, { x: f.x + (eyes.to.x - f.x) * k, y: f.y + (eyes.to.y - f.y) * k, aim: f.aim + angleDelta(f.aim, eyes.to.aim) * k }); eyes.now = { x: me.x, y: me.y, aim: me.aim }; }
  me.ads = game.action?.kind!=='switch' && !eyes && !!(game.buttons & BTN.ADS) && !!w; me.zoomBy = w ? modEffects(w, itemDef, (d) => idlePart(p, d)).zoom : 1;
  if(!eyes && !me.dead){
    if(game.tools?.glass)me.zoomBy*=1.32;
    if(w?.mods?.optic && itemDef(w.mods.optic.id).variable && Math.hypot(me.vx,me.vy)>.2)me.zoomBy*=.75;
  }
  me.reload = w?.reloading || 0; me.busy = !!game.action; me.dead = game.dead && !eyes;
  // Own timers are continuous. Only short follow-throughs and open boxes
  // need the server pose once the action has completed.
  const pose=pred.gesture;
  const follow=pose && ['throw','take','drop','draw','drone','sort','search'].includes(pose.kind);
  if (eyes) me.gesture=pose;
  else if (game.action) me.gesture=actionPose(game.action,(game.action.until-now)/1000);
  else if (me.reload) me.gesture=currentReload(me);
  else me.gesture=follow && (pose.kind!=='search' || game.box) ? pose : null;
  me.gone = !eyes && (game.result?.how === 'extracted' || [...view.corpses.values()].some((c) => c.owner === pred.youId));
  const bearing = eyes ? me.aim : input.hands()?.aim;
  if (bearing != null) me.aim = bearing;
  else if (!game.bagOpen && !paper.firstChild && !me.dead) { const [ax, ay] = pointerAim(view,input.cursorX,input.cursorY,me,others) || view.aimPoint(input.cursorX, input.cursorY, me, others); me.aim = aimFromShoulder(me,ax,ay); }

  for (const e of pred.freshEvents) {
    if(e.kind===EVENT.HIT)view.physical.hit(e,me);
    let shotDef;
    if (e.kind === EVENT.SHOT && e.first && !e.mine) {
      // Shot snapshots contain a muzzle position. Choose one visible
      // shooter instead of cycling every weapon in a tight squad.
      let shooter, best=1.45;
      for(const q of view.people.values()){
        if(!q.drawnAlive || !q.root.visible || !q.look?.[2] || q.z!==e.z)continue;
        const muzzle=q.muzzle(), d=Math.hypot(muzzle.x-e.x,muzzle.z-e.y);
        if(d<best){best=d;shooter=q;}
      }
      if(shooter){
        const visibleDef=WEAPONS[shooter.look[2]];
        if(visibleDef?.hush)shotDef=visibleDef;
        if(!e.squadShot && !shooter.remoteGun)shooter.fire(shooter.look[2]);
      }
    }
    view.fx.event(e,now,me,shotDef);
    if(e.kind===EVENT.SHOT)pace.note('shooting');
  }
  if (pred.freshEvents.length) {
    const { marker, hurt, impact } = confirmations(pred.freshEvents);
    if (!eyes && !game.result) for(const e of pred.freshEvents) if(e.kind===EVENT.BURN) sound.fireContact(e,me);
    const target = training && pred.freshEvents.find(e=>e.practice && e.kind===EVENT.HIT);
    if (marker) { view.fx.confirm(marker); if(!target) sound.own.hit(marker); }
    if (target) {
      const dx=target.x-me.x, dy=target.y-me.y;
      sound.rangeImpact(Math.hypot(dx,dy),dx/Math.max(6,Math.hypot(dx,dy)),target.blocked);
    }
    if (hurt) { game.hitAt = now; sound.own.hurt(); gamepad.rumble(0.9, 0.5, 170); }
    if (impact && !(target && target.x===impact.x && target.y===impact.y)) sound.own.impact(impact, me);
  }
  pred.freshEvents.length = 0;
  if (!me.dead && !eyes && !game.result) {
    trackWork(game.action,now,w);
    trackField(me,!!game.down,pred.extract);
    body(me,dt);
  }

  const cursor = { x: input.cursorX, y: input.cursorY };
  if (bearing != null) {
    cursor.x = view.w * (.5 + .31 * Math.cos(bearing));
    cursor.y = view.h * (.5 + .31 * Math.sin(bearing));
  }
  training?.targets.update(me);
  if(training){
    const ms=menu.worldTime();
    view.time(minuteAt(ms),false,rangeSky(ms,me));
  }else{
    const elapsed=Math.max(0,game.total-pred.ticksLeft)*SIM.DT;
    if(elapsed!==view.weather?.seconds || game.forecast!==view.forecast){
      view.forecast=game.forecast;
      view.time(raidMinute(game.startMinute,elapsed),false,game.forecast(elapsed,game.squallEnd,me));
    }
  }
  // What night vision strengthens is the light in the picture. Who is in it is still the server's to say.
  me.gear = eyes ? null : game.inv?.equip; if (eyes) me.nvg = false;
  view.fx.burnSites=grenades?.items;
  me.clouds ??= visibleClouds(grenades);
  if (game.tracks?.length) ageTracks(game.tracks, now); view.tracks = game.tracks || [];
  if(!training)railwayUI.draw(view,Math.max(0,game.total-pred.ticksLeft)*SIM.DT,covered()||game.dead||game.down||game.result);
  tollUI.draw(training||covered()||game.dead||game.down||game.result);
  pace.run('draw', () => view.draw(me, others, cursor, dt, now));
  if(!game.result) sound.weatherSound(view.weather,view.inside,
    game.map.light==='dark'||me.z===game.map.basement,game.map,me,view.level.roofSound);
  if (bearing != null) {
    // Project after the camera moves so the reticle stays on the shot line.
    const reach = me.ads ? 10 : 6;
    [cursor.x, cursor.y] = view.project(me.x + reach * Math.cos(bearing), me.y + reach * Math.sin(bearing), me.z, 1.25);
    // When the camera is catching up after a fast turn, shorten the projection
    // along the barrel rather than clamping each axis and changing the bearing.
    const [x, y] = view.project(me.x, me.y, me.z, 1.25);
    const dx = cursor.x - x, dy = cursor.y - y;
    const scale = Math.min(1, dx ? ((dx > 0 ? view.w-21 : 21)-x)/dx : 1,
      dy ? ((dy > 0 ? view.h-21 : 21)-y)/dy : 1);
    if (scale > 0) { cursor.x = x + dx*scale; cursor.y = y + dy*scale; }
  }

  if(game.action||game.dead||game.down||eyes){nearest=null;targets.reset();}
  else nearest=findNearest();
  if (game.box && nearest?.id === game.box.id) nearest = null;
  const prompt=shownTarget(nearest,game.buttons&BTN.ADS);
  touch?.near(prompt); touch?.squad(!training && game.mates.length > 0, friends().length ? 'Mark' : hiredHands().some((m) => m.hired.hold) ? 'Follow' : 'Stay');
  touch?.equipment(w, me.reserve);
  const exits = exitsNow();
  paper.firstChild?.refreshExits?.(exits,pred.me,game.mates,now,game.marks); pause.firstChild?.tick?.(now);
  const state = {
    floor: game.floor, view, pred, me, others, mates: training ? [] : game.mates || [], throws, grenades, devices, map: game.map, cursor, now, buttons: game.buttons, near: prompt, nextTarget, wants: game.wants, key: keyOf, action: game.action, kg: game.kg, fx: view.fx,
    inv: game.inv, role: game.role,
    gunInsured: !training && !eyes && bagHost.insured(w),
    fieldRoute:training?null:game.fieldRoute,
    waybill:training?null:game.waybill, tracked:training?null:game.tracked,courier:training?null:game.courier,
    total:game.total,tools:!eyes&&!training&&game.tools,vitals:game.vitals,incident:game.incident,stay:game.stay,practice:training?.sim, exits, searched: game.searched, bagOpen: game.bagOpen || !!paper.firstChild || !!pause.firstChild, dead: game.dead && !eyes, down: training ? null : game.down, watching: eyes, marks: training ? [] : game.marks, friend: !training && !eyes && game.mates.length > 0 && friendAhead(me, game.mates, others),
    route: !training && !eyes && !game.dead && game.guide ? game.guide(me,now) : null,
    raids: training || eyes ? Infinity : menu.p?.stats?.raids ?? 0, hitAt: game.hitAt ?? 0, box: game.box, mapOpen: !!paper.firstChild,
    exitHere: exits.find((e) => e.z === me.z && Math.hypot(e.x - me.x, e.y - me.y) <= e.radius) || null,
    debug: game.showDebug ? `${game.fps.toFixed(0)} fps  ${Math.round(net.rtt)} ms  ${game.status}\nreconciles ${pred.stats.reconciles}  worst ${(pred.stats.worstError * 100).toFixed(1)} cm\ndraw calls ${view.gl.info.render.calls}  triangles ${view.gl.info.render.triangles}` : '',
  };
  pace.run('screen', () => { hud.draw(state); hud.progress(state); });
}

const travel=travelCues((me,level,crawl)=>{
  const under=footSurface(game.map.id,surfaceAt(game.map,me.x,me.y,me.z),view.climate);
  sound.footstep(under,level,null,{
    exposed:!view.inside && me.z!==game.map.basement, running:me.sprinting, crawl
  });
  if (under==='snow') view.fx.puff(me.x,me.y,me.z);
});

function body(me, dt) {
  travel(me,game.buttons,!!game.down);
  const parts = Object.values(pred.health || {}), bleed = Math.max(0, ...parts.map((q) => q.bleed || 0));
  if (bleed && (drip -= dt) < 0) { drip = bleed === 2 ? 0.4 : 1.1; view.fx.drip(me.x, me.y, me.z, bleed === 2, me.vx, me.vy); }
  const low = pred.health && (pred.health.thorax.hp / pred.health.thorax.max < 0.35 || pred.health.head.hp / pred.health.head.max < 0.4 || pred.health.neck.hp / pred.health.neck.max < 0.4);
  // One heart: what you hear, and what beats on screen. Quiet until it is telling you something.
  const every = 60 / bpmOf(me), tense = tension(me);
  if ((heart -= dt) < 0) { heart = every; if (low || tense > 0) sound.own.heart(low ? 1 : 0.3 + tense * 0.6); }
  me.beat = every - heart;
}

let drawnAt = 0, polledAt = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  gamepad.poll(Math.min(0.1, (now - polledAt) / 1000)); polledAt = now; lock.tend();
  // Changing the drawing buffer erases the frame. Always repaint it before presentation.
  if (drawnAt && game.mode === 'raid') view.keepUp(now - drawnAt, now);
  drawnAt = now;
  renderOnce(now);
}

// Time played: only while the page is in front of somebody who has touched it in the last three minutes.
let used = performance.now();
for (const e of ['pointerdown', 'pointermove', 'keydown', 'touchstart']) window.addEventListener(e, () => { used = performance.now(); }, { passive: true, capture: true });
setInterval(() => { if (!document.hidden && game.status === 'connected' && performance.now() - used < 180000) net.ask('here'); }, 15000);

document.addEventListener('visibilitychange', () => {
  sound.syncMusic();
  if (document.hidden) { gamepad.poll(0); input.release(); pumpCommands(); } else { last = lastFrame = performance.now(); accum = 0; pace.pause(); }
});
window.addEventListener('beforeunload', (e) => { if (!training && game.mode === 'raid' && !game.result) e.preventDefault(); });

installDebug({ gamepad, game, pred, net, pace, view, input, menu, pumpCommands, renderOnce, sound: { life: SOUND.MARKER_LIFETIME }, carried: () => [...everyItem({ inv: game.inv })] });
setMode('menu');
resize();
requestAnimationFrame(frame);
