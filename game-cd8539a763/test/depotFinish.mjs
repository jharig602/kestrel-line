import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder,THREE as T} from '../client/render/surface.js';
import {tramHall,tramLandmark,depotFloor} from '../client/render/tramDepot.js';
import {fallPool} from '../client/render/fallPool.js';
import {initPeople,makePerson} from '../client/render/people.js';

const m=loadMap('tram'),b=new Builder();
const before=m.floors.map(f=>f.walls.cells.slice()),boxes=[];
const issue=b.box.bind(b);
b.box=(...args)=>{boxes.push(args);return issue(...args);};
tramHall(b,m);
for(const k of m.marks)assert(tramLandmark(b,k));
for(const z of [1,2])depotFloor(b,m,z);
assert.equal(boxes.filter(([x,h,z,w])=>h===2.95&&w>70).length,3);
assert.equal(boxes.filter(([x,h,z,w])=>h===.033&&w===1.64).length,74);
for(const t of m.land.trams){
  // No low crosspieces across either pair of open doors.
  for (const dx of [5,17])for(const dz of [.5,t.h-.5]){
    const x=t.x+dx,z=t.y+dz;
    assert(!boxes.some(([a,y,c,w,h,d])=>y<1.7&&y+h>.16&&
      Math.abs(x-a)<w/2+.73&&Math.abs(z-c)<d/2+.08));
  }
  assert(!boxes.some(([a,y,c,w,h,d])=>w>4&&d>2&&y>.5&&
    Math.abs(t.x+t.w/2-a)<w/2&&Math.abs(t.y+t.h/2-c)<d/2));
}
assert([b.p,b.n,b.uv,b.c].every(arr=>arr.every(Number.isFinite)));
assert(b.i.length/3<100000);
for(const [i,f] of m.floors.entries())assert.deepEqual(f.walls.cells,before[i]);

initPeople([0]);
const scene=new T.Scene();
for(const side of [-1,1]){
  const p=makePerson(scene,[7,'player','carbine-line',null,'rig-canvas','bag-day',null,1,[],5],{me:true});
  const a=p.at={id:7,x:4,y:2,z:0,aim:.7,vx:0,vy:0,stance:0,alive:true,perception:2,
    fallPlan:{angle:0,shift:.06,side,compact:.1,slope:0}};
  p.fall=1;
  fallPool(p,8);
  assert(!p.pool,'a living casualty has no pool');
  a.alive=false;
  a.settled=false;
  p.update(a,1);
  fallPool(p,.2);
  const initial=p.pool.scale.x;
  assert.equal(p.pool.parent,p.root);
  fallPool(p,3);
  const middle=p.pool.scale.x;
  fallPool(p,4);
  const end=p.pool.scale.x;
  assert(initial<middle&&middle<end);
  fallPool(p,9);
  assert.equal(p.pool.scale.x,end);
  assert.equal(p.pool.userData.age,7);
  assert(p.pool.material.depthTest&&!p.pool.material.depthWrite);
  p.root.updateMatrixWorld(true);
  const tip=p.muzzle();
  assert(tip.y>0&&tip.y<.13,'gun on its side at floor level');
  const bones=p.mesh.skeleton.bones;
  const grip=bones[3].localToWorld(new T.Vector3(.33,-.055,.055));
  const wrist=bones[16].localToWorld(new T.Vector3(.33,.145,.055));
  assert(grip.distanceTo(wrist)>.085,'weapon leaves the firing hand');
  p.remove();
  assert(!scene.children.includes(p.root));
}
console.log('Open cars, inspection grates, traction wires, dead and downed cues passed.');
