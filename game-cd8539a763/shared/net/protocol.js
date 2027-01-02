import { NET, SIM } from '../tuning.js';
import { decodePose } from '../sim/gestures.js';
/**
 * The wire protocol.
 *
 * JSON, deliberately, for as long as it stays cheap enough: a raid carries tens of actors
 * and not hundreds, and being able to read a packet in a console during a desync is worth
 * more than the bytes. The quantisation below is where the real saving is, and it is also
 * what makes the format binary-ready later - swapping the transport means rewriting
 * encode/decode here and nothing else.
 *
 * PRECISION IS A CORRECTNESS CONCERN, NOT A BANDWIDTH ONE. Positions round-trip at 1/1024
 * of a metre, roughly a millimetre. That has to stay comfortably finer than
 * NET.RECONCILE_EPSILON or every snapshot would look like a disagreement to the client and
 * it would rewind and replay its whole input history, every frame, forever.
 */

import { NOISE } from '../sim/sound.js';
import { PARTS } from '../items/armour.js';

// Optional seventh gunshot field. Older clients use the same six-field prefix.
const reportTone = (kind,n)=>kind===NOISE.GUNSHOT && Number.isInteger(n) && n>=0 && n<=255;
const directional = (kind, dir) => kind === NOISE.GUNSHOT && (dir === 1 || dir === 0 || dir === -1);

/** Client to server. */
export const C2S = {
  HELLO: 'hi',
  COMMANDS: 'c',
  PONG: 'po',
  /** A request that wants an answer: { t, i: id, op, ...args }. Everything but input. */
  ASK: 'q',
};

/** Server to client. */
export const S2C = {
  STAGE: 'stage',
  WELCOME: 'w',
  SNAPSHOT: 's',
  PING: 'pi',
  BYE: 'bye',
  /** { t, i, err?, data? } */
  ANSWER: 'r',
  PROFILE: 'p',
  /** Your raid inventory changed. */
  KIT: 'k',
  /** Things on the ground you can now see, or can now see are gone. */
  CONTROLS: 'controls',
  GROUND: 'g',
  /** An open container's contents. */
  OPENED: 'o',
  /** What somebody looks like, sent once when you first perceive them. */
  LOOKS: 'l',
  /** Your raid is over: how, and what it cost. */
  RESULT: 'e',
  NOTE: 'n',
  /** The people you are going in with, on the menu. */
  SQUAD: 'sq',
  FLEA_CHANGED: 'fc',
  /** Somebody in your squad is pointing at a place. */
  MARK: 'mk',
  /** Whose eyes you are seeing through now that it is over for you, or nobody's. */
  WATCH: 'wt',
};

export const POS_SCALE = 1024;
export const VEL_SCALE = 256;
export const ANG_SCALE = 2048;

const qi = (v, s) => Math.round(v * s);
const uq = (v, s) => v / s;

/**
 * The per-actor payload. Kept as a flat array rather than an object: at fifteen snapshots
 * a second with twenty actors, the key names are most of the packet.
 *
 * Layout: [id, x, y, vx, vy, aim, flags]
 *
 * flags packs actor state into one integer:
 *   bit  0     alive
 *   bits 1-2   stance
 *   bit  3     sprinting
 *   bits 4-5   stanceTo   - the stance being moved toward
 *   bits 6-9   stanceT    - transition progress, in sixteenths
 *   bits 10-12 z          - which storey they are on
 *
 *   bits 13-16 signed lean in 8 cm steps (zero in old packets)
 *   bits 17-18 a limp, and bit 19 a laser lit only while aiming: added per viewer, below
 *
 * The stance fields are here for RECONCILIATION, not for drawing. Stance affects movement
 * speed, so a client that resets a player's position from a snapshot but keeps its own
 * idea of how far through a crouch they were will replay the following commands at the
 * wrong speed and immediately disagree again.
 */
const STANCE_T_STEPS = 15;

export function packActor(a) {
  const flags =
    (a.alive ? 1 : 0) |
    ((a.stance & 3) << 1) |
    (a.sprinting ? 8 : 0) |
    ((a.stanceTo & 3) << 4) |
    (Math.round(Math.min(1, Math.max(0, a.stanceT)) * STANCE_T_STEPS) << 6) |
    (((a.z || 0) & 7) << 10) |
    ((Math.round((a.peek || 0) / .08) & 15) << 13);
  return [
    a.id,
    qi(a.x, POS_SCALE), qi(a.y, POS_SCALE),
    qi(a.vx, VEL_SCALE), qi(a.vy, VEL_SCALE),
    qi(a.aim, ANG_SCALE),
    flags,
  ];
}

export function unpackActor(p) {
  const flags = p[6];
  return {
    id: p[0],
    x: uq(p[1], POS_SCALE), y: uq(p[2], POS_SCALE),
    vx: uq(p[3], VEL_SCALE), vy: uq(p[4], VEL_SCALE),
    aim: uq(p[5], ANG_SCALE),
    alive: (flags & 1) !== 0,
    stance: (flags >> 1) & 3,
    sprinting: (flags & 8) !== 0,
    stanceTo: (flags >> 4) & 3,
    stanceT: ((flags >> 6) & 15) / STANCE_T_STEPS,
    z: (flags >> 10) & 7,
    peek: ((flags << 15) >> 28) * .08, // sign-extend bits 13–16
    beam: (flags & 1 << 19) !== 0,
  };
}

/**
 * Build a snapshot for one viewer.
 *
 * `perception` is the interest set: a Map of actor id -> SEEN level, from
 * shared/sim/vision.js. Anyone absent from it is absent from the packet entirely - not
 * flagged as hidden, not sent with a stale position, ABSENT. That is the whole
 * anti-wallhack, and it only works because it happens here rather than in the renderer.
 *
 * Passing null means "everyone", which is only ever correct in tests. Shipping it would
 * hand every position to every client, so test/suites/interest.js asserts the raid does
 * not.
 *
 * `sounds` are already filtered and fuzzed for this listener by shared/sim/sound.js.
 */
export function makeSnapshot(world, viewer, perception, sounds = [], events = [], mates = [], witnessedShots) {
  const animated=new Set();
  const actors = [];
  for (const [id, a] of world.actors) {
    if (id !== viewer.id && perception && !perception.has(id)) continue;
    const packed = packActor(a);
    // How this viewer perceives them: seen properly, or merely sensed nearby. The client
    // draws those two differently, and it cannot infer the difference for itself.
    packed.push(perception ? (perception.get(id) || 0) : 2);
    // Two spare bits describe only the visible limp. Do not broadcast
    // health, unseen actors or even a gait for stationary silhouettes.
    if(packed[7]===2&&a.alive&&a.health?.parts&&!a.pain&&Math.hypot(a.vx,a.vy)>.04){
      const damaged=k=>a.health.parts[k]?.fractured||a.health.parts[k]?.blacked;
      if(damaged('leftThigh')||damaged('leftCalf')||damaged('leftFoot'))packed[6]|=1<<17;
      else if(damaged('rightThigh')||damaged('rightCalf')||damaged('rightFoot'))packed[6]|=1<<18;
    }
    // Lit because they are aiming. Said only of a gun set that way, and only to somebody who sees them.
    if(packed[7]===2&&a.aiming&&a.weapon?.lit==='aim'&&!a.weapon.dark)packed[6]|=1<<19;
    // Bits 20 and 23 distinguish squad and enemy presentation. Only
    // transmit the visible slide position and a single trigger per volley.
    // A null interest set (debug snapshots) is not evidence of visibility.
    if(perception && packed[7]===2 && id!==viewer.id && a.alive && a.weapon){
      const mate=mates.some(m=>m.actor.id===id);
      packed[6]|=mate ? 1<<20 : 1<<23;
      if(a.weapon.id.startsWith('pistol-') && a.weapon.mag===0)packed[6]|=1<<21;
      const age=world.tick-a.firedAt;
      const fired=age>0 && age<=SIM.HZ/NET.SNAPSHOT_HZ && a.weapon.sinceShot<1/NET.SNAPSHOT_HZ &&
        (mate || witnessedShots?.get(id)===a.firedAt);
      if(fired)packed[6]|=1<<22;
      if(mate || fired)animated.add(id);
    }
    actors.push(packed);
  }

  const msg = {
    t: S2C.SNAPSHOT,
    k: world.tick,
    a: viewer.lastSeq,          // acknowledged command sequence, for reconciliation
    l: world.ticksLeft,
    p: world.phase === 'running' ? 0 : 1,
    e: actors,
  };
  if (events && events.length) msg.v = events.map(e=>{
    const row=packEvent(e);
    if(e.kind===EVENT.SHOT && e.first && animated.has(e.shooterId))row[6]|=8;
    // A shooter's hit confirmation may concern somebody behind cover.
    // Only associate a rig when that exact target is in full view.
    if(e.kind===EVENT.HIT&&!e.killed&&perception?.get(e.targetId)===2&&world.actors.get(e.targetId)?.alive)
      row.push(e.targetId);
    return row;
  });
  if (sounds.length) {
    msg.n = sounds.map((s) => {
      const row = [qi(s.x, POS_SCALE), qi(s.y, POS_SCALE), s.kind, Math.round(s.strength * 255), s.z || 0, s.tag || 0];
      if (directional(s.kind, s.direction)) row.push(s.direction);
      if (reportTone(s.kind,s.tone)) { if(row.length===6)row.push(null); row.push(s.tone); }
      if(animated.has(s.slideSource)){while(row.length<8)row.push(null);row.push(1);}
      return row;
    });
  }

  // YOUR OWN body and gun, in full. Nobody else's - what another player has left in their
  // magazine, or how close they are to bleeding out, is exactly the sort of thing a
  // modified client would love to draw on screen.
  if (viewer.health) msg.h = packHealth(viewer.health);
  if (viewer.weapon) msg.w = packWeapon(viewer.weapon);
  msg.y = packSelf(viewer);

  return msg;
}

/**
 * The parts of your own state that prediction needs and nobody else may have. Mobility is
 * here because an injured client that did not know it was slow would disagree with the
 * server on every single step.
 */
export function packSelf(a) {
  return [
    Math.round(a.mobility * 1000), a.noSprint ? 1 : 0, Math.round(a.stamina * 10000), a.winded ? 1 : 0,
    Math.round(a.burden * 100), a.reserve === null ? -1 : a.reserve, Math.round(a.stairCooldown * 100),
    Math.round(a.pain), Math.round(a.stim), a.busy ? 1 : 0,
    Math.round(a.pulse * 1000), Math.ceil(a.food), Math.ceil(a.water), Math.round(a.ears * 1000), a.magSource || null,
    ...(a.stairHeight || a.nvg ? [Math.round((a.stairHeight || 0) * 1000), ...(a.nvg ? [1] : [])] : []),
  ];
}
export function unpackSelf(y) {
  return {
    mobility: y[0] / 1000, noSprint: !!y[1], stamina: y[2] / 10000, winded: !!y[3], burden: y[4] / 100,
    reserve: y[5] < 0 ? null : y[5], stairCooldown: y[6] / 100, pain: y[7], stim: y[8], busy: !!y[9],
    pulse: (y[10] || 0) / 1000, food: y[11] ?? 100, water: y[12] ?? 100, ears: (y[13] || 0) / 1000, magSource: y[14] || null, stairHeight: (y[15] || 0) / 1000, nvg: !!y[16],
  };
}

/**
 * Health on the wire: one flat array of per-part [hp, flags, max].
 *
 * hp is rounded to whole points - the HUD shows integers and the tenth of a point a bleed
 * has taken off since the last snapshot is not information anybody can act on.
 * flags: bit0 blacked, bits1-2 bleed, bit3 fractured.
 */
export function packHealth(h) {
  const out = [];
  for (const part of PARTS) {
    const p = h.parts[part];
    out.push(
      Math.round(p.hp),
      (p.blacked ? 1 : 0) | ((p.bleed & 3) << 1) | (p.fractured ? 8 : 0),
      Math.round(p.max),
    );
  }
  return out;
}

export function unpackHealth(arr) {
  const parts = {};
  for (let i = 0; i < PARTS.length; i++) {
    const flags = arr[i * 3 + 1];
    parts[PARTS[i]] = {
      hp: arr[i * 3],
      max: arr[i * 3 + 2],
      blacked: (flags & 1) !== 0,
      bleed: (flags >> 1) & 3,
      fractured: (flags & 8) !== 0,
    };
  }
  return parts;
}

export function packWeapon(w) {
  return [w.mag, Math.round(w.reloading * 100), Math.round(w.durability), w.mode === 'auto' ? 1 : w.mode === 'burst' ? 2 : 0, Math.round(w.jam * 100), w.ammoId, ...(w.needsRack ? [w.layers??null,w.needsRack] : w.layers ? [w.layers] : [])];
}

export function unpackWeapon(a) {
  return { mag: a[0], ammoId:a[5], layers:a[6]??undefined, ...(a[7]>0 && a[7]<=1?{needsRack:a[7]}:{}), reloading: a[1] / 100, durability: a[2], mode: a[3] === 2 ? 'burst' : a[3] ? 'auto' : 'semi', jam: (a[4] || 0) / 100 };
}

export function readSnapshot(msg) {
  return {
    tick: msg.k,
    ack: msg.a,
    ticksLeft: msg.l,
    phase: msg.p ? 'over' : 'running',
    /** Round-trip time in ms as the server measured it. Absent in tests. */
    rtt: msg.r || 0,
    actors: msg.e.map((p) => {
      const a = unpackActor(p);
      a.perception = p.length > 7 ? p[7] : 2;
      if (p[8]) a.gesture = decodePose(p[8]);
      if(a.perception===2){
        if(a.alive && (p[6]&((1<<20)|(1<<23)))){
          const state={locked:!!(p[6]&(1<<21)),fired:!!(p[6]&(1<<22))};
          if(p[6]&(1<<23))a.enemyGun=state;
          else a.squadGun=state;
        }
        if(p[6]&(3<<17))a.hurtLeg=p[6]&(1<<17)?-1:1;
        if(!a.alive&&p[9])a.fallVisual=p[9];
      }
      return a;
    }),
    sounds: (msg.n || []).map((s) => ({
      x: uq(s[0], POS_SCALE), y: uq(s[1], POS_SCALE), kind: s[2], strength: s[3] / 255,
      z: s[4] || 0, tag: s[5] || 0,
      ...(directional(s[2], s[6]) ? {direction: s[6]} : {}),
      ...(s[2]===NOISE.GUNSHOT && s[8]===1 ? {slideLocked:true} : {}),
      ...(reportTone(s[2],s[7]) ? {tone:s[7]} : {}),
    })),
    health: msg.h ? unpackHealth(msg.h) : null,
    weapon: msg.w ? unpackWeapon(msg.w) : null,
    self: msg.y ? unpackSelf(msg.y) : null,
    /** Seconds stood in an exit so far. */
    extract: (msg.x || 0) / 100,
    /** Your squad, wherever they are: they have radios. how: 0 out there, 1 got away, 2 dead, 3 down. `need`: 1 if you have something here and now that would help. */
    foul:msg.foul,vitals:msg.vitals,tools:msg.tools,
    mates: (msg.q || []).map((q) => ({ id: q[0], n: q[1], name: q[2], x: uq(q[3], POS_SCALE), y: uq(q[4], POS_SCALE), z: q[5], health: q[6] / 100, how: q[7], left: q[8] || 0, need: q[9] || 0, ...(q[10]?{stable:true}:{}) })),
    /** Which of those work for you, and what they have been told: bit 0 stay here, bit 1 hold fire. */
    hires: (msg.ho || []).map(([id, o]) => ({ id, hold: !!(o & 1), quiet: !!(o & 2) })),
    /** You are down: seconds left, and whether somebody is getting you up. */
    down: msg.d ? { left: msg.d[0], helped: !!msg.d[1] } : null,
    ...(msg.cam ? { camera: msg.cam } : {}),
    ...(msg.dv ? { devices: msg.dv } : {}),
    ...(msg.gn ? { grenades: msg.gn } : {}),
    events: (msg.v || []).map(unpackEvent),
  };
}

/**
 * Combat events: shots, impacts, and being hit.
 *
 * Events rather than state, for the same reason sounds are: a tracer exists for a moment
 * and then it is gone, and a round crosses this map in a tenth of a second, so networking
 * the projectile itself would cost far more than describing the shot once.
 *
 * WHAT EACH VIEWER GETS IS FILTERED THE SAME WAY EVERYTHING ELSE IS. You see a muzzle flash
 * if you could see the shooter, an impact if you could see where it landed, and you are
 * always told about damage to your own body. Sending every tracer to everybody would draw a
 * map of exactly where every player is standing.
 */
export const EVENT = { SHOT: 0, IMPACT: 1, HIT: 2, DEATH: 3, BURN: 4 };

export function packEvent(e) {
  const head = [e.kind, qi(e.x, POS_SCALE), qi(e.y, POS_SCALE), e.z || 0];
  switch (e.kind) {
    // One tick of one round's flight: from here to there. `first` marks the muzzle end.
    case EVENT.SHOT:
      return [...head, qi(e.x2, POS_SCALE), qi(e.y2, POS_SCALE), (e.tracer ? 1 : 0) | (e.first ? 2 : 0) | (e.mine ? 4 : 0)];
    case EVENT.IMPACT:
      return [...head, e.mat || 0, qi(e.dir || 0, 100), Math.round((e.strength || 0) * 255)];
    case EVENT.HIT:
      // Where, how hard, what became of it - and for you, which way it came from.
      return [...head, e.part, Math.round(e.damage),
        (e.blocked ? 1 : 0) | (e.fragmented ? 2 : 0) | (e.deflected ? 4 : 0)
        | (e.killed ? 8 : 0) | (e.onMe ? 16 : 0) | (e.mine ? 32 : 0), qi(e.dir || 0, 100)];
    case EVENT.DEATH:
      return [...head, e.actorId, e.part || 0];
    default:
      return head;
  }
}

export function unpackEvent(a) {
  const kind = a[0];
  const base = { kind, x: uq(a[1], POS_SCALE), y: uq(a[2], POS_SCALE), z: a[3] };
  if (kind === EVENT.SHOT) {
    return { ...base, x2: uq(a[4], POS_SCALE), y2: uq(a[5], POS_SCALE), tracer: !!(a[6] & 1), first: !!(a[6] & 2), mine: !!(a[6] & 4), ...(a[6]&8 ? {squadShot:true} : {}) };
  }
  if (kind === EVENT.IMPACT) return { ...base, mat: a[4], dir: uq(a[5], 100), strength: (a[6] || 0) / 255 };
  if (kind === EVENT.HIT) {
    const f = a[6];
    return {
      ...base, part: a[4], damage: a[5], ...(a[8]!=null?{targetId:a[8]}:{}),
      blocked: !!(f & 1), fragmented: !!(f & 2), deflected: !!(f & 4),
      killed: !!(f & 8), onMe: !!(f & 16), mine: !!(f & 32), dir: uq(a[7], 100),
    };
  }
  if (kind === EVENT.DEATH) return { ...base, actorId: a[4], part: a[5] };
  return base;
}

/** One squadmate, for the others. */
export const packMate = (id, n, name, a, health, how, left = 0, need = 0, stable=false) => [id, n, name, qi(a.x, POS_SCALE), qi(a.y, POS_SCALE), a.z || 0, Math.round(health * 100), how, ...(stable?[left,need,1]:left || need ? [left, need] : [])];

/** Commands are sent in small batches so one dropped packet does not lose one tick. */
export function packCommands(cmds) {
  return {
    t: C2S.COMMANDS,
    c: cmds.map((c) => [c.seq, qi(c.mx, 127), qi(c.my, 127), qi(c.aim, ANG_SCALE), c.buttons, qi(c.pitch || 0, ANG_SCALE)]),
  };
}

export function readCommands(msg) {
  if (!msg || !Array.isArray(msg.c)) return [];
  return msg.c.map((p) => ({
    seq: p[0],
    mx: uq(p[1], 127),
    my: uq(p[2], 127),
    aim: uq(p[3], ANG_SCALE),
    buttons: p[4],
    pitch: Number.isFinite(p[5]) ? uq(p[5], ANG_SCALE) : 0,
  }));
}

export function encode(msg) { return JSON.stringify(msg); }

/** Never throws. A malformed frame from the wire is a disconnect, not a crash. */
export function decode(text) {
  try {
    const m = JSON.parse(text);
    return m && typeof m === 'object' && typeof m.t === 'string' ? m : null;
  } catch {
    return null;
  }
}
