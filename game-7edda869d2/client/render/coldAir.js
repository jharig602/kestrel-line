// Shared particle buffer. Never retain remote condensation without a
// fully visible, unobstructed pose on the current frame.
import {THREE,U} from './surface.js';
import {indoors} from '../../shared/world/floors.js';
const {smoothstep,clamp}=THREE.MathUtils;
export function coldAir(mobile){
  const clouds=Array.from({length:mobile?12:28},()=>({pose:null}));
  const mouth=new THREE.Vector3(),probe={};
  let map,frame=0,index=0,poses;
  function reset(next){
    poses=new WeakMap();map=next;index=0;
    for(const c of clouds)c.pose=null;
  }
  function contact(p,a,local,dt){
    p.chill=0;
    const f=map?.floors?.[a.z],weather=U.uClimate.value;
    if(U.uSnowDrift.value.w<.5||!f||!f.surface||weather.w<.5||weather.y>=6||map.light==='dark'||map.id==='practice'||
       !p.root.visible||a.dead||a.gone||a.alive===false||p.sensed||(!local&&a.perception!==2)||
       dt<=0||dt>.2||indoors(f,a.x,a.y,f.w))return;
    const cold=1-smoothstep(weather.y,-6,6),wind=clamp(U.uStorm.value.y,0,22);
    p.chill=1-smoothstep(weather.y-wind*.32,-16,1);
    let pose=poses.get(p);
    if(!pose){pose={frame:-2};poses.set(p,pose);}
    if(pose.frame!==frame-1||pose.floor!==a.z||Math.hypot(a.x-pose.x,a.y-pose.y)>2){
      pose.until=.34+.37*(1+Math.sin(p.age));pose.serial=(pose.serial||0)+1;
    }
    pose.frame=frame;pose.floor=a.z;pose.x=a.x;pose.y=a.y;
    pose.until-=dt*(a.winded?2.35:a.sprinting?1.85:1+.12*Math.min(4,Math.hypot(a.vx||0,a.vy||0)));
    if(pose.until>0)return;
    pose.until+=2.85+.27*Math.sin(p.age*1.3);
    const head=p.mesh?.skeleton?.bones[2];if(!head)return;
    head.updateWorldMatrix(true,false);
    mouth.set(.145,.092,0).applyMatrix4(head.matrixWorld);
    const c=clouds[index++%clouds.length];
    c.pose=pose;c.serial=pose.serial;c.z=a.z;c.enemy=!local;
    c.x=mouth.x;c.y=mouth.z;c.h=mouth.y;c.t=0;c.cold=cold;
    c.dx=Math.cos(a.aim);c.dy=Math.sin(a.aim);c.wind=wind*.046;
  }
  function write(n,dt,floor,visible,pos,col,siz){
    for(const c of clouds){
      if(!c.pose)continue;
      const t=c.t+=dt;
      if(!visible||c.pose.frame!==frame||c.pose.serial!==c.serial||c.z!==floor||t>1.24){
        c.pose=null;continue;
      }
      for(let i=0;i<(mobile?2:4)&&n<siz.length;i++){
        const age=t-.084*i;if(age<0||age>1)continue;
        const progress=age*(1.6-.65*age),jet=(.43+.04*i)*progress;
        const swirl=Math.sin(age*4+i*2.4)*age*.09;
        const x=c.x+c.dx*jet-c.dy*swirl+c.wind*age*age;
        const y=c.y+c.dy*jet+c.dx*swirl+c.wind*.28*age*age;
        probe.x=x;probe.y=y;probe.z=c.z;probe.enemy=c.enemy;
        if(!visible(x,y,probe))continue;
        pos[3*n]=x;pos[3*n+1]=c.h+age*(.17+.04*i);pos[3*n+2]=y;
        col[4*n]=.87;col[4*n+1]=.92;col[4*n+2]=1;
        col[4*n+3]=c.cold*(mobile?.23:.15)*smoothstep(age,0,.12)*(1-age);
        siz[n++]=.11+progress*(.36+.035*i);
      }
    }
    frame++;return n;
  }
  return {contact,write,reset};
}
