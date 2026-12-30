import { h,clock,mk } from './dom.js';
import { icon } from './icons.js';
import { itemDef } from '../../shared/items/registry.js';
import { mapDef } from '../../shared/world/maps/index.js';
import { storyQuest,questTone } from './questSignals.js';
import { series } from './missionIndex.js';

export function debrief(r,changes,title,why,goalLine,notes,actions,ended=null){
  const s=r.stats,d=r.detail,out=r.how==='extracted';
  const rows=Array.isArray(changes)?changes:[];
  const stat=(label,value)=>h('div',{},h('small',{},label),h('b',{},value));
  const summary=h('div.report-strip',{},stat('Time',clock(r.seconds)),stat('Kills',s.kills.length),
    stat(out?'Loot value':'Loot carried',mk(s.looted)),stat('Experience','+'+s.xp+' XP'));
  const details=h('section.report-combat',{},h('h3',{},'Field statistics'),
    h('div.report-numbers',{},
      stat('Damage dealt',Math.round(s.damage)),stat('Damage taken',Math.round(s.taken||0)),
      stat('Accuracy',s.shots?Math.round((s.hits||0)*100/s.shots)+'%':'No shots'),stat('Hits / shots',(s.hits||0)+' / '+(s.shots||0)),
      stat('Assists',s.assists||0),stat('Revives',s.lifts||0),
      stat('Health restored',Math.round(s.healed||0)),stat('Searched',s.opened),
      stat('Steps',Math.round(s.steps||0).toLocaleString('en-US')),stat('Areas visited',s.zones?.length||0),
      Number.isFinite(s.food)&&stat('Food',s.food+'%'),Number.isFinite(s.water)&&stat('Water',s.water+'%'),
      !!d.banked&&stat('Cash banked',mk(d.banked))));
  const log=h('section.report-log',{},h('h3',{},'Quest progress'),
    !rows.length&&h('p.sub',{},'No field updates recorded. Check Tasks for final credit and hand-ins.'),
    rows.map(({q,steps})=>h('article',{'data-track':questTone(q.side,storyQuest(q))},
      h('small',{},series(q).name),h('b',{},q.name),
      steps.map(({g,text,label})=>h('div',{},h('span',{},label??goalLine(g)),h('strong',{},text))))),
    !!rows.length&&h('p.sub',{},'Updates since joining this raid. Check Tasks for final credit and hand-ins.'),
    d.job&&h('p.sub',{},'Maren’s job · '+d.job.text+' · '+(d.job.done?'Paid '+mk(d.job.money)+', +'+d.job.xp+' XP and +'+d.job.rep+' reputation':d.job.have+' of '+d.job.n+(out?', not finished':', not paid without getting out'))),
    h('h3',{},'After action'),notes);
  const loot=h('section.report-loot',{},h('h3',{},out?'Brought out':'Carried at departure'),
    !s.loot?.length&&h('p.sub',{},'No raid finds recorded.'),
    h('div.report-items',{},s.loot?.map(l=>h('div',{},h('img',{src:icon(l.id),alt:''}),h('span',{},itemDef(l.id).name,Number.isFinite(l.worth)&&h('small',{},mk(l.worth))),
      h('strong',{},'×'+(l.n||1))))));
  const tabs=h('div.report-tabs',{role:'group','aria-label':'Raid report'}),panes=ended?[ended,log,loot]:[log,loot];
  function show(i){
    panes.forEach((p,k)=>{p.hidden=i!==k;tabs.children[k].setAttribute('aria-pressed',String(k===i));});
    panes[i].scrollTop=0;
  }
  tabs.append(...[...(ended?['What happened','Debrief & stats']:['Debrief']),'Loot · '+(s.loot?.length||0)].map((label,i)=>h('button.small',{onclick:()=>show(i)},label)));
  show(0);
  const page=h('div.result.report.'+(out?'out':'dead'),{},h('div.card',{},
    h('header',{},h('small',{},'KL 217   /   '+(mapDef(r.map)?.name||'Raid')+'   /   '+(r.role==='scav'?'Roughneck':'Viper')),
      h('h1',{},title),h('p.why',{},why)),summary,
    h('div.report-columns',{},details,h('div.report-body',{},tabs,panes)),
    h('footer',{},actions)));
  page.dispose=()=>ended?.dispose?.();
  return page;
}
