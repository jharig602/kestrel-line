import assert from 'node:assert/strict';
import { NOISE } from '../shared/sim/sound.js';
import { SOUND } from '../shared/tuning.js';
import { sounds } from '../client/ui/soundRings.js';

const now = 5000, life = SOUND.MARKER_LIFETIME * 1000;
const me = { x:120, y:80, z:0 };
const shot = (dx,dy,age=0,kind=NOISE.GUNSHOT)=>({
  kind, x:me.x+dx, y:me.y+dy, z:0, bornAt:now-age*life, strength:.1
});
function render(events,w=1280,h=720) {
  const circles=[], nearby=[], labels=[];
  let projections=[], saves=0;
  // No arrow drawing methods. A return to wedges will fail this test.
  const g={
    beginPath(){},stroke(){},save(){saves++},restore(){saves--},
    arc(x,y,r,from,to){circles.push({x,y,r,from,to,a:this.globalAlpha})},
    ellipse(...args){nearby.push(args)},fillText(text){labels.push(text)}
  };
  const view={w,h,project(x,y){
    projections.push([x,y]);
    return [w/2+10*(x-me.x), h/2+10*(y-me.y)];
  }};
  sounds(g,{me,now,pred:{sounds:events},map:{basement:3},view},h < 500);
  assert.equal(saves,0);
  return {circles,nearby,labels,projections};
}

// Same sector despite different bearings, floors and distances, even with a wide view.
const east=render([shot(30,0)]);
assert.deepEqual(east,render([{...shot(140,-41),z:2}]));
assert.deepEqual(east.projections,[[me.x,me.y]],'never project a distant shooter');
assert.equal(east.circles.length,1);
const arc=east.circles[0];
assert.ok(arc.r>180 && arc.a>.7);
assert.equal(arc.x,640);
assert.equal(arc.y,360);
assert.equal(arc.from,-Math.PI/3);
assert.equal(arc.to,Math.PI/3);
const close=render([{...shot(5,1),z:1},shot(2,1,0,NOISE.FOOTSTEP)]);
assert.equal(close.nearby.length,1);
assert.deepEqual(close.labels,['▲']);
assert.equal(close.circles.length,1);
assert.equal(close.circles[0].to,2*Math.PI);
assert.equal(close.circles[0].x,690);
assert.equal(close.circles[0].y,370);
const outside=render([shot(0,24)],844,390).circles[0];
assert.equal(outside.to,2*Math.PI);
assert.ok(outside.y>195 && outside.y+outside.r<=390);
assert.equal(render([shot(29.99,0)]).circles[0].to,2*Math.PI);
assert.equal(render([shot(0,80,0,NOISE.FOOTSTEP),shot(4,0,0,NOISE.CRACK),
  shot(80,0,1),shot(80,0,-.1)]).circles.length,0);
const south=render([shot(0,100,.6)],844,390).circles[0];
assert.ok(south.y+south.r<289);
const burst=render(Array.from({length:24},(_,i)=>shot(100,40+(i%2)*4,i/25)));
assert.equal(burst.circles.length,1);
assert.ok(burst.circles[0].r > arc.r);
assert.equal(burst.circles[0].a,arc.a);
const late=render([shot(100,0,.85)]).circles[0];
assert.ok(late.a>0 && late.a<.15);
for (const [w,h] of [[1280,720],[844,390],[568,320],[2560,1080],[390,844]]) {
  const events=Array.from({length:8},(_,i)=>shot(110*Math.cos(i*Math.PI/4),110*Math.sin(i*Math.PI/4),.5));
  const {circles}=render(events,w,h);
  assert.equal(circles.length,8);
  for (const [i,{x,y,r,from,to}] of circles.entries()) {
    assert.ok(x>r && x<w-r && y>r && y<h-r);
    assert.ok(Math.abs(to-from-2*Math.PI/3)<1e-6);
    assert.ok(Math.abs((from+to)/2-i*Math.PI/4)<1e-6);
  }
}
console.log('Eight coarse 120-degree arcs, burst grouping, fade, close circles and non-gunfire cues passed.');
