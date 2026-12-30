import assert from 'node:assert/strict';
import {wireFinish} from '../client/render/wireFinish.js';

// Exercise the bake on two repeats in each direction. Include partial
// coverage on both sides of the alpha-test threshold along the wire edges.
const width=256,height=256;
const data=new Uint8ClampedArray(width*height*4);
for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const distance=t=>Math.abs(t-16*Math.round(t/16));
  const d=Math.min(distance(x-y),distance(x+y+1));
  data[4*(x+y*width)+3]=[255,255,150,48][d]??0;
}
const before=data.slice();
let uploads=0;
const ctx={
  getImageData(){return {data,width,height}},
  putImageData(p,x,y){assert.equal(p.data,data);assert.equal(x,0);assert.equal(y,0);uploads++}
};
const tex={image:{width,height,getContext:()=>ctx}};
assert.equal(wireFinish(tex),tex);
assert.equal(uploads,1);

let rust=0,shadow=0,zinc=0,open=0;
for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=4*(x+y*width), tile=4*((x%128)+(y%128)*width);
  assert.equal(data[i+3],before[i+3],'preserve antialiasing and sight through mesh');
  for(let c=0;c<4;c++)assert.equal(data[i+c],data[tile+c],'wrap at both edges');
  if(!data[i+3]){
    open++;
    assert.equal(data[i]+data[i+1]+data[i+2],0);
  }else if(data[i+3]===255){
    if(data[i]>data[i+2]+34)rust++;
    if(data[i+2]<140)shadow++;
    if(data[i+2]>=200)zinc++;
  }
}
assert(rust && shadow && zinc && open);
const baked=data.slice();
wireFinish(tex);
assert.deepEqual(data,baked);
console.log('Wire finish • original alpha, seamless repeat, stable bake',{rust,shadow,zinc,open});
