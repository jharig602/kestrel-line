import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {roadFilm,serviceAge,trailerRear,trailerFront} from '../client/render/roadFilm.js';
import {vehicle} from '../client/render/crossingKit.js';
import {furniture} from '../client/render/specimen.js';

const semi={kind:'semi',x:112,y:70,w:10,h:3};
const b=new Builder();
b.box(0,1,0,1,.2,1,'white').finish(0,42);
const start=b.p.length;
for(const finish of [42,43,44,45]){
  const at=b.uv.length;
  b.box(0,.15,0,2,1,1.7,'white',0,0).finish(at,finish);
}
const orig=structuredClone(b);
const run=f=>{
  b.c=orig.c.slice();
  roadFilm(b,start,f);
  for(const key of ['n','p','i','uv'])assert.deepEqual(b[key],orig[key]);
  for(let i=0;i<b.p.length;i+=3){
    const paint=i>=start&&Math.floor((b.uv[2*i/3]+.25)/4)===42;
    if(!paint)assert.deepEqual(b.c.slice(i,i+3),orig.c.slice(i,i+3));
  }
  return b.c;
};
const car={...semi,kind:'sedan',w:4,h:2};
const first=run(car);
assert.notDeepEqual(first,orig.c);
assert.deepEqual(first,run(car));
assert.notDeepEqual(first,run({...car,x:53,y:112}));
assert.deepEqual(orig.c,run({...car,kind:'wreck'}));
assert(serviceAge(car)>.6);
const shell=new Builder();
shell.profile=furniture.semi;
vehicle(shell,semi);
let samples=0;
const rows=new Map(),x0=semi.x+semi.w/2,z0=semi.y+semi.h/2;
for(let i=0;i<shell.p.length;i+=3){
  const x=shell.p[i]-x0,z=shell.p[i+2]-z0,y=shell.p[i+1];
  // Ignore the cab and cooler at the same height as the trailer roof.
  if(x>trailerFront+.001||![0,.79,1.08,1.233].includes(+Math.abs(z).toFixed(3)))continue;
  if(Math.floor((shell.uv[i*2/3]+.25)/4)!==42 || y<3.335 || y>3.351)continue;
  assert(shell.n[i+1]>.8);
  const k=x.toFixed(4);
  if(!rows.has(k))rows.set(k,new Map());
  rows.get(k).set(z.toFixed(3),shell.c[i+1]);
  samples++;
}
assert.equal(samples,175);
for(const row of rows.values()){
  assert(row.get('0.000')>row.get('1.233'),'gutter must be darker than crown');
}
const mid=u=>rows.get((trailerRear+(trailerFront-trailerRear)*u/8).toFixed(4)).get('0.000');
for(let j=1;j<=5;j++)assert(mid(j)<mid(j+.18),'rolled joint should gather dirt');
assert(mid(6.79)<mid(2.79),'evaporator should shade the roof');
assert(shell.c.every(v=>Number.isFinite(v)&&v>=0));
console.log('Paint only, stable per bay. Verified 175 roof samples, joints, gutters and cooler shade.');
