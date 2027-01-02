import {THREE as T} from './surface.js';
import {makeArm} from './hands.js';

// The operator skin uses +x forward. Solve against the same bind points
// as the raid rig, with feet relative to the floor and hands on the bar.
export function poseActivity(person,p){
  const bones=person.mesh.skeleton.bones,[hips,chest,head]=bones;
  const x=p.back||0;
  person.root.rotation.y=-p.aim;
  hips.position.set(x,p.hip,0);hips.rotation.set(0,0,0);
  chest.rotation.set(0,0,p.lean);
  chest.position.set(x-.135*Math.sin(p.lean),p.hip+.135*Math.cos(p.lean),0);
  head.position.set(.01,.45,0);head.rotation.set(0,0,-.6*p.lean-.07);
  const arms=person.campArms??=person.armBind.map((layout,i)=>makeArm(layout,bones[10+2*i],bones[11+2*i]));
  for(let i=0;i<2;i++){
    const leg=4+3*i,dx=p.feet[i][0]-x,dy=p.hip-p.feet[i][1];
    const d=Math.max(.1,Math.min(.809,Math.hypot(dx,dy)));
    const thigh=Math.atan2(dx,dy)+Math.acos((d*d+.41**2-.4**2)/(.82*d));
    const shin=-Math.acos((d*d-.41**2-.4**2)/(.82*.4));
    bones[leg].rotation.set(0,0,thigh);
    bones[leg+1].rotation.set(0,0,shin);
    bones[leg+2].rotation.set(0,0,-thigh-shin);
    const arm=arms[i],hand=p.hands[i];
    arm.goal.set(...hand).sub(chest.position).applyAxisAngle(axis,-p.lean);
    arm.solve();
  }
}
const axis=new T.Vector3(0,0,1);

// Shared primitives are owned by the walker strip. The invisible horizontal
// depth surface hides only submerged geometry, preserving the baked water.
export function activityKit(){
  const cylinder=new T.CylinderGeometry(1,1,1,20);
  const steel=new T.MeshStandardMaterial({color:0xbfc7cb,metalness:.45,roughness:.45});
  const rubber=new T.MeshStandardMaterial({color:0x263036});
  const rim=new T.MeshStandardMaterial({color:0xcb562c});
  const mask=new T.MeshBasicMaterial({colorWrite:false,depthWrite:true});
  function equip(person,id){
    const group=new T.Group();
    person.root.add(group);
    function part(radius,length,z,material){
      const obj=new T.Mesh(cylinder,material);
      obj.rotation.x=Math.PI/2;
      obj.position.z=z;obj.scale.set(radius,length,radius);
      group.add(obj);
      return obj;
    }
    if(id==='strength'){
      part(.024,1.85,0,steel);
      for(const s of [-1,1]){
        part(.21,.11,s*.665,rubber);part(.195,.07,s*.76,rim);
        part(.087,.026,s*.81,steel);
      }
    }else if(id==='endurance')part(.029,.49,0,rubber);
    else if(id==='tub'){
      const water=part(1.36,.006,0,mask);
      water.rotation.x=0;water.renderOrder=0;
    }
    return group;
  }
  return {equip,dispose(){for(const o of [cylinder,steel,rubber,rim,mask])o.dispose();}};
}
