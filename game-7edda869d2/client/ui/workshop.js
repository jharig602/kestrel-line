import { ROMAN } from '../../shared/data/stationLevels.js';
import { supplies } from './preflight.js';
import { shopping, progress } from './supplies.js';
import { h } from './dom.js';
import { icon } from './icons.js';
import { itemDef } from '../../shared/items/registry.js';
import { countIn } from '../../shared/items/inventory.js';
import { STATIONS } from '../../shared/data/traders.js';
import { supply } from '../../shared/items/lineSupply.js';
import { RECIPES, craftLevel, freeAt, making, skillFor, minutesOf, yieldOf } from '../../shared/data/workshop.js';
import { CRAFT } from '../../shared/tuning.js';
import { SKILLS } from '../../shared/data/training.js';
import { wanted } from '../../shared/data/wanted.js';

/** 5 min, 2 h, 1 h 20 min. */
export const spell=min=>min<60?Math.max(1,Math.ceil(min))+' min':Math.floor(min/60)+' h'+(Math.ceil(min%60)?' '+Math.ceil(min%60)+' min':'');

/** The Crafting skill, and what the next step of it opens. */
function craftSkill(p){
  const n=craftLevel(p),xp=p.skills?.craft||0,at=k=>SKILLS.craft.per*k*k,next=n<10,opens=RECIPES.filter(r=>skillFor(r)>n).map(skillFor).sort((a,b)=>a-b)[0];
  return h('div.craft-skill',{},h('strong',{},'Crafting '+(n?ROMAN[n]:'0')),h('div.xp',{},h('u',{style:'width:'+(next?Math.round((xp-at(n))/(at(n+1)-at(n))*100):100)+'%'})),
    h('small',{},n*CRAFT.SKILL*100?Math.round(n*CRAFT.SKILL*100)+'% faster':'Make things to get faster at it',opens?' · Level '+opens+' opens '+RECIPES.filter(r=>skillFor(r)===opens).length+' more recipes':''));
}

/** What is on the bench and what has come off it. The clock runs whether anybody is here or not, so this only has to look at it. */
function bench(p,want,now){
  const jobs=making(p).sort((a,b)=>a.at-b.at);
  if(!jobs.length)return null;
  const done=jobs.filter(q=>q.at<=now()),box=h('div.bench-line');
  const row=q=>{
    const d=itemDef(q.job.id),bar=h('u'),left=h('b'),of=q.items.reduce((n,it)=>n+it.n,0);
    const show=()=>{
      const t=now(),part=Math.max(0,Math.min(1,(t-q.job.start)/(q.at-q.job.start)));
      bar.style.width=Math.round(part*100)+'%';
      left.textContent=q.at<=t?'Ready':q.job.start>t?'Next · '+spell((q.at-t)/60000):spell((q.at-t)/60000)+' left';
      return q.at>t;
    };
    return {show,el:h('div.bench-job'+(q.at<=now()?'.supplied':''),{'data-job':q.job.id},h('img',{src:icon(d.id),alt:''}),
      h('div',{},h('strong',{},d.name,of>1?' × '+of:''),h('small',{},STATIONS.find(s=>s.id===q.job.station).name+(q.items[0]?.fir?' · Counts as found in raid':'')),h('div.xp',{},bar)),
      left,q.at>now()&&h('button.quiet',{title:'The parts go back to your stash',onclick:()=>want('unmake',{at:q.at,id:q.job.id})},'Stop'))};
  };
  const rows=jobs.map(row);
  for(const r of rows){r.show();box.append(r.el);}
  if(done.length)box.append(h('button.camp-enter',{onclick:()=>want('fitMail',{action:'fit',ids:done.flatMap(q=>q.items.map(it=>it.uid))},'good')},'Collect to the stash · '+done.length));
  // It stops by itself once the page has gone, and draws the page again when something is finished.
  const waiting=jobs.length-done.length;
  if(waiting){
    let seen=false;
    const tick=setInterval(()=>{
      if(!box.isConnected){if(seen)clearInterval(tick);seen=true;return;}
      seen=true;
      if(rows.filter(r=>r.show()).length<waiting){clearInterval(tick);box.replaceWith(bench(p,want,now)||'');}
    },2000);
  }
  return box;
}

export function workshop(p,state,want,select,find,now=()=>Date.now()){
  const needed=wanted(p);
  const tabs=h('div.recipe-tabs'),rows=h('div.recipes');
  const stock=new Map();
  const have=id=>{
    if(!stock.has(id))stock.set(id,countIn([p.stash,p.inv.bag].filter(Boolean),id));
    return stock.get(id);
  };
  const toggle=h('button.recipe-filter',{onclick:()=>{state.craftReady=!state.craftReady;choose(state.recipeGroup);}});
  function choose(group) {
    state.recipeGroup=group;
    for(const btn of tabs.children)btn.setAttribute('aria-pressed',String(btn.value===group));
    toggle.hidden=group==='Archive';
    if(group==='Archive'){
      const relics=supply.filter(d=>d.origin);
      const count=relics.filter(d=>have(d.id)).length;
      rows.replaceChildren(h('p',{},count+' / '+relics.length+' on display · Keep pieces in your stash or cases to display them.'),
        ...relics.map(d=>h('div.recipe',{},h('div.output',{},h('img',{src:icon(d.id),alt:''}),h('strong',{},d.name)),
          h('small',{},d.desc.split(' · ')[1]),h(have(d.id)?'b.enough':'span',{},have(d.id)?'On display':'Missing'))));
      return;
    }
    const recipes=RECIPES.filter(r=>r.group===group).map(r=>{
      const station=STATIONS.find(s=>s.id===r.station),locked=(p.stations[r.station]||0)<r.level, skill=skillFor(r), green=craftLevel(p)<skill;
      const d=itemDef(r.id),needs=supplies(r.needs,have);
      const busy=making(p,r.station).filter(q=>q.at>now()).length, full=busy>=CRAFT.LINE, made=yieldOf(p,r).reduce((a,n)=>a+n,0);
      return {r,d,needs,station,locked,skill,green,busy,full,made,use:needed({id:r.id,fir:true})[0],ready:!locked&&!green&&needs.full&&!full};
    });
    const available=recipes.filter(x=>x.ready);
    toggle.setAttribute('aria-pressed',String(!!state.craftReady));
    toggle.textContent='Can craft · '+available.length+' / '+recipes.length+(state.craftReady?'  ×':'');
    rows.replaceChildren(...(state.craftReady?available:recipes).map(({r,d,needs,station,locked,skill,green,busy,full,made,use,ready})=>{
      return h('div.recipe'+(ready?'.supplied':''),{'data-recipe':r.id},h('div.output',{},h('img',{src:icon(r.id),alt:''}),h('strong',{},d.name,made>1?' × '+made:'')),
        use&&h('em.recipe-use',{},'Needed for '+use.name),
        h('small',{},station.name+' · '+(r.level?'Level '+ROMAN[r.level]:'Starter')+(skill?' · Crafting '+ROMAN[skill]:'')+(d.type==='weapon'?' · Unloaded':''),h('b.recipe-time',{},spell(minutesOf(r,p)))),
        h('div.recipe-count',{},needs.owned+' / '+needs.total+' parts',h('b',{},'You have '+have(r.id))),
        progress(needs),shopping(needs,find,false),
        locked?h('button',{onclick:()=>select(r.station)},'Upgrade '+station.name+' ›'):
          h('button.camp-enter',{disabled:!ready,onclick:async e=>{
            const btn=e.currentTarget;btn.disabled=true;
            try {await want('craft',{id:r.id},'good');} finally {btn.disabled=false;}
          }},green?'Needs Crafting level '+skill:full?station.name+' is full':busy?'Add to the line · done in '+spell((freeAt(p,r.station,now())-now())/60000+minutesOf(r,p)):'Start · '+spell(minutesOf(r,p))));
    }));
    if(!rows.children.length)rows.append(h('p.hint',{},'Nothing ready in this group. ',h('button',{onclick:()=>{state.craftReady=false;choose(group);}},'Show all')));
  }
  for(const group of new Set([...RECIPES.map(r=>r.group),'Archive']))tabs.append(h('button',{value:group,onclick:()=>choose(group)},group));
  choose(state.recipeGroup||'Meals');
  return h('section.workshop',{},h('div.recipe-heading',{},h('h2',{},'Workshop'),toggle),h('p',{},'Uses stash items and takes time, also while you are in a raid or away. Made only from parts found in raids, it counts as found in raid too.'),craftSkill(p),bench(p,want,now),tabs,rows);
}
