import assert from 'node:assert/strict';
import {Builder,THREE} from '../client/render/surface.js';
import {container} from '../client/render/containers.js';
import {containerSkins,refit} from '../client/render/specimen.js';
import {styles} from '../client/render/containerStyles.js';

// Existing per-model extents in tile coordinates. A handle can project
// further than the face, so keep front and back limits independent.
const limits={
  ammobox:[.4385,.601,.373,.389],ordnance:[.467,.647,.3255,.347],
  cage:[.476,1.617,.3685,.3955],belt:[.3965,.457,.2215,.2215],
  wardrobe:[.4815,1.817,.322,.3465],mail:[.4665,1.644,.2985,.3491628],
  pail:[.2855,.773,.2855,.2855],tote:[.425,.669,.2275,.243]
};
let total=0;
for(const [model,[radius,height,back,front]] of Object.entries(limits)){
  const kind=Object.keys(styles).find(id=>styles[id].some(s=>s.model===model));
  assert(kind);
  for(let turn=0;turn<4;turn++)for(const opened of [false,true]){
    const c=Object.freeze({id:33,kind,x:12.5,y:19.5,opened});
    const b=new Builder(),angle=turn*Math.PI/2;
    b.profile=containerSkins[model];
    container(b,c,angle,model);
    refit(b,0,b.profile);
    const local=[[],[],[]],tags=new Set();
    for(const arr of [b.p,b.n,b.uv,b.c])assert(arr.every(Number.isFinite),model);
    for(let i=0;i<b.p.length;i+=3){
      const x=b.p[i]-c.x,z=b.p[i+2]-c.y;
      local[0].push(x*Math.cos(angle)-z*Math.sin(angle));
      local[1].push(b.p[i+1]);
      local[2].push(x*Math.sin(angle)+z*Math.cos(angle));
      tags.add(Math.floor((b.uv[i/3*2]+.25)/4));
    }
    const bounds=local.flatMap(v=>[Math.min(...v),Math.max(...v)]);
    [-radius,radius,0,height,-back,front].forEach((v,i)=>assert(Math.abs(v-bounds[i])<1e-6,model+' '+bounds));
    assert.deepEqual(tags,new Set([5,7,10+b.profile[0],...(['ammobox','mail'].includes(model)?[4]:[])]),model);
    assert(b.i.every(i=>i>=0&&i<b.p.length/3));
    // Cull-facing inlays must point out of the model even on the reverse
    // orientation. Test the averaged normal across bevels and round rims.
    const vertex=(arr,i)=>new THREE.Vector3().fromArray(arr,b.i[i]*3);
    for(let i=0;i<b.i.length;i+=3){
      const a=vertex(b.p,i);
      const cross=vertex(b.p,i+1).sub(a).cross(vertex(b.p,i+2).sub(a));
      const normal=vertex(b.n,i).add(vertex(b.n,i+1)).add(vertex(b.n,i+2));
      assert(cross.dot(normal)>1e-10,model+' reversed or flat triangle '+i/3);
    }
    if(!turn&&!opened)total+=b.i.length/3;
  }
}
assert(total<5000,'leave headroom below the original 5464 triangles');
console.log(Object.keys(limits).length,'models, four rotations, both search states, original extents and finishes,',total,'triangles');
