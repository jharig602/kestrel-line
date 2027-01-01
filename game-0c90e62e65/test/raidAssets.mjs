import {waterFixtures} from '../client/render/utilityFixtures.js';
import {fixtureRole} from '../tools/fixtureRoles.mjs';
import {BODY} from '../shared/tuning.js';
import {castRay,circleFits,lineOfSight,matAt} from '../shared/sim/grid.js';
import {MAT} from '../shared/sim/materials.js';
import {terrainInventory} from '../tools/terrainInventory.mjs';
import {trafficPlan,household,allocate} from '../client/render/trafficPlan.js';
// Exercise the live district paths, including props that use a dedicated
// renderer instead of the generic fitting. No DOM or GPU needed.
import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {ITEMS} from '../shared/items/registry.js';
import {furniture,monument,containerSkins,refit} from '../client/render/specimen.js';
import {motorPool} from '../client/render/motorPool.js';
import {outerSkins} from '../client/render/expedition.js';
import {fleet,livery} from '../client/render/districtArt.js';
import {Builder} from '../client/render/surface.js';
import {containerStyles,styles} from '../client/render/containerStyles.js';
import {container} from '../client/render/containers.js';
import {fitting} from '../client/render/fittings.js';
import {equipment} from '../client/render/outdoors.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof} from '../client/render/roofs.js';
import {vehicle,streetFurniture,port} from '../client/render/crossingKit.js';
import {cargo} from '../client/render/railPort.js';
import {cinemaSeats} from '../client/render/aurora.js';
import {landmark} from '../client/render/marks.js';
import {hardware} from '../client/render/drops.js';
import {hasEquipment} from '../client/render/equipment.js';

function validate(b,label){
  assert.ok(b.i.length>0,label+' empty');
  const count=b.p.length/3;
  assert.equal(b.n.length,b.p.length,label+' normals');
  assert.equal(b.c.length,b.p.length,label+' colours');
  assert.equal(b.uv.length,2*count,label+' UVs');
  for(const a of [b.p,b.n,b.c,b.uv])assert.ok(a.every(Number.isFinite),label+' invalid vertex');
  assert.ok(b.i.every(i=>Number.isInteger(i)&&i>=0&&i<count),label+' bad index');
}
const waterCounts={},shapes=new Map(),roles=new Set(),geometry=new Map();
let fixtures=0,boxes=0,marks=0,dedicated=0,gear=0;
const variants=new Set();
for(const id of mapIds()){
  const m=loadMap(id),order=new Map(),layout=containerStyles(m);
  if(m.light!=='dark'){
    const plan=buildings(m),booths=new Builder();
    port(booths);validate(booths,'inspection cabins');
    const named=new Set();
    for(const section of sections(m,plan)){
      if(!section.q)continue;
      const shell=elevation(m,section,roof(m,section,plan.which));
      for(const key of ['skin','bits','panes','facade']){
        if(shell[key]&&!shell[key].empty)validate(shell[key],section.q.id+' '+key);
        if(shell[key]?.frozen){
          const b=shell[key];
          assert.ok(b.frozen.length%3===0&&b.frozen.every(i=>i>=0&&i<b.p.length/3));
        }
      }
      if(shell.sign){
        assert.ok(shell.sign.slice(1,6).every(Number.isFinite));
        named.add(section.q.id);
      }
    }
    if(id==='checkpoint')for(const place of ['bank','police','bakeryRow'])assert.ok(named.has(place));
  }
  const traffic=trafficPlan(m),civilian=[...traffic.values()].filter(f=>f.body!=='patrol');
  const mirror=trafficPlan({...m,fittings:[...m.fittings].reverse()});
  assert.deepEqual(civilian.map(f=>f.body).sort(),allocate(household,civilian.length).sort());
  for(const [slot,item] of traffic){
    assert.equal(mirror.get(slot).livery,item.livery);
    assert.equal(mirror.get(slot).body,item.body);
    assert.match(item.livery,/^#[a-f0-9]{6}$/);
    assert.ok(!slot.body);
  }
  for(const slot of m.fittings){
    const f=traffic.get(slot)||slot;
    const b=new Builder(),key=[f.z,f.venue].join(':'),index=order.get(key)||0;
    order.set(key,index+1);
    assert.ok(furniture[f.kind],f.kind);b.profile=furniture[f.kind];
    if(f.roadside&&id==='checkpoint')streetFurniture(b,f);
    else if(f.motor)vehicle(b,f);
    else if(f.roadside)equipment(b,f);
    else if(id==='freight'&&!f.venue)cargo(b,f);
    else if(f.venue==='cinema')cinemaSeats(b,f);
    else fitting(b,f,id,index);
    refit(b,0,b.profile);validate(b,[id,f.kind,f.x,f.y].join('/'));fixtures++;
    const role=fixtureRole(id,f);
    if(role&&!roles.has(role)){
      // Compare at the origin, no room or placement offset and no paint.
      const sample=new Builder(),slot={...f,x:0,y:0};
      if(f.venue==='cinema')cinemaSeats(sample,slot);
      else fitting(sample,slot,id,0);
      validate(sample,role);
      const shape=JSON.stringify(sample.p.map(x=>Math.round(x*10000)));
      assert.ok(!geometry.has(shape),role+' duplicates '+geometry.get(shape));
      geometry.set(shape,role);
      roles.add(role);
    }
    if(f.kind==='pool'){
      const {name}=waterFixtures[f.venue];
      waterCounts[name]=(waterCounts[name]||0)+1;
      shapes.set(name,b.i.length);
    }
    const finishes={stone:[55],deadfall:[56,57],pool:({laundry:[42],filter:[42,45],vault:[5,45]})[f.venue]||[59],battery:[42,44,45],snowdrift:[58]}[f.kind];
    if(finishes)for(const tag of finishes)
      assert.ok(b.uv.some((x,i)=>!(i%2)&&Math.floor((x+.25)/4)===tag),f.kind+' finish '+tag);
    if(finishes||['desk','machine','screen','rack','bunk'].includes(f.kind)){
      for(let i=0;i<b.p.length;i+=3){
        assert.ok(b.p[i]>=f.x-.001&&b.p[i]<=f.x+f.w+.001,f.kind+' width');
        assert.ok(b.p[i+2]>=f.y-.001&&b.p[i+2]<=f.y+f.h+.001,f.kind+' depth');
        assert.ok(b.p[i+1]>=-.001,f.kind+' floor');
      }
    }
    if(['saloon','pickup','sedan','wreck','tow'].includes(f.kind)&&(f.roadside||f.motor)){
      if(id==='checkpoint')for(const tag of [42,43,44,45])
        assert.ok(b.uv.some((x,i)=>!(i%2)&&Math.floor((x+.25)/4)===tag),f.kind+' finish '+tag);
      for(let i=0;i<b.p.length;i+=3){
        assert.ok(b.p[i]>=f.x-.001&&b.p[i]<=f.x+f.w+.001,f.kind+' width');
        assert.ok(b.p[i+2]>=f.y-.001&&b.p[i+2]<=f.y+f.h+.001,f.kind+' depth');
      }
    }
  }
  for(const {type,x,y,rx,ry} of m.land.props){
    if(!fleet.includes(type))continue;
    const b=new Builder();b.profile=outerSkins[type];
    motorPool(b,(...a)=>b.box(...a),x+.5,y+.5,ry>rx,type,livery(type,x,y));
    refit(b,0,b.profile);validate(b,id+'/'+type);
    for(let i=0;i<b.p.length;i+=3){
      assert.ok(Math.abs(b.p[i]-x-.5)<=rx+.501,id+' '+type+' lateral bounds');
      assert.ok(Math.abs(b.p[i+2]-y-.5)<=ry+.501,id+' '+type+' longitudinal bounds');
      assert.ok(b.p[i+1]>=-.005,id+' '+type+' grounded');
    }
  }
  for(const c of m.containers){
    if(c.host)continue;
    const b=new Builder(),model=layout.get(c.id).model;
    assert.ok(containerSkins[model],model);b.profile=containerSkins[model];
    container(b,c,Math.PI*.5,model);refit(b,0,b.profile);validate(b,model);variants.add(model);boxes++;
  }
  for(const mkr of m.marks){
    assert.ok(monument[mkr.kind],mkr.kind);
    if((id==='freight'&&['gantry','shunter'].includes(mkr.kind))||mkr.kind==='paddle'||(id==='relay'&&mkr.kind==='dish')){
      dedicated++;continue;
    }
    const b=new Builder();b.profile=monument[mkr.kind];landmark(b,mkr,true);refit(b,0,b.profile);validate(b,id+'/'+mkr.kind);marks++;
    if(mkr.kind==='lorry'){
      const {x,y,w,h}=mkr;
      assert.deepEqual([w,h],[11,3]);
      for(let i=0;i<w;i++){
        const u=x+i+.5;
        for(let j=0;j<h;j++)assert.equal(matAt(m.grid,x+i,y+j),MAT.TALL);
        assert.equal(castRay(m.grid,u,y+h+1,0,-1,2).dist,1);
        assert.equal(lineOfSight(m.grid,u,y+h+.5,u,y-.5),false);
        assert.ok(circleFits(m.grid,u,y+h+1,BODY.RADIUS));
      }
      for(const s of [-1,1]){
        const u=s<0?x-.5:x+w+.5;
        for(let j=0;j<h;j++){
          assert.equal(castRay(m.grid,u,y+j+.5,-s,0,2).dist,.5);
          assert.ok(circleFits(m.grid,u,y+j+.5,BODY.RADIUS));
        }
      }
      for(let k=0;k<b.p.length;k+=3){
        assert.ok(b.p[k]>=x&&b.p[k]<=x+w&&b.p[k+2]>=y&&b.p[k+2]<=y+h);
      }
    }
  }
}
for(const {model} of Object.values(styles).flat()){
  const b=new Builder();container(b,{x:0,y:0},0,model);validate(b,model);
  assert.ok(b.uv.some(u=>u>=20&&u<=21),model+' missing metal detail');
}
for(const d of Object.values(ITEMS)){
  if(!d.lineSupply&&!hasEquipment(d.id)&&!['weapon','mod','magazine','drone'].includes(d.type))continue;
  const g=hardware(d);g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  assert.ok(min.y>=0&&max.y>min.y,d.id+' ground');
  if(d.type==='mod')assert.ok(max.y-min.y<=.161,d.id+' height');
  assert.ok(g.attributes.normal.array.every(Number.isFinite),d.id+' normals');
  g.dispose();gear++;
}
assert.deepEqual(waterCounts,{'Spa plunge pool':7,'Thermal spring':5,'Miner wash trough':5,
  'Front-loading washer pair':12,'Runoff cistern':5,'Sand filter pair':5,'Pressure filter':2});
assert.equal(new Set(Object.values(waterFixtures).map(v=>v.build)).size,8);
assert.equal(new Set(shapes.values()).size,7,'Separate water fixture geometry');
assert.equal(roles.size,183);
console.log({roles:roles.size,fixtures,boxes,variants:variants.size,marks,dedicated,gear});

const [, ...terrain]=terrainInventory();
for(const id of mapIds()){
  const map=loadMap(id),rows=terrain.filter(r=>r[1]===id);
  for(const [z,f] of map.floors.entries()){
    const cells=rows.filter(r=>r[2]===z);
    assert.equal(cells.reduce((a,r)=>a+r[8],0),f.w*f.h);
    assert.equal(cells.reduce((a,r)=>a+r[9],0),f.deck.reduce((a,v)=>a+Number(v!==0),0));
    for(const r of cells)assert.ok(r[4]&&r[7]&&(!r[6]||r[5]));
  }
}
