import {roadFilm} from './roadFilm.js';
import {salvage} from './salvage.js';
import {longBodies} from './longBodies.js';
import {districtCars} from './districtCars.js';
import {compactBodies} from './compactBodies.js';
// Longitudinal stations in metres. The local +X axis runs toward the grille.
// Keep every variant in its original parking bay, including both mirrors.
import {THREE,matrixAt} from './surface.js';
const tyre=new THREE.CylinderGeometry(.5,.5,1,20).rotateX(Math.PI/2);
const round=new THREE.SphereGeometry(.5,12,8);
const paints=['#e6dfcd','#115894','#bc291e','#3c796b','#ecc284','#803332','#285783','#c0d0c5','#c8591e'];
const seal=44;
export function bodyStyle(f){
  const tow=f.kind==='tow',wreck=f.kind==='wreck',truck=tow||(f.body??f.kind)==='pickup';
  const seed=(f.x*137+f.y*31+f.x*f.y*7+Math.floor(f.x/3)*29+Math.floor(f.y/4)*13)>>>0;
  const patrol=f.body==='patrol';
  const style=truck?3:patrol?2:f.body==='suv'?4:f.body==='minivan'?5:(seed^(seed>>>5))%3;
  const name=tow?'recovery':truck?'open bed':patrol?'patrol wagon':['fastback','hatchback','estate',null,'SUV','minivan'][style];
  return {truck,tow,wreck,seed,patrol,style,name};
}
export function coachwork(b,f){
  const {truck,tow,wreck,seed,patrol,style}=bodyStyle(f);
  const suv=style===4,van=style===5,estate=style===2||suv,hatch=style===1;
  const col=f.livery??(wreck?'#87432d':patrol?'#e6ebe6':tow?'#ef9c1a':paints[(seed>>>2)%paints.length]);
  const belt=truck?1.03:suv?1.002:van?.96:estate?.91:hatch?.875:.81;
  const begin=b.p.length;
  const tools=panelKit(b,col,belt);
  const {box,part,line,sheet}=tools;
  if(tow||wreck){
    salvage(b,begin,style,tools);
    return park(b,f,begin,truck,true);
  }
  if(f.kind==='pickup'){
    // Long-bay vehicles are built in full-size metres, including wheels.
    longBodies(style,{col,box,line,part,sheet,tyre,round});
    return park(b,f,begin,truck,true);
  }
  if(f.kind==='sedan'||f.kind==='saloon'){
    const build=f.kind==='sedan'?compactBodies:districtCars;
    build(patrol?6:style,{col,box,line,part,sheet,tyre,round});
    return park(b,f,begin,false);
  }
  throw Error('Unsupported road body '+f.kind);
}
// Fit the actual shell (including mirrors) to the existing collider. Offset
// in the local bay frame, then turn the whole pose for the mapped direction.
// Long cars sometimes have only a few mm of clearance at the bumpers.
function fitParking(p,begin,f){
  let seed=Math.imul(f.x,73856093)^Math.imul(f.y,19349663);
  const draw=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const reverse=draw()<.39,dx=draw(),dz=draw();
  const l=Math.max(f.w,f.h)*.5-.001,w=Math.min(f.w,f.h)*.5-.001;
  let yaw=(draw()-.5)*.13;
  for(let trial=0;trial<6;trial++,yaw*=.5){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    let lo=-.13,hi=.13,left=-.055,right=.055;
    for(let i=begin;i<p.length;i+=3){
      const x=p[i]*c+p[i+2]*s,z=p[i+2]*c-p[i]*s;
      lo=Math.max(lo,-l-x);hi=Math.min(hi,l-x);
      left=Math.max(left,-w-z);right=Math.min(right,w-z);
      if(lo>hi||left>right)break;
    }
    if(lo<=hi&&left<=right){
      const sign=reverse?-1:1;
      return {yaw:yaw+(reverse?Math.PI:0),x:sign*(lo+(hi-lo)*dx),z:sign*(left+(right-left)*dz)};
    }
  }
  return null;
}
export function park(b,f,begin,truck,nativeSize=false){
  roadFilm(b,begin,f);
  const angle=(f.h>f.w?Math.PI/2:0)+(f.rev?Math.PI:0);
  const length=Math.max(f.w,f.h);
  const sx=nativeSize?1:truck&&length===4?.805:!truck&&length===5?1.19:1;
  const pose=f.parked&&sx===1?fitParking(b.p,begin,f):null;
  const turn=angle+(pose?.yaw||0),c=Math.cos(turn),s=Math.sin(turn);
  let X=f.x+f.w/2,Z=f.y+f.h/2;
  if(pose){
    X+=Math.cos(angle)*pose.x+Math.sin(angle)*pose.z;
    Z+=Math.cos(angle)*pose.z-Math.sin(angle)*pose.x;
  }
  const sy=sx<1?.92:sx>1?1.052:1;
  for(let i=begin;i<b.p.length;i+=3){
    if(sx!==1){
      b.p[i]*=sx;b.p[i+1]*=sy;b.p[i+2]*=Math.min(1,sy);
      const a=b.n[i]/sx,h=b.n[i+1]/sy,t=b.n[i+2]/Math.min(1,sy),l=Math.hypot(a,h,t)||1;
      b.n[i]=a/l;b.n[i+1]=h/l;b.n[i+2]=t/l;
    }
    const x=b.p[i],z=b.p[i+2],nx=b.n[i],nz=b.n[i+2];
    b.p[i]=X+c*x+s*z;b.p[i+2]=Z-s*x+c*z;
    b.n[i]=c*nx+s*nz;b.n[i+2]=-s*nx+c*nz;
  }
}

export function panelKit(b,col,belt,recess=1){
  function box(x,y,z,l,h,w,c,k=seal){
    const at=b.uv.length;b.box(x,y,z,l,h,w,c,0,.18*recess);b.finish(at,k);
  }
  function part(geo,x,y,z,l,h,w,c,k=seal){
    const at=b.uv.length;b.add(geo,matrixAt(x,y,z,l,h,w),c,.22*recess);b.finish(at,k);
  }
  function line(a,q,d,c,k=seal){
    const at=b.uv.length;b.limb(a,q,d,c);b.finish(at,k);
  }
  // Smooth the cross sections within each panel and split the normals at
  // shut lines. The centre of the windscreen projects ahead of the A posts.
  function sheet(rows,c,k){
    const rgb=new THREE.Color(c),m=rows.length,n=rows[0].length,start=b.p.length/3;
    const diff=(a,b)=>new THREE.Vector3(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){
      const row=rows[i],p=row[j],u=diff(rows[Math.min(i+1,m-1)][j],rows[Math.max(i-1,0)][j]);
      const v=diff(row[Math.min(j+1,n-1)],row[Math.max(j-1,0)]);
      const normal=v.cross(u).normalize(),s=1-recess*.42*(1-Math.min(1,p[1]/belt));
      b.p.push(...p);b.n.push(normal.x,normal.y,normal.z);
      b.c.push(rgb.r*s,rgb.g*s,rgb.b*s);b.uv.push(k*4+i/(m-1),j/(n-1));
      if(i&&j){const a=start+i*n+j;b.i.push(a-n-1,a-n,a,a,a-1,a-n-1)}
    }
  }
  return {box,part,line,sheet,col,tyre,round};
}
