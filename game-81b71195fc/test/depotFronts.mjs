import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {MAT} from '../shared/sim/materials.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof,roofSnowIndices} from '../client/render/roofs.js';
import {THREE,WALL_H,FLOOR_H} from '../client/render/surface.js';

import {mapFixtures} from '../client/render/mapFixtures.js';
import {fitDeposit} from '../client/render/roofDeposits.js';

const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
const vector=(...p)=>new THREE.Vector3(...p);
const cast=(meshes,p,v,range)=>new THREE.Raycaster(vector(...p),vector(...v),0,range)
  .intersectObjects(meshes,false);

const district='checkpoint',map=loadMap(district),plan=buildings(map),parts=sections(map,plan);
const names={
  dyer:['DYE WORKS',48,2.872,24.435,8.76,.75,'#315965'],
  'garage-row':['SERVICE',130.5,2.718,121.674,6.94,.69,'#7b241b'],
  garage:['GARAGE',15,2.718,109.674,6.94,.69,'#912516']
};
for(const [zone,id,area,count,nWindows,nVents] of [
  ['customsAnnex',19,160,1,8,0],['dogrun',39,180,1,8,0],
  ['dyer',11,96,1,6,2],['flats',6,234,3,28,4],['freightHouse',9,100,1,8,0],
  ['garage-row',35,231,1,10,0],['garage',33,234,1,8,1]
]){
  const part=parts.find(p=>p.q?.id===zone),{x0,x1,y0,y1}=part.q;
  assert.deepEqual([part.id,part.count,part.tiles.length],[id,count,area]);
  const walls=map.floors[0].walls.cells.slice();
  const shell=elevation(map,part,roof(map,part,plan.which));
  assert.equal(shell.steel,!['flats','freightHouse'].includes(zone));
  assert.equal(shell.vents.length,nVents);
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
  assert(stages.size>14);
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

  if(names[zone]){
    assert.deepEqual(shell.sign,names[zone]);
    const [,sx,sy,sz,sw,sh]=shell.sign;
    for(let i=-8;i<=8;i++)for(const f of [.027,.5,.973]){
      const hits=cast(meshes,[sx+i*sw/17,sy+sh*f,sz+1.5],[0,0,-1],1.51);
      assert.equal(hits.length,0,zone+' lettering obstructed');
    }
  }else assert(!shell.sign);
  for(const m of meshes) {
    const bounds=new THREE.Box3().setFromObject(m);
    const over=zone==='flats'?1.09:.85;
    assert(bounds.min.x>x0-over&&bounds.max.x<x1+1+over);
    assert(bounds.min.z>y0-(zone==='flats'?1.09:1.02)&&bounds.max.z<y1+2.57);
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
  assert(shell.deposit.load.length>1300);
  assert(shell.deposit.load.every(d=>d>=0&&d<.42));
  settle(0);
  assert.equal(top(),zero);
  assert(!mesh.visible);
  const lights=mapFixtures(map,0).filter(l=>l.zone===zone&&l.kind==='porch');
  assert.equal(lights.length,2);
  for(const l of lights){
    assert.equal(l.fixture,'pack');
    for(const h of [-.1,0,.1]){
      const hits=cast(meshes,[l.x+l.dx,l.up+h,l.y+l.dy],[-l.dx,0,-l.dy],1.126);
      assert(!hits.length,'cladding intersects side lamp');
    }
  }
  const topAt=(m,x,z)=>cast([meshes[m]],[x,16,z],[0,-1,0],16)[0]?.point.y;
  for(const [u,h,v] of shell.vents)assert(cast([meshes[1]],[u,h+.05,v],[0,-1,0],.33).length);
  if(zone==='customsAnnex'){
    assert(topAt(1,201,43)>7.9);
    for(let i=0;i<8;i++){
      const a=(i+.25)*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);
      assert(cast([meshes[3]],[201+dx*2,5.49,43+dz*2],[-dx,0,-dz],.6).length);
    }
  }else if(zone==='dogrun'){
    for(const u of [160.5,164.25,166.75,172.5,176,178])
      assert(cast([meshes[1]],[u,.715,132],[0,0,-1],.56).length);
    assert(topAt(1,169,126.5)>topAt(0,169,126.5)+.81);
  }else if(zone==='dyer'){
    for(const u of [43.5,47,53])assert(cast([meshes[1]],[u,1.183,25],[0,0,-1],.77).length);
    for(const k of [-1,1])assert(topAt(0,48,20+4*k)>topAt(0,48,20)+1);
  }else if(zone==='flats'){
    for(const k of [-1,0,1])assert(cast([meshes[3]],[29+k*4.039,8.44,24],[0,0,-1],2.38).length);
    for(const u of [23.5,29.5,35.5])for(const y of [2.25,4.5])
      assert(cast([meshes[1]],[u,y+.123,24.31],[0,0,-1],.4).length);
  }else if(zone==='freightHouse'){
    settle(64);
    // The streetlight is independently rendered, so check its stem
    // against the actual canopy, brackets and deep coverage of snow.
    const pole=mapFixtures(map,0).find(l=>l.kind==='street'&&Math.hypot(l.baseX-122.378,l.baseY-26.004)<.01);
    // It stands along the road, and the road was drawn clear of this front in v2.49.
    if(pole)for(let k=0;k<16;k++){
      const a=k*Math.PI/8;
      const x=pole.baseX+.135*Math.cos(a),z=pole.baseY+.135*Math.sin(a);
      assert(!cast(meshes,[x,4,z],[0,-1,0],4).length);
      assert(!cast([mesh],[x,4,z],[0,-1,0],4).length);
    }
    assert(topAt(1,122,20)>9.01);
    for(const k of [-1,1])assert(cast([meshes[3]],[122+k*2.271,6.312,20],[-k,0,0],1.241).length);
    assert(topAt(1,118.652,21.151)>7.65);
  }else if(zone==='garage-row'){
    assert(topAt(0,130.5,115.5)>6.37);
    for(let i=-2;i<=2;i++)assert(topAt(3,130.5+4.072*i,115.782)>6.48);
    for(const u of [126.5,138.5])assert(cast([meshes[1]],[u,1.651,122],[0,0,-1],.67).length);
  }else{
    for(const u of [7.014,22.986])assert(cast([meshes[1]],[u,1.146,110],[0,0,-1],.601).length);
    assert(topAt(0,15,104.207)>topAt(0,15,104.224)+1.126);
    assert(cast([meshes[3]],[15,4.891,105],[0,0,-1],.932).length);
  }
  let doors=0,glass=0;
  const glazedCells=new Set();
  for(let level=0;level<count;level++)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    for(let j=dx?y0:x0;j<=(dx?y1:x1);j++){
      const x=dx?(dx<0?x0:x1):j,z=dz?(dz<0?y0:y1):j;
      const kind=map.floors[level].walls.cells[z*map.w+x];
      if(kind!==MAT.OPEN&&kind!==MAT.GLASS)continue;
      if(kind===MAT.OPEN)doors++;else {glass++;glazedCells.add(level*map.w*map.h+z*map.w+x);}
      for(const u of [-.45,0,.45])for(const h of kind===MAT.OPEN?[.09,.81,1.45,WALL_H-.03]:[.86,1.22,1.765]){
        const start=[x+.5+2*dx+u*dz,h+level*FLOOR_H,z+.5+2*dz+u*dx];
        const hits=cast(meshes,start,[-dx,0,-dz],2);
        assert.equal(hits.length,0,zone+' obstruction '+hits[0]?.point.toArray());
      }
    }
  }
  assert.deepEqual([doors,glass,glazedCells.size],[8,nWindows,nWindows-(['customsAnnex','freightHouse'].includes(zone)?2:0)]);
  mesh.geometry.dispose();
  for(const mesh of meshes)mesh.geometry.dispose();
  console.log(zone,area,'covered cells',doors,'door cells',glass,'window faces',stages.size,'stages of roof ice');
}
material.dispose();
