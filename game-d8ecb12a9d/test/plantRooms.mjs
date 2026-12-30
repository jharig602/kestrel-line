// Check each real placement in the same order as the level builder. Older
// layouts with smaller and larger bays must still use the existing fallback.
import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import * as classic from '../shared/world/maps/classic.js';
import {Builder} from '../client/render/surface.js';
import {roleDesign} from '../client/render/fixtureRoles.js';
import {tradeStation} from '../client/render/tradeStations.js';
import {plantRooms} from '../client/render/plantRooms.js';
import {fitting} from '../client/render/fittings.js';
import {refit,furniture} from '../client/render/specimen.js';

import {equipment} from '../client/render/outdoors.js';
import {industrial} from '../client/render/construction.js';
const placements={
  'Air compressor':2,'Cooling unit':2,'Heating boiler':2,'Steam boiler':2,
  'Water transfer pump':2,'Motor pool service bench':2,'Photographic plate reader':2,
  'Antenna parts rack':2,'Tape shelves':2,'Pilot chart rack':2,'Inspection rack':2,
  'Navigation chart desk':2,'Wage clerk desk':2,'Paymaster desk':2,'Wheelhouse display':2
};
const utilities={valves:0,pressure:0};
const totals={},peak={},signature=new Set();
let older=0,fallback=0;
for(const legacy of [false,true])for(const id of legacy?classic.mapIds():mapIds()){
  const map=legacy?classic.loadMap(id):loadMap(id),order=new Map();
  for(const f of map.fittings){
    const key=f.z+'/'+f.venue,index=order.get(key)||0;
    order.set(key,index+1);
    const name=roleDesign(id,f)?.name;
    const valves=f.roadside&&f.kind==='valves',pressure=f.kind==='pool'&&f.venue==='vault';
    if(!legacy&&(valves||pressure)){
      const b=new Builder();b.profile=furniture[f.kind];
      if(valves){equipment(b,f);industrial(b,0,f.kind);utilities.valves++;}
      else {fitting(b,f,id,index);utilities.pressure++;}
      refit(b,0,b.profile);
      for(const a of [b.n,b.c,b.uv,b.p])assert(a.every(Number.isFinite));
      for(let j=0;j<b.p.length;j+=3){
        const x=b.p[j]-f.x,y=b.p[j+1],z=b.p[j+2]-f.y;
        assert(x>=0&&x<=f.w&&y>=0&&z>=0&&z<=f.h,[f.kind,x,y,z]);
      }
      assert(b.i.length/3>1900&&b.i.length/3<5000,[f.kind,b.i.length/3]);
    }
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
    const limit=['machine','rack'].includes(f.kind)?4400:3300;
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
assert.deepEqual(Object.keys(plantRooms).sort(),Object.keys(placements).sort());
assert.deepEqual(totals,placements);
assert.deepEqual(utilities,{valves:2,pressure:2});
console.log('Current placements',totals,'Legacy',older,'Fallback',fallback,'Peak triangles',peak);
