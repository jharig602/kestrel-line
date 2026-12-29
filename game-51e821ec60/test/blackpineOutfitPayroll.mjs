import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {boards} from '../client/render/districtDetails.js';
import {MAT} from '../shared/sim/materials.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof,roofSnowIndices} from '../client/render/roofs.js';
import {THREE,WALL_H} from '../client/render/surface.js';

const map=loadMap('blackpine'),plan=buildings(map),parts=sections(map,plan);
const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
const vector=(...p)=>new THREE.Vector3(...p);
const cast=(meshes,p,v,range)=>new THREE.Raycaster(vector(...p),vector(...v),0,range)
  .intersectObjects(meshes,false);

for(const [zone,id,area,windows] of [['outfit',11,170,10],['payroll',5,247,8]]){
  const part=parts.find(p=>p.q?.id===zone),{x0,x1,y0,y1}=part.q;
  assert.deepEqual([part.id,part.count,part.tiles.length],[id,1,area]);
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
  assert(frozen.every(i=>i>=0&&i<shell.bits.p.length/3));
  assert.equal(roofSnowIndices(iceRanges,0),0);
  assert.equal(roofSnowIndices(iceRanges,1),frozen.length);
  const stages=new Set(Array.from({length:101},(_,i)=>roofSnowIndices(iceRanges,i/100)));
  assert(stages.size>20);
  for(let i=1;i<iceRanges.length;i++){
    assert(iceRanges[i].threshold>=iceRanges[i-1].threshold);
    assert(iceRanges[i].end>iceRanges[i-1].end);
  }

  // Verify that the two changes of pitch have continuous
  // underlying slate. Windows in the roof must not expose the main floor.
  for(let x=x0;x<=x1;x++)for(let z=y0;z<=y1;z++){
    assert.equal(plan.which[z*map.w+x],id);
    const hits=cast([meshes[0]],[x+.5,14,z+.5],[0,-1,0],14);
    assert(hits.length&&hits[0].point.y>WALL_H,'roof gap '+x+' '+z);
  }

  if(zone==='outfit'){
    // Keep the original district sign unobstructed and do not add a second one.
    const plaque=boards.blackpine.find(([name])=>name.includes('CANOE'));
    const [,x,h,z,w,t]=plaque;
    assert.equal(shell.sign,undefined);
    for(let i=-4;i<=4;i++){
      const hits=cast(meshes,[x+i*w/9,h+t/2,z+1.5],[0,0,-1],1.51);
      assert.equal(hits.length,0,'canopy crosses the canoe sign');
    }
    // Both hulls stand proud of the slates, with the keel above both chines.
    for(const centre of [116.415,117.727]){
      const sample=u=>cast([meshes[1]],[68.85,10,centre+u],[0,-1,0],6)[0].point.y;
      assert(sample(0)>Math.max(sample(-.316),sample(.316))+.05);
    }
  }else{
    assert(shell.sign[0].includes('PAYROLL'));
    const centre=[182.5,12,51.5];
    const roofTop=cast([meshes[0]],centre,[0,-1,0],12)[0].point.y;
    const glassTop=cast([meshes[3]],[183.1,12,51.5],[0,-1,0],12)[0].point.y;
    assert(glassTop>roofTop+.7,'lantern glazing buried in the mansard');
  }

  // Two corner panes on Canoe Hire are each visible from two walls.
  let doors=0,glass=0;
  const glazedCells=new Set();
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    for(let j=dx?y0:x0;j<=(dx?y1:x1);j++){
      const x=dx?(dx<0?x0:x1):j,z=dz?(dz<0?y0:y1):j;
      const kind=walls[z*map.w+x];
      if(kind!==MAT.OPEN&&kind!==MAT.GLASS)continue;
      if(kind===MAT.OPEN)doors++;else {glass++;glazedCells.add(z*map.w+x);}
      for(const u of [-.45,0,.45])for(const h of kind===MAT.OPEN?[.09,.81,1.45,WALL_H-.03]:[.86,1.22,1.765]){
        const start=[x+.5+2*dx+u*dz,h,z+.5+2*dz+u*dx];
        const hits=cast(meshes,start,[-dx,0,-dz],2);
        assert.equal(hits.length,0,zone+' obstruction '+hits[0]?.point.toArray());
      }
    }
  }
  assert.deepEqual([doors,glass,glazedCells.size],[8,windows,8]);
  for(const mesh of meshes)mesh.geometry.dispose();
  console.log(zone,area,'covered cells',doors,'door cells',glass,'window faces',stages.size,'stages of roof ice');
}
material.dispose();
