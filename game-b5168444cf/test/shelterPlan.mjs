// The map preview must match the practice course without changing the map.
import assert from 'node:assert/strict';
import { outdoorKit } from '../client/render/shelterOutdoor.js';
import { practice, rangeGuns } from '../shared/sim/practice.js';
import { newProfile } from '../server/profiles.js';
import { BODY } from '../shared/tuning.js';
const p=newProfile('Range survey');
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,[a,b]);
function props(levels) {
 const out=[];
 const tools=Object.fromEntries(['box','tube','round','bar','lit','shine'].map(k=>[k,(...args)=>out.push([k,...args])]));
 outdoorKit(tools,levels);
 return out;
}
for (const range of [0,1,2]){
 p.stations.range=range;
 const mode=['Paper','Steel','Moving'][range];
 const sim=practice(p,rangeGuns(p).guns[0],mode,11);
 const parts=props({range});
 const faces=parts.filter(([k,x,y,z,w,h,d,c])=>k==='round'&&c==='#272b30');
 assert.equal(faces.length,sim.targets.length);
 for(const [i,t] of sim.targets.entries()){
   const [,x,y,z,w,h,,c,yaw,tilt]=faces[i];
   close(x,-3.36+t.distance*.26);close(z,-11.15+(t.base-14.5)*.316);
   assert(x>-3.05 && x<(range?11.68:5.36));
   close(w,BODY.RADIUS);close(h,BODY.RADIUS);close(tilt,-1.03);
 }
}
function inside(key,level,xmin,xmax,zmin,zmax,floor){
 const off=new Set(props({}).map(x=>JSON.stringify(x)));
 const added=props({[key]:level}).filter(t=>!off.has(JSON.stringify(t)));
 assert(added.length>0);
 for(const [k,x,y,z] of added)for(const [u,v,w] of k==='bar'?[x,y]:[[x,y,z]]){
   assert(u>=xmin&&u<=xmax&&w>=zmin&&w<=zmax&&v>=floor,[key,level,u,v,w]);
 }
}
for(const n of [1,2,3])inside('gym',n,-11.81,-6,-4.52,-.25,0);
for(const n of [1,2])inside('tub',n,-11.8,-6.05,-13.64,-7.8,-.115);
console.log('Indoor gym, rear bath and 6/9/9 target layouts verified against practice.');
