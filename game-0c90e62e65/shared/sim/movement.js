/**
 * Ground movement.
 *
 * THIS FUNCTION IS THE CONTRACT BETWEEN SERVER AND CLIENT. The server calls it to decide
 * where a player really is; the client calls it on the same command to guess. If the two
 * ever disagree - a stray Math.random, a value read from the wall clock, a branch on
 * something only one side knows - the player rubber-bands and nobody can tell you why.
 *
 * So: stepActor is PURE with respect to its arguments. No time source, no randomness, no
 * shared mutable state beyond the actor it is handed. test/suites/movement.js asserts
 * determinism by running the same command stream twice and comparing bit for bit.
 */

import { MOVE, BODY, SIM, REST_GUN } from '../tuning.js';
import { STANCE, STANCE_SPEED } from './actor.js';
import { BTN, held } from './commands.js';
import { isOpaque, MAT } from './materials.js';
import { castRay, circleFits, resolveCircle } from './grid.js';
import { wrapAngle, angleDelta } from '../core/mathx.js';

// Lean only if the adjacent sight lines disagree. This finds the open
// side of a nearby edge without pulling the player around a flat wall.
const REACH = BODY.PEEK;
function stepLean(a,cmd,grid,dt) {
  // Everybody else leans only when their driver says so: walking past a wall is not a fight.
  if (a.kind !== 'player' && !a.leans || a.sprinting || a.busy || a.health?.down ||
      a.stance === STANCE.PRONE || a.stanceTo === STANCE.PRONE || !a.weapon || a.weapon.reloading) return 0;
  const dx=Math.cos(a.aim), dy=Math.sin(a.aim);
  let target=0;
  // At rest, keep the existing side only while the same corner supports it.
  // A fresh lean (or changing sides) still requires movement or aiming.
  const active=held(cmd,BTN.ADS) || isMoving(a);
  if (active || a.peek) {
    const blocked=side=>castRay(grid,a.x-dy*side,a.y+dx*side,dx,dy,BODY.CORNER_RANGE,isOpaque).hit;
    const left=blocked(-REACH), right=blocked(REACH);
    if (left!==right) {
      const side=left ? REACH : -REACH;
      if (active || side*a.peek>0) target=side;
    }
  }
  const rate=dt*BODY.LEAN_SPEED;
  const next=a.peek+Math.max(-rate,Math.min(rate,target-a.peek));
  if (Math.abs(next)<.001) return 0;
  // Reach is less than BODY.RADIUS. The entire lateral segment starts
  // inside the free footprint, and the head must also fit at the end.
  const x=a.x-dy*next, y=a.y+dx*next;
  return circleFits(grid,x,y,BODY.HEAD_RADIUS) ? next : 0;
}

/** Which stance the buttons are asking for. Prone wins over crouch if somehow both. */
function requestedStance(cmd) {
  if (held(cmd, BTN.PRONE)) return STANCE.PRONE;
  if (held(cmd, BTN.CROUCH)) return STANCE.CROUCH;
  return STANCE.STAND;
}

/**
 * Movement speed multiplier for moving at an angle to where you are looking.
 *
 * Full speed straight ahead, MOVE.STRAFE_FACTOR sideways, MOVE.BACKPEDAL_FACTOR straight
 * back, smoothly blended between. This is what makes a push a commitment: you cannot
 * retreat as fast as you advanced, so choosing to enter a room is choosing to be there.
 */
export function directionalFactor(aim, moveAngle) {
  const c = Math.cos(angleDelta(aim, moveAngle));
  return c >= 0
    ? MOVE.STRAFE_FACTOR + (1 - MOVE.STRAFE_FACTOR) * c
    : MOVE.STRAFE_FACTOR + (MOVE.BACKPEDAL_FACTOR - MOVE.STRAFE_FACTOR) * -c;
}

/**
 * Advance one actor by one command over `dt` seconds.
 *
 * `dt` is passed rather than read from tuning so the tests can step at odd sizes, but in
 * play it is always SIM.DT on both sides - a client that predicts at a different dt to
 * the server will drift even with identical code.
 */
export function stepActor(actor, cmd, grid, dt = SIM.DT) {
  if (!actor.alive) {
    actor.peek = 0; actor.vx = 0; actor.vy = 0; actor.sprinting = actor.jogging = false;
    actor.lastSeq = cmd.seq;
    return actor;
  }

  actor.aiming = !!held(cmd, BTN.ADS);
  const still = actor.aiming && actor.weapon && !actor.fallen && !actor.health?.down &&
    actor.stance!==STANCE.PRONE && !cmd.mx && !cmd.my && Math.hypot(actor.vx,actor.vy)<REST_GUN.MAX_SPEED;
  // Aiming away from the sill breaks contact after the last supported step.
  const support = angle => {
    const hit=castRay(grid,actor.x,actor.y,Math.cos(angle),Math.sin(angle),REST_GUN.REACH);
    return hit.hit && (hit.mat===MAT.LOW || hit.mat===MAT.GLASS);
  };
  const turn=REST_GUN.TURN*dt;
  actor.aim=wrapAngle(still && support(actor.aim)
    ? actor.aim+Math.max(-turn,Math.min(turn,angleDelta(actor.aim,cmd.aim))) : cmd.aim);
  actor.rested=!!still && support(actor.aim);

  // --- stance ------------------------------------------------------------------
  const want = requestedStance(cmd);
  if (want !== actor.stanceTo) {
    actor.stanceTo = want;
    actor.stanceT = 0;
  }
  if (actor.stanceT < 1) {
    actor.stanceT = Math.min(1, actor.stanceT + dt / MOVE.STANCE_TIME);
    if (actor.stanceT >= 1) actor.stance = actor.stanceTo;
  }
  // While changing stance you move at the SLOWER of the two. Standing up out of prone is
  // not a free escape, and dropping prone does not instantly buy you crouch speed.
  const stanceSpeed = actor.stanceT < 1
    ? Math.min(STANCE_SPEED[actor.stance], STANCE_SPEED[actor.stanceTo])
    : STANCE_SPEED[actor.stance];

  // --- desired velocity --------------------------------------------------------
  const mag = Math.hypot(cmd.mx, cmd.my);
  let desiredX = 0, desiredY = 0;
  let sprinting = false, jogging = false;

  if (mag > 1e-6) {
    const moveAngle = Math.atan2(cmd.my, cmd.mx);

    let speed = stanceSpeed;
    if (held(cmd, BTN.WALK)) {
      speed = Math.min(speed, MOVE.SPEED_SLOW);
    } else if (
      held(cmd, BTN.SPRINT) &&
      !actor.noSprint && !actor.winded &&
      actor.stance === STANCE.STAND && actor.stanceT >= 1
    ) {
      // Sprint only forward-ish. Without the cone check, sprint is a free strafe and
      // nobody ever walks; with it, sprinting means giving up your angle. Facing any
      // other way you jog: quicker than a walk, and the gun stays up.
      sprinting = Math.abs(angleDelta(actor.aim, moveAngle)) < MOVE.SPRINT_AIM_CONE;
      jogging = !sprinting && !held(cmd, BTN.ADS);
      if (sprinting || jogging) speed = (sprinting ? MOVE.SPEED_SPRINT : MOVE.SPEED_JOG) * (actor.training?.speed || 1);
    }
    if (!sprinting && held(cmd, BTN.ADS)) speed = Math.min(speed, MOVE.SPEED_ADS);

    // The directional penalty applies to every gait except a committed sprint, which is
    // already constrained to point roughly where you look.
    const factor = sprinting ? 1 : directionalFactor(actor.aim, moveAngle);
    // Injuries and the weight of what you are wearing, flattened onto the actor as a single
    // multiplier by whoever owns them. Movement itself stays ignorant of why you are slow.
    if(grid.relief){
      const elevation=t=>{
        const x=Math.floor(actor.x+Math.cos(moveAngle)*t),y=Math.floor(actor.y+Math.sin(moveAngle)*t);
        return grid.relief[y*grid.w+x]||0;
      };
      const grade=(elevation(3)-elevation(-3))/60;
      speed*=1-Math.min(.16,Math.max(-.04,grade*.45));
    }
    const target = speed * factor * (actor.mobility ?? 1) * Math.min(1, mag);
    desiredX = Math.cos(moveAngle) * target;
    desiredY = Math.sin(moveAngle) * target;
  }

  actor.sprinting = sprinting; actor.jogging = jogging;

  // Breath lives here, not in the health system, because the tick you run out changes how
  // far you move - so prediction has to reach the same answer.
  if (sprinting || jogging) {
    actor.stamina -= (dt / MOVE.SPRINT_SECONDS) * actor.burden * (sprinting ? 1 : MOVE.JOG_BREATH);
    if (actor.stamina <= 0) { actor.stamina = 0; actor.winded = true; }
  } else if (actor.stamina < 1) {
    actor.stamina = Math.min(1, actor.stamina + dt / MOVE.RECOVER_SECONDS);
    if (actor.winded && actor.stamina >= MOVE.WINDED_UNTIL) actor.winded = false;
  }

  // --- accelerate toward it ----------------------------------------------------
  const rate = (desiredX === 0 && desiredY === 0) ? MOVE.FRICTION : MOVE.ACCEL;
  const dvx = desiredX - actor.vx;
  const dvy = desiredY - actor.vy;
  const dvLen = Math.hypot(dvx, dvy);
  const maxStep = rate * dt;
  if (dvLen <= maxStep || dvLen < 1e-9) {
    actor.vx = desiredX; actor.vy = desiredY;
  } else {
    actor.vx += (dvx / dvLen) * maxStep;
    actor.vy += (dvy / dvLen) * maxStep;
  }

  // --- integrate and resolve ---------------------------------------------------
  const px = actor.x, py = actor.y;
  const [rx, ry] = resolveCircle(grid, px + actor.vx * dt, py + actor.vy * dt, BODY.RADIUS);
  actor.x = rx;
  actor.y = ry;

  // Rebuild velocity from what actually happened. Without this an actor walking into a
  // wall keeps its stored velocity, slides nowhere, then lurches the instant the wall
  // ends - and worse, the client and server disagree about the stored value forever.
  actor.vx = (actor.x - px) / dt;
  actor.vy = (actor.y - py) / dt;
  actor.peek = stepLean(actor,cmd,grid,dt);

  actor.lastSeq = cmd.seq;
  return actor;
}

/** Current speed in m/s. Used by M2 footstep loudness and the HUD. */
export function speedOf(a) { return Math.hypot(a.vx, a.vy); }

export function isMoving(a) { return speedOf(a) > MOVE.STILL_EPSILON; }
