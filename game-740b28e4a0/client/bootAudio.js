// Centre of the contact band, decay, filter, level, heel-to-toe lag.
// Retain the old material levels and low end, especially through walls.
const boots = {
  grass:  [620, .100, 'lowpass', .53, .053],
  gravel: [1800,.085,'bandpass', .55, .043],
  snow:   [900, .130, 'lowpass', .50, .067],
  road:   [1700,.060, 'lowpass', .40, .049],
  wood:   [420, .090, 'lowpass', .80, .052],
  tile:   [2300,.050,'bandpass', .50, .041],
  metal:  [1300,.130,'bandpass', .90, .047],
  rock:   [1400,.070, 'lowpass', .40, .044]
};

// Three pressure transfers, each excited from a fresh stretch of noise.
// Split energy between heel and sole instead of stacking two full steps.
const transfers = [[.43,.91,.96],[.52,1,1.05],[.58,1.08,1]];
export function bootContact(surface,k,t,to,wet,running,hiss,play) {
  const [f,d,type,g,lag] = boots[surface] || boots.road;
  const [toe,pace,sole] = transfers[Math.floor(Math.random()*transfers.length)];
  const heel = Math.sqrt(1-toe*toe);
  const roll = t + lag*pace*(running ? .78 : 1);
  const damp = surface === 'snow' ? 0 : wet;
  const level = g*k*(1-.047*damp*damp);
  const band = f*(.79+.16*Math.random());
  hiss(t,d,{type,f:band,g:level*heel,a:.004},to);
  hiss(roll,d*.84,{type,f:band*1.13*sole,g:level*toe,a:.005},to);
  if (damp > .1) {
    // A fine spray on release, softened on dirt and grass.
    hiss(roll+.012,.058,{type:'bandpass',f:surface==='grass'?1630:2850,f2:1130+560*(1-damp),q:.86,g:.19*g*k*damp,a:.007},to);
  }
  if (surface === 'gravel') hiss(roll-.009,.046,{type:'bandpass',f:3010*sole,q:.8,g:.13*k},to);
  if (surface === 'snow') hiss(roll-.013,.09,{type:'bandpass',f:2420*sole,q:.6,g:.18*k},to);
  if (surface === 'wood') play('thud',to,{g:.3*k});
  if (surface === 'metal') play('mag',to,{g:.12*k});
  // Only one's own sprint carries cloth. Never infer another player's gait from strength.
  if (running) hiss(roll+.026,.104*pace,{type:'bandpass',f:1190*sole,f2:740-230*damp,q:.72,g:.041*k,a:.018},to);
}
