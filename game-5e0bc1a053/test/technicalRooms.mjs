// Check each real placement in the same order as the level builder. Older
// layouts with smaller and larger bays must still use the existing fallback.
import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import * as classic from '../shared/world/maps/classic.js';
import {Builder} from '../client/render/surface.js';
import {roleDesign} from '../client/render/fixtureRoles.js';
import {tradeStation} from '../client/render/tradeStations.js';
import {technicalRooms} from '../client/render/technicalRooms.js';
import {fitting} from '../client/render/fittings.js';
import {refit,furniture} from '../client/render/specimen.js';

const placements={
  'Relay console':5,'Sluice controls':5,'Switchgear panel':5,'Telephone switchboard':5,
  'Tracking controls':5,'Tracking radar':5,'Astronomy terminal':4,'Pressure lock controls':4,
  'Ore crusher':5,'Printing press':5,'Rag baler':5,
  'Mine sump pump':4,'Ore sorting machine':4,'Powder handling station':4,
  'Charging unit':3,'Hydraulic press':3,'Net winding machine':3,
  'Parts fabrication bench':3,'Snowcat repair bench':3,
  'Tunnel drainage pump':3,'Workshop machine':3
};
const totals={},peak={},signature=new Set();
let older=0,fallback=0;
for(const legacy of [false,true])for(const id of legacy?classic.mapIds():mapIds()){
  const map=legacy?classic.loadMap(id):loadMap(id),order=new Map();
  for(const f of map.fittings){
    const key=f.z+'/'+f.venue,index=order.get(key)||0;
    order.set(key,index+1);
    const name=roleDesign(id,f)?.name;
    if(!Object.hasOwn(placements,name))continue;
    const b=new Builder(),full=new Builder(),slot=Object.freeze({...f});
    b.profile=full.profile=furniture[f.kind];
    const drawn=tradeStation(b,slot,id,index);
    if(!drawn){
      assert(legacy&&b.empty,name);
      fitting(full,slot,id,index);
      assert(!full.empty,name);
      fallback++;
      continue;
    }
    if(legacy)older++;
    else totals[name]=(totals[name]||0)+1;
    fitting(full,slot,id,index);
    assert.deepEqual(b.p,full.p);
    refit(b,0,b.profile);
    const limit=f.kind==='machine'?4700:3300;
    assert(b.i.length/3<=limit&&b.i.length/3>350,[name,b.i.length/3]);
    peak[name]=Math.max(peak[name]||0,b.i.length/3);
    assert(b.i.every(i=>Number.isInteger(i)&&i>=0&&i<b.p.length/3));
    for(const a of [b.n,b.c,b.uv,b.p])assert(a.every(Number.isFinite));
    const finishes=new Set();
    let foot=Infinity,top=0;
    for(let j=0;j<b.p.length;j+=3){
      const x=b.p[j]-f.x,y=b.p[j+1],z=b.p[j+2]-f.y;
      assert(x>=0&&x<=f.w&&y>=0&&z>=0&&z<=f.h,[name,x,y,z]);
      assert(Math.abs(Math.hypot(b.n[j],b.n[j+1],b.n[j+2])-1)<.001,name);
      top=Math.max(y,top);foot=Math.min(y,foot);
      finishes.add(Math.floor((b.uv[2*j/3]+.25)/4));
    }
    assert(foot===0&&top>=1.075&&top<2.28,[name,foot,top]);
    assert(finishes.size>=3,[name,...finishes]);
    if(totals[name]===1&&!legacy){
      // Fixed origin and index give an honest silhouette comparison.
      const sample=new Builder();
      assert(tradeStation(sample,{...f,x:0,y:0},id,0));
      const shape=JSON.stringify(sample.p.map(v=>Math.round(v*1000)));
      assert(!signature.has(shape),name);
      signature.add(shape);
    }
  }
}
assert.deepEqual(Object.keys(technicalRooms).sort(),Object.keys(placements).sort());
assert.deepEqual(totals,placements);
console.log('Current placements',totals,'Legacy',older,'Fallback',fallback,'Peak triangles',peak);
