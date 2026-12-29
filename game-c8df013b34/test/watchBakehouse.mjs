import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {MAT} from '../shared/sim/materials.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof,roofSnowIndices} from '../client/render/roofs.js';
import {THREE,WALL_H} from '../client/render/surface.js';

import {mapFixtures} from '../client/render/mapFixtures.js';
import {fitDeposit} from '../client/render/roofDeposits.js';

const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
const vector=(...p)=>new THREE.Vector3(...p);
const cast=(meshes,p,v,range)=>new THREE.Raycaster(vector(...p),vector(...v),0,range)
  .intersectObjects(meshes,false);

for(const [district,zone,id,area] of [['blackpine','watch',6,150],['checkpoint','bakehouse',28,140]]){
  const map=loadMap(district),plan=buildings(map),parts=sections(map,plan);
  const tower=zone==='watch',count=1;
  const part=parts.find(p=>p.q?.id===zone),{x0,x1,y0,y1}=part.q;
  assert.deepEqual([part.id,part.count,part.tiles.length],[id,count,area]);
  const walls=map.floors[0].walls.cells.slice();
  const shell=elevation(map,part,roof(map,part,plan.which));
  assert.equal(shell.steel,tower);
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

  const [name,sx,sy,sz,sw,sh]=shell.sign;
  assert.equal(name,tower?'FIRE    WATCH':'BREAD   &   RYE');
  if(!tower)assert.deepEqual(shell.sign,[name,17,2.872,91.435,14*.73,.75,'#803627']);
  for(let i=-8;i<=8;i++)for(const h of [.027,.5,.973]){
    const hits=cast(meshes,[sx+i*sw/17,sy+sh*h,sz+1.5],[0,0,-1],1.51);
    assert.equal(hits.length,0,zone+' lettering obstructed');
  }
  for(const m of meshes) {
    const bounds=new THREE.Box3().setFromObject(m);
    assert(bounds.min.x>x0-.85&&bounds.max.x<x1+1.85);
    assert(bounds.min.z>y0-1.02&&bounds.max.z<y1+2.23);
  }
  const {mesh,settle}=fitDeposit(map,shell.deposit,material);
  const pos=mesh.geometry.attributes.position;
  const central=shell.deposit.load.indexOf(Math.max(...shell.deposit.load));
  const top=()=>pos.getY(central);
  const zero=top();
  assert(!mesh.visible);
  settle(22);
  assert(mesh.visible);
  const half=top();
  settle(64);
  assert(top()>half&&half>zero);
  const vertex=mesh.geometry.attributes.normal;
  for(let i=0;i<pos.count;i++)assert(vertex.getY(i)>0);
  if(!tower){
    // Tile courses, oven vent and the copper cowl all carry powder.
    assert(shell.deposit.load.length>3050);
    const deep=shell.deposit.load.slice(0,2530).filter(v=>v>.105);
    assert(deep.length>2080);
  }
  settle(0);
  assert.equal(top(),zero);
  assert(!mesh.visible);
  mesh.geometry.dispose();
  const lights=mapFixtures(map,0).filter(l=>l.zone===zone&&l.kind==='porch');
  assert.equal(lights.length,2);
  for(const l of lights){
    if(l.fixture==='existing'){
      const hits=cast([meshes[1]],[l.x,l.up,l.y+.61],[0,0,-1],.61);
      assert(hits.length,'missing door lens');
    }else{
      assert.equal(l.fixture,tower?'lantern':'pack');
      for(const h of [-.1,0,.1]){
        const hits=cast(meshes,[l.x+l.dx,l.up+h,l.y+l.dy],[-l.dx,0,-l.dy],1.126);
        assert(!hits.length,'cladding intersects side lamp');
      }
    }
  }
  const roofAt=(x,z)=>cast([meshes[0]],[x,16,z],[0,-1,0],16)[0].point.y;
  if(tower){
    // Locate all eight cab faces above a complete roof.
    const x=21.182,z=54.116;
    assert(roofAt(x+.04,z+.01)>9.3);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);
      assert(cast([meshes[3]],[x+dx*3,7.61,z+3*dz],[-dx,0,-dz],1.7).length,'missing cab pane');
      assert(cast([meshes[0]],[x+dx*1.5,14,z+dz*1.5],[0,-1,0],14).length>=2);
    }
    assert.equal(shell.vents.length,0);
  }else{
    assert.equal(shell.vents.length,2);
    for(const [x,y,z] of shell.vents){
      assert(y>roofAt(x,z)+3.11);
      assert(cast([meshes[1]],[x,y+.2,z],[0,-1,0],.3).length);
    }
    const vent=cast([meshes[1]],[14.162,12,86],[0,-1,0],5);
    assert(vent.length&&vent[0].point.y>roofAt(14.162,86)+1.5);
    // Both eaves fall away from the crown and carry real clay tile lips.
    for(const k of [-1,1])for(let i=1;i<=5;i++){
      assert(roofAt(17,86+k*i)<roofAt(17,86+k*(i-1))-.45);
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
  assert.deepEqual([doors,glass,glazedCells.size],[8,10,8]);
  for(const mesh of meshes)mesh.geometry.dispose();
  console.log(zone,area,'covered cells',doors,'door cells',glass,'window faces',stages.size,'stages of roof ice');
}
material.dispose();
