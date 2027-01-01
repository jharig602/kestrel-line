// Run through test/questAudit.mjs so both layout choices load with clean caches.
import { handleOf, searchable } from '../shared/world/furniture.js';
import { questsFor, goalText } from '../shared/data/quests.js';
import { routes } from '../shared/data/routes.js';
import { TRADERS } from '../shared/data/traders.js';
import { EVIDENCE, BOSS_FILES } from '../shared/data/evidence.js';
import { BOSSES, bossLocation, tourDays } from '../shared/data/threat.js';
import { hasItem } from '../shared/items/registry.js';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { inZone } from '../shared/world/floors.js';
import { sectorNav, indexOf } from '../shared/world/nav.js';
import { sectorFor, inSector, entriesFor } from '../shared/world/sector.js';
import { fixtures } from '../shared/world/controls.js';
import { evidenceSites } from '../shared/world/evidenceSites.js';
import { rotatingExits } from '../server/exitRotation.js';
import { canTouch } from '../shared/sim/vision.js';
import { ACTION, SIM, RAID } from '../shared/tuning.js';
import { taskPin, pinAction } from '../client/ui/courier.js';
import { evidenceTask } from '../client/ui/proof.js';

const sides=['contractor','scav'];
const EVENTS=new Set(['drop','shipment','broadcast','outage','ambush','convoy','hold']);
// Assume the player can earn levels without tasks. No cross-role credit or
// purchased introductions. A route cannot unlock itself via a later map.
export function progression(side,jobs=questsFor(side),order=mapIds(),gates=routes) {
  const done=new Set(), issues=[];
  for(const id of order) {
    const gate=gates[id]?.[side];
    if(gate&&!jobs.some(q=>q.id===gate)) issues.push(id+' unknown gate '+gate);
  }
  const open=id=>{
    for(const map of order) {
      const gate=gates[map]?.[side];
      if(gate&&!done.has(gate)) return false;
      if(id===map) return true;
    }
    return false;
  };
  let previous;
  do {
    previous=done.size;
    for(const q of jobs) {
      if(done.has(q.id)||!q.after.every(id=>done.has(id))) continue;
      if(side==='contractor') {
        const handler=TRADERS.find(t=>t.id===q.from);
        if(!handler) continue;
        const meet=handler.meet;
        if(meet && jobs.filter(j=>done.has(j.id)&&meet.of.includes(j.from)).length<meet.jobs) continue;
      }
      if(q.goals.every(g=>!g.map||open(g.map))) done.add(q.id);
    }
  } while(done.size!==previous);
  for(const q of jobs) if(!done.has(q.id)) issues.push(side+' / '+q.id+' blocked by handler, route or prerequisites '+q.after.filter(a=>!done.has(a)).join(', '));
  return issues;
}

export function checkExit(map,nav,sector,exit) {
  const {x,y,z=0}=exit;
  return x>=0 && y>=0 && x<map.w && y<map.h && z>=0 && z<map.floors.length &&
    inSector(sector,exit) && !!nav.main[indexOf(nav,x,y,z)] && exit.radius>0 &&
    (exit.require?.after||0)+RAID.EXTRACT_SECONDS <= map.durationTicks*SIM.DT;
}

export async function audit() {
  const issues=[],ids=new Set(), signature=[];
  let goals=0,pins=0,proofs=0,assignments=0;
  const maps=mapIds();
  for(const side of sides) {
    issues.push(...progression(side));
    for(const q of questsFor(side)) {
      if(ids.has(q.id)) issues.push('Duplicate '+q.id);
      ids.add(q.id);
      if(!q.goals.length) issues.push('Empty '+q.id);
      signature.push([side,q.id,q.goals.map(({zone,...goal})=>goal)]);
      for(const g of q.goals) {
        goals++;
        if(g.map&&!maps.includes(g.map)) issues.push(q.id+' missing '+g.map);
        if(g.item&&!hasItem(g.item)) issues.push(q.id+' unknown item '+g.item);
        if(g.boss&&!BOSSES[g.boss]) issues.push(q.id+' unknown boss '+g.boss);
        if(g.do==='event' && !g.kinds.every(k=>EVENTS.has(k))) issues.push(q.id+' unknown event '+g.kinds);
        if(g.zone&&!g.map) issues.push(q.id+' missing map for '+g.zone);
        if(g.boss && g.map && ![0,1,2,3,4].some(i=>bossLocation(g.boss,i*tourDays)===g.map))
          issues.push(q.id+' wrong boss map '+g.map);
      }
    }
  }
  for(const file of BOSS_FILES) {
    if(!BOSSES[file.boss] || !questsFor('contractor').some(q=>q.goals.some(g=>g.item===file.id)))
      issues.push(file.id+' unlinked boss file');
  }
  for(const id of maps) {
    const m=loadMap(id), sites=evidenceSites(m);
    const {exitsFor}=m.active?{}:await import("../server/raid.js");
    issues.push(...sites.issues);
    for(const clue of EVIDENCE.filter(e=>e.map===id)) {
      const site=sites.sites.get(clue.id);
      const q=questsFor(clue.side).find(j=>j.goals.some(g=>g.item===clue.id));
      if(!site||!q) {
        issues.push(clue.id+' missing pickup or job'); continue;
      }
      const pin=evidenceTask(m,{},clue.side,{do:'give',item:clue.id},new Set(clue.lock?[clue.lock]:[]));
      const key=clue.lock && sites.sites.get(clue.lock);
      if(clue.lock && (!key || !hasItem(clue.lock) || key.box===site?.box)) issues.push(clue.id+' has no key to find');
      if(!pin?.via||!canTouch(m,pin.at,site.box,ACTION.REACH)) issues.push(q.id+' bad evidence pin');
      proofs++;
    }
    for(const side of sides) {
      const role=side==='scav'?'scav':'pmc',sector=sectorFor(m,role),nav=sectorNav(m,sector);
      const from=entriesFor(m,role), offered=new Set();
      if(!from.length) issues.push(id+' no starts for '+side);
      for(const p of from) {
        if(!nav.main[indexOf(nav,p.x,p.y,p.z||0)]) issues.push(id+' disconnected spawn '+p.id);
        for(const seed of (m.active?[1,217,8129,104729,783233,0x72844a95]:[1])) {
          const exits=m.active?rotatingExits(m,p.x,p.y,seed,role):exitsFor(m,p.x,p.y);
          assignments++;
          if(!exits.some(e=>!e.require)) issues.push(id+' no free way out '+side+' '+p.id);
          for(const e of exits) {
            offered.add(e.id);
            if(!checkExit(m,nav,sector,e)) issues.push(id+' unreachable '+side+' exit '+e.id);
          }
        }
      }
      for(const q of questsFor(side)) for(const g of q.goals.filter(g=>g.map===id)) {
        const tag=id+' / '+q.id+' / '+(g.zone||g.via||g.do);
        if(g.via&&!offered.has(g.via)) issues.push(tag+' never offered in sampled exits');
        if(!g.zone) continue;
        pins++;
        const zone=m.zones.find(z=>z.id===g.zone);
        const pin=zone&&taskPin(m,{zone:g.zone,side,action:pinAction(q,g)});
        if(!pin||!inSector(sector,pin)||!nav.main[indexOf(nav,pin.x,pin.y,pin.z)]){
          issues.push(tag+' missing or unreachable pin'); continue;
        }
        if(g.do==='visit'&&!inZone(zone,pin)) issues.push(tag+' outside visit');
        if(g.do==='plant' && !sites.sites.get(g.site)) issues.push(tag+' nowhere to leave it');
        if(['search','cut','restore'].includes(g.do)) {
          const choices=g.do==='search'?searchable(m):fixtures(m).panels;
          if(!choices.some(c=>c.kind!=='safe'&&inSector(sector,c)&&inZone(zone,c)&&canTouch(m,pin,handleOf(c,pin),ACTION.REACH))) issues.push(tag+' no usable target');
        }
        if(goalText(g,String,()=>m.name,()=>zone.name).includes('undefined')) issues.push(tag+' missing label');
      }
    }
  }
  if(proofs!==EVIDENCE.length) issues.push('Missing evidence placements');
  return {jobs:ids.size,goals,pins,proofs,assignments,issues:[...new Set(issues)],signature};
}
