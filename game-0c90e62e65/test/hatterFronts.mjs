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
  hatter:['HATS',30.5,2.872,31.435,6.57,.75,'#704937'],
  inspection:['INSPECTION',144.5,2.718,105.674,6.94,.69,'#155768']
};
for(const [zone,id,area,nWindows,nVents] of [
  ['hatter',14,45,2,0],['inspection',32,190,10,0],['isolation',41,170,10,2],
  ['kilnRow',20,81,4,1],['linden',43,80,4,2],['lodgeGate',30,72,4,1]
]){
  const count=1;
  const part=parts.find(p=>p.q?.id===zone),{x0,x1,y0,y1}=part.q;
  assert.deepEqual([part.id,part.count,part.tiles.length],[id,count,area]);
  const walls=map.floors[0].walls.cells.slice();
  const shell=elevation(map,part,roof(map,part,plan.which));
  assert.equal(shell.steel,!['linden','kilnRow'].includes(zone));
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
  assert(stages.size>11);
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
    const over=.85;
    assert(bounds.min.x>x0-over&&bounds.max.x<x1+1+over);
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
  assert(shell.deposit.load.length>1300);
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
  for(const [u,h,v] of shell.vents)assert(cast([meshes[1]],[u,h+.05,v],[0,-1,0],.33).length);
  const fromStreet=(k,x,y,z,d)=>cast([meshes[k]],[x,y,z],[0,0,-1],d).length;
  if(zone==='hatter'){
    for(const k of [-1,1]){
      const u=30.5+3*k;
      // Each of the three stands carries a hat and a brass band.
      for(let j=-1;j<=1;j++){
        const y=1.141+.251*Math.sin(j*3.89+(k>0?1.47:0));
        assert(fromStreet(1,u+j*.726,y+.061,32,.37));
      }
      assert(fromStreet(3,30.5+k*2.236,4.874,32,1));
    }
    assert(topAt(0,30.5,28.5)>5.931);
  }else if(zone==='inspection'){
    assert(fromStreet(1,144.5-1.674,1.23,106,.416));
    for(const u of [140.739,148.761])assert(fromStreet(3,u,1.479,106,.828));
    for(const k of [-1,1]){
      assert(topAt(1,144.5+k*7.575,100)>7.844);
      assert(fromStreet(3,144.5+k*4.1,5.427,102,.839));
    }
  }else if(zone==='isolation'){
    for(const k of [-1,1]){
      const u=59.5+k*4.879;
      assert(topAt(1,u,127.964)>5.967);
      assert(fromStreet(1,u,4.677,130.19,.376));
    }
    assert(fromStreet(1,60,2.927,135,.502));
  }else if(zone==='kilnRow'){
    assert(topAt(1,86.5,43.5)>10.119);
    assert(fromStreet(1,86.5,5.076,46,.614));
    assert(!fromStreet(1,86.5,9.502,46,.614));
    assert(fromStreet(1,89.5,1.208,49,.526));
    for(let j=-2;j<=2;j++)assert(fromStreet(1,83.5+.458*j,.594,49,.479));
  }else if(zone==='linden'){
    for(const u of [77.5,84.5])assert(fromStreet(3,u,1.147,137,.548));
    assert(topAt(1,81.831,136.341)>5.433);
    // No projecting plaster between the slopes of the tiled cross gable.
    for(const k of [-1,1])for(let j=0;j<7;j++)for(const t of [.12,.52,.89]){
      const u=1.716*(j+t)/7;
      if(u<.135)continue;
      const surface=3.169+1.103+.75*(1.716-u)+.109*.625;
      assert(Math.abs(topAt(1,81.831+k*u,135.91)-surface)<.003,'uneven gable top '+k+' '+u);
    }
    assert(fromStreet(3,81.831,3.808,137,.429));
    for(const k of [-1,1])assert(topAt(0,81,132)>topAt(0,81,132+4*k)+2.16);
  }else{
    assert(fromStreet(3,32.5,1.21,93,.621));
    assert(topAt(1,39.323,92.766)>1.203);
    assert(fromStreet(1,39.154,2.852,94,1.311));
    assert(topAt(0,35.5,88)>5.48);
    assert(topAt(0,35.5,91.8)<3.48);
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
  assert.deepEqual([doors,glass,glazedCells.size],[8,nWindows,nWindows-(['inspection','isolation'].includes(zone)?2:0)]);
  for(const mesh of meshes)mesh.geometry.dispose();
  console.log(zone,area,'covered cells',doors,'door cells',glass,'window faces',stages.size,'stages of roof ice');
}
material.dispose();
