// Per-browser graphics settings, independent of inventory and HUD sizes.
const key='kestrel.fsr1';
export const presets=[
  ['off','Off · Adaptive',1],
  ['native','Native + sharpening',1],
  ['ss125','Supersampling · 1.25×',1/1.25],
  ['ss150','Supersampling · 1.5×',1/1.5],
  ['ss200','Supersampling · 2×',1/2],
  ['smartnative','Smart · Full resolution',1],
  ['smartquality','Smart · Quality',1.5],
  ['smartbalanced','Smart · Balanced',1.7],
  ['smartperformance','Smart · Performance',2],
  ['ultra','FSR 1 · Ultra Quality',1.3],
  ['quality','FSR 1 · Quality',1.5],
  ['balanced','FSR 1 · Balanced',1.7],
  ['performance','FSR 1 · Performance',2]
];
export function readUpscaling(saved){
  const [mode,,ratio]=presets.find(([id])=>id===saved?.mode)||presets[0];
  const strength=[0,25,50,75,100].includes(saved?.strength)?saved.strength:50;
  return {mode,ratio,strength,smart:mode.startsWith('smart')};
}
let saved;
try{saved=JSON.parse(localStorage.getItem(key));}catch{}
export const upscaling=readUpscaling(saved);
export function setUpscaling(mode,strength){
  Object.assign(upscaling,readUpscaling({mode,strength}));
  try{localStorage.setItem(key,JSON.stringify({mode:upscaling.mode,strength:upscaling.strength}));}catch{}
}
export const sourceSize=(n,ratio)=>Math.max(1,Math.round(n/ratio));

// Use actual buffer dimensions (including DPR). Keep the full output size,
// stepping down only the optional extra samples on large displays.
const samplingRatios=presets.map(([, ,r])=>r).filter(r=>r<1).sort((a,b)=>a-b);
export function renderRatio(ratio,w,h,maxSide,maxPixels=3840*2160){
  if(ratio>=1)return ratio;
  for(const r of samplingRatios){
    if(r<ratio)continue;
    const x=sourceSize(w,r), y=sourceSize(h,r);
    if(x<=maxSide && y<=maxSide && x*y<=maxPixels)return r;
  }
  return 1;
}

// The menu can be opened while the adaptive mode is using a smaller canvas.
// Use the maximum drawing buffer at this window size to preview manual modes.
let display;
export function setDisplayBounds(width,height,maxSide){
  display={width,height,maxSide};
}
export function samplingPreview(ratio){
  if(!display || display.width<2 || display.height<2)return null;
  const {width,height,maxSide}=display;
  const r=renderRatio(ratio,width,height,maxSide);
  return {width:sourceSize(width,r),height:sourceSize(height,r),scale:1/r,limited:r!==ratio};
}
