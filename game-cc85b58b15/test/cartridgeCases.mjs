import assert from 'node:assert/strict';
import { ITEMS } from '../shared/items/registry.js';
import { cartridgeCase,cartridgeSpans } from '../client/render/cartridgeCases.js';
import { hardware,droppedItem,releaseDrops } from '../client/render/drops.js';
import { drawThumbnail } from '../client/ui/thumbnail.js';
import { raster } from '../client/ui/armory.js';
import { THREE } from '../client/render/surface.js';

const ids=('12g-magnum 12g-flechette 12g-ripper 12g-ap 12g-fire 20g-magnum 20g-ap '+
  '9mm-ripper 45-ripper 45-core 10mm-hp 57-hp 556-hp 556-trace 762-trace 762-fire 300-sub 68-ap 762-match 300wm-match 300wm-ap 50bmg-ball 50bmg-ap').split(' ');
assert.deepEqual(Object.keys(cartridgeSpans).sort(),[...ids].sort());
assert.equal(cartridgeCase('12g-buck'),null);
assert.equal(cartridgeCase('constructor'),null);
assert(!drawThumbnail(null,'762-standard',null,ITEMS['762-standard']));
// Compare a three-to-one box-filtered portrait at inventory scale.
// Requiring a sizeable visible difference avoids accepting a one-pixel
// change to the barcode or a hidden material as a distinct load.
function tile(image){
  const rgb=[];
  for(let y=0;y<96;y+=3)for(let x=0;x<96;x+=3){
    for(let c=0;c<3;c++){
      let sum=0;
      for(let j=y;j<y+3;j++)for(let i=x;i<x+3;i++)sum+=image[(j*96+i)*4+c];
      rgb.push(sum/9);
    }
  }
  return rgb;
}
const silhouettes=new Set(),portraits=new Map();
let biggest=0,registered=0;
const previous=globalThis.ImageData;
globalThis.ImageData=class{
  constructor(data,width,height){Object.assign(this,{data,width,height});}
};
try{
  for(const id of ids){
    // Exercise the renderer on both sides of the registry rollout. Never
    // install fictitious definitions in shared item or ammunition tables.
    const d=ITEMS[id]??{id,type:'ammo',w:1,h:1};
    if(ITEMS[id])registered++;
    assert.equal(d.type,'ammo',id);
    const model=cartridgeCase(id);
    assert.deepEqual(model,cartridgeCase(id));
    const image=raster(model,96,96,.29,.32,true);
    let portrait;
    const canvas={width:96,height:96,getContext:()=>({putImageData:a=>portrait=a.data})};
    assert(drawThumbnail(canvas,id,null,d));
    assert.deepEqual(image,portrait);
    assert(image.filter((n,i)=>i%4===3&&n).length>4000,id);
    const rgb=tile(image);
    for(const [other,b] of portraits){
      let changed=0;
      for(let i=0;i<rgb.length;i+=3){
        if(Math.max(Math.abs(rgb[i]-b[i]),Math.abs(rgb[i+1]-b[i+1]),Math.abs(rgb[i+2]-b[i+2]))>36)changed++;
      }
      assert(changed>=50,id+' and '+other+' differ in only '+changed+' pixels at 32px');
    }
    portraits.set(id,rgb);
    const geometry=hardware(d), {position,normal,color,uv}=geometry.attributes;
    for(const attr of [position,normal,color,uv])assert(attr.array.every(Number.isFinite),id);
    const {index}=geometry;
    const point=i=>new THREE.Vector3().fromBufferAttribute(position,index.getX(i));
    for(let i=0;i<index.count;i+=3){
      const p=point(i),q=point(i+1),r=point(i+2),n=new THREE.Vector3().fromBufferAttribute(normal,index.getX(i));
      assert(Math.abs(n.length()-1)<1e-5,id);
      assert(q.sub(p).cross(r.sub(p)).dot(n)>1e-9,id+' degenerate face or incorrect winding');
    }
    biggest=Math.max(biggest,index.count/3);
    geometry.computeBoundingBox();
    const bounds=geometry.boundingBox,size=bounds.getSize(new THREE.Vector3());
    assert(Math.abs(Math.max(size.x,size.z)-cartridgeSpans[id])<1e-5,id);
    assert(Math.abs(bounds.min.y-.015)<1e-5&&size.y<.15,id);
    silhouettes.add([size.x,size.z].map(v=>v.toFixed(4)).join(','));
    const mesh=droppedItem(d,false,.5),second=droppedItem(d,false,.1);
    assert(mesh.castShadow&&mesh.receiveShadow&&mesh.userData.sharedDrop,id);
    assert.equal(mesh.geometry,second.geometry);
    assert.deepEqual(position.array,mesh.geometry.attributes.position.array);
    geometry.dispose();mesh.material.dispose();second.material.dispose();
  }
}finally{
  releaseDrops();
  if(previous===undefined)delete globalThis.ImageData;else globalThis.ImageData=previous;
}
assert.equal(portraits.size,ids.length);
assert(silhouettes.size>=4);
assert(biggest<1300);
console.log(ids.length+' unique ammunition portraits and pickup meshes passed. Peak triangles',biggest,'registered',registered,'fixtures',ids.length-registered);
