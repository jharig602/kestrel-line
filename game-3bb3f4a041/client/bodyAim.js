// Convert the last rendered pose under the pointer into a point on the
// simulation rig. Never send the identity of a target or a requested wound.
import { Vector3, Raycaster } from '../node_modules/three/build/three.module.js';
import { anatomy, between, castBody, incline } from '../shared/sim/anatomy.js';
import { shoulderOf } from '../shared/sim/actor.js';
import { SEEN } from '../shared/sim/vision.js';

const ray = new Raycaster(), v = new Vector3();
const sim = v => [v.x,v.z,v.y];
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

// Sample the skinned model's head, trunk and joint chains. The rig is the
// same for a stand-in, a dressed contractor and a scav. Ignore packs and guns.
export function posedParts(person, shapes) {
  const bones=person.mesh.skeleton.bones;
  const point=(i,x=0,y=0,z=0)=>sim(v.set(x,y,z).applyMatrix4(bones[i].matrixWorld));
  const points = {
    head:[point(2,0,.11)], neck:[point(1,0,.38),point(2)],
    thorax:[point(1,0,.11),point(1,0,.22)], stomach:[point(0),point(1)]
  };
  for(const [side,leg,arm] of [['right',4,10],['left',7,12]]) {
    const [S,E,H]=person.armBind[side==='right'?0:1];
    const bind=(i,[x,y,z])=>point(i,x,y-1,z);
    const shoulder=bind(arm,S), elbow=bind(arm+1,E), hand=bind(arm+1,H);
    points[side+'Shoulder']=[shoulder];
    points[side+'UpperArm']=[between(shoulder,elbow,.4),elbow];
    points[side+'Forearm']=[elbow,between(elbow,hand,.75)];
    points[side+'Hand']=[between(elbow,hand,.91),hand];
    points[side+'Thigh']=[point(leg,0,-.04),point(leg+1)];
    points[side+'Calf']=[point(leg+1),point(leg+2,0,.05)];
    points[side+'Foot']=[point(leg+2),point(leg+2,.12)];
  }
  return shapes.map(({part,r})=>{
    const [start,end=start]=points[part];
    return {part,r,start,end};
  });
}

export function pointerAim(view,px,py,me,others) {
  if(!others.length) return null;
  ray.setFromCamera({x:2*px/view.w-1,y:1-2*py/view.h},view.cam);
  const origin=sim(ray.ray.origin), dir=sim(ray.ray.direction);
  let best=Infinity, result=null, exact=false;
  for(const o of others) {
    if(!o.alive || o.perception!==SEEN.SEEN || o.id===me.id) continue;
    const person=view.people.get(o.id);
    if(!person?.root.visible || !person.armBind) continue;
    v.copy(person.root.position); v.y+=.9;
    if(ray.ray.distanceSqToPoint(v)>3.24) continue;
    const shapes=anatomy(view.level.map,o);
    const visibleParts=posedParts(person,shapes);
    let hit=castBody(origin,dir,visibleParts,exact ? best : Infinity);
    if(hit) exact=true;
    else if(!exact) {
      // Just off the silhouette, keep the pointer offset instead of dropping
      // to chest height. A real intersection always wins over a near miss.
      hit=castBody(origin,dir,visibleParts.map(s=>({...s,r:s.r+.24})),best);
    }
    if(!hit) continue;
    best=hit.dist;
    const visible=between(hit.shape.start,hit.shape.end,hit.fraction);
    const shape=shapes.find(s=>s.part===hit.part);
    const centre=between(shape.start,shape.end,hit.fraction);
    // Preserve the pointer's offset in the image plane. No snap to centre.
    const offset=origin.map((n,i)=>n-visible[i]);
    const depth=dot(offset,dir);
    const [x,y,h]=centre.map((n,i)=>n+offset[i]-depth*dir[i]);
    result=[x,y,incline(view.level.map,me,x,y,h)];
  }
  return result;
}

// A stick supplies a horizontal bearing only. Select chest elevation along
// that bearing without changing yaw, even when aim assistance is off.
export function bearingPitch(map,me,others,angle) {
  const origin=shoulderOf(me), dx=Math.cos(angle), dy=Math.sin(angle);
  let best=Infinity, pitch=0;
  for(const o of others) {
    if(!o.alive || o.perception!==SEEN.SEEN || o.id===me.id) continue;
    const x=o.x-origin.x,y=o.y-origin.y,dist=x*dx+y*dy;
    if(dist<=0 || dist>=best || Math.abs(x*dy-y*dx)>.5) continue;
    const chest=anatomy(map,o).find(s=>s.part==='thorax');
    const at=between(chest.start,chest.end,.5);
    pitch=incline(map,me,...at);
    best=dist;
  }
  return pitch;
}
