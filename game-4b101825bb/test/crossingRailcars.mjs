import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder} from '../client/render/surface.js';
import {furniture} from '../client/render/specimen.js';
import {vehicle,railcarPose} from '../client/render/crossingKit.js';
import {railDepth} from '../client/render/stockAlignment.js';
const map=loadMap('checkpoint'),cars=map.fittings.filter(f=>f.kind==='railcar');
const {points}=map.land.lines.find(l=>l.kind==='rail');
assert(cars.some(f=>f.x===213));
for(const f of cars){
 const {x,z,angle}=railcarPose(f);
 for(const s of [-1,1]){
  const u=s*(f.w*.5-.09)*.655,a=x+Math.cos(angle)*u,d=z-Math.sin(angle)*u;
  assert(Math.abs(railDepth(points,a)-d)<.001);
 }
 const b=new Builder();b.profile=furniture.railcar;
 vehicle(b,f);
 const flange=[],c=Math.cos(angle),s=Math.sin(angle);
 for(let i=0;i<b.p.length;i+=3){
  if(b.p[i+1]<.006)flange.push((b.p[i]-x)*s+(b.p[i+2]-z)*c);
 }
 assert(flange.length>=8);
 assert(flange.every(v=>Math.abs(v)>.69&&Math.abs(v)<.78));
 assert(flange.some(v=>v<0)&&flange.some(v=>v>0));
 assert(b.i.length/3<=4000);
}
console.log(cars.length,'cars seated on both pivots, four axles, inboard flanges');
