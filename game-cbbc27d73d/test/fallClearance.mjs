import assert from 'node:assert/strict';
import {planFall} from '../shared/world/fallClearance.js';
import {MAT} from '../shared/sim/materials.js';
import {DECK} from '../shared/sim/deck.js';
import {STANCE} from '../shared/sim/actor.js';
import {flights,RISE,RUN} from '../shared/world/flights.js';
import {panel} from '../shared/world/wallProfiles.js';
import {setControl} from '../shared/world/controls.js';

const w=14,h=14,at=(x,y)=>y*w+x;
const floor=()=>({w,h,deck:new Uint8Array(w*h).fill(DECK.SOLID),
  walls:{w,h,cells:new Uint8Array(w*h),parts:[]}});
const cue=Object.freeze({aim:0,dir:-Math.PI/2,seed:25,vx:0,vy:0,stance:STANCE.STAND});
const anchor=Object.freeze({id:8,x:6.5,y:6.5,z:0});
const map={w,h,floors:[floor()]};
const open=planFall(map,anchor,cue);
assert.deepEqual(planFall(map,anchor,cue),open);
assert.equal(open.constrained,false);
assert.equal(open.lateral,0);
assert(Math.abs(Math.cos(open.angle))<.31&&open.side===1);
assert(planFall(map,anchor,{...cue,dir:Math.PI/2}).side===-1);
assert(Math.cos(planFall(map,anchor,{...cue,dir:0}).angle)<0);
assert(Math.cos(planFall(map,anchor,{...cue,dir:Math.PI}).angle)>0);
const run=planFall(map,anchor,{...cue,vx:5});
assert(run.shift>open.shift&&Math.cos(run.angle)>.85);
const prone={...cue,stance:STANCE.PRONE,dir:null};
assert.equal(planFall(map,anchor,prone).angle,0);
assert.equal(planFall(map,anchor,prone).shift,0);
assert(planFall(map,anchor,{...cue,stance:STANCE.CROUCH}).compact>open.compact);

// Sample the entire core including the extremities, independent of the
// planner's separating axis calculations.
function check(a,p,clear){
  assert([p.angle,p.compact,p.shift,p.slope,p.lateral].every(Number.isFinite));
  assert(Math.abs(p.side)===1&&p.compact>=0&&p.compact<=1&&p.shift>=-.4&&p.shift<=.5);
  assert(Math.abs(p.lateral)<=.24);
  const c=Math.cos(p.angle),s=Math.sin(p.angle);
  for(let t=0;t<=36;t++)for(const side of [-.23,0,.23]){
    const offset=p.shift+(-1.1+.4*p.compact)*(1-t/36)+(1.02-.09*p.compact)*t/36;
    assert(clear(a.x+offset*c-(side+p.lateral)*s,a.y+offset*s+(side+p.lateral)*c),JSON.stringify(p));
  }
}
for(const obstacle of [MAT.CONCRETE,MAT.GLASS,MAT.TALL,MAT.LOW,MAT.VOID]){
  const f=floor(),m={w,h,floors:[f]};
  for(let i=0;i<14;i++){
    if(obstacle===MAT.VOID)f.deck[at(5,i)]=f.deck[at(i,5)]=DECK.NONE;
    else f.walls.cells[at(5,i)]=f.walls.cells[at(i,5)]=obstacle;
  }
  const corner={...anchor,x:6.351,y:6.351},before=structuredClone(f);
  for(let seed=0;seed<9;seed++){
    const plan=planFall(m,corner,{...cue,seed,aim:seed});
    check(corner,plan,(x,y)=>x>=6&&y>=6);
  }
  assert.deepEqual(f,before);
}

// The 1 m aisle needs room for a folded knee on one side of the torso
// and a pack on the other. Include a prone actor aiming across the aisle.
for(const end of [false,true]){
  const f=floor(),m={w,h,floors:[f]};
  for(let j=0;j<h;j++)f.walls.cells[at(5,j)]=f.walls.cells[at(7,j)]=MAT.TALL;
  if(end)f.walls.cells[at(6,5)]=MAT.BRICK;
  for(const x of [6.36,6.5,6.64])for(const stance of [0,1,2]){
    const a={...anchor,x},p=planFall(m,a,{...cue,stance});
    assert(p.constrained&&Math.abs(Math.cos(p.angle))<1e-5);
    const centre=x-Math.sin(p.angle)*p.lateral;
    assert(centre>=6.39&&centre<=6.61);
    check(a,p,(x,y)=>x>=6&&x<=7&&(!end||y>=6));
  }
}

// A closing shutter occupies a thin slice of its cell. The live plan
// must change while the static survey and plans on other floors do not.
const baseMap={w,h,floors:[floor(),floor()]};
const raid={...baseMap,baseMap,floors:baseMap.floors.map(f=>({...f,walls:{...f.walls}})),revision:0,changed:new Set()};
const door={kind:'door',id:'door-1',gap:[at(7,6)],depth:.20,z:0,horizontal:false};
const near={...anchor,x:6.99};
assert.deepEqual(planFall(raid,near,prone),planFall(map,anchor,prone));
setControl(raid,door,true);
check(near,planFall(raid,near,prone),x=>x<=7.4);
assert.equal(planFall(raid,{...near,z:1},prone).angle,0);
assert.equal(baseMap.floors[0].walls.cells[at(7,6)],MAT.OPEN);
setControl(raid,door,false);
assert.equal(planFall(raid,near,prone).angle,0);
const skin=raid.floors[0].walls;
skin.cells[at(7,6)]=MAT.SHEET;skin.parts[at(7,6)]=[panel(7,6,false,.2)];
assert.equal(planFall(raid,{...near,x:6.05},prone).angle,0,'use the panel, not the entire survey cell');

// A diagonal row of Crossing trees was a grazing contact at exactly
// trunk radius plus body radius. Preserve clearance after rounding.
const grove=floor(),trees=[[7,4],[6,5],[5,6],[4,7],[7,8]];
grove.walls.trunkRadius=.19;
for(const [x,y] of trees)grove.walls.cells[at(x,y)]=MAT.TREE;
const roll=planFall({w,h,floors:[grove]},anchor,{...prone,aim:-1.25722564,seed:138});
check(anchor,roll,(x,y)=>trees.every(([u,v])=>Math.hypot(u+.5-x,v+.5-y)>.19));
const heights=new Float32Array((w+1)*(h+1));
for(let i=0;i<heights.length;i++)heights[i]=(i%(w+1))*.08;
const hill={w,h,floors:[floor()],land:{heights}};
assert(Math.abs(Math.tan(planFall(hill,anchor,prone).slope)-.08)<1e-6);

// Both sides of the same flight share a direction and slope. An actor
// still on the landing never hangs over the slot.
const stairs={w,h,land:{entries:[]},floors:[floor(),floor()]};
stairs.floors[0].deck[at(6,6)]=DECK.STAIR_UP;
stairs.floors[1].deck[at(6,6)]=DECK.STAIR_DOWN;
const flight=flights(stairs).list[0];
for(const z of [0,1]){
  const p=planFall(stairs,{...anchor,z},cue);
  assert(Math.abs(Math.tan(p.slope)-RISE/RUN)<1e-6);
  assert(Math.cos(p.angle)*flight.dx+Math.sin(p.angle)*flight.dy>.99);
  const a={...anchor,z,x:flight.x-2*flight.dx,y:flight.y-2*flight.dy};
  check(a,planFall(stairs,a,prone),(x,y)=>!flights(stairs).cells[z].has(at(Math.floor(x),Math.floor(y))));
}
const trapped=floor();trapped.walls.cells.fill(MAT.BRICK);trapped.walls.cells[at(6,6)]=MAT.OPEN;
const tight={w,h,floors:[trapped]};
assert.equal(planFall(tight,anchor,cue).compact,1);
console.log('Fall clearance passed for corners, low and tall furniture, bare edges, working doors, cramped cells and paired stairs.');
