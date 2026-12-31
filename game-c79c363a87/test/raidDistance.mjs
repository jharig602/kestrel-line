import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {loadMap} from '../shared/world/maps/index.js';
import {railOffsets,cargo} from '../client/render/railPort.js';
import {outerProps} from '../client/render/expedition.js';
import {droppedItem,releaseDrops} from '../client/render/drops.js';
import {ITEMS} from '../shared/items/registry.js';

// The two rails must meet at each bend and retain their gauge along the
// entire span, even when a siding curves away from the main approach.
for(const centre of [[[196,129],[196,143],[190.667,154],[188,176]],[[0,0],[4,3],[9,3],[14,1]]]){
 const rails=railOffsets(centre);
 for(let j=1;j<centre.length;j++){
  const dx=centre[j][0]-centre[j-1][0],dz=centre[j][1]-centre[j-1][1];
  for(const i of [j-1,j])for(const s of [0,1]){
   const [x,,z]=rails[i][s];
   const off=((z-centre[i][1])*dx-(x-centre[i][0])*dz)/Math.hypot(dx,dz);
   assert(Math.abs(off-(s?.82:-.82))<1e-6);
  }
 }
}

function fit(p,x,z,w,d,label){
 let lo=Infinity;
 for(let i=0;i<p.length;i+=3){
  assert(Math.abs(p[i]-x)<=w+.002&&Math.abs(p[i+2]-z)<=d+.002,[label,p.slice(i,i+3),x,z,w,d]);
  lo=Math.min(lo,p[i+1]);
 }
 assert(Math.abs(lo)<.005,[label,lo]);
}
for(const f of loadMap('freight').fittings.filter(f=>f.kind==='coal')){
 const b=new Builder();cargo(b,f);
 fit(b.p,f.x+f.w/2,f.y+f.h/2,f.w/2,f.h/2,'coal');
 assert(b.i.every(i=>i>=0&&i<b.p.length/3));
}
let sites=0;
for(const id of ['mill','quarry','relay','resort']){
 const map=loadMap(id);
 const draw=props=>{
  const b=new Builder();
  outerProps({...map,land:{...map.land,props}},b,new Set());
  return b.p;
 };
 const start=draw([]).length;
 for(const f of map.land.props.filter(p=>['lift','tank','transformer'].includes(p.type))){
  const p=draw([f]).slice(start);
  fit(p,f.x+.5,f.y+.5,f.rx+.5,f.ry+.5,f.type);
  sites++;
 }
}
assert(sites>=5);
let small=0;
for(const d of Object.values(ITEMS).filter(d=>['mod','magazine'].includes(d.type))){
 const mesh=droppedItem(d,{value:null},.35);
 mesh.geometry.computeBoundingBox();
 const {min,max}=mesh.geometry.boundingBox;
 const span=Math.max(max.x-min.x,max.z-min.z);
 assert(span*mesh.scale.x>=.239,[d.id,span,mesh.scale.x]);
 assert(Math.abs(min.y*mesh.scale.y+mesh.position.y-.015)<.0001,d.id);
 if(span>=.242)assert.equal(mesh.scale.x,1);
 if(mesh.scale.x>1)small++;
 mesh.material.dispose();
}
assert(small>0);releaseDrops();
console.log({sites,small});
