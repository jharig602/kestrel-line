// Dispatch desk sounds. Use the dry UI bus even when a goal is credited in a raid.
// All times are relative to the server confirmation, never the button press.
export function createQuestAudio({ place, play, hiss, tone }) {
  let lastContext, nextGoal = 0;
  return (ac, kind) => {
    if (!ac || ac.state !== 'running') return;
    if (ac !== lastContext) {
      lastContext = ac;
      nextGoal = 0;
    }
    const t = ac.currentTime;
    // PROFILE precedes the hand-in acknowledgement. A completed goal already
    // made its own sound. Also group multiple credits on the same extraction.
    if ((kind === 'objective' || kind === 'give') && t < nextGoal) return;
    const dest = place(0, kind === 'objective' ? .32 : .36, 7800, 0);
    const hit = (key, at, g, rate) => play(key, dest, {at, g, rate, wobble:0});
    const brush = (at, dur, f, f2, g, a, q = .85) =>
      hiss(t + at, dur, {type:'bandpass', f, f2, q, g, a}, dest);
    // One struck piece of metal. Its high partials die off first.
    const ring = (at, hz, decay, level) => {
      for (const [mode, damp, gain] of [[1,1,1],[1.014,.66,.33],[2.61,.46,.38],[4.37,.24,.16]]) {
        const f = hz * mode;
        tone(t + at, decay * damp, f * 1.004, f, level * gain, dest);
      }
    };
    switch (kind) {
      case 'give': // Partial delivery. Save the latch for a completed objective.
        brush(0,.12,1600,630,.56,.012);
        break;
      case 'accept': // Slide out a docket, two pencil strokes, clipboard clip.
        brush(0,.23,2150,640,.41,.034);
        brush(.054,.09,1150,2650,.22,.014);
        brush(.121,.093,2400,1440,.5,.014,1.8);
        brush(.194,.15,1750,3850,.49,.043,1.5);
        hit('tick',.326,.65,1.13);
        hit('mag',.366,.65,1.04);
        tone(t+.367,.13,415,330,.17,dest);
        brush(.365,.104,2450,590,.38,.003);
        break;
      case 'objective': // Small spring latch, with no long tail over footsteps.
        nextGoal = t + .48;
        hit('tick',0,.56,1.36);
        brush(.008,.084,1450,3300,.25,.013);
        hit('mag',.064,.38,1.38);
        ring(.065,906,.369,.18);
        break;
      case 'finish': // Stamp the file closed, then release the brass catch.
        hit('mag',0,.42,.83);
        brush(.012,.155,620,2050,.45,.043);
        hit('deep',.124,.7,1.05);
        hit('thud',.128,.4,1.28);
        tone(t+.124,.32,164,78,.235,dest);
        brush(.124,.2,2250,410,.53,.003);
        hit('bolt',.251,.42,.87);
        hit('tick',.303,.54,1.18);
        ring(.304,502,.94,.163);
        brush(.305,.62,3150,790,.23,.056);
        break;
    }
  };
}
