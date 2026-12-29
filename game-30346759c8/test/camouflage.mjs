import assert from 'node:assert/strict';
import { makeBot, driveBot } from '../server/ai/brain.js';
import { recognitionRate } from '../server/ai/camouflage.js';
import { outfitOf,baseCloth } from '../shared/data/fabric.js';
import { makeActor, STANCE, TEAM } from '../shared/sim/actor.js';
import { makeHealth } from '../shared/sim/health.js';
import { makeGrid } from '../shared/sim/grid.js';
import { makeItem } from '../shared/items/registry.js';
import { makeRng } from '../shared/core/rng.js';
import { SEEN,visibilityOf } from '../shared/sim/vision.js';
import { MAT } from '../shared/sim/materials.js';
import { DYES } from '../shared/data/clothing.js';

const w=32,h=22;
const ground=id=>({id,light:'day',floors:[{w,h,walls:makeGrid(w,h),surface:new Uint8Array(w*h)}]});
const woods=ground('blackpine'),alpine=ground('resort');
const suit=id=>Array(2).fill(DYES.find(d=>d.id==='dye-'+id).colour);
const a={z:0,x:8,y:8,wear:suit('moss'),stance:STANCE.CROUCH};
const rate=(map=woods,change={},distance=16,speed=0)=>recognitionRate(map,{...a,...change},distance,speed);
assert(rate()<rate(alpine));
assert(rate(alpine,{wear:suit('snow')})<rate(woods,{wear:suit('snow')}));
assert(rate(woods,{stance:STANCE.PRONE})<rate() && rate()<rate(woods,{stance:STANCE.STAND}));
assert(rate(woods,{wear:[a.wear[0],suit('snow')[0]]})>rate());
for(const id of ['checkpoint','blackpine','mill','freight','quarry','relay','resort','tunnels']){
  const map=ground(id);
  for(let tile=0;tile<6;tile++){
    map.floors[0].surface.fill(tile);
    for(const d of DYES)if(d.colour){
      const f=rate(map,{wear:suit(d.id.slice(4)),stance:STANCE.PRONE});
      assert(f>=.72 && f<=1);
    }
  }
}
for(const change of [{weapon:{sinceShot:.6}},{sprinting:true},{stanceT:.6}]) assert.equal(rate(woods,change),1);
assert.equal(rate(woods,{},4),1);
assert.equal(rate(woods,{},16,1),1);
for(const kind of ['scav','contractor','guard'])for(let face=0;face<64;face++){
  const bot={...a,wear:null,kind,face};
  const colours=outfitOf(bot);
  assert.deepEqual(colours,baseCloth(kind,null,makeRng(face)));
  assert.equal(rate(woods,bot),rate(woods,{wear:colours}));
  if(kind!=='guard')assert.deepEqual(outfitOf({...bot,kind:'player',team:kind==='scav'?TEAM.SCAVENGER:TEAM.CONTRACTOR}),colours);
}

// Compare the same sentry and target. Only the jacket and trousers vary.
function observe(dye,wall=false,shoot=false){
  const rng=makeRng(11),map=ground('blackpine');
  const guard=makeActor({id:1,kind:'scav',x:5,y:10.5,weapon:makeItem('carbine-marker'),health:makeHealth()});
  const other=makeActor({id:2,x:20,y:10.5,weapon:makeItem('carbine-line'),health:makeHealth()});
  Object.assign(other,{wear:suit(dye),stance:STANCE.CROUCH,stanceTo:STANCE.CROUCH});
  if(wall) map.floors[0].walls.cells[10*w+12]=MAT.CONCRETE;
  if(shoot)other.weapon.sinceShot=0;
  const bot=makeBot(guard,{kind:'scav',rng});
  Object.assign(bot,{phase:0,state:'listen',until:99,glanceAt:99});
  const world={tick:300,actors:new Map([[1,guard],[2,other]]),sounds:[]};
  const raid={rng,world,map,bots:[bot],drivers:new Map(),players:new Map(),squads:new Map(),outlaws:new Set()};
  assert.equal(visibilityOf(map,guard,other),wall?SEEN.NONE:SEEN.SEEN);
  for(let tick=0;tick<90;tick++,world.tick++){
    driveBot(raid,bot);
    if(bot.target)return tick;
  }
  return Infinity;
}
const pale=observe('snow'),green=observe('moss');
console.log({pale,green});
assert(green>pale && green<Infinity);
assert.equal(observe('moss',true),Infinity);
assert.equal(observe('moss',false,true),observe('snow',false,true));
