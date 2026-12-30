import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {outerProps} from '../client/render/expedition.js';
import {loadMap} from '../shared/world/maps/index.js';

for(const [id,type] of [['quarry','conveyor'],['quarry','derrick'],['relay','antenna'],['blackpine','tent']]){
 const map=loadMap(id), original=map.land.props.find(q=>q.type===type);
 assert(original,type);
 for(const {rx,ry} of [original,{rx:original.ry,ry:original.rx}]){
  const q={...original,rx,ry}, b=new Builder(), taken=new Set();
  outerProps({...map,land:{...map.land,props:[q],blocks:[],lines:[]}},b,taken);
  assert.equal(taken.size,(2*rx+1)*(2*ry+1));
  let low=Infinity,over=-Infinity;
  for(let i=0;i<b.p.length;i+=3){
   over=Math.max(over,Math.abs(b.p[i]-q.x-.5)-rx-.5,Math.abs(b.p[i+2]-q.y-.5)-ry-.5);
   low=Math.min(low,b.p[i+1]);
  }
  assert(over<.0001,type+' overhang '+over);
  assert(Math.abs(low)<.0001,type+' base '+low);
  assert(b.i.length>0&&b.i.length/3<7000,type+' mesh budget');
  for(const a of Object.values(b.build().attributes))assert(a.array.every(Number.isFinite),type);
 }
}
console.log('Four outdoor props stay in their occupied cells in both orientations.');
