import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {DECK} from '../shared/sim/deck.js';
import {MAT} from '../shared/sim/materials.js';
import {SURFACES} from '../shared/world/floors.js';
import {interiorFloor} from '../client/render/interiorFloor.js';

// Replay transformed corners in metres. A painted patch must stay on
// one deck, even on a rotated workstation with only one clear side.
function audit(map,z,record=false){
  const f=map.floors[z],at=(x,y)=>SURFACES[f.surface[y*f.w+x]],wall=(x,y)=>f.walls.cells[y*f.w+x];
  const mats=new Set(),stack=[],ops=[],gradient=()=>({stops:[],addColorStop(...args){this.stops.push(args)}});
  let samples=0,patches=0,base,t=[1,0,0,1,0,0];
  const g={
    save(){if(!stack.length){base=null;patches++}stack.push(t)},
    restore(){t=stack.pop()},
    translate(x,y){const [a,b,c,d,u,v]=t;t=[a,b,c,d,u+x*a+y*c,v+x*b+y*d]},
    rotate(angle){const s=Math.sin(angle),r=Math.cos(angle),[a,b,c,d,u,v]=t;t=[r*a+s*c,r*b+s*d,r*c-s*a,r*d-s*b,u,v]},
    scale(x,y){const [a,b,c,d,u,v]=t;t=[x*a,x*b,y*c,y*d,u,v]},
    createLinearGradient:gradient,createRadialGradient:gradient,
    beginPath(){},stroke(){},fill(){},closePath(){},
    moveTo(x,y){this.fillRect(x-.023,y-.023,.046,.046)},
    lineTo(x,y){this.moveTo(x,y)},
    arc(x,y,r){this.fillRect(x-r,y-r,r*2,r*2)},
    fillRect(x,y,w,h){
      if(record)ops.push([t,x,y,w,h,this.fillStyle.stops??this.fillStyle]);
      assert(w>0&&h>0);
      const [a,b,c,d,u,v]=t;
      const mat=this.fillStyle==='#151d20ce'||this.fillStyle==='#47565f92'||this.fillStyle==='#73655170';
      const tiles=mat?new Set():null;
      for(let i=0;i<=Math.ceil(w*2);i++)for(const j of [.001,.999]){
        const dx=x+.0001+(w-.0002)*i/Math.ceil(w*2),dy=y+j*h;
        const px=Math.floor(a*dx+c*dy+u),py=Math.floor(b*dx+d*dy+v);
        tiles?.add(py*f.w+px);
        base??=at(px,py);
        assert.equal(at(px,py),base);assert.equal(wall(px,py),MAT.OPEN);
        assert.equal(f.deck[py*f.w+px],DECK.SOLID);samples++;
      }
      if(tiles)for(const tile of tiles){
        assert(!mats.has(tile),map.id+' overlapping station mats');
        mats.add(tile);
      }
    }
  };
  interiorFloor(g,map,z,wall,at,MAT.OPEN);
  assert.equal(stack.length,0);
  assert.deepEqual(t,[1,0,0,1,0,0]);
  return {samples,patches,ops};
}
// Replay the same stations with only the model changed. A desk can
// leave forms, a rack leaves torn card, and a motor leaks oil instead.
const mill=loadMap('mill');
const fittings=mill.fittings.filter(f=>f.venue==='mill-level-4');
for(const [model,expected] of [['screen','paper'],['rack','packing'],['engine','oil'],['meal','food'],['ward','dust']]){
  const map={...mill,fittings:fittings.map(f=>({...f,model}))};
  const {ops,patches}=audit(map,3,true);
  assert(patches>0);
  const colors=new Set(ops.map(op=>op.at(-1)));
  for(const [kind,tint] of Object.entries({paper:'#a6bbc6f0',packing:'#a46c3af0',oil:'#160e0abb',food:'#82431b83'})){
    assert.equal(colors.has(tint),expected===kind,model+' left unexpected '+kind+' residue');
  }
}
let total=0,paper=0,packing=0;
for(const id of mapIds()){
  const map=loadMap(id);
  let n=0;
  for(const [z,f] of map.floors.entries()){
    const cells=f.walls.cells.slice(),deck=f.deck.slice(),surface=f.surface.slice();
    const a=audit(map,z,true);
    assert.deepEqual(a,audit(map,z,true));
    assert.deepEqual(f.walls.cells,cells);assert.deepEqual(f.deck,deck);assert.deepEqual(f.surface,surface);
    n+=a.patches;
    for(const op of a.ops){
      if(op.at(-1)==='#a6bbc6f0')paper++;
      if(op.at(-1)==='#a46c3af0')packing++;
    }
  }
  assert(n>0,id);total+=n;console.log(id,n);
}
console.log(paper,'paper clusters and',packing,'packing clusters');
console.log(total,'station finishes checked for bounds and deterministic placement');
