import assert from 'node:assert/strict';
import {equipment} from '../client/render/outdoors.js';
import {furniture,refit} from '../client/render/specimen.js';
import {Builder} from '../client/render/surface.js';

const props={
  deadfall:[5,2636,4338,[56,57]],battery:[3,4380,6482,[42,44,45]],
  snowdrift:[4,1480,943,[58]],spools:[3,1344,2112,[5,6,7]]
};
for(const [kind,[length,faces,vertices,tags]] of Object.entries(props)){
  let max=0;
  for(let i=0;i<16;i++){
    const turn=!!(i&1),rev=!!(i&2);
    const f=Object.freeze({kind,turn,rev,x:7*i+1,y:3*i+9,w:turn?2:length,h:turn?length:2});
    const b=new Builder();
    b.profile=furniture[kind];
    equipment(b,f);
    refit(b,0,b.profile);
    max=Math.max(max,b.i.length/3);
    assert.ok(b.i.length/3<=faces&&b.p.length/3<=vertices,kind+' budget');
    for(const a of [b.c,b.uv,b.p,b.n])assert.ok(a.every(Number.isFinite),kind);
    const finishes=new Set();
    let floor=Infinity,high=0;
    for(let j=0;j<b.p.length;j+=3){
      const x=b.p[j],y=b.p[j+1],z=b.p[j+2];
      assert.ok(x>=f.x&&x<=f.x+f.w&&z>=f.y&&z<=f.y+f.h&&y>=0,kind+' placement');
      const uv=j/3*2;
      finishes.add(Math.floor((b.uv[uv]+.25)/4));
      if(kind==='snowdrift')assert.ok(Math.abs(b.uv[uv+1]-y)<1e-6,'thaw depth');
      floor=Math.min(floor,y);
      high=Math.max(high,y);
    }
    assert.ok(floor<.001&&high>.45&&high<1.55,kind+' contact and height');
    for(const tag of tags)assert.ok(finishes.has(tag),kind+' missing finish '+tag);
  }
  console.log(kind,max,'peak triangles, 16 placements');
}
