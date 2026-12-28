// A route belongs to one side. A scavenger can also follow a contractor's
// completed route, but cannot combine one side's level with the other's jobs.
import { levelAs, whose } from './sides.js';
import { quest } from './quests.js';
import { mapIds, mapDef } from '../world/maps/index.js';

export const routes = {
  freight: { contractor: 'line01', scav: 's1' },
  resort:  { contractor: 'line02', scav: 's4' },
  relay:   { contractor: 'line05', scav: 's8' },
  tunnels: { contractor: 'line07', scav: 's10' },
};

// Follow unfinished prerequisites back to a job the player can actually start.
function nextJob(jobs, id) {
  if (jobs[id]?.s === 'done') return null;
  const q = quest(id);
  if (!jobs[id]) for (const before of q.after) {
    const step = nextJob(jobs, before);
    if (step) return step;
  }
  return q;
}

function progress(p, side, map) {
  const level = levelAs(p, side), jobs = whose(p,side).quests;
  let task = null, step = null;
  for (const id of mapIds()) {
    const job = routes[id]?.[side];
    if (job && jobs[job]?.s !== 'done') {
      task = quest(job);
      step = nextJob(jobs, job);
      break;
    }
    if (id === map.id) break;
  }
  return { level, task, step, open: level >= map.level && !task };
}

export function routeAccess(p, map) {
  const contractor = progress(p,'contractor',map);
  const scav = progress(p,'scav',map);
  scav.open ||= contractor.open;
  return { contractor, scav };
}

export function lockReason(map, status) {
  if (status.open) return '';
  const needs = [];
  if (status.level < map.level) needs.push('reach level ' + map.level);
  if (status.step) needs.push('report back on “' + status.step.name + '”');
  return map.name + ' is locked. You need to ' + needs.join(' and ') + '.';
}
