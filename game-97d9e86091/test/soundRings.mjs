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
  let projections=0, saves=0;
  // No arrow drawing methods. A return to wedges will fail this test.
  const g={
    beginPath(){},stroke(){},save(){saves++},restore(){saves--},
    arc(x,y,r){circles.push({x,y,r,a:this.globalAlpha})},
    ellipse(...args){nearby.push(args)},fillText(text){labels.push(text)}
  };
  const view={w,h,project(x,y){
    projections++;
    return [w/2+10*(x-me.x), h/2+10*(y-me.y)];
  }};
  sounds(g,{me,now,pred:{sounds:events},map:{basement:3},view},h < 500);
  assert.equal(saves,0);
  return {circles,nearby,labels,projections};
}

// Same sector despite different bearings, floors and distances, even with a wide view.
const east=render([shot(30,0)]);
assert.deepEqual(east,render([{...shot(140,-41),z:2}]));
assert.equal(east.projections,0);
assert.equal(east.circles.length,2);
assert.ok(east.circles[0].r>35 && east.circles[0].a>.7);
assert.ok(east.circles[0].x>640);
assert.equal(east.circles[0].y,360);
const close=render([{...shot(5,1),z:1},shot(2,1,0,NOISE.FOOTSTEP)]);
assert.equal(close.nearby.length,2);
assert.deepEqual(close.labels,['▲']);
assert.equal(close.circles.length,0);
assert.equal(render([shot(0,24)],844,390).circles.length,2);
assert.equal(render([shot(0,80,0,NOISE.FOOTSTEP),shot(4,0,0,NOISE.CRACK),
  shot(80,0,1),shot(80,0,-.1)]).circles.length,0);
const south=render([shot(0,100,.6)],844,390).circles[0];
assert.ok(south.y>195 && south.y+south.r<289);
const burst=render(Array.from({length:24},(_,i)=>shot(100,40+(i%2)*4,i/25)));
assert.equal(burst.circles.length,2);
assert.ok(burst.circles[0].r > east.circles[0].r);
assert.equal(burst.circles[0].a,east.circles[0].a);
const late=render([shot(100,0,.85)]).circles[0];
assert.ok(late.a>0 && late.a<.15);
for (const [w,h] of [[1280,720],[844,390],[568,320],[2560,1080],[390,844]]) {
  const events=Array.from({length:8},(_,i)=>shot(110*Math.cos(i*Math.PI/4),110*Math.sin(i*Math.PI/4),.5));
  const {circles}=render(events,w,h);
  assert.equal(circles.length,16);
  for (const [i,{x,y,r}] of circles.entries()) {
    assert.ok(x>r && x<w-r && y>r && y<h-r);
    const ev=events[Math.floor(i/2)];
    assert.ok((x-w/2)*(ev.x-me.x)+(y-h/2)*(ev.y-me.y)>0);
  }
}
console.log('Eight coarse gunfire directions, burst grouping, fade and nearby cues passed.');
