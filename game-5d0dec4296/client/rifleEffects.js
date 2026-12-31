// Presentation only. Brass is oversized slightly for readability at raid zoom.
// Keep the same dimensions and impact character for rifles sharing a load.
export const rifleBrass = {
  '7.62':         {radius:.0105, length:.069, rate:1.06, gain:.88},
  '.300 Win Mag': {radius:.0115, length:.088, rate:.88,  gain:1.02},
  '.338':         {radius:.0125, length:.094, rate:.81,  gain:1.09},
  '.50 BMG':      {radius:.0165, length:.128, rate:.66,  gain:1.13},
};

// Seconds after ignition. Both the physics pool and the sound worker use
// eject, independent of any pitch variation applied to the muzzle report.
export const boltCycles = {
  'rifle-curlew':  {lift:.20, eject:.325, close:.52},
  'rifle-thistle': {lift:.25, eject:.425, close:.68},
  'rifle-gannet':  {lift:.32, eject:.550, close:.91},
};
