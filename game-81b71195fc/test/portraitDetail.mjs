import assert from 'node:assert/strict';
import { BONE_COUNT,shape } from '../client/render/people.js';
import { kitLook } from '../client/render/studio.js';
import { newWardrobe } from '../shared/data/clothing.js';

const wardrobe=newWardrobe();
function dressed(items){
  const equip=Object.fromEntries(Object.entries(items).map(([k,id])=>[k,{id}]));
  return kitLook({inv:{equip},wardrobe});
}
const items=[
  {}, {primary:'carbine-line'}, {helmet:'helm-breaker'}, {helmet:'helm-switchyard'},
  {helmet:'helm-signals',ears:'wear-yard-monitor'}, {eyes:'wear-fitter-goggles'},
  {face:'wear-sluice-mask'}, {eyes:'wear-snowblind-twin',face:'wear-ash-filter',ears:'wear-yard-monitor'}
];
const profiles=[
  ...items.map(dressed),
  [32,'contractor','carbine-marker',null,'rig-scout','bag-sling',null,0,['mod-brake'],566845403],
  [48,'contractor','rifle-drift','helm-signals','rig-scout','bag-line',null,0,['mod-scope'],2952372974],
  [416,'guard','rifle-kestrel',null,'rig-linesman','bag-day',null,1,[],2204268841],
  ...[1452626703,4068207356,11657900,1023672711,2447153298,2354919663].map((seed,i)=>
    [i+1,'scav','smg-cutter',null,null,null,null,1,[],seed])
];
let eyes=0,weave=0,largest=0;
for(const [index,look] of profiles.entries()){
  const me=index<items.length;
  const live=shape(look,me), still=shape(look,me,true);
  const a=still.arrays,n=a.position.length/3;
  largest=Math.max(n,largest);
  assert.equal(still.tip,live.tip);
  assert.deepEqual(still.mounts,live.mounts);
  assert( n>live.arrays.position.length/3 );
  assert(a.index.length%3===0&&a.index.every(i=>i<n));
  for(const [key,size] of Object.entries({normal:3,position:3,color:3,uv:2,skinIndex:4,skinWeight:4})){
    assert.equal(a[key].length,n*size,key);
    assert(a[key].every(Number.isFinite),key);
  }
  assert(a.skinIndex.every(i=>i<BONE_COUNT));
  // The cornea on either side spans both lid margins and has a
  // forward-facing, curved optical normal. No detached iris disks.
  const corneas=[[],[]];
  for(let i=0;i<n;i++){
    const j=3*i,k=4*i,kind=a.uv[2*i],w=a.skinWeight;
    assert(Math.abs(w[k]+w[k+1]+w[k+2]+w[k+3]-1)<1e-5);
    assert(Math.abs(Math.hypot(a.normal[j],a.normal[j+1],a.normal[j+2])-1)<1e-4,'profile '+index+' normal '+i);
    if(Math.abs(kind-2.2)<.001){
      assert(a.position[j+1]>1.55&&a.position[j+1]<1.58);
      const v=a.uv[2*i+1],z=a.position[j+2];
      assert(v>=0&&v<=1&&a.normal[j]>0);
      assert(Math.abs(z)>.014&&Math.abs(z)<.05);
      assert.equal(a.skinIndex[k+1],2);
      assert.equal(w[k+1],1);
      corneas[Number(z>0)].push({v,ny:a.normal[j+1],nz:a.normal[j+2]});
    }
    if(Math.abs(kind-.12)<.001)weave++;
  }
  if(corneas.some(rows=>rows.length)){
    eyes++;
    assert.equal(corneas[0].length,corneas[1].length);
    for(const rows of corneas){
      const bands=new Set(rows.map(p=>p.v));
      assert(bands.has(0)&&bands.has(1)&&bands.size>=5);
      assert(rows.every((p,i)=>i===0||p.v>=rows[i-1].v));
      assert(rows.some(p=>p.ny<-.2)&&rows.some(p=>p.ny>.2));
      assert(rows.some(p=>p.nz<-.5)&&rows.some(p=>p.nz>.5));
    }
  }
  if(index===0||index===8||index===14){
    assert.deepEqual(shape(look,me,true).arrays,a);
    assert.deepEqual(shape(look,me).arrays,live.arrays);
  }
}
assert.equal(eyes,8);
assert(weave>500);
console.log(profiles.length,'portraits,',eyes,'uncovered eye pairs. Largest mesh',largest,'vertices.');

// Check each part direction and cut, including the helmet swap on the
// same face. Brow and beard fibres sit below this scalp band.
for(const seed of [9,18,27,52,57,1023672711]){
  const look=[1,'scav',null,null,null,null,null,0,[],seed];
  for(const helmet of [null,'helm-signals']){
    look[3]=helmet;
    const a=shape(look,false,true).arrays;
    let roots=0;
    for(let i=0;i<a.position.length/3;i++){
      const y=a.position[3*i+1];
      if(y<=1.605||Math.abs(a.uv[2*i]-2.4)>.001)continue;
      roots++;
      assert(y<1.75,'hair crest outside head bounds');
      assert.equal(a.skinIndex[4*i+1],2);
      assert.equal(a.skinWeight[4*i+1],1);
      assert(Math.abs(Math.hypot(...a.normal.subarray(i*3,i*3+3))-1)<1e-4);
    }
    assert(helmet ? roots===0 : roots>1000,'scalp coverage for seed '+seed);
  }
}
