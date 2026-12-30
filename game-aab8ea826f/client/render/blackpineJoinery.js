// Shared construction details. All hardware lives in the building's cutaway.
// Local wall coordinates run east or south, up, then out from the footprint.
import {THREE,Builder,matrixAt} from './surface.js';
import {MAT} from '../../shared/sim/materials.js';

export const sides=[-1,1],zinc='#85949a',iron='#444746',brass='#c4a45d';
const unit=new THREE.BoxGeometry(),ice=new THREE.CylinderGeometry(.5,.03,1,5);
export const box=(b,x,h,z,w,t,d,c)=>b.box(x,h,z,w,t,d,c,0,0);

export function envelope(q){
  const w=q.x1-q.x0+1,d=q.y1-q.y0+1;
  const x=q.x0+w/2,z=q.y0+d/2;
  const model={skin:new Builder(),facade:new Builder(),bits:new Builder(),panes:new Builder(),steel:false,vents:[]};
  return {model,x,z,w,d};
}

export function wall(model,turn,side,x,z){
  const point=(u,h,f)=>turn?[x+side*f,h,z+u]:[x+u,h,z+side*f];
  const fill=(b,u,h,f,w,t,d,c)=>box(b,...point(u,h,f),turn?d:w,t,turn?w:d,c);
  const trim=(...a)=>fill(model.bits,...a);
  const beam=(a,b,t,c)=>model.bits.limb(point(...a),point(...b),t,c);
  return {point,fill,trim,beam,side,turn};
}

// Pair adjacent door cells. Ground doors and glass are owned by the level.
export function openings(map,q,turn,side){
  const length=turn?q.y1-q.y0+1:q.x1-q.x0+1,parts=[];
  const cell=j=>map.floors[0].walls.cells[
    (turn?q.y0+j:side<0?q.y0:q.y1)*map.w+(turn?side<0?q.x0:q.x1:q.x0+j)];
  for(let i=0;i<length;){
    const kind=cell(i);
    let end=i+1;
    while(end<length&&cell(end)===kind)end++;
    parts.push({u:(i+end-length)/2,width:end-i,door:kind===MAT.OPEN,glass:kind===MAT.GLASS});
    i=end;
  }
  return parts;
}

// Rotate around the horizontal axis. The slope is the rise per metre in +z.
export function slope(b,x,y,z,w,t,d,rise,c){
  b.add(unit,new THREE.Matrix4().makeRotationX(-Math.atan(rise))
    .scale(new THREE.Vector3(w,t,d*Math.hypot(1,rise))).setPosition(x,y,z),c);
}

// Profiled slate laps follow the same 47 cm grid as the weather material.
// The end slopes on a hip rotate the swatch and meet the long runs on a mitre.
export function slate(skin,{x,z,span,run,eave,pitch,hip,tint}){
  for(const turn of hip?[false,true]:[false])for(const side of sides){
    const length=turn?run:span,origin=turn?x:z;
    const start=origin+side*(turn?span:run);
    const sign=turn?-side:side,norm=Math.hypot(1,pitch);
    const normal=[turn?side*pitch/norm:0,1/norm,turn?0:side*pitch/norm];
    const lipNormal=[turn?side:0,0,turn?0:side];
    // Let the two courses lap by 2 cm underneath each metal hip cap.
    const half=v=>hip?length-v+.02*Math.min(1,(run-v)*4):length;
    const point=(u,v,h)=>turn?[start-side*v,eave+pitch*v+h,z+u]:[x+u,eave+pitch*v+h,start-side*v];
    const uv=(u,v)=>[Math.min(3,v,half(v)-Math.abs(u)),turn?1:0];
    for(let v=0;v<run;){
      const index=Math.floor((start-side*(v+.0001))/.47);
      const next=Math.min(run,side*(start-(index+(side<0?1:0))*.47));
      // A final course can be only a centimetre wide at the ridge.
      // Limit its exposed edge so that the slate still drains outwards.
      const lip=Math.min(.029+.006*Math.sin(index*2.18),.72*pitch*(next-v));
      const value=.968+.055*Math.sin(index*8.6),c=tint.map(n=>n*value);
      // Extra vertices keep the middle of a wide slope clear of its eave mask.
      for(const [l,r] of [[-1,-.72],[-.72,0],[0,.72],[.72,1]]){
        const a=l*sign*half(v),b=r*sign*half(v),f=l*sign*half(next),g=r*sign*half(next);
        skin.quad(point(a,v,0),point(b,v,0),point(b,v,lip),point(a,v,lip),
          lipNormal,[uv(a,v),uv(b,v),uv(b,v),uv(a,v)],c);
        skin.quad(point(a,v,lip),point(b,v,lip),point(g,next,0),point(f,next,0),
          normal,[uv(a,v),uv(b,v),uv(g,next),uv(f,next)],c);
        if(f===g)skin.i.length-=3; // triangle at the apex of a hip
      }
      v=next;
    }
  }
}

// Detached ice is ordered by exposure so that small, separate groups appear
// and retreat as the existing roof snow controller changes its draw range.
export function eaveIce(bits,x,z,span,run,h){
  const ranges=[];
  for(const side of sides)for(let i=0;i<Math.floor(span*3);i++){
    const u=x-span+.22+i*.656;
    const t=Math.sin(u*11+side*37)**2;
    if(t<.15)continue;
    const size=.06+t*.245,start=bits.i.length;
    bits.add(ice,matrixAt(u,h-size/2,z+side*run,.064,size,.064),'#c5d7de');
    ranges.push({threshold:.13+.45*t+.36*Math.sin(i*1.35+side)**2,indices:bits.i.splice(start)});
  }
  bits.frozen=[];
  bits.iceRanges=ranges.sort((a,b)=>a.threshold-b.threshold).map(({threshold,indices})=>{
    bits.frozen.push(...indices);
    return {threshold,end:bits.frozen.length};
  });
}
