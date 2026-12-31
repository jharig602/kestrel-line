// The four 650 ms transients in reports.mp3 precede the 2.4 s explosion.
// They sit under the individual synth voices and share their spatial filters.
const profiles = {
  // take pair, playback speed, gain, time to start fading the reflection
  pistol:  [2, 1.16, .47, .13],
  revolver:[2, .88, .62, .22],
  smg:     [2, 1.09, .42, .09],
  shotgun: [0, .72, .71, .29],
  carbine: [0, 1.04, .52, .16],
  rifle:   [0, .87, .62, .23],
  LMG:     [0, .91, .56, .12],
  sniper:  [0, .77, .74, .35],
};

export function reportMix(gun, burn, take, near, inside) {
  const family = gun.family === 'LMG' ? 'LMG' :
    gun.family === 'sniper rifle' ? 'sniper' : gun.id.split('-')[0];
  const [pair, speed, gain, tail] = profiles[family];
  // Fast actions leave less air between shots. Reverb in an enclosed space
  // comes from the room model instead of the outdoor recording.
  return {
    start: (pair + (take & 1)) * .65,
    rate: speed * (1.08 - .09 * burn) * (.91 + .09 * near),
    gain: gain * (.62 + .38 * near),
    fade: tail * (inside ? .58 : 1),
  };
}
