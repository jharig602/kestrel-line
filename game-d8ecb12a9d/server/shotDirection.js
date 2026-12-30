// Listener-relative timbre, calculated only for a report the player can
// already hear. Neither true muzzle position nor aim travels with the cue.
export function shotDirection(shot, listener) {
  if (!Number.isFinite(shot?.aim)) return;
  const dx = listener.x - shot.x, dy = listener.y - shot.y;
  const d = Math.hypot(dx, dy);
  if (d < .01) return;
  const dot = dx * Math.cos(shot.aim) + dy * Math.sin(shot.aim);
  return dot >= d * .5 ? 1 : dot <= -d * .5 ? -1 : 0;
}
