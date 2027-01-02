// A short inertial response in the body frame. Only the visible pack
// model determines the load, never its inventory or the wearer's stats.
import {THREE,U} from './surface.js';
import {ITEMS} from '../../shared/items/registry.js';
import {angleDelta} from '../../shared/core/mathx.js';

const {clamp,damp,smoothstep}=THREE.MathUtils;
const old=new THREE.Quaternion(),undo=new THREE.Quaternion();

export function carryMotion(){
  let ready=false,heading=0,x=0,y=0,forward=0,side=0,turn=0,load=0,pack,settle=0,idle=0;
  return (p,a,dt,active,vx,vy,chest,head,gun)=>{
    if(!active || dt<=0 || dt>.20){
      ready=false;side=turn=forward=settle=idle=0;
      return;
    }
    if(pack!==p.look?.[5]){
      pack=p.look?.[5];
      load=clamp((ITEMS[pack]?.kg||0)/5,0,1);
    }
    if(!ready){
      heading=a.aim;x=vx;y=vy;
      ready=true;
    }
    const c=Math.cos(a.aim),s=Math.sin(a.aim),speed=Math.hypot(vx,vy);
    const dx=vx-x,dy=vy-y;
    const rate=10-3.5*load;
    x=damp(x,vx,rate,dt);y=damp(y,vy,rate,dt);
    // A push into a start, an opposing check on braking. Cap teleports
    // and wrap the look delta so crossing ±pi is an ordinary small turn.
    const accel=clamp((c*dx+s*dy)*.046,-.11,.135);
    const yaw=angleDelta(heading,a.aim);
    heading+=yaw*(1-Math.exp(-rate*dt));
    turn=damp(turn,clamp(yaw,-.66,.66),18,dt);
    forward=damp(forward,accel,14,dt);
    side=damp(side,clamp((c*dy-s*dx)*.051,-.12,.12),13,dt);

    const still=1-smoothstep(speed,.05,1.1),free=1-.78*(p.shoulder||0);
    const swing=free*(1-.57*load)*(1-still);
    const scan=(1-smoothstep(Math.abs(yaw),.04,.31))*still*free*Math.sin(.89*p.age)*smoothstep(Math.sin(.52*p.age),.25,.87);
    const glance=still*free*smoothstep(Math.cos(.32*p.age),.965,.999);
    // Bank into a curving run. On braking the torso checks first and
    // the load settles a fraction later, with less travel on a raised gun.
    const corner=clamp(turn*speed*.042,-.085,.085);
    const bank=clamp(side+.09*turn+corner,-.18,.18)*free;
    const brake=Math.max(0,-forward);
    settle=damp(settle,brake*(.24+.33*load),12-4*load,dt);
    const drive=(forward+settle+load*(.016+.031*(1-still)))*free;
    const trail=turn*.28*free+.043*Math.sin(p.walk)*swing;
    old.copy(chest.quaternion);
    chest.rotation.z-=drive;
    chest.rotation.x+=bank;
    chest.rotation.y+=trail;
    head.rotation.y+=.173*scan-trail-.13*turn*free;
    head.rotation.z+=drive-.17*glance;
    head.rotation.x-=bank*.7;
    head.rotation.z-=settle*.42*free;
    // Brief cold checks and an occasional glance down to the chest rig.
    // Ease out immediately on movement, presentation or firing.
    const calm=still*(1-smoothstep(p.shoulder||0,0,.35))*(1-smoothstep(Math.abs(yaw),.03,.23))*
      (1-smoothstep(p.kick||0,0,.1));
    idle=calm>.85?idle+dt:0;
    const rest=U.uSnowDrift.value.w*calm*smoothstep(idle,.8,2.3);
    const chill=rest*(p.chill||0)*smoothstep(Math.sin(p.age*1.14),.62,.97);
    const tremor=chill*(Math.sin(p.age*26)*.017+Math.sin(p.age*35)*.008);
    const check=rest*smoothstep(Math.cos(p.age*.378),.934,.991);
    chest.rotation.x+=tremor+.033*check;
    chest.rotation.z-=.042*chill+.065*check;
    head.rotation.z-=.17*check+.036*chill;
    head.rotation.x-=tremor*.55;
    head.rotation.y+=.09*check;
    // Hold the solved gun matrix in body space. Both hands are solved
    // immediately afterwards against the corrected grip locations.
    undo.copy(chest.quaternion).invert().multiply(old);
    gun.position.applyQuaternion(undo);
    gun.quaternion.premultiply(undo);
  };
}
