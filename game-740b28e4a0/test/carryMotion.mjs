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
  p.age=2*Math.PI/.378;
  for(let i=0;i<160;i++)frame(0);
  assert(frame(0).lean<-.06,'idle gear check');
  p.age=Math.PI/(2*1.14);p.chill=1;
  assert(frame(0).lean<-.04,'chill');
  p.shoulder=1;
  assert(Math.abs(frame(0).lean)<.004,'presentation stops gesture');
  return swing.yaw;
}
assert(pose('bag-portage')<pose('bag-sling')*.7);
console.log('Weight, braking, heading wrap, gesture exclusion and unchanged gun transform passed.');

// Exercise the real interpolation-to-skeleton path, including a remote
// actor whose last velocity and sprint flags outlive its last position.
const {initPeople,makePerson}=await import('../client/render/people.js');
const {STANCE}=await import('../shared/sim/actor.js');
initPeople([0,0]);
for(const hz of [30,60,120]){
  for(const kind of ['player','contractor','scav']){
    const who=makePerson(new THREE.Scene(),[1,kind,'carbine-line',null,null,'bag-portage',null,2,[],3],{me:kind==='player'});
    const a={x:0,y:0,z:0,stance:STANCE.STAND,alive:true,perception:2,aim:0,vx:0,vy:0};
    const chest=who.mesh.skeleton.bones[1],frame=()=>who.update(a,1/hz);
    for(let i=0;i<hz;i++)frame();
    a.vx=5;a.sprinting=true;
    let push=0;
    for(let i=0;i<hz;i++){
      a.x+=a.vx/hz;frame();
      push=Math.max(push,-chest.rotation.z-who.lean);
    }
    assert(push>.085&&push<.19,kind+' acceleration '+push+' at '+hz);
    assert(who.carry>.99);
    const phase=who.walk;
    let brake=0;
    for(let i=0;i<hz;i++){
      frame();
      brake=Math.max(brake,chest.rotation.z+who.lean);
    }
    assert(brake>.02&&brake<.11,kind+' braking '+brake+' at '+hz);
    assert(who.carry<.001&&who.walk===phase,'held sprint settles without extra footsteps');
    a.x+=40;frame();
    assert(Math.abs(chest.rotation.z+who.lean)<1e-6,'no false inertia from teleport');
    who.remove();
  }
}
console.log('Player and remote start, stop, held sprint and warp at 30/60/120 Hz passed.');
