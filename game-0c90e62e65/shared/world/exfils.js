// Final coordinates in the expanded districts. Each point is a tile centre.
// Keep the original exit IDs, prices and schedules for quests and raid history.
const stops = {
  garrison:{
    'g-north':[100,8,'gate','North of Meridian Gatehouse'],'g-south':[100,128,'gate','South of Levy Gatehouse'],
    'g-west':[6,68,'gate','West of Traverse Gatehouse'],'g-east':[193,68,'gate','Beyond Datum Gatehouse'],
    'g-survey':[166,7,'trail','Survey trail north of the wall'],'g-toll':[34,128,'trail','Tally trail southwest of the wall']
  },
  blackpine: {
    ford:[9,91,'trail','West end of the logging track'], firetrail:[63,14,'trail','North of Ranger House'],
    haul:[194,115,'gate','Beyond the eastern switchback'], trailhead:[105,193,'trail','South of Dry Tarn'],
    resupply:[127,12,'gate','North of the fire watch'], outfitter:[32,164,'gate','Southwest of Planting Crew']
  },
  checkpoint: {
    'north-gate':[30,9,'gate','North crossing'],
    'south-gate':[138,113,'gate','End of Border Boulevard'],
    'smuggler-cut':[4,20,'trail','West fence gap'],
    'rail-siding':[74,4,'rail','North freight spur'],
    cutoff:[163,22,'gate','East of the ticket booth'],
    'customs-lane':[84,114,'trail','South of Covered Market'],
    'city-limit':[4,96,'gate','West tram terminus']
  },
  freight: {
    west:[3,26,'rail','West switch yard'],
    east:[341,31,'gate','East quay fence'],
    union:[51,64,'rail','Central staff platform'],
    north:[28,3,'gate','North loading road'],
    'depot-gate':[147,70,'rail','West end of the ship lane'],
    slip:[341,115,'dock','Southeast quay']
  },
  resort: {
    'coach-road':[39,139,'gate','South of the mail sleigh'],
    'ridge-path':[34,5,'trail','North ridgeline'],
    'last-gondola':[8,27,'lift','Western lift station'],
    poacher:[179,18,'trail','Northeast tree line'],
    cutoff:[100,3,'trail','North ski boundary'],
    creek:[4,90,'trail','West of the promenade'],
    piste:[178,136,'trail','Southeast treeline']
  },
  relay: {
    west:[4,36,'pad','West landing pad'],
    north:[45,3,'trail','North maintenance road'],
    east:[200,78,'trail','Eastern traverse road'],
    south:[8,139,'gate','First hairpin on the pass'],
    traverse:[199,22,'trail','East of the telescope'],
    saddle:[174,183,'trail','Southern ridgeline']
  },
  tunnels: {
    'west-portal':[9,15,'gate','Northwest access tunnel'],
    'east-portal':[177,114,'gate','Southeast haul road'],
    'air-shaft':[64,40,'lift','Lower Cavern'],
    'old-drain':[12,117,'dock','Southwest drainage channel'],
    cutoff:[101,35,'lift','Central cable shaft'],
    drift:[96,120,'rail','South ore track'],
    airlock:[176,10,'lift','North of Turbine Hall']
  }
};

export function siteExits(def) {
  return {...def, extracts:def.extracts.map(e=>{
    const [x,y,kind,approach] = stops[def.id][e.id];
    const radius = kind==='trail' ? 1.85 : kind==='lift' ? 2 : kind==='pad' ? 2.45 : 2.2;
    return {...e,x:x+.5,y:y+.5,kind,approach,radius: ['west-portal','smuggler-cut'].includes(e.id)?1.45:radius};
  })};
}

// Shared by the HUD and the authority. Scavengers ride for free.
export function exitState(e, elapsed, role, money, map) {
  if(e.require?.power && map?.fixtures){
    const breaker=map.fixtures.panels.find(p=>p.serviceExit);
    if(map.outage||!breaker||map.changed.has(breaker.id))
      return {cost:0,wait:0,blocked:'Restore power in the Ice Plant'};
  }
  const q=e.require || {}, cost=role==='scav'?0:q.fee||0;
  const wait=Math.max(0,Math.ceil((q.after||0)-elapsed));
  const blocked=wait ? 'Opens in '+Math.floor(wait/60)+':'+String(wait%60).padStart(2,'0')
    : cost>money ? 'Need '+cost+' mk' : null;
  return {cost,wait,blocked};
}
