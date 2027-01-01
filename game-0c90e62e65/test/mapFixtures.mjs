import {roadLayout} from '../client/render/roadLayout.js';
import assert from 'node:assert/strict';
import {practice,rangeGuns} from '../shared/sim/practice.js';
import {newProfile} from '../server/profiles.js';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {MAT} from '../shared/sim/materials.js';
import {DECK} from '../shared/sim/deck.js';
import {fixtures,raidMap,setControl} from '../shared/world/controls.js';
import {Builder} from '../client/render/surface.js';
import {spotlights} from '../client/render/spotlights.js';
import {wireLights} from '../client/render/controls.js';
import {mapFixtures,buildFixture} from '../client/render/mapFixtures.js';

const supports=new Set([MAT.SHEET,MAT.CONCRETE,MAT.PLYWOOD,MAT.BRICK]);
const kinds=['street','porch','interior','ambient'];
const models=new Set();
const d=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);

// Independent clearance check against every rendered road/rail segment,
// including lanes crossing the one served by this particular head.
function street(map,l){
  const x=l.baseX,y=l.baseY;
  assert(Math.abs(Math.hypot(l.dx,l.dy)-1)<1e-7);
  assert(Math.abs((l.x-x)*l.dy-(l.y-y)*l.dx)<1e-7);
  const floor=map.floors[0];
  for(let u=Math.floor(x)-1;u<=Math.floor(x)+1;u++)for(let v=Math.floor(y)-1;v<=Math.floor(y)+1;v++){
    const i=v*map.w+u;
    assert.equal(floor.deck[i],DECK.SOLID);
    assert.equal(floor.walls.cells[i],MAT.OPEN);
    assert(!map.land.overWater?.[i]);
  }
  let nearest=Infinity;
  for(const {kind,r,points} of roadLayout(map)){
    if(!['road','trail','rail','drive'].includes(kind))continue;
    const radius=kind==='rail'?2.5:kind==='trail'?Math.max(r,2.5):r;
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[c,e]=points[i];
      const u=c-a,v=e-b;
      const t=Math.min(1,Math.max(0,((x-a-.5)*u+(y-b-.5)*v)/(u*u+v*v||1)));
      const clearance=Math.hypot(x-a-.5-t*u,y-b-.5-t*v)-radius;
      assert(clearance>.49,map.id+' footing on '+kind);
      nearest=Math.min(nearest,clearance);
    }
  }
  assert(nearest<1,'distant from lane');
}

function model(l){
  const housing=new Builder(),lens=new Builder();
  buildFixture(housing,l,lens);
  if(l.fixture==='existing'){
    assert(housing.empty&&lens.empty);
    return;
  }
  if(l.fixture!=='pipe-lens')assert(!housing.empty);
  assert(!lens.empty);
  for(const b of [housing,lens]){
    assert.equal(b.p.length,b.n.length);
    assert.equal(b.p.length,b.c.length);
    assert.equal(b.uv.length*3,b.p.length*2);
    assert.equal(b.i.length%3,0);
    for(const k of ['p','n','uv','c'])assert(b[k].every(Number.isFinite));
    for(const i of b.i)assert(Number.isInteger(i)&&i>=0&&i<b.p.length/3);
    if(l.kind==='interior')for(let j=1;j<b.p.length;j+=3)assert(b.p[j]<1.9&&b.p[j]>1.31);
  }
  for(let i=0;i<lens.c.length;i++)assert(Math.abs(lens.c[i]-l.colour[i%3])<.00001);
  assert(Math.min(...lens.p.filter((_,i)=>i%3===1))<=l.up+.02);
  assert(Math.max(...lens.p.filter((_,i)=>i%3===1))>=l.up-.02);
}

for(const level of [0,2]){
  const profile=newProfile('Lamptest');
  profile.stations.range=level;
  const map=practice(profile,rangeGuns(profile).guns[0],'Paper',17).world.map;
  const lights=mapFixtures(map,0);
  assert.equal(lights.length,2);
  for(const l of lights){
    assert(l.x<4&&l.dx===1);
    assert.equal(map.grid.cells[Math.floor(l.y)*map.w+2],MAT.PLYWOOD);
    model(l);
  }
  console.log('Practice',map.w,'metres, both backboard fixtures');
}
for(const id of mapIds()){
  const map=loadMap(id),hardware=fixtures(map);
  const totals=Object.fromEntries(kinds.map(k=>[k,0]));
  let floors=0,rooms=0;
  for(const [z,f] of map.floors.entries()){
    const existing=[...map.extracts.filter(e=>e.z===z).map(e=>({...e,exit:e})),
      ...map.marks.filter(m=>(m.z||0)===z).map(m=>({x:m.x+m.w/2,y:m.y+m.h+.3,z,mark:true})),
      ...z?[]:spotlights(map)];
    const before=structuredClone(existing),cells=f.walls.cells.slice(),deck=f.deck.slice();
    const lights=mapFixtures(map,z,existing);
    assert.deepEqual(existing,before);
    assert.deepEqual(f.walls.cells,cells);
    assert.deepEqual(f.deck,deck);
    const overlay=raidMap(map);
    const door=hardware.doors.find(t=>t.z===z);
    if(door)setControl(overlay,door,true);
    assert.deepEqual(mapFixtures(overlay,z,existing),lights,'door state changed the fixture plan');
    assert(lights.length>0);
    const seen=new Set();
    for(const l of lights){
      const label=id+' '+[l.zone,l.kind,l.x,l.y,z].join(' ');
      assert(kinds.includes(l.kind)&&l.fixture,label);
      totals[l.kind]++;models.add(l.fixture);
      const i=Math.floor(l.y)*f.w+Math.floor(l.x);
      assert.equal(f.walls.cells[i],MAT.OPEN,label);
      assert.equal(f.deck[i],DECK.SOLID,label);
      assert.equal(l.z,z);
      assert(l.r>0&&l.r<15&&l.up>0&&l.up<9&&l.power>0&&l.power<=1.6,label);
      assert(l.colour.length===3&&l.colour.every(c=>c>=0&&c<=1),label);
      assert(!seen.has(i),label);seen.add(i);
      assert(existing.every(p=>d(p,l)>1.1),label);
      if(f.basement||id==='tunnels'||id==='tram')assert.equal(l.exterior,false,label);
      if(l.kind==='street')street(map,l);
      if(l.bracket&&l.fixture!=='existing'){
        const [dx,dy]=l.bracket;
        assert.equal(dx,-l.dx);assert.equal(dy,-l.dy);
        assert(supports.has(f.walls.cells[i+dx+dy*f.w]),label);
      }
      model(l);
    }
    const zones=map.zones.filter(q=>q.z===z&&!q.openAir&&q.surface&&q.surface!=='road');
    for(const q of zones){
      assert(lights.some(l=>l.zone===q.id&&l.kind===(q.id==='hotel-balcony'?'ambient':'interior')),
        id+' unlit '+q.id);
      rooms++;
    }
    const wired=[...lights];wireLights(map,z,wired);
    if(hardware.panels.some(p=>p.z===z))assert(lights.some(l=>l.circuit));
    if(id==='blackpine'&&z<=1){
      for(const x of [38.5,32.5])assert(lights.some(l=>l.x===x&&l.y===38.819&&l.colour[0]===1));
      if(!z)assert(lights.some(l=>l.zone==='ranger'&&l.kind==='porch'&&l.y>40&&l.colour[1]<.5));
    }
    floors++;
  }
  assert(totals.street>0||id==='tunnels'||id==='tram');assert(totals.interior&&totals.porch&&totals.ambient);
  console.log(id,floors,'floors',rooms,'rooms',totals);
}
assert(models.has('pipe-lens')&&models.has('mooring')&&models.size>=12);
console.log(models.size,'fixture types');
