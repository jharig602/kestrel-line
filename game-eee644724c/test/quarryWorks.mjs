import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder,THREE} from '../client/render/surface.js';
import {refit,furniture} from '../client/render/specimen.js';
import {equipment} from '../client/render/outdoors.js';
import {site} from '../client/render/sites.js';

for(const [name,kind] of [['quarry','blocks'],['tunnels','jacks']]){
  const fixtures=loadMap(name).fittings.filter(f=>f.kind===kind);
  assert.equal(fixtures.length,name==='quarry'?9:7);
  let triangles;
  for(const f of fixtures){
    const w=f.turn?f.h:f.w,h=f.turn?f.w:f.h;
    const base=new Builder(),b=new Builder();
    base.profile=b.profile=furniture[kind];
    site(base,{kind,x:-w/2,y:-h/2,w,h});
    equipment(b,Object.freeze({...f}));
    refit(b,0,b.profile);
    for(const arr of [b.p,b.c,b.n,b.uv])assert(arr.every(Number.isFinite));
    const axes=[[],[],[]];
    for(let k=0;k<b.p.length;k+=3){
      const x=b.p[k]-f.x-f.w/2,z=b.p[k+2]-f.y-f.h/2;
      axes[0].push(f.turn?z:x);
      axes[1].push(b.p[k+1]);
      axes[2].push(f.turn?x:z);
    }
    for(let i=0;i<3;i++){
      const old=base.p.filter((_,k)=>k%3===i);
      for(const op of [Math.min,Math.max])assert(Math.abs(op(...old)-op(...axes[i]))<1e-6,kind+' changed bounds '+i);
    }
    const point=(a,j)=>new THREE.Vector3().fromArray(a,b.i[j]*3);
    for(let i=0;i<b.i.length;i+=3){
      const a=point(b.p,i),face=point(b.p,i+1).sub(a).cross(point(b.p,i+2).sub(a));
      const n=point(b.n,i).add(point(b.n,i+1)).add(point(b.n,i+2));
      assert(face.dot(n)>1e-10,kind+' face '+i/3);
    }
    triangles=b.i.length/3;
    assert(triangles<1600);
  }
  console.log(kind,fixtures.length,'placements retain the original bounds and normals,',triangles,'triangles');
}
