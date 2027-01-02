import { handleOf, searchable } from '../shared/world/furniture.js';
import assert from 'node:assert/strict';
import { EVIDENCE } from '../shared/data/evidence.js';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Both workers compile the same quest IDs against different surveys.
const long=process.argv.includes('--long');
globalThis.location={search:long?'?scale=long':''};
const {districtJobs,NIGHT_LINE}=await import('../shared/data/districtJobs.js');
const {QUESTS,SCAV_QUESTS,STORY,quest,goalText,leftHere}=await import('../shared/data/quests.js');
const {accept,turnIn,progress,handOver,settleHeld}=await import('../server/quests.js');
const {newProfile}=await import('../server/profiles.js');
const {makeItem,itemDef}=await import('../shared/items/registry.js');
const {addToGrid}=await import('../shared/items/inventory.js');
const {levelXp}=await import('../shared/data/traders.js');
const {whose}=await import('../shared/data/sides.js');
const {mapIds,loadMap,mapDef}=await import('../shared/world/maps/index.js');
const {fixtures}=await import('../shared/world/controls.js');
const {inZone,zonesAt,objectivePlace}=await import('../shared/world/floors.js');
const {inSector,sectorFor}=await import('../shared/world/sector.js');
const {indexOf,sectorNav}=await import('../shared/world/nav.js');
const {canTouch}=await import('../shared/sim/vision.js');
const {ACTION}=await import('../shared/tuning.js');
const {taskPin}=await import('../client/ui/courier.js');
const {objectives}=await import('../client/ui/planner.js');
const {routeAccess}=await import('../shared/data/routes.js');

const {postRun}=await import('../shared/data/postmaster.js');
const {POSTMASTER}=await import('../shared/data/clothing.js');
const jobs=[...districtJobs,...NIGHT_LINE];
assert.equal(new Set([...QUESTS,...SCAV_QUESTS].map(q=>q.id)).size,QUESTS.length+SCAV_QUESTS.length);
assert.equal(NIGHT_LINE.length,8);
assert(!STORY.some(q=>q.after.some(id=>quest(id).district)));
let total=0;
const FIND=new Map(EVIDENCE.map(f=>[f.id,f]));
// Where a step is, whether it is somewhere to be or something to fetch from there.
const placeOf=g=>g.zone||FIND.get(g.item)?.zone;
for (const id of mapIds()) {
  const map=loadMap(id), seen=new Set();
  const line=g=>goalText(g,i=>itemDef(i).name,()=>map.name,(_,id)=>map.zones.find(z=>z.id===id)?.name);
  const footprint=z=>[z.z||0,z.x0,z.y0,z.x1,z.y1].join('/');
  const coverage=new Set(),quests=new Set();
  for(const q of [...QUESTS,...SCAV_QUESTS]){
    const leg=new Set();
    for(const g of q.goals.filter(g=>(g.map||FIND.get(g.item)?.map)===id&&placeOf(g))){
      const zone=map.zones.find(z=>z.id===placeOf(g)),key=footprint(zone);
      // The first proofs lie where you were already asked to go.
      if(g.map)assert(!leg.has(key),q.id+' repeats '+zone.name);
      assert(!placeOf(g).startsWith('outer-'),q.id+' uses an obsolete room alias');
      if(zone.z)assert(objectivePlace(map,zone.id).includes(zone.z===map.basement?'Basement':'Floor '+(zone.z+1)));
      leg.add(key);quests.add(key);coverage.add(key);
    }
  }
  const veteran={wardrobe:{owned:[POSTMASTER.id]}};
  for(let rounds=0;rounds<40;rounds++){
    veteran.postmaster={rounds};
    const run=postRun(veteran,id);
    assert.equal(new Set(run.stops).size,2);
    const sites=run.stops.map(key=>footprint(map.zones.find(z=>z.id===key)));
    assert.notEqual(sites[0],sites[1],id);
    for(const key of sites)coverage.add(key);
    for(const zone of run.stops){
      const pin=taskPin(map,{zone,side:'contractor',action:'visit'});
      assert(pin && inZone(map.zones.find(z=>z.id===zone),pin),id+' '+zone);
    }
  }
  const here=jobs.filter(q=>q.district===id);
  // The eight chapters were told before Hawksgate was on the map.
  assert((here.some(q=>q.nightChapter)||['garrison','tram','mall'].includes(id)) && here.some(q=>q.side==='scav'));
  for(const q of here){
    const p=newProfile(q.name), side=q.side||'contractor',who=whose(p,side);
    who.xp=levelXp(q.level);
    for(const t of Object.values(p.traders)) t.rep=1;
    const unlock=id=>{
      const needed=quest(id);
      assert(needed && needed.level<=q.level,id+' at '+q.level);
      if(who.quests[id])return;
      who.quests[id]={s:'done',g:needed.goals.map(g=>g.n||1)};
      needed.after.forEach(unlock);
    };
    assert(accept(p,q.id));
    q.after.forEach(unlock);
    assert(routeAccess(p,mapDef(id))[side].open,q.id);
    assert.equal(accept(p,q.id),null,q.id);
    const held=[],st=who.quests[q.id],sector=sectorFor(map,side),nav=sectorNav(map,sector);
    const plans=objectives(map,p,side,line).filter(t=>t.name===q.name);
    assert.equal(plans.length,q.goals.length);
    assert(q.goals.filter(placeOf).length>=2);
    for(const [i,g] of q.goals.entries()){
      const report=(what,info)=>progress(p,what,{map:id,...info},held,side);
      assert(!line(g).includes('undefined'));
      if(g.zone) {
        const zone=map.zones.find(z=>z.id===g.zone);
        assert(zone?.name && line(g).includes(zone.name),q.id+' '+g.zone);
        seen.add(g.zone);
        const pin=taskPin(map,{zone:g.zone,action:g.do,side});
        assert(pin && inSector(sector,pin) && nav.main[indexOf(nav,pin.x,pin.y,pin.z)],q.id+' '+g.zone);
        // What is to be left is pinned at the box, not the room.
        if(g.do==='plant')assert(inZone(zone,plans[i].at) && plans[i].via);else assert.deepEqual(plans[i].at,pin);
        assert(!report(g.do,{zone:'wrong',zones:['wrong']}));
        assert(!report(g.do,{map:'wrong',zone:g.zone,zones:[g.zone]}));
        if(g.do==='visit'){
          assert(inZone(zone,pin));
          assert(report('visit',{zone:g.zone}));
          assert.equal(st.g[i],0);
          assert(leftHere(side,who.quests,id,held).some(t=>t.reached&&t.g===g));
        }else if(!['search','cut','restore'].includes(g.do)){
          // Errands are reported by name, once they are done: test/errands.mjs.
          assert(inZone(zone,pin));
          assert(!report(g.do,{goal:['other',i]}));
          for(let k=0;k<(g.do==='plant'?1:g.n||1);k++)assert(report(g.do,{goal:[q.id,i],n:1}));
          if(g.do==='plant')assert.equal(st.g[i],0);
        }else{
          const candidates=g.do==='search'?searchable(map):fixtures(map).panels;
          const target=candidates.find(o=>o.kind!=='safe' && inSector(sector,o) && inZone(zone,o) && canTouch(map,pin,handleOf(o,pin),ACTION.REACH));
          assert(target,q.id+' '+g.zone);
          assert(report(g.do,{zones:zonesAt(map,target)}));
          assert(!report(g.do,{zones:zonesAt(map,target)}));
        }
      } else if(g.do==='spy') {
        assert(report('spy',{goal:[q.id,i],n:g.n}));
      } else if(g.do==='leave') {
        assert(!report('leave',{shots:3,seconds:1e5,worth:0}));
        assert(report('leave',{shots:0,seconds:60,worth:1e6}));
      } else if(g.do==='kill') {
        assert(!report('kill',{kind:'scav'}));
        if(g.boss) assert(!report('kill',{kind:'boss',boss:'wrong'}));
        for(let k=0;k<g.n;k++)assert(report('kill',{kind:g.who==='detail'?'guard':g.who,boss:g.boss}));
      } else {
        assert.equal(g.do,'give');
        assert(handOver(p,q.id,i));
        assert(addToGrid(p.stash,makeItem(g.item,{fir:true})));
        assert.equal(handOver(p,q.id,i),null);
      }
    }
    if(held.length)assert(turnIn(p,q.id));
    settleHeld(p,held);
    assert.equal(turnIn(p,q.id),null,q.id);
    assert(turnIn(p,q.id));
  }
  // Preserve every previously targeted physical area, even when several
  // old survey labels referred to one room. Check both scale flags.
  const outer=map.zones.filter(z=>z.id.startsWith('outer-'));
  assert(outer.length||['garrison','tram','mall'].includes(id)); // a walled town has no outskirts
  assert.deepEqual(outer.filter(z=>!quests.has(footprint(z))).map(z=>z.name),[],id);
  const missed=[];
  for(const z of map.zones){
    if(map.containers.some(c=>!c.locked&&!c.rations&&c.kind!=='safe'&&inZone(z,c)))
      if(!coverage.has(footprint(z)))missed.push(id+' misses '+z.name+' '+z.id);
  }
  assert.deepEqual(missed,[]);
  total+=seen.size;
}
const signature=JSON.stringify(jobs.map(q=>[q.id,q.goals.map(g=>[g.do,g.map,g.n,g.item])]));
if(long)console.log(signature);
else {
  const child=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--long'],{encoding:'utf8'});
  assert.equal(child.status,0,child.stderr);
  assert.equal(child.stdout.trim(),signature);
  process.stderr.write(child.stderr);
}
console.error(long?'Long':'Standard',total,'distinct stops, all district assignments, Night Line, role and route checks passed.');

const {roomStock,fillContainer}=await import('../server/loot.js');
const {evidenceSites}=await import('../shared/world/evidenceSites.js');
const {makeRng}=await import('../shared/core/rng.js');
for(const id of mapIds()){
  const m=loadMap(id),stock=roomStock(m);
  assert.equal(stock.size,2,id);
  for(const [key,{room,items}] of stock){
    const box=m.containers.find(c=>c.id===key);
    assert(!box.locked&&!box.rations&&box.kind!=='safe');
    assert(![...evidenceSites(m).sites.values()].some(s=>s.box.id===key));
    let hits=0;
    for(let seed=1;seed<=48;seed++){
      const rng=makeRng(seed),plain=makeRng(seed);
      const region={mapId:id,seed};
      const a=fillContainer(box,plain,m.danger,null,region);
      const b=fillContainer(box,rng,m.danger,null,{...region,map:m});
      assert.equal(rng.next(),plain.next());
      if(!a.items.length)assert(!b.items.length);
      assert(b.items.length>=a.items.length);
      if(b.items.length>a.items.length){
        const item=b.items.at(-1).item;
        assert(item.fir&&items.includes(item.id));
        hits++;
      }
    }
    assert(hits>0 && hits<48,id+' '+room);
  }
}
