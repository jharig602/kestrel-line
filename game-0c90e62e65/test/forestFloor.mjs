import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {MAT} from '../shared/sim/materials.js';
import {SURFACES} from '../shared/world/floors.js';
import * as roads from '../client/render/roadLayout.js';
import {forestFloor} from '../client/render/forestFloor.js';

const original=globalThis.document;
let depth=0,labels=[];
const ink=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{
  get:(o,k)=>o[k]||((...args)=>{
    assert(args.every(Number.isFinite));
    if(k==='save')depth++;
    if(k==='restore')depth--;
  })
});
globalThis.document={createElement:()=>({getContext:()=>ink})};
try{
  for(const id of mapIds()){
    const map=loadMap(id),{w,h,walls}=map.floors[0],s=roads.roadSurface?.(map,0)??map.floors[0].surface;
    const cells=walls.cells.slice(),ground=s.slice();
    const at=(x,y)=>x>=0&&y>=0&&x<w&&y<h?SURFACES[s[y*w+x]]:'rock';
    const draw=()=>{
      const calls=[];
      forestFloor({save(){depth++},restore(){depth--},scale(){},
        drawImage(strip,a,b,c,d,x,y,width,height){
          assert(a>=0&&b>=0&&a+c<=strip.width&&b+d<=strip.height);
          assert(width===height&&width>=2&&width<5);
          for(let j=Math.floor(y);j<y+height;j++)for(let i=Math.floor(x);i<x+width;i++){
            assert.equal(at(i,j),'snow');
            assert([MAT.TREE,MAT.OPEN].includes(cells[j*w+i]));
          }
          calls.push([a,b,x,y,width]);
        }
      },map,32,at);
      assert.equal(depth,0);
      return calls;
    };
    const first=draw();
    assert.deepEqual(draw(),first);
    assert.deepEqual(walls.cells,cells);assert.deepEqual(s,ground);
    if(id==='tunnels'||id==='tram')assert.equal(first.length,0);
    else assert(first.length>0,id);
    if(id==='blackpine')assert(first.some(c=>c[1]===160));
    labels.push(id+' '+first.length);
  }
}finally{if(original===undefined)delete globalThis.document;else globalThis.document=original}
console.log('Deterministic vegetation stamps confined to natural ground:',labels.join(', '));
