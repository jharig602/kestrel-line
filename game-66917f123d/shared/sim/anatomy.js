// Metres, in simulation order [east, south, height]. Camera picking and bullets
// use the same capsule intersection. Only the server decides what a shot struck.
import { STANCE, shoulderOf } from './actor.js';
import { heightAt } from '../world/maps/grades.js';
import { RISE, stairPose } from '../world/flights.js';

export function ground(map, a) {
  return (a.z || 0)*RISE + heightAt(map,a.x,a.y) + (map?.land ? stairPose(map,a)?.offset || 0 : 0);
}

export function gunHeight(map,a) {
  return ground(map,a) + (a.stance===STANCE.PRONE ? .41 : a.stance===STANCE.CROUCH ? 1 : 1.37);
}

// A command contains only angles. No actor, bone, hit or damage comes over the wire.
export function incline(map,a,x,y,h) {
  const p=shoulderOf(a);
  return Math.atan2(h-gunHeight(map,a),Math.max(.15,Math.hypot(x-p.x,y-p.y)));
}

// Stable shapes for live and rewound frames. Cosmetics and client animation
// clocks cannot change anyone's protection. Local axes are forward, right, up.
export function anatomy(map,a) {
  const prone=a.stance===STANCE.PRONE, low=a.stance===STANCE.CROUCH;
  const c=Math.cos(a.aim||0), s=Math.sin(a.aim||0), base=ground(map,a);
  const lean=prone ? 0 : a.peek || 0;
  function point(f,r,h) {
    if(prone) [f,h]=[h-.84+Math.max(0,f-.1)*.5,.34-f*.22];
    else {
      if(low) {
        f+=Math.max(0,h-1.07)*.31;
        h-=Math.min(.39,Math.max(0,(h-.12)*.5));
      }
      r+=lean*Math.max(0,Math.min(1,(h+(low ? .39 : 0)-.81)/.91));
    }
    return [a.x+c*f-s*r,a.y+s*f+c*r,base+h];
  }
  const parts=[];
  const add=(part,r,start,end=start)=>parts.push({part,r,start,end});
  add('head',.139,point(.045,0,1.75));
  add('neck',.086,point(.025,0,1.545),point(.035,0,1.61));
  add('thorax',.184,point(0,0,1.245),point(.008,0,1.367));
  add('stomach',.163,point(0,0,.96),point(0,0,1.095));
  for(const side of [-1,1]) {
    const name=side<0?'left':'right';
    const shoulder=point(0,.222*side,1.464);
    const elbow=point(side<0 ? .282 : .071,.303*side,1.213);
    const hand=point(side<0 ? .677 : .366,.052,1.283);
    const hip=point(0,.108*side,.912);
    const knee=point(low ? .31 : .068,.136*side,low ? .72 : .53);
    const ankle=point(side<0 ? .103 : -.093,.143*side,.112);
    add(name+'Shoulder',.105,shoulder);
    add(name+'UpperArm',.087,between(shoulder,elbow,.4),elbow);
    add(name+'Forearm',.075,elbow,between(elbow,hand,.75));
    add(name+'Hand',.07,between(elbow,hand,.91),hand);
    add(name+'Thigh',.109,hip,knee);
    add(name+'Calf',.085,knee,ankle);
    add(name+'Foot',.074,ankle,[ankle[0]+.15*c,ankle[1]+.15*s,ankle[2]-(prone?0:.035)]);
  }
  return parts;
}

export function between(a,b,t) {
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];

// Ray versus a finite cylinder and its round end caps. Direction need not be
// unit length, so distance stays in horizontal metres for wall comparisons.
export function castBody(origin,dir,parts,limit=Infinity) {
  const dd=dot(dir,dir);
  let hit=null;
  for(const shape of parts) {
    const {start,end,r}=shape;
    const axis=minus(end,start), q=minus(origin,start);
    const ll=dot(axis,axis), along=dot(dir,axis), off=dot(q,axis);
    const b=dot(dir,q), k=dot(q,q)-r*r;

    function cap(b,k) {
      if(k<=0) return 0;
      const disc=b*b-dd*k;
      return b>=0 || disc<0 ? Infinity : (-b-Math.sqrt(disc))/dd;
    }
    let dist=cap(b,k);
    if(ll>1e-10) {
      dist=Math.min(dist,cap(b-along,k+ll-2*off));
      const A=dd-along*along/ll,B=b-off*along/ll,C=k-off*off/ll;
      const disc=B*B-A*C;
      if(C<=0 && off>=0 && off<=ll) dist=0;
      else if(A>1e-10 && disc>=0) {
        const t=(-B-Math.sqrt(disc))/A, at=off+t*along;
        if(t>=0 && at>=0 && at<=ll) dist=Math.min(dist,t);
      }
    }
    if(!Number.isFinite(dist) || dist>limit || (hit && dist>=hit.dist)) continue;
    const fraction=ll ? Math.max(0,Math.min(1,(off+dist*along)/ll)) : 0;
    hit={dist,part:shape.part,fraction,shape};
  }
  return hit;
}
