/**
 * What somebody is pointing at. A choice made before the trigger, never after: where the round lands is up to the round.
 *
 * The middle of the body, and not the same spot of it every time: belt to breastbone, a new one for each burst. The start of a
 * fight goes low, at the easiest thing to hit. Round a corner it is whatever sticks out, and that is a shoulder and an arm as
 * much as it is a head. Now and then somebody who knows what they are doing, has had a good look and has a target that keeps
 * still goes for the head. How often is AIMING in shared/tuning.js, and a level makes it likelier.
 */
import { anatomy, between, incline, ground } from '../../shared/sim/anatomy.js';
import { shoulderOf, STANCE } from '../../shared/sim/actor.js';
import { tension } from '../../shared/sim/strain.js';
import { spreadOf } from '../../shared/sim/weapon.js';
import { BTN } from '../../shared/sim/commands.js';
import { SIM, AIMING } from '../../shared/tuning.js';
import { angleDelta } from '../../shared/core/mathx.js';
import { sees } from './tactics.js';

const now = (raid) => raid.world.tick * SIM.DT, middle = (s) => between(s.start, s.end, 0.5), HEAD = new Set(['head', 'neck']);
/** What a round would find first if it found anything: the bigger it is, the likelier they are to go for it. */
const size = (s) => s.r * (s.r + Math.hypot(s.end[0] - s.start[0], s.end[1] - s.start[1], s.end[2] - s.start[2]));

function choose(raid, bot, o) {
  const a = bot.actor, d = Math.hypot(o.x - a.x, o.y - a.y), calm = bot.onTarget > AIMING.LOOK && Math.hypot(o.vx, o.vy) < AIMING.STILL && d < AIMING.NEAR && tension(a) < AIMING.SHAKEN;
  const chance = bot.kind === 'boss' ? AIMING.HEAD_BOSS : AIMING.HEAD * (1 + (a.skill || 0) / 10) * (bot.kind === 'scav' ? 0.5 : 1);
  return { id: o.id, stance: o.stance, until: now(raid) + raid.rng.range(...AIMING.KEEP), head: calm && raid.rng.chance(chance), up: raid.rng.range(...(bot.onTarget < AIMING.LOOK ? AIMING.LOW : AIMING.MIDDLE)), pick: raid.rng.next() };
}

/** [x, y, height] of what this one is trying to hit. */
export function markOn(raid, bot, o) {
  const a = bot.actor, from = shoulderOf(a), parts = anatomy(raid.map, o), part = (n) => parts.find((s) => s.part === n);
  let m = bot.mark; if (!m || m.id !== o.id || m.stance !== o.stance || now(raid) > m.until) m = bot.mark = choose(raid, bot, o);
  if (!o.peek || sees(raid, from, o)) {
    if (m.head) return middle(part('head'));
    // Flat on the ground and facing you there is no chest, only a head between two shoulders. A shoulder it is.
    if (o.stance === STANCE.PRONE && Math.cos(angleDelta(o.aim, Math.atan2(a.y - o.y, a.x - o.x))) > 0.7) return middle(part(m.pick < 0.5 ? 'leftShoulder' : 'rightShoulder'));
    const at = between(part('stomach').start, part('thorax').end, m.up); if (o.stance === STANCE.PRONE) return at;
    // Aim low. The wider the gun throws them at this distance, the lower, so what goes high goes into a chest. Not lower than a knee.
    const neck = part('neck'), wide = spreadOf(a, { buttons: BTN.ADS }) * Math.hypot(o.x - a.x, o.y - a.y);
    at[2] = Math.max(part('leftThigh').end[2], Math.min(at[2], neck.start[2] - neck.r - wide * AIMING.UNDER)); return at;
  }
  const out = parts.filter((s) => { const [x, y] = middle(s); return sees(raid, from, { x, y, z: o.z }); }), body = out.filter((s) => !HEAD.has(s.part));
  if (m.head || !body.length) return middle(out.find((s) => s.part === 'head') || part('head'));
  let n = m.pick * body.reduce((k, s) => k + size(s), 0); for (const s of body) if ((n -= size(s)) <= 0) return middle(s);
  return middle(body.at(-1));
}

/**
 * Is the gun swinging about too much to be worth a round at this distance? On the run, or with the last few rounds still in the
 * shoulder, the cone is a metre across at ten: it hits by luck, and as likely a neck as anything. They wait for it. What the gun
 * does at its steadiest in these hands is not held against anybody, so a shotgun is a shotgun. Locals are not so particular, and
 * nobody is with rounds coming in (`pressed`): then something going back is worth more than something that hits.
 */
export function tooWild(bot, cmd, d, pressed = false) {
  const a = bot.actor, w = a.weapon; if (d < AIMING.POINT_BLANK) return false;
  const best = spreadOf({ ...a, vx: 0, vy: 0, winded: false, weapon: { ...w, recoil: 0, preKick: 0, justFired: false } }, { buttons: cmd.buttons | BTN.ADS });
  return (spreadOf(a, cmd) - best) * d > AIMING.WIDE * (bot.kind === 'scav' ? AIMING.LOCAL : 1) * (pressed ? AIMING.PRESSED : 1);
}

/**
 * Nobody to point at: they were there a moment ago, or it came from over there. Then it is at the height of a waist, so far
 * out as that was, or AIMING.GUESS metres. Level from the shoulder is the height of a neck, and the blindest round in the
 * game was the likeliest to kill.
 */
export function levelAt(raid, a, at) {
  const p = at && (at.z || 0) === (a.z || 0) && Math.abs(angleDelta(a.aim, Math.atan2(at.y - a.y, at.x - a.x))) < 0.5 ? at : { x: a.x + Math.cos(a.aim) * AIMING.GUESS, y: a.y + Math.sin(a.aim) * AIMING.GUESS, z: a.z };
  return incline(raid.map, a, p.x, p.y, ground(raid.map, p) + AIMING.WAIST);
}
