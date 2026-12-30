// Test the next five Freight Yard shells and the hold's two live decks.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {MAT} from '../shared/sim/materials.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof,roofSnowIndices} from '../client/render/roofs.js';
import {THREE,WALL_H,FLOOR_H} from '../client/render/surface.js';
import {mapFixtures} from '../client/render/mapFixtures.js';
import {fitDeposit} from '../client/render/roofDeposits.js';

const map=loadMap('freight'),plan=buildings(map),parts=sections(map,plan),lights=mapFixtures(map,0);
const saved=map.floors.slice(0,3).map(f=>f.walls.cells.slice());
const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
const ray=(from,dir,len,targets)=>new THREE.Raycaster(new THREE.Vector3(...from),new THREE.Vector3(...dir),0,len)
  .intersectObjects(targets,false)[0]?.point;
const levelSource=readFileSync(new URL('../client/render/level.js',import.meta.url),'utf8');
for(const label of ['WHEEL   FOUNDRY','WEST   DISPATCH'])assert(!levelSource.includes(label));
assert(levelSource.includes('DRY DOCK   9'));
const shelter=levelSource.slice(levelSource.indexOf('const { skin, bits, vents, steel'),levelSource.indexOf('roofs.push(...canopies)'));
assert.equal((shelter.match(/m\.castShadow\s*=\s*m\.receiveShadow\s*=\s*true/g)||[]).length,2);
assert(shelter.includes('signage(bits,mount')&&shelter.includes('fitDeposit(map,deposit,material)'));
const profiles=[
  ['hold',6,192,null,0,12],
  ['luggage',21,143,'LEFT LUGGAGE',0,8],
  ['net',7,110,'NET LOFT',0,6],
  ['netaid',1,225,'PORT INFIRMARY',1,8],
  ['parcels',15,150,'DEAD LETTER OFFICE',2,10]
];
for(const [zone,id,cells,title,vents,windows] of profiles){
  if(process.argv.length>2&&!process.argv.includes(zone))continue;
  const section=parts.find(p=>p.q?.id===zone),{x0,x1,y0,y1}=section.q;
  const levels=zone==='hold'?2:1;
  assert.deepEqual([section.id,section.count,section.tiles.length],[id,levels,cells]);
  const shell=elevation(map,section,roof(map,section,plan.which));
  for(const b of [shell.skin,shell.facade,shell.panes,shell.bits]){
    // Float conversion must preserve the facing of the sheet and trim.
    const pos=Float32Array.from(b.p), V=new THREE.Vector3();
    const triangles=b.frozen?b.i.concat(b.frozen):b.i;
    const vec=j=>new THREE.Vector3().fromArray(pos,3*triangles[j]);
    for(let i=0;i<triangles.length;i+=3){
      const a=vec(i),cross=vec(i+1).sub(a).cross(vec(i+2).sub(a));
      assert(cross.dot(V.fromArray(b.n,triangles[i]*3))>0,zone+' inverted face '+i+' at '+a.toArray());
    }
  }
  const meshes=[shell.skin,shell.bits,shell.facade,shell.panes].map(b=>{
    assert(b.p.length>0&&b.n.length===b.p.length&&b.uv.length*3===b.p.length*2);
    for(const a of [b.p,b.n,b.uv,b.c])assert(a.every(Number.isFinite));
    assert(b.i.length%3===0&&b.i.every(n=>n>=0&&n<b.p.length/3));
    return new THREE.Mesh(b.build(),material);
  });
  const {bits}=shell;
  for(const m of meshes){
    const bounds=new THREE.Box3().setFromObject(m);
    assert(bounds.min.x>x0-1&&bounds.max.x<x1+2,zone+' width');
    assert(bounds.min.z>y0-.91&&bounds.max.z<y1+3.4,zone+' depth');
    assert(bounds.max.y<(zone==='hold'?7.7:13));
  }
  assert(bits.iceRanges.length>=9&&bits.frozen.length>0);
  for(let i=1;i<bits.iceRanges.length;i++){
    assert(bits.iceRanges[i].end>bits.iceRanges[i-1].end);
    assert(bits.iceRanges[i].threshold>=bits.iceRanges[i-1].threshold);
  }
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
  const top=(x,z,target=meshes)=>ray([x,42,z],[0,-1,0],42,target)?.y??-Infinity;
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
  const lamps=lights.filter(o=>o.zone===zone&&o.kind==='porch');
  assert.equal(lamps.length,2);
  for(const l of lamps)for(const dh of [-.099,0,.099]){
    const p=ray([l.x+l.dx,l.up+dh,l.y+l.dy],[-l.dx,0,-l.dy],1.126,meshes);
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
  assert.deepEqual([doors,panes],[zone==='hold'?12:8,windows]);
  const {mesh,settle}=fitDeposit(map,shell.deposit,material);
  assert(mesh.castShadow&&mesh.receiveShadow);
  assert(!mesh.visible);
  const pos=mesh.geometry.attributes.position;
  const i=shell.deposit.load.indexOf(Math.max(...shell.deposit.load)),topOfPack=()=>pos.getY(i);
  const base=pos.array.slice();
  const bare=topOfPack();
  settle(16);
  const mid=pos.array.slice(),partial=topOfPack();
  settle(64);
  const version=pos.version;
  settle(64);assert.equal(pos.version,version);
  for(let j=0;j<pos.count;j++){
    const k=3*j;
    assert.equal(pos.getX(j),base[k]);
    assert.equal(pos.getZ(j),base[k+2]);
    assert(base[k+1]<mid[k+1]&&mid[k+1]<pos.getY(j));
    if(zone==='hold')assert(pos.getY(j)<7.7,'deep snow contacts the spreader');
  }
  assert(topOfPack()>partial&&partial>bare);
  assert(mesh.visible&&pos.count>300);
  const normal=mesh.geometry.attributes.normal;
  for(let j=0;j<normal.count;j++)assert(normal.getY(j)>0,zone+' deposit orientation');
  const full=topOfPack();
  settle(32);assert(topOfPack()<full&&topOfPack()>partial);
  settle(16);assert.equal(topOfPack(),partial);
  assert(shell.deposit.load.every(d=>d>=0&&d<.42));
  settle(0);assert.equal(topOfPack(),bare);assert(!mesh.visible);
  assert.deepEqual(pos.array,base);
  mesh.geometry.dispose();
  const X=(x0+x1+1)/2,Z=(y0+y1+1)/2;
  for(const [u,y,v] of shell.vents)assert(Math.abs(top(u,v)-y)<.2,zone+' disconnected vent');
  if(zone==='hold'){
    // Lowest point of the dock assembly is the spreader at y=8.
    const gantry=readFileSync(new URL('../client/render/dockNine.js',import.meta.url),'utf8');
    assert(gantry.includes('b.box(X-2,8,37,3.47,.58,1.74'));
    assert(top(X,Z-3.33)>top(X,Z)+.15);
    for(const s of [-1,1])assert(top(X+s*6.336,Z)>5.4);
  }
  if(zone==='luggage'){
    assert(top(X,Z)>top(X-4.5,Z)+1.216);
    assert(top(X+.241,Z,[meshes[3]])>5.932);
  }
  if(zone==='net'){
    assert(top(X,Z)>6.94);
    for(const s of [-1,1])assert(top(X+s*4,Z)<5.02);
    assert(top(X,y1+2.819)>5.93);
  }
  if(zone==='netaid'){
    for(let j=-1;j<=1;j++)assert(top(X+j*4.346,Z+3.243)>7.08);
    assert(top(X+4.913,Z-3.868)>8.72);
  }
  if(zone==='parcels'){
    assert(top(X,Z)>8.83);
    assert(top(X,Z,[meshes[3]])>8.07);
    for(const s of [-1,1])assert(top(X+s*5.156,Z-.723)>8.067);
  }
  for(const m of meshes)m.geometry.dispose();
  console.log(zone,cells,'roof cells and',panes,'clear window faces,',doors,'clear door cells');
}
material.dispose();
