/**
 * Input commands - the only thing a client is ever allowed to send about its own actor.
 *
 * A command is intent, never outcome. It says "I am holding forward and my cursor is at
 * this angle", never "I am now at this position". The server decides what that intent
 * produced. Every rule about what a player can do is therefore enforced in one place, and
 * a modified client can lie about its buttons but not about the world.
 *
 * Commands are stamped with a monotonically increasing `seq`. The server acknowledges the
 * highest seq it has consumed, and the client replays everything after that during
 * reconciliation - see client/predict.js.
 */

/** Button bitfield. Order is wire format: never renumber, only append. */
export const BTN = {
  SPRINT: 1 << 0,
  CROUCH: 1 << 1,
  PRONE:  1 << 2,
  WALK:   1 << 3,  // deliberate slow walk - quiet, for M2 sound
  FIRE:   1 << 4,
  ADS:    1 << 5,
  USE:    1 << 6,
  RELOAD: 1 << 7,
  PILOT: 1 << 8,
  REPACK: 1 << 9,
  STOP: 1 << 10,   // leave off reloading: client/reloadInput.js
};

export function held(cmd, flag) { return (cmd.buttons & flag) !== 0; }

/** A command with no intent. Used for a tick where a client sent nothing. */
export function emptyCommand(seq = 0, aim = 0) {
  return { seq, mx: 0, my: 0, aim, buttons: 0 };
}

/**
 * Clamp an incoming command into legal ranges.
 *
 * This is a TRUST BOUNDARY, not tidiness. Everything here has been used as a cheat in
 * some shipped game: an oversized move vector is a speedhack, a non-finite aim poisons
 * the sim with NaN and desyncs every client in the raid, and a runaway seq lets a client
 * claim acknowledgement of inputs it never sent. Nothing from the wire reaches the sim
 * without passing through this function.
 */
export function sanitiseCommand(raw, prevSeq) {
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

  let mx = num(raw && raw.mx);
  let my = num(raw && raw.my);
  const mag = Math.hypot(mx, my);
  if (mag > 1) { mx /= mag; my /= mag; }

  let aim = num(raw && raw.aim);
  // Fold into (-PI, PI] rather than rejecting - a legitimate client can wrap either way.
  aim = ((aim + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;

  const buttons = (raw && Number.isInteger(raw.buttons) ? raw.buttons : 0) & 0xffff;

  let seq = raw && Number.isInteger(raw.seq) ? raw.seq : prevSeq + 1;
  if (seq <= prevSeq) seq = prevSeq + 1;

  const pitch = Math.max(-1.5, Math.min(1.5, num(raw?.pitch)));
  return { seq, mx, my, aim, buttons, pitch };
}
