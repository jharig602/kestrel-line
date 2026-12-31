import assert from 'node:assert/strict';
import {container} from '../client/render/containers.js';
import {CONTAINERS} from '../shared/world/floors.js';
import {Builder} from '../client/render/surface.js';
import {landmark} from '../client/render/marks.js';
import {vehicle} from '../client/render/crossingKit.js';
import {trafficPlan} from '../client/render/trafficPlan.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {staticContacts} from '../client/render/staticContacts.js';

// Read the same block output as the marks canvas, with no art dependencies.
function raster(contacts,width,height){
  const pixels=new Uint8Array(width*height);
  let rgba;
  const src={createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
    putImageData:image=>{rgba=image;}};
  const dst={save(){},restore(){},setTransform(){},drawImage(patch,x,y){
    assert.equal(this.globalAlpha,1);
    assert.equal(this.globalCompositeOperation,'source-over');
    for(let j=0;j<patch.height&&j+y<height;j++)for(let i=0;i<patch.width&&i+x<width;i++){
      const k=(y+j)*width+x+i;
      assert.equal(pixels[k],0,'patches must not accumulate');
      pixels[k]=rgba.data[4*(j*patch.width+i)+3];
    }
  }};
  contacts.paint({ownerDocument:{createElement:()=>({getContext:()=>src})},getContext:()=>dst});
  return pixels;
}
function table(repeat){
  const b=new Builder(),contacts=staticContacts({w:12,h:12},192);
  b.box(1,0,1,1,1,1,'white');
  const start=b.p.length;
  b.box(6,.72,6,2,.08,2,'white');
  for(const x of [5.25,6.75])for(const z of [5.25,6.75])b.box(x,0,z,.1,.72,.1,'white');
  for(let i=0;i<repeat;i++)contacts.collect(b,start,'desk');
  return raster(contacts,192,192);
}
const feet=table(1);
assert.deepEqual(feet,table(3));
assert.equal(feet[16*192+16],0);
assert.equal(feet[96*192+96],0);
assert(feet[84*192+84]>feet[84*192+86]);
assert(feet[84*192+86]>feet[84*192+89]);
assert.equal(feet[84*192+89],0);
assert(Math.max(...feet)<=103);

for(const {kind} of Object.values(CONTAINERS))for(const s of [6,16]){
  const b=new Builder(),shadow=staticContacts({w:4,h:4},4*s);
  container(b,{x:2,y:2,kind},Math.PI/2);
  const coordinates=b.p.slice();
  shadow.collect(b,0);
  const image=raster(shadow,4*s,4*s);
  assert.deepEqual(b.p,coordinates);
  assert(image.some(v=>v>20),kind+' needs ground contact');
  for(let i=0;i<image.length;i++)if(image[i]){
    const x=i%(4*s),y=Math.floor(i/(4*s));
    assert(x>=s&&x<3*s&&y>=s&&y<3*s,kind+' shade escaped the tile margin');
  }
}
let checked=0;
const classes=new Set();
for(const id of mapIds()){
  const m=loadMap(id),traffic=trafficPlan(m);
  for(const mark of m.marks){
    if(!['lorry','bus','coach','ambulance','flatbed'].includes(mark.kind))continue;
    const {w,h,kind}=mark, b=new Builder();
    landmark(b,{...mark,x:1,y:1},true);
    const shade=staticContacts({w:w+2,h:h+2},(w+2)*12);
    shade.collect(b,0,kind);
    const mask=raster(shade,(w+2)*12,(h+2)*12);
    assert(mask.some(v=>v>12),kind+' missing contact');
  }
  for(const slot of m.fittings){
    const item=traffic.get(slot)||slot;
    if(!['pickup','tow','wreck','sedan','saloon','semi','van'].includes(item.kind))continue;
    const {w,h,kind}=item;
    const b=new Builder(),s=16,width=(w+2)*s,height=(h+2)*s;
    vehicle(b,{...item,x:1,y:1});
    const contacts=staticContacts({w:w+2,h:h+2},width);
    contacts.collect(b,0,kind);
    const mask=raster(contacts,width,height);
    const quadrants=new Set();
    for(let j=0;j<b.p.length;j+=3)if(Math.abs(b.p[j+1])<.004){
      const x=b.p[j],y=b.p[j+2],near=mask[Math.floor(y*s)*width+Math.floor(x*s)];
      assert(near>65,id+' '+kind+' missing tyre');
      quadrants.add(Number(x>1+w/2)+2*Number(y>1+h/2));
    }
    assert.equal(quadrants.size,4,id+' '+kind);
    assert.equal(mask[(height/2)*width+width/2],0,id+' '+kind+' centre');
    checked++;classes.add(kind);
  }
}
assert.equal(classes.size,7);
console.log(checked,'road vehicles with contact in every quadrant, no centre wash, all eight maps inspected');
