import { tweenPose } from '../shared/sim/gestures.js';
/**
 * Client-side prediction, reconciliation, and remote interpolation.
 *
 * Three separate problems, and they are solved in three different ways because they are
 * not the same problem:
 *
 *   YOUR actor is PREDICTED. Waiting for the server to confirm your own movement would
 *   put your ping between pressing a key and moving, which no amount of art can hide. So
 *   the client steps you immediately with the same stepTravel() the server uses, keeps the
 *   commands it has not seen acknowledged, and replays them whenever the server disagrees.
 *
 *   OTHER actors are INTERPOLATED, never predicted. Guessing where someone else is going
 *   would put them somewhere they never were, and in a game where the whole point is
 *   shooting at them that is unforgivable. Instead they are drawn slightly in the past -
 *   between two snapshots that have actually arrived.
 *
 *   The RAID CLOCK is followed, not simulated, so the timer cannot drift from the server.
 *
 * The cost of interpolating remotes is that everyone you see is VIEW.INTERP_DELAY_SNAPSHOTS
 * behind. That debt gets paid at M3 by lag compensation: the server rewinds the world to
 * what the shooter actually saw before deciding whether a bullet connected.
 */

import { NOISE } from '../shared/sim/sound.js';
import { SIM, NET, VIEW, SOUND } from '../shared/tuning.js';
import { makeActor, captureActor, restoreActor } from '../shared/sim/actor.js';
import { stepTravel } from '../shared/sim/travel.js';
import { stepWeapon } from '../shared/sim/weapon.js';
import { lerp, lerpAngle, dist } from '../shared/core/mathx.js';

export function makePredictor() {
  return {
    youId: 0,
    /** The locally predicted version of your own actor. */
    me: makeActor({ id: 0 }),
    /** Commands sent but not yet acknowledged, oldest first. */
    pending: [],
    /** id -> { samples: [{tick, x, y, aim, ...}], latest } for everyone else. */
    remotes: new Map(),
    /**
     * Sound markers still on screen, each stamped with when it arrived.
     *
     * Sounds are EVENTS, not state: the server resolves who heard what at the moment it
     * happened and never mentions it again. So the client owns the decay, and the list is
     * bounded here rather than trusting the server to stop sending.
     */
    sounds: [],
    /**
     * YOUR OWN body and gun, as the server last reported them. Never predicted: a client
     * that guessed at its own health would show you alive for a moment after you were not.
     */
    health: null,
    weaponState: null,
    /** Combat events from the newest snapshot, drained by the renderer each frame. */
    freshEvents: [],
    /** Server tick of the newest snapshot, and when it landed (in local ms). */
    serverTick: 0,
    serverTickAt: 0,
    ticksLeft: 0,
    phase: 'running',
    /**
     * True until the first snapshot has told us where we actually spawned.
     *
     * The client joins knowing its actor id but not its position, so the very first
     * correction is the whole distance from the origin to the spawn - tens of metres. That
     * is not a prediction error, it is the absence of a prediction, and counting it as one
     * poisons the worst-error statistic that says whether the netcode is healthy.
     */
    awaitingFirstFix: true,
    /** Diagnostics, surfaced by DBG and the HUD. */
    stats: { reconciles: 0, lastError: 0, worstError: 0, replayed: 0, injectedError: 0 },
  };
}

export function adoptSelf(pred, id, x, y) {
  pred.youId = id;
  pred.me = makeActor({ id, x, y });
  pred.pending.length = 0;
  pred.remotes.clear();
  pred.sounds.length = pred.freshEvents.length = 0;
  pred.serverTick = 0;
  pred.extract = 0;
  pred.awaitingFirstFix = true;
}

/**
 * Take the gun out of the inventory the server just described. A local copy, so the client
 * can run the same firing state machine the server does: it predicts the TIMING - flash,
 * recoil, ammo counter - and never the bullet, because spread is a roll only the server makes.
 */
export function holdWeapon(pred, item, switchTime = 0) {
  const old = pred.me.weapon;
  if (!item) { pred.me.weapon = null; return; }
  if (old && old.uid === item.uid) {
    if (item.cooldown > old.cooldown) old.cooldown = item.cooldown;
    Object.assign(old, { magazine: item.magazine, ammoId: item.ammoId, layers:item.layers, mag:item.mag, mods: item.mods, lit: item.lit, durability: item.durability, maxDurability: item.maxDurability, mode: item.mode, dark: item.dark });
    return;
  }
  pred.me.weapon = { ...item, cooldown: old ? switchTime : 0, reloading: 0, recoil: 0, sinceShot: 999, justFired: false, triggerHeld: true, jam: 0 };
}

/**
 * Predict one tick locally. Called by the client's fixed-step loop, right after the
 * command is built and queued for sending.
 */
export function predictTick(pred, cmd, map) {
  pred.pending.push(cmd);
  // Bound the history. Anything this old is never going to be acknowledged, and keeping
  // it would turn one bad connection into an unbounded array.
  if (pred.pending.length > NET.INPUT_HISTORY) pred.pending.shift();
  stepTravel(pred.me, cmd, map, SIM.DT);
  if (pred.me.weapon) stepWeapon(pred.me, cmd, SIM.DT);
}

/**
 * Fold an authoritative snapshot in.
 *
 * For your own actor this is rewind-and-replay: take the server's state, re-apply every
 * command the server had not seen yet, and see where that lands. If it materially differs
 * from where prediction currently thinks you are, take the server's answer.
 *
 * The epsilon matters. Snapshot positions are quantised, and floating point replay is not
 * bit-identical to the server's own arithmetic on a different machine, so a strict
 * comparison would "correct" you on every single snapshot - which looks exactly like the
 * rubber-banding it was meant to prevent.
 */
export function applySnapshot(pred, snap, map, nowMs) {
  pred.serverTick = snap.tick;
  pred.serverTickAt = nowMs;
  pred.ticksLeft = snap.ticksLeft;
  pred.phase = snap.phase;

  for (const a of snap.actors) {
    if (a.id === pred.youId) {
      pred.gesture = a.gesture;
      pred.me.hurtLeg=a.hurtLeg||0;
      reconcileSelf(pred, a, snap.ack, map, snap.self);
    } else {
      recordRemote(pred, a, snap.tick);
    }
  }

  // The position buffer can briefly hold the last known pose. A queued
  // extraction must not start during that hold after the shooter vanished.
  if(pred.remotes)for(const r of pred.remotes.values()){
    if((r.latest?.squadGun || r.latest?.enemyGun) && r.samples.at(-1)?.tick!==snap.tick){
      r.gunShots=null;
      r.latest={...r.latest,squadGun:null,enemyGun:null};
    }
  }

  if (snap.health) { pred.health = snap.health; pred.me.health = { parts: snap.health }; }
  pred.extract = snap.extract;
  if (snap.weapon) {
    pred.weaponState = snap.weapon;
    // The server's magazine is the real one. Prediction can drift when a shot is refused
    // for a reason only the server knows about - dead, or mid-sprint on its clock and not
    // on ours - and an ammo counter that disagrees with reality is worse than a late one.
    if (pred.me.weapon) {
      pred.me.weapon.mag = snap.weapon.mag;
      pred.me.weapon.ammoId = snap.weapon.ammoId || pred.me.weapon.ammoId;
      pred.me.weapon.layers = snap.weapon.layers;
      pred.me.weapon.reloading = snap.weapon.reloading;
      pred.me.weapon.durability = snap.weapon.durability;
      pred.me.weapon.mode = snap.weapon.mode;
      pred.me.weapon.jam = snap.weapon.jam;
      pred.me.weapon.needsRack = snap.weapon.needsRack || 0;
    }
  }
  if (snap.events && snap.events.length) {
    for (const e of snap.events) pred.freshEvents.push(e);
  }

  for (const ev of snap.sounds || []) {
    if (ev.kind === NOISE.WOUND) continue; // audible only, no extra HUD tracking
    pred.sounds.push({ ...ev, bornAt: nowMs, ears: snap.self?.ears || 0 });
  }
  const cutoff = nowMs - SOUND.MARKER_LIFETIME * 1000;
  while (pred.sounds.length && pred.sounds[0].bornAt < cutoff) pred.sounds.shift();
  while (pred.sounds.length > SOUND.MARKER_MAX) pred.sounds.shift();

  // Anyone who was not in this snapshot is either dead, disconnected, or - from M2 - no
  // longer visible. All three mean "stop drawing them", and the interpolation buffer
  // decides when by ageing out. See sampleRemote().
}

function reconcileSelf(pred, authoritative, ack, map, self) {
  // Drop commands the server has consumed. Everything left is what it has not seen.
  while (pred.pending.length && pred.pending[0].seq <= ack) pred.pending.shift();

  // Replay from the server's state on a scratch actor rather than on `me`, so a small
  // disagreement can be discarded without ever having moved the camera.
  const probe = makeActor({ id: pred.youId });
  probe.training = pred.me.training;
  restoreActor(probe, {
    x: authoritative.x, y: authoritative.y,
    vx: authoritative.vx, vy: authoritative.vy,
    aim: authoritative.aim,
    stance: authoritative.stance,
    stanceTo: authoritative.stanceTo,
    stanceT: authoritative.stanceT,
    peek: authoritative.peek, sprinting: authoritative.sprinting,
    z: authoritative.z,
    lastSeq: ack,
    // Injuries, breath and weight: a client that did not know it was limping would disagree
    // with the server on every step.
    ...(self || {}),
  });
  probe.alive = authoritative.alive;
  probe.weapon = pred.me.weapon;
  probe.busy = !!self?.busy;

  // A pending input may cross a stair. Resolve each subsequent command
  // on the new deck using the same stair geometry as the server.
  for (const cmd of pred.pending) stepTravel(probe, cmd, map, SIM.DT);
  pred.me.stairHeight = probe.stairHeight;

  if (self) {
    const m = pred.me;
    // None of these can cause a visible jump, so take them whether or not we moved apart.
    m.reserve = self.reserve; m.magSource = self.magSource; m.pain = self.pain; m.stim = self.stim; m.busy = self.busy; m.nvg = self.nvg;
    m.pulse = self.pulse; m.food = self.food; m.water = self.water; m.ears = self.ears;
    m.mobility = probe.mobility; m.noSprint = probe.noSprint; m.burden = probe.burden;
    m.stamina = probe.stamina; m.winded = probe.winded;
  }

  // The first fix is an adoption, not a correction: take it whole and do not record it.
  if (pred.awaitingFirstFix) {
    pred.awaitingFirstFix = false;
    restoreActor(pred.me, captureActor(probe));
    pred.me.alive = probe.alive;
    pred.stats.lastError = 0;
    return;
  }

  // Taking a stair changes z and nothing else, so distance alone reads it as perfect
  // agreement and the client never leaves the floor it was on.
  const error = probe.z !== pred.me.z ? 1 : dist(probe.x, probe.y, pred.me.x, pred.me.y);
  pred.stats.lastError = error;
  if (error > pred.stats.worstError) pred.stats.worstError = error;

  if (error > NET.RECONCILE_EPSILON) {
    pred.stats.reconciles++;
    pred.stats.replayed = pred.pending.length;
    restoreActor(pred.me, captureActor(probe));
    pred.me.alive = probe.alive;
  } else {
    // Within tolerance: keep the local version. Adopting the server's answer here would
    // introduce a sub-millimetre jump on every snapshot for no benefit at all.
    pred.me.peek = probe.peek;
    pred.me.alive = authoritative.alive;
  }
}

function recordRemote(pred, a, tick) {
  let r = pred.remotes.get(a.id);
  if (!r) {
    r = { id: a.id, samples: [], latest: a };
    pred.remotes.set(a.id, r);
  }
  // A slow render can receive several snapshots at once. Queue only
  // recent visible triggers. Never replay them after losing sight.
  const gun=a.squadGun || a.enemyGun;
  if(!gun)r.gunShots=null;
  else if(gun.fired && tick>(r.lastShot??-1)){
    r.lastShot=tick;
    (r.gunShots??=[]).push({tick,locked:gun.locked});
    if(r.gunShots.length>4)r.gunShots.shift();
  }
  r.latest = a;
  r.samples.push({ tick, ...a });
  // Two seconds of history is far more than the interpolation delay needs and leaves room
  // for the lag-compensation rewind at M3.
  const keep = Math.ceil(SIM.HZ * 2);
  while (r.samples.length > keep) r.samples.shift();
}

/**
 * Where a remote actor should be drawn right now.
 *
 * Renders at (newest server tick - delay), so there are normally two real samples
 * bracketing the render time and the result is interpolation rather than a guess. When
 * there are not - a stall, or someone who just appeared - it holds the last known sample
 * instead of extrapolating, because a wrong extrapolated position is worse than a
 * slightly stale true one.
 */
export function visibleRemote(r, renderTick) {
  const a=sampleRemote(r,renderTick);
  const state=r.latest?.enemyGun || r.latest?.squadGun;
  if(!a || !a.alive || a.perception!==2)return a;
  if(!state)return a.squadGun || a.enemyGun ? {...a,squadGun:null,enemyGun:null} : a;
  const shots=r.gunShots?.filter(s=>renderTick-s.tick<SIM.HZ*.25);
  r.gunShots=null;
  const pose={locked:state.locked,shots};
  return r.latest.enemyGun ? {...a,enemyGun:pose} : {...a,squadGun:pose};
}

export function sampleRemote(r, renderTick) {
  const s = r.samples;
  if (s.length === 0) return null;

  // ONCE THEY STOP BEING SENT, THEY STOP BEING DRAWN.
  //
  // With fog of war, an actor disappearing from snapshots is the normal case: they stepped
  // behind a wall. Holding the last known position on screen for as long as the buffer
  // survives would paint a ghost exactly where the player is no longer standing, which is
  // worse than showing nothing - it is the game telling you a lie you will act on. A short
  // hold absorbs one dropped packet; beyond that they are gone.
  const newest = s[s.length - 1].tick;
  if (renderTick > newest + VIEW.REMOTE_HOLD_TICKS) return null;

  if (s.length === 1 || renderTick <= s[0].tick) return s[0];
  if (renderTick >= newest) return s[s.length - 1];

  for (let i = s.length - 1; i > 0; i--) {
    if (s[i - 1].tick <= renderTick && renderTick <= s[i].tick) {
      const a = s[i - 1], b = s[i];
      const span = b.tick - a.tick;
      const t = span > 0 ? (renderTick - a.tick) / span : 0;
      return {
        id: a.id,
        z: b.z,
        vx: b.vx, vy: b.vy,
        x: lerp(a.x, b.x, t),
        y: lerp(a.y, b.y, t),
        // Angles must go the short way round, or a player crossing the -PI/+PI seam spins
        // a full turn on screen.
        aim: lerpAngle(a.aim, b.aim, t),
        alive: b.alive,
        stance: b.stance,
        peek: lerp(a.peek || 0,b.peek || 0,t), sprinting: b.sprinting, beam: b.beam,
        // Perception is not interpolated - it is a state, not a position. The newer
        // sample is what the server most recently said about how you know them.
        perception: b.perception,
        gesture: tweenPose(a.gesture,b.gesture,t),
        hurtLeg:b.hurtLeg||0,
      };
    }
  }
  return s[s.length - 1];
}

/**
 * The tick to render remotes at: the newest snapshot's tick, minus the interpolation
 * delay, plus however long it has been since that snapshot landed. The last term is what
 * keeps other players moving smoothly between snapshots instead of stepping 15 times a
 * second.
 */
export function renderTickFor(pred, nowMs) {
  const sinceSnapshot = (nowMs - pred.serverTickAt) / 1000 * SIM.HZ;
  const delay = VIEW.INTERP_DELAY_SNAPSHOTS * (SIM.HZ / NET.SNAPSHOT_HZ);
  return pred.serverTick + sinceSnapshot - delay;
}

/** Remotes with no sample newer than this many ticks are stale and stop being drawn. */
export function pruneRemotes(pred, renderTick, maxAgeTicks = Math.round(SIM.HZ * 0.5)) {
  for (const [id, r] of pred.remotes) {
    const newest = r.samples.length ? r.samples[r.samples.length - 1].tick : -Infinity;
    if (renderTick - newest > maxAgeTicks) pred.remotes.delete(id);
  }
}
