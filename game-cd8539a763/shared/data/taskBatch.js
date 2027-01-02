import {questsFor} from './quests.js';
import {whose} from './sides.js';
import {deliveryGrids,nested,isFull} from '../items/inventory.js';
import {itemDef,valueOf} from '../items/registry.js';

// The client previews exactly the same allocation the server recomputes.
// Only loose raid finds in delivery grids qualify. Equipment and gun
// internals are never visited. Reserve each physical stack just once.
export function taskBatch(p,side,ids,apply=false){
  const jobs=questsFor(side),book=whose(p,side).quests;
  const requested=new Set(ids),items=[],finished=[],used=new Set(),stock=new Map();
  const reserved=new Set([...(p.logistics?.locks||[]),...(p.insured||[])]);
  for(const root of deliveryGrids(p))if(root)for(const [grid,parents] of nested(root)){
    if(parents.some(it=>reserved.has(it.uid)))continue;
    for(const entry of grid.items){
      const it=entry.item;
      if(!it.fir||reserved.has(it.uid)||isFull(it)||it.magazine||it.mag||it.keys?.length||it.funds?.length)continue;
      if(!['doc','loot'].includes(itemDef(it.id).type))continue;
      if(!stock.has(it.id))stock.set(it.id,[]);
      stock.get(it.id).push({entry,grid,left:it.n});
    }
  }
  const other=new Map();
  for(const role of ['contractor','scav'])for(const q of questsFor(role)){
    const log=whose(p,role).quests[q.id];
    if(log?.s!=='active')continue;
    q.goals.forEach((g,i)=>{
      if(!g.item||log.g[i]>=(g.n||1))return;
      if(!other.has(g.item))other.set(g.item,new Set());
      other.get(g.item).add(q.id);
    });
  }
  for(const q of jobs){
    const log=book[q.id];
    if(!requested.has(q.id)||log?.s!=='active')continue;
    const next=log.g.slice();
    q.goals.forEach((g,i)=>{
      if(g.do!=='give'||next[i]>=(g.n||1))return;
      const pile=stock.get(g.item)||[];
      pile.sort((a,b)=>(g.item==='l-tags'?0:a.left-b.left)||valueOf(a.entry.item)-valueOf(b.entry.item));
      for(const row of pile){
        const n=Math.min(row.left,(g.n||1)-next[i]);
        if(n<=0)continue;
        items.push({job:q.id,i,id:g.item,n,uid:row.entry.item.uid,before:next[i],
          also:[...other.get(g.item)].filter(id=>id!==q.id)});
        next[i]+=n;row.left-=n;used.add(row);
      }
    });
    if(apply)log.g=next;
    if(q.goals.every((g,i)=>next[i]>=(g.n||1)))finished.push(q.id);
  }
  if(apply)for(const {grid,entry,left} of used){
    if(left)entry.item.n=left;
    else grid.items.splice(grid.items.indexOf(entry),1);
  }
  return {items,finished};
}
