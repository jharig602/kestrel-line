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
export function meshFaces(target,faces,point,carried=false,bone=3){
  for(const {pts,color,material,round,edge,mag} of faces){
    const base=target.p.length/3;
    a.fromArray(pts[1]).sub(n.fromArray(pts[0]));
    b.fromArray(pts[2]).sub(n);
    n.crossVectors(a,b).normalize();
    tint.setHex(color);
    if(material==='glass')tint.multiplyScalar(1.65);
    else if(material==='wood')tint.multiplyScalar(.82);
    else if(edge)tint.multiplyScalar(1.26);
    else tint.lerp(coat,.10);
    for(const [x,y,z] of pts){
      const [X,Y,Z]=point(x,y,z);
      const ny=round?(y-round[0])/round[2]:n.y,nz=round?(z-round[1])/round[2]:n.z;
      target.p.push(X,Y,Z);
      if(carried){
        target.n.push(n.x,ny,nz);target.hang([mag?14:bone]);target.uv.push(1,0);
      }else{
        target.n.push(n.x,nz,-ny);target.uv.push(.5,.5);
      }
      const k=.83+.17*Math.max(0,ny);
      target.c.push(tint.r*k,tint.g*k,tint.b*k);
    }
    for(let j=2;j<pts.length;j++)target.i.push(base,base+j-1,base+j);
  }
}

// The rear hand is the invariant anchor. Preserve each original character
// rig's length, including short sidearms, without stretching the attachment.
export function heldWeapon(body,id,parts,shape,y,z,len){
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
  meshFaces(body,faces,(u,v,w)=>[origin+scale*u,y+depth*v,z+depth*w],true);
  return origin+end*scale;
}
