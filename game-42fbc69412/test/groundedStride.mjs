import assert from 'node:assert/strict';
import { THREE } from '../client/render/surface.js';
import { initPeople, makePerson } from '../client/render/people.js';
import { STANCE } from '../shared/sim/actor.js';

initPeople([0]);
const who = makePerson(new THREE.Scene(), [0,'player','carbine-line',null,null,null,null,1,[],3], { me:true });
const point = new THREE.Vector3(), feet = [6,9].map(i=>who.mesh.skeleton.bones[i]);
const a={x:0,y:0,z:0,aim:0,vx:0,vy:0,stance:STANCE.STAND,alive:true,perception:2};
const pose=dt=>who.update(a,dt,{ads:true});
for(const [speed,heading,stance] of [[1.4,0,2],[2.6,0,2],[3.9,.45,2],[5.2,0,2],[1.3,0,1],[2.6,Math.PI,2],[2.6,Math.PI/2,2]]) {
  a.vx=speed*Math.cos(heading);a.vy=speed*Math.sin(heading);a.stance=stance;
  const dt=1/120;
  const run=Math.min(1,Math.max(0,(speed-2.6)/2.4)), limit=1.12-run*.42;
  let peak=0, min=1, max=0, samples=0;
  const anchor=[null,null];
  for(let j=0;j<480;j++){
    a.x+=a.vx*dt; a.y+=a.vy*dt; pose(dt);
    if(j<150)continue;
    who.root.updateMatrixWorld(true);
    const gun=who.mesh.skeleton.bones[3];
    point.set(1,0,0).transformDirection(gun.matrixWorld);
    assert(Math.abs(point.z)<.03 && point.x>.99,'aim leaves the target');
    for(const [k,foot] of feet.entries()){
      const side=k?-1:1;
      const angle=Math.atan2(side*Math.cos(who.walk),side*Math.sin(who.walk));
      const x=angle<0?.172:-.078;
      point.set(x,-.055,0).applyMatrix4(foot.matrixWorld);
      if(Math.abs(angle)>limit){anchor[k]=null;continue;}
      min=Math.min(min,point.y);max=Math.max(max,point.y);
      if(!anchor[k]||anchor[k].x!==x)anchor[k]={x,p:point.clone()};
      else{
        const p=anchor[k].p;
        peak=Math.max(peak,Math.hypot(p.x-point.x,p.z-point.z));samples++;
      }
    }
  }
  console.log(speed,heading,stance,'peak slip and contact height (mm)',[peak,min,max].map(x=>Math.round(x*1000)),samples);
  assert(samples>70);
  assert(peak<.001, 'more than 1 mm of horizontal skid during steady support');
  assert(min>-.001 && max<.005, 'contact leaves the floor');
}
// Stale velocity on a stationary actor, teleports and floor discontinuities
// must not create steps. A slow crawl still counts real displacement.
const phase=who.walk;
for(let i=0;i<60;i++)pose(.016);
a.x+=6;pose(.016);a.z=1;a.y+=.04;pose(.016);
assert.equal(who.walk,phase);
a.stance=STANCE.PRONE;pose(.016);
for(let i=0;i<17;i++){a.x+=.01;pose(.02);}
assert(Math.abs(who.crawl.phase-.5)<1e-8);
