// Per-browser graphics settings, independent of inventory and HUD sizes.
const key='kestrel.fsr1';
export const presets=[
  ['off','Off · Adaptive',1],
  ['native','Native + sharpening',1],
  ['ultra','FSR 1 · Ultra Quality',1.3],
  ['quality','FSR 1 · Quality',1.5],
  ['balanced','FSR 1 · Balanced',1.7],
  ['performance','FSR 1 · Performance',2]
];
export function readUpscaling(saved){
  const [mode,,ratio]=presets.find(([id])=>id===saved?.mode)||presets[0];
  const strength=[0,25,50,75,100].includes(saved?.strength)?saved.strength:50;
  return {mode,ratio,strength};
}
let saved;
try{saved=JSON.parse(localStorage.getItem(key));}catch{}
export const upscaling=readUpscaling(saved);
export function setUpscaling(mode,strength){
  Object.assign(upscaling,readUpscaling({mode,strength}));
  try{localStorage.setItem(key,JSON.stringify({mode:upscaling.mode,strength:upscaling.strength}));}catch{}
}
export const sourceSize=(n,ratio)=>Math.max(1,Math.round(n/ratio));
