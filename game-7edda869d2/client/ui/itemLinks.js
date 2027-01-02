import { ownSide } from './mySide.js';
import { ROMAN } from '../../shared/data/stationLevels.js';
import { h } from './dom.js';
import { itemDef } from '../../shared/items/registry.js';
import { countIn, foundInGrids, deliveryGrids, everyItem, isFull } from '../../shared/items/inventory.js';
import { STATIONS, knows } from '../../shared/data/traders.js';
import { PROJECTS, stillNeeds } from '../../shared/data/projects.js';
import { RECIPES } from '../../shared/data/workshop.js';
import { questsFor } from '../../shared/data/quests.js';
import { whose, levelAs } from '../../shared/data/sides.js';

export function goalNeed(goal) {
  if(!['give','plant','signal','use'].includes(goal.do))return;
  if(!goal.item&&!['food','drink','gun'].includes(goal.tag))return;
  return {id:goal.item,tag:goal.tag,fir:goal.do==='give'};
}

export function needName(need) {
  return need.id?itemDef(need.id).name:{food:'Food',drink:'Drinks',gun:'Spare weapons'}[need.tag];
}

export function matchesNeed(item,need) {
  if(need.id)return item.id===need.id;
  const d=itemDef(item.id);
  return need.tag==='food'?d.eat?.food>0:need.tag==='drink'?d.eat?.water>0:need.tag==='gun'&&d.type==='weapon';
}

export const eligible=(it,need)=>matchesNeed(it,need)&&(!need.fir||it.fir&&!isFull(it));

// Hand-ins and upgrades take from the stash and from what the Viper has on them, crafting from the stash and the backpack.
// What is only counted in the stash reads as missing when it is in the bag.
export function stockFor(p,need,recipe=false){
  if(need.fir)return foundInGrids(deliveryGrids(p),need.id);
  if(recipe)return countIn([p.stash,p.inv.bag].filter(Boolean),need.id);
  if(need.id)return countIn([p.stash],need.id);
  let n=0;
  for(const it of everyItem({stash:p.stash}))if(matchesNeed(it,need))n+=it.n;
  return n;
}

export function itemUses(p,item) {
  const rows=[],id=item.id;
  const add=(need,n,row)=>{
    const have=stockFor(p,need,row.kind==='recipe');
    rows.push({...row,need,n,have});
  };
  for(const station of PROJECTS){
    const level=p.stations[station.id]||0, n=stillNeeds(p,station)[id];
    if(n)add({id,fir:true},n,{kind:'upgrade',target:station.id,title:station.name+' · '+ROMAN[level+1],label:'Upgrade'});
  }
  for(const side of ['contractor','scav']){
    const log=whose(p,side).quests,lvl=levelAs(p,side);
    for(const q of questsFor(side)){
      const status=log[q.id];
      if(status?status.s!=='active':lvl<q.level||side==='contractor'&&!knows(p,q.from)||q.after.some(a=>log[a]?.s!=='done'))continue;
      q.goals.forEach((goal,i)=>{
        const need=goalNeed(goal),n=(goal.n||1)-(status?.g[i]||0);
        if(!need||n<=0||!matchesNeed(item,need))return;
        const track=q.chapter||q.nightChapter?'★ Story':side==='scav'?'Weasel':ownSide();
        add(need,n,{kind:'quest',target:q.id,index:i,side,title:q.name,label:track+(status?' quest':' · Available')});
      });
    }
  }
  for(const r of RECIPES){
    if(!r.needs[id])continue;
    const station=STATIONS.find(s=>s.id===r.station);
    const locked=(p.stations[r.station]||0)<r.level;
    add({id},r.needs[id],{kind:'recipe',target:r.id,group:r.group,title:itemDef(r.id).name,
      label:'Craft · '+r.group+(locked?' · Needs '+station.name+' '+ROMAN[r.level]:'')});
  }
  return rows;
}

export function usesPanel(item,rows,visit){
  return h('section.item-uses',{},h('small',{},'Used for'),h('h3',{},itemDef(item.id).name),
    rows.some(r=>r.need.fir)&&!item.fir&&h('p.hint',{},'This copy lacks the raid checkmark. Other copies may qualify.'),
    rows.map(row=>h('button.use-link',{onclick:()=>visit(row)},
      h('span',{},h('small',{},row.label),h('strong',{},row.title),
        h('small',{},row.need.fir?'✓ Raid finds · Stash and bags':row.kind==='recipe'?'Stash and backpack':'Stash')),
      h(row.have>=row.n?'b.stock-ok':'b.stock-short',{},row.have+' / '+row.n,h('small',{},row.have>=row.n?'Enough':'Need '+(row.n-row.have))),'›')));
}

export function questFinder(p,goal,i,find) {
  const need=goalNeed(goal);
  if(!need)return;
  const n=stockFor(p,need);
  return h('button.find-stock',{'data-goal':i,title:'Find '+needName(need)+(need.fir?' in your stash and bags':' in stash'),onclick:()=>find(need)},
    need.fir?'You have · '+n+' ✓ ›':'Stash · '+n+' ›');
}
