// Check grip, loading gate and stock clearance in chest space.
import assert from 'node:assert/strict';
import {THREE as T} from '../client/render/surface.js';
import {BONE_COUNT,fittedArmLayout} from '../client/render/people.js';
import {makeHands} from '../client/render/hands.js';
import {fieldModel} from '../client/ui/fieldModels.js';

const boar='shotgun-boar';
const butt=fieldModel({id:boar,mods:{}},false,true).flatMap(f=>f.pts)
  .filter(([u])=>u<=18)
  .map(([u,v,w])=>new T.Vector3(.33+(u-181)*1.049/535,v*.00197,.05+w*.00197));
assert(butt.length>24);
for(const id of [boar,'shotgun-alder','shotgun-patrol','shotgun-heath']){
  const layout=fittedArmLayout(id);
  const bones=Array.from({length:BONE_COUNT},()=>new T.Bone());
  const pose=makeHands(bones,layout),gun=bones[3];
  const model={look:[1,'pmc',id],tools:[],age:0,prone:0,crouch:0};
  function palm(j){
    const lower=bones[11+2*j];
    return new T.Vector3(...layout[j][2]).sub(new T.Vector3(0,1,0)).applyQuaternion(lower.quaternion).add(lower.position);
  }
  const at=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(gun.quaternion).add(gun.position);
  for (const [x,y,z,a,b,c] of [[-.04,.23,.024,.07,.32,-.58],[0,.2,0,0,0,0]]){
    for(let i=0;i<=100;i++){
      gun.position.set(x,y,z);gun.rotation.set(a,b,c);
      const t=i/100;
      pose(model,{kind:'shell',t});
      assert(palm(0).distanceTo(at(.33,-.055,.055))<1e-6,id+' trigger hand '+i);
      assert.equal(bones[14].position.length(),0);
      if(i===0||i===100)assert.deepEqual(gun.position.toArray(),[x,y,z]);
      if(i>=16&&i<=83){
        if(id===boar){
          for(const v of butt)assert(v.clone().applyQuaternion(gun.quaternion).add(gun.position).x>.035,'stock behind shoulder');
        }else{
          assert(Math.abs(gun.position.x-x+.098)<1e-8);
          assert.equal(gun.position.z,z);
        }
        if(i===78)assert(palm(1).distanceTo(id===boar?at(.427,-.063,.05):at(.5,-.115,.05))<1e-6,'gate '+id);
      }
    }
  }
}
console.log('Boar sides and three control shotguns, 808 shell poses checked');
