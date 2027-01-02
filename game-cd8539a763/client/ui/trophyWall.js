import {h} from './dom.js';
import {icon} from './icons.js';
import {BOSSES} from '../../shared/data/threat.js';
import {itemDef} from '../../shared/items/registry.js';

export function trophyWall(wall) {
  const bosses=wall?.bosses||{}, rivals=wall?.rivals||[];
  const slot=(name,id)=>h('div.trophy-slot',{},id
    ? h('img',{src:icon(id),alt:itemDef(id).name})
    : h('div.empty-rail',{'aria-hidden':'true'}),
    h('strong',{},name),h('small',{},id?itemDef(id).name:'Unclaimed'));
  return h('details.trophy-wall',{},
    h('summary',{},'Trophy wall · '+Object.keys(bosses).length+' / '+Object.keys(BOSSES).length),
    h('p.hint',{},'Bring a boss’s own weapon home to hang it here.'),
    h('div.trophy-slots',{},Object.entries(BOSSES).map(([key,name])=>slot(name,bosses[key]))),
    h('h4',{},'Recovered from rivals'),
    rivals.length?h('div.trophy-slots',{},rivals.map(id=>slot('Won back',id))):h('p.hint',{},'Recover a gun a rival took from you and extract with it.'));
}
