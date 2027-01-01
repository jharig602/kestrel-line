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

for(const [zone,id,count,area,windows] of [['ranger',2,2,352,12],['rescue',4,1,294,10]]){
  const part=parts.find(p=>p.q?.id===zone),{x0,x1,y0,y1}=part.q;
  assert.deepEqual([part.id,part.count,part.tiles.length],[id,count,area]);
  const walls=map.floors[0].walls.cells.slice();
  const shell=elevation(map,part,roof(map,part,plan.which));
  assert.equal(shell.steel,zone==='rescue');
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

  // Roof coverage and height follow the original playable storeys.
  for(let x=x0;x<=x1;x++)for(let z=y0;z<=y1;z++){
    assert.equal(plan.which[z*map.w+x],id);
    const hits=cast([meshes[0]],[x+.5,14,z+.5],[0,-1,0],14);
    assert(hits.length&&hits[0].point.y>WALL_H*count,'roof gap '+x+' '+z);
  }

  // Keep the original district lettering readable without reissuing signs.
  const ranger=zone==='ranger';
  const [,sx,sy,sz,sw,sh]=boards.blackpine.find(([title])=>title.includes(ranger?'BLACKPINE':'AIR'));
  assert.equal(shell.sign,undefined);
  for(let i=-8;i<=8;i++)for(const h of [.08,.5,.92]){
    const hits=cast(meshes,[sx+i*sw/17,sy+sh*h,sz+1.5],[0,0,-1],1.51);
    assert.equal(hits.length,0,zone+' lettering obstructed');
  }
  // The upper lookout, exposed gallery and both exhaust caps are
  // physical roof surfaces, not dry trim over the underlying weather.
  const roofAt=(x,z)=>cast([meshes[0]],[x,16,z],[0,-1,0],16)[0].point.y;
  if(ranger){
    assert(roofAt(35,32)>10);
    assert(roofAt(35,34.39)>7.7);
    let count=0;
    for(let z=y0;z<=y1;z++)for(let x=x0;x<=x1;x++){
      if(map.floors[1].walls.cells[z*map.w+x]!==MAT.GLASS)continue;
      count++;
      const dx=x===x0?-1:x===x1?1:0,dz=z===y0?-1:z===y1?1:0;
      for(const [a,b] of [[dx,0],[0,dz]])if(a||b){
        const hits=cast([meshes[3]],[x+.5+a*2,3.5,z+.5+b*2],[-a,0,-b],2);
        assert(hits.length,'missing upstairs glazing at '+x+' '+z);
      }
    }
    assert.equal(count,12);
  }else{
    for(const x of [57.979,63.147])assert(roofAt(x,52)>6.39);
    for(let i=0;i<7;i++)assert(roofAt(61,52+i)>roofAt(61,53+i));
    // Inspect every barrel facet on both end walls, near each join.
    for(const x of [48,69])for(let j=0;j<24;j++)for(const t of [.03,.97]){
      const z=52+7.465*((j+t)/12-1);
      const top=cast([meshes[2]],[x,12,z],[0,-1,0],12)[0].point.y;
      assert(top<roofAt(x,z),'end wall above the barrel');
    }
    assert(cast([meshes[1]],[54.32,11,52.1],[0,-1,0],3).length,'missing windsock fabric');
  }

  // Two panes at Ranger House wrap the south corners.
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
  assert.deepEqual([doors,glass,glazedCells.size],[8,windows,10]);
  for(const mesh of meshes)mesh.geometry.dispose();
  console.log(zone,area,'covered cells',doors,'door cells',glass,'window faces',stages.size,'stages of roof ice');
}
material.dispose();
