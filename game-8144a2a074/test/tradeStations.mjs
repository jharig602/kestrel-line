import {hasRoomDetails} from '../shared/world/maps/roomPlans.js';
import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder} from '../client/render/surface.js';
import {tradeStation} from '../client/render/tradeStations.js';
import {fitting} from '../client/render/fittings.js';
import {fixtureRole} from '../client/render/fixtureRoles.js';
import {refit,furniture} from '../client/render/specimen.js';

const expected={
  'Broadcast mixer':[28,47456,69168,[45,37]],
  'Monitoring console':[32,54936,80688,[43,45]],
  'On-air studio console':[33,55988,81648,[4,40,45]],
  'Mill records desk':[29,41656,50352,[37,40,44]],
  'Wheel furnace':[29,67252,94008,[42,44,45]]
};
// Track both the original slots and their hand-fitted replacements.
const refits={
 'Broadcast mixer':['relay','broadcast',21],
 'Monitoring console':['relay','broadcast-level-3',24],
 'On-air studio console':['relay','broadcast-level-4',24],
 'Mill records desk':['mill','mill-level-4',21],
 'Wheel furnace':['freight','foundry',21]
};
const counts=new Map();
for(const id of ['freight','mill','relay']){
  const map=loadMap(id),order=new Map();
  for(const f of map.fittings){
    const slot=f.z+'/'+f.venue,index=order.get(slot)||0;
    order.set(slot,index+1);
    const name=fixtureRole(id,f);
    if(!expected[name])continue;
    if(name==='Wheel furnace'){
      const narrow=new Builder();
      assert.equal(tradeStation(narrow,{...f,w:5,h:1},id,index),false);
      assert.equal(narrow.p.length,0);
    }
    const b=new Builder();
    b.profile=furniture[f.kind];
    fitting(b,Object.freeze({...f}),id,index);
    refit(b,0,b.profile);
    const totals=counts.get(name)||[0,0,0];
    totals[0]++;
    totals[1]+=b.i.length/3;
    totals[2]+=b.p.length/3;
    counts.set(name,totals);
    for(const a of [b.c,b.n,b.p,b.uv])assert.ok(a.every(Number.isFinite));
    assert.ok(b.i.every(i=>i>=0&&i<b.p.length/3));
    const tags=new Set();
    let high=0,foot=Infinity;
    for(let j=0;j<b.p.length;j+=3){
      const x=b.p[j]-f.x,z=b.p[j+2]-f.y,y=b.p[j+1];
      assert.ok(x>=0&&x<=f.w&&z>=0&&z<=f.h&&y>=0,name+' footprint');
      tags.add(Math.floor((b.uv[j/3*2]+.25)/4));
      foot=Math.min(foot,y);high=Math.max(high,y);
    }
    assert.ok(foot===0&&high>1&&high<1.8,name+' height');
    for(const tag of expected[name][3])assert.ok(tags.has(tag),name+' finish '+tag);
  }
}
for(const [name,[n,faces,vertices]] of Object.entries(expected)){
  const [count,tri,verts]=counts.get(name);
  const [id,room,total]=refits[name];
  const replacements=loadMap(id).fittings.filter(f=>f.venue===room&&f.standalone===false&&f.model);
  assert.equal(replacements.length,hasRoomDetails(id)?total:0,room);
  assert.equal(count+replacements.length,n,name);
  assert.ok(tri<=faces&&verts<=vertices,name+' budget');
  console.log(name,count,'placements',tri,'triangles',verts,'vertices');
}
