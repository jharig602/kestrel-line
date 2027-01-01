import { NOISE, WOUND } from '../shared/sim/sound.js';

// A held network snapshot can deliver 24 sounds together, followed by another
// snapshot before the audio clock advances. Keep separate space for every cue.
// [simultaneous starts, seconds to replenish one start].
const limits = {
  [NOISE.FOOTSTEP]: [3, .04], [NOISE.GUNSHOT]: [3, .025], [NOISE.IMPACT]: [2, .045],
  [NOISE.THROW]: [2, .15], [NOISE.LAND]: [3, .08],
  [NOISE.DOOR]: [2, .14], [NOISE.POWER]: [1, .36],
  [NOISE.RELOAD]: [2, .22], [NOISE.HANDLING]: [1, .12], [NOISE.VOICE]: [1, .65],
  [NOISE.WOUND]: [2, .45], [NOISE.CRACK]: [2, .04], [NOISE.BLAST]: [2, .15],
};

/** `room` is how many times what a phone gets. A computer has more to spare, but not without end. */
export function phoneMix(room = 1) {
  const slots = new Map();
  return (sounds, now) => {
    // Keep the loudest cues when overloaded. Leave the HUD's events untouched.
    const ordered = sounds.length > 1 ? [...sounds].sort((a, b) => b.strength - a.strength) : sounds;
    return ordered.filter(({ kind, tag }) => {
      if (kind === NOISE.WOUND && (tag & WOUND.SELF)) return true;
      if (kind === NOISE.VOICE && tag % 10 !== 1) return false;
      if (!limits[kind]) return true;
      const max = limits[kind][0] * room, seconds = limits[kind][1] / room;
      const slot = slots.get(kind) || { at: now, left: max };
      slot.left = Math.min(max, slot.left + (now - slot.at) / seconds);
      slot.at = now;
      slots.set(kind, slot);
      if (slot.left < 1) return false;
      slot.left--;
      return true;
    });
  };
}

// Two damped early reflections per space in place of long stereo impulse
// responses on mobile. No feedback loop. The direct sound keeps its own pan.
const taps = {
  room: [3100, .012, .027, .31], hall: [3400, .035, .083, .34],
  tunnel: [2200, .051, .131, .38], yard: [2800, .034, .082, .28],
  valley: [1450, .17, .39, .19],
};

export function reflections(ac, name, input, output) {
  const [cutoff, first, last, level] = taps[name];
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = cutoff; filter.Q.value = -3;
  input.connect(filter);
  for (const time of [first, last]) {
    const echo = ac.createDelay(.5), gain = ac.createGain();
    echo.delayTime.value = time;
    gain.gain.value = time === first ? level : level * .48;
    filter.connect(echo); echo.connect(gain); gain.connect(output);
  }
}
