import { ownSide } from './mySide.js';
import { markedOrder, arcLabel, anywhereQuest, storyQuest, taskTally, questTone } from './questSignals.js';
import { h } from './dom.js';
import { objectivePlace } from '../../shared/world/floors.js';
import { mapDef } from '../../shared/world/maps/index.js';
import { quest, questsFor, goalText } from '../../shared/data/quests.js';
import { itemDef } from '../../shared/items/registry.js';
import { knows } from '../../shared/data/traders.js';
import { whose } from '../../shared/data/sides.js';
import { routes, routeAccess } from '../../shared/data/routes.js';

const roles = { get contractor() { return ownSide(); }, scav: 'Weasel' };
const unlocks = new Map(Object.entries(routes).flatMap(([map,jobs]) =>
  Object.values(jobs).map(id => [id,mapDef(map).name])));

function here(q, goal, map) {
  if (goal.map) return goal.map === map.id;
  // A delivery attached to a particular location belongs with that job.
  if (goal.do === 'give' && q.goals.some(g => g.map)) return q.goals.some(g => g.map === map.id);
  return true;
}

export function tasksForMap(p, map) {
  const access = routeAccess(p,map), active = [], available = [];
  for (const side of Object.keys(roles)) {
    if (!access[side].open) continue;
    const jobs = whose(p,side).quests;
    for (const q of questsFor(side)) {
      const state = jobs[q.id];
      if (state?.s === 'done') continue;
      if (!state && (access[side].level < q.level || (side === 'contractor' && !knows(p,q.from))
        || !q.after.every(id => jobs[id]?.s === 'done'))) continue;
      const goals = [];
      q.goals.forEach((goal,i) => {
        const have = state?.g[i] || 0, need = goal.n || 1;
        if (have < need && here(q,goal,map)) goals.push({goal,have,need});
      });
      if (goals.length) (state ? active : available).push({q,side,goals});
    }
  }
  const priority = a => a.q.chapter || a.q.nightChapter ? -1 : unlocks.has(a.q.id) ? 0 : a.goals.some(g => g.goal.map) ? 1 : 2;
  const sort = (a,b) => priority(a)-priority(b);
  active.sort(sort);
  available.sort(sort);
  // Keep the complete playable lists for route checks. Count a job once,
  // regardless of the number of unfinished goals it has here.
  const local=r=>!anywhereQuest(r.q);
  return {map, access, active, available, local:active.filter(local),
    anywhere:active.filter(r=>!local(r)), localOffers:available.filter(local),
    anyOffers:available.filter(r=>!local(r))};
}

function objective(g) {
  if (g.do==='give' && !g.bossFile) return 'Find '+itemDef(g.item).name;
  // The heading already identifies the selected map.
  return goalText(g, id=>itemDef(id).name, id=>mapDef(id).name,
    (id,z)=>mapDef(id).zones.find(zone=>zone.id===z)?.name || z, false);
}

// Keep one card per job, even when its unfinished steps span several places.
export function destinationGroups(entries,map,mode) {
  const groups=new Map();
  for(const entry of entries){
    const {q,goals}=entry;
    const places=[...new Set(goals.map(({goal})=>goal.zone?objectivePlace(map,goal.zone)
      :goal.via&&map.extracts?.find(e=>e.id===goal.via)?.name).filter(Boolean))];
    const title=mode==='Location'?places.sort().join(' + ')||'Across the map'
      : q.chapter?'Train 217':q.nightChapter?'Night Line':q.arc?.name||roles[entry.side]+' jobs';
    if(!groups.has(title))groups.set(title,[]);
    groups.get(title).push(entry);
  }
  return groups;
}

export function mapTasks(p, route, open, alerts = new Map(), global=route, state={}) {
  const {map, access, local:active, localOffers:available} = route;
  const role = side => h('span.job-role.'+side,{'data-track':side},roles[side]);
  const locked = Object.keys(roles).filter(side=>!access[side].open);
  const gate = side => {
    const {level,task,step} = access[side];
    const status = step && whose(p,side).quests[step.id];
    const ready = status && step.goals.every((g,i)=>status.g[i]>=(g.n||1));
    const required = quest((['mill','blackpine'].includes(map.id) ? routes.freight : ['quarry','garrison'].includes(map.id)?routes.resort:routes[map.id])[side]);
    const verb = ready ? 'Report back' : status ? 'Continue' : 'Take';
    const state = !task ? 'done' : ready ? 'ready' : status ? (alerts.get(step.id)==='Hand in'?'delivery':'active') : level<step.level?'shut':'new';
    return h('button.route-job.gate', {'data-job':state,disabled:!step || (!status && level<step.level),onclick:()=>open(step)},
      h('span.job-line',{},role(side), h('strong',{},level>=map.level?'Level met ✓':'Level '+level+' / '+map.level)),
      h('span.job-title',{},required.name, whose(p,side).quests[required.id]?.s==='done' && ' ✓'),
      h('span.job-note',{},!task ? 'Job complete' :
        level<step.level && !status ? step.name+' at level '+step.level : verb+' · '+step.name+' ›'));
  };
  const row = ({q,side,goals},isNew) => h('button.route-job',{'data-job':isNew?'new':alerts.get(q.id)==='Hand in'?'delivery':'active',onclick:()=>open(q)},
    h('span.job-line',{},storyQuest(q)?h('span.job-role',{'data-track':questTone(side,true)},(isNew?'☆ ':'★ ')+(q.chapter?'Story · Ch. '+q.chapter:'Night Line · Ch. '+q.nightChapter)):q.arc?h('span.job-role',{'data-track':questTone(side,false)},arcLabel(q)):role(side),h('strong',{},isNew?'New job ›':alerts.get(q.id)==='Hand in'?'Hand in ›':unlocks.has(q.id)?'Route task ›':'In progress ›')),
    h('span.job-title',{},q.name),
    goals.slice(0,3).map(({goal,have,need})=>h('span.job-goal',{},h('span',{},markedOrder(map,objective(goal),goal)),h('em',{},have+'/'+need))),
    goals.length>3 && h('span.job-note',{},'+'+(goals.length-3)+' more objectives ›'),
    unlocks.has(q.id) && h('span.job-note',{},'Opens the way to '+unlocks.get(q.id)));
  const more = [...active,...available];
  const picker=h('div.camp-switch',{'aria-label':'Group map tasks',role:'group'});
  const groups=h('div.route-groups');
  function groupBy(mode){
    state.routeGrouping=mode;
    for(const b of picker.children)b.setAttribute('aria-pressed',String(b.value===mode));
    groups.replaceChildren(...[...destinationGroups(more,map,mode)].map(([title,jobs])=>
      h('details.route-group',{open:jobs.some(r=>active.includes(r))||!active.length},
        h('summary',{},title,h('b',{},jobs.length)),
        h('div.job-grid',{},jobs.map(r=>row(r,available.includes(r)))))));
  }
  for(const mode of ['Story','Location'])picker.append(h('button',{value:mode,onclick:()=>groupBy(mode)},mode));
  groupBy(state.routeGrouping||'Story');
  return h('section.route-work',{'aria-label':'Tasks for '+map.name},
    locked.length>0 && h('div.route-label',{},map.name+' · Level '+map.level, h('span',{},'Route locked')),
    locked.length>0 && h('div.job-grid',{},locked.map(gate)),
    !access.scav.open && h('p.route-help',{},'Complete the earlier routes and report back. Weasels can also use any route your Viper opens.'),
    access.scav.open && h('div.route-label',{},'On this map',taskTally(active)),
    more.length ? [picker,groups] :
      access.scav.open && h('button.route-empty',{onclick:()=>open(null)},'No objectives here · View all tasks ›'),
    h('details.any-jobs',{},h('summary',{},'Any map · '+global.anywhere.length,taskTally(global.anywhere)),
      global.anywhere.length?h('div.job-grid',{},global.anywhere.map(r=>row(r,false))):h('p.route-help',{},'No active quests for any map.'),
      global.anyOffers.length>0&&h('div.route-label',{},'Available on any map'),
      global.anyOffers.length>0&&h('div.job-grid',{},global.anyOffers.map(r=>row(r,true)))));

}
