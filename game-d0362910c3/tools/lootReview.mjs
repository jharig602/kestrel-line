// Offline only. Sample each accessible public container with independent seeds.
// Never enter a profile or send telemetry. Use --long to select expanded raids.
globalThis.location={search:process.argv.includes('--long')?'?scale=long':''};
const {mapIds,loadMap}=await import('../shared/world/maps/index.js');
const {questsFor}=await import('../shared/data/quests.js');
const {inZone}=await import('../shared/world/floors.js');
const {navFor}=await import('../shared/world/nav.js');
const {evidenceSites,approach}=await import('../shared/world/evidenceSites.js');
const {makeRng}=await import('../shared/core/rng.js');
const {valueOf}=await import('../shared/items/registry.js');
const {fillContainer}=await import('../server/loot.js');
const {longRaids}=await import('../shared/world/maps/longRaids.js');
const rolls=64, report={longRaids,rolls,maps:[]};
const jobs=['contractor','scav'].flatMap(questsFor);
for(const id of mapIds()) {
  const m=loadMap(id), nav=navFor(m);
  const proof=new Set([...evidenceSites(m).sites.values()].map(s=>s.box.id));
  const areas=new Map(),unassigned=[];
  for(const z of m.zones){
    const key=[z.z||0,z.x0,z.y0,z.x1,z.y1].join(',');
    if(!areas.has(key)) areas.set(key,{zone:z,names:[],ids:[],tasks:[],boxes:[],safes:0,blocked:0,food:0,values:Array(rolls).fill(0)});
    const a=areas.get(key);
    if(!a.names.includes(z.name)) a.names.push(z.name);
    a.ids.push(z.id);
  }
  const all=[...areas.values()];
  let open=0,locked=0,blocked=0,food=0;
  for(const c of m.containers){
    const homes=all.filter(a=>inZone(a.zone,c));
    if(!homes.length) unassigned.push(c.id);
    if(!approach(m,nav,c)) {blocked++;for(const a of homes)a.blocked++;continue;}
    if(c.kind==='safe') {locked++;for(const a of homes)a.safes++;continue;}
    if(c.rations) {food++;for(const a of homes)a.food++;continue;}
    open++;
    for(const a of homes)a.boxes.push(c.kind);
    for(let i=0;i<rolls;i++){
      const seed=Math.imul(i+1,0x9e3779b1)>>>0;
      let key=seed;
      for(const ch of id+'/'+c.id) key=Math.imul(key^ch.charCodeAt(0),16777619);
      const grid=fillContainer({...c,evidence:proof.has(c.id)},makeRng(key),m.danger,null,{mapId:id,seed,map:m});
      const value=grid.items.reduce((sum,e)=>sum+valueOf(e.item),0);
      if(!Number.isFinite(value)) throw Error('Bad loot value '+id+' '+c.id);
      for(const a of homes) a.values[i]+=value;
    }
  }
  for(const a of all) {
    const matches=jobs.filter(q=>q.goals.some(g=>g.map===id && a.ids.includes(g.zone)));
    a.tasks=matches.map(q=>q.id);
    // Aliases can accidentally turn a two-stop route into one room.
    a.sharedStops=matches.filter(q=>new Set(q.goals.filter(g=>g.map===id && a.ids.includes(g.zone))
      .map(g=>g.zone)).size>1).map(q=>q.id);
    a.values.sort((a,b)=>a-b);
    a.median=Math.round((a.values[rolls/2]+a.values[rolls/2-1])/2);
    a.empty=a.values.filter(n=>!n).length;
    delete a.values;
  }
  report.maps.push({id,name:m.name,open,locked,food,blocked,unassigned,areas:all});
}
if(process.argv.includes('--json')) console.log(JSON.stringify(report));
else {
  console.log('Named areas by median container value in marks over '+rolls+' rolls. Overlapping areas share boxes.');
  for(const m of report.maps){
    console.log('\n'+m.name+' · '+m.open+' unlocked, '+m.locked+' safes, '+m.food+' ration caches, '+m.blocked+' unreachable, '+m.unassigned.length+' outside labels');
    const overlooked=m.areas.filter(a=>a.zone.z && !a.tasks.length && a.boxes.length);
    console.log(overlooked.length+' upper / underground areas with unlocked loot and no direct objectives');
    for(const a of m.areas) if(a.sharedStops.length)
      console.log('Shared stop',a.sharedStops.join(', '),a.names.join(' / '));
    console.table(m.areas.sort((a,b)=>a.median-b.median).map(a=>({
      area:a.names.join(' / '),floor:a.zone.z||0,jobs:a.tasks.length,open:a.boxes.length,
      safes:a.safes,median:a.median,empty:a.empty,blocked:a.blocked})));
  }
}
