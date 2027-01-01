import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {makeRng} from '../shared/core/rng.js';
import {tyreMarks} from '../client/render/finish.js';

const vehicles=['sedan','semi','van','saloon','pickup','tow','wreck','forklift','hoist'];
const excluded=['railcar','tower','pump','oil','excavator','mixer'];
const counts=new Map();
let pairs=0,omitted=0;
function check(map,z){
  const seed=map.w*113+z+671,actual=makeRng(seed),expected=makeRng(seed);
  const painted=[];
  let centre;
  const g={save(){},restore(){},scale(){},rotate(){},clip(){},beginPath(){},rect(){},
    translate(x,y){centre=[x,y];},fillRect(){painted.push([...centre,this.globalAlpha]);}};
  tyreMarks(g,map,z,1,actual.next);
  let cursor=0;
  for(const f of map.fittings){
    if((f.z||0)!==z)continue;
    counts.set(f.kind,1+(counts.get(f.kind)||0));
    const legacy=f.motor||['pickup','saloon','wreck','tow','forklift','mixer','excavator'].includes(f.kind);
    const samples=legacy?Array.from({length:45},expected.next):null;
    if(!vehicles.includes(f.kind)){if(legacy)omitted++;continue;}
    pairs++;
    for(let k=0;k<36;k++)for(let j=0;j<2;j++){
      const [x,y,alpha]=painted[cursor++];
      assert.deepEqual([x,y],[f.x+f.w/2,f.y+f.h/2]);
      if(legacy)assert.equal(alpha,(1-(k%18)/19)*(.25+.32*samples[k]));
    }
  }
  assert.equal(cursor,painted.length);
  assert.equal(actual.next(),expected.next());
}
for(const id of mapIds()){
  const m=loadMap(id);
  for(const [z] of m.floors.entries())check(m,z);
}
for(const k of [...vehicles,...excluded])assert(counts.has(k),k);
console.log(mapIds().length,'maps',pairs,'tyre pairs',omitted,'invalid pairs suppressed');
// Future motor-tagged props default to no tracks, even between cars.
check({w:60,fittings:['sedan','new-stationary-model','semi'].map((kind,i)=>({kind,x:i*5,y:0,w:4,h:2,motor:true}))},0);
