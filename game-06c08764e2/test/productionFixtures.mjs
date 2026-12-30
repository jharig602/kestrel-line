import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {fitting} from '../client/render/fittings.js';
import {tradeStation} from '../client/render/tradeStations.js';
import {cargo} from '../client/render/railPort.js';
import {industrial} from '../client/render/construction.js';
import {refit,furniture} from '../client/render/specimen.js';
import {loadMap} from '../shared/world/maps/index.js';
import * as classic from '../shared/world/maps/classic.js';

function check(b,f,finishes){
  refit(b,0,b.profile);
  assert.ok(b.i.every(i=>Number.isInteger(i)&&i>=0&&i<b.p.length/3));
  for(const a of [b.p,b.c,b.n,b.uv])assert.ok(a.every(Number.isFinite));
  let max=0,min=Infinity;
  const tags=new Set();
  for(let i=0;i<b.p.length;i+=3){
    const x=b.p[i]-f.x,z=b.p[i+2]-f.y,y=b.p[i+1];
    assert.ok(x>=0&&x<=f.w&&z>=0&&z<=f.h&&y>=0,f.kind+' crossed footprint');
    assert.ok(Math.abs(Math.hypot(b.n[i],b.n[i+1],b.n[i+2])-1)<.001);
    tags.add(Math.floor((b.uv[i/3*2]+.25)/4));
    min=Math.min(min,y);max=Math.max(max,y);
  }
  assert.equal(min,0);
  for(const tag of finishes)assert.ok(tags.has(tag),f.kind+' missing finish '+tag);
  return max;
}

let rigs=0,racks=0,stacks=0,units=0,legacy=0;
const totals={machine:0,rack:0,iso:0};
for(const [id,map,old] of [
  ['freight',loadMap('freight'),false],['mill',loadMap('mill'),false],
  ...classic.mapIds().filter(id=>id==='freight'||id==='mill').map(id=>[id,classic.loadMap(id),true])
]){
  const order=new Map();
  for(const f of map.fittings){
    const key=f.z+'/'+f.venue,index=order.get(key)||0;
    order.set(key,index+1);
    const rig=id==='freight'&&f.venue==='depot'&&f.kind==='machine';
    const rack=id==='mill'&&f.venue==='mill-level-3'&&f.kind==='rack';
    if(!rig&&!rack&&f.kind!=='iso')continue;
    const b=new Builder();
    b.profile=furniture[f.kind];
    const slot=Object.freeze({...f});
    if(f.kind==='iso'){
      cargo(b,slot);
      stacks++;units+=f.stack;
      assert.ok(b.i.length/3<=2884*f.stack&&b.p.length/3<=1608*f.stack);
      const height=Math.max(...b.p.filter((_,i)=>i%3===1));
      assert.ok(Math.abs(height-(2.62*f.stack+.055))<1e-5);
      industrial(b,0,f.kind);
      check(b,f,[5,42,44,45]);
    }else{
      if(old)legacy++;else if(rig)rigs++;else racks++;
      const narrow=new Builder();
      assert.equal(tradeStation(narrow,{...f,w:2,h:1},id,index),false);
      assert.equal(narrow.p.length,0);
      fitting(b,slot,id,index);
      assert.ok(b.i.length/3<=(rig?3579:2802)&&b.p.length/3<=(rig?4948:2236));
      const height=check(b,f,rig?[5,42,44]:[4,40,42]);
      assert.ok(height>1.55&&height<1.82);
    }
    totals[f.kind]+=b.i.length/3;
  }
}
assert.deepEqual({rigs,racks,units,stacks,legacy},{rigs:23,racks:22,units:33,stacks:20,legacy:4});
console.log({rigs,racks,units,stacks,legacy,totals});
