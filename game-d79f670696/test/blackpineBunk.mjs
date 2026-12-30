import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {MAT} from '../shared/sim/materials.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof} from '../client/render/roofs.js';
import {THREE,FLOOR_H,WALL_H} from '../client/render/surface.js';

const m=loadMap('blackpine'),plan=buildings(m);
const part=sections(m,plan).find(r=>r.q?.id==='bunk');
assert.deepEqual([part.id,part.count,part.tiles.length],[7,2,270]);
for(let x=193;x<211;x++)for(let z=90;z<105;z++)assert.equal(plan.which[z*m.w+x],part.id);
const before=m.floors.map(f=>f.walls.cells.slice());
const shell=elevation(m,part,roof(m,part,plan.which));
assert.equal(shell.steel,false);
assert.equal(shell.sign[0],'PLANTING CREW');
for(const [i,f] of m.floors.entries())assert.deepEqual(f.walls.cells,before[i]);
for(const b of [shell.skin,shell.facade,shell.panes,shell.bits]){
  for(const attr of ['p','n','c','uv'])assert(b[attr].length&&b[attr].every(Number.isFinite));
  assert.equal(b.uv.length*3,b.p.length*2);
  assert.equal(b.i.length%3,0);
  assert(b.i.every(i=>i>=0&&i<b.p.length/3));
}
for(let i=1;i<shell.skin.p.length;i+=3)assert(shell.skin.p[i]>=2*FLOOR_H);
// Cast through the actual faces. Looking at vertices alone misses a wide
// board with one end on either side of an opening.
const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
const meshes=[shell.bits,shell.facade,shell.panes].map(b=>new THREE.Mesh(b.build(),material));
let doorCells=0,groundGlass=0,upperGlass=0;
for(const side of [-1,1])for(const turn of [true,false]){
  const face=turn?(side<0?193:211):(side<0?90:105);
  const first=turn?90:193;
  const cast=(at,h)=>{
    const start=face+side*1.5;
    const origin=turn?new THREE.Vector3(start,h,at):new THREE.Vector3(at,h,start);
    const dir=turn?new THREE.Vector3(-side,0,0):new THREE.Vector3(0,0,-side);
    return new THREE.Raycaster(origin,dir,0,2).intersectObjects(meshes,false);
  };
  for(let j=first;j<first+(turn?15:18);j++){
    const cell=face-(side>0?1:0);
    const index=turn?j*m.w+cell:cell*m.w+j;
    if(before[0][index]===MAT.OPEN){
      doorCells++;
      for(const u of [.04,.5,.96])for(const h of [.16,.85,1.55,WALL_H-.03]){
        assert.equal(cast(j+u,h).length,0,'door obstructed at '+index);
      }
    }
    if(before[0][index]===MAT.GLASS){
      groundGlass++;
      for(const h of [.86,1.25,1.78])assert.equal(cast(j+.5,h).length,0);
    }
    if(before[1][index]===MAT.GLASS){
      upperGlass++;
      for(const u of [.25,.75]){
        assert(cast(j+u,FLOOR_H+1)[0]?.object===meshes[2],'missing upper glass at '+index);
      }
    }
  }
}
for(const mesh of meshes)mesh.geometry.dispose();
material.dispose();
assert.deepEqual([doorCells,groundGlass,upperGlass],[8,8,10]);
console.log('Planting Crew exterior, slate roof, shelter ID, doors, glazing and unchanged wall grids passed');
