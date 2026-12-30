import assert from 'node:assert/strict';
import {Builder,THREE} from '../client/render/surface.js';
import {equipment} from '../client/render/outdoors.js';
import {furniture,refit} from '../client/render/specimen.js';

function draw(f){
  const b=new Builder();
  b.profile=furniture.stone;
  equipment(b,f);
  return b;
}

// All blocks must be closed, with non-collapsed faces and an actual
// floor contact. Compare coordinates rather than indices across hard edges.
function check(b){
  const edges=new Map();
  const at=i=>new THREE.Vector3().fromArray(b.p,3*b.i[i]);
  for(let i=0;i<b.i.length;i+=3){
    const a=at(i),c=at(i+1),d=at(i+2);
    const n=c.clone().sub(a).cross(d.clone().sub(a));
    assert.ok(n.length()>1e-7,'collapsed facet');
    assert.ok(n.normalize().dot(new THREE.Vector3().fromArray(b.n,3*b.i[i]))>.999);
    for(const [p,q] of [[a,c],[c,d],[d,a]]){
      const key=[p.toArray().join(),q.toArray().join()].sort().join('/');
      edges.set(key,(edges.get(key)||0)+1);
    }
  }
  assert.ok([...edges.values()].every(n=>n===2),'unsealed fracture');
}

for(let i=0;i<64;i++){
  const turn=!!(i&1),rev=!!(i&2);
  const f=Object.freeze({kind:'stone',x:i*11%43,y:i*5,w:turn?2:3,h:turn?3:2,turn,rev});
  const b=draw(f);
  if(i<4){
    check(b);
    assert.deepEqual(b.p,draw(f).p,'placement must be deterministic');
  }
  assert.ok(b.i.length/3<=880&&b.p.length/3<=2640);
  refit(b,0,furniture.stone);
  for(const a of [b.c,b.uv,b.p,b.n])assert.ok(a.every(Number.isFinite));
  const feet=new Set(),cover=new Set();
  let peak=0;
  for(let j=0;j<b.p.length;j+=3){
    const x=b.p[j]-f.x,z=b.p[j+2]-f.y,h=b.p[j+1];
    assert.ok(x>0&&x<f.w&&z>0&&z<f.h&&h>=0,'footprint');
    assert.equal(Math.floor((b.uv[j/3*2]+.25)/4),55);
    const cell=Math.floor(z)*f.w+Math.floor(x);
    if(h===0)feet.add(cell);
    if(h>.26)cover.add(cell);
    peak=Math.max(peak,h);
  }
  assert.equal(feet.size,6);
  assert.equal(cover.size,6);
  assert.ok(peak>.9&&peak<1.25,'low cover height');
}
console.log('Granite ledges passed 64 placements, all turns, cover and budget checks');
