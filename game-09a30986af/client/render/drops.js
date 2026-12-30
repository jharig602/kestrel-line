import {stores15Models} from './stores15.js';
import {kit15Models} from './kit15.js';
import {works15Models} from './works15.js';
import {field15Models} from './field15.js';
import {kitModels} from './kit14.js';
import {gearModels} from './gear14.js';
import {cabinetModels} from './cabinet12.js';
import {benchModels} from './bench12.js';
import {keepsakeModels} from './keepsakePickups.js';
import {curioModels} from './curioPickups.js';
import {lodgeModels} from './lodgePickups.js';
import {forgeModels} from './forgePickups.js';
import {relayModels} from './relayPickups.js';
import {broadcastModels} from './broadcastPickups.js';
import {retailPickup} from './retailPickups.js';
import {marketPickup,marketSpans} from './marketPickups.js';
import {parcelPickup,parcelSpans} from './parcelPickups.js';
import {signalPickup,signalSpans} from './signalPickups.js';
import {hearthPickup,hearthSpans} from './hearthPickups.js';
import {surveyPickup,surveySpans} from './surveyPickups.js';
import {lockerPickup,lockerSpans} from './lockerPickups.js';
import {servicePickup,serviceSpans} from './servicePickups.js';
import {recordPickup} from './recordPickups.js';
import {provisionPickup} from './provisionPickups.js';
import {reservePickup} from './reservePickups.js';
import {cartridgeCase,cartridgeSpans} from './cartridgeCases.js';
import {instrumentPickup} from './instrumentPickups.js';
import {toolPickup} from './toolPickups.js';
import {campPickup} from './campPickups.js';
import {yardPickup} from './yardPickups.js';
import {pocketPickup} from './pocketPickups.js';
import {aidPickup} from './aidPickups.js';
import {trailPickup} from './trailPickups.js';
import {depotPickup} from './depotPickups.js';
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

// Each detail has its own rim. Keep the faces only long enough to build
// the cached floor geometry. Model units express proportions, not metres.
// The visible area of long, narrow items falls sharply when their long
// axis turns away from the camera. These are floor dimensions in metres.
// Leave weapon sockets, inventory art and the storage grid unchanged.
export const narrowFloorSpans={
  'fit-highline-barrel-kit':.325,'fit-foundry-barrel-kit':.31,
  'fit-spool-suppressor':.293,'mag-smg-cutter':.291,
  'reserve-pistol-adler':.284,'reserve-pistol-gilt':.284,'reserve-pistol-union':.284,
  'key-job-cellar':.33,'key-job-plates':.33
};
const retailModels={...broadcastModels,...keepsakeModels,...curioModels,...lodgeModels,...forgeModels,...relayModels,...cabinetModels,...benchModels,...kitModels,...gearModels,...field15Models,...kit15Models,...works15Models,...stores15Models};
const sizes={
  ...signalSpans,
  ...marketSpans,
  ...parcelSpans,
  ...serviceSpans,
  ...cartridgeSpans,
  ...lockerSpans,
  ...surveySpans,
  ...hearthSpans,
  'doc-roll':.37,'doc-photo':.34,'doc-tape':.32,
  'doc-manifest':.38,'doc-order':.36,'45-ball':.31,
  'med-bandage':.31,'med-tourniquet':.35,'med-tin':.34,'med-splint':.51,
  'l-saline':.39,'med-kick':.31,'l-clean':.43,
  'l-water':.37,'l-watch':.32,'l-rusks':.35,'l-soap':.28,'l-matches':.27,
  'l-mittens':.40,wallet:.32,cash:.33,
  '545-standard':.33,'12g-buck':.38,'9mm-ball':.31,'762-standard':.36,
  'l-seal':.26,'l-fuse':.28,'l-battery':.34,'l-wires':.42,
  'l-tape':.31,'l-screws':.28,'l-hose':.46,'l-pliers':.36,
  'med-pills':.27,'l-tin':.33,'l-antibiotic':.29,'l-powder':.35,
  'med-field':.49,'l-flask':.37,'l-cocoa':.33,'med-dressings':.41,
  'med-mend':.36,'med-pouch':.44,'l-wrench':.41,'l-drill':.44,
  'l-repairkit':.48,'l-circuit':.35,'l-motor':.41,'g-smoke':.32,
  'g-frag':.31,'20g-buck':.38,'12g-slug':.38,'usd':.32,
  'eur':.32,'l-chain':.33,'l-whistle':.27,'l-icon':.28,
  'keyring':.30,
  'l-crypto':.34,'l-brandy':.38,'l-coffee':.35,'l-spool':.39,
  '556-ball':.34,'l-feast':.43,'l-chowder':.31,'l-jerky':.34,
  'l-trailmix':.32,'l-juice':.37,'l-broth':.31,'l-oats':.32,
  'l-peaches':.33,'l-pinetea':.33,'l-crystal':.29,'doc-ledger':.37,
  'l-doge':.26,'545-hp':.33,'l-torch':.41,'l-flare':.37,
  '9mm-steel':.31,'l-goldbar':.34,'545-ap':.33,'762-ap':.36,
  'l-radio':.43,'l-meter':.39,'l-valve':.27,
  'g-flash':.32,'57-ball':.33,'l-micro':.46,
  ...Object.fromEntries(Object.entries(retailModels).map(([id,[span]])=>[id,span]))
};

// On the ground, turn local Z up and keep the original smooth normals.
export function hardware(d,parts=[],shape){
  if(fieldEquipment(d.id))return patrolDrop(d.id);
  const gear=equipmentModel(d.id);
  const proof=d.evidence && jobModel(d.id);
  const miniature=Object.hasOwn(sizes,d.id) && (retailPickup(retailModels,d.id)||(d.lineSupply&&supplyModel(d.id))||marketPickup(d.id)||parcelPickup(d.id)||signalPickup(d.id)||servicePickup(d.id)||aidPickup(d.id)||trailPickup(d.id)||depotPickup(d.id)||toolPickup(d.id)||campPickup(d.id)||yardPickup(d.id)||pocketPickup(d.id)||instrumentPickup(d.id)||reservePickup(d.id)||provisionPickup(d.id)||recordPickup(d.id)||lockerPickup(d.id)||surveyPickup(d.id)||hearthPickup(d.id)||cartridgeCase(d.id));
  const faces=miniature || proof || supplyModel(d.id) || gear || (d.type==='magazine'?magazineModel(d):d.type==='weapon'?fieldModel(appearance(d.id,parts,shape),false,true,true):partModel(d.id,true));
  if(!faces.length)return null;
  const b=new Builder();
  // Proofs have their own rims. A second bevel would bury small raised markings.
  meshFaces(b,faces,(x,y,z)=>[x,z,-y],false,3,d.id,!proof&&!miniature);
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
  if(miniature)span=sizes[d.id];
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
  span=Math.max(span,narrowFloorSpans[d.id]??0);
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
    if(Object.hasOwn(sizes,d.id)||(d.evidence&&jobModel(d.id))||d.lineSupply||d.big||d.modelled||hasEquipment(d.id)||fieldEquipment(d.id)||['weapon','drone','mod','magazine'].includes(d.type)) {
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
  // At raid distance the narrowest detached fittings vanished into
  // pavement grain. Keep the mesh in armory units and enlarge only its
  // loose instance. Leave long barrels, drums and fitted parts untouched.
  if(d.type==='mod'||d.type==='magazine'){
    if(!geo.boundingBox)geo.computeBoundingBox();
    const size=geo.boundingBox.getSize(new THREE.Vector3());
    const span=Math.max(size.x,size.z);
    const scale=Math.min(1.75,Math.max(1,.242/Math.max(.001,span)));
    mesh.scale.setScalar(scale);
    mesh.position.y=geo.boundingBox.min.y*(1-scale);
  }
  mesh.rotation.y=angle;mesh.castShadow=mesh.receiveShadow=true;mesh.userData.sharedDrop=true;
  return mesh;
}
export function releaseDrops() {
  for(const {geo,map} of models.values()){geo.dispose();map?.dispose();}
  models.clear();
}
