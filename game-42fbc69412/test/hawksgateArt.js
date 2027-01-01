import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {gates} from '../shared/world/maps/fortifications.js';
import {SURFACES} from '../shared/world/floors.js';
import {waymarks} from '../client/render/waymarks.js';
import {roadSurface} from '../client/render/roadLayout.js';
import {BODY} from '../shared/tuning.js';
import {castRay,circleFits,matAt} from '../shared/sim/grid.js';
import {MAT} from '../shared/sim/materials.js';
import {Builder} from '../client/render/surface.js';
import {landmark} from '../client/render/marks.js';
import {monument,refit} from '../client/render/specimen.js';

const map=loadMap('garrison');
const ids={statue:'bronzeHawk',bus:'surveyCoach',watertower:'gateCistern',ambulance:'fieldWard',shrine:'datumStone',lorry:'gateLorry'};
assert.deepEqual(Object.fromEntries(map.marks.map(m=>[m.id,m.kind])),ids);
for(const m of map.marks){
  if(m.kind==='bronzeHawk')continue; // Raised wings and recessed footlights extend beyond its plinth.
  for(const snow of [true,false]){
    const b=new Builder();
    b.profile=monument[m.kind];
    landmark(b,m,snow);
    refit(b,0,b.profile);
    let minY=Infinity;
    for(let j=0;j<b.p.length;j+=3){
      const x=b.p[j]-m.x,z=b.p[j+2]-m.y;
      assert(x>=-.005&&z>=-.005&&x<=m.w+.005&&z<=m.h+.005,m.kind+' outside footprint '+[x,z]);
      minY=Math.min(minY,b.p[j+1]);
    }
    assert(Math.abs(minY)<.005,m.kind+' off ground '+minY);
  }
  if(!['gateLorry','surveyCoach','fieldWard'].includes(m.kind))continue;
  for(let i=0;i<m.w;i++)for(let j=0;j<m.h;j++)assert.equal(matAt(map.grid,m.x+i,m.y+j),MAT.TALL);
  for(const s of [-1,1])for(let i=0;i<m.w;i++){
    const x=m.x+i+.5,y=m.y+m.h/2+s*(m.h/2+.5);
    assert(circleFits(map.grid,x,y,BODY.RADIUS),m.kind+' blocked approach '+[x,y]);
    assert.equal(castRay(map.grid,x,y,0,-s,1).dist,.5);
  }
}
// The moving road overlay should produce exactly the same symbols and wear as
// the atlas, including the tally cast in brass on the corresponding arch.
const floor=map.floors[0],surface=roadSurface(map,0);
function paint(bounds){
  const strokes=[];
  const brush=new Proxy({},{get:(_,op)=>(...args)=>strokes.push([op,...args])});
  waymarks(brush,map,1,(x,y)=>floor.walls.cells[y*map.w+x],
    (x,y)=>SURFACES[surface[y*map.w+x]],MAT.OPEN,bounds);
  return strokes;
}
const full=paint();
let start=0;
for(const [index,[x,y,,name]] of gates.entries()){
  const local=paint([x-15,y-15,x+15,y+15]);
  assert.deepEqual(local,full.slice(start,start+local.length));
  start+=local.length;
  assert.deepEqual(local.filter(([op])=>op==='fillText').map(s=>s[1]),[name]);
  assert(local.filter(([op,,,w,h])=>op==='rect'&&w===1&&h===1).length>=60,name+' clipped road');
  assert.equal(local.filter(([op,,,w,h])=>op==='fillRect'&&w===.23&&h===1.32).length,index+1,name);
}
assert.equal(start,full.length);
console.log('Hawksgate site IDs, seasonal meshes, vehicle cover, approaches and four gate stencils passed.');
