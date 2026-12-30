// All ordinary styles must remain in the original seven random pools.
// Only a placed arms record can select these models.
import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {ARMS} from '../shared/world/armsBoxes.js';
import {containerStyles,styles} from '../client/render/containerStyles.js';
import {container} from '../client/render/containers.js';
import {containerSkins,refit} from '../client/render/specimen.js';
import {Builder} from '../client/render/surface.js';

const variants={safe:['gunSafe',1.62,'safe'],pistol:['pistolCase',.33,'case']};
const catalogue=Object.values(styles).flat().map(s=>s.model);
for(const [model] of Object.values(variants))assert(!catalogue.includes(model));
function render(c,angle,model){
  const b=new Builder();
  b.box(0,0,0,.3,.25,.44,'#fff');
  const first=b.p.length,original=b.p.slice();
  b.profile=containerSkins[model];assert.ok(b.profile,model);
  container(b,c,angle,model);refit(b,first,b.profile);
  assert.deepEqual(b.p.slice(0,first),original);
  assert(b.i.every(i=>Number.isInteger(i)&&i>=0&&i<b.p.length/3));
  for(const a of [b.p,b.n,b.c,b.uv])assert(a.every(Number.isFinite));
  return b.p.slice(first);
}
for(const [type,[model,h,old]] of Object.entries(variants)){
  for(let k=0;k<4;k++){
    const c={x:.5,y:.5,arms:type,kind:'crate'},angle=k*Math.PI/2;
    const points=render(c,angle,model);
    assert.notDeepEqual(points,render(c,angle,old));
    let low=Infinity,top=0;
    for(let j=0;j<points.length;j+=3){
      const x=points[j],y=points[j+1],z=points[j+2];
      assert(x>=0&&x<=1&&z>=0&&z<=1,model+' tile overhang');
      low=Math.min(low,y);top=Math.max(top,y);
    }
    assert(Math.abs(low)<1e-5 && Math.abs(top-h)<1e-5,model+' '+[low,top]);
  }
}
let ordinary=0;
const count={safe:0,pistol:0};
for(const id of mapIds()){
  const map=loadMap(id),before=JSON.stringify(map.containers);
  const layout=containerStyles(map);
  assert.equal(layout,containerStyles(map));
  const normal=containerStyles({...map,containers:map.containers.filter(c=>!c.arms)});
  for(const c of map.containers){
    const style=layout.get(c.id);
    if(!c.arms){
      assert.equal(style,normal.get(c.id));
      if(!c.host){assert(styles[c.kind].includes(style));ordinary++;}
      continue;
    }
    const [model,height]=variants[c.arms];
    assert.deepEqual(style,{model,height,name:ARMS[c.arms].name});
    assert.equal(c.name,style.name);
    for(const field of ['gw','gh','time'])assert.equal(c[field],ARMS[c.arms][field]);
    count[c.arms]++;
  }
  assert.equal(JSON.stringify(map.containers),before);
}
assert(count.safe&&count.pistol&&ordinary);
console.log('Arms placements',count,'ordinary boxes',ordinary,'maps',mapIds().length);
