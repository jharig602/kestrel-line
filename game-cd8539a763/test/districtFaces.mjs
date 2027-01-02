import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {districtFace} from '../client/render/districtFaces.js';
import {BOSSES} from '../shared/data/threat.js';

const shown=new Set(['concierge','reed','forester','flint','registrar','provost','motorman','floorwalker']);
const signatures=new Set();
for(const leader of new Set([...Object.keys(BOSSES),...shown,'guard','contractor','scav'])){
  const geometry=new Builder(),bones=[];
  geometry.hang=joint=>bones.push(joint);
  const profile={leader,skin:'#c79a7a'};
  for(const slot of ['ear','mask','eye','helm']){
    assert.equal(districtFace(geometry,{...profile,[slot]:true}),false);
    assert.equal(geometry.p.length,0);
  }
  assert.equal(districtFace(geometry,profile),shown.has(leader));
  if(!shown.has(leader)){assert.equal(geometry.p.length,0);continue;}
  const {p,n,c,i,uv}=geometry;
  const count=p.length/3;
  assert(count>2000&&count<5800,leader+' face budget');
  assert(i.length%3===0&&i.every(j=>j>=0&&j<count));
  assert([n,c,p,uv].every(a=>a.every(Number.isFinite)));
  assert(n.length===p.length&&p.length===c.length&&uv.length===2*count&&bones.length===count);
  assert(c.every(x=>x>=0&&x<=1.001));
  let glints=0;
  for(let j=0;j<count;j++){
    const h=j*3,[neck,head,gain]=bones[j];
    assert.equal(neck,1);assert.equal(head,2);
    assert(gain>=0&&gain<=1&&(!(p[h+1]>1.46)||gain===1));
    assert(Math.abs(Math.hypot(n[h],n[h+1],n[h+2])-1)<.00001);
    assert(Math.abs(p[h])<=.15&&p[h+1]>1.39&&p[h+1]<1.70&&Math.abs(p[h+2])<=.101);
    if(uv[j*2]===3){
      glints++;assert(p[h+1]>1.56&&p[h+1]<1.58&&Math.abs(p[h+2])<.04);
    }
  }
  assert(glints>=20);
  for(let k=0;k<i.length;k+=3){
    const a=i[k]*3,b=i[k+1]*3,d=i[k+2]*3;
    const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
    const u=p[d]-p[a],v=p[d+1]-p[a+1],w=p[d+2]-p[a+2];
    assert(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>1e-11,leader+' zero-area triangle '+k);
  }
  signatures.add(p.slice(0,4500).map(q=>Math.round(1000*q)).join(' '));
  console.log(leader,count,'vertices',i.length/3,'triangles');
}
assert.equal(signatures.size,shown.size);
console.log(shown.size+' distinct faces verified with rig, triangle, normal, cornea and exclusion checks.');
