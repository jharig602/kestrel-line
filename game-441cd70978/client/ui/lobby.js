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
export function lobby({ lineup,p,lvl,gun,selected,sq,scavSquad,panel,briefing,inspect,gunsmith,links,actions,starts }) {
  const { local:active,localOffers:available,anywhere,access }=selected;
  const job = active[0] || anywhere[0] || available[0] || selected.anyOffers[0];
  const locked = !(scavSquad?access.scav:access.contractor).open;
  const move = page=>()=>panel(page);
  const summary = h('button.route-summary',{onclick:move('jobs')},
    h('i',{'aria-hidden':'true'}),h('span',{},
      h('small',{},locked ? 'Access requirements' : ['Tasks · ',taskTally(active,true),' · Any map '+anywhere.length]),
      h('b',{},locked ? 'How to unlock this route' : job?.q.name || 'View map tasks')),h('em',{},'›'));
  const weapon = gun && !scavSquad && h('button.ready-weapon',{onclick:gunsmith,title:'Open Gunsmith'},
    h('img',{src:icon(gun.id,gun),alt:''}),
    h('span',{},h('b',{},isInsured(p,gun) && insuranceMark(),itemDef(gun.id).name),h('em',{},gun.magazine===null ? 'No mag' : gun.mag+' / '+capacityOf(gun))));
  const crew = h('button.crew-link',{onclick:move('crew')},'Squad',sq && '  '+sq.members.length+' / '+sq.most);
  const gear = h('button.edit-kit',{onclick:move('kit')},'Loadout', h('span',{},carriedWeight(p.inv).toFixed(1)+' kg'));
  return h('div.deploy.signal-home'+(lineup?'.with-squad.'+selected.map.id:''),{},
    h('section.signal-scene',{},
      lineup, h('article.signal-route',{},briefing,
        h('div.route-actions',{},h('button.choose-route',{onclick:move('region')},'Change location'),briefing.querySelector('.survey-chart')),
        summary),
      h('aside.ready-rail',{},
        h('div.rail-body',{},h('section.ready-pack',{},
          h('header',{},h('i.insignia',{},Array.from({length:Math.min(3,Math.ceil(lvl/3))},()=>h('i'))),h('div',{},h('small',{},scavSquad?'Roughneck · Borrowed kit':'Viper   /   '+rankOf(lvl)+'   ·   Lv '+lvl),h('strong',{},p.name))),
          weapon,!scavSquad&&h('div.ready-tools',{},gear,inspect,gun && h('button',{onclick:gunsmith},'Gunsmith'))),
        h('section.ready-go',{},actions)),
        h('section.ready-go.raid-starts',{},starts))),
    h('footer.signal-links',{},crew,links));
}
