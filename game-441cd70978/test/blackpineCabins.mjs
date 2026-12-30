import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {MAT} from '../shared/sim/materials.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof,roofSnowIndices} from '../client/render/roofs.js';
import {THREE,WALL_H} from '../client/render/surface.js';

const map=loadMap('blackpine'),plan=buildings(map),parts=sections(map,plan);
const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
for(const [zone,id,size,windows] of [['hides',9,187,8],['lodge',12,176,6]]){
  const part=parts.find(p=>p.q?.id===zone);
  assert.deepEqual([part.id,part.count,part.tiles.length],[id,1,size]);
  const walls=map.floors[0].walls.cells.slice();
  const shell=elevation(map,part,roof(map,part,plan.which));
  assert.equal(shell.steel,false);
  assert.deepEqual(walls,map.floors[0].walls.cells);
  const meshes=[shell.skin,shell.bits,shell.facade,shell.panes].map(b=>{
    for(const attr of ['p','n','c','uv'])assert(b[attr].length&&b[attr].every(Number.isFinite));
    assert.equal(b.uv.length*3,b.p.length*2);
    assert.equal(b.i.length%3,0);
    assert(b.i.every(i=>i>=0&&i<b.p.length/3));
    return new THREE.Mesh(b.build(),material);
  });
  const {frozen,iceRanges}=shell.bits;
  assert.equal(roofSnowIndices(iceRanges,0),0);
  assert.equal(roofSnowIndices(iceRanges,1),frozen.length);
  const stages=new Set(Array.from({length:101},(_,i)=>roofSnowIndices(iceRanges,i/100)));
  assert(stages.size>12);
  const {x0,y0,x1,y1}=part.q;
  const down=new THREE.Vector3(0,-1,0);
  // Check coverage against the shelter table at the centre of every cell.
  for(let x=x0;x<=x1;x++)for(let z=y0;z<=y1;z++){
    assert.equal(plan.which[z*map.w+x],id);
    const origin=new THREE.Vector3(x+.5,14,z+.5);
    const hits=new THREE.Raycaster(origin,down,0,14).intersectObject(meshes[0]);
    assert(hits.length&&hits[0].point.y>WALL_H,'roof gap '+x+' '+z);
  }
  let doors=0,glass=0;
  for(const turn of [false,true])for(const side of [-1,1]){
    const face=turn?(side<0?x0:x1+1):(side<0?y0:y1+1);
    const cell=face-(side>0?1:0);
    for(let j=turn?y0:x0;j<=(turn?y1:x1);j++){
      const kind=walls[turn?j*map.w+cell:cell*map.w+j];
      if(kind!==MAT.OPEN&&kind!==MAT.GLASS)continue;
      if(kind===MAT.OPEN)doors++;else glass++;
      for(const u of [.05,.5,.95])for(const h of kind===MAT.OPEN?[.09,.81,1.45,WALL_H-.03]:[.86,1.22,1.765]){
        const start=face+1.67*side;
        const at=turn?new THREE.Vector3(start,h,j+u):new THREE.Vector3(j+u,h,start);
        const dir=turn?new THREE.Vector3(-side,0,0):new THREE.Vector3(0,0,-side);
        const hits=new THREE.Raycaster(at,dir,0,2).intersectObjects(meshes,false);
        assert.equal(hits.length,0,zone+' obstruction '+hits[0]?.point.toArray());
      }
    }
  }
  assert.deepEqual([doors,glass],[8,windows]);
  for(const mesh of meshes)mesh.geometry.dispose();
  console.log(zone,size,'covered cells',doors,'door cells',glass,'windows',stages.size,'stages of roof ice');
}
material.dispose();
