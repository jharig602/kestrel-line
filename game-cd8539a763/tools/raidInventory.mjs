import {jobReviews} from './jobArtReviews.mjs';
import {waterFixtures} from '../client/render/utilityFixtures.js';
import {fixtureRole} from './fixtureRoles.mjs';
import {terrainInventory} from './terrainInventory.mjs';
import {commercialPaint} from '../client/render/crossingKit.js';
import {trafficPlan} from '../client/render/trafficPlan.js';
// Run from the active game with Node 24. The output counts placements,
// individual definitions and tile totals separately. It never reads saves.
import {bodyStyle} from '../client/render/coachwork.js';
import {workOrder} from './artQueue.mjs';
import {outerSkins} from '../client/render/expedition.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {ITEMS} from '../shared/items/registry.js';
import {MATERIALS} from '../shared/sim/materials.js';
import {SURFACES} from '../shared/world/floors.js';
import {containerStyles} from '../client/render/containerStyles.js';
import {sections} from '../client/render/architecture.js';
import {buildings,roof} from '../client/render/roofs.js';
import {furniture,monument,containerSkins,materials} from '../client/render/specimen.js';
import {hasEquipment} from '../client/render/equipment.js';

const records=[],variants=[],trafficRows=[];
function record(category,key,label,system,change,map='',where={},count=1,unit='placement',material='',variant=''){
  variants.push(variant);
  records.push([category,key,label,map,where.x,where.y,where.z,where.venue,unit,count,material,system,change]);
}
const stock=profile=>materials[profile[0]];
for(const map of mapIds()){
  const m=loadMap(map),look=containerStyles(m);
  const models=trafficPlan(m);
  for(const slot of m.fittings){
    const f=models.get(slot)||slot;
    const src=f.roadside&&map==='checkpoint'?'crossingKit':f.motor?'crossingKit':f.roadside?'outdoors':
      map==='freight'&&!f.venue?'railPort':f.venue==='cinema'?'aurora':f.site?'sites':'fittings';
    const body=(f.motor||f.roadside)&&['sedan','pickup','saloon','wreck','tow'].includes(f.kind);
    const shape=body?bodyStyle(f).name:'';
    if(body||['van','semi'].includes(f.kind)){
      const role=f.body==='patrol'?'police':f.body?'household':f.kind==='tow'?'recovery':f.kind==='wreck'?'wreck':'commercial';
      const finish=f.color?f:f.kind==='wreck'?{color:'rust',livery:'#87432d'}:f.kind==='tow'?{color:'amber',livery:'#ef9c1a'}:commercialPaint(f);
      trafficRows.push([map,f.x,f.y,f.kind,role,f.body||f.kind,shape||f.kind,finish.color,finish.livery,f.w,f.h]);
    }
    // The map keeps the old collision key. Art gets the object's name
    // and use, with a separate review even when geometry is still shared.
    if(f.kind==='pool'){
      const {name,material}=waterFixtures[f.venue];
      record('Fixture',name,name,'utilityFixtures.js','Dedicated model',map,f,1,'placement',material);
      continue;
    }
    // Room models share a collision category across otherwise unrelated rooms.
    // Track each model once, leaving the original named desk reviews in place.
    if(f.kind==='interior'&&f.model){
      const name=f.model.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase();
      record('Fixture',name,name,'roomModels.js','Dedicated room model',map,f,1,'placement',stock(furniture[f.kind]));
      continue;
    }
    const role=fixtureRole(map,f);
    record('Fixture',role||(f.kind==='interior'?'interior-'+(f.venue||'room'):f.kind),role||f.venue||f.kind,(body?'coachwork':src)+'.js',
      ['stone','deadfall','snowdrift'].includes(f.kind)?'Seeded natural geometry and local surface finish':
      f.kind==='battery'?'Battery modules, terminals and control enclosure':
      role?'Room furnishings and equipment by trade':body||['van','semi'].includes(f.kind)?'Body panels and vehicle fittings':'Model profile, edge shaping and recess shading',
      map,f,1,'placement',stock(furniture[f.kind]),shape);
  }
  for(const c of m.containers){
    if(c.host)continue; // In the furniture, which is listed above.
    const {model,name}=look.get(c.id);
    record('Container',c.arms?'arms-'+c.arms:model,name,'containers.js','Clasp details, profile and hardware',map,c,1,'placement',stock(containerSkins[model]));
  }
  for(const t of m.marks){
    const path=({shunter:'railPort',gantry:'railPort',paddle:'works',dish:'works'})[t.kind]||'marks';
    record('Landmark',t.kind,t.name,path+'.js',['lorry','bus','coach','ambulance'].includes(t.kind)?'New road landmark geometry':t.kind==='dish'?'New footings, mast fittings and cable cage':'Model profile and recess shading',map,t,1,'placement',stock(monument[t.kind]));
  }
  if(m.light!=='dark'){
    const {list,which}=buildings(m);
    for(const {q} of sections(m,{list,which})){
      if(!q)continue;
      const crossing=map==='checkpoint';
      record('Street elevation',q.id,q.id,crossing?'frontage.js':map==='freight'?'portBuildings.js':'architecture.js',crossing?'Street exterior and cordonArt.js roof':'Eaves, trim and glazing',map,{x:q.x0,y:q.y0,z:0},1,'section');
    }
    for(const house of list){
      const {steel}=roof(m,house,which);
      const i=house.tiles[0];
      record('Roof',map+'-'+house.id,steel?'Standing seam':'Roof skin','roofs.js','Roof planes, edge metal and vents',map,{x:i%m.w,y:Math.floor(i/m.w),z:0},1,'roof',steel?'zinc':'slate');
    }
  }
  for(const [z,f] of m.floors.entries()){
    function countTiles(values,names,kind){
      const counts=new Map();
      for(const key of values)counts.set(key,(counts.get(key)||0)+1);
      for(const [i,n] of counts){
        if(kind==='Wall grid'&&[0,9].includes(i))continue;
        const name=names[i]||'custom '+i;
        record(kind,String(i),name,'level.js',kind==='Surface grid'?'Material and relief pass. See --terrain':'Shared renderer. Grid data unchanged',map,{z},n,'grid cell');
      }
    }
    countTiles(f.walls.cells,MATERIALS.map(d=>d.name),'Wall grid');
    countTiles(f.surface,SURFACES,'Surface grid');
  }
  for(const p of m.land.props)record('Landscape',p.type,p.type,['bus','truck','car','wagon','snowcat'].includes(p.type)?'motorPool.js':'expedition.js','Outdoor model profile',map,p,1,'placement',stock(outerSkins[p.type]));
  for(const e of m.extracts)record('Extract',e.id,e.name,'level.js','Caged route lamps with reflective bands',map,e);
  for(const [z,f] of m.floors.entries()){
    for(let i=0;i<f.deck.length;i++)if(f.deck[i]===2||f.deck[i]===3)
      record('Stairs',f.deck[i]===2?'up':'down','Stair access','steps.js','Tread materials and fasteners',map,{x:i%f.w,y:Math.floor(i/f.w),z},1,'access tile');
  }
  for(const line of m.land.lines)record('Route',line.kind,line.kind,'level.js','Surface wear by route type',map,{x:line.points[0][0],y:line.points[0][1],z:0},1,'path');
}
for(const d of Object.values(ITEMS)){
  const job=jobReviews.get('pickup/'+d.id+'/drops');
  const mesh=d.lineSupply||d.big||d.modelled||hasEquipment(d.id)||['weapon','drone','mod','magazine'].includes(d.type);
  record('Pickup',d.id,d.name,mesh?'weaponMesh.js':'drops.js',
    job?job.note:mesh?'Material-specific bevels and local grain':'Contour skirt and relief from item art','',{venue:d.type},1,'item ID');
}
for(const [i,m] of materials.entries())record('Material',i,m,i<16?'fieldwork.webp':i<32?'hardware.webp':'patina.webp','New generated swatch','',{},1,'swatch');
for(const k of ['birch','fir','juniper','thicket','grass','stone','grove','linden'])
  record('Vegetation and rock',k,k,['linden','grove'].includes(k)?'linden.js':'wild.js','Procedural family. Instances share geometry','',{},1,'family');
for(const [id,name,source] of [
  ['checkpoint','Inspection booths','crossingKit'],['blackpine','Dock runners, cleats and fenders','districtDetails'],
  ['blackpine','Canoe ribs, dry bags and bow plates','districtDetails'],['blackpine','Life rings and coils','landmarksDetail'],
  ['relay','Feeder cables and junction boxes','landmarksDetail']])
  record('Assembly',name,name,source+'.js','New geometry',id,{},1,'assembly type');
const headers=['Category','Asset key','Label','Map','X','Y','Floor','Venue or item type','Count unit','Count','Base material','Renderer or sheet','Treatment'];
const csv=v=>'"'+String(v??'').replaceAll('"','""')+'"';
const {queue,ids}=workOrder(records,variants);
const trafficHeader=['Map','X','Y','Original slot','Role','Vehicle type','Body shape','Color','Body or cab paint','Width','Depth'];
// --passes lists all original assets, including pass 0 for prior reviews.
const table=process.argv.includes('--passes')?(await import('./artPasses.mjs')).passOrder(queue):
  process.argv.includes('--appearances')?(await import('./appearanceOrder.mjs')).appearanceOrder(queue):process.argv.includes('--usage')?(await import('./usageOrder.mjs')).usageOrder(queue,records):process.argv.includes('--terrain')?terrainInventory():process.argv.includes('--traffic')?[trafficHeader,...trafficRows]:process.argv.includes('--queue')?queue:[[...headers,'Work ID'],...records.map((r,i)=>[...r,ids[i]])];
console.log(table.map(row=>row.map(csv).join(',')).join('\r\n'));
