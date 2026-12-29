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

for(const [district,zone,id,area] of [['checkpoint','bakeryRow',25,100],['checkpoint','bank',16,143],['checkpoint','bazaar',40,160],['checkpoint','bondhouse',8,266]]){
  const map=loadMap(district),plan=buildings(map),parts=sections(map,plan);
  const shop=zone==='bakeryRow',market=zone==='bazaar',count=1;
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

  const [name,sx,sy,sz,sw,sh]=shell.sign;
  assert.deepEqual(shell.sign,shop?['BAKERY',60,2.872,64.435,7.3,.75,'#9a261c']:
    market?['MARKET',38,2.872,133.435,11.68,.75,'#a2391d']:
    zone==='bondhouse'?['BONDED STORES',184.5,2.718,28.674,6.94,.69,'#15444b']:
    ['VALLEY BANK',46.5,2.692,39.986,7.56,.88,'#18504a']);
  for(let i=-8;i<=8;i++)for(const h of [.027,.5,.973]){
    const hits=cast(meshes,[sx+i*sw/17,sy+sh*h,sz+1.5],[0,0,-1],1.51);
    assert.equal(hits.length,0,zone+' lettering obstructed');
  }
  for(const m of meshes) {
    const bounds=new THREE.Box3().setFromObject(m);
    assert(bounds.min.x>x0-.85&&bounds.max.x<x1+1.85);
    assert(bounds.min.z>y0-1.02&&bounds.max.z<y1+2.57);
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
  assert(shell.deposit.load.length>2300);
  assert(shell.deposit.load.every(d=>d>=0&&d<.42));
  settle(0);
  assert.equal(top(),zero);
  assert(!mesh.visible);
  mesh.geometry.dispose();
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
  if(shop){
    assert.equal(shell.vents.length,2);
    for(const [x,y,z] of shell.vents){
      assert(y>topAt(0,x,z)+1.7);
      assert(cast([meshes[1]],[x,y+.2,z],[0,-1,0],.3).length);
    }
    for(const off of [-2.598,0,2.598]){
      const x=60+off;
      assert(cast([meshes[3]],[x,4.907,65],[0,0,-1],1).length);
      assert(topAt(1,x,64.191)>topAt(0,x,64.191)+.94);
    }
    for(const k of [-1,1]){
      assert(topAt(0,60+k*3.8,59)>topAt(0,60+k*4.8,59)+1.3);
      assert(topAt(0,60+k*1.1,59)<topAt(0,60+k*2.1,59)+.2);
      assert(cast([meshes[3]],[60+k*3,1.054,65],[0,0,-1],1).length,'missing pastry case');
    }
  }else if(market){
    for(const k of [-1,1])for(let j=0;j<8;j++){
      const u=38+k*(j+.33);
      assert(topAt(3,u,128)>6.514);
      assert(topAt(3,u,128)>topAt(3,u,129.582));
      assert(topAt(3,u,130.47)>topAt(0,u,130.47));
    }
    for(const u of [32,36,42.5])assert(cast([meshes[1]],[u,.531,134],[0,0,-1],.5).length);
  }else if(zone==='bondhouse'){
    const run=7.434;
    for(let j=0;j<3;j++){
      const a=21-run+j*run*2/3;
      assert(topAt(0,184,a+.09)>topAt(0,184,a+4.61)+1.58);
      assert(cast([meshes[3]],[184,5.12,a-1],[0,0,1],1.1).length);
    }
    assert.equal(shell.vents.length,2);
    for(const [x,y,z] of shell.vents)assert(cast([meshes[1]],[x,y+.2,z],[0,-1,0],.3).length);
  }else{
    assert.equal(shell.vents.length,0);
    const x=46.5,z=33.152;
    assert(topAt(1,x,z)>10.29);
    // Probe every individual window through a 24-bay drum.
    for(let j=0;j<24;j++){
      const a=(j+.25)*Math.PI/12,dx=Math.cos(a),dz=Math.sin(a);
      assert(cast([meshes[3]],[x+dx*5.1,5.768,z+dz*5.1],[-dx,0,-dz],1.75).length);
      const top=r=>topAt(1,x+dx*r,z+dz*r);
      assert(top(1)>top(2.75)&&top(2.75)>top(3.771));
    }
    for(const k of [-1,1])for(const u of [2.039,4.129]){
      assert(cast([meshes[1]],[x+k*u,1.156,41],[0,0,-1],1.5).length,'missing column');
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
  assert.deepEqual([doors,glass,glazedCells.size],shop||market?[8,8,6]:[8,8,8]);
  for(const mesh of meshes)mesh.geometry.dispose();
  console.log(zone,area,'covered cells',doors,'door cells',glass,'window faces',stages.size,'stages of roof ice');
}
material.dispose();
