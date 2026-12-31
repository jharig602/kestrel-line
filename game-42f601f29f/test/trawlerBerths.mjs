// Check the live Freight Yard deck plates, including the tapered bows.
// The neighbouring gangway and dock doors have their own movement tests.
import assert from 'node:assert/strict';
import {Builder,THREE} from '../client/render/surface.js';
import {railPort} from '../client/render/railPort.js';
import {loadMap,standable} from '../shared/world/maps/index.js';
import {circleFits} from '../shared/sim/grid.js';
import {BODY} from '../shared/tuning.js';

class Port extends Builder {
  vessels=[];
  plates=0;
  quad(a,b,c,d,n,...rest){
    // Each trawler has four double-sided deck plates per side. Record one face.
    if(a[1]===.89&&b[1]===.89&&c[1]===.89&&d[1]===.89&&n[1]>0){
      if(!this.plates)this.vessels.push(new THREE.Box2());
      for(const [x,,z] of [a,b,c,d])this.vessels.at(-1).expandByPoint(new THREE.Vector2(x,z));
      this.plates=(this.plates+1)%8;
    }
    return super.quad(a,b,c,d,n,...rest);
  }
}

const map=loadMap('freight'),port=new Port();
railPort(port,map);
assert.equal(port.vessels.length,9);
assert.equal(port.plates,0);
const blocked=[];
for(const deck of port.vessels){
  // Use the enclosing rectangle, plus rails/fenders and a full operator radius.
  const {min,max}=deck.clone().expandByScalar(.15+BODY.RADIUS);
  for(let z=Math.max(0,Math.floor(min.y));z<Math.min(map.h,max.y);z++){
    for(let x=Math.max(0,Math.floor(min.x));x<Math.min(map.w,max.x);x++){
      if(standable(map,x+.5,z+.5,0)&&circleFits(map.floors[0].walls,x+.5,z+.5,BODY.RADIUS))
        blocked.push([x,z]);
    }
  }
}
assert.deepEqual(blocked,[],'trawler over walkable quay');
console.log('Freight Yard • nine trawler decks clear walkable cells with operator and fender clearance');
