import { supply } from './supplies.js';
import { markings } from './markings.js';
import { studioLight } from './itemFinish.js';
import { THREE, Builder, surface, matte } from './surface.js';
import { fieldModel, partModel } from '../ui/fieldModels.js';
import { painted, drawTile } from '../ui/lootArt.js';

// Give tiny items a minimum visible size. Scale uniformly to keep the silhouette.
export const dropSpan = cells => .37 + .218 * cells;

// Lay the armory's extruded panels on their side. The turntable draws both
// faces of every panel, so keep both windings visible from the raid camera.
export function hardware(d) {
  const faces=d.type==='weapon'?fieldModel({id:d.id},false,true,true):partModel(d.id,true);
  if(!faces.length) return null;
  const b=new Builder(), colour=new THREE.Color();
  for(const {pts,color} of faces) {
    const base=b.p.length/3;
    colour.set(color).multiplyScalar(1.35);
    for(const [x,y,z] of pts) {
      b.p.push(x,z,-y); b.c.push(colour.r,colour.g,colour.b); b.uv.push(0,0);
    }
    for(let j=2;j<pts.length;j++) b.i.push(base,base+j-1,base+j);
  }
  const geo=b.build();
  geo.deleteAttribute('normal');
  geo.computeVertexNormals(); geo.center(); geo.computeBoundingBox();
  const size=geo.boundingBox.getSize(new THREE.Vector3());
  const span=dropSpan(Math.max(d.w,d.h || 1));
  const scale=span/Math.max(size.x,size.z,.001);
  geo.scale(scale,scale,scale); geo.translate(0,.015+size.y*scale/2,0);
  return geo;
}

// Sample the alpha silhouette once per design. Raise the interior above
// its edges so lamplight, normals and shadows follow the shape of the item.
function relief(d,tile) {
  const canvas=document.createElement('canvas');
  const S=120,n=30;
  canvas.width=canvas.height=S;
  const ctx=canvas.getContext('2d');
  if(!supply(ctx,d,S,S)){
    if(d.fieldStock && !d.gunId)ctx.filter='hue-rotate('+(d.id.length*23%180+60)+'deg)';
    drawTile(ctx,tile,S,S);
    markings(ctx,d,S,S);
  }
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
export function droppedItem(d,lamp,angle) {
  let model=models.get(d.id);
  if(!model) {
    if(['weapon','drone','mod'].includes(d.type)) {
      const geo=hardware(d);
      if(!geo)return null;
      model={geo};
    } else {
      const tile=painted(d.id);
      if(!tile)return null;
      model=relief(d,tile);
    }
    models.set(d.id,model);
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
