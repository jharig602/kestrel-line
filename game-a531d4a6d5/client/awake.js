/** Keep the screen on while somebody else depends on it: a phone that sleeps drops out of the squad, or ends the raid for all of them. */
const why = new Set(); let lock = null, asking = false;
async function hold() {
  if (!why.size) { const l = lock; lock = null; l?.release().catch(() => {}); return; }
  if (lock || asking || document.hidden || !navigator.wakeLock) return; asking = true;
  // Refused on a low battery, for one. Then it is as it was before.
  try { const l = await navigator.wakeLock.request('screen'); lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }); } catch { /* not this time */ }
  asking = false; if (!why.size) hold();
}
export function keepAwake(reason, on) { if (on === why.has(reason)) return; if (on) why.add(reason); else why.delete(reason); hold(); }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) hold(); });
