import assert from 'node:assert/strict';
import {drawThrows,visibleClouds} from '../client/ui/grenades.js';
import {grenadeArt} from '../client/ui/grenadeArt.js';
import {hardware} from '../client/render/drops.js';
import {itemDef} from '../shared/items/registry.js';
import {GRENADES,throwKinds,cloudRadius,effectOf} from '../shared/sim/throws.js';
let depth=0,draws=0;
const noop=()=>{};
const ctx=new Proxy({save(){depth++;},restore(){depth--;},drawImage(){draws++;},createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
for(const kind of throwKinds){
  const geo=hardware(itemDef('g-'+kind));
  assert.ok(geo.attributes.position.count>900);
  assert.ok(geo.attributes.position.array.every(Number.isFinite));
  geo.dispose();
  assert.ok(grenadeArt(ctx,kind,42));
  const spec=GRENADES[kind],p={kind,z:0,up:0,x:0,y:0,age:0},effects={items:[p]};
  for(const daylight of [0,.35,1])for(const t of [-.5,.02,.24,spec.life*.67,spec.life+.1]){
    p.age=spec.fuse+t;
    drawThrows(ctx,{me:{z:0},view:{project:x=>[100+x*36,100],climate:{sun:{daylight}}}},effects);
    assert.equal(depth,0);
    if(effectOf(kind)==='smoke')assert.ok(Math.abs((visibleClouds(effects)?.[0]?.radius||0)-cloudRadius(t))<1e-7);
  }
  const before=draws;
  p.age=.2;
  drawThrows(ctx,{me:{z:1},view:{}},effects);
  assert.equal(draws,before);
}
console.log(throwKinds.length,'icons, 3D drops, fuses, visual lifetimes, daylight and cloud radii passed');
