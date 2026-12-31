// Verify all seven Checkpoint shells, including both warehouse floors.
import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {MAT} from '../shared/sim/materials.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof,roofSnowIndices} from '../client/render/roofs.js';
import {THREE,WALL_H,FLOOR_H} from '../client/render/surface.js';
import {mapFixtures} from '../client/render/mapFixtures.js';
import {fixedCrossingSigns,signage} from '../client/render/crossingKit.js';
import {fitDeposit} from '../client/render/roofDeposits.js';

const map=loadMap('checkpoint'),plan=buildings(map),parts=sections(map,plan),lights=mapFixtures(map,0);
const saved=map.floors.slice(0,2).map(f=>f.walls.cells.slice());
const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
const ray=(from,dir,len,targets)=>new THREE.Raycaster(new THREE.Vector3(...from),new THREE.Vector3(...dir),0,len)
  .intersectObjects(targets,false)[0]?.point;
const profiles=[
  ['toll',21,110,'TOLL',0,10],
  ['trades',38,120,'FIELD SERVICE',2,10],
  ['warden',36,96,'WARDEN',4,6],
  ['warehouse',7,465,'NORTH LINE   •   TRANSIT',0,26],
  ['watch',34,140,null,0,10],
  ['weaver',26,80,'LINEN',0,4],
  ['wool',37,81,'WOOL STORE',2,4]
];
for(const [zone,id,cells,title,vents,windows] of profiles){
  const section=parts.find(p=>p.q?.id===zone),{x0,x1,y0,y1}=section.q;
  const levels=zone==='warehouse'?2:1;
  assert.deepEqual([section.id,section.count,section.tiles.length],[id,levels,cells]);
  const shell=elevation(map,section,roof(map,section,plan.which));
  for(const b of [shell.skin,shell.facade,shell.panes,shell.bits]){
    // Float conversion must preserve the facing of the sheet and trim.
    const pos=Float32Array.from(b.p), V=new THREE.Vector3();
    const vec=j=>new THREE.Vector3().fromArray(pos,3*b.i[j]);
    for(let i=0;i<b.i.length;i+=3){
      const a=vec(i),cross=vec(i+1).sub(a).cross(vec(i+2).sub(a));
      assert(cross.dot(V.fromArray(b.n,b.i[i]*3))>0,zone+' inverted face '+i+' at '+a.toArray());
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
    if(zone==='warehouse'){
      // The old freestanding board cut through the two awnings. The
      // lettering must be on the upper wall and leave no duplicate below.
      assert(y>4.4 && y+h<6.2);
      for(const [text,cx,,cz,width] of fixedCrossingSigns){
        assert.notEqual(text,title);
        assert(Math.abs(cx-x)>(w+width)/2 || Math.abs(cz-z)>3,text);
      }
      if(!fixedCrossingSigns.length)signage(null,()=>assert.fail('empty sign mesh'),null,[]);
    }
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
  const X=(x0+x1+1)/2,Z=(y0+y1+1)/2;
  if(zone==='toll')assert(top(X,Z)>top(X+2,Z)+1.5);
  if(zone==='trades')assert(top(X,Z-4)>top(X,Z+4)+1.3);
  if(zone==='warden')assert(top(X+4.56,Z)>top(X,Z)+1.1);
  if(zone==='warehouse')assert(top(X,Z-1.55)>top(X,Z+1.95)+1.24);
  if(zone==='watch')assert(top(X-1.25,Z-.314)>10);
  if(zone==='weaver')assert(top(X,Z-1.25)>top(X,Z+2)+1.26);
  if(zone==='wool')assert(top(X+2.381,Z)>top(X,Z)+.4);
  for(const m of meshes)m.geometry.dispose();
  console.log(zone,cells,'roof cells and',panes,'clear window faces,',doors,'clear door cells');
}
material.dispose();
