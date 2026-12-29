// Run from the active game with Node 24. The output counts placements,
// individual definitions and tile totals separately. It never reads saves.
import {outerSkins} from '../client/render/expedition.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {ITEMS} from '../shared/items/registry.js';
import {MATERIALS} from '../shared/sim/materials.js';
import {SURFACES} from '../shared/world/floors.js';
import {containerStyles} from '../client/render/containerStyles.js';
import {buildings,roof} from '../client/render/roofs.js';
import {furniture,monument,containerSkins,materials} from '../client/render/specimen.js';
import {hasEquipment} from '../client/render/equipment.js';

const records=[];
function record(category,key,label,system,change,map='',where={},count=1,unit='placement',material=''){
  records.push([category,key,label,map,where.x,where.y,where.z,where.venue,unit,count,material,system,change]);
}
const stock=profile=>materials[profile[0]];
for(const map of mapIds()){
  const m=loadMap(map),look=containerStyles(m);
  for(const f of m.fittings){
    const src=f.roadside&&map==='checkpoint'?'crossingKit':f.motor?'crossingKit':f.roadside?'outdoors':
      map==='freight'&&!f.venue?'railPort':f.venue==='cinema'?'aurora':f.site?'sites':'fittings';
    const body=f.motor&&['sedan','pickup','saloon','wreck'].includes(f.kind);
    record('Fixture',f.kind,f.venue||f.kind,(body?'coachwork':src)+'.js',
      body?'Body panels and vehicle fittings':'Model profile, edge shaping and recess shading',
      map,f,1,'placement',stock(furniture[f.kind]));
  }
  for(const c of m.containers){
    const {model,name}=look.get(c.id);
    record('Container',model,name,'containers.js','Clasp details, profile and hardware',map,c,1,'placement',stock(containerSkins[model]));
  }
  for(const t of m.marks){
    const path=({shunter:'railPort',gantry:'railPort',paddle:'works',dish:'works'})[t.kind]||'marks';
    record('Landmark',t.kind,t.name,path+'.js',t.kind==='dish'?'New footings, mast fittings and cable cage':'Model profile and recess shading',map,t,1,'placement',stock(monument[t.kind]));
  }
  if(m.light!=='dark'){
    const {list,which}=buildings(m);
    for(const house of list){
      const {steel}=roof(m,house,which);
      const i=house.tiles[0];
      record('Roof',map+'-'+house.id,steel?'Standing seam':'Roof skin','roofs.js','Shared roof material and exhaust caps where fitted',map,{x:i%m.w,y:Math.floor(i/m.w),z:0},1,'roof',steel?'zinc':'slate');
    }
  }
  for(const [z,f] of m.floors.entries()){
    function countTiles(values,names,kind){
      const counts=new Map();
      for(const key of values)counts.set(key,(counts.get(key)||0)+1);
      for(const [i,n] of counts){
        if(kind==='Wall grid'&&[0,9].includes(i))continue;
        const name=names[i]||'custom '+i;
        record(kind,String(i),name,'level.js','Shared renderer. Grid data unchanged',map,{z},n,'grid cell');
      }
    }
    countTiles(f.walls.cells,MATERIALS.map(d=>d.name),'Wall grid');
    countTiles(f.surface,SURFACES,'Surface grid');
  }
  for(const p of m.land.props)record('Landscape',p.type,p.type,'expedition.js','Outdoor model profile',map,p,1,'placement',stock(outerSkins[p.type]));
  for(const e of m.extracts)record('Extract',e.id,e.name,'level.js','Shared rendering only. Marker retained',map,e);
  for(const [z,f] of m.floors.entries()){
    for(let i=0;i<f.deck.length;i++)if(f.deck[i]===2||f.deck[i]===3)
      record('Stairs',f.deck[i]===2?'up':'down','Stair access','steps.js','Tread materials and fasteners',map,{x:i%f.w,y:Math.floor(i/f.w),z},1,'access tile');
  }
  for(const line of m.land.lines)record('Route',line.kind,line.kind,'level.js','Shared surface treatment',map,{x:line.points[0][0],y:line.points[0][1],z:0},1,'path');
}
for(const d of Object.values(ITEMS)){
  const mesh=d.lineSupply||hasEquipment(d.id)||['weapon','drone','mod','magazine'].includes(d.type);
  record('Pickup',d.id,d.name,mesh?'weaponMesh.js':'drops.js',
    mesh?'Procedural panel remesh and surface shading':'Silhouette relief mesh rebuilt from item artwork','',{venue:d.type},1,'item ID');
}
for(const [i,m] of materials.entries())record('Material',i,m,i<16?'fieldwork.webp':'hardware.webp','New generated swatch','',{},1,'swatch');
for(const k of ['birch','fir','juniper','thicket','grass','stone','grove','linden'])
  record('Vegetation and rock',k,k,['linden','grove'].includes(k)?'linden.js':'wild.js','Procedural family. Instances share geometry','',{},1,'family');
for(const [id,name,source] of [
  ['checkpoint','Inspection booths','crossingKit'],['blackpine','Dock runners, cleats and fenders','districtDetails'],
  ['blackpine','Canoe ribs, dry bags and bow plates','districtDetails'],['blackpine','Life rings and coils','landmarksDetail'],
  ['relay','Feeder cables and junction boxes','landmarksDetail']])
  record('Assembly',name,name,source+'.js','New geometry',id,{},1,'assembly type');
const headers=['Category','Asset key','Label','Map','X','Y','Floor','Venue or item type','Count unit','Count','Base material','Renderer or sheet','Treatment'];
const csv=v=>'"'+String(v??'').replaceAll('"','""')+'"';
console.log([headers,...records].map(row=>row.map(csv).join(',')).join('\r\n'));
