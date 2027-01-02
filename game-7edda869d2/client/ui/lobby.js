import {mayChoose} from '../../shared/data/hawks.js';
import {factionBadge} from './factionBadge.js';
import { scaleEquippedArt } from './equipmentGrid.js';
import {symbol} from './navigation.js';
import { taskTally } from './questSignals.js';
import { isInsured, insuranceMark } from './insurance.js';
import { h } from './dom.js';
import { icon } from './icons.js';
import { itemDef, capacityOf } from '../../shared/items/registry.js';
import { carriedWeight } from '../../shared/items/inventory.js';
import { rankOf } from '../../shared/data/ranks.js';

export function stationPage(title, back, ...content) {
  return h('div.deploy.station-view', {onkeydown:e=>{
    if (e.key==='Escape' && !document.querySelector('.packwin,.menu,.gs-wrap,.modal,.planning')) back();
  }}, h('header.station-head',{},h('button.station-back',{onclick:back},'‹  Deploy'), h('strong',{},title)),
  h('section.station-body.scroll',{},content));
}

// Use the same briefing, live vitals, cooldowns and squad actions as the raid
// planner. The key art is scenery. The equipment shown here comes from the save.
export function lobby({ lineup,p,lvl,gun,selected,sq,scavSquad,panel,briefing,inspect,inspectCoat,gunsmith,links,actions,starts,openTask }) {
  const choosing=mayChoose(p);
  const side=choosing?'Contractor':p.faction==='hawk'?'Hawk':'Viper';
  const { local:active,localOffers:available,anywhere,access }=selected;
  const job = active[0] || anywhere[0] || available[0] || selected.anyOffers[0];
  const locked = !(scavSquad?access.scav:access.contractor).open;
  const move = page=>()=>panel(page);
  const summary=h('div.route-objectives',{},
    h('button.route-summary',{onclick:move('jobs')},symbol('tasks'),
      h('span',{},h('small',{},locked?'Route locked':'Map objectives'),
        h('b',{},locked?'View requirements':[taskTally(active,false),' · Any map '+anywhere.length])),symbol('chevron')),
    !locked && job && h('button.priority-task',{onclick:()=>openTask(job)},h('span',{},
      h('small',{},((job.side==='scav'?p.scav.quests:p.quests)[job.q.id]?'Continue':'Available')+
        ' · '+(job.side==='scav'?'Weasel':side)+(job.q.chapter||job.q.nightChapter?' · Story':'')),
      h('b',{},job.q.name)),symbol('chevron')));
  const kit=scavSquad?p.coat?.inv.equip:p.inv.equip;
  const shown=scavSquad?(kit?.primary || kit?.secondary || kit?.sidearm):gun;
  const weapon = shown && h('button.ready-weapon',{onclick:scavSquad?inspectCoat:gunsmith,disabled:scavSquad&&!inspectCoat,title:scavSquad?'Inspect borrowed kit':'Open Gunsmith'},
    scaleEquippedArt(h('img',{src:icon(shown.id,shown),alt:''}),itemDef(shown.id)),
    h('span',{},h('b',{},!scavSquad && isInsured(p,shown) && insuranceMark(),itemDef(shown.id).name),h('em',{},shown.magazine===null ? 'No mag' : shown.mag+' / '+capacityOf(shown))));
  const crew = h('button.crew-link',{onclick:move('crew')},symbol('crew'),'Squad',sq && '  '+sq.members.length+' / '+sq.most);
  const gear = h('button.edit-kit',{onclick:move('kit')},'Loadout', h('span',{},carriedWeight(p.inv).toFixed(1)+' kg'));
  return h('div.deploy.signal-home'+(lineup?'.with-squad.'+selected.map.id:''),{},
    h('section.signal-scene',{},
      lineup, h('article.signal-route',{},briefing,
        h('div.route-actions',{},h('button.choose-route',{onclick:move('region')},'Choose map'),briefing.querySelector('.survey-chart')),
        summary),
      h('aside.ready-rail',{},
        h('div.rail-body',{},h('section.ready-pack',{},
          h('header',{},!choosing&&factionBadge(scavSquad?'Weasel':side),h('div',{},h('small',{},scavSquad?'Weasel · Borrowed kit':side+'   /   '+rankOf(lvl)+'   ·   Lv '+lvl),h('strong',{},choosing?'Choose your side':p.name))),
          weapon,!scavSquad&&h('div.ready-tools',{},gear,inspect,gun && h('button',{onclick:gunsmith},'Gunsmith'))),
        h('section.ready-go',{},actions)),
        h('section.ready-go.raid-starts',{},starts))),
    h('footer.signal-links',{},crew,links));
}
