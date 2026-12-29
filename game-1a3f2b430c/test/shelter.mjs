import assert from 'node:assert/strict';
import { stations } from '../client/render/shelterKit.js';
import { STATIONS } from '../shared/data/traders.js';

// Exercise the 3D work orders without requiring WebGL or a second renderer.
function draw(levels) {
  const parts=[];
  const tools=Object.fromEntries(['box','bar','tube','lit','round','shine','shadow','crate','caseAt'].map(name=>
    [name,(...args)=>{
      for(const value of args.flat()) assert(typeof value==='string'||Number.isFinite(value), name);
      parts.push([name,...args]);
    }]));
  stations(tools,Object.freeze({...levels}));
  return parts;
}

const empty=draw({}), full={};
let upgrades=0;
for(const {id,cost} of STATIONS) {
  let before=empty;
  for(let n=1;n<=cost.length;n++) {
    const after=draw({[id]:n});
    assert.notDeepEqual(after,before,id+' level '+n);
    before=after;
    upgrades++;
  }
  full[id]=cost.length;
}
assert(draw(full).length>empty.length);
console.log(STATIONS.length+' stations, '+upgrades+' distinct upgrade steps');
