import assert from 'node:assert/strict';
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
const {inZone,zonesAt}=await import('../shared/world/floors.js');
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
for (const id of mapIds()) {
  const map=loadMap(id), seen=new Set();
  const line=g=>goalText(g,i=>itemDef(i).name,()=>map.name,(_,id)=>map.zones.find(z=>z.id===id)?.name);
  const veteran={wardrobe:{owned:[POSTMASTER.id]}};
  for(let rounds=0;rounds<24;rounds++){
    veteran.postmaster={rounds};
    const run=postRun(veteran,id);
    assert.equal(new Set(run.stops).size,2);
    for(const zone of run.stops){
      const pin=taskPin(map,{zone,side:'contractor',action:'visit'});
      assert(pin && inZone(map.zones.find(z=>z.id===zone),pin),id+' '+zone);
    }
  }
  const here=jobs.filter(q=>q.district===id);
  assert(here.some(q=>q.nightChapter) && here.some(q=>q.side==='scav'));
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
    assert(q.goals.filter(g=>g.zone).length>=2);
    for(const [i,g] of q.goals.entries()){
      const report=(what,info)=>progress(p,what,{map:id,...info},held,side);
      assert(!line(g).includes('undefined'));
      if(g.zone) {
        const zone=map.zones.find(z=>z.id===g.zone);
        assert(zone?.name && line(g).includes(zone.name),q.id+' '+g.zone);
        seen.add(g.zone);
        const pin=taskPin(map,{zone:g.zone,action:g.do,side});
        assert(pin && inSector(sector,pin) && nav.main[indexOf(nav,pin.x,pin.y,pin.z)],q.id+' '+g.zone);
        assert.deepEqual(plans[i].at,pin);
        assert(!report(g.do,{zone:'wrong',zones:['wrong']}));
        assert(!report(g.do,{map:'wrong',zone:g.zone,zones:[g.zone]}));
        if(g.do==='visit'){
          assert(inZone(zone,pin));
          assert(report('visit',{zone:g.zone}));
          assert.equal(st.g[i],0);
          assert(leftHere(side,who.quests,id,held).some(t=>t.reached&&t.g===g));
        }else{
          const candidates=g.do==='search'?map.containers:fixtures(map).panels;
          const target=candidates.find(o=>o.kind!=='safe' && inSector(sector,o) && inZone(zone,o) && canTouch(map,pin,o,ACTION.REACH));
          assert(target,q.id+' '+g.zone);
          assert(report(g.do,{zones:zonesAt(map,target)}));
          assert(!report(g.do,{zones:zonesAt(map,target)}));
        }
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
    assert(turnIn(p,q.id));
    settleHeld(p,held);
    assert.equal(turnIn(p,q.id),null,q.id);
    assert(turnIn(p,q.id));
  }
  if (long) {
    // The first outer rectangle names the original hub, the rest are the expansion.
    const outer=map.zones.filter(q=>q.id.startsWith('outer-')).slice(1);
    assert(outer.length);
    assert.deepEqual(outer.filter(z=>!seen.has(z.id)).map(z=>z.name),[],id);
  }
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
