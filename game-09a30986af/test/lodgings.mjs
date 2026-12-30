import assert from 'node:assert/strict';
import * as live from '../shared/world/maps/index.js';
import * as classic from '../shared/world/maps/classic.js';
import {Builder} from '../client/render/surface.js';
import {refit,furniture} from '../client/render/specimen.js';
import {roleDesign} from '../client/render/fixtureRoles.js';
import {lodgings} from '../client/render/lodgings.js';
import {quarters} from '../client/render/quarters.js';
import {tradeStation} from '../client/render/tradeStations.js';
import {fitting} from '../client/render/fittings.js';

const roles={...lodgings,...quarters},shapes=new Set(),views=new Map();
let placements=0,legacy=0,fallback=0,peak=0;
assert.equal(Object.keys(lodgings).length,16);
assert.equal(Object.keys(roles).length,37);
for(const source of [live,classic])for(const id of source.mapIds()){
  const order=new Map();
  for(const f of source.loadMap(id).fittings){
    const slot=f.z+'/'+f.venue,index=order.get(slot)||0;
    order.set(slot,index+1);
    const name=roleDesign(id,f)?.name;
    if(!Object.hasOwn(roles,name))continue;
    const b=new Builder(),actual=new Builder();
    b.profile=actual.profile=furniture[f.kind];
    const ok=tradeStation(b,f,id,index);
    fitting(actual,f,id,index);
    assert(!actual.empty&&actual.p.every(Number.isFinite),name);
    if(!ok){
      assert(source===classic&&b.empty&&(f.w!==(f.kind==='rack'?3:2)||f.h!==1),name);
      fallback++;
      continue;
    }
    assert.deepEqual(b.p,actual.p);
    if(source===live){
      placements++;
      if(!views.has(name)){
        views.set(name,new Set());
        const sample=new Builder();
        assert(tradeStation(sample,{...f,x:0,y:0},id,0));
        const shape=JSON.stringify(sample.p.map(v=>Math.round(v*10000)));
        assert(!shapes.has(shape),name);
        shapes.add(shape);
      }
      // Ignore location and fine colour noise when comparing repeated bays.
      const geometry=b.p.map((v,j)=>Math.round(100*(v-[f.x,0,f.y][j%3])));
      const paint=b.c.map(v=>Math.round(16*v));
      const view=JSON.stringify([geometry,paint]);
      assert(!views.get(name).has(view),name+' repeated bay');
      views.get(name).add(view);
    }else legacy++;
    refit(b,0,b.profile);
    for(const data of [b.p,b.n,b.c,b.uv])assert(data.every(Number.isFinite),name);
    assert(b.i.every(i=>i>=0&&i<b.p.length/3),name);
    const tags=new Set();
    let lo=Infinity,hi=-Infinity;
    for(let j=0;j<b.p.length;j+=3){
      const x=b.p[j]-f.x,y=b.p[j+1],z=b.p[j+2]-f.y;
      assert(x>=0&&x<=f.w&&z>=0&&z<=f.h,[name,x,z]);
      assert(Math.abs(Math.hypot(b.n[j],b.n[j+1],b.n[j+2])-1)<.001,name);
      lo=Math.min(lo,y);hi=Math.max(hi,y);
      tags.add(Math.floor((b.uv[j/3*2]+.25)*.25));
    }
    assert(tags.size>=3,name+' materials');
    if(['ward','bunk'].includes(f.kind))assert(tags.has(41)||tags.has(53),name);
    assert(Math.abs(lo)<.001&&hi>.75&&hi<1.99,[name,lo,hi]);
    assert(b.i.length/3<4400&&b.p.length/3<4800,name);
    peak=Math.max(peak,b.i.length/3);
  }
}
assert.equal(shapes.size,37);
assert(placements>=shapes.size,'every design is somewhere');
for(const name of Object.keys(lodgings))assert(views.get(name)?.size>0,name);
console.log({designs:shapes.size,placements,legacy,fallback,peak});
