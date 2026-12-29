// A parking bay is a gameplay constraint. Verify each reviewed body in
// both axes and directions, even if the current maps use only one of them.
import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {coachwork,bodyStyle} from '../client/render/coachwork.js';
import {furniture,refit} from '../client/render/specimen.js';
import {trafficPlan} from '../client/render/trafficPlan.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {rebuilds} from '../tools/artRebuilds.mjs';

const fixtures=new Map(),profiles=new Map();
for(const id of mapIds()){
  for(const f of trafficPlan(loadMap(id)).values()){
    if(!['sedan','saloon','pickup'].includes(f.kind))continue;
    const key='fixture/'+f.kind+'/coachwork/'+bodyStyle(f).name.toLowerCase().replaceAll(' ','-');
    if(!fixtures.has(key))fixtures.set(key,f);
  }
}
for(const [key,f] of fixtures){
  assert.ok(rebuilds.has(key),'Missing inspection record for '+key);
  let reference;
  const length=Math.max(f.w,f.h);
  for(const [w,h] of [[length,2],[2,length]])for(const rev of [false,true]){
    const b=new Builder();b.profile=furniture[f.kind];
    coachwork(b,{...f,w,h,rev});refit(b,0,b.profile);
    const pts=[],finishes=new Set();
    let bottom=Infinity;
    for(let i=0;i<b.p.length;i+=3){
      const x=b.p[i]-f.x-w/2,y=b.p[i+1],z=b.p[i+2]-f.y-h/2;
      assert.ok(Math.abs(x)<=w/2+.0001&&Math.abs(z)<=h/2+.0001,key+' outside bay');
      bottom=Math.min(bottom,y);
      const dir=rev?-1:1;
      pts.push(dir*(w>h?x:-z),y,dir*(w>h?z:x));
      finishes.add(Math.floor((b.uv[2*i/3]+.25)/4));
    }
    assert.ok(Math.abs(bottom)<.001,key+' wheel contact');
    for(const mat of [42,43,44,45])assert.ok(finishes.has(mat),key+' material '+mat);
    for(const a of [b.n,b.c,b.uv])assert.ok(a.every(Number.isFinite),key+' invalid attribute');
    const profile=JSON.stringify(pts.map(v=>Math.round(v*10000)));
    if(reference===undefined){
      assert.ok(!profiles.has(profile),key+' repeats '+profiles.get(profile));
      profiles.set(profile,key);
      reference=pts;
    }else {
      assert.equal(pts.length,reference.length);
      assert.ok(pts.every((v,i)=>Math.abs(v-reference[i])<1e-8),key+' shape changed on rotation');
    }
  }
}
for(const key of rebuilds.keys())if(/^fixture\/(sedan|saloon|pickup)\/coachwork\//.test(key))assert.ok(fixtures.has(key),key);
console.log('Checked',fixtures.size,'distinct bodies in all four parking orientations.');
