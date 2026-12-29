import { SIM, BODY } from '../tuning.js';
import { wallsOf } from '../world/floors.js';
import { stepActor } from './movement.js';
import { flightAt, flights, along, across, RUN, COUNT, heightAt, RISE, treadAt } from '../world/flights.js';

const half=RUN/2;
const clamp=(v,n)=>Math.max(-n,Math.min(n,v));

// Keep bodies outside the rails except at the appropriate end. A perpendicular
// approach slides alongside the stair instead of mounting it through the side.
function approach(a,map,px,py){
  const cells=flights(map).cells[a.z];
  if(!cells?.size)return;
  const ix=Math.floor(a.x),iy=Math.floor(a.y),w=map.w;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const f=cells.get((iy+j)*w+ix+i);
    if(!f)continue;
    const s=along(f,a.x,a.y),v=across(f,a.x,a.y);
    const u=along(f,px,py),side=across(f,px,py);
    const dir=a.z===f.lo?1:-1;
    if(Math.abs(s)>=half+BODY.RADIUS || Math.abs(v)>=.5+BODY.RADIUS)continue;
    if(u*dir<=-half && Math.abs(v)<=.41){
      // Ease a slightly off-centre approach between the handrails.
      if(s*dir>-half){
        const shift=clamp(v,.11)-v;
        a.x-=f.dy*shift;a.y+=f.dx*shift;
        return f;
      }
      continue;
    }
    if(Math.abs(u)>=half && Math.abs(side)<.5+BODY.RADIUS){
      const delta=Math.sign(u)*(half+(u*dir<0?.001:BODY.RADIUS))-s;
      if(delta*u>0){a.x+=delta*f.dx;a.y+=delta*f.dy;}
    }else{
      const delta=(side<0?-1:1)*(.5+BODY.RADIUS)-v;
      a.x-=delta*f.dy;a.y+=delta*f.dx;
    }
  }
}

// The authoritative physical height is derived from the same world coordinates
// that snapshots already carry. Storey IDs remain integer collision layers.
export function stepTravel(a,cmd,map,dt=SIM.DT){
  const px=a.x,py=a.y,z=a.z;
  const flight=flightAt(map,px,py,z);
  stepActor(a,cmd,wallsOf(map,z),dt);
  if(!a.alive || !map.floors[z]?.deck)return;
  const f=flight||approach(a,map,px,py);
  if(f){
    const before=along(f,px,py);
    const drive=cmd.mx*f.dx+cmd.my*f.dy;
    const speed=(a.sprinting?1.8:1.08)*Math.min(1,a.mobility??1);
    // Consume real horizontal distance. Releasing movement plants both feet
    // immediately. Turning back retraces the same rise, with no timer.
    const delta=along(f,a.x,a.y)-before;
    const advance=drive*delta>0?clamp(delta,speed*dt):0;
    const s=before+advance;
    const v=clamp(across(f,a.x,a.y),.11);
    a.x=f.x+f.dx*s-f.dy*v;a.y=f.y+f.dy*s+f.dx*v;
    if(Math.abs(s)<half || flight){
      const t=treadAt(f,a.x,a.y);
      a.z=t<COUNT/2?f.lo:f.hi;
      a.peek=0;
      a.stairHeight=heightAt(t)-(a.z===f.hi?RISE:0);
    }
  }else a.stairHeight=0;
  a.vx=(a.x-px)/dt;a.vy=(a.y-py)/dt;
}
