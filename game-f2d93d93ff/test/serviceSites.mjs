import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder,THREE} from '../client/render/surface.js';
import {refit,furniture} from '../client/render/specimen.js';
import {equipment} from '../client/render/outdoors.js';
import {waterFixture} from '../client/render/utilityFixtures.js';

// Horizontal bounds before dressing and grounded track shoes, after the static batch fits each tile.
const bounds={
  trolley:[-.998,.998,.0065,1.1,-.321384,.321384],
  spare:[-.938,.938,.007,.933,-.4465,.4465],
  bits:[-.948,.948,0,1.115,-.445,.445],
  cart:[-.9665,.9665,.0065,1.1,-.4605,.4605],
  bagsCart:[-.908,.908,.0025,1.634,-.4055,.4055],
  snowmobile:[-1.4095,1.470097,0,1.055782,-.433,.433],
  pool:[-.982,.982,0,.8425,-.4935,.4935]
};
const counts={};
for(const region of ['tunnels','mill','resort']){
  for(const f of loadMap(region).fittings){
    const kind=f.kind;
    if(!bounds[kind]||!(kind==='pool'?f.venue==='spa':f.roadside))continue;
    const b=new Builder();
    b.profile=furniture[kind];
    (kind==='pool'?waterFixture:equipment)(b,Object.freeze({...f}));
    refit(b,0,b.profile);
    for(const values of [b.p,b.n,b.uv,b.c])assert(values.every(Number.isFinite));
    const axes=[[],[],[]],sign=f.rev?-1:1;
    for(let j=0;j<b.p.length;j+=3){
      const x=b.p[j]-f.x-f.w/2,z=b.p[j+2]-f.y-f.h/2;
      axes[0].push(sign*(f.turn?z:x));
      axes[1].push(b.p[j+1]);
      axes[2].push(sign*(f.turn?-x:z));
    }
    const now=axes.flatMap(a=>[Math.min(...a),Math.max(...a)]);
    assert(now.every((v,j)=>Math.abs(bounds[kind][j]-v)<1e-6),kind+' '+now);
    const at=(values,j)=>new THREE.Vector3().fromArray(values,b.i[j]*3);
    for(let j=0;j<b.i.length;j+=3){
      const p=at(b.p,j),face=at(b.p,j+1).sub(p).cross(at(b.p,j+2).sub(p));
      const n=at(b.n,j).add(at(b.n,j+1)).add(at(b.n,j+2));
      assert(face.dot(n)>1e-10,kind+' triangle '+j/3);
    }
    assert(b.i.length/3<3200);
    counts[kind]=(counts[kind]||0)+1;
  }
}
assert.deepEqual(counts,{trolley:6,spare:8,bits:6,cart:8,bagsCart:8,snowmobile:8,pool:7});
console.log('All 51 mill, mine and resort placements retain horizontal extents and valid normals.');
