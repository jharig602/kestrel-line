import {jobReviews} from './jobArtReviews.mjs';
import {rebuilds} from './artRebuilds.mjs';
// One ordered art review for all inventory rows. A common renderer can
// generate multiple shapes. Keep their review IDs separate. Do not infer
// completion from file changes, asset counts or geometry test results.
const traffic=['sedan','saloon','pickup','tow','wreck','van','semi'];
const field=['car','truck','bus','wagon','snowcat'];
const specialist=['lorry','bus','coach','ambulance','flatbed','groomer','skidder','dumper'];
const order=['Road traffic','Field vehicles','Vehicle landmarks','Street elevation','Roof','Assembly','Fixture','Container','Landmark','Landscape','Vegetation and rock','Route','Wall grid','Surface grid','Stairs','Extract','Material','Pickup'];
const targets=[
  'Body profile, wheel arches, glazing, panel gaps, lights and contact shadow',
  'Wheelbase or tracks, cab and bed, access steps, load and suspension',
  'Reference proportions, working parts, distinctive silhouette and wear',
  'Doors, recessed windows, masonry, lintels, signage and cutaway',
  'Pitch, joints, caps, flashing, drainage and rooftop equipment',
  'Individual components, fixings, support points and weather exposure',
  'Object proportions, functional parts, joints, surface wear and grounding',
  'Lid, hinge, latch, contents, handles and material response',
  'Distinct shape at play distance, construction, supports and scale',
  'Scale, structure, ground contact and local weathering',
  'Branching, leaf or rock structure, variation, roots and contact shadow',
  'Cross section, road markings, edge breakup and shoulder transitions',
  'Actual wall material, joints, thickness, opening trim and damage',
  'Surface scale, relief, transitions, wet and dry response',
  'Stringers, nosing, supports, tread depth and clearance',
  'Marker structure, mounting, lighting and extraction readability',
  'Physical scale, seams, color, normal detail and roughness',
  'Individual silhouette, thickness, functional components and floor readability'
];
// Reviewed samples are evidence for one view, never sign-off for the family.
// IDs survive changes to ordering, localised labels and placement count.
const evidence={
  'vegetation-and-rock/thicket/wild':'Relay tower, October 11, 13:00',
  'vegetation-and-rock/linden/linden':'Freight Yard siding, May 4, 13:00',
  'landmark/lorry/marks':'Checkpoint lorry',
  'landmark/bus/marks':'Checkpoint bus',
  'landmark/coach/marks':'Resort coach',
  'landmark/ambulance/marks':'Checkpoint ambulance',
  'fixture/stone/outdoors':'Blackpine rock ledge',
  'fixture/deadfall/outdoors':'Blackpine windfall',
  'fixture/spa-plunge-pool/utilityfixtures':'Resort bathhouse',
  'fixture/thermal-spring/utilityfixtures':'Resort thermal springs',
  'fixture/front-loading-washer-pair/utilityfixtures':'Mill washhouse',
  'fixture/miner-wash-trough/utilityfixtures':'Quarry miner baths',
  'fixture/runoff-cistern/utilityfixtures':'Checkpoint runoff tank',
  'fixture/sand-filter-pair/utilityfixtures':'Mill sand filters',
  'fixture/pressure-filter/utilityfixtures':'Tunnel filter vault',
  'fixture/battery/outdoors':'Relay backup supply',
  'fixture/snowdrift/outdoors':'Resort snowbank',
  'street-elevation/checkpoint/bank/frontage':'Valley Bank',
  'street-elevation/checkpoint/bakeryrow/frontage':'Bakery crossing',
  'street-elevation/checkpoint/police/frontage':'Bakery crossing',
  'assembly/checkpoint/inspection-booths/crossingkit':'Checkpoint lanes'
};
const slug=v=>String(v).toLowerCase().replace(/\.(js|webp)$/,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function workOrder(rows,variants){
  const groups=new Map(),ids=[];
  for(const [i,r] of rows.entries()){
    const [category,key,label,map,x,y,z,,unit,count,material,source]=r;
    const local=['Extract','Street elevation','Assembly'].includes(category);
    const variant=variants[i]||'';
    const id=[category,local?map:'',key,source,variant].filter(v=>v!==''&&v!=null).map(slug).join('/');
    const group=category==='Fixture'&&traffic.includes(key)?order[0]:
      category==='Landscape'&&field.includes(key)?order[1]:
      category==='Landmark'&&specialist.includes(key)?order[2]:category;
    const rank=order.indexOf(group);
    if(rank<0||!Number.isInteger(count)||count<1)throw Error('Review '+id);
    ids.push(id);
    if(!groups.has(id)){
      const title=rank===0&&['sedan','saloon','pickup'].includes(key)?({SUV:'SUV',minivan:'Minivan','open bed':'Pickup','patrol wagon':'Patrol wagon'}[variant]||'Passenger car'):category==='Fixture'?key:label;
      // Derived from the renderer. Only the separate evidence field
      // records a visual sample. Neither column implies art approval.
      const geometry=jobReviews.has(id)?'Individual quest model':id==='vegetation-and-rock/thicket/wild'?'New shrub geometry':
        id==='vegetation-and-rock/linden/linden'?'Leaf and blossom shader':
        rank<=1||(rank===2&&specialist.indexOf(key)<4)||(category==='Fixture'&&evidence[id])?'New geometry':category==='Surface grid'?'Finish pass':group==='Street elevation'&&map==='checkpoint'?'Exterior pass':
        category==='Assembly'?'Detail pass':category==='Material'?'New sample':
        ({Fixture:'Fixture pass',Container:'Hardware and wear',Landmark:'Model and finish pass','Vehicle landmarks':'Model and finish pass',
          Landscape:'Outdoor equipment pass',Extract:'Route lighting',Roof:'Roof detailing','Street elevation':'Eaves and trim',
          Route:'Surface wear',Stairs:'Treads',Pickup:source==='drops.js'?'Contour mesh':'Panel mesh',
          'Wall grid':'Material pass','Vegetation and rock':'Foliage and stone pass'})[group]||'Pending';
      const seq=[traffic,field,specialist][rank]?.indexOf(key)??0;
      groups.set(id,{id,key,label,group,rank,seq,title,variant,material,geometry,unit,source,maps:new Set(),n:0,rows:0,
        example:[map,...(x==null?[]:[x,y,z??0])].join(' ')});
    }
    const g=groups.get(id);
    if(label!==g.label||key!==g.key||g.unit!==unit||g.source!==source||g.variant!==variant)throw Error('ID collision '+id+' '+JSON.stringify([[g.label,g.key,g.unit,g.source,g.variant],[label,key,unit,source,variant]]));
    g.n+=count;g.rows++;if(map)g.maps.add(map);
  }
  if([...groups.values()].reduce((a,g)=>a+g.rows,0)!==rows.length)throw Error('Inventory coverage');
  for(const id of Object.keys(evidence))if(!groups.has(id))throw Error('Stale sample '+id);
  // Preserve the first 35 IDs. Compare like units after them, including
  // single placements. Tile totals and item definitions need their own lanes.
  const lane=g=>g.rank<2||(g.rank===2&&g.seq<4)?0:g.unit==='placement'?1:g.group==='Surface grid'?2:3+g.rank;
  const sorted=[...groups.values()].sort((a,b)=>lane(a)-lane(b)||
    (lane(a)===0?a.rank-b.rank||a.seq-b.seq:b.n-a.n)||a.id.localeCompare(b.id,'en'));
  for(const id of rebuilds.keys())if(!groups.has(id))throw Error('Stale rebuild '+id);
  const queue=[['Order','Work ID','Batch','Asset','Variant','Renderer treatment','Visual review','Sample view','Review target','Maps','Count','Unit','Source rows','Example location','Renderer or sheet','Base material','Ordered rebuild','Model changes','Implementation','Review camera','Before revision','Matched views']];
  for(const g of sorted){
    const sample=g.rank<=1?'Vehicle sheet '+queue.length:evidence[g.id];
    const review=rebuilds.get(g.id)||jobReviews.get(g.id);
    queue.push([queue.length,g.id,g.group,g.title,g.variant,g.geometry,sample?'Sample only':'Pending',sample||'',targets[g.rank],[...g.maps].join(' / '),g.n,g.unit,g.rows,g.example,g.source,g.material,
      review?'Rebuilt and inspected':'Pending',review?.note||'',review?.file||'',review?.camera||'',review?.reference||'',review?.comparison||'']);
  }
  return {queue,ids};
}
