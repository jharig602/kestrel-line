import assert from 'node:assert/strict';
import {stops,spawn,walkable,moveCamp,onMat} from '../shared/camp.js';
import {routeTo,follow} from '../client/ui/campPath.js';
import {hello,ask,goodbye} from '../server/session.js';
import {useStore} from '../server/profiles.js';
import {S2C} from '../shared/net/protocol.js';
import {SQUAD} from '../shared/tuning.js';
import {STATIONS} from '../shared/data/traders.js';

for(const k of STATIONS)assert(stops[k.id],k.id);
let checks=0;
for(let seat=1;seat<=SQUAD.MOST;seat++){
  for(const [id,end] of Object.entries(stops)){
    const p=spawn(seat);assert(walkable(p.x,p.y));
    const path=routeTo(p,...end);
    for(const q of path){
      moveCamp(p,q.x-p.x,q.y-p.y);
      assert(Math.hypot(q.x-p.x,q.y-p.y)<.001,seat+' blocked walking to '+id);
    }
    assert(Math.hypot(p.x-end[0],p.y-end[1])<.1,id);
    assert.equal(onMat(p.x,p.y),id==='range');checks++;
  }
}
// Every walk, a frame at a time, at uneven frame lengths. One in five of these used to hang the page.
let walked=0;
for(const from of Object.values(stops))for(const [id,end] of Object.entries(stops)){
  const p={x:from[0],y:from[1]},route=routeTo(p,...end);let far=0;
  for(let i=0;route.length;i++){
    assert(i<2500,'still walking to '+id);
    const x=p.x,y=p.y,step=2.95*(1/60+(i*7%11-5)*.0004);
    assert(follow(p,route,step),'blocked on the way to '+id);
    far=Math.max(far,Math.hypot(p.x-x,p.y-y)-step);
  }
  assert(far<1e-9,'never faster than walking');
  assert(Math.hypot(p.x-end[0],p.y-end[1])<.1,id);walked++;
}
assert(walked>400);
const wall=spawn(1);moveCamp(wall,0,-17);
assert(wall.y>3.5,'briefing table stops a long frame');
assert(!onMat(-3.81,-9.86));
const files=new Map();
useStore({read:k=>files.get(k)??null,write:(k,v)=>files.set(k,v)});
function login(name){
  const c={id:name,guest:false,rtt:0,close(){},send(m){
    if(m.t===S2C.SQUAD)this.sq=m;
    if(m.t===S2C.ANSWER)this.answer=m;
  }};
  hello(c,{name});return c;
}
const request=(c,op,args={})=>{
  c.answer=null;ask(c,{op,i:1,...args});
  assert(c.answer&&!c.answer.err,c.answer?.err);return c.answer.data;
};
const a=login('Host'),b=login('Buddy'),other=login('Elsewhere');
request(a,'squad',{do:'make'});
const code=a.sq.code;
request(b,'squad',{do:'join',code});
request(other,'squad',{do:'make'});
const walk=(c,args)=>request(c,'campWalk',{code,...spawn(1),...args});
const seat=c=>c.sq.members.find(m=>m.you).seat;
const before=JSON.stringify(a.profile);
assert.deepEqual(walk(a),[]);
assert.deepEqual(walk(b,{...spawn(2),seat:seat(a)}),[[seat(a),0,5.25,-Math.PI/2]]);
assert.deepEqual(walk(a),[[seat(b),-1.3,5.25,-Math.PI/2]]);
assert.equal(walk(other),null);
for(const bad of [{x:NaN},{y:Infinity},{aim:'0'},{x:0,y:2.5},{x:90},{code:'wrong'}])assert.equal(walk(b,bad),null);
assert.equal(walk(b,{out:true}),null);
assert.deepEqual(walk(a),[]);
walk(b);
b.raid={};assert.deepEqual(walk(a),[]);assert.equal(walk(b),null);b.raid=null;
assert.deepEqual(walk(a),[]);
walk(b);goodbye(b);
assert.deepEqual(walk(a),[]);
assert.equal(JSON.stringify(a.profile),before);
console.log(checks+' station walks, real session exchange, exit, disconnect and squad isolation passed');
