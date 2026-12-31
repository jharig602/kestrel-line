// Cosmetic scales at raid zoom, not simulation dimensions. One load keeps
// the same case and impact character across pistols, SMGs and long guns.
export const caseProfiles = {
  '9mm':          {radius:.008,  length:.034, rate:1.24, gain:.76},
  '.38 Special':  {radius:.0083, length:.046, rate:1.11, gain:.79},
  '.357':         {radius:.0085, length:.050, rate:1.04, gain:.86},
  '7.62×25':      {radius:.0078, length:.040, rate:1.31, gain:.74},
  '.45 ACP':      {radius:.0097, length:.038, rate:1.01, gain:.93},
  '10mm':         {radius:.009,  length:.041, rate:1.12, gain:.88},
  '.50 AE':       {radius:.0116, length:.054, rate:.89,  gain:1.04},
  '5.7':          {radius:.0068, length:.043, rate:1.41, gain:.68},
  '5.45':         {radius:.0083, length:.059, rate:1.19, gain:.80},
  '5.56':         {radius:.0086, length:.064, rate:1.14, gain:.84},
  '.300':         {radius:.0087, length:.052, rate:1.17, gain:.82},
  '6.8':          {radius:.0098, length:.066, rate:1.09, gain:.87},
  '7.62':         {radius:.0105, length:.069, rate:1.06, gain:.88},
  '.300 Win Mag': {radius:.0115, length:.088, rate:.88,  gain:1.02},
  '.338':         {radius:.0125, length:.094, rate:.81,  gain:1.09},
  '.50 BMG':      {radius:.0165, length:.128, rate:.66,  gain:1.13},
  '12g':          {radius:.016,  length:.091, rate:.71,  gain:.76, hull:true},
  '20g':          {radius:.0135, length:.087, rate:.83,  gain:.65, hull:true},
};

// Seconds after ignition. The physics pool and the sound worker share
// the ejection instant even when a muzzle device changes the report pitch.
export const boltCycles = {
  'rifle-curlew':  {lift:.20, eject:.325, close:.52},
  'rifle-thistle': {lift:.25, eject:.425, close:.68},
  'rifle-gannet':  {lift:.32, eject:.550, close:.91},
  'rifle-cirque':  {lift:.23, eject:.400, close:.67},
  'rifle-ash':     {lift:.28, eject:.475, close:.77},
};
export const pumpCycles = {
  'shotgun-bell':   {lift:.14, eject:.292, close:.477},
  'shotgun-drover': {lift:.12, eject:.233, close:.388},
  'shotgun-cairn':  {lift:.10, eject:.192, close:.315},
  'shotgun-patrol': {lift:.11, eject:.217, close:.356},
  'shotgun-alder':  {lift:.16, eject:.325, close:.526},
  'shotgun-boar':   {lift:.08, eject:.167, close:.264},
};
export const manualCycles = {...boltCycles,...pumpCycles};
