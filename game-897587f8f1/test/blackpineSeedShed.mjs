import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {boards} from '../client/render/districtDetails.js';
import {MAT} from '../shared/sim/materials.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof,roofSnowIndices} from '../client/render/roofs.js';
import {THREE,WALL_H} from '../client/render/surface.js';

import {mapFixtures} from '../client/render/mapFixtures.js';
import {fitDeposit} from '../client/render/roofDeposits.js';

const map=loadMap('blackpine'),plan=buildings(map),parts=sections(map,plan);
const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
const vector=(...p)=>new THREE.Vector3(...p);
const cast=(meshes,p,v,range)=>new THREE.Raycaster(vector(...p),vector(...v),0,range)
  .intersectObjects(meshes,false);

for(const [zone,id,count,area,windows] of [['seed',10,2,391,12],['shed',3,1,221,8]]){
  const part=parts.find(p=>p.q?.id===zone),{x0,x1,y0,y1}=part.q;
  assert.deepEqual([part.id,part.count,part.tiles.length],[id,count,area]);
  const walls=map.floors[0].walls.cells.slice();
  const shell=elevation(map,part,roof(map,part,plan.which));
  assert(shell.steel);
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

  const bank=zone==='seed';
  const [name,sx,sy,sz,sw,sh]=bank?boards.blackpine.find(([title])=>title.includes('SEED')):shell.sign;
  assert(name.includes(bank?'SEED':'TRAIL'));
  assert.equal(!!shell.sign,!bank);
  for(let i=-8;i<=8;i++)for(const h of [.027,.5,.973]){
    const hits=cast(meshes,[sx+i*sw/17,sy+sh*h,sz+1.5],[0,0,-1],1.51);
    assert.equal(hits.length,0,zone+' lettering obstructed');
  }
  for(const m of meshes) {
    const bounds=new THREE.Box3().setFromObject(m);
    assert(bounds.min.x>x0-.85&&bounds.max.x<x1+1.85);
    assert(bounds.min.z>y0-.85&&bounds.max.z<y1+1.85);
  }
  const {mesh,settle}=fitDeposit(map,shell.deposit,material);
  const pos=mesh.geometry.attributes.position;
  const top=()=>Math.max(...Array.from({length:pos.count},(_,i)=>pos.getY(i)));
  const zero=top();
  assert(!mesh.visible);
  settle(22);
  assert(mesh.visible);
  const half=top();
  settle(64);
  assert(top()>half&&half>zero);
  settle(0);
  assert.equal(top(),zero);
  assert(!mesh.visible);
  mesh.geometry.dispose();
  const lights=mapFixtures(map,0).filter(l=>l.zone===zone&&l.kind==='porch');
  assert.equal(lights.length,bank?3:2);
  for(const l of lights){
    if(l.fixture==='existing'){
      // The seed header is recessed just below the district board.
      const hits=cast([meshes[1]],[l.x,l.up-(bank?.123:0),l.y+.61],[0,0,-1],.61);
      assert(hits.length,'missing door lens');
    }else{
      assert.equal(l.fixture,'lantern');
      for(const h of [-.1,0,.1]){
        const hits=cast(meshes,[l.x+l.dx,l.up+h,l.y+l.dy],[-l.dx,0,-l.dy],1.126);
        assert(!hits.length,'cladding intersects side lamp');
      }
    }
  }
  const roofAt=(x,z)=>cast([meshes[0]],[x,16,z],[0,-1,0],16)[0].point.y;
  if(bank){
    let n=0;
    for(let z=y0;z<=y1;z++)for(let x=x0;x<=x1;x++){
      if(map.floors[1].walls.cells[z*map.w+x]!==MAT.GLASS)continue;
      n++;
      const dx=x===x0?-1:x===x1?1:0,dz=z===y0?-1:z===y1?1:0;
      for(const [a,b] of [[dx,0],[0,dz]])if(a||b){
        const hits=cast([meshes[3]],[x+.622+a*2,3.5,z+.622+b*2],[-a,0,-b],2);
        assert(hits.length,'missing upstairs glazing at '+x+' '+z);
      }
    }
    assert.equal(n,14);
    assert.equal(shell.vents.length,0);
    for(const k of [-1,1])for(const t of [-1,1]){
      const x=179.5+5.474*k+1.173*t,z=117.5-.926;
      assert(cast([meshes[1]],[x,10,z],[0,-1,0],3.1).length,'missing condenser hub');
    }
  }else{
    for(const k of [-1,1]){
      // The tops of the glazing mullions stop below the weather sheet.
      for(let i=-8;i<=8;i++){
        const x=208.5+i*1.054,z=45.5+2.193*k;
        const post=cast([meshes[1]],[x,10,z],[0,-1,0],6);
        assert(post.length&&post[0].point.y<roofAt(x,z),'mullion protruding through cap');
      }
      assert(roofAt(207,45.5)>roofAt(207,45.5+2*k));
      assert(roofAt(207,45.5+2*k)>roofAt(207,45.5+3*k)+1.28);
      assert(cast([meshes[3]],[208.25,5.673,45.5+5*k],[0,0,-k],3).length,'missing monitor glass');
    }
    assert.equal(shell.vents.length,2);
    for(const [x,y,z] of shell.vents){
      assert(y>roofAt(x,z)+2.7);
      assert(cast([meshes[1]],[x,y+.2,z],[0,-1,0],.3).length);
    }
  }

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
  assert.deepEqual([doors,glass,glazedCells.size],[8,windows,windows]);
  for(const mesh of meshes)mesh.geometry.dispose();
  console.log(zone,area,'covered cells',doors,'door cells',glass,'window faces',stages.size,'stages of roof ice');
}
material.dispose();
