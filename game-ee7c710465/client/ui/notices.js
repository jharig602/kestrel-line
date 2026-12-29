import { knows } from '../../shared/data/traders.js';
import { PROJECTS, nextOf, stillNeeds } from '../../shared/data/projects.js';
import { questsFor } from '../../shared/data/quests.js';
import { whose, levelAs } from '../../shared/data/sides.js';
import { foundInStash, canGive } from '../../shared/items/inventory.js';

export function buildable(p) {
  const stock=new Map();
  const have=id=>{
    if (!stock.has(id)) stock.set(id,foundInStash(p,id));
    return stock.get(id);
  };
  return new Set(PROJECTS.filter(s=>{
    const cost=nextOf(p,s);
    return cost && p.money>=cost[0] && Object.entries(stillNeeds(p,s)).every(([id,n])=>have(id)>=n);
  }).map(s=>s.id));
}

// Count each job once even if more than one objective has a delivery.
export function notices(p) {
  const tasks=new Map(), sides={contractor:0,scav:0};
  for(const side of Object.keys(sides)) {
    const jobs=whose(p,side).quests, level=levelAs(p,side);
    for(const q of questsFor(side)) {
      const log=jobs[q.id];
      if(!log) {
        if(level>=q.level && (side==='scav'||knows(p,q.from)) && q.after.every(id=>jobs[id]?.s==='done')) tasks.set(q.id,'New');
      } else if(log.s==='active') {
        if(q.goals.every((g,i)=>log.g[i]>=(g.n||1))) tasks.set(q.id,'Report back');
        else if(q.goals.some((g,i)=>g.do==='give' && log.g[i]<(g.n||1) && canGive(p,g.item))) tasks.set(q.id,'Hand in');
      }
      if(tasks.has(q.id)) sides[side]++;
    }
  }
  return {tasks,sides,build:buildable(p)};
}
