// Poses are sampled at absolute fall progress. No forces, collision or
// movement feed back into the simulation. Local x faces forward, z right.
import {THREE} from './surface.js';
import {STANCE} from '../../shared/sim/actor.js';
import {angleDelta} from '../../shared/core/mathx.js';

const half=Math.PI/2, {clamp,smoothstep}=THREE.MathUtils;
const euler=new THREE.Euler(),target=new THREE.Quaternion(),origin=new THREE.Vector3();
const limb=new THREE.Vector3(),axis=new THREE.Vector3(),joint=new THREE.Vector3(),rotation=new THREE.Quaternion();
const mix=(a,b,t)=>t>=1?b:a+(b-a)*t;
function sample(seed,k){
  let x=Math.imul(seed^Math.imul(k,0x9e3779b1),0x45d9f3b);
  x=Math.imul(x^(x>>>16),0x45d9f3b);
  return ((x^(x>>>16))>>>0)/4294967296;
}

export function poseFall(p,a,dt,body,bones){
  const cue=a.fallCue || a, plan=a.fallPlan;
  const seed=(cue.seed??a.id??p.look?.[0]??0)|0;
  const aim=cue.aim??a.aim, vx=cue.vx||0, vy=cue.vy||0;
  const prone=cue.stance===STANCE.PRONE, crouched=cue.stance===STANCE.CROUCH;
  const speed=Math.min(1,Math.hypot(vx,vy)/5);
  const duration=(prone?.51:crouched?.78:.94)+.12*sample(seed,1)-.09*speed;
  const t=p.fall=a.settled?1:Math.min(1,p.fall+Math.max(0,dt)/duration);
  const side=plan?.side??(sample(seed,2)<.5?1:-1);
  const angle=plan?.angle??(prone?aim:aim+side*half);
  const compact=clamp(plan?.compact??0,0,1);
  const shift=(plan?.shift??speed*.27)/p.root.scale.x;
  const tight=!!plan?.constrained;
  const tucked=prone&&tight;
  const [hips,chest,head,gun]=bones;
  const hitSide=cue.dir==null?0:Math.sin(cue.dir-aim);
  const shock=smoothstep(t,0,.075)*(1-smoothstep(t,.075,.28));
  const release=prone||tight?1:smoothstep(t,0,.23);
  const drop=smoothstep(t,0,.34);
  const roll=smoothstep(t,prone?0:.12,.72);
  const land=smoothstep(t,.48,.73);
  const follow=smoothstep(t,.62,.95);
  const rebound=smoothstep(t,.70,.78)*(1-smoothstep(t,.78,.94));
  const yaw=angleDelta(a.aim,angle-side*half);
  // The hip leads the fall, then the shoulder and loose equipment catch
  // up. A prone actor rolls from face down without returning to a kneel.
  const grade=Math.tan(plan?.slope||0)*p.root.scale.x/p.root.scale.y;
  const tilt=half-Math.atan(grade);
  if(tucked){
    // No room to sweep a prone body through an arc. Roll shoulders and
    // knees into the chosen space along the safe axis instead.
    body.quaternion.setFromEuler(euler.set(side*(tilt-.26*(1-roll)),-yaw,0,'YXZ'));
  }else if(prone){
    target.setFromEuler(euler.set(side*tilt,-yaw,0,'YXZ'));
    body.quaternion.setFromEuler(euler.set(0,a.aim-aim,-half,'YXZ')).slerp(target,roll);
  }else{
    const facing=angleDelta(a.aim,aim);
    const turn=facing+angleDelta(facing,yaw)*smoothstep(t,.035,tight?.36:.69);
    body.quaternion.setFromEuler(euler.set(side*(tilt*roll-.047*rebound)-hitSide*.085*shock,-turn,0,'YXZ'));
  }

  // A tight aisle may have room only off centre. Use the planner's
  // signed offsets in metres while leaving the loot and body root fixed.
  const progress=1-(1-smoothstep(t,0,tight?.55:.78))**2;
  const carry=shift*(tucked?.94+.06*progress:tight?.22+.78*progress:progress);
  const lateral=(plan?.lateral||0)/p.root.scale.x*(tucked?1:.48+.52*smoothstep(t,0,.31));
  const heading=angle-a.aim;
  hips.position.set(0,.865,0);
  hips.rotation.set(0,side*.08*land*(sample(seed,3)-.5),0);
  const dx=Math.cos(heading),dz=Math.sin(heading);
  // Floor normal in pelvis space. Follow the downhill boot until the
  // shin takes the load, then hand support over to the hip.
  let height=.198;
  if(t<.72){
    rotation.multiplyQuaternions(body.quaternion,hips.quaternion).invert();
    axis.set(-dx*grade,1,-dz*grade).applyQuaternion(rotation);
  }
  // Knees give way separately. One heel drags, then the upper leg
  // folds across the lower one. Arrest the shins a little after impact.
  for(let k=0;k<2;k++){
    const legSide=k?-1:1,under=legSide===side;
    const hit=cue.part?.startsWith?.(k?'left':'right')&&/Thigh|Calf|Foot/.test(cue.part);
    const start=hit?0:under?.052:.116;
    const knee=prone?0:smoothstep(t,start,.34);
    const relax=smoothstep(t,under?.29:.36,under?.73:.89);
    const bend=sample(seed,6+k);
    const curl=mix((under?.12:.54)+.32*bend,1.23+.18*bend,compact);
    const thigh=bones[4+k*3],shin=bones[5+k*3],boot=bones[6+k*3];
    const fold=tucked?curl*.87:prone?.16:mix(crouched?.98:.24,1.08+(under?.11:0),knee);
    const flex=tucked?1.86*curl+.1:prone?.38:mix(crouched?1.84:.47,2.01,knee);
    thigh.rotation.set(mix(thigh.rotation.x,-legSide*(under?.01:.114),release),0,
      mix(thigh.rotation.z,mix(fold,curl,relax)+.088*rebound,release));
    shin.rotation.set(0,0,mix(shin.rotation.z,-mix(flex,1.78*curl+.082,relax),release));
    const toe=tucked?-.11:prone?-.86:-(thigh.rotation.z+shin.rotation.z)*(1-roll);
    boot.rotation.set(0,0,mix(boot.rotation.z,mix(toe,-.1-.35*sample(seed,8+k),follow),release));
    if(t<.72){
      joint.copy(shin.position).applyQuaternion(thigh.quaternion).add(thigh.position);
      height=Math.max(height,.086-joint.dot(axis));
      rotation.multiplyQuaternions(thigh.quaternion,shin.quaternion);
      joint.add(limb.copy(boot.position).applyQuaternion(rotation));
      const ankle=joint.dot(axis);
      rotation.multiply(boot.quaternion);
      const heel=joint.set(-.078,-.055,0).applyQuaternion(rotation).dot(axis);
      const tip=joint.set(.172,-.055,0).applyQuaternion(rotation).dot(axis);
      height=Math.max(height,.064+.04*roll*(1-land)-ankle,-ankle-Math.min(heel,tip));
    }
  }

  origin.copy(hips.position).applyQuaternion(body.quaternion);
  body.position.set(dx*carry-dz*lateral,height+.016*rebound+grade*carry,dz*carry+dx*lateral).sub(origin);

  const sag=tucked?.85+.15*roll:smoothstep(t,.15,.74);
  const bow=.18+.19*compact+.10*sample(seed,10);
  chest.position.set((.048-.022*compact)*sag-(prone&&!tight?.05*(1-roll):0),.998-.022*compact,-side*.123*(tucked?1:roll));
  chest.rotation.set(-side*(.135-.235*follow)*roll,side*.12*(sample(seed,11)-.5)*sag,
    mix(chest.rotation.z,-bow*sag-(tucked?0:tight?.17:.32)*drop*(1-land)+.073*rebound,release));
  head.position.set(.01,.45,0);
  head.rotation.set(-side*(.16+.18*sample(seed,12))*follow,
    side*(.28+.45*sample(seed,13))*sag+hitSide*.24*shock,
    -.08-.27*shock-.11*sag+.13*rebound);
  // Initially the hands follow the gun. The floor takes it as the shoulder lands.
  // Fold the muzzle down early where a forward sweep would hit a wall.
  const sling=prone||tight?1:smoothstep(t,.05,.73);
  const reach=tight?.19-.04*roll:.15*(prone?roll:1);
  const lift=tight&&!prone?(.049+.098*(crouched?1:drop))*(1-land):0;
  gun.position.set(reach*sling,.2+(.056+.03*compact)*sling+lift,-side*.034*sling);
  gun.rotation.set(side*.28*sling,side*.078*sling,
    mix(gun.rotation.z,-(1.42-bow)*sling-(tight?bow+.162:prone?.41:0)*(1-roll)
      -.16*rebound-.1*follow+.092*(sample(seed,14)-.5)*sling,release));
  // Put the receiver flat on the ground along the body axis, independent
  // of chest pitch. The 50 mm offset is the weapon mesh's centre plane.
  p.fallSide=side;
  const loose=smoothstep(t,.58,.97);
  if(loose){
    rotation.copy(chest.quaternion).invert();
    joint.set(.45-.15*compact,1.22-.09*compact,side*.133-.05)
      .sub(chest.position).applyQuaternion(rotation);
    gun.position.lerp(joint,loose);
    target.setFromEuler(euler.set(0,0,-half+.09*sample(seed,15)));
    gun.quaternion.slerp(rotation.multiply(target),loose);
  }
}
