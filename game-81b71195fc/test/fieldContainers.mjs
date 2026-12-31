import assert from 'node:assert/strict';
import {Builder,THREE} from '../client/render/surface.js';
import {container} from '../client/render/containers.js';
import {containerSkins,refit} from '../client/render/specimen.js';
import {styles} from '../client/render/containerStyles.js';

// Original bounds in local metres. A tool roll is asymmetric, and the
// lower seam of its canvas is lifted half a millimetre clear of the floor.
const limits={
  roll:[-.4075,.4495,.0005,.413,-.208,.4865],
  tube:[-.359,.36,0,.869,-.32,.35],
  card:[-.4835,.4835,0,1.308,-.3425,.378],
  locker:[-.46,.46,0,1.875,-.33,.38],
  magazines:[-.361,.361,0,.468,-.181,.2005],
  archive:[-.4105,.4105,0,1.838,-.333,.333],
  cash:[-.3285,.3285,0,.417,-.251,.313],
  drum:[-.412,.412,0,.983,-.412,.412],
  pack:[-.398,.398,0,.8345,-.2555,.2975],
  single:[-.2825,.2825,0,1.998,-.291,.345],
  trunk:[-.465,.465,0,.564,-.3375,.3485],
  cabinet:[-.401,.401,0,1.47,-.345,.3855]
};
let triangles=0;
for(const [model,limitsXYZ] of Object.entries(limits)){
  const kind=Object.keys(styles).find(id=>styles[id].some(s=>s.model===model));
  assert(kind);
  for(let turn=0;turn<4;turn++){
    const angle=turn*Math.PI/2;
    const c=Object.freeze({id:turn,kind,x:12.5+turn,y:19.5});
    const b=new Builder();
    b.profile=containerSkins[model];
    container(b,c,angle,model);
    refit(b,0,b.profile);
    const axes=[[],[],[]],tags=new Set();
    for(const arr of [b.p,b.n,b.uv,b.c])assert(arr.every(Number.isFinite),model);
    for(let i=0;i<b.p.length;i+=3){
      const x=b.p[i]-c.x,z=b.p[i+2]-c.y;
      axes[0].push(x*Math.cos(angle)-z*Math.sin(angle));
      axes[1].push(b.p[i+1]);
      axes[2].push(x*Math.sin(angle)+z*Math.cos(angle));
      tags.add(Math.floor((b.uv[i/3*2]+.25)/4));
    }
    const bounds=axes.flatMap(a=>[Math.min(...a),Math.max(...a)]);
    limitsXYZ.forEach((v,i)=>assert(Math.abs(v-bounds[i])<1e-6,model+' '+bounds));
    const expected=[5,7,10+b.profile[0]];
    if(['locker','drum','single','trunk','cabinet'].includes(model))expected.push(4);
    assert.deepEqual(tags,new Set(expected),model);
    const v=(a,i)=>new THREE.Vector3().fromArray(a,3*b.i[i]);
    for(let i=0;i<b.i.length;i+=3){
      const p=v(b.p,i);
      const n=v(b.p,i+1).sub(p).cross(v(b.p,i+2).sub(p));
      const avg=v(b.n,i).add(v(b.n,i+1)).add(v(b.n,i+2));
      assert(n.dot(avg)>1e-10,model+' flipped or degenerate face '+i/3);
    }
    if(!turn)triangles+=b.i.length/3;
  }
}
assert(triangles<6000);
console.log(Object.keys(limits).length,'containers in four rotations with preserved dimensions and finish tags,',triangles,'triangles');
