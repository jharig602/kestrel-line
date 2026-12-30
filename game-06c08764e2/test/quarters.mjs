import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import * as classic from '../shared/world/maps/classic.js';
import {Builder} from '../client/render/surface.js';
import {furniture,refit} from '../client/render/specimen.js';
import {roleDesign} from '../client/render/fixtureRoles.js';
import {tradeStation} from '../client/render/tradeStations.js';
import {quarters} from '../client/render/quarters.js';
import {fitting} from '../client/render/fittings.js';

const counts={},shapes=new Set(),peak={};
let old=0,skipped=0;
for(const source of [{mapIds,loadMap},classic]){
  const legacy=source===classic;
  for(const id of source.mapIds()){
    const map=source.loadMap(id),order=new Map();
    for(const f of map.fittings){
      const slot=f.z+'/'+f.venue,index=order.get(slot)||0;
      order.set(slot,index+1);
      const name=roleDesign(id,f)?.name;
      if(!Object.hasOwn(quarters,name))continue;
      const b=new Builder(),fit=Object.freeze({...f});
      b.profile=furniture[f.kind];
      if(!tradeStation(b,fit,id,index)){
        assert(legacy&&b.empty&&(f.w!==(f.kind==='rack'?3:2)||f.h!==1),name);
        const previous=new Builder();
        fitting(previous,fit,id,index);
        assert(!previous.empty&&previous.p.every(Number.isFinite),name);
        skipped++;
        continue;
      }
      if(legacy)old++;
      else{
        if(!counts[name]){
          const actual=new Builder();
          actual.profile=b.profile;
          fitting(actual,fit,id,index);
          assert.deepEqual(b.p,actual.p);
          const sample=new Builder();
          assert(tradeStation(sample,{...fit,x:0,y:0},id,0));
          const shape=JSON.stringify(sample.p.map(v=>Math.round(v*10000)));
          assert(!shapes.has(shape),name);
          shapes.add(shape);
        }
        counts[name]=(counts[name]||0)+1;
      }
      refit(b,0,b.profile);
      for(const a of [b.p,b.n,b.c,b.uv])assert(a.every(Number.isFinite),name);
      assert(b.i.every(n=>n>=0&&n<b.p.length/3));
      peak[name]=Math.max(peak[name]||0,b.i.length/3);
      let y0=Infinity,y1=0;
      const tags=new Set();
      for(let j=0;j<b.p.length;j+=3){
        const x=b.p[j]-f.x,y=b.p[j+1],z=b.p[j+2]-f.y;
        assert(x>=0&&x<=f.w&&z>=0&&z<=f.h,[name,x,z]);
        assert(Math.abs(Math.hypot(b.n[j],b.n[j+1],b.n[j+2])-1)<.001,name+' normals');
        y0=Math.min(y0,y);y1=Math.max(y1,y);
        tags.add(Math.floor((b.uv[j/3*2]+.25)*.25));
      }
      assert(tags.size>=3,name+' finishes');
      if(f.kind==='bunk')assert(tags.has(41)||tags.has(53),name+' linen');
      if(f.kind==='rack')assert(tags.has(5)||tags.has(42),name+' hardware');
      assert(Math.abs(y0)<.001&&y1>.75&&y1<1.99,[name,y0,y1]);
      assert(b.i.length/3<4400&&b.p.length/3<4800,[name,b.i.length/3,b.p.length/3]);
    }
  }
}
assert.equal(Object.keys(quarters).length,21);
for(const name of Object.keys(quarters)){
  const expected=['Lobby seating','Mine refuge cot','Pilgrim bed','Telescope equipment rack','Ticket hall bench','Waiting room table'].includes(name)?5:
    ['Core sample rack','Dormitory bunk','Planting crew cot','Seized goods rack','Supply shelves'].includes(name)?4:3;
  assert.equal(counts[name],expected,name);
}
console.log({peak,live:Object.values(counts).reduce((a,b)=>a+b,0),old,skipped});
