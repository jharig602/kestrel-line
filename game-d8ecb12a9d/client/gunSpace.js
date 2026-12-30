// Use only the approximate sound position and broad direction already heard.
// Keep local prediction instant. Age of a network snapshot is not available.
export function reportSpace(at, ear, spot, mine, near, behind, mobile) {
  const self = at === ear, distance = Math.hypot(at.x-ear.x, at.y-ear.y);
  const delay = self ? 0 : Math.min(.60, Math.max(0,distance-6)/343);
  const across = !self && (at.z !== ear.z || spot.inside !== mine.inside);
  const blocked = across || spot.blocked;
  const dir = !self && !blocked ? Math.sign(at.direction || 0) : 0;
  const cutoff = Math.max(350, Math.min(20000, (700+19000*near**1.7)*behind*
    (blocked ? .22 : dir<0 ? .52 : dir>0 ? 1.16 : 1)));
  const room = spot.room || 0;
  const pressure = (mobile ? .25 : .06)*room;
  const carry = 1 / (1 + distance*.007);
  const direct = carry*(blocked ? .54 : dir<0 ? .73 : dir>0 ? 1.09 : 1)*(1+pressure);
  // The impulse response already includes diffuse room gain. Keep the
  // distinct first arrival while controlling the tail on a sustained burst.
  const wet = carry*(blocked ? .24 : 1)*(mobile ? 1 : 1-.45*room-.68*(spot.tunnel||0)-.46*(spot.hall||0));
  return {delay,blocked,cutoff,direct,wet};
}

// A bounded parallel delay bank. No feedback or new impulse buffers.
// Short walls add body at the attack. A distant facade gives a separate slap.
export function wallReturns(ac, input, output, paths, mobile, scale) {
  if (!paths?.length || scale<.035) return;
  const filter = ac.createBiquadFilter();
  filter.type='lowpass'; filter.frequency.value=5100; filter.Q.value=-3;
  input.connect(filter);
  for (let i=0;i<Math.min(paths.length,mobile?2:3);i++) {
    const path=paths[i], tap=ac.createDelay(.2), pan=ac.createStereoPanner(), gain=ac.createGain();
    tap.delayTime.value=path.delay;
    gain.gain.value=path.gain*scale;
    pan.pan.value=Math.max(-.93,Math.min(.93,path.pan));
    filter.connect(tap); tap.connect(gain); gain.connect(pan); pan.connect(output);
  }
}
