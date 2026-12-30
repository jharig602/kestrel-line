// Keep a clear path through all the existing openings, even into the
// Night Court. Exercise the same shell used by the cutaway.
import assert from 'node:assert/strict';
import {fixedCrossingSigns} from '../client/render/crossingKit.js';
import {loadMap} from '../shared/world/maps/index.js';
import {MAT} from '../shared/sim/materials.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof,roofSnowIndices} from '../client/render/roofs.js';
import {THREE,WALL_H,FLOOR_H} from '../client/render/surface.js';
import {mapFixtures} from '../client/render/mapFixtures.js';
import {fitDeposit} from '../client/render/roofDeposits.js';

const map=loadMap('checkpoint'),plan=buildings(map),parts=sections(map,plan),lights=mapFixtures(map,0);
const saved=map.floors.slice(0,2).map(f=>f.walls.cells.slice());
const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
const ray=(from,dir,len,targets)=>new THREE.Raycaster(new THREE.Vector3(...from),new THREE.Vector3(...dir),0,len)
  .intersectObjects(targets,false)[0]?.point;
const profiles=[
  ['mail',23,180,'PARCEL OFFICE',0,8],
  ['motorpool',42,153,'MOTOR POOL',3,6],
  ['orchard',1,80,null,2,4],
  ['pension',12,121,'PENSION No. 4',0,8],
  ['police',24,140,'NIGHT COURT',0,10],
  ['post',22,108,'GUARD POST',0,6]
];
for(const [zone,id,cells,title,vents,windows] of profiles){
  const section=parts.find(p=>p.q?.id===zone),{x0,x1,y0,y1}=section.q;
  for(const [name,x,y,z,w] of fixedCrossingSigns){
    if(Math.abs(z-y1-1)<2)assert(x+w/2<=x0||x-w/2>=x1+1,zone+' overlaps '+name);
  }
  const levels=zone==='customs'?2:1;
  assert.deepEqual([section.id,section.count,section.tiles.length],[id,levels,cells]);
  const shell=elevation(map,section,roof(map,section,plan.which));
  if(zone==='orchard'){
    // Test after float conversion, including both narrow last courses.
    const b=shell.skin, pos=Float32Array.from(b.p), V=new THREE.Vector3();
    const vec=j=>new THREE.Vector3().fromArray(pos,3*b.i[j]);
    for(let i=0;i<b.i.length;i+=3){
      const a=vec(i),cross=vec(i+1).sub(a).cross(vec(i+2).sub(a));
      assert(cross.dot(V.fromArray(b.n,b.i[i]*3))>0,'inverted cottage slate '+i);
    }
  }
  const meshes=[shell.skin,shell.bits,shell.facade,shell.panes].map(b=>{
    assert(b.p.length>0&&b.n.length===b.p.length&&b.uv.length*3===b.p.length*2);
    for(const a of [b.p,b.n,b.uv,b.c])assert(a.every(Number.isFinite));
    assert(b.i.length%3===0&&b.i.every(n=>n>=0&&n<b.p.length/3));
    return new THREE.Mesh(b.build(),material);
  });
  const {bits}=shell;
  assert.equal(roofSnowIndices(bits.iceRanges,0),0);
  assert.equal(roofSnowIndices(bits.iceRanges,1),bits.frozen.length);
  assert(bits.frozen.every(i=>i>=0&&i<bits.p.length/3));
  let previous=0;
  for(let j=1;j<=100;j++){
    const count=roofSnowIndices(bits.iceRanges,j/100);
    assert(count>=previous);
    previous=count;
  }
  assert.equal(shell.vents.length,vents);
  const top=(x,z,target=meshes)=>ray([x,28,z],[0,-1,0],28,target)?.y??-Infinity;
  for(let x=x0;x<=x1;x++)for(let z=y0;z<=y1;z++){
    assert.equal(plan.which[z*map.w+x],id);
    assert(top(x+.5,z+.5,[meshes[0]])>FLOOR_H*levels,zone+' missing roof at '+[x,z]);
  }
  if(title){
    const [name,x,y,z,w,h]=shell.sign;
    assert.equal(name,title);
    for(let i=-13;i<=13;i++)for(let j=0;j<6;j++){
      const hit=ray([x+i*w/27,y+(j+.5)*h/6,z+2.5],[0,0,-1],2.5,meshes);
      assert(!hit,zone+' obstructed sign '+hit?.toArray());
    }
  }else assert(!shell.sign);
  for(const l of lights.filter(o=>o.zone===zone&&o.kind==='porch')){
    const p=ray([l.x+l.dx,l.up,l.y+l.dy],[-l.dx,0,-l.dy],1.126,meshes);
    assert(!p,zone+' obstructed lamp '+p?.toArray());
  }
  let doors=0,panes=0;
  for(let floor=0;floor<levels;floor++){
    const walls=map.floors[floor].walls.cells;
    assert.deepEqual(walls,saved[floor]);
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      for(let j=dx?y0:x0;j<=(dx?y1:x1);j++){
        const x=dx?(dx<0?x0:x1):j,z=dz?(dz<0?y0:y1):j;
        const kind=walls[z*map.w+x];
        if(kind!==MAT.OPEN&&kind!==MAT.GLASS)continue;
        if(kind===MAT.OPEN)doors++;else panes++;
        for(const u of [-.45,0,.45])for(const height of kind===MAT.OPEN?[.08,.86,1.39,WALL_H-.03]:[.86,1.22,1.765]){
          const start=[x+.5+2*dx+u*dz,height+floor*FLOOR_H,z+.5+2*dz+u*dx];
          const p=ray(start,[-dx,0,-dz],2,meshes);
          assert(!p,zone+' blocked opening at '+p?.toArray());
        }
      }
    }
  }
  assert.deepEqual([doors,panes],[8,windows]);
  const {mesh,settle}=fitDeposit(map,shell.deposit,material);
  const pos=mesh.geometry.attributes.position;
  const i=shell.deposit.load.indexOf(Math.max(...shell.deposit.load)),topOfPack=()=>pos.getY(i);
  const bare=topOfPack();settle(16);const partial=topOfPack();settle(64);
  assert(topOfPack()>partial&&partial>bare);
  assert(shell.deposit.load.every(d=>d>=0&&d<.42));
  settle(0);assert.equal(topOfPack(),bare);assert(!mesh.visible);
  mesh.geometry.dispose();
  if(zone==='mail')assert(top(43.5,52)>top(43.5,47.5)+1.4);
  if(zone==='motorpool')assert(top(145.23,130.5)>top(139.5,130.5)+.46);
  if(zone==='orchard')assert(top(10,8)>top(10,10.5)+1.1);
  if(zone==='pension')assert(top(85.5,29.5)>top(85.5,34.5)+.58);
  if(zone==='police')assert(top(80.185,58)>top(77,58)+1);
  if(zone==='post')assert(top(220.778,45.838)>top(223.8,45.8)+1.8);
  for(const m of meshes)m.geometry.dispose();
  console.log(zone,cells,'roof cells and',panes,'clear window faces,',doors,'clear door cells');
}
material.dispose();
