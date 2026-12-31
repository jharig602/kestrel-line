import { reloadTime, reloadEvents } from './reloadMotion.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { mechanism } from './ejection.js';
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
  return (w, shells = false, pose) => {
    if (!(w?.reloading > 0)) { active = null; return; }
    if (pose) shells=pose.kind==='shell';
    if (!active || w.id!==active.id || (shells && w.mag>active.mag)) {
      active={id:w.id,mag:w.mag,time:w.reloading,next:0};
    }
    const g=pose || {t:1-w.reloading/active.time,cycle:!w.mag && w.needsRack ? w.needsRack/active.time : 0};
    const action=shells && WEAPONS[w.id] && mechanism(WEAPONS[w.id]);
    const opens=action==='cylinder' || action==='hinge';
    const phases=reloadEvents(shells,g.cycle>0,opens,g.more), t=reloadTime(g);
    if (active.next>=phases.length || t<phases[active.next][0]) return;
    // A correction can rewind the hands. Never replay a contact or queue
    // missed impacts in a burst when returning from a background tab.
    while (active.next+1<phases.length && t>=phases[active.next+1][0]) active.next++;
    const i=active.next++;
    play(w.id,i,shells,w,phases[i][1]);
  };
}
