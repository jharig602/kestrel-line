import assert from 'node:assert/strict';
import {loadMap,mapIds,standable} from '../shared/world/maps/index.js';
import {circleFits} from '../shared/sim/grid.js';
import {BODY} from '../shared/tuning.js';
import {refit} from '../client/render/specimen.js';
import {motorPool} from '../client/render/motorPool.js';
import {outerSkins} from '../client/render/expedition.js';
import {fleet,livery} from '../client/render/districtArt.js';
import {Builder} from '../client/render/surface.js';
import {rebuilds} from '../tools/artRebuilds.mjs';

const counts={car:0,truck:0,bus:0,wagon:0,snowcat:0};
const shapes=new Map();
for(const id of mapIds()){
  for(const {type,x,y,rx,ry} of loadMap(id).land.props){
    if(!fleet.includes(type))continue;
    counts[type]++;
    const name=id+'/'+type+' '+x+' '+y;
    assert.ok(rebuilds.has('landscape/'+type+'/motorpool'),name+' needs evidence');
    const paint=livery(type,x,y);
    let local;
    for(const turn of [ry>rx,ry<=rx]){
      const b=new Builder();
      b.profile=outerSkins[type];
      motorPool(b,(...args)=>b.box(...args),x+.5,y+.5,turn,type,paint);
      refit(b,0,b.profile);
      assert.ok(b.i.length>0&&b.i.length%3===0,name+' mesh');
      assert.ok(b.i.every(k=>Number.isInteger(k)&&k>=0&&k<b.p.length/3),name+' indices');
      assert.equal(b.n.length,b.p.length,name+' normals');
      assert.equal(b.c.length,b.p.length,name+' colour');
      assert.equal(b.uv.length*3,b.p.length*2,name+' finish');
      for(const a of [b.p,b.n,b.c,b.uv])assert.ok(a.every(Number.isFinite),name+' attribute');
      const pts=[];
      let low=Infinity;
      for(let i=0;i<b.p.length;i+=3){
        const u=b.p[i]-x-.5,v=b.p[i+2]-y-.5;
        const a=turn?v:u,d=turn?-u:v;
        assert.ok(Math.abs(a)<=Math.max(rx,ry)+.5001&&Math.abs(d)<=Math.min(rx,ry)+.5001,name+' footprint');
        low=Math.min(low,b.p[i+1]);
        pts.push(a,b.p[i+1],d);
      }
      assert.ok(Math.abs(low)<.001,name+' wheel or track contact '+low);
      if(!local){
        local=pts;
        const signature=JSON.stringify(pts.map(v=>Math.round(v*10000)));
        const other=shapes.get(signature);
        assert.ok(!other||other===type,name+' repeats '+other);
        shapes.set(signature,type);
      }else{
        assert.equal(pts.length,local.length,name);
        assert.ok(pts.every((v,i)=>Math.abs(v-local[i])<1e-8),name+' changes shape when rotated');
      }
    }
  }
}
assert.deepEqual(counts,{car:4,truck:5,bus:1,wagon:3,snowcat:2});
for(const type of fleet){
  const record=rebuilds.get('landscape/'+type+'/motorpool');
  const [,label,u,v]=record.camera.match(/^(.+) ([\d.]+) ([\d.]+) at 1x/);
  const m=loadMap(label==='Tunnel Complex'?'tunnels':label.toLowerCase());
  assert.ok(m.land.props.some(p=>p.type===type&&p.x+.5===+u&&Math.abs(p.y-v)<4),record.camera);
  for(const [x,y] of [[+u,+v],...type==='wagon'?[]:[[+u+2.6,+v-.14]]]){
    assert.ok(standable(m,x,y,0)&&circleFits(m.floors[0].walls,x,y,BODY.RADIUS),record.camera);
  }
}
console.log('Checked both orientations of 15 field vehicles and the captured player positions.');
