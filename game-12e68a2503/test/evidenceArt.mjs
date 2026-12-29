import assert from 'node:assert/strict';
import {EVIDENCE,BOSS_FILES} from '../shared/data/evidence.js';
import {itemDef} from '../shared/items/registry.js';
import {evidenceArt} from '../client/render/evidenceArt.js';
import {stockArt} from '../client/render/stockArt.js';

// Compare the actual drawing instructions separately from the printed serial.
function record(){
  const ops=[];
  let depth=0;
  const g={
    save(){depth++},restore(){assert(depth-- > 0)},
    createLinearGradient(){return {addColorStop(){}}}
  };
  for(const op of ['fill','stroke','beginPath','arc','lineTo','closePath','roundRect','fillText','rotate','translate','scale']){
    g[op]=(...a)=>{
      for(const v of a)if(typeof v==='number')assert(Number.isFinite(v));
      ops.push([op,...a]);
    };
  }
  return {g,ops,balanced:()=>assert.equal(depth,0)};
}
// Later finds borrow a picture: shared/data/fieldwork.js.
const clues=[...EVIDENCE.filter(e=>e.serial),...BOSS_FILES];
for(const size of [28,42,120]){
  const shapes=new Set();
  for(const {id,serial} of clues){
    const d=itemDef(id), a=record(), b=record();
    assert(evidenceArt(a.g,d,size,size),id);
    assert(stockArt(b.g,d,null,size,size),id);
    a.balanced();b.balanced();assert.deepEqual(a.ops,b.ops);
    assert(a.ops.some(([op,s])=>op==='fillText' && s==='EV '+String(serial).padStart(2,'0')));
    shapes.add(JSON.stringify(a.ops.filter(([op])=>op!=='fillText')));
  }
  assert.equal(shapes.size,clues.length);
}
assert.equal(evidenceArt(record().g,itemDef('l-wrench'),42,42),false);
console.log(clues.length+' evidence designs with distinct drawings and matching ground art.');
