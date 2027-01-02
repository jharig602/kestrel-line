import assert from 'node:assert/strict';
import {Builder,THREE} from '../client/render/surface.js';
import {container} from '../client/render/containers.js';
import {containerSkins,refit} from '../client/render/specimen.js';
import {styles} from '../client/render/containerStyles.js';

// Preserve the original left/right, base/lid and rear/front limits in
// local tile metres. The two bags sit a millimetre above the ground.
const limits={
  medbox:[-.42,.42,0,.647,-.33,.377],
  case:[-0.437,0.437,0,0.365,-0.333,0.4375],
  crate:[-0.4705,0.4705,0,0.822,-0.432,0.454],
  pallet:[-0.4825,0.4825,0,0.803,-0.43,0.43],
  vault:[-0.411,0.411,0,0.821,-0.411,0.411],
  trauma:[-0.486,0.486,0.001,0.513,-0.294,0.3285],
  duffel:[-0.486,0.486,0.001,0.513,-0.294,0.294],
  safe:[-0.4375,0.4375,0,1.114,-0.41,0.473],
  cooler:[-0.4605,0.4605,0,0.613,-0.3315,0.3315],
  cold:[-0.3305,0.3305,0,0.797,-0.305,0.305],
  firstAid:[-0.2895,0.2895,0,0.338,-0.221,0.3175],
  toolbox:[-0.46,0.46,0,1.007,-0.32,0.3605],
};
let triangles=0;
for(const [model,expected] of Object.entries(limits)){
  const kind=Object.keys(styles).find(key=>styles[key].some(style=>style.model===model));
  assert(kind,model);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,cs=Math.cos(a),sn=Math.sin(a);
    const c=Object.freeze({id:108,kind,x:18.5+i,y:12.5});
    function render(opened){
      const b=new Builder();
      b.profile=containerSkins[model];
      container(b,Object.freeze({...c,opened}),a,model);
      refit(b,0,b.profile);
      return b;
    }
    // Search state lives on the server. The static floor batch cannot
    // disclose what is in a particular player's search result.
    const b=render(false);
    assert.deepEqual(render(true),b,model+' must be stable on reopening');
    for(const array of [b.p,b.c,b.n,b.uv])assert(array.every(Number.isFinite),model);
    assert(b.i.every(j=>Number.isInteger(j)&&j>=0&&j<b.p.length/3));
    const tags=new Set(),axes=[[],[],[]];
    for(let j=0;j<b.p.length;j+=3){
      const x=b.p[j]-c.x,z=b.p[j+2]-c.y;
      axes[0].push(x*cs-z*sn);
      axes[1].push(b.p[j+1]);
      axes[2].push(x*sn+z*cs);
      tags.add(Math.floor((b.uv[j/3*2]+.25)/4));
    }
    const limits=axes.flatMap(axis=>[Math.min(...axis),Math.max(...axis)]);
    expected.forEach((v,k)=>assert(Math.abs(v-limits[k])<1e-6,model+' limits '+limits));
    const finishes=new Set([5,7,10+b.profile[0]]);
    if(model==='crate'||model==='pallet')finishes.add(4);
    assert.deepEqual(tags,finishes,model+' surface tags');
    const at=(array,k)=>new THREE.Vector3().fromArray(array,3*b.i[k]);
    for(let k=0;k<b.i.length;k+=3){
      const p=at(b.p,k),area=at(b.p,k+1).sub(p).cross(at(b.p,k+2).sub(p));
      const facing=at(b.n,k).add(at(b.n,k+1)).add(at(b.n,k+2));
      assert(area.dot(facing)>1e-10,model+' reversed or flat triangle '+k/3);
    }
    if(!i)triangles+=b.i.length/3;
  }
}
assert(triangles<=6140,'original combined triangle count');
console.log(Object.keys(limits).length,'search containers in all four rotations with original bounds and finishes,',triangles,'triangles');
