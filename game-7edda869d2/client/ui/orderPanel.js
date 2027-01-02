import {quest} from '../../shared/data/quests.js';
import {stepInfo} from './stepInfo.js';
import { questTone } from './questSignals.js';
import {itemDef} from '../../shared/items/registry.js';
import {h} from './dom.js';

const lane=t=>t.kind==='quest'?'quests':'activities';
const tabs=['quests','activities','exits'];
const titles=['Quests','Activities','Exits'];
const colour=t=>t.kind==='quest'?'quest':t.kind==='event'?'event':'activity';

// Rebuild only on an order change. Clock ticks and route distances never replace buttons.
export function orderPanel(tasks,pins,picked,choose,exitList,initial,renderIcon,options={}){
  const groups=new Map(), controls=[], clocks=[];
  const keys=tasks.map((t,i)=>t.group||'legacy/'+i);
  tasks.forEach((t,i)=>{
    if(!groups.has(keys[i]))groups.set(keys[i],[]);
    groups.get(keys[i]).push(i);
  });
  const panels=tabs.map(tab=>h('div.order-list.list-'+tab));
  const counts=[0,0,exitList.count];
  const nav=h('div.order-tabs',{'aria-label':'Raid map sections'});
  const root=h('div.order-panel',{},nav,panels);
  let active;
  function show(tab){
    active=tab;
    panels.forEach((p,i)=>{
      p.hidden=tabs[i]!==tab;
      nav.children[i].setAttribute('aria-pressed',String(!p.hidden));
    });
  }
  const entries=[];
  for(const indexes of groups.values()){
    const i=indexes.find(k=>tasks[k].next)??indexes[0], t=tasks[i];
    const slot=t.kind==='quest'||!t.kind?0:1;
    counts[slot]++;
    const heading=h('small.order-label',{},t.story?'★ ':slot===0?'◆ ':'● ',t.label||'Quest');
    const card=h('article.order-card.'+colour(t),{},heading,h('strong',{},t.name));
    if(slot===0)card.dataset.track=questTone(t.side,t.story);
    for(const j of [i,...indexes.filter(k=>k!==i)]){
      const step=tasks[j],pin=pins[j];
      const time=h('em',{},step.timer?step.timer():step.count);
      if(step.timer)clocks.push(()=>{time.textContent=step.timer();});
      const action=pin && h('button.small',{type:'button',onclick:()=>choose(pin)});
      const prefix=step.done?'✓ Done':step.held?'Reached':step.delivery?'At base':
        step.step?'Stop '+step.step+' ·':j===i?(step.kind==='event'?'Live':'Next'):'Also';
      const picture=renderIcon && step.itemId && h('img.order-item',{src:renderIcon(step.itemId),alt:itemDef(step.itemId).name});
      const jump=pin&&!pin.watch&&step.kind==='quest';
      const line=jump?h('button.order-line.go-to-quest',{type:'button',title:'Show on map',
        'aria-label':'Show on map · '+step.name+' · '+step.text,onclick:()=>choose(pin,true)},
        picture,h('b',{},prefix+' '),step.text,h('span',{'aria-hidden':'true'},' ↗'))
        :h('div.order-line',{},picture,h('b',{},prefix+' '),step.text);
      const row=h('div.order-step',{'data-state':step.done?'done':step.held?'held':j===i?'next':'other'},
        line,h('div.order-actions',{},time,action));
      if(step.kind==='quest'&&!step.done&&!step.summary){
        const [,id,index]=/^quest\/(.+)\/(\d+)$/.exec(step.track)||[];
        const q=id&&quest(id),g=q?.goals[index];
        if(g)row.append(stepInfo(q,g,null,options.inv));
      }
      if(action)controls.push({pin,action,card,row,step});
      card.append(row);
    }
    if(t.then&&!indexes.some(j=>tasks[j].text===t.then))
      card.append(h('small.order-after',{},'Then · '+t.then));
    if(t.reminder && !indexes.some(j=>tasks[j].held))
      card.append(h('small.order-after',{},t.reminder));
    if(slot===0)entries.push({card,t});
    else panels[slot].append(card);
  }
  if(entries.length){
    const mode=h('select',{'aria-label':'Group field quests by',onchange:()=>{
      options.mode=mode.value;arrange();const rail=root.closest('.legend');if(rail)rail.scrollTop=0;
    }},[['story','Story'],['location','Next area']].map(([value,label])=>
      h('option',{value,selected:(options.mode||'story')===value},label)));
    const tools=h('div.order-sort',{},h('span',{},'Group by'),mode);
    const stack=h('div.order-stack');
    function arrange(){
      const by=new Map();
      for(const {card,t} of entries){
        const title=t.starred?'⚑ Pinned':options.mode==='location'?(t.place||'Map-wide / Return'):(t.series||'Other jobs');
        if(!by.has(title))by.set(title,[]);
        by.get(title).push(card);
      }
      stack.replaceChildren(...[...by].flatMap(([name,items])=>[h('div.order-group',{},name),...items]));
    }
    panels[0].append(tools,stack);arrange();
  }
  panels[2].append(exitList.el);
  if(!counts[0])panels[0].append(h('p',{},'No active quests here. Accept a job in Tasks before deploying.'));
  if(!counts[1])panels[1].append(h('p',{},'No activities right now. Watch for a radio update.'));
  tabs.forEach((tab,i)=>nav.append(h('button.tab-'+tab,{type:'button',onclick:()=>{
    show(tab);
    const legend=root.closest('.legend');
    if(legend)legend.scrollTop=0;
  }},titles[i],h('small',{},' '+counts[i]))));
  function update(target,reveal=false){
    for(const {card} of controls)card.classList.remove('following');
    for(const {pin,action,card,row,step} of controls){
      const on=pin===target;
      const verb=on?'Stop tracking':pin.watch?'Follow':'Track';
      action.textContent=verb;
      action.setAttribute('aria-label',verb+' '+step.name+' · '+step.text);
      action.setAttribute('aria-pressed',String(on));
      row.classList.toggle('selected',on);
      if(on){
        card.classList.add('following');
        if(reveal){
          show(lane(step));
          card.scrollIntoView?.({block:'nearest'});
          row.scrollIntoView?.({block:'nearest'});
        }
      }
    }
    if(reveal&&target&&!target.task)show('exits');
  }
  const chosen=controls.find(c=>c.pin===picked);
  show(initial||(chosen?lane(chosen.step):picked||!counts[0]?'exits':'quests'));
  update(picked);
  return {root,update,active:()=>active,tick:()=>clocks.forEach(fn=>fn())};
}
