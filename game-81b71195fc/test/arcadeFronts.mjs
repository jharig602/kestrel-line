// Keep a clear path through all the existing openings, even into the
// upper Registry Office. Exercise the same shell used by the cutaway.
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
  ['bookshop',10,90,'BOOKS',2,4],
  ['chemist',5,108,'PHARMACY',0,6],
  ['cinema',15,270,'AURORA CINEMA',6,0],
  ['clockhouse',4,120,null,0,6],
  ['coach',29,165,'COACH DEPOT',0,8],
  ['customs',18,444,'CUSTOMS HALL',0,32]
];
for(const [zone,id,cells,title,vents,windows] of profiles){
  const section=parts.find(p=>p.q?.id===zone),{x0,x1,y0,y1}=section.q;
  // A separate board just in front of the wall can mask a moving sign.
  for(const [name,x,y,z,w] of fixedCrossingSigns){
    if(Math.abs(z-y1-1)<2)assert(x+w/2<=x0||x-w/2>=x1+1,zone+' overlaps '+name);
  }
  const levels=zone==='customs'?2:1;
  assert.deepEqual([section.id,section.count,section.tiles.length],[id,levels,cells]);
  const shell=elevation(map,section,roof(map,section,plan.which));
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
  if(zone==='bookshop')assert(top(10,20.5)>6.6&&top(10,20.5)>top(10,23.5));
  if(zone==='chemist')assert(top(79.239,12.5)>6&&top(84.761,12.5)>6);
  if(zone==='cinema')assert(top(67,34)>top(71,34)+.48);
  if(zone==='clockhouse')assert(top(66,16)>21);
  if(zone==='coach')assert(top(65.5,88.5)>top(65.5,85)+1);
  if(zone==='customs')assert(top(163.5,42)>top(165.5,45)+.84);
  for(const m of meshes)m.geometry.dispose();
  console.log(zone,cells,'roof cells and',panes,'clear window faces,',doors,'clear door cells');
}
material.dispose();
