import { EVENT } from '../shared/net/protocol.js';

// A shotgun may report several contacts together. Keep one confirmation and
// never let a later pellet replace a kill with a less informative marker.
export function confirmations(events) {
  let marker = null, hurt = false, impact = null;
  for (const e of events) {
    if (e.kind === EVENT.IMPACT && e.strength > (impact?.strength || 0)) impact = e;
    if (e.kind !== EVENT.HIT) continue;
    if (e.onMe) hurt = true;
    if (!e.mine || marker === 'kill') continue;
    if (e.killed) marker = 'kill';
    else if (e.blocked || e.deflected) marker ||= 'armor';
    else marker = 'hit';
  }
  return { marker, hurt, impact };
}

// Follow simulated progress instead of scheduling the entire sequence on the
// audio clock. Injuries slow the sequence and a weapon change stops it.
export function reloadCues(play) {
  let active = null;
  const magazine = [0, .28, .65, .87], shell = [0, .42, .78];
  return (w, shells = false) => {
    if (!(w?.reloading > 0)) { active = null; return; }
    if (!active || w.id !== active.id || (shells && w.mag > active.mag)) {
      active = { id: w.id, mag: w.mag, time: w.reloading, next: 0 };
    }
    const phases = shells ? shell : magazine;
    // Hold the final mechanical cue until the fixed cycling phase.
    const rack = !w.mag && w.needsRack;
    const progress = rack ? (w.reloading<=rack ? .72+.28*(1-w.reloading/rack) :
      .72*(active.time-w.reloading)/Math.max(.001,active.time-rack)) : 1-w.reloading/active.time;
    if (active.next >= phases.length || progress < phases[active.next]) return;
    while (progress >= phases[active.next + 1]) active.next++;
    play(w.id, active.next++, shells, w);
  };
}
