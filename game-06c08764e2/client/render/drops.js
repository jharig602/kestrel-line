import {cartridgeCase,cartridgeSpans} from './cartridgeCases.js';
import {jobModel} from './jobArt.js';
import { patrolFinish } from './surfacePatrol.js';
import { patrolDrop, fieldEquipment } from './patrolKit.js';
import {supplyModel} from './supplyModels.js';
import { equipmentModel,hasEquipment } from './equipment.js';
import { stockArt } from './stockArt.js';
import { studioLight } from './itemFinish.js';
import { THREE, Builder, surface, matte } from './surface.js';
import { appearance,meshFaces } from './weaponMesh.js';
import { ITEMS } from '../../shared/items/registry.js';
import { finishes, fieldModel, partModel, magazineModel } from '../ui/fieldModels.js';
import { painted } from '../ui/lootArt.js';

// Give tiny items a minimum visible size. Scale uniformly to keep the silhouette.
export const dropSpan = cells => .37 + .218 * cells;

// On the ground, turn local Z up and keep the original smooth normals.
export function hardware(d,parts=[],shape){
  if(fieldEquipment(d.id))return patrolDrop(d.id);
  const gear=equipmentModel(d.id);
  const proof=d.evidence && jobModel(d.id);
  const ammo=cartridgeCase(d.id);
  const faces=ammo || proof || supplyModel(d.id) || gear || (d.type==='magazine'?magazineModel(d):d.type==='weapon'?fieldModel(appearance(d.id,parts,shape),false,true,true):partModel(d.id,true));
  if(!faces.length)return null;
  const b=new Builder();
  // Proofs have their own rims. A second bevel would bury small raised markings.
  meshFaces(b,faces,(x,y,z)=>[x,z,-y],false,3,d.id,!proof&&!ammo);
  const geo=b.build();
  geo.center();geo.computeBoundingBox();
  const size=geo.boundingBox.getSize(new THREE.Vector3());
  // Lay tall kit on its broad face, maintaining the original aspect ratio.
  // Never rotate a long gun or change the attachment positions on it.
  if((gear||d.type==='mod') && size.y>1.12*Math.min(size.x,size.z)){
    if(size.x<size.z)geo.rotateZ(Math.PI/2);
    else geo.rotateX(-Math.PI/2);
    geo.computeBoundingBox();
    geo.boundingBox.getSize(size);
  }
  let span=dropSpan(Math.max(d.w,d.h || 1));
  // A single scale preserves proportions and all apertures. Tiny keys and coins
  // still need enough screen space to be identifiable beside full-size gear.
  if(ammo)span=cartridgeSpans[d.id];
  if(proof){
    const key=d.type==='key'||d.id==='proof-masterkey';
    span=Math.max(key ? .29 : .27,Math.min(key ? .33 : .37,Math.max(size.x,size.z)*(key ? .0034 : .0022)));
  }
  if(d.type==='mod'){
    // partModel uses a full-size Line Carbine as its drawing reference.
    // A 14 cm floor keeps the smallest controls visible at the raid camera.
    const ref=ITEMS['carbine-line'];
    const unit=dropSpan(Math.max(ref.w,ref.h))/finishes[ref.id][0];
    span=Math.max(.14,Math.max(size.x,size.z)*unit);
  }
  if(d.type==='magazine'){
    // The loose and fitted meshes use the same drawing units. A single
    // inventory cell is far too large for a spare on the floor.
    const gun=ITEMS[d.gunId],length=finishes[d.gunId]?.[0];
    if(gun&&length){
      const fitted=dropSpan(Math.max(gun.w,gun.h))/length;
      // Small guns already get a large visibility boost. Bound the
      // magnification independently so pistols don't have rifle-sized spares.
      const units=Math.min(fitted,gun.sidearm?.0023:.003);
      span=Math.max(.16,Math.min(.32,Math.max(size.x,size.z)*units));
    }
  }
  // A helmet resting on its back must not stand as tall as a player.
  // Cap the enlargement of real millimetre-scale gear, preserving proportions.
  const scale=Math.min(span/Math.max(size.x,size.z,.001),gear ? .00146 : Infinity);
  const cap=d.type==='mod'?.16:gear?.36:d.big?.3:d.modelled?.2:d.lineSupply?.22:Infinity;
  const height=Math.min(scale,cap/Math.max(size.y,.001));
  geo.scale(scale,height,scale); geo.translate(0,.015+size.y*height/2,0);
  return geo;
}

// Sample the alpha silhouette once per design. Raise the interior above
// its edges so lamplight, normals and shadows follow the shape of the item.
function relief(d,tile) {
  const canvas=document.createElement('canvas');
  const S=180,n=60;
  canvas.width=canvas.height=S;
  const ctx=canvas.getContext('2d');
  if(!stockArt(ctx,d,tile,S,S))return null;
  studioLight(canvas,d.type);
  const pixels=ctx.getImageData(0,0,S,S).data, map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=4;
  const span=dropSpan(Math.max(d.w,d.h));
  const geo=new THREE.PlaneGeometry(span,span,n,n).rotateX(-Math.PI/2);
  const pos=geo.attributes.position;
  const thick=({body:.19,helmet:.31,backpack:.29,case:.21,doc:.023,
    cash:.038,money:.025,key:.021,ammo:.115,magazine:d.drum?.14:.056,
    grenade:.145,med:.107})[d.type]??.097;
  // Two passes over the alpha mask give the distance to the silhouette.
  // Round over soft objects, dome a helmet and leave hard cases flat.
  const D=new Uint8Array(S*S);
  for(let i=0;i<D.length;i++)
    D[i]=pixels[4*i+3]<104||i%S===0||i<S?0:1+Math.min(D[i-1],D[i-S]);
  for(let i=D.length-S-1;i>=0;i--)D[i]=Math.min(D[i],1+D[i+1],1+D[i+S]);
  const bevel=d.type==='helmet'?43:['case','ammo','magazine','doc'].includes(d.type)?6:19;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const k=Math.min(j*3,S-1)*S+Math.min(i*3,S-1);
    const luminance=(pixels[4*k]+2*pixels[4*k+1]+pixels[4*k+2])/1020;
    const t=Math.min(1,D[k]/(1.5*bevel));
    // Build the ridge map independently from each item silhouette. Preserve
    // stamped detail on hard goods and a rounded edge on cloth or leather.
    const bevelShape=Math.sqrt(t*(2-t)), ridge=(luminance-.5)*Math.min(1,3*t);
    const roundness=['backpack','body','wearable','med','wallet'].includes(d.type);
    const crown=roundness?Math.sin(i*Math.PI/n)*Math.sin(j*Math.PI/n):0;
    pos.setY(j*(n+1)+i,.009+thick*((.85+.2*crown)*bevelShape+.26*ridge+.10*Math.min(1,D[k])));
  }
  // Lift the cut edge and darken the rolled perimeter, leaving the
  // original alpha channel untouched for shadow cutouts.
  const colours=[];
  for(let k=0;k<pos.count;k++){
    const f=.67+.37*Math.min(1,(pos.getY(k)-.014)/(thick*.76));
    colours.push(f,f,f);
  }
  // Drop fully transparent triangles, retaining an alpha-tested margin
  // for thin leads, teeth and antennae between samples.
  const indices=[];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    let solid=false;
    for(let y=Math.max(0,3*j-1);!solid&&y<=Math.min(S-1,3*j+4);y++)
      for(let x=Math.max(0,3*i-1);x<=Math.min(S-1,3*i+4);x++)
        if(pixels[4*(x+y*S)+3]>48){solid=true;break;}
    if(solid){
      const a=j*(n+1)+i,b=a+n+1;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
  }
  // Fold the perimeter down to the ground. A soft fabric edge and
  // a hard tin both close on the exact silhouette from their artwork.
  // Keep each UV attached to the original texel down the folded edge.
  const pos3=Array.from(pos.array),uv=Array.from(geo.attributes.uv.array);
  const floorIndex=new Map(),edges=new Map(),stride=pos.count;
  function side(a,b){
    if(edges.has(b*stride+a))edges.delete(b*stride+a);
    else edges.set(a*stride+b,[a,b]);
  }
  for(let j=0;j<indices.length;j+=3){
    const a=indices[j],b=indices[j+1],c=indices[j+2];
    side(a,b);side(b,c);side(c,a);
  }
  const skirt=i=>{
    if(!floorIndex.has(i)){
      floorIndex.set(i,pos3.length/3);
      pos3.push(pos.getX(i),.001,pos.getZ(i));
      uv.push(uv[i*2],uv[i*2+1]);colours.push(.44,.45,.46);
    }
    return floorIndex.get(i);
  };
  for(const [a,b] of edges.values())indices.push(b,a,skirt(a),b,skirt(a),skirt(b));
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos3,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  geo.deleteAttribute('normal');
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return {geo,map};
}
const models=new Map();
export function droppedItem(d,lamp,angle,parts=[],shape) {
  const key=[d.id,shape||'',...parts.slice().sort()].join('/');
  let model=models.get(key);
  if(!model) {
    if(Object.hasOwn(cartridgeSpans,d.id)||(d.evidence&&jobModel(d.id))||d.lineSupply||d.big||d.modelled||hasEquipment(d.id)||fieldEquipment(d.id)||['weapon','drone','mod','magazine'].includes(d.type)) {
      const geo=hardware(d,parts,shape);
      if(!geo)return null;
      model={geo};
    } else {
      const tile=painted(d.id);
      model=relief(d,tile);
      if(!model)return null;
    }
    models.set(key,model);
  }
  const {geo,map}=model;
  const liner=d.id==='helm-liner';
  const metal=!liner&&['mod','weapon','ammo','drone','magazine','helmet','key'].includes(d.type);
  const cloth=liner||['wearable','body','backpack','wallet'].includes(d.type);
  const roughness=cloth?.88:metal?.39:['money','doc','cash'].includes(d.type)?.91:.68;
  const mat=matte(map?{map,alphaTest:.42,roughness}:{side:THREE.DoubleSide,roughness});
  mat.defines={PICKUP:1};
  mat.metalness=metal?.18:0;
  // Let the depth shadow follow the cutout instead of its square canvas.
  mat.alphaToCoverage=!!map;
  mat.shadowSide=THREE.DoubleSide;
  mat.emissive.setRGB(.021,.021,.019);
  if(map)mat.emissiveMap=map;
  mat.color.multiplyScalar(metal?1.28:1.16);
  surface(mat,{lamp,fogged:false});
  if(fieldEquipment(d.id))patrolFinish(mat);
  const mesh=new THREE.Mesh(geo,mat);
  mesh.rotation.y=angle;mesh.castShadow=mesh.receiveShadow=true;mesh.userData.sharedDrop=true;
  return mesh;
}
export function releaseDrops() {
  for(const {geo,map} of models.values()){geo.dispose();map?.dispose();}
  models.clear();
}
