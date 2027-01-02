import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {Wild,undergrowth} from '../client/render/wild.js';
import {makeActor} from '../shared/sim/actor.js';
import {emptyCommand} from '../shared/sim/commands.js';
import {stepActor} from '../shared/sim/movement.js';
import {circleFits} from '../shared/sim/grid.js';
import {BODY} from '../shared/tuning.js';
import {DECK} from '../shared/sim/deck.js';
let clumps=0,roots=0;
for(const id of mapIds()){
  const map=loadMap(id),wild=new Wild(),f=map.floors[0];
  undergrowth(map,wild);
  for(const {kind,at} of wild.beds.values())if(kind==='thicket'||kind==='juniper'){
    for(const [m] of at){
      const x=m.elements[12],y=m.elements[14];
      assert.ok(circleFits(f.walls,x,y,BODY.RADIUS),id+' '+kind);
      assert.equal(f.deck[Math.floor(y)*f.w+Math.floor(x)],DECK.SOLID);
      roots++;
    }
  }
  for(const {x,y} of map.land?.brush||[]){
    clumps++;
    for(const [mx,my] of [[1,0],[0,1],[-1,0],[0,-1]]){
      const a=makeActor({x:x-mx*1.1,y:y-my*1.1});
      const cmd={...emptyCommand(1,0),mx,my,aim:Math.atan2(my,mx)};
      let i=0;
      while((a.x-x)*mx+(a.y-y)*my<1.1&&i++<100)stepActor(a,cmd,f.walls);
      assert.ok(i<=100,id+' failed crossing at '+x+','+y);
    }
  }
}
assert.ok(clumps&&roots>clumps);
console.log(roots,'walkable shrub roots and',clumps*4,'crossings');
