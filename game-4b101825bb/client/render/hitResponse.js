// A short visual response layered over the solved, living pose. No gameplay
// clocks, weapon kick or locomotion phases are changed by a contact.
import {THREE} from './surface.js';
import {PARTS,kindOf} from '../../shared/items/body.js';
import {EVENT} from '../../shared/net/protocol.js';
import {STANCE} from '../../shared/sim/actor.js';

const contacts=new WeakMap();
const elbows={shoulder:.22,upperArm:.34,forearm:.43,hand:.31};
const knees={thigh:.36,calf:.44,foot:.28};

export function registerHit(p,e){
  if(e.kind!==EVENT.HIT)return;
  if(e.killed){contacts.delete(p);return;}
  if(!Number.isInteger(e.part)||!PARTS[e.part])return;
  const part=PARTS[e.part],kind=kindOf(part);
  const damage=Number.isFinite(e.damage)?Math.max(0,e.damage):0;
  const strength=(.35+.65*Math.min(1,damage/55))*((e.blocked||e.deflected) ? .37 : 1);
  // A shotgun can report many pellets in one frame. Limit the motion
  // to the strongest contact so impacts cannot stack past joint limits.
  const last=contacts.get(p);
  if(last?.time===0&&last.strength>=strength)return;
  const side=part.startsWith('left')?-1:part.startsWith('right')?1:0;
  contacts.set(p,{kind,side,strength,time:0,dir:Number.isFinite(e.dir)?e.dir:null});
}

const axis=new THREE.Vector3(),pivot=new THREE.Vector3(),before=new THREE.Vector3();
const spin=new THREE.Quaternion(),undo=new THREE.Quaternion(),orientation=new THREE.Quaternion();

// Twist the entire bent chain about the hip-ankle line, then undo the
// twist in the shin frame. Both position AND tilt of the boot stay fixed.
function knee([thigh,shin,foot],angle){
  axis.copy(foot.position).applyQuaternion(shin.quaternion).add(shin.position).normalize();
  spin.setFromAxisAngle(axis,angle);
  thigh.quaternion.multiply(spin);
  undo.copy(shin.quaternion).invert().multiply(spin.invert()).multiply(shin.quaternion);
  foot.quaternion.premultiply(undo);
}

// The two arm bones are siblings in chest space. Turn them around the
// line from the shoulder to the solved grip, keeping both ends attached.
function elbow(p,bones,side,angle){
  const i=side>0?0:1,upper=bones[10+i*2],lower=bones[11+i*2];
  const [shoulder,,hand]=p.armBind[i];
  pivot.fromArray(shoulder);pivot.y-=1;
  axis.fromArray(hand);axis.y-=1;
  axis.applyQuaternion(lower.quaternion).add(lower.position).sub(pivot).normalize();
  spin.setFromAxisAngle(axis,angle);
  for(let j=0;j<2;j++){
    const bone=j?lower:upper;
    bone.position.sub(pivot).applyQuaternion(spin).add(pivot);
    bone.quaternion.premultiply(spin);
  }
}

const smooth=THREE.MathUtils.smoothstep;
const pulse=(t,start,peak,end)=>smooth(t,start,peak)*(1-smooth(t,peak,end));

export function reactToHit(p,a,dt,rig,speed){
  const hit=contacts.get(p);
  const hurt=(a.hurtLeg===1||a.hurtLeg===-1) ? a.hurtLeg : 0;
  if(!hit&&!hurt)return;
  if(a.alive===false||a.gesture||a.climb||a.stance===STANCE.PRONE||
    p.prone>.02||p.fall||a.perception===1){
    // Never replay a suppressed hit when the hands become free again.
    if(hit)contacts.delete(p);
    return;
  }
  const {bones,chest,head,gun,legs}=rig;
  const walk=hurt?smooth(speed,.04,1.15)*(1-.38*p.crouch):0;
  let kick=0,brace=0;
  if(hit){
    hit.time+=Math.max(0,dt);
    const t=hit.time;
    if(t>=.36)contacts.delete(p);
    else{
      kick=hit.strength*pulse(t,0,.048,.222);
      brace=hit.strength*pulse(t,.06,.146,.36);
    }
  }
  if(!walk&&!kick&&!brace)return;
  before.copy(chest.position);
  orientation.copy(chest.quaternion);
  if(walk){
    // Load the good side for longer. A dip marks the brief transfer onto
    // the painful side. Its knee swings wider as the foot comes through.
    const phase=hurt*Math.sin(p.walk),load=Math.max(0,phase);
    const off=walk*(.42+.58*load);
    chest.position.y-=.034*walk*load*load;
    chest.position.z-=hurt*.022*off;
    chest.rotation.x-=hurt*.105*off;
    chest.rotation.z-=.059*walk*load;
    head.rotation.x+=hurt*.055*off;
    knee(legs[hurt>0?0:1],hurt*walk*(.109+.235*Math.max(0,-phase)));
  }
  if(kick||brace){
    const {kind,side}=hit;
    const angle=(hit.dir??a.aim)-a.aim;
    const x=-Math.cos(angle),z=-Math.sin(angle);
    const skull=kind==='head'||kind==='neck',gut=kind==='stomach';
    const force=kick*(side ? .52 : skull ? .43 : 1);
    const tuck=brace*(gut ? .177 : knees[kind] ? .089 : .052);
    chest.position.x+=.038*force*x;
    chest.position.z+=.038*force*z-side*.018*kick;
    chest.position.y-=tuck*.226;
    chest.rotation.x+=force*z*.154-side*kick*(knees[kind] ? .116 : .061);
    chest.rotation.z-=force*x*.154+tuck;
    chest.rotation.y+=(elbows[kind]?side*.157:0)*kick+.059*z*force;
    const snap=kick*(skull ? (kind==='head' ? .26 : .19) : .048);
    head.rotation.x+=z*snap;
    head.rotation.z-=x*snap+.073*brace;
    head.rotation.y-=z*snap*.63;
    if(knees[kind])knee(legs[side>0?0:1],side*knees[kind]*kick);
  }
  // Re-express the untouched weapon pose under the new chest, before
  // root scale. This keeps the muzzle, magazine and optics aligned.
  undo.copy(chest.quaternion).invert();
  gun.position.applyQuaternion(orientation).add(before).sub(chest.position).applyQuaternion(undo);
  gun.quaternion.premultiply(undo.multiply(orientation));
  // Re-solve both arms to the corrected grip points. All interactions
  // were excluded above so the hand solver only runs its grip path.
  p.animate(p,null,p.mesh.material);
  if(kick&&elbows[hit.kind])elbow(p,bones,hit.side,-hit.side*kick*elbows[hit.kind]);
}
