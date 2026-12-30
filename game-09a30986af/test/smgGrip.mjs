import assert from 'node:assert/strict';
import { itemsWhere } from '../shared/items/registry.js';
import { THREE as T } from '../client/render/surface.js';
import { armLayout, makeHands } from '../client/render/hands.js';
import { fittedArmLayout, BONE_COUNT, shape } from '../client/render/people.js';
import { kitLook } from '../client/render/studio.js';
import { newWardrobe } from '../shared/data/clothing.js';

const compact={
  'smg-stoker':[.54,288,205,252,98,228,-18],
  'smg-wasp':[.48,281,194,242,98,218,-21],
  'smg-tug':[.59,302,198,247,98,224,-22.5], 'smg-shrew':[.565,288,191,238,98,210,-21],
  'smg-cutter':[.50,296,193,254], 'smg-rattle':[.52,314,198,245], 'smg-pipit':[.45,270,203,238],
  'smg-kite':[.59,301,189,253,98,220,-22.5], 'smg-dart':[.51,263,179,232,98,206,-21],
  'carbine-rook':[.711,363,245,318,152,282,-19]
};
for(const {id} of itemsWhere(d=>d.type==='weapon')){
  if(!compact[id]){
    for(const len of [.25,.5,.95])assert.deepEqual(fittedArmLayout(id,len),armLayout(id,len),id);
    continue;
  }
  const [len,span,start,end,trigger=98,center,sill]=compact[id];
  const x=u=>.33+(u-trigger)*len/span;
  const layout=fittedArmLayout(id),support=layout[1][2];
  assert.deepEqual(layout[0],armLayout(id,len)[0]);
  const look=kitLook({inv:{equip:{primary:{id}}},wardrobe:newWardrobe()});
  const {tip,arrays:a}=shape(look,true);
  assert(Math.abs(tip-x(span))<1e-8);
  for(const v of Object.values(a))assert(v.every(Number.isFinite));
  const bones=Array.from({length:BONE_COUNT},()=>new T.Bone());
  const animate=makeHands(bones,layout),gun=bones[3],forearm=bones[13];
  const p={look,tools:[],age:0,prone:0,crouch:0};
  function local(x,y,z){
    return new T.Vector3(x,y-1,z).applyQuaternion(forearm.quaternion).add(forearm.position)
      .sub(gun.position).applyQuaternion(gun.quaternion.clone().invert());
  }
  for(const [rot,offset] of [
    [[0,0,0],[0,.2,0]],[[0,0,0],[-.04,.31,-.025]],[[.07,.32,-.58],[-.04,.23,.024]]
  ]){
    for(const action of [null,...[.05,.4,.85,1].map(t=>({kind:'reload',t}))]){
      gun.rotation.set(...rot);gun.position.set(...offset);
      animate(p,action);
      for(const b of bones)assert([...b.position.toArray(),...b.quaternion.toArray()].every(Number.isFinite));
      if(action&&action.t<1)continue;
      const palm=local(support[0]+.02,support[1],support[2]);
      assert(palm.x>x(start)&&palm.x<x(end),id+' palm misses fore-end');
      if(center){
        // Solver rotation shifts the skin slightly relative to the wrist.
        // Palm top is 21.5 mm above the wrist in the gun's local frame.
        assert(Math.abs(support[0]+.02-x(center))<1e-6,id+' wrist target off center');
        assert(Math.abs(palm.x-x(center))<.002,id+' support palm off center');
        const contact=palm.y+.0215-sill*.00197;
        assert(contact>-.001&&contact<.006,id+' support palm misses bottom');
      }
      // Include the complete cuff, glove and support sleeve.
      let front=0;
      for(let i=0;i<a.position.length;i+=3){
        const j=i/3*4;
        if(a.skinIndex[j]!==13&&a.skinIndex[j+1]!==13)continue;
        const q=local(a.position[i],a.position[i+1],a.position[i+2]);
        front=Math.max(front,q.x);
      }
      assert(front<tip-.04,id+' support hand too close to muzzle');
    }
  }
}
console.log('Short weapon support palms on fore-ends through rest, aim, inspection and reseating. Other layouts unchanged.');
