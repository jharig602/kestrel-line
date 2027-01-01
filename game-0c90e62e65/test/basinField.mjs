import assert from 'node:assert/strict';
import {basinField} from '../client/render/basinField.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';

// Non-square terrain exercises the extra row and column of height vertices.
const w=15,h=11,mid=(h>>1)*w+(w>>1);
function sample(z){
  const heights=Float32Array.from({length:(w+1)*(h+1)},(_,i)=>
    z(i%(w+1)-w*.5,Math.floor(i/(w+1))-h*.5));
  const pixels=new Uint8Array(w*h*4);
  basinField({w,h,land:{heights}},pixels);
  return pixels.filter((_,i)=>i%4===0);
}
const flat=sample(()=>15);
assert(flat.every(r=>r===140));
const slope=sample(x=>x*.06);
assert(slope.every(r=>Math.abs(r-70)<=1));
assert.deepEqual(sample((x,y)=>-y*.06),slope);
const bowl=sample((x,y)=>.008*(x*x+y*y));
assert(bowl[mid]>230 && bowl[mid]>bowl[mid+1] && bowl[mid+1]>bowl[mid+3]);
assert.deepEqual(bowl,sample((x,y)=>.008*(x*x+y*y)-7));
assert(sample((x,y)=>-.008*(x*x+y*y))[mid]<50);
assert(sample((x,y)=>.12*x*x-.05*y*y)[mid]<70); // open saddle
assert(sample(x=>-.09*Math.abs(x))[mid]<40); // ridge with zero centre gradient

const floor={surface:[0,1,5,4,4,0,0,0],openAir:[0,0,0,1,0,1,1,1],
  deck:[1,1,1,1,1,1,1,0],walls:{cells:[0,0,0,0,0,0,7,0]}};
const atlas=Uint8Array.from({length:32},(_,i)=>i%4===3?0:i);
atlas[23]=1;
const expected=atlas.slice();
for(const i of [0,1,2,3])expected[4*i]=140;
basinField({w:8,h:1,floors:[floor]},atlas);
assert.deepEqual(atlas,expected,'touch only exposed, unoccupied red bytes');

for(const id of mapIds()){
  const map=loadMap(id), pixels=new Uint8Array(map.w*map.h*4);
  basinField(map,pixels);
  const field=pixels.filter((_,i)=>!(i%4));
  if(id==='tunnels'||id==='tram')assert(field.every(x=>!x));
  else {
    assert(field.some(x=>x>200),id+' has a collecting basin');
    assert(field.some(x=>x>0&&x<55),id+' has draining slopes');
  }
}
console.log('Retention checked on flats, grades, bowls, saddles, ridges, atlas masks and all maps.');
