import {supplyModel} from './supplyModels.js';
import { equipmentModel,hasEquipment } from './equipment.js';
import { stockArt } from './stockArt.js';
import { studioLight } from './itemFinish.js';
import { THREE, Builder, surface, matte } from './surface.js';
import { appearance,meshFaces } from './weaponMesh.js';
import { fieldModel, partModel, magazineModel } from '../ui/fieldModels.js';
import { painted } from '../ui/lootArt.js';

// Give tiny items a minimum visible size. Scale uniformly to keep the silhouette.
export const dropSpan = cells => .37 + .218 * cells;

// On the ground, turn local Z up and keep the original smooth normals.
export function hardware(d,parts=[],shape){
  const gear=equipmentModel(d.id);
  const faces=supplyModel(d.id) || gear || (d.type==='magazine'?magazineModel(d):d.type==='weapon'?fieldModel(appearance(d.id,parts,shape),false,true,true):partModel(d.id,true));
  if(!faces.length)return null;
  const b=new Builder();
  meshFaces(b,faces,(x,y,z)=>[x,z,-y]);
  const geo=b.build();
  geo.center();geo.computeBoundingBox();
  const size=geo.boundingBox.getSize(new THREE.Vector3());
  const span=dropSpan(Math.max(d.w,d.h || 1));
  // A helmet resting on its back must not stand as tall as a player.
  // Cap the enlargement of real millimetre-scale gear, preserving proportions.
  const scale=Math.min(span/Math.max(size.x,size.z,.001),gear ? .00146 : Infinity);
  const height=d.lineSupply?Math.min(scale,.22/Math.max(size.y,.001)):scale;
  geo.scale(scale,height,scale); geo.translate(0,.015+size.y*height/2,0);
  return geo;
}

// Sample the alpha silhouette once per design. Raise the interior above
// its edges so lamplight, normals and shadows follow the shape of the item.
function relief(d,tile) {
  const canvas=document.createElement('canvas');
  const S=120,n=30;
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
    const k=Math.min(j*4,S-1)*S+Math.min(i*4,S-1);
    const luminance=(pixels[4*k]+2*pixels[4*k+1]+pixels[4*k+2])/1020;
    const t=Math.min(1,D[k]/bevel);
    pos.setY(j*(n+1)+i,.014+thick*(.92+.2*luminance)*Math.sqrt(t*(2-t)));
  }
  geo.computeVertexNormals();
  return {geo,map};
}
const models=new Map();
export function droppedItem(d,lamp,angle,parts=[],shape) {
  const key=[d.id,shape||'',...parts.slice().sort()].join('/');
  let model=models.get(key);
  if(!model) {
    if(d.lineSupply||hasEquipment(d.id)||['weapon','drone','mod','magazine'].includes(d.type)) {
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
  const metal=['mod','weapon','ammo','drone','magazine','helmet','key'].includes(d.type);
  const mat=matte(map?{map,vertexColors:false,alphaTest:.42,roughness:metal?.42:.79}:{side:THREE.DoubleSide,roughness:.41});
  mat.metalness=metal?.18:0;
  // Let the depth shadow follow the cutout instead of its square canvas.
  mat.alphaToCoverage=!!map;
  mat.emissive.setRGB(.035,.033,.029);
  if(map)mat.emissiveMap=map;
  mat.color.multiplyScalar(metal?1.28:1.16);
  const mesh=new THREE.Mesh(geo,surface(mat,{lamp,fogged:false}));
  mesh.rotation.y=angle;mesh.receiveShadow=true;mesh.userData.sharedDrop=true;
  return mesh;
}
export function releaseDrops() {
  for(const {geo,map} of models.values()){geo.dispose();map?.dispose();}
  models.clear();
}
