/** Is one of yours where the next rounds are going? Anybody the bullet could reach first, and a little to each side, since rounds stray. */
export function friendAhead(me, mates, others, reach = 45) {
  const cx = Math.cos(me.aim), cy = Math.sin(me.aim);
  for (const m of mates) {
    if (m.how === 1 || m.how === 2 || m.z !== me.z) continue;
    const o = others.find((q) => q.id === m.id); if (!o) continue;       // out of sight is behind something
    const dx = o.x - me.x, dy = o.y - me.y, along = dx * cx + dy * cy;
    if (along > 0 && along < reach && Math.abs(dy * cx - dx * cy) < 0.45 + along * 0.03) return true;
  }
  return false;
}
