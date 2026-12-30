import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {streetFurniture,vehicle} from '../client/render/crossingKit.js';
import {refit,furniture} from '../client/render/specimen.js';
import {equipment} from '../client/render/outdoors.js';
const sizes={skiRack:[3,1],pulp:[2,2],tyres:[2,1],refuse:[2,1],pallet:[2,2],drums:[2,1],reels:[3,2],
 forklift:[3,2],diesel:[3,2],compactor:[3,2],hoses:[2,1],mixer:[4,2],
 pipes:[4,2],skip:[3,2],sled:[3,1],railcar:[8,3]};
for(const [kind,[l,d]] of Object.entries(sizes)){
 const rail=kind==='railcar';
 let count;
 for(let i=0;i<4;i++){
   const turn=i%2===1,rev=i>=2;
   const f=Object.freeze({kind,x:119,y:12,turn,rev,w:turn?d:l,h:turn?l:d});
   const b=new Builder();
   b.profile=furniture[kind];
   if(rail)vehicle(b,f);
   else {
     if(kind==='refuse'||kind==='tyres')streetFurniture(b,f);
     else equipment(b,f);
     refit(b,0,b.profile);
   }
   const faces=b.i.length/3;
   assert.ok(faces>200&&faces<=4000,kind+' mesh budget '+faces);
   assert.equal(count??faces,faces,kind);
   count=faces;
   for(const attr of [b.p,b.n,b.c,b.uv])assert.ok(attr.every(Number.isFinite),kind);
   let low=Infinity;
   for(let j=0;j<b.p.length;j+=3){
     const x=b.p[j]-f.x,z=b.p[j+2]-f.y;
     low=Math.min(low,b.p[j+1]);
     // Trains follow the spline instead of the grid.
     if(!rail)assert.ok(x>=0&&x<=f.w&&z>=0&&z<=f.h,kind+' '+x+','+z);
   }
   assert.ok(low>=-.002&&low<.025,kind+' ground clearance '+low);
 }
 console.log(kind,count,'triangles, four orientations');
}
