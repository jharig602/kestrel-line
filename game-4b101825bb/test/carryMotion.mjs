import assert from 'node:assert/strict';
import {THREE} from '../client/render/surface.js';
import {carryMotion} from '../client/render/carryMotion.js';

function pose(pack){
  const chest=new THREE.Bone(),gun=new THREE.Bone(),head=new THREE.Bone();
  chest.add(gun,head);
  const move=carryMotion(),p={look:[,,,,,pack],age:2,walk:0};
  function frame(vx,aim=0,active=true){
    chest.position.set(.02,.92,.03);
    chest.rotation.set(.02,.03,-.04);
    head.rotation.set(0,0,0);
    gun.position.set(.07,.3,-.04);
    gun.rotation.set(-.02,.025,.04);
    chest.updateMatrixWorld(true);
    const muzzle=gun.matrixWorld.clone();
    move(p,{aim},1/60,active,vx,0,chest,head,gun);
    chest.updateMatrixWorld(true);
    assert(muzzle.elements.every((x,j)=>Math.abs(x-gun.matrixWorld.elements[j])<1e-10));
    return {lean:chest.rotation.z+.04,yaw:chest.rotation.y-.03,head:head.rotation.y};
  }
  frame(0);
  const push=frame(4);
  for(let j=0;j<60;j++)frame(4);
  p.walk=Math.PI/2;
  const swing=frame(4);
  p.walk=0;
  const brake=frame(0);
  assert(push.lean<0&&brake.lean>0);
  for(let j=0;j<80;j++)frame(0);
  const turn=frame(0,.6);
  assert(turn.yaw>0&&turn.head<0);
  assert.equal(frame(0,0,false).lean,0);
  frame(0,Math.PI-.01);
  assert(Math.abs(frame(0,-Math.PI+.01).yaw)<.01);
  return swing.yaw;
}
assert(pose('bag-portage')<pose('bag-sling')*.7);
console.log('Weight, braking, heading wrap, gesture exclusion and unchanged gun transform passed.');
