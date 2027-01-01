import {scoutFloor,remotePickup} from './scoutPickups.js';
// The armory, worker-built character skin and ground loot use one set of
// local coordinates. The network only needs cosmetic IDs, never inventory.
import { ITEMS } from '../../shared/items/registry.js';
import { fieldModel, finishes } from '../ui/fieldModels.js';
import { THREE } from './surface.js';

export function appearance(id,parts=[],shape){
  const d=ITEMS[id], mods={};
  for(const key of parts)if(ITEMS[key]?.type==='mod')mods[ITEMS[key].slot]={id:key};
  const mag=shape==='extended'?d.extendedId:shape==='reserve'||shape==='drum'?d.reserveId:d.magId;
  return {id,mods,magazine:shape==='out'?null:mag?{id:mag}:undefined};
}

const coat=new THREE.Color(.095,.102,.11);
const a=new THREE.Vector3(),b=new THREE.Vector3(),n=new THREE.Vector3(),tint=new THREE.Color();
// The upper lip of a heavy box can meet the rear face of a foregrip.
// Only the added bevel needs relief. Keep the perimeter, magazine seat
// and gun rig untouched. These limits are in receiver drawing units.
function boxSeam(id,faces){
  if(id!=='rifle-sleet'&&id!=='rifle-anvil'&&id!=='rifle-hail')return 0;
  let lip=-Infinity,rear=Infinity;
  for(const {mag,part,pts} of faces){
    if(mag){
      for(const [x,y] of pts)if(y>=-46)lip=Math.max(lip,x);
    }else if(part&&ITEMS[part]?.slot==='grip'){
      for(const [x,y] of pts)if(y<=-20&&y>=-46)rear=Math.min(rear,x);
    }
  }
  // A 264 lip has one drawing unit of space before the 265 rail.
  // Allow the full 0.82 metal bevel where the two faces are separated.
  return rear<=265&&lip>=264?lip:0;
}
export function meshFaces(target,faces,point,carried=false,bone=3,host,autoBevel=true){
  if(!carried&&remotePickup(host)){faces=scoutFloor(faces);autoBevel=false;}
  const seam=!carried&&host?boxSeam(host,faces):0;
  for(const {pts,color,material,round,edge,mag,part,firing} of faces){
    const base=target.p.length/3;
    a.fromArray(pts[1]).sub(n.fromArray(pts[0]));
    b.fromArray(pts[2]).sub(n);
    n.crossVectors(a,b).normalize();
    tint.setHex(color);
    if(material==='glass')tint.multiplyScalar(1.65);
    else if(material==='wood')tint.multiplyScalar(.82);
    else if(edge)tint.multiplyScalar(1.26);
    else tint.lerp(coat,.10);
    // Encode the finish per face using the existing unused drop UVs.
    const gloss=material==='glass'?.11:material==='wood'?.63:
      material==='rubber'?.86:material==='cloth'?.92:edge?.27:0;
    for(const [x,y,z] of pts){
      const [X,Y,Z]=point(x,y,z);
      const ny=round?(y-round[0])/round[2]:n.y,nz=round?(z-round[1])/round[2]:n.z;
      target.p.push(X,Y,Z);
      if(carried){
        target.n.push(n.x,ny,nz);target.hang([firing?15:mag?14:bone]);target.uv.push(material==='glass'?3:material==='cloth'?0:1,0);
      }else{
        target.n.push(n.x,nz,-ny);target.uv.push(gloss,0);
      }
      // Subtle mill lines along the length of a receiver, open pores on
      // wood and cross-grain on fabric. Coordinates stay on the original part.
      const fibre=Math.sin(.88*y+.31*z+.14*Math.sin(x*.72))*Math.cos(.091*x+.77*y);
      const finish=material==='wood'?.19:material==='cloth'?.115:material==='glass'?0:.048;
      const k=(.89+.11*Math.max(0,ny))*(1+finish*fibre);
      target.c.push(tint.r*k,tint.g*k,tint.b*k);
    }
    // Roll the edge of a dropped model's broad upper panels inward.
    // Never change the rig or touch a held weapon's attachment points.
    if(autoBevel && !carried && pts.length>=3 && !round && material!=='glass'){
      const count=pts.length,at=base*3,centre=[0,0,0];
      for(let j=0;j<count*3;j++)centre[j%3]+=target.p[at+j]/count;
      const radius=Math.min(...pts.map(([x,y,z],j)=>{
        const other=pts[(j+1)%count];return Math.hypot(x-other[0],y-other[1],z-other[2]);
      }));
      if(radius>.05){
        const flexible=material==='cloth'||material==='rubber';
        const step=Math.min(.16,(flexible?3.5:1.45)/radius),lift=Math.min(flexible?2.7:.82,radius*.055);
        const axis=[n.x,n.z,-n.y];
        for(let j=0;j<count;j++){
          const v=at+j*3;
          for(let k=0;k<3;k++){
            const x=target.p[v+k];
            let coord=x+(centre[k]-x)*step+axis[k]*lift;
            if(seam&&k===0&&target.p[v+2]<=46){
              if(mag&&seam===265)coord=Math.min(coord,seam-.04);
              if(part&&ITEMS[part]?.slot==='grip')coord=Math.max(coord,seam+(seam===265?.04:.86));
            }
            target.p.push(coord);
            target.n.push(target.n[v+k]);target.c.push(target.c[v+k]);
            // Light catches the rim as the viewer turns past it.
            target.n[v+k]+=Math.max(-.41,Math.min(.41,(x-centre[k])/(radius+.01)*.31));
            target.c[v+k]*=flexible?.78:1.105;
          }
          target.uv.push(gloss,0);
          const a=base+j,b=base+(j+1)%count;
          target.i.push(a,b,b+count,a,b+count,a+count);
        }
        for(let j=2;j<count;j++)target.i.push(base+count,base+count+j-1,base+count+j);
        continue;
      }
    }
    for(let j=2;j<pts.length;j++)target.i.push(base,base+j-1,base+j);
  }
}

// Sample the actual lower contour at the palm, including long faces
// with neither endpoint near the grip. Only done when building a skin.
function holdPoints(faces,item,kind,origin,scale,depth,len,sidearm){
  if(sidearm)return {style:'cup'};
  let stock=Infinity, bottom=Infinity, top=-Infinity;
  const grip=item.mods.grip?.id;
  for(const f of faces)for(const [u,v] of f.pts){
    stock=Math.min(stock,origin+scale*u);
    if(grip && f.part===grip){
      bottom=Math.min(bottom,v);
      top=Math.max(top,v);
    }
  }
  const scoped=!!item.mods.optic;
  // A folding bipod is a rest, not a handle. Find the centre of the
  // stem below the shoe, avoiding rail clamps and angled top plates.
  if(bottom<top && !/bipod|trestle/.test(grip)){
    let rear=Infinity,front=-Infinity;
    for(const f of faces)if(f.part===grip)for(const [u,v] of f.pts){
      if(v>bottom+(top-bottom)*.56)continue;
      rear=Math.min(rear,u); front=Math.max(front,u);
    }
    const x=origin+scale*(rear+front)*.5;
    if((top-bottom)*depth>.086 && !/stop/.test(grip))
      return {stock,scoped,style:'post',x:x-.033,y:bottom*depth+.047};
    return {stock,scoped,style:'shelf',x:x-.02,y:bottom*depth-.02};
  }
  const compact=kind==='compact'||kind==='wire';
  const x=Math.min(compact?.55:.625,origin+len-.104);
  const section=(x-origin)/scale;
  let sill=Infinity;
  for(const {pts,mag,part} of faces){
    if(mag || (part && part!==item.mods.handguard?.id))continue;
    for(let i=0;i<pts.length;i++){
      const [u,v]=pts[i], [a,b]=pts[(i+1)%pts.length];
      if(u===a || (u-section)*(a-section)>0)continue;
      sill=Math.min(sill,v+(section-u)*(b-v)/(a-u));
    }
  }
  return {stock,scoped,style:'rail',x:x-.02,y:Math.max(-.078,Math.min(-.031,sill*depth))-.02};
}

// The rear hand is the invariant anchor. Preserve each original character
// rig's length, including short sidearms, without stretching the attachment.
export function heldWeapon(body,id,parts,shape,y,z,len,articulate=false){
  if(!finishes[id])return 0;
  const item=appearance(id,parts,shape);
  const [length,,,,kind]=finishes[id],sidearm=ITEMS[id].sidearm;
  const grip=sidearm?22:['compact','wire'].includes(kind)?98:['hunter','double','pump'].includes(kind)?181:152;
  const scale=len/length,depth=sidearm?.00149:.00197;
  const origin=.33-grip*scale;
  const faces=fieldModel(item,false,true);
  let end=length;
  for(const f of faces)if(f.part&&f.part===item.mods.muzzle?.id)
    for(const p of f.pts)end=Math.max(end,p[0]);
  // The magazine bone is free on fixed-feed guns. Use it for the
  // cylinder or barrel group on animated people only, including the muzzle.
  const mechanism=articulate && ['wheel','double','stub','twin'].includes(kind);
  let left=Infinity,right=-Infinity,low=Infinity,high=-Infinity;
  let portBack=Infinity,portFront=-Infinity;
  const slide=kind==='pistol';
  for(const f of faces){
    if(mechanism && (f.moving || (kind!=='wheel' && f.part && f.part===item.mods.muzzle?.id))) f.mag=true;
    if(articulate && !mechanism){
      // A slide-mounted sight follows the slide. Barrel, suppressor, rails
      // and stock are rigid. Scope bridges on long guns stay on the receiver.
      f.firing=!!f.stroke || (slide && f.part && f.part===item.mods.optic?.id);
      if (f.stroke) for(const [u,v,w] of f.pts){
        if(w>0 && v>=-10 && v<=10 && u<grip+100){
          portBack=Math.min(portBack,u); portFront=Math.max(portFront,u);
        }
      }
    }
    // The fixed tube leaves the magazine joint free for the lever.
    if(articulate && f.lever){f.mag=true;continue;}
    if(f.mag)for(const [u,v] of f.pts){
      left=Math.min(left,u);right=Math.max(right,u);low=Math.min(low,v);high=Math.max(high,v);
    }
  }
  meshFaces(body,faces,(u,v,w)=>[origin+scale*u,y+depth*v,z+depth*w],true);
  // The glass of whatever shines, measured from the gun bone. Its light starts there and nowhere else.
  body.mounts={};
  if(articulate){
    if(id==='rifle-saddler')body.mounts.lever=[origin+218*scale,-19*depth,z];
    body.mounts.hold=holdPoints(faces,item,kind,origin,scale,depth,len,sidearm);
    // Model the part of the stationary barrel uncovered during slide travel.
    if(slide && body.bar)body.bar([origin+len-.082,y,z],[origin+len-.009,y,z],.014,'#555f65');
    const u=slide?length*.49:portBack!==Infinity?(portBack+portFront)/2:grip+52;
    body.mounts.port=[origin+scale*u,.002,z+depth*14];
  }
  if(left!==Infinity){
    if(mechanism){
      body.mounts.pivot=[origin+scale*left,kind==='wheel'?depth*(high+low)/2:-.028,z];
    }else{
      body.mounts.magGrip=[origin+scale*(left+right)/2,depth*low+(sidearm?.006:.036),z];
    }
  }
  for(const slot of ['light','laser']){
    const mine=faces.filter(f=>f.part&&f.part===item.mods[slot]?.id);if(!mine.length)continue;
    const glass=mine.filter(f=>f.lens),front=(glass.length?glass:mine).reduce((m,f)=>Math.max(m,...f.pts.map(p=>p[0])),-Infinity);
    const rim=(glass.length?glass:mine).flatMap(f=>f.pts).filter(p=>p[0]>front-1);
    const mid=k=>(Math.min(...rim.map(p=>p[k]))+Math.max(...rim.map(p=>p[k])))/2;
    body.mounts[slot]=[origin+scale*front,depth*mid(1),z+depth*mid(2)];
  }
  return origin+end*scale;
}
