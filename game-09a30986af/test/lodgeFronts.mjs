// Resort buildings. Structural checks include camera apertures, lamps, roof coverage and progressive thaw.
import {boards} from '../client/render/districtDetails.js';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {lineOfSight,circleFits} from '../shared/sim/grid.js';
import {MAT} from '../shared/sim/materials.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof,roofSnowIndices} from '../client/render/roofs.js';
import {THREE,WALL_H,FLOOR_H} from '../client/render/surface.js';
import {mapFixtures} from '../client/render/mapFixtures.js';
import {fitDeposit} from '../client/render/roofDeposits.js';

const map=loadMap('resort'),plan=buildings(map),parts=sections(map,plan),lights=mapFixtures(map,0);
const saved=map.floors.map(f=>f.walls.cells.slice());
const decks=map.floors.map(f=>f.deck.slice());
const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
const ray=(from,dir,len,targets)=>new THREE.Raycaster(new THREE.Vector3(...from),new THREE.Vector3(...dir),0,len)
  .intersectObjects(targets,false)[0]?.point;
const levelSource=readFileSync(new URL('../client/render/level.js',import.meta.url),'utf8');
const shelter=levelSource.slice(levelSource.indexOf('const { skin, bits, vents, steel'),levelSource.indexOf('roofs.push(...canopies)'));
assert.equal((shelter.match(/m\.castShadow\s*=\s*m\.receiveShadow\s*=\s*true/g)||[]).length,2);
assert(shelter.includes('signage(bits,mount')&&shelter.includes('fitDeposit(map,deposit,material)'));
assert.equal(boards.resort.length,4);
const profiles=[
  ['lodge',18,187,'SKI  PATROL',1,8,1,2,1,8],
  ['nursery',9,228,'SKI  SCHOOL',0,8,1,2,1,8],
  ['rental',10,176,null,0,6,1,2,1,8],
  ['rinkaid',15,165,'FIRST  AID',1,8,1,2,1,8]
];
for(const [zone,id,cells,title,vents,windows,levels,lampCount,headers,exits] of profiles){
  if(process.argv.length>2&&!process.argv.includes(zone))continue;
  const section=parts.find(p=>p.q?.id===zone),{x0,x1,y0,y1}=section.q;
  assert.deepEqual([section.id,section.count,section.tiles.length],[id,levels,cells]);
  const footprint=section.tiles.slice();
  const shell=elevation(map,section,roof(map,section,plan.which));
  assert.deepEqual(section.tiles,footprint);
  assert.equal(new Set(section.tiles).size,cells);
  assert.equal(cells,(x1-x0+1)*(y1-y0+1));
  assert.equal(shell.steel,['nursery','rental'].includes(zone),zone+' roofing material');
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
    assert(bounds.max.y<(12));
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
    const height=top(x+.5,z+.5,[meshes[0]]);
    assert(height>FLOOR_H*levels,zone+' missing roof at '+[x,z]);
  }
  if(title){
    const [name,x,y,z,w,h]=shell.sign;
    assert.equal(name,title);
    assert(!boards.resort.some(([text])=>text===title));
    assert.equal(profiles.filter(p=>p[3]===title).length,1);
    assert(!levelSource.includes(title),'duplicate level sign '+title);
    for(let i=-13;i<=13;i++)for(let j=0;j<6;j++){
      const hit=ray([x+i*w/27,y+(j+.5)*h/6,z+2.5],[0,0,-1],2.5,meshes);
      assert(!hit,zone+' obstructed sign '+hit?.toArray());
    }
  }else assert(!shell.sign);
  const lamps=lights.filter(o=>o.zone===zone&&o.kind==='porch');
  assert.equal(lamps.length,lampCount);
  const header=lamps.filter(l=>l.fixture==='existing');
  assert.equal(header.length,headers);
  if(headers===2)assert.deepEqual(header.map(a=>a.dy).sort(),[-1,1]);
  for(const l of lamps){
    if(l.fixture==='existing'){
      const hit=ray([l.x,l.up,l.y+l.dy],[0,0,-l.dy],1,meshes);
      assert(hit&&Math.abs(hit.z-l.y-.056*l.dy)<.001,zone+' missing or covered headlamp');
      const i=bits.c.findIndex((c,i)=>!(i%3)&&c===7&&Math.abs(bits.p[i]-l.x)<.57&&Math.abs(bits.p[i+2]-l.y)<.06);
      assert(i>=0,zone+' no header glass at light source');
    }else for(const dh of [-.099,0,.099]){
      const p=ray([l.x+l.dx,l.up+dh,l.y+l.dy],[-l.dx,0,-l.dy],1.126,meshes);
      assert(!p,zone+' obstructed lamp '+p?.toArray());
    }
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
        const grid=map.floors[floor].walls;
        assert.equal(circleFits(grid,x+.5,z+.5,.35),kind===MAT.OPEN);
        assert(lineOfSight(grid,x+.5+dx*.66,z+.5+dz*.66,x+.5-dx*.37,z+.5-dz*.37),zone+' hidden opening');
        if(kind===MAT.OPEN)doors++;else panes++;
        for(const u of [-.45,0,.45])for(const height of kind===MAT.OPEN?[.08,.86,1.39,WALL_H-.03]:[.86,1.22,1.765]){
          const start=[x+.5+2*dx+u*dz,height+floor*FLOOR_H,z+.5+2*dz+u*dx];
          const p=ray(start,[-dx,0,-dz],2,meshes);
          assert(!p,zone+' blocked opening at '+p?.toArray());
        }
      }
    }
  }
  assert.deepEqual([doors,panes],[exits,windows]);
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

  const X=(x0+x1+1)/2,Z=(y0+y1+1)/2;
  for(const [u,y,v] of shell.vents)assert(Math.abs(top(u,v)-y)<.2,zone+' disconnected vent');
  if(zone==='lodge'){
    assert(top(X,Z-2.73)>10.51,'ridge whip');
    assert(top(X,Z,[meshes[0]])>top(X+4,Z,[meshes[0]])+1.58,'gable');
  }
  if(zone==='nursery'){
    assert(top(X,Z-2.031,[meshes[0]])>6.91);
    assert(top(X,Z-2.031,[meshes[0]])>top(X,Z,[meshes[0]])+.52);
  }
  if(zone==='rental'){
    // Existing district lettering must remain visible above the original
    // porch lamp, with no second label on the new shelter.
    const signs=boards.resort.filter(([label])=>label==='SKI   RENTAL');
    assert.equal(signs.length,1);
    const [,x,y,z,w,h]=signs[0];
    for(let i=-12;i<=12;i++)for(const rise of [.33,.51,.72])
      assert(!ray([x+w*i/25,y+h*rise,z+2.5],[0,0,-1],2.5,meshes),'rental sign obscured');
    assert(top(X,Z,[meshes[0]])>5.8,'monitor cap');
    for(const k of [-1,1])assert(top(X+k*3,Z+1.138,[meshes[3]])>5.87,'monitor glazing');
  }
  if(zone==='rinkaid'){
    assert(top(X,Z)>6.4);
    assert(top(X+1,Z)>top(X+1,Z+1)+.087,'cross relief');
  }
  mesh.geometry.dispose();
  for(const m of meshes)m.geometry.dispose();
  console.log(zone,cells,'roof cells and',panes,'clear window faces,',doors,'clear door cells');
}
for(const [floor,f] of map.floors.entries()){
  assert.deepEqual(f.walls.cells,saved[floor]);
  assert.deepEqual(f.deck,decks[floor]);
}
assert.deepEqual(mapFixtures(map,0),lights);
assert(shelter.includes('roofs.push({ id: q.id, lid, group })'));
assert(shelter.includes('group.add(mesh)'));
assert(levelSource.includes('r.id === under')&&levelSource.includes('r.lid.value > 0.01'));
material.dispose();
