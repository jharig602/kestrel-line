import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {fixedCrossingSigns} from '../client/render/crossingKit.js';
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
const fixtures=mapFixtures(map,0);
const names={print:['CORDON   PRINT   WORKS',18.5,8.93,52.721,10.94,.664,'#54271d'],stationer:['PAPER   &   INK',26,2.872,65.435,7.3,.75,'#1d5150']};
for(const [zone,id,name,area,nWindows,nVents,count] of [
  ['posthouse',31,'Toll Office',112,6,0,1],['print',17,'Print Works',437,54,1,4],
  ['rectory',2,'Old Rectory',88,6,4,1],['scale',13,'Weigh Office',150,10,0,1],
  ['stable',3,'Stables',90,8,0,1],['stationer',27,'Telegraph Office',90,4,0,1]
]){
  const part=parts.find(p=>p.q?.id===zone),{x0,x1,y0,y1}=part.q;
  assert.deepEqual([part.id,part.count,part.tiles.length],[id,count,area]);
  assert.equal(part.q.name,name);
  const floors=map.floors.slice(0,count);
  const walls=floors.map(f=>f.walls.cells.slice());
  if(count===4){
    assert.deepEqual(map.zones.filter(q=>q.id.startsWith('print-level-')).map(q=>q.name),
      ['Typesetting','Bindery','Print Archive']);
  }
  const shell=elevation(map,part,roof(map,part,plan.which));
  assert.equal(shell.steel,!['posthouse','rectory','stationer'].includes(zone));
  assert.equal(shell.vents.length,nVents);
  for(const [i,f] of floors.entries())assert.deepEqual(walls[i],f.walls.cells);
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
    for(const [otherName,ox,oy,oz,ow] of fixedCrossingSigns){
      if(Math.abs(oz-y1-1)<2)assert(ox+ow/2<=x0||ox-ow/2>=x1+1,zone+' overlaps '+otherName);
    }
    if(zone==='print')assert(shell.sign[2]>=3*FLOOR_H+2.18);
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
  const lights=fixtures.filter(l=>l.zone===zone&&l.kind==='porch');
  assert.equal(lights.length,2);
  for(const l of lights){
    assert.equal(l.fixture,'pack');
    for(const h of [-.1,0,.1]){
      const hits=cast(meshes,[l.x+l.dx,l.up+h,l.y+l.dy],[-l.dx,0,-l.dy],1.126);
      assert(!hits.length,'cladding intersects side lamp');
    }
  }
  const topAt=(m,x,z)=>cast([meshes[m]],[x,32,z],[0,-1,0],32)[0]?.point.y;
  for(const [u,h,v] of shell.vents)assert(cast([meshes[1]],[u,h+.05,v],[0,-1,0],.33).length);
  const fromStreet=(k,x,y,z,d)=>cast([meshes[k]],[x,y,z],[0,0,-1],d).length;
  if(zone==='posthouse'){
    for(const u of [186.5,197]){
      assert(fromStreet(1,u,2.914,103,.71));
      assert(fromStreet(3,u,1.548,103,.767));
    }
    assert(topAt(1,192.561,101.582)>5.487);
  }else if(zone==='print'){
    const u=18.5-.31*23,v=42.5-.24*19;
    assert(topAt(1,u,v)>24.947);
    assert(topAt(1,18.5,42.5)>13.121);
    for(const k of [-1,1])for(const j of [-1,1])
      assert(topAt(3,18.5+k*5.688,42.5+j*(19+.964)/3+1.482)>10.46);
    assert(fromStreet(1,19.5,2.838,53.5,.674));
  }else if(zone==='rectory'){
    for(const k of [-1,1])for(const j of [-1,1])
      assert(topAt(1,51.5+k*4.574+j*.388,9)>8.879);
    assert(fromStreet(3,52,3.364,14,.779));
    assert(topAt(1,52,14.182)>4.211);
  }else if(zone==='scale'){
    assert(fromStreet(1,217,1.434,36,.521));
    for(const k of [-1,1])assert(fromStreet(1,217+k*1.316,1.369,36,.379));
    assert(topAt(1,212.941,28.522)>6.652);
    assert(fromStreet(3,212.941,5.767,31,.961));
  }else if(zone==='stable'){
    for(const u of [94,99])assert(fromStreet(1,u,1.387,17,.83));
    assert(topAt(1,96.5,9.819)>7.319);
    assert(topAt(0,96.5,11)>topAt(0,100.5,11)+1.798);
    assert(fromStreet(3,96.5,4.012,17,.71));
    for(const i of frozen)assert(Math.abs(shell.bits.p[3*i]-96.5)>4.78);
  }else{
    for(const k of [-1,1])assert(topAt(1,26+k*2.951,60.5)>8.949);
    for(let i=-3;i<=3;i++)assert(fromStreet(1,29.5+.304*i,.784,66,.476));
    for(let i=-4;i<=4;i++)assert(fromStreet(1,22.5+.246*i,.844,66,.253));
    for(const u of [-1.256,-.586,.586,1.256])
      assert(topAt(1,26,60.5+u)>8.36);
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
  assert.deepEqual([doors,glass,glazedCells.size],[8,nWindows,nWindows-(['stable','scale'].includes(zone)?2:0)]);
  for(const mesh of meshes)mesh.geometry.dispose();
  console.log(zone,area,'covered cells',doors,'door cells',glass,'window faces',stages.size,'stages of roof ice');
}
material.dispose();
