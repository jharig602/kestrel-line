import { studioLight } from './itemFinish.js';
import { THREE, Builder, surface, matte } from './surface.js';
import { fieldModel, partModel } from '../ui/fieldModels.js';
import { painted, drawTile, magazineBands } from '../ui/lootArt.js';

// Lay the armory's extruded panels on their side. The turntable draws both
// faces of every panel, so keep both windings visible from the raid camera.
export function hardware(d) {
  const faces=d.type==='weapon'?fieldModel({id:d.id}):partModel(d.id);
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
  const span=d.type==='weapon'?.37+.175*d.w:d.type==='drone'?.71:.34+.1*(d.w-1);
  const scale=span/Math.max(size.x,size.z,.001);
  geo.scale(scale,scale,scale); geo.translate(0,.015+size.y*scale/2,0);
  return geo;
}

// Sample the alpha silhouette once per design. Raise the interior above
// its edges so lamplight, normals and shadows follow the shape of the item.
function relief(d,tile) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d');
  if(d.fieldStock && !d.gunId)ctx.filter='hue-rotate('+(d.id.length*23%180+60)+'deg)';
  drawTile(ctx,tile,96,96);
  if(d.type==='magazine') {
    ctx.filter='none';ctx.shadowColor='transparent';ctx.globalCompositeOperation='source-atop';
    ctx.fillStyle=magazineBands[d.gunId] || '#c4cddd';ctx.fillRect(0,55,96,9);
    if(d.reserve||d.extended){ctx.fillStyle=d.reserve?'#97f3ed':'#ffac35';ctx.fillRect(0,37,96,8);}
  }
  studioLight(canvas,d.type);
  const pixels=ctx.getImageData(0,0,96,96).data, map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=4;
  const n=16,span=Math.min(.91,.36+.145*Math.max(d.w,d.h));
  const geo=new THREE.PlaneGeometry(span,span,n,n).rotateX(-Math.PI/2);
  const pos=geo.attributes.position;
  const thick=['body','helmet','backpack','case'].includes(d.type)?.22:['doc','cash','money','key'].includes(d.type)?.025:.095;
  for(let j=0;j<=n;j++) for(let i=0;i<=n;i++) {
    let weight=0;
    for(let y=j*6-12;y<=j*6+12;y+=4) for(let x=i*6-12;x<=i*6+12;x+=4)
      if(x>=0 && y>=0 && x<96 && y<96) weight+=pixels[(y*96+x)*4+3];
    const k=(Math.min(j*6,95)*96+Math.min(i*6,95))*4;
    const relief=(pixels[k]+2*pixels[k+1]+pixels[k+2])/1020;
    pos.setY(j*(n+1)+i,.009+thick*(.84+.38*relief)*weight/(255*49));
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
  mat.metalness=metal?.14:0;
  mat.color.multiplyScalar(metal?1.28:1.16);
  const mesh=new THREE.Mesh(geo,surface(mat,{lamp,fogged:false}));
  mesh.rotation.y=angle;mesh.userData.sharedDrop=true;
  return mesh;
}
export function releaseDrops() {
  for(const {geo,map} of models.values()){geo.dispose();map?.dispose();}
  models.clear();
}
