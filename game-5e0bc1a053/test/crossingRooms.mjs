import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder} from '../client/render/surface.js';
import {cinemaSeats} from '../client/render/aurora.js';
import {fitting} from '../client/render/fittings.js';
import {roomModel} from '../client/render/roomModels.js';
import {furniture,refit} from '../client/render/specimen.js';

const changed=new Set(),map=loadMap('checkpoint');
let touched=0,peak=0;
for(const f of map.fittings.filter(f=>!f.z&&(f.model||f.venue==='cinema'))){
  const b=new Builder(),original=new Builder();
  b.profile=original.profile=furniture[f.kind];
  const slot=Object.freeze({...f});
  if(f.venue==='cinema')cinemaSeats(b,slot);
  else{
    roomModel(original,slot);
    fitting(b,slot,'checkpoint');
  }
  if(b.p.length===original.p.length&&original.p.every((n,i)=>n===b.p[i]))continue;
  changed.add(f.venue);
  touched++;
  refit(b,0,b.profile);
  const name=f.venue+'/'+f.model;
  peak=Math.max(peak,b.i.length/3);
  for(const a of [b.p,b.c,b.n,b.uv])assert(a.every(Number.isFinite),name);
  for(let i=0;i<b.p.length;i+=3){
    const x=b.p[i]-f.x,y=b.p[i+1],z=b.p[i+2]-f.y;
    assert(x>=0&&x<=f.w&&z>=0&&z<=f.h&&y>=0&&y<2.75,name+' '+[x,y,z]);
    assert(Math.abs(Math.hypot(b.n[i],b.n[i+1],b.n[i+2])-1)<.001,name);
  }
}
assert.deepEqual(changed,new Set(['cinema','chemist','stationer','bakehouse','rectory','bookshop','weaver',
  'bakeryRow','kilnRow','orchard','motorpool','dyer','stable','wool','lodgeGate','freightHouse','linden','warden']));
console.log(changed.size,'Crossing interiors,',touched,'enhanced fixtures,',peak,'peak triangles');
